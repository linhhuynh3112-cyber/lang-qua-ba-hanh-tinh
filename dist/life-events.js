import {skits,paintSkit} from './square-comedy.js';
const scenes={
 kites:['Diều đón gió','Thả thêm một cánh diều','Cánh diều của em đã nhập hội!'],
 birds:['Đàn én qua làng','Huýt sáo gọi đàn én','Đàn én lượn một vòng chào làng!'],
 lamps:['Đêm đèn ước','Gửi một lời ước','Chiếc đèn của em đang lên cao!'],
 stars:['Mưa sao băng','Ước dưới trời sao','Một vì sao sáng vừa lướt qua!'],
 bubbles:['Bong bóng sau hiên','Thổi thêm bong bóng','Bong bóng của em bay cao quá!']
};
function weatherEvents(planet,weather){
 if(planet!=='earth')return weather.hour===3?['stars','lamps']:['lamps','bubbles'];
 if(weather.hour===3)return ['lamps','stars'];
 if(['rain','snow'].includes(weather.sky))return ['bubbles','lamps'];
 return ['birds','kites','bubbles'];
}
export function eventChoices(planet,weather){return [...weatherEvents(planet,weather),...Object.keys(skits)];}
function begin(scene,now,pool){
 const recent=scene.eventHistory||[];
 let options=pool.filter(id=>!recent.includes(id));
 if(!options.length)options=pool.filter(id=>id!==scene.lastEvent);
 const id=options[Math.floor(Math.random()*options.length)]||pool[0];
 scene.eventHistory=[...recent,id].slice(-8);
 scene.event={id,start:now,end:now+17,seed:Math.random()*60,joined:false,skit:!!skits[id],words:skits[id]?.words||scenes[id]};
 scene.lastEvent=id;scene.nextEvent=now+42+Math.random()*26;scene.eventChanged?.(scene.event);
}
export function startSquareShow(scene){
 begin(scene,(scene.eventTime||0)/1000,Object.keys(skits));
 scene.cx=-1;scene.cy=0;scene.zoom=Math.max(1.5,scene.zoom);
}
export function joinEvent(scene){
 const e=scene.event;if(!e||e.joined)return false;
 e.joined=true;e.joinTime=(scene.eventTime||0)/1000;
 if(e.skit){e.end=Math.max(e.end,e.joinTime+7);scene.cx=-1;scene.cy=0;scene.zoom=Math.max(scene.zoom,1.5);}
 return true;
}
export function stepEvent(scene,time){
 const now=time/1000;
 if(scene.guestView)return;
 if(scene.nextEvent==null)scene.nextEvent=now+7+Math.random()*7;
 if(scene.event&&now>=scene.event.end){scene.event=null;scene.eventChanged?.(null);}
 if(now<scene.nextEvent)return;
 begin(scene,now,eventChoices(scene.v.planet,scene.weather));
}
export function paintEvent(scene,c,time){
 const e=scene.event;if(!e)return;
 if(e.skit){paintSkit(scene,c,e,time/1000);return;}
 const s=scene.reduce?5:Math.max(0,time/1000-e.start);
 const {width:w,height:h}=scene;
 c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=scene.reduce?1:Math.min(1,s*1.5,Math.max(0,e.end-time/1000));
 for(let i=0;i<(e.joined?11:7);i++){
  const k=i+e.seed,f=(s*.047+i*.157)%1;
  const x=w*(1.14*f-.07),y=h*(.27+.18*Math.sin(k*4.3))+(e.id==='stars'?f*h*.19:Math.sin(s*.7+k)*6);
  c.save();c.translate(x,y);const size=Math.max(.65,Math.min(1.25,w/720));c.scale(size,size);
  if(e.id==='birds'){
   c.strokeStyle='#38544c';c.lineWidth=2.4;c.beginPath();c.moveTo(-8,Math.sin(s*7+k)*4);c.quadraticCurveTo(-3,-3,0,2);c.quadraticCurveTo(4,-4,9,Math.sin(s*7+k)*4-1);c.stroke();
  }else if(e.id==='kites'){
   c.strokeStyle='#765d46';c.lineWidth=1;c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-10,19,-2,28,-18,38);c.stroke();
   c.rotate(.18*Math.sin(s+k));c.fillStyle=['#cf5e46','#e9ac43','#48a39d'][i%3];c.beginPath();c.moveTo(0,-9);c.lineTo(8,-2);c.lineTo(0,11);c.lineTo(-8,-2);c.closePath();c.fill();c.stroke();c.strokeStyle='#ffe6ae';c.beginPath();c.moveTo(0,-8);c.lineTo(0,9);c.stroke();
  }else if(e.id==='lamps'){
   c.translate(0,-f*h*.12);c.shadowBlur=9;c.shadowColor='#f8ba56';c.fillStyle='#ffc76e';c.beginPath();c.roundRect(-5,-7,10,12,3);c.fill();c.shadowBlur=0;c.fillStyle='#b96d46';c.fillRect(-3,5,6,2);
  }else if(e.id==='stars'){
   const g=c.createLinearGradient(-39,-12,0,0);g.addColorStop(0,'#ffedb700');g.addColorStop(1,'#fff3c5');c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(-39,-12);c.lineTo(0,0);c.stroke();c.fillStyle='#fff1bf';c.beginPath();c.arc(0,0,2,0,Math.PI*2);c.fill();
  }else{
   const r=5+3*Math.sin(k);c.translate(0,-f*h*.16);c.fillStyle='#b2ede75a';c.strokeStyle='#fff1dbdc';c.lineWidth=1.2;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(-r*.28,-r*.4,r*.19,0,Math.PI*2);c.fill();
  }
  c.restore();
 }
 c.restore();
}
