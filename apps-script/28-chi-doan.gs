/**
 * Chi đoàn · Sổ Đoàn · Đoàn phí (Trâm, 31/12/2026).
 * - Nguồn thống kê: bản sao sheet "Quản lý sổ Đoàn - Đoàn phí" (LIEN_KET `nguonChiDoan`, CHỈ ĐỌC): mỗi tab = 1 chi đoàn,
 *   tab SUMMARY cho Liên chi khoa. Chỉ trả về SỐ LIỆU theo chi đoàn, KHÔNG gửi danh sách sinh viên lên trình duyệt.
 * - Nhật ký rút sổ (LIEN_KET `nhatKyRutSo`, ghi): tab "Nhật ký rút sổ" — lần đầu nhập lịch sử rút sổ từ nguồn,
 *   sau đó mỗi lần dashboard ghi / đổi trạng thái Rút sổ cá nhân (chuyenSH) hoặc Rút sổ cuối khoá (rutKhoa) thì thêm 1 dòng ngay.
 *   Tab "Tổng hợp theo chi đoàn" được ghi lại mỗi lần tính lại thống kê.
 * - Liên kết: phê sổ (sổ pheSo theo năm học), rút cuối khoá (rutKhoa), rút cá nhân trên dashboard (chuyenSH) ghép theo chi đoàn / MSSV.
 */
const CD = {
  CACHE: 'chidoan4', TTL: 21600, TUOI: 3600000, // tính lại sau 1 giờ (tinhSan) — nguồn là bản sao, ít đổi
  TAB_NK: 'Nhật ký rút sổ', TAB_TH: 'Tổng hợp theo chi đoàn',
  COT_NK: ['Thời điểm', 'Loại', 'Chi đoàn', 'Liên chi khoa', 'MSSV', 'Họ tên', 'Số sổ', 'Lý do', 'Trạng thái / bước', 'Người thực hiện', 'Nguồn', 'Mã dòng dashboard', 'Ghi chú'],
  COT_TH: ['Chi đoàn', 'Liên chi khoa', 'Khoá', 'Sinh viên', 'Chưa vào Đoàn', 'Đã nộp sổ', 'Đã rút sổ', 'Nghỉ học / bảo lưu', 'Đang sinh hoạt', 'Đoàn phí (năm gần nhất)', 'Phê sổ năm học hiện tại', 'Rút sổ cuối khoá', 'Cập nhật lúc'],
  NGHI: /nghỉ học|bảo lưu|không học|thôi học/i,
  KHONG_SO: /không có sổ|mất sổ/i,
  LY_DO: [[/chuyển trường/i, 'Chuyển trường'], [/tốt nghiệp|ra trường/i, 'Tốt nghiệp'], [/nơi cư trú|địa phương|chuyển sinh hoạt/i, 'Chuyển sinh hoạt nơi cư trú'],
    [/nghỉ học|thôi học|bỏ học|không học/i, 'Nghỉ học / thôi học'], [/bảo lưu/i, 'Bảo lưu'], [/đảng viên|vào đảng/i, 'Đảng viên']]
};
/** Lý do rút từ ô GHI CHÚ của nguồn (chỉ nhận các lý do rõ ràng; còn lại = "Chưa ghi lý do"). */
function lyDoCd_(ghi) { for (let i = 0; i < CD.LY_DO.length; i++) if (CD.LY_DO[i][0].test(ghi)) return CD.LY_DO[i][1]; return ''; }
/** Mã ngành của chi đoàn: bỏ số khoá đầu + số / chữ B cuối ("23GITB" → "GIT", "24SE1" → "SE"). */
function nganhCd_(ten) { return String(ten).replace(/^\d{2}/, '').replace(/\d+$/, '').replace(/(?<=.)B$/, '').toUpperCase(); }

function namHocHienTai_() {
  const n = bayGio_().ngay, y = Number(n.slice(0, 4)), m = Number(n.slice(5, 7)), y0 = m >= 8 ? y : y - 1;
  return y0 + ' - ' + (y0 + 1);
}
function khoaCd_(ten) { const m = String(ten).match(/^(\d{2})/); return m ? 'K' + m[1] : ''; }

