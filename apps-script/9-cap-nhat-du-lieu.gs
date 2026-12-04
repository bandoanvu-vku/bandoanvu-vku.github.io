/* ------------------------------------------------ cập nhật dữ liệu một lần (chạy tự động ở lần gọi web app đầu tiên sau khi triển khai) */
/*
 * Mỗi mục chạy đúng 1 lần, đánh dấu bằng Script Property "DA_CAP_NHAT_<mã>".
 * 20261014_tan: theo Bảng phân công nhiệm vụ BĐV (14/10/2026), Lê Hoàng Tân không còn ở nhóm CSDL - CSVC:
 *   - xoá khỏi tab Thành viên + bỏ tên khỏi tab Mảng công việc của sheet nhóm CSDL - CSVC
 *   - cột Nhóm trong sheet tài khoản chỉ còn Nghiệp vụ
 * 20261014_qldv: mảng "Cập nhật Hệ thống quản lý Đoàn viên" chuyển sang nhóm Nghiệp vụ (Tân phụ trách, đã có dòng
 *   "Phần mềm Quản lý Đoàn viên" ở sheet Nghiệp vụ) → xoá dòng mảng này ở tab Mảng công việc của CSDL - CSVC.
 * 20261116_boLinkNq: bỏ "Bản gốc: <link Doc>" khỏi nội dung mục Nội quy (link chỉ hiện cho quản lý qua nút Mở Google Doc).
 * 20261204_bang4t: bảng thành viên mỗi tab tháng: thêm cột Đăng bài, Chụp ảnh đếm cả Chỉnh hình, Số việc hoàn thành cộng cả Đăng bài.
 * 20261204_cot4t: thêm cột Chỉnh hình + Đăng bài vào mọi tab tháng của Timeline (sau cột Chụp hình).
 * 20261116_noiquydoc: mục Nội quy VPĐ lấy nội dung từ Google Doc gốc (cột Nguồn Google Doc).
 * 20261116_noiquy: thêm mục "Nội quy Văn phòng Đoàn" (bản 21/4/2026) vào Cẩm nang, đứng thứ 2 sau Giới thiệu (có rồi thì bỏ qua).
 * 20261113_vitri: đặt vị trí điểm danh văn phòng = 15.975518, 108.252674 (điểm Trâm gửi trên Google Maps), bán kính 80 m.
 */
const CAP_NHAT = [
  { ma: '20261014_tan', chay: function () { boNguoiKhoiNhom_('csdl-csvc', 'Lê Hoàng Tân'); } },
  { ma: '20261014_qldv', chay: function () { boMangKhoiNhom_('csdl-csvc', /hệ thống quản lý đoàn viên/i); } },
  { ma: '20261113_vitri', chay: function () { ghiViTriVanPhong_(15.975518, 108.252674, 80); } },
  { ma: '20261116_noiquy', chay: function () { themMucCamNang_('Nội quy Văn phòng Đoàn', NOI_QUY_VPD, 2); } },
  { ma: '20261116_boLinkNq', chay: function () {
    const s = ssTaiKhoan_().getSheetByName('Cẩm nang'); if (!s) return;
    docCamNang_().forEach(function (x) {
      const moi = x.noiDung.replace(/\s*Bản gốc:\s*https:\/\/docs\.google\.com\/document\/\S+/g, '');
      if (moi !== x.noiDung) s.getRange(x.dong, 4).setValue(moi);
    });
  } },
  { ma: '20261116_noiquydoc', chay: function () { ganNguonCamNang_('Nội quy Văn phòng Đoàn', 'https://docs.google.com/document/d/16Ey2g8RwXdSiQhpesCbzxsHionZ6WcFdbTyeWubTBgE/edit'); } },
  { ma: '20261204_cot4t', chay: function () { themCotViec4t_(); } },
  { ma: '20261204_bang4t', chay: function () { capNhatBangTv4t_(); } },
  { ma: '20261204_bang4t_sua', chay: function () { suaDauPhayBang4t_(); } },
  { ma: '20261204_bang4t_cong', chay: function () { congThucBang4t_(); } }
];

