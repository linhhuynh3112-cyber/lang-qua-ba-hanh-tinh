// The two work gestures share a route clock. A reader and a producer can
// therefore show different parts of the same period in one village square.
const customs=[
 {field:'berrySort',desk:'trackSketch',farmer:'Chùm quả này vừa chín. Để mình nhặt lá ra rồi chia đều cho mọi người.',pupil:'Hai dấu nhỏ sát bên dấu lớn! Có lẽ con thú đang đi cùng con non.',trader:'Giỏ mình đựng đầy rồi. Bạn mang hộ một nắm về bếp lửa nhé?'},
 {field:'seedSow',desk:'potCoil',farmer:'Đừng ăn hết hạt to nhé. Mình chừa một vò làm giống cho vụ tới.',pupil:'Mình cuộn thêm một vòng đất. Miệng vò vừa khít thì chuột khó lấy hạt!',trader:'Nhà bên có vò mới nung, nhà mình có hạt giống. Đổi một ít nhé?'},
 {field:'ingotWeigh',desk:'claySeal',farmer:'Mấy giỏ lúa đã sang bến. Mình đợi người giữ kho lăn dấu nhận hàng.',pupil:'Đất còn mềm! Lăn dấu bây giờ, khi khô cả kho sẽ nhận ra kiện này.',trader:'Một bên là thỏi đồng, một bên là quả cân. Nhìn xem đòn đã ngang chưa?'},
 {field:'olivePress',desk:'scrollRead',farmer:'Ép từ từ thôi. Mình muốn hứng giọt dầu đầu tiên vào chiếc bình này.',pupil:'Giữ hộ mình đầu cuộn giấy! Đến đoạn người lái buôn bước vào sân diễn rồi.',trader:'Mình vừa mang bình dầu ra chợ. Khi sân diễn mở cửa, nhớ giữ chỗ nhé!'},
 {field:'weave',desk:'drumCall',farmer:'Một sợi lên, một sợi xuống. Dệt xong dải này là kịp treo cờ hội.',pupil:'Tùng, tùng… cắc! Mình đang tập nhịp gọi các bạn ra sân đình.',trader:'Tấm vải chàm vừa rời khung. Bạn thử nhìn đường chỉ ngoài nắng xem!'},
 {field:'turnWheel',desk:'caliper',farmer:'Guồng đã quay! Nước theo máng về tận luống rau cuối cùng rồi.',pupil:'Cho hai má thước vừa chạm trục thôi. Ép mạnh thì số đo sẽ lệch đấy.',trader:'Chuông đổi ca sắp reo. Để mình đo cái trục trước khi giao cho xưởng.'},
 {field:'probe',desk:'record',farmer:'Đất trên mặt khô mà đầu dò vẫn báo ẩm. Hôm nay mình để luống nghỉ tưới.',pupil:'Bà ơi, cháu bấm ghi rồi. Bà kể lại tiếng trống hội năm ấy nhé!',trader:'Mình nghe lại bản thu trước khi đưa vào thư viện số. Bạn nghe cùng nhé?'},
 {field:'dockCell',desk:'orbitPlot',farmer:'Khóa khay pin đã khớp. Vườn trên trạm có điện cho ca trồng tiếp theo!',pupil:'Chấm sáng thứ ba là trạm nhận hàng. Mình nối nốt đường bay đây.',trader:'Kiện hàng đã gài chốt. Mình gửi tọa độ để các bạn ngoài quỹ đạo ra đón.'}
];
const workshops={
 mill:{field:'grind',desk:'sift',farmer:'Cậu xoay tay quay nhé, mình đổ hạt vào giữa hai thớt đá.',pupil:'Rây thêm một lần, vỏ hạt sẽ nằm lại trên lưới.',trader:'Từng ấy thóc mà hôm nay mình chở về được hai túi bột!'},
 sail:{field:'hoist',desk:'chart',farmer:'Gió căng buồm rồi! Mình kéo dây cho thuyền rời bến.',pupil:'Tớ đánh dấu bãi đá trên hải đồ để thuyền đi vòng.',trader:'Còn một chỗ trên xe. Để mình xếp nốt chiếc bánh này.'},
 light:{field:'bake',desk:'circuit',farmer:'Đèn lò đã sáng. Bốn chiếc bánh sắp thơm rồi!',pupil:'Khi nối kín mạch trong mô hình, bóng đèn sáng lên đấy!',trader:'Bánh ra lò rồi! Mình đem đến lớp học buổi tối đây.'},
 green:{field:'replant',desk:'reuse',farmer:'Cái thùng cũ vừa khéo làm bồn cây. Cậu xem mầm xanh này!',pupil:'Mình ghép những tấm gỗ cũ lại thành kệ đựng bột.',trader:'Kho có thêm sáu chỗ để bánh nhờ những kệ gỗ này.'}
};
function custom(period,motif){return workshops[motif]||customs[period];}
export function eraGreeting(period,role,motif){
 const work=custom(period,motif);
 return work[role]||work.trader;
}
export function eraActivity(period,role,motif){return custom(period,motif)[role==='pupil'?'desk':'field'];}
export function localWork(p,period,motif){
 if(!p.working||p.walking||p.activity==='chat'||p.id<0)return p;
 // Alternate signature work and ordinary gestures without changing a route or its pause.
 if((Math.floor(p.time/7)+p.id)%3===2)return p;
 return {...p,activity:eraActivity(period,p.role,motif),historical:true};
}
