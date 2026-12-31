/**
 * DASHBOARD NHÓM TRUYỀN THÔNG - THÔNG TIN (4T) — Ban Đoàn vụ
 *
 * Đọc trực tiếp các tab tháng (08.2026, 09.2026, ...) của sheet "Timeline 2026 - 2027".
 * Thành viên nhận việc / tick hoàn thành trên dashboard -> ghi ngược lại vào đúng ô trong sheet.
 * Sửa sheet -> dashboard tự cập nhật. Không cần sửa lại code khi thêm hoạt động hay thêm tab tháng.
 */

const CONFIG = {
  // Chỉ lấy các tab tháng từ mốc này trở về sau (tên tab dạng "08.2026")
  BAT_DAU: { thang: 8, nam: 2026 },

  // Mã nhóm: để trống '' = ai có link cũng nhận việc/tick được.
  // Điền ví dụ '4T2026' = phải nhập đúng mã mới ghi được (xem thì vẫn công khai).
  MA_NHOM: '',

  TIEU_DE: 'Dashboard nhóm Truyền thông - Thông tin',
  TAB_NHAT_KY: 'Nhật ký dashboard',

  // ID sheet Timeline không ghi ở đây (repo công khai): lưu ở Script Properties, khoá SHEET_TIMELINE
  SPREADSHEET_ID: ''
};

// Các việc con của mỗi hoạt động. "tieuDe" phải khớp tiêu đề cột ở dòng 1 của tab tháng.
const VIEC = [
  { key: 'ctt', tieuDe: 'Content Tuổi trẻ', loai: 'Viết bài' },
  { key: 'cvp', tieuDe: 'Content VPĐ', loai: 'Viết bài' },
  { key: 'dtt', tieuDe: 'Des Tuổi trẻ', loai: 'Thiết kế' },
  { key: 'dvp', tieuDe: 'Des VPĐ', loai: 'Thiết kế' },
  { key: 'photo', tieuDe: 'Chụp hình', loai: 'Chụp ảnh' },
  // 2 cột thêm sau (12/2026): chỉ hiện khi tab tháng có cột cùng tên (ô tick + "Người thực hiện" ngay bên phải, như các cột trên)
  { key: 'chinh', tieuDe: 'Chỉnh hình', loai: 'Chụp ảnh', khac: ['chỉnh ảnh', 'chỉnh sửa hình', 'chỉnh sửa ảnh'] },
  { key: 'dang', tieuDe: 'Đăng bài', loai: 'Đăng bài', khac: ['đăng tin'] }
];

const DONG_DU_LIEU_DAU = 3; // dòng 1-2 là tiêu đề

/* ---------------------------------------------------------------- web app */

