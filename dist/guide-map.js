import {terrainAt} from './world.js';
import {characterSheet,footShadow} from './art.js';
const preferred=[[-2,-1],[1,0],[-1,1]];
export function mapGuides(v,race,era=0){
 const spots=new Set();
 return preferred.map(([ox,oy],guide)=>{
  let best=null,dist=Infinity;
  for(let x=-5;x<=5;x++)for(let y=-5;y<=5;y++){
   const k=x+','+y,b=v.buildings[k],t=terrainAt(v,x,y);
   if(spots.has(k)||t.wet||t.vegetation&&Math.abs(x)+Math.abs(y)>5||b&&!['plaza','path'].includes(b.type))continue;
   const d=(x-ox)**2+(y-oy)**2;if(d<dist){dist=d;best=[x,y];}
  }
  if(!best)return null;
  spots.add(best.join(','));
  return {guide,id:-1-guide,x:best[0]+.08,y:best[1]+.12,art:characterSheet('guide-'+race+'-'+guide,era)};
 }).filter(Boolean);
}
export function paintGuide(c,p,x,y,u,time){
 if(!p.art.complete||!p.art.naturalWidth)return;
 const t=time/1000+p.guide*3,h=u*.47,w=h*248/252;
 c.save();c.translate(x,y);footShadow(c,h);
 c.save();c.rotate(Math.sin(t*(p.guide===2?2.7:1.45))*(p.guide===2?.028:.012));c.scale(1,1+Math.sin(t*1.6)*.006);c.drawImage(p.art,-w/2,-h,w,h);c.restore();
 const f=(t*.63)%1;
 c.fillStyle='#fff0bf';c.strokeStyle='#745331';c.lineWidth=1;
 c.beginPath();c.arc(h*.26,-h*(1.01+.025*Math.sin(t*2)),Math.max(5,h*.10),0,2*Math.PI);c.fill();c.stroke();
 c.fillStyle='#654630';c.font='bold '+Math.max(8,h*.16)+'px system-ui';c.textAlign='center';c.fillText('!',h*.26,-h*(.96+.025*Math.sin(t*2)));
 if(p.guide!==1){c.globalAlpha=Math.sin(Math.PI*f)*.85;c.fillStyle=p.guide===2?'#4a3d6a':'#fff4da';c.font=Math.max(9,h*.23)+'px serif';c.fillText(p.guide===2?'♪':'∿',h*(.26+f*.14),-h*(.65+f*.29));}
 c.restore();
}
