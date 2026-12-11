import {paintResident} from './art.js';

// These landmarks follow the original garden, school, house and plaza through zoom/pan.
export function paintCartLandmarks(scene,c,time){
 scene.cartHit=null;
 if(scene.guestView||scene.placement)return;
 const t=scene.v.cartTrip,u=scene.unit(),at=(x,y)=>scene.worldToScreen(x,y);
 const label=(x,y,text)=>{
  c.save();c.font='bold 15px system-ui';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#fff3ce';c.beginPath();c.roundRect(x-14,y-14,28,28,7);c.fill();c.fillStyle='#674728';c.fillText(text,x,y);c.restore();
 };
 if(t?.card||scene.returnedMail){const [hx,hy]=at(-1.8,-1.75);label(hx,hy-10,'✉');}
 if(!t||t.stage==='intro'||t.promise){
  const repair=t?.promise,phase=scene.reduce ? .5 : (1+Math.sin(time*.0013))*.5;
  const [x,y]=repair==='table'?at(-.82,.15):at(-1.32+phase*.55,-1.50);
  const pose={id:0,role:repair==='table'?'trader':'farmer',dx:1,dy:0,walking:!repair&&!scene.reduce,working:!!repair,phase:time*.01,time:time*.001};
  paintResident(c,pose,x-12,y,u,scene.residentArt,scene.strides);
  label(x+11,y-10,repair==='basket'?'🧺':repair==='table'?'🪵':'🥕');
  scene.cartHit=[x,y];return;
 }
 if(!t.delivered)return;
 const [x,y]=at(-.7,.28);
 c.save();c.translate(x,y);
 if(t.keepsakes.includes('table')){c.fillStyle='#82583c';c.fillRect(-u*.17,-u*.10,u*.03,u*.13);c.fillRect(u*.14,-u*.10,u*.03,u*.13);c.fillRect(-u*.21,-u*.16,u*.42,u*.07);}
 c.fillStyle='#db9653';c.beginPath();c.ellipse(0,-u*.16,u*.11,u*.055,0,0,Math.PI*2);c.fill();c.restore();
 if(t.sign===1){const [sx,sy]=at(-.33,-.85);label(sx,sy-8,'↱');}
 if(t.done.includes('shelf')){const [sx,sy]=at(.27,-.78);label(sx,sy-8,'📚');}

 if(t.keepsakes.includes('basket')){const [gx,gy]=at(-1,-1.8);label(gx,gy,'🧺');}
}
