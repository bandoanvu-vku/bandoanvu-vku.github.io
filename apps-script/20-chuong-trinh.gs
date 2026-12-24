/* ------------------------------------------------ Chương trình (từ kế hoạch tổ chức trong sheet công văn đi) */
/*
 * Mỗi chương trình gắn với một kế hoạch trong sheet công văn đi (số hiệu dạng "147-KH/ĐTN"; sheet CHỈ ĐỌC, của Văn phòng Đoàn),
 * có thể gắn thêm văn bản liên quan (tờ trình, thông báo…) theo số hiệu. Đầu việc chia theo "Thuộc" = chung | mã nhóm,
 * và giai đoạn Trước / Trong / Sau chương trình. Khi tạo, đổ sẵn mẫu đầu việc của các nhóm được chọn (MAU_CT), sửa / thêm / huỷ tuỳ chương trình.
 * Lưu ở 2 tab của sheet lịch trực: "Chương trình" + "Chương trình - đầu việc". Không xoá dòng: huỷ = trạng thái "Đã huỷ".
 * Quyền: mọi thành viên xem; Nghiệp vụ + quản lý tạo / sửa chương trình và mọi đầu việc; thành viên nhóm X thêm / sửa / giao việc thuộc X;
 * ai cũng nhận việc chung, thành viên nhóm nhận việc nhóm mình; người làm đổi trạng thái việc của mình.
 * Đóng góp (chưa tính điểm, chỉ liệt kê): Nội vụ + quản lý xem tất cả, thành viên chỉ xem dòng của mình.
 * actions: chuongTrinh, luuChuongTrinh {viec: tao | sua | trangThaiCt | themViec | suaViec | huyViec | nhan | boNhan | trangThai}; cuaToi gộp việc chương trình của mình (tuDong 'ct').
 */
const CT = {
  TAB: 'Chương trình', TAB_V: 'Chương trình - đầu việc',
  COT: ['Mã', 'Số kế hoạch', 'Tên chương trình', 'Ngày kế hoạch', 'Ngày tổ chức', 'Đến ngày', 'Link kế hoạch', 'Văn bản liên quan', 'Phụ trách', 'Trạng thái', 'Ghi chú',
    'Tạo bởi', 'Tạo lúc', 'Cập nhật bởi', 'Cập nhật lúc'],
  COT_V: ['Mã', 'Mã chương trình', 'Thuộc', 'Giai đoạn', 'Tên việc', 'Người làm', 'Hạn', 'Trạng thái', 'Ghi chú', 'Tạo bởi', 'Tạo lúc', 'Cập nhật bởi', 'Cập nhật lúc'],
  TT: ['Đang chuẩn bị', 'Đã tổ chức', 'Hoàn tất', 'Đã huỷ'],
  TT_V: ['Chưa làm', 'Đang làm', 'Hoàn thành', 'Đã huỷ'],
  GD: ['Trước', 'Trong', 'Sau'],
  THUOC: ['chung', '4t', 'nghiep-vu', 'csdl-csvc', 'noi-vu'],
  NHO: 'ct1'
};
/** Mẫu đầu việc theo nhóm: [giai đoạn, tên việc]. Chỉ là gợi ý ban đầu, mỗi chương trình sửa / thêm / huỷ tuỳ ý. */
const MAU_CT = {
  '4t': [], // 4T: việc truyền thông lấy từ hoạt động Timeline đã gắn chương trình (21-4t-chuong-trinh.gs); vẫn thêm tay được việc ngoài Timeline
  'nghiep-vu': [['Trước', 'Lập kế hoạch chương trình'], ['Trước', 'Thông tri triệu tập (số công văn đi)'], ['Trước', 'Giấy mời'], ['Trước', 'Tờ trình'],
    ['Trước', 'Thông báo (văn bản hành chính)'], ['Trước', 'Tạo form điểm danh'], ['Sau', 'Tổng hợp điểm danh'], ['Sau', 'Theo dõi, lưu trữ bảng điểm (nếu có)'],
    ['Sau', 'Giấy chứng nhận (nếu có)'], ['Sau', 'Ký nhận (nếu có)']],
  'csdl-csvc': [['Trước', 'Lấy số, lưu công văn'], ['Trước', 'Giấy đề nghị mượn phòng / vật dụng (nếu cần)'], ['Trước', 'Chuẩn bị khăn khay, lọ hoa'],
    ['Trước', 'Bảng tên đại biểu, khách mời'], ['Sau', 'Thu hồi, trả vật dụng đã mượn']],
  'noi-vu': [['Trước', 'Chuẩn bị hậu cần'], ['Trong', 'Hậu cần trong chương trình'], ['Sau', 'Dọn dẹp, tổng kết hậu cần']],
  'chung': [['Trong', 'Hỗ trợ tổ chức (setup, đón đại biểu)'], ['Trong', 'Tổ thư ký: bảng điểm (nếu có)']]
};

