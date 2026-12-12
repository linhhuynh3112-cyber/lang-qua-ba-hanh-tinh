import {starter} from './world.js';
const tau=Math.PI*2;
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,'transparent');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function lantern(c,x,y,u,s,i,color){
 const swing=Math.sin(s*1.1+i)*u*.009,body=u*.038;
 c.save();c.translate(x+swing,y);glow(c,0,body,body*4.8,'rgba(255,177,58,.40)');
 c.strokeStyle='#584735';c.lineWidth=u*.01;c.beginPath();c.moveTo(0,-u*.026);c.lineTo(0,u*.10);c.stroke();
 c.fillStyle=color;c.beginPath();c.ellipse(0,body,body*.85,body,0,0,tau);c.fill();
 c.fillStyle='#ffe7a0';c.fillRect(-body*.2,body*.22,body*.34,body*1.45);
 dot(c,0,body*2.3,body*.26,'#f1b35d');c.restore();
}
function butterfly(c,x,y,u,s,i){
 const flap=.35+.65*Math.abs(Math.sin(s*5.6+i));
 c.save();c.translate(x,y);c.rotate(Math.sin(s*.83+i)*.42);
 for(const side of [-1,1]){
  c.fillStyle=i%2?'#ffd06c':'#f78b63';c.beginPath();
  c.ellipse(side*u*.020*flap,0,u*.024*flap,u*.017,side*.4,0,tau);c.fill();
 }
 c.fillStyle='#67503b';c.fillRect(-.75,-u*.014,1.5,u*.03);c.restore();
}
function starburst(c,x,y,t,r,hue){
 if(t<0||t>1)return;
 c.save();c.globalAlpha=Math.sin(Math.PI*t)**.65;c.lineCap='round';
 for(let i=0;i<18;i++){
  const a=i*tau/18,len=r*(.85+.15*Math.sin(i*2.6)),f=1-(1-t)**2;
  const ax=Math.cos(a)*len,ay=Math.sin(a)*len;
  c.strokeStyle=i%3?hue:'#fff2bc';c.lineWidth=1.3;
  c.beginPath();c.moveTo(x+ax*f*.84,y+ay*f*.84+r*t*t*.16);
  c.lineTo(x+ax*f,y+ay*f+r*t*t*.18);c.stroke();
 }
 c.restore();
}
export function paintPlazaLights(scene,c,px,py,time){
 const u=scene.unit(),s=time/1000,index=scene.storyIndex||0,completed=scene.storyProgress||0;
 if(scene.duoLights){
  c.save();c.translate(px+u*.28,py+u*.12);
  c.fillStyle='#875234';c.beginPath();c.moveTo(-u*.25,-u*.04);c.lineTo(u*.25,-u*.04);c.lineTo(u*.17,u*.05);c.lineTo(-u*.15,u*.05);c.fill();
  c.font=Math.max(9,u*.095)+'px sans-serif';c.textAlign='center';
  scene.duoLights.forEach((lamp,i)=>{c.fillStyle=['#ffacd4','#ffd68a','#fff194'][lamp];c.fillText(['🪷','🐟','⭐'][lamp],(i-1)*u*.13,-u*.045);});
  c.restore();
 }
 if(scene.fairColour){
  c.save();c.translate(px-u*.36,py+u*.02);c.scale(u,u);
  c.fillStyle='#7f4835';c.fillRect(-.16,-.13,.34,.14);
  c.fillRect(-.15,-.44,.025,.34);c.fillRect(.15,-.44,.025,.34);
  c.fillStyle=scene.fairColour;c.beginPath();c.moveTo(-.22,-.38);c.lineTo(-.13,-.52);c.lineTo(.15,-.52);c.lineTo(.23,-.38);c.fill();
  for(let i=0;i<4;i++){dot(c,-.12+i*.078,-.15,.034,'#ffdc87');dot(c,-.12+i*.078,-.15,.012,scene.fairColour);}
  c.restore();
 }
 const lights=index>=1?7:Math.min(7,completed*2);
 if(lights){
  const x0=px-u*.49,y0=py-u*.72,x1=px+u*.49,y1=py-u*.61;
  c.lineCap='round';c.strokeStyle='#866344';c.lineWidth=u*.014;
  c.beginPath();c.moveTo(x0,y0+u*.03);c.lineTo(x0,y0+u*.72);c.moveTo(x1,y1+u*.03);c.lineTo(x1,y1+u*.61);c.stroke();
  c.lineWidth=u*.009;c.strokeStyle='#514333';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(px,py-u*.48,x1,y1);c.stroke();
  for(let i=0;i<lights;i++){
   const f=(i+.5)/7;lantern(c,x0+(x1-x0)*f,(1-f)**2*y0+2*f*(1-f)*(py-u*.48)+f*f*y1,u,s,i,scene.lanternColour);
  }
  if(index>=2){
   for(let i=0;i<6;i++){const x=x0+(i+.5)*u*.16,y=y0+u*(.14+.08*Math.sin(i*.6));c.fillStyle=['#d57961','#e8bf76','#79aba0'][i%3];c.beginPath();c.moveTo(x,y);c.lineTo(x+u*.08,y+.015*u);c.lineTo(x+.035*u,y+.10*u);c.fill();}
  }
 }
}

