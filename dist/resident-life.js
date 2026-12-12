// Activities share the route clock so a gesture and its prop always agree.
const workplaces={
 garden:['water','harvest'],greenhouse:['water','harvest'],pond:['fish','pack'],
 school:['read','draw'],library:['read','draw'],centre:['draw','repair'],
 workshop:['repair','pack'],station:['repair','draw'],market:['arrange','pack'],
 dock:['tie','pack'],hall:['draw','read'],plaza:['shuttle','tea']
};
const home=['sweep','tea','shuttle'];
export const activityNames={
 grind:'Đang xay hạt',sift:'Đang rây bột',hoist:'Đang kéo buồm',chart:'Đang vẽ hải đồ',
 bake:'Đang canh lò bánh',circuit:'Đang thử mạch đèn',replant:'Đang trồng cây trong thùng cũ',reuse:'Đang ghép kệ gỗ',
 meal:'Đang ăn trưa',sleep:'Đang ngủ',
 berrySort:'Đang nhặt quả rừng',trackSketch:'Đang vẽ dấu chân thú',seedSow:'Đang gieo hạt giống',potCoil:'Đang cuộn đất làm vò',
 ingotWeigh:'Đang cân thỏi đồng',claySeal:'Đang lăn dấu lên đất sét',olivePress:'Đang ép dầu',scrollRead:'Đang mở cuộn bản thảo',
 weave:'Đang đưa thoi dệt vải',drumCall:'Đang đánh trống hội',turnWheel:'Đang quay guồng',caliper:'Đang đo trục máy',
 probe:'Đang đo độ ẩm đất',record:'Đang ghi âm chuyện làng',dockCell:'Đang lắp khay pin',orbitPlot:'Đang vẽ đường tiếp vận',
 look:'Đang dừng chân ngắm làng',water:'Đang tưới cây',harvest:'Đang hái rau vào giỏ',fish:'Đang buông câu',pack:'Đang xếp hàng vào sọt',read:'Đang lật sách',draw:'Đang phác hình trên bảng',repair:'Đang gõ búa',arrange:'Đang bày quýt',tie:'Đang cuộn dây neo',shuttle:'Đang tâng cầu',tea:'Đang nhấp trà',sweep:'Đang quét hiên',chat:'Đang trò chuyện'};
