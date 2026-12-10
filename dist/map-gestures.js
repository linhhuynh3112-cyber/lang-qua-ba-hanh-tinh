// Convert the gesture midpoint to map coordinates using the camera projection.
export function bindMapGestures(scene,canvas){
 const contacts=new Map();
 let start,dragged=false;
 const point=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 function geometry(){
  const [a,b=a]=contacts.values();
  return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,span:Math.hypot(a[0]-b[0],a[1]-b[1])};
 }
 function begin(){
  const p=geometry(),u=scene.unit(),dx=(p.x-scene.width*.49)/u,dy=2*(p.y-scene.height*.49)/u;
  start={...p,zoom:scene.zoom,wx:scene.cx+dx+dy,wy:scene.cy-dx+dy};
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
  const u=scene.unit(),dx=(p.x-scene.width*.49)/u,dy=2*(p.y-scene.height*.49)/u;
  scene.cx=start.wx-dx-dy;scene.cy=start.wy+dx-dy;scene.limit();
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
