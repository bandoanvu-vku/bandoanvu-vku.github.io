/**
 * Thu sổ Đoàn — tích hợp dữ liệu sẵn có (Trâm, 31/12/2026)
 *  - Tổng quan chi đoàn (nguonCd_, bản sao sheet Quản lý sổ Đoàn, CHỈ ĐỌC): số SV, chưa vào Đoàn, số sổ đã có "Ngày nộp sổ".
 *  - Folder Minh chứng thu sổ Đoàn (LIEN_KET `minhChungSoDoan`, CHỈ ĐỌC): file danh sách chi đoàn gửi, khớp chi đoàn theo mã trong tên file.
 *  Đọc folder cần quyền Drive (chỉ đọc): lần đầu chạy hàm `capQuyenDrive` trong trình sửa Apps Script (cửa sổ ẩn danh chỉ có vanborapper).
 *  Không gửi danh sách sinh viên lên trình duyệt — chỉ số theo chi đoàn + tên / link file.
 */
const TSO = { CACHE_FILE: 'mcthuso1', TTL_FILE: 600 };

function capQuyenDrive() {
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, ['https://www.googleapis.com/auth/drive.readonly']);
  const id = idTuLink_(lienKet_().minhChungSoDoan || '');
  if (!id) { Logger.log('Đã có quyền Drive (chưa dán link folder Minh chứng thu sổ Đoàn ở Cài đặt).'); return; }
  Logger.log('Đã có quyền Drive. Folder: ' + DriveApp.getFolderById(id).getName());
}

/** File trong folder minh chứng (kể cả thư mục con 1 cấp). { ok, ds:[{ten,url,ngay}] } hoặc { loi } */
function fileMinhChung_(moi) {
  const id = idTuLink_(lienKet_().minhChungSoDoan || '');
  if (!id) return { loi: 'chuaLink' };
  if (!moi) { const s = nhoDoc_(TSO.CACHE_FILE + ':' + id); if (s) try { return JSON.parse(s); } catch (e) {} }
  let kq;
  try {
    const ds = [], goc = DriveApp.getFolderById(id);
    const them = function (f, thuMuc) {
      ds.push({ ten: f.getName(), url: f.getUrl(), ngay: Utilities.formatDate(f.getLastUpdated(), MUI_GIO, 'yyyy-MM-dd'), tm: thuMuc || '' });
    };
    let it = goc.getFiles(); while (it.hasNext() && ds.length < 500) them(it.next());
    const con = goc.getFolders();
    while (con.hasNext()) { const c = con.next(), ten = c.getName(); const it2 = c.getFiles(); while (it2.hasNext() && ds.length < 500) them(it2.next(), ten); }
    kq = { ok: true, ds: ds, ten: goc.getName() };
  } catch (e) {
    const m = String(e && e.message || e);
    kq = { loi: /permission|quyền|authoriz|scope/i.test(m) ? 'quyen' : 'khong', chiTiet: m.slice(0, 200) };
    return kq; // lỗi không nhớ — cấp quyền xong là thấy ngay
  }
  nhoDat_(TSO.CACHE_FILE + ':' + id, JSON.stringify(kq), TSO.TTL_FILE);
  return kq;
}

/** Mã chi đoàn xuất hiện trong tên file (khớp dài nhất, không dính chữ / số liền kề). */
function cdTrongTen_(ten, dsCd) {
  const T = ' ' + String(ten).toUpperCase().replace(/[^A-Z0-9]+/g, ' ') + ' ';
  const T2 = String(ten).toUpperCase();
  const kq = dsCd.filter(function (c) {
    const C = c.toUpperCase();
    if (T.indexOf(' ' + C + ' ') > -1) return true;
    const re = new RegExp('(^|[^A-Z0-9])' + C.replace(/[^A-Z0-9]/g, '') + '(?![A-Z0-9])');
    return re.test(T2);
  });
  // bỏ mã là phần đầu của mã dài hơn cũng khớp (vd. 25IT và 25ITE)
  return kq.filter(function (c) { return !kq.some(function (d) { return d !== c && d.toUpperCase().indexOf(c.toUpperCase()) === 0 && d.length > c.length; }); });
}

function quyenThuSo_(nd) {
  if (nd.vaiTro !== 'quanLy' && layNhom(NHOM_NV, false).thanhVien.indexOf(nd.ten) === -1) throw loiQuyen_('Chỉ nhóm Nghiệp vụ và quản lý xem được.');
}

