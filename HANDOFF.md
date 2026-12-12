# Bắt đầu phiên phát triển mới

[Kho mã](https://github.com/linhhuynh3112-cyber/lang-trang) · [Game trên GitHub Pages](https://linhhuynh3112-cyber.github.io/lang-trang/) · [PR đang mở](https://github.com/linhhuynh3112-cyber/lang-trang/pulls) · [GitHub Actions](https://github.com/linhhuynh3112-cyber/lang-trang/actions)

## Câu lệnh có thể dán vào phiên mới

> Tiếp tục phát triển Làng Trạng tại https://github.com/linhhuynh3112-cyber/lang-trang. Đọc AGENTS.md trên main mới nhất và làm theo toàn bộ tài liệu được dẫn, gồm QUALITY_STANDARDS.md và phiếu chi tiết trong ROADMAP.md. Đối chiếu GitHub. Làm trọn một mục kế tiếp, kiểm thử và tự duyệt từng tiêu chí, cập nhật PROGRESS.md, mở một PR riêng cho tôi duyệt. Không tự merge. Nếu đã có PR cho mục đó, kiểm tra và xử lý trên PR hiện tại.

Nếu muốn chỉ định mục, thay “một mục kế tiếp” bằng “Mục 39 · Sân làng bên suối” hoặc tên tương ứng trong [bảng 39–46](ROADMAP.md#ke-hoach-39-46). Khi có phản hồi, dùng “Tiếp tục Mục N trên PR hiện tại, xử lý các tiêu chí chưa đạt và kiểm thử lại. Không tự merge.”

## Chọn đúng việc

1. Đọc [quy tắc](AGENTS.md), [tiến độ](PROGRESS.md), [lộ trình](ROADMAP.md) và [thiết kế](GAME_DESIGN.md). Với giai đoạn 39–46, đọc [chuẩn chung](QUALITY_STANDARDS.md) và xem [cảnh mẫu](GAME_DESIGN.md#san-lang). Xem thêm [CLAUDE.md](CLAUDE.md) khi phối hợp trên cùng kho.
2. Kiểm tra `git status --short`, `git fetch origin main` và `git log --first-parent -10 --oneline origin/main`. Đối chiếu tiêu đề, mô tả và kết quả hợp nhất trên GitHub. Với bản sao nông, xem danh sách PR đã hợp nhất để bù lịch sử thiếu.
3. Nếu PR trước còn mở, kiểm tra phản hồi và CI. Báo phần còn chờ duyệt, tránh mở PR trùng hoặc phát triển chồng lên thay đổi chưa hợp nhất. Nếu PR đóng mà chưa hợp nhất, xác minh phần nào thực sự đã có trong main.
4. Khi PR trước đã hợp nhất, chọn mục kế tiếp theo số trong lộ trình. Tạo nhánh từ `origin/main`. Ví dụ cho Mục 39 dùng `git switch -c codex/39-san-lang origin/main` trong thư mục làm việc sạch. Giữ nguyên mọi thay đổi đang có của người khác.
5. Mở phiếu `docs/39-46/N.md` theo [lộ trình](ROADMAP.md#ke-hoach-39-46). Phiếu đầu tiên là [39 · Sân làng bên suối](docs/39-46/39.md). PR #41 là bảo trì biểu tượng, khác Mục 41 về ánh sáng. Nếu đã hết 46, báo kết quả và phần chưa thử, không tự khởi động một hạng mục mới.
6. Đọc mã và kiểm thử hiện có. Ghi rõ phần bản thử đã làm được, khoảng trống cần xử lý và tình huống người chơi dùng để nghiệm thu.

<a id="kiem-thu"></a>
## Kiểm thử

Chạy từ thư mục gốc với Node.js 22 và Python 3. Game chạy trực tiếp từ [dist](dist/). Không cần bước biên dịch cho bản web hiện tại.

```sh
node --version
npm test
python3 -m http.server 8000 --directory dist
```

Mở [bản chạy cục bộ](http://localhost:8000/) khi máy chủ đang chạy. Dùng hồ sơ thử riêng cho các phép thử khôi phục hoặc thay làng. Nếu sửa tệp chạy trong dist, chạy `node checks/offline.mjs` để tạo lại danh sách ngoại tuyến, kiểm tra thay đổi rồi chạy các lệnh sau trong cửa sổ lệnh khác.

```sh
node checks/offline.mjs --check
npm test
git diff --check
git diff --cached --check
git status --short
```

| Khi thay đổi | Thử thêm |
|---|---|
| Bản đồ và cư dân | Chuột, bàn phím, cảm ứng ở 390 × 844 và 768 × 1024. Kéo, thu phóng, chọn ô, theo chân, đổi giờ, giảm chuyển động. Xem [kiểm thử đường đi](checks/resident-routes.test.js). |
| Kinh tế, học tập và bản lưu | Làng mới và cũ, thiếu hàng hoặc hết lượt, nhấn lặp, mở hai thẻ, tải lại và khôi phục. So sánh ví, kho và tiến độ trước sau. |
| Giao diện | Chụp màn hình từ bản chạy thực tế. Kiểm tra nút đóng, quay lại, chữ tiếng Việt, vùng chạm và lỗi console. Phân biệt mô phỏng với thiết bị thật. |
| Hiệu năng | Ghi cùng cảnh, mức zoom, thiết bị, trình duyệt và cách đo trước sau. Xem [hướng dẫn đầu tệp benchmark](tools/map-benchmark.mjs). |

## Bàn giao lại sau mỗi mục

- Điền [phiếu duyệt từng tiêu chí](QUALITY_STANDARDS.md#phieu-duyet) vào PR. So ảnh trước và sau, trả lời câu hỏi cuối phiếu thực hiện. Nếu chưa đạt, sửa trong cùng nhánh và thử lại.
- Ở [bảng tiến độ](PROGRESS.md#tien-do-39-46), cập nhật hàng đúng số mục với nhánh, trạng thái và bằng chứng. Ghi mã PR khi đã có. Trong phiên sau, xác nhận việc hợp nhất trên GitHub rồi mới chuyển hàng đó sang “Đã hợp nhất”.

- Cập nhật [tiến độ](PROGRESS.md) trong cùng nhánh. Kiểm tra danh sách tệp, loại trừ dữ liệu cá nhân, bản lưu thử và tệp tạm.
- Mở một PR vào main. Ghi số mục, thay đổi người chơi thấy, cách thử, ảnh nếu sửa giao diện, kết quả tự động và môi trường chưa thử. Kiểm tra CI rồi gửi người phụ trách liên kết PR. Không tự hợp nhất.
- [Quy trình xuất bản](.github/workflows/test.yml) chạy kiểm thử trên PR. Khi thay đổi vào main, kiểm tra tiếp bước đóng gói dist và triển khai Pages. Nếu trang còn cũ, đối chiếu commit đã triển khai, trạng thái Actions và bộ nhớ đệm ngoại tuyến trước khi kết luận. Sao lưu làng trước mọi thao tác xóa dữ liệu trang.
- Dừng sau một PR. Khi nhận “Làm tiếp”, quay lại bước kiểm tra GitHub.
