# Bắt đầu phiên phát triển mới

[Kho mã](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh) · [Game trên GitHub Pages](https://linhhuynh3112-cyber.github.io/lang-qua-ba-hanh-tinh/) · [PR đang mở](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/pulls) · [GitHub Actions](https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh/actions)

## Câu lệnh có thể dán vào phiên mới

> Tiếp tục phát triển Làng Qua Ba Hành Tinh tại https://github.com/linhhuynh3112-cyber/lang-qua-ba-hanh-tinh. Đọc AGENTS.md, HANDOFF.md, PROGRESS.md, ROADMAP.md và GAME_DESIGN.md trên nhánh main mới nhất. Đối chiếu trạng thái PR với GitHub. Làm hoàn chỉnh đúng một mục kế tiếp, cập nhật tiến độ, kiểm thử và mở một PR để tôi duyệt. Không tự merge. Nếu đã có PR cho mục đó thì kiểm tra PR hiện có để tránh làm trùng.

## Chọn đúng việc

1. Đọc [quy tắc](AGENTS.md), [tiến độ](PROGRESS.md), [lộ trình](ROADMAP.md) và [thiết kế](GAME_DESIGN.md). Xem thêm [CLAUDE.md](CLAUDE.md) khi phối hợp trên cùng kho.
2. Kiểm tra `git status --short`, `git fetch origin main` và `git log --first-parent -10 --oneline origin/main`. Đối chiếu tiêu đề, mô tả và kết quả hợp nhất trên GitHub. Với bản sao nông, xem danh sách PR đã hợp nhất để bù lịch sử thiếu.
3. Nếu PR trước còn mở, kiểm tra phản hồi và CI. Báo phần còn chờ duyệt, tránh mở PR trùng hoặc phát triển chồng lên thay đổi chưa hợp nhất. Nếu PR đóng mà chưa hợp nhất, xác minh phần nào thực sự đã có trong main.
4. Khi PR trước đã hợp nhất, chọn mục kế tiếp theo số trong lộ trình. Tạo nhánh từ `origin/main`. Ví dụ cho mục 20 dùng `git switch -c codex/resident-routines origin/main` trong thư mục làm việc sạch. Giữ nguyên mọi thay đổi đang có của người khác.
5. Đọc mã và kiểm thử hiện có. Ghi rõ phần bản thử đã làm được, khoảng trống cần xử lý và tình huống người chơi dùng để nghiệm thu.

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

- Cập nhật [tiến độ](PROGRESS.md) trong cùng nhánh. Kiểm tra danh sách tệp, loại trừ dữ liệu cá nhân, bản lưu thử và tệp tạm.
- Mở một PR vào main. Ghi số mục, thay đổi người chơi thấy, cách thử, ảnh nếu sửa giao diện, kết quả tự động và môi trường chưa thử. Kiểm tra CI rồi gửi người phụ trách liên kết PR. Không tự hợp nhất.
- [Quy trình xuất bản](.github/workflows/test.yml) chạy kiểm thử trên PR. Khi thay đổi vào main, kiểm tra tiếp bước đóng gói dist và triển khai Pages. Nếu trang còn cũ, đối chiếu commit đã triển khai, trạng thái Actions và bộ nhớ đệm ngoại tuyến trước khi kết luận. Sao lưu làng trước mọi thao tác xóa dữ liệu trang.
- Dừng sau một PR. Khi nhận “Làm tiếp”, quay lại bước kiểm tra GitHub.
