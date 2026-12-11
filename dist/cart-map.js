import {paintResident} from './art.js';
import {harvestSpot} from './first-day.js';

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
  scene.cartHit=[x,y];if(!t?.delivered)return;
 }
 if(!t.delivered)return;
 const [x,y]=at(harvestSpot.x,harvestSpot.y);
 c.save();c.translate(x,y);
 if(t.keepsakes.includes('table')){c.fillStyle='#82583c';c.fillRect(-u*.17,-u*.10,u*.03,u*.13);c.fillRect(u*.14,-u*.10,u*.03,u*.13);c.fillRect(-u*.21,-u*.16,u*.42,u*.07);}
 c.fillStyle='#45362088';c.beginPath();c.ellipse(0,-u*.13,u*.23,u*.065,0,0,Math.PI*2);c.fill();
 c.fillStyle='#8c5634';c.fillRect(-u*.19,-u*.29,u*.38,u*.16);
 c.fillStyle='#dba465';c.fillRect(-u*.19,-u*.26,u*.38,u*.035);c.fillRect(-u*.19,-u*.18,u*.38,u*.035);
 c.fillStyle='#588449';c.beginPath();c.ellipse(-u*.04,-u*.32,u*.15,u*.075,-.16,0,Math.PI*2);c.fill();
 c.fillStyle='#f0a447';c.beginPath();c.ellipse(u*.06,-u*.30,u*.1,u*.042,-.24,0,Math.PI*2);c.fill();c.restore();
 if(t.sign===1){const [sx,sy]=at(-.33,-.85);label(sx,sy-8,'↱');}
 if(t.done.includes('shelf')){const [sx,sy]=at(.27,-.78);label(sx,sy-8,'📚');}

 if(t.keepsakes.includes('basket')){const [gx,gy]=at(-1,-1.8);label(gx,gy,'🧺');}
}

// A single stationary marker, drawn only while the player inspects a result.
export function paintFirstDaySpot(scene,c){
 const spot=scene.firstDaySpot;if(!spot||scene.guestView||scene.placement)return;
 const [x,y]=scene.worldToScreen(spot.x,spot.y),u=scene.unit();
 if(x<0||y<0||x>scene.width||y>scene.height)return;
 const w=Math.max(17,Math.min(33,u*.28)),tip=Math.max(25,u*.50);
 c.save();c.strokeStyle='#fff5ba';c.fillStyle='#254b40';c.lineWidth=2;
 c.beginPath();c.ellipse(x,y,w,w*.46,0,0,Math.PI*2);c.stroke();
 c.beginPath();c.moveTo(x,y-4);c.lineTo(x,y-tip+9);c.stroke();
 c.beginPath();c.roundRect(x-15,y-tip-17,30,28,8);c.fill();c.stroke();
 c.fillStyle='#fff5ba';c.font='600 16px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(spot.marker,x,y-tip-2);c.restore();
}
