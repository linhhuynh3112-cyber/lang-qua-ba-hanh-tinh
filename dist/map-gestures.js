import {offset} from './world-geometry.js';
// Convert the gesture midpoint to map coordinates using the camera projection.
export function bindMapGestures(scene,canvas){
 // A tap may open a panel at the same point. Suppress a second, synthetic
 // click on whichever action appeared under the user's finger.
 canvas.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
 const contacts=new Map();
 let start,dragged=false;
 const point=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 function geometry(){
  const [a,b=a]=contacts.values();
  return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,span:Math.hypot(a[0]-b[0],a[1]-b[1])};
 }
 function begin(){
  const p=geometry(),[dx,dy]=offset(scene,p.x,p.y);
  start={...p,zoom:scene.zoom,wx:scene.cx+dx,wy:scene.cy+dy};
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!scene.v||contacts.size>=2)return;
  canvas.setPointerCapture(e.pointerId);contacts.set(e.pointerId,point(e));
  dragged=contacts.size>1;scene.pinching=dragged;if(dragged)scene.onManualPan?.();begin();
 });
 canvas.addEventListener('pointermove',e=>{
  const pos=point(e);
  if(!contacts.has(e.pointerId)){if(!contacts.size&&scene.v)scene.hover=scene.hit(...pos);return;}
  contacts.set(e.pointerId,pos);const p=geometry();
  if(contacts.size===2){
   if(start.span<2){begin();return;}
   scene.zoom=Math.max(.48,Math.min(2.7,start.zoom*p.span/start.span));
  }else if(!dragged&&Math.abs(p.x-start.x)+Math.abs(p.y-start.y)>9){dragged=true;scene.onManualPan?.();}
  if(!dragged)return;
  const [dx,dy]=offset(scene,p.x,p.y);
  scene.cx=start.wx-dx;scene.cy=start.wy-dy;scene.limit();
 });
 function finish(e){
  if(!contacts.delete(e.pointerId))return;
  scene.pinching=contacts.size===2;
  if(contacts.size){dragged=true;begin();return;}
  if(!dragged&&e.type==='pointerup')scene.pick(...point(e));
  dragged=false;
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
}
