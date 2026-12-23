/* ------------------------------------------------ Tổng quan điều hành (trang /, quản lý) — 23/12/2026 */
/*
 * Gom mọi việc về một dạng: việc con 4T (Timeline, hạn theo HAN4T), nhiệm vụ 3 nhóm (sheet theo dõi), đầu việc chương trình.
 * Việc CHƯA CÓ NGƯỜI = "chưa giao" (bản nháp): không tính vào tiến độ / trễ hạn, chỉ đếm riêng.
 * Trả: hàng cần xử lý (trễ, chưa giao, chờ duyệt, sắp hạn 3 ngày, thiếu hạn) + số của ~7 ngày trước (tab "Tổng quan - mốc ngày" sheet lịch trực, mỗi ngày 1 dòng),
 * tình trạng chương trình (đỏ / vàng / xanh + lý do), lịch 14 ngày, tải thành viên, mức đầy đủ dữ liệu theo nhóm, câu tóm tắt tuần.
 * action dieuHanh (chỉ quản lý, chỉ đọc). Nhớ tạm 'dieuhanh1' 120 giây.
 */
const DH = { TAB: 'Tổng quan - mốc ngày', COT: ['Ngày', 'Trễ hạn', 'Chưa giao', 'Chờ duyệt', 'Sắp hạn', 'Thiếu hạn', 'Xong tuần (%)'], NHO: 'dieuhanh1', CU: 60 };

