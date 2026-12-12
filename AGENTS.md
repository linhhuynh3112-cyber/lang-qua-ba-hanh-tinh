# Làng Trạng

Mã nguồn chạy trực tiếp trong dist/. Chạy thử bằng python3 -m http.server 8000 --directory dist và chạy npm test trước khi gửi thay đổi. Dùng Node.js 22.
Mỗi tác vụ dùng một nhánh riêng từ main. Mở pull request ghi rõ phạm vi, cách thử, ảnh màn hình khi sửa giao diện. Người phụ trách duyệt và hợp nhất.
Giữ luật Toán → vàng, Tiếng Việt → năng lượng, Tiếng Anh → ngoại giao. Kho dùng chung giữa các hành tinh. Kiểm tra tương thích bản lưu cũ và tránh trao thưởng lặp.
Khi sửa bản đồ, kiểm tra cả chuột, bàn phím và cảm ứng, ở 390×844 và 768×1024. Ghi rõ môi trường chưa thử.

## Tiếp tục dự án qua nhiều phiên

Đọc [Bàn giao](HANDOFF.md), [Tiến độ](PROGRESS.md), [Lộ trình](ROADMAP.md) và [Thiết kế game](GAME_DESIGN.md) trước khi sửa. Đối chiếu với nhánh `main` và các PR đang mở trên GitHub.

Với [Mục 39–46](ROADMAP.md#ke-hoach-39-46), đọc thêm [tiêu chuẩn chất lượng](QUALITY_STANDARDS.md), xem [tranh định hướng và ảnh game](GAME_DESIGN.md#san-lang) và mở phiếu của đúng mục trong bảng lộ trình. Phiên mới phải có thể làm việc chỉ từ kho mã.

- Chọn mục đầu tiên chưa hợp nhất theo [bảng tiến độ](PROGRESS.md#tien-do-39-46) sau khi xác minh GitHub. Nếu đã có PR đang mở cho mục đó, xem phản hồi và CI, tiếp tục trong cùng PR khi cần sửa. Không nhảy sang mục kế tiếp khi đang chờ duyệt.
- So sánh cùng cảnh trước và sau, tự duyệt từng tiêu chí bằng [phiếu nghiệm thu](QUALITY_STANDARDS.md#phieu-duyet). Sửa lỗi trong phạm vi và kiểm thử lại. Không hạ tiêu chí, dùng tranh ý tưởng làm bằng chứng chạy game hoặc ghi nhận thử nghiệm chưa diễn ra.

- Khi người phụ trách nhắn “Làm tiếp”, thực hiện một mục kế tiếp theo thứ tự lộ trình. Mỗi mục có một PR riêng để người phụ trách duyệt và tự hợp nhất. Dừng sau khi báo kết quả PR. Sau mục cuối, tổng kết và chờ kế hoạch mới.
- Dùng tiêu đề “Mục N · Tên thay đổi”. Số PR do GitHub cấp độc lập với số mục. PR bảo trì hoặc tài liệu không làm tăng số mục.
- Cập nhật [PROGRESS.md](PROGRESS.md) trong cùng PR, ghi phạm vi, kiểm thử, hạn chế và việc kế tiếp. Chỉ ghi đã hợp nhất khi GitHub xác nhận.
- Khi thay đổi nội dung chạy trong `dist/`, đồng bộ danh sách ngoại tuyến theo [hướng dẫn kiểm thử](HANDOFF.md#kiem-thu).
