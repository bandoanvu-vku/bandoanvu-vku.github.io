/* ------------------------------------------------ sổ theo dõi theo quy trình: nhóm Nghiệp vụ + nhóm Nội vụ */
/*
 * Mỗi "sổ" là một tab trong sheet lịch trực (tự tạo), mô tả bằng cấu hình SO_NV: các trường, trạng thái theo quy trình,
 * điều kiện để chuyển trạng thái (trường bắt buộc đã đánh dấu / có link), trạng thái chỉ phụ trách chính của mảng (hoặc quản lý) chốt được,
 * và các bước của quy trình (hiện thành hướng dẫn trên trang).
 * Cập nhật công việc Nghiệp vụ (Trâm, 04/12/2026): rút sổ cuối khoá, đợt xét SV5T, văn bản hành chính, ký nhận 2 bước, hệ thống đoàn viên, phát động cấp trên,
 * cảm tình Đoàn · Đảng, đại hội, thông tin cán bộ, báo cáo · PL3 · khen thưởng.
 * Quy trình gốc (Đoàn trường, 10/2025): thu sổ Đoàn · phê duyệt sổ Đoàn · nhận + xét hồ sơ SV5T/TNTT · thư mời, giấy khen, GCN (Canva) · ký nhận.
 * Thành viên nhóm Nghiệp vụ + quản lý xem và ghi. Không xoá dòng: huỷ = trạng thái "Đã huỷ".
 * Không lưu số tài khoản, CCCD của người ký nhận / người nộp hồ sơ (ghi trên giấy theo quy trình).
 */
