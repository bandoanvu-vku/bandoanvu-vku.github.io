/* ------------------------------------------------ 4T: gắn hoạt động Timeline với chương trình */
/*
 * Hoạt động trong Timeline (của Văn phòng Đoàn) được gắn với một chương trình (mục Chương trình, 20-chuong-trinh.gs) hoặc để trống = truyền thông riêng của 4T.
 * Việc gắn KHÔNG ghi vào Timeline: lưu ở tab "4T - gắn chương trình" của sheet lịch trực (Tab | Tên hoạt động | Mã chương trình | Người gắn | Lúc),
 * khớp theo tab tháng + tên hoạt động; dòng sau ghi đè dòng trước, mã trống = bỏ gắn. Quyền gắn = quản lý + phụ trách chính 4T (quyen4t_).
 * Dùng ở: trang 4T (data.ganCt / dsCt / ganDuoc), Giao việc 4T (giao4t tao kèm maCt), trang Chương trình (tl = hoạt động Timeline đã gắn, đóng góp tl / rieng4t).
 */
const GAN4T = { TAB: '4T - gắn chương trình', COT: ['Tab', 'Tên hoạt động', 'Mã chương trình', 'Người gắn', 'Lúc'], NHO: 'gan4t1' };

function khoaGan4t_(tab, ten) { return chuoi_(tab) + '|' + chuanHoa_(ten); }
/** { 'tab|tên chuẩn hoá': mã chương trình } */
function docGan4t_() {
  try { const co = CacheService.getScriptCache().get(GAN4T.NHO); if (co) return JSON.parse(co); } catch (e) {}
  const s = sheetTruc_().getSheetByName(GAN4T.TAB), o = {};
  if (s && s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, 3).getValues().forEach(function (r) {
    const k = khoaGan4t_(r[0], r[1]); if (!chuoi_(r[1])) return;
    if (chuoi_(r[2])) o[k] = chuoi_(r[2]); else delete o[k];
  });
  try { CacheService.getScriptCache().put(GAN4T.NHO, JSON.stringify(o), 300); } catch (e) {}
  return o;
}
/** Chương trình còn hiệu lực (cho ô chọn): mã, tên, ngày. */
function dsCtGon_() {
  return docCt_().ct.filter(function (c) { return c.trangThai !== 'Đã huỷ'; }).map(function (c) { return { ma: c.ma, ten: c.ten, ngay: c.ngay || c.ngayKh, so: c.so }; })
    .sort(function (a, b) { return (b.ngay || '') < (a.ngay || '') ? -1 : 1; });
}
function ghiGan4t_(nd, tab, ten, ma) {
  const s = damBaoTab_(sheetTruc_(), GAN4T.TAB, GAN4T.COT, [80, 320, 110, 160, 140]);
  s.getRange('A:A').setNumberFormat('@');
  s.appendRow([tab, ten, ma, nd.ten, new Date()]);
  try { CacheService.getScriptCache().removeAll([GAN4T.NHO, CT.NHO]); } catch (e) {}
}

/** Gắn thêm vào dữ liệu trang 4T: ganCt { 'tab|dòng': {ma, ten} }, dsCt, ganDuoc. */
function ganCtChoData_(nd, d) {
  const gan = docGan4t_(), ct = {};
  dsCtGon_().forEach(function (c) { ct[c.ma] = c; });
  d.ganCt = {};
  (d.cacThang || []).forEach(function (t) { t.hoatDong.forEach(function (h) {
    const ma = gan[khoaGan4t_(t.tab, h.ten)]; if (ma && ct[ma]) d.ganCt[t.tab + '|' + h.dong] = { ma: ma, ten: ct[ma].ten };
  }); });
  d.ganDuoc = !nd.xemThu && (nd.vaiTro === 'quanLy' || !!nd.pt4t);
  d.dsCt = d.ganDuoc ? Object.keys(ct).map(function (k) { return ct[k]; }) : [];
}

function ganCt4t_(nd, req) {
  quyen4t_(nd);
  const tab = chuoi_(req.tab), ten = chuoi_(req.ten), ma = chuoi_(req.ma);
  if (!laTabThang_(tab) || !ten) throw new Error('Hoạt động không hợp lệ.');
  if (ma && !dsCtGon_().some(function (c) { return c.ma === ma; })) throw new Error('Không thấy chương trình (hoặc chương trình đã huỷ).');
  const d = layDuLieu(false), t = d.cacThang.filter(function (x) { return x.tab === tab; })[0];
  if (!t || !t.hoatDong.some(function (h) { return h.ten === ten; })) throw new Error('Không thấy hoạt động này trong tab ' + tab + ' (sheet vừa đổi?). Tải lại trang rồi thử lại.');
  voiKhoa_(function () { ghiGan4t_(nd, tab, ten, ma); });
  const o = { ganCt: {} };
  ganCtChoData_(nd, Object.assign(o, { cacThang: d.cacThang }));
  delete o.cacThang;
  return o;
}

/** Hoạt động Timeline theo chương trình + đóng góp 4T theo người (cho chuongTrinh_). */
function tl4tTheoCt_() {
  const d = layDuLieu(false), gan = docGan4t_(), theoCt = {}, nguoi = {};
  const tenViec = {}; VIEC.forEach(function (v) { tenViec[v.key] = v.tieuDe; });
  (d.cacThang || []).forEach(function (t) { t.hoatDong.forEach(function (h) {
    const ma = gan[khoaGan4t_(t.tab, h.ten)] || '';
    if (ma) (theoCt[ma] = theoCt[ma] || []).push({ tab: t.tab, ten: h.ten, ngay: h.ngay || '', viTri: h.viTri, tienDo: !!h.truongNhomTick,
      viec: h.viec.map(function (v) { return { key: v.key, ten: tenViec[v.key] || v.key, nguoi: v.nguoi, xong: !!v.xong }; }) });
    h.viec.forEach(function (v) {
      if (!v.nguoi) return;
      const r = nguoi[v.nguoi] || (nguoi[v.nguoi] = { ct: [0, 0], rieng: [0, 0], ds: [] });
      const k = ma ? 'ct' : 'rieng'; r[k][1]++; if (v.xong) r[k][0]++;
      if (ma) r.ds.push({ ma: ma, hd: h.ten, viec: tenViec[v.key] || v.key, han: h.ngay || '', xong: !!v.xong });
    });
  }); });
  return { theoCt: theoCt, nguoi: nguoi };
}
