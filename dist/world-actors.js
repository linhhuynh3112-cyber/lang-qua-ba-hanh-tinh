import {RACES,key} from './world.js';
import {walkingHeight} from './bridge.js';
import {mayorId} from './mayor-map.js';
import {LAMP,rgb,rise,SKIN,WOOD,CLOTH} from './world-geometry.js';
import {architecture,facing,groundZ} from './world-land.js';
import {skits,patterns,palette} from './square-comedy.js';
import {kiteDesign} from './kite.js';

const ink=0x302636,cream=0xffedbd,gold=0xffb632,wood=0x89503b;
const uniforms={pupil:0x3284aa,trader:0xd65a42,farmer:0x438462};
const belts=[0xd4975a,0x976138,0xea9541,0xf2dec1,0xe6ac39,0x53648b,0x28d3dd,0xbcaafa];
const motifInk={mill:0xc17b43,sail:0xebb956,light:0xf9df6a,green:0x76be63};

function animal({box},walk){
 box(0,0,.15,.21,.37,.17,0xb96a32);
 box(0,.17,.25,.19,.17,.15,0xe29855);
 for(const k of [-1,1]){
  box(k*.07,.14,.4,.05,.04,.06,wood);
  box(k*.065,.258,.34,.024,.02,.025,ink);
  for(const n of [-1,1])box(k*.068,n*.12,0,.052,.055,.16,wood,.05,.055,k*n*walk);
 }
}

export function actorMesh(mesh,s,p,z,time,tracked){
 const mayor=p.id===mayorId,guide=p.guide!==undefined,child=p.role==='pupil';
 const race=RACES[s.race],skin=SKIN+rgb(race.skin),hair=rgb(race.hair);
 const items=mayor?s.mayorLook?.items||[]:[];
 const hat=items.find(o=>o.slot===0),shirt=items.find(o=>o.slot===1),bag=items.find(o=>o.slot===2);
 const asleep=p.activity==='sleep'&&!p.walking;
 const angle=guide||asleep?-s.yaw-Math.PI/4:Math.atan2(-(p.dx??.7),p.dy??.7);
 const scale=mayor?1.13:child?.85:1;
 const {box,round,contact}=mesh.part({p,tracked},p.x,p.y,z,angle,scale);
 const walk=p.walking&&!s.reduce?Math.sin(p.phase||0)*.57:0;
 if(p.animal){animal({box},walk);return;}
 if(s.v.planet==='earth'&&!asleep){
  contact(0,0,0,.26,.196,.46);
  if(p.cartIcon)contact(0,-.318,0,.31,.196,.37);
 }
 const coat=CLOTH+(shirt?rgb(shirt.ink):mayor?0x21677d:guide?[0xe65543,0x7165b5,0xda9327][p.guide]:uniforms[p.role]||0x457da5);
 const band=shirt?rgb(shirt.trim):motifInk[s.motif]||belts[s.period];
 const working=p.working&&!p.walking,beat=s.reduce?0:Math.sin(time*4+p.id);
 const bob=.019*Math.abs(walk)+(!s.reduce?.006*Math.sin(time*2+p.id):0);
 if(asleep){
  // A sleeping villager rests on a woven mat at the home waypoint.
  box(0,0,0,.91,.48,.061,wood);
  box(.264,0,.059,.31,.43,.095,cream);
  box(.256,0,.138+bob,.314,.32,.226,skin);
  box(.391,0,.129+bob,.093,.36,.25,hair);
  for(const side of [-1,1])box(.235,side*.074,.362+bob,.018,.06,.016,ink);
  box(-.15,0,.061,.54,.42,.21+bob,coat,.49,.37);
  box(.043,0,.060,.066,.433,.22+bob,band);
  for(let i=0;i<3;i++)box(-.34+i*.13,0,.269+bob,.018,.37,.012,cream);
  return;
 }
 // Local +y is forward. Each leg swings from the hip, opposite its arm.
 for(const k of [-1,1]){
  box(k*.068,0,0,.095,.105,.196,0x43405d,.11,.11,walk*k);
  box(k*.068,.02+Math.sin(walk*k)*.196,.192*(1-Math.cos(walk)),.115,.15,.063,wood);
  const lift=working?.95+beat*.32:walk*-k;
  box(k*.16,0,.262+bob,.085,.092,.168,coat,.09,.1,lift);
  box(k*.16,.165*Math.sin(lift),.4+bob-.165*Math.cos(lift),.082,.084,.085,skin);
 }
 box(0,0,.164+bob,.273,.194,.27,coat,.226,.172);
 box(0,0,.23+bob,.279,.198,.046,band);
 box(0,.074,.344+bob,.085,.052,.082,cream);
 box(0,0,.43+bob,.33,.292,.268,skin);
 box(0,-.02,.665+bob,.36,.331,.103,hair,.313,.29);
 box(0,-.134,.502+bob,.35,.072,.18,hair);
 for(const k of [-1,1]){
  box(k*.164,0,.58+bob,.052,.21,.113,hair);
  box(k*.077,.148,.54+bob,.038,.016,.053,ink);
  box(k*.112,.148,.506+bob,.043,.017,.023,0xed8262);
  if(s.race==='fairy')box(k*.196,-.109,.29,.19,.052,.24,0xffaed3,.086,.03);
  if(['demon','beast','woodland'].includes(s.race))box(k*.153,0,.69,.091,.117,.152,s.race==='demon'?gold:hair,.026,.03);
 }
 if(hat||p.role==='farmer'||guide||s.period>=5){
  const color=hat?rgb(hat.ink):guide?coat-CLOTH:s.period>=6?0x75d2df:0xf6bd61;
  const conical=hat?hat.style===2:p.role==='farmer'&&s.period<5;
  round(0,0,.728+bob,conical?.287:.22,conical?.026:.16,conical?.19:.1,color);
  round(0,0,.72+bob,.233,.236,.036,hat?rgb(hat.trim):band);
 }else if(mayor||child||s.mayorLook?.gender==='female'&&p.id%2===0){
  round(0,-.1,.735+bob,.085,.058,.108,hair);
 }
 if(mayor){
  round(0,0,.947+bob,.024,.085,.096,LAMP+gold,4);
  round(0,0,1.043+bob,.085,.004,.093,LAMP+gold,4);
 }
 if(bag)box(.183,.115,.205,.11,.11,.171,rgb(bag.ink));
 if(p.activity==='meal'||p.activity==='tea'){
  const tea=p.activity==='tea',h=.31+.06*beat;
  round(0,.233,h,.069,tea?.081:.136,.111,tea?0x239769:cream);
  round(0,.233,h+.111,tea?.061:.11,.044,.038,tea?wood:gold);
 }else if(working||p.crew||p.shipment||p.cartIcon){
  const y=.219,h=.29+beat*.035;
  if(p.historical&&s.period>=6){
   box(0,y,h,.269,.082,.204,ink);
   box(0,y+.044,h+.025,.212,.012,.152,LAMP+0x67e0df);
   for(let i=-1;i<=1;i++)box(i*.055,y+.055,h+.04,.025,.012,.06+.03*i,cream);
  }else if(p.historical&&[1,3].includes(s.period)&&!child){
   round(0,y,h-.06,.089,.14,.148,0xbe5d36);
   round(0,y,h+.088,.14,.076,.08,0xf5944c);
   round(0,y,h+.168,.085,.091,.035,cream);
  }else if(p.historical&&s.period===4){
   if(child){
    round(0,y,h,.136,.136,.154,0xd34332);
    round(0,y,h+.154,.146,.146,.041,cream);
   }else{
    for(const i of [-1,1])box(.135*i,y,h-.024,.03,.07,.23,wood);
    for(let i=0;i<4;i++)box(0,y,h+.04*i,.24,.046,.04,i%2?band:coat);
   }
  }else if(child||p.job==='library'){
   box(0,y,h,.265,.134,.11,cream);box(0,y+.05,h,.273,.056,.126,0x245686);
  }else{
   box(0,y,h-.079,.283,.174,.179,WOOD+wood,.327,.206);
   for(const k of [-1,0,1])round(k*.088,y,h+.085,.058,.037,.071,p.role==='farmer'?0x9ad153:gold,5);
  }
 }
 if(p.cartIcon){
  box(0,-.318,.09,.37,.258,.165,WOOD+wood);
  for(const k of [-1,1])box(k*.19,-.315,.01,.072,.209,.204,ink);
 }
 if(s.weather.sky==='rain'){
  box(.2,.17,.31,.025,.024,.78,wood);round(.04,0,1,.36,.05,.15,coat);
 }
}