function dieuHanh_(nd, req) {
  if (nd.vaiTro !== 'quanLy') throw loiQuyen_('Chỉ quản lý mới xem được Tổng quan điều hành.');
  if (!(req && req.moi)) { try { const co = CacheService.getScriptCache().get(DH.NHO); if (co) return JSON.parse(co); } catch (e) {} }
  const now = bayGio_(), hn = now.ngay, them = themNgay_;
  const dauTuan = them(hn, -(now.thu - 1)), cuoiTuan = them(dauTuan, 6), moc3 = them(hn, 3), cu = them(hn, -DH.CU), cuoi14 = them(hn, 13);
  const loi = [], viec = [];
  const tenNhom = { '4t': 'Truyền thông', 'nghiep-vu': 'Nghiệp vụ', 'csdl-csvc': 'CSDL - CSVC', 'noi-vu': 'Nội vụ', chung: 'Việc chung' };

  // 1. Việc con 4T
  const hd4 = [];
  try {
    const d4 = layDuLieu(false), gan = docGan4t_(), dat = docInAn4t_(), tenV = {};
    VIEC.forEach(function (x) { tenV[x.key] = x.tieuDe; });
    d4.cacThang.forEach(function (t) { t.hoatDong.forEach(function (h) {
      const ma = gan[khoaGan4t_(t.tab, h.ten)] || '', inAn = coInAn4t_(t.tab, h, dat);
      if (h.ngay) hd4.push({ ngay: h.ngay, ten: h.ten, ct: ma });
      h.viec.forEach(function (v) {
        if (!v.nguoi && !v.xong && !canViec4t_(h.viTri, v.key)) return; // không cần theo vị trí đăng
        viec.push({ ng: '4t', ten: (tenV[v.key] || v.key) + ' · ' + h.ten, han: hanViec4t_(h.ngay, v.key, inAn), nguoi: v.nguoi ? [v.nguoi] : [],
          xong: !!(v.xong || h.truongNhomTick), cho: false, ct: ma, link: '/4t/' });
      });
    }); });
  } catch (e) { loi.push('Truyền thông: ' + (e.message || e)); }
  // 2. Nhiệm vụ 3 nhóm
  NHOM_MOI.forEach(function (n) {
    try {
      layNhom(n.ma, false).nhiemVu.forEach(function (v) {
        viec.push({ ng: n.ma, ten: v.ten, han: v.han || '', nguoi: v.chinh ? [v.chinh] : [], xong: v.trangThai === 'Hoàn thành',
          cho: v.trangThai === 'Chờ duyệt' || v.trangThai === VIEC_CHO_QL, ct: '', link: '/' + n.ma + '/' });
      });
    } catch (e) { loi.push(n.ten + ': ' + (e.message || e)); }
  });
  // 3. Đầu việc chương trình
  let dct = { ct: [], viec: [] };
  try { dct = docCt_(); } catch (e) { loi.push('Chương trình: ' + (e.message || e)); }
  const ctMa = {}; dct.ct.forEach(function (c) { ctMa[c.ma] = c; });
  dct.viec.forEach(function (v) {
    const c = ctMa[v.ct]; if (!c || c.trangThai === 'Đã huỷ' || v.trangThai === 'Đã huỷ') return;
    viec.push({ ng: v.thuoc || 'chung', ten: v.ten + ' · ' + c.ten, han: v.han || '', nguoi: v.nguoi || [], xong: v.trangThai === 'Hoàn thành', cho: false, ct: c.ma, link: '/chuong-trinh/#' + c.ma });
  });

  // Phân loại
  const conHan = function (v) { return !v.han || v.han >= cu; }; // bỏ việc quá cũ (trước 60 ngày)
  const mo = viec.filter(function (v) { return !v.xong && conHan(v); });
  const coNguoi = function (v) { return v.nguoi.length > 0; };
  const gon = function (v) { return { ten: v.ten, nhom: tenNhom[v.ng] || v.ng, nguoi: v.nguoi.join(', '), han: v.han, link: v.link }; };
  const theoHan = function (a, b) { return (a.han || '9999') < (b.han || '9999') ? -1 : (a.han || '9999') > (b.han || '9999') ? 1 : 0; };
  const tre = mo.filter(function (v) { return coNguoi(v) && v.han && v.han < hn; }).sort(theoHan);
  const sap = mo.filter(function (v) { return coNguoi(v) && v.han && v.han >= hn && v.han <= moc3; }).sort(theoHan);
  const thieuHan = mo.filter(function (v) { return coNguoi(v) && !v.han; });
  const chuaGiao = mo.filter(function (v) { return !coNguoi(v) && (!v.han || v.han >= hn); }).sort(theoHan);
  let choDuyet = viec.filter(function (v) { return v.cho; }).length, choKhac = 0;
  try { choKhac = pheDuyet_(nd, { dem: true }).so || 0; } catch (e) {}
  const tuan = viec.filter(function (v) { return coNguoi(v) && v.han >= dauTuan && v.han <= cuoiTuan; });
  const xongTuan = tuan.filter(function (v) { return v.xong; }).length;
  const pctTuan = tuan.length ? Math.round(xongTuan / tuan.length * 100) : null;
  const dem = { tre: tre.length, chuaGiao: chuaGiao.length, choDuyet: choDuyet + choKhac, sap: sap.length, thieuHan: thieuHan.length, pctTuan: pctTuan };

  // Chương trình
  const ct = dct.ct.filter(function (c) { return c.trangThai === 'Đang chuẩn bị' || c.trangThai === 'Đã tổ chức'; }).map(function (c) {
    const ds = viec.filter(function (v) { return v.ct === c.ma; }), giao = ds.filter(coNguoi);
    const xong = giao.filter(function (v) { return v.xong; }).length;
    const tr = giao.filter(function (v) { return !v.xong && v.han && v.han < hn; }).length, cg = ds.filter(function (v) { return !v.xong && !coNguoi(v); }).length;
    const ngay = c.ngay || c.ngayKh || '', con = ngay ? Math.round((new Date(ngay) - new Date(hn)) / 864e5) : null;
    const pct = giao.length ? Math.round(xong / giao.length * 100) : 0;
    let muc = 'xanh';
    if (tr || (con !== null && con >= 0 && con <= 3 && pct < 70)) muc = 'do';
    else if (cg || (con !== null && con >= 0 && con <= 7 && pct < 50)) muc = 'vang';
    const ly = [];
    if (con !== null) ly.push(con > 0 ? 'còn ' + con + ' ngày' : con === 0 ? 'diễn ra hôm nay' : c.trangThai === 'Đã tổ chức' ? 'đã tổ chức, còn việc sau' : 'đã qua ngày ' + ngay.slice(8) + '/' + ngay.slice(5, 7));
    if (tr) ly.push(tr + ' việc trễ'); if (cg) ly.push(cg + ' việc chưa giao');
    if (muc !== 'xanh' && !tr && giao.length && pct < 70) ly.push('mới xong ' + pct + '%');
    if (!tr && !cg) ly.push(ds.length ? 'đúng tiến độ' : 'chưa có đầu việc');
    const nguoi = []; giao.forEach(function (v) { v.nguoi.forEach(function (t) { if (nguoi.indexOf(t) < 0) nguoi.push(t); }); });
    return { ma: c.ma, ten: c.ten, ngay: ngay, con: con, muc: muc, pct: pct, tong: ds.length, xong: xong, tre: tr, chuaGiao: cg, lyDo: ly.join(' · '), nguoi: nguoi.slice(0, 6), soNguoi: nguoi.length };
  }).sort(function (a, b) { const m = { do: 0, vang: 1, xanh: 2 }; return m[a.muc] - m[b.muc] || (a.ngay || '9999').localeCompare(b.ngay || '9999'); });

  // Lịch 14 ngày
  const ngayDs = []; for (let i = 0; i < 14; i++) ngayDs.push({ ngay: them(hn, i), su: [], soHan: 0 });
  const oNgay = function (iso) { return ngayDs.filter(function (x) { return x.ngay === iso; })[0]; };
  dct.ct.forEach(function (c) { const g = c.ngay || ''; const o = g && c.trangThai !== 'Đã huỷ' ? oNgay(g) : null; if (o) o.su.push({ loai: 'ct', ten: c.ten, ma: c.ma }); });
  hd4.forEach(function (h) { const o = oNgay(h.ngay); if (o && !(h.ct && o.su.some(function (s) { return s.ma === h.ct; }))) o.su.push({ loai: '4t', ten: h.ten }); });
  mo.forEach(function (v) { const o = v.han && coNguoi(v) ? oNgay(v.han) : null; if (o) o.soHan++; });
  try {
    const ht = hopThang_(nd);
    ht.nhom.forEach(function (n) { n.hop.forEach(function (h) { const o = h ? oNgay(h.ngay) : null; if (o) o.su.push({ loai: 'hop', ten: 'Họp ' + (tenNhom[n.ma] || n.ten) + (h.gio ? ' · ' + h.gio : '') }); }); });
  } catch (e) {}

  // Tải thành viên (việc đang làm = có người, chưa xong, chưa quá cũ)
  const tai = {};
  let tv = []; try { tv = tvCt_(); } catch (e) {}
  tv.forEach(function (t) { tai[t.ten] = { ten: t.ten, nhom: t.nhom, dang: 0, tre: 0 }; });
  mo.forEach(function (v) { v.nguoi.forEach(function (t) { const o = tai[t] || (tai[t] = { ten: t, nhom: [], dang: 0, tre: 0 }); o.dang++; if (v.han && v.han < hn) o.tre++; }); });
  const dsTai = Object.keys(tai).map(function (k) { return tai[k]; });
  const tb = dsTai.length ? dsTai.reduce(function (s, x) { return s + x.dang; }, 0) / dsTai.length : 0;
  const nguong = Math.max(8, Math.ceil(tb * 2));
  dsTai.forEach(function (x) { x.muc = x.dang >= nguong ? 'qua' : x.dang === 0 ? 'ranh' : ''; });
  dsTai.sort(function (a, b) { return b.dang - a.dang || a.ten.localeCompare(b.ten, 'vi'); });

  // Mức đầy đủ dữ liệu theo nhóm: việc chưa xong (60 ngày gần đây / sắp tới) có đủ người + hạn
  const dayDu = ['4t', 'nghiep-vu', 'csdl-csvc', 'noi-vu'].map(function (g) {
    const ds = mo.filter(function (v) { return v.ng === g; });
    const thieuN = ds.filter(function (v) { return !coNguoi(v); }).length, thieuH = ds.filter(function (v) { return !v.han; }).length;
    const du = ds.filter(function (v) { return coNguoi(v) && v.han; }).length;
    return { ma: g, ten: tenNhom[g], tong: ds.length, pct: ds.length ? Math.round(du / ds.length * 100) : null, thieuNguoi: thieuN, thieuHan: thieuH };
  });

  // Câu tóm tắt
  const ctDo = ct.filter(function (c) { return c.muc === 'do'; }), ctVang = ct.filter(function (c) { return c.muc === 'vang'; });
  let cau, on;
  if (ctDo.length) { on = false; cau = 'Cần chú ý: ' + ctDo.slice(0, 2).map(function (c) { return c.ten; }).join(', ') + (ctDo.length > 2 ? ' và ' + (ctDo.length - 2) + ' chương trình khác' : '') + ' đang chậm'; }
  else if (dem.tre) { on = false; cau = 'Có ' + dem.tre + ' việc trễ hạn cần xử lý'; }
  else if (ctVang.length || dem.chuaGiao) { on = true; cau = 'Ổn, nhưng còn ' + (dem.chuaGiao ? dem.chuaGiao + ' việc chưa giao người' : ctVang.length + ' chương trình cần giao thêm việc'); }
  else { on = true; cau = 'Mọi việc đang đúng tiến độ'; }

  const kq = { homNay: hn, dauTuan: dauTuan, cuoiTuan: cuoiTuan, dem: dem, truoc: mocNgay_(hn, dem), cau: cau, on: on,
    tuan: { tong: tuan.length, xong: xongTuan }, soCtChay: ct.length,
    ds: { tre: tre.slice(0, 40).map(gon), chuaGiao: chuaGiao.slice(0, 40).map(gon), sap: sap.slice(0, 40).map(gon), thieuHan: thieuHan.slice(0, 40).map(gon) },
    ct: ct, lich: ngayDs, tai: dsTai, dayDu: dayDu, loi: loi, luc: now.gio };
  try { CacheService.getScriptCache().put(DH.NHO, JSON.stringify(kq), 120); } catch (e) {}
  return kq;
}

