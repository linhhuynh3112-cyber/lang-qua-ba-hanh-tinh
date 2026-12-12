const cloth={human:'#df614a',woodland:'#86ab46',fairy:'#d374b6',demon:'#e98948',tiny:'#50babc',beast:'#e9b94b'};
function patch(c,points,color){
 c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill();
}
export function frontage(c,x,y,u,b,race,era){
 if(['pond','plaza','bridge','path'].includes(b.type))return;
 const n=Math.abs(b.x*13+b.y*7),side=n%2?1:-1;
 const timber=era<2?'#855c42':'#465b75',silk=cloth[race]||cloth.human;
 c.save();c.translate(x+u*.21*side,y+u*.085);c.scale(side*u,u);
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 if(b.type==='market'){
  // A raised counter and three shallow produce bins under the shop eave.
  const rim=['#c48d53','#b87f58','#9fbab8','#92b5d5'][era]||'#c48d53';
  box(-.16,-.09,.35,.09,timber);
  patch(c,[[-.16,-.09],[-.115,-.138],[.23,-.138],[.19,-.09]],rim);
  for(let i=0;i<3;i++){
   const left=-.115+i*.102;
   box(left,-.095,.09,.058,rim);
   for(const [dx,dy] of [[0,0],[.052,-.005],[.03,-.027]]){
    const px=left+dx,py=-.106+dy;
    box(px,py,.032,.031,['#ee9551','#87b456','#ddc061'][i]);
    box(px+.004,py,.017,.009,'#ffe2a2');
   }
  }
  box(-.165,-.25,.014,.23,timber);
  box(-.19,-.25,.09,.06,era<2?'#694e3c':'#325b70');
  box(-.175,-.23,.052,.009,'#ffdfa2');
 }else if(['house','school','library','hall'].includes(b.type)){
  if(n%3===0){
   box(-.13,-.20,.018,.20,timber);box(.13,-.18,.018,.20,timber);
   for(let i=0;i<5;i++){const dx=i*.057-.14;patch(c,[[dx,-.23],[dx+.057,-.22],[dx+.12,-.15],[dx+.06,-.16]],i%2?'#fff1b8':silk);}
  }else if(n%3===1){
   box(.04,-.38,.018,.39,timber);box(-.12,-.38,.18,.02,timber);box(-.08,-.36,.012,.06,timber);
   patch(c,[[-.12,-.30],[-.04,-.30],[-.02,-.25],[-.05,-.20],[-.11,-.20],[-.14,-.25]],silk);box(-.09,-.20,.016,.044,'#f9c757');
  }else{
   for(let i=0;i<3;i++){const dx=i*.085-.06;box(dx,-.08,.065,.08,'#ae704c');box(dx+.02,-.15,.023,.08,'#428451');box(dx+.003,-.155,.052,.032,i%2?silk:'#ffd466');}
  }
 }else if(['garden','greenhouse','dock'].includes(b.type)){
  box(-.14,-.115,.29,.033,'#e2bc83');box(-.12,-.085,.027,.10,timber);box(.11,-.085,.027,.10,timber);
  for(let i=0;i<3;i++)box(-.11+i*.083,-.14,.055,.031,b.type==='dock'?'#8dc8d1':i%2?'#e89b46':'#83bd5a');
 }else{
  box(.04,-.29,.023,.30,timber);box(-.10,-.29,.16,.10,era<2?silk:'#60becc');box(-.074,-.265,.066,.014,'#fff2cb');
 }
 c.restore();
}
export function festival(c,x,y,u,count,seed){
 if(!count)return;
 const colors=seed%2?['#6ec3ff','#ffdd63','#ec6454']:['#ec6454','#ffdd63','#6ec3ff'];
 c.save();c.translate(x,y);c.scale(u,u);
 c.fillStyle='#85593d';for(const a of [-.39,.39])c.fillRect(a,-.56,.026,.58);
 c.strokeStyle='#694337';c.lineWidth=.018;c.beginPath();c.moveTo(-.38,-.54);c.quadraticCurveTo(0,-.39,.40,-.54);c.stroke();
 for(let i=0;i<count;i++){const dx=-.25+i*.25,dy=-.47+(.02*(i%2));c.fillStyle='#79543e';c.fillRect(dx,dy,.012,.05);patch(c,[[dx-.047,dy+.06],[dx,dy+.025],[dx+.055,dy+.06],[dx+.041,dy+.13],[dx-.038,dy+.13]],colors[i]);c.fillStyle='#fff1a8';c.fillRect(dx-.009,dy+.135,.021,.034);}
 c.restore();
}
export function overhead(scene,c,time){
 const fade=Math.min(1,Math.max(0,(.95-scene.zoom)/.4));if(!fade)return;
 const moon=scene.v.planet==='moon',mars=scene.v.planet==='mars',w=scene.width,h=scene.height;
 const t=scene.reduce?0:time/1000;
 c.save();c.globalAlpha=fade*(moon?.48:mars?.20:.57);
 for(let i=0;i<6;i++){
  const seed=(scene.v.seed%97)*.013+i*.393,span=w+240;
  const x=((seed*span+t*(3+i%3)-scene.cx*2)%span+span)%span-120;
  const y=h*((i*.293+seed*.22)%1)-scene.cy*.8;
  if(moon){c.fillStyle='#f9f5e4';c.fillRect(x,y,3,9);c.fillRect(x-3,y+3,9,3);continue;}
  c.fillStyle=mars?'#dda378':'#cbdce6';
  for(const [dx,dy,ww,hh] of [[0,9,94,13],[14,-1,59,19],[28,-12,31,20],[58,2,20,12]])c.fillRect(x+dx,y+dy,ww,hh);
  c.fillStyle=mars?'#edc099':'#fff8e6';c.fillRect(x+14,y-1,42,9);c.fillRect(x+28,y-12,31,11);c.fillRect(x+3,y+7,22,7);
 }
 c.restore();
}