function kite(mesh,s){
 const {site,bows,design}=s.kitePlan||{},k=s.v.kite;
 if(!site||!k)return;
 const {x,y}=site,t={x,y},z=groundZ(s.tile(x,y));
 const {box,point,triangle}=mesh.part({b:site,t},x+.45,y-.28,z,-Math.PI/4);
 box(0,0,0,.043,.043,1.53,wood);
 if(k.step>=2)for(let i=0;i<bows;i++)box(.07,0,.4+i*.14,.16,.045,.058,k.ribbon?0xff78ae:gold);
 if(k.step<3){box(.12,0,1.4,.23,.064,.112,gold);return;}
 const {red,star}=kiteDesign(design);
 for(const side of [-1,1]){
  const a=point(0,0,1.28),b=point(.269*side,0,1.58),c=point(0,0,1.89);
  triangle(a,b,c,red?0xe33a34:0x247ddd);triangle(c,b,a,red?0xe33a34:0x247ddd);
  box(.045*side,0,1.56,.09,.038,.084,cream,star?.023:.119,.04);
 }
 box(0,0,1.47,.012,.038,.09,cream,.13,.038);
}
function production(mesh,s,time){
 const active=s.production;
 if(!active)return;
 const phase=active.step??(s.reduce?2:Math.floor((time-active.start)/2)%3);
 for(const [k,site] of active.sites){
  const {x,y}=site,b=s.v.buildings[k];
  if(!b)continue;
  const {box}=mesh.part({t:{x,y},b},x,y,groundZ(s.tile(x,y)),-s.yaw-Math.PI/4);
  box(0,.52,.06,.57,.27,.2,wood);
  const color=site.made.food?0xbad654:site.made.craft?0x6699ab:cream;
  for(let i=0;i<=phase;i++){
   const lift=active.step===undefined&&!s.reduce&&i===phase?.065*(1+Math.sin(time*5)):0;
   box((i-1)*.16,.52,.26+lift,.14,.18,.135,color);
  }
  if(phase===2)box(0,.52,.392,.6,.29,.04,gold);
 }
}
// The comedy scene shares the plaza and camera with the other villagers.
// Local coordinates face the audience after each quarter turn.
function comedy(mesh,s){
 const e=s.event;
 if(!e?.skit||s.guestView)return;
 const play=skits[e.id],after=e.joined;
 const t=s.reduce?1:Math.max(0,(s.eventTime||0)/1000-(after?e.joinTime:e.start));
 const f=s.reduce?1:Math.min(1,t/1.45),hop=i=>Math.abs(Math.sin(t*3+i));
 const yaw=s.yaw+Math.PI/4,z=groundZ(s.tile(-1,0))+.07;
 const item={b:s.v.buildings['-1,0'],t:{x:-1,y:0}};
 const {point,round,box}=mesh.part(item,-1,0,z,-yaw);
 const [x,y]=point(-.29,.54,0);
 actorMesh(mesh,s,{id:4,x,y,role:play.role,dx:Math.sin(yaw),dy:Math.cos(yaw)},z,t,false);
 const toy=(name,u,h,k=1,v=.49)=>{
  const rows=patterns[name],unit=.039*k;
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
   const colour=palette[rows[j][i]];
   if(colour)box(u+(i-rows[j].length/2)*unit,v,h+(rows.length-1-j)*unit,unit,unit*2.8,unit,rgb(colour));
  }
 };
 switch(play.prop){
  case 'duck':
   if(after){box(-.12,.6,.24,.025,.025,.54,wood);box(-.02,.6,.63,.21,.029,.15,0xef493d);}
   for(let i=0;i<3;i++)toy('duck',.12+i*(after?.14:.26),.05*hop(i),.79,.39+i*.13);
   break;
  case 'hat':
   if(after)toy('duck',.3,0);
   toy('hat',.3+Math.sin(t*2)*(after?0:.19),after?.2:.05*hop(0));break;
  case 'bun':
   toy('bowl',.24,0,1.25);toy('bun',.24,after?.09+.39*(1-f):.17+.37*hop(0));break;
  case 'orange':
   toy('bowl',.26,0);
   for(let i=0;i<4;i++)toy('orange',after?(i===3?-.29:.14+i*.12):.09+i*.14+.07*Math.sin(t*2+i),after?(i===3?.85*f:.08):.09*hop(i),.78);
   break;
  case 'frog':
   for(let i=0;i<3;i++)toy('frog',.07+.22*i,after?0:.12*hop(i),.8);
   break;
  case 'shoe':
   box(.27,.47,after?.27:.04,.014,.018,after?.43:.66,cream);toy('shoe',.27,after?.27:.04);break;
  case 'tea':
   toy('tea',.23,0,1.23);toy('hat',.23-.52*(after?f:0),after?.82+.21*Math.sin(f*Math.PI):.24+.073*hop(0));break;
  case 'kite':{
   const h=after?.11+.63*(1-f):.78+.13*hop(0);
   toy('book',.27,0);box(.27,.49,.08,.012,.015,h,cream);toy('kite',.27,h,1.24);break;
  }
  case 'drum':
   if(after)toy('duck',.22+.34*f,0);
   round(.16,.57,.05*hop(0),.16,.16,.22,0xe66238);round(.16,.57,.22+.05*hop(0),.17,.17,.035,gold);break;
  case 'carrot':toy('carrot',.2-(after?.3*f:0),after?.23*f:0,after?.8:1.72);break;
 }
}

export function movingMesh(mesh,s,people,following,time){
 mesh.reset();
 const plot=s.preview?.plot;
 if(plot){
  const {x,y}=plot;
  architecture(mesh.part({b:plot,t:{x,y}},x,y,groundZ(s.tile(x,y)),facing(plot)),plot,s);
 }
 kite(mesh,s);production(mesh,s,time);comedy(mesh,s);
 for(const p of people){
  if(p.opacity===0)continue;
  const x=Math.round(p.x),y=Math.round(p.y),b=s.v.buildings[key(x,y)];
  const foot=walkingHeight(s,p.x,p.y);
  const ground=Math.max(foot,s.tile(x,y).height);
  const z=ground*rise+(b?.type==='path'?.08:b?.type==='plaza'?.055:.012);
  const [sx,sy]=s.project(p.x,p.y,z/rise),u=s.unit();
  if(sx< -u||sx>s.width+u||sy< -u||sy>s.height+u)continue;
  s.peopleOnScreen.push({p,x:sx,y:sy,depth:p.x+p.y});
  actorMesh(mesh,s,p,z,time,p===following);
 }
 return mesh;
}
