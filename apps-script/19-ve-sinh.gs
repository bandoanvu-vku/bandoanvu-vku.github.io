/* ------------------------------------------------ Nội vụ → Vệ sinh: trực vệ sinh văn phòng (1 lần / tuần) */
/*
 * (24/12/2026, Trâm) Phụ trách mảng trực vệ sinh (cột "Phụ trách chính" tab Mảng công việc của Nội vụ, mảng có chữ "vệ sinh"; chưa ghi ai thì
 * cả nhóm Nội vụ) + quản lý tự xếp lịch: chọn ngày + chọn người trực (cân đối theo số lượt). Đã xếp người thì chốt đúng danh sách đó;
 * chưa xếp người thì như cũ (người có ca trực ngày đó). Thành viên Nội vụ khác chỉ xem.
 * Cũ: Mỗi tuần Nội vụ chọn 1 ngày trực vệ sinh (gợi ý ngày có đông người đăng ký trực nhất). Người trực vệ sinh = mọi người có ca trực
 * còn hiệu lực ngày đó (Đã đăng ký / Đã duyệt; không tính Chờ duyệt, Đã huỷ, Từ chối). Hết ngày (sau 17:00) danh sách được CHỐT
 * (ghi JSON vào sheet, không đổi theo lịch trực sau này) → lịch sử + thống kê số lần trực vệ sinh + xếp hạng (3 nhiều nhất, 5 ít nhất).
 * Lưu ở tab "Vệ sinh - lịch" của sheet lịch trực: Tuần (thứ 2) | Ngày | Giờ | Người chọn | Chọn lúc | Đã chốt (JSON [{ten,email}]) | Chốt lúc.
 * Mẫu thông báo: dòng "Mẫu thông báo trực vệ sinh" tab Cài đặt ({thu} {ngay} {gio} {danhSach}).
 * actions: veSinh {tuan} (Nội vụ + quản lý), luuVeSinh {viec: chon | bo | mau}; lichTruc trả thêm `veSinh` = tomTatVeSinh_ (mọi thành viên: ngày tuần này + xếp hạng).
 */
