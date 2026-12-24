/* ------------------------------------------------ thông báo qua mail (lịch trực) */
/*
 * Gửi từ tài khoản chạy web app (vanborapper), tên hiển thị "Dashboard Ban Đoàn vụ". Chỉ là thư thông báo, không đặt địa chỉ trả lời.
 *  - Thành viên gửi yêu cầu xin vắng / đổi ca / thêm ca → mail cho thành viên nhóm Nội vụ (KHÔNG gửi quản lý — Trâm chốt 24/12/2026).
 *  - Quản lý duyệt / từ chối yêu cầu → mail cho người gửi.
 *  - Quản lý / Nội vụ xoá ai khỏi ca → mail cho người bị xoá.
 * Cần scope script.send_mail: chạy hàm capQuyenMail trong trình sửa một lần (cửa sổ ẩn danh chỉ đăng nhập vanborapper).
 * Chưa cấp quyền / hết hạn mức ngày → bỏ qua, không làm hỏng thao tác chính.
 */
const MAIL_TB = { TEN: 'Dashboard Ban Đoàn vụ', TRANG: 'https://bandoanvu-vku.github.io' };

function capQuyenMail() {
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, ['https://www.googleapis.com/auth/script.send_mail']);
  Logger.log('Đã có quyền gửi mail. Còn gửi được ' + MailApp.getRemainingDailyQuota() + ' người nhận trong hôm nay.');
}

/** Email thành viên nhóm Nội vụ (cột Nhóm sheet tài khoản hoặc danh sách thành viên sheet Nội vụ), bỏ tài khoản quản lý. */
function emailNoiVu_() {
  const bang = bangTaiKhoan_();
  let ten = [];
  try { ten = tvNhomHop_(NOI_VU); } catch (e) { ten = themTuTaiKhoan_(NOI_VU); }
  return Object.keys(bang).filter(function (em) { return !bang[em].quanLy && ten.indexOf(bang[em].ten) > -1; });
}

/** Gửi một thư thông báo; dong = các dòng nội dung (chuỗi thường, tự thoát HTML). Không bao giờ ném lỗi. */
function guiMailTb_(den, tieuDe, dong, nut) {
  try {
    const ds = [];
    (den || []).forEach(function (e) { e = chuoi_(e).toLowerCase(); if (e.indexOf('@') > 0 && ds.indexOf(e) === -1) ds.push(e); });
    if (!ds.length) return false;
    if (MailApp.getRemainingDailyQuota() < ds.length) return false;
    const thoat = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    const html = '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.55;color:#17202e;max-width:560px">' +
      dong.map(function (d) { return '<p style="margin:0 0 8px">' + thoat(d) + '</p>'; }).join('') +
      (nut ? '<p style="margin:16px 0"><a href="' + MAIL_TB.TRANG + nut[1] + '" style="background:#1F3B6B;color:#fff;text-decoration:none;padding:9px 16px;border-radius:8px;display:inline-block">' + thoat(nut[0]) + '</a></p>' : '') +
      '<p style="margin:16px 0 0;font-size:12px;color:#5d6b80">Thư thông báo tự động từ dashboard Ban Đoàn vụ, không cần trả lời.</p></div>';
    MailApp.sendEmail({ to: ds.join(','), subject: '[Ban Đoàn vụ] ' + tieuDe, htmlBody: html, body: dong.join('\n') + (nut ? '\n' + MAIL_TB.TRANG + nut[1] : ''), name: MAIL_TB.TEN });
    return true;
  } catch (e) { try { console.log('Không gửi được mail: ' + e.message); } catch (e2) {} return false; }
}

/** y: { ten, loai, goc, ngay, tu, den, lyDo } — yêu cầu vừa gửi. */
function mailYeuCauMoi_(y) {
  const moi = y.ngay ? moTaCa_(y.ngay, y.buoi || buoiTheoGio_(y.tu).ma, y.tu, y.den) : '';
  const chiTiet = y.loai === LOAI_YC.doi ? 'Đổi từ ' + y.goc + ' → sang ' + moi : y.loai === LOAI_YC.them ? 'Xin thêm ca: ' + moi : 'Xin vắng ca: ' + y.goc;
  guiMailTb_(emailNoiVu_(), y.ten + ' gửi yêu cầu ' + y.loai.toLowerCase(),
    [y.ten + ' vừa gửi yêu cầu ' + y.loai.toLowerCase() + '.', chiTiet, 'Lý do: ' + y.lyDo], ['Xem lịch trực', '/lich-truc/']);
}
/** Kết quả duyệt yêu cầu → người gửi. */
function mailKetQuaYc_(y, dongY, nguoiDuyet, ghiChu) {
  const moi = y.ngay ? moTaCa_(y.ngay, y.buoi || buoiTheoGio_(y.tu).ma, y.tu, y.den) : '';
  const ca = y.loai === LOAI_YC.doi ? 'đổi từ ' + y.goc + ' sang ' + moi : y.loai === LOAI_YC.them ? 'thêm ca ' + moi : y.goc;
  guiMailTb_([y.email], 'Yêu cầu ' + y.loai.toLowerCase() + ' ' + (dongY ? 'đã được duyệt' : 'bị từ chối'),
    ['Yêu cầu ' + y.loai.toLowerCase() + ' (' + ca + ') của bạn ' + (dongY ? 'đã được duyệt' : 'bị từ chối') + ' bởi ' + nguoiDuyet + '.']
      .concat(ghiChu ? ['Ghi chú: ' + ghiChu] : []), ['Xem lịch trực', '/lich-truc/']);
}
/** Bị xoá khỏi ca → người bị xoá. */
function mailXoaCa_(x, nguoiXoa, lyDo) {
  guiMailTb_([x.email], 'Bạn đã bị xoá khỏi ca trực ' + moTaCa_(x.ngay, x.buoi, x.tu, x.den),
    [nguoiXoa + ' đã xoá bạn khỏi ca trực ' + moTaCa_(x.ngay, x.buoi, x.tu, x.den) + '.', 'Lý do: ' + lyDo,
      'Nếu cần đăng ký lại ca khác, vào trang Lịch trực gửi yêu cầu thêm ca.'], ['Xem lịch trực', '/lich-truc/']);
}
