export const seasons=['Xuân','Hạ','Thu','Đông'];
const hours=['Sáng','Trưa','Chiều','Tối'];
export const skies={
 earth:[['sun','Xuân · Sáng nắng'],['rain','Hạ · Chiều mưa'],['wind','Thu · Chiều gió'],['snow','Đông · Sáng tuyết'],['night','Hạ · Đêm quang']],
 moon:[['sun','Bình minh trên trăng'],['night','Đêm trăng sao']],
 mars:[['sun','Sáng trời quang'],['dust','Chiều gió bụi'],['night','Đêm sao Hỏa']]
};
for(const options of Object.values(skies)){
 options.splice(1,0,['noon','Nắng trưa'],['sunset','Nắng chiều']);
}
const names={sun:'Nắng',rain:'Mưa',wind:'Gió',snow:'Tuyết',dust:'Bụi đỏ',night:'Trời quang'};
// Weather previews never change the village calendar.
export function seasonAt(v,seconds){
 const offset=v.seed%96,cycle=Math.floor(seconds/1200)+offset;
 const round=Math.floor(cycle/4);
 return {cycle,round,season:(round%4+4)%4,endsAt:((round+1)*4-offset)*1200};
}
function conditions(v,seconds,preset){
 const {cycle,season:natural}=seasonAt(v,seconds);
 let season=natural,hour=(Math.floor(seconds/300)%4+4)%4;
 const slot=((cycle+hour+v.seed%7)%4+4)%4;
 let sky=v.planet==='moon'?'sun':v.planet==='mars'?(slot===1?'dust':'sun'):
   season===3&&(v.terrain==='plateau'||slot===1)?'snow':slot===(season===1?2:0)?'rain':slot===3?'wind':'sun';
 if(skies[v.planet].some(([id])=>id===preset)){
  sky=preset==='noon'||preset==='sunset'?'sun':preset;
  season=({sun:0,rain:1,wind:2,snow:3,night:1,dust:2})[sky];
  hour=({noon:1,sunset:2,sun:0,rain:2,wind:2,snow:0,night:3,dust:2})[preset];
 }
 if(hour===3&&sky==='sun')sky='night';
 const label=[...(v.planet==='earth'?[seasons[season]]:[]),hours[hour],names[sky]].join(' · ');
 return {season,hour,sky,label};
}

export function climate(v,seconds,preset){
 const current=conditions(v,seconds,preset),offset=seconds%300;
 if(!skies[v.planet].some(([id])=>id===preset)&&offset<60){
  const previous=conditions(v,seconds-offset-1);
  const t=offset/60;
  return {...current,previous,blend:t*t*(3-2*t)};
 }
 return current;
}
// Screen-space projection of a vertical unit onto the ground plane.
export function groundLight(weather){
 const sample=({hour,sky})=>{
  const diffuse=['rain','snow','dust'].includes(sky);
  return {dx:[.68,.12,-.78,.23][hour],dy:[.23,.12,.28,.14][hour],
   lamps:hour===3?1:hour===2?(diffuse?.47:.29):0,
   rain:sky==='rain'?1:0,
   alpha:(hour===3?.13:.29)*(diffuse?.50:1)};
 };
 const current=sample(weather);
 if(!weather.previous)return current;
 const previous=sample(weather.previous);
 for(const k of Object.keys(current))current[k]=previous[k]+(current[k]-previous[k])*weather.blend;
 return current;
}
export function paintSky(scene,c,t,weather){
 if(weather.previous){
  c.save();c.globalAlpha*=1-weather.blend;paintConditions(scene,c,t,weather.previous);c.restore();
  c.save();c.globalAlpha*=weather.blend;paintConditions(scene,c,t,weather);c.restore();
 }else paintConditions(scene,c,t,weather);
}
function paintConditions(scene,c,t,weather){
 const {width:w,height:h}=scene,{sky,hour,season}=weather;
 c.save();
 const grad=c.createLinearGradient(hour===2?w:0,0,hour===2?0:w,h);
 const palette={
  earth:['#ffe49838','#fffacd0c','#ff903960','#091848aa'],
  moon:['#b6e1ff36','#edffff10','#af93ff45','#13154cbd'],
  mars:['#ffca813b','#ffedab14','#ff652652','#22184dbd']
 };
 const light=palette[scene.v.planet][hour];
 grad.addColorStop(0,light);grad.addColorStop(1,hour===3?'#16225182':hour===2?'#59245635':season===3?'#92b8d411':'#143d550a');
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 if(sky==='rain'||sky==='dust'){c.fillStyle=sky==='rain'?'#42678738':'#d0834936';c.fillRect(0,0,w,h);}
 if(!scene.reduce&&['rain','snow','wind','dust'].includes(sky)){
  const n=Math.min(110,Math.ceil(w*h/(sky==='wind'?32000:9700)));
  for(let i=0;i<n;i++){
   const f=.55+(i*17%31)/30;
   const wind=sky==='wind'||sky==='dust',speed=sky==='rain'?240:wind?11:29;
   const x=((i*277.7+t*f*(wind?97:sky==='rain'?-56:15)+Math.sin(t+i)*5)%(w+20)+w+20)%(w+20)-10;
   const y=(i*191.3+t*speed*f)%(h+20)-10;
   c.beginPath();
   if(sky==='rain'){c.strokeStyle='#dbecf6ac';c.moveTo(x,y);c.lineTo(x-3*f,y+11*f);c.stroke();}
   else{c.fillStyle=sky==='snow'?'#f9ffffdf':sky==='dust'?'#eeae70a6':'#d69a44dd';c.ellipse(x,y,wind?4*f:2*f,wind?1.5*f:2*f,Math.sin(t+i),0,Math.PI*2);c.fill();}
  }
 }
 c.restore();
}

