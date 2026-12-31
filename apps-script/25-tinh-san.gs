/* ------------------------------------------------ Tính sẵn & bộ nhớ câu trả lời (23/12/2026) */
/*
 * Mục đích: trang mở nhanh hơn mà vẫn đọc từ Google Sheet và vẫn kiểm tra đăng nhập / quyền như cũ.
 *  - Câu trả lời của các hành động ĐỌC nặng (TS.DOC) được nhớ theo (hành động, email, tham số, "phiên bản dữ liệu") trong TS.TTL giây.
 *  - Hành động GHI đổi "phiên bản dữ liệu" của mảng nó đụng tới → bản đã nhớ của mảng đó hết hiệu lực ngay, lần đọc sau tính lại.
 *    2 mảng: 'truc' (đăng ký / điểm danh / yêu cầu / duyệt ca / công bố / vệ sinh / cài đặt) và 'chung' (mọi thứ khác).
 *    Đọc lichTruc chỉ phụ thuộc 'truc'; cuaToi, pheDuyet, dieuHanh phụ thuộc cả hai; còn lại phụ thuộc 'chung'.
 *  - Sửa tay trực tiếp trên sheet: tối đa ~TS.TTL giây mới thấy (hoặc bấm "Cập nhật" = req.moi bỏ qua bộ nhớ).
 *  - Hàm tinhSan() chạy theo lịch 5 phút/lần (cài một lần bằng batTinhSan() trong trình sửa Apps Script): tính sẵn các trang của quản lý
 *    (Tổng quan, Chờ duyệt, Chương trình, 4T…) và trang nhóm + chương trình của mọi thành viên, để lần mở đầu tiên cũng nhanh.
 * Lưu ý: hành động có tự ghi theo giờ (veSinh tự chốt sau 17:00) KHÔNG đưa vào TS.DOC.
 */
const TS = {
  // KHÔNG nhớ lichTruc / cuaToi: phụ thuộc giờ phút (buổi đang trực, mở / khoá đăng ký, điểm danh)
  DOC: ['dieuHanh', 'pheDuyet', 'duyetViecDs', 'data', 'tongquan', 'chuongTrinh', 'nhom', 'thongKe', 'hopThang', 'giao4tDs', 'giaoViecDs'],
  TTL: 600,
  GHI_TRUC: ['dangKyTruc', 'huyTruc', 'diemDanh', 'datViTri', 'guiYeuCau', 'rutYeuCau', 'duyetTruc', 'luuQuanLyTruc', 'quanLySuaTruc', 'congBoTruc', 'luuVeSinh', 'luuCaiDat'],
  DOC_TRUC: [], DOC_CA_HAI: ['pheDuyet', 'dieuHanh', 'thongKe'],
  // tính sẵn cho quản lý: [hành động, tham số giống trang gửi lên]
  NEN_QL: [['pheDuyet', { dem: true }], ['dieuHanh', {}], ['pheDuyet', {}], ['duyetViecDs', {}], ['chuongTrinh', {}], ['data', {}], ['giao4tDs', {}], ['tongquan', {}]]
  // thành viên: trang nhóm của mình (data cho 4T, nhom cho nhóm khác) — xem tinhSan()
};
// Hành động chỉ đọc (không làm cũ dữ liệu): danh sách "xem như thành viên" + bộ nhớ + vài hành động đọc khác
const CHI_XEM = ['goiNhieu', 'chiDoan', 'thuSoTongHop', 'data', 'nhom', 'tongquan', 'cuaToi', 'lichTruc', 'thongKe', 'hoSo', 'taiLieu', 'camNang', 'cnXanh', 'kiemKe', 'hopNhom', 'congVan', 'congVanDi', 'muonTra', 'phanHoi', 'hienTrang', 'doanVu', 'nghiepVu',
  'lichThanhVien', 'quanLyTruc', 'hoanCanh', 'vppKiemKe', 'vppGdn', 'veSinh', 'chuongTrinh', 'dieuHanh'];
