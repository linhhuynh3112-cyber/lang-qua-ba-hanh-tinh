// Activities share the route clock so a gesture and its prop always agree.
const workplaces={
 garden:['water','harvest'],greenhouse:['water','harvest'],pond:['fish','pack'],
 school:['read','draw'],library:['read','draw'],centre:['draw','repair'],
 workshop:['repair','pack'],station:['repair','draw'],market:['arrange','pack'],
 dock:['tie','pack'],hall:['draw','read'],plaza:['shuttle','tea']
};
const home=['sweep','tea','shuttle'];
export const activityNames={look:'Đang dừng chân ngắm làng',water:'Đang tưới cây',harvest:'Đang hái rau vào giỏ',fish:'Đang buông câu',pack:'Đang xếp hàng vào sọt',read:'Đang lật sách',draw:'Đang phác hình trên bảng',repair:'Đang gõ búa',arrange:'Đang bày quýt',tie:'Đang cuộn dây neo',shuttle:'Đang tâng cầu',tea:'Đang nhấp trà',sweep:'Đang quét hiên',chat:'Đang trò chuyện'};
export function chooseActivity(job,working,id,elapsed,cycle){
 const pool=working?(workplaces[job]||['pack','tea']):home;
 const beat=5.3+id%3*.8,segment=Math.floor(elapsed/beat);
 return {activity:pool[((id+segment+cycle)%pool.length+pool.length)%pool.length],beat:(elapsed/beat-segment)};
}
export function meetNeighbours(people){
 const paired=new Set();
 for(let i=0;i<people.length;i++){
  const a=people[i];
  if(a.id<0||a.walking||paired.has(a.id))continue;
  for(let j=i+1;j<people.length;j++){
   const b=people[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
   if(b.id<0||b.walking||paired.has(b.id)||d<.12||d>.92||(a.time+a.id+b.id)%17>4)continue;
   Object.assign(a,{dx,dy,activity:'chat',speaker:true});
   Object.assign(b,{dx:-dx,dy:-dy,activity:'chat',speaker:false});
   paired.add(a.id);paired.add(b.id);break;
  }
 }
}
export function paintActivity(c,p,x,y,h){
 if(p.walking||!p.activity)return;
 const side=p.dx-p.dy<0?-1:1;
 const wave=(1-Math.cos(p.beat*Math.PI*4))/2;
 c.save();c.globalAlpha*=p.opacity??1;c.translate(x,y);c.scale(side*h,h);
 c.lineCap='round';c.lineJoin='round';
 const line=(ax,ay,bx,by,col,w=.035)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();};
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 const green='#528452',gold='#f6af41',wood='#855736',paper='#fff0c7';
 const face=(points,tone)=>{
  c.fillStyle=tone;c.beginPath();c.moveTo(...points[0]);
  for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.closePath();c.fill();
 };
 // Three planes keep even a small tool legible against grass and stone.
 const block=(x,y,w,height,depth,light,front,side)=>{
  rect(x,y,w,height,front);
  face([[x,y],[x+depth,y-depth*.5],[x+w+depth,y-depth*.5],[x+w,y]],light);
  face([[x+w,y],[x+w+depth,y-depth*.5],[x+w+depth,y+height-depth*.5],[x+w,y+height]],side);
 };
 const basket=()=>{
  block(.17,-.20,.29,.145,.075,'#f2ca80','#ac713e','#79502e');
  for(let i=0;i<3;i++)rect(.20+i*.092,-.18,.024,.103,'#d39555');
  rect(.16,-.21,.315,.033,'#ffcf88');
 };

 switch(p.activity){
 case 'chat':
  if(p.speaker){c.fillStyle=paper;c.beginPath();c.roundRect(.11,-1.08,.42,.20,.08);c.fill();
   for(let i=0;i<3;i++)dot(.20+i*.105,-.98-.025*Math.sin(p.time*4-i),.023,wood);}
  break;
 case 'tea':{
  const top=-.49-wave*.16;
  block(.16,top,.13,.093,.038,'#fff4cd','#eab981','#987655');
  rect(.19,top-.004,.084,.012,'#926047');
  line(.305,top+.016,.345,top+.016,wood,.022);line(.345,top+.016,.322,top+.073,wood,.022);
  break;
 }
 case 'sweep':line(.16,-.52,.40+wave*.22,-.10,wood);for(let i=0;i<5;i++)line(.40+wave*.22,-.12,.29+i*.055+wave*.22,-.025,gold);break;
 case 'shuttle':{const y=-.16-.74*4*wave*(1-wave);dot(.31,y,.046,'#c04e37');line(.31,y,.34,y-.11,paper,.055);break;}
 case 'water':{
  block(.17,-.4,.18,.14,.043,'#a0ded0','#419b9b','#2c6675');
  line(.17,-.35,.12,-.39,'#337575');line(.12,-.39,.17,-.43,'#629f96');
  line(.36,-.32,.49,-.39+wave*.06,'#327980',.046);
  if(wave>.12)for(let i=0;i<3;i++){const t=(p.time+i/3)%1;rect(.49+t*.15,-.39+wave*.06+t*t*.34,.024,.035,'#a4edf2');}
  break;
 }
 case 'harvest':case 'pack':case 'arrange':
  basket();for(let i=0;i<3;i++)dot(.23+i*.094,-.225,.048,p.activity==='harvest'?green:gold);
  dot(.14+wave*.19,-.43+wave*.18,.056,p.activity==='harvest'?green:gold);break;
 case 'fish':line(.15,-.43,.54,-.96+wave*.06,wood);line(.54,-.96+wave*.06,.79,-.06,'#a3afb2',.014);dot(.79,-.06,.04,'#f68a62');break;
 case 'read':case 'draw':
  rect(.10,-.52,.36,.18,paper);line(.28,-.52,.28,-.35,wood,.018);
  if(p.activity==='draw')line(.29+wave*.09,-.42,.36+wave*.09,-.56,'#335875');
  else line(.28,-.50,.15+wave*.24,-.54,'#cb995d');break;
 case 'repair':block(.23,-.23,.26,.08,.055,'#b2ced4','#688a96','#465e6b');line(.15,-.46,.39,-.63+wave*.37,wood,.055);line(.32,-.64+wave*.37,.45,-.61+wave*.37,'#587485',.09);break;
 case 'tie':for(let i=0;i<3;i++){c.strokeStyle=wood;c.lineWidth=.03;c.beginPath();c.ellipse(.38,-.09-i*.03,.16,.05,0,0,2*Math.PI);c.stroke();}line(.36,-.19,.14,-.42+wave*.08,wood);break;
 }
 c.restore();
}
