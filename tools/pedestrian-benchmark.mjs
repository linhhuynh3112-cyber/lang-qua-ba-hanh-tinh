// Run against either revision with the same legacy layout. Counters measure
// individual frames at 30 Hz, not distinct encounters or screen pixel overlap.
import {key} from '../dist/world.js';
import * as motion from '../dist/residents.js';
for(const crowded of [false,true]){
 const v={planet:'earth',terrain:'valley',seed:409,radius:12,buildings:{}};
 for(const [type,x,y] of [['house',-2,-2],['house',-3,0],['garden',-1,-2],['school',0,-1],['plaza',-1,0],['path',0,0]])
  v.buildings[key(x,y)]={type,x,y,level:1,starter:true};
 if(crowded)for(const [x,y,type] of [[-3,-3,'house'],[-1,-3,'market'],[1,1,'house'],[-3,1,'house'],[-2,1,'library'],[1,-3,'house'],[0,1,'workshop'],[-3,-1,'house']])v.buildings[key(x,y)]={x,y,type,level:2};
 const w=motion.makeResidents(v,'human');
 const traffic=new Map();
 let last=[],back=0,inside=0,jump=0,pairs=0,near=0,steps=0;
 for(let frame=0;frame<=3600;frame++){
  const a=motion.pedestrianFrame?motion.pedestrianFrame(w,frame/30,v,traffic):w.map(r=>motion.poseAt(r,frame/30));
  if(!motion.pedestrianFrame)motion.passingLanes(a,v);
  for(const [i,p] of a.entries()){
   const prev=last[i],t=v.buildings[key(Math.round(p.x),Math.round(p.y))]?.type;
   if(t&&!['path','plaza','bridge'].includes(t))inside++;
   if(prev){
    const dx=p.x-prev.x,dy=p.y-prev.y;
    if(Math.hypot(dx,dy)>.035)jump++;
    if(p.walking&&dx*p.dx+dy*p.dy<-.0001)back++;
   }
   for(const q of a.slice(i+1)){
    const dx=p.x-q.x,dy=p.y-q.y;
    if(Math.hypot(dx,dy)<.16)pairs++;
    if(Math.hypot((dx-dy)*.5,(dx+dy)*.25)<.095)near++;
   }
   steps++;
  }
  last=a;
 }
 console.log({crowded,n:w.length,steps,inside,jump,back,pairs,near});
}