/** Không còn phục vụ trang HTML cũ hay dữ liệu công khai: mọi thứ đi qua doPost và phải đăng nhập. */
function doGet() {
  try { chayCapNhat_(); } catch (err) {}
  return ContentService.createTextOutput(JSON.stringify({
    ok: false, canDangNhap: true,
    error: 'Dashboard Ban Đoàn vụ ở https://bandoanvu-vku.github.io/ và cần đăng nhập bằng tài khoản Google đã đăng ký.'
  })).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- tăng tốc: nhớ trong một lần gọi + bộ nhớ tạm nhiều phần ---------- */
// Mỗi lần gọi web app là một lần chạy mới, nên các biến dưới đây chỉ sống trong một yêu cầu.
const DO_ = { t0: 0, mo: 0, msMo: 0 };
const SS_NHO_ = {};
/** Mở spreadsheet theo ID, mỗi file chỉ mở một lần trong một yêu cầu. */
function moId_(id) {
  if (SS_NHO_[id]) return SS_NHO_[id];
  const t = Date.now(), ss = SpreadsheetApp.openById(id);
  DO_.mo++; DO_.msMo += Date.now() - t;
  SS_NHO_[id] = ss;
  return ss;
}
/** Đo thời gian từng hàm (chỉ khi quản lý gửi req._tg, để tìm chỗ chậm). Thời gian tính gộp cả hàm con. */
function batDoTG_() {
  const g = globalThis, tg = DO_.tg = {};
  Object.keys(g).forEach(function (k) {
    const f = g[k];
    if (typeof f !== 'function' || !/_$/.test(k) || /^(json_|batDoTG_|chuoi_|chuanHoa_|ngayISO_|gioChu_|phut_|themNgay_|thuCua_|prop_)$/.test(k)) return;
    try {
      g[k] = function () {
        const t = Date.now();
        try { return f.apply(this, arguments); } finally { const o = tg[k] || (tg[k] = [0, 0]); o[0]++; o[1] += Date.now() - t; }
      };
    } catch (e) {}
  });
}
let PROP_NHO_ = null;
/** Script Property (đọc một lần cho cả yêu cầu). */
function prop_(k) {
  if (!PROP_NHO_) PROP_NHO_ = PropertiesService.getScriptProperties().getProperties();
  return PROP_NHO_[k] || null;
}
/** CacheService giới hạn 100 KB một khoá: chuỗi dài được chia nhiều phần. */
function nhoDat_(khoa, chuoi, giay) {
  const c = CacheService.getScriptCache(), P = 90000, n = Math.ceil(chuoi.length / P) || 1;
  if (n === 1) { c.put(khoa, chuoi, giay); return; }
  const o = {}; o[khoa] = '#phan:' + n;
  for (let i = 0; i < n; i++) o[khoa + '#' + i] = chuoi.slice(i * P, (i + 1) * P);
  c.putAll(o, giay);
}
function nhoDoc_(khoa) {
  const c = CacheService.getScriptCache(), v = c.get(khoa);
  if (!v || v.indexOf('#phan:') !== 0) return v;
  const n = Number(v.slice(6)), ks = [];
  for (let i = 0; i < n; i++) ks.push(khoa + '#' + i);
  const m = c.getAll(ks);
  let s = '';
  for (let i = 0; i < n; i++) { if (m[ks[i]] == null) return null; s += m[ks[i]]; }
  return s;
}

/** Trang GitHub Pages gửi mọi yêu cầu qua đây (text/plain JSON). Trừ bước đăng nhập, mọi yêu cầu phải kèm phiên đăng nhập. */
function doPost(e) {
  DO_.t0 = Date.now();
  try { chayCapNhat_(); } catch (err) {}
  try {
    const body = JSON.parse(e.postData.contents);
    const req = body.req || {};
    if (body.action === 'dangNhap') return json_({ ok: true, data: dangNhap_(body.idToken) });

    let nd = nguoiDung_(body.token);
    DO_.nd = Date.now() - DO_.t0;
    if (req._tg && nd.vaiTro === 'quanLy') batDoTG_();
    // Quản lý xem thử bằng giao diện thành viên của một nhóm: chỉ các thao tác đọc, dữ liệu lọc như thành viên nhóm đó
    if (req.xemNhu) {
      if (nd.vaiTro !== 'quanLy' || !Object.prototype.hasOwnProperty.call(TEN_NHOM, req.xemNhu)) throw loiQuyen_('Không dùng được chế độ xem như thành viên.');
      const chiXem = CHI_XEM; void ['data', 'nhom', 'tongquan', 'cuaToi', 'lichTruc', 'thongKe', 'hoSo', 'taiLieu', 'camNang', 'cnXanh', 'kiemKe', 'hopNhom', 'congVan', 'muonTra', 'phanHoi', 'hienTrang', 'doanVu', 'nghiepVu', 'lichThanhVien', 'quanLyTruc', 'hoanCanh', 'vppKiemKe', 'vppGdn', 'veSinh', 'chuongTrinh', 'dieuHanh'];
      if (chiXem.indexOf(body.action) === -1) throw new Error('Đang xem bằng giao diện thành viên (chỉ xem). Chuyển về "Giao diện quản lý" ở thanh trên cùng để thao tác.');
      nd = Object.assign({}, nd, { vaiTro: 'thanhVien', nhom: [req.xemNhu], xemThu: true });
    }
    if (body.action === 'goiNhieu') return json_({ ok: true, data: goiNhieu_(nd, req) });
    const doc = bangDoc_(nd, req);
    if (Object.prototype.hasOwnProperty.call(doc, body.action)) {
      // Bộ nhớ câu trả lời (25-tinh-san.gs): đọc → trả bản đã tính nếu còn; ghi → đổi "phiên bản dữ liệu" để mọi bản đã tính hết hiệu lực
      const tl = TS.DOC.indexOf(body.action) > -1 && !req._tg, khoa = tl ? khoaTl_(body.action, nd, req) : '';
      if (tl && req.moi !== true) { const co = nhoDoc_(khoa); if (co) { DO_.nho = 1; return json_({ ok: true, data: JSON.parse(co) }); } }
      if (!laDoc_(body.action)) tangPhienBanDl_(body.action);
      const kq = doc[body.action]();
      if (tl) { try { nhoDat_(khoa, JSON.stringify(kq), TS.TTL); } catch (e) {} }
      return json_({ ok: true, data: kq });
    }

    const ghi = { nhanViec: nhanViec, boNhan: boNhan, danhDauXong: danhDauXong, nhomGhi: nhomGhi };
    tangPhienBanDl_(body.action);
    if (!Object.prototype.hasOwnProperty.call(ghi, body.action)) throw new Error('Yêu cầu không hợp lệ.');
    canNhom_(nd, body.action === 'nhomGhi' ? String(req.nhom || '') : '4t');
    req.ten = nd.ten; // tên lấy từ tài khoản đã đăng nhập, không tin tên trang gửi lên
    return json_({ ok: true, data: ghi[body.action](req) });
  } catch (err) {
    return json_({
      ok: false, error: String((err && err.message) || err),
      canDangNhap: !!(err && err.canDangNhap), khongQuyen: !!(err && err.khongQuyen)
    });
  }
}

/** Đọc nhiều action trong MỘT lần gọi web app (trình duyệt tải sẵn các trang hay mở, đỡ ~2 giây chờ mỗi lần gọi).
 *  req.ds = [[action, req], …] (tối đa 10, chỉ action đọc); dùng chung bộ nhớ câu trả lời như doPost; quá ~20 giây thì dừng, phần còn lại trả thieu. */
function goiNhieu_(nd, req) {
  const ds = Array.isArray(req.ds) ? req.ds.slice(0, 10) : [], kq = [];
  for (let i = 0; i < ds.length; i++) {
    const a = String(ds[i] && ds[i][0] || ''), r = (ds[i] && typeof ds[i][1] === 'object' && ds[i][1]) || {};
    if (Date.now() - DO_.t0 > 20000) { kq.push({ ok: false, thieu: true }); continue; }
    if (a === 'goiNhieu' || !laDoc_(a)) { kq.push({ ok: false, error: 'Không đọc gộp được: ' + a }); continue; }
    if (nd.xemThu && CHI_XEM.indexOf(a) === -1) { kq.push({ ok: false, error: 'Chỉ xem.' }); continue; }
    try {
      const doc = bangDoc_(nd, r);
      if (!Object.prototype.hasOwnProperty.call(doc, a)) throw new Error('Yêu cầu không hợp lệ.');
      const tl = TS.DOC.indexOf(a) > -1, khoa = tl ? khoaTl_(a, nd, r) : '';
      let d = null;
      if (tl) { const co = nhoDoc_(khoa); if (co) d = JSON.parse(co); }
      if (!d) { d = doc[a](); if (tl) { try { nhoDat_(khoa, JSON.stringify(d), TS.TTL); } catch (e) {} } }
      kq.push({ ok: true, data: d });
    } catch (err) { kq.push({ ok: false, error: String((err && err.message) || err) }); }
  }
  return { kq: kq };
}

/** Bảng mọi hành động (đọc + ghi) của web app cho một người dùng; dùng chung cho doPost và việc tính sẵn ở nền. */
function bangDoc_(nd, req) {
return {
    toi: function () { return nd; },
    data: function () { canNhom_(nd, '4t'); const d = Object.assign({}, layDuLieu(req.moi === true)); d.nutSheet = nutSheet_(nd, '4t'); try { ganCtChoData_(nd, d); } catch (e) { d.loiGanCt = String(e.message || e); } try { inAnChoData_(d); } catch (e) {} try { mayAnhChoData_(d); } catch (e) {} try { d.sinhNhat = sinhNhatSap_(d); } catch (e) { d.sinhNhat = { ds: [], loi: String(e.message || e) }; } return d; },
    ganCt4t: function () { return ganCt4t_(nd, req); },
    datInAn4t: function () { return datInAn4t_(nd, req); },
    mayAnh4t: function () { return mayAnh4t_(nd, req); },
    nhom: function () { const n = String(req.n || ''); canNhom_(nd, n); const d = layNhom(n, req.moi === true); if (n === NHOM_CSVC) { try { d.viecTuDong = viecCongVanNhiemVu_(nd.ten); } catch (e) { d.viecTuDong = []; } } d.nutSheet = nutSheet_(nd, n); return d; },
    dieuHanh: function () { const d = dieuHanh_(nd, req); d.nutSheet = nutSheet_(nd, 'chung'); return d; },
    tongquan: function () { const d = locTongQuan_(layTongQuan(req.moi === true), nd); if (nd.vaiTro === 'quanLy') d.nutSheet = nutSheet_(nd, 'chung'); return d; },
    cuaToi: function () { const o = cuaToi_(nd, req.moi === true); o.truc = trucTuanNay_(nd); try { if (nd.nhom.indexOf(NHOM_CSVC) > -1) o.viec = o.viec.concat(viecCongVanNhiemVu_(nd.ten)); } catch (e) {} try { o.viec = o.viec.concat(viecCtCuaToi_(nd.ten)); } catch (e) {} try { if (nd.nhom.indexOf(NHOM_CSVC) > -1 && !nd.xemThu) o.gdn = gdnChoNhan_(); } catch (e) {} return o; },
    lichTruc: function () { const d = lichTruc_(nd, req.tuan); d.nutSheet = nutSheet_(nd, 'truc'); try { d.veSinh = tomTatVeSinh_(nd); } catch (e) { d.veSinh = null; } return d; },
    dangKyTruc: function () { return dangKyTruc_(nd, req); },
    huyTruc: function () { return huyTruc_(nd, req); },
    diemDanh: function () { return diemDanh_(nd, req); },
    datViTri: function () { return datViTri_(nd, req); },
    guiYeuCau: function () { return guiYeuCau_(nd, req); },
    rutYeuCau: function () { return rutYeuCau_(nd, req); },
    duyetTruc: function () { return duyetTruc_(nd, req); },
    pheDuyet: function () { return pheDuyet_(nd, req); },
    thongKe: function () { return thongKe_(nd, req); },
    hoSo: function () { return hoSoCuaToi_(nd); },
    luuHoSo: function () { return luuHoSo_(nd, req); },
    luuLichHoc: function () { return luuLichHoc_(nd, req); },
    luuLichThi: function () { return luuLichThi_(nd, req); },
    lichThanhVien: function () { return lichThanhVien_(nd); },
    quanLyTruc: function () { return quanLyTruc_(nd, req); },
    hoanCanh: function () { return hoanCanh_(nd); },
    veSinh: function () { return veSinh_(nd, req); },
    chuongTrinh: function () { return chuongTrinh_(nd); },
    luuChuongTrinh: function () { return luuChuongTrinh_(nd, req); },
    luuVeSinh: function () { return luuVeSinh_(nd, req); },
    vppKiemKe: function () { return vppKiemKe_(nd, req); },
    vppGdn: function () { return vppGdn_(nd); },
    luuVppGdn: function () { return luuVppGdn_(nd, req); },
    luuNguonHoanCanh: function () { return luuNguonHoanCanh_(nd, req); },
    luuQuanLyTruc: function () { return luuQuanLyTruc_(nd, req); },
    taiLieu: function () { return taiLieu_(nd); },
    luuTaiLieu: function () { return luuTaiLieu_(nd, req); },
    camNang: function () { return camNang_(nd); },
    luuCamNang: function () { return luuCamNang_(nd, req); },
    caiDat: function () { return caiDat_(nd); },
    luuCaiDat: function () { return luuCaiDat_(nd, req); },
    cnXanh: function () { return cnXanh_(nd); },
    luuViecCnXanh: function () { return luuViecCnXanh_(nd, req); },
    luuCnXanh: function () { return luuCnXanh_(nd, req); },
    xinVangCnXanh: function () { return xinVangCnXanh_(nd, req); },
    rutXinVangCnXanh: function () { return rutXinVangCnXanh_(nd, req); },
    duyetCnXanh: function () { return duyetCnXanh_(nd, req); },
    kiemKe: function () { return kiemKe_(nd); },
    congVan: function () { return congVan_(nd); },
    congVanDi: function () { return congVanDi_(nd); },
    chiDoan: function () { return chiDoan_(nd, req); },
    dongBoChiDoan: function () { return dongBoChiDoan_(nd); },
    thuSoTongHop: function () { return thuSoTongHop_(nd, req); },
    thuSoTaoLoat: function () { return thuSoTaoLoat_(nd, req); },
    luuViecCongVan: function () { return luuViecCongVan_(nd, req); },
    muonTra: function () { return muonTra_(nd); },
    hienTrang: function () { return hienTrang_(nd); },
    doanVu: function () { return doanVu_(nd); },
    nghiepVu: function () { return nghiepVu_(nd, req); },
    luuNghiepVu: function () { return luuNghiepVu_(nd, req); },
    luuHienTrang: function () { return luuHienTrang_(nd, req); },
    luuMuonVe: function () { return luuMuonVe_(nd, req); },
    luuChoMuon: function () { return luuChoMuon_(nd, req); },
    luuLienKet: function () { return luuLienKet_(nd, req); },
    phanHoi: function () { return phanHoi_(nd); },
    guiPhanHoi: function () { return guiPhanHoi_(nd, req); },
    xuLyPhanHoi: function () { return xuLyPhanHoi_(nd, req); },
    luuKiemKe: function () { return luuKiemKe_(nd, req); },
    hopNhom: function () { return hopNhom_(nd, req); },
    luuHopNhom: function () { return luuHopNhom_(nd, req); },
    hopDiemDanh: function () { return hopDiemDanh_(nd, req); },
    hopThang: function () { return hopThang_(nd); },
    giaoViecDs: function () { return giaoViecDs_(nd); },
    giaoViec: function () { return giaoViec_(nd, req); },
    giao4tDs: function () { return giao4tDs_(nd, req); },
    giao4t: function () { return giao4t_(nd, req); },
    duyetViecDs: function () { return duyetViecDs_(nd); },
    duyetViec: function () { return duyetViec_(nd, req); },
    quanLySuaTruc: function () { return quanLySuaTruc_(nd, req); },
    congBoTruc: function () { return congBoTruc_(nd, req); }
  };
}

function json_(o) {
  // Thời gian xử lý ở máy chủ (ms) để đo tốc độ: tổng, đến lúc xác định người dùng, số file mở và thời gian mở
  if (DO_.t0) o.ms = { tong: Date.now() - DO_.t0, nd: DO_.nd || 0, mo: DO_.mo, msMo: DO_.msMo, nho: DO_.nho || 0 };
  if (DO_.tg) o.ms.tg = Object.keys(DO_.tg).map(function (k) { return [k, DO_.tg[k][0], DO_.tg[k][1]]; })
    .sort(function (a, b) { return b[2] - a[2]; }).slice(0, 25);
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Lấy toàn bộ dữ liệu. Kết quả được nhớ tạm 90 giây để mở nhanh; moi = true thì đọc lại sheet ngay. */
function layDuLieu(moi) {
  if (moi !== true) {
    const nho = nhoLay_('data');
    if (nho) { nho.thanhVien = hopNhat_(nho.thanhVien, themTuTaiKhoan_('4t')); return nho; }
  }
  const d = docDuLieu_(moSheet_());
  luuNho_(d);
  return d;
}

function luuNho_(d) {
  nhoGhi_('data', d);
  try { CacheService.getScriptCache().remove('tongquan'); } catch (err) {}
}

/** Bộ nhớ tạm giữ 6 giờ. Mỗi lần lấy ra có kèm "tuoi" = số giây kể từ lúc đọc sheet, để trang biết khi nào cần đọc lại. */
function nhoGhi_(khoa, d) {
  d.tuoi = 0;
  try { nhoDat_(khoa, JSON.stringify({ luc: Date.now(), d: d }), 21600); } catch (err) {}
}

function nhoLay_(khoa) {
  const nho = nhoDoc_(khoa);
  if (!nho) return null;
  const o = JSON.parse(nho);
  if (!o || !o.d || !o.luc) return null;
  o.d.tuoi = Math.max(0, Math.round((Date.now() - o.luc) / 1000));
  return o.d;
}

/** Thành viên tự nhận một việc còn trống. */
function nhanViec(req) {
  return ghi_(req, function (o, ten) {
    const dangGiu = chuoi_(o.oNguoi.getValue());
    if (dangGiu && dangGiu !== ten) throw new Error('Việc này đã có ' + dangGiu + ' nhận rồi.');
    o.oNguoi.setValue(ten);
    return 'Nhận việc';
  });
}

/** Bỏ nhận (chỉ việc của chính mình và chưa tick xong). */
function boNhan(req) {
  return ghi_(req, function (o, ten) {
    if (chuoi_(o.oNguoi.getValue()) !== ten) throw new Error('Bạn chỉ bỏ nhận được việc của chính mình.');
    if (o.oTick.getValue() === true) throw new Error('Việc đã tick hoàn thành, hãy bỏ tick trước.');
    o.oNguoi.setValue('');
    return 'Bỏ nhận';
  });
}

/** Tick / bỏ tick hoàn thành (chỉ việc của chính mình). */
function danhDauXong(req) {
  return ghi_(req, function (o, ten) {
    if (chuoi_(o.oNguoi.getValue()) !== ten) throw new Error('Bạn chỉ cập nhật được việc của chính mình.');
    const xong = req.xong === true;
    if (typeof o.oTick.getValue() !== 'boolean') o.oTick.insertCheckboxes();
    o.oTick.setValue(xong);
    return xong ? 'Tick hoàn thành' : 'Bỏ tick hoàn thành';
  });
}

/* ------------------------------------------------------------------- ghi */

function ghi_(req, thaoTac) {
  req = req || {};
  if (CONFIG.MA_NHOM && String(req.ma || '').trim() !== CONFIG.MA_NHOM) {
    throw new Error('Mã nhóm chưa đúng.');
  }
  const khoa = LockService.getScriptLock();
  khoa.waitLock(20000);
  try {
    const ss = moSheet_();
    const tab = String(req.tab || '');
    if (!laTabThang_(tab)) throw new Error('Tab không hợp lệ.');
    const sheet = ss.getSheetByName(tab);
    if (!sheet) throw new Error('Không tìm thấy tab ' + tab + '.');

    const duLieu = docDuLieu_(ss);
    const ten = chuoi_(req.ten);
    if (duLieu.thanhVien.indexOf(ten) === -1) throw new Error('Hãy chọn tên của bạn trước.');

    const dong = Number(req.dong);
    const tieuDe = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const cot = timCot_(tieuDe);
    const viec = VIEC.filter(function (v) { return v.key === req.key; })[0];
    if (!viec || cot[viec.key] === undefined || !(dong >= DONG_DU_LIEU_DAU)) throw new Error('Việc không hợp lệ.');

    // Sheet có thể vừa bị chèn/xoá dòng: kiểm tra đúng hoạt động trước khi ghi
    const tenHD = chuoi_(sheet.getRange(dong, cot.ten + 1).getValue());
    if (!tenHD || tenHD !== chuoi_(req.hoatDong)) {
      throw new Error('Sheet vừa được chỉnh sửa. Dashboard đã tải lại, bạn thao tác lại giúp nhé.');
    }

    const hanhDong = thaoTac({
      oTick: sheet.getRange(dong, cot[viec.key] + 1),
      oNguoi: sheet.getRange(dong, cot[viec.key] + 2)
    }, ten);

    ghiNhatKy_(ss, [new Date(), ten, hanhDong, tab, tenHD, viec.tieuDe]);
    SpreadsheetApp.flush();
    const moiNhat = docDuLieu_(ss);
    luuNho_(moiNhat);
    return moiNhat;
  } finally {
    khoa.releaseLock();
  }
}

function ghiNhatKy_(ss, dong) {
  let sheet = ss.getSheetByName(CONFIG.TAB_NHAT_KY);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.TAB_NHAT_KY);
    sheet.appendRow(['Thời điểm', 'Người thao tác', 'Hành động', 'Tab', 'Hoạt động', 'Việc']);
  }
  // Cột Tab ghi dạng chữ để Sheets không tự đổi "11.2026" thành ngày / số
  if (dong[3] !== undefined) dong = dong.slice(0, 3).concat(["'" + dong[3]], dong.slice(4));
  sheet.appendRow(dong);
}

