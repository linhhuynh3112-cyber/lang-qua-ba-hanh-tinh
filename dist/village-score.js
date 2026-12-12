// One bar per row. Bass and melody are semitones from the village's tonic.
// Each slot is half a beat. A gap lets the preceding note ring.
const themes={
 earth:{name:'Đường về bên suối',bpm:88,root:294,bars:[
  [-12, 0,2,4,null,7,null,4,2],[-17, 0,null,null,null,2,4,2],
  [-15, 4,null,7,9,12,null,9],[-19, 7,null,null,null,4,2],
  [-12, 0,2,4,null,7,null,9,12],[-15, 9,null,7,4,2],
  [-17, 4,2,0,null,2,null,4,2],[-12, 0]
 ]},
 moon:{name:'Chuông dưới ánh trăng',bpm:72,root:330,bars:[
  [-12, 12,null,null,7,null,null,2],[-17, 0,null,null,null,4,null,7],
  [-15, 9,null,12,null,null,16],[-20, 14,null,null,null,7],
  [-12, 12,null,null,7,null,null,2],[-17, 4,null,null,7,null,null,9],
  [-15, 7,null,4,null,2],[-12, 0,null,null,null,12]
 ]},
 mars:{name:'Qua đồi cát đỏ',bpm:96,root:220,bars:[
  [-12, 0,null,7,0,null,3,5],[-17, 7,null,5,null,null,3,0],
  [-14, -2,null,5,-2,null,3,5],[-12, 7,null,null,10,null,7],
  [-12, 0,null,7,0,null,3,5],[-17, 7,null,10,12,null,10,7],
  [-14, 5,null,3,null,null,0,-2],[-12, 0,null,null,null,7,null,0]
 ]}
};
export function themeName(planet){return themes[planet].name;}

export function scoreBar(scene,index,tone){
 const {v,weather,period,era}=scene,theme=themes[v.planet],night=weather.hour===3;
 const beat=60/theme.bpm*(night?1.24:1);
 const [bass,...notes]=theme.bars[index%theme.bars.length];
 const hz=step=>theme.root*2**((step+Math.floor(period/2))/12);
 const level=night ? .024 : .036;
 tone(hz(bass),hz(bass),0,beat*3.8,level*.68);
 if(!night)tone(hz(bass+7),hz(bass+7),beat*2,beat*1.8,level*.4);
 notes.forEach((step,i)=>{
  if(step==null||night&&i%2)return;
  const at=i*beat/2,f=hz(step);
  tone(f,f,at,beat*1.6,level,v.planet==='mars'||era===1?'triangle':'sine');
  if(v.planet==='moon')tone(f*2.01,f*2,at,beat*.65,level*.24);
 });
 return beat*4;
}

// Weather and small sounds from the visible village share a separate channel.
export function surroundings(scene,index,tone,rustle){
 const {sky,hour}=scene.weather,planet=scene.v.planet;
 const wind={rain:[2100,.065],wind:[470,.09],dust:[290,.125],snow:[950,.035]}[sky];
 if(wind)rustle(...wind);
 else if(planet==='mars')rustle(380,.053);
 else if(planet==='moon'){
  const f=index%2?660:440;
  tone(f,f*.99,.05,2.2,.013);tone(f*1.5,f*1.5,.58,1.5,.007);
 }else if(scene.ripples?.length||scene.v.terrain==='coast')rustle(870,.056);
 if(planet==='earth'&&!wind&&index%2===0){
  if(hour===3){
   for(let i=0;i<4;i++)tone(3200,3000,i*.12,.07,.009);
  }else{
   const f=1450+Math.random()*520;
   tone(f,f*1.42,.06,.14,.022);tone(f*1.22,f*.85,.26,.19,.018);
  }
 }else if(!scene.paused){
  const people=(scene.peopleOnScreen||[]).filter(({p})=>p.working||p.walking);
  const p=people.length?people[index%people.length].p:null;
  if(p?.walking||p?.job==='workshop'){
   for(let i=0;i<3;i++)tone(p.walking?140:640,p.walking?68:260,i*.32,.075,.032,'triangle');
  }else if(p?.job==='school'||p?.job==='plaza'){
   tone(540,630,.1,.22,.016);tone(680,540,.38,.26,.014);
  }else if(p&&!wind)rustle(1300,.034);
 }
 return wind?2.4:3.6;
}