const VS = {
  TAB: 'Vệ sinh - lịch', COT: ['Tuần', 'Ngày', 'Giờ', 'Người chọn', 'Chọn lúc', 'Đã chốt', 'Chốt lúc', 'Người được xếp'], KHOA: ['vệ sinh'], GIO: '16:30', CHOT_SAU: '17:00',
  MAU: '📢 THÔNG BÁO TRỰC VỆ SINH VĂN PHÒNG ĐOÀN\n' +
    '⏰ Thời gian: {gio}, {thu} ngày {ngay}\n' +
    '👥 Thành phần: {danhSach}\n' +
    '🧹 Nội dung: quét dọn, lau bàn ghế, sắp xếp tài liệu gọn gàng, đổ rác; ra về tắt điện, khoá cửa.\n' +
    'Các bạn sắp xếp thời gian tham gia đầy đủ nhé! 💪'
};
const THU_VS = ['', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

function docVeSinh_() {
  const s = sheetTruc_().getSheetByName(VS.TAB);
  if (!s || s.getLastRow() < 2) return [];
  return s.getRange(2, 1, s.getLastRow() - 1, VS.COT.length).getValues().map(function (r, i) {
    let chot = null, xep = null; try { chot = chuoi_(r[5]) ? JSON.parse(chuoi_(r[5])) : null; } catch (e) {}
    try { xep = chuoi_(r[7]) ? JSON.parse(chuoi_(r[7])) : null; } catch (e) {}
    return { dong: i + 2, tuan: ngayTuan_(r[0]), ngay: ngayTuan_(r[1]), gio: gioChu_(r[2]) || VS.GIO, boi: chuoi_(r[3]), luc: lucChu_(r[4]), chot: chot, chotLuc: lucChu_(r[6]), xep: xep && xep.length ? xep : null };
  }).filter(function (x) { return x.tuan && x.ngay; });
}
function tabVeSinh_() { const s = damBaoTab_(sheetTruc_(), VS.TAB, VS.COT, [100, 100, 60, 160, 140, 420, 140, 420]); s.getRange('A:C').setNumberFormat('@'); return s; }
function mauVeSinh_() {
  const r = giaTriCaiDat_().filter(function (x) { return chuanHoa_(x[0]).indexOf(chuanHoa_('Mẫu thông báo trực vệ sinh')) === 0; })[0];
  return r && chuoi_(r[1]) ? String(r[1]) : VS.MAU;
}
/** Người có ca trực còn hiệu lực ngày iso (không tính Chờ duyệt). */
function nguoiTrucNgay_(tat, iso) {
  const o = {}, ds = [];
  tat.forEach(function (x) {
    if (x.ngay !== iso || !conHieuLuc_(x) || x.trangThai === TT.CHO) return;
    const k = x.email || chuanHoa_(x.ten);
    if (!o[k]) { o[k] = 1; ds.push({ ten: x.ten, email: x.email }); }
  });
  return ds.sort(function (a, b) { return a.ten.localeCompare(b.ten, 'vi'); });
}
/** Phụ trách mảng trực vệ sinh (Nội vụ). */
function phuTrachVs_() { try { return mangNhom_(NOI_VU, VS.KHOA).phuTrach; } catch (e) { return []; } }
/** Ai được xếp lịch vệ sinh: quản lý + phụ trách mảng; mảng chưa có phụ trách thì cả nhóm Nội vụ. */
function xepVsDuoc_(nd) {
  if (nd.xemThu) return false;
  if (nd.vaiTro === 'quanLy') return true;
  const pt = phuTrachVs_();
  return pt.length ? pt.indexOf(nd.ten) > -1 : laNoiVu_(nd);
}
/** Danh sách người trực vệ sinh của một dòng: đã chốt → đã xếp → người có ca trực ngày đó. */
function nguoiVs_(x, tat) { return x.chot || x.xep || nguoiTrucNgay_(tat, x.ngay); }
function daQuaNgay_(iso, now) { return iso < now.ngay || (iso === now.ngay && now.gio >= VS.CHOT_SAU); }
/** Chốt danh sách các ngày vệ sinh đã qua mà chưa chốt. Trả lại ds (đã cập nhật). */
function chotVeSinh_(ds, now) {
  const can = ds.filter(function (x) { return !x.chot && daQuaNgay_(x.ngay, now); });
  if (!can.length) return ds;
  return voiKhoa_(function () {
    const s = tabVeSinh_(), tat = docTruc_(sheetTruc_()), moi = docVeSinh_();
    moi.forEach(function (x) {
      if (x.chot || !daQuaNgay_(x.ngay, now)) return;
      x.chot = x.xep || nguoiTrucNgay_(tat, x.ngay); x.chotLuc = Utilities.formatDate(new Date(), MUI_GIO, 'dd/MM/yyyy HH:mm');
      s.getRange(x.dong, 6, 1, 2).setValues([[JSON.stringify(x.chot), new Date()]]);
    });
    return moi;
  });
}
/** Số lần trực vệ sinh (chỉ ngày đã chốt) của mọi thành viên hiện tại (sheet tài khoản, bỏ quản lý không thuộc nhóm). */
function thongKeVeSinh_(ds) {
  const bang = bangTaiKhoan_(), dem = {}, ten = {}, theoTen = {};
  Object.keys(bang).forEach(function (em) {
    const tk = bang[em];
    if (tk.quanLy && !(tk.nhom || []).length) return;
    dem[em] = 0; ten[em] = { ten: tk.ten, nhom: tk.nhom || [] }; theoTen[chuanHoa_(tk.ten)] = em;
  });
  ds.forEach(function (x) {
    (x.chot || []).forEach(function (p) {
      const em = p.email && dem.hasOwnProperty(p.email) ? p.email : theoTen[chuanHoa_(p.ten)];
      if (em) dem[em]++;
    });
  });
  const tv = Object.keys(dem).map(function (em) { return { ten: ten[em].ten, email: em, nhom: ten[em].nhom, lan: dem[em] }; });
  const nhieu = tv.slice().sort(function (a, b) { return b.lan - a.lan || a.ten.localeCompare(b.ten, 'vi'); }).filter(function (x) { return x.lan > 0; }).slice(0, 3);
  const it = tv.slice().sort(function (a, b) { return a.lan - b.lan || a.ten.localeCompare(b.ten, 'vi'); }).slice(0, 5);
  return { tv: tv.sort(function (a, b) { return b.lan - a.lan || a.ten.localeCompare(b.ten, 'vi'); }), nhieu: nhieu, it: it, soBuoi: ds.filter(function (x) { return x.chot; }).length };
}

function veSinh_(nd, req) {
  canNoiVu_(nd);
  const now = bayGio_(), ss = sheetTruc_(), tat = docTruc_(ss);
  const ds = chotVeSinh_(docVeSinh_(), now);
  const t1 = dauTuan_(now.ngay);
  const tuan = [0, 1, 2].map(function (i) {
    const t0 = themNgay_(t1, 7 * i), x = ds.filter(function (y) { return y.tuan === t0; })[0];
    const ngay = [0, 1, 2, 3, 4].map(function (k) { const iso = themNgay_(t0, k); return { ngay: iso, thu: THU_VS[k + 1], nguoi: nguoiTrucNgay_(tat, iso).map(function (p) { return p.ten; }) }; });
    let max = 0; ngay.forEach(function (n) { max = Math.max(max, n.nguoi.length); });
    ngay.forEach(function (n) { n.dongNhat = max > 0 && n.nguoi.length === max; });
    return { t0: t0, ngay: ngay, chon: x ? { ngay: x.ngay, gio: x.gio, boi: x.boi, chot: !!x.chot, xep: (x.chot || x.xep || []).map(function (p) { return p.ten; }), daXep: !!(x.chot || x.xep) } : null };
  });
  const tk = thongKeVeSinh_(ds);
  return {
    homNay: now.ngay, gio: now.gio, quanLy: nd.vaiTro === 'quanLy', mau: mauVeSinh_(), mauGoc: VS.MAU, gioMacDinh: VS.GIO,
    suaDuoc: xepVsDuoc_(nd), phuTrach: phuTrachVs_(),
    tuan: tuan,
    lichSu: ds.slice().sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; }).map(function (x) {
      const nguoi = nguoiVs_(x, tat);
      return { tuan: x.tuan, ngay: x.ngay, thu: THU_VS[thuCua_(x.ngay)], gio: x.gio, boi: x.boi, chot: !!x.chot, nguoi: nguoi.map(function (p) { return p.ten; }) };
    }),
    thongKe: tk
  };
}