// Props follow the same depth-sorted pass as their owner.
export function villageLife(c,p,x,y,u,weather,quiet){
 if((p.opacity??1)<.8)return;
 const h=u*(p.role==='pupil'?.40:.47),t=quiet?0:p.time;
 c.save();c.translate(x,y);c.scale(h,h);c.lineWidth=.021;c.lineCap='round';
 if(weather.sky==='rain'){
  c.strokeStyle='#543f36';c.beginPath();c.moveTo(.19,-.48);c.lineTo(.19,-1.16);c.stroke();
  const cloth=c.createLinearGradient(-.2,-1.26,.44,-.92);
  cloth.addColorStop(0,['#ffd0a1','#b8e1ce','#ffdf8c'][Math.abs(p.id)%3]);
  cloth.addColorStop(1,['#a44e46','#317472','#b77d38'][Math.abs(p.id)%3]);
  c.fillStyle=cloth;c.beginPath();c.arc(.15,-.92,.37,Math.PI,2*Math.PI);c.quadraticCurveTo(.34,-1,.18,-.92);c.quadraticCurveTo(.04,-1,-.22,-.92);c.fill();c.stroke();
  c.lineWidth=.012;c.strokeStyle='#644d4188';
  for(const edge of [-.14,.18,.45]){c.beginPath();c.moveTo(.15,-1.29);c.quadraticCurveTo(edge,-1.17,edge,-.945);c.stroke();}
  c.fillStyle='#624b38';c.beginPath();c.arc(.15,-1.29,.018,0,Math.PI*2);c.fill();
 }else if(weather.hour===3){
  const x=.24,y=-.4,glow=c.createRadialGradient(x,y,0,x,y,.53);
  glow.addColorStop(0,'#ffe594df');glow.addColorStop(1,'#ffc85c00');c.fillStyle=glow;c.fillRect(x-.53,y-.53,1.06,1.06);
  c.fillStyle='#ffd37e';c.fillRect(x-.055,y-.085,.11,.17);
 }else if(!p.activity&&!p.walking&&p.role==='pupil'&&weather.sky==='wind'){
  const dx=.55+.10*Math.sin(t*1.6+p.id),dy=-1.7+.11*Math.sin(t+p.id);
  c.strokeStyle='#785b43';c.beginPath();c.moveTo(.18,-.44);c.quadraticCurveTo(.64,-.7,dx,dy);c.stroke();
  c.fillStyle='#e89a40';c.beginPath();c.moveTo(dx,dy-.17);c.lineTo(dx+.14,dy);c.lineTo(dx,dy+.21);c.lineTo(dx-.14,dy);c.closePath();c.fill();c.stroke();
  c.strokeStyle='#a85439';c.lineWidth=.012;c.beginPath();c.moveTo(dx-.13,dy);c.lineTo(dx+.13,dy);c.moveTo(dx,dy-.16);c.lineTo(dx,dy+.20);c.quadraticCurveTo(dx-.05,dy+.29,dx+.10,dy+.34);c.stroke();
 }else if(weather.sky==='snow'&&!p.activity&&!p.walking&&p.role==='pupil'){
  const f=(t*.7+p.id*.37)%1;
  c.fillStyle='#fff8f0';c.strokeStyle='#a4bac2';c.beginPath();c.arc(.18+.13*Math.sin(f*Math.PI*2),-.45-.78*4*f*(1-f),.068,0,Math.PI*2);c.fill();c.stroke();
 }else if(!p.activity&&!p.walking&&(t+p.id*7)%16<3){
  const text=weather.sky==='snow'?'Bắt được bông tuyết!':p.role==='trader'?'Ai ăn quýt nào?':p.role==='pupil'?'Tan học chơi nhé!':'Mầm lên rồi!';
  c.font='bold .15px sans-serif';const w=c.measureText(text).width+.19;
  c.fillStyle='#fff7de';c.beginPath();c.roundRect(-w/2,-1.25,w,.25,.1);c.fill();c.fillStyle='#57432e';c.textAlign='center';c.fillText(text,0,-1.075);
 }
 c.restore();
}
