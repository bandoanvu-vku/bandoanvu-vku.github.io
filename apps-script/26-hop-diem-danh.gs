/* ------------------------------------------------ điểm danh + checkout họp nhóm, báo cáo kết quả */
/*
 * Theo lịch họp tháng mỗi nhóm đã đăng ký (tab "Họp nhóm", 7-hoat-dong-nhom.gs).
 *  - Thành viên của nhóm điểm danh vào họp trong ngày họp, từ HOP_DD.SOM phút trước giờ họp; vào sau giờ họp thì ghi số phút trễ.
 *    Không dùng vị trí vì họp có thể online.
 *  - Checkout trong ngày họp, sau khi đã điểm danh.
 *  - Phụ trách nhóm (trưởng nhóm theo cột Chức vụ; nhóm 4T thêm phụ trách chính 4T; người đăng ký lịch họp) khi checkout phải ghi
 *    báo cáo kết quả cuộc họp (+ link biên bản nếu có). Phụ trách / quản lý sửa báo cáo được về sau.
 * Lưu ở sheet lịch trực: tab "Họp nhóm - điểm danh" (1 dòng / người / buổi họp) và "Họp nhóm - báo cáo" (dòng sau ghi đè dòng trước).
 */
const HOP_DD = { SOM: 30, TU: '2026-12-24' }; // buổi họp trước TU không có điểm danh (tính năng mới có từ ngày này)
const COT_HOP_DD = ['Nhóm', 'Tháng', 'Ngày họp', 'Họ và tên', 'Email', 'Vào lúc', 'Ra lúc', 'Trễ (phút)'];
const COT_HOP_BC = ['Nhóm', 'Tháng', 'Kết quả cuộc họp', 'Link biên bản', 'Người báo cáo', 'Báo cáo lúc'];

function docHopDd_(ss) {
  return docTabHd_(ss, 'Họp nhóm - điểm danh', COT_HOP_DD.length).map(function (r) {
    const gio = function (v) { return Object.prototype.toString.call(v) === '[object Date]' ? Utilities.formatDate(v, MUI_GIO, 'HH:mm') : chuoi_(v); };
    return { dong: r.dong, nhom: chuoi_(r[0]), thang: chuoi_(r[1]).slice(0, 7), ngay: ngayISO_(r[2], MUI_GIO) || '', ten: chuoi_(r[3]),
      email: chuoi_(r[4]).toLowerCase(), vao: gio(r[5]), ra: gio(r[6]), tre: Number(r[7]) || 0 };
  }).filter(function (x) { return x.nhom && x.ten; });
}
function docHopBc_(ss) {
  return docTabHd_(ss, 'Họp nhóm - báo cáo', COT_HOP_BC.length).map(function (r) {
    return { nhom: chuoi_(r[0]), thang: chuoi_(r[1]).slice(0, 7), ketQua: chuoi_(r[2]), link: chuoi_(r[3]), nguoi: chuoi_(r[4]), luc: lucChu2_(r[5]) };
  }).filter(function (x) { return x.nhom && x.ketQua; });
}
/** Thành viên của nhóm có tài khoản dashboard (tên). */
function tvNhomHop_(ma) {
  let tv = [];
  try { tv = (ma === '4t' ? layDuLieu(false) : layNhom(ma, false)).thanhVien || []; } catch (e) {}
  const bang = bangTaiKhoan_(), coTk = {};
  Object.keys(bang).forEach(function (em) { coTk[bang[em].ten] = 1; });
  return hopNhat_(themTuTaiKhoan_(ma), tv.filter(function (t) { return coTk[t]; }));
}
/** Người phải báo cáo kết quả họp: trưởng nhóm (+ phụ trách chính 4T với nhóm 4T) + người đăng ký lịch họp. */
function phuTrachHop_(ma, hop) {
  let ds = [];
  try { ds = truongNhom_(ma); } catch (e) {}
  if (ma === '4t') { try { ds = hopNhat_(ds, phuTrach4t_()); } catch (e) {} }
  if (hop && hop.nguoi) ds = hopNhat_(ds, [hop.nguoi]);
  return ds;
}
function hopCua_(ss, nhom, thang) {
  return docHop_(ss).filter(function (y) { return y.nhom === nhom && y.thang === thang; }).slice(-1)[0] || null;
}
/** Trạng thái điểm danh của buổi họp: chuaToi / mo (trong ngày họp, đã tới giờ mở) / qua. */
function moHop_(hop, now) {
  if (!hop || !hop.ngay || !hop.gio) return 'chuaToi';
  if (now.ngay < hop.ngay) return 'chuaToi';
  if (now.ngay > hop.ngay) return 'qua';
  return phut_(now.gio) >= phut_(hop.gio) - HOP_DD.SOM ? 'mo' : 'chuaToi';
}