function laDoc_(a) { return CHI_XEM.indexOf(a) > -1 || TS.DOC.indexOf(a) > -1 || ['toi', 'caiDat'].indexOf(a) > -1; }

function phienBanDl_(mang) {
  const c = CacheService.getScriptCache(), k = 'dv2:' + mang; let v = c.get(k);
  if (!v) { v = String(Date.now() % 1e8); c.put(k, v, 21600); }
  return v;
}
/** Gọi trước khi thực hiện một hành động ghi. */
function tangPhienBanDl_(action) {
  const mang = TS.GHI_TRUC.indexOf(action) > -1 ? 'truc' : 'chung';
  try { CacheService.getScriptCache().put('dv2:' + mang, String(Date.now() % 1e8) + Math.floor(Math.random() * 100), 21600); } catch (e) {}
}
function dvCho_(action) {
  if (TS.DOC_TRUC.indexOf(action) > -1) return phienBanDl_('truc');
  if (TS.DOC_CA_HAI.indexOf(action) > -1) return phienBanDl_('chung') + '.' + phienBanDl_('truc');
  return phienBanDl_('chung');
}
function khoaTl_(action, nd, req) {
  const r = {};
  Object.keys(req || {}).sort().forEach(function (k) {
    if (k === '_tg' || k === 'moi' || k === 'token') return;
    const v = req[k]; if (v === undefined || v === null || v === false || v === '') return;
    r[k] = v;
  });
  return 'tl2:' + dvCho_(action) + ':' + action + ':' + nd.email + ':' + JSON.stringify(r);
}

/** Chạy theo lịch: tính lại (làm mới) câu trả lời cho các trang hay mở — cả khi sheet bị sửa tay, tối đa ~5 phút là thấy. */
function tinhSan() {
  const bd = Date.now(), tk = bangTaiKhoan_(), kq = { tinh: 0, loi: [] };
  const chay = function (email, ds) {
    let nd; try { nd = hoSo_(email); } catch (e) { return; }
    ds.forEach(function (x) {
      if (Date.now() - bd > 300000) return; // chừa thời gian, lịch chạy tối đa 6 phút
      const req = JSON.parse(JSON.stringify(x[1])), khoa = khoaTl_(x[0], nd, req);
      try { const d = bangDoc_(nd, req)[x[0]](); nhoDat_(khoa, JSON.stringify(d), TS.TTL); kq.tinh++; }
      catch (e) { if (!e.khongQuyen) kq.loi.push(x[0] + ' (' + nd.ten + '): ' + (e.message || e)); }
    });
  };
  tinhSanChiDoan_(); // thống kê chi đoàn từ sheet nguồn (nặng) — tính lại mỗi giờ
  const emails = Object.keys(tk);
  emails.filter(function (e) { return tk[e].quanLy; }).forEach(function (e) { chay(e, TS.NEN_QL); });
  emails.filter(function (e) { return !tk[e].quanLy; }).forEach(function (e) {
    let nd; try { nd = hoSo_(e); } catch (er) { return; }
    chay(e, nd.nhom.map(function (g) { return g === '4t' ? ['data', {}] : ['nhom', { n: g }]; }).concat([['chuongTrinh', {}]]));
  });
  console.log('tinhSan: ' + JSON.stringify(kq) + ' trong ' + (Date.now() - bd) + ' ms');
  return kq;
}

/** Chạy MỘT LẦN trong trình sửa Apps Script để cài lịch tính sẵn 5 phút / lần (Google sẽ hỏi cấp quyền "chạy theo lịch"). Chạy lại = cài lại. */
function batTinhSan() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tinhSan') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('tinhSan').timeBased().everyMinutes(5).create();
  return tinhSan();
}
/** Tắt lịch tính sẵn (nếu cần). */
function tatTinhSan() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tinhSan') ScriptApp.deleteTrigger(t); });
}
