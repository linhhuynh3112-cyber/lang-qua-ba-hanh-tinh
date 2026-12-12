# Thiết kế Làng Trạng

Trẻ lớp 4 vào vai thị trưởng. Mục tiêu thiết kế là để trẻ thấy mình vừa giúp ai, quyết định đó làm thay đổi điều gì trong làng và còn việc gì đáng quay lại vào ngày mai. Thế giới gồm Trái Đất, Mặt Trăng và Sao Hỏa.

## Một vòng chơi

1. Nhận lời nhờ từ cư dân hoặc nhìn thấy một nhu cầu trên bản đồ.
2. Chọn cách giải quyết. Chẳng hạn, mở bữa cơm ở sân chung hoặc dành học liệu để nâng trường.
3. Luyện kỹ năng cần thiết, nhận tài nguyên và chọn cách sử dụng.
4. Xem thay đổi trên công trình, đường đi, hành động của người dân hoặc trong kho. Để người chơi hiểu điều kiện của bước tiếp theo.

Ví dụ đã chơi được ở làng khởi đầu trên Trái Đất, địa hình thung lũng, chủng tộc Người, hạt giống 82 và kho trống. Khi giao hai phần ăn ở ca đầu, làng sản xuất hai giỏ thực phẩm và năm bộ học liệu. Kho còn năm bộ học liệu. Chạm **Xem lại** ở Lều kể chuyện để xem làm thẻ gỗ. Đây là kết quả của cấu hình mẫu, không phải sản lượng cố định của mọi làng.

## Quy tắc cần giữ

| Hệ thống | Hành vi cần bảo toàn | Nơi đối chiếu |
|---|---|---|
| Học tập | Toán → vàng, Tiếng Việt → năng lượng, Tiếng Anh → điểm ngoại giao. Gợi ý dẫn qua bước nhỏ trước khi xem bài mẫu. Gắn thao tác với đúng câu, kể cả khi tải lại. | [Câu hỏi](dist/questions.js), [bài đang làm và thưởng](dist/store.js) |
| Kinh tế | Ví và kho hàng dùng chung giữa các hành tinh. Làng dùng lượt đầu và lượt từ các câu đúng. Cơ sở có lối đi đóng góp vào ca. Giao mặt hàng đã chọn và giữ phần còn lại. | [Dự báo và mở ca](dist/village-economy.js), [thưởng](dist/reward-bonus.js) |
| Sản xuất | Tách sản lượng từng cơ sở khỏi thưởng chung. Xem lại chỉ minh họa kết quả đã ghi nhận. Không cộng hàng khi vẽ, chuyển bước hoặc mở lại bảng. | [Hoạt cảnh](dist/production.js), [kiểm thử](checks/production.test.js) |
| Cư dân | Đường đi, hướng mặt, đạo cụ, lời nói và trạng thái công việc phải nhất quán. Giữ lối đi thoáng và khoảng cách làng khởi đầu. | [Di chuyển](dist/residents.js), [hoạt động](dist/resident-life.js), [hội thoại](dist/villagers.js) |
| Tiến trình | Bản lưu cũ phải tiếp tục được. Kiểm tra tải lại, hai thẻ trình duyệt và thao tác lặp trước khi thay đổi dữ liệu hoặc trao thưởng. | [Kiểm tra dữ liệu](dist/store.js), [lịch sử](dist/save-history.js), [ghi giao dịch](dist/app.js) |

## Thời kỳ và bản sắc

Ba cách đếm cùng tồn tại trong mã ở mốc bàn giao.

- Bốn cấp phát triển kỹ thuật của làng dùng `state.era` từ 0 đến 3. Ba [dự án](dist/town-projects.js) nối các cấp này.
- Tám thời kỳ nền trong [human-history.js](dist/human-history.js) dùng `periodIndex` cho kiến trúc, văn hóa, kinh tế và hoạt động.
- [inventions.js](dist/inventions.js) xen thêm bốn mốc phát minh để tạo dòng thời gian 12 mốc. `epoch` trả về tên mốc mở gần nhất.

Khi triển khai mục 24, kiểm tra nơi dùng từng chỉ số. Tên mới trên dòng thời gian chưa có nghĩa mọi mốc đều có bộ kiến trúc, trang phục và hành vi riêng. Mục tiêu là nhìn vào làng có thể nhận ra thời kỳ qua cả công trình, công việc, vật liệu và lời thoại.

## Cảm giác chơi hướng tới

- Mỗi lần quay lại có một việc dễ hiểu và có ích. Ưu tiên lời hẹn, vụ mùa và dự án còn dang dở. Tránh tạo áp lực mất tiến độ vì trẻ nghỉ chơi.
- Bản đồ làng mình và làng bạn dùng WebGL với góc nhìn nghiêng, xoay theo bốn hướng. Dựng cảnh quanh vị trí đang xem. Tọa độ ô, lối đi, lịch cư dân và quy tắc đặt đồ trong phòng dùng chung với bản 2D dự phòng. Kiểm tra lớp trước sau, bóng sát chân, mặt nước, độ rõ ban đêm và vùng chạm. Thử cả khi phóng gần và thu xa.
- Giữ chữ và dấu chỉ dẫn ở lớp 2D để dễ đọc. Người được theo chân cần nhìn thấy rõ cả khi đi khuất sau mái nhà. Sa bàn cho xoay và nghiêng tự do trong phạm vi 11 × 11 ô.
- Dùng tiếng Việt ngắn, cụ thể. Thay lời nhắc chung chung bằng hành động có đích, chẳng hạn “Mang hai giỏ rau đến sân chung”. Hỗ trợ trẻ muốn xem từng bước và giảm chuyển động.
- Đánh giá bằng việc trẻ có thể tự hoàn thành và kể lại kết quả. Chỉ ghi nhận quan sát thực tế khi đã có người chơi thử.
