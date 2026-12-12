import {activeVillage,key,PLANETS} from './world.js';
import {connectedWorkplaces} from './residents.js';
import {technology} from './inventions.js';

function levels(v,types,open){
 return Object.values(v.buildings).reduce((n,b)=>
  n+(types.includes(b.type)&&(!open||open.has(key(b.x,b.y)))?b.level:0),0);
}
function cartSize(s,v,open){
 const stalls=levels(v,['plaza','market'],open);
 return stalls?stalls+technology(s,'Xe hàng'):0;
}
export function capacityFor(s,v){
 return 12+technology(s,'Kho tuần hoàn')+6*levels(v,['market']);
}

// Bread leaves the shelf at dispatch. Keep the empty spaces for a possible return.
export function breadStock(s,v){
 const shelf=v.pantry?.bread||0,aboard=v.freight?.lot?.qty||0,capacity=capacityFor(s,v);
 return {shelf,aboard,capacity,free:Math.max(0,capacity-shelf-aboard)};
}

const runs=v=>v.service?.runs||0;
function schoolStock(v){
 const served=v.freight?.school;
 return served?Math.max(0,served.left-(runs(v)-served.at)):0;
}
export function routes(s){
 const v=activeVillage(s),open=connectedWorkplaces(v),stock=breadStock(s,v);
 const seats=cartSize(s,v,open),schools=levels(v,['school'],open);
 const demand=Math.max(0,schools*2-schoolStock(v));
 // Quoting on shelf + vehicle prevents a free price rise just by loading the cart.
 const price=Math.max(1,4-Math.floor((stock.shelf+stock.aboard)/4));
 const options=[
  {to:'school',name:'Bữa xế ở trường',price:price+Math.min(2,demand),room:demand,
   note:!schools?'Cần lối tới trường.':demand?'Cần thêm '+demand+' bánh':'Đã đủ bánh. Sau một ca, trường cần thêm 1 bánh.'},
  {to:'market',name:'Phiên chợ',price,room:seats,note:seats?'Nhận cả chuyến':'Cần sân chung hoặc chợ có lối đi.'}
 ];
 for(const target of Object.values(s.worlds)){
  if(target===v)continue;
  const {free,capacity}=breadStock(s,target);
  options.push({to:target.planet,name:PLANETS[target.planet].name,room:free,price:0,
   note:free?'Kho còn '+free+'/'+capacity+' chỗ':'Kho đã đầy. Dùng bớt bánh ở làng này.'});
 }
 for(const r of options){
  r.max=Math.min(r.room,seats,stock.aboard||stock.shelf);
  if(stock.aboard>r.max||!r.max){
   r.reason=!seats?'Mở lối tới sân chung hoặc chợ.':!r.room?r.note:
    stock.aboard>seats?'Xe thiếu chỗ. Mở lại lối tới sân chung hoặc chợ.':
    stock.aboard?'Chỉ còn chỗ cho '+r.room+' bánh.':'Cần nướng bánh trước.';
  }
 }
 return {stock,seats,options};
}

export function moveBread(s,token){
 const [planet,rev,op,to,size,...extra]=token.split('/'),v=activeVillage(s);
 if(planet!==s.active||rev!==String(s.rev)||extra.length)return 'Em hãy xem lại chuyến xe ở làng hiện tại.';
 const lot=v.freight?.lot;
 if(op==='return'&&lot&&to===undefined){
  v.pantry.bread+=lot.qty;
  delete v.freight.lot;
  return '';
 }
 const {options}=routes(s),route=options.find(r=>r.to===to);
 if(!route)return 'Chọn lại nơi nhận bánh.';
 if(route.reason)return route.reason;
 if(op==='load'&&!lot&&['one','max'].includes(size)){
  if(v.pantry.bread>capacityFor(s,v))return 'Kho vượt sức chứa. Hãy góp bánh cho lễ hội hoặc xây thêm chợ.';
  const qty=size==='one'?1:route.max;
  v.pantry.bread-=qty;
  (v.freight??={}).lot={id:s.rev+1,to,qty};
  return '';
 }
 if(!lot||size!==undefined)return 'Hãy xem lại xe bánh.';
 if(op==='redirect'&&to!==lot.to){
  lot.to=to;
  return '';
 }
 if(op!=='deliver'||to!==lot.to)return 'Hãy xem lại nơi nhận bánh.';
 const gold=route.price*lot.qty;
 if(!Number.isSafeInteger(s.wallet.math+gold))return 'Ví đã đầy. Hãy dùng bớt vàng.';
 if(gold){
  s.wallet.math+=gold;
  v.exchangedAt=Date.now();
  if(to==='school')v.freight.school={at:runs(v),left:schoolStock(v)+lot.qty};
 }else{
  const target=s.worlds[to],pantry=target.pantry??={};
  pantry.bread=(pantry.bread||0)+lot.qty;
  target.receivedAt=Date.now();
 }
 v.freight.last={...lot,gold};
 delete v.freight.lot;
 return '';
}

export function validFreight(s,v){
 const f=v.freight;
 if(f===undefined)return true;
 const record=o=>o&&typeof o==='object'&&!Array.isArray(o);
 const natural=n=>Number.isSafeInteger(n)&&n>=0;
 // A blocked road can stall an existing lot, but must not invalidate its save.
 const maxLoad=cartSize(s,v);
 const validLot=l=>record(l)&&natural(l.id)&&l.id>0&&l.id<=s.rev&&natural(l.qty)&&l.qty>0&&l.qty<=maxLoad&&
  typeof l.to==='string'&&(['school','market'].includes(l.to)||l.to!==v.planet&&Object.hasOwn(s.worlds,l.to));
 if(!record(f))return false;
 if(f.lot!==undefined&&(!validLot(f.lot)||!natural(v.pantry?.bread)||
    f.lot.qty>capacityFor(s,v)-v.pantry.bread))return false;
 if(f.school!==undefined&&(!record(f.school)||!natural(f.school.at)||f.school.at>runs(v)||
    !natural(f.school.left)||f.school.left>2*levels(v,['school'])))return false;
 if(f.last!==undefined){
  const l=f.last;
  if(!validLot(l)||!natural(l.gold)||f.lot&&l.id>=f.lot.id)return false;
  if(Object.hasOwn(s.worlds,l.to))return l.gold===0;
  if(l.gold%l.qty||l.gold<l.qty||l.gold>6*l.qty)return false;
 }
 return true;
}
