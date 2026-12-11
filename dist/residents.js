import {chooseActivity} from './resident-life.js';
import {capacity, directions, inVillage, key, terrainAt} from './world.js';

const openSpace = new Set(['path','bridge','plaza']);
const workTypes = {
 garden:'farmer', greenhouse:'farmer', pond:'farmer',
 library:'pupil', school:'pupil', centre:'pupil'
};

function passable(v,x,y){
 if(!inVillage(v,x,y)) return false;
 const b=v.buildings[key(x,y)];
 if(b) return openSpace.has(b.type);
 const t=terrainAt(v,x,y);
 return !t.wet && !(t.vegetation && Math.abs(x)+Math.abs(y)>5);
}
function canStep(v,a,b){
 const dx=b[0]-a[0];
 for(const [x,y] of [a,b]){
  const cell=v.buildings[key(x,y)];
  if(cell?.type==='bridge' && (cell.direction==='x')!==Boolean(dx)) return false;
 }
 return Math.abs(terrainAt(v,...a).height-terrainAt(v,...b).height)<=1;
}
function doors(v,b){
 if(b.type==='plaza') return [[b.x,b.y]];
 return [[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>[b.x+dx,b.y+dy]).filter(([x,y])=>passable(v,x,y)&&canStep(v,[b.x,b.y],[x,y]));
}

// Dijkstra on the pedestrian network. The cost of a paved street is lower
// than grass. Solid buildings, water, and the sides of bridges are barriers.
export function findWalk(v,home,job){
 const from=doors(v,home),to=doors(v,job);
 if(!from.length||!to.length) return [];
 // Use the home's first accessible entrance consistently.
 const start=from[0],targets=new Map(to.map((p,i)=>[key(...p),i*.38]));
 return walkTo(v,start,targets);
}
function walkTo(v,start,targets){
 const queue=[{p:start,cost:0}],prev=new Map(),best=new Map([[key(...start),0]]);
 let goal=null,goalCost=Infinity;
 while(queue.length){
  queue.sort((a,b)=>b.cost-a.cost);
  const {p,cost}=queue.pop(),k=key(...p);
  if(cost>goalCost) break;
  if(best.get(k)!==cost) continue;
  if(targets.has(k) && cost+targets.get(k)<goalCost){goal=k;goalCost=cost+targets.get(k);}
  for(const [dx,dy] of directions){
   const n=[p[0]+dx,p[1]+dy],nk=key(...n);
   if(!passable(v,...n)||!canStep(v,p,n)) continue;
   const type=v.buildings[nk]?.type;
   const road=type==='path'||type==='bridge';
   const next=cost+(road ? .66 : 1);
   if((best.get(nk)??Infinity)<=next) continue;
   best.set(nk,next);prev.set(nk,k);queue.push({p:n,cost:next});
  }
 }
 const path=[];
 while(goal){path.push(goal.split(',').map(Number));goal=prev.get(goal);}
 return path.reverse();
}

// Round turns inside the current walkable tile.
function roundedRoute(points){
 const result=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1];
  const ab=Math.hypot(a[0]-b[0],a[1]-b[1]),bc=Math.hypot(c[0]-b[0],c[1]-b[1]);
  const r=Math.min(.22,ab/3,bc/3);
  if(!r){result.push(b);continue;}
  const before=b.map((n,k)=>n+(a[k]-n)*r/ab),after=b.map((n,k)=>n+(c[k]-n)*r/bc);
  for(let j=0;j<=4;j++){const t=j/4;result.push(b.map((n,k)=>(1-t)**2*before[k]+2*(1-t)*t*n+t*t*after[k]));}
 }
 result.push(points.at(-1));return result;
}
function doorstep(building,p,amount){
 const dx=building.x-p[0],dy=building.y-p[1];
 return [p[0]+dx*amount,p[1]+dy*amount];
}
export function makeResidents(v,race){
 const places=Object.values(v.buildings);
 const homes=places.filter(b=>b.type==='house').slice(0,18);
 const jobs=places.filter(b=>b.type!=='house'&&capacity(b,race)>0).slice(0,50);
 const residents=[],routes=new Map(),workSlots=new Map();
 for(let slot=0;slot<5;slot++){
  for(const [h,home] of homes.entries()){
   if(slot>=capacity(home,race)||!jobs.length||residents.length>=38) continue;
   const job=jobs[(slot+h)%jobs.length],id=h*5+slot,routeId=key(home.x,home.y)+'/'+key(job.x,job.y);
   if(!routes.has(routeId)) routes.set(routeId,findWalk(v,home,job));
   const steps=routes.get(routeId);
   if(!steps.length) continue;
   const role=workTypes[job.type]||'trader',lane=((id*7)%13-6)*.017;
   const jobKey=key(job.x,job.y),seat=workSlots.get(jobKey)||0;
   workSlots.set(jobKey,seat+1);
   const dest=steps.at(-1),work=doorstep(job,dest,.30);
   const spread=(seat%3-1)*.24;
   work[0]+=(dest[1]-job.y)*spread;work[1]-=(dest[0]-job.x)*spread;
   if(job.type==='plaza'){work[0]+=.33;work[1]+=(seat%3-1)*.27+.18;}
   const start=doorstep(home,steps[0],.31),front=steps[0],space=(slot%3-1)*.24;
   start[0]+=(front[1]-home.y)*space;start[1]-=(front[0]-home.x)*space;
   const points=roundedRoute([start,...steps.map(([x,y])=>[x+lane,y-lane]),work]);
   const lengths=[],total=points.reduce((sum,p,i)=>{
    if(i) sum+=Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]);
    lengths.push(sum);return sum;
   },0);
   if(total<.03)continue;
   const speed=.24+(id*11%9)*.012,pause=total>2.2&&id%3===1?1.6:0,travel=total/speed+pause;
   const rest=6+id*3%11,workTime=13+id*7%19,period=2*travel+rest+workTime;
   residents.push({id,role,home,job,steps,points,lengths,total,speed,rest,travel,pause,workTime,period,offset:((id*.61803398875+.32)%1)*period});
  }
 }
 return residents;
}
// Rejoin a changed pedestrian route from the position already on screen.
export function connectResidents(v,oldWalkers,newWalkers,now){
 const oldById=new Map(oldWalkers.map(w=>[w.id,w]));
 for(const w of newWalkers){
  const old=oldById.get(w.id);
  if(!old){w.offset=-now;continue;}
  if(old.job.type===w.job.type&&old.points.length===w.points.length&&old.points.every((p,i)=>p[0]===w.points[i][0]&&p[1]===w.points[i][1])){
   w.offset=old.offset;w.transfer=old.transfer;continue;
  }
  const pose=poseAt(old,now),start=[Math.round(pose.x),Math.round(pose.y)],door=w.steps[0];
  const cells=passable(v,...start)?walkTo(v,start,new Map([[key(...door),0]])):[];
  const points=[[pose.x,pose.y],...cells,w.points[0]],lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const duration=cells.length?lengths.at(-1)/w.speed:.9;
  w.transfer={start:now,duration,points,lengths,pose,blocked:!cells.length};
  w.offset=-now-duration;
 }
}
export function poseAt(w,seconds){
 const transfer=w.transfer;
 if(transfer&&seconds<transfer.start+transfer.duration){
  const t=Math.max(0,seconds-transfer.start),f=t/transfer.duration;
  if(transfer.blocked){
   if(f<.5)return {...transfer.pose,time:seconds,walking:false,opacity:1-2*f};
   return {...transfer.pose,x:w.points[0][0],y:w.points[0][1],walking:false,working:false,opacity:2*f-1};
  }
  const distance=t*w.speed;
  let i=1;
  while(i<transfer.points.length-1&&transfer.lengths[i]<=distance)i++;
  const a=transfer.points[i-1],b=transfer.points[i],dx=b[0]-a[0],dy=b[1]-a[1];
  const ratio=Math.min(1,(distance-transfer.lengths[i-1])/(transfer.lengths[i]-transfer.lengths[i-1]||1));
  return {...transfer.pose,x:a[0]+dx*ratio,y:a[1]+dy*ratio,dx,dy,walking:true,working:false,returning:true,phase:transfer.pose.phase+13.4*distance,time:seconds,opacity:1};
 }
 const clock=((seconds+w.offset)%w.period+w.period)%w.period;
 const atHome=clock<w.rest,arrived=w.rest+w.travel;
 const working=clock>=arrived && clock<arrived+w.workTime;
 const returning=clock>=arrived+w.workTime;
 const travelling=!atHome&&!working;
 const t=atHome?0:working?w.travel:returning?clock-arrived-w.workTime:clock-w.rest;
 const moveTime=w.travel-(w.pause||0),stopAt=moveTime*(.45+.05*(w.id%3));
 const easing=(time,duration)=>{
  const ramp=Math.min(.7,duration/3);
  const eased=time<ramp?time*time/(2*ramp):time>duration-ramp?duration-ramp-(duration-time)**2/(2*ramp):time-ramp/2;
  return Math.max(0,Math.min(1,eased/(duration-ramp)));
 };
 const paused=travelling&&w.pause>0&&t>=stopAt&&t<stopAt+w.pause;
 let progress;
 if(!w.pause)progress=easing(t,moveTime);
 else if(t<=stopAt)progress=easing(t,stopAt)*stopAt/moveTime;
 else progress=(stopAt+easing(Math.max(0,t-stopAt-w.pause),moveTime-stopAt)*(moveTime-stopAt))/moveTime;
 const walking=travelling&&!paused;
 const distance=(returning?1-progress:progress)*w.total;
 let i=1;
 while(i<w.lengths.length-1&&distance>w.lengths[i]) i++;
 const [a,b]=[w.points[i-1],w.points[i]],ratio=(distance-w.lengths[i-1])/(w.lengths[i]-w.lengths[i-1]||1);
 const x=a[0]+(b[0]-a[0])*ratio,y=a[1]+(b[1]-a[1])*ratio;
 let dx=(b[0]-a[0])*(returning?-1:1),dy=(b[1]-a[1])*(returning?-1:1);
 const magnitude=Math.hypot(dx,dy)||1;dx/=magnitude;dy/=magnitude;
 if(working&&w.job.type!=='plaza'){dx=w.job.x-x;dy=w.job.y-y;}
 if(working&&w.job.type==='plaza'){dx=w.id%2?-1:1;dy=-dx*.4;}
 const life=paused?{activity:'look',beat:(t-stopAt)/w.pause}:!walking&&w.id>=0?chooseActivity(w.job.type,working,w.id,working?clock-arrived:clock,Math.floor((seconds+w.offset)/w.period)):{};
 return {...life,x,y,dx,dy,walking,working,returning,phase:(returning?w.total-distance:distance)*(12+w.id%4*.6)+w.id,time:seconds,role:w.role,id:w.id,job:w.job.type};
}

