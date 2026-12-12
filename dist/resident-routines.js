import {dailyTrip,pedestrianFrame} from './residents.js';
import {activityNames} from './resident-life.js';
import {key} from './world.js';

// Needs are derived from the village clock, never accumulated per frame or
// written to a save. Each part of the day lasts five real minutes.
export function intention(w,hour,second,sky){
 const group=(w.id*7+Math.floor(w.id/5))%5;
 if(hour===3)return {need:'sleep',goal:'home',reason:'Trời tối rồi, tớ cần ngủ lấy sức.',next:'Sáng mai đi làm'};
 if(hour===1){
  const lunch=group*39;
  if(second<lunch)return {need:'work',goal:'work',reason:'Tớ chưa đói, để tớ làm nốt chút việc.',next:'Nghỉ ăn trưa',inSeconds:lunch-second};
  if(second<lunch+72)return {need:'meal',goal:'plaza',next:'Trở lại làm việc',inSeconds:lunch+72-second};
  return {need:'work',goal:'work',reason:'No bụng rồi, tớ làm tiếp đây!',next:'Nghỉ giữa buổi chiều'};
 }
 // Outdoor work and a long walk bring the break forward.
 const fatigue=(w.role==='farmer'?25:0)+Math.min(20,Math.floor(w.travel/3))+(hour===2?16:0);
 const restAt=75+group*29-fatigue;
 const play=(w.role==='pupil'||w.id%3===2)&&!['rain','snow','dust'].includes(sky);
 if(second<restAt)return {need:'work',goal:'work',
  reason:hour===0?'Sáng rồi, tớ bắt đầu công việc đây.':'Tớ còn việc cần làm trước khi trời tối.',
  next:play?'Ra sân chơi cầu':'Về nhà uống trà',inSeconds:restAt-second};
 if(second<restAt+62)return {need:play?'shuttle':'tea',goal:play?'plaza':'home',
  reason:play?'Ngồi lâu quá, tớ muốn chạy nhảy một chút.':
   ['rain','snow','dust'].includes(sky)?'Thời tiết xấu, tớ về nhà nghỉ một lát.':'Tớ khát rồi, về nhấp ngụm trà thôi!',
  next:'Trở lại làm việc',inSeconds:restAt+62-second};
 return {need:'work',goal:'work',reason:'Nghỉ một lát, tớ lại đầy sức rồi!',next:hour===0?'Ăn trưa':'Về nhà ngủ'};
}

// Replan only at a change of need or layout. The base walker keeps its job
// and household so visits, trading, and the mayor's route stay independent.
export function dayFrame(walkers,seconds,v,traffic,obstacles,day){
 const {hour,second,sky,reduce}=day;
 const tick=[hour,second,sky,reduce,!!v.service?.served.food].join('/');
 let squares;
 const routes=walkers.map(w=>{
  if(w.id<0)return w;
  const old=traffic.get(w.id),current=w.daily;
  if(current?.tick===tick)return current;
  let plan=intention(w,hour,second,sky);
  // On long routes or a busy bridge, finish the break before returning.
  // Manually changing the time of day always takes precedence.
  if(current&&current.hour===hour&&current.reduce===reduce&&!reduce&&second>=current.second&&
     plan.need==='work'&&['meal','tea','shuttle'].includes(current.plan.need)){
   const remaining=Math.ceil(current.travel+8-(seconds-(old?.delay||0)+current.offset));
   if(remaining>0)plan={...current.plan,inSeconds:remaining};
  }
  let trip=current;
  if(!trip||trip.plan.need!==plan.need||trip.reduce!==reduce){
   if(plan.goal==='plaza'&&!squares){
    squares=new Map(Object.values(v.buildings).filter(b=>b.type==='plaza').map(b=>[key(b.x,b.y),0]));
   }
   const from=old?[old.pose.x,old.pose.y]:w.points[0];
   // A new wall can cover the resident or cut off their assigned entrance.
   // Re-enter from home in that case, never interpolate through the wall.
   const start=origin=>{
    let leg=dailyTrip(v,w,origin,plan.goal,squares);
    if(!leg&&plan.goal==='plaza'){
     leg=dailyTrip(v,w,origin,'home');
     if(leg)leg.blocked=true;
    }
    return leg;
   };
   trip=start(from);
   if(!trip){traffic.delete(w.id);trip=start(w.points[0]);}
   if(reduce)traffic.delete(w.id);
   const elapsed=reduce||!old?trip.travel+.01:0;
   trip.offset=elapsed-seconds+(traffic.get(w.id)?.delay||0);
   trip.reduce=reduce;
   w.daily=trip;
  }
  trip.hour=hour;trip.second=second;
  if(trip.blocked){
   plan.goal='home';
   plan.reason=plan.need==='meal'?'Không có lối tới sân chung. Tớ về ăn ở nhà.':'Không tới sân được, tớ chơi ở hiên nhà.';
  }else if(plan.need==='meal'){
   plan.reason=v.service?.served.food?'Tớ đói rồi, ra sân chung ăn cơm thôi!':'Bụng tớ réo rồi! Tớ mang cơm hộp ra sân chung.';
  }
  trip.plan=plan;trip.tick=tick;
  return trip;
 });
 return pedestrianFrame(routes,seconds,v,traffic,obstacles);
}

export function describeDay(p,work){
 if(!p?.plan)return null;
 const {need,goal,reason,next,inSeconds}=p.plan;
 const place=goal==='home'?'Nhà ở':goal==='plaza'?'Sân chung':work;
 const action=p.waiting?'Đợi qua cầu':p.walking?'Đang trên đường':activityNames[p.activity]||'Đang làm việc';
 const upcoming=inSeconds!=null?next+' sau '+inSeconds+' giây':'Tiếp theo · '+next;
 return {action,place,reason,next:upcoming,need};
}
