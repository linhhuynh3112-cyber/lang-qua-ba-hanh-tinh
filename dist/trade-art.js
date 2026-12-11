// Draw the same occupational tools in the portrait and on the moving sprite.
export function paintTool(c,prop,x,y,size,beat=0){
 c.save();c.translate(x,y);c.scale(size,size);
 const lift=(1-Math.cos(beat*2*Math.PI))*.06;
 c.translate(0,-lift);
 c.lineWidth=.055;c.lineJoin='round';c.lineCap='round';
 const stroke=(points,col)=>{c.strokeStyle=col;c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();};
 const rect=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h);};
 const dot=(a,b,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fill();};
 const wood='#845638',gold='#ffd16a',paper='#fff0c7';
 switch(prop){
 case 'seed':
  rect(-.17,.04,.33,.20,'#b67449');rect(-.20,.01,.39,.06,'#e49c65');
  stroke([[0,0],[0,-.21]],'#346f4b');dot(-.08,-.14,.08,'#6da459');dot(.08,-.23,.09,'#91bc56');break;
 case 'net':
  stroke([[-.23,.17],[.10,-.19]],wood);c.strokeStyle='#3b8b90';c.beginPath();c.ellipse(.12,-.18,.18,.12,-.6,0,Math.PI*2);c.stroke();
  stroke([[-.02,-.14],[.10,.01],[.26,-.22]],'#86c5b6');break;
 case 'stamp':
  rect(-.22,.10,.47,.10,paper);rect(-.12,-.04-lift,.25,.09,'#bb5756');dot(0,-.12-lift,.085,wood);break;
 case 'measure':
  rect(-.26,-.05,.54,.12,gold);for(let i=0;i<6;i++)rect(-.21+i*.08,-.05,.015,i%2?.04:.07,wood);break;
 case 'scale':
  stroke([[0,.2],[0,-.22],[-.27,-.20],[.27,-.20]],wood);
  for(const d of [-.20,.20]){stroke([[d,-.19],[d-.09,.03],[d+.09,.03],[d,-.19]],'#af8846');rect(d-.10,.03,.2,.05,gold);}break;
 case 'flag':
  stroke([[-.10,.25],[-.10,-.32]],wood);rect(-.08,-.32,.30,.18,'#58aea4');rect(-.07,-.27,.19,.035,paper);break;
 case 'ladle':
  stroke([[-.17,-.27],[.06,.05]],wood);dot(.10,.10,.13,'#b2c7bc');dot(.11,.08,.075,'#e9b85a');break;
 case 'wheel':
  c.rotate(beat*2*Math.PI);for(let i=0;i<8;i++){c.rotate(Math.PI/4);rect(-.05,-.23,.10,.1,gold);}dot(0,0,.18,'#bf9453');dot(0,0,.075,'#536b75');break;
 }
 c.restore();
}
