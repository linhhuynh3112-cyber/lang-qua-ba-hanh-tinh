import {key} from './world.js';
import {cropStage,buildProgress} from './village-work.js';
import {Mesh,mapCamera,offset} from './world-geometry.js';
import {createWorldGL} from './world-gl.js';
import {campLite} from './camp.js';
import {landMesh} from './world-land.js';
import {movingMesh} from './world-actors.js';
import {plotAt} from './model-render.js';

// Build only the screen footprint, including buildings that rise into view.
// The extra ring lets a tracked villager walk before another upload is needed.
export function windowTiles(s){
 const u=s.unit(),pad=1.65*u,tiles=[];
 const corners=[];
 for(const x of [-pad,s.width+pad])for(const y of [-pad,s.height+pad+2.4*u])corners.push(offset(s,x,y));
 const axis=k=>corners.map(p=>p[k]+(k?s.cy:s.cx));
 const xs=axis(0),ys=axis(1),xMax=Math.ceil(Math.max(...xs)),yMax=Math.ceil(Math.max(...ys));
 for(let x=Math.floor(Math.min(...xs));x<=xMax;x++)for(let y=Math.floor(Math.min(...ys));y<=yMax;y++){
  const [px,py]=s.project(x,y);
  if(px< -pad||py< -pad||px>s.width+pad||py>s.height+pad+2.4*u)continue;
  tiles.push({x,y,...s.tile(x,y)});
 }
 return tiles;
}
export function terrainHit(s,px,py){
 const u=s.unit(),wet=-.07*Math.sqrt(.375)/.2;
 for(const level of [6,5,4,3,2,1,0,wet]){
  const [dx,dy]=offset(s,px,py+.2*u*level);
  const x=Math.round(s.cx+dx),y=Math.round(s.cy+dy),cell=s.tile(x,y);
  if((cell.wet?wet:cell.height)===level)return {x,y};
 }
 // A vertical bank can cover the whole projection of a low plot.
 const [x,y]=offset(s,px,py);
 return {x:Math.round(s.cx+x),y:Math.round(s.cy+y)};
}

export function startWorld(s){
 const canvas=document.createElement('canvas');
 canvas.className='world-3d';canvas.setAttribute('aria-hidden','true');
 let gpu;
 try{gpu=createWorldGL(canvas);}catch{return null;}
 if(!gpu)return null;
 s.canvas.before(canvas);
 const moving=new Mesh(65536);
 let land,view,cache,lost=false;
 canvas.addEventListener('webglcontextlost',()=>{lost=true;});
 function draw(people,following,clock,light){
  if(lost)return false;
  const u=s.unit(),lite=u<55;
  const density=Math.min(s.dpr,Math.sqrt(1800000/(s.width*s.height)),s.pinching?1:2);
  const w=Math.max(1,Math.round(s.width*density)),h=Math.max(1,Math.round(s.height*density));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  view=mapCamera(s);
  const stages=s.jobs.map(({b})=>{const p=buildProgress(b);return p<.48?0:p<.65?1:p<1?2:3;}).join('.');
  const sig=[s.routeSig,stages,cropStage(s.v),campLite(s),
   s.duoLights,s.seedFlowers,s.fairColour,s.lanternColour,s.festivalLights,s.storyProgress,s.fieldColours].join('|');
  const reuse=cache&&cache.sig===sig&&cache.v===s.v&&cache.preview===s.preview;
  // A small inward pinch can keep the existing buffer. Account for the
  // combined screen shift from zoom and pan before spending the margin.
  const shift=reuse?Math.abs(cache.x-s.cx)+Math.abs(cache.y-s.cy):Infinity;
  if(!reuse||cache.width!==s.width||cache.height!==s.height||cache.yaw!==s.yaw||
   land.lite!==lite||land.season!==s.weather.season||land.snow!==(s.weather.sky==='snow')||
   shift+Math.max(s.width,s.height)*Math.abs(1/u-1/cache.u)>1.65){
   s.visible=windowTiles(s);
   s.ripples=s.visible.filter(t=>t.wet&&t.detail>.64&&!s.v.buildings[key(t.x,t.y)]);
   land=landMesh(s,s.visible,lite,reuse?land:null);
   cache={sig,u,yaw:s.yaw,width:s.width,height:s.height,v:s.v,x:s.cx,y:s.cy,preview:s.preview};
  }
  const time=s.reduce?0:clock*.001;
  movingMesh(moving,s,people,following,time);
  const lamps=new Float32Array(12).fill(1e5);
  const earth=s.v.planet==='earth';
  if(!earth&&light.lamps){
   const distance=([x,y])=>(x-s.cx)**2+(y-s.cy)**2;
   land.lights.slice().sort((a,b)=>distance(a)-distance(b)).slice(0,6).forEach((xy,i)=>lamps.set(xy,i*2));
  }
  const selection=s.selected||s.hover;
  const sun=[light.dx+2*light.dy,2*light.dy-light.dx];
  return gpu.render(land,moving,view,{time,lamps,earth,
   detail:s.renderScale<1||s.reduce?0:Math.min(1,Math.max(0,(u-55)/43)),
   night:light.lamps,shadow:light.alpha,range:s.v.radius,sun},
   selection?land.indexes.get(key(selection.x,selection.y)):-1);
 }
 function pick(x,y){
  if(!view)return null;
  const ray={};
  const fixed=plotAt(land,view,x,y,ray);
  return plotAt(moving,view,x,y,ray)||fixed;
 }
 return {draw,pick,dispose(){canvas.remove();gpu.dispose();}};
}
