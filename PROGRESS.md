# Tiến độ phát triển

**Mốc đối chiếu ngày 12/12/2026** · [main sau PR #22](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/commit/debafb0e8f76a282ac54d16c30dbddd05df3a947)

**Mục 21 · Gia đình, tình bạn, ký ức và hội thoại động** đang chờ duyệt trên [nhánh codex/resident-memories](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pulls?q=is%3Apr+head%3Acodex%2Fresident-memories). Sau khi GitHub xác nhận hợp nhất, chuyển sang [mục 22 · Đại tu kinh tế, tài nguyên và chuỗi sản xuất](ROADMAP.md).

[PR #15](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/15) là bản chơi thử gộp 24 nhóm. Đã hợp nhất sáu PR riêng cho các mục 15–20. [PR #21](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/21) chỉ bổ sung tài liệu bàn giao.

| Mục | PR đã hợp nhất | Phạm vi đã đưa vào main | Điểm cần nhớ |
|---|---|---|---|
| 15 | [#16](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/16) | Tái sử dụng nền khi kéo bản đồ, điều chỉnh độ nét theo tải. | Dùng [phép đo bản đồ](tools/map-benchmark.mjs) để so cùng máy. Thời gian vẽ không phải FPS trên máy thật. |
| 16 | [#17](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/17) | Sổ lưu làng, mốc tự động, xuất và khôi phục. | Dữ liệu lưu cục bộ. Xem [quy trình khôi phục](README.md#lưu-và-khôi-phục-làng). |
| 17 | [#18](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/18) | Tìm đường, nhường nhau, theo chân và giãn khoảng cách công trình đầu game. | Giữ bố cục bản lưu cũ. [Ảnh đối chiếu](docs/loi-di-lang.jpg). |
| 18 | [#19](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/19) | Bóng sát chân, đèn, phản chiếu, thời tiết và ánh sáng theo giờ. | [Cùng cảnh ở ba thời điểm](docs/anh-sang-18.jpg). Chưa kiểm tra trực tiếp trên iOS và Android. |
| 19 | [#20](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/20) | [Kết quả ca](docs/ca-lam-viec.jpg) và ba bước sản xuất cho tám loại cơ sở. | Chỉ xem lại ca gần nhất trong phiên ở làng hiện tại. Đã thử vườn và trường trên Chromium mô phỏng, sáu loại khác có kiểm thử hàm vẽ. |
| 20 | [#22](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pull/22) | Lịch sinh hoạt, giờ nghỉ, phản ứng khi sân bị chặn và xem buổi khi theo chân. | [Ảnh sinh hoạt](docs/sinh-hoat-cu-dan.jpg). Giờ xem thử không đổi tiến trình. |

## Mục 21 trên nhánh chờ duyệt

- Chọn **Cư dân → Mầm → Cùng gieo rau**. Đóng bảng, tải lại rồi gặp Mầm. Mầm nhớ luống rau vừa gieo và vẫn đưa ra lời nhờ hiện tại. Chọn **Giấy** trong Gia đình hoặc **Tía Tô** trong Bạn cùng làm để nghe họ kể lại. Chỉ Mầm được tính một lần giúp. [Ảnh trong game](docs/ky-niem-cu-dan.jpg).
- Sau một phút, mở lại lời nhờ của Mầm, **Thu rau vào kho** rồi chọn **Hôm nay cần gì? → Tặng 1 giỏ rau**. Mở **Kỷ niệm gần đây** để kiểm tra số giỏ thực thu. Sau ba lần giúp hoặc tặng, cư dân trở thành bạn thân và kể một bí mật theo nghề. Có thể kết bạn chỉ bằng cách giúp việc.
- Cùng nhà được tính là gia đình. Người khác nhà làm tại cùng một công trình là bạn cùng làm. Danh sách dựa trên cư dân đang có đường đi. Người trùng tên có số phân biệt. Tên của người có kỷ niệm được giữ khi đổi nghề.
- Tám việc qua lời nhờ gồm gieo, thu hoạch, mở ca, góp dự án, đổi hàng, giao học liệu, soạn học liệu và góp chuyến chung. Mỗi người giữ tổng số lần giúp, số lần tặng và tối đa ba kỷ niệm gần nhất theo từng hành tinh. Bản lưu cũ giữ số lần tặng, không suy đoán những việc trước đây. Việc làm qua bảng kinh tế không gán cho cá nhân. Xem lại và trò chuyện không cấp thêm hàng hay lượt.

### Kiểm thử mục 21

- Node.js 22.24.0 chạy `npm test` đạt 117/117, gồm [10 bài mới](checks/resident-memory.test.js). Mốc trên main là 107/107. Đã kiểm tra dữ liệu hỏng, khôi phục, thao tác cũ từ thẻ khác, người trùng tên, đổi nghề, hết lượt, thiếu hàng và tách ký ức giữa các làng. Đã chạy `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux, mô phỏng 390 × 844 và 768 × 1024 bằng chuột, bàn phím và cảm ứng. Thử gieo, chờ rau lớn, thu hoạch, tặng quà, nhấn lặp, hai thẻ, tải lại, hỏi người thân, bạn cùng làm, nghe bí mật, theo chân, đóng bảng, mở ca và xem kết quả. Thử thêm bản lưu cũ có ba lần tặng ở 390 × 844, gieo rau rồi tải lại ngoại tuyến.
- Chưa thử trên iOS hoặc Android thật hay với học sinh. Các lời nhờ ngoài gieo, thu hoạch và giao hàng trong ca được kiểm tra bằng mã.

## Mục 20 đã hợp nhất

- Chọn **Cư dân → Mầm → Theo chân Mầm → Xem buổi**. [Ảnh trong game](docs/sinh-hoat-cu-dan.jpg) lần lượt cho thấy Mầm làm buổi sáng, ăn trưa ở sân chung, ăn ở nhà khi sân bị chặn và ngủ buổi tối. Chọn **Giờ làng** hoặc dừng theo dõi để trở về giờ trước khi xem thử.
- Cư dân nghỉ lệch giờ theo từng người, công việc và độ dài đường đi. Khi trời xấu, người định ra sân chơi sẽ về uống trà. Họ tìm đường vòng hoặc sân khác nếu có. Nếu không đến được sân, họ ăn hoặc chơi tại nhà. Sau giờ nghỉ, họ trở lại chỗ làm.
- Lịch dựa trên đồng hồ làng. Khi tải lại hoặc bật giảm chuyển động, cư dân hiện ở đích của hoạt động hiện tại. Game không lưu từng bước chân. Cơm hộp là minh họa, không tiêu hao hàng, mở ca hay phát thưởng. Giữ nguyên quy tắc nghề nghiệp, giao dịch, quan hệ và định dạng bản lưu.

### Kiểm thử mục 20

- Node.js 22.24.0 chạy `npm test` đạt 107/107, gồm [8 bài mới](checks/resident-routines.test.js) về giờ ăn, đường vòng, sân bị chặn và mở lại, thời tiết, chờ lâu, giảm chuyển động, bản lưu cũ và so sánh 12 với 40 khung hình/giây. Mốc trước mục 20 là 99/99. Đã chạy `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 mô phỏng 390 × 844 và 768 × 1024 trên Linux. Đã thử chuột, bàn phím, cảm ứng, kéo, thu phóng, chọn ô, theo chân, đổi buổi, trò chuyện, đóng bảng, giảm chuyển động và sân bị chặn. Dữ liệu lưu giữ nguyên sau khi xem ở hai thẻ và tải lại. Đã theo dõi trọn lượt đi ăn và trở về trên màn hình 390 × 844 có chuyển động.
- Chưa thử trên thiết bị iOS, Android thật hoặc với học sinh. Chưa đánh giá chơi lâu ở làng đông trên thiết bị yếu.

## Cách cập nhật trong PR tiếp theo

1. Kiểm tra PR trước đã hợp nhất hay còn chờ, ghi liên kết và phạm vi thực tế. Nếu tài liệu cũ hơn GitHub, sửa chênh lệch trong cùng PR.
2. Ghi mục đang thực hiện, nhánh, thay đổi người chơi nhìn thấy, lệnh và kết quả kiểm thử, điều chưa thử. Khi chưa có số PR, dùng tên nhánh để tra cứu.
3. Ghi mục kế tiếp dưới điều kiện PR hiện tại đã hợp nhất. Cập nhật đầu trang để phiên mới đọc được ngay. Không tự đánh dấu đã hợp nhất trên nhánh tính năng.
