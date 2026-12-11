import {periods,periodIndex} from './human-history.js';
const advances=[
 [2,14,'Thời đồ sắt','Cối xay',1],
 [4,27,'Đại hàng hải','Xe hàng',1],
 [5,70,'Điện khí hóa','Lò bánh',1],
 [6,164,'Sinh thái tương lai','Kho tuần hoàn',6]
];
export function timeline(s){
 const base=periodIndex(s),total=Object.values(s.counts).reduce((a,b)=>a+b,0);
 return periods.flatMap((p,i)=>{
  const rows=[{name:p.name,open:base>=i}];
  const tech=advances.find(a=>a[0]===i);
  if(tech){
   const [,lessons,name,invention,bonus]=tech;
   rows.push({name,invention,lessons,bonus,open:base>i||base===i&&total>=lessons});
  }
  return rows;
 });
}
export function epoch(s){return timeline(s).filter(row=>row.open).at(-1).name;}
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
export function community(s){
 const current=timeline(s).filter(row=>row.open).at(-1);
 return communities[current.invention]||periods[periodIndex(s)];
}