// Coordinates below are in tile units. Keep ornaments inside the same pick mask.
export function plotDetails(c,x,y,u,b){
 if(!b.ornament&&b.gate===undefined)return;
 c.save();c.translate(x,y);c.scale(u,u);
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);};
 const dot=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const wood='#673e32',gold='#ffcc66';
 if(b.gate!==undefined){
  const sign=b.flipped?-1:1,back=b.gate>=2?-1:1;
  c.save();c.scale(sign,back);
  patch(c,[[.17,.15],[.30,.08],[.42,.14],[.29,.21]],wood);
  for(let i=0;i<3;i++)patch(c,[[.18+.04*i,.144+.02*i],[.30+.04*i,.086+.02*i],[.33+.04*i,.101+.02*i],[.21+.04*i,.159+.02*i]],i===1?'#c58c50':'#f9cc83');
  c.restore();
 }
 c.translate(b.flipped?.30:-.30,.105);
 if(b.ornament==='flowers'){
  rect(-.12,-.09,.24,.085,wood);rect(-.11,-.077,.22,.053,'#c57643');
  rect(-.13,-.095,.26,.023,'#ffc179');
  for(let i=0;i<5;i++){
   const x=.049*(i-2),y=-.126-.034*(i%2);
   dot(x,y+.022,.042,'#427849');dot(x,y,.034,i%2?'#fff2a6':'#db4751');dot(x,y,.014,gold);
  }
 }else if(b.ornament==='flag'||b.ornament==='lantern'){
  rect(-.045,-.025,.09,.04,wood);rect(-.017,-.43,.034,.43,wood);
  rect(-.011,-.43,.009,.41,'#cf9552');dot(0,-.434,.029,gold);
  if(b.ornament==='flag'){
   patch(c,[[0,-.41],[.23,-.37],[.16,-.30],[.23,-.235],[0,-.269]],'#b93337');
   patch(c,[[0,-.39],[.18,-.36],[.12,-.30],[.18,-.26],[0,-.29]],'#fa8053');
   dot(.066,-.335,.034,'#ffe189');
  }else{
   rect(-.02,-.41,.19,.026,wood);rect(.098,-.39,.02,.26,gold);
   dot(.108,-.27,.108,'#8c3126');dot(.108,-.27,.093,'#ff703c');
   dot(.108,-.27,.066,gold);dot(.094,-.286,.039,'#fff7ac');
   for(const y of [-.38,-.18])rect(.06,y,.096,.029,wood);
  }
 }
 c.restore();
}

// One shared keepsake at the original plaza of each village.
export function seedFlowers(c,x,y,u,flipped){
 c.save();c.translate(x+(flipped?-.2:.2)*u,y+u*.11);c.scale(u/100,u/100);
 const oval=(x,y,w,h,color,angle=0)=>{
  c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
 };
 oval(0,1,20,5,'#3b261f66');
 patch(c,[[-16,-10],[16,-10],[13,1],[0,5],[-13,1]],'#643c33');
 patch(c,[[-14,-9],[14,-9],[11,0],[0,3],[-11,0]],'#c5633d');
 oval(0,-9,18,6,'#87412f');oval(0,-11,18,6,'#ffc27b');oval(0,-11,15,4,'#673a30');
 for(const [dx,dy,tint] of [[0,-32,'#ffdb50'],[-11,-23,'#ff7797'],[11,-23,'#80edff']]){
  c.strokeStyle='#21583e';c.lineWidth=2.5;c.beginPath();c.moveTo(dx*.6,-10);c.lineTo(dx,dy);c.stroke();
  for(const d of [-1,1])oval(dx*.75+4*d,-14,6,2.5,d===1?'#548f41':'#82bf46',-.55*d);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*.4;
   oval(dx+4*Math.sin(a),dy-4*Math.cos(a),4,4,'#653b39');
   oval(dx+4*Math.sin(a),dy-4*Math.cos(a),3,3,tint);
  }
  oval(dx,dy,3,3,'#ba5628');oval(dx,dy-1,2,2,'#fff3a9');
 }
 c.restore();
}