function luuVeSinh_(nd, req) {
  canNoiVu_(nd);
  if (nd.xemThu) throw new Error('Đang xem thử, không lưu được.');
  if (!xepVsDuoc_(nd)) throw loiQuyen_('Chỉ phụ trách mảng trực vệ sinh (' + (phuTrachVs_().join(', ') || 'Nội vụ') + ') và quản lý mới xếp lịch trực vệ sinh.');
  voiKhoa_(function () {
    const now = bayGio_();
    if (req.viec === 'mau') {
      const m = String(req.mau || '').slice(0, 3000);
      ghiCaiDatDong_('Mẫu thông báo trực vệ sinh', 'Mẫu thông báo trực vệ sinh', m.trim() ? m : '', 'Nội vụ sửa ở trang Nội vụ → Vệ sinh. Trống = mẫu mặc định. Chỗ thay: {thu} {ngay} {gio} {danhSach}');
      SpreadsheetApp.flush(); xoaCaiDatNho_();
      return;
    }
    const s = tabVeSinh_(), ds = docVeSinh_();
    if (req.viec === 'bo') {
      const x = ds.filter(function (y) { return y.tuan === req.tuan; })[0];
      if (!x) throw new Error('Tuần này chưa chọn ngày.');
      if (x.chot) throw new Error('Ngày vệ sinh này đã qua và đã chốt, không bỏ được.');
      s.deleteRow(x.dong);
      return;
    }
    if (req.viec === 'xep') {
      const x = ds.filter(function (y) { return y.tuan === req.tuan; })[0];
      if (!x) throw new Error('Chọn ngày trực vệ sinh trước rồi mới xếp người.');
      if (x.chot) throw new Error('Ngày vệ sinh này đã chốt, không đổi người được.');
      const bang = bangTaiKhoan_(), co = {};
      const nguoi = (req.nguoi || []).map(function (e) { return chuoi_(e).toLowerCase(); }).filter(function (e) {
        if (!bang[e] || co[e]) return false; co[e] = 1; return true;
      }).map(function (e) { return { ten: bang[e].ten, email: e }; });
      s.getRange(x.dong, 8).setValue(nguoi.length ? JSON.stringify(nguoi) : '');
      return;
    }
    if (req.viec !== 'chon') throw new Error('Thao tác không hợp lệ.');
    const ngay = /^\d{4}-\d{2}-\d{2}$/.test(String(req.ngay || '')) ? req.ngay : '';
    if (!ngay) throw new Error('Chọn ngày.');
    if (thuCua_(ngay) > 5) throw new Error('Chỉ chọn thứ 2 – thứ 6 (ngày có trực văn phòng).');
    const gio = gioChu_(req.gio) || VS.GIO, t0 = dauTuan_(ngay);
    if (t0 < dauTuan_(now.ngay)) throw new Error('Không chọn được ngày của tuần đã qua.');
    if (daQuaNgay_(ngay, now)) throw new Error('Ngày này đã hết giờ trực, chọn ngày khác.');
    const x = ds.filter(function (y) { return y.tuan === t0; })[0];
    if (x && x.chot) throw new Error('Tuần này đã trực vệ sinh xong (đã chốt).');
    const hang = [t0, ngay, gio, nd.ten, new Date(), '', ''];
    // đổi sang ngày khác thì bỏ danh sách đã xếp (người rảnh mỗi ngày khác nhau); chỉ đổi giờ thì giữ
    if (x) { s.getRange(x.dong, 1, 1, hang.length).setValues([hang]); if (x.ngay !== ngay) s.getRange(x.dong, 8).setValue(''); }
    else s.appendRow(hang.concat(['']));
  });
  return veSinh_(nd, req); // ngoài khoá (veSinh_ có thể tự khoá để chốt ngày đã qua)
}