/** Ghi lại công thức cho MỌI dòng có tên trong bảng thành viên (bỏ qua dòng trống xen giữa, dừng sau 3 dòng trống liên tiếp).
 *  Lần 20261204_bang4t dừng ở dòng trống đầu tiên nên tab có dòng trống (vd 11.2026: 2 dòng trống do sửa ngày 27/11) chưa có công thức cho người bên dưới. */
function congThucBang4t_() {
  const ss = moSheet_(), lam = [];
  const chu = function (n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  ss.getSheets().forEach(function (s) {
    if (!laTabThang_(s.getName())) return;
    const v = s.getDataRange().getValues(), cot = timCot_(v[0]);
    if (cot.photo === undefined || cot.chinh === undefined || cot.dang === undefined) return;
    let r = -1;
    for (let i = 0; i < Math.min(v.length, 15) && r < 0; i++) for (let j = 0; j < v[i].length; j++) if (chuanHoa_(v[i][j]) === 'khả năng') { r = i; break; }
    if (r < 0) return;
    const tim = function (hang, chuoi) { for (let j = 0; j < v[hang].length; j++) if (chuanHoa_(v[hang][j]) === chuoi) return j; return -1; };
    const ten = tim(r, 'họ và tên'), so = tim(r, 'số việc hoàn thành');
    const viet = tim(r + 1, 'viết bài'), tk = tim(r + 1, 'thiết kế'), chup = tim(r + 1, 'chụp ảnh'), dang = tim(r + 1, 'đăng bài');
    if (ten < 0 || chup < 0 || dang < 0) return;
    const dem = function (k, hang) { const a = chu(cot[k] + 1), b = chu(cot[k] + 2); return 'COUNTIFS($' + a + '$3:$' + a + ';TRUE;$' + b + '$3:$' + b + ';$' + chu(ten + 1) + hang + ')'; };
    let trong = 0, n = 0;
    for (let i = r + 2; i < v.length && trong < 3; i++) {
      if (!chuoi_(v[i][ten])) { trong++; continue; }
      trong = 0; n++;
      const hang = i + 1;
      if (viet > -1) s.getRange(hang, viet + 1).setFormula('=' + dem('ctt', hang) + '+' + dem('cvp', hang));
      if (tk > -1) s.getRange(hang, tk + 1).setFormula('=' + dem('dtt', hang) + '+' + dem('dvp', hang));
      s.getRange(hang, chup + 1).setFormula('=' + dem('photo', hang) + '+' + dem('chinh', hang));
      s.getRange(hang, dang + 1).setFormula('=' + dem('dang', hang));
      if (so > -1 && viet > -1) s.getRange(hang, so + 1).setFormula('=SUM(' + chu(viet + 1) + hang + ':' + chu(dang + 1) + hang + ')');
    }
    if (n) lam.push(s.getName() + ' (' + n + ')');
  });
  console.log('Công thức bảng thành viên 4T: ' + (lam.join(', ') || 'không có'));
}

/** Sửa lần chạy 20261204_bang4t: công thức COUNTIFS ghi dấu phẩy nhưng sheet định dạng Việt Nam (dấu ;) → #ERROR!. Đổi ",TRUE," … sang dấu ; trong bảng thành viên. */
function suaDauPhayBang4t_() {
  const ss = moSheet_(), lam = [];
  ss.getSheets().forEach(function (s) {
    if (!laTabThang_(s.getName())) return;
    const r = s.getDataRange(), f = r.getFormulas();
    let doi = false;
    for (let i = 0; i < f.length; i++) for (let j = 0; j < f[i].length; j++) {
      const x = f[i][j];
      if (x && /COUNTIFS\(\$[A-Z]+\$3:\$[A-Z]+,TRUE,/.test(x)) {
        s.getRange(i + 1, j + 1).setFormula(x.replace(/COUNTIFS\((\$[A-Z]+\$3:\$[A-Z]+),TRUE,(\$[A-Z]+\$3:\$[A-Z]+),(\$[A-Z]+\d+)\)/g, 'COUNTIFS($1;TRUE;$2;$3)'));
        doi = true;
      }
    }
    if (doi) lam.push(s.getName());
  });
  console.log('Sửa dấu ngăn cách bảng thành viên: ' + (lam.join(', ') || 'không có'));
}

/** Bảng thành viên bên phải mỗi tab tháng (Họ và Tên | Khả năng: Viết bài, Thiết kế, Chụp ảnh | Số việc hoàn thành):
 *  thêm cột "Đăng bài" sau "Chụp ảnh" (trong khung Khả năng), Chụp ảnh đếm thêm Chỉnh hình, Số việc hoàn thành cộng cả Đăng bài.
 *  Công thức viết lại theo đúng kiểu cũ: COUNTIFS(cột tick; TRUE; cột người; tên). Tab đã có "Đăng bài" trong bảng thì bỏ qua. */
function capNhatBangTv4t_() {
  const ss = moSheet_(), lam = [];
  const chu = function (n) { let s = ''; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  ss.getSheets().forEach(function (s) {
    if (!laTabThang_(s.getName())) return;
    let v = s.getDataRange().getValues();
    const cot = timCot_(v[0]);
    if (cot.photo === undefined || cot.chinh === undefined || cot.dang === undefined) return;
    // vị trí ô "Khả năng" (hàng tiêu đề bảng)
    let r = -1, c = -1;
    for (let i = 0; i < Math.min(v.length, 15) && r < 0; i++) for (let j = 0; j < v[i].length; j++) if (chuanHoa_(v[i][j]) === 'khả năng') { r = i; c = j; break; }
    if (r < 0) return;
    const tim = function (hang, chuoi) { for (let j = 0; j < v[hang].length; j++) if (chuanHoa_(v[hang][j]) === chuoi) return j; return -1; };
    if (tim(r + 1, 'đăng bài') > -1) return;
    const chup = tim(r + 1, 'chụp ảnh'), ten = tim(r, 'họ và tên');
    if (chup < 0 || ten < 0) return;
    // chèn cột Đăng bài ngay sau Chụp ảnh, chép định dạng, gộp lại ô "Khả năng"
    const hMax = s.getMaxRows();
    s.insertColumnAfter(chup + 1);
    s.getRange(1, chup + 1, hMax, 1).copyTo(s.getRange(1, chup + 2, hMax, 1), SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
    s.setColumnWidth(chup + 2, s.getColumnWidth(chup + 1));
    try { const kn = s.getRange(r + 1, c + 1); kn.getMergedRanges().forEach(function (m) { m.breakApart(); }); s.getRange(r + 1, c + 1, 1, chup + 2 - c).merge(); } catch (e) {}
    s.getRange(r + 2, chup + 2).setValue('Đăng bài');
    v = s.getDataRange().getValues();
    const viet = tim(r + 1, 'viết bài'), tk = tim(r + 1, 'thiết kế'), so = tim(r, 'số việc hoàn thành');
    const dem = function (k, hang) { const a = chu(cot[k] + 1), b = chu(cot[k] + 2); return 'COUNTIFS($' + a + '$3:$' + a + ';TRUE;$' + b + '$3:$' + b + ';$' + chu(ten + 1) + hang + ')'; }; // sheet định dạng Việt Nam: ngăn cách bằng ;
    for (let i = r + 2; i < v.length; i++) {
      if (!chuoi_(v[i][ten])) { if (i > r + 2) break; else continue; }
      const hang = i + 1;
      if (viet > -1) s.getRange(hang, viet + 1).setFormula('=' + dem('ctt', hang) + '+' + dem('cvp', hang));
      if (tk > -1) s.getRange(hang, tk + 1).setFormula('=' + dem('dtt', hang) + '+' + dem('dvp', hang));
      s.getRange(hang, chup + 1).setFormula('=' + dem('photo', hang) + '+' + dem('chinh', hang));
      s.getRange(hang, chup + 2).setFormula('=' + dem('dang', hang));
      if (so > -1 && viet > -1) s.getRange(hang, so + 1).setFormula('=SUM(' + chu(viet + 1) + hang + ':' + chu(chup + 2) + hang + ')');
    }
    lam.push(s.getName());
  });
  if (lam.length) {
    const nk = ss.getSheetByName(CONFIG.TAB_NHAT_KY);
    if (nk) nk.appendRow([new Date(), 'Dashboard (cập nhật một lần)', 'Bảng thành viên: thêm cột Đăng bài, Chụp ảnh đếm cả Chỉnh hình (theo yêu cầu của Trâm)', lam.join(', '), '', '']);
  }
  console.log('Bảng thành viên 4T: ' + (lam.join(', ') || 'không tab nào cần sửa'));
}

/** Timeline: thêm cặp cột (ô tick + Người thực hiện) "Chỉnh hình", "Đăng bài" vào MỌI tab tháng, ngay sau cột Chụp hình
 *  (Trâm nhờ, 04/12/2026). Chép định dạng, gộp ô tiêu đề, ô tick và danh sách chọn người từ cột Chụp hình; không chép dữ liệu.
 *  Tab đã có cột thì bỏ qua (chạy lại an toàn). Bảng thành viên bên phải tự dịch sang, công thức trong sheet tự đổi tham chiếu. */
function themCotViec4t_() {
  const ss = moSheet_(), lam = [];
  ss.getSheets().forEach(function (s) {
    if (!laTabThang_(s.getName())) return;
    const cot = timCot_(s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0]);
    if (cot.photo === undefined) return;
    const thieu = VIEC.filter(function (v) { return (v.key === 'chinh' || v.key === 'dang') && cot[v.key] === undefined; });
    if (!thieu.length) return;
    const c = cot.photo + 1, h = s.getMaxRows(); // c = cột ô tick Chụp hình (đếm từ 1), c + 1 = Người thực hiện
    s.insertColumnsAfter(c + 1, thieu.length * 2);
    const goc = s.getRange(1, c, h, 2), dau2 = s.getRange(2, c, 1, 2).getValues()[0], gop = s.getRange(1, c, 1, 2).isPartOfMerge();
    thieu.forEach(function (v, i) {
      const d = c + 2 + i * 2, dich = s.getRange(1, d, h, 2);
      goc.copyTo(dich, SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
      goc.copyTo(dich, SpreadsheetApp.CopyPasteType.PASTE_DATA_VALIDATION, false);
      if (gop) { try { s.getRange(1, d, 1, 2).merge(); } catch (e) {} }
      s.getRange(1, d).setValue(v.tieuDe);
      s.getRange(2, d, 1, 2).setValues([dau2]);
      s.setColumnWidth(d, s.getColumnWidth(c)); s.setColumnWidth(d + 1, s.getColumnWidth(c + 1));
    });
    lam.push(s.getName());
  });
  if (lam.length) {
    const nk = ss.getSheetByName(CONFIG.TAB_NHAT_KY);
    if (nk) nk.appendRow([new Date(), 'Dashboard (cập nhật một lần)', 'Thêm cột Chỉnh hình, Đăng bài (theo yêu cầu của Trâm)', lam.join(', '), '', '']);
    try { const c = CacheService.getScriptCache(); c.removeAll(lam.map(function (t) { return 'g4t:tc1:' + t; })); } catch (e) {}
    layDuLieu(true);
  }
  console.log('Thêm cột Chỉnh hình / Đăng bài: ' + (lam.join(', ') || 'không tab nào cần thêm'));
}

/** Gắn link Google Doc vào cột "Nguồn Google Doc" của mục cẩm nang có tiêu đề này (nội dung tự đồng bộ ở lần mở Cẩm nang sau). */
function ganNguonCamNang_(tieuDe, link) {
  const s = ssTaiKhoan_().getSheetByName('Cẩm nang');
  if (!s) return;
  damBaoCotCn_(s);
  const x = docCamNang_().filter(function (y) { return chuanHoa_(y.tieuDe) === chuanHoa_(tieuDe); })[0];
  if (x && !x.nguon) s.getRange(x.dong, COT_CN.length).setValue(link);
}

const NOI_QUY_VPD = '**Văn phòng Đoàn trường** (bản cập nhật 21/4/2026).\n**NHIỆM VỤ CHUNG CỦA VĂN PHÒNG ĐOÀN**\nVăn phòng Đoàn trường là một phòng ban bộ phận trong hệ thống các phòng chức năng của Nhà trường, là nơi:\n- Quản lý tài sản, hồ sơ Đoàn trường.\n- Triển khai các hoạt động, công tác Đoàn và phong trào thanh niên Đoàn trường.\n- Ban Thường vụ, Ban Chấp hành, Ban Đoàn vụ Đoàn trường làm việc.\n- Tiếp khách đến thăm và liên hệ công việc với Đoàn trường.\n**CHƯƠNG I: QUY ĐỊNH ĐỐI VỚI THÀNH VIÊN BAN ĐOÀN VỤ**\n- **Điều 1:** Chấp hành nghiêm túc thời gian làm việc (điểm danh và cập nhật nhật ký trực); trong trường hợp cần thiết phải ra ngoài trong lúc trực thì phải báo cáo và được sự đồng ý.\n- **Điều 2:** Trang phục làm việc: áo xanh thanh niên (áo VKU), quần dài (chân váy quá gối), giày (dép có quai sau) — KHÔNG MANG DÉP CROSS, bảng tên BĐV; tác phong làm việc nghiêm túc, chấp hành sự phân công nhiệm vụ của BTV Đoàn trường và phụ trách Ban Đoàn vụ.\n- **Điều 3:** Giao tiếp đúng mực, hòa nhã với mọi người; vui vẻ, tận tình với các đoàn viên thanh niên cần sự trợ giúp và khách khi đến liên hệ công việc; nhiệt tình hướng dẫn, tuyên truyền, nhắc nhở Đoàn viên thanh niên thực hiện đúng những điều quy định của Văn phòng Đoàn.\n- **Điều 4:** Không hút thuốc lá, hoặc sử dụng các chất kích thích, chất cấm, rượu, bia tại Văn phòng Đoàn.\n- **Điều 5:** Không được phép tiết lộ và cung cấp các thông tin nội bộ cho các tổ chức, cá nhân khi chưa được sự cho phép của Bí thư Đoàn; không mang tài liệu, tài sản của Đoàn trường ra ngoài khi chưa được sự chấp thuận.\n- **Điều 6:** Thực hành tiết kiệm điện, nước, điện thoại, văn phòng phẩm; có trách nhiệm bảo vệ tài sản của Đoàn, nếu cố ý làm hư hỏng, thất thoát thì phải bồi thường.\n- **Điều 7:** Có ý thức giữ gìn vệ sinh tại Văn phòng Đoàn, xây dựng nơi làm việc xanh, sạch, đẹp, an toàn; Văn phòng Đoàn phải sạch sẽ, gọn gàng, thuận tiện cho việc thực hiện nhiệm vụ chung của các thành viên, chủ động dọn dẹp vệ sinh Văn phòng Đoàn trường sạch, gọn, ngăn nắp.\n- **Điều 8:** Thực hiện nghiêm các quy định về phòng chống cháy nổ, tắt các thiết bị sử dụng điện, khóa cửa phòng khi hết giờ làm việc.\n- **Điều 9:** Nhóm CSDL - CSVC có trách nhiệm quản lý bảo vệ an toàn tài sản của Đoàn, trong công tác cho mượn và trả đúng quy định.\n- **Điều 10:** Phải nhiệt tình hướng dẫn, tuyên truyền, nhắc nhở Đoàn viên thanh niên thực hiện đúng những điều quy định trên.\n- **Điều 11:** Các thông tin thuộc về Ban Đoàn vụ là các thông tin nội bộ, tuyệt đối không chia sẻ các thông tin ra bên ngoài khi không được phép.\n- **Điều 12:** Thực hiện nhiệm vụ truyền thông, hỗ trợ truyền thông xây dựng thương hiệu đoàn viên, thành viên Ban Đoàn vụ trên không gian mạng.\n**CHƯƠNG II: QUY ĐỊNH ĐỐI VỚI ĐOÀN VIÊN THANH NIÊN VÀ KHÁCH ĐẾN THĂM HỎI, LIÊN HỆ CÔNG VIỆC**\n- **Điều 13:** Quý khách, cán bộ Đoàn và Đoàn viên thanh niên đến thăm, làm việc tại Văn phòng Đoàn trường không uống rượu, bia, hút thuốc lá; ăn mặc, lời nói lịch sự; ứng xử văn minh; đi lại nhẹ nhàng; tôn trọng lẫn nhau; không gây mất trật tự, mang đồ phản cảm khi vào Văn phòng.\n- **Điều 14:** Không tự ý di chuyển CSVC, trang thiết bị và tài liệu trong Văn phòng Đoàn trường. Không được tự ý lấy đồ vật của Văn phòng Đoàn ra khỏi phòng. Không mang các loại vũ khí, vật liệu dễ gây cháy nổ, hóa chất độc hại vào Văn phòng Đoàn.\n- **Điều 15:** Phải có ý thức bảo vệ, giữ gìn mọi tài sản trong Văn phòng Đoàn trường. Ai làm phương hại hoặc làm mất tài sản Văn phòng Đoàn trường, phải chịu trách nhiệm bồi thường.\n- **Điều 16:** Không vứt giấy, rác. Phải có ý thức giữ gìn vệ sinh chung.\n- **Điều 17:** Ra, vào cần chú ý đóng, khóa cửa, tắt các thiết bị điện đảm bảo an toàn, tiết kiệm.\n- **Điều 18:** Tất cả Đoàn viên thanh niên chịu trách nhiệm thực hiện Nội quy này. Ai thực hiện tốt sẽ được xem xét tuyên dương, khen thưởng. Ai vi phạm sẽ bị kỷ luật theo đúng Điều lệ Đoàn.\n**CHƯƠNG III: QUY ĐỊNH VỀ THỜI GIAN TRỰC VĂN PHÒNG ĐOÀN**\n- **Điều 19 – Thời gian trực trong tuần:** từ thứ 2 đến thứ 6 hằng tuần.\n- **Điều 20 – Ngày nghỉ:** nghỉ vào thứ 7, chủ nhật và các ngày Lễ, Tết theo quy định của Bộ luật Lao động.\n- **Điều 21 – Giờ trực trong ngày:** buổi sáng từ 08 giờ 00 phút đến 11 giờ 00 phút; buổi chiều từ 14 giờ 00 phút đến 17 giờ 00 phút.\n**CHƯƠNG IV: TỔ CHỨC THỰC HIỆN VÀ XỬ LÝ VI PHẠM**\n- **Điều 22:** Ban Chấp hành, Ban Đoàn vụ và những thành viên có liên quan thực hiện nghiêm túc Nội quy này.\n- **Điều 23:** Các vi phạm tùy theo tính chất, mức độ sẽ bị xử lý theo quy định của Nội quy.';

/** Chèn một mục vào Cẩm nang ở vị trí viTri (1 = đầu), dồn các mục sau xuống; đã có mục cùng tiêu đề thì bỏ qua. */
function themMucCamNang_(tieuDe, noiDung, viTri) {
  const s = tabNoiDung_('Cẩm nang', COT_CN, [90, 70, 260, 620, 150, 130], camNangMau_());
  const ds = docCamNang_();
  if (ds.some(function (x) { return chuanHoa_(x.tieuDe) === chuanHoa_(tieuDe); })) return;
  const k = Math.max(0, Math.min(ds.length, viTri - 1));
  ds.forEach(function (x, i) { s.getRange(x.dong, 2).setValue(i < k ? i + 1 : i + 2); });
  s.appendRow([maMoi_('CN'), k + 1, tieuDe, noiDung, 'Dashboard', new Date()]);
  SpreadsheetApp.flush();
}

/** Ghi vĩ độ / kinh độ / bán kính vào tab Cài đặt của sheet lịch trực (thiếu dòng thì thêm). */
function ghiViTriVanPhong_(lat, lng, banKinh) {
  const s = sheetTruc_().getSheetByName('Cài đặt');
  const ghi = function (nhan, ten, giaTri) {
    const v = s.getRange(1, 1, Math.max(1, s.getLastRow()), 1).getValues().map(function (r) { return chuanHoa_(r[0]); });
    const i = v.findIndex(function (x) { return x.indexOf(chuanHoa_(nhan)) === 0; });
    if (i > -1) s.getRange(i + 1, 2).setValue(giaTri);
    else s.appendRow([ten, giaTri, '']);
  };
  ghi('Vĩ độ', 'Vĩ độ văn phòng', lat);
  ghi('Kinh độ', 'Kinh độ văn phòng', lng);
  ghi('Bán kính', 'Bán kính điểm danh (m)', banKinh);
  SpreadsheetApp.flush();
  xoaCaiDatNho_();
}

function chayCapNhat_() {
  const p = PropertiesService.getScriptProperties();
  CAP_NHAT.forEach(function (c) {
    const k = 'DA_CAP_NHAT_' + c.ma;
    if (prop_(k)) return;
    const khoa = LockService.getScriptLock();
    if (!khoa.tryLock(15000)) return;
    try {
      if (p.getProperty(k)) return;
      c.chay();
      p.setProperty(k, new Date().toISOString());
    } catch (err) {
      console.error('Cập nhật ' + c.ma + ' lỗi: ' + err);
    } finally { khoa.releaseLock(); }
  });
}

function boNguoiKhoiNhom_(ma, ten) {
  const ss = moId_(sheetNhom_(ma).id);
  // Tab Thành viên: xoá dòng có tên, đánh lại số TT
  const tv = ss.getSheetByName('Thành viên');
  if (tv && tv.getLastRow() >= 2) {
    const v = tv.getRange(2, 1, tv.getLastRow() - 1, 2).getValues();
    for (let i = v.length - 1; i >= 0; i--) if (chuoi_(v[i][1]) === ten) tv.deleteRow(i + 2);
    const n = tv.getLastRow() - 1;
    if (n > 0) tv.getRange(2, 1, n, 1).setValues(tv.getRange(2, 2, n, 1).getValues().map(function (r, i) { return [chuoi_(r[0]) ? i + 1 : '']; }));
  }
  // Tab Mảng công việc: bỏ tên khỏi Phụ trách chính / Hỗ trợ chính / Tham gia
  const mg = ss.getSheetByName('Mảng công việc');
  if (mg && mg.getLastRow() >= 2) {
    const r = mg.getRange(2, 3, mg.getLastRow() - 1, 3), v = r.getValues();
    r.setValues(v.map(function (row) {
      return row.map(function (o) {
        const ds = String(o || '').split(',').map(chuoi_).filter(String);
        return ds.indexOf(ten) > -1 ? ds.filter(function (x) { return x !== ten; }).join(', ') : o;
      });
    }));
  }
  // Sheet tài khoản: bỏ nhóm khỏi cột Nhóm
  const s = ssTaiKhoan_().getSheets()[0];
  if (s.getLastRow() >= 2) {
    const v = s.getRange(2, 1, s.getLastRow() - 1, 2).getValues();
    v.forEach(function (row, i) {
      if (chuoi_(row[0]) !== ten) return;
      const con = String(row[1] || '').split(/[,;]/).map(chuoi_).filter(function (x) { return x && maNhomTuChu_(x).indexOf(ma) === -1; });
      s.getRange(i + 2, 2).setValue(con.join(', '));
    });
  }
  ghiNhatKy_(ss, [new Date(), 'Dashboard', 'Bỏ thành viên khỏi nhóm', 'Thành viên', ten, 'Theo Bảng phân công nhiệm vụ BĐV']);
  SpreadsheetApp.flush();
  const c = CacheService.getScriptCache();
  ['taikhoan3', 'nhom:' + ma, 'tongquan'].forEach(function (k) { try { c.remove(k); } catch (e) {} });
}

/** Xoá (các) dòng mảng có tên khớp mẫu ở tab Mảng công việc của nhóm, đánh lại số TT. */
function boMangKhoiNhom_(ma, mau) {
  const ss = moId_(sheetNhom_(ma).id), mg = ss.getSheetByName('Mảng công việc');
  if (!mg || mg.getLastRow() < 2) return;
  const v = mg.getRange(2, 1, mg.getLastRow() - 1, 2).getValues(), bo = [];
  for (let i = v.length - 1; i >= 0; i--) if (mau.test(chuoi_(v[i][1]))) { bo.push(chuoi_(v[i][1])); mg.deleteRow(i + 2); }
  const n = mg.getLastRow() - 1;
  if (n > 0) mg.getRange(2, 1, n, 1).setValues(mg.getRange(2, 2, n, 1).getValues().map(function (r, i) { return [chuoi_(r[0]) ? i + 1 : '']; }));
  bo.forEach(function (t) { ghiNhatKy_(ss, [new Date(), 'Dashboard', 'Chuyển mảng sang nhóm khác', 'Mảng công việc', t, 'Chuyển sang nhóm Nghiệp vụ']); });
  SpreadsheetApp.flush();
  const c = CacheService.getScriptCache();
  ['nhom:' + ma, 'tongquan'].forEach(function (k) { try { c.remove(k); } catch (e) {} });
}
