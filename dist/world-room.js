import {Mesh,LAMP} from './world-geometry.js';
import {createWorldGL} from './world-gl.js';

const wood=0x955031,dark=0x67342c,honey=0xea9953,cream=0xffe4aa,gold=0xffba35;
const red=0xef4f37,blue=0x3072ac,green=0x26987b;
const skies={earth:[0x7ddff5,0x55a754],moon:[0x504484,0xab98d6],mars:[0xff9770,0xc46745]};

function craft({box,round},name,step){
 if(!step)return;
 if(name==='flowers'){
  box(0,0,0,1.04,.52,.25,wood,1.18,.61);
  for(const i of [-1,1]){
   box(0,.306*i,.21,1.24,.06,.09,honey);
   box(i*.56,0,.21,.06,.62,.09,honey);
  }
  if(step>1)box(0,0,.25,1.07,.55,.041,0x563025);
  if(step>2)for(const i of [-1,0,1]){
   const x=i*.341,h=i?.69:.83;
   box(x,0,.29,.043,.043,h-.29,green);
   round(x+.064,0,h-.28,.12,.017,.12,0x79b438,5);
   for(let j=0;j<5;j++){
    const a=j*Math.PI*.4;
    round(x+.106*Math.sin(a),0,h+.106*Math.cos(a)-.075,.092,.079,.15,[red,0xf277ad,blue][i+1]);
   }
   round(x,.079,h-.07,.083,.083,.14,gold);
  }
 }else if(name==='lantern'){
  for(const z of [0,.82])round(0,0,z,.26,.26,.09,honey);
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4;
   box(.235*Math.sin(a),.235*Math.cos(a),.08,.035,.035,.75,wood);
  }
  if(step>1){
   const colour=step===3?LAMP+gold:red;
   round(0,0,.09,.22,.41,.22,red);
   round(0,0,.31,.41,.41,.29,colour);
   round(0,0,.6,.41,.22,.22,red);
   for(const z of [.3,.58])round(0,0,z,.42,.42,.037,gold);
  }
  if(step>2)round(0,0,.91,.13,.05,.11,LAMP+cream);
 }else if(name==='flag'){
  round(-.43,0,0,.22,.17,.085,wood);
  round(-.43,0,.08,.034,.034,1.14,honey);
  round(-.43,0,1.22,.076,.047,.085,gold);
  if(step>1){
   box(-.11,0,.5,.59,.046,.64,red);
   for(const k of [-1,1])box(.284,0,.66+k*.16,k>0?.23:.63,.046,.32,red,k>0?.63:.23,.046);
   box(-.096,.03,.81,.31,.032,.17,gold,.04,.032);
   box(-.096,.03,.64,.04,.032,.17,gold,.31,.032);
  }
  if(step>2)for(const h of [.51,1.06])round(-.43,0,h,.07,.07,.07,cream);
 }
}

function shelf(part,type){
 const {box,round}=part;
 if(['garden','greenhouse','hall'].includes(type))craft(part,'flowers',3);
 else if(['school','library'].includes(type)){
  for(let i=-2;i<=2;i++){
   const h=.77-.06*(i%3);
   box(i*.213,0,0,.205,.39,h,[red,green,gold,blue,0x975593][2+i]);
   for(const z of [.08,h-.19])box(i*.213,.2,z,.133,.023,.051,cream);
  }
 }else if(['station','centre'].includes(type)){
  round(0,0,0,.18,.09,.16,dark);
  round(0,0,.16,.17,.44,.24,blue);round(0,0,.4,.44,.32,.37,green);
  round(0,0,.77,.32,.07,.13,blue);round(0,0,.44,.63,.63,.046,gold,16);
 }else if(['dock','pond'].includes(type)){
  box(0,0,0,.86,.37,.21,red,1.29,.5);
  box(0,0,.21,.047,.04,.81,wood);
  for(const k of [-1,1])box(.247*k,0,.27,.426,.06,k>0?.49:.73,cream,.03,.06);
 }else if(type==='market'){
  box(0,0,0,.83,.41,.24,honey,1.12,.61);
  for(let i=-1;i<=1;i++)round(.31*i,0,.24,.17,.11,i?.31:.46,i?gold:red);
 }else if(type==='workshop'){
  for(let i=-1;i<=1;i++)box(i*.255,0,0,.13,.13,.9+.12*i,i?honey:red);
  box(0,0,0,1,.46,.43,green,1.15,.5);
 }else{
  round(0,0,0,.37,.52,.47,green);round(0,0,.47,.54,.21,.2,blue);
  round(0,0,.67,.135,.135,.09,wood);box(0,0,.36,1.24,.16,.083,gold);
 }
}

