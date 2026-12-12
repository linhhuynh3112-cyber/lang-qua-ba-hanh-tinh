import {periodIndex,periods} from './human-history.js';
import {buildingBonus} from './reward-bonus.js';
import {activeVillage,capacity,key} from './world.js';
import {connectedWorkplaces} from './residents.js';

export const goods={
 food:{name:'Giỏ thực phẩm',order:'Dọn bữa cơm làng',use:'phần ăn',place:'Bàn cơm',benefit:'Bếp tập thể giúp mỗi ca chăm thêm 2 người.'},
 books:{name:'Bộ học liệu',order:'Mở góc đọc sách',use:'bộ sách',place:'Kệ sách',benefit:'Góc đọc có sách trồng trọt. Mỗi cơ sở thực phẩm làm thêm 1 giỏ/ca.'},
 craft:{name:'Kiện dụng cụ',order:'Mở bàn sửa đồ',use:'bộ dụng cụ',place:'Bàn thợ',benefit:'Bàn thợ có xe đẩy. Làng chuyển thêm 2 suất/ca.'}
};
const roles={
 house:['people','người có thể nhận hàng'],garden:['food','giỏ rau'],pond:['food','giỏ cá'],
 greenhouse:['food','giỏ nông sản'],school:['books','bộ vở học'],library:['books','bộ sách'],
 centre:['books','bộ thí nghiệm'],workshop:['craft','kiện đồ nghề'],station:['craft','kiện linh kiện'],
 plaza:['dispatch','suất phân phát'],market:['dispatch','suất trao đổi'],dock:['dispatch','suất vận chuyển'],hall:['dispatch','suất tiếp khách']
};
export function contribution(b,race,next=false){
 const [k,n]=buildingBonus[b.type],pct=n*b.level;
 return serviceDescription(b,race,next)+' · +'+pct+(next?' → '+(pct+n):'')+'% tối đa '+({math:'Vàng',vi:'Năng lượng',en:'Điểm ngoại giao'})[k]+' khi học hoặc làm nhiệm vụ';
}
function serviceDescription(b,race,next){
 if(b.type==='bridge')return 'Nối hai bờ để người và hàng tới công trình bên kia.';
 if(b.type==='path')return 'Cư dân ưu tiên đi trên đường lát khi tới nơi làm việc.';
 const n=capacity(b,race),after=next?' → '+capacity({...b,level:b.level+1},race):'';
 return n+after+' '+roles[b.type][1]+(b.type==='house'?'':' mỗi ca');
}
const empty=()=>({food:0,books:0,craft:0});
export function turnNumber(s){return Object.values(s.worlds).reduce((n,v)=>n+(v.service?.runs||0),0);}
export function availableTurns(s){return 1+Object.values(s.counts).reduce((a,b)=>a+b,0)-turnNumber(s);}
export function forecast(s){
 const village=activeVillage(s),open=connectedWorkplaces(village),output=empty();
 let people=0,dispatch=0;
 const idle=[],served=village.service?.served||empty();
 const sites=[];
 for(const b of Object.values(village.buildings)){
  if(!roles[b.type])continue;
  if(!open.has(key(b.x,b.y))){idle.push(b);continue;}
  const [role]=roles[b.type],n=capacity(b,s.race);
  if(role==='people')people+=n;
  else if(role==='dispatch')dispatch+=n;
  else {
   const made={[role]:n+(role==='food'&&served.books>=8?1:0)};
   if(b.type==='school'&&b.track)made[b.track]=2;
   for(const [kind,qty] of Object.entries(made))output[kind]+=qty;
   sites.push({x:b.x,y:b.y,type:b.type,level:b.level,made});
  }
 }
 const local={...output};
 for(const k of [village.specialty,village.stall])if(k&&output[k])output[k]++;
 if(people&&served.food>=8)people+=2;
 if(dispatch&&served.craft>=8)dispatch+=2;
 const period=periodIndex(s);
 if(s.history?.done.includes(period)){
  const bonus=periods[period].bonus;
  if(bonus==='dispatch'){if(dispatch>0)dispatch++;}
  else if(output[bonus]>0)output[bonus]++;
 }
 const stock=s.supplies||empty(),limit=Math.min(people,dispatch),delivery=empty();
 for(const g of Object.keys(goods))delivery[g]=Math.min(stock[g]+output[g],limit);
 const bonus=empty();
 for(const g of Object.keys(goods))bonus[g]=output[g]-local[g];
 return {stock,output,people,dispatch,delivery,idle,sites,bonus};
}
export function serve(s,kind,expected){
 if(!Object.hasOwn(goods,kind)||expected!==turnNumber(s)||availableTurns(s)<=0)return 'Ca đã được xử lý hoặc chưa có lượt mới.';
 const f=forecast(s),sent=f.delivery[kind];
 if(!sent)return 'Làng cần nguồn hàng, nhà ở và điểm phân phát có lối đi.';
 const v=activeVillage(s),record=v.service??={runs:0,served:empty(),last:kind};
 const before={...f.stock};
 s.supplies??=empty();
 for(const g of Object.keys(goods))s.supplies[g]+=f.output[g];
 s.supplies[kind]-=sent;
 record.deliveredAt=Date.now();record.runs++;record.served[kind]+=sent;record.last=kind;
 // This receipt stays in memory only. Replays never call serve or recalculate past bonuses.
 return {sent,kind,receipt:{planet:v.planet,number:record.runs,before,after:{...s.supplies},
  output:f.output,bonus:f.bonus,sites:f.sites,kind,sent}};
}
const validGoods=o=>o&&Object.keys(goods).every(k=>Number.isSafeInteger(o[k])&&o[k]>=0);
export function validEconomy(s){
 if(s.supplies!==undefined&&!validGoods(s.supplies))return false;
 return Object.values(s.worlds).every(v=>v.service===undefined||v.service&&Number.isSafeInteger(v.service.runs)&&v.service.runs>0&&validGoods(v.service.served)&&Object.hasOwn(goods,v.service.last))&&availableTurns(s)>=0;
}

export function schoolOrder(s,kind){
 const v=activeVillage(s);
 if(!['garden','workshop'].includes(kind)||!Object.values(v.buildings).some(b=>b.type==='school'&&b.level>=2))return 'Hãy mở góc đọc ở trường trước.';
 if(v.bookOrders?.includes(kind))return 'Đơn này đã được giao.';
 if((s.supplies?.books||0)<3)return 'Em cần 3 bộ học liệu trong kho.';
 s.supplies.books-=3;(v.bookOrders??=[]).push(kind);return '';
}

export function practicalOrder(s,track,expected){
 const v=activeVillage(s),count=v.practicalOrders||0;
 if(!['food','craft'].includes(track)||count!==expected||!Object.values(v.buildings).some(b=>b.type==='school'&&b.track===track))return 'Hãy mở đúng lớp thực hành.';
 if((s.supplies?.[track]||0)<3)return 'Cần 3 kiện sản phẩm để hoàn thành bài thực hành.';
 s.supplies[track]-=3;s.supplies.books+=2;v.practicalOrders=count+1;return '';
}