/** Phần tóm tắt cho trang Lịch trực (mọi thành viên): ngày vệ sinh tuần này / tuần sau, xếp hạng, số lần của mình. */
function tomTatVeSinh_(nd) {
  const now = bayGio_();
  const ds = chotVeSinh_(docVeSinh_(), now), tk = thongKeVeSinh_(ds), t1 = dauTuan_(now.ngay);
  const ngayTuan = function (t0) {
    const x = ds.filter(function (y) { return y.tuan === t0; })[0]; if (!x) return null;
    const ng = x.chot || x.xep;
    return { ngay: x.ngay, thu: THU_VS[thuCua_(x.ngay)], gio: x.gio, chot: !!x.chot, nguoi: ng ? ng.map(function (p) { return p.ten; }) : null,
      coToi: ng ? ng.some(function (p) { return p.email ? p.email === nd.email : p.ten === nd.ten; }) : false };
  };
  const toi = tk.tv.filter(function (x) { return x.email === nd.email; })[0];
  const gon = function (x) { return { ten: x.ten, lan: x.lan }; };
  return { phuTrach: phuTrachVs_(), tuanNay: ngayTuan(t1), tuanSau: ngayTuan(themNgay_(t1, 7)), nhieu: tk.nhieu.map(gon), it: tk.it.map(gon), tatCa: tk.tv.map(gon), toiTen: nd.ten, toi: toi ? toi.lan : null, soBuoi: tk.soBuoi };
}
