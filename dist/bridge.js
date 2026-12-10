import {key} from './world.js';

const reach=.64,arch=.105;
export function bridgeEnds(scene,b){
 const dx=b.direction==='x'?1:0,dy=1-dx;
 return [Math.min(1,scene.tile(b.x-dx,b.y-dy).height),Math.min(1,scene.tile(b.x+dx,b.y+dy).height)];
}
export function walkingHeight(scene,x,y){
 const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0;
 const h=(a,b)=>scene.tile(a,b).height;
 const ground=(h(x0,y0)*(1-fx)+h(x0+1,y0)*fx)*(1-fy)+(h(x0,y0+1)*(1-fx)+h(x0+1,y0+1)*fx)*fy;
 for(const [xx,yy] of [[x0,y0],[x0+1,y0],[x0,y0+1],[x0+1,y0+1]]){
  const b=scene.v.buildings[key(xx,yy)];
  if(b?.type!=='bridge')continue;
  const along=b.direction==='x'?x-xx:y-yy,across=b.direction==='x'?y-yy:x-xx;
  if(Math.abs(across)>.35||Math.abs(along)>=1)continue;
  const [lo,hi]=bridgeEnds(scene,b),f=Math.min(1,Math.max(0,(along/reach+1)/2));
  const deck=lo+(hi-lo)*f+4*f*(1-f)*arch/.20;
  if(Math.abs(along)<=reach)return deck;
  const blend=(1-Math.abs(along))/(1-reach);
  return ground*(1-blend)+deck*blend;
 }
 return ground;
}
// Each plank follows the same camber and end heights as walkingHeight.
export function paintBridge(c,x,y,u,b,ends,front=false,era=0){
 const rails=['#d98143','#8c6751','#7296a2','#58e4dc'][era],deck=[['#f1b86e','#e5a45e','#f4c37b'],['#ab866f','#926c58','#c29772'],['#a4b3b7','#9babb3','#c3ccca'],['#556f97','#697f9e','#82c8d4']][era];
 const [lo,hi]=ends;
 const point=(along,across,up)=>{
  const f=(along/reach+1)*.5;
  const h=.20*(lo+(hi-lo)*f)+4*f*(1-f)*arch;
  const sx=(along-across)*.5;
  return [x+(b.direction==='x'?sx:-sx)*u,y+((along+across)*.25-h-up)*u];
 };
 const face=(points,col)=>{c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=col;c.fill();};
 const rail=side=>{
  for(let i=0;i<4;i++){
   const a=-reach+reach*i*.5,d=a+reach*.5;
   face([point(a,side,.16),point(d,side,.16),point(d,side,.13),point(a,side,.13)],rails);
  }
  for(let i=0;i<=4;i++){
   const at=-reach+reach*i*.5;
   face([point(at-.021,side,.20),point(at+.021,side,.20),point(at+.021,side,-.015),point(at-.021,side,-.015)],'#9a5038');
   face([point(at-.03,side,.205),point(at+.03,side,.205),point(at+.03,side,.177),point(at-.03,side,.177)],'#ffd070');
  }
 };
 if(front){rail(.16);return true;}
 rail(-.16);
 for(let i=0;i<12;i++){
  const a=-reach+2*reach*i/12,d=a+2*reach/12;
  face([point(a,.17,0),point(d,.17,0),point(d,.17,-.052),point(a,.17,-.052)],'#995e42');
  face([point(a,-.17,0),point(d,-.17,0),point(d,.17,0),point(a,.17,0)],deck[i%3]);
 }
 return true;
}
