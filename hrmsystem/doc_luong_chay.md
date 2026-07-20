# Hướng Dẫn Vận Hành & Mô Tả Luồng Chạy Hệ Thống HRM - K&N

Tài liệu này mô tả chi tiết toàn bộ cấu trúc dự án, luồng chạy dữ liệu, các chức năng chính, thiết kế giao diện và logic nghiệp vụ từ thiết bị nhận diện khuôn mặt FaceID cho đến phân hệ tính công tổng hợp.

---

## 1. Kiến Trúc Tổng Quan Dự Án (Architecture Overview)

Dự án là một hệ thống quản lý nhân sự (HRM) tích hợp trí tuệ nhân tạo nhận diện khuôn mặt điểm danh Realtime, bao gồm 3 phân hệ chính tương tác qua lại:

1. **Backend (Laravel API - Port 8000)**: 
   - Quản lý cơ sở dữ liệu MySQL (Nhân viên, Phòng ban, Chức vụ, Bảng công, Lịch sử checkin, Tăng ca).
   - Xử lý các thuật toán tính toán giờ công, số phút đi muộn, về sớm, tổng hợp ngày công thực tế và cung cấp API cho Frontend.
2. **Frontend (ReactJS + Vite - Port 5173)**:
   - Giao diện Admin/Quản lý trực quan, sử dụng bảng lưới Soft UI Pastel hiện đại.
   - Các màn hình hiển thị danh sách, bộ lọc phòng ban, tìm kiếm động và lưới bảng công 31 ngày cuộn ngang thông minh có cố định cột (Sticky columns).
3. **AI FaceID Module (Python Flask / OpenCV / DeepFace)**:
   - Kết nối với Camera thực tế để phát hiện khuôn mặt của nhân viên khi đến công ty.
   - Nhận diện khuôn mặt dựa trên cơ sở dữ liệu ảnh đã đăng ký và gọi API Backend `/api/chamcong/quetmat` để ghi nhận công realtime.

---

## 2. Cấu Trúc Thư Mục Nhân Sự & Bảng Công (Frontend)

```text
frontend/src/
├── layouts/
│   └── mainlayout.jsx         # Khung giao diện chính (chứa Navbar & Sidebar co giãn)
├── pages/
│   ├── components/
│   │   ├── sidebar/           # Sidebar menu điều hướng (hỗ trợ thu nhỏ/phóng to)
│   │   └── navbar/            # Thanh tiêu đề trên cùng chứa avatar người dùng
│   ├── nhanvien/              # Phân hệ quản lý nhân viên & đăng ký dữ liệu khuôn mặt
│   └── bangcong/              # Phân hệ quản lý chấm công & tăng ca
│       ├── bangcongthang.jsx  # Màn hình lưới chính hiển thị công 31 ngày của nhân viên
│       ├── bangcongservice.js # Tách biệt logic gọi API Axios
│       ├── lichsuchamcong.jsx # Màn hình danh sách lịch sử quét mặt realtime kèm ảnh chụp
│       ├── danhsachtangca.jsx # Màn hình duyệt đơn đăng ký tăng ca (Quản lý phê duyệt)
│       └── chucnang/
│           ├── BoLocBangCong.jsx    # Component thanh bộ lọc (Tìm kiếm, Phòng ban, Tháng, Năm)
│           ├── BangCongHang.jsx     # Component dòng render công của một nhân viên
│           ├── OManHinhNgay.jsx     # Component ô ngày công hiển thị thông số chi tiết
│           └── ChiTietNgayModal.jsx # Popup chi tiết giờ checkin/checkout của ngày công
```

---

## 3. Luồng Dữ Liệu Chạy Thực Tế (Data Workflows)

### Luồng 1: Đăng ký & Đồng bộ dữ liệu Khuôn mặt FaceID
1. Người quản lý vào trang quản lý nhân viên, nhấn **Đăng ký khuôn mặt**.
2. Hệ thống React kích hoạt camera chụp các góc mặt của nhân viên và chuyển tiếp ảnh qua module AI để tạo Vector đặc trưng (Embeddings) lưu vào RAM xử lý với FAISS.
3. Các ảnh được lưu trữ trong thư mục `storage` để phục vụ việc nhận diện đối chiếu.

