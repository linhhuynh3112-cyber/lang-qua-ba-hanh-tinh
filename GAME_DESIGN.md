# Thiết kế Làng Trạng

Trẻ lớp 4 vào vai thị trưởng. Mục tiêu thiết kế là để trẻ thấy mình vừa giúp ai, quyết định đó làm thay đổi điều gì trong làng và còn việc gì đáng quay lại vào ngày mai. Thế giới gồm Trái Đất, Mặt Trăng và Sao Hỏa.

<a id="san-lang"></a>
## Sân làng bên suối · Hướng mỹ thuật cho Mục 39–46

| Bản chơi tại [609f8da](https://github.com/linhhuynh3112-cyber/lang-trang/commit/609f8da176ec6092da2cb0b14ddb8a880814e7b5) | Tranh ý tưởng tạo bằng AI từ ảnh game |
|---|---|
| [<img src="docs/39-46/lang-goc.jpg" width="210" alt="Bản đồ làng Người, Trái Đất, thung lũng, hạt giống 82 ở mức 106%">](docs/39-46/lang-goc.jpg) | [<img src="docs/39-46/dinh-huong.jpg" width="304" alt="Mầm, giỏ cà rốt và trâu con ở sân có bếp lửa, ba mái lều và suối">](docs/39-46/dinh-huong.jpg) |

Tranh bên phải mô tả chất liệu, bố cục và cảm xúc mong muốn. Chưa triển khai cảnh này. Hãy mở ảnh gốc khi cần nhìn chi tiết. Cảnh cuối phải chạy trong game, xoay được, chọn đúng ô và thể hiện các thay đổi do trẻ tạo ra. Trâu con trong tranh là gợi ý tạo hình, ngoài phạm vi tám mục. Từng [phiếu thực hiện](ROADMAP.md#ke-hoach-39-46) quy định phần cần làm.

### Làng Việt thu nhỏ, làm bằng tay

- **Bố cục.** Giữ sân rộng. Sắp các mảng lớn để ánh mắt đi từ lối đất đến vòng bếp và bờ suối. Dành màu cam nổi bật cho củ cà rốt ở lúc Mầm cần giúp. Để khoảng trống quanh nhân vật và ô có thể xây. Hạn chế chi tiết chuyển động ở rìa.
- **Kiến trúc.** Mái lá có lớp, cột có chân, chiếu và giỏ có cách đan dễ nhận ra. Lều trú khép, giàn hái quả mở, chỗ kể chuyện hướng ra bếp. Đối chiếu vật liệu, trang phục và đồ dùng với thời kỳ Săn bắt – hái lượm. Giữ dấu hiệu nhận diện khi thu xa.
- **Ánh sáng.** Nắng ấm, bóng mát, chân người và đồ vật bám đất. Nước nông sáng sát bờ. Mắt còn đọc được dưới vành nón, tay còn rõ khi đứng bên bếp đêm. Kiểm tra cả lúc xoay và lúc dừng.
- **Diễn xuất.** Mầm ôm giỏ, ngoái nhìn củ cà rốt, chỉ tay rồi chờ. Vừng đón hàng bên bếp. Cử chỉ, âm thanh và vị trí đồ vật cùng nói lên một sự việc. Tắt âm hoặc giảm chuyển động vẫn hiểu việc cần làm.
- **Giao diện.** Giữ ngôn ngữ tạo hình xuyên suốt bản đồ và nhiệm vụ. Khi trẻ thao tác với vật thể, ưu tiên cảnh 3D, lời ngắn và một hành động chính. Bảng quản lý, sổ lưu và báo cáo cần chỗ đọc riêng. Giữ phương án 2D dự phòng.

### Một bài học xuyên suốt

1. **Nhìn thấy nhu cầu.** Mầm đánh rơi cà rốt. Trẻ tự tìm và chạm vào Mầm hoặc củ cà rốt. Máy quay dành khoảng trống cho hai khay xe.
2. **Đoán, thử và tự sửa.** Hai khay cách trục bằng nhau. Một bên 1 kg, bên kia 2 + 3 kg. Xe nghiêng về bên nặng. Chuyển giỏ 2 kg sang bên nhẹ thì hai bên đều 3 kg. Thử đảo bên. Để hành động giải thích kết quả trước lời gợi ý.
3. **Thấy hệ quả.** Đẩy xe qua cầu hoặc men bờ suối. Vừng nhận rau, món trẻ chọn xuất hiện. Khi quay lại, trẻ nhận ra việc sửa giỏ hoặc làm bàn đã hẹn. Bảo toàn phần thưởng đã ghi.
4. **Vận dụng.** Đổi bộ giỏ và thứ tự. Ở làng mẫu, thử lại với 4, 6 và 10 kg. Mời trẻ giải thích vì sao một giỏ có thể cân hai giỏ. Tách dự đoán, tự sửa và dùng gợi ý trong quan sát.

Xem [tiêu chuẩn kiểm chứng](QUALITY_STANDARDS.md) và [tiến độ hiện tại](PROGRESS.md#tien-do-39-46). Luật sản xuất, cấp kỹ thuật và tiến trình dưới đây vẫn áp dụng.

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

Khi đổi tạo hình, kiểm tra nơi dùng từng chỉ số. Tên mới trên dòng thời gian chưa có nghĩa mọi mốc đều có bộ kiến trúc, trang phục và hành vi riêng. Mục tiêu là nhìn vào làng có thể nhận ra thời kỳ qua cả công trình, công việc, vật liệu và lời thoại.

## Cảm giác chơi hướng tới

- Mỗi lần quay lại có một việc dễ hiểu và có ích. Ưu tiên lời hẹn, vụ mùa và dự án còn dang dở. Tránh tạo áp lực mất tiến độ vì trẻ nghỉ chơi.
- Bản đồ làng mình và làng bạn dùng WebGL với góc nhìn nghiêng, xoay theo bốn hướng. Dựng cảnh quanh vị trí đang xem. Tọa độ ô, lối đi, lịch cư dân và quy tắc đặt đồ trong phòng dùng chung với bản 2D dự phòng. Kiểm tra lớp trước sau, bóng sát chân, mặt nước, độ rõ ban đêm và vùng chạm. Thử cả khi phóng gần và thu xa.
- Giữ chữ và dấu chỉ dẫn ở lớp 2D để dễ đọc. Người được theo chân cần nhìn thấy rõ cả khi đi khuất sau mái nhà. Sa bàn cho xoay và nghiêng tự do trong phạm vi 11 × 11 ô.
- Dùng tiếng Việt ngắn, cụ thể. Thay lời nhắc chung chung bằng hành động có đích, chẳng hạn “Mang hai giỏ rau đến sân chung”. Hỗ trợ trẻ muốn xem từng bước và giảm chuyển động.
- Đánh giá bằng việc trẻ có thể tự hoàn thành và kể lại kết quả. Chỉ ghi nhận quan sát thực tế khi đã có người chơi thử.
