// Translucent, seamless material plates. A plate spans several game tiles and
// follows the world origin when the cached terrain is redrawn after a camera move.
import {noise} from './world.js';

const plates=new Map();
const W=384,H=192;
function facet(c,x,y,w,h,ink,skew=0){
 c.fillStyle=ink;c.beginPath();c.moveTo(x-w,y);c.lineTo(x+skew,y-h);
 c.lineTo(x+w,y);c.lineTo(x-skew,y+h);c.closePath();c.fill();
}
function tuft(c,x,y,n){
 for(let j=0;j<4;j++){
  const dx=j*2-3,dy=j%2,top=3+(n+j*7)%6;
  c.fillStyle=j%2?'#476d358a':'#688134a8';
  c.fillRect(x+dx,y+dy-top,2,top);
  c.fillStyle='#dfdc769e';c.fillRect(x+dx,y+dy-top,2,2);
 }
}
function mark(c,kind,x,y,n){
 const s=n%7;
 if(kind==='earth'){
  facet(c,x,y,5+s,1+s*.22,'#2c67362c',2);
  if(n%6===0)tuft(c,x,y,n);
  else facet(c,x+2,y-1,3+s,1,'#fff59740',2);
 }else if(kind==='moon'){
  if(n%9===0){
   const r=4+s;
   for(const [dy,scale,color] of [[0,1,'#e3dbff97'],[-1,.92,'#55496b9c'],[0,.65,'#9c98b782']]){
    c.beginPath();c.ellipse(x,y+dy,r*scale,r*.45*scale,-.1,0,Math.PI*2);c.fillStyle=color;c.fill();
   }
  }else{
   facet(c,x,y,2+s,1+s*.22,'#493f6436');
   facet(c,x-1,y-1,1+s*.65,1,'#ffedff67');
  }
 }else if(kind==='mars'){
  facet(c,x,y,5+s*1.8,1.5+s*.23,'#823f3f56',3);
  facet(c,x-2,y-1,3+s*1.6,1,'#ffd18d78',2);
  if(n%12===0)facet(c,x+8,y+3,5,1,'#8b46416e');
 }else if(kind==='sand'){
  facet(c,x,y,2+s,.9,'#976c4c46',2);
  if(n%4===0)facet(c,x-1,y-1,3,1.2,'#fff5cbaa');
 }else{
  facet(c,x,y,4+s*1.5,1+s*.13,'#063c5954',3);
  facet(c,x+3,y-1.2,2+s*1.3,.9,'#bdffea82',2);
 }
}
function plate(kind){
 if(plates.has(kind))return plates.get(kind);
 const art=document.createElement('canvas');art.width=W;art.height=H;
 const c=art.getContext('2d'),salt=kind.charCodeAt(0);
 for(let i=0;i<370;i++){
  const x=noise(salt,i,3)*W,y=noise(salt+91,17,i*31)*H;
  const offsetsX=x<20?[0,W]:x>W-20?[0,-W]:[0];
  const offsetsY=y<12?[0,H]:y>H-12?[0,-H]:[0];
  for(const dx of offsetsX)for(const dy of offsetsY)mark(c,kind,x+dx,y+dy,i);
 }
 plates.set(kind,art);return art;
}
export function surfacePattern(scene,c,kind){
 const pattern=c.createPattern(plate(kind),'repeat'),u=scene.unit(),[x,y]=scene.project(0,0);
 if(pattern)pattern.setTransform(new DOMMatrix().translate(x,y).scale(u/92));
 return pattern;
}
