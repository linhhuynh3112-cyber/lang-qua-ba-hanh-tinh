// Each delivered service leaves its own permanent workstation in the village square.
export function paintService(c,x,y,u,record,era,time){
 if(!record)return;
 c.save();c.translate(x,y);c.scale(u,u);
 const frame=['#81502f','#754e40','#5d6872','#3a5777'][era];
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 for(const [i,kind] of ['food','books','craft'].entries()){
  if(!record.served[kind])continue;
  const dx=(i-1)*.23,dy=.075-Math.abs(i-1)*.035;
  rect(dx-.085,dy-.07,.018,.08,frame);rect(dx+.071,dy-.07,.018,.08,frame);
  rect(dx-.10,dy-.099,.20,.035,era===3?'#7ce2d6':'#eab779');
  if(kind==='food'){
   for(const d of [-.05,.03]){rect(dx+d,dy-.12,.05,.028,'#fff3c8');rect(dx+d+.01,dy-.132,.032,.015,'#f89842');}
  }else if(kind==='books'){
   for(let k=0;k<4;k++)rect(dx-.065+k*.03,dy-.16+(k%2)*.01,.024,.064,['#b24649','#347776','#d7a542','#584b84'][k]);
  }else{
   rect(dx-.05,dy-.16,.07,.028,'#54647c');rect(dx-.02,dy-.145,.019,.052,'#ad7448');rect(dx+.044,dy-.14,.025,.045,'#576e7e');
  }
 }
 const at=['food','books','craft'].indexOf(record.last);
 if(at>=0){const dx=(at-1)*.23;rect(dx+.082,-.28,.012,.25,frame);rect(dx+.092,-.28,.10,.045,['#f3a644','#60b5d7','#cd7891'][at]);}
 c.restore();
}
export function paintCargo(c,p,x,y,u,era,record){
 if(!p.returning||!p.walking||!record)return;
 const type=({garden:'food',greenhouse:'food',pond:'food',school:'books',library:'books',centre:'books',station:'craft',workshop:'craft'})[p.job]||record.last;
 const side=p.dx-p.dy<0?-1:1;
 c.save();c.translate(x+side*u*.081,y-u*.16);c.scale(u,u);
 const rect=(x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h);};
 if(type==='books'){
  rect(-.046,-.055,.097,.066,'#35677f');rect(-.037,-.049,.077,.012,'#fff1c2');
 }else{
  rect(-.06,-.045,.12,.063,era===3?'#487487':'#ae7541');rect(-.059,-.047,.118,.013,'#f1bd6a');
  if(type==='food'){rect(-.044,-.066,.035,.028,'#91c04a');rect(.002,-.06,.032,.022,'#ef8750');}
  else rect(-.015,-.073,.065,.033,'#6c808a');
 }
 c.restore();
}
