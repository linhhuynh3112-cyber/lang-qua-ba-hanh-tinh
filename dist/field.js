import {payReward} from './reward-bonus.js';
// One saved investigation per village founder. Every reward is coupled to a single transition.
import {checkEra} from './world.js';
import {guideName} from './adventure.js';
export const flowers=[
 ['Cúc vàng','yellow','#ffd45e','cánh nhỏ xếp nhiều lớp','✹'],
 ['Violet tím','purple','#b494ed','năm cánh tím mềm','✿'],
 ['Mào gà đỏ','red','#ed7066','cụm hoa đỏ nhung như chiếc mào','❦'],
 ['Cúc họa mi trắng','white','#fff6de','cánh trắng dài quanh nhụy vàng','✾']
];
export function plan(s){
 const variant=s.seed%3,a=8+2*variant,b=12+2*(s.seed%4);
 return {a,b,total:a+b,variant,seed:s.seed%4,target:Math.floor(s.seed/4)%2,tray:4+s.seed%3};
}
// Two parcel sizes and two independent facts give every market order one solution.
export function bakeryOrder(s){
 const batch=field(s).deliveries||0;
 const largeSize=3+(s.seed+batch)%3,small=1+(Math.floor(s.seed/5)+batch)%4;
 const large=1+(Math.floor(s.seed/7)+Math.floor(batch/2))%3;
 return {batch,largeSize,parcels:small+large,cakes:2*small+largeSize*large};
}
export function field(s){
 return s.fieldwork??{cake:s.journal?.[0]?.done?3:s.journal?.[0]?1:0,path:s.journal?.[0]?.path??1,garden:0,beds:[],marks:{},attempts:{},proof:-1,seedProof:-1,active:s.journal?.[0]?.done?'garden':'cake'};
}
const skills={count:['math','m-subtract'],note:['vi','vi-reading'],water:['math','m-subtract'],seed:['vi','vi-reading'],route:['en','en-vocabulary']};
export const descriptions={count:'Đối chiếu số bánh đã giao và số còn lại',note:'Dùng lời nhắn để suy ra người nhận',water:'Chia nước theo nhu cầu từng luống',seed:'Đối chiếu đặc điểm của hạt với sổ cây',route:'Nghe yêu cầu tiếng Anh và chọn đúng lối'};
export function applyField(s,op,v){
 const f=s.fieldwork??=field(s),p=plan(s);
 const skill=op.startsWith('cake')?(f.path?'note':'count'):f.garden===0?'water':f.garden<=2?'seed':'route';
 const log=(k)=>f.attempts[k]??={wrong:0,hint:false};
 function miss(k,message){log(k).wrong++;return {message};}
 function award(k){
  if(f.marks[k])return;
  const a=log(k);f.marks[k]=a.hint?'sau gợi ý':a.wrong?'sau khi tự sửa':'ngay lần đầu';
  const [subject,id]=skills[k];payReward(s,subject,{math:12,vi:10,en:8}[subject]);s.counts[subject]++;s.progress[subject][id]=(s.progress[subject][id]||0)+1;checkEra(s);
 }
 if(op==='where'&&['cake','garden'].includes(v)){f.active=v;return;}
 if(op==='cake-path'&&f.cake<2&&[0,1].includes(v)){f.path=v;f.cake=1;f.proof=-1;return;}
 if(op==='cake-hint'&&f.cake===1||op==='garden-hint'&&[0,1,3].includes(f.garden)){log(skill).hint=true;return;}
 if(op==='cake-proof'&&f.cake===1&&f.path===1&&Number.isInteger(v)&&v>=0&&v<3){f.proof=v;if(v!==1)return miss('note','Dòng này kể việc giao bánh. Tìm những chữ nói về người ở lại bên bếp.');return;}
 if(op==='cake-answer'&&f.cake===1){
  if(f.path===1&&f.proof!==1)return miss('note','Chạm vào những chữ cho biết ai đã làm bánh.');
  if(f.path?v!=='chef':v!==1)return miss(skill,f.path?'Người giao bánh đã đi. Ai là người đứng hấp bánh từ sáng?':'Hai mâm vẫn ở bếp. Hãy trừ cả hai mâm và số bánh đã giao khỏi số đã hấp.');
  award(skill);f.cake=2;return;
 }
 if(op==='cake-give'&&f.cake===2){
  s.journal??={};s.journal[0]={path:f.path,start:s.counts[f.path?'vi':'math'],done:true};f.cake=3;f.active='garden';return;
 }
 if(op==='bakery-pack'&&f.cake===3&&Array.isArray(v)){
  const [batch,small,large]=v,order=bakeryOrder(s);
  if(batch!==order.batch)return {error:'Mẻ này đã giao. Em xem lại phiếu mới nhé.'};
  if(![small,large].every(n=>Number.isInteger(n)&&n>=0&&n<=20))return {message:'Nhập số gói từ 0 đến 20 cho cả hai loại.'};
  const parcels=small+large,cakes=2*small+order.largeSize*large;
  if(parcels!==order.parcels||cakes!==order.cakes)return {message:`Em đã xếp ${parcels}/${order.parcels} gói và ${cakes}/${order.cakes} bánh. `+(parcels===order.parcels?'Thử đổi một gói sang cỡ kia.':'Kiểm lại tổng số gói trước nhé.')};
  f.deliveries=batch+1;return {message:'Ghe đã nhận đủ '+cakes+' bánh hoa trong '+parcels+' gói!'};
 }
 if(op==='water'&&f.garden===0&&Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=99)){
  if(v[0]+v[1]>p.total)return miss('water','Nguồn chỉ có '+p.total+' lít. Hai van đang cần thêm '+(v[0]+v[1]-p.total)+' lít. Nước chưa chảy, em hãy chia lại.');
  f.valves=v;
  if(v[0]!==p.a||v[1]!==p.b){
   const gaps=[p.a-v[0],p.b-v[1]];return miss('water',gaps.map((n,i)=>'Luống '+(i?'tím':'vàng')+' '+(n===0?'vừa đủ':(n>0?'thiếu ':'thừa ')+Math.abs(n)+' lít')).join('. ')+'. Chỉnh van rồi thử lại nhé.');
  }
  award('water');f.garden=1;return;
 }
 if(op==='seed-proof'&&f.garden===1&&[0,1,2].includes(v)){f.seedProof=v;if(v!==1)return miss('seed','Màu túi và ngày gieo dùng cho nhiều hạt. Tìm đặc điểm riêng của cánh hoa.');return;}
 if(op==='tray'&&f.garden===1){
  if(f.seedProof!==1||v!==p.seed)return miss('seed','Đọc lại đặc điểm “'+flowers[p.seed][3]+'” rồi đối chiếu tên trong sổ.');
  award('seed');f.garden=2;return;
 }
 if(op==='plant'&&f.garden===2&&Number.isInteger(v)&&flowers[v]){
  if(f.beds.includes(v))return {message:'Chọn một loài khác cho luống bên phải.'};
  f.beds.push(v);if(f.beds.length===2)f.garden=3;return;
 }
 if(op==='return-guest'&&f.garden===4&&Array.isArray(v)){
  const [visit,side]=v;
  if(visit!==(f.visits||0))return {error:'Vị khách này đã đến nơi.'};
  if(![0,1].includes(side))return {error:'Chọn một trong hai luống hoa.'};
  if(side!==guestTarget(s))return {message:'Khách nhìn thấy hoa '+flowers[f.beds[side]][0]+'. Nghe lại lời khách rồi thử lối kia nhé.'};
  f.visits=visit+1;return {message:'Khách đã tới đúng khóm '+flowers[f.beds[side]][0]+'!'};
 }
 if(op==='route'&&f.garden===3&&[0,1].includes(v)){
  f.route=v;if(v!==p.target)return miss('route','“I see '+flowers[f.beds[v]][1]+' flowers here.” Khách chỉ vào màu hoa trước mặt. Nghe lại lời nhờ nhé.');
  award('route');f.garden=4;return;
 }
 return {error:'Chặng này đã đổi. Hãy mở lại sổ để xem tiến độ.'};
}
export function validField(f){
 if(f===undefined)return true;
 const between=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 return !!f&&(f.deliveries===undefined||Number.isSafeInteger(f.deliveries)&&f.deliveries>=0)&&(f.visits===undefined||Number.isSafeInteger(f.visits)&&f.visits>=0)&&between(f.cake,3)&&between(f.path,1)&&between(f.garden,4)&&['cake','garden'].includes(f.active)&&Array.isArray(f.beds)&&new Set(f.beds).size===f.beds.length&&f.beds.every(i=>between(i,3))&&(f.garden>=3?f.beds.length===2:f.garden===2?f.beds.length<2:!f.beds.length)&&f.marks&&f.attempts&&Object.entries(f.marks).every(([k,v])=>Object.hasOwn(skills,k)&&['sau gợi ý','sau khi tự sửa','ngay lần đầu'].includes(v))&&Object.entries(f.attempts).every(([k,a])=>Object.hasOwn(skills,k)&&a&&Number.isInteger(a.wrong)&&a.wrong>=0&&typeof a.hint==='boolean')&&(!f.valves||Array.isArray(f.valves)&&f.valves.length===2&&f.valves.every(i=>between(i,99)));
}
export const chef=s=>guideName(s.race,0);

export function guestTarget(s,visit=field(s).visits||0){
 const first=(Math.floor(s.seed/4)+1)%2;
 if(visit<2)return (first+visit)%2;
 return (Math.imul(s.seed^visit,2654435761)>>>29)%2;
}
export function guestRequest(s){
 const f=field(s),again=f.garden===4,visit=f.visits||0;
 const side=again?guestTarget(s):plan(s).target;
 const colour=flowers[f.beds[side]][1];
 if(again&&visit%3===1){
  const direction=side?'right':'left';
  return {line:'At the gate, turn '+direction+'. Please show me the flowers.',clip:direction};
 }
 if(again&&visit%3===2){
  const other=flowers[f.beds[1-side]][1];
  return {line:'I saw the '+other+' flowers yesterday. Can we see the other flowers today?',clip:'other-'+other};
 }
 return {line:'Please take me to the '+colour+' flowers.',clip:colour};
}