export function roomMesh({type,planet,project,step},ornament){
 const mesh=new Mesh(),[sky,hills]=skies[planet];
 const {box,round}=mesh.part(null,0,0,0);
 // A cutaway with a deep window recess, exposed beams and a raised workbench.
 box(0,0,-.22,6.42,3.46,.19,dark);
 for(let i=-7;i<=7;i++)box(i*.42,0,-.03,.413,3.37,.04,i%2?0xd98c4c:0xe39a56);
 box(0,-1.65,0,6.38,.19,2.73,0xfac07c);
 box(0,-1.5,2.61,6.55,.38,.18,dark);
 box(0,-1.5,0,6.35,.19,.28,wood);
 for(const k of [-1,1]){
  box(3.04*k,0,0,.18,3.29,.52,wood);
  for(const x of [1.45,3.04])box(k*x,-1.44,0,.19,.29,2.76,wood);
  for(let i=0;i<4;i++)box((1.7+i*.33)*k,-1.543,.27,.023,.03,2.36,0xda8a47);
  box(k*1.27,-1.28,.9,.25,.22,1.68,green,.46,.27);
  box(k*1.27,-1.28,1.37,.34,.26,.1,gold);
 }
 box(0,-1.459,.85,2.66,.15,1.69,dark);
 box(0,-1.365,.94,2.45,.046,1.52,LAMP+sky);
 for(let k=-1;k<=1;k++)box(.77*k,-1.31,.96,.92,.04,.37+.19*Math.abs(k),hills,.37,.04);
 box(.63,-1.32,1.94,.34,.03,.34,LAMP+cream);
 box(-.62,-1.3,1.94,.58,.038,.14,cream,.39,.04);
 box(0,-1.214,1.67,2.46,.08,.075,wood);
 box(0,-1.214,.95,.081,.08,1.52,wood);
 box(0,-1.276,.83,2.91,.46,.13,honey);
 box(-2.23,-1.1,1.04,1.43,.81,.095,wood);
 shelf(mesh.part(null,-2.23,-1.07,1.14,0,.92),type);
 box(2.25,-.97,2.65,.12,1.34,.12,dark);
 box(2.25,-.74,2.02,.034,.034,.64,dark);
 craft(mesh.part(null,2.25,-.74,1.22,0,.91),'lantern',3);
 for(const k of [-1,1]){
  for(const j of [-1,1])box(k*1.28,.48+.52*j,0,.14,.14,.71,dark);
  round(2.17*k,.62,0,.24,.21,.44,wood);
  round(2.17*k,.62,.44,.41,.41,.13,honey);
 }
 box(0,.48,.65,3.18,1.58,.17,wood);
 box(0,.48,.82,3.23,1.63,.08,honey);
 box(0,.48,.9,2.12,1.31,.017,green);
 for(const i of [-1,1])box(i*.976,.48,.917,.043,1.31,.01,cream);
 round(-1.29,.57,.9,.134,.18,.33,red);
 for(let j=-1;j<=1;j++)box(-1.29+j*.089,.57,1.21,.053,.059,.23+.063*j,[blue,gold,cream][j+1]);
 for(let i=0;i<3;i++)round(1.28,.63,.9+i*.092,.18,.18,.092,[blue,red,gold][i]);
 craft(mesh.part(null,0,.51,.922),project||ornament,project?step:3);
 return mesh;
}

export function openRoom3D(dialog,visit,ornament){
 const fallback=dialog.querySelector('.room-scene');
 if(!fallback)return;
 const canvas=document.createElement('canvas');
 canvas.className='room-scene';canvas.width=1040;canvas.height=492;canvas.tabIndex=0;
 canvas.setAttribute('aria-label','Kéo ngang hoặc dùng phím trái, phải để nhìn quanh phòng');
 let gpu;
 try{gpu=createWorldGL(canvas);}catch{return;}
 if(!gpu)return;
 const room=roomMesh(visit,ornament),lamps=new Float32Array(12).fill(1e5);
 let start,closed=false;
 function dispose(){
  if(closed)return;
  closed=true;canvas.replaceWith(fallback);gpu.dispose();
 }
 function draw(angle){
  visit.angle=Math.max(-.59,Math.min(.59,angle));
  const a=Math.sin(visit.angle),c=Math.cos(visit.angle),p=.35,h=Math.sqrt(1-p*p),u=112;
  const view={width:1040,height:492,center:[0,0],span:6,
   right:[u*c,-u*a,0,520],down:[u*p*a,u*p*c,-u*h,390],near:[h*a,h*c,p]};
  if(!gpu.render(room,null,view,{range:10,time:0,sun:[-.47,-.85],shadow:.28,night:0,lamps}))dispose();
 }
 canvas.addEventListener('webglcontextlost',dispose);
 canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);start={x:e.clientX,angle:visit.angle};
 });
 canvas.addEventListener('pointermove',e=>{
  if(start&&canvas.hasPointerCapture(e.pointerId))draw(start.angle+(start.x-e.clientX)/canvas.clientWidth*1.7);
 });
 canvas.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();draw(visit.angle+(e.key==='ArrowRight'?.16:-.16));
 });
 fallback.replaceWith(canvas);draw(visit.angle??.25);
 return dispose;
}
