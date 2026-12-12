import {PLANETS,inVillage,key} from './world.js';
import {icon} from './icons.js';
import {cropStage,buildProgress} from './village-work.js';
import {isCamp} from './camp.js';
import {modelMesh} from './model.js';
import {camera,project,plotAt,webglModel,canvasModel} from './model-render.js';

export function modelPanel(v,name,label,button,round){
 const plots=Object.values(v.buildings);
 return {title:'Sa bàn 3D',caption:PLANETS[v.planet].name+' · '+name,style:'wide model-panel',glyph:'expand',body:`
  <div class="model-sky ${v.planet}">
   <div class="model-stage" tabindex="0" role="group" aria-label="Xoay làng bằng phím Q và E, chọn ô bằng phím mũi tên, phóng bằng dấu cộng và trừ, nhấn Enter để đến ô.">
    <canvas class="town-model" aria-hidden="true"></canvas>
    <span class="model-pin" aria-hidden="true"></span>
   </div>
   <div class="model-actions">
    ${round('turn-model','turn','Xoay trái','-1')}${round('turn-model','turn','Xoay phải','1')}
    ${round('zoom-model','minus','Thu nhỏ sa bàn','-1')}
    ${button('reset-model','100%','button secondary','')}
    ${round('zoom-model','plus','Phóng to sa bàn','1')}
   </div>
  </div>
  <div class="model-focus">
   <div role="status"><strong></strong><small></small></div>
   ${button('go-model','Đến ô này '+icon('arrow'),'button primary')}
  </div>
  <select class="model-find" aria-label="Tìm công trình trong làng"><option value="">Tìm công trình trong làng</option>
   ${plots.map(b=>`<option value="${key(b.x,b.y)}">${label(b.type)} · (${b.x}, ${b.y})</option>`).join('')}
  </select>
  <p class="model-help">Kéo để xoay và nghiêng. Chụm hoặc tách hai ngón để đổi độ phóng. Chạm vào một ô để xem tên.</p>
  <div class="model-foot">${button('commons','Sổ làng','text-button')}<small role="status"></small></div>`};
}

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const initial=()=>({yaw:Math.PI/4,pitch:.67,zoom:1});
export function openModel(dialog,v,period,focus,label,eco,go,race,flowers){
 const el=selector=>dialog.querySelector(selector);
 const stage=el('.model-stage'),pin=el('.model-pin'),find=el('.model-find');
 const status=el('.model-foot small'),zoomLabel=el('[data-act=reset-model]');
 zoomLabel.title='Góc nhìn ban đầu';
 zoomLabel.setAttribute('aria-label','Về góc nhìn và ô ban đầu');
 const limit=n=>clamp(Math.round(n),-v.radius,v.radius);
 const start={x:limit(focus.x),y:limit(focus.y)};
 let pose=initial(),mesh,tile,view,frame,closed=false;
 const pointers=new Map();
 let origin,moved;
 let canvas=el('.town-model'),renderer,light=false;
 function fallback(){
  // A WebGL canvas cannot be rebound to a 2D context.
  release();
  const fresh=canvas.cloneNode(false);
  canvas.replaceWith(fresh);canvas=fresh;
  light=true;renderer=canvasModel(canvas);
  status.textContent=eco?'Canvas 2D · Tiết kiệm':'Canvas 2D · Máy đang dùng bản nhẹ';
  schedule();
 }
 function release(){
  canvas.removeEventListener('webglcontextlost',fallback);
  renderer?.dispose();
 }
 if(!eco){
  try{renderer=webglModel(canvas);}catch{/* Some browsers refuse context creation. */}
 }
 if(!renderer)fallback();
 else{
  status.textContent='WebGL · 3D';
  canvas.addEventListener('webglcontextlost',fallback);
 }
 function schedule(){
  if(!frame&&!closed)frame=requestAnimationFrame(draw);
 }
 function draw(){
  frame=0;
  if(!stage.clientWidth||!stage.clientHeight)return;
  // Limit fill work during direct manipulation. Restore detail on release.
  const moving=pointers.size&&moved;
  const limit=light?(moving?300:560):(moving?640:1440);
  const scale=Math.min(devicePixelRatio,light?1:2,limit/stage.clientWidth);
  const w=Math.round(stage.clientWidth*scale),h=Math.round(stage.clientHeight*scale);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  view=camera(w,h,pose,tile);
  if(!renderer.draw(mesh.vertices,view,tile.id)){fallback();return;}
  const at=row=>project(row,tile.i,tile.j,tile.top);
  pin.style.left=clamp(at(view.right)*stage.clientWidth/w,14,stage.clientWidth-14)+'px';
  pin.style.top=clamp(at(view.down)*stage.clientHeight/h,28,stage.clientHeight-2)+'px';
  zoomLabel.textContent=Math.round(pose.zoom*100)+'%';
  el('[data-act=zoom-model][data-value="-1"]').disabled=pose.zoom<=1;
  el('[data-act=zoom-model][data-value="1"]').disabled=pose.zoom>=3;
 }
 function choose({x,y},centre=false){
  if(!inVillage(v,x,y))return;
  const match=()=>mesh?.tiles.find(t=>t.x===x&&t.y===y);
  if(centre||!match())mesh=modelMesh(v,{x,y},period,race,flowers);
  tile=match();
  const {b,cell}=tile;
  const name=b?label(b.type):cell.wet?'Mặt nước':cell.shore?'Bờ cát':cell.stone?'Đá':cell.vegetation?'Cây xanh':'Đất trống';
  el('.model-focus strong').textContent=name;
  el('.model-focus small').textContent='Ô ('+x+', '+y+')'+(b?' · Cấp '+b.level:'');
  find.value=b?key(x,y):'';
  schedule();
 }
 choose(start);
 find.addEventListener('change',()=>{
  const b=v.buildings[find.value];
  if(b)choose(b,true);
  else choose(start,true);
 });
 const zoom=z=>{pose.zoom=clamp(z,1,3);schedule();};
 const rotate=step=>{pose.yaw+=step*Math.PI/2;schedule();};
 function visit(){go({x:tile.x,y:tile.y});}
 const actions={
  'turn-model':v=>rotate(Number(v)),
  'zoom-model':v=>zoom(pose.zoom+Number(v)*.5),
  'reset-model':()=>{pose=initial();choose(start,true);},
  'go-model':visit
 };
 stage.closest('.panel-body').addEventListener('click',event=>{
  const b=event.target.closest('button[data-act]');
  if(b)actions[b.dataset.act]?.(b.dataset.value);
 });
 stage.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(move){
   // Choose the nearest pair of grid axes after rotation, including odd tiles.
   const yaw=Math.round((pose.yaw-Math.PI/4)/(Math.PI/2))*Math.PI/2;
   const c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw));
   choose({x:tile.x+move[0]*c+move[1]*s,y:tile.y-move[0]*s+move[1]*c});
  }else if(e.key==='Enter'){if(!e.repeat)visit();}
  else if(e.key==='q'||e.key==='e')rotate(e.key==='q'?-1:1);
  else if(['+','=','-'].includes(e.key))zoom(pose.zoom+(e.key==='-'?-.5:.5));
  else if(e.key==='Home')actions['reset-model']();
  else return;
  e.preventDefault();
 });
 stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();zoom(pose.zoom-Math.sign(e.deltaY)*.25);
 },{passive:false});
 const span=()=>{
  const [a,b]=pointers.values();
  return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
 };
 function begin(){origin={...pose,point:pointers.values().next().value,span:pointers.size===2?span():0};}
 stage.addEventListener('pointerdown',e=>{
  if(pointers.size>=2||e.button!==0)return;
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,e);moved=pointers.size>1;begin();
 });
 stage.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,e);
  if(pointers.size===2){
   if(origin.span<2)begin();
   else zoom(origin.zoom*span()/origin.span);
   return;
  }
  const dx=e.clientX-origin.point.clientX,dy=e.clientY-origin.point.clientY;
  if(!moved&&Math.hypot(dx,dy)<7)return;
  moved=true;
  pose.yaw=origin.yaw-dx*5/stage.clientWidth;
  pose.pitch=clamp(origin.pitch+dy*1.5/stage.clientHeight,.42,1.02);
  schedule();
 });
 function finish(e){
  if(!pointers.delete(e.pointerId))return;
  if(pointers.size){moved=true;begin();return;}
  if(moved){schedule();return;}
  if(e.type!=='pointerup'||!view)return;
  const r=stage.getBoundingClientRect();
  // A keyboard or list selection may have changed the camera before the next frame.
  const current=frame?camera(view.width,view.height,pose,tile):view;
  const hit=plotAt(mesh,current,(e.clientX-r.left)*view.width/r.width,(e.clientY-r.top)*view.height/r.height);
  if(hit)choose(hit);
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,finish);
 // A crop or repair can finish while the tabletop is still open.
 // Rebuild only at a stage boundary, without changing the selected tile.
 const work=Object.values(v.buildings).filter(b=>isCamp(b.type,v.planet,race,period)&&buildProgress(b)<.65);
 const changes=()=>[cropStage(v),...work.map(b=>{
  const p=buildProgress(b);return p<.48?0:p<.65?1:2;
 })].join('/');
 let last=changes();
 const timer=(work.length||v.crop&&isCamp('garden',v.planet,race,period))&&setInterval(()=>{
  const now=changes();
  if(last!==now){
   last=now;
   mesh=modelMesh(v,{x:tile.x-tile.i,y:tile.y-tile.j},period,race,flowers);
   tile=mesh.tiles[tile.id];schedule();
  }
 },1000);
 const resize=new ResizeObserver(schedule);
 resize.observe(stage);
 return ()=>{
  closed=true;clearInterval(timer);resize.disconnect();cancelAnimationFrame(frame);release();
  stage.closest('.panel-body')?.replaceChildren();
 };
}
