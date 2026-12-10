import {characterSheet,footShadow} from './art.js';
import {paintGarment} from './wardrobe-art.js';
export const mayorId=-100;
export function mayorSheet(race,era=0){
 return characterSheet('mayor-'+race,era);
}
export function addMayor(walkers){
 const route=walkers.find(w=>w.job.type==='plaza')||walkers[0];
 if(!route)return;
 const rest=3,workTime=6,period=2*route.travel+rest+workTime;
 walkers.push({...route,id:mayorId,rest,workTime,period,offset:rest+route.travel*.47});
}
export function paintMayor(c,p,x,y,u,img,look){
 if(!look||!img?.naturalWidth)return;
 const h=u*.55,back=p.dx+p.dy<0,gait=p.walking?Math.sin(p.phase):0;
 const col=back?200:0,row=look.gender==='male'?200:0;
 c.save();c.translate(x,y);c.globalAlpha*=p.opacity??1;
 footShadow(c,h);
 c.scale(((p.dx-p.dy<0)!==back)?-1:1,1);c.translate(0,-Math.abs(gait)*h*.019);c.rotate(gait*.022);
 if(!p.walking)c.scale(1,1+.006*Math.sin((p.time??0)*1.6));
 // Swing the two feet independently while the torso follows the path.
 for(let i=0;i<2;i++){
  c.save();c.translate((i-.5)*h*.31,-h*.18);c.rotate((i?1:-1)*gait*.15);
  c.drawImage(img,col+i*100,row+164,100,36,h*(-.5+i*.5-(i-.5)*.31),-.004*h,h*.5,h*.18);c.restore();
 }
 c.drawImage(img,col,row,200,164,-h*.5,-h,h,h*.825);
 for(const item of look.items){
  const [px,py,w,hh]=[[-.31,-1.025,.62,.45],[-.27,-.63,.54,.50],[.115,-.49,.30,.33]][item.slot];
  paintGarment(c,item,px*h,py*h,w*h,hh*h);
 }
 c.beginPath();c.moveTo(0,-h*1.05);c.lineTo(-h*.075,-h*1.14);c.lineTo(0,-h*1.22);c.lineTo(h*.075,-h*1.14);c.closePath();
 c.fillStyle='#ffdf82';c.strokeStyle='#77502e';c.lineWidth=Math.max(.8,h*.021);c.fill();c.stroke();c.restore();
}
