// The four project chapters govern technology. Earlier settlements progress
// inside the first chapter using counters which never fall when stock is spent.
export const periods=[
 {name:'Săn bắt – hái lượm',lessons:0,
  society:'Các gia đình dựng trại và chia nhau việc tìm thức ăn.',
  culture:'Người kể chuyện dùng hình vẽ để chỉ dấu chân thú.',
  economy:'Thực phẩm kiếm được trong ngày được chia quanh bếp lửa.',
  bonus:'dispatch',
  voice:'Mình đã chia bữa rồi. Ngồi lại đây, mình chỉ cho cậu dấu chân con thú bên suối.',
  activity:'Chia bữa bên bếp lửa',input:'food',cost:1,reward:'en',gain:2},
 {name:'Làng nông nghiệp',lessons:4,
  society:'Những hộ định cư cùng giữ giống và chăm ruộng.',
  culture:'Người làm gốm in hoa văn lên vò đựng hạt.',
  economy:'Lúa thu hoạch được trữ trong kho để dành qua mùa.',
  bonus:'food',
  voice:'Nhớ để dành một vò hạt nhé. Mưa tới, cả làng còn có giống mà gieo.',
  activity:'Góp hạt cho kho giống',input:'food',cost:2,reward:'math',gain:4},
 {name:'Đô thị thời đồ đồng',lessons:10,
  society:'Thợ đúc, người ghi sổ và thương nhân tập trung quanh kho làng.',
  culture:'Dân làng khắc dấu lên đất sét để đánh dấu các kiện hàng.',
  economy:'Kho lương và trao đổi đường sông nuôi các nhóm thợ chuyên nghề.',
  bonus:'books',
  voice:'Nhìn dấu trên miếng đất sét này xem! Mình biết ngay kiện hàng thuộc về ai.',
  activity:'Lập bảng kê kho lương',input:'books',cost:2,reward:'vi',gain:4},
 {name:'Thành thị cổ đại',lessons:17,
  society:'Thợ thủ công và người bán hàng gặp nhau ở quảng trường.',
  culture:'Người kể sử và diễn viên biểu diễn trước dân thành.',
  economy:'Chợ kết nối hàng từ nhiều vùng và nuôi các xưởng trong thành.',
  bonus:'dispatch',
  voice:'Chiều nay đến sân diễn nhé. Mình được kể đoạn người lái buôn trở về thành.',
  activity:'Mở buổi kể sử ở quảng trường',input:'books',cost:3,reward:'en',gain:6},
 {name:'Làng thời trung đại',lessons:24,
  society:'Các gia đình và phường thợ cùng lo việc chung ở sân đình.',
  culture:'Hội mùa có trống, trò diễn và bữa cơm chung.',
  economy:'Ruộng làng cung cấp lương thực, phiên chợ tiêu thụ đồ thủ công.',
  bonus:'food',
  voice:'Nồi cơm hội còn thiếu một giỏ rau. Cậu đem ra sân đình giúp mình nhé?',
  activity:'Nấu cỗ hội mùa',input:'food',cost:4,reward:'en',gain:8},
 {name:'Thời công nghiệp',
  society:'Thợ máy làm việc theo ca và cùng bảo dưỡng xưởng.',
  culture:'Tiếng đồng hồ giữa phố báo hiệu đầu ca và giờ tan xưởng.',
  economy:'Máy móc giúp xưởng sản xuất hàng loạt, vận tải đưa hàng đi xa.',
  bonus:'craft',
  voice:'Nghe chuông đổi ca rồi! Mình vừa để bộ cờ lê ở bàn thợ kế bên.',
  activity:'Trang bị bàn thợ máy',input:'craft',cost:4,reward:'math',gain:10},
 {name:'Thời thông tin',
  society:'Trường học, phòng nghiên cứu và cơ sở sản xuất trao đổi tri thức.',
  culture:'Người dân ghi âm lời kể và làm kho tư liệu số của làng.',
  economy:'Dữ liệu, dịch vụ và kỹ thuật tự động hóa hỗ trợ sản xuất.',
  bonus:'books',
  voice:'Bà vừa kể chuyện mùa lũ năm xưa. Cậu giúp mình đặt tên cho bản ghi nhé!',
  activity:'Số hóa ký ức của làng',input:'books',cost:6,reward:'vi',gain:14},
 {name:'Kỷ nguyên liên hành tinh',
  society:'Các làng trên ba hành tinh phối hợp tiếp tế cho đoàn thám hiểm.',
  culture:'Các đoàn mang theo lời chào và kỷ vật của quê nhà.',
  economy:'Mỗi thuộc địa chuyên một mặt hàng và phụ thuộc vào chuyến tiếp vận.',
  bonus:'craft',
  voice:'Mình gói cả lời chào vào kiện dụng cụ. Các bạn bên trạm quỹ đạo sẽ nhận được!',
  activity:'Đóng kiện cho trạm quỹ đạo',input:'craft',cost:8,reward:'en',gain:18}
];
export function periodIndex(s){
 if(s.era>0)return 4+s.era;
 if(!s.history)return 4; // Saves from before the historical campaign started in the medieval village.
 const lessons=Object.values(s.counts).reduce((sum,n)=>sum+n,0);
 return Math.max(s.history.floor,periods.slice(0,5).findLastIndex(p=>lessons>=p.lessons));
}
export function validHistory(h){
 return h===undefined||(h&&[0,4].includes(h.floor)&&Array.isArray(h.done)&&h.done.length<=periods.length&&
  new Set(h.done).size===h.done.length&&h.done.every(i=>Number.isInteger(i)&&i>=0&&i<periods.length));
}
export function celebratePeriod(s,index){
 const p=periods[index];
 if(!Number.isInteger(index)||!p||index>periodIndex(s)||s.history?.done.includes(index))return 'Việc này chưa mở hoặc đã hoàn thành.';
 if((s.supplies?.[p.input]||0)<p.cost)return 'Kho làng chưa đủ hàng cho hoạt động này.';
 s.history??={floor:4,done:[]};
 s.supplies[p.input]-=p.cost;s.wallet[p.reward]+=p.gain;s.history.done.push(index);
 return '';
}

const oldNames={
 house:['Lều trú','Nhà mái rạ','Nhà gạch đất','Nhà có hàng hiên'],
 school:['Lều kể chuyện','Nhà truyền nghề','Nhà ghi sổ','Nhà học cột đá'],
 plaza:['Bếp lửa chung','Kho giống chung','Sân lễ bậc thềm','Sân diễn'],
 garden:['Bãi hái quả','Ruộng hạt giống','Ruộng dẫn nước','Vườn có kênh'],
 path:['Lối mòn','Đường đất','Đường nện','Đường lát đá']
};
export function periodBuildingName(type,index){
 return oldNames[type]?.[index];
}