export function chooseActivity(job,working,id,elapsed,cycle){
 const pool=working?(workplaces[job]||['pack','tea']):home;
 const beat=5.3+id%3*.8,segment=Math.floor(elapsed/beat);
 return {activity:pool[((id+segment+cycle)%pool.length+pool.length)%pool.length],beat:(elapsed/beat-segment)};
}
export function meetNeighbours(people){
 const paired=new Set();
 const busy=p=>p.waiting||p.walking||p.id<0||paired.has(p.id)||['sleep','meal'].includes(p.activity)||p.plan?.need==='tea';
 for(let i=0;i<people.length;i++){
  const a=people[i];
  if(busy(a))continue;
  for(let j=i+1;j<people.length;j++){
   const b=people[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
   if(busy(b)||d<.12||d>.92||(a.time+a.id+b.id)%17>4)continue;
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
 case 'grind':
  for(const dy of [-.11,-.20])block(.17,dy,.33,.08,.055,'#c8c5b3','#918b7d','#64594b');
  line(.34,-.22,.34,-.34,wood);
  line(.34,-.34,.18+.28*wave,-.36,wood,.05);dot(.18+.28*wave,-.36,.042,gold);break;
 case 'sift':
  basket();
  block(.11+.14*wave,-.44,.32,.055,.05,paper,'#aa794a',wood);
  for(let i=0;i<4;i++)dot(.23+i*.055,-.35+.12*((p.beat*4+i*.29)%1),.014,paper);
  break;
 case 'hoist':
  line(.44,-.11,.44,-.72,wood);
  face([[.42,-.69+.13*wave],[.42,-.24+.08*wave],[.18,-.25+.08*wave]],paper);
  line(.42,-.68,.17,-.38+.14*wave,gold,.022);break;
 case 'chart':
  block(.14,-.52,.37,.23,.04,paper,'#82d3da','#387a94');
  dot(.23,-.44,.044,green);dot(.42,-.37,.032,green);
  line(.20,-.33,.23+.23*wave,-.34-.12*wave,wood,.02);break;
 case 'bake':
  block(.17,-.34,.36,.27,.06,'#abd2cd','#436170','#303f53');
  rect(.20,-.3,.30,.15,'#e46d30');
  for(let i=0;i<4;i++)dot(.24+.07*i,-.20-.033*wave,.033,paper);
  line(.20,-.12,.49,-.12,gold);break;
 case 'circuit':
  block(.14,-.28,.38,.13,.04,'#86beba','#2b776d','#294857');
  line(.20,-.30,.34,-.30-.07*(1-wave),wood);
  if(wave>.65)dot(.43,-.38,.14,'#ffdd6655');
  dot(.43,-.38,.078,wave>.65?'#fff185':'#abb6be');break;
 case 'replant':
  basket();line(.32,-.22,.32,-.52+.09*wave,green,.026);
  dot(.26,-.46+.09*wave,.063,green);dot(.37,-.51+.09*wave,.065,'#9bd44d');break;
 case 'reuse':
  for(const x of [.20,.47])block(x,-.40,.044,.34,.03,paper,wood,'#5b402e');
  for(const y of [-.13,-.27,-.54+.13*wave])block(.17,y,.37,.047,.045,paper,'#b58143',wood);
  break;
 case 'berrySort':
  basket();
  for(let i=0;i<4;i++)dot(.22+i*.06,-.235,.033,i%2?'#b54d55':'#873f57');
  line(.13,-.44,.25+wave*.06,-.49+wave*.18,green,.025);
  dot(.25+wave*.06,-.49+wave*.18,.043,'#c35c57');break;
 case 'trackSketch':
  block(.14,-.27,.36,.15,.05,'#d9b68f','#b28d71','#96745c');
  for(let i=0;i<3;i++)dot(.23+i*.071,-.22-(i%2)*.045,.021,wood);
  line(.20+wave*.16,-.24,.30+wave*.16,-.44,wood,.025);break;
 case 'seedSow':
  basket();
  for(let i=0;i<4;i++){const t=(p.beat+i/5)%1;dot(.26+t*.39,-.41-.17*Math.sin(t*Math.PI)+t*.34,.018,gold);}
  break;
 case 'potCoil':
  for(let i=0;i<4;i++){const r=.13-.018*Math.abs(i-1);c.fillStyle=i%2?'#dc9770':'#b37755';c.beginPath();c.ellipse(.35,-.14-i*.048,r,.052,0,0,Math.PI*2);c.fill();}
  line(.16,-.43,.28+.09*wave,-.31,wood,.03);break;
 case 'ingotWeigh':{
  const tilt=.035*(wave-.5);line(.34,-.52,.34,-.17,wood);
  line(.12,-.47+tilt,.55,-.47-tilt,gold);
  for(const [xx,offset] of [[.15,tilt],[.52,-tilt]]){
   line(xx,-.47+offset,xx-.07,-.30+offset,wood,.016);line(xx,-.47+offset,xx+.07,-.30+offset,wood,.016);
   block(xx-.07,-.30+offset,.14,.035,.02,'#d7aa63','#9f6839','#664532');
  }
  break;
 }
 case 'claySeal':
  block(.13,-.30,.38,.12,.06,'#e2a778','#bd815c','#946549');
  for(let i=0;i<3;i++)line(.21+i*.065,-.26,.23+i*.065,-.22,wood,.017);
  block(.22+wave*.14,-.39,.09,.10,.03,'#cbab7e','#886347','#67472e');break;
 case 'olivePress':
  block(.18,-.23,.36,.14,.06,'#e4bd86','#ae8059','#815c45');
  line(.44,-.45,.44,-.20,wood,.054);
  line(.14,-.49+wave*.13,.51,-.42,wood,.049);dot(.44,-.41,.032,gold);break;
 case 'scrollRead':{
  const width=.20+wave*.12;
  rect(.12,-.53,width,.20,paper);
  for(const xx of [.11,.12+width])block(xx,-.55,.04,.24,.02,'#f9e5ae','#d6b47c',wood);
  for(let i=0;i<3;i++)rect(.18,-.50+i*.047,width-.09,.013,'#aa885d');break;
 }
 case 'weave':
  block(.15,-.47,.04,.34,.025,'#d4ae7a',wood,'#694930');block(.48,-.47,.04,.34,.025,'#d4ae7a',wood,'#694930');
  for(let i=0;i<5;i++)line(.18+i*.062,-.44,.18+i*.062,-.18,paper,.014);
  rect(.18,-.25,.30,.08,'#557794');line(.17+wave*.23,-.31,.28+wave*.23,-.32,'#d78d53',.035);break;
 case 'drumCall':
  block(.22,-.35,.27,.21,.06,'#f1cc83','#b54e3b','#803e32');rect(.22,-.19,.27,.024,gold);
  line(.17,-.51,.30,-.52+wave*.18,wood,.027);dot(.30,-.52+wave*.18,.032,gold);break;
 case 'turnWheel':{
  c.save();c.translate(.37,-.28);c.rotate(p.beat*Math.PI*2);
  c.strokeStyle=wood;c.lineWidth=.046;c.beginPath();c.arc(0,0,.17,0,Math.PI*2);c.stroke();
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);line(0,0,.18,0,'#b88a55',.032);rect(.12,-.028,.075,.056,'#cfaa73');}
  c.restore();break;
 }
 case 'caliper':
  block(.23,-.29,.18,.10,.05,'#b2c3bc','#75888a','#52656c');
  line(.15,-.38,.53,-.38,'#b4cdcd',.038);
  line(.20,-.40,.20,-.28,'#597783',.035);line(.47-wave*.06,-.40,.47-wave*.06,-.28,'#597783',.035);break;
 case 'probe':
  block(.18,-.53,.17,.14,.024,'#b2ddd3','#386978','#294b58');rect(.20,-.51,.108,.069,'#86dfbb');
  line(.32,-.41,.47,-.26+wave*.10,'#617c81',.021);
  line(.47,-.26+wave*.10,.49,-.13+wave*.10,'#b2bfb9',.025);break;
 case 'record':
  block(.16,-.55,.30,.18,.035,'#a7dcd4','#426d81','#304d68');
  for(let i=0;i<6;i++){const amp=.015+.044*Math.abs(Math.sin(i+wave*3));rect(.19+i*.039,-.46-amp,.014,2*amp,'#7ee3cb');}
  dot(.44,-.51,.017,'#f69676');break;
 case 'dockCell':
  block(.30,-.25,.27,.15,.05,'#a8d9db','#537486','#374d70');
  block(.15+wave*.15,-.33,.15,.095,.04,'#d1ebe8','#85abbd','#58749a');
  rect(.33,-.21,.14,.023,wave>.7?'#94ffe3':'#e8ac67');break;
 case 'orbitPlot':
  block(.15,-.52,.34,.19,.04,'#84cbd4','#344567','#383758');
  c.strokeStyle='#76d9df';c.lineWidth=.015;c.beginPath();c.ellipse(.33,-.43,.12,.052,-.35,0,Math.PI*2);c.stroke();
  dot(.33,-.43,.032,gold);dot(.33+.105*Math.cos(p.beat*Math.PI*2),-.43+.046*Math.sin(p.beat*Math.PI*2),.023,'#c1fff0');break;
 case 'sleep':
  c.fillStyle=paper;c.font='.18px sans-serif';c.fillText('z',.19,-.96-wave*.09);break;
 case 'meal':
  block(.12,-.39,.24,.13,.04,paper,'#de9447',wood);
  line(.17,-.43,.33,-.57+wave*.12,wood);break;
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
