<a id="tien-do-39-46"></a>
# Tiến độ 39–46 · Từ sân làng đến bữa cơm

**Đối chiếu ngày 12/12/2026.** GitHub đã xác nhận [PR #40](https://github.com/linhhuynh3112-cyber/lang-trang/pull/40) cho Mục 38 trên [main](https://github.com/linhhuynh3112-cyber/lang-trang/commit/609f8da176ec6092da2cb0b14ddb8a880814e7b5). [PR #41](https://github.com/linhhuynh3112-cyber/lang-trang/pull/41) bảo trì biểu tượng và [PR #42](https://github.com/linhhuynh3112-cyber/lang-trang/pull/42) bàn giao kế hoạch đã hợp nhất. [PR #43](https://github.com/linhhuynh3112-cyber/lang-trang/pull/43) của Mục 39 đã hợp nhất tại `cbc8dac`, mốc gốc của Mục 40. [PR #44](https://github.com/linhhuynh3112-cyber/lang-trang/pull/44) của Mục 40 đã hợp nhất tại `b0bdfa7`. Xác minh lại [PR hiện tại](https://github.com/linhhuynh3112-cyber/lang-trang/pulls) trước mỗi phiên.

Bắt đầu ở hàng đầu tiên chưa hợp nhất, sau khi đối chiếu [quy trình bàn giao](HANDOFF.md). Nếu mục đó có PR thì xử lý đúng PR hiện có. Cập nhật hàng tương ứng trong mỗi phiên, ghi nhánh hoặc PR, kết quả, bằng chứng, giới hạn và bước kế tiếp trong phần ghi chú bên dưới. Dùng [chuẩn chất lượng](QUALITY_STANDARDS.md) để ghi rõ phần chưa thử.

| Phiếu thực hiện | Trạng thái | Nhánh hoặc PR | Kết quả và giới hạn |
|---|---|---|---|
| [39 · Sân làng bên suối](docs/39-46/39.md) | Đã hợp nhất | [#43](https://github.com/linhhuynh3112-cyber/lang-trang/pull/43) · `codex/39-san-lang` | [So sánh 106%](docs/39-46/san-lang/106.jpg) · 263/263. Chi phí 3D tăng ở màn hình nhỏ. Chưa thử máy thật. |
| [40 · Ba công trình dễ nhận ra](docs/39-46/40.md) | Đã hợp nhất | [#44](https://github.com/linhhuynh3112-cyber/lang-trang/pull/44) · `codex/40-ba-cong-trinh` | [Ba dáng không nhãn](docs/39-46/ba-cong-trinh/khong-nhan.jpg) · [So sánh 270%](docs/39-46/ba-cong-trinh/270.jpg) · 270/270. WebGL tốn thêm thời gian vẽ. Chưa thử máy thật hoặc với trẻ. |
| [41 · Ánh sáng và chất liệu](docs/39-46/41.md) | Chờ duyệt | [#45](https://github.com/linhhuynh3112-cyber/lang-trang/pull/45) · `codex/41-anh-sang-chat-lieu` | [Bốn buổi](docs/39-46/anh-sang/bon-buoi.jpg) · [Ba cặp ảnh cận](docs/39-46/anh-sang/doi-chieu.jpg) · 275/275. Chi phí WebGL tăng. Chưa thử máy thật. |
| [42 · Mầm biết kể chuyện](docs/39-46/42.md) | Chưa triển khai | — | — |
| [43 · Máy quay và nút điều khiển](docs/39-46/43.md) | Chưa triển khai | — | — |
| [44 · Xếp giỏ lên xe 3D](docs/39-46/44.md) | Chưa triển khai | — | — |
| [45 · Từ chiếc xe đến bữa cơm](docs/39-46/45.md) | Chưa triển khai | — | — |
| [46 · Bộ giỏ mới và lần tự làm](docs/39-46/46.md) | Chưa triển khai | — | — |

## Nhật ký giai đoạn 39–46

### Mục 41 · Ánh sáng và chất liệu · [PR #45](https://github.com/linhhuynh3112-cyber/lang-trang/pull/45)

- Nhánh `codex/41-anh-sang-chat-lieu` từ `b0bdfa7`, sau [PR #44](https://github.com/linhhuynh3112-cyber/lang-trang/pull/44). Mã game và ảnh ở [1473bb3](https://github.com/linhhuynh3112-cyber/lang-trang/commit/1473bb38382103fa81d2a6646e3cc721d5717616). Ánh sáng hắt giữ mặt và tay rõ dưới nón. Tách sắc gỗ, lá, đất, vải và nước. Bóng mềm dưới chân, cột, mái và giỏ nằm ngoài phép chọn ô. Bếp và cửa hắt sáng theo khoảng cách và độ cao. Mái chặn quầng sáng. Mặt suối đứng yên ở mép đất, vệt phản chiếu chuyển động trên mặt nước, có gợn quanh chân cầu.
- [Sáng, trưa, chiều, đêm](docs/39-46/anh-sang/bon-buoi.jpg) ở 106%, [từ chiều sang đêm](docs/39-46/anh-sang/chieu-dem.jpg) ở 144%. Mở Cài đặt → Bầu trời trong làng. Đổi buổi xem trước trong 480 ms, giữ lịch tự nhiên, mùa, sinh hoạt và dữ liệu. Giảm chuyển động chuyển ngay, giữ mặt và đường sáng, bỏ nhịp lửa và gợn nhỏ. Tự động bớt chi tiết khi giảm tỉ lệ vẽ, chuyển dần giữa 55 và 98 px mỗi ô.
- Ảnh cắt từ cảnh chạy bằng Chromium 158, Linux, SwiftShader, Playwright Core 1.66.0, 390 × 844, DPR 1, Người · Trái Đất · thung lũng 82, 5,5 giây trên đồng hồ hoạt ảnh. Cùng góc, trái trước và phải sau tại [52% và 144%](docs/39-46/anh-sang/muc-phong.jpg), [106% ngày và đêm](docs/39-46/anh-sang/tam-choi.jpg), [270% mặt Mầm, chân cột và bờ](docs/39-46/anh-sang/doi-chieu.jpg). [Cùng đường về bếp](docs/39-46/anh-sang/duong-ve-bep.jpg) khi Mầm quay về sân. Ở 270% thấy hướng mắt cả hai buổi. Ở 106% thấy đường và dáng quay, mắt chỉ vài điểm ảnh. Khi Mầm đi ngược về giàn, cần xoay để nhìn mặt.
- [Mưa, tuyết, cầu và suối đêm](docs/39-46/anh-sang/thoi-tiet.jpg) · [Bốn hướng ở khu nhiều đèn](docs/39-46/anh-sang/bon-huong.jpg) · [Giảm chuyển động](docs/39-46/anh-sang/giam-chuyen-dong.jpg) ở 78/79%, 139/141%, 270% và hình cuối bật chuyển động ở 270%. Cầu và sáu nhà bổ sung chỉ có trong hồ sơ thử. [lighting-smoke](tools/lighting-smoke.mjs) căn hai khung liên tiếp khi một cửa sáng qua mép trái. Một điểm ảnh có chênh kênh đỏ trên 40/255 sau khi bù dịch chuyển 1 px. `riverside-smoke` không thấy điểm ảnh hở trong 48 khung, thung lũng 82 và cao nguyên 137.
- Node.js 22.24.0, `npm test` đạt 275/275 so với 270/270 trên main. Đạt 14 bài lighting và world-3d cùng [5 bài mới](checks/earth-light.test.js). Đã tạo và kiểm tra lại danh sách ngoại tuyến, kiểm tra diff. `world-smoke` và `offline-smoke` đạt ở 390 × 844 và 768 × 1024. Thử chuột, bàn phím, cảm ứng, kéo, chụm, xoay, chọn, hủy, thoát, theo chân, đổi giờ, mất WebGL về 2D, hai hành tinh khác, làng cũ, hai thẻ, mở lại và cập nhật ngoại tuyến. Thử thêm điều hướng với thời gian chờ 30 giây sau khi quá 6 giây. Ở bản thử tạm của save-recovery, thay nút khảo sát cũ bằng mở câu luyện, thử nhập tệp, khôi phục sau đặt lại, dữ liệu hỏng, chặn ghi từ thẻ cũ và hết chỗ lưu.
- `world-benchmark` chạy nối tiếp khi các kịch bản trình duyệt khác đã dừng, 135%, trung vị 9 lần sau 4 lần làm nóng, đồng bộ đọc điểm ảnh. Đơn vị ms trước → sau. 390 × 844 có WebGL 60,8 → 101,6 và Canvas 2D 172,4 → 201,3. 768 × 1024 có WebGL 93,1 → 183,1 và 2D 288,6 → 302,2. 390 × 844 giả lập CPU chậm 4 lần có WebGL 75,6 → 127,9 và 2D 189,4 → 188,0. [Đo riêng](tools/lighting-benchmark.mjs) ở 390 × 844, 135% ban đêm có cả bếp và suối, xen kẽ các chế độ. Đầy đủ 106,3 ms, bỏ bóng 67,5 ms, bỏ đèn cục bộ 94,4 ms, thay nước bằng màu phẳng 92,4 ms. Phần vẽ 3D tăng chi phí do bóng và xử lý từng chất liệu. Giữ độ phân giải bóng 1024 px. Chênh lệch phụ thuộc cảnh và tải máy.
- Chưa thử iOS hoặc Android thật, chưa đo FPS, nhiệt, pin hay quan sát học sinh. Chờ người phụ trách duyệt. Chỉ chuyển sang [Mục 42 · Mầm biết kể chuyện](docs/39-46/42.md) sau khi GitHub xác nhận đã hợp nhất.

### Mục 40 · Ba công trình dễ nhận ra · [PR #44](https://github.com/linhhuynh3112-cyber/lang-trang/pull/44)

- Nhánh `codex/40-ba-cong-trinh` từ `cbc8dac`, mã game đã thử tại [f08a54d](https://github.com/linhhuynh3112-cyber/lang-trang/commit/f08a54d6f2fcff3b6db01e52d215d649014a39a7). Làng Người trên Trái Đất ở thời Săn bắt – hái lượm dùng ba dáng mới. Lều trú có hai vạt lá dốc sát đất, ba lớp lợp, kèo buộc chéo và cửa thấp. Bãi hái quả có giàn lá thấp, hai bên treo quả, giỏ đan trên sạp. Lều kể chuyện mở ba phía, đỉnh mái lệch, có dấu chân thú, ghế thấp và chiếu trải về sân. Hướng cửa, diện tích, giá, công dụng, tiến trình và đường đi giữ nguyên.
- Tự đánh giá qua ảnh game ở 390 × 844, DPR 1, giảm chuyển động, Xuân sáng nắng, thung lũng 82. Cùng hồ sơ, góc và giờ, trái là bản gốc, phải là bản mới. [52%](docs/39-46/ba-cong-trinh/52.jpg) · [106%](docs/39-46/ba-cong-trinh/106.jpg) · [144%](docs/39-46/ba-cong-trinh/144.jpg) · [Ba cặp ở 270%](docs/39-46/ba-cong-trinh/270.jpg). Ẩn lớp ký hiệu để xem [dáng ở 106%](docs/39-46/ba-cong-trinh/khong-nhan.jpg) và [ảnh đơn sắc](docs/39-46/ba-cong-trinh/don-sac.jpg). Nhìn mái khép, giàn ngang và mái võng lệch để phân biệt. Chưa thử với trẻ.
- [Bốn hướng](docs/39-46/ba-cong-trinh/bon-huong.jpg) tại (−3, 1), (−1, −4), (1, −1). Chọn trúng ô chủ của cả 12 mái bằng chuột hoặc cảm ứng trong cảnh thử. [Giỏ vụ mùa](docs/39-46/ba-cong-trinh/gio-qua.jpg) lần lượt trống, nảy mầm, lớn, ra hoa và có quả. Giỏ quả vàng và quả treo là dấu hiệu nhận diện. Chỉ giỏ mùa vụ phản ánh trạng thái gieo và thu. [Đối chiếu Tiên Hoa và làng Người trung đại](docs/39-46/ba-cong-trinh/doi-chieu.jpg) ở 106% có 0 điểm ảnh khác trên mỗi cặp ảnh gốc PNG.
- [Bản đồ và bảng xây](docs/39-46/ba-cong-trinh/xay-dung.jpg) · [Bản đồ 270% và sa bàn 300% trên màn hình 768 × 1024](docs/39-46/ba-cong-trinh/sa-ban.jpg). Dùng lại mô hình khi đặt thử, đổi hướng và vẽ hình thu nhỏ. Sa bàn cập nhật khi đổi giai đoạn thi công hoặc mùa vụ. Bản 2D vẽ hình chiếu từ mô hình, giữ lớp chỉ báo vụ mùa, hướng cửa và trang trí cũ.
- [Vào phòng, làm cờ, quay ra](docs/39-46/ba-cong-trinh/vao-phong.jpg) · [Xoay thử rồi hủy](docs/39-46/ba-cong-trinh/xoay-cua.jpg) · [Nâng cấp](docs/39-46/ba-cong-trinh/nang-cap.jpg). Trong hồ sơ thử riêng, đặt cờ, đèn, bồn hoa và nâng ba công trình lên cấp 2. Sau khi tải lại ngoại tuyến, ví từ 180/120/20 còn 74/55/8, học liệu từ 5 còn 4, vẫn có 2 thực phẩm, 3 dụng cụ, câu Toán và danh sách thưởng cũ. Trên màn hình hẹp, lời mời sự kiện có thể tạm che cửa. Kéo bản đồ sang phải để chạm cửa hoặc chọn mái. Khi nhóm cư dân đứng trước giàn, chạm mép giỏ bên phải. Giữ nguyên các nút và máy quay cho Mục 43.
- Node.js 22.24.0, `npm test` đạt 270/270 so với 263/263 trên main. Đạt 24 bài model, world-3d và plot-plan cùng [7 bài mới](checks/camp.test.js). Đã tạo và kiểm tra danh sách ngoại tuyến, kiểm tra diff. Chromium 158 trên Linux, Playwright Core 1.62.1 mô phỏng 390 × 844 và 768 × 1024. [camp-smoke](tools/camp-smoke.mjs), world-smoke, model-smoke và offline-smoke đều đạt. Thử chuột, phím, chạm, kéo, chụm, xoay, theo chân, đổi giờ, giảm chuyển động, mất WebGL, hai thẻ và tải lại. Trong hồ sơ tạm, chạy phần khôi phục của save-recovery với thao tác mở rồi đóng câu luyện thay cho nút khảo sát cũ. Thử nhập tệp, khôi phục sau đặt lại hoặc dữ liệu hỏng và chặn ghi từ thẻ cũ.
- `world-benchmark` ở 135%, cùng máy Linux, Chromium 158, SwiftShader, DPR 1. Trung vị 9 lần vẽ sau 4 lần làm nóng, đồng bộ đọc điểm ảnh, ms trước → sau. 390 × 844 có WebGL 53,0 → 56,2 và Canvas 2D 180,4 → 156,3. 768 × 1024 có WebGL 87,8 → 101,5 và 2D 312,9 → 274,3. 390 × 844 mô phỏng CPU chậm 4 lần có WebGL 70,5 → 72,1 và 2D 179,0 → 178,5. Các lớp mái, cột và giỏ làm tăng số mặt phải vẽ. Dưới 98 px mỗi ô, bớt các vòng đan, mối buộc và chia mái thành ít mảng hơn. Số đo có dao động theo tải máy. Chưa đo FPS trên thiết bị thật.
- Đã hợp nhất vào `main` tại `b0bdfa7`. Tiếp theo là [Mục 41 · Ánh sáng và chất liệu](docs/39-46/41.md).

### Mục 39 · Sân làng bên suối · [PR #43](https://github.com/linhhuynh3112-cyber/lang-trang/pull/43)

- Nhánh `codex/39-san-lang` từ `94dcdca`. Ở góc mở đầu, lối đất sáng ở giữa dẫn tới vòng đá và bếp lệch về khoảng trống phía tây sân. Bờ suối có vạt cỏ, rễ, đá và lau theo độ cao lân cận. Cây có tán chính, tán phụ và các khoảng nghỉ. Hạ tán ở đường nhìn tới cầu. Hạt giống quyết định vị trí. Khi kéo hoặc đổi mùa, dùng lại hình học ô còn phù hợp trong khung trước. Giữ lưới, chiều cao logic, luật xây, lối vào, mô hình người, mái nhà, chiếu sáng và dữ liệu làng.
- Ảnh game tại 390 × 844, DPR 1, giảm chuyển động, Người · Trái Đất · thung lũng · hạt giống 82 · Xuân sáng nắng. Trái là bản gốc, phải là bản mới, cùng hồ sơ và góc. [52%](docs/39-46/san-lang/52.jpg) · [106%](docs/39-46/san-lang/106.jpg) · [144%](docs/39-46/san-lang/144.jpg) · [270%](docs/39-46/san-lang/270.jpg) · [Bờ (4, 1) ở 270%](docs/39-46/san-lang/bank.jpg).
- [Chọn ô bờ](docs/39-46/san-lang/chon-bo.jpg) ở bốn hướng. [Kéo rồi xoay](docs/39-46/san-lang/keo-xoay.jpg). Thử nhà ở nước (4, −2), chuyển sang (3, −2), xoay cửa và hủy. Xây cầu (5, 1), tải lại, ví còn 2 vàng, 4 năng lượng và 8 ngoại giao. Dùng hồ sơ thử riêng có nhà (7, 1) để [chọn hai chân (4, 1), (6, 1) và mặt cầu](docs/39-46/san-lang/chan-cau.jpg) rồi [theo Gạo qua cầu](docs/39-46/san-lang/qua-cau.jpg). [Chụm qua ngưỡng chi tiết, cao nguyên 137 và làng cũ](docs/39-46/san-lang/kiem-tra.jpg).
- Node.js 22.24.0, `npm test` đạt 263/263 so với 258/258 trên main. 26 bài theo phiếu và [5 bài mới](checks/riverside.test.js) đều đạt. [Đo khe hở](tools/riverside-smoke.mjs) trên 48 khung hình, hai địa hình, bốn hướng và sáu mức zoom, không có điểm ảnh hở. Đã tạo và kiểm tra danh sách ngoại tuyến, kiểm tra diff.
- Chromium 158 trên Linux, Playwright Core 1.62.1 mô phỏng 390 × 844 và 768 × 1024. Thử chuột, phím, cảm ứng, giảm chuyển động, đổi giờ, mất WebGL về 2D, Mặt Trăng và Sao Hỏa. `world-smoke` và `offline-smoke` đạt, gồm hai thẻ, cập nhật và mở lại khi mất mạng. Kịch bản bổ sung `save-recovery` cũ dừng ở nút Sổ làng đã chuyển vị trí. Đã thử lại nhánh khôi phục trong hồ sơ tạm, dùng việc mở câu luyện thay thao tác khảo sát cũ. Đã kiểm tra nhập tệp, phục hồi sau đặt lại hoặc dữ liệu hỏng và chặn ghi từ thẻ cũ.
- `world-benchmark` ở 135%, SwiftShader, cùng máy, thời gian trung vị 9 lần vẽ sau 4 lần làm nóng, ms trước → sau. 390 × 844 có 3D 46,1 → 58,2 và 2D 156,4 → 162,2. 768 × 1024 có 3D 100,3 → 97,4 và 2D 318,3 → 326,4. 390 × 844 giả lập CPU chậm 4 lần có 3D 58,8 → 74,0 và 2D 175,2 → 196,4. Chi tiết bờ, cây và vạt cỏ tăng chi phí vẽ trên màn hình nhỏ. Số đo đồng bộ đọc điểm ảnh có dao động theo tải máy. Chưa đo FPS trên máy thật, chưa thử iOS, Android hoặc với học sinh.
- Đã hợp nhất vào `main` tại `cbc8dac`. Phiên tiếp theo thực hiện [Mục 40 · Ba công trình dễ nhận ra](docs/39-46/40.md).

**Bàn giao kế hoạch · `codex/ke-hoach-39-46`.** PR tài liệu mở đường cho [Mục 39](docs/39-46/39.md). Bổ sung [lộ trình](ROADMAP.md#ke-hoach-39-46), tám phiếu, [tranh và ảnh gốc](GAME_DESIGN.md#san-lang), quy trình thử và duyệt. Không thay đổi `dist/`, bản lưu hoặc mã game.

- Kiểm tra đường dẫn, ảnh, ba tiêu chí trên từng phiếu, lệnh thử và thứ tự chuyển tiếp. Node.js 22.24.0 trên nhánh từ `609f8da`, `npm test` đạt 257/257. Kiểm tra chỉ mục ngoại tuyến và diff.
- Chạy thử hướng dẫn Mục 39 trên bản gốc. 26/26 kiểm thử liên quan đạt, Chromium mô phỏng 390 × 844 và 768 × 1024 hoàn thành kịch bản 3D. Đã chạy phép đo thời gian vẽ.
- Các ảnh là tư liệu gốc để so sánh. Chưa thực hiện hoặc nghiệm thu Mục 39–46, chưa đo điện thoại thật và chưa thử với học sinh trong đợt này.

---

Phần dưới là nhật ký ở mốc Mục 38, bao gồm kết quả riêng của nhánh biểu tượng Trâu Trạng.

# Tiến độ phát triển

**Mốc đối chiếu ngày 12/12/2026** · [main sau PR #40](https://github.com/linhhuynh3112-cyber/lang-trang/commit/609f8da176ec6092da2cb0b14ddb8a880814e7b5)

Đã hoàn tất [lộ trình 15–38](ROADMAP.md). **Bảo trì · Biểu tượng Trâu Trạng** đang chờ duyệt trên nhánh `codex/trau-trang-icon`.

[PR #15](https://github.com/linhhuynh3112-cyber/lang-trang/pull/15) là bản chơi thử gộp 24 nhóm. Đã hợp nhất 24 PR riêng cho các mục 15–38. [PR #21](https://github.com/linhhuynh3112-cyber/lang-trang/pull/21) chỉ bổ sung tài liệu bàn giao.

| Mục | PR đã hợp nhất | Phạm vi đã đưa vào main | Điểm cần nhớ |
|---|---|---|---|
| 15 | [#16](https://github.com/linhhuynh3112-cyber/lang-trang/pull/16) | Tái sử dụng nền khi kéo bản đồ, điều chỉnh độ nét theo tải. | Dùng [phép đo bản đồ](tools/map-benchmark.mjs) để so cùng máy. Thời gian vẽ không phải FPS trên máy thật. |
| 16 | [#17](https://github.com/linhhuynh3112-cyber/lang-trang/pull/17) | Sổ lưu làng, mốc tự động, xuất và khôi phục. | Dữ liệu lưu cục bộ. Xem [quy trình khôi phục](README.md#lưu-và-khôi-phục-làng). |
| 17 | [#18](https://github.com/linhhuynh3112-cyber/lang-trang/pull/18) | Tìm đường, nhường nhau, theo chân và giãn khoảng cách công trình đầu game. | Giữ bố cục bản lưu cũ. [Ảnh đối chiếu](docs/loi-di-lang.jpg). |
| 18 | [#19](https://github.com/linhhuynh3112-cyber/lang-trang/pull/19) | Bóng sát chân, đèn, phản chiếu, thời tiết và ánh sáng theo giờ. | [Cùng cảnh ở ba thời điểm](docs/anh-sang-18.jpg). Chưa kiểm tra trực tiếp trên iOS và Android. |
| 19 | [#20](https://github.com/linhhuynh3112-cyber/lang-trang/pull/20) | [Kết quả ca](docs/ca-lam-viec.jpg) và ba bước sản xuất cho tám loại cơ sở. | Chỉ xem lại ca gần nhất trong phiên ở làng hiện tại. Đã thử vườn và trường trên Chromium mô phỏng, sáu loại khác có kiểm thử hàm vẽ. |
| 20 | [#22](https://github.com/linhhuynh3112-cyber/lang-trang/pull/22) | Lịch sinh hoạt, giờ nghỉ, phản ứng khi sân bị chặn và xem buổi khi theo chân. | [Ảnh sinh hoạt](docs/sinh-hoat-cu-dan.jpg). Giờ xem thử không đổi tiến trình. |
| 21 | [#23](https://github.com/linhhuynh3112-cyber/lang-trang/pull/23) | Gia đình, bạn cùng làm, ký ức và hội thoại sau khi giúp cư dân. | [Ảnh kỷ niệm](docs/ky-niem-cu-dan.jpg). Chỉ làm qua lời nhờ của cư dân mới ghi công giúp người đó. |
| 22 | [#24](https://github.com/linhhuynh3112-cyber/lang-trang/pull/24) | Dự báo ca, ba công thức, chọn lượng giao và đối soát kết quả theo cơ sở. | [Ảnh ca chế tạo](docs/chuoi-san-xuat.jpg). Hàng chung dùng cho cả ba làng. Bột và bánh ở từng bếp. |
| 23 | [#25](https://github.com/linhhuynh3112-cyber/lang-trang/pull/25) | Xe bánh, sức chứa, đổi tuyến, giao cho trường, chợ hoặc làng khác. | Xe giữ chỗ tại kho gốc. Chỉ thanh toán khi người chơi xác nhận giao. |
| 24 | [#26](https://github.com/linhhuynh3112-cyber/lang-trang/pull/26) | Cây công nghệ 12 mốc, bốn phát minh và thay đổi trong làng. | Giữ tám thời kỳ nền, bốn cấp kỹ thuật và các điều kiện dự án. |
| 25 | [#27](https://github.com/linhhuynh3112-cyber/lang-trang/pull/27) | Xem trước, chuyển, xoay và trang trí công trình. | Công trình đầu làng giữ vị trí. Kiểm tra đường đi và lối vào trước khi xác nhận. |
| 26 | [#28](https://github.com/linhhuynh3112-cyber/lang-trang/pull/28) | Theo dấu, quan sát con vật và ghi sổ tay theo địa hình từng làng. | Giữ thứ tự địa điểm cũ. Quan sát một nơi là đủ để tìm hạt tại làng đó. |
| 27 | [#29](https://github.com/linhhuynh3112-cyber/lang-trang/pull/29) | Tìm manh mối qua ba làng, mở thư của bà Thu và ngắm chậu hoa ba màu. | Một dấu bất kỳ tại mỗi làng là đủ. Kỷ vật không tốn ô xây dựng. |
| 28 | [#30](https://github.com/linhhuynh3112-cyber/lang-trang/pull/30) | Đọc thư của Vy, chia ruy băng và chọn diều cho bạn mới ở từng làng. | Mỗi bước thưởng một lần theo môn, giữ nguyên câu luyện tập đang làm. |
| 29 | [#31](https://github.com/linhhuynh3112-cyber/lang-trang/pull/31) | Tự điều chỉnh độ khó và xếp lịch ôn cho 45 kỹ năng. | Giữ câu đang làm và mức cố định của từng môn. |
| 30 | [#32](https://github.com/linhhuynh3112-cyber/lang-trang/pull/32) | Bốn hội theo mùa của mỗi làng, sổ dấu và góp bánh mời khách. | Đổi mùa không mở lại lượt góp bánh trong ngày. |
| 31 | [#33](https://github.com/linhhuynh3112-cyber/lang-trang/pull/33) | Làm cờ, đèn hoặc bồn hoa trong phòng và đặt ngoài cửa. | Một món cho mỗi công trình. Mẫu chưa đặt chỉ giữ khi đang làm. |
| 32 | [#34](https://github.com/linhhuynh3112-cyber/lang-trang/pull/34) | Cối đá trăng, Lò gương và chuyển bột, bánh hai chiều giữa các bếp. | Tàu giao ngay khi xác nhận. Bánh trên xe giữ chỗ ở bếp gốc. |
| 33 | [#35](https://github.com/linhhuynh3112-cyber/lang-trang/pull/35) | Thanh điều hướng, bảng Làng em, nhập số và điều khiển bằng bàn phím. | Chữ số chưa nộp chỉ giữ khi đang làm bài. |
| 34 | [#36](https://github.com/linhhuynh3112-cyber/lang-trang/pull/36) | Nhạc nền và tiếng môi trường theo cảnh, âm lượng riêng cho bốn kênh. | Cài đặt âm thanh ở từng trình duyệt. Khi mở lại, chạm hoặc nhấn phím để phát nhạc. |
| 35 | [#37](https://github.com/linhhuynh3112-cyber/lang-trang/pull/37) | Báo cáo phụ huynh theo ngày, môn và kỹ năng, nhật ký và in. | Giữ tối đa 300 câu trên máy. |
| 36 | [#38](https://github.com/linhhuynh3112-cyber/lang-trang/pull/38) | Đổi tên thành Làng Trạng, cài ứng dụng, chơi và cập nhật ngoại tuyến. | Chờ báo sẵn sàng ở địa chỉ mới trước khi ngắt mạng. |
| 37 | [#39](https://github.com/linhhuynh3112-cyber/lang-trang/pull/39) | Bản đồ, cư dân, công trình, phòng và sa bàn 3D. | Có chế độ 2D dự phòng. Chưa đo trên điện thoại thật. |
| 38 | [#40](https://github.com/linhhuynh3112-cyber/lang-trang/pull/40) | Cân bằng lịch ôn và gợi ý giao hàng, kiểm thử qua nhiều phiên. | Sáu hành trình mô phỏng. Chưa thử dài hạn với học sinh. |

## Bảo trì · Biểu tượng Trâu Trạng

- Đổi hình ngôi nhà thành Trâu Trạng. Dùng PNG nền kín 180 × 180 cho Màn hình chính iOS, 32 × 32 cho favicon và 192 × 192, 512 × 512 cho ứng dụng web. Dùng tên tệp mới và cập nhật bộ nhớ đệm ngoại tuyến. Giữ nguyên định danh ứng dụng, địa chỉ mở game, luật chơi và bản lưu.
- Node.js 22.24.0, `npm test` đạt 258/258. Kiểm tra kích thước, loại ảnh, liên kết, danh sách ngoại tuyến và diff. Chromium 158 tải lại khi mất mạng và giải mã được cả bốn ảnh đúng kích thước. `node tools/offline-smoke.mjs` đạt ở 390 × 844 và 768 × 1024, gồm cập nhật và mở lại làng.
- Chưa thử ghim trên iPhone, iPad hoặc Android thật. Sau khi hợp nhất, kiểm tra bản Pages trên Safari và so biểu tượng khi ghim mới với bản đã ghim trước đây. Sao lưu làng trước khi thay đổi bản cài cũ.

## Mục 38 đã hợp nhất

### Hai chỗ người chơi có thể mắc kẹt

- **Luyện tập ít câu mỗi ngày.** Khi dùng gợi ý, bài hôm nay lại đến hạn ngày mai. Ở bản trước, nếu mỗi ngày làm một câu mỗi môn và luôn dùng gợi ý, sau 360 câu đúng vẫn chỉ có một kỹ năng đã vận dụng ở mỗi môn. Dự án đầu cần hai. Khi luyện luân phiên, cứ ba câu trong một môn, game dành một câu để mở rộng kỹ năng nếu bài đứng đầu lịch ôn đã được tính cho dự án. Game tìm kỹ năng chưa được tính trong các bài đến hạn trước, rồi mới tìm kỹ năng phù hợp với thời kỳ và chưa có lịch ôn. Các bài đến hạn vẫn nằm trong lịch. Giữ nguyên câu đang làm, lựa chọn kỹ năng, mức bài và khoảng ôn.
- **Mở ca theo lựa chọn có sẵn.** Làng Người trước đây luôn chọn giao hết thực phẩm, nên sau 30 ca thường có 150 bộ học liệu và không còn giỏ nào để góp. Giờ game giữ bữa cơm đầu, sau đó ưu tiên giao phần dư hoặc mặt hàng còn tích lũy được sau ca. Nếu giao tối đa không phù hợp, game thử phương án giao một. Ở Phiên chợ liên làng, game còn xét điều kiện giao hai loại hàng. [Gợi ý giao hàng](docs/goi-y-ca-390.jpg) chỉ chọn trước phương án. Em có thể đổi hoặc đóng bảng. Chỉ **Mở ca** mới giao cho cư dân, **Góp** mới chuyển hàng vào dự án.
- Giữ giá, sản lượng, ngưỡng chuyển thời kỳ, một lượt mỗi câu đúng, thưởng theo môn, kho chung và định dạng bản lưu. Đồng bộ danh sách ngoại tuyến.

### Kết quả qua nhiều phiên

Chạy `node --test checks/campaign.test.js` với Node.js 22.24.0. [Sáu hành trình](checks/campaign.test.js) dùng đồng hồ mô phỏng, mỗi phiên cách nhau 24 giờ. Mỗi làng bắt đầu với ví mặc định, mở ca đầu rồi luyện luân phiên Toán, Tiếng Việt, Tiếng Anh. Riêng làng Quỷ làm bốn câu Toán liên tiếp trước hai môn còn lại. Khi còn thiếu hàng, cứ ba câu đúng lại mở một ca theo gợi ý và góp hàng. Sau dự án đầu, nâng trường, chọn Canh tác và xây xưởng. Lưu và đọc lại sau mỗi phiên. Không cấp sẵn tiền, hàng hoặc thời kỳ.

| Làng khởi đầu | Câu mỗi phiên | Cách làm bài | Số phiên | Câu đúng tích lũy khi hoàn thành ba dự án | Tổng số ca |
|---|---|---|---:|---|---:|
| Người · Trái Đất | Mỗi môn 1 | Luôn dùng gợi ý | 120 | 30, 108, 228 | 18 |
| Tiên Hoa · Mặt Trăng | Mỗi môn 2 | Luôn tự sửa sau khi sai | 60 | 30, 108, 228 | 12 |
| Quỷ · Sao Hỏa | 4 Toán, 1 Tiếng Việt, 1 Tiếng Anh | Xen kẽ tự sửa và gợi ý | 60 | 36, 108, 228 | 18 |
| Thợ Tí Hon · Trái Đất | Mỗi môn 1 | Đúng ngay | 120 | 30, 108, 228 | 18 |
| Dân Rừng · Mặt Trăng | Mỗi môn 3 | Xen kẽ tự sửa và gợi ý | 40 | 30, 108, 228 | 18 |
| Người Thú · Sao Hỏa | Mỗi môn 5 | Đúng ngay | 24 | 30, 108, 228 | 18 |

- **Đối chứng trên main sau #39.** Cùng kịch bản và lựa chọn mặc định, sau 360 câu mỗi làng, năm làng vẫn ở dự án đầu với 0 giỏ và 605 bộ học liệu sau 121 ca. Tiên Hoa mới qua dự án đầu. Người chơi có thể đổi mặt hàng hoặc chọn kỹ năng thủ công để đi tiếp.
- **Sau điều chỉnh.** Cả sáu làng đi qua đủ 12 mốc, lập ba làng theo sáu thứ tự khác nhau và tìm đủ ba hạt. Ở câu 30, làng Quỷ đã vận dụng 6 kỹ năng Toán, 2 Tiếng Việt và 1 Tiếng Anh nên phải luyện thêm. Mỗi kịch bản tiếp tục đến câu 360. Đã kiểm tra chi phí lập làng, xây dựng, nâng trường, thưởng lẻ, từ chối thao tác lặp, lượt, kho, 35 ngày hoạt động gần nhất và giới hạn 300 câu trong báo cáo.
- **Sau khi mở ba làng.** Xay ở Mặt Trăng, chuyển 2 túi bột đến Sao Hỏa, nướng 6 bánh, xếp 2 bánh lên xe rồi tải lại, giao cho trường và góp 1 bánh cho hội. Hai mẻ đặc biệt dùng chung 2 giỏ và 2 kiện dụng cụ. Cuối lượt còn 2 túi bột ở Mặt Trăng và 3 bánh trên Sao Hỏa, ví tăng 10 vàng và 3 điểm ngoại giao. Chuyển hàng và giao bánh không tốn lượt mở ca.

### Kiểm thử mục 38

- Linux, Node.js 22.24.0, `npm test` đạt 257/257, mốc trên main là 248/248. Ngoài sáu hành trình, ba bài kiểm tra lịch ôn và kỹ năng tự chọn, dự báo khi đã góp một phần, hai thẻ và khôi phục giữa câu thứ 301 của làng cũ. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- [Kịch bản trình duyệt](tools/campaign-smoke.mjs) trên Chromium 158 và Playwright Core 1.66.0. Mô phỏng 390 × 844 với làng mới và 768 × 1024 với làng thiếu lịch sử, bật giảm chuyển động ở cỡ lớn. Làng Người ở thung lũng Trái Đất, hạt giống 82. Ngắt mạng, mở lại mỗi ngày trong 10 ngày mô phỏng. Thử chuột, cảm ứng, bàn phím, hai thẻ, đổi hàng, tải lại giữa câu có gợi ý và bấm góp hai lần.
- Mở ca đầu giao 2 phần ăn. Ba ca kế giao 4 bộ sách mỗi ca. Sau ca thứ tư có 7 giỏ và 8 bộ học liệu. Góp 6 giỏ, còn 1 giỏ. Mỗi ngày làm một câu mỗi môn với gợi ý. Cả hai bản đạt [Thời công nghiệp](docs/du-an-dau-768.jpg) sau 30 câu, có 152 vàng, 127 năng lượng và 90 điểm ngoại giao. Chạy lại các kịch bản bản đồ 3D, sa bàn, điều hướng, báo cáo phụ huynh, âm thanh và cập nhật ngoại tuyến.
- **Giới hạn.** 424 phiên và 2.160 câu trên sáu hành trình là mô phỏng bằng mã. Trình duyệt kiểm tra đến hết dự án đầu. Chưa theo dõi học sinh chơi dài ngày, thử trên iOS và Android thật hoặc đo FPS, pin và nhiệt trên máy yếu. Các kịch bản chỉ xây một số công trình, nên số dư sau câu 360 chưa đủ để kết luận giá và tốc độ học phù hợp với mọi người chơi.
- **Sau khi hợp nhất.** Kiểm tra bản triển khai Pages và cập nhật ngoại tuyến từ bản trước. Mục 38 khép lại [lộ trình 15–38](ROADMAP.md). Đề xuất dùng phản hồi chơi thử để chọn ưu tiên tiếp theo.

[Trở về bảng tiến độ Mục 39–46](#tien-do-39-46)

## Mục 37 đã hợp nhất

- [Bản đồ chơi chính](docs/lang-3d.jpg) và làng bạn mặc định dùng WebGL. Từ Trái Đất qua Mặt Trăng đến [Sao Hỏa](docs/sao-hoa-3d.jpg), kéo để khám phá cả làng. Chạm nút xoay hoặc nhấn Q, E để đổi hướng theo góc 90°. Cửa, mũi tên quy hoạch và vùng chọn xoay cùng cảnh. Khi chạm chọn, game so độ sâu của mặt đất, công trình và nhân vật.
- Dựng địa hình, sông, cây, ruộng, cầu và 15 loại công trình theo ô thật. Cư dân có tư thế đi, làm việc, ăn và ngủ. Giữ lịch sinh hoạt, [theo chân](docs/theo-chan-3d.jpg), xe hàng, tiến độ xây, ca sản xuất và tiểu phẩm ở sân chung. Nước và cây chuyển động theo thời gian. Ánh sáng, bóng đổ và đèn đổi theo buổi. Góc nhìn và mô hình chỉ phục vụ hiển thị, không ghi thêm dữ liệu vào làng.
- Từ một công trình, chọn **Vào trong** rồi kéo ngang hoặc dùng phím trái, phải. [Bàn thủ công](docs/phong-3d.jpg) trong 13 loại phòng thay đổi theo từng bước lắp đèn, cờ và bồn hoa. Ra ngoài khi chưa đặt đồ giữ nguyên bản lưu. Giao diện, dấu nhiệm vụ, kính quan sát, một số hiệu ứng và tranh minh họa vẫn là 2D.
- Chọn **Làng em → [Sa bàn 3D](docs/sa-ban-3d.jpg)**. Lối vào cuối Sổ làng vẫn dùng được. Bản cũ vẽ khối bằng Canvas 2D, xoay từng góc vuông. Giờ em có thể kéo để xoay và nghiêng, phóng tới 300%, chọn cả mái nhà rồi bấm **Đến ô này**. Trên bản đồ, em có thể vào nhà hoặc theo chân cư dân như trước.
- Với làng Người ở thung lũng Trái Đất, hạt giống 82, chọn (1, −1) để xem Lều kể chuyện. Bản lưu thiếu lịch sử ở cùng bố cục có [Trường làng](docs/truong-lang-3d.jpg) tại đó. Danh sách cho chọn cả công trình ngoài khung hiện tại. Có thể dùng phím mũi tên, Q, E, +, −, Home, Enter hoặc Escape. Chọn số phần trăm để trở lại ô và góc ban đầu.
- Riêng sa bàn hiển thị 11 × 11 ô và giản lược kiến trúc để dễ tìm công trình. Hai cách vẽ sa bàn dùng chung hình học. Sa bàn chỉ vẽ khi có thay đổi, giảm độ phân giải lúc kéo và trả lại khi thả. Đóng sa bàn nếu thẻ khác cập nhật làng.
- Khi không tạo được WebGL hoặc mất ngữ cảnh, game chuyển về Canvas 2D và minh họa phòng bằng SVG. Chọn **Cài đặt → Độ mượt bản đồ → Tiết kiệm** để dùng 2D. Đã đồng bộ danh sách ngoại tuyến.

### Kiểm thử mục 37

- Linux, Node.js 22.24.0, `npm test` đạt 248/248 so với 233/233 trên main. [Mười bài về thế giới 3D](checks/world-3d.test.js) kiểm tra phép chiếu, vùng chọn, chuyển động, hoạt cảnh, quy hoạch, nội thất và dữ liệu lưu. [Năm bài về sa bàn](checks/model.test.js) kiểm tra ba hành tinh, bốn địa hình, rìa làng mở rộng, 15 loại công trình, góc nhìn, che khuất và bản lưu. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- [Kịch bản bản đồ](tools/world-smoke.mjs) chạy ngoại tuyến trên hai cỡ màn hình. Chạm và nhấp mái trường, xoay bản đồ, đổi hướng trong phòng, lắp ba món, mất WebGL giữa chừng, thử trang trí rồi hủy, kéo, chụm, theo cư dân, đổi giờ, thăm làng bạn và chuyển chế độ vẽ. Kiểm tra tải lại sau khi đặt cờ và xem cả ba hành tinh. Bản lưu trước khi đặt đồ giữ nguyên từng byte. Sau khi đặt, ví, kho, câu đang làm và danh sách thưởng giữ nguyên.
- [Kịch bản sa bàn](tools/model-smoke.mjs) trên Chromium 158 và Playwright Core 1.66.0, mô phỏng 390 × 844 và 768 × 1024, giảm chuyển động ở cỡ lớn. Thử chuột, bàn phím, cảm ứng, kéo, chụm, chọn trường từ bốn phía, vào phòng, theo chân, đổi buổi, quay lại và đóng. Kiểm tra mất WebGL khi phóng 200%, từ chối cấp WebGL, chế độ tiết kiệm, hai thẻ, ba hành tinh và tải lại ngoại tuyến. So khớp chuỗi dữ liệu lưu, gồm câu Toán dở, 28 vàng, 20 năng lượng, 8 điểm ngoại giao và kho chung. Chạy lại [điều hướng](tools/navigation-smoke.mjs), [âm thanh](tools/audio-smoke.mjs) và [cập nhật ngoại tuyến](tools/offline-smoke.mjs).
- [Đo bản đồ chơi](tools/world-benchmark.mjs) cùng cảnh thung lũng, hạt giống địa hình 82, nắng sáng, phóng 135%, một điểm ảnh cho mỗi pixel CSS. So sánh hai cách thể hiện cùng làng. Kéo ngang 13 khung, bỏ bốn khung đầu, lấy trung vị thời gian vẽ và đọc một điểm ảnh mỗi lớp. Kết quả trên Chromium dùng SwiftShader chỉ có ý nghĩa trên máy thử, chưa đo FPS trên điện thoại.

| Bản đồ | CPU mô phỏng | WebGL (ms) | Canvas 2D (ms) |
|---|---|---:|---:|
| 390 × 844 | Bình thường | 38,1 | 128,5 |
| 768 × 1024 | Bình thường | 59,6 | 230,1 |
| 390 × 844 | Chậm 4 lần | 52,3 | 147,9 |

- [So sánh hai cách vẽ sa bàn](tools/model-benchmark.mjs) với cùng hình học, camera và số điểm ảnh ở làng trên, tâm (−2, −2). Mỗi dòng đo 21 góc, bỏ bốn lần đầu rồi lấy trung vị thời gian vẽ và đọc lại một điểm ảnh. Cột cuối đo riêng thời gian tìm ô. Cả 126 lần đều xác định được mái trường.

| Khung vẽ | CPU mô phỏng | Phóng | WebGL (ms) | Canvas 2D (ms) | Tìm ô (ms) |
|---|---|---|---:|---:|---:|
| 376 × 312 | Bình thường | 100% | 5,8 | 5,3 | 0,3 |
| 376 × 312 | Bình thường | 200% | 6,3 | 9,4 | 0,3 |
| 732 × 492 | Bình thường | 100% | 7,6 | 11,3 | 0,4 |
| 732 × 492 | Bình thường | 200% | 12,1 | 23,5 | 0,3 |
| 376 × 312 | Chậm 4 lần | 100% | 7,6 | 23,2 | 1,1 |
| 376 × 312 | Chậm 4 lần | 200% | 8,4 | 42,4 | 0,9 |

- Ở 100%, cả hai cách vẽ giữ vị trí công trình, bản nhẹ có mép răng cưa rõ hơn. Tại góc 45°, tỷ lệ điểm ảnh có ít nhất một kênh màu hoặc độ trong suốt lệch trên 24/255 là 7,29% ở khung nhỏ và 4,78% ở khung lớn, tính trên các điểm có hình. Dùng WebGL qua SwiftShader trên Linux, chưa đo GPU điện thoại. Thời gian trên không gồm tạo hình ban đầu, biên dịch shader hay hiển thị màn hình. Chưa đo FPS, pin và nhiệt trên máy yếu thật, chưa thử iOS, Android hoặc với học sinh. Phép đo sa bàn và bản đồ chơi dùng cảnh khác nhau. Cần đối chiếu trên máy thật.

## Mục 36 đã hợp nhất

- Đổi tên thành **[Làng Trạng](docs/lang-trang.jpg)** ở màn hình đầu, tiêu đề, ứng dụng và bản in của phụ huynh. Kho đã chuyển sang [lang-trang](https://github.com/linhhuynh3112-cyber/lang-trang) trong lúc làm mục 36. Cập nhật đường dẫn Pages trong tài liệu. Giữ khóa lưu cũ, lịch sử, luật thưởng và kho chung.
- Mở **Cài đặt → [Chơi ngoại tuyến](docs/choi-ngoai-tuyen.jpg)** hoặc xem ngay khi bắt đầu. Đợi tín hiệu sẵn sàng, ngắt mạng, đóng rồi mở lại game. Có thể cài bằng nút của trình duyệt nếu được hỗ trợ. Xem [cách cài và sao lưu](README.md#cài-làng-trạng-và-chơi-ngoại-tuyến).
- Mỗi phiên bản có bộ nhớ đệm riêng theo đường dẫn game. Kiểm tra SHA-256 khi tải 461 tệp, kiểm tra danh sách đã lưu trước khi báo sẵn sàng, hỗ trợ tải bù và phát từng đoạn âm thanh ngoại tuyến. Nếu bản mới tải lỗi, giữ bản đang chơi. Khi thấy **[Đã tải bản mới](docs/ban-cap-nhat.jpg)**, hoàn tất thao tác rồi đóng tất cả cửa sổ game và mở lại. Tránh tự tải lại giữa bài. Chữ số chưa gửi vẫn chỉ có trong phiên.
- Sau khi sửa dist, chạy `node checks/offline.mjs` trước `npm test`. Kiểm thử tự động phát hiện cả thay đổi trong mã xử lý ngoại tuyến chưa cập nhật danh sách.

### Kiểm thử mục 36

- Linux, Node.js 22.24.0, `npm test` đạt 233/233 so với 226/226 trên main. [Bảy bài mới](checks/offline.test.js) kiểm tra danh sách, manifest, lỗi cài đặt, dọn đúng phạm vi, tải bù, liên kết có tham số, âm thanh và trạng thái hiển thị. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- [Kịch bản ngoại tuyến](tools/offline-smoke.mjs) trên Chromium 158, Playwright Core 1.66.0 mô phỏng 390 × 844 và 768 × 1024, giảm chuyển động ở cỡ lớn. Dùng chuột, cảm ứng và bàn phím. Thử làng mới và làng cũ thiếu lịch sử ở đường dẫn con như Pages. Mở lại khi mất mạng, làm Toán từ 28 lên 40 vàng, bắt đầu câu thứ hai, mở hai thẻ, trả HTML cũ cho bản mới rồi thử lại với tệp đúng. Đóng cả hai và mở lại ngoại tuyến. Toàn bộ bản lưu khớp, còn 20 năng lượng và 8 ngoại giao. Chạy lại điều hướng, âm thanh và báo cáo phụ huynh.
- Thử riêng bản main sau #37 trên máy chủ cục bộ ở 320 × 568. Ngắt mạng khi bản mới đang tải vẫn mở bản cũ. Đợi tải xong rồi đóng và mở lại ngoại tuyến thấy tên mới, câu Toán và chuỗi dữ liệu lưu giữ nguyên. Thử chuyển từ đường dẫn cũ sang `/lang-trang/` trên cùng máy chủ và cùng hồ sơ trình duyệt, tải lại bộ ngoại tuyến ở địa chỉ mới, mở lại khi ngắt mạng và so khớp bản lưu. Thử tải lần đầu với tệp tiếng Anh sai và tải lại thành công. Chromium không báo lỗi manifest hay điều kiện cài đặt.
- Chưa cài trực tiếp trên iOS, Android hay thử với học sinh. Chưa kiểm tra bản triển khai Pages sau hợp nhất. Trình duyệt có thể thu hồi dữ liệu và ứng dụng đã cài có thể có vùng lưu riêng.

## Mục 35 đã hợp nhất

- Mở **Cài đặt → Góc phụ huynh → [Báo cáo luyện tập](docs/bao-cao-luyen-tap.jpg)**. Chọn hôm nay, 7 ngày hoặc 30 ngày theo lịch máy, xem cả ba môn hoặc chọn từng môn. Mở **Kết quả theo kỹ năng** để xem những lần luyện cùng một kỹ năng. Thử câu hỏi ngắn với con, mở lại bài đang làm hoặc ôn một kỹ năng theo lịch. Khi có bài dở ở môn khác, báo cáo giữ nguyên bài đó.
- Từ làng Người mới, chọn **Luyện tập → Toán**. Làm đúng ngay câu đầu. Chọn **Luyện thêm** sau mỗi câu. Câu hai thử sai rồi tự sửa, câu ba thử sai và dùng gợi ý rồi sửa đúng. Câu bốn chọn gợi ý, làm bước đầu rồi xem lời giải. [Nhật ký từng câu](docs/nhat-ky-tung-cau.jpg) ghi 3 câu đúng, mỗi cách 1 câu, và 1 bài mẫu. Có 2 câu dùng gợi ý, gồm cả bài mẫu. Ví tăng từ 28 lên 65 vàng, vẫn còn 20 năng lượng và 8 điểm ngoại giao.
- Mỗi câu trong Luyện tập có một dòng từ khi thử sai, dùng gợi ý hoặc làm đúng. Thử sai nhiều lần vẫn là một câu. Khi trạng thái đổi, dòng đó chuyển sang ngày cập nhật mới. Đổi bài khi chưa làm xong vẫn giữ dòng đã ghi. Các nhiệm vụ trong làng và biểu đồ hoạt động bảy ngày có phạm vi riêng. Lần gần nhất theo kỹ năng vẫn hiển thị bên dưới kể cả với bản lưu cũ. Không gán ngày cho dữ liệu cũ.
- Bản lưu phiên bản 1 thêm `practiceHistory` và cờ `historyTrimmed` khi đã lược bớt dữ liệu. Giữ tối đa 300 câu chung cho ba môn. Dùng hạt giống và thông tin từng câu để tạo lại đề, không lưu nội dung con nhập. Đề hiển thị có thể thay đổi nếu bộ tạo câu thay đổi về sau. Báo cáo dùng dữ liệu trên máy. **In hoặc lưu PDF** dùng bộ lọc hiện tại, mặc định kèm nhật ký khi có tối đa 20 câu. Với nhiều câu hơn, đánh dấu **In kèm nhật ký** nếu cần xem chi tiết.

### Kiểm thử mục 35

- Linux, Node.js 22.24.0, `npm test` đạt 226/226 so với 218/218 trên main. [8 bài mới](checks/parent-report.test.js) kiểm tra 45 kỹ năng ở hai mức, câu lặp, tự sửa, gợi ý, bài mẫu, đổi ngày và môn, giới hạn lưu, dữ liệu lỗi, bản cũ, hai thẻ và khôi phục. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- [Kiểm thử báo cáo](tools/parent-report-smoke.mjs) và [điều hướng](tools/navigation-smoke.mjs) trên Chromium 158, Playwright Core 1.66.0 mô phỏng 390 × 844 và 768 × 1024, giảm chuyển động ở cỡ lớn. Thử chuột, bàn phím, cảm ứng, quay lại, đóng, làng mới, bản lưu thiếu lịch sử, hai thẻ, tải lại ngoại tuyến, lọc và xuất PDF. Kiểm tra thêm chiều rộng ở 320 × 568. Không ghi nhận lỗi console. Dùng dữ liệu thử 315 câu, kiểm tra PDF chi tiết có đủ 300 câu gần nhất, bản tóm tắt còn 4 trang trên Chromium.
- Chưa thử trên iOS, Android, máy in thật hoặc với học sinh và phụ huynh. Chưa theo dõi người chơi trong 30 ngày.

## Mục 34 đã hợp nhất

- Chọn **Cài đặt → [Âm thanh](docs/am-thanh-lang.jpg)**. Đánh dấu Nhạc nền và Môi trường để nghe ngay. Thử kéo một thanh về 0, bật Phản hồi, rồi **Tắt tất cả → Bật lại**. Bốn kênh giữ thiết lập riêng, kể cả Lời nói. Làng mới mặc định chỉ bật lời nói khi người chơi yêu cầu. Khi mở lại trang, chạm hoặc nhấn phím để cho phép phát nhạc.
- [Nghe thử ba cảnh](docs/ba-giai-dieu.mp3) trong khoảng 24 giây. Trái Đất có *Đường về bên suối* và tiếng chim. Khoảng giây 8 là *Chuông dưới ánh trăng* vào ban đêm. Khoảng giây 16 là *Qua đồi cát đỏ* trong gió bụi Sao Hỏa. Bản thu từ Chromium dùng nhạc 100% và môi trường 60%, tăng 12 dB khi xuất MP3 và giảm dần cuối mỗi đoạn. Game tự tạo âm bằng Web Audio, không tải bản thu này.
- Thử **Bầu trời trong làng → Hạ · Chiều mưa** rồi **Hạ · Đêm quang** trên Trái Đất. Ban đêm nhịp chậm, thưa nốt và nhỏ hơn. Có thể nghe thêm bước chân và tiếng làm việc khi cư dân hoạt động trên màn hình. Nhạc chạy khi dạo làng, thăm làng bạn hoặc chỉnh âm. Mở Luyện tập sẽ dừng nhạc và tiếng làng. Trong Vườn bướm, thử nghe khách nói rồi nghe chậm. Đóng bảng hoặc chuyển thẻ sẽ dừng lời đang phát.
- Một bộ hẹn giờ dùng đồng hồ âm thanh cho hai kênh nền. Khi rời cảnh, game ngắt cả những nốt đã xếp lịch. Khi thẻ bị ẩn hoặc mất tiêu điểm, game dừng cả âm phản hồi và lời đọc. Tùy chọn được lưu riêng trong trình duyệt, đồng bộ giữa các thẻ cùng trang. Cả Nhạc nền và Môi trường kế thừa công tắc và âm lượng làng cũ cho tới khi chỉnh riêng. Không đổi định dạng bản lưu, phần thưởng, lượt, ví hoặc kho.

### Kiểm thử mục 34

- Linux, Node.js 22.24.0, `npm test` đạt 218/218 so với 211/211 trên main. [Bảy bài mới](checks/village-sound.test.js) kiểm tra thiết lập cũ, ba bản nhạc, âm môi trường, đồng hồ bị trễ, chuyển cảnh, chuyển thẻ, lời nói và trình duyệt thiếu Web Audio. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- [Kiểm thử âm thanh](tools/audio-smoke.mjs) và [điều hướng](tools/navigation-smoke.mjs) trên Chromium 158 với Playwright Core 1.66.0, mô phỏng 390 × 844 và 768 × 1024, giảm chuyển động ở cỡ lớn. Dùng chuột, bàn phím và cảm ứng. Đo tín hiệu từng kênh Web Audio, kiểm tra nguồn phát sau nhấn đúp, mở bài học, ghé làng bạn, ẩn và hiện thẻ năm lần, tắt từ thẻ thứ hai và tải lại ngoại tuyến. Dùng sự kiện mô phỏng để kiểm tra ẩn thẻ. Mỗi trang chỉ tạo một AudioContext. Không ghi nhận lỗi console.
- Thử làng mới và bản lưu thiếu lịch sử có câu Toán dở dang. Phát lời khách ở hai tốc độ khi ngoại tuyến, chuyển qua Mặt Trăng và Sao Hỏa rồi trở về. Câu hỏi, ví và kho giữ nguyên. Kiểm tra thêm bố cục ở 320 × 568. Chưa thử loa, tai nghe, giọng đọc hệ thống hoặc chuyển ứng dụng trên iOS và Android thật, chưa thử với học sinh.

## Mục 33 đã hợp nhất

- Từ [bản đồ](docs/thanh-dieu-huong.jpg), chọn [Làng em](docs/bang-lang-em.jpg) để xem số công trình, chỗ ở và lượt mở ca. Bốn nút Sổ làng, Cư dân, Phát triển làng và Chọn tọa độ từng nằm trên một hàng bị cắt ở màn hình hẹp. Nay mỗi nút có một dòng mô tả và cần thêm một lần chạm để vào. Các hướng dẫn bên dưới bắt đầu bằng bốn nút này đều đi qua **Làng em**. Dùng mũi tên ở đầu bảng con để quay lại.
- Khi đang ở bản đồ, nhấn Tab đến **Làng em**, dùng ← hoặc → để đổi nút, Home và End để tới hai đầu thanh. Enter mở bảng, Escape đóng. Thử **Làng em → Chọn tọa độ**, nhập 1 rồi Enter, nhập 1 và chạm ± để đổi thành −1. Chọn ô để đến Lều kể chuyện ở làng Người mới. Enter cũng chuyển ô và xác nhận khi nhập hai van tưới hoặc đơn bánh.
- Chọn **Luyện tập** để thấy [ba môn và phần thưởng](docs/chon-mon-hoc.jpg) trước lịch ôn và lời nhờ. Nếu có câu dở dang, nút có chấm màu và mở lại đúng câu. Trong **Toán → Dây đèn mật mã**, [gõ kết quả](docs/nhap-ket-qua.jpg) hoặc chạm từng số, nhấn Enter hoặc **Kiểm tra**. Với làng Người, Trái Đất, thung lũng, hạt giống 82, nhập 53 cho 25 + 28 rồi [nhận 12 vàng](docs/nhan-vang.jpg). Chữ số chưa nộp chỉ giữ khi đang làm bài.
- Đồng bộ màu, nút, viền tiêu điểm và bố cục từ màn hình tạo làng tới các bảng. Khi bàn phím ảo thay đổi vùng hiển thị, phần nội dung cuộn riêng để giữ nút đóng và nút kiểm tra trong tầm nhìn. Không đổi luật thưởng, kho, lượt hoặc định dạng lưu.

### Kiểm thử mục 33

- Linux, Node.js 22.24.0, `npm test` đạt 211/211 so với 208/208 trên main. [Ba bài mới](checks/navigation.test.js) kiểm tra lối vào, thông tin từng làng khi đọc bản lưu cũ và xử lý Enter. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- [Kiểm thử trình duyệt](tools/navigation-smoke.mjs) chạy với Playwright Core 1.62.1 và Chromium 158, mô phỏng 390 × 844 và 768 × 1024. Thu vùng hiển thị xuống 390 px và dịch 52 px để thử khi nhập số. Thử tọa độ ngoài làng, đổi dấu, nhập ký tự sai, trả lời sai, Escape, tải lại, sửa đúng khi hai thẻ mở cùng câu, chia nước và mở Sổ làng ngoại tuyến. Làng mới và làng thiếu lịch sử đều từ 28 lên 40 rồi 52 vàng sau hai việc. Giữ 20 năng lượng và 8 điểm ngoại giao. Không ghi nhận lỗi console.
- Thử thêm chuột, cảm ứng, bàn phím, kéo, chụm, thu phóng, chọn ô, theo chân cư dân, đổi buổi, giảm chuyển động, gỡ chữ số và nhấn đúp. Kiểm tra bố cục thêm ở 320 × 568, 844 × 390 và 1366 × 768. Chưa thử bàn phím ảo hoặc trình đọc màn hình trên iOS, Android thật, chưa thử với học sinh.

## Mục 32 đã hợp nhất

- Tại Mặt Trăng, vào **Sổ làng → Cối đá trăng → Chuẩn bị mẻ mới**. Với đủ phát minh, [xay 4 túi bột](docs/coi-da-trang.jpg) từ 2 giỏ thực phẩm và 1 kiện dụng cụ. Trên Sao Hỏa, [Lò gương](docs/lo-guong.jpg) dùng 2 túi bột và 1 kiện dụng cụ để nướng 6 bánh. So với công thức thường, mỗi mẻ đặc biệt dùng thêm 1 kiện dụng cụ chung và làm thêm 2 đơn vị. Có thể dùng ngay tại hành tinh khởi đầu khi đủ nguyên liệu. Giữ nguyên bếp thường và xe bánh.
- Mở **Bản đồ** hoặc **Sổ làng → Bến tàu vũ trụ** khi có ít nhất hai làng. Thử từ Mặt Trăng có 4 túi bột đến Sao Hỏa có 4 bánh, các ngăn khác trống. Chọn [gửi 2 túi bột và mang về 2 bánh](docs/ben-tau-vu-tru.jpg). Sau khi xác nhận, mỗi bếp có 2 túi bột và 2 bánh. **Đến Sao Hỏa**, nướng 6 bánh bằng lò gương, rồi [gửi 1 bánh và nhận 1 túi bột](docs/chuyen-ve-mat-trang.jpg). Mặt Trăng còn 1 túi bột và 3 bánh, Sao Hỏa có 1 túi bột và 7 bánh.
- Tàu chở 1 hoặc 2 đơn vị mỗi chiều, đổi ngang số lượng. Chọn **Để trống** nếu chỉ tiếp tế. Bảng tính trước số hàng ở hai bếp. Nếu một chiều thiếu hàng hoặc thiếu chỗ, cả chuyến dừng. Bánh đang trên xe vẫn giữ chỗ ở bếp gốc. Chuyển hàng không đổi ví, kho chung, lượt hay câu luyện tập. Giữ điều kiện lập làng và định dạng lưu cũ.
- Hai bếp cập nhật cùng lúc khi xác nhận. Tàu chưa bay theo thời gian thực. Lựa chọn và biên nhận chỉ hiện trong phiên mở bảng. Nếu thẻ khác cập nhật làng, bến đóng để chọn lại.

### Kiểm thử mục 32

- Linux, Node.js 22.24.0, `npm test` đạt 208/208 so với 201/201 trên main. [7 bài mới](checks/space-trade.test.js) kiểm tra mẻ đặc biệt, thiếu hàng và chỗ trống, xe bánh, hết lượt, làng cũ, hai thẻ, khôi phục và thao tác lặp. Qua 600 chuyến giữa ba làng, lưu và đọc lại sau từng chuyến, tổng luôn là 24 túi bột và 24 bánh tính cả xe. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024, bật giảm chuyển động. Thử chuột, bàn phím, cảm ứng, Escape, đóng và quay lại. Dùng làng mới để kiểm tra khi chưa có nơi nhận. Dùng bản lưu thử thiếu lịch sử, đang làm Toán và đã có ba làng để thử nhấn đúp, hai thẻ cùng mở chuyến, đổi hàng hai chiều, tải lại ngoại tuyến và gửi tiếp 1 bánh đến Trái Đất. Ví, số hàng và câu dở dang đúng như dự kiến. Không ghi nhận lỗi console.
- Chưa thử trên iOS, Android thật hoặc với học sinh. Chưa đánh giá cân bằng chi phí của mẻ đặc biệt qua nhiều phiên chơi thực tế.

## Mục 31 đã hợp nhất

- Chọn **Lều kể chuyện (1, −1) → Vào trong** ở làng Người mới trên Trái Đất, thung lũng, hạt giống 82. Bản thử trước đặt hình công trình trên bàn và mở lối tắt. Giờ [bàn thủ công](docs/ban-thu-cong.jpg) có lời gợi ý theo công trình và danh sách cư dân sống hoặc làm việc ở đó. Chọn tên để trò chuyện. Danh sách dựa trên nhà và việc làm, không biểu thị người đó đang có mặt trong phòng.
- Chọn **Cờ đuôi cá → Cán cờ → Vải cờ → Dây buộc**. Chọn nhầm để đọc gợi ý. Bấm **Đặt ngoài cửa → Ra ngoài** để thấy [cờ tại đúng ô vừa vào](docs/co-truoc-leu.jpg). Chọn **Xoay và trang trí** để kiểm tra hoặc tháo cờ. Đóng bảng, nhấn Escape hoặc chọn món khác khi chưa xác nhận sẽ bỏ phần làm thử.
- Thử [đèn lồng](docs/lam-den-long.jpg) với khung tre, giấy màu rồi bóng đèn. Làm [bồn hoa ở vườn](docs/bon-hoa-trong-vuon.jpg) với bồn gỗ, đất mùn rồi cây hoa. Khi đã có đồ, bảng cho biết món sẽ bị thay. Mỗi công trình giữ một món trong trường `ornament` của phần quy hoạch. Làm lại cùng món không ghi thêm. Nếu thẻ khác cập nhật làng, phòng đóng để em chọn lại.
- Cả 13 loại công trình có thể vào đều dùng ba hoạt động trên cùng kiểu bàn, thay đổi đồ trên kệ, màu rèm và lời gợi ý theo nơi đến. Cửa sổ nhìn ra phong cảnh theo hành tinh. Cầu và lối lát không có phòng. Vật liệu làm thử miễn phí, không đổi kho, ví, lượt hay câu luyện tập. Giữ nguyên định dạng bản lưu và các lối tắt đến bài học, truyện, luống hoa và bếp.

### Kiểm thử mục 31

- Linux, Node.js 22.24.0, `npm test` đạt 201/201 so với 193/193 trên main. [8 bài mới](checks/interiors.test.js) kiểm tra 13 loại công trình trên ba hành tinh, danh sách cư dân, thứ tự vật liệu, nhấn lặp, hết lượt, bản lưu cũ, di chuyển và tháo đồ, hai thẻ và khôi phục. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024, bật giảm chuyển động ở cỡ lớn. Thử chuột, bàn phím, cảm ứng, kéo và thu phóng bản đồ, theo chân, đổi buổi, chọn ô, đóng và mở lại, vùng chạm và tiêu điểm. Làm cờ ở trường, trò chuyện với Bìa, ghé luống hoa rồi trở ra đúng ô, đặt bồn hoa ở vườn và mở lại ngoại tuyến.
- Với bản lưu thử thiếu lịch sử và đang làm bài Toán, cho hai thẻ cùng làm đèn tại trường rồi nhấn đúp thay bồn hoa. Chỉ ghi một lần. Đổi sang Mặt Trăng từ thẻ khác khi phòng đang mở, làm bồn hoa tại cùng tọa độ. Trái Đất giữ đèn, câu Toán và ví vẫn như cũ. Không ghi nhận lỗi console. Sao Hỏa được kiểm tra bằng mã. Chưa thử trên thiết bị iOS, Android thật hoặc với học sinh.

## Mục 30 đã hợp nhất

- Mở **Nhiệm vụ → Lễ hội bốn mùa** hoặc **Sổ làng → Xem hội mùa này**. Bản trước chỉ đổi tên hội theo tháng ngoài đời và nhận bánh. Giờ mỗi làng tổ chức hội theo mùa tự nhiên của mình. Một mùa dài bốn ngày trong làng, tức 80 phút. Bảng ghi giờ mở hội kế tiếp theo giờ Việt Nam. Xem thử bầu trời không đổi lịch hội.
- Chọn ba ô theo lời nhờ rồi bấm **Xem kết quả**. Chạm lại để bỏ chọn. Thử [trồng hoa xuân](docs/hoi-hoa-xuan.jpg) ở ô 1, 2, 3 để đọc gợi ý rồi đổi ô 2 thành 5. Mùa hạ đón thuyền ở 2, 3, 4. Mùa thu treo đèn sao ở 1, 2, 5. Mùa đông đặt bếp ở 2, 3, 5.
- Mỗi hội thêm một dấu vào [sổ của làng](docs/so-dau-hoi.jpg) lần đầu xếp đúng. Chơi lại miễn phí, kể cả khi hết lượt hoặc kho trống. Các ô đang chọn chỉ giữ trong lúc mở bảng. Khi đổi mùa, bảng chuyển sang hội mới. Lỡ hội, em có thể chờ mùa đó quay lại. Mỗi làng lưu tối đa bốn dấu trong `fairStamps`. Làng cũ bắt đầu với sổ trống.
- [Góp 1 bánh](docs/banh-moi-khach.jpg) vẫn dùng bánh trong bếp của làng đang chơi và cộng 3 điểm ngoại giao vào ví chung. Giữ `fairDay` của làng cũ. Mỗi làng góp tối đa một lần từ 0 giờ đến trước 0 giờ hôm sau theo giờ Việt Nam, dù đã đổi mùa. Không lấy bánh trên xe.

### Kiểm thử mục 30

- Linux, Node.js 22.24.0, `npm test` đạt 193/193 so với 185/185 trên main. [8 bài mới](checks/seasonal-fairs.test.js) kiểm tra ranh giới mùa với 96 giá trị hạt giống trên từng hành tinh, các cách chọn ba ô, bỏ lỡ và chơi lại, đổi làng, hết lượt, kho trống, xe bánh, đổi ngày, bản cũ, dữ liệu lỗi, khôi phục và hai thẻ. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024, giảm chuyển động ở cỡ lớn. Dùng cảm ứng, chuột và bàn phím, kiểm tra vùng chạm, quay lại, đóng, tải lại ngoại tuyến và lỗi console. Trên Trái Đất, chơi làng mới theo thứ tự Xuân → Đông → Hạ → Thu, giữ đủ bốn dấu và ví ban đầu. Không ghi nhận lỗi console.
- Với làng cũ thiếu lịch sử và đang làm bài Toán, cho hai thẻ cùng xếp đèn và nhấn đúp góp bánh. Kho từ 3 còn 2 bánh, điểm ngoại giao từ 8 lên 11. Sang mùa mới vẫn chưa thể góp. Qua 0 giờ góp thêm một lần, còn 1 bánh và 14 điểm, câu Toán giữ nguyên. Dùng đồng hồ mô phỏng để thử các mốc thời gian. Mặt Trăng và Sao Hỏa được kiểm tra bằng mã. Chưa thử trên iOS, Android thật hoặc với học sinh.

## Mục 29 đã hợp nhất

- Từ làng mới, mở **Luyện tập → Toán**. Làm đúng ngay câu Cộng số tự nhiên, chọn **Luyện thêm · Cơ bản** rồi làm đúng ngay lần nữa. Chọn [Luyện thêm · Nâng cao](docs/luyen-them.jpg). Thử sai, mở gợi ý, tải lại rồi sửa đúng. Câu đang làm giữ nguyên mức và tiền thưởng. [Lần luyện tiếp theo](docs/hen-on.jpg) về Cơ bản. Đổi sang Diện tích hình chữ nhật để kiểm tra hai kỹ năng có mức riêng.
- Mở **Môn, mức bài và kỹ năng**. Mặc định **Tự động** cho cả ba môn nếu trước đây chưa chọn mức cố định. Sau hai lần liên tiếp làm đúng ngay cùng kỹ năng, câu tiếp theo của kỹ năng ấy lên Nâng cao. Thử sai, dùng gợi ý hoặc xem bài mẫu bắt đầu lại chuỗi. Có thể chọn cố định Cơ bản hoặc Nâng cao cho từng môn. Chọn lại Tự động để dùng kết quả đã ghi.
- **Xem lịch ôn** sau một câu đúng hoặc mở **Luyện tập** khi không có câu dở dang. [Lịch ôn của em](docs/lich-on.jpg) cho xem tất cả bài đến hạn và cả bài muốn ôn sớm. Trong nhóm đến hạn, ưu tiên kỹ năng đã thử sai, dùng gợi ý hoặc xem mẫu, sau đó xét hạn cũ nhất. Luân phiên chọn bài đến hạn trong môn đang luyện trước, rồi đến kỹ năng chưa học hoặc lâu nhất chưa làm trong nhóm phù hợp với thời kỳ.
- Giữ các khoảng 1, 7, 14 và 30 ngày tính từ lúc trả lời đúng, kể cả khi luyện sớm. Sau khi cần trợ giúp, hẹn lại trong một ngày. Lần đầu tự làm đúng ngay sau đó vẫn hẹn một ngày. Thử sai hoặc mở gợi ý khi chưa xong không đẩy lùi hạn cũ. Bản lưu giữ câu đang làm, mức tự chọn và lịch ôn cũ. Lịch dùng đồng hồ của thiết bị. Phạm vi là các câu trong Luyện tập, các nhiệm vụ riêng như Diều đón bạn vẫn theo luật cũ.

### Kiểm thử mục 29

- Trên Linux với Node.js 22.24.0, `npm test` đạt 185/185 so với 177/177 trên main. [8 bài mới](checks/skill-reviews.test.js) kiểm tra 45 kỹ năng, ba loại thưởng và phần lẻ, chuỗi đúng, thử sai, gợi ý, bài mẫu, hạn ôn, đổi môn và mức, hết lượt, kho trống, bản cũ, dữ liệu lỗi, khôi phục, thao tác lặp và hai thẻ. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024, giảm chuyển động ở cỡ lớn. Thử cảm ứng, chuột, bàn phím, đóng và mở lại, nhấn đúp, hai thẻ và tải lại ngoại tuyến khi đang dùng gợi ý. Hai câu Cơ bản và một câu Nâng cao đưa ví từ 28 lên 52 rồi 71 vàng, số hiện sau khi chấm khớp với số vừa nhận. Với bản lưu thử thiếu lịch sử, mở cả bốn bài đến hạn trong danh sách, làm bài Quá khứ đơn để còn ba, đổi mức môn Toán và tải lại khi đang xem mẫu. Không ghi nhận lỗi console.
- Hạn ôn dài ngày được kiểm tra bằng dữ liệu thử. Chưa theo dõi người chơi trong 30 ngày, thử với học sinh hoặc trên thiết bị iOS và Android thật.

## Mục 28 đã hợp nhất

- Mở **Nhiệm vụ → Diều đón bạn**. Có thể vào từ bảng chọn môn hoặc từ trường, vườn và sân chung đầu làng. Bản thử đã có bếp bánh và vườn bướm. Lần này trẻ giúp Vy đánh dấu chỗ hẹn để bạn mới tìm được đường. Mỗi làng có một lời mời. Tên, tranh và lời nhắn khớp với thời kỳ của làng.
- Thử làng Người mới trên Trái Đất, thung lũng, hạt giống 82. Đọc [thư của Vy](docs/diem-hen-cua-vy.jpg). Vy đã hái quả xong và đang nghe kể chuyện. Chọn **Lều kể chuyện** (1, −1) rồi **Xem cột tre**. Chạm công trình hoặc nhấn Enter khi đang ở giữa ô, mở lại **Diều đón bạn**.
- Chừa 10 cm trong cuộn 85 cm, dùng 75 cm còn lại để thắt 5 nơ dài 15 cm. Chọn màu vàng hoặc hồng. Thử 4 hoặc 6 nơ để xem số cm dư hoặc thiếu. Buộc đủ nơ rồi [đọc lời nhắn tiếng Anh](docs/chon-dieu.jpg). Chọn **Xanh dương · trái tim**. [Diều trên bản đồ](docs/dieu-don-ban.jpg) mang đúng hình, màu và số nơ đã chọn.
- Mỗi bước đúng ghi một lần vào kỹ năng tương ứng và cộng lượt theo quy tắc chung. Tiếng Việt thưởng năng lượng, Toán thưởng vàng, Tiếng Anh thưởng điểm ngoại giao, có tính thưởng công trình. Ruy băng là vật liệu của nhiệm vụ. Không lấy hàng từ kho, không thay câu luyện tập đang làm. Trường `kite` ở từng làng chỉ lưu bước đã hoàn thành và màu nơ đã buộc. Số nơ thử và gợi ý đang mở không được lưu. Diều là biển hẹn gắn trên cột, không chiếm ô xây dựng.

### Kiểm thử mục 28

- Node.js 22.24.0 trên Linux, `npm test` đạt 177/177 so với 169/169 trên main. [8 bài mới](checks/kite.test.js) kiểm tra 192 tổ hợp đề trên từng hành tinh và địa hình, thưởng kèm phần lẻ, kho trống, câu đang làm, bản lưu cũ, giãn nhà, thao tác lặp, đổi làng, khôi phục, dữ liệu hỏng và hàm vẽ. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 với làng mới và 768 × 1024 với bản lưu thiếu lịch sử, bật giảm chuyển động ở cỡ lớn. Thử chuột, bàn phím, cảm ứng, kéo, thu phóng, chọn ô, theo chân, đổi buổi, mở gợi ý, chọn sai, đóng và mở lại, nhấn đúp, hai thẻ cùng mở bước cuối và tải lại ngoại tuyến. Chạm diều để chọn đúng công trình. Ví từ 28 vàng, 20 năng lượng và 8 điểm ngoại giao lên 40, 30 và 16. Xem lại giữ nguyên bản lưu.
- Thử thêm làng Tiên Hoa, thung lũng ở 390 × 844 trên Mặt Trăng (hạt giống 25, 4 nơ tại Bãi hái quả) và Sao Hỏa (hạt giống 5, 5 nơ tại Bếp lửa chung). Chưa thử trên thiết bị iOS, Android thật hoặc với học sinh.

## Mục 27 đã hợp nhất

- Mở **Nhiệm vụ → Bí mật của ba hạt giống** hoặc **Sổ làng → Mở hộp của bà Thu**. Ở làng Người trên Trái Đất, thung lũng, hạt giống 82, chọn **Theo dấu trên bản đồ** đến rặng cây (−4, 2). Chọn **Quan sát → Đọc manh mối**. Thử Sóng nước để xem gợi ý rồi chọn [Chiếc lá](docs/manh-moi-hat-la.jpg). Đọc thư trong ngăn Hạt Lá.
- Tải lại và mở **Sổ làng → Tiếp tục tìm hạt**. Nếu làng chưa thể đi tiếp, xem điều kiện lên Kỷ nguyên liên hành tinh. Lập làng vẫn cần trả phí và phải xây ba công trình ở làng thứ hai trước khi lập làng thứ ba. Có thể đi theo thứ tự bất kỳ. Trên Mặt Trăng, tìm vòng sóng và chọn Sóng nước. Trên Sao Hỏa, tìm vệt đuôi và chọn Mặt trời. Mỗi nơi chỉ cần một dấu đã quan sát, kể cả dấu khác gợi ý hoặc dấu trong sổ cũ.
- Sau hạt cuối, đọc [Lời hẹn của ba làng](docs/loi-hen-ba-lang.jpg) rồi chọn **Ra sân ngắm hoa**. [Chậu hoa ba màu](docs/hoa-ba-mau.jpg) xuất hiện tại sân chung đầu tiên của mỗi làng. Đây là kỷ vật trang trí, không chiếm ô xây dựng. Có thể xem lại thư và hoa cả khi ngoại tuyến. Trả lời sai, mở lại và xem kết thúc không tiêu lượt, đổi ví hoặc kho.
- Bản thử đã lưu số hạt và thứ tự hành tinh. Truyện dùng lại `foundSites`, `seedIslands` và `seedStory`. Không cần chuyển đổi dữ liệu. Làng cũ có đủ ba hạt thấy ngay kết thúc. Vị trí cuộn trang và gợi ý sau khi chọn sai chỉ hiện trong phiên.

### Kiểm thử mục 27

- Node.js 22.24.0 trên Linux, `npm test` đạt 169/169, so với 162/162 trên main. [7 bài mới](checks/seed-story.test.js) kiểm tra ba hành tinh, bốn địa hình, sáu thứ tự đi, tải lại sau từng manh mối và lá thư, chọn sai, nhấn lặp, phiên cũ, thiếu tài nguyên, điều kiện lập làng, dữ liệu hỏng và khôi phục. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024, giảm chuyển động ở cỡ lớn. Thử chuột, bàn phím, cảm ứng, kéo, thu phóng, chọn ô, theo chân, đổi buổi, hủy quan sát, tải lại khi mới có dấu và khi có một hạt. Thử làng cũ tại (2, 2), điều kiện thời kỳ, lập làng trên Mặt Trăng và mở bảng xây dựng khi còn thiếu ba công trình.
- Dùng bản lưu thử đã mở ba làng để đi từ Trái Đất đến Mặt Trăng rồi Sao Hỏa. Thử chọn sai, nhấn đúp, hai thẻ cùng mở ngăn cuối, ngắm hoa, tải lại ngoại tuyến và đọc lại thư. Chưa chơi từ làng mới qua mọi thời kỳ trong một lượt, chưa thử trên thiết bị iOS, Android thật hoặc với học sinh.

## Mục 26 đã hợp nhất

- Tại làng Người, Trái Đất, thung lũng, hạt giống 82 chưa khảo sát, mở **Sổ làng → Theo dấu con vật** hoặc **Nhiệm vụ → Sổ tay thiên nhiên**. Tìm vòng sóng (5, 1), [bụi phấn (−4, 2)](docs/dau-phan.jpg) và vệt đuôi (−6, 2). Có thể tự kéo bản đồ tìm dấu tròn từ mức phóng 85%. Chọn dấu rồi thoát bằng Escape hoặc nút đóng, sổ vẫn ghi 0/3.
- Chạm dấu tròn lớn, nhấn Enter hoặc chọn **Quan sát** để ghi một địa điểm. Tìm đủ ba dấu rồi tải lại và mở [sổ tay](docs/so-tay-thien-nhien.jpg). Quay lại từng nơi, đổi **Xem buổi** giữa Sáng và Tối. Xem lại không ghi thêm lượt, không cấp thưởng hay thay đổi kho. Giờ xem thử chỉ có hiệu lực khi đang quan sát.
- Thử chọn nhà (−3, 1) → **Xoay và trang trí** → **Bồn hoa** → **Lưu thay đổi**. Quay lại rặng cây lúc sáng để thấy [bướm ghé bồn hoa](docs/buom-hut-mat.jpg). Khi trời yên, bướm tìm vườn hoặc bồn hoa cách tối đa hai bước ngang, dọc. Khi có mưa, gió, bụi hoặc tuyết, các con vật tìm chỗ trú.
- Mỗi hành tinh có sổ riêng. Làng chưa khảo sát tìm ba nơi theo địa hình gốc trong phạm vi ban đầu. Làng đã khảo sát giữ thứ tự và tọa độ theo cách tìm cũ, có thể gặp nhiều điểm cùng loài. Giữ trường `foundSites` và điều kiện tìm hạt hiện có. Dấu trên ô đã xây được ẩn để ưu tiên thao tác công trình. Vẫn có thể xem vị trí đó qua sổ. Con vật hiện trong hình tròn quan sát, chưa tự đi lại giữa các địa điểm.

### Kiểm thử mục 26

- Node.js 22.24.0 trên Linux, `npm test` đạt 162/162 so với 153/153 trên main. [9 bài mới](checks/wildlife.test.js) kiểm tra 720 tổ hợp hành tinh, địa hình và hạt giống, làng cũ, giãn nhà, mở rộng, tải lại, thao tác lặp, sai tọa độ, phiên cũ, hành vi theo môi trường và hàm vẽ. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024, giảm chuyển động ở 768 × 1024. Đã thử chuột, bàn phím, cảm ứng, kéo, thu phóng, chọn ô, theo chân, đổi buổi, mở và đóng sổ, tìm ba dấu, nhấn đúp, hai thẻ, tải lại ngoại tuyến và đặt bồn hoa rồi quay lại. Thử thêm làng cũ có dấu thứ hai ở (2, 2) trên màn hình 390 × 844.
- Chưa thử trên iOS, Android thật hoặc với học sinh. Kiểm tra Mặt Trăng và Sao Hỏa bằng mã, thử giao diện trên Trái Đất.

## Mục 25 đã hợp nhất

- Chọn **Xây dựng → Lều trú** tại làng Người, Trái Đất, thung lũng, hạt giống 82. Dùng **Chọn ô** để thử (3, −2). Hướng **Dưới phải** quay ra suối nên [lối vào bị chặn](docs/loi-vao-bi-chan.jpg). Đổi sang **Trên trái**, chọn bồn hoa rồi thử **Hủy**. Làm lại và chọn **Xây tại đây**. Ví ban đầu còn 10 vàng, 10 năng lượng và 8 điểm ngoại giao.
- Chọn nhà vừa xây → **Di chuyển, xoay và trang trí**. Ô (4, −2) là nước. Thử [ô (3, −3) với đèn lồng](docs/chuyen-nha-ven-suoi.jpg) hoặc [ô (4, 2) với cờ đuôi cá](docs/duong-di-ven-suoi.jpg). Đường chấm cho thấy một lộ trình đi làm sau khi dời nhà. Có thể chạm ô, chọn tọa độ hoặc dùng phím mũi tên trên bản đồ. Escape hủy phương án. Chỉ **Chuyển tới đây** mới dời nhà, giữ cấp, tiến độ xây, thứ tự hộ và lời hẹn nâng cấp.
- Lối vào có bốn hướng hoặc tự động như bản lưu cũ. Xoay thay đổi ô cửa cư dân sử dụng. Hình công trình giữ hai chiều trái và phải của tranh gốc, có thêm bậc cửa và mũi tên khi xem trước. Sân chung đi xuyên được, chỉ đổi chiều hình. Công trình khởi đầu giữ vị trí để bảo toàn các mốc nhiệm vụ. Cầu và lối lát giữ quy tắc xây riêng, không di chuyển hay trang trí.
- Nhà và nơi làm việc mới hoặc được dời cần có đường đi. Không cho phép thay đổi làm mất lối đang dùng của cơ sở khác, cô lập hộ đang đi làm hoặc dời hồ khiến bến mất mặt nước. Chỉnh vị trí, hướng và vật trang trí miễn phí. Mỗi công trình có tối đa một vật trang trí, có thể tháo bằng **Trống**. Bản nháp chỉ tồn tại khi đang quy hoạch, mở bảng khác ngoài chọn tọa độ hoặc có thay đổi từ thẻ khác sẽ hủy bản nháp.

### Kiểm thử mục 25

- Node.js 22.24.0 trên Linux, `npm test` đạt 153/153 so với 144/144 trên main. [9 bài mới](checks/plot-plan.test.js) kiểm tra đường đi, bến và hồ, cầu, giao dịch lặp, thiếu tiền, đổi làng, di chuyển, lời hẹn, bản lưu cũ và dữ liệu sai. Đạt `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024, có giảm chuyển động ở 768 × 1024. Dùng chuột, bàn phím và cảm ứng để kéo, thu phóng, chọn ô, theo chân, đổi buổi, thử hướng cửa, hủy, xây, dời nhà, nhấn lặp và mở hai thẻ. Tải lại ngoại tuyến, lưu trang trí, chạm vào đèn lồng để chọn đúng nhà và đổi hướng sân chung.
- Chưa thử trên thiết bị iOS, Android thật hoặc với học sinh. Kiểm tra bến, hồ và cầu bằng mã. Chưa đo độ trễ khi làng mở rộng nhiều lần.

## Mục 24 đã hợp nhất

- Từ bản đồ, mở **Phát triển làng** hoặc **Sổ làng → Xem cây công nghệ**. [Chọn một phát minh](docs/cay-cong-nghe.jpg) để xem điều kiện và tác dụng. Chạm **Xem mốc kế tiếp** để tìm việc còn thiếu. Mỗi mốc có cảnh minh họa, lời kể, hoạt động và lối đến bài học, dự án hoặc nơi dùng phát minh.
- Thử từ làng mới sau 13 bài đúng. Làm đúng bài thứ 14 ở bất kỳ môn nào để sang Thời đồ sắt. Xem cối xay ở sân chung và trường, vào bếp xay 2 giỏ thành 2 túi bột. Sang Thành thị cổ đại ở bài thứ 17, cối xay vẫn có tác dụng. Từ bài 27, xe chở thêm 1 bánh nếu có điểm giao có lối đi.
- Chọn **Lò bánh** khi còn ở Đại hàng hải. Kiểm tra cả số bài và dự án Bữa cơm đầu làng. Khi đạt Thời công nghiệp và đủ 70 bài, [Điện khí hóa](docs/dien-khi-hoa.jpg) cho phép nướng 4 bánh từ 2 túi bột. [Đèn điện trong làng](docs/lang-co-dien.jpg) xuất hiện bên sân và trường. Sau Phiên chợ liên làng và đủ 164 bài, Kho tuần hoàn thêm 6 chỗ cho mỗi loại bột và bánh tại từng làng.
- Giữ bốn cấp kỹ thuật và ba dự án. Tám thời kỳ nền giữ nguyên chỉ số lưu hoạt động cộng đồng, tiền thưởng một lần và hiệu ứng theo ca đến trước thời kỳ nền tiếp theo. Bốn mốc xen giữa dùng lại nhà và trang phục nền, thêm chi tiết ở sân và trường, đai áo, động tác, đạo cụ và lời thoại. Phát minh tự mở và được giữ ở các thời kỳ sau. Không thêm phí nghiên cứu, không đổi định dạng lưu. Làng cũ thiếu lịch sử vẫn giữ mốc đã đạt.

### Kiểm thử mục 24

- Node.js 22.24.0 trên Linux, `npm test` đạt 144/144, mốc trên main là 137/137. [7 bài mới](checks/epoch-tree.test.js) kiểm tra 12 mốc, 24 động tác, 36 lời thoại theo vai, trả lời lặp, điều kiện dự án khi thừa bài nhưng thiếu hàng, thưởng theo ca, bản lưu cũ và tác dụng phát minh tại ba làng. Đã chạy `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024. Dùng chuột, bàn phím, cảm ứng, mở đủ 12 mốc, kiểm tra không tràn ngang, kéo, thu phóng, chọn ô, hỏi chuyện, theo chân và đổi buổi. Thử giảm chuyển động ở 768 × 1024. Đã thử nhấn đúp khi hai thẻ cùng mở hoạt động, tải lại ngoại tuyến và mở làng thiếu trường lịch sử.
- Với bản lưu thử ở ngay trước từng ngưỡng phát minh, trả lời đúng câu Tiếng Anh thứ 14, 27, 70 và 164 trên Chromium 768 × 1024, kiểm tra tên mốc trên bản đồ và tải lại. Chưa chơi liên tục từ đầu đến cuối bằng trình duyệt, chưa thử trên iOS, Android thật hoặc với học sinh.

## Mục 23 đã hợp nhất

- Mở **Sổ làng → Chọn tuyến giao bánh**. Tại làng Người, Trái Đất, thung lũng, hạt giống 82, làm theo ví dụ nướng 3 bánh ở mục 22 bên dưới. Phiên chợ trả 4 vàng mỗi bánh, trường cần 2 bánh và trả 6 vàng mỗi bánh. Xếp 1 bánh đi chợ, đổi tuyến tới trường rồi tải lại. Vào **Sổ làng → Theo dõi chuyến xe** để giao. Kho còn 2 bánh, ví tăng 6 vàng, trường cần thêm 1 bánh.
- Mỗi làng có một xe. Chọn 1 bánh hoặc số tối đa theo tải xe, bánh trong kho và nơi nhận. Khi xếp xe, bánh rời kho và giữ chỗ để có thể trả về. Sổ cộng bánh trong kho và trên xe của từng làng. Tiếp tế chỉ chuyển bánh giữa hai bếp, không trả vàng. Ví và thực phẩm vẫn dùng chung.
- [Kho Mặt Trăng đã đầy](docs/xe-banh-cho-giao.jpg) trong lúc xe chở 2 bánh. [Đổi tuyến đến trường](docs/xe-banh-doi-tuyen.jpg) giữ nguyên mã chuyến và tổng 17 bánh. Khi thiếu đường hoặc chỗ trống, có thể chờ, chuyển cả lô sang nơi khác hoặc trả về kho. Người chơi xác nhận giao trong sổ. Xe chưa chạy trên bản đồ và không tự giao theo thời gian.
- Giá chợ giữ công thức cũ, tính cả bánh trên xe. Mỗi cấp trường có lối đi tạo nhu cầu 2 bánh. Trường trả thêm 1 vàng mỗi bánh khi thiếu 1, thêm 2 khi thiếu từ 2 trở lên. Sau mỗi ca tại làng, trường dùng 1 bánh đã nhận nếu còn. Giá, lối đi và sức chứa được kiểm tra lại lúc giao. Lưu chuyến hiện tại, lần giao gần nhất và số bánh trường còn dùng theo ca. Bản lưu cũ không cần chuyển đổi.

### Kiểm thử mục 23

- Node.js 22.24.0 chạy `npm test` đạt 137/137, mốc trên main là 127/127. [10 bài mới](checks/bread-routes.test.js) gồm mô phỏng 600 chuyến trên ba hành tinh, lưu và đọc lại khi xếp xe và sau khi xử lý, đối soát bánh, thực phẩm và ví. Đã thử kho đầy, đường bị chặn, khôi phục, hai thẻ, lệnh lặp, giá thay đổi, dữ liệu hỏng và các phát minh. Đã chạy `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux mô phỏng 390 × 844 và 768 × 1024. Dùng chuột, bàn phím và cảm ứng. Thử từ làng mới qua mở ca, xay, nướng, đổi tuyến, tải lại và giao ngoại tuyến, nhấn đúp, xem biên nhận và đóng bảng. Với bản lưu thiếu trường lịch sử, thử đổi làng làm đầy kho đích, quay lại, trả bánh và xác nhận ở hai thẻ.
- Chưa thử trên thiết bị iOS, Android thật hoặc với học sinh. Cần theo dõi mức thưởng của trường khi người chơi mở nhiều ca.

## Mục 22 đã hợp nhất

- Mở **Sổ làng → Gieo rau và mở ca**. Ca thường giữ sản lượng cũ và mặc định giao tối đa. Có thể chọn **Chỉ giao 1** để dành hàng cho dự án. Bảng dự báo và báo cáo dùng cùng phép tính. [Ảnh trước và sau một ca chế tạo](docs/chuoi-san-xuat.jpg).
- Thử làng Người, Trái Đất, thung lũng, hạt giống 82 và kho trống. Chọn **Chăm cây → Dọn bữa cơm làng → Chỉ giao 1**. Làng làm 4 giỏ thực phẩm và 5 bộ học liệu, dùng 2 bộ để chăm cây, giao 1 phần ăn. Kho còn 3 giỏ và 3 bộ. Có thể góp 3 giỏ cho Bữa cơm đầu làng.
- Thử lại từ đầu, chọn **Chăm cây → Mở góc đọc sách → Giao tối đa**. Sau khi giao 3 bộ sách, vào **Xem bếp bánh**. Xay 4 giỏ thành 2 túi bột rồi nướng 3 bánh. Bếp dùng thực phẩm chung, giữ bột và bánh tại làng đang chơi. Nút xay và nướng hiển thị sản lượng đã tính phát minh.
- Mỗi ca chọn tối đa một công thức, làm 1–3 mẻ theo cấp cao nhất của cơ sở phù hợp có lối đi. Mỗi mẻ chăm cây dùng 2 bộ học liệu làm thêm 2 giỏ thực phẩm. Làm mô hình dùng 1 kiện dụng cụ và 1 giỏ để thêm 2 bộ học liệu. Chế tạo dùng 1 bộ học liệu và 1 giỏ để thêm 2 kiện dụng cụ. Nguyên liệu lấy từ kho và sản lượng thường trong ca. Phần làm thêm được ghi cho đúng cơ sở.
- Thiếu hàng, thiếu đường hoặc hết lượt đều có hướng xử lý. Chỉ mở ca khi có hàng để giao. Xem thử, đổi lựa chọn và xem lại không tốn lượt. Lời nhờ của cư dân tiếp tục dùng ca thường. Lựa chọn chưa xác nhận và báo cáo gần nhất chỉ có trong phiên. Không đổi định dạng bản lưu, quy tắc thưởng học tập hay giá giao thương.

### Kiểm thử mục 22

- Node.js 22.24.0 chạy `npm test` đạt 127/127, gồm [10 bài mới](checks/production-chains.test.js). Mốc trên main là 117/117. Đã kiểm tra làng mới, dữ liệu cũ, khôi phục, thiếu nguyên liệu, lối bị chặn, hết lượt, dữ liệu từ thẻ cũ, giới hạn bếp và thưởng theo cơ sở. Mô phỏng 600 ca trên ba hành tinh, lưu rồi đọc lại và đối chiếu ví, kho, lượt. Đã chạy `node checks/offline.mjs --check`, `git diff --check` và `git diff --cached --check`.
- Chromium 158 trên Linux, mô phỏng 390 × 844 và 768 × 1024. Đã thử chuột, bàn phím, cảm ứng, hai thẻ, nhấn lặp, đổi công thức, xem lại, mở bếp, xay, nướng, tải lại, quay về luyện tập, đóng bảng và chế tạo ba mẻ với bản lưu thiếu trường lịch sử. Thử riêng ở 390 × 844 khi ngoại tuyến, mở ca, tải lại, góp 3 giỏ rồi tải lại để đối chiếu.
- Chưa thử trên thiết bị iOS hoặc Android thật hay với học sinh. Số liệu 600 ca kiểm tra tính đúng của giao dịch. Chi phí và mức hấp dẫn của từng công thức cần thêm phản hồi khi chơi thực tế.

## Mục 21 đã hợp nhất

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