// Giấy đề nghị (CSDL - CSVC): làm trước chương trình 4 ngày (muộn nhất 3 ngày); chỉ 1 người nhận; có thể đánh dấu "Không cần GĐN".
const GDN = { RE: /giấy đề nghị|\bgđn\b/i, TRUOC: 4, MUON: 3, TEN: 'Giấy đề nghị mượn phòng / vật dụng (nếu cần)', KHONG_CAN: 'Không cần giấy đề nghị' };
function laGdn_(v) { return GDN.RE.test(v.ten || ''); }
function hanGdn_(c) { return c && c.ngay ? themNgay_(c.ngay, -GDN.TRUOC) : ''; }
/** Bổ sung thông tin GĐN cho một đầu việc khi trả về trình duyệt (hạn mặc định theo ngày chương trình). */
function moViecCt_(v, c) {
  if (!laGdn_(v)) return v;
  return Object.assign({}, v, { gdn: true, han: v.han || hanGdn_(c), hanMuon: c && c.ngay ? themNgay_(c.ngay, -GDN.MUON) : '' });
}
/** GĐN của các chương trình sắp tới chưa ai nhận, chưa xong (nhắc trên Trang chủ thành viên CSDL - CSVC). */
function gdnChoNhan_() {
  const d = docCt_(), hn = bayGio_().ngay, ct = {};
  d.ct.forEach(function (c) { if (c.trangThai === CT.TT[0] && (!c.ngay || c.ngay >= hn)) ct[c.ma] = c; });
  return d.viec.filter(function (v) { return ct[v.ct] && laGdn_(v) && v.trangThai !== 'Đã huỷ' && v.trangThai !== 'Hoàn thành' && !v.nguoi.length; }).map(function (v) {
    const c = ct[v.ct], x = moViecCt_(v, c);
    return { id: v.id, ten: v.ten, ct: c.ma, tenCt: c.ten, ngayCt: c.ngay, han: x.han, hanMuon: x.hanMuon };
  }).sort(function (a, b) { return (a.han || '9') < (b.han || '9') ? -1 : 1; });
}

