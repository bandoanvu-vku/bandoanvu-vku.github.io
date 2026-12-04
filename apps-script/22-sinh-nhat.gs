/* ------------------------------------------------ 4T: sinh nhật thành viên sắp tới (để lên plan content sinh nhật) */
/*
 * Nguồn ngày sinh: sheet "Quản lý Đoàn vụ" (link khoá `qldv`, của Văn phòng Đoàn, CHỈ ĐỌC), tab "Danh sách ban đoàn vụ", cột "Họ và Tên" + "Ngày sinh".
 * Chỉ lấy người đang có trong sheet tài khoản (thành viên hiện tại). Chỉ trả về ngày/tháng, KHÔNG trả năm sinh.
 * Ngày đọc theo chữ đang hiện trên sheet, hiểu là ngày/tháng/năm (sheet để định dạng kiểu Mỹ nhưng người nhập theo ngày/tháng — như sổ công văn).
 * Cửa sổ: từ hôm nay đến hết Chủ nhật tuần sau; đánh dấu đã có hoạt động "Sinh nhật <tên>" trong Timeline chưa.
 * Trả về trong action `data` (trang 4T): d.sinhNhat = { ds: [...], loi }.
 */
const SN_NHO = 'sinhnhat1';

/** [{ ten, dm: 'MM-DD' }] — nhớ 6 giờ. */
function docNgaySinh_() {
  try { const co = CacheService.getScriptCache().get(SN_NHO); if (co) return JSON.parse(co); } catch (e) {}
  const ss = moSheetLienKet_('qldv', 'sheet Quản lý Đoàn vụ');
  const s = ss.getSheetByName('Danh sách ban đoàn vụ') || ss.getSheets().filter(function (x) { return /danh sách ban đoàn vụ/i.test(x.getName()); })[0];
  if (!s || s.getLastRow() < 2) return [];
  const n = Math.min(s.getLastRow(), 400), w = s.getLastColumn();
  const v = s.getRange(1, 1, n, w).getValues(), hien = s.getRange(1, 1, n, w).getDisplayValues();
  let h = -1;
  for (let i = 0; i < Math.min(8, n); i++) if (v[i].some(function (c) { return chuanHoa_(c) === 'mã sinh viên'; })) { h = i; break; }
  if (h < 0) return [];
  const td = v[h].map(chuanHoa_), cTen = td.indexOf('họ và tên'), cNs = td.indexOf('ngày sinh');
  if (cTen < 0 || cNs < 0) return [];
  const kq = [];
  for (let i = h + 1; i < n; i++) {
    const ten = chuoi_(v[i][cTen]); if (!ten) continue;
    const iso = ngayHienCv_(hien[i][cNs]); if (!iso) continue;
    kq.push({ ten: ten, dm: iso.slice(5) });
  }
  try { CacheService.getScriptCache().put(SN_NHO, JSON.stringify(kq), 21600); } catch (e) {}
  return kq;
}

function sinhNhatSap_(d4t) {
  const nay = bayGio_().ngay, p = nay.split('-'), hom = new Date(+p[0], +p[1] - 1, +p[2]);
  const thu = hom.getDay(), denCN = (7 - thu) % 7 + 7; // hết Chủ nhật tuần sau
  const cuoiTuanNay = new Date(hom.getTime()); cuoiTuanNay.setDate(hom.getDate() + (7 - thu) % 7);
  const iso = function (x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
  const ngay = {};
  for (let k = 0; k <= denCN; k++) { const x = new Date(hom.getTime()); x.setDate(hom.getDate() + k); ngay[iso(x).slice(5)] = { iso: iso(x), con: k, thu: x.getDay(), tuan: x <= cuoiTuanNay ? 'nay' : 'sau' }; }
  // thành viên hiện tại (sheet tài khoản)
  const tk = {}, bang = bangTaiKhoan_();
  Object.keys(bang).forEach(function (em) { tk[chuanHoa_(bang[em].ten)] = bang[em]; });
  // hoạt động "sinh nhật" trong Timeline
  const hd = [];
  ((d4t && d4t.cacThang) || []).forEach(function (t) { t.hoatDong.forEach(function (h) { if (/sinh nhật/i.test(h.ten)) hd.push({ tab: t.tab, ten: h.ten, ngay: h.ngay || '', ch: chuanHoa_(h.ten) }); }); });
  const ds = [], ns = docNgaySinh_(), theoThang = {};
  let khop = 0;
  ns.forEach(function (x) { if (tk[chuanHoa_(x.ten)]) { khop++; const m = x.dm.slice(0, 2); theoThang[m] = (theoThang[m] || 0) + 1; } });
  ns.forEach(function (x) {
    const g = ngay[x.dm]; if (!g) return;
    const t = tk[chuanHoa_(x.ten)]; if (!t) return;
    const ten = chuanHoa_(x.ten), ngan = ten.split(' ').slice(-2).join(' ');
    const co = hd.filter(function (h) { return h.ch.indexOf(ten) > -1 || (h.ch.indexOf(ngan) > -1 && (!h.ngay || h.ngay.slice(5) === x.dm)); })
      .sort(function (a, b) { return (a.ngay.slice(5) === x.dm ? 0 : 1) - (b.ngay.slice(5) === x.dm ? 0 : 1); })[0];
    ds.push({ ten: t.ten, nhom: t.nhom || [], ngay: g.iso, con: g.con, thu: g.thu, tuan: g.tuan, daCo: co ? { tab: co.tab, ten: co.ten, ngay: co.ngay } : null });
  });
  ds.sort(function (a, b) { return a.con - b.con || a.ten.localeCompare(b.ten, 'vi'); });
  // đối chiếu: hoạt động "Sinh nhật <tên>" trong Timeline có ngày trùng ngày/tháng sinh đọc được không
  let dung = 0, soSanh = 0, dao = 0;
  ns.forEach(function (x) { const t = chuanHoa_(x.ten); hd.forEach(function (h) { if (h.ch.indexOf(t) > -1 && h.ngay) { soSanh++; if (h.ngay.slice(5) === x.dm) dung++; else if (h.ngay.slice(5) === x.dm.slice(3) + '-' + x.dm.slice(0, 2)) dao++; } }); });
  return { ds: ds, doiChieu: { soSanh: soSanh, dung: dung, dao: dao }, soNgaySinh: ns.length, soKhop: khop, soTv: Object.keys(tk).length, theoThang: theoThang, homNay: nay, denNgay: iso(new Date(hom.getFullYear(), hom.getMonth(), hom.getDate() + denCN)) };
}
