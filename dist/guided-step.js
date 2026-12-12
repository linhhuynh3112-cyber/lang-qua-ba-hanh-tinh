// Small prerequisite tasks use separate examples so the main answer stays hidden.
const steps = {
 'm-add': ['Có 3 hạt đỏ và 2 hạt vàng. Muốn biết tất cả có mấy hạt, em dùng phép nào?', 'Cộng', 'Trừ'],
 'm-subtract': ['Kho có 8 túi, lấy đi 2 túi. Để tìm số còn lại, em chọn phép nào?', 'Trừ', 'Cộng'],
 'm-multiply': ['Có 3 rổ, mỗi rổ 4 quả. Phép nào tính tổng số quả?', '3 × 4', '3 + 4'],
 'm-divide': ['Chia đều 12 hạt vào 3 túi. Phép tính đầu tiên là gì?', '12 : 3', '12 × 3'],
 'm-area': ['Khi lát kín mặt sân, em đang đo phần nào?', 'Phần mặt bên trong', 'Đường bao quanh'],
 'm-perimeter': ['Muốn rào quanh vườn, em cần đo gì?', 'Độ dài đường bao', 'Diện tích mặt đất'],
 'm-place': ['Trong số 54, chữ số 5 nằm ở hàng nào?', 'Hàng chục', 'Hàng đơn vị'],
 'm-round': ['Khi làm tròn đến hàng chục, em xét chữ số nào?', 'Hàng đơn vị', 'Hàng trăm'],
 'm-sum-diff': ['Hai túi có tổng 18 hạt và hơn kém nhau 4 hạt. Nếu bớt 4 hạt ở túi lớn thì sao?', 'Hai túi bằng nhau', 'Hai túi cùng rỗng'],
 'm-unit': ['Đổi 2 mét sang xăng-ti-mét, số đo sẽ thế nào?', 'Lớn hơn 2', 'Nhỏ hơn 2'],
 'm-angles': ['Góc ở một góc tờ giấy hình chữ nhật có số đo nào?', '90°', '180°'],
 'm-order': ['Trong 2 + 3 × 4, em thực hiện phép nào trước?', '3 × 4', '2 + 3'],
 'm-average': ['Tìm trung bình của ba số: sau khi cộng các số, em làm gì?', 'Chia cho 3', 'Nhân với 3'],
 'm-fraction-read': ['Một chiếc bánh chia thành 8 phần bằng nhau. Số 8 nằm ở đâu trong phân số chỉ phần bánh đã ăn?', 'Mẫu số', 'Tử số'],
 'm-fraction-compare': ['So sánh hai phân số cùng mẫu, em cần đối chiếu phần nào?', 'Hai tử số', 'Hai mẫu số'],
 'm-fraction-add': ['Khi cộng hai phân số cùng mẫu, phần nào giữ nguyên?', 'Mẫu số', 'Tử số'],
 'm-fraction-multiply': ['Khi nhân hai phân số, em tìm tử số mới bằng cách nào?', 'Nhân hai tử số', 'Cộng hai tử số'],
 'm-sequence': ['Dãy 4, 7, 10 có giá trị lớn nhất là số nào?', '10', '4'],
 'vi-noun': ['Từ nào gọi tên một đồ vật?', 'Cái kéo', 'Cắt'],
 'vi-proper': ['Từ nào gọi tên riêng một người?', 'Lan', 'Học sinh'],
 'vi-verb': ['Từ nào cho biết bạn nhỏ làm gì?', 'Nhảy', 'Vui'],
 'vi-adj': ['Từ nào tả đặc điểm của tấm vải?', 'Mềm', 'May'],
 'vi-subject': ['Trong câu “Mèo con ngủ”, ai đang ngủ?', 'Mèo con', 'Ngủ'],
 'vi-predicate': ['Trong câu “Bé tưới rau”, phần nào nói bé làm gì?', 'Tưới rau', 'Bé'],
 'vi-time': ['“Sáng nay” trả lời cho câu hỏi nào?', 'Khi nào?', 'Ở đâu?'],
 'vi-place': ['“Bên bờ ao” trả lời cho câu hỏi nào?', 'Ở đâu?', 'Khi nào?'],
 'vi-purpose': ['“Để tránh rét” cho biết điều gì?', 'Mục đích', 'Địa điểm'],
 'vi-personification': ['Cách tả nào cho chiếc lá một hành động như người?', 'Lá vẫy chào', 'Lá màu xanh'],
 'vi-quotes': ['Trong câu “Bé nói: Con về rồi!”, lời của bé bắt đầu từ từ nào?', 'Con', 'Bé'],
 'vi-dash': ['Trong đoạn đối thoại, xuống dòng khi người nói thay đổi giúp em nhận ra điều gì?', 'Lượt lời mới', 'Tên địa danh'],
 'vi-reading': ['Để trả lời câu hỏi “ở đâu”, em tìm chi tiết nào?', 'Địa điểm', 'Số lượng'],
 'vi-topic': ['Một đoạn kể việc tưới, bón và nhổ cỏ. Ý nào bao quát cả ba?', 'Chăm sóc cây', 'Nhổ cỏ'],
 'vi-parentheses': ['Bỏ phần trong ngoặc ở “Bà em (một thợ may) đang đọc sách”, câu còn đủ ý chính không?', 'Còn đủ', 'Thiếu người thực hiện'],
 'vi-reason': ['“Vì mất điện” trả lời cho câu hỏi nào?', 'Vì sao?', 'Để làm gì?'],
 'en-vocabulary': ['Từ “a pencil” gọi tên gì?', 'Đồ vật', 'Hoạt động'],
 'en-meaning': ['Trong “You write with it”, từ nào chỉ công dụng?', 'write', 'you'],
 'en-present': ['“Every day” nói về điều gì?', 'Thói quen', 'Việc chỉ xảy ra hôm qua'],
 'en-continuous': ['“Look! They are playing.” mô tả thời điểm nào?', 'Ngay lúc này', 'Tuần trước'],
 'en-past': ['“Last year” chỉ thời gian nào?', 'Quá khứ', 'Tương lai'],
 'en-comparative': ['Khi so sánh hai vật, từ nào thường đứng sau dạng so sánh hơn?', 'than', 'very'],
 'en-superlative': ['“The tallest in the class” so sánh một bạn với ai?', 'Cả lớp', 'Chính bạn ấy hôm qua'],
 'en-how-many': ['Từ nào chỉ thứ có thể đếm từng chiếc?', 'books', 'water'],
 'en-can': ['Sau “can”, em dùng dạng động từ nào?', 'Nguyên thể', 'Thêm -ing'],
 'en-before-after': ['“I wash before I eat.” Việc nào xảy ra trước?', 'Rửa', 'Ăn'],
 'en-need': ['Trong “I need to read”, từ nào chỉ hành động cần làm?', 'read', 'I']
};
export const stepPrompt=skill=>steps[skill][0];
export function guidedStep(q) {
 const [prompt, right, other] = steps[q.skill];
 const serial = Number(q.id.split('-').at(-1));
 return {prompt, right, options: serial % 2 ? [other, right] : [right, other]};
}