function laKeHoach_(x) { return /-\s*KH\s*\//i.test(x.so) || /^\s*(KH|kế hoạch)\b/i.test(x.trichYeu); }
function tenTuKeHoach_(t) { return chuoi_(t).replace(/^\s*(KH|kế hoạch)\s*(tổ chức\s*)?/i, '').replace(/^[\s:–-]+/, '').trim(); }
function dsTen_(s) { return chuoi_(s).split(/\s*[;,]\s*/).filter(String); }
function laNvQl_(nd) { return nd.vaiTro === 'quanLy' || (nd.nhom || []).indexOf(NHOM_NV) > -1; }
function quanLyThuoc_(nd, thuoc) { return laNvQl_(nd) || (thuoc !== 'chung' && (nd.nhom || []).indexOf(thuoc) > -1); }
function ngayCt_(v) { const t = chuoi_(v); if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t; return ngayISO_(v, MUI_GIO) || ''; } // ô ngày lưu dạng chữ yyyy-mm-dd

/** Văn bản đi (số, ngày, trích yếu, pdf, docs) — nhớ 10 phút. */
function vanBanDi_() {
  try { const co = nhoDoc_('ctvb2'); if (co) return JSON.parse(co); } catch (e) {}
  const ds = dongCvDi_().ds.filter(function (x) { return x.so && x.trichYeu; })
    .map(function (x) { return { so: x.so, ngay: x.ngay, trichYeu: x.trichYeu, pdf: x.pdf, docs: x.docs }; });
  try { nhoDat_('ctvb2', JSON.stringify(ds), 600); } catch (e) {}
  return ds;
}
function docCt_() {
  try { const co = CacheService.getScriptCache().get(CT.NHO); if (co) return JSON.parse(co); } catch (e) {}
  const ss = sheetTruc_(), d = { ct: [], viec: [] };
  const a = ss.getSheetByName(CT.TAB), b = ss.getSheetByName(CT.TAB_V);
  if (a && a.getLastRow() > 1) d.ct = a.getRange(2, 1, a.getLastRow() - 1, CT.COT.length).getValues().map(function (r, i) {
    return { dong: i + 2, ma: chuoi_(r[0]), so: chuoi_(r[1]), ten: chuoi_(r[2]), ngayKh: ngayCt_(r[3]), ngay: ngayCt_(r[4]), denNgay: ngayCt_(r[5]), link: chuoi_(r[6]),
      vanBan: dsTen_(r[7]), phuTrach: chuoi_(r[8]), trangThai: chuoi_(r[9]) || CT.TT[0], ghiChu: chuoi_(r[10]), taoBoi: chuoi_(r[11]), taoLuc: lucChu_(r[12]),
      capNhat: chuoi_(r[13]) ? chuoi_(r[13]) + ' · ' + lucChu_(r[14]) : '' };
  }).filter(function (x) { return x.ma; });
  if (b && b.getLastRow() > 1) d.viec = b.getRange(2, 1, b.getLastRow() - 1, CT.COT_V.length).getValues().map(function (r, i) {
    return { dong: i + 2, id: chuoi_(r[0]), ct: chuoi_(r[1]), thuoc: chuoi_(r[2]) || 'chung', gd: chuoi_(r[3]) || 'Trước', ten: chuoi_(r[4]), nguoi: dsTen_(r[5]),
      han: ngayCt_(r[6]), trangThai: chuoi_(r[7]) || CT.TT_V[0], ghiChu: chuoi_(r[8]), capNhat: chuoi_(r[11]) ? chuoi_(r[11]) + ' · ' + lucChu_(r[12]) : '' };
  }).filter(function (x) { return x.id && x.ct; });
  try { CacheService.getScriptCache().put(CT.NHO, JSON.stringify(d), 300); } catch (e) {}
  return d;
}
function xoaNhoCt_() { try { CacheService.getScriptCache().remove(CT.NHO); } catch (e) {} }

/** Thành viên hiện tại (sheet tài khoản): tên + nhóm, bỏ quản lý không thuộc nhóm. */
function tvCt_() {
  const bang = bangTaiKhoan_(), o = {};
  Object.keys(bang).forEach(function (em) { const t = bang[em]; if (t.quanLy && !(t.nhom || []).length) return; if (!o[t.ten]) o[t.ten] = { ten: t.ten, nhom: t.nhom || [] }; });
  return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return a.ten.localeCompare(b.ten, 'vi'); });
}

