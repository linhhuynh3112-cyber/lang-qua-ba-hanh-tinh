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
// A shift can run one extra recipe at a single connected site. Its ordinary
// output and village bonuses are available first, never the extra batch itself.
export const recipes={
 food:{label:'Chăm cây',task:'Đọc sổ tay để chăm cây',sites:['garden','greenhouse'],cost:{books:2},yield:2},
 books:{label:'Làm mô hình',task:'Làm mô hình nông sản',sites:['school','library','centre'],cost:{craft:1,food:1},yield:2},
 craft:{label:'Chế tạo',task:'Làm dụng cụ theo bản vẽ và lo bữa cho thợ',sites:['workshop','station'],cost:{books:1,food:1},yield:2}
};
export function planShift(f,kind,{recipe='plain',batches=1,one=false}={}){
 if(!Object.hasOwn(goods,kind)||!Number.isInteger(batches)||batches<1||batches>3||
    typeof one!=='boolean'||(recipe==='plain'?batches!==1:!Object.hasOwn(recipes,recipe)))
  return {error:'Em hãy chọn lại cách làm hàng.'};
 const output={...f.output},used=empty(),after=empty(),sites=f.sites.slice();
 let chain=null;
 if(recipe!=='plain'){
  const rule=recipes[recipe];
  const site=sites.filter(b=>rule.sites.includes(b.type)).sort((a,b)=>b.level-a.level)[0];
  if(!site)return {error:'Cần cơ sở có lối đi từ nhà dân.',missingSite:rule.sites};
  if(batches>site.level)return {error:'Cơ sở này chỉ làm thêm được '+site.level+' mẻ mỗi ca.',limit:site.level};
  const gaps=[];
  for(const [k,n] of Object.entries(rule.cost)){
   used[k]=n*batches;
   const gap=used[k]-f.stock[k]-output[k];
   if(gap>0)gaps.push({kind:k,gap});
  }
  if(gaps.length){
   const list=gaps.map(g=>g.gap+' '+goods[g.kind].name.toLowerCase());
   return {error:'Còn thiếu '+list.join(' và ')+' sau khi tính cả hàng mới.',gaps,limit:site.level};
  }
  const extra=rule.yield*batches;
  chain={recipe,batches,extra,site:{type:site.type,x:site.x,y:site.y,level:site.level}};
  output[recipe]+=extra;
  sites[sites.indexOf(site)]={...site,made:{...site.made,[recipe]:site.made[recipe]+extra}};
 }
 for(const k of Object.keys(goods)){
  after[k]=f.stock[k]+output[k]-used[k];
  if(!Number.isSafeInteger(after[k]))return {error:'Số hàng quá lớn. Em hãy dùng bớt hàng trong kho.'};
 }
 const sent=Math.min(after[kind],f.people,f.dispatch,one?1:Infinity);
 after[kind]-=sent;
 return {before:{...f.stock},output,used,after,sites,chain,bonus:f.bonus,kind,sent};
}
export function serve(s,kind,expected,options){
 if(!Object.hasOwn(goods,kind)||expected!==turnNumber(s)||availableTurns(s)<=0)return 'Ca đã được xử lý hoặc chưa có lượt mới.';
 const plan=planShift(forecast(s),kind,options);
 if(plan.error)return plan.error;
 const {sent}=plan;
 if(!sent)return 'Làng cần nguồn hàng, nhà ở và điểm phân phát có lối đi.';
 const v=activeVillage(s),record=v.service??={runs:0,served:empty(),last:kind};
 Object.assign(s.supplies??=empty(),plan.after);
 record.deliveredAt=Date.now();record.runs++;record.served[kind]+=sent;record.last=kind;
 // This receipt stays in memory only. Replays never call serve or recalculate past bonuses.
 return {sent,kind,receipt:{planet:v.planet,number:record.runs,...plan}};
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