const NHOM_NV = 'nghiep-vu';
const NV_HUY = 'Đã huỷ';
const NV_COT_DAU = ['Mã', 'Trạng thái'], NV_COT_CUOI = ['Người tạo', 'Tạo lúc', 'Cập nhật bởi', 'Cập nhật lúc'];
// Trường: [khoá, nhãn, kiểu (text|num|date|check|select|link|tv|area), tuỳ chọn {bb: bắt buộc khi tạo, ds: lựa chọn, goiY, bang: hiện ở bảng}]
const SO_NV = {
  thuSo: {
    ten: 'Thu sổ Đoàn', tab: 'NV - Thu sổ Đoàn', mang: ['sổ đoàn'], donVi: 'chi đoàn',
    soDo: [['Chi đoàn', 'Thu sổ, lập danh sách theo mẫu'], ['Chi đoàn', 'Gửi file .xlsx, nộp sổ tại K.E101'], ['BĐV trực', 'Kiểm tra đủ, đối chiếu số lượng'], ['BĐV trực', 'Đặt lên kệ, ghi sổ theo dõi'], ['Nghiệp vụ', 'Nhập sheet Quản lý sổ Đoàn']],
    truong: [
      ['dot', 'Đợt thu', 'text', { bb: 1, goiY: 'K25 - HK1 2026-2027', bang: 1 }], ['chiDoan', 'Chi đoàn', 'text', { bb: 1, bang: 1 }],
      ['daiDien', 'Đại diện nộp', 'text', { bang: 1 }], ['sdt', 'SĐT đại diện', 'text'], ['soSo', 'Số sổ', 'num', { bb: 1, bang: 1 }],
      ['banCung', 'Bản cứng danh sách', 'check', { bang: 1 }], ['banMem', 'Bản mềm .xlsx đã gửi mail', 'check', { bang: 1 }],
      ['khop', 'Đã đối chiếu số lượng, xếp đúng thứ tự', 'check', { bang: 1 }], ['soTheoDoi', 'Đã ghi "Sổ theo dõi sổ Đoàn"', 'check'],
      ['nguoiNhan', 'Người nhận', 'tv', { bang: 1 }], ['ngayNhan', 'Ngày nhận', 'date', { bang: 1 }],
      ['nhapSheet', 'Đã nhập vào sheet Quản lý sổ Đoàn - Đoàn phí', 'check', { bang: 1 }], ['nguoiNhap', 'Người nhập dữ liệu', 'tv'],
      ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đã nộp – chờ kiểm tra', 'Trả lại bổ sung', 'Đã nhận – đặt lên kệ', 'Đã nhập dữ liệu'],
    // Thu sổ: đầu năm học đầu tiên của khoá mới (Trâm, 04/12/2026)
    can: { 'Đã nhận – đặt lên kệ': ['banCung', 'banMem', 'khop', 'soTheoDoi'], 'Đã nhập dữ liệu': ['banCung', 'banMem', 'khop', 'nhapSheet'] },
    lienKet: ['qlSoDoan', 'folderSoDoan', 'mauDsSoDoan'],
    moNhanh: ['folderSoDoan', 'mauDsSoDoan', 'minhChungSoDoan'],
    keoTha: 1, locKb: 'dot', // giao diện bảng kéo thả theo trạng thái (Trâm, 31/12/2026); locKb = trường lọc nhanh
    buoc: [
      ['Chi đoàn', 'Bí thư nhận thông tin → thu sổ toàn bộ đoàn viên khoá mới (đầu năm học đầu tiên của khoá) → lập danh sách theo mẫu → gửi file .xlsx về vanphongdoan@vku.udn.vn → nộp sổ + bản cứng tại K.E101 (8h–11h, 14h–17h). Bổ sung thì nộp lại toàn bộ danh sách (cả bản cứng và bản mềm).'],
      ['Ban Đoàn vụ nhận sổ', '1. Tiếp nhận đại diện chi đoàn. 2. Kiểm tra đủ sổ, bản cứng, bản mềm (folder Thông tin Sổ Đoàn hoặc mail). 3. Đối chiếu số lượng, xếp sổ đúng thứ tự danh sách (chưa xếp thì nhờ đại diện xếp tại chỗ). 4. Thiếu / sai → trả lại chi đoàn bổ sung. 5. Đủ và khớp → bỏ sổ + danh sách vào hộp tên chi đoàn, đặt lên kệ. 6. Ghi "Sổ theo dõi sổ Đoàn": nội dung, người giao, người nhận, số sổ, ký tên.'],
      ['Nhóm Nghiệp vụ nhập dữ liệu', '1. Tải file .xlsx của chi đoàn từ mail Văn phòng Đoàn. 2. Tạo folder "Danh sách K.. đã nộp" trong folder Thông tin Sổ Đoàn, upload file. 3. Mở sheet 1_QUẢN LÝ SỔ ĐOÀN - ĐOÀN PHÍ, vào trang tính của chi đoàn (dùng mail VKU cá nhân). 4. VLOOKUP (+ IMPORTRANGE) theo mã sinh viên lấy Ngày vào Đoàn, Nơi vào Đoàn, Ngày nộp sổ (tham số cuối FALSE). 5. Kiểm tra lại với bản cứng.']
    ]
  },
  pheSo: {
    ten: 'Phê sổ Đoàn', tab: 'NV - Phê sổ Đoàn', mang: ['sổ đoàn'], donVi: 'chi đoàn',
    soDo: [['Đoàn trường', 'Thông báo cuối năm học'], ['BCH chi đoàn', 'Đến VPĐ phê sổ'], ['BĐV', 'Hướng dẫn, kiểm tra đúng trang'], ['Đoàn trường', 'Ký, đóng dấu']],
    truong: [
      ['namHoc', 'Năm học', 'text', { bb: 1, goiY: '2025 - 2026', bang: 1 }], ['chiDoan', 'Chi đoàn', 'text', { bb: 1, bang: 1 }],
      ['daiDien', 'BCH chi đoàn đến phê', 'text', { bang: 1 }], ['soSo', 'Số sổ', 'num', { bang: 1 }], ['ngay', 'Ngày phê', 'date', { bang: 1 }],
      ['huongDan', 'Thành viên hướng dẫn', 'tv', { bang: 1 }], ['dungTrang', 'Đã kiểm tra đúng trang "Nhận xét ưu, khuyết điểm"', 'check', { bang: 1 }],
      ['kyDau', 'Đoàn trường đã ký, đóng dấu', 'check', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đã hẹn', 'Đang phê', 'Đã phê – chờ ký, đóng dấu', 'Hoàn thành'],
    can: { 'Đã phê – chờ ký, đóng dấu': ['dungTrang'], 'Hoàn thành': ['dungTrang', 'kyDau'] },
    keoTha: 1, locKb: 'namHoc',
    lienKet: ['qlSoDoan'],
    moNhanh: [],
    buoc: [
      ['Thời điểm', 'Hằng năm, cuối năm học (thường tháng 5 học kỳ II), sau thông báo của Đoàn trường, BCH các chi đoàn đến Văn phòng Đoàn phê sổ cho chi đoàn mình.'],
      ['Vị trí phê (chi đoàn)', 'Trang "Nhận xét ưu, khuyết điểm từng năm", sau toàn bộ các trang đã có nội dung; bắt đầu ở trang trống phía sau. Trang có dấu đỏ ở giữa không thuộc Đoàn trường CNTT&TT Việt - Hàn thì lật sang trang bên cạnh.'],
      ['Gợi ý nhận xét', 'Tích cực tham gia các hoạt động của lớp, trường · Hoàn thành tốt trách nhiệm của đoàn viên · Đóng đoàn phí đầy đủ.'],
      ['Lưu ý', 'Bút mực xanh, rõ ràng, không tẩy xoá hay ghi chèn; kiểm tra lại toàn bộ trước khi nộp lại cho Đoàn trường ký, đóng dấu.']
    ]
  },
  chuyenSH: {
    ten: 'Rút sổ cá nhân', tab: 'NV - Chuyển sinh hoạt Đoàn', mang: ['sổ đoàn'], donVi: 'sổ',
    soDo: [['Đoàn viên', 'Đề nghị rút sổ'], ['Nghiệp vụ', 'Ghi trang Giới thiệu sinh hoạt'], ['Đoàn trường', 'Ký, đóng dấu'], ['Nghiệp vụ', 'Trả sổ']],
    truong: [
      ['hoTen', 'Họ tên đoàn viên', 'text', { bb: 1, bang: 1 }], ['mssv', 'MSSV', 'text', { bang: 1 }], ['chiDoan', 'Chi đoàn', 'text', { bang: 1 }],
      ['lyDo', 'Lý do', 'select', { ds: ['Tốt nghiệp', 'Chuyển trường', 'Chuyển sinh hoạt nơi cư trú', 'Khác'], bang: 1 }], ['ngayYC', 'Ngày tiếp nhận', 'date', { bang: 1 }],
      ['doanPhi', 'Đóng đoàn phí đến (theo Đoàn trường cung cấp)', 'text', { goiY: 'hết tháng 5/2026', bang: 1 }],
      ['daPhe', 'Đã ghi trang "Giới thiệu sinh hoạt Đoàn"', 'check', { bang: 1 }], ['nguoiPhe', 'Người phê', 'tv', { bang: 1 }],
      ['kyDau', 'Đoàn trường đã ký, đóng dấu', 'check', { bang: 1 }], ['ngayTra', 'Ngày trả sổ', 'date', { bang: 1 }],
      ['nguoiGiao', 'Người giao sổ (thành viên Ban Đoàn vụ)', 'ban', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Tiếp nhận', 'Đã phê – chờ ký, đóng dấu', 'Đã trả sổ'],
    can: { 'Đã phê – chờ ký, đóng dấu': ['daPhe', 'doanPhi'], 'Đã trả sổ': ['daPhe', 'doanPhi', 'kyDau', 'ngayTra'] },
    lienKet: ['qlSoDoan'],
    moNhanh: ['banGiaoSoDoan', 'congNoTn'],
    buoc: [
      ['Khi nào', 'Rút sổ có 2 trường hợp: (1) rút cá nhân — ghi ở sổ này, từng đoàn viên; (2) rút cuối khoá — cả khoá trước khi tốt nghiệp, ghi ở sổ "Rút sổ cuối khoá".'],
      ['Vị trí phê (Đoàn cơ sở)', 'Trang "GIỚI THIỆU SINH HOẠT ĐOÀN" còn trống gần nhất; ghi ở phần cuối trang bên trái.'],
      ['Nội dung', '"Kính gửi BCH Đoàn": ghi "Cơ sở mới" · "Đề nghị tiếp nhận… cho đồng chí": họ tên đầy đủ (bìa trước sổ) · Thời gian đóng đoàn phí theo thông tin Đoàn trường / Đoàn cơ sở (vd: đến hết tháng 5 năm 2020).'],
      ['Ký, đóng dấu', 'BCH Đoàn trường ký xác nhận; dấu đặt ở ghi chú "dấu của Đoàn cơ sở chuyển đi".'],
      ['Lưu ý', 'Bút mực xanh, không tẩy xoá; kiểm tra lại trước khi nộp cho Đoàn trường.']
    ]
  },
  rutKhoa: {
    ten: 'Rút sổ cuối khoá', tab: 'NV - Rút sổ cuối khoá', mang: ['sổ đoàn'], donVi: 'chi đoàn',
    soDo: [['Nghiệp vụ', 'Lấy sổ, đối chiếu danh sách'], ['Nghiệp vụ', 'Viết chuyển sinh hoạt'], ['Đoàn trường', 'Ký, đóng dấu'], ['Nghiệp vụ', 'Trả sổ trước tốt nghiệp']],
    truong: [
      ['khoa', 'Khoá', 'text', { bb: 1, goiY: 'K22', bang: 1 }], ['chiDoan', 'Chi đoàn', 'text', { bb: 1, bang: 1 }], ['soSo', 'Số sổ', 'num', { bang: 1 }],
      ['ngayTn', 'Ngày tốt nghiệp dự kiến', 'date', { bang: 1 }], ['han', 'Hạn hoàn thành (trước tốt nghiệp)', 'date', { bang: 1 }], ['nguoiLam', 'Người làm', 'tv', { bang: 1 }],
      ['doiChieu', 'Đã lấy sổ khỏi kệ, đối chiếu danh sách', 'check', { bang: 1 }], ['vietCsh', 'Đã viết chuyển sinh hoạt', 'check', { bang: 1 }],
      ['kyDau', 'Đoàn trường đã ký, đóng dấu', 'check', { bang: 1 }], ['daTra', 'Đã trả sổ cho chi đoàn / đoàn viên', 'check', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Lên kế hoạch', 'Đang viết chuyển sinh hoạt', 'Chờ ký, đóng dấu', 'Đã trả sổ'],
    can: { 'Đang viết chuyển sinh hoạt': ['doiChieu'], 'Chờ ký, đóng dấu': ['doiChieu', 'vietCsh'], 'Đã trả sổ': ['vietCsh', 'kyDau', 'daTra'] },
    keoTha: 1, locKb: 'khoa',
    lienKet: ['qlSoDoan'],
    moNhanh: ['banGiaoSoDoan', 'congNoTn'],
    buoc: [
      ['Thời điểm', 'Năm cuối của khoá, trước khi khoá tốt nghiệp vài tháng. Mỗi chi đoàn của khoá một dòng.'],
      ['Các bước', '1. Lấy sổ của chi đoàn trên kệ, đối chiếu danh sách. 2. Nghiệp vụ viết chuyển sinh hoạt trên trang "Giới thiệu sinh hoạt Đoàn" (cách ghi như rút sổ cá nhân). 3. Trình Đoàn trường ký, đóng dấu. 4. Trả sổ cho chi đoàn / đoàn viên.'],
      ['Lưu ý', 'Bút mực xanh, không tẩy xoá; thời gian đóng đoàn phí theo thông tin Đoàn trường cung cấp.']
    ]
  },
  dotSv5t: {
    ten: 'Đợt xét SV5T · TNTT', tab: 'NV - Đợt xét SV5T TNTT', mang: ['sinh viên 5 tốt', 'sv5t', 'thanh niên tiên tiến'], donVi: 'đợt',
    soDo: [['Nghiệp vụ', 'Tạo form đăng ký'], ['Nghiệp vụ', 'Báo nhóm Đầu mối'], ['Sinh viên', 'Nộp hồ sơ'], ['Nghiệp vụ', 'Kiểm tra bản mềm + minh chứng'], ['Cấp trên', 'Duyệt hồ sơ đạt'], ['Nghiệp vụ', 'Quyết định + GCN']],
    truong: [
      ['namHoc', 'Năm học', 'text', { bb: 1, goiY: '2026 - 2027', bang: 1 }], ['loai', 'Danh hiệu', 'select', { ds: ['Sinh viên 5 tốt', 'Thanh niên tiên tiến làm theo lời Bác', 'Cả hai'], bb: 1, bang: 1 }],
      ['hanXet', 'Hạn xét cấp trường', 'date', { bb: 1, bang: 1 }], ['hanNop', 'Hạn nộp hồ sơ', 'date', { bang: 1 }], ['nguoiPT', 'Người phụ trách', 'tv', { bang: 1 }],
      ['form', 'Link form đăng ký', 'link', { bang: 1 }], ['thongBao', 'Đã thông báo nhóm Đầu mối liên lạc', 'check', { bang: 1 }],
      ['soHoSo', 'Số hồ sơ nhận', 'num', { bang: 1 }], ['kiemTra', 'Đã kiểm tra bản mềm + minh chứng', 'check', { bang: 1 }],
      ['nopCapTren', 'Đã nộp hồ sơ đạt cho cấp trên duyệt', 'check', { bang: 1 }], ['soDat', 'Số hồ sơ đạt', 'num', { bang: 1 }],
      ['quyetDinh', 'Link quyết định', 'link', { bang: 1 }], ['gcn', 'Đã làm giấy chứng nhận', 'check', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Tạo form đăng ký', 'Chờ nộp hồ sơ', 'Kiểm tra hồ sơ', 'Đã nộp cấp trên', 'Đã có quyết định', 'Đã làm GCN'],
    can: { 'Chờ nộp hồ sơ': ['form', 'thongBao'], 'Đã nộp cấp trên': ['kiemTra', 'nopCapTren'], 'Đã có quyết định': ['quyetDinh'], 'Đã làm GCN': ['quyetDinh', 'gcn'] },
    lienKet: ['sheetSv5t', 'formSv5t', 'folderSv5t'],
    buoc: [
      ['Mốc', 'Phải xong trước thời gian xét cấp trường (ô "Hạn xét cấp trường").'],
      ['Các bước', '1. Tạo form đăng ký. 2. Thông báo nhóm Đầu mối liên lạc, chờ nộp hồ sơ. 3. Có hồ sơ thì kiểm tra bản mềm trước + minh chứng (từng hồ sơ ghi ở sổ "Hồ sơ SV5T · TNTT"). 4. Hồ sơ đạt nộp cấp trên duyệt lại. 5. Xét xong làm quyết định. 6. Làm giấy chứng nhận (có thể tạo việc ở tab Văn bản · Thư mời · GCN).']
    ]
  },
  sv5t: {
    ten: 'Hồ sơ SV5T · TNTT', tab: 'NV - Hồ sơ SV5T TNTT', mang: ['sinh viên 5 tốt', 'sv5t'], donVi: 'hồ sơ',
    soDo: [['Thành viên', 'Nhận hồ sơ'], ['Phụ trách', 'Xét theo tiêu chí'], ['Sinh viên', 'Bổ sung nếu thiếu'], ['Phụ trách', 'Chốt Đạt, nộp cấp trên'], ['Cấp trên', 'Công nhận']],
    truong: [
      ['namHoc', 'Năm học', 'text', { bb: 1, goiY: '2025 - 2026' }], ['loai', 'Danh hiệu', 'select', { ds: ['Sinh viên 5 tốt', 'Thanh niên tiên tiến làm theo lời Bác'], bb: 1, bang: 1 }],
      ['hoTen', 'Họ tên', 'text', { bb: 1, bang: 1 }], ['mssv', 'MSSV', 'text', { bang: 1 }], ['chiDoan', 'Chi đoàn', 'text', { bang: 1 }],
      ['banMem', 'Đã nộp bản mềm (form)', 'check', { bang: 1 }], ['banCung', 'Đã nộp bản cứng (ô tủ 142)', 'check', { bang: 1 }],
      ['nguoiNhan', 'Người nhận bản cứng', 'tv', { bang: 1 }], ['ngayNhan', 'Ngày nhận', 'date'], ['dayDu', 'Đủ giấy tờ (báo cáo thành tích, minh chứng / trích ngang, ảnh thẻ)', 'check', { bang: 1 }],
      ['daoDuc', 'Đạo đức (ĐRL ≥ 80)', 'check'], ['hocTap', 'Học tập (GPA ≥ 3.0/4)', 'check'], ['theLuc', 'Thể lực', 'check'],
      ['tinhNguyen', 'Tình nguyện', 'check'], ['hoiNhap', 'Hội nhập', 'check'], ['uuTien', 'Tiêu chí ưu tiên (nếu có)', 'text'],
      ['tieuChiTntt', 'TNTT: đoàn viên xuất sắc / ưu tú, hoạt động Đoàn được khen, học lực khá 2 HK liên tiếp', 'check'],
      ['hanBoSung', 'Hạn bổ sung minh chứng', 'date', { bang: 1 }], ['ghiChu', 'Ghi chú (minh chứng còn thiếu…)', 'area']
    ],
    trangThai: ['Đã nhận', 'Đang xét', 'Thiếu minh chứng – chờ bổ sung', 'Đạt', 'Đã nộp cấp trên', 'Cấp trên công nhận', 'Không đạt'],
    chot: ['Cấp trên công nhận', 'Không đạt'], // "Đạt" (cấp trường) cũng chỉ phụ trách chính / quản lý: kiemRiengNv_
    can: { 'Đang xét': ['banMem', 'banCung'], 'Thiếu minh chứng – chờ bổ sung': ['hanBoSung', 'ghiChu'] },
    lienKet: ['sheetSv5t', 'formSv5t', 'folderSv5t'],
    buoc: [
      ['Thứ tự', 'Kiểm tra bản mềm trước + minh chứng → Đạt (cấp trường) → nộp cấp trên duyệt lại → cấp trên công nhận → quyết định, giấy chứng nhận (theo đợt).'],
      ['Nhận hồ sơ (mọi thành viên)', 'Bản mềm nộp qua form trên bài đăng; bản cứng nộp tại Văn phòng Đoàn: kiểm tra đúng người nộp, đủ giấy tờ (SV5T: báo cáo thành tích đúng mẫu, minh chứng theo thứ tự mục, ảnh thẻ · TNTT: báo cáo thành tích, trích ngang, ảnh thẻ), thiếu thì đề nghị bổ sung. Cất bản cứng ô tủ 142 và báo người phụ trách.'],
      ['Xét hồ sơ (phụ trách chính, hỗ trợ)', '1. Gom bản mềm vào sheet tổng hợp. 2. Lập nhóm Zalo, thêm tất cả người nộp (SĐT từ form). 3. Kiểm tra đủ bản cứng + bản mềm, báo bổ sung qua nhóm. 4. Xét theo tiêu chí trong folder [SV5T] của năm học; đặt tên file [Cấp xét] + [Họ tên]. 5. Thông báo kết quả lần 1, cho thời gian phản hồi minh chứng thiếu; không phản hồi = không đạt. 6. Lưu hồ sơ bản mềm. 7. Soạn quyết định công nhận cấp trường trình cán bộ ký.'],
      ['5 tiêu chí SV5T', 'Đạo đức: ĐRL ≥ 80 · Học tập: GPA ≥ 3.0/4 · Thể lực: thi đấu từ cấp Đoàn khoa hoặc GCN phong trào thể thao · Tình nguyện: 1 chương trình (hè, cộng đồng, quốc tế) hoặc ≥ 2 GCN tình nguyện tại chỗ · Hội nhập: ngoại ngữ B / tương đương, hoặc GCN giao lưu quốc tế cấp trường, hoặc giải cuộc thi có dùng ngoại ngữ.']
    ]
  },
  vanBan: {
    ten: 'Văn bản hành chính', tab: 'NV - Văn bản', mang: ['văn bản', 'tờ trình', 'quyết định', 'thông báo', 'kế hoạch'], donVi: 'văn bản',
    soDo: [['Người soạn', 'Soạn văn bản'], ['Phụ trách / QL', 'Duyệt nội dung'], ['Đoàn trường', 'Ký, lấy số công văn đi'], ['Nghiệp vụ', 'Phát hành']],
    truong: [
      ['loai', 'Loại', 'select', { ds: ['Kế hoạch', 'Thông tri triệu tập', 'Tờ trình', 'Thông báo', 'Quyết định', 'Giấy mời', 'Khác'], bb: 1, bang: 1 }],
      ['trichYeu', 'Trích yếu / nội dung', 'text', { bb: 1, bang: 1 }], ['chuongTrinh', 'Chương trình / việc liên quan', 'text', { bang: 1 }],
      ['nguoiSoan', 'Người soạn', 'tv', { bang: 1 }], ['han', 'Hạn', 'date', { bang: 1 }], ['file', 'Link file', 'link', { bang: 1 }],
      ['daKy', 'Đã trình ký, đóng dấu', 'check', { bang: 1 }], ['soHieu', 'Số hiệu (sổ công văn đi)', 'text', { goiY: '147-KH/ĐTN', bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đang soạn', 'Chờ duyệt nội dung', 'Đã ký – có số', 'Đã phát hành'],
    can: { 'Chờ duyệt nội dung': ['file'], 'Đã ký – có số': ['file', 'daKy', 'soHieu'], 'Đã phát hành': ['daKy', 'soHieu'] },
    lienKet: ['cvDi'],
    buoc: [
      ['Văn bản cho hoạt động Đoàn trường', 'Kế hoạch chương trình · thông tri triệu tập · giấy mời · tờ trình · thông báo (dạng hành chính) · quyết định (công nhận, chuẩn y, kết nạp…).'],
      ['Số hiệu', 'Lấy số ở sổ công văn đi (CSDL quản lý) rồi ghi vào ô "Số hiệu". Kế hoạch có số -KH/ hiện ở tab Chương trình để tạo chương trình.']
    ]
  },
  thietKe: {
    ten: 'Thư mời · Giấy khen · GCN', tab: 'NV - Thư mời Giấy khen GCN', mang: ['thiết kế', 'thư mời', 'giấy chứng nhận', 'giấy khen'], donVi: 'yêu cầu',
    soDo: [['Phụ trách CT', 'Gửi kế hoạch + danh sách'], ['Người làm', 'Canva: tạo hàng loạt'], ['Người làm', 'Xuất PDF'], ['Phụ trách CT', 'Xem, góp ý sửa'], ['Người làm', 'Hoàn thành']],
    truong: [
      ['chuongTrinh', 'Chương trình', 'text', { bb: 1, bang: 1 }], ['loai', 'Loại', 'select', { ds: ['Thư mời', 'Giấy khen', 'Giấy chứng nhận'], bb: 1, bang: 1 }],
      ['soLuong', 'Số lượng', 'num', { bang: 1 }], ['nguoiYC', 'Người phụ trách chương trình', 'text', { bang: 1 }], ['han', 'Hạn gửi bản xem', 'date', { bang: 1 }],
      ['keHoach', 'Link kế hoạch chương trình', 'link'], ['danhSach', 'Link danh sách khách mời / người nhận', 'link'],
      ['nguoiLam', 'Người làm', 'tv', { bang: 1 }], ['conDau', 'Cần dấu / chữ ký (làm phẳng PDF khi tải)', 'check'],
      ['ketQua', 'Link file PDF (TM_<tên chương trình>)', 'link', { bang: 1 }], ['ghiChu', 'Ghi chú / yêu cầu sửa', 'area']
    ],
    trangThai: ['Mới nhận', 'Đang làm', 'Chờ người phụ trách xem', 'Cần sửa', 'Hoàn thành'],
    can: { 'Đang làm': ['nguoiLam'], 'Chờ người phụ trách xem': ['nguoiLam', 'ketQua'], 'Hoàn thành': ['ketQua'] },
    lienKet: ['mauThietKe'],
    buoc: [
      ['Chuẩn bị', 'File kế hoạch chương trình · file danh sách khách mời · mẫu trên Canva (sao chép sang dự án khác, không sửa bản mẫu) · bì thư, nhãn tên.'],
      ['Làm trên Canva', '1. Sửa nội dung theo kế hoạch (mục đích, thời gian, địa điểm…), giữ nguyên kiểu, cỡ, màu chữ, căn bố cục cân đối. 2. Thêm trường "Tên" + "Chức vụ" (giấy khen: "Tên" + "Đơn vị"). 3. Ứng dụng → Tạo hàng loạt → tải lên danh sách hoặc nhập tay → kết nối dữ liệu từng trường → kiểm tra đủ số lượng → Tạo thiết kế.'],
      ['Xuất file', 'Xem lại từng trang, chỉnh tay chỗ lệch → Chia sẻ → Tải xuống PDF (cần dấu / chữ ký thì chọn làm phẳng PDF) → đặt tên "TM_<tên chương trình>" → gửi người phụ trách xem, sửa nếu có sai sót.'],
      ['GCN', 'Loại điền tay sau: chỉ đổi nội dung danh hiệu + thời gian cấp, in 1 mẫu. Loại có sẵn tên: làm như thư mời (tạo hàng loạt).']
    ]
  },
  kyNhan: {
    ten: 'Ký nhận', tab: 'NV - Ký nhận', mang: ['danh sách nhận', 'soạn thảo', 'ký nhận'], donVi: 'danh sách',
    soDo: [['NV / cấp trên', 'Lập danh sách'], ['Cấp trên', 'Duyệt (nếu NV lập)'], ['Thành viên', 'Cho ký + chụp thẻ SV / CCCD'], ['Phụ trách', 'Kiểm tra đủ chữ ký'], ['Phụ trách', 'Nộp lại cấp trên']],
    truong: [
      ['tenDs', 'Danh sách ký nhận (chương trình)', 'text', { bb: 1, bang: 1 }],
      ['nguoiLap', 'Ai lập danh sách', 'select', { ds: ['Nghiệp vụ (phụ trách / thành viên)', 'Cấp trên'], bb: 1, bang: 1 }],
      ['daDuyet', 'Cấp trên đã duyệt danh sách', 'check', { bang: 1 }], ['phuTrach', 'Người chịu trách nhiệm chính', 'tv', { bb: 1, bang: 1 }],
      ['dsLink', 'Link danh sách', 'link'], ['tongNguoi', 'Số người trong danh sách', 'num', { bb: 1, bang: 1 }], ['daKy', 'Đã ký', 'num', { bang: 1 }],
      ['coStk', 'Danh sách có ghi số tài khoản (chuyển khoản)', 'check', { bang: 1 }], ['daChuyen', 'Đã chuyển tiền xong', 'check', { bang: 1 }],
      ['anh', 'Link folder ảnh minh chứng (chữ ký + thẻ SV / CCCD)', 'link', { bang: 1 }], ['han', 'Hạn ký nhận', 'date', { bang: 1 }],
      ['nopLai', 'Đã nộp lại cấp trên', 'check', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đang lập danh sách', 'Chờ cấp trên duyệt', 'Đang ký nhận', 'Đủ chữ ký', 'Đã nộp cấp trên'],
    can: { 'Chờ cấp trên duyệt': ['dsLink'], 'Đủ chữ ký': ['anh'], 'Đã nộp cấp trên': ['anh', 'nopLai'] },
    lienKet: [],
    buoc: [
      ['Lập danh sách', 'Hoạt động sau chương trình (nếu có). Phụ trách / thành viên Nghiệp vụ hoặc cấp trên lập danh sách. Nghiệp vụ lập thì gửi cấp trên duyệt trước khi cho ký; cấp trên lập thì chọn "Cấp trên" và chuyển thẳng sang Đang ký nhận.'],
      ['Người cho ký nhận', '1. Hỏi họ tên, tìm đúng dòng trong danh sách. 2. Cho ký bằng bút xanh, ghi rõ họ tên. 3. Mượn thẻ sinh viên / CCCD đặt dưới chữ ký, chụp rõ. 4. Gửi ảnh cho người chịu trách nhiệm chính. 5. Danh sách có cột STK thì hướng dẫn ghi rõ STK (nhận tiền mặt thì bỏ qua). 6. Kiểm tra lại chữ ký, họ tên, ảnh trước khi xong.'],
      ['Người chịu trách nhiệm chính', 'Kiểm tra thông tin ký nhận · đính kèm ảnh thẻ SV / CCCD vào danh sách · chuyển tiền cho người có STK (nếu có) · cuối cùng nộp lại cấp trên.'],
      ['Lưu ý', 'Dashboard không lưu STK hay ảnh thẻ: STK ghi trên danh sách giấy, ảnh lưu trong folder minh chứng.']
    ]
  },
  heThongDv: {
    ten: 'Hệ thống QL đoàn viên', tab: 'NV - Hệ thống đoàn viên', mang: ['hệ thống', 'đoàn viên', 'đoàn phí'], donVi: 'việc',
    soDo: [['Đầu năm', 'Nhận DSSV mới từ CSDL'], ['Nghiệp vụ', 'Lọc chi đoàn + DS đoàn phí'], ['Nghiệp vụ', 'Tiếp nhận, tạo chi đoàn, xếp đoàn viên'], ['Cuối năm', 'Đánh giá + số liệu đoàn viên']],
    truong: [
      ['loai', 'Việc', 'select', { ds: ['Tiếp nhận đoàn viên chuyển sinh hoạt (khoá mới)', 'Tạo chi đoàn mới / đổi lớp sinh hoạt', 'Đưa đoàn viên vào đúng chi đoàn',
        'Lọc chi đoàn + danh sách đoàn phí (DSSV mới)', 'Báo cáo số liệu đoàn viên', 'Đánh giá cuối năm (Đoàn ĐHĐN)', 'Khác'], bb: 1, bang: 1 }],
      ['namHoc', 'Năm học', 'text', { bb: 1, goiY: '2026 - 2027', bang: 1 }], ['phamVi', 'Khoá / chi đoàn liên quan', 'text', { bang: 1 }],
      ['soLuong', 'Số lượng (đoàn viên / chi đoàn)', 'num', { bang: 1 }], ['han', 'Hạn', 'date', { bang: 1 }], ['nguoiLam', 'Người làm', 'tv', { bang: 1 }],
      ['doiChieu', 'Đã đối chiếu dữ liệu CSDL', 'check', { bang: 1 }], ['ketQua', 'Link kết quả / danh sách', 'link', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Chưa làm', 'Đang làm', 'Đã kiểm tra', 'Hoàn thành'],
    can: { 'Đang làm': ['nguoiLam'] },
    lienKet: ['heThongDv', 'dssvMoi', 'qlSoDoan'],
    buoc: [
      ['Hệ thống riêng', 'Hệ thống quản lý đoàn viên là hệ thống riêng, không nối vào dashboard: dashboard chỉ theo dõi việc đã làm.'],
      ['Đầu năm (khoá mới)', 'Nhận DSSV mới (CSDL quản lý) → lọc chi đoàn + lập danh sách đoàn phí · tiếp nhận đoàn viên chuyển sinh hoạt · tạo chi đoàn mới (hoặc khi đổi lớp sinh hoạt) · đưa đoàn viên vào đúng chi đoàn.'],
      ['Cuối năm', 'Đánh giá theo yêu cầu Đoàn ĐHĐN · báo cáo số liệu đoàn viên (kết hợp dữ liệu đoàn viên của CSDL).']
    ]
  },
  phatDong: {
    ten: 'Phát động cấp trên', tab: 'NV - Phát động cấp trên', mang: ['hệ thống', 'đoàn viên', 'phát động'], donVi: 'đợt',
    soDo: [['Cấp trên', 'Phát động (app TNVN)'], ['Nghiệp vụ', 'Thông báo, đôn đốc'], ['Nghiệp vụ', 'Kiểm tra đủ, đúng hạn'], ['Nghiệp vụ', 'Thống kê, báo cáo']],
    truong: [
      ['tenPd', 'Cuộc thi / phát động', 'text', { bb: 1, bang: 1 }], ['capTren', 'Cấp phát động', 'select', { ds: ['TW Đoàn', 'Thành Đoàn', 'Đoàn ĐHĐN', 'Khác'], bang: 1 }],
      ['kenh', 'Thực hiện trên', 'text', { goiY: 'App Thanh Niên Việt Nam', bang: 1 }], ['han', 'Hạn', 'date', { bb: 1, bang: 1 }], ['nguoiLam', 'Người phụ trách', 'tv', { bang: 1 }],
      ['chiTieu', 'Số cần tham gia', 'num', { bang: 1 }], ['daThamGia', 'Đã tham gia', 'num', { bang: 1 }],
      ['donDoc', 'Đã thông báo, đôn đốc các chi đoàn', 'check', { bang: 1 }], ['kiemTra', 'Đã kiểm tra đủ, đúng hạn', 'check', { bang: 1 }],
      ['thongKe', 'Link thống kê', 'link', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đã nhận phát động', 'Đang đôn đốc', 'Đang kiểm tra', 'Đã thống kê'],
    can: { 'Đang đôn đốc': ['donDoc'], 'Đang kiểm tra': ['donDoc'], 'Đã thống kê': ['kiemTra', 'thongKe'] },
    lienKet: ['heThongDv'],
    buoc: [['Nhiệm vụ Nghiệp vụ', 'Khi TW Đoàn / cấp trên phát động (thường cuộc thi trên app Thanh Niên Việt Nam): đôn đốc thực hiện đủ, đúng hạn → kiểm tra → thống kê.']]
  },
  camTinh: {
    ten: 'Cảm tình Đoàn · Đảng', tab: 'NV - Cảm tình Đoàn Đảng', mang: ['cảm tình'], donVi: 'đợt',
    soDo: [['Nghiệp vụ', 'Thông báo'], ['Nghiệp vụ', 'Tạo link đăng ký'], ['Nghiệp vụ', 'Lập danh sách'], ['Cảm tình Đoàn', 'Slide + sổ mới → buổi học'], ['Cảm tình Đoàn', 'QĐ kết nạp → ghi sổ, đóng dấu']],
    truong: [
      ['loai', 'Lớp', 'select', { ds: ['Cảm tình Đoàn', 'Cảm tình Đảng'], bb: 1, bang: 1 }], ['dot', 'Đợt', 'text', { bb: 1, goiY: 'Đợt 1 - 2026-2027', bang: 1 }],
      ['nguoiPT', 'Người phụ trách', 'tv', { bang: 1 }], ['thongBao', 'Đã thông báo', 'check', { bang: 1 }], ['formDk', 'Link đăng ký', 'link', { bang: 1 }],
      ['soDk', 'Số đăng ký', 'num', { bang: 1 }], ['danhSach', 'Link danh sách', 'link', { bang: 1 }], ['ngayHoc', 'Ngày học (theo kế hoạch)', 'date', { bang: 1 }],
      ['slide', 'Đã làm slide (Cảm tình Đoàn)', 'check', { bang: 1 }], ['soMoi', 'Đã chuẩn bị sổ Đoàn mới (Cảm tình Đoàn)', 'check', { bang: 1 }],
      ['qdKetNap', 'Đã làm tờ quyết định kết nạp (Cảm tình Đoàn)', 'check', { bang: 1 }], ['ghiSo', 'Đã ghi quyết định vào sổ + đóng dấu (Cảm tình Đoàn)', 'check', { bang: 1 }],
      ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Chuẩn bị thông báo', 'Đang nhận đăng ký', 'Đã lập danh sách', 'Hoàn thành'],
    can: { 'Đang nhận đăng ký': ['thongBao', 'formDk'], 'Đã lập danh sách': ['danhSach'], 'Hoàn thành': ['danhSach'] },
    lienKet: ['mauCamTinh'],
    buoc: [
      ['Cảm tình Đảng', 'Thông báo → tạo link đăng ký → lập danh sách.'],
      ['Cảm tình Đoàn', 'Thông báo → tạo link đăng ký → lập danh sách → làm slide + chuẩn bị sổ Đoàn mới cho buổi học (lịch theo kế hoạch) → làm tờ quyết định kết nạp → ghi quyết định trong sổ + đóng dấu.']
    ]
  },
  daiHoi: {
    ten: 'Đại hội', tab: 'NV - Đại hội', mang: ['đại hội', 'liên chi', 'clb'], donVi: 'đơn vị',
    soDo: [['Nghiệp vụ', 'Gửi thông báo'], ['Đơn vị', 'Tổ chức đại hội'], ['Đơn vị', 'Nộp hồ sơ, biên bản'], ['Nghiệp vụ', 'Quyết định chuẩn y']],
    truong: [
      ['loaiDv', 'Loại đơn vị', 'select', { ds: ['Chi đoàn', 'Liên chi Đoàn', 'CLB / Đội / Nhóm'], bb: 1, bang: 1 }], ['tenDv', 'Tên đơn vị', 'text', { bb: 1, bang: 1 }],
      ['namHoc', 'Năm học', 'text', { bb: 1, goiY: '2026 - 2027', bang: 1 }], ['thongBao', 'Đã gửi thông báo', 'check', { bang: 1 }], ['ngayDh', 'Ngày đại hội', 'date', { bang: 1 }],
      ['hoSo', 'Đã nhận hồ sơ / biên bản đại hội', 'check', { bang: 1 }], ['qdChuanY', 'Đã làm quyết định chuẩn y', 'check', { bang: 1 }], ['soQd', 'Số quyết định', 'text', { bang: 1 }],
      ['nguoiPT', 'Người phụ trách', 'tv', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đã thông báo', 'Đã đại hội', 'Đã có quyết định chuẩn y'],
    can: { 'Đã thông báo': ['thongBao'], 'Đã đại hội': ['thongBao', 'ngayDh'], 'Đã có quyết định chuẩn y': ['hoSo', 'qdChuanY'] },
    lienKet: ['sheetLcdClb'],
    buoc: [['Hằng năm', 'Đại hội chi Đoàn, Liên chi Đoàn, CLB Đội Nhóm: Nghiệp vụ gửi thông báo → đơn vị tổ chức đại hội → sau đại hội làm quyết định chuẩn y.']]
  },
  canBo: {
    ten: 'Thông tin cán bộ', tab: 'NV - Thông tin cán bộ', mang: ['liên chi', 'clb', 'cán bộ', 'ban chấp hành'], donVi: 'đợt',
    soDo: [['Nghiệp vụ', 'Tạo form'], ['Cán bộ', 'Điền thông tin'], ['Nghiệp vụ', 'Đôn đốc đủ số'], ['CSDL', 'Quản lý thông tin']],
    truong: [
      ['doiTuong', 'Đối tượng', 'select', { ds: ['Ban Chấp hành', 'Ban Cán sự', 'Ban Đoàn vụ', 'Cán bộ Đoàn - Hội', 'Liên chi Đoàn / CLB Đội Nhóm'], bb: 1, bang: 1 }],
      ['dot', 'Năm học / đợt', 'text', { bb: 1, goiY: '2026 - 2027', bang: 1 }], ['form', 'Link form', 'link', { bang: 1 }], ['han', 'Hạn điền', 'date', { bang: 1 }],
      ['soCan', 'Số người cần điền', 'num', { bang: 1 }], ['daDien', 'Đã điền', 'num', { bang: 1 }], ['chuyenCsdl', 'Đã chuyển CSDL quản lý', 'check', { bang: 1 }],
      ['nguoiPT', 'Người phụ trách', 'tv', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Tạo form', 'Đang thu thập', 'Đã chuyển CSDL'],
    can: { 'Đang thu thập': ['form'], 'Đã chuyển CSDL': ['chuyenCsdl'] },
    lienKet: ['sheetLcdClb'],
    buoc: [['Phân công', 'Nghiệp vụ tạo form để điền thông tin (BCH, Ban Cán sự, Ban Đoàn vụ, cán bộ Đoàn - Hội, LCĐ / CLB); CSDL quản lý thông tin sau khi thu.']]
  },
  baoCao: {
    ten: 'Báo cáo · PL3 · Khen thưởng', tab: 'NV - Báo cáo định kỳ', mang: ['pl3', 'khen thưởng', 'báo cáo', 'điểm danh'], donVi: 'việc',
    soDo: [['Người làm', 'Nhận việc theo kỳ'], ['Người làm', 'Cập nhật sheet / soạn file'], ['Phụ trách', 'Kiểm tra'], ['Người làm', 'Nộp, đánh dấu xong']],
    truong: [
      ['loai', 'Loại', 'select', { ds: ['PL3 (hoạt động Đoàn trường, LCĐ, CLB Đội Nhóm)', 'Khen thưởng (cán bộ Đoàn - Hội, BĐV, LCĐ, CLB)', 'Báo cáo tháng gửi Đoàn ĐHĐN',
        'Báo cáo số liệu đoàn viên', 'Tổng hợp điểm danh (hoạt động Đoàn trường)', 'Lưu bảng điểm (tổ thư ký)', 'Chỉ đạo riêng của cấp trên', 'Khác'], bb: 1, bang: 1 }],
      ['ky', 'Kỳ / tháng', 'text', { bb: 1, goiY: '12/2026', bang: 1 }], ['noiDung', 'Nội dung', 'text', { bang: 1 }], ['han', 'Hạn', 'date', { bang: 1 }],
      ['nguoiLam', 'Người làm', 'tv', { bang: 1 }], ['link', 'Link file / sheet', 'link', { bang: 1 }], ['daNop', 'Đã cập nhật / nộp', 'check', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Chưa làm', 'Đang làm', 'Đã cập nhật / nộp'],
    can: { 'Đang làm': ['nguoiLam'], 'Đã cập nhật / nộp': ['daNop'] },
    lienKet: ['sheetPl3', 'sheetKhenThuong', 'folderBaoCao'],
    buoc: [
      ['PL3 (hằng tháng)', 'Cập nhật liên tục hoạt động Đoàn trường + hoạt động của Liên chi Đoàn và CLB, Đội, Nhóm vào sheet PL3.'],
      ['Khen thưởng', 'Cập nhật liên tục khen thưởng của cán bộ Đoàn - Hội, thành viên Ban Đoàn vụ, Liên chi Đoàn, CLB Đội Nhóm vào sheet Khen thưởng.'],
      ['Báo cáo tháng Đoàn ĐHĐN', 'Quy trình đang cập nhật.'],
      ['Điểm danh / bảng điểm', 'Tổng hợp điểm danh phục vụ hoạt động Đoàn trường; bảng điểm (nếu có) do tổ thư ký chương trình làm, Nghiệp vụ theo dõi + lưu trữ.'],
      ['Chỉ đạo riêng', 'Việc cấp trên đưa về: quản lý giao ở mục Giao việc (vào Nhiệm vụ nhóm) hoặc ghi một dòng ở đây để theo dõi.']
    ]
  },
  /* ---------- nhóm Nội vụ (quy trình Nội vụ: nhân sự, văn phòng phẩm, hoạt động, lịch trực - lịch học) ---------- */
  thanhVienMoi: {
    nhom: 'noi-vu', ten: 'Cập nhật thành viên mới', tab: 'NoV - Thành viên mới', mang: ['nhân sự'], donVi: 'thành viên',
    truong: [
      ['dot', 'Đợt tuyển', 'text', { bb: 1, goiY: 'Đợt 9', bang: 1 }], ['hoTen', 'Họ tên', 'text', { bb: 1, bang: 1 }], ['mssv', 'MSSV', 'text', { bang: 1 }],
      ['nhomVao', 'Nhóm', 'select', { ds: ['Truyền thông - Thông tin', 'Nghiệp vụ', 'CSDL - CSVC', 'Nội vụ'], bang: 1 }], ['nguoiPT', 'Nội vụ phụ trách', 'tv', { bang: 1 }],
      ['daForm', 'Đã điền form thông tin cá nhân', 'check', { bang: 1 }], ['daKiemTra', 'Nội vụ đã kiểm tra, xác nhận lại với thành viên', 'check', { bang: 1 }],
      ['daNhap', 'Đã nhập sheet "THÔNG TIN THÀNH VIÊN BĐV"', 'check', { bang: 1 }], ['taiKhoan', 'Đã thêm vào sheet tài khoản dashboard', 'check', { bang: 1 }],
      ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Chờ điền form', 'Đang kiểm tra', 'Đã lưu trữ'],
    can: { 'Đang kiểm tra': ['daForm'], 'Đã lưu trữ': ['daForm', 'daKiemTra', 'daNhap'] },
    lienKet: ['ttThanhVien'],
    buoc: [
      ['Bước 1 · Cập nhật thành viên mới', 'Kết thúc đợt ứng tuyển, Nội vụ cập nhật danh sách thành viên. Thành viên điền form thông tin cá nhân (họ tên, MSSV, lớp, SĐT, email, chức vụ, đơn vị công tác, nơi ở, nhóm…). Nội vụ kiểm tra, xác nhận lại với thành viên, sai thì hỗ trợ sửa.'],
      ['Bước 2 · Lưu trữ', 'Nhập vào sheet "THÔNG TIN THÀNH VIÊN BĐV", lưu ở thư mục Nội vụ → Quản lý Nhân sự → Thành viên BĐV. Thêm email vào sheet tài khoản dashboard để thành viên đăng nhập được.'],
      ['Bảo mật', 'Thông tin cá nhân và hoàn cảnh gia đình chỉ lưu trong sheet của Nội vụ (chia sẻ hạn chế); dashboard chỉ theo dõi đã làm / chưa làm.']
    ]
  },
  ungTuyen: {
    nhom: 'noi-vu', ten: 'Ứng tuyển theo đợt', tab: 'NoV - Ứng tuyển', mang: ['nhân sự'], donVi: 'ứng viên',
    truong: [
      ['dot', 'Đợt', 'text', { bb: 1, goiY: 'Đợt 9', bang: 1 }], ['hoTen', 'Họ tên', 'text', { bb: 1, bang: 1 }], ['mssv', 'MSSV', 'text', { bang: 1 }],
      ['nhomMuon', 'Nhóm đăng ký', 'select', { ds: ['Truyền thông - Thông tin', 'Nghiệp vụ', 'CSDL - CSVC', 'Nội vụ'], bang: 1 }], ['tracNghiem', 'Kết quả trắc nghiệm', 'text', { bang: 1 }],
      ['phongVan', 'Kết quả phỏng vấn', 'select', { ds: ['Đạt', 'Không đạt', 'Vắng'], bang: 1 }], ['buoiTruc', 'Số buổi trực thực tập', 'num', { bang: 1 }],
      ['yThuc', 'Ý thức đi trực', 'select', { ds: ['Tốt', 'Khá', 'Cần nhắc nhở'], bang: 1 }], ['ghiChu', 'Nhận xét', 'area']
    ],
    trangThai: ['Đã đăng ký', 'Đã phỏng vấn', 'Đang thực tập', 'Trúng tuyển', 'Không trúng tuyển'],
    chot: ['Trúng tuyển', 'Không trúng tuyển'],
    can: { 'Đã phỏng vấn': ['phongVan'], 'Trúng tuyển': ['phongVan', 'buoiTruc', 'yThuc'] },
    lienKet: ['folderUngTuyen'],
    buoc: [
      ['Lưu thông tin ứng tuyển', 'Thông tin ứng viên điền trên form đăng ký vào Ban Đoàn vụ · bộ câu hỏi chuẩn bị · kết quả trắc nghiệm – phỏng vấn · đăng ký trực – đi trực (ý thức đi trực trong thời gian thực tập). Lưu tại folder ứng tuyển của đợt.'],
      ['Sau khi chốt', 'Người trúng tuyển chuyển sang "Cập nhật thành viên mới" để điền form thông tin và lưu trữ.']
    ]
  },
  vppKiem: {
    nhom: 'noi-vu', ten: 'Kiểm tra VPP', tab: 'NoV - Kiểm tra VPP', mang: ['văn phòng phẩm'], donVi: 'lần kiểm tra',
    truong: [
      ['ngay', 'Ngày kiểm tra', 'date', { bb: 1, bang: 1 }], ['loai', 'Loại', 'select', { ds: ['Hằng tháng', 'Hằng tuần (tháng nhiều sự kiện)', 'Khi nhận VPP từ trường'], bang: 1 }],
      ['nguoiKiem', 'Người kiểm tra', 'tv', { bb: 1, bang: 1 }], ['daSapXep', 'Đã sắp xếp theo loại (giấy in, bút, hồ sơ…)', 'check', { bang: 1 }],
      ['daNhap', 'Đã nhập số lượng vào sheet "Tồn kho VPP VPĐ"', 'check', { bang: 1 }], ['thieu', 'Món sắp hết / thiếu / hỏng', 'area']
    ],
    trangThai: ['Đang kiểm tra', 'Đã cập nhật tồn kho'],
    can: { 'Đã cập nhật tồn kho': ['daNhap'] },
    lienKet: ['tonKhoVpp'],
    buoc: [
      ['Nhận VPP', 'Nhận ở Phòng Tổ chức - Hành chính (khu V): kiểm tra số lượng, tình trạng, sắp xếp theo loại.'],
      ['Kiểm tra định kỳ', '1 lần/tháng; tháng nhiều sự kiện thì 1–2 lần/tuần để tránh mất mát. Xong thì nhập lại số lượng vào sheet "Tồn kho VPP VPĐ".']
    ]
  },
  vppDung: {
    nhom: 'noi-vu', ten: 'Sử dụng / mượn VPP', tab: 'NoV - Sử dụng VPP', mang: ['văn phòng phẩm'], donVi: 'lượt',
    truong: [
      ['nguoi', 'Người dùng', 'ban', { bb: 1, bang: 1 }], ['mon', 'Văn phòng phẩm', 'text', { bb: 1, bang: 1 }], ['soLuong', 'Số lượng', 'num', { bang: 1 }],
      ['ngay', 'Ngày', 'date', { bang: 1 }], ['mucDich', 'Dùng cho', 'text', { bang: 1 }], ['traLai', 'Đã trả, để lại chỗ cũ', 'check', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đang dùng', 'Đã trả', 'Dùng hết (tiêu hao)'],
    can: { 'Đã trả': ['traLai'] },
    lienKet: ['tonKhoVpp'],
    buoc: [['Khi dùng VPP', 'Thành viên dùng VPP thì báo Nội vụ (ghi một lượt ở đây). Mượn xong để lại chỗ cũ và báo đã trả, tránh làm mất, tổn thất VPP của Văn phòng Đoàn.']]
  },
  vppDeNghi: {
    nhom: 'noi-vu', ten: 'Đề nghị cấp VPP', tab: 'NoV - Đề nghị VPP', mang: ['văn phòng phẩm'], donVi: 'đề nghị',
    truong: [
      ['ky', 'Quý / năm', 'text', { bb: 1, goiY: 'Quý I/2027', bang: 1 }], ['nguoiLap', 'Người lập', 'tv', { bang: 1 }],
      ['bangTongHop', 'Link bảng "Tổng hợp đề nghị văn phòng phẩm"', 'link', { bang: 1 }], ['giayDeNghi', 'Link giấy đề nghị rút gọn', 'link', { bang: 1 }],
      ['coKy', 'Cô Ngân đã ký', 'check', { bang: 1 }], ['daNop', 'Đã nộp Phòng TC-HC', 'check', { bang: 1 }],
      ['daNhan', 'Đã nhận VPP, kiểm tra số lượng', 'check', { bang: 1 }], ['ngayNhan', 'Ngày nhận', 'date', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đang lập bảng', 'Chờ ký', 'Đã nộp TC-HC', 'Đã nhận VPP'],
    can: { 'Chờ ký': ['bangTongHop', 'giayDeNghi'], 'Đã nộp TC-HC': ['coKy', 'daNop'], 'Đã nhận VPP': ['daNhan'] },
    lienKet: ['tonKhoVpp', 'folderDeNghiVpp'],
    buoc: [
      ['Yêu cầu', 'Xin 1 lần dùng cho cả năm; xin thêm thì phải có giấy đề nghị.'],
      ['Viết giấy đề nghị', 'Lập bảng "TỔNG HỢP ĐỀ NGHỊ VĂN PHÒNG PHẨM QUÝ … NĂM …" (dựa trên tồn kho) → gửi cô Ngân ký, cô nộp lên Phòng TC-HC → viết giấy đề nghị rút gọn để trình ký. Nhận VPP thì ghi một lần kiểm tra "Khi nhận VPP từ trường".']
    ]
  },
  hoatDong: {
    nhom: 'noi-vu', ten: 'Theo dõi hoạt động', tab: 'NoV - Theo dõi hoạt động', mang: ['hoạt động'], donVi: 'hoạt động',
    truong: [
      ['tenHd', 'Hoạt động', 'text', { bb: 1, bang: 1 }], ['ngay', 'Ngày', 'date', { bb: 1, bang: 1 }], ['nguoiTD', 'Nội vụ theo dõi', 'tv', { bang: 1 }],
      ['soVote', 'Số đăng ký (vote)', 'num', { bang: 1 }], ['soThamGia', 'Số tham gia (điểm danh)', 'num', { bang: 1 }],
      ['daDiemDanh', 'Đã điểm danh tại hoạt động', 'check', { bang: 1 }], ['daCham', 'Đã chấm điểm (thời gian + thái độ, công việc)', 'check', { bang: 1 }],
      ['daLuu', 'Đã lưu vào sheet "Theo dõi hoạt động BĐV"', 'check', { bang: 1 }], ['ghiChu', 'Nhận xét', 'area']
    ],
    trangThai: ['Sắp diễn ra', 'Đã điểm danh', 'Đã chấm điểm', 'Đã lưu'],
    can: { 'Đã điểm danh': ['daDiemDanh', 'soThamGia'], 'Đã chấm điểm': ['daDiemDanh', 'daCham'], 'Đã lưu': ['daDiemDanh', 'daCham', 'daLuu'] },
    lienKet: ['theoDoiHoatDong', 'tongKetHoatDong', 'folderHoatDong'],
    buoc: [
      ['Bước 1 · Ghi nhận', 'Tạo vote để biết trước số người tham gia; đến hoạt động thì điểm danh lại, ghi những thành viên có mặt.'],
      ['Bước 2 · Chấm điểm', 'Thời gian: đúng giờ 100; trễ thì cứ 15 phút trừ 5%; có xin phép 80. Thái độ – công việc: theo lượng việc hỗ trợ trong hoạt động, thái độ vui vẻ, hoà đồng.'],
      ['Bước 3 · Lưu', 'Lưu vào sheet "Theo dõi hoạt động BĐV"; cuối năm tổng kết cùng giờ trực VPĐ (dashboard Thống kê) và trực vệ sinh.']
    ]
  },
  veSinh: {
    nhom: 'noi-vu', ten: 'Trực vệ sinh VPĐ', tab: 'NoV - Trực vệ sinh', mang: ['vệ sinh'], donVi: 'buổi',
    truong: [
      ['ngay', 'Ngày', 'date', { bb: 1, bang: 1 }], ['nguoi', 'Người được phân công', 'text', { bb: 1, bang: 1, goiY: 'Tên, cách nhau bằng dấu phẩy' }],
      ['nhiemVu', 'Phân công cụ thể', 'area'], ['daThongBao', 'Đã thông báo trước', 'check', { bang: 1 }],
      ['hoanThanh', 'Đã dọn xong (đổ rác, xếp bàn ghế, tắt điện)', 'check', { bang: 1 }], ['nguoiKT', 'Nội vụ kiểm tra', 'tv', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Đã lên lịch', 'Đã thông báo', 'Hoàn thành', 'Vắng / chưa làm'],
    can: { 'Đã thông báo': ['daThongBao'], 'Hoàn thành': ['daThongBao', 'hoanThanh', 'nguoiKT'] },
    lienKet: ['tongKetHoatDong'],
    buoc: [['Trực vệ sinh', 'Lên lịch dọn dẹp, thông báo trước và phân công nhiệm vụ rõ ràng; Nội vụ theo dõi, kiểm tra sau buổi dọn. Kết quả tổng hợp cùng sheet tổng kết hoạt động.']]
  },
  lichHoc: {
    nhom: 'noi-vu', ten: 'Lịch học – lịch thi', tab: 'NoV - Lịch học lịch thi', mang: ['lịch trực'], donVi: 'thành viên',
    truong: [
      ['hocKy', 'Học kỳ', 'text', { bb: 1, goiY: 'HK1 2026-2027', bang: 1 }], ['thanhVien', 'Thành viên', 'ban', { bb: 1, bang: 1 }],
      ['lichHoc', 'Đã gửi link Google Calendar lịch học', 'check', { bang: 1 }], ['lichThi', 'Đã điền lịch thi', 'check', { bang: 1 }], ['ghiChu', 'Ghi chú', 'area']
    ],
    trangThai: ['Chưa gửi', 'Đã gửi lịch học', 'Đủ lịch học + lịch thi'],
    can: { 'Đã gửi lịch học': ['lichHoc'], 'Đủ lịch học + lịch thi': ['lichHoc', 'lichThi'] },
    lienKet: ['lichHocSheet'],
    buoc: [
      ['Lịch trực trên dashboard', 'Đăng ký mở 00:00 thứ 6, khoá 17:00 chủ nhật (tối thiểu theo Cài đặt, mặc định 2 buổi/tuần); quản lý chỉnh rồi công bố; đổi / xin vắng / thêm ca gửi yêu cầu duyệt. Ứng viên thực tập đăng ký sau thành viên, ưu tiên trực cùng nhóm.'],
      ['Nội quy trực', '8h00–11h00, 14h00–17h00 · áo Đoàn hoặc áo VKU, quần dài / jean / váy, bảng tên, giày hoặc dép có quai (không dép lê) · không đi trễ, bận đột xuất báo sớm cho Nội vụ · chủ động chào hỏi khách, thầy cô, sinh viên · tiết kiệm điện, giữ vệ sinh; ra về đổ rác, xếp bàn ghế, tắt điện.'],
      ['Lịch học – lịch thi', 'Thành viên tạo lịch học trên Google Calendar → Cài đặt → Cài đặt lịch của tôi → lấy link chia sẻ → dán vào sheet "LỊCH HỌC - LỊCH THI BĐV". Lịch thi: khi trường thông báo, Nội vụ nhắc mọi người điền vào cùng sheet.']
    ]
  }
};
// Link của nhóm Nghiệp vụ: khai báo trong LIEN_KET (10-csvc-cong-van.gs), nhóm 'Nghiệp vụ'.
function tenLkNv_(k) { const x = LIEN_KET.filter(function (y) { return y[0] === k; })[0]; return x ? x[1] : k; }

function cotSoNv_(so) { return NV_COT_DAU.concat(so.truong.map(function (t) { return t[1]; })).concat(NV_COT_CUOI); }
function tabSoNv_(so) {
  const ss = sheetTruc_(), cot = cotSoNv_(so);
  let s = ss.getSheetByName(so.tab);
  if (!s) {
    s = ss.insertSheet(so.tab);
    s.getRange(1, 1, 1, cot.length).setValues([cot]).setFontWeight('bold').setBackground('#1a56c4').setFontColor('#ffffff');
    s.setFrozenRows(1);
    return s;
  }
  // Đã kiểm tra đủ cột trong 6 giờ qua thì bỏ qua (đỡ 2 lần gọi sheet mỗi sổ)
  const nho = CacheService.getScriptCache(), k = 'nvtab1:' + so.tab + ':' + cot.length;
  if (nho.get(k)) return s;
  const td = s.getRange(1, 1, 1, Math.max(s.getLastColumn(), 1)).getValues()[0].map(chuanHoa_);
  const thieu = cot.filter(function (c) { return td.indexOf(chuanHoa_(c)) === -1; });
  if (thieu.length) s.getRange(1, s.getLastColumn() + 1, 1, thieu.length).setValues([thieu]).setFontWeight('bold');
  try { nho.put(k, '1', 21600); } catch (e) {}
  return s;
}
function giaTriNv_(t, v) {
  if (t[2] === 'check') return chuanHoa_(v) === 'x' || v === true;
  if (t[2] === 'num') return v === '' || v === null ? '' : Number(v);
  if (t[2] === 'date') return ngayISO_(v, MUI_GIO) || '';
  return chuoi_(v);
}
function docSoNv_(so) {
  const tat = tabSoNv_(so).getDataRange().getValues(); // một lần đọc cả tiêu đề lẫn dữ liệu
  if (tat.length < 2) return [];
  const td = tat[0].map(chuanHoa_);
  const ci = function (ten) { return td.indexOf(chuanHoa_(ten)); };
  const cMa = ci('Mã'), cTT = ci('Trạng thái'), cuoi = NV_COT_CUOI.map(ci);
  return tat.slice(1).map(function (r, i) {
    const f = {};
    so.truong.forEach(function (t) { const c = ci(t[1]); f[t[0]] = giaTriNv_(t, c > -1 ? r[c] : ''); });
    return { dong: i + 2, id: chuoi_(r[cMa]), trangThai: chuoi_(r[cTT]), f: f,
      taoBoi: chuoi_(r[cuoi[0]]), taoLuc: lucChu_(r[cuoi[1]]), boi: chuoi_(r[cuoi[2]]), luc: lucChu_(r[cuoi[3]]) };
  }).filter(function (x) { return x.id; });
}
function nhomSo_(so) { return so.nhom || NHOM_NV; }
function laThanhVienNv_(nd, nhom) { return nd.vaiTro === 'quanLy' || layNhom(nhom, false).thanhVien.indexOf(nd.ten) > -1; }
function tenCaBan_() { try { return thanhVienTaiKhoan_().map(function (t) { return t.ten; }); } catch (e) { return []; } }

function nghiepVu_(nd, req) {
  const keys = (Array.isArray(req.so) ? req.so : [req.so]).filter(function (k) { return SO_NV[k]; });
  if (!keys.length) throw new Error('Không có sổ này.');
  keys.forEach(function (k) { canNhom_(nd, nhomSo_(SO_NV[k])); });
  const lk = lienKet_(), cfg = {}, ds = {}, pt = {}, ghi = {}, tv = {};
  let coBan = false;
  keys.forEach(function (k) {
    const so = SO_NV[k], nhom = nhomSo_(so), ctx = mangNhom_(nhom, so.mang);
    if (!tv[nhom]) tv[nhom] = layNhom(nhom, false).thanhVien;
    if (so.truong.some(function (t) { return t[2] === 'ban'; })) coBan = true;
    ghi[k] = laThanhVienNv_(nd, nhom) && !nd.xemThu;
    cfg[k] = { nhom: nhom, ten: so.ten, donVi: so.donVi, soDo: so.soDo || null, truong: so.truong, trangThai: so.trangThai, can: so.can || {}, chot: so.chot || [], buoc: so.buoc, keoTha: !!so.keoTha, locKb: so.locKb || '',
      lienKet: so.lienKet.map(function (x) { return { ten: tenLkNv_(x).replace(/^Link /, ''), url: lk[x] || '' }; }),
      moNhanh: so.moNhanh ? so.moNhanh.map(function (x) { return { ten: tenLkNv_(x).replace(/^Link (folder |sheet )?/, ''), url: lk[x] || '' }; }) : null,
      phuTrach: ctx.phuTrach };
    pt[k] = laPhuTrach_(nd, ctx) && !nd.xemThu;
    ds[k] = docSoNv_(so).map(boDong_).reverse();
  });
  return { cfg: cfg, ds: ds, pt: pt, ghi: ghi, tv: tv, ban: coBan ? tenCaBan_() : [], toi: nd.ten, homNay: bayGio_().ngay, so: keys };
}

function luuNghiepVu_(nd, req) {
  const so = SO_NV[req.so];
  if (!so) throw new Error('Không có sổ này.');
  const NH = nhomSo_(so);
  canNhom_(nd, NH);
  if (!laThanhVienNv_(nd, NH)) throw loiQuyen_('Chỉ thành viên nhóm ' + TEN_NHOM[NH] + ' hoặc quản lý mới ghi được.');
  const tv = layNhom(NH, false).thanhVien;
  let ban = null;
  const chuan = function (t, v) {
    if (t[2] === 'check') return v === true || v === 'x' ? 'x' : '';
    if (t[2] === 'num') { if (v === '' || v === null || v === undefined) return ''; const n = Number(v); if (!(n >= 0 && n <= 100000) || Math.floor(n) !== n) throw new Error(t[1] + ' phải là số nguyên từ 0.'); return n; }
    if (t[2] === 'date') { const s = chuoi_(v); if (!s) return ''; if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error(t[1] + ': ngày không hợp lệ.'); return dmy_(s); }
    if (t[2] === 'link') { const s = chuoi_(v).slice(0, 500); if (s && !/^https:\/\//.test(s)) throw new Error(t[1] + ': cần link bắt đầu bằng https://'); return s; }
    if (t[2] === 'select') { const s = chuoi_(v); if (s && t[3].ds.indexOf(s) === -1) throw new Error(t[1] + ' không hợp lệ.'); return s; }
    if (t[2] === 'tv') { const s = chuoi_(v); if (s && tv.indexOf(s) === -1 && s !== nd.ten) throw new Error(s + ' không có trong danh sách thành viên nhóm ' + TEN_NHOM[NH] + '.'); return s; }
    if (t[2] === 'ban') { const s = chuoi_(v); if (!s) return ''; if (!ban) ban = tenCaBan_(); if (ban.indexOf(s) === -1) throw new Error(s + ' không có trong danh sách thành viên Ban Đoàn vụ.'); return s; }
    return chuAnToan_(chuoi_(v).slice(0, t[2] === 'area' ? 1000 : 200));
  };
  return voiKhoa_(function () {
    const s = tabSoNv_(so), w = s.getLastColumn(), td = s.getRange(1, 1, 1, w).getValues()[0].map(chuanHoa_);
    const ci = function (ten) { return td.indexOf(chuanHoa_(ten)); };
    const ds = docSoNv_(so);
    const x = req.id ? ds.filter(function (y) { return y.id === chuoi_(req.id); })[0] : null;
    if (req.id && !x) throw new Error('Không tìm thấy dòng này.');
    const f = req.f || {}, moi = {};
    so.truong.forEach(function (t) { if (Object.prototype.hasOwnProperty.call(f, t[0])) moi[t[0]] = chuan(t, f[t[0]]); });
    // giá trị sau khi lưu (để kiểm tra điều kiện trạng thái)
    const sau = {};
    so.truong.forEach(function (t) {
      if (Object.prototype.hasOwnProperty.call(moi, t[0])) sau[t[0]] = giaTriNv_(t, moi[t[0]]);
      else sau[t[0]] = x ? x.f[t[0]] : giaTriNv_(t, '');
    });
    let tt = x ? x.trangThai : so.trangThai[0];
    if (req.viec === 'huy') {
      if (!x) throw new Error('Không tìm thấy dòng này.');
      if (nd.vaiTro !== 'quanLy' && x.taoBoi !== nd.ten && !laPhuTrach_(nd, mangNhom_(NH, so.mang))) throw loiQuyen_('Chỉ người tạo, phụ trách chính hoặc quản lý mới huỷ được.');
      tt = NV_HUY;
    } else if (req.viec === 'tao' || req.viec === 'sua') {
      if (req.viec === 'tao') so.truong.forEach(function (t) { if (t[3] && t[3].bb && (sau[t[0]] === '' || sau[t[0]] === false)) throw new Error('Nhập ' + t[1].toLowerCase() + '.'); });
      if (x && x.trangThai === NV_HUY) throw new Error('Dòng này đã huỷ.');
      if (req.trangThai) {
        if (so.trangThai.indexOf(req.trangThai) === -1) throw new Error('Trạng thái không hợp lệ.');
        tt = req.trangThai;
      }
    } else throw new Error('Yêu cầu không hợp lệ.');
    if (tt !== NV_HUY && (!x || tt !== x.trangThai)) {
      if ((so.chot || []).indexOf(tt) > -1 && !laPhuTrach_(nd, mangNhom_(NH, so.mang)))
        throw loiQuyen_('Chỉ phụ trách chính của mảng (' + (mangNhom_(NH, so.mang).phuTrach.join(', ') || 'chưa có') + ') hoặc quản lý mới chốt "' + tt + '".');
      const thieu = ((so.can || {})[tt] || []).filter(function (k) { return sau[k] === '' || sau[k] === false || sau[k] === null; })
        .map(function (k) { return so.truong.filter(function (t) { return t[0] === k; })[0][1]; });
      if (thieu.length) throw new Error('Để chuyển sang "' + tt + '" cần: ' + thieu.join('; ') + '.');
      kiemRiengNv_(req.so, tt, sau, nd, NH, so);
    }
    if (x) {
      Object.keys(moi).forEach(function (k) { const t = so.truong.filter(function (y) { return y[0] === k; })[0], c = ci(t[1]); if (c > -1) s.getRange(x.dong, c + 1).setValue(moi[k]); });
      s.getRange(x.dong, ci('Trạng thái') + 1).setValue(tt);
      s.getRange(x.dong, ci('Cập nhật bởi') + 1, 1, 2).setValues([[nd.ten, new Date()]]);
    } else {
      const r = new Array(w).fill('');
      r[ci('Mã')] = maMoi_('NV'); r[ci('Trạng thái')] = tt;
      Object.keys(moi).forEach(function (k) { const t = so.truong.filter(function (y) { return y[0] === k; })[0], c = ci(t[1]); if (c > -1) r[c] = moi[k]; });
      r[ci('Người tạo')] = nd.ten; r[ci('Tạo lúc')] = new Date();
      s.appendRow(r);
    }
    nhatKyRutSo_(req.so, x, tt, sau, nd, req.viec); // Nhật ký rút sổ (28-chi-doan.gs) — ghi ngay, không làm hỏng lần lưu
    return nghiepVu_(nd, { so: req.tra || [req.so] });
  });
}
/** Điều kiện riêng không diễn tả được bằng danh sách trường. */
function kiemRiengNv_(k, tt, f, nd, NH, so) {
  if (k === 'sv5t' && tt === 'Đạt' && nd && !laPhuTrach_(nd, mangNhom_(NH, so.mang)))
    throw loiQuyen_('Chỉ phụ trách chính của mảng hoặc quản lý mới chốt "Đạt".');
  if (k === 'sv5t' && ['Đạt', 'Đã nộp cấp trên', 'Cấp trên công nhận'].indexOf(tt) > -1) {
    if (!f.banMem || !f.banCung || !f.dayDu) throw new Error('Để "Đạt" cần đủ bản mềm, bản cứng và giấy tờ.');
    if (f.loai === 'Sinh viên 5 tốt' && !(f.daoDuc && f.hocTap && f.theLuc && f.tinhNguyen && f.hoiNhap)) throw new Error('Sinh viên 5 tốt cần đạt đủ 5 tiêu chí: đạo đức, học tập, thể lực, tình nguyện, hội nhập.');
    if (f.loai !== 'Sinh viên 5 tốt' && !f.tieuChiTntt) throw new Error('Thanh niên tiên tiến làm theo lời Bác cần đánh dấu đạt tiêu chí TNTT.');
  }
  if (k === 'kyNhan' && tt === 'Đang ký nhận' && f.nguoiLap !== 'Cấp trên' && !f.daDuyet) throw new Error('Danh sách do Nghiệp vụ lập: cần cấp trên duyệt trước khi cho ký nhận.');
  if (k === 'kyNhan' && (tt === 'Đủ chữ ký' || tt === 'Đã nộp cấp trên' || tt.indexOf('Hoàn tất') === 0)) {
    if (!(f.tongNguoi > 0) || !(f.daKy >= f.tongNguoi)) throw new Error('Chưa đủ chữ ký (' + (f.daKy || 0) + '/' + (f.tongNguoi || 0) + ').');
    if (tt !== 'Đủ chữ ký' && f.coStk && !f.daChuyen) throw new Error('Danh sách có chuyển khoản: đánh dấu "Đã chuyển tiền xong" trước.');
  }
}