/** action thuSoTongHop: số liệu theo chi đoàn + file minh chứng đã khớp + thẻ trên bảng Thu sổ. */
function thuSoTongHop_(nd, req) {
  quyenThuSo_(nd);
  const m = nguonCd_(false), mc = fileMinhChung_(!!(req && req.moi) && !nd.xemThu);
  const cd = m.ketNoi ? m.cd.map(function (o) { return { ten: o.ten, khoa: o.khoa, sv: o.sv, chua: o.chua, nop: o.nop, lc: o.lc || '' }; }) : [];
  const ten = cd.map(function (o) { return o.ten; });
  const file = (mc.ds || []).filter(function (f) { return !/^\(?mẫu\)?/i.test(f.ten.trim()) && !/^\(?mau\)?\b/i.test(f.ten.trim()); })
    .map(function (f) { return { ten: f.ten, url: f.url, ngay: f.ngay, tm: f.tm, cd: cdTrongTen_(f.ten + ' ' + f.tm, ten) }; });
  return { ketNoi: !!m.ketNoi, cd: cd, file: file, loiFile: mc.loi || '', tenFolder: mc.ten || '', luc: m.luc || null, ghi: !nd.xemThu };
}

/** action thuSoTaoLoat {dot, ds:[tên chi đoàn]}: tạo thẻ "Đã nộp – chờ kiểm tra" từ dữ liệu sẵn có; bỏ qua chi đoàn đã có thẻ (chưa huỷ). */
function thuSoTaoLoat_(nd, req) {
  const so = SO_NV.thuSo, NH = nhomSo_(so);
  canNhom_(nd, NH);
  if (!laThanhVienNv_(nd, NH)) throw loiQuyen_('Chỉ thành viên nhóm Nghiệp vụ hoặc quản lý mới ghi được.');
  const dot = chuAnToan_(chuoi_(req.dot).trim().slice(0, 100));
  if (!dot) throw new Error('Nhập đợt thu.');
  const muon = (req.ds || []).map(function (x) { return chuoi_(x).trim(); }).filter(Boolean).slice(0, 80);
  if (!muon.length) throw new Error('Chưa chọn chi đoàn nào.');
  const th = thuSoTongHop_(nd, {}), theoTen = {};
  th.cd.forEach(function (o) { theoTen[chuanHoa_(o.ten)] = o; });
  return voiKhoa_(function () {
    const s = tabSoNv_(so), w = s.getLastColumn(), td = s.getRange(1, 1, 1, w).getValues()[0].map(chuanHoa_);
    const ci = function (t) { return td.indexOf(chuanHoa_(t)); };
    const co = {}; docSoNv_(so).forEach(function (x) { if (x.trangThai !== NV_HUY) co[chuanHoa_(x.f.chiDoan)] = 1; });
    const nhan = function (k) { return so.truong.filter(function (t) { return t[0] === k; })[0][1]; };
    const rows = [];
    muon.forEach(function (ten) {
      const o = theoTen[chuanHoa_(ten)];
      if (!o || co[chuanHoa_(ten)]) return;
      co[chuanHoa_(ten)] = 1;
      const f = th.file.filter(function (x) { return x.cd.indexOf(o.ten) > -1; });
      const r = new Array(w).fill('');
      const dat = function (k, v) { const c = ci(nhan(k)); if (c > -1) r[c] = v; };
      r[ci('Mã')] = maMoi_('NV'); r[ci('Trạng thái')] = so.trangThai[0];
      dat('dot', dot); dat('chiDoan', o.ten);
      if (o.nop) dat('soSo', o.nop);
      if (f.length) dat('banMem', 'x');
      if (o.nop) dat('nhapSheet', 'x');
      dat('ghiChu', 'Tạo từ dữ liệu sẵn có: sheet Quản lý sổ Đoàn ' + o.nop + '/' + o.sv + ' SV có ngày nộp sổ' + (o.chua ? ', ' + o.chua + ' chưa vào Đoàn' : '') +
        (f.length ? '; file minh chứng: ' + f.map(function (x) { return x.ten; }).join(', ').slice(0, 300) : '; chưa thấy file minh chứng') + '.');
      r[ci('Người tạo')] = nd.ten; r[ci('Tạo lúc')] = new Date();
      rows.push(r);
    });
    if (rows.length) s.getRange(s.getLastRow() + 1, 1, rows.length, w).setValues(rows);
    const kq = nghiepVu_(nd, { so: req.tra || ['thuSo'] });
    kq.daTao = rows.length;
    return kq;
  });
}