/** Ghi số hôm nay (1 dòng / ngày) và trả số của khoảng 7 ngày trước (dòng gần nhất trong [−10, −7] ngày), không có thì null. */
function mocNgay_(hn, dem) {
  try {
    const s = damBaoTab_(sheetTruc_(), DH.TAB, DH.COT, [100, 80, 80, 80, 80, 80, 100]);
    s.getRange('A:A').setNumberFormat('@');
    const n = s.getLastRow(), rows = n > 1 ? s.getRange(2, 1, n - 1, DH.COT.length).getValues() : [];
    const dong = [hn, dem.tre, dem.chuaGiao, dem.choDuyet, dem.sap, dem.thieuHan, dem.pctTuan === null ? '' : dem.pctTuan];
    const i = rows.map(function (r) { return chuoi_(r[0]); }).indexOf(hn);
    if (i > -1) s.getRange(i + 2, 1, 1, dong.length).setValues([dong]); else s.appendRow(dong);
    const tu = themNgay_(hn, -10), den = themNgay_(hn, -7);
    const cu = rows.filter(function (r) { const d = chuoi_(r[0]); return d >= tu && d <= den; }).sort(function (a, b) { return chuoi_(b[0]).localeCompare(chuoi_(a[0])); })[0];
    if (!cu) return null;
    return { ngay: chuoi_(cu[0]), tre: Number(cu[1]) || 0, chuaGiao: Number(cu[2]) || 0, choDuyet: Number(cu[3]) || 0, sap: Number(cu[4]) || 0, thieuHan: Number(cu[5]) || 0,
      pctTuan: cu[6] === '' ? null : Number(cu[6]) };
  } catch (e) { return null; }
}
