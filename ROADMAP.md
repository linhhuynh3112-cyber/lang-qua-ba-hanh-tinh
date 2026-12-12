# Lộ trình nâng cấp Làng Trạng

<a id="ke-hoach-39-46"></a>
## Mục 39–46 · Từ sân làng đến bữa cơm

Hoàn thiện một cảnh chơi trên Trái Đất. Trẻ nhìn thấy Mầm cần giúp, tự cân xe, giao rau và thấy thay đổi trong làng. Thử lại bằng bộ giỏ khác để kiểm tra khả năng vận dụng. Mục 39–43 đặt nền mỹ thuật và điều khiển. Mục 44–46 hoàn thiện bài học.

**Cách chọn việc.** Xem [tiến độ và PR](PROGRESS.md#tien-do-39-46), đọc [bàn giao](HANDOFF.md), [hình ảnh định hướng](GAME_DESIGN.md#san-lang) và [tiêu chuẩn chất lượng](QUALITY_STANDARDS.md). Mở liên kết ở cột đầu của đúng một mục. Mỗi phiếu có ảnh gốc, phạm vi, tệp gợi ý, kịch bản thử, tiêu chí và bằng chứng.

| Mục và phiếu thực hiện | Sau mục | Ưu tiên | Điều người chơi phải thấy hoặc làm được |
|---|---|---|---|
| [39 · Sân làng bên suối](docs/39-46/39.md) | 38 | P0 | Từ góc mở đầu, mắt đi theo lối đất đến bếp rồi ra bờ suối. Sân vẫn rộng để trẻ nhận ra đường đi và chỗ có thể xây. |
| [40 · Ba công trình dễ nhận ra](docs/39-46/40.md) | 39 | P0 | Trẻ phân biệt nơi trú, nơi lấy quả và nơi nghe kể chuyện nhờ dáng mái, lối vào và vật dụng, kể cả khi tắt tên công trình. |
| [41 · Ánh sáng và chất liệu](docs/39-46/41.md) | 40 | P0 | Mặt người dễ đọc dưới nón, gỗ khác cỏ, mép nước có chiều sâu. Đến tối, bếp lửa dẫn mắt về sân và lối đi vẫn rõ. |
| [42 · Mầm biết kể chuyện](docs/39-46/42.md) | 41 | P0 | Tắt lời thoại và âm thanh, người xem vẫn nhận ra Mầm vừa đánh rơi thứ gì, đang tìm và muốn được giúp. |
| [43 · Máy quay và nút điều khiển](docs/39-46/43.md) | 42 | P0 | Trẻ chạm đúng người, thấy vật cần thao tác và có thể quay lại chính xác vị trí trước khi trò chuyện. |
| [44 · Xếp giỏ lên xe 3D](docs/39-46/44.md) | 43 | P0 | Trẻ biết bên nào nặng hơn trước khi đọc lời giải, tự sửa mà không mất đồ và đưa chiếc xe đã cân bằng đến bước lên đường. |
| [45 · Từ chiếc xe đến bữa cơm](docs/39-46/45.md) | 44 | P1 | Trẻ nhìn thấy chuyến rau đến tay Vừng, nhận ra món mình chọn và tìm lại việc đã hẹn sau khi mở game lần sau. |
| [46 · Bộ giỏ mới và lần tự làm](docs/39-46/46.md) | 45 | P1 | Trẻ thử một bộ số mới, dự đoán rồi tự kiểm tra. Người lớn phân biệt được lần tự làm, tự sửa và lần cần gợi ý. |

Thực hiện tuần tự theo số mục. P0 và P1 biểu thị trọng tâm. PR tài liệu, bảo trì và số do GitHub cấp không thay đổi thứ tự này.

- Sau Mục 43, đối chiếu [độ mượt trên máy thật](QUALITY_STANDARDS.md#thiet-bi).
- Sau Mục 46, đối chiếu [khả năng tự làm](QUALITY_STANDARDS.md#quan-sat). Nếu trẻ còn lạc hướng hoặc chỉ nhớ chỗ đặt giỏ, ưu tiên sửa cảnh đầu. Chỉ đề xuất mở rộng sang vườn, bếp bánh, các thời kỳ và hai hành tinh còn lại sau khi đánh giá kết quả. Giai đoạn này kết thúc ở 46.

## Lưu trữ · Mục 15–38 đã hợp nhất

Tên và thứ tự dưới đây theo đề xuất ban đầu. Cột cuối là gợi ý kiểm chứng khi triển khai, không phải kết quả đã nghiệm thu. Nhiều cơ chế đã có bản thử trong [PR #15](https://github.com/linhhuynh3112-cyber/lang-trang/pull/15). Hãy kiểm tra phần đã có trước khi bổ sung.

| Mục | Nội dung | Ưu tiên | Cách kiểm chứng đề xuất |
|---|---|---|---|
| 15 | Kiểm toán game, sửa lỗi và đo hiệu năng | P0 | So sánh cùng cảnh khi đứng yên, kéo và thu phóng trên hai cỡ màn hình. |
| 16 | Lưu trữ, sao lưu, phiên bản và bảo vệ tiến trình | P0 | Khôi phục đúng làng và câu đang làm, từ chối tệp hỏng mà vẫn giữ bản hiện tại. |
| 17 | Di chuyển, va chạm, chiều sâu và tìm đường | P0 | Theo chân cư dân qua ngã rẽ, cầu và công trình. Kiểm tra cả làng cũ và làng mới. |
| 18 | Ánh sáng, nước, địa hình và cây cối | P0 | So sánh cùng bờ sông sáng, trưa, chiều và đêm. Quan sát hướng bóng, mặt nước và khả năng đọc biểu tượng. |
| 19 | Mô hình công trình và hoạt ảnh sản xuất | P0 | Đối chiếu hàng của từng cơ sở với kho cuối ca, xem lại mà không đổi lượt hoặc hàng. |
| 20 | AI cư dân, lịch sinh hoạt và nhu cầu cá nhân | P0 | Theo một người trong ngày, thấy lý do đổi hoạt động và phản ứng khi nơi đến bị chặn. |
| 21 | Gia đình, tình bạn, ký ức và hội thoại động | P1 | Sau lần giúp đỡ, gặp lại đúng người và đối chiếu lời thoại với việc đã làm. |
| 22 | Đại tu kinh tế, tài nguyên và chuỗi sản xuất | P0 | Mô phỏng làng mới và làng lâu năm, kiểm tra chi phí, nguồn cung và cách thoát khi thiếu hàng. |
| 23 | Kho hàng, vận chuyển, giao thương và cung cầu | P1 | Theo một lô hàng khi thiếu chỗ, đổi tuyến hoặc tải lại. Đối soát lượng hàng chung. |
| 24 | Mở rộng 12 thời kỳ và cây công nghệ | P1 | Xem trước điều kiện, lợi ích và thay đổi trong làng ở từng mốc. Chuyển bản lưu cũ an toàn. |
| 25 | Quy hoạch, di chuyển, xoay và trang trí công trình | P1 | Thử đặt, hủy và di chuyển cạnh sông. Kiểm tra lối vào, đường đi và vùng chạm. |
| 26 | Khám phá bản đồ, động vật và hệ sinh thái | P1 | Tìm dấu vết theo địa hình, quay lại địa điểm và kiểm tra trạng thái khám phá. |
| 27 | Cốt truyện “Bí mật của ba hạt giống” | P1 | Theo dấu manh mối qua ba hành tinh, tiếp tục giữa chừng và nhận kết quả một lần. |
| 28 | Tích hợp kiến thức vào tình huống chơi | P0 | Trẻ dùng kiến thức để quyết định trong làng và thấy hệ quả trên bản đồ. |
| 29 | Học tập thích ứng và ôn tập thông minh | P1 | Thử chuỗi đúng, sai và dùng gợi ý. Kiểm tra mức khó và bài ôn theo kỹ năng. |
| 30 | Lễ hội và sự kiện theo mùa | P1 | Thử trước và sau đổi mùa, tham gia lại, bỏ lỡ rồi quay lại. |
| 31 | Nội thất và hoạt động bên trong công trình | P1 | Vào phòng, thao tác và trở ra đúng vị trí. Đối chiếu trạng thái trong và ngoài nhà. |
| 32 | Nâng cấp Mặt Trăng, Sao Hỏa và giao thương vũ trụ | P1 | Kiểm tra khác biệt từng nơi và chuyển hàng hai chiều mà không nhân đôi kho. |
| 33 | Thiết kế lại UI/UX toàn diện | P0 | Hoàn thành một việc từ bản đồ bằng cảm ứng và bàn phím, kể cả khi bàn phím ảo mở. |
| 34 | Âm nhạc và âm thanh môi trường | P1 | Đổi cảnh, tắt âm, chuyển thẻ và mở lại. Kiểm tra âm thanh không phát chồng. |
| 35 | Hệ thống phụ huynh và báo cáo | P1 | Đối chiếu báo cáo với các lần làm bài, sửa sai và dùng gợi ý. |
| 36 | PWA và chơi ngoại tuyến | P1 | Mở lại khi mất mạng, chơi, rồi cập nhật phiên bản khi có mạng mà vẫn giữ làng. |
| 37 | Chuyển đổi hệ thống đồ họa 3D | P2 | Đối chiếu cảnh mẫu với Canvas 2D về tốc độ, độ rõ, vùng chạm và thiết bị yếu. |
| 38 | Kiểm thử dài hạn, cân bằng và hoàn thiện | P0 | Chạy nhiều phiên qua các thời kỳ, kiểm tra tài nguyên, tiến trình, hồi quy và giới hạn còn lại. |

### Ghi chú lịch sử khi chuẩn bị mục 20

Hiện đã có đường đi, hoạt động nghề nghiệp, gặp gỡ và lời thoại. Điểm cần làm rõ là **vì sao một cư dân chọn việc này vào lúc này**. Gợi ý bắt đầu bằng một ngày của người làm vườn. Khi đến bữa, cho người chơi thấy người đó đi đâu, khi nào quay lại làm và chuyện gì xảy ra nếu không có lối tới sân chung.

- Đọc `makeResidents`, `poseAt`, `pedestrianFrame` trong [residents.js](dist/residents.js), `chooseActivity` và `meetNeighbours` trong [resident-life.js](dist/resident-life.js).
- Đối chiếu giờ trong [climate.js](dist/climate.js), cách vẽ và theo chân trong [scene.js](dist/scene.js), hội thoại trong [villagers.js](dist/villagers.js) và hành động theo thời kỳ trong [period-life.js](dist/period-life.js).
- Thử hai cư dân có nhu cầu khác nhau cùng thời điểm. Kiểm tra khi thiếu đường, đổi giờ, giảm chuyển động và tải lại. Đổi tốc độ vẽ không được làm thay đổi số lần nhận thưởng.
- Để quan hệ lâu dài và ký ức cho mục 21. Những thay đổi lớn về nguồn hàng, giá hoặc chi phí thuộc mục 22–23.
