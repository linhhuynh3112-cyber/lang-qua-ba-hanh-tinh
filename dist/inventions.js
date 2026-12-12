import {periods,periodIndex} from './human-history.js';
// The atlas and saved celebrations use the eight original indices. A motif
// changes only the current scene. Its production bonus survives later stages.
const advances={
 2:{lessons:14,name:'Thời đồ sắt',invention:'Cối xay',bonus:1,motif:'mill',
    benefit:'Xay 2 giỏ thực phẩm được 2 túi bột thay vì 1.',landmark:'Cánh quạt gỗ và trục sắt bên sân'},
 4:{lessons:27,name:'Đại hàng hải',invention:'Xe hàng',bonus:1,motif:'sail',
    benefit:'Xe chở thêm 1 bánh mỗi chuyến khi có lối tới sân chung hoặc chợ.',landmark:'Cánh buồm vải trên cột gỗ'},
 5:{lessons:70,name:'Điện khí hóa',invention:'Lò bánh',bonus:1,motif:'light',
    benefit:'Nướng 2 túi bột được 4 bánh thay vì 3.',landmark:'Đèn điện trên cột thép'},
 6:{lessons:164,name:'Sinh thái tương lai',invention:'Kho tuần hoàn',bonus:6,motif:'green',
    benefit:'Mỗi làng có thêm 6 chỗ chứa bột và 6 chỗ chứa bánh.',landmark:'Giàn cây trên khung tái chế'}
};
const stages=periods.flatMap((p,period)=>{
 const base={period,era:Math.max(0,period-4)};
 const row={...base,name:p.name,lessons:p.lessons};
 return advances[period]?[row,{...base,...advances[period]}]:[row];
});
export function timeline(s){
 const base=periodIndex(s),total=Object.values(s.counts).reduce((a,b)=>a+b,0);
 return stages.map(row=>({...row,open:base>row.period||
  (base===row.period&&(!row.invention||total>=row.lessons))}));
}
export function currentStage(s){return timeline(s).findLast(row=>row.open);}
export function epoch(s){return currentStage(s).name;}
export function technology(s,name){
 return timeline(s).find(row=>row.open&&row.invention===name)?.bonus||0;
}

const communities={
 'Cối xay':{
  society:'Nhóm thợ rèn đổi nông cụ lấy thóc từ các hộ trồng lúa.',
  culture:'Trong hội mùa, mỗi nhà góp một nắm gạo để giã bánh chung.',
  voice:'Lưỡi cày mới xới được cả khoảnh đất cứng. Cậu ra cối xay đỡ mình một tay nhé!'
 },
 'Xe hàng':{
  society:'Thủy thủ, người vẽ bản đồ và phu xe cùng điều phối hàng ở cảng.',
  culture:'Những điệu hát từ bến xa theo thuyền về phiên chợ.',
  voice:'Nhìn lá cờ trên cột buồm kìa! Gió đã đổi chiều, mình đưa xe ra bến thôi.'
 },
 'Lò bánh':{
  society:'Thợ điện kéo dây đến các xưởng và trường học trong phố.',
  culture:'Dưới đèn đường, mọi người tụ họp nghe đài sau giờ làm.',
  voice:'Tối nay có điện rồi! Mình vừa nướng thêm một mẻ bánh cho lớp học buổi tối.'
 },
 'Kho tuần hoàn':{
  society:'Mỗi khu phố cùng quản lý một trạm thu hồi vật liệu.',
  culture:'Ngày hội đổi đồ cũ là dịp các bạn nhỏ học sửa vật dụng.',
  voice:'Thùng gỗ cũ thành kệ mới rồi. Kho của mình xếp thêm được sáu chiếc bánh đấy!'
 }
};
export function community(s){return stageCommunity(currentStage(s));}
export function stageCommunity(current){
 return communities[current.invention]||periods[current.period];
}
