/* ------------------------------------------------ 4T: máy ảnh cho việc Chụp hình (Trâm, 04/12/2026) */
/*
 * 2 máy: "Máy 1", "Máy 2" (MAY_ANH). Mỗi hoạt động Timeline có việc Chụp hình → chọn máy; người phụ trách máy = người chụp của hoạt động đó.
 * Ghi nhận giao – nhận: người chụp (hoặc phụ trách chính 4T / quản lý) bấm Nhận máy / Trả máy → lưu thời điểm.
 * Máy đang có người giữ (đã nhận, chưa trả) thì người khác không nhận được.
 * Lưu tab "4T - máy ảnh" của sheet lịch trực (Tab | Tên hoạt động | Máy | Người chụp | Nhận lúc | Người nhận | Trả lúc | Người trả | Cập nhật bởi | Cập nhật lúc),
 * mỗi hoạt động 1 dòng (khớp tab + tên), sửa tại chỗ. KHÔNG ghi vào Timeline.
 * action mayAnh4t {tab, ten, viec: 'chon' (may) | 'nhan' | 'tra' | 'mo' (huỷ nhận/trả nhầm, chỉ phụ trách 4T / quản lý)}; `data` trả mayAnh + mayTrangThai.
 */
const MAY_ANH = ['Máy 1', 'Máy 2'];
const MA4T = { TAB: '4T - máy ảnh', COT: ['Tab', 'Tên hoạt động', 'Máy', 'Người chụp', 'Nhận lúc', 'Người nhận', 'Trả lúc', 'Người trả', 'Cập nhật bởi', 'Cập nhật lúc'], NHO: 'mayanh1' };

function docMayAnh4t_() {
  try { const co = CacheService.getScriptCache().get(MA4T.NHO); if (co) return JSON.parse(co); } catch (e) {}
  const s = sheetTruc_().getSheetByName(MA4T.TAB), o = {};
  if (s && s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, MA4T.COT.length).getValues().forEach(function (r, i) {
    if (!chuoi_(r[1])) return;
    o[khoaGan4t_(r[0], r[1])] = { dong: i + 2, tab: chuoi_(r[0]), ten: chuoi_(r[1]), may: chuoi_(r[2]), nhan: r[4] ? lucChu_(r[4]) : '', nguoiNhan: chuoi_(r[5]), tra: r[6] ? lucChu_(r[6]) : '', nguoiTra: chuoi_(r[7]) };
  });
  try { CacheService.getScriptCache().put(MA4T.NHO, JSON.stringify(o), 300); } catch (e) {}
  return o;
}
/** Máy nào đang có người giữ: { 'Máy 1': { nguoi, tu, hd, tab } } */
function mayDangGiu_(ds) {
  const o = {};
  Object.keys(ds).forEach(function (k) { const x = ds[k]; if (x.may && x.nhan && !x.tra) o[x.may] = { nguoi: x.nguoiNhan, tu: x.nhan, hd: x.ten, tab: x.tab }; });
  return o;
}
/** Cho trang 4T: d.mayAnh { 'tab|dòng': {may, nhan, nguoiNhan, tra, nguoiTra} }, d.mayTrangThai { ds, dangGiu } */
function mayAnhChoData_(d) {
  const ds = docMayAnh4t_();
  d.mayAnh = {};
  (d.cacThang || []).forEach(function (t) { t.hoatDong.forEach(function (h) {
    const x = ds[khoaGan4t_(t.tab, h.ten)]; if (x) d.mayAnh[t.tab + '|' + h.dong] = { may: x.may, nhan: x.nhan, nguoiNhan: x.nguoiNhan, tra: x.tra, nguoiTra: x.nguoiTra };
  }); });
  d.mayTrangThai = { ds: MAY_ANH, dangGiu: mayDangGiu_(ds) };
}

function mayAnh4t_(nd, req) {
  const tab = chuoi_(req.tab), ten = chuoi_(req.ten), viec = String(req.viec || '');
  const d = layDuLieu(false), t = d.cacThang.filter(function (x) { return x.tab === tab; })[0];
  const h = t && t.hoatDong.filter(function (x) { return x.ten === ten; })[0];
  if (!h) throw new Error('Không thấy hoạt động này (sheet vừa đổi?). Tải lại trang rồi thử lại.');
  const photo = h.viec.filter(function (v) { return v.key === 'photo'; })[0], nguoiChup = photo ? photo.nguoi : '';
  let ql = false; try { quyen4t_(nd); ql = true; } catch (e) {}
  const laNguoiChup = !!nguoiChup && nguoiChup === nd.ten;
  if (!ql && !laNguoiChup) throw loiQuyen_(nguoiChup ? 'Chỉ người chụp (' + nguoiChup + ') hoặc phụ trách chính 4T / quản lý thao tác máy ảnh của hoạt động này.' : 'Hoạt động chưa có người nhận việc Chụp hình.');
  voiKhoa_(function () {
    const s = damBaoTab_(sheetTruc_(), MA4T.TAB, MA4T.COT, [80, 300, 70, 160, 130, 150, 130, 150, 150, 130]);
    s.getRange('A:A').setNumberFormat('@');
    try { CacheService.getScriptCache().remove(MA4T.NHO); } catch (e) {}
    const ds = docMayAnh4t_(), k = khoaGan4t_(tab, ten), cu = ds[k], now = new Date();
    let dong = cu ? cu.dong : 0;
    if (!dong) { s.appendRow([tab, ten, '', nguoiChup, '', '', '', '', nd.ten, now]); dong = s.getLastRow(); }
    const ghi = function (cot, gt) { s.getRange(dong, cot).setValue(gt); };
    const x = cu || { may: '', nhan: '', tra: '' };
    if (viec === 'chon') {
      const may = chuoi_(req.may);
      if (may && MAY_ANH.indexOf(may) === -1) throw new Error('Máy không hợp lệ.');
      if (x.nhan && !x.tra && may !== x.may) throw new Error('Đã nhận ' + x.may + ' cho hoạt động này. Trả máy trước rồi mới đổi máy.');
      ghi(3, may);
    } else if (viec === 'nhan') {
      if (!x.may) throw new Error('Chọn máy trước khi nhận.');
      if (x.nhan && !x.tra) throw new Error('Đã nhận máy rồi.');
      const giu = mayDangGiu_(ds)[x.may];
      if (giu && !(giu.tab === tab && giu.hd === ten)) throw new Error(x.may + ' đang ở chỗ ' + giu.nguoi + ' (nhận lúc ' + giu.tu + ', hoạt động "' + giu.hd + '"). Người đó cần bấm Trả máy trước.');
      s.getRange(dong, 4, 1, 5).setValues([[nguoiChup, now, nd.ten, '', '']]);
    } else if (viec === 'tra') {
      if (!x.nhan || x.tra) throw new Error('Máy chưa được nhận cho hoạt động này.');
      s.getRange(dong, 7, 1, 2).setValues([[now, nd.ten]]);
    } else if (viec === 'mo') {
      if (!ql) throw loiQuyen_('Chỉ phụ trách chính 4T / quản lý huỷ ghi nhận giao – nhận.');
      s.getRange(dong, 5, 1, 4).setValues([['', '', '', '']]);
    } else throw new Error('Thao tác không hợp lệ.');
    s.getRange(dong, 9, 1, 2).setValues([[nd.ten, now]]);
    try { CacheService.getScriptCache().remove(MA4T.NHO); } catch (e) {}
  });
  const o = { cacThang: d.cacThang }; mayAnhChoData_(o); delete o.cacThang;
  return o;
}