function chuongTrinh_(nd) {
  const d = docCt_(), noiVu = laNoiVu_(nd), taoCt = laNvQl_(nd) && !nd.xemThu;
  let vb = [], loiVb = '';
  try { vb = vanBanDi_(); } catch (e) { loiVb = String(e.message || e); }
  const theoSo = {}; vb.forEach(function (x) { theoSo[chuanHoa_(x.so)] = x; });
  const conHieuLuc = d.ct.filter(function (c) { return c.trangThai !== 'Đã huỷ'; });
  const daGan = {}; conHieuLuc.forEach(function (c) { [c.so].concat(c.vanBan).forEach(function (s) { if (s) daGan[chuanHoa_(s)] = c.ma; }); });
  let tl = { theoCt: {}, nguoi: {} }, loiTl = '';
  try { tl = tl4tTheoCt_(); } catch (e) { loiTl = String(e.message || e); }
  const ds = d.ct.map(function (c) {
    const o = Object.assign({}, c);
    o.tl = tl.theoCt[c.ma] || [];
    o.viec = d.viec.filter(function (v) { return v.ct === c.ma; }).map(function (v) { return moViecCt_(v, c); });
    o.vb = [c.so].concat(c.vanBan).filter(String).map(function (s) { const x = theoSo[chuanHoa_(s)]; return x ? x : { so: s, ngay: '', trichYeu: '(không thấy trong sheet công văn đi)', pdf: '', docs: '' }; });
    return o;
  }).sort(function (a, b) { const x = a.ngay || a.ngayKh || '', y = b.ngay || b.ngayKh || ''; return x < y ? 1 : x > y ? -1 : 0; });
  // Đóng góp: theo tên người làm (đầu việc chưa huỷ của chương trình chưa huỷ)
  const tv = tvCt_(), dong = {};
  tv.forEach(function (p) { dong[p.ten] = { ten: p.ten, nhom: p.nhom, ct: {}, chung: [0, 0], nhomV: [0, 0], viec: [] }; });
  const ctMa = {}; conHieuLuc.forEach(function (c) { ctMa[c.ma] = c; });
  d.viec.forEach(function (v) {
    const c = ctMa[v.ct]; if (!c || v.trangThai === 'Đã huỷ') return;
    v.nguoi.forEach(function (ten) {
      const r = dong[ten] || (dong[ten] = { ten: ten, nhom: [], ct: {}, chung: [0, 0], nhomV: [0, 0], viec: [], ngoai: true });
      const xong = v.trangThai === 'Hoàn thành' ? 1 : 0, k = v.thuoc === 'chung' ? 'chung' : 'nhomV';
      r[k][0] += xong; r[k][1]++; r.ct[c.ma] = 1;
      r.viec.push({ ct: c.ma, tenCt: c.ten, ten: v.ten, thuoc: v.thuoc, gd: v.gd, han: v.han, trangThai: v.trangThai });
    });
  });
  // Việc 4T trên Timeline: gắn chương trình (tl) / truyền thông riêng của nhóm (rieng4t)
  Object.keys(tl.nguoi).forEach(function (ten) {
    const x = tl.nguoi[ten], r = dong[ten] || (dong[ten] = { ten: ten, nhom: ['4t'], ct: {}, chung: [0, 0], nhomV: [0, 0], viec: [], ngoai: true });
    r.tl = [0, 0]; r.rieng4t = x.rieng.slice();
    // Liệt kê cả việc truyền thông riêng để dòng chi tiết khớp con số (trước chỉ đếm, không liệt kê → "6/7" nhưng "chưa nhận việc nào")
    r.viecRieng = (x.dsRieng || []).map(function (v) { return { ten: v.viec + ' · ' + v.hd, tab: v.tab, han: v.han, trangThai: v.xong ? 'Hoàn thành' : 'Đã nhận' }; })
      .sort(function (a, b) { return a.han < b.han ? 1 : a.han > b.han ? -1 : 0; });
    x.ds.forEach(function (v) {
      const c = ctMa[v.ma]; if (!c) return;
      r.tl[1]++; if (v.xong) r.tl[0]++; r.ct[c.ma] = 1;
      r.viec.push({ ct: c.ma, tenCt: c.ten, ten: v.viec + ' · ' + v.hd, thuoc: '4t', gd: 'Timeline', han: v.han, trangThai: v.xong ? 'Hoàn thành' : 'Đã nhận' });
    });
  });
  let dongGop = Object.keys(dong).map(function (k) { const r = dong[k]; r.soCt = Object.keys(r.ct).length; delete r.ct; return r; })
    .sort(function (a, b) { const n = function (r) { return r.chung[1] + r.nhomV[1] + (r.tl ? r.tl[1] : 0); }; return n(b) - n(a) || a.ten.localeCompare(b.ten, 'vi'); });
  if (!noiVu) dongGop = dongGop.filter(function (r) { return r.ten === nd.ten; });
  return {
    ds: ds, dongGop: dongGop, loiTl: loiTl, xemTatCa: noiVu, toi: nd.ten, homNay: bayGio_().ngay, loiVb: loiVb,
    quyen: { taoCt: taoCt, nhom: nd.xemThu ? [] : (laNvQl_(nd) ? CT.THUOC.slice() : (nd.nhom || []).slice()), cuaToi: nd.nhom || [], xemThu: !!nd.xemThu },
    keHoach: taoCt ? vb.filter(function (x) { return laKeHoach_(x) && !daGan[chuanHoa_(x.so)]; }).slice(-40).reverse().map(function (x) { return Object.assign({ goiY: tenTuKeHoach_(x.trichYeu) }, x); }) : [],
    tatVb: taoCt ? vb.slice(-200).reverse().map(function (x) { return { so: x.so, ngay: x.ngay, trichYeu: x.trichYeu }; }) : [],
    tv: tv.map(function (p) { return { ten: p.ten, nhom: p.nhom }; }),
    mau: MAU_CT, cfg: { tt: CT.TT, ttV: CT.TT_V, gd: CT.GD, thuoc: CT.THUOC }
  };
}

