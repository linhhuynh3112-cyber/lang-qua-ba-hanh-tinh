# Làng Qua Ba Hành Tinh

Bản web chơi đơn. Người chơi chọn hành tinh, địa hình, chủng tộc và thị trưởng. Tiến trình gồm ba môn học, tài nguyên dùng chung, xây dựng, nâng cấp, bốn thời kỳ và định cư trên cả ba hành tinh.

## Chạy và kiểm tra

Yêu cầu Node.js có hỗ trợ `node --test` và Python 3 nếu cần chạy máy chủ tĩnh.

```sh
npm test
python3 -m http.server 4173 --directory dist
```

Mở `http://localhost:4173/`. Thư mục `dist` có thể được triển khai bằng máy chủ tĩnh và không cần cài gói JavaScript bên ngoài.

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

Tài sản hình minh họa được tạo riêng cho game. Cơ chế dựng cảnh chạy bằng Canvas 2D phối cảnh nghiêng, với đồ họa lập trình và hình công trình tích hợp.