/* ------------------------------------------------------------------- đọc */

function moSheet_() {
  const id = prop_('SHEET_TIMELINE') || CONFIG.SPREADSHEET_ID;
  return id ? moId_(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function laTabThang_(ten) {
  const m = /^(\d{1,2})\.(\d{4})$/.exec(String(ten).trim());
  if (!m) return null;
  const thang = Number(m[1]), nam = Number(m[2]);
  if (thang < 1 || thang > 12) return null;
  if (nam * 12 + thang < CONFIG.BAT_DAU.nam * 12 + CONFIG.BAT_DAU.thang) return null;
  return { thang: thang, nam: nam };
}

function docDuLieu_(ss) {
  const muiGio = ss.getSpreadsheetTimeZone();
  const cacThang = [];
  const thanhVien = [];
  const themTV = function (ten) {
    ten = chuoi_(ten);
    if (ten && thanhVien.indexOf(ten) === -1) thanhVien.push(ten);
  };

  ss.getSheets().forEach(function (sheet) {
    const tab = sheet.getName();
    const tn = laTabThang_(tab);
    if (!tn) return;
    const o = docTab_(sheet.getDataRange().getValues(), muiGio);
    if (!o) return;
    o.dsThanhVien.forEach(themTV);
    cacThang.push({ tab: tab, thang: tn.thang, nam: tn.nam, hoatDong: o.hoatDong });
  });

  // Người có tên trong ô "Người thực hiện" nhưng chưa có ở bảng thành viên
  cacThang.forEach(function (t) {
    t.hoatDong.forEach(function (h) {
      h.viec.forEach(function (v) { themTV(v.nguoi); });
    });
  });

  // Người được ghi nhóm này trong sheet "Tài khoản dashboard" nhưng chưa có tên trong Timeline
  themTuTaiKhoan_('4t').forEach(themTV);

  cacThang.sort(function (a, b) { return (a.nam * 12 + a.thang) - (b.nam * 12 + b.thang); });
  return {
    tieuDe: CONFIG.TIEU_DE,
    tenSheet: ss.getName(),
    canMa: !!CONFIG.MA_NHOM,
    thanhVien: thanhVien,
    cacThang: cacThang
  };
}

/** Đổi mảng giá trị của một tab tháng thành danh sách hoạt động. Trả null nếu tab không đúng mẫu. */
function docTab_(giaTri, muiGio) {
  if (!giaTri.length) return null;
  const cot = timCot_(giaTri[0]);
  if (cot.ten === undefined) return null;

  const lay = function (dong, k) { return cot[k] === undefined ? '' : dong[cot[k]]; };
  const hoatDong = [];

  for (let i = DONG_DU_LIEU_DAU - 1; i < giaTri.length; i++) {
    const dong = giaTri[i];
    const ten = chuoi_(lay(dong, 'ten'));
    if (!ten) continue;
    hoatDong.push({
      dong: i + 1,
      ten: ten,
      ngay: ngayISO_(lay(dong, 'ngay'), muiGio),
      mucDo: chuoi_(lay(dong, 'mucDo')),
      moTa: chuoi_(lay(dong, 'moTa')),
      viTri: chuoi_(lay(dong, 'viTri')),
      thuMuc: chuoi_(lay(dong, 'thuMuc')),
      ghiChu: chuoi_(lay(dong, 'ghiChu')),
      truongNhomTick: laTrue_(lay(dong, 'tienDo')),
      viec: VIEC.filter(function (v) { return cot[v.key] !== undefined; }).map(function (v) {
        return {
          key: v.key,
          xong: laTrue_(dong[cot[v.key]]),
          nguoi: chuoi_(dong[cot[v.key] + 1])
        };
      })
    });
  }

  // Bảng thành viên nằm bên phải: tìm ô "Họ và Tên" rồi đọc các tên bên dưới
  const dsThanhVien = [];
  timO: for (let r = 0; r < Math.min(giaTri.length, 15); r++) {
    for (let c = 0; c < giaTri[r].length; c++) {
      if (chuanHoa_(giaTri[r][c]) !== 'họ và tên') continue;
      let trong = 0;
      for (let k = r + 1; k < giaTri.length && trong < 3; k++) {
        const ten = chuoi_(giaTri[k][c]);
        if (ten) { dsThanhVien.push(ten); trong = 0; } else { trong++; }
      }
      break timO;
    }
  }

  return { hoatDong: hoatDong, dsThanhVien: dsThanhVien };
}

/** Tìm vị trí cột theo tiêu đề dòng 1 (nên chèn thêm cột vào sheet vẫn không hỏng). */
function timCot_(dongTieuDe) {
  const tim = function (ten, khac) {
    const can = [ten].concat(khac || []).map(chuanHoa_);
    for (let c = 0; c < dongTieuDe.length; c++) if (can.indexOf(chuanHoa_(dongTieuDe[c])) > -1) return c;
    return undefined;
  };
  const cot = {
    tienDo: tim('Tiến độ'), mucDo: tim('Mức độ'), thuMuc: tim('Thư mục'), ngay: tim('Thời gian'),
    ten: tim('Tên hoạt động'), moTa: tim('Mô tả'), viTri: tim('Vị trí đăng'), ghiChu: tim('Ghi chú')
  };
  VIEC.forEach(function (v) { cot[v.key] = tim(v.tieuDe, v.khac); });
  return cot;
}

/* --------------------------------------------------------------- tiện ích */

function chuoi_(v) {
  return v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim();
}

function chuanHoa_(v) {
  return chuoi_(v).toLowerCase();
}

function laTrue_(v) {
  return v === true || String(v).toUpperCase() === 'TRUE';
}

function ngayISO_(v, muiGio) {
  if (Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v)) {
    return Utilities.formatDate(v, muiGio, 'yyyy-MM-dd');
  }
  const m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(chuoi_(v)); // dd/MM/yyyy
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return null;
}