export function paintFloatingLights(scene,c,time){
 const u=scene.unit(),s=time/1000,index=scene.storyIndex||0,w=scene.width,h=scene.height;
 if(index>=3){
  // Float votive lights only on water known to be on screen.
  let count=0;
  for(const tile of scene.ripples){
   if(tile.detail<.84||count>=18)continue;
   const [x,y]=scene.worldToScreen(tile.x,tile.y);
   if(x<0||x>w||y<0||y>h)continue;
   count++;const dx=u*.06*Math.sin(s*.5+tile.x),yy=y+u*.015*Math.sin(s*.8+tile.y);
   glow(c,x+dx,yy,u*.11,'rgba(255,194,94,.47)');c.fillStyle='#d99d81';c.beginPath();c.ellipse(x+dx,yy,u*.038,u*.014,0,0,tau);c.fill();
   dot(c,x+dx,yy-u*.021,u*.016,'#fff2a4');
  }
 }
}

export function paintVillageEffects(scene,c,time){
 const s=time/1000,u=scene.unit(),w=scene.width,h=scene.height;
 const index=scene.storyIndex||0,stage=index%9,completed=scene.storyProgress||0;
 const elapsed=scene.revealTime==null?Infinity:s-scene.revealTime;
 const reveal=!scene.reduce&&elapsed>=0&&elapsed<6.5;
 const episode=reveal?scene.revealEpisode:Math.floor(stage/3);
 const twilight=(1-Math.cos(s/59))*.5;
 const dusk=clamp(.12+twilight*.36+(reveal&&episode!==1?.32*Math.sin(Math.PI*elapsed/6.5):0),0,.8);
 const sky=c.createLinearGradient(0,0,w,h);
 sky.addColorStop(0,'rgba(255,207,111,'+(.12*(1-dusk))+')');
 sky.addColorStop(.43,'rgba(106,108,126,'+(.018+dusk*.07)+')');
 sky.addColorStop(1,'rgba(48,52,111,'+(.07+dusk*.27)+')');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 const garden=starter(scene.v,'garden')||{x:-1,y:-2};
 const [px,py]=scene.worldToScreen(-1,0),[gx,gy]=scene.worldToScreen(garden.x,garden.y);
 if(index>=4||stage===3&&completed){
  for(let i=0;i<(index>=6?9:4);i++){
   const x=gx+Math.sin(s*.41+i*2.4)*u*.76,y=gy-u*(.36+.31*Math.sin(s*.55+i));
   butterfly(c,x,y,u,s,i);
  }
 }
 if(index>=7){
  const fly=(s*.09)%1;
  if(fly<.19||scene.reduce){
   const f=scene.reduce?.45:fly/.19,xx=px+u*(-1.9+f*2.4),yy=py-u*(1.68-f*.55);
   c.save();c.globalAlpha=.7;c.strokeStyle='#fff2c4';c.lineWidth=2;c.beginPath();c.moveTo(xx-u*.34,yy-u*.08);c.lineTo(xx,yy);c.stroke();dot(c,xx,yy,u*.022,'#fff4d1');c.restore();
  }
 }
 for(let i=0;i<14;i++){
  const x=px+u*(Math.sin(i*4.74)*2.5+.14*Math.sin(s*.41+i)),y=py+u*(Math.sin(i*7.2)*.87+.09*Math.cos(s*.58+i));
  const lum=.39+.34*Math.sin(s*1.3+i*3);c.globalAlpha=lum;dot(c,x,y,Math.max(1,u*.012),'#fff0a0');
 }c.globalAlpha=1;
 if(reveal&&!scene.reduce){
  if(episode===1){
   for(let i=0;i<14;i++)butterfly(c,gx+u*Math.sin(i*3.4+elapsed*.42)*(.2+elapsed*.17),gy-u*(elapsed*.13+.16*Math.cos(i+elapsed)),u,s,i);
  }else{
   for(let i=0;i<4;i++)starburst(c,px+u*(Math.sin(i*4.3)*1.45),py-u*(1.1+.7*Math.abs(Math.cos(i*3.4))), (elapsed-.3-i*1.03)/1.35,u*.42,episode===2?'#a9d9ff':'#ffc56f');
  }
 }
 // Breezes move bird silhouettes slowly across Earth, with softly offset shadows.
 if(scene.v.planet==='earth'&&!scene.reduce){
  const f=(s*.024+.12)%1;
  for(let i=0;i<3;i++){
   const x=px+u*(-4+f*8-i*.13),y=py+u*(-1.2+.28*Math.sin(f*6)+i*.14);
   const wing=(.35+.65*Math.sin(s*3+i))*u*.032;
   c.save();c.lineCap='round';c.lineWidth=Math.max(1,u*.013);c.strokeStyle='#665e4e';
   const bird=new Path2D();bird.moveTo(x-u*.045,y-wing);bird.quadraticCurveTo(x-u*.019,y-wing*.7,x,y);bird.quadraticCurveTo(x+u*.021,y-wing,x+u*.047,y-wing*.9);c.stroke(bird);
   c.globalAlpha=.12;c.translate(u*.15,u*.40);c.stroke(bird);c.restore();
  }
 }
 // The letter is pinned to a landmark and follows the camera on every world.
 scene.letterAnchor=null;
 if(!scene.guestView&&!scene.placement&&(!reveal||scene.reduce)){
  const school=starter(scene.v,'school')||{x:0,y:-1};
  const locations=[[garden.x,garden.y],[school.x,school.y],[-1,0]],spot=locations[stage%3];
  const [x,base]=scene.worldToScreen(...spot),y=base-u*(stage%3===1?1.04:.87)+Math.sin(s*1.7)*2.5;
  if(x>18&&x<w-18&&y>18&&y<h-28){
   scene.letterAnchor=[x,y];
   glow(c,x,y,22,'rgba(255,210,112,.47)');dot(c,x,y,14,'#354e45');dot(c,x,y,12.3,scene.storyReady?'#ffe69a':'#f6e5bb');
   c.strokeStyle='#6e512e';c.lineWidth=1.35;c.strokeRect(x-6.6,y-4.7,13.2,9.4);
   c.beginPath();c.moveTo(x-6.3,y-4.4);c.lineTo(x,y+.25);c.lineTo(x+6.3,y-4.4);c.stroke();
  }
 }
 // Transient flecks originate at the building the player just placed or upgraded.
 const b=scene.constructionFx;
 if(b&&!scene.reduce){
  const t=(s-b.start)/1.35;
  if(t>=1)scene.constructionFx=null;
  else{const [x,y]=scene.worldToScreen(b.x,b.y);starburst(c,x,y-u*.35,t,u*.64,'#ffda81');}
 }
}
