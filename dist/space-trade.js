import {activeVillage,PLANETS} from './world.js';
import {breadStock} from './bread-routes.js';

export const specialties={
 moon:{name:'Cối đá trăng',product:'flour',art:'moon-geode',story:'Đá tím ở vịnh sáng được mài thành hai thớt xay.'},
 mars:{name:'Lò gương',product:'bread',art:'mars-mesa',story:'Trên đồi đỏ, những tấm gương hứng nắng cho lò bánh.'}
};

export const cargo={flour:'túi bột',bread:'bánh'};
export function kitchen(s,v){
 const {shelf,aboard,capacity}=breadStock(s,v);
 return {flour:v.pantry?.flour||0,bread:shelf,aboard,capacity};
}

// Only the two kitchens move stock. Supplies, coins and cart reservations stay put.
export function flightPlan(s,token){
 const [from,rev,to,out,back,size,...extra]=token.split('/');
 if(extra.length||from!==s.active||rev!==String(s.rev)||from===to||
    !Object.hasOwn(s.worlds,to)||!Object.hasOwn(cargo,out)||
    back===out||!(back==='empty'||Object.hasOwn(cargo,back))||!['1','2'].includes(size))
  return {error:'Chuyến đã thay đổi. Em hãy chọn lại hàng và nơi đến.'};
 const qty=Number(size),source=activeVillage(s),target=s.worlds[to];
 const stops=[{planet:from,before:kitchen(s,source)},{planet:to,before:kitchen(s,target)}];
 for(const stop of stops)stop.after={...stop.before};
 function leg(a,b,kind){
  const stock=a.before[kind],dest=b.before;
  if(stock<qty)return PLANETS[a.planet].name+' còn '+stock+' '+cargo[kind]+'. Hãy làm thêm hoặc gửi ít hơn.';
  const held=kind==='bread'?dest.aboard:0;
  if(dest.capacity-dest[kind]-held<qty)return 'Kho '+(kind==='bread'?'bánh':'bột')+' ở '+PLANETS[b.planet].name+
   ' thiếu chỗ.'+(held?' Kho giữ '+held+' chỗ cho xe bánh.':' Hãy dùng bớt hàng.');
  a.after[kind]-=qty;b.after[kind]+=qty;
 }
 const error=leg(stops[0],stops[1],out)||(back!=='empty'&&leg(stops[1],stops[0],back));
 if(error)return {error};
 const summary='Gửi '+qty+' '+cargo[out]+(back==='empty'?'':' · Nhận '+qty+' '+cargo[back]);
 return {stops,summary};
}

export function fly(s,token){
 const plan=flightPlan(s,token);
 if(plan.error)return plan.error;
 for(const {planet,before,after} of plan.stops){
  const v=s.worlds[planet],pantry=v.pantry??={};
  for(const kind of Object.keys(cargo)){
   if(after[kind]===before[kind])continue;
   pantry[kind]=after[kind];
   if(after[kind]>before[kind])v.receivedAt=Date.now();
  }
 }
 return plan;
}
