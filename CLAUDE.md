# Dashboard Ban Đoàn vụ (VKU) — ghi chú cho Claude

Người dùng: Trâm, trả lời bằng tiếng Việt. Đây là dashboard phân công + theo dõi nhiệm vụ của Ban Đoàn vụ,
4 nhóm: Truyền thông - Thông tin (`4t`), Nghiệp vụ (`nghiep-vu`), CSDL - CSVC (`csdl-csvc`), Nội vụ (`noi-vu`).

## Kiến trúc

- **Giao diện**: GitHub Pages, repo này, https://bandoanvu-vku.github.io/ (push lên `main` là lên trang sau ~1 phút).
  Trang tĩnh, không build. Mọi dữ liệu lấy qua `BDV.goi(action, req)` trong `dangnhap.js`.
- **Máy chủ**: một dự án Apps Script (tài khoản vanborapper@gmail.com), web app "Execute as me", access "Anyone".
  - Mã nguồn: `apps-script/*.gs` (thứ tự file 1-…4- chỉ để dễ đọc; khi dán vào trình sửa thì gộp bằng
    `scripts/build-apps-script.sh > /tmp/Ma.gs` rồi thay toàn bộ nội dung file `Mã.gs`).
  - Deployment ID: `AKfycbyvfVC6D4z7dpvqTRXENomrqmEMnoeqY4Y2Al5ApP32yQWwjJunsJZJYJ4PqCtaptfd`
    (URL `/exec` không đổi khi triển khai phiên bản mới: Triển khai → Quản lý các tùy chọn triển khai → bút chì → Phiên bản mới → Triển khai).
  - Editor: https://script.google.com/u/1/home/projects/1TyUGdGBtKs3sPF5SgtxSMwHXYDa_VqVRirUd13WRZX_KCPNK-yDIm6y2/edit
  - Chỉ có `doPost` (JSON gửi dạng text/plain, fetch `credentials:'omit'`); `doGet` chỉ trả thông báo.
  - Script Properties: `SHEET_TIMELINE`, `SHEET_NHOM` (JSON {ma:{id,ten}}), `SHEET_TAI_KHOAN`, `SHEET_TRUC`, `BI_MAT_PHIEN` (khoá ký phiên — không bao giờ in ra).
    **Không ghi ID sheet hay bí mật vào repo** (repo công khai).