// Economic activity uses the same bridge directions, slopes and entrances as pedestrians.
export function connectedWorkplaces(v){
 const sites=Object.values(v.buildings),waiting=new Map(),queue=[],visited=new Set(),open=new Set();
 const add=p=>{const id=key(...p);if(!visited.has(id)){visited.add(id);queue.push(p);}};
 for(const b of sites){
  const id=key(b.x,b.y),entrances=doors(v,b);
  if(b.type==='house'){if(entrances.length){open.add(id);add(entrances[0]);}continue;}
  if(b.type==='path'||b.type==='bridge')continue;
  for(const p of entrances){
   const d=key(...p);if(!waiting.has(d))waiting.set(d,[]);waiting.get(d).push(id);
  }
 }
 for(let i=0;i<queue.length&&waiting.size;i++){
  const p=queue[i],d=key(...p);
  for(const id of waiting.get(d)||[])open.add(id);
  waiting.delete(d);
  for(const [dx,dy] of directions){
   const n=[p[0]+dx,p[1]+dy];
   if(!visited.has(key(...n))&&passable(v,...n)&&canStep(v,p,n))add(n);
  }
 }
 return open;
}

// A guided visit uses the same doors, terrain and rounded turns as everyday walks.
export function workVisit(v,building,walkers,race){
 const places=Object.values(v.buildings);
 if(['path','bridge'].includes(building.type)){
  const crossing=walkers.find(w=>w.id>=0&&w.steps?.some(([x,y])=>x===building.x&&y===building.y));
  return crossing?{...crossing,transfer:null,rest:0,offset:0}:null;
 }
 const fromHome=building.type==='house';
 const candidates=places.filter(b=>fromHome?b.type!=='house'&&capacity(b,race)>0:b.type==='house');
 const distance=b=>Math.abs(b.x-building.x)+Math.abs(b.y-building.y);
 candidates.sort((a,b)=>distance(a)-distance(b));
 for(const b of candidates){
  const home=fromHome?building:b,job=fromHome?b:building,steps=findWalk(v,home,job);
  if(!steps.length)continue;
  const points=roundedRoute([doorstep(home,steps[0],.28),...steps,doorstep(job,steps.at(-1),.28)]);
  const lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const total=lengths.at(-1),travel=Math.max(.5,total/.48);
  return {id:120,home,job,steps,points,lengths,total,role:workTypes[job.type]||'trader',travel,rest:0,pause:0,workTime:9,period:travel*2+9,offset:0};
 }
 return null;
}

// Keep a short lateral separation inside the walkable square; never change route time.
export function passingLanes(actors,world){
 const lanes=new Map();
 for(const person of actors){
  if(!person.walking||person.id<0||person.id>=120)continue;
  const x=Math.round(person.x),y=Math.round(person.y),cell=key(x,y);
  if(world.buildings[cell]?.type==='bridge')continue;
  const others=lanes.get(cell)||[];
  for(const other of others){
   const distance=Math.hypot(person.x-other.x,person.y-other.y);
   if(distance>=.32)continue;
   const push=Math.min(.10,(.32-distance)/2);
   const axis=Math.abs(person.dx)>Math.abs(person.dy)?'y':'x';
   const center=axis==='x'?x:y;
   const sign=person[axis]>=other[axis]?1:-1;
   for(const [who,delta] of [[person,push*sign],[other,-push*sign]]){
    if(Math.abs(who[axis]+delta-center)<.36)who[axis]+=delta;
   }
  }
  others.push(person);lanes.set(cell,others);
 }
}