/** Bổ sung điểm danh + báo cáo vào kết quả hopNhom_ (mỗi tháng đã có lịch họp). */
function boSungHopDd_(nd, kq) {
  const ss = sheetTruc_(), now = bayGio_(), nhom = kq.nhom;
  const dd = docHopDd_(ss).filter(function (x) { return x.nhom === nhom; }), bc = docHopBc_(ss).filter(function (x) { return x.nhom === nhom; });
  const tv = tvNhomHop_(nhom);
  kq.laThanhVien = nd.nhom.indexOf(nhom) > -1 && !nd.xemThu;
  kq.som = HOP_DD.SOM;
  kq.thang.forEach(function (t) {
    if (!t.ngay || t.ngay < HOP_DD.TU) return;
    const ds = dd.filter(function (x) { return x.thang === t.thang; });
    const pt = phuTrachHop_(nhom, t);
    t.mo = moHop_(t, now);
    t.phuTrach = pt;
    t.laPhuTrach = nd.vaiTro === 'quanLy' || pt.indexOf(nd.ten) > -1;
    t.diemDanh = ds.map(function (x) { return { ten: x.ten, vao: x.vao, ra: x.ra, tre: x.tre }; });
    const co = {}; ds.forEach(function (x) { co[x.ten] = 1; });
    const batDau = t.mo === 'qua' || (t.mo === 'mo' && phut_(now.gio) >= phut_(t.gio));
    t.chuaDiemDanh = tv.filter(function (n) { return !co[n]; });
    t.daBatDau = batDau;
    t.tongTv = tv.length;
    const toi = ds.filter(function (x) { return x.email ? x.email === nd.email : x.ten === nd.ten; })[0];
    t.toi = toi ? { vao: toi.vao, ra: toi.ra, tre: toi.tre } : null;
    const b = bc.filter(function (x) { return x.thang === t.thang; }).slice(-1)[0];
    t.baoCao = b ? { ketQua: b.ketQua, link: b.link, nguoi: b.nguoi, luc: b.luc } : null;
  });
  return kq;
}

