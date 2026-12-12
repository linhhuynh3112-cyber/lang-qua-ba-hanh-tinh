# Làng Trạng

Bản web chơi đơn. Người chơi chọn hành tinh, địa hình, chủng tộc và thị trưởng. Tiến trình gồm ba môn học, tài nguyên dùng chung, xây dựng, nâng cấp, 12 mốc phát triển qua bốn cấp kỹ thuật và định cư trên cả ba hành tinh.

## Phát triển tiếp qua từng phiên

Đọc [quy tắc](AGENTS.md) và [hướng dẫn bàn giao](HANDOFF.md). Xem [kế hoạch Mục 39–46](ROADMAP.md#ke-hoach-39-46), [tiến độ](PROGRESS.md#tien-do-39-46), [tranh định hướng](GAME_DESIGN.md#san-lang) và [chuẩn nghiệm thu](QUALITY_STANDARDS.md). Mỗi mục có một phiếu chi tiết và một PR riêng để người phụ trách duyệt.

## Chạy và kiểm tra

Yêu cầu Node.js có hỗ trợ `node --test` và Python 3 nếu cần chạy máy chủ tĩnh.

```sh
npm test
python3 -m http.server 4173 --directory dist
```

Mở `http://localhost:4173/`. Thư mục `dist` có thể được triển khai bằng máy chủ tĩnh và không cần cài gói JavaScript bên ngoài.

## Hoàn thành Bữa cơm đầu làng

Trong **Xây dựng → Sinh hoạt & kinh tế**, mở ca đầu để giao phần ăn. Mỗi câu đúng thêm một lượt mở ca. Khi em quay lại, xem dòng **Còn lại** trong bảng dự báo. Chẳng hạn, [giao 4 bộ sách](docs/goi-y-ca-390.jpg) giúp em giữ lại thực phẩm. Em có thể đổi mặt hàng hoặc chọn **Chỉ giao 1** trước khi mở ca. Kéo xuống dự án **Bữa cơm đầu làng** và bấm **Góp** để chuyển đủ 6 giỏ, có thể góp nhiều lần.

Vào **Làng em → Phát triển làng** để xem tiến độ. Em cần hoàn thành tổng cộng 30 bài và vận dụng ít nhất hai kỹ năng ở mỗi môn. Khi luyện luân phiên, game xen kẽ kỹ năng mới với bài đến hạn. Em vẫn có thể chọn bài trong **Lịch ôn của em** hoặc tự chọn kỹ năng. Khi đủ điều kiện, làng chuyển sang [Thời công nghiệp](docs/du-an-dau-768.jpg).

## Cài Làng Trạng và chơi ngoại tuyến

Mở [Làng Trạng](https://linhhuynh3112-cyber.github.io/lang-trang/) khi có mạng. Tên cũ là Làng Qua Ba Hành Tinh. Nếu từng chơi ở đường dẫn cũ, hãy mở địa chỉ mới trên cùng trình duyệt và hồ sơ để dùng lại làng đã lưu. Cần tải bộ ngoại tuyến cho đường dẫn mới. Nếu biểu tượng cũ mở sai địa chỉ, hãy sao lưu làng trước khi thay biểu tượng.

1. Trên màn hình bắt đầu hoặc trong **Cài đặt**, mở **Chơi ngoại tuyến**. Chờ dòng **Sẵn sàng chơi khi mất mạng**. Lần đầu cần tải khoảng 15 MB. Nếu chưa tải đủ, kiểm tra mạng và chỗ trống rồi chọn **Thử tải lại**.
2. Có thể chơi ngay trong trình duyệt. Nếu muốn có biểu tượng riêng, chọn **Cài Làng Trạng** khi có nút này hoặc dùng trình đơn cài đặt của trình duyệt. Trên iPhone và iPad, mở Safari rồi chọn **Chia sẻ → Thêm vào Màn hình chính**. Trình duyệt và ứng dụng đã cài có thể lưu dữ liệu riêng. Tải bản sao từ **Sổ lưu làng** trước khi đổi và kiểm tra lại trạng thái ngoại tuyến trong ứng dụng.
3. Khi kết nối trở lại, game kiểm tra cập nhật. Có thể chọn **Kiểm tra cập nhật** để thử ngay. Khi thấy **Đã tải bản mới**, hoàn tất thao tác đang làm, đóng mọi thẻ và cửa sổ game rồi mở lại. Nội dung vừa gõ nhưng chưa gửi không được lưu. Nếu tải lỗi, vẫn có thể chơi bản đã tải đủ.

Trình duyệt có thể thu hồi bộ nhớ đệm. Không xóa dữ liệu trang để cập nhật game. Xem phần [sao lưu](#lưu-và-khôi-phục-làng) để giữ riêng một bản làng.

## Chơi trên bản đồ 3D

Làng mở thẳng ở [chế độ 3D](docs/lang-3d.jpg) khi máy hỗ trợ WebGL. Kéo để đi quanh làng, chụm hai ngón để thu nhỏ, tách để phóng to. Nút mũi tên tròn ở cạnh bản đồ xoay một phần tư vòng quanh tâm hiện tại. Trên máy tính, chọn bản đồ rồi nhấn **Q** hoặc **E** để xoay. Phím mũi tên đi theo hướng đang nhìn. **Enter** chọn ô giữa.

Chạm mái nhà rồi chọn **Vào trong**. Kéo ngang trong [phòng](docs/phong-3d.jpg) hoặc dùng phím trái, phải để nhìn quanh. Thử làm cờ, đèn hoặc bồn hoa. Bấm **Đặt ngoài cửa** để giữ lại món đã làm. Có thể [theo chân cư dân](docs/theo-chan-3d.jpg) và đổi buổi để xem họ làm việc hay nghỉ ngơi. Vào **Nhiệm vụ → Hội làng và nhật ký → Hội làng** để thăm và xoay làng bạn.

Nếu máy thiếu WebGL hoặc mất kết nối với bộ xử lý đồ họa, game dùng bản đồ 2D và hình minh họa trong phòng. Vào **Cài đặt → Độ mượt bản đồ** để xem chế độ đang dùng. Chọn **Tiết kiệm** để giữ 2D hoặc **Ưu tiên độ nét** để thử lại 3D. Các chế độ dùng chung bản lưu.

## Ngắm làng trên sa bàn 3D

Vào **Làng em → Sa bàn 3D** để xem 11 × 11 ô quanh ô đang chọn hoặc giữa bản đồ. Kéo ngang để xoay, kéo dọc để nghiêng. Chụm hoặc tách hai ngón, lăn chuột hoặc dùng nút − và + để thu phóng. Chạm vào mái nhà hoặc chọn tên trong **Tìm công trình trong làng** rồi bấm **Đến ô này** để trở về đúng nơi trên bản đồ. Chạm số phần trăm để trở lại góc nhìn và ô ban đầu.

Dùng Tab tới mô hình, nhấn Q hoặc E để xoay, phím mũi tên để chọn ô, − và + để thu phóng, Home để xem lại từ đầu, Enter để đến ô và Escape để đóng. Máy không hỗ trợ WebGL sẽ tự dùng Canvas 2D. Nếu máy chậm, chọn **Cài đặt → Độ mượt bản đồ → Tiết kiệm** trước khi mở sa bàn. Cả hai chế độ đều dùng được khi chơi ngoại tuyến.

## Nội dung

Câu hỏi và lời giải được biên soạn mới. Thông tin nguồn theo kỹ năng nằm ở `dist/questions.js`. Các bản PDF và đề thi mẫu không được đóng gói với game.

| Môn | Dữ liệu tham chiếu | Nội dung đã triển khai |
|---|---|---|
| Toán lớp 4 | Kết nối tri thức với cuộc sống, tập 1, chủ đề 1–7. Tập 2, chủ đề 8–13. | 18 dạng, gồm số tự nhiên, tổng và hiệu, đo lường, góc, số liệu và phân số. |
| Tiếng Việt lớp 4 | Kết nối tri thức với cuộc sống, tập 1, các mục Luyện từ và câu và Viết. Tập 2, các mục Luyện từ và câu và Đọc. | 16 dạng, gồm từ loại, thành phần câu, trạng ngữ, dấu câu, nhân hóa, đọc hiểu và câu chủ đề. |
| Tiếng Anh | [Cambridge English A1 Movers preparation](https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/movers/preparation/) và [Handbook for Teachers](https://www.cambridgeenglish.org/Images/handbook-for-teachers-pre-a1-starters-a1-movers-and-a2-flyers.pdf#page=51). | 11 dạng từ vựng và ngữ pháp, gồm định nghĩa, các thì, so sánh, lượng từ, động từ khuyết thiếu và trình tự. |

Mỗi mẫu sinh câu có tham số, bốn lựa chọn, một đáp án, gợi ý, lời giải và mã kỹ năng. Câu hỏi đang làm được tạo lại từ mã của bản lưu. Có thể bổ sung mẫu hợp lệ trong `dist/questions.js` và chạy lại kiểm thử.

## Cấu trúc

- `dist/world.js` xác định địa hình, công trình, tài nguyên, thời kỳ, các hành tinh và nhiệm vụ.
- `dist/questions.js` cung cấp cấu hình môn học và bộ sinh câu hỏi.
- `dist/scene.js` vẽ bản đồ phối cảnh nghiêng và mô phỏng lượt đi của cư dân.
- `dist/store.js` kiểm tra bản lưu, phục hồi câu hỏi và cấp phần thưởng.
- `dist/app.js` và `dist/style.css` triển khai luồng người chơi và bố cục thích ứng.
- `checks/game.test.js` kiểm tra câu hỏi, thế giới, kho, tiến trình và khôi phục.

## Phạm vi bản này

Đây là bản web riêng tư dùng để chơi thử. Tiến trình lưu trên trình duyệt và có thể tải bản sao ở Cài đặt. Bản này chưa có tài khoản hoặc dịch vụ đồng bộ, cổng phụ huynh thương mại, bộ SDK quảng cáo, thanh toán, thuê bao, ứng dụng iOS hoặc Android. Ngân hàng câu hỏi đã kiểm thử về cấu trúc, chưa qua nghiệm thu độc lập của giáo viên. Ngưỡng tiến triển và giá trong game là thông số khởi tạo.

Tài sản hình minh họa được tạo riêng cho game. Bản đồ, công trình, cư dân và phòng dùng mô hình khối 3D dựng bằng WebGL. Chữ, biểu tượng, đường chỉ dẫn, một số hiệu ứng thời tiết và các bảng minh họa vẫn hiển thị bằng 2D.

## Lưu và khôi phục làng

Mở **Cài đặt → Sổ lưu làng** hoặc chọn **Sổ lưu làng · Khôi phục** ở màn hình bắt đầu. Có thể xem ngày giờ, hành tinh, số bài, số công trình, tài nguyên và trạng thái bài đang làm trước khi khôi phục.

- Bản đang chơi và lượt trước nằm trong localStorage. Mỗi lần ghi thành công, game cố giữ lại lượt hợp lệ ngay trước đó.
- IndexedDB giữ tối đa 6 mốc tự động, 3 mốc người chơi tự đặt tên và 3 bản trước khi thay làng. Mỗi khoảng 10 phút có thay đổi giữ lần lưu gần nhất của mỗi làng. Mốc thủ công chỉ bị xóa khi người chơi chọn xóa hoặc khi trình duyệt mất dữ liệu.
- Nếu không ghi được lịch sử trước khi thay làng, game thử ghi và đọc lại ô dự phòng. Nếu cả hai cách đều thất bại, thao tác thay làng sẽ dừng.
- Khi đổi máy hoặc trước khi xóa dữ liệu trang, dùng **Tải bản hiện tại**. Trên máy mới chọn **Mở tệp từ máy**. Tệp JSON tối đa 12 MB. Mã kiểm tra giúp phát hiện hỏng dữ liệu, không xác nhận nguồn gốc của tệp. Tệp cũ dùng schema 1 vẫn đọc được.
- Khi hai cửa sổ cùng mở, game dùng Web Locks nếu trình duyệt hỗ trợ và đối chiếu bản đang lưu trước khi ghi. Nếu game báo làng đã thay đổi, hãy tải lại trang và chọn lại mốc.

Lịch sử chỉ nằm trên trình duyệt đang dùng. Dữ liệu có thể mất khi xóa dữ liệu trang hoặc đóng phiên riêng tư. Hãy giữ một tệp riêng cho mỗi làng quan trọng.
