import {terrainAt,key,PLANETS} from './world.js';

// Orthographic view. Traverse columns from back to front for each quadrant.
export function model(canvas,v,turn,focus){
 const ctx=canvas.getContext('2d'),r=5,unit=43;
 const land=PLANETS[v.planet];
 const rotate=(x,y)=>[[x,y],[y,-x],[-x,-y],[-y,x]][turn];
 const point=(x,y,z)=>[500+(x-y)*unit,330+(x+y)*unit*.54-z*unit];
 function polygon(points,colour,shadow=0){
  ctx.beginPath();
  for(const p of points)ctx.lineTo(...p);
  ctx.closePath();ctx.fillStyle=colour;ctx.fill();
  if(shadow){ctx.fillStyle='rgba(28,30,49,'+shadow+')';ctx.fill();}
 }
 function box(x,y,z,w,h,colour){
  const a=w/2;
  const face=level=>[[x-a,y-a],[x+a,y-a],[x+a,y+a],[x-a,y+a]].map(([u,t])=>point(u,t,level));
  const bottom=face(z),top=face(z+h);
  polygon([bottom[1],bottom[2],top[2],top[1]],colour,.32);
  polygon([bottom[2],bottom[3],top[3],top[2]],colour,.16);
  polygon(top,colour);
 }
 ctx.clearRect(0,0,1000,680);
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
  const [u,t]=rotate(i,j),x=u+focus.x,y=t+focus.y;
  if(Math.max(Math.abs(x),Math.abs(y))>v.radius)continue;
  const cell=terrainAt(v,x,y),b=v.buildings[key(x,y)];
  const wet=cell.wet||b?.type==='pond',z=wet?0:cell.height*.2+.1;
  box(i,j,-.6,1,z+.6,land.soil);
  box(i,j,z-.09,1,.1,wet?land.water:cell.shore?'#f3d59b':cell.detail>.58?land.light:land.colour);
  if(!b){
   if(cell.vegetation){
    box(i,j,z,.14,.52,'#7a543b');
    box(i,j,z+.4,.56,.48,'#38836a');
    box(i,j,z+.88,.35,.32,'#71ae6c');
   }
   continue;
  }
  if(['path','bridge','plaza','garden','pond'].includes(b.type)){
   box(i,j,z,.92,.06,b.type==='garden'?'#98c854':wet&&b.type==='pond'?land.water:'#eac595');
   if(b.type==='garden')for(const offset of [-.25,0,.25])box(i+offset,j,z+.06,.16,.2,'#fff0ad');
   continue;
  }
  const h=.52+b.level*.27;
  box(i,j,z,.76,h,'#ffe4b7');
  box(i+.25,j+.25,z,.28,.44,'#775044');
  const roof=b.type==='school'?'#368792':'#ce5942';
  for(let k=0;k<4;k++)box(i,j,z+h+.12*k,.94-.21*k,.13,roof);
 }
}
