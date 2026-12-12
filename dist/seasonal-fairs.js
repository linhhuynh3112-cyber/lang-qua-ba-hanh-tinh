import {activeVillage} from './world.js';
import {seasonAt} from './climate.js';

export const fairs=[
 {title:'Hội hoa xuân',piece:'khóm hoa',slots:[1,3,5],
  request:'Mầm muốn trồng 3 khóm hoa. Bắt đầu từ ô 1, cứ trồng một ô lại để trống một ô.',
  hint:'Để trống ô 2 rồi trồng tiếp. Sau đó em bỏ qua ô nào?',
  result:'Mầm đã có một luống hoa xen kẽ lối đi cho các bạn tới ngắm.'},
 {title:'Hội thuyền hè',piece:'thuyền',slots:[2,3,4],
  request:'Giúp Vy đón 3 thuyền ở 3 bến liền nhau. Thuyền ở giữa cập bến số 3.',
  hint:'Chọn bến 3 và hai bến ngay sát hai bên.',
  result:'Ba thuyền đã cập bến cạnh nhau. Vy đón cả đoàn lên chơi hội!'},
 {title:'Hội trăng thu',piece:'đèn sao',slots:[1,2,5],
  request:'Treo 3 đèn sao cho Giấy. Đặt hai đèn ở hai đầu dây, chiếc còn lại ngay bên trái số 3.',
  hint:'Hai đầu dây là số 1 và 5. Số nào đứng ngay trước số 3?',
  result:'Giấy dẫn các bạn đi rước đèn dưới trăng. Từ xa đã thấy hai đầu dây sáng rực!'},
 {title:'Hội lửa đông',piece:'bếp lửa',slots:[2,3,5],
  request:'Bà Thu cần 3 bếp lửa để nướng khoai. Để trống ô 1 và ô 4 cho các bạn mang khoai vào nhé!',
  hint:'Bỏ qua hai lối đi. Chọn tất cả các ô còn lại.',
  result:'Mẻ khoai đầu tiên đã chín. Bà Thu mời cả làng quây quần bên bếp.'}
];

export function validStamps(stamps){
 return stamps===undefined||(Array.isArray(stamps)&&stamps.length<=4&&new Set(stamps).size===stamps.length&&
  stamps.every(i=>Number.isInteger(i)&&i>=0&&i<4));
}

// Keep the original daily gift independent of the faster, local season cycle.
const dayMs=86400000,offset=7*3600000;
export function calendar(s,now=Date.now()){
 const v=activeVillage(s),{round,season,endsAt}=seasonAt(v,now/1000);
 const day=Math.floor((now+offset)/dayMs);
 const event=v.planet+'/'+round;
 return {season,event,token:s.rev+'/'+event+'/'+day,day,donated:(v.fairDay??-1)>=day,
  nextFair:endsAt*1000,refreshAt:Math.min(endsAt*1000,(day+1)*dayMs-offset)};
}

const expired='Lịch hội hoặc làng đã đổi. Em hãy xem lại hội đang mở.';
export function shareBread(s,token,now=Date.now()){
 const v=activeVillage(s),current=calendar(s,now);
 if(token!==current.token)return expired;
 if(current.donated)return 'Làng đã góp bánh hôm nay.';
 if(!v.pantry?.bread)return 'Em hãy nướng bánh trước.';
 v.pantry.bread--;v.fairDay=current.day;s.wallet.en+=3;
 return '';
}

export function finishFair(s,token,picks,now=Date.now()){
 const {season,token:expected}=calendar(s,now);
 if(token!==expected)return {error:expired};
 const v=activeVillage(s),fair=fairs[season];
 if(!Array.isArray(picks)||picks.length!==3||!fair.slots.every(n=>picks.includes(n))){
  return {correct:false,message:fair.hint};
 }
 if(v.fairStamps?.includes(season))return {correct:true,readOnly:true};
 (v.fairStamps??=[]).push(season);
 return {correct:true};
}
