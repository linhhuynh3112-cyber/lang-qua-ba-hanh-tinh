# Tiến độ phát triển

**Mốc đối chiếu ngày 12/12/2026** · [main sau PR #20](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/commit/2a819319aa0c7428e40310ef8886bfff06a05368)

**Tiếp theo là [mục 20 · AI cư dân, lịch sinh hoạt và nhu cầu cá nhân](ROADMAP.md#chuẩn-bị-mục-20).** Kiểm tra lại [PR đang mở](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pulls) và lịch sử main trước khi bắt đầu.

[PR #15](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/15) là bản chơi thử gộp 24 nhóm. Sau đó người phụ trách chọn làm sâu từng mục, mỗi lần một PR. Đã hợp nhất năm PR riêng cho các mục 15–19. Mục 20–38 chưa có PR riêng tại mốc này. PR tài liệu bàn giao không tính là mục 20.

| Mục | PR đã hợp nhất | Phạm vi đã đưa vào main | Điểm cần nhớ |
|---|---|---|---|
| 15 | [#16](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/16) | Tái sử dụng nền khi kéo bản đồ, điều chỉnh độ nét theo tải. | Dùng [phép đo bản đồ](tools/map-benchmark.mjs) để so cùng máy. Thời gian vẽ không phải FPS trên máy thật. |
| 16 | [#17](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/17) | Sổ lưu làng, mốc tự động, xuất và khôi phục. | Dữ liệu lưu cục bộ. Xem [quy trình khôi phục](README.md#lưu-và-khôi-phục-làng). |
| 17 | [#18](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/18) | Tìm đường, nhường nhau, theo chân và giãn khoảng cách công trình đầu game. | Giữ bố cục bản lưu cũ. [Ảnh đối chiếu](docs/loi-di-lang.jpg). |
| 18 | [#19](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/19) | Bóng sát chân, đèn, phản chiếu, thời tiết và ánh sáng theo giờ. | [Cùng cảnh ở ba thời điểm](docs/anh-sang-18.jpg). Chưa kiểm tra trực tiếp trên iOS và Android. |
| 19 | [#20](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/20) | [Kết quả ca](docs/ca-lam-viec.jpg) và ba bước sản xuất cho tám loại cơ sở. | Chỉ xem lại ca gần nhất trong phiên ở làng hiện tại. Đã thử vườn và trường trên Chromium mô phỏng, sáu loại khác có kiểm thử hàm vẽ. |

## Mốc kiểm thử

Tại commit trên, Node.js 22 chạy thành công 99/99 bài kiểm thử và kiểm tra danh sách ngoại tuyến. Đây là mốc so sánh. Số bài sẽ tăng khi có chức năng mới. Chưa có kết luận từ chơi dài hạn trên thiết bị thật hoặc quan sát trẻ. [Đánh giá bản 31](DANH-GIA-31.md) là ước lượng nội bộ.

## Cách cập nhật trong PR tiếp theo

1. Kiểm tra PR trước đã hợp nhất hay còn chờ, ghi liên kết và phạm vi thực tế. Nếu tài liệu cũ hơn GitHub, sửa chênh lệch trong cùng PR.
2. Ghi mục đang thực hiện, nhánh, thay đổi người chơi nhìn thấy, lệnh và kết quả kiểm thử, điều chưa thử. Khi chưa có số PR, dùng tên nhánh để tra cứu.
3. Ghi mục kế tiếp dưới điều kiện PR hiện tại đã hợp nhất. Cập nhật đầu trang để phiên mới đọc được ngay. Không tự đánh dấu đã hợp nhất trên nhánh tính năng.