### Luồng 2: Quét khuôn mặt chấm công hàng ngày (FaceID Attendance)
```
[Máy quét FaceID] ---> (Nhận dạng ID nhân viên)
                           |
                           v
              API: /api/chamcong/quetmat (POST)
                           |
                           v
        [Laravel: ChamCongController@quetMat]
        - Ghi nhật ký vào `lichsu_chamcong` (kèm ảnh chụp)
        - Tạo/Cập nhật bảng công tháng `bangcongthang`
        - Tạo/Cập nhật chi tiết ngày `chitietbangcong`
        - Tính toán: Đi muộn (so với 08:00), Về sớm (so với 17:00)
```
1. Nhân viên đứng trước camera quét khuôn mặt tại văn phòng.
2. Ứng dụng AI phân tích khuôn mặt, xác định khớp với Mã nhân viên.
3. AI gửi yêu cầu chấm công tự động đến API Laravel: `/api/chamcong/quetmat` kèm mã nhân viên và ảnh chụp khoảnh khắc đó.
4. Laravel Controller xử lý:
   - Thêm bản ghi mới vào bảng `lichsu_chamcong` làm bằng chứng thô (log thô gồm thời gian quét và loại checkin/checkout).
   - Kiểm tra xem tháng hiện tại nhân viên đó đã có dòng tiêu đề bảng công `bangcongthang` chưa (nếu chưa tự tạo mới).
   - Truy vấn xem ngày hôm nay nhân sự đã có bản ghi ở bảng `chitietbangcong` chưa:
     - **Nếu chưa có (Check-in đầu ngày)**: Ghi nhận giờ Check-in vào cột `giocheckin`. So sánh với mốc giờ quy định (`08:00`). Nếu trễ hơn, tự động tính số phút đi muộn (`sophutdimuon`) và đặt trạng thái là có mặt (`comat = 'Co'`).
     - **Nếu đã có (Check-out cuối ngày hoặc các lần quét tiếp theo)**: Cập nhật giờ Check-out mới nhất vào cột `giocheckout`. So sánh với mốc giờ về quy định (`17:00`). Nếu check-out sớm hơn, tự động tính số phút về sớm (`sophutvesom`). Đồng thời tính tổng số giờ làm việc thực tế trong ngày, tự động quy đổi trạng thái ngày công (`Co` = 1 công, `Nua` = 0.5 công nếu làm thiếu giờ).

### Luồng 3: Quản lý & Duyệt tăng ca (Overtime)
1. Nhân viên thực hiện đăng ký tăng ca trên hệ thống. Đơn đăng ký lưu vào bảng `tangca` với trạng thái mặc định là `ChoDuyet`.
2. Quản lý/Nhân sự truy cập trang Duyệt tăng ca (`/tangca`), hệ thống gọi API hiển thị danh sách đơn cần phê duyệt.
3. Khi Quản lý nhấn Duyệt hoặc Từ chối:
   - Hệ thống gọi API để cập nhật trạng thái đơn tăng ca thành `DaDuyet` hoặc `TuChoi`.
   - Nếu đơn được duyệt (`DaDuyet`), số giờ tăng ca này sẽ tự động hiển thị tương ứng dưới dạng nhãn `+2h` trên các ô của Bảng công tháng và cộng dồn vào cột Tổng OT cuối tháng.

### Luồng 4: Tra cứu, Kết xuất Bảng công tháng
1. Khi truy cập trang Bảng công tháng (`/bangcong`), React gọi API `/api/bangcong/tonghop` kèm các tham số bộ lọc chọn `thang`, `nam`, `phongban_id`, `search`.
2. Backend truy vấn danh sách nhân viên thuộc bộ lọc, tự động tính toán tổng số ngày trong tháng bằng Javascript để vẽ số cột tương ứng (28, 29, 30 hoặc 31 ngày) và lấy dữ liệu chi tiết.
3. Trả về cấu trúc dữ liệu tổng hợp gồm: danh sách ngày làm việc, giờ OT, phút đi muộn, phút về sớm và các chỉ số tích lũy: Tổng Công, Tổng OT, Tổng phút đi muộn, Tổng phút về sớm.
4. Giao diện hiển thị:
   - Ngày đi làm đầy đủ hiển thị **X** (màu xanh lá nhạt).
   - Ngày đi làm nửa ngày hiển thị **0.5** (màu cam nhạt).
   - Ngày nghỉ phép hiển thị **P** (màu xanh dương nhạt).
   - Ngày vắng mặt hiển thị **N** (màu đỏ nhạt).
   - Dưới mỗi ô ngày công hiển thị trực tiếp số phút vi phạm dạng viết tắt như `M:15p` (Muộn 15 phút), `S:10p` (Về sớm 10 phút) giúp kế toán rà soát tức thì.
   - Click vào ô ngày công sẽ gọi API `/api/bangcong/chitiet-ngay` hiển thị popup thông tin chi tiết giờ quét thô.

---

## 4. Bảng Tra Cứu Sự Kiện & Các Trường Cơ Sở Dữ Liệu Cốt Lõi

| Bảng Cơ Sở Dữ Liệu | Trường Dữ Liệu Thực Tế | Mục Đích Sử Dụng |
| :--- | :--- | :--- |
| **lichsu_chamcong** | `id`, `nhanvienid`, `thoigianquet` (datetime), `loai` (CheckIn/CheckOut) | Nhật ký thô lịch sử quét FaceID từ camera của hệ thống AI gửi về. |
| **bangcongthang** | `id`, `nhanvienid`, `thang`, `nam`, `tongngaycong`, `trangthai` (ChuaChot/DaChot) | Đầu bảng chốt công của nhân viên theo từng tháng/năm cụ thể để tính lương. |
| **chitietbangcong** | `id`, `bangcongthangid`, `ngay`, `comat` (Co/Khong/NghiPhep/Nua), `giocheckin`, `giocheckout`, `sogio`, `sophutdimuon`, `sophutvesom` | Dữ liệu công chi tiết, số giờ làm và số phút vi phạm cho từng ngày của nhân viên. |
| **tangca** | `id`, `nhanvienid`, `ngay`, `sogio`, `lydo`, `status` (ChoDuyet/DaDuyet/TuChoi) | Lưu thông tin đăng ký tăng ca ngày đó để duyệt và cộng giờ làm thêm. |
