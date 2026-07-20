# HRM-AI

Module AI dành cho check-in/check-out khuôn mặt theo thời gian thực.

## Luồng hoạt động
- HRM-System lưu trữ dữ liệu nhân viên và dataset khuôn mặt.
- HRM-AI chỉ thực hiện nhận diện khuôn mặt từ camera và gọi API tương ứng.
- Khi nhận diện thành công, HRM-AI gửi kết quả về hệ thống quản lý để ghi nhận check-in / check-out.

## API mong đợi
- GET /api/face-data/manifest: lấy manifest dataset
- POST /api/face-data/recognize: nhận diện và trả về kết quả