/** Danh sách chi đoàn theo năm học (LIEN_KET `dsChiDoanLk`, CHỈ ĐỌC): tab "yyyy-yyyy", dòng tiêu đề khoa rồi "STT, mã chi đoàn". Năm mới nhất được ưu tiên. */
function lcTheoDanhSach_() {
  const id = idTuLink_(lienKet_().dsChiDoanLk || ''), m = {}, ten = [];
  if (!id) return { m: m, ten: ten };
  const tabs = SpreadsheetApp.openById(id).getSheets().filter(function (sh) { return /^\d{4}\s*-\s*\d{4}$/.test(sh.getName().trim()); })
    .sort(function (a, b) { return a.getName() < b.getName() ? 1 : -1; });
  tabs.forEach(function (sh) {
    let khoa = '';
    sh.getDataRange().getValues().forEach(function (r) {
      const a = chuoi_(r[0]).trim(), b = chuoi_(r[1]).trim();
      if (a && !/^\d+$/.test(a) && !b && !/^stt$/i.test(a)) {
        khoa = a.replace(/^(lcđ|liên chi( đoàn)?)\s+/i, '').replace(/^khoa\s+(?!học\b)/i, '').trim();
        // tên ở tab cũ quy về tên ở tab mới hơn ("Kinh tế số và thương mại điện tử" → "Kinh tế số")
        const c = chuanHoa_(khoa), cu = ten.filter(function (x) { const y = chuanHoa_(x); return y === c || c.indexOf(y) === 0 || y.indexOf(c) === 0; })[0];
        if (cu) khoa = cu; else ten.push(khoa);
        return;
      }
      if (/^\d+$/.test(a) && /^\d{2}[A-Za-z]/.test(b) && khoa && !m[b.toUpperCase()]) m[b.toUpperCase()] = khoa;
    });
  });
  return { m: m, ten: ten };
}
/** Đọc bản sao Quản lý sổ Đoàn → thống kê theo chi đoàn + danh sách đã rút (chỉ giữ ở máy chủ). Nặng (~180 tab) nên nhớ 6 giờ. */
function docNguonCd_() {
  const id = idTuLink_(lienKet_().nguonChiDoan || '');
  if (!id) return { ketNoi: false };
  const ss = SpreadsheetApp.openById(id), lc = {}, cd = [], rut = [];
  ss.getSheets().forEach(function (sh) {
    const ten = sh.getName().trim();
    if (/^summary$/i.test(ten)) { // SUMMARY chỉ dùng để tra liên chi khoa (kể cả khi tab bị ẩn)
      sh.getDataRange().getValues().forEach(function (r) { const c = chuoi_(r[0]); if (c && chuoi_(r[1])) lc[c] = chuoi_(r[1]).trim(); });
      return;
    }
    if (sh.isSheetHidden()) return; // tab chi đoàn bị ẩn trong sheet nguồn = không đưa vào hệ thống (Trâm, 31/12/2026)
    if (sh.getLastRow() < 3 || sh.getLastColumn() < 8) return;
    const v = sh.getDataRange().getValues();
    let h = -1;
    for (let i = 0; i < Math.min(3, v.length); i++) if (v[i].some(function (x) { return chuanHoa_(x) === chuanHoa_('Mã Sinh viên'); })) { h = i; break; }
    if (h < 0 || !v[h + 1]) return;
    const a = v[h].map(chuanHoa_), b = v[h + 1].map(chuanHoa_);
    const tim = function (t) { t = chuanHoa_(t); let i = b.indexOf(t); if (i < 0) i = a.indexOf(t); return i; };
    const c = { mssv: tim('Mã Sinh viên'), ten: tim('Họ tên Sinh viên'), chua: a.findIndex(function (x) { return x.indexOf('chưa vào đoàn') === 0; }),
      nop: tim('Ngày nộp sổ'), rut: tim('Ngày rút sổ'), phat: tim('Người phát'), ghi: tim('GHI CHÚ') };
    if (c.mssv < 0 || c.rut < 0) return;
    const nam = []; b.forEach(function (x, i) { if (/^\d{4}-\d{4}$/.test(x)) nam.push([x, i]); });
    const o = { ten: ten, khoa: khoaCd_(ten), sv: 0, chua: 0, nop: 0, rut: 0, nghi: 0, khongSo: 0, dp: null };
    const dem = {}; nam.forEach(function (n) { dem[n[0]] = 0; });
    v.slice(h + 2).forEach(function (r) {
      // Bản sao có thể lỗi #REF! ở cột MSSV / họ tên (công thức trỏ sang file khác) → vẫn đếm theo STT, đánh dấu để báo
      const ms = chuoi_(r[c.mssv]).trim(), stt = chuoi_(r[0]).trim();
      if (!/\d/.test(ms) && !(/^\d+$/.test(stt) && (ms || (c.ten > -1 && chuoi_(r[c.ten]).trim())))) return;
      o.sv++;
      if (/^#(REF|N\/A|ERROR)/i.test(ms)) o.loiRef = (o.loiRef || 0) + 1;
      const ghi = c.ghi > -1 ? chuoi_(r[c.ghi]).trim() : '';
      if (c.chua > -1 && chuoi_(r[c.chua]).trim()) o.chua++;
      if (c.nop > -1 && chuoi_(r[c.nop]).trim()) o.nop++;
      if (CD.NGHI.test(ghi)) o.nghi++;
      if (CD.KHONG_SO.test(ghi)) o.khongSo++;
      nam.forEach(function (n) { if (chuoi_(r[n[1]]).trim()) dem[n[0]]++; });
      const nr = r[c.rut];
      if (chuoi_(nr).trim()) {
        o.rut++;
        rut.push({ mssv: ms.toUpperCase(), ten: c.ten > -1 ? chuoi_(r[c.ten]).trim() : '', cd: ten, ngay: ngayISO_(nr, MUI_GIO) || chuoi_(nr).trim(),
          phat: c.phat > -1 ? chuoi_(r[c.phat]).trim() : '', lyDo: lyDoCd_(ghi) });
      }
    });
    // đoàn phí: năm học gần nhất có người nộp
    for (let i = nam.length - 1; i >= 0; i--) if (dem[nam[i][0]]) { o.dp = { nam: nam[i][0].replace('-', ' - '), da: dem[nam[i][0]] }; break; }
    if (o.sv) cd.push(o);
  });
  // Liên chi: ưu tiên "Danh sách chi đoàn" (năm mới nhất) → SUMMARY (tên khoa quy về tên trong danh sách) → suy theo mã ngành
  let ds = { m: {}, ten: [] }; try { ds = lcTheoDanhSach_(); } catch (e) { console.log('lcTheoDanhSach_: ' + (e.message || e)); }
  const quy = function (t) { // "Kinh tế số và thương mại điện tử" → "Kinh tế số" nếu danh sách dùng tên ngắn
    const c = chuanHoa_(t); if (!c) return '';
    const k = ds.ten.filter(function (x) { const y = chuanHoa_(x); return y === c || c.indexOf(y) === 0 || y.indexOf(c) === 0; })[0];
    return k || String(t).trim();
  };
  const theoNganh = {};
  Object.keys(ds.m).forEach(function (t) { theoNganh[nganhCd_(t)] = theoNganh[nganhCd_(t)] || ds.m[t]; });
  Object.keys(lc).forEach(function (t) { theoNganh[nganhCd_(t)] = theoNganh[nganhCd_(t)] || quy(lc[t]); });
  cd.forEach(function (o) { const k = o.ten.toUpperCase(); o.lc = ds.m[k] || (lc[o.ten] ? quy(lc[o.ten]) : '') || theoNganh[nganhCd_(o.ten)] || ''; });
  cd.sort(function (x, y) { return x.ten < y.ten ? -1 : x.ten > y.ten ? 1 : 0; });
  return { ketNoi: true, ten: ss.getName(), cd: cd, rut: rut, luc: Date.now() };
}
function nguonCd_(moi) {
  if (!moi) { const s = nhoDoc_(CD.CACHE); if (s) try { return JSON.parse(s); } catch (e) {} }
  const d = docNguonCd_();
  if (d.ketNoi) nhoDat_(CD.CACHE, JSON.stringify(d), CD.TTL);
  return d;
}
/** Gọi trong tinhSan: tính lại nguồn khi đã quá 1 giờ (để người xem không phải chờ). */
function tinhSanChiDoan_() {
  try {
    const s = nhoDoc_(CD.CACHE), d = s ? JSON.parse(s) : null;
    if (d && Date.now() - d.luc < CD.TUOI) return;
    const m = nguonCd_(true);
    if (m.ketNoi) { try { ghiTongHopCd_(tongHopCd_(m)); } catch (e) {} try { nhapNhatKyCu_(m); } catch (e) {} }
  } catch (e) { console.log('tinhSanChiDoan_: ' + (e.message || e)); }
}

/** Ghép nguồn với dữ liệu dashboard (rút cá nhân, rút cuối khoá, phê sổ năm học hiện tại). */
function tongHopCd_(m) {
  const nh = namHocHienTai_(), daRut = {};
  m.rut.forEach(function (x) { daRut[x.mssv] = x; });
  const ly = {}; const themLy = function (l) { l = l || 'Chưa ghi lý do'; ly[l] = (ly[l] || 0) + 1; };
  m.rut.forEach(function (x) { themLy(x.lyDo); });
  const theoCd = {}; m.cd.forEach(function (o) { theoCd[chuanHoa_(o.ten)] = Object.assign({ rutDb: 0, rutDang: 0, phe: '', rutKhoa: '' }, o); });
  const tim = function (t) { return theoCd[chuanHoa_(t)]; };
  docSoNv_(SO_NV.chuyenSH).forEach(function (x) {
    if (x.trangThai === NV_HUY) return;
    const ms = chuoi_(x.f.mssv).trim().toUpperCase(), o = tim(x.f.chiDoan);
    if (ms && daRut[ms]) return; // đã có trong nguồn
    if (x.trangThai === 'Đã trả sổ') { themLy(x.f.lyDo); if (o) o.rutDb++; }
    else if (o) o.rutDang++;
  });
  docSoNv_(SO_NV.rutKhoa).forEach(function (x) { if (x.trangThai === NV_HUY) return; const o = tim(x.f.chiDoan); if (o) o.rutKhoa = x.trangThai; });
  docSoNv_(SO_NV.pheSo).forEach(function (x) {
    if (x.trangThai === NV_HUY || chuanHoa_(x.f.namHoc).replace(/\s/g, '') !== chuanHoa_(nh).replace(/\s/g, '')) return;
    const o = tim(x.f.chiDoan); if (o) o.phe = x.trangThai;
  });
  const cd = Object.keys(theoCd).map(function (k) {
    const o = theoCd[k], rut = o.rut + o.rutDb;
    const cuoiKhoa = o.rutKhoa === 'Đã trả sổ';
    o.rutTong = rut;
    o.dangSh = cuoiKhoa ? 0 : Math.max(0, o.sv - o.chua - rut - o.nghi);
    return o;
  }).sort(function (x, y) { return x.ten < y.ten ? -1 : x.ten > y.ten ? 1 : 0; });
  const lyDo = Object.keys(ly).map(function (k) { return { ten: k, so: ly[k] }; }).sort(function (a, b) { return b.so - a.so; });
  return { cd: cd, lyDo: lyDo, namHoc: nh, luc: m.luc, ten: m.ten };
}

function chiDoan_(nd, req) {
  if (nd.vaiTro !== 'quanLy' && layNhom(NHOM_NV, false).thanhVien.indexOf(nd.ten) === -1) throw loiQuyen_('Chỉ nhóm Nghiệp vụ và quản lý xem được thống kê chi đoàn.');
  const lk = lienKet_();
  const m = nguonCd_(!!(req && req.moi) && !nd.xemThu);
  if (!m.ketNoi) return { ketNoi: false, coNhatKy: !!idTuLink_(lk.nhatKyRutSo || '') };
  const t = tongHopCd_(m);
  t.ketNoi = true; t.coNhatKy = !!idTuLink_(lk.nhatKyRutSo || '');
  t.ghiDuoc = !nd.xemThu;
  t.moNhanh = [['nhatKyRutSo', 'Nhật ký rút sổ Đoàn'], ['nguonChiDoan', 'Sheet nguồn thống kê chi đoàn']].filter(function (x) { return lk[x[0]]; }).map(function (x) { return { ten: x[1], url: lk[x[0]] }; });
  return t;
}

/* ---------- Nhật ký rút sổ (sheet riêng, ghi thêm dòng) ---------- */
function sheetNhatKy_() {
  const id = idTuLink_(lienKet_().nhatKyRutSo || '');
  if (!id) return null;
  const ss = SpreadsheetApp.openById(id);
  if (ss.getSpreadsheetTimeZone() !== MUI_GIO) ss.setSpreadsheetTimeZone(MUI_GIO); // giờ Việt Nam cho cột Thời điểm
  let s = ss.getSheetByName(CD.TAB_NK);
  if (!s) {
    const tr = ss.getSheets();
    // sheet mới tạo (chỉ có "Trang tính1" trống) → đổi tên luôn
    if (tr.length === 1 && tr[0].getLastRow() === 0) { s = tr[0]; s.setName(CD.TAB_NK); } else s = ss.insertSheet(CD.TAB_NK, 0);
  }
  if (s.getLastRow() === 0) {
    s.getRange(1, 1, 1, CD.COT_NK.length).setValues([CD.COT_NK]).setFontWeight('bold').setBackground('#1F3B6B').setFontColor('#ffffff');
    s.setFrozenRows(1);
    s.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm');
    [150, 110, 90, 200, 95, 180, 70, 200, 170, 140, 190, 110, 220].forEach(function (w, i) { s.setColumnWidth(i + 1, w); });
  }
  return s;
}
function ghiNkRut_(dong) {
  const s = sheetNhatKy_(); if (!s) return false;
  s.appendRow(CD.COT_NK.map(function (c) { return dong[c] === undefined ? '' : dong[c]; }));
  return true;
}
/** Gọi sau khi lưu sổ chuyenSH / rutKhoa trên dashboard: mỗi lần tạo / đổi trạng thái / huỷ = 1 dòng. Không bao giờ ném lỗi. */
function nhatKyRutSo_(k, x, tt, f, nd, viec) {
  try {
    if (k !== 'chuyenSH' && k !== 'rutKhoa') return;
    if (x && x.trangThai === tt && viec !== 'huy') return; // chỉ sửa thông tin, không đổi bước
    let nguon = null; try { nguon = JSON.parse(nhoDoc_(CD.CACHE) || 'null'); } catch (e) {}
    const caNhan = k === 'chuyenSH', o = ((nguon && nguon.cd) || []).filter(function (c) { return chuanHoa_(c.ten) === chuanHoa_(f.chiDoan); })[0];
    ghiNkRut_({
      'Thời điểm': new Date(), 'Loại': caNhan ? 'Cá nhân' : 'Tập thể (cuối khoá)', 'Chi đoàn': f.chiDoan || '', 'Liên chi khoa': o ? o.lc : '',
      'MSSV': caNhan ? f.mssv || '' : '', 'Họ tên': caNhan ? f.hoTen || '' : '', 'Số sổ': caNhan ? 1 : (f.soSo || ''),
      'Lý do': caNhan ? f.lyDo || '' : 'Tốt nghiệp (cuối khoá ' + (f.khoa || '') + ')',
      'Trạng thái / bước': (viec === 'huy' ? 'Đã huỷ' : tt) + (x ? '' : ' (mới ghi)'), 'Người thực hiện': nd.ten,
      'Nguồn': 'Dashboard', 'Mã dòng dashboard': x ? x.id : '', 'Ghi chú': chuoi_(f.ghiChu).slice(0, 300)
    });
  } catch (e) { console.log('nhatKyRutSo_: ' + (e.message || e)); }
}
/** Lần đầu kết nối: chép lịch sử rút sổ có sẵn trong nguồn sang nhật ký (một lần, đánh dấu ở Script Property). */
function nhapNhatKyCu_(m) {
  const P = PropertiesService.getScriptProperties(), k = 'NK_RUT_DA_NHAP';
  if (P.getProperty(k)) return 0;
  const s = sheetNhatKy_(); if (!s) return 0;
  const lc = {}; m.cd.forEach(function (o) { lc[o.ten] = o.lc; });
  const ds = m.rut.slice().sort(function (a, b) { return a.ngay < b.ngay ? -1 : 1; }).map(function (x) {
    const d = /^\d{4}-\d{2}-\d{2}$/.test(x.ngay) ? new Date(x.ngay + 'T00:00:00+07:00') : x.ngay;
    return [d, 'Cá nhân', x.cd, lc[x.cd] || '', x.mssv, x.ten, 1, x.lyDo || 'Chưa ghi lý do', 'Đã rút sổ', x.phat, 'Sheet Quản lý sổ Đoàn (nhập lần đầu)', '', ''];
  });
  if (ds.length) s.getRange(s.getLastRow() + 1, 1, ds.length, CD.COT_NK.length).setValues(ds);
  P.setProperty(k, new Date().toISOString());
  return ds.length;
}
function ghiTongHopCd_(t) {
  const id = idTuLink_(lienKet_().nhatKyRutSo || ''); if (!id) return;
  const ss = SpreadsheetApp.openById(id);
  if (ss.getSpreadsheetTimeZone() !== MUI_GIO) ss.setSpreadsheetTimeZone(MUI_GIO);
  let s = ss.getSheetByName(CD.TAB_TH); if (!s) s = ss.insertSheet(CD.TAB_TH);
  const luc = new Date();
  const ds = t.cd.map(function (o) {
    return [o.ten, o.lc, o.khoa, o.sv, o.chua, o.nop, o.rutTong, o.nghi, o.dangSh, o.dp ? o.dp.da + '/' + o.sv + ' (' + o.dp.nam + ')' : '',
      o.phe || 'Chưa phê', o.rutKhoa || '', luc];
  });
  s.clearContents();
  s.getRange(1, 1, 1, CD.COT_TH.length).setValues([CD.COT_TH]).setFontWeight('bold').setBackground('#1F3B6B').setFontColor('#ffffff');
  if (ds.length) s.getRange(2, 1, ds.length, CD.COT_TH.length).setValues(ds);
  s.setFrozenRows(1);
}
/** Quản lý / Nghiệp vụ bấm "Đồng bộ ngay": tính lại nguồn, nhập lịch sử (nếu chưa), ghi lại tab Tổng hợp. */
function dongBoChiDoan_(nd) {
  if (nd.xemThu) throw loiQuyen_('Chế độ xem thử không ghi được.');
  if (nd.vaiTro !== 'quanLy' && layNhom(NHOM_NV, false).thanhVien.indexOf(nd.ten) === -1) throw loiQuyen_('Chỉ nhóm Nghiệp vụ và quản lý.');
  const m = nguonCd_(true);
  if (!m.ketNoi) throw new Error('Chưa dán link sheet nguồn thống kê chi đoàn ở Cài đặt → Nghiệp vụ.');
  const t = tongHopCd_(m);
  let nhap = 0, loiNk = '';
  try { nhap = nhapNhatKyCu_(m); ghiTongHopCd_(t); } catch (e) { loiNk = 'Không ghi được sheet nhật ký (tài khoản chạy dashboard cần quyền chỉnh sửa): ' + (e.message || e); }
  const kq = chiDoan_(nd, {});
  kq.daNhap = nhap; kq.loiNk = loiNk;
  return kq;
}
