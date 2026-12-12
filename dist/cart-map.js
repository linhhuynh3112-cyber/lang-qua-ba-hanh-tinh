import {starter} from './world.js';
import {carrier} from './village-work.js';

export function cartResident(scene,time){
 const trip=scene.v.cartTrip;
 if(scene.guestView||scene.placement||(trip&&trip.stage!=='intro'&&!trip.promise))return null;
 const route=scene.cartWalk;
 if(!route?.length)return null;
 const repair=trip?.promise,still=scene.reduce||repair||route.length===1;
 // Walk the last approach to the garden and turn at each end.
 const seconds=time/1000,leg=seconds%8/4,returning=leg>=1;
 const fraction=repair==='table'?0:still?1:(route.length-2+(returning?2-leg:leg))/(route.length-1);
 const p=carrier(route,fraction,-810);
 if(returning&&!still){p.dx*=-1;p.dy*=-1;}
 return {...p,crew:false,role:repair==='table'?'trader':'farmer',walking:!still,working:!!repair,
  cartIcon:repair==='basket'?'🧺':repair==='table'?'🪵':'🥕'};
}

export function cartLabel(c,x,y,text){
  c.save();c.font='bold 15px system-ui';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#fff3ce';c.beginPath();c.roundRect(x-14,y-14,28,28,7);c.fill();c.fillStyle='#674728';c.fillText(text,x,y);c.restore();
}

// These landmarks follow the original garden, school, house and plaza through zoom/pan.
export function paintCartLandmarks(scene,c){
 if(scene.guestView||scene.placement)return;
 const home=starter(scene.v,'house')||{x:-2,y:-2},school=starter(scene.v,'school')||{x:0,y:-1},garden=starter(scene.v,'garden')||{x:-1,y:-2};
 const t=scene.v.cartTrip,u=scene.unit(),at=(x,y)=>scene.worldToScreen(x,y);
 if(t?.card||scene.returnedMail){const [hx,hy]=at(home.x+.2,home.y+.25);cartLabel(c,hx,hy-10,'✉');}
 if(!t?.delivered||t.promise)return;
 if(!scene.world){
  const [x,y]=at(-.7,.28);
  c.save();c.translate(x,y);
  if(t.keepsakes.includes('table')){c.fillStyle='#82583c';c.fillRect(-u*.17,-u*.10,u*.03,u*.13);c.fillRect(u*.14,-u*.10,u*.03,u*.13);c.fillRect(-u*.21,-u*.16,u*.42,u*.07);}
  c.fillStyle='#db9653';c.beginPath();c.ellipse(0,-u*.16,u*.11,u*.055,0,0,Math.PI*2);c.fill();c.restore();
 }
 if(t.sign===1){const [sx,sy]=at(school.x-.33,school.y+.15);cartLabel(c,sx,sy-8,'↱');}
 if(t.done.includes('shelf')){const [sx,sy]=at(school.x+.27,school.y+.22);cartLabel(c,sx,sy-8,'📚');}

 if(t.keepsakes.includes('basket')){const [gx,gy]=at(garden.x,garden.y+.2);cartLabel(c,gx,gy,'🧺');}
}
