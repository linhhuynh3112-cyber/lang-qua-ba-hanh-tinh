import {sash} from './epoch-art.js';
function ready(img){return img?.complete&&img.naturalWidth>0;}

const sheets=new Map();
const roleRow={farmer:0,pupil:1,trader:2};

export function characterAsset(name,era=0){
 const dir=era>=1&&era<=3?'eras/'+era+'/':'';
 return new URL('./assets/'+dir+name+'.webp',import.meta.url).href;
}

export function characterSheet(name,era){
 const src=characterAsset(name,era);
 if(!sheets.has(src)){
  const img=new Image();
  img.src=src;
  sheets.set(src,img);
 }
 return sheets.get(src);
}

export function residentSheet(race,era=0){
 return characterSheet('residents-'+race,era);
}

export function periodSheet(race){
 return characterSheet('history/folk-'+race,0);
}

export function residentHeight(role,u){return u*(role==='pupil'?.40:.47);}

// Keep the contact patch fixed under the feet; the sun shadow stays on the
// same side of the world even when the sprite turns to face another villager.
export function footShadow(c,h){
 c.fillStyle='#28384d38';c.beginPath();c.ellipse(h*.12,h*.008,h*.29,h*.066,.11,0,2*Math.PI);c.fill();
 c.fillStyle='#27312f58';c.beginPath();c.ellipse(0,-h*.003,h*.165,h*.041,0,0,2*Math.PI);c.fill();
}

function bodyGesture(c,pose,h,back){
 const beat=(pose.beat??0)*Math.PI*4;
 const reach=(1-Math.cos(beat))*.5;
 const direction=back?-1:1;
 let tilt=0,compression=0;
 switch(pose.activity){
 case 'replant':case 'hoist':case 'reuse':
 case 'seedSow':case 'berrySort':case 'olivePress':case 'dockCell':
 case 'pack':case 'harvest':case 'arrange': tilt=.115*reach;compression=.054*reach;break;
 case 'grind':case 'sift':
 case 'turnWheel':case 'drumCall':case 'potCoil':case 'weave':
 case 'repair': tilt=.085*reach-.035;compression=.025*reach;break;
 case 'water':case 'sweep': tilt=.07*reach;compression=.016*reach;break;
 case 'fish':case 'tie': tilt=.045*reach-.02;break;
 case 'tea': tilt=-.048*reach;break;
 case 'chat': tilt=pose.speaker?.043*Math.sin(beat):.026*reach;break;
 case 'look': tilt=.045*Math.sin(beat*.5);break;
 case 'chart':case 'circuit':case 'bake':
 case 'orbitPlot':case 'record':case 'scrollRead':case 'claySeal':case 'caliper':case 'trackSketch':case 'ingotWeigh':case 'probe':
 case 'read':case 'draw': tilt=.03+.016*reach;break;
 }
 const breath=.005*Math.sin((pose.time??0)*1.68+pose.id);
 c.rotate(tilt*direction);c.scale(1+compression*.2,1-compression+breath);
}

export function paintResident(c,pose,x,y,u,img,strides){
 if(!ready(img)&&!ready(strides))return;
 const {role,dx,dy,walking,phase,id}=pose;
 const h=residentHeight(role,u),step=walking?Math.sin(phase):0;
 const back=dx+dy<0;
 // Front atlas faces screen-right, back atlas faces screen-left.
 const left=(dx-dy<0)!==back;
 
 c.save();c.globalAlpha*=pose.opacity??1;c.translate(x,y);footShadow(c,h);
 c.scale(left?-1:1,1);
 if(!walking)bodyGesture(c,pose,h,back);
 if(ready(strides)){
  const size=strides.naturalWidth/6,frame=walking?(step>.35?1:step<-.35?2:0):0;
  const variant=Math.abs(id)%2,row=(pose.period??0)*6+roleRow[role]+3*variant;
  c.translate(step*h*.009,-Math.abs(step)*h*.017);c.drawImage(strides,(2*frame+Number(back))*size,row*size,size,size,-h/2,-h,h,h);
  sash(c,h,pose.motif,back);
  c.restore();return;
 }
 const sw=img.naturalWidth/2,sh=img.naturalHeight/3,sx=back?sw:0,sy=roleRow[role]*sh,w=h*sw/sh;
 if(walking){
  const split=Math.round(sh*.82),upper=h*split/sh,lower=h-upper;
  const lift=Math.abs(step)*h*.022;
  for(let side=0;side<2;side++){
   const knee=w*(side?.10:-.10),swing=side?step:-step;
   c.save();c.translate(knee,-lower-lift);c.rotate(swing*.18);
   c.drawImage(img,sx+side*sw/2,sy+split,sw/2,sh-split,-knee-w/2+side*w/2,-.2,w/2,lower+.2);
   c.restore();
  }
  c.translate(0,-lower-lift);c.rotate(step*.018);
  c.drawImage(img,sx,sy,sw,split,-w/2,-upper,w,upper+.3);
 }else{
  c.drawImage(img,sx,sy,sw,sh,-w/2,-h,w,h);
 }
 sash(c,h,pose.motif,back);
 c.restore();
}