/** viec: 'vao' | 'ra' (kèm ketQua, link nếu là phụ trách) | 'baoCao' (phụ trách / quản lý sửa báo cáo). */
function hopDiemDanh_(nd, req) {
  const nhom = String(req.nhom || '');
  canNhom_(nd, nhom);
  return voiKhoa_(function () {
    const ss = sheetTruc_(), now = bayGio_(), thang = String(req.thang || '');
    const hop = hopCua_(ss, nhom, thang);
    if (!hop || !hop.ngay) throw new Error('Tháng này nhóm chưa đăng ký lịch họp.');
    if (hop.ngay < HOP_DD.TU) throw new Error('Buổi họp này diễn ra trước khi có điểm danh họp trên dashboard.');
    const mo = moHop_(hop, now), pt = phuTrachHop_(nhom, hop);
    const laPt = nd.vaiTro === 'quanLy' || pt.indexOf(nd.ten) > -1;
    const sDd = tabHd_(ss, 'Họp nhóm - điểm danh', COT_HOP_DD, [110, 80, 100, 180, 210, 80, 80, 80], [2, 6, 7]);
    const toi = docHopDd_(ss).filter(function (x) { return x.nhom === nhom && x.thang === thang && (x.email ? x.email === nd.email : x.ten === nd.ten); })[0];
    const ghiBc = function () {
      const kqHop = chuoi_(req.ketQua).slice(0, 2000), link = chuoi_(req.link).slice(0, 300);
      if (kqHop.length < 10) throw new Error('Ghi kết quả cuộc họp (ít nhất vài câu: đã bàn gì, chốt gì, ai làm gì).');
      if (link && !/^https?:\/\//i.test(link)) throw new Error('Link biên bản phải bắt đầu bằng http(s)://');
      const sBc = tabHd_(ss, 'Họp nhóm - báo cáo', COT_HOP_BC, [110, 80, 420, 260, 170, 130], [2]);
      sBc.appendRow([nhom, thang, kqHop, link, nd.ten, new Date()]);
    };
    if (req.viec === 'vao' || req.viec === 'ra') {
      if (nd.nhom.indexOf(nhom) === -1) throw loiQuyen_('Chỉ thành viên của nhóm mới điểm danh buổi họp này.');
      if (mo === 'chuaToi') throw new Error('Chưa tới giờ điểm danh: mở từ ' + hhmm_(Math.max(0, phut_(hop.gio) - HOP_DD.SOM)) + ' ngày ' + dmy_(hop.ngay) + '.');
      if (mo === 'qua') throw new Error('Buổi họp ngày ' + dmy_(hop.ngay) + ' đã qua, không điểm danh / checkout được nữa.');
    }
    if (req.viec === 'vao') {
      if (toi) throw new Error('Bạn đã điểm danh lúc ' + toi.vao + '.');
      const tre = Math.max(0, phut_(now.gio) - phut_(hop.gio));
      sDd.appendRow([nhom, thang, ngayDate_(hop.ngay), nd.ten, nd.email, now.gio, '', tre]);
    } else if (req.viec === 'ra') {
      if (!toi) throw new Error('Bạn chưa điểm danh vào họp.');
      if (toi.ra) throw new Error('Bạn đã checkout lúc ' + toi.ra + '.');
      const daCoBc = docHopBc_(ss).some(function (x) { return x.nhom === nhom && x.thang === thang; });
      if (laPt && !daCoBc) ghiBc();
      else if (laPt && chuoi_(req.ketQua)) ghiBc();
      sDd.getRange(toi.dong, 7).setValue(now.gio);
    } else if (req.viec === 'baoCao') {
      if (!laPt) throw loiQuyen_('Chỉ phụ trách nhóm (hoặc quản lý) mới báo cáo kết quả cuộc họp.');
      if (mo === 'chuaToi') throw new Error('Buổi họp chưa diễn ra.');
      ghiBc();
    } else throw new Error('Yêu cầu không hợp lệ.');
    return hopNhom_(nd, req);
  });
}

/** Buổi họp hôm nay của các nhóm mình (hiện ở trang Điểm danh / Lịch trực). */
function hopHomNay_(nd, now) {
  if (!nd.nhom || !nd.nhom.length) return [];
  const ss = sheetTruc_(), ds = docHop_(ss).filter(function (x) { return x.ngay === now.ngay && nd.nhom.indexOf(x.nhom) > -1; });
  if (!ds.length) return [];
  const dd = docHopDd_(ss);
  return ds.map(function (h) {
    const toi = dd.filter(function (x) { return x.nhom === h.nhom && x.thang === h.thang && (x.email ? x.email === nd.email : x.ten === nd.ten); })[0];
    return { nhom: h.nhom, ten: TEN_NHOM[h.nhom], gio: h.gio, diaDiem: h.diaDiem, mo: moHop_(h, now), vao: toi ? toi.vao : '', ra: toi ? toi.ra : '', tre: toi ? toi.tre : 0 };
  });
}

/** Tóm tắt cho tab Tổng hợp (quản lý): số người điểm danh / tổng, đã báo cáo chưa. */
function tomTatHopDd_(ma, hop, dd, bc) {
  if (!hop || !hop.ngay || hop.ngay < HOP_DD.TU) return null;
  const co = dd.filter(function (x) { return x.nhom === ma && x.thang === hop.thang; }).length;
  const b = bc.filter(function (x) { return x.nhom === ma && x.thang === hop.thang; }).slice(-1)[0];
  return { coMat: co, tong: tvNhomHop_(ma).length, baoCao: b ? { ketQua: b.ketQua, link: b.link, nguoi: b.nguoi, luc: b.luc } : null };
}