function luuChuongTrinh_(nd, req) {
  const viec = String(req.viec || ''), ten = nd.ten, now = new Date();
  const txt = function (v, max, ten2) { const s = chuoi_(v).slice(0, max || 300); if (ten2 && !s) throw new Error('Nhập ' + ten2 + '.'); return s; };
  const ngay = function (v) { const s = chuoi_(v); if (s && !/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('Ngày không hợp lệ.'); return s; };
  const tvCo = {}; tvCt_().forEach(function (p) { tvCo[p.ten] = p; });
  const nguoiHopLe = function (ds) {
    ds = (Array.isArray(ds) ? ds : dsTen_(ds)).map(chuoi_).filter(String);
    ds.forEach(function (n) { if (!tvCo[n]) throw new Error('"' + n + '" không có trong danh sách thành viên.'); });
    return ds.filter(function (n, i) { return ds.indexOf(n) === i; }).slice(0, 15);
  };
  voiKhoa_(function () {
    const ss = sheetTruc_();
    const a = damBaoTab_(ss, CT.TAB, CT.COT, [70, 120, 280, 100, 100, 100, 200, 200, 140, 110, 200, 140, 130, 140, 130]);
    const b = damBaoTab_(ss, CT.TAB_V, CT.COT_V, [80, 70, 90, 70, 260, 200, 100, 100, 200, 140, 130, 140, 130]);
    a.getRange('B:B').setNumberFormat('@'); a.getRange('D:F').setNumberFormat('@'); b.getRange('G:G').setNumberFormat('@');
    xoaNhoCt_();
    const d = docCt_();
    const timCt = function (ma) { const c = d.ct.filter(function (x) { return x.ma === ma; })[0]; if (!c) throw new Error('Không thấy chương trình.'); return c; };
    const timV = function (id) { const v = d.viec.filter(function (x) { return x.id === id; })[0]; if (!v) throw new Error('Không thấy đầu việc.'); return v; };
    const maMoi = function (dsMa, dau) { let n = 0; dsMa.forEach(function (m) { const k = Number(String(m).replace(/\D/g, '')); if (k > n) n = k; }); return function () { n++; return dau + ('000' + n).slice(-Math.max(3, String(n).length)); }; };
    const maV = maMoi(d.viec.map(function (v) { return v.id; }), 'V');
    const themV = function (ma, thuoc, gd, tenV, nguoi, han, gc) {
      if (CT.THUOC.indexOf(thuoc) === -1) throw new Error('Chọn việc thuộc nhóm nào.');
      if (CT.GD.indexOf(gd) === -1) throw new Error('Chọn giai đoạn.');
      b.appendRow([maV(), ma, thuoc, gd, tenV, nguoi.join('; '), han, CT.TT_V[0], gc, ten, now, '', '']);
    };
    const ghiV = function (v, cot, gt) { b.getRange(v.dong, cot).setValue(gt); b.getRange(v.dong, 12, 1, 2).setValues([[ten, now]]); };
    const canCt = function () { if (!laNvQl_(nd)) throw loiQuyen_('Chỉ nhóm Nghiệp vụ và quản lý tạo / sửa chương trình.'); };

    if (viec === 'tao' || viec === 'sua') {
      canCt();
      const so = txt(req.so, 60), vanBan = (Array.isArray(req.vanBan) ? req.vanBan : []).map(function (x) { return txt(x, 60); }).filter(String).slice(0, 30);
      const tenCt = txt(req.ten, 250, 'tên chương trình'), tt = CT.TT.indexOf(req.trangThai) > -1 ? req.trangThai : CT.TT[0];
      const trung = d.ct.filter(function (c) { return c.trangThai !== 'Đã huỷ' && so && c.so === so && c.ma !== req.ma; })[0];
      if (trung) throw new Error('Kế hoạch ' + so + ' đã có chương trình "' + trung.ten + '".');
      let link = txt(req.link, 500);
      if (so && !link) { try { const x = vanBanDi_().filter(function (y) { return chuanHoa_(y.so) === chuanHoa_(so); })[0]; if (x) link = x.pdf || x.docs || ''; } catch (e) {} }
      const hang = [so, tenCt, ngay(req.ngayKh), ngay(req.ngay), ngay(req.denNgay), link, vanBan.join('; '), txt(req.phuTrach, 120), tt, txt(req.ghiChu, 1000)];
      if (viec === 'tao') {
        const ma = maMoi(d.ct.map(function (c) { return c.ma; }), 'CT')();
        a.appendRow([ma].concat(hang).concat([ten, now, '', '']));
        const hanG = hang[3] ? themNgay_(hang[3], -GDN.TRUOC) : '';
        let coGdn = false;
        (Array.isArray(req.mau) ? req.mau : []).forEach(function (th) { (MAU_CT[th] || []).forEach(function (m) { const g = GDN.RE.test(m[1]); if (g) coGdn = true; themV(ma, th, m[0], m[1], [], g ? hanG : '', ''); }); });
        // Chương trình nào cũng có việc giấy đề nghị của CSDL - CSVC (không cần thì bấm "Không cần GĐN")
        if (!coGdn) themV(ma, NHOM_CSVC, 'Trước', GDN.TEN, [], hanG, '');
      } else {
        const c = timCt(req.ma);
        a.getRange(c.dong, 2, 1, hang.length).setValues([hang]);
        a.getRange(c.dong, 14, 1, 2).setValues([[ten, now]]);
      }
    } else if (viec === 'trangThaiCt') {
      canCt();
      const c = timCt(req.ma), tt = String(req.trangThai || '');
      if (CT.TT.indexOf(tt) === -1) throw new Error('Trạng thái không hợp lệ.');
      if (tt !== 'Đã huỷ' && c.trangThai === 'Đã huỷ') {
        const trung = d.ct.filter(function (x) { return x.ma !== c.ma && x.trangThai !== 'Đã huỷ' && c.so && x.so === c.so; })[0];
        if (trung) throw new Error('Kế hoạch ' + c.so + ' đã có chương trình khác "' + trung.ten + '".');
      }
      a.getRange(c.dong, 10).setValue(tt);
      a.getRange(c.dong, 14, 1, 2).setValues([[ten, now]]);
    } else if (viec === 'themViec') {
      const c = timCt(req.ma), thuoc = String(req.thuoc || '');
      if (!quanLyThuoc_(nd, thuoc)) throw loiQuyen_('Bạn chỉ thêm được việc của nhóm mình.');
      if (c.trangThai === 'Đã huỷ') throw new Error('Chương trình đã huỷ.');
      const ngV = nguoiHopLe(req.nguoi), tenV = txt(req.tenViec, 250, 'tên việc');
      if (GDN.RE.test(tenV) && ngV.length > 1) throw new Error('Giấy đề nghị chỉ giao cho 1 người.');
      themV(c.ma, thuoc, String(req.gd || ''), tenV, ngV, ngay(req.han) || (GDN.RE.test(tenV) ? hanGdn_(c) : ''), txt(req.ghiChu, 1000));
    } else if (viec === 'suaViec') {
      const v = timV(req.id), thuoc = String(req.thuoc || v.thuoc);
      if (!quanLyThuoc_(nd, v.thuoc) || !quanLyThuoc_(nd, thuoc)) throw loiQuyen_('Bạn chỉ sửa được việc của nhóm mình.');
      if (CT.GD.indexOf(req.gd) === -1) throw new Error('Chọn giai đoạn.');
      if (GDN.RE.test(chuoi_(req.tenViec)) && nguoiHopLe(req.nguoi).length > 1) throw new Error('Giấy đề nghị chỉ giao cho 1 người.');
      b.getRange(v.dong, 3, 1, 5).setValues([[thuoc, req.gd, txt(req.tenViec, 250, 'tên việc'), nguoiHopLe(req.nguoi).join('; '), ngay(req.han)]]);
      b.getRange(v.dong, 9).setValue(txt(req.ghiChu, 1000));
      b.getRange(v.dong, 12, 1, 2).setValues([[ten, now]]);
    } else if (viec === 'huyViec') {
      const v = timV(req.id);
      if (!quanLyThuoc_(nd, v.thuoc)) throw loiQuyen_('Bạn chỉ huỷ được việc của nhóm mình.');
      ghiV(v, 8, req.moLai ? CT.TT_V[0] : 'Đã huỷ');
    } else if (viec === 'nhan' || viec === 'boNhan') {
      const v = timV(req.id);
      if (v.trangThai === 'Đã huỷ') throw new Error('Việc này đã huỷ.');
      if (viec === 'nhan') {
        if (v.thuoc !== 'chung' && !quanLyThuoc_(nd, v.thuoc)) throw loiQuyen_('Việc này của nhóm ' + (TEN_NHOM[v.thuoc] || v.thuoc) + '.');
        if (!tvCo[ten]) throw new Error('Tài khoản của bạn chưa có trong danh sách thành viên.');
        if (laGdn_(v) && v.nguoi.length && v.nguoi.indexOf(ten) === -1) throw new Error(v.nguoi.join(', ') + ' đã nhận giấy đề nghị này rồi (mỗi giấy đề nghị chỉ 1 người làm).');
        if (v.nguoi.indexOf(ten) === -1) ghiV(v, 6, v.nguoi.concat([ten]).join('; '));
      } else {
        if (v.trangThai === 'Hoàn thành') throw new Error('Việc đã hoàn thành, không bỏ nhận được.');
        ghiV(v, 6, v.nguoi.filter(function (n) { return n !== ten; }).join('; '));
      }
    } else if (viec === 'khongCan') {
      const v = timV(req.id);
      if (!laGdn_(v)) throw new Error('Chỉ việc giấy đề nghị mới đánh dấu "Không cần" được.');
      if (!quanLyThuoc_(nd, v.thuoc)) throw loiQuyen_('Chỉ thành viên nhóm ' + (TEN_NHOM[v.thuoc] || v.thuoc) + ' (hoặc Nghiệp vụ / quản lý) xác nhận được.');
      if (v.trangThai === 'Hoàn thành') throw new Error('Giấy đề nghị đã làm xong.');
      b.getRange(v.dong, 8, 1, 2).setValues([['Đã huỷ', GDN.KHONG_CAN + ' — ' + ten + ' xác nhận ' + Utilities.formatDate(now, MUI_GIO, 'dd/MM')]]);
      b.getRange(v.dong, 12, 1, 2).setValues([[ten, now]]);
    } else if (viec === 'trangThai') {
      const v = timV(req.id), tt = String(req.trangThai || '');
      if (['Chưa làm', 'Đang làm', 'Hoàn thành'].indexOf(tt) === -1) throw new Error('Trạng thái không hợp lệ.');
      if (v.nguoi.indexOf(ten) === -1 && !quanLyThuoc_(nd, v.thuoc)) throw loiQuyen_('Chỉ người làm hoặc nhóm phụ trách đổi được trạng thái.');
      if (tt === 'Hoàn thành' && !v.nguoi.length) throw new Error('Việc chưa có người làm.');
      ghiV(v, 8, tt);
    } else throw new Error('Thao tác không hợp lệ.');
    xoaNhoCt_();
  });
  return chuongTrinh_(nd);
}

/** Việc chương trình của tôi, gộp vào Trang chủ (cuaToi.viec). */
function viecCtCuaToi_(ten) {
  const d = docCt_(), ct = {};
  d.ct.forEach(function (c) { if (c.trangThai !== 'Đã huỷ') ct[c.ma] = c; });
  return d.viec.filter(function (v) { return ct[v.ct] && v.trangThai !== 'Đã huỷ' && v.nguoi.indexOf(ten) > -1; }).map(function (v) {
    const c = ct[v.ct];
    return { nhom: v.thuoc, tuDong: 'ct', ct: c.ma, ten: v.ten, vaiTro: (v.thuoc === 'chung' ? 'Việc chung' : 'Việc nhóm') + ' · ' + v.gd + ' chương trình',
      han: v.han || (laGdn_(v) ? hanGdn_(c) : '') || c.ngay || '', xong: v.trangThai === 'Hoàn thành', trangThai: v.trangThai, mang: c.ten };
  });
}