- **Đăng nhập**: Google Identity Services, OAuth client `416137728937-0o67vc9pdrhfvftgutl145ic7va4bafr.apps.googleusercontent.com`
  (Google Cloud project `dashboard-bdv`, đã "En production", origin https://bandoanvu-vku.github.io).
  `dangNhap` đổi ID token (kiểm tra qua tokeninfo) lấy phiên HMAC 7 ngày (`s1.<payload>.<sig>`).

## Dữ liệu (Google Sheets)

- **Timeline 2026 - 2027** (của vanphongdoan@vku.udn.vn): nguồn của nhóm 4T, tab tháng dạng `08.2026`.
  Được ghi: ô nhận việc/tick, tab "Nhật ký dashboard", và (Văn phòng Đoàn cấp quyền chỉnh sửa 13/11/2026) **thêm hoạt động mới** ở hàng trống ngay sau hàng cuối có "Tên hoạt động"
  của tab tháng (cột Thời gian, Mức độ, Thư mục, Tên hoạt động, Mô tả, Vị trí đăng, ô người làm 5 việc con, Ghi chú, TT nếu đang đánh số) + đổi người làm. Không sửa / xoá hoạt động cũ, không đụng định dạng, ô tick, bảng thành viên.
- 3 sheet nhóm "[BĐV 2026 - 2027] Theo dõi nhiệm vụ - Nhóm …": tab Nhiệm vụ (dòng 1 tiêu đề, dòng 2 gợi ý, dữ liệu từ dòng 3),
  Thành viên, Mảng công việc.
- **Tài khoản dashboard - Ban Đoàn vụ**: Họ và tên | Nhóm | Email Google | Vai trò (Quản lý/Thành viên) | Ghi chú.
  Một người thuộc nhóm nếu cột Nhóm ghi nhóm đó HOẶC có tên trong danh sách thành viên của sheet nhóm.
- **Lịch trực văn phòng - Ban Đoàn vụ**: tab Đăng ký (mỗi dòng 1 ca: Từ/Đến, Loại = Cả buổi/Ca ghép/Đổi ca/Đột xuất,
  Trạng thái = Đã đăng ký/Chờ duyệt/Đã duyệt/Từ chối/Đã huỷ — không xoá dòng sau khi khoá), Yêu cầu (đổi/huỷ/thêm ca),
  Công bố (tuần đã công bố), Cài đặt (vị trí văn phòng, bán kính, số buổi tối thiểu, ngày nghỉ).
  Buổi: sáng 8–11h, chiều 14–17h, T2–T6; ca tự chọn giờ:phút bất kỳ trong 8:00–17:00, tối thiểu 1 giờ (bắt đầu trước 12:30 xếp buổi sáng);
  trực đột xuất tính từ lúc điểm danh, đến giờ tự chọn ≤ 17:00; tính theo giờ (1 buổi = 3 giờ). Trang Lịch trực có nút "Tạo yêu cầu đổi lịch" (đổi ca / xin vắng / thêm ca; bỏ "Huỷ ca") và nút "Xin vắng" cạnh nút Điểm danh. Duyệt xin vắng → ca Đã huỷ với ghi chú "Vắng có phép…" (Thống kê đếm riêng).
  Quy trình tuần: mở đăng ký 00:00 thứ 6 → khoá 17:00 CN tuần trước (mặc định; **Nội vụ + quản lý đổi được**, xem `16-lich-hoc-thi.gs`); trong lúc mở thành viên chỉ thấy lịch mình + số người;
  khoá xong quản lý chỉnh rồi Công bố; sau khoá muốn đổi/huỷ/thêm thì gửi yêu cầu cho quản lý duyệt;
  trực đột xuất điểm danh luôn → "Chờ duyệt" → quản lý duyệt mới tính giờ. Tuần trước 19/10/2026 coi như đã công bố.
  **Điểm danh trễ** (24/12/2026): `docTruc_` tính `tre` = phút điểm danh muộn so với giờ bắt đầu ca (`phutTre_`) → chip "+N′", pill "trễ …", cột Đi trễ (thống kê tuần + `/thong-ke/` treLan/trePhut).
  **Xoá người khỏi ca** (quản lý + Nội vụ, `laNoiVu_`): `quanLySuaTruc {viec:'xoa', lyDo}` → `xoaKhoiCa_`: bắt buộc lý do, không cần duyệt, chỉ ca chưa điểm danh + chưa kết thúc; ca thành "Đã huỷ" + ghi tab "Lịch sử xoá ca"
  (`lichSuXoa`: Nội vụ/quản lý thấy 30 lần gần nhất, thành viên thấy ca của mình bị xoá 60 ngày). Nội vụ cũng thấy tên mọi người trong lúc mở đăng ký (`hienTen`).
  **Mail thông báo** (`27-thong-bao-mail.gs`, 24/12/2026; scope `script.send_mail`, cấp bằng hàm `capQuyenMail`): gửi từ vanborapper, tên "Dashboard Ban Đoàn vụ", không đặt reply-to (Trâm chốt) — yêu cầu xin vắng / đổi / thêm ca mới → thành viên Nội vụ (`emailNoiVu_`, KHÔNG gửi quản lý); duyệt / từ chối → người gửi; Nội vụ / quản lý xoá khỏi ca → người bị xoá. `guiMailTb_` không bao giờ ném lỗi (chưa cấp quyền / hết hạn mức ~100 người nhận/ngày thì bỏ qua).
  Đổi ca: hộp thoại ghi "Đổi từ ca …" + "Sang ngày …" (chọn được 4 tuần tới, `ngayChon`) + ô tóm tắt; danh sách yêu cầu / Chờ duyệt hiện "Từ … → sang …".

## Phân quyền

- Chưa đăng nhập: không thấy dữ liệu. Thành viên: Của tôi (gồm cả tổng quan nhóm mình; vào `/` tự chuyển sang `/cua-toi/`), Lịch trực, trang nhóm mình.
  Quản lý: xem tất cả (chỉ xem ở trang nhóm), thống kê trực, đặt vị trí văn phòng, mục **Phê duyệt** (`/phe-duyet/`, action `pheDuyet`;
  menu hiện số mục chờ). Loại việc cần duyệt mới sau này: thêm vào `pheDuyet_` + mảng `LOAI` trong `phe-duyet/index.html`.
  Mục **Thống kê** (`/thong-ke/`, action `thongKe` trong `5-thong-ke.gs`): giờ trực (đăng ký / thực tế / vắng) + hoạt động
  (phụ trách / hỗ trợ / việc truyền thông 4T, theo hạn nhiệm vụ) theo khoảng ngày; quản lý thấy tất cả, thành viên chỉ thấy mình (link từ Của tôi).
- Kiểm tra quyền luôn ở máy chủ (`canNhom_`, `nguoiDung_`); tên ghi vào sheet lấy từ tài khoản, không tin client.

## Trang

`/` tổng quan (quản lý; 5 tab Chung + từng nhóm, tab ghi trên địa chỉ #4t…) · `/cua-toi/` (Trang chủ của thành viên / Việc của tôi của quản lý) · `/lich-truc/` (`#diem-danh` = chế độ Điểm danh) ·
`/phe-duyet/` `/thong-ke/` `/cai-dat/` (quản lý) · `/ho-so/` `/tai-lieu/` `/cam-nang/` `/phan-hoi/` · `/4t/` · `/nghiep-vu/` `/csdl-csvc/` `/noi-vu/` (dùng chung `nhom.js`) · `/bao-mat/`.
`menu.js` vẽ thanh menu bên trái chia nhóm mục theo vai trò (hàm `cauHinh`; trên điện thoại mở bằng nút ☰) và tự nạp `dangnhap.js`.
Thêm trang: thêm một mục vào `cauHinh()` trong `menu.js`. Trang mới dùng chung `/chung.css` + `/chung.js` (T.$, T.esc, T.toast, T.khoi).
**Giao diện chung** `/giao-dien.css` (tông navy #1F3B6B / nền #F5F8FD / nhấn #4C86E8, tham khảo masify.eu; phông Be Vietnam Pro tự lưu trong `/fonts/`, OFL): mọi trang có `<link rel="stylesheet" href="/giao-dien.css">` cuối `<head>` (trang mới nhớ thêm).
Quy tắc dùng tiền tố `html body` để thắng CSS trang + CSS chèn lúc chạy; biến màu của nhom.js đặt trong `:where(:root)` để không đè. Menu trái nền navy, tab dạng viên thuốc, tab con `.seg` dạng thanh trượt.
Thanh `.tabs` luôn một hàng: tab không vừa bị ẩn (`bdv-an`) và vào nút "Xem thêm ▾" cuối thanh (menu.js `xepTab`, tự xếp lại khi đổi cỡ / vẽ lại; mục trong menu bấm hộ tab gốc; tab đang chọn nằm trong menu thì nút mang tên tab đó).
Ô ngày (`input[type=date]`) luôn hiện dd/mm/yyyy: menu.js `boNgay` bọc ô trong `.bdv-ngay`, ẩn chữ gốc, đè chữ dd/mm/yyyy (giá trị vẫn yyyy-mm-dd; bấm ô mở lịch bằng showPicker).
Server `6-ho-so-noi-dung.gs`: hồ sơ (cột Chức vụ/MSSV/Lớp/Số điện thoại tự thêm vào sheet tài khoản; thành viên sửa MSSV/Lớp/SĐT,
chức vụ do quản lý), tab "Tài liệu" (cột Nhóm: chung/4t/…; trang chia tab Chung + 4 nhóm, thành viên thấy Chung + nhóm mình) + "Cẩm nang" trong sheet tài khoản (quản lý sửa); mục Cẩm nang có cột "Nguồn Google Doc" thì nội dung tự lấy từ Doc (`noiDungTuDoc_`: đoạn đậm → **…**, gạch đầu dòng / "Điều n" → "- ", cache `cndoc:<id>` 1 giờ, bản mới ghi đè cột Nội dung làm dự phòng;
nút "Đồng bộ ngay" = luuCamNang {viec:'dongBo'}; link Doc chỉ trả cho quản lý). Cần scope Google Docs: lần đầu chạy hàm `capQuyenDocs` trong trình sửa Apps Script. Mục "Nội quy Văn phòng Đoàn" gắn Doc gốc (Văn phòng Đoàn; vanborapper có quyền xem), cài đặt lịch trực (`caiDat`/`luuCaiDat`).
Server `7-hoat-dong-nhom.gs` + giao diện `/hoat-dong.js` (BDVHD.cnXanh / kiemKe / hopNhom), lưu ở các tab "CN xanh", "CN xanh - xin vắng",
"Kiểm kê", "Họp nhóm" của sheet lịch trực. Trang CSDL - CSVC có 5 tab theo đầu việc nhóm tự chia: Công văn · Cơ sở vật chất · Giấy tờ / Biểu mẫu · Thông tin Đoàn vụ · Chủ nhật xanh
(mỗi tab hiện dòng "Đầu việc"; tab Mảng công việc trong sheet giữ 7 dòng, khớp theo từ khoá trong `MANG_RIENG` ở nhom.js; Hệ thống QL Đoàn viên đã chuyển sang Nghiệp vụ (Tân)). Phụ trách chính của mảng = cột "Phụ trách chính" tab Mảng công việc.
CN xanh: 2 người/CN, đăng ký cùng khung lịch trực, sau khoá thì xin vắng + chọn người thay → phụ trách chính/quản lý duyệt (cũng hiện ở Phê duyệt).
Mỗi CN có 4 đầu việc chuẩn bị (`VIEC_CNX`: Viết thông báo, Liên hệ khu vực trực, Tạo sheet điểm danh — bắt buộc link, Giám sát thực hiện), tab "CN xanh - chuẩn bị",
action `luuViecCnXanh` (nhận / giao (phụ trách) / bỏ nhận / xong / mở lại).
Tab Cơ sở vật chất (`BDVHD.csvc`) có 4 tab con: Hiện trạng tài sản · Kiểm kê · Mượn về · Cho mượn.
Hiện trạng (`12-hien-trang.gs`, actions `hienTrang` / `luuHienTrang`, link khoá `hienTrang` ở Cài đặt): sheet "[BĐV 2026 - 2027] CSVC - Hiện trạng tài sản" (của vanborapper),
tab đầu: Mã TSnnn | Nhóm tài sản (Kho CSVC / Tài sản cố định) | Khu / vị trí | Lớp | Tầng / Ô | Tên | ĐVT | SL sổ sách | SL kiểm kê gần nhất | Ngày kiểm kê | Tình trạng | Ghi chú | Cập nhật bởi/lúc.
Dữ liệu ban đầu chép (15/10/2026) từ 2 file xlsx của vanphongdoan: "KHO CSVC (VPĐ) VÀ KIỂM KÊ TUẦN/THÁNG" tab "Biên bản TuầnTháng" (lần đếm gần nhất, bỏ khu "Tài sản khác")
+ "(Cuối năm) Biên bản Kiểm kê Tài sản cố định" tab "6 tháng đầu năm 2026". Phụ trách chính mảng CSVC / quản lý sửa số lượng, tình trạng, ghi chú, thêm tài sản; không xoá dòng.
Cột "Đang cho mượn" ghép theo tên đồ với phiếu Cho mượn trạng thái "Đang cho mượn". Thuộc tính lọc dùng `data-htl` (nhom.js đã dùng `data-loc`). Tài sản "hiện có" = 0 xếp cuối bảng trong mục "Cũ / không còn (hiện có = 0)". Đầu tab là bảng biểu đồ (`bieuDoHt`): dòng số liệu + lưới 4 biểu đồ — vành khuyên 4 trạng thái loại trừ nhau (`ttHt`: cũ > hư/mất > thiếu > đủ), thanh chồng theo vị trí (đang có / cũ), dumbbell 8 món thiếu nhiều nhất (bấm = tìm), cột theo ngày kiểm kê gần nhất (vàng = quá 90 ngày); bấm để lọc bảng (`loc.tt`, `loc.khu`, `loc.q`).
Kiểm kê: cột Kỳ = "Tuần YYYY-MM-DD" (thứ 2; chỉ chọn T5/T6) · "YYYY-MM" (7 ngày cuối tháng) · "Giữa năm YYYY" (15–31/5) / "Cuối năm YYYY" (15–31/12).
Phụ trách chính mảng CSVC / quản lý đăng ký → duyệt 2 cấp → đến ngày nộp báo cáo (link biên bản bắt buộc + tổng/tốt/hỏng/mất/mới thêm/thanh lý + tóm tắt) → biểu đồ biến động.
**Duyệt 2 cấp** (`10-csvc-cong-van.gs`: `trangThaiGui_`, `buocDuyet_`, TT2): Chờ phụ trách duyệt → Chờ quản lý duyệt → Đã duyệt; phụ trách từ chối = "Trả lại" (về thành viên),
quản lý từ chối = "Quản lý trả lại" (về nhóm). Người duyệt cấp 1 = **phụ trách chính của mảng công việc đó** (cột "Phụ trách chính" tab Mảng công việc, `phuTrachMang_`;
kiểm kê / cho mượn dùng mảng CSVC: `duyetCap1Csvc_`) — KHÔNG dùng chức vụ trưởng nhóm; mảng chưa có phụ trách hoặc chính phụ trách gửi thì đi thẳng quản lý.
Trạng thái cũ "Chờ trưởng nhóm duyệt" được đọc như "Chờ phụ trách duyệt". Mục chờ quản lý hiện ở Phê duyệt (`choDuyetCsvc_`).
Tab **Thông tin Đoàn vụ** (`BDVHD.doanVu`, `13-doan-vu.gs`, action `doanVu`): CHỈ ĐỌC sheet "Quản lý Đoàn vụ" (link khoá `qldv`; tab "Danh sách ban đoàn vụ" + "Track-Log" chia "ĐỢT n")
và sheet "Xe máy Ban Đoàn vụ" (khoá `xeMay`, tab "Mới") — cả hai của vanphongdoan, không ghi. Link form `formTT`, `formXe`, folder `folderHoSo` cũng dán ở Cài đặt.
4 tab con: Hồ sơ thành viên (thành viên = sheet tài khoản, ghép theo MSSV/tên; chỉ trả ✓/✗ cho thông tin cá nhân + SYLL/đơn/thẻ SV/CCCD/ảnh thẻ/xe, nút "Chép lời nhắc")
· Track-log (cột chồng theo đợt: đang hoạt động / đã rời / không vào) · Xe máy · Biểu mẫu & liên kết. Chỉ CSDL + quản lý xem.
**Không gửi về trình duyệt** CCCD, STK, tôn giáo, dân tộc, cha mẹ, hoàn cảnh gia đình, địa chỉ — xem trên sheet gốc. Cache 'doanvu2' 300s (xoá khi lưu liên kết).
Mượn trả: sheet "[BĐV 2026 - 2027] CSVC - Mượn trả tài sản" (tab đầu = danh mục tài sản chép từ 2 biên bản xlsx; tab "Mượn về", "Cho mượn" tự tạo).
Mượn về: nguồn Phòng TCHC (bắt buộc link giấy đề nghị) / KTX (bắt buộc người liên hệ + SĐT) / Khác → Đang mượn → Đã trả. Cho mượn: bắt buộc giấy đề nghị, duyệt 2 cấp → giao → nhận lại.
Công văn (`BDVHD.congVan`, action `congVan`): CHỈ ĐỌC sheet công văn đi (tab nhiệm kỳ mới nhất, số tiếp theo = số lớn nhất + 1, dòng đã lấy số chưa có tên, chưa PDF)
và công văn đến (3 tab Trong trường / Ngoài trường / CLB Đội Nhóm). Không ghi gì vào 2 sheet này (của vanphongdoan). Danh sách "Chưa có file PDF" hiện đủ (xem tất cả).
**Công văn đi cho Nghiệp vụ + thiếu Docs** (24/12/2026): `docCvDi_` trả thêm `moiNhat` (dòng có số lớn nhất) + `chuaDocs`/`soChuaDocs` (cột Docs trống, trừ "không lưu"); cache `congvan3`. Action `congVanDi` (Nghiệp vụ + CSDL + quản lý) → hoat-dong.js `cvNv` ở đầu tab "Văn bản · Thư mời · GCN" trang Nghiệp vụ (số mới nhất, số tiếp theo, thiếu Docs); tab Công văn CSDL có ô + khung "Chưa có file Docs" (`khungChuaDocs`, nút "Chép lời nhắc" `loiNhacDocs`).
**Giấy đề nghị theo chương trình** (24/12/2026, `20-chuong-trinh.gs` GDN): mỗi chương trình tạo mới luôn có việc GĐN của CSDL (theo mẫu, hoặc tự thêm); hạn = ngày tổ chức − 4 (muộn nhất − 3; `moViecCt_` bổ sung `gdn`, `han`, `hanMuon`); chỉ 1 người nhận (máy chủ chặn); `luuChuongTrinh {viec:'khongCan'}` = Đã huỷ + ghi chú "Không cần giấy đề nghị — X xác nhận"; `cuaToi.gdn` = `gdnChoNhan_()` → khung "📝 Giấy đề nghị cần người làm" trên Trang chủ thành viên CSDL (nút Nhận nhiệm vụ / Không cần GĐN). Sửa lỗi `ngayCt_` không đọc được ngày dạng chữ yyyy-mm-dd.
Việc lưu công văn tự động theo ca trực: ai có tên trong mảng "Lưu Công văn đi/đến" (phụ trách / hỗ trợ / tham gia, "Cả nhóm" = mọi người) thì mỗi ngày có ca trực
(còn hiệu lực, từ 15/10/2026) tự có việc "Lưu công văn đi / đến (ngày trực dd/mm)", hạn = ngày trực — gộp như nhiệm vụ thường vào Việc cần làm / KPI Trang chủ
(`cuaToi.viec`, `tuDong:'cv'`), tab "Việc của tôi" trang CSDL (`nhom.viecTuDong`), Thống kê (cột `luuCongVan`) và tab Công văn (`congVan.caTruc`); đánh dấu qua `luuViecCongVan`,
lưu ở tab "Lưu công văn - ca trực" của sheet lịch trực (không thêm dòng vào sheet nhiệm vụ). Phụ trách mảng công văn / quản lý đánh dấu hộ được.
Liên kết (link sheet / folder công văn, biên bản, sheet mượn trả) lưu ở tab "Cài đặt" của sheet lịch trực; quản lý dán ở trang Cài đặt (action `luuLienKet`) — không ghi ID vào repo. **Điểm danh họp nhóm** (`26-hop-diem-danh.gs`, action `hopDiemDanh` {nhom, thang, viec: vao|ra|baoCao, ketQua, link}; từ buổi họp ngày ≥ 24/12/2026): thành viên nhóm điểm danh trong ngày họp từ 30 phút trước giờ họp (không dùng vị trí — họp có thể online; vào sau giờ họp ghi phút trễ), checkout trong ngày;
phụ trách nhóm (`phuTrachHop_`: trưởng nhóm theo Chức vụ + phụ trách chính 4T với 4T + người đăng ký lịch họp) khi checkout bắt buộc báo cáo kết quả (+ link biên bản), sửa sau được.
Tab "Họp nhóm - điểm danh" / "Họp nhóm - báo cáo" (dòng sau ghi đè) ở sheet lịch trực; `hopNhom_` gọi `boSungHopDd_`; `hopThang_` thêm `dd` {coMat, tong, baoCao}; `lichTruc` trả `hopHomNay` → khung "Họp nhóm hôm nay" ở trang Lịch trực / Điểm danh.
Họp tháng: mục riêng `/hop-nhom/` trên menu (tab theo nhóm; quản lý có tab Tổng hợp; thành viên nhóm đăng ký, quản lý xem;
bảng tổng hợp ở tab Chung của Tổng quan). Năm học: ô chọn trên thanh header, bên trái — đối diện tài khoản (`menu.js`: NAM_HOC, HIEN_TAI, CO_DU_LIEU; nhớ ở localStorage `bdv.namHoc`, `window.BDV_NAM_HOC`).
Hiện chỉ 2026 - 2027 có dữ liệu; năm khác thì trang theo năm hiện "chưa có dữ liệu" (trừ hồ sơ/cẩm nang/cài đặt/tài liệu/bảo mật).
Khi bổ sung năm cũ: cần nguồn sheet theo năm ở máy chủ + thêm năm vào CO_DU_LIEU + truyền năm học trong các BDV.goi.
Tất cả file .gs chung một không gian tên — build script / workflow dừng nếu trùng tên hàm.
Quản lý không có "Việc của tôi"; thay bằng **Giao việc** (`/giao-viec/`, `8-giao-viec.gs`: tạo/sửa nhiệm vụ ghi vào tab Nhiệm vụ của 3 sheet nhóm;
tab đầu **Truyền thông - Thông tin** dùng `15-giao-4t.gs` (actions `giao4tDs` {tab} / `giao4t` {viec:'tao'|'nguoi'}): chọn tháng → form đủ cột như tab tháng
(danh sách chọn Mức độ / Vị trí đăng / Thư mục / người lấy từ data validation hàng 3 của tab, `tieuChi4t_`, cache 30 phút; không có thì ô nhập + gợi ý giá trị đã dùng),
ngày phải thuộc tháng của tab; danh sách hoạt động tháng cho đổi người làm (việc đã tick thì khoá); mọi thao tác ghi Nhật ký dashboard;
quyền = quản lý + **phụ trách chính 4T** (`phuTrach4t_`: dòng "Phụ trách chính 4T" tab Cài đặt, sửa ở Cài đặt → khung 4T; trống = Chức vụ "Trưởng nhóm" 4T; `nd.pt4t` → menu "Giao việc 4T", trang chỉ có tab 4T);
**Sửa / Xoá / Khôi phục** chỉ cho hoạt động do dashboard tạo (sổ "4T - hoạt động dashboard" ở sheet lịch trực, khớp tab + tên; hoạt động tạo trước đó lấy từ Nhật ký `boSungG4_`),
chưa tick việc con / Tiến độ; xoá = `deleteCells` cột B → hết cột hoạt động, dồn ô lên (KHÔNG xoá cả hàng vì bảng thành viên bên phải), lưu JSON vào sổ + Nhật ký → nút Hoàn tác / mục "Đã xoá gần đây") và **Duyệt việc** 2 cấp: thành viên đặt "Chờ duyệt" (= chờ phụ trách chính của mảng ghi ở nhiệm vụ; mảng chưa có phụ trách
hoặc chính phụ trách gửi thì ghi thẳng "Chờ quản lý duyệt") → phụ trách chính duyệt ở khung "Chờ bạn duyệt" trên tab Nhiệm vụ nhóm (action `duyetViec`, `ve:'nhom'`)
→ "Chờ quản lý duyệt" → quản lý duyệt ở `/duyet-viec/` = Hoàn thành. Trả lại (cả 2 cấp) = Đang làm + ghi chú. Menu đếm số chờ quản lý (`soViecChoQL_`).
Xin vắng CN xanh vẫn 1 cấp (phụ trách chính duyệt).
Xem như thành viên: quản lý chọn "Giao diện" trên header (Quản lý / Thành viên · nhóm X), nhớ ở localStorage `bdv.xemNhu`.
`BDV.nguoi()` trả người "hiệu lực" (vai trò thành viên, nhom=[X]), `BDV.nguoiThat()` trả tài khoản thật; `BDV.goi` tự gửi `req.xemNhu`
→ máy chủ (doPost) chỉ cho các action đọc và lọc như thành viên nhóm X; thao tác ghi bị chặn.
Nguồn phân công: Google Sheet "BẢNG PHÂN CÔNG NHIỆM VỤ BĐV" (tab theo nhóm: Họ tên | Chi tiết công việc, ghi "(Phụ trách chính)/(Hỗ trợ chính)").
Dashboard không đọc trực tiếp; nội dung được chép vào tab Thành viên + Mảng công việc của sheet nhóm. Tab "Mảng và thành viên" hiện phân công từng người. Tab này là MỘT bảng thành viên + bộ lọc (Trâm, 31/12/2026; nhom.js `veMang`, `locTv`): ô chọn mảng dạng xổ xuống (kèm số việc đang mở; chọn mảng → dòng tóm tắt phụ trách/hỗ trợ/tham gia của mảng + chỉ hiện người trong mảng), ô vai trò (Phụ trách chính / Hỗ trợ chính / Tham gia), ô tìm tên — không còn phần "Mảng công việc" riêng.
Sửa dữ liệu sheet một lần: thêm mục vào `CAP_NHAT` trong `9-cap-nhat-du-lieu.gs` (tự chạy ở lần gọi web app đầu tiên sau triển khai, đánh dấu Script Property).
Trang **Nghiệp vụ** (MANG_RIENG 'nghiep-vu' trong nhom.js; cập nhật theo danh sách công việc Trâm gửi 04/12/2026): Chương trình · Sổ Đoàn (Thu sổ — đầu năm học đầu tiên của khoá mới · Phê sổ — cuối năm học · Rút sổ cuối khoá `rutKhoa` — viết chuyển SH + đóng dấu, trước tốt nghiệp vài tháng · Rút sổ cá nhân `chuyenSH`) ·
Đoàn viên · Chi đoàn (`heThongDv`: hệ thống QL đoàn viên là hệ thống riêng, dashboard chỉ theo dõi việc — tiếp nhận, tạo chi đoàn, xếp chi đoàn, DSSV mới → đoàn phí, số liệu, đánh giá cuối năm; `phatDong`: phát động TW / app Thanh Niên VN — đôn đốc, kiểm tra, thống kê) ·
SV5T · TNTT (`dotSv5t` theo đợt: form → thông báo Đầu mối → kiểm tra → nộp cấp trên → quyết định → GCN, hạn xét cấp trường; `sv5t` từng hồ sơ, "Đạt" chỉ phụ trách chính / quản lý, thêm Đã nộp cấp trên / Cấp trên công nhận) ·
Cảm tình Đoàn · Đảng (`camTinh`) · LCĐ · CLB · Đại hội (`daiHoi` → quyết định chuẩn y; `canBo` form thông tin BCH / Ban Cán sự / BĐV / cán bộ, CSDL quản lý) ·
Văn bản · Thư mời · GCN (`vanBan`: kế hoạch, thông tri triệu tập, tờ trình, thông báo, quyết định, giấy mời + số hiệu công văn đi; `thietKe`) ·
Ký nhận (Đang lập danh sách → Chờ cấp trên duyệt (Nghiệp vụ lập thì phải có duyệt) → Đang ký nhận → Đủ chữ ký → Đã nộp cấp trên) · Báo cáo · PL3 · Khen thưởng (`baoCao`: PL3 hằng tháng, khen thưởng, báo cáo tháng Đoàn ĐHĐN, số liệu, tổng hợp điểm danh, bảng điểm, chỉ đạo cấp trên).
Link mới ở Cài đặt (Nghiệp vụ): heThongDv, dssvMoi, mauCamTinh, sheetLcdClb, sheetPl3, sheetKhenThuong, folderBaoCao. MAU_CT['nghiep-vu'] = kế hoạch, thông tri, giấy mời, tờ trình, thông báo, form điểm danh, tổng hợp điểm danh, bảng điểm, GCN, ký nhận. Máy chủ `14-nghiep-vu.gs` (actions `nghiepVu` {so:[...]} / `luuNghiepVu`):
mỗi "sổ" = cấu hình trong `SO_NV` (trường + kiểu, trạng thái theo quy trình, `can` = trường phải có để chuyển trạng thái, `chot` = trạng thái chỉ phụ trách chính mảng / quản lý chốt,
`buoc` = các bước quy trình hiện ở mục "Quy trình", `lienKet`), lưu ở tab "NV - …" của sheet lịch trực (tự tạo, đọc theo tên cột nên thêm cột được). Giao diện chung `nvSo()` trong hoat-dong.js
(bảng, cột "Kiểm tra" gom các ô đánh dấu, nút "→ trạng thái tiếp", form sửa). **Quy trình** (Trâm, 11/12/2026): mỗi sổ có `soDo` = [[ai, việc ngắn], …] → sơ đồ các bước có mũi tên (điện thoại xếp dọc; sổ không có `soDo` thì vẽ theo trạng thái), `buoc` thu gọn trong "Chi tiết từng bước"; mặc định ẨN (Trâm, 11/12), ai cần thì bấm mở; trạng thái mở chỉ giữ trong lúc xem trang (`o.qtMo`); nút "📋 Quy trình: <sổ đang xem>" đứng đầu hàng Mở nhanh (`nutQt`, tự tạo hàng nếu tab chưa có link) → mở + cuộn tới sơ đồ. Liên kết không lặp trong mục Quy trình (đã ở Mở nhanh), chỉ ghi link còn thiếu. Thêm quy trình mới: thêm mục vào `SO_NV` + một tab trong MANG_RIENG gọi `nvSo(el, [khoá], ...)`.
Không lưu STK / CCCD của người ký nhận, người nộp hồ sơ. Link nhóm Nghiệp vụ (sheet Quản lý sổ Đoàn - Đoàn phí, folder Thông tin Sổ Đoàn, mẫu DS, sheet/form/folder SV5T, mẫu thiết kế)
khai báo trong `LIEN_KET` với phần tử thứ 3 'Nghiệp vụ' (trang Cài đặt chia nhóm theo phần tử này).
**Mở nhanh theo tab (Trâm, 31/12/2026)**: tab Chương trình ở mọi nhóm KHÔNG có Mở nhanh (menu.js `BDV_SHEET` trả rỗng cho `chuong-trinh`/`ct`). Nghiệp vụ: sheet theo dõi nhiệm vụ nhóm chỉ ở tab Nhiệm vụ nhóm + Việc của tôi. Sổ Đoàn: Mở nhanh theo từng sổ con (`SO_NV.moNhanh` → hoat-dong.js `nutQt` thay link của hàng; mảng rỗng = ẩn hàng): Thu sổ = folder Thông tin Sổ Đoàn + mẫu DS + folder Minh chứng (`minhChungSoDoan`); Rút sổ cuối khoá / cá nhân = folder Sổ bàn giao sổ Đoàn (`banGiaoSoDoan`) + Công nợ tốt nghiệp (`congNoTn`); Phê sổ = không có, thay bằng khung nhắc lịch phê sổ (`nhacPheSo`: năm học hiện tại, dự kiến 01/05–30/06, sắp đến từ 15/04, đếm chi đoàn đã ghi nhận / đã đóng dấu, 3 bước BCH phê → Nghiệp vụ đóng dấu, nút Chép thông báo). Link Sổ Đoàn trong LIEN_KET có mã tab `so-doan#` (không hiện ở cấp tab).
**Bảng kéo thả** (Trâm, 31/12/2026): sổ có `keoTha: 1` trong SO_NV (hiện: Thu sổ, Phê sổ, Rút sổ cuối khoá; `locKb` = trường lọc nhanh dot / namHoc / khoa; thẻ: tiêu đề = trường bắt buộc đầu tiên, dòng phụ = các trường `bang`) vẽ dạng Kanban thay bảng (hoat-dong.js `khungKb`/`bangKb`/`doiTtKb`/`ganKeoTha`): mỗi trạng thái 1 cột theo quy trình, kéo thẻ sang cột = `luuNghiepVu {viec:'sua', trangThai}`; cột có `can` mà thẻ thiếu mục → mở form sửa với trạng thái đích + báo mục còn thiếu; cột `chot` chỉ phụ trách chính / quản lý; điện thoại dùng ô chọn trạng thái trên thẻ; lọc tìm / đợt / hiện cột Đã huỷ; cột hoàn tất >12 thẻ thì "Xem thêm". Sổ khác muốn dạng này: thêm `keoTha: 1`.
**Thu sổ — dữ liệu sẵn có** (Trâm, 31/12/2026; `29-thu-so.gs`, hoat-dong.js `taiThuSo`/`veTso`/`theThuSo`): khung "📥 Dữ liệu sẵn có" trên bảng Thu sổ, chọn khoá (mặc định khoá mới nhất có file): mỗi chi đoàn = SV, sổ có Ngày nộp sổ trong sheet nguồn chi đoàn (nguonCd_), file trong folder Minh chứng (LIEN_KET `minhChungSoDoan`, DriveApp CHỈ ĐỌC, thư mục con 1 cấp, cache `mcthuso1` 10 phút, khớp chi đoàn theo mã trong tên file `cdTrongTen_`, bỏ file "Mẫu"), thẻ trên bảng; thẻ Kanban thêm dòng "Sheet: x/y có ngày nộp sổ · 📎 file". Actions `thuSoTongHop` (Nghiệp vụ + quản lý, `req.moi` = đọc lại folder) / `thuSoTaoLoat` {dot, ds} = tạo thẻ hàng loạt ở cột đầu (bỏ chi đoàn đã có thẻ; soSo = số có ngày nộp, banMem nếu có file, nhapSheet nếu có ngày nộp, ghi chú nguồn). Scope `drive.readonly` ĐÃ cấp (`capQuyenDrive`, 31/12/2026) + folder "Minh chứng nộp sổ Đoàn" đã chia sẻ cho vanborapper; folder mới khác thì phải chia sẻ quyền xem cho vanborapper.
Trang Nghiệp vụ: tab có khối quy trình (MANG_RIENG có m[3]) KHÔNG còn mục "Nhiệm vụ của mảng …" + ẩn dòng chân trang về sheet (nhom.js `anChan`; Trâm 31/12/2026). Rút sổ cá nhân có trường `nguoiGiao` (Người giao sổ, kiểu `ban` = thành viên Ban Đoàn vụ).
**Chi đoàn · Sổ Đoàn · Đoàn phí** (Trâm, 31/12/2026; `28-chi-doan.gs`, hoat-dong.js `veChiDoan`/`veCdTq`): tab con đầu tiên "Tổng quan chi đoàn" trong Sổ Đoàn (nvSo nhận tham số `them` = tab thêm tự vẽ). Nguồn = LIEN_KET `nguonChiDoan` (BẢN SAO sheet "Quản lý sổ Đoàn - Đoàn phí", CHỈ ĐỌC; mỗi tab = 1 chi đoàn, tìm cột theo tiêu đề 2 hàng: Mã Sinh viên / Chưa vào Đoàn / Ngày nộp sổ / Ngày rút sổ / Người phát / GHI CHÚ / các cột năm "yyyy-yyyy" = đoàn phí; Liên chi khoa: ưu tiên sheet "Danh sách chi đoàn" theo năm học (LIEN_KET `dsChiDoanLk`, `lcTheoDanhSach_`, tab năm mới nhất thắng, tên khoa ở tab cũ quy về tên mới) → tab SUMMARY → suy theo mã ngành `nganhCd_`; bản sao có tab lỗi #REF! → đếm theo STT + cờ `loiRef`; **tab chi đoàn bị ẩn trong sheet nguồn bị bỏ qua** (Trâm; SUMMARY vẫn đọc để tra liên chi dù bị ẩn)). KHÔNG gửi danh sách sinh viên lên trình duyệt — chỉ số theo chi đoàn (SV, chưa vào Đoàn, sổ đã nộp, đã rút, nghỉ học/bảo lưu từ GHI CHÚ, đang sinh hoạt = SV − chưa vào − rút − nghỉ, đoàn phí năm gần nhất, phê sổ năm học hiện tại từ sổ pheSo, rút cuối khoá từ rutKhoa, rút cá nhân trên dashboard từ chuyenSH ghép MSSV). Cache `chidoan4` 6 giờ, `tinhSan` tính lại mỗi giờ (`tinhSanChiDoan_`). Actions `chiDoan` (Nghiệp vụ + quản lý) / `dongBoChiDoan`. **Nhật ký rút sổ** = LIEN_KET `nhatKyRutSo` (sheet ghi): tab "Nhật ký rút sổ" (tự tạo tiêu đề; lần đầu chép lịch sử rút sổ từ nguồn, cờ Script Property `NK_RUT_DA_NHAP`) + mỗi lần lưu Rút sổ cá nhân / cuối khoá mà tạo mới / đổi trạng thái / huỷ thì `nhatKyRutSo_` thêm 1 dòng ngay (gọi trong `luuNghiepVu_`, không bao giờ làm hỏng lần lưu); tab "Tổng hợp theo chi đoàn" ghi lại mỗi lần tính. Ô "Chi đoàn" trong form các sổ có gợi ý danh sách chi đoàn (`datalist#dsChiDoan`).
**Nút mở sheet** (áp dụng mọi nhóm + về sau): mỗi dòng `LIEN_KET` = [khoá, nhãn, nhóm, mã tab]; `nutSheet_(nd, phạm vi)` gom link theo tab ('_' = mọi tab) + sheet hệ thống
(sheet theo dõi nhóm, Timeline cho 4T; Tổng quan: phanCong, folderChung + sheet tài khoản / lịch trực cho quản lý; Lịch trực: sheet lịch trực cho quản lý + Nội vụ) → trả `nutSheet` trong `nhom`, `data`, `tongquan`, `lichTruc`;
giao diện `BDV_SHEET(nutSheet, maTab)` (menu.js) vẽ hàng "Mở nhanh" đầu tab (nhom.js `ve`, 4t, index tab Chung, lich-truc). Link mới / tab mới: chỉ cần thêm dòng LIEN_KET có mã tab. KHÔNG thêm sheet hoàn cảnh.
Trang Cài đặt → mục **Liên kết**: mỗi nhóm một khung xổ xuống (Chung · 4T · Nghiệp vụ · CSDL - CSVC · Nội vụ); phần tử thứ 3 'Chung' = liên kết quản lý chung (phanCong, folderChung).
Mỗi khung kèm link mở nhanh các sheet hệ thống lấy từ Script Properties (`sheetHeThong_` trong caiDat, chỉ quản lý).
Trang **Nội vụ** dùng chung engine (mục SO_NV có `nhom: 'noi-vu'`, tab sheet "NoV - …"): tab **Hoàn cảnh** (mã `#nhan-su`, trước gọi "Nhân sự") = CHỈ theo dõi hoàn cảnh gia đình (`17-hoan-canh.gs`, action `hoanCanh` / `luuNguonHoanCanh`:
sheet "Hoàn cảnh gia đình - Học lực" do Nội vụ quản lý trực tiếp, ID ở Script Property `SHEET_HOAN_CANH` — quản lý dán link ở tab Hoàn cảnh, link không trả về trình duyệt;
máy chủ chỉ trả tên thành viên (sheet tài khoản) + đã có / chưa có thông tin + số tên trong sheet không khớp, KHÔNG gửi nội dung hoàn cảnh / học lực; cache `hoancanh1` 5 phút; sổ thành viên mới / ứng tuyển không còn hiện)
· Văn phòng phẩm (`18-vpp.gs` + hoat-dong.js novVpp, 3 tab con: **Kiểm kê** CHỈ ĐỌC tab "Tồn kho văn phòng phẩm ĐTN" của link `tonKhoVpp` (cột kiểm kê = hàng "Lần n" + hàng ngày, dừng ở "TỔNG QUÝ"; chọn kỳ xem / kỳ so sánh, chênh lệch, hết hàng; cache `vppkk2` 10 phút, action `vppKiemKe`) ·
**Giấy đề nghị** (Nội vụ + quản lý; action `vppGdn` / `luuVppGdn`: nhập SL theo danh mục = tab đầy đủ của file mẫu `mauGdnVpp` (cache `vppdm1` 6 giờ) + món ngoài danh mục; máy chủ SpreadsheetApp.create file mới, `copyTo` 2 tab mẫu,
điền cột "Đoàn TN" + viết lại bảng tab rút gọn (SL tồn kho = lần kiểm kê gần nhất có đếm), sửa dòng ngày / quý / năm, `addEditor` người tạo; sổ ở tab "VPP - Giấy đề nghị" sheet lịch trực; bản nháp ở localStorage `bdv.gdnNhap`) · Sử dụng / mượn = sổ cũ `vppDung`) · Hoạt động (sổ `hoatDong`) · **Vệ sinh** (`19-ve-sinh.gs`, hoat-dong.js novVeSinh — từ 24/12/2026 (Trâm): **phụ trách mảng trực vệ sinh** (Mảng công việc Nội vụ, chữ "vệ sinh", `phuTrachVs_`; trống = cả Nội vụ) + quản lý tự xếp: chọn ngày + chọn người (`luuVeSinh {viec:'xep', tuan, nguoi:[email]}`, cột "Người được xếp" JSON, khung tick + "Gợi ý cân đối" = 4 người có ca trực ít lượt nhất); chốt = danh sách đã xếp, chưa xếp thì như cũ; Nội vụ khác chỉ xem (`suaDuoc`). Xếp hạng = biểu đồ cột ngang `bieuDoVs` (bản giống hệt ở hoat-dong.js + lich-truc/index.html; nhiều → ít, vạch trung bình, 🏅 3 nhiều nhất, ⚠ 5 ít nhất, dòng của mình tô xanh; `tomTatVeSinh_` trả thêm `tatCa`, `toiTen`). Cũ: 1 ngày / tuần do Nội vụ chọn (thẻ T2–T6 đếm người có ca trực, "Đông nhất");
người trực vệ sinh = người có ca trực còn hiệu lực ngày đó (không tính Chờ duyệt); sau 17:00 tự CHỐT danh sách (JSON) ở tab "Vệ sinh - lịch" sheet lịch trực → lịch sử, số lần, xếp hạng 3 nhiều / 5 ít;
mẫu thông báo ở Cài đặt "Mẫu thông báo trực vệ sinh" ({thu} {ngay} {gio} {danhSach}), nút Chép; actions `veSinh` / `luuVeSinh` {chon|bo|mau}; `lichTruc` trả `veSinh` = tomTatVeSinh_ → khung "Trực vệ sinh" cho mọi thành viên; sổ cũ `veSinh` không còn hiện) · Lịch trực · Lịch học (lịch học – lịch thi;
mục Quy trình ghi nội quy trực; lịch trực vẫn ở trang Lịch trực). Kiểu trường `ban` = chọn bất kỳ ai trong sheet tài khoản. Không đưa link sheet "Hoàn cảnh gia đình" lên dashboard.
Link Nội vụ: phần tử thứ 3 'Nội vụ' trong LIEN_KET.
**Phản hồi hệ thống** (`/phan-hoi/`, `11-phan-hoi.gs`, actions `phanHoi` / `guiPhanHoi` / `xuLyPhanHoi`): mọi vai trò gửi góp ý (loại, trang, mức hài lòng 1–5, nội dung; tối đa 10/ngày),
lưu tab "Phản hồi hệ thống" của sheet tài khoản KÈM họ tên/email/nhóm người gửi. Trang không có ghi chú về ẩn danh (không được hứa ẩn danh vì sheet lưu tên).
 Thành viên thấy góp ý của mình + trả lời của Ban; quản lý có tab Tổng hợp (tên ẩn mặc định, nút "Xem người gửi"), đổi trạng thái + trả lời.
**Nội vụ: lịch trực · lịch học · lịch thi** (`16-lich-hoc-thi.gs`, giao diện `hoat-dong.js` novTruc / novLichHoc / novLichThi, hiển thị chung `/lich-hoc.js` BDVLH.luoi / bangThi):
quyền `laNoiVu_` = quản lý hoặc thuộc nhóm noi-vu. Trang Nội vụ có 3 tab `#lich` (Lịch trực), `#lich-hoc`, `#lich-thi`.
Đợt đăng ký: `mocTuan_(t0)` = chỉnh riêng ở tab "Đợt đăng ký trực" (Tuần | Mở lúc | Khoá lúc, chuỗi yyyy-MM-dd HH:mm, cache `dottruc1`) hoặc quy tắc mặc định ở tab Cài đặt
("Mở đăng ký trực" / "Khoá đăng ký trực", dạng "T6 00:00", ngày của TUẦN TRƯỚC); `trangThaiTuan_` dùng mốc này. Khoá muộn nhất 17:00 thứ 6 tuần trực.
actions `quanLyTruc` {tuan} (5 tuần + ai chưa đăng ký / chưa đủ / đủ giờ, nút "Chép lời nhắc") / `luuQuanLyTruc` {viec: macDinh|tuan|boTuan}. `lichTruc` nhận tuan:'auto' (tuần sau đang mở thì mở tuần sau).
Lịch học / thi: thành viên đăng ký ở `/ho-so/` (hoSo trả thêm `lich`); tab "Lịch học" (Email | Họ và tên | Học kỳ | Lịch JSON [{thu 2..8, tu, den, mon, phong}] | Cập nhật lúc; 1 dòng/người/học kỳ,
`hocKy_`: T8–T1 = HK1, T2–T6 = HK2, T7 = Hè) + tab "Lịch thi" (Mã | Email | Họ và tên | Học kỳ | Môn thi | Ngày thi | Giờ thi | Phòng / ghi chú | Cập nhật lúc) trong sheet lịch trực.
actions `luuLichHoc` {slots}, `luuLichThi` {viec: them|sua|xoa}, `lichThanhVien` (Nội vụ + quản lý; ô chọn thành viên, mặc định chính mình; lịch thi có lựa chọn "Tất cả").
Sổ cũ SO_NV `lichHoc` (link Google Calendar) không còn hiện trên trang.
**Đồng bộ Cẩm nang ↔ Google Doc chạy từ 23/12/2026** (đã cấp scope `documents` bằng `capQuyenDocs`; lần cấp 16/11 hỏng vì trình duyệt đăng nhập nhiều tài khoản — cấp quyền trong cửa sổ ẩn danh chỉ có vanborapper). Lịch `tinhSan` 5 phút đã cài (23/12/2026, `batTinhSan`).
**CHƯA cấp quyền gửi mail** (24/12/2026): khi dashboard chính thức đưa vào sử dụng phải NHẮC Trâm chạy `capQuyenMail` (cửa sổ ẩn danh chỉ vanborapper) — Trâm dặn.
Lộ trình còn lại: Đơn từ & xin nghỉ → duyệt ở Phê duyệt; Nhắc việc tự động (email, cần cấp quyền).

## Bối cảnh: bộ tiêu chí → chương trình (chỉ để nắm, CHƯA đưa lên dashboard — 04/12/2026)

- Mỗi năm học có **bộ tiêu chí thi đua cấp Đoàn trường** (Nghiệp vụ phụ trách): định hướng kế hoạch hoạt động cả năm, để thi đua giữa các Đoàn trường đại học trực thuộc Đoàn cấp trên.
- (Chưa chắc) Soạn tháng 8 bám tiêu chí Đoàn cấp trên năm trước; khoảng tháng 2 Đoàn cấp trên ban hành bộ chuẩn → đối chiếu, bổ sung chương trình còn thiếu.
- Kế hoạch tổ chức chương trình (văn bản trong sheet công văn đi, số hiệu dạng `147-KH/ĐTN`; tờ trình `-TTr/`, thông báo `-TB/`, quyết định `-QĐ/`, TTTT…) gắn chặt với bộ tiêu chí.
- Trong mỗi chương trình, thành viên các nhóm hỗ trợ: việc theo nhóm (4T truyền thông/chụp/đăng; CSDL khăn khay, bảng tên, hoa, giấy mượn phòng/đồ; Nghiệp vụ thông báo, kế hoạch, tờ trình, GCN/ký nhận; Nội vụ hậu cần), việc chung, hoặc cả hai — khác nhau theo từng chương trình.
- Vấn đề cần giải: Nội vụ đánh giá thành viên nhóm khác nhưng không nắm được việc. Phạm vi dashboard trước mắt: **bắt đầu từ các kế hoạch tổ chức chương trình trong công văn đi** (chưa làm tầng bộ tiêu chí).
- **Đã làm (04/12/2026): mục Chương trình** — giao diện là khối dùng chung `/chuong-trinh.js` (`BDVCT.gan(el, {che: 'dayDu'|'nhom'|'danhGia', nhom, hash})`): tab **Chương trình** ở trang mỗi nhóm (nhom.js MANG_RIENG tab không từ khoá → chỉ vẽ khối; 4t/index.html view `ct`; việc nhóm mình lên đầu; thành viên thấy thêm "Đóng góp của tôi"), tab **Đánh giá** ở Nội vụ (`danhGia`), tab **Chương trình** trong Giao việc cho quản lý (`dayDu`); **Thu gọn cho thành viên** (Trâm, 24/12/2026; `laGon()` = che 'nhom' + không phải Nghiệp vụ/quản lý): tab mở ra: 3 ô số (chương trình đang chuẩn bị · việc của bạn chưa xong · việc nhận được) + thẻ từng chương trình Đang chuẩn bị (ô ngày, tiến độ %, số việc theo nhóm, khu "Việc của bạn" + khu "Cần người nhận" tối đa 4 việc có nút Nhận; CSS `.cg-*`), link "Xem tất cả chương trình" (`#tat-ca` → danh sách đầy đủ), "Đóng góp của tôi" thu trong `<details>`; trang chi tiết: Văn bản + khối nhóm khác thu gọn, không có hàng tab. KHÔNG còn mục riêng trên menu, trang `/chuong-trinh/` vẫn giữ cho đường dẫn từ Trang chủ (`#CTnnn`). hoat-dong.js `BDVHD.chuongTrinh` / `danhGia` nạp `/chuong-trinh.js` khi cần; CSS khối gắn tiền tố `.bdvct` (kèm bản thu gọn chung.css vì trang nhóm không nạp chung.css/chung.js). máy chủ `20-chuong-trinh.gs` (actions `chuongTrinh` / `luuChuongTrinh` {viec: tao|sua|themViec|suaViec|huyViec|nhan|boNhan|trangThai}).
  Kế hoạch = dòng sổ công văn đi có số `-KH/` hoặc trích yếu bắt đầu "KH / Kế hoạch" (`dongCvDi_` dùng chung với tab Công văn; cache `ctvb1` 10 phút); tab "Kế hoạch chưa tạo" → Tạo chương trình (gắn thêm văn bản liên quan theo số).
  Lưu 2 tab sheet lịch trực: "Chương trình" (CTnnn) + "Chương trình - đầu việc" (Vnnn; Thuộc = chung|mã nhóm, Giai đoạn Trước/Trong/Sau, Người làm nhiều tên `; `), cache `ct1` 5 phút. Không xoá dòng (Đã huỷ).
  Trạng thái chương trình (Đang chuẩn bị / Đã tổ chức / Hoàn tất / Đã huỷ) đổi bằng ô chọn dạng viên thuốc trên thẻ + trang chi tiết (Nghiệp vụ + quản lý; action `trangThaiCt`; huỷ có hỏi lại, mở lại kiểm tra trùng số kế hoạch).
  Mẫu đầu việc `MAU_CT` theo nhóm đổ sẵn khi tạo. Quyền: Nghiệp vụ + quản lý tạo/sửa chương trình + mọi việc; thành viên nhóm X thêm/sửa/giao/huỷ việc X; ai cũng nhận việc chung, thành viên nhóm nhận việc nhóm mình; người làm đổi trạng thái.
  **4T ↔ chương trình** (`21-4t-chuong-trinh.gs`, 04/12/2026): hoạt động Timeline gắn với chương trình (không ghi Timeline; tab "4T - gắn chương trình" sheet lịch trực, khớp tab + tên, dòng sau ghi đè, mã trống = bỏ gắn; cache `gan4t1`);
  quyền gắn = quản lý + phụ trách chính 4T (`quyen4t_`); action `ganCt4t` {tab, ten, ma}; `data` (trang 4T) trả `ganCt` {'tab|dòng': {ma, ten}}, `dsCt`, `ganDuoc` → nhãn "Chương trình: …" / "Riêng 4T", gợi ý theo tên, lọc "Thuộc chương trình" / "Riêng 4T";
  Giao việc 4T có ô "Thuộc chương trình" (`giao4t` tao kèm `maCt`). Trang Chương trình: khối 4T hiện hoạt động Timeline đã gắn (`ct.tl`) + đóng góp cột 4T cho chương trình (`tl`) / truyền thông riêng (`rieng4t`); MAU_CT['4t'] rỗng.
  Việc con 4T: thêm `chinh` (Chỉnh hình, loại Chụp ảnh) + `dang` (Đăng bài) trong VIEC — chỉ hiện khi tab tháng có cột cùng tên (ô tick + Người thực hiện bên phải, tiêu đề dòng 1; nhận cả "Chỉnh ảnh"/"Đăng tin"). Đã thêm 2 cột vào mọi tab tháng (Trâm nhờ, 04/12/2026, CAP_NHAT `20261204_cot4t` / `themCotViec4t_`: chèn sau Chụp hình, chép định dạng + ô tick + danh sách chọn; bảng thành viên bên phải dịch sang 4 cột). Bảng thành viên (Trâm nhờ): thêm cột "Đăng bài" trong khung Khả năng, Chụp ảnh = Chụp hình + Chỉnh hình, Số việc hoàn thành = SUM cả 4 cột (CAP_NHAT `20261204_bang4t*`, `congThucBang4t_`). **Sheet Timeline định dạng Việt Nam: setFormula phải dùng dấu `;`** (dấu phẩy → #ERROR!).
  **Hạn việc con 4T** (Trâm, 04/12/2026; `21-4t-chuong-trinh.gs` HAN4T): content + design nên xong trước sự kiện 2 ngày (muộn nhất 1), design CÓ IN ẤN trước 4 ngày (muộn nhất 3), việc khác = ngày diễn ra.
  "Có in ấn" = tự nhận theo chữ (`IN_AN_TU`: in ấn, standee, backdrop, banner, băng rôn, poster, pano, tờ rơi, thiệp, bảng tên…) hoặc đánh dấu tay (tab "4T - in ấn" sheet lịch trực; action `datInAn4t` {tab, ten, co: true|false|null}; quản lý + phụ trách chính 4T; Giao việc 4T có ô "Có in ấn").
  `data` trả `inAn`, `inAnTay`, `hanQuyTac`; trang 4T: nhãn "hạn dd/mm" trên từng việc (vàng sắp / đỏ trễ), lọc "Trễ hạn", Việc của tôi xếp theo hạn; Trang chủ dùng `hanViec4t_` cho việc 4T.
  **Máy ảnh** (Trâm, 04/12/2026; `23-may-anh.gs`): 2 máy `MAY_ANH` = Máy 1 / Máy 2 (tên đơn giản, không gắn danh mục CSVC). Mỗi hoạt động có việc Chụp hình chọn máy; người phụ trách máy = người chụp của hoạt động;
  người chụp (hoặc phụ trách chính 4T / quản lý) bấm Nhận máy / Trả máy (lưu thời điểm + người bấm); máy đang giữ (nhận chưa trả) thì không ai nhận được; "Huỷ ghi nhận" chỉ phụ trách 4T / quản lý.
  Tab "4T - máy ảnh" sheet lịch trực, 1 dòng / hoạt động (khớp tab + tên), cache `mayanh1`; action `mayAnh4t` {tab, ten, viec: chon|nhan|tra|mo, may}; `data` trả `mayAnh` + `mayTrangThai` {ds, dangGiu} → trên thẻ hoạt động (gọn từ 24/12/2026, `dongMay`): chưa dùng máy = chỉ nút nhỏ "📷 Dùng máy ảnh" cho người chụp (không dùng chữ "mượn" — máy là để thành viên sử dụng làm nhiệm vụ) / phụ trách 4T (người khác không thấy gì), bấm mới hiện ô chọn (máy đang ở người khác bị khoá), đã chọn / đang giữ / đã trả = 1 nhãn + nút (Nhận máy · Bỏ / Trả máy); khung trạng thái máy dưới khung sinh nhật chỉ hiện khi có máy đang được giữ.
  Mở nhanh trang 4T (Trâm, 30/12/2026): sheet Timeline chỉ ở tab Hoạt động / Việc của tôi / Chương trình; **bảng phân công** (LIEN_KET `phanCong`, link chung 4 nhóm) hiện ở tab Thành viên (4T) / "Mảng và thành viên" (`mang`, nhóm khác), trỏ thẳng tab của nhóm (`linkPhanCong_`: gid theo tên tab `TAB_PHAN_CONG`, cache `pcgid1` 6 giờ).
  Phân loại hoạt động 4T (Trâm, 30/12/2026): nhãn "Chương trình: …" / "Riêng 4T" trên từng thẻ; lọc bằng ô chọn "Phân loại" ở cuối hàng bộ lọc (`pl`: rieng | ct | mã CT, kết hợp với bộ lọc trạng thái), KHÔNG làm nút lọc riêng; bấm nhãn "Riêng 4T" = lọc nhanh.
  Thanh khoảng thời gian trang 4T: Tháng (xổ xuống) · **Tất cả** (mọi tháng, kể cả hoạt động chưa có ngày; `ky.k = 'tat'`) · Hôm nay · Hôm qua · 3 ngày · 7 ngày · Tuỳ chọn.
  **Sinh nhật sắp tới** (trang 4T, `22-sinh-nhat.gs`, 04/12/2026): đọc "Họ và Tên" + "Ngày sinh" tab Danh sách ban đoàn vụ (sheet qldv, CHỈ ĐỌC; ngày đọc theo chữ hiện, ngày/tháng; cache `sinhnhat1` 6 giờ, chỉ lưu tên + MM-DD), chỉ người có trong sheet tài khoản;
  cửa sổ hôm nay → hết CN tuần sau, chia Tuần này / Tuần sau, khớp hoạt động "Sinh nhật …" trong Timeline (đã có / chưa lên plan); trả `data.sinhNhat`; khung vàng `#sinhNhat` dưới KPI, tự mở khi còn người chưa lên plan. KHÔNG trả năm sinh.
  Đóng góp (người dùng chọn: CHƯA tính điểm, KHÔNG nhận xét định tính): Nội vụ + quản lý xem tất cả, thành viên xem dòng mình. Việc chương trình của tôi gộp vào Trang chủ (`cuaToi.viec`, `tuDong:'ct'`, `viecCtCuaToi_`).

## Sắp xếp lại (23/12/2026, theo góp ý "dashboard chưa giống dashboard")

- Nguyên tắc: trang xem / thống kê = dashboard (nhìn là hiểu, chỉ tô màu chỗ bất thường, số có so sánh, không có form); trang công việc = kiểu quản lý công việc (danh sách xem trước, bấm mới sửa).
- **Tổng quan `/`** (quản lý) viết lại hoàn toàn, máy chủ `24-dieu-hanh.gs` (action `dieuHanh`, chỉ quản lý, nhớ `dieuhanh1` 120 s): gom việc con 4T (hạn theo HAN4T, bỏ Content/Des không cần theo Vị trí đăng — `canViec4t_`), nhiệm vụ 3 nhóm, đầu việc chương trình.
  Việc CHƯA CÓ NGƯỜI = "chưa giao", không tính vào tiến độ / trễ. Bỏ việc có hạn cũ hơn 60 ngày. Khối: hero navy (% việc có hạn trong tuần đã xong + câu tóm tắt) · 2 thẻ cảnh báo (trễ hạn, chưa giao) · 3 thẻ nhỏ (chờ duyệt, đến hạn 3 ngày, thiếu hạn) — bấm thẻ mở danh sách ·
  tình trạng chương trình (đỏ: có việc trễ hoặc ≤3 ngày mà <70% · vàng: còn việc chưa giao hoặc ≤7 ngày mà <50%) · tải thành viên (TOÀN BỘ thành viên, nhiều → ít việc, cuộn trong khung `.ld-cuon` 330px; quá tải ≥ max(8, 2×TB), rảnh = 0) · lịch 14 ngày (chương trình, họp nhóm, hoạt động 4T, chấm = có việc đến hạn) · mức đầy đủ dữ liệu theo nhóm (việc chưa xong có đủ người + hạn).
  "So với tuần trước": mỗi lần tính ghi 1 dòng / ngày vào tab "Tổng quan - mốc ngày" sheet lịch trực, so với dòng gần nhất trong 7–10 ngày trước. Trang cũ (tab theo nhóm) bỏ; xếp hạng chuyển sang trang Thành viên. Tổng quan KHÔNG có hàng "Mở nhanh" (Trâm, 24/12/2026: chỉ trang công việc mới cần link sheet).
- **Menu** (menu.js `cauHinh`): quản lý = Tổng quan · Công việc ▸ (Giao việc, Chờ duyệt) · Chương trình (`/chuong-trinh/`) · Nhóm ▸ · Lịch trực & Họp ▸ · Thành viên; phần "Khác" (thu gọn sẵn): Tài liệu, Cẩm nang, Hồ sơ, Cài đặt, Phản hồi. Thành viên: Trang chủ · Việc của nhóm · (Giao việc 4T) · Lịch trực & Họp ▸ · Thống kê của tôi + Khác. Mục con hiện được số chờ (`dem`/`demViec`).
- **Chờ duyệt** `/phe-duyet/` (gộp cả "Duyệt việc") chia 2 khu: **Công việc** `#viec` (nhiệm vụ các nhóm qua `duyetViecDs`/`duyetViec` + lịch kiểm kê, cho mượn tài sản; lọc theo nhóm; việc chờ phụ trách chính trong mục thu gọn) · **Ca trực** `#ca` (đổi ca, xin vắng/huỷ, thêm ca, trực đột xuất, xin vắng Chủ nhật xanh; lọc theo loại + "Đã xử lý gần đây"). `/duyet-viec/` chỉ chuyển hướng.
- **Giao việc**: 4T danh sách chỉ xem (tóm tắt + lọc Tất cả / Chưa giao đủ / 7 ngày tới), form giao mới ẩn sau nút "+ Giao hoạt động mới", đổi người chỉ khi bấm "Đổi người" trên hoạt động. Nhóm khác: form ẩn sau "+ Giao nhiệm vụ mới"; **đã chọn phụ trách chính thì bắt buộc có hạn** (kiểm ở cả máy chủ `8-giao-viec.gs`).
- **Thành viên** `/thong-ke/` (quản lý): 3 vùng — Giờ trực & hoạt động (cũ) · Xếp hạng đóng góp (BDVXH, dữ liệu `tongquan`) · Đóng góp trong chương trình (BDVCT che 'danhGia').
- Hạn 4T thêm (HAN4T.sau): Chỉnh hình xong 1 ngày sau sự kiện (muộn nhất 2), Đăng bài 2 ngày sau (muộn nhất 3). Đóng góp chương trình: dòng chi tiết liệt kê cả việc truyền thông riêng 4T (sửa lỗi "6/7 nhưng chưa nhận việc nào").

- **Tính sẵn & bộ nhớ câu trả lời** (23/12/2026, `25-tinh-san.gs`): doPost nhớ câu trả lời các action đọc nặng `TS.DOC` (dieuHanh, pheDuyet, duyetViecDs, data, tongquan, chuongTrinh, nhom, thongKe, hopThang, giao4tDs, giaoViecDs) theo khoá `tl2:<phiên bản>:<action>:<email>:<req>` 600 s;
  KHÔNG nhớ lichTruc / cuaToi (phụ thuộc giờ phút). Hành động ghi (không thuộc `laDoc_`) gọi `tangPhienBanDl_` trước khi chạy → đổi phiên bản mảng 'truc' (`TS.GHI_TRUC`) hoặc 'chung'; pheDuyet/dieuHanh/thongKe phụ thuộc cả hai. `req.moi` = bỏ qua bộ nhớ.
  Bảng action tách thành `bangDoc_(nd, req)` (dùng chung doPost + nền). `tinhSan()` chạy theo lịch 5 phút (cài bằng `batTinhSan()` trong trình sửa — cần scope `script.scriptapp`; tắt bằng `tatTinhSan()`): tính lại cho mọi quản lý (`TS.NEN_QL`) và trang nhóm + chương trình của mọi thành viên. Danh sách `CHI_XEM` (action chỉ đọc, dùng cho "xem như thành viên") giờ ở file này.

## Tốc độ (11/2026)

- **Tải sẵn gộp** (24/12/2026): action `goiNhieu` {ds:[[action, req], …]} (≤10, chỉ action đọc, dùng chung bộ nhớ câu trả lời, dừng sau ~20 s) — 1 lần gọi web app thay cho nhiều lần (mỗi lần ~2 s cố định).
  dangnhap.js `BDV.taiNhieu(ds)` lưu từng kết quả vào `bdv.c.*` (+ khoá riêng `bdv.cuatoi.data`, `bdv.tq.data`, `bdv4t.data`, `bdv.<nhom>.data` của các trang còn bộ đệm riêng);
  4 giây sau khi mở trang bất kỳ, `dsTaiSan()` tải sẵn các trang hay mở theo vai trò (quản lý: dieuHanh, pheDuyet, duyetViecDs, lichTruc, chuongTrinh, giaoViecDs, giao4tDs, hopThang; thành viên: cuaToi, lichTruc, tongquan, chuongTrinh, trang nhóm + hopNhom của mình), bỏ trang đang mở và bản lưu < 5 phút. **req tải sẵn phải giống hệt req trang tự gửi**, thêm trang mới thì thêm vào `dsTaiSan`.

- Mỗi lần gọi Apps Script mất sẵn ~2 giây ngoài mã của mình (khởi động + chuyển hướng) — không bớt được nếu còn dùng Apps Script.
- Trình duyệt: `BDV.tai(action, req, ve)` (dangnhap.js) vẽ ngay bản lưu `bdv.c.*` trong localStorage rồi vẽ lại khi có bản mới;
  `T.tai(app, …)` (chung.js) bọc thêm xử lý lỗi; `khoi()` trong hoat-dong.js dùng nó cho mọi tab con. Chỉ action trong mảng `DOC` được lưu;
  mọi thao tác ghi thành công xoá toàn bộ `bdv.c.*`. Trang mới: dùng `T.tai` thay `BDV.goi` cho lần tải đầu. Tải sẵn ngầm lichTruc (+ pheDuyet cho quản lý).
- Máy chủ: `moId_` (mở mỗi file một lần/yêu cầu), `prop_`, `sheetTruc_` nhớ trong yêu cầu + kiểm tra tiêu đề 6 giờ/lần (`truc:dambao1`),
  `giaTriCaiDat_` (tab Cài đặt, 10 phút — sửa tay trên sheet thì tối đa 10 phút mới thấy; chỗ ghi gọi `xoaCaiDatNho_()`), `hoSo_` 2 phút theo email,
  `thanhVienTaiKhoan_` 2 phút (`tvtk1`), `nhoDat_/nhoDoc_` chia phần >100 KB (công văn 10 phút, đoàn vụ 30 phút).
- Đo: mọi phản hồi có `ms` {tong, nd, mo, msMo}; quản lý gửi `req._tg: 1` để nhận `ms.tg` = thời gian từng hàm (gộp hàm con).

## Cách làm việc (để tiết kiệm thời gian/token)

- Sửa giao diện: sửa file trong repo → **`bash scripts/phien-ban.sh`** (gắn `?v=` mới vào mọi đường dẫn .js/.css, nếu không trình duyệt giữ file cũ tới 10 phút) → commit → push `main`. Không cần trình duyệt.
  Trang / file nạp động mới: dùng đường dẫn `/x.js` (script tự gắn `?v=`), kiểm tra thẻ có sẵn bằng `script[src^="/x.js"]`.
- Sửa máy chủ: sửa `apps-script/*.gs` → commit → push `main`. Workflow `.github/workflows/deploy-apps-script.yml`
  tự `clasp push` + `clasp deploy` vào đúng Deployment ID và kiểm tra web app (cần secret `CLASPRC_JSON`;
  thiếu secret thì workflow bỏ qua và phải dán tay qua editor như cũ). Xem kết quả: `gh run list -R bandoanvu-vku/bandoanvu-vku.github.io`.
  `clasp push` thay toàn bộ file trong dự án bằng nội dung `apps-script/` (kể cả `appsscript.json`, giữ webapp
  USER_DEPLOYING + ANYONE_ANONYMOUS). Quyền khai báo cứng trong `oauthScopes` của appsscript.json (spreadsheets, documents, script.external_request) —
  dùng dịch vụ mới thì thêm scope vào đó, rồi người dùng vào editor chạy một hàm (vd `capQuyenDocs`) để cấp quyền lại; thiếu scope thì lệnh gọi dịch vụ đó báo lỗi "không có quyền".
- Chrome của người dùng bị thu nhỏ thì thao tác chuột/ảnh chụp treo; nhờ họ mở cửa sổ lên.
- Gom nhiều thay đổi máy chủ vào một lần triển khai.
