import {RACES,key,inVillage} from './world.js';
import {buildProgress,cropStage} from './village-work.js';
import {bridgeEnds} from './bridge.js';
import {camp,isCamp,campLite} from './camp.js';
import {building,construction} from './model.js';
import {Mesh,rise,WATER,GRASS,LAMP,rgb} from './world-geometry.js';
import {groundZ,meadow,grove,bamboo,trail,hearth,fireCentre} from './riverside.js';
import {streamPaint} from './earth-light.js';

const wood=0x915339,gold=0xffbf55,cream=0xffedc6,slate=0x355268,red=0xe74e35;
const surfaces={
 earth:[[0x95be50,0x96c051,0x97c151,0x94bf4e],0x199fa8,0xa77646],
 moon:[[0xb6add8,0xc4b8e2,0xcabce8,0xb4abd2],0x419fce,0x826998],
 mars:[[0xe68553,0xea925e,0xd97e57,0xed9d68],0x327ba9,0x944a38]
};
export {groundZ};

function outcrop({round},planet,lite){
  const stone=planet==='mars'?0xa64b37:planet==='moon'?0x75689e:0x85968a;
  round(-.08,0,0,.39,.26,.31,stone,6);
  if(lite)return;
  if(planet==='moon'){
   for(const k of [-1,0,1])round(k*.17,.02,.29,.134,.016,k===0?.75:.43,k?0x9db6ff:0x71e4e9,5);
  }else if(planet==='mars'){
   round(-.08,0,.3,.26,.3,.15,0xe48151,6);round(-.08,0,.45,.3,.18,.26,0xc95b36,6);
  }
  round(.25,.21,0,.19,.11,.18,stone,5);
}
function farmland({box,round},kind,d){
 if(kind==='paddy'){
  box(0,0,.005,.98,.98,.025,0xa38d3a);
  for(let k=-2;k<=2;k++)box(k*.19,0,.03,.156,.95,.12,d>.5?0xf5c84a:0xdae954,.072,.89);
 }else if(kind==='lotus'){
  round(0,0,.045,.28,.28,0,0x4f9158);
  round(0,0,.046,.055,.12,.105,0xffacb7);
 }else if(kind==='sampan'){
  box(0,0,.03,.7,.17,.12,wood,.91,.29);
  box(0,0,.15,.47,.3,.17,0xe5a751,.3,.18);
 }else if(kind==='fence'){
  for(const k of [-1,0,1])box(k*.36,-.22,0,.06,.06,.32,wood);
  box(0,-.22,.16,.9,.056,.09,0xe6ba7a);
 }else if(kind==='flower-cart'){
  box(0,0,.1,.6,.33,.25,wood);
  for(let k=-2;k<=2;k++)round(k*.12,0,.33,.065,.08,.145,k%2?red:gold);
 }else if(kind==='buffalo'){
  box(0,0,.17,.52,.31,.29,slate);
  box(.24,.03,.28,.24,.29,.26,0x726156);
  for(const i of [-1,1]){
   box(.24,i*.18,.45,.075,.115,.16,cream,.04,.06);
   for(const j of [-1,1])box(i*.17,j*.09,0,.08,.08,.22,slate);
  }
 }
}
function crossing({box},s,b){
 const ends=bridgeEnds(s,b);
 if(b.direction!=='x')ends.reverse();
 for(let k=0;k<9;k++){
  const t=k/8,x=(t-.5)*1.16,z=.07+rise*(ends[0]*(1-t)+ends[1]*t+2.1*t*(1-t));
  box(x,0,z-.07,.146,.65,.07,k%2?0xcc834e:0xe8ad66);
  for(const side of [-1,1]){
   if(k%2===0)box(x,.3*side,0,.065,.065,z+.27,wood);
   box(x,.3*side,z+.17,.15,.064,.055,0xd85b39);
  }
 }
}
function landmark({box,round},motif){
 const x=-.41,y=-.36;
 if(motif==='green'){
  for(let i=0;i<3;i++){
   box(x,y,.15*i,.28,.22,.115,0x238688);
   round(x,y,.15*i+.11,.106,.065,.08,0x92d970);
  }
  return;
 }
 box(x,y,0,.045,.045,.79,wood);
 if(motif==='light'){
  box(x,y,.73,.4,.06,.063,slate);
  for(const k of [-1,1])round(x+k*.15,y,.52,.085,.075,.22,LAMP+gold);
 }else if(motif==='sail'){
  box(x+.135,y,.33,.27,.05,.37,cream,.06,.05);
  box(x-.09,y,.33,.18,.05,.23,red,.04,.05);
 }else if(motif==='mill'){
  box(x,y+.04,.34,.065,.06,.57,cream);box(x,y+.04,.59,.57,.06,.065,cream);
  box(x,y+.08,.56,.14,.09,.14,red);
 }
}
export function architecture(part,b,s,progress=1,lite=campLite(s)){
 const {box,round}=part,{type,level}=b;
 if(progress<.65)return construction(box,progress);
 if(isCamp(type,s.v.planet,s.race,s.period)){
  camp(part,b,s.v,lite,b.starter&&type==='garden'?(s.fieldColours||[]).map(rgb):[]);
  return;
 }
 if(type==='bridge'){crossing(part,s,b);return;}
 const low=s.period<2,high=s.period>=6;
 const roof=(low?1.07:high?.94:1.19)+.27*(level-1);
 const race=RACES[s.race],trim=rgb(race.colour);
 const draw=(x,y,h,w,d,l,col,cap,end)=>{
  if(col===0x61a537&&type==='garden')col=0x83b738;
  if(col===0xffc23e&&h===.24)col=LAMP+gold;
  if(col===0xe89b42&&type==='house'&&s.race!=='human')col=trim;
  if(type==='house'&&s.period===2&&col===0xffebbd)col=0xe99862;
  if(type==='house'&&s.period===3&&col===0xdf5033)col=0x299387;
  if(type==='house'&&s.period===5&&col===0xdf5033)col=slate;
  if(type==='house'&&s.period===7&&col===0x5c8fb7)col=0x6274cf;
  box(x,y,h,w,d,l,col,cap,end);
 };
 if(low&&type==='plaza'&&b.starter&&s.v.planet==='earth')hearth(part);
 else building(draw,b,s.period,{shade:0x739c56},type==='pond');
 if(!['garden','path','plaza','dock','pond'].includes(type)){
  // Structural trim, shutters, glazed clerestory or a thatch binding.
  for(const k of [-1,1]){
   box(k*.352,0,.2,.024,.24,.095,LAMP+0xffcf70);
   box(k*.36,.29,.1,.04,.045,low?.35:.61,wood);
   if(s.period===3||s.period===4)round(k*.31,.405,.08,.048,.046,.75,cream,6);
  }
  box(0,.37,.41,.29,.15,.045,trim);
  if(high){
   for(let i=-1;i<=1;i++)box(i*.212,.21,roof+.01,.18,.24,.047,0x28589a);
   if(s.period===7)round(.25,-.18,roof,.1,.04,.42,LAMP+0x9ee1ff);
  }
  if(s.period===5||type==='workshop'){
   box(-.24,-.15,roof-.29,.145,.15,.55,slate);
   box(-.24,-.15,roof+.23,.175,.18,.09,red);
  }
  if(type==='school'||type==='library'){
   for(let i=0;i<4;i++)box(-.3+i*.07,.407,.09,.069,.095,.13+i*.018,[red,gold,slate,0x7a66b4][i]);
   if(level>=2)round(.25,.42,.1,.094,.08,.2,b.track==='food'?0x55a33f:0x6facf1);
  }
  if(type==='station'||type==='centre'){
   round(0,0,roof+.07,.24,.16,.22,0x94cce3);
   round(0,0,roof+.29,.16,.035,.11,0xf8f1c4);
  }
  if(type==='market'||type==='hall')for(const k of [-1,1]){
   box(k*.24,.41,0,.23,.15,.3,wood);round(k*.24,.41,.3,.095,.041,.13,k===1?red:gold);
  }
  if(type==='greenhouse')for(let k=-1;k<=1;k++)box(k*.25,0,roof+.02,.035,.8,.065,cream);
 }
 if(type==='plaza'&&b.starter){
  const col=s.fairColour||s.lanternColour||'#ee8845';
  for(const k of [-1,1]){
   box(k*.4,-.34,0,.042,.042,.94,wood);
   round(k*.4,-.34,.68,.1,.08,.2,LAMP+rgb(col),6);
  }
  if(s.duoLights||s.festivalLights||s.storyProgress){
   box(0,-.34,.91,.85,.04,.04,wood);
   for(let k=-1;k<=1;k++)round(k*.2,-.34,.75,.07,.066,.13,LAMP+[0xf98775,gold,0xffcc67][k+1]);
  }
  if(s.seedFlowers)for(let k=-1;k<=1;k++){
   box(k*.105,.38,0,.04,.04,.25,0x3a8e4a);
   round(k*.105,.38,.25,.084,.06,.09,[0xe35457,0x6675df,gold][k+1]);
  }
  const trip=s.v.cartTrip;
  if(!s.guestView&&trip?.delivered&&!trip.promise){
   const onTable=trip.keepsakes.includes('table');
   if(onTable){
    for(const k of [-1,1])box(.32*k,.37,.05,.049,.05,.29,wood);
    box(0,.37,.33,.75,.27,.053,0xe19a48);
   }
   round(.12,.37,onTable?.38:.055,.12,.16,.11,gold);
  }
  if(s.v.stall||s.projectEra){
   box(.35,.31,.06,.18,.14,.38,wood);box(.35,.31,.39,.21,.17,.08,trim);
  }
 }
 if((type==='plaza'||type==='school')&&s.motif)landmark(part,s.motif);
 if(type==='garden'&&b.starter){
  const stage=cropStage(s.v);
  if(stage>=0)for(let i=-2;i<=2;i++)box(i*.13,.38,.19,.055,.045,.11*stage+.14,stage===3?gold:0x96ce51);
  for(const [i,col] of (s.fieldColours||[]).entries())
   for(const k of [-1,0,1])round(i*.54-.27,.23*k,.32,.085,.052,.12,rgb(col),6);
 }
}

export const facing=b=>b.type==='bridge'?(b.direction==='x'?0:-Math.PI/2):((b.gate??(b.flipped?0:1))-1)*Math.PI/2;
export function landMesh(s,tiles,lite,previous){
 const mesh=new Mesh(),{planet}=s.v,[palette,water,soil]=surfaces[planet];
 // Only retain ranges into this window. Rebuild structures separately
 // because they can have multiple plot IDs, lamps and production stages.
 const ranges=new Map(),season=s.weather.season;
 // A crown one diagonal away can mask the deck or the two landings
 // in the orthographic view. Keep these silhouettes low in every season.
 const approaches=new Set();
 function markBridge(b){
  if(b?.type!=='bridge')return;
  const dx=b.direction==='x'?1:0,dy=1-dx;
  for(const i of [-1,0,1])for(const a of [-1,1])for(const c of [-1,1])
   approaches.add(key(b.x+i*dx+a,b.y+i*dy+c));
 }
 for(const b of Object.values(s.v.buildings))markBridge(b);
 markBridge(s.preview?.plot);
 const snow=s.weather.sky==='snow',indexes=new Map(),lights=[];
 for(const t of tiles){
  const {x,y,detail:d}=t,k=key(x,y),b=s.v.buildings[k],z=groundZ(t);
  const item={t,b},part=mesh.part(item,x,y,z);
  const {box,quad,point}=part;
  indexes.set(k,part.id);
  const old=previous?.ranges.get(k);
  if(old&&previous.snow===snow&&(!old.foliage||previous.season===season)&&
   (previous.lite===lite||old.simple)){
   const start=mesh.used;
   mesh.appendPlot(previous,old.start,old.end,part.id);
   ranges.set(k,{...old,start,end:mesh.used});
   continue;
  }
  const start=mesh.used;
  const outside=!inVillage(s.v,x,y),wet=t.wet||b?.type==='pond';
  const surface=wet&&planet==='earth'?streamPaint(s,x,y,
   b?.type==='bridge'&&buildProgress(b)>=.65&&!s.preview?.fade.has(k)?b:null):water;
  const top=wet?WATER+surface:snow?0xdff1f0:t.shore?0xf8d796:palette[Math.floor(d*4)];
  // Only the surface and exposed banks enter the buffer, never buried walls.
  if(planet==='earth'&&!wet){
   const clear=b||s.streets.has(k)||s.preview?.fade.has(k)||s.preview?.plot?.x===x&&s.preview.plot.y===y;
   meadow(part,s,t,snow||t.shore?top:GRASS+top,lite,clear);
  }else{
   box(0,0,0,1,1,0,top);
   for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const bottom=groundZ(s.tile(x+dx,y+dy))-z;
    if(bottom>=0)continue;
    const a=(dx+dy)/2,c=(dy-dx)/2;
    quad(point(a,c,bottom),point(-c,a,bottom),point(-c,a,0),point(a,c,0),soil);
   }
  }
  if(b){
   if(s.preview?.plot&&(s.preview.fade.has(k)||s.preview.plot.x===x&&s.preview.plot.y===y))continue;
   const progress=buildProgress(b),structure=mesh.part(item,x,y,z,facing(b));
   if(progress===1&&!['garden','bridge','path','pond'].includes(b.type)){
    const fire=b.starter&&b.type==='plaza'&&s.period<2&&planet==='earth';
    const [a,c]=fire?fireCentre:[0,.36];
    lights.push(planet==='earth'?[...structure.point(a,c,.34),!!fire]:[x,y]);
   }
   architecture(structure,b,s,progress);
   continue;
  }
  if(s.preview?.plot?.x===x&&s.preview.plot.y===y||s.preview?.fade.has(k))continue;
  const street=s.streets.get(k);
  const wild=t.vegetation&&(outside||Math.abs(x)+Math.abs(y)>5);
  const kind=!street&&!wild&&planet==='earth'&&s.decoration(t);
  const range={start,foliage:t.vegetation||kind==='bamboo'};
  ranges.set(k,range);
  if(street&&!wet){
   if(planet==='earth')trail(part,t,street,lite);
   else{
    box(0,0,.009,.39,.39,0,0xe0b575);
    for(const [tx,ty] of street.values()){
     box((tx-x)*.25,(ty-y)*.25,.011,tx===x?.37:.51,tx===x?.51:.37,0,0xdeb477);
    }
    if(!lite)box(.083,-.075,.015,.11,.06,0,cream);
   }
  }else if(wild){
   if(planet==='earth'&&!t.stone)grove(part,t,s.v.seed,season,lite,approaches.has(k));
   else outcrop(part,planet,lite);
  }else if(!lite){
   if(kind==='bamboo')bamboo(part,season);
   else if(kind==='rocks')outcrop(part,planet,false);
   else if(kind)farmland(part,kind,d);
   else if(!wet&&!snow&&d<.41){
    const u=d-.19;
    box(u,u,.005,.05,.04,.125,0x589642);
    box(u+.08,u,.005,.054,.04,.075,0x84b349);
    if(d<.16)box(u,u,.12,.09,.085,.069,d<.07?cream:gold);
   }
  }
  range.end=mesh.used;
  // A plain surface, with no cliff or fine vegetation at either LOD.
  range.simple=!street&&!t.vegetation&&!kind&&(wet||snow||d>=.41)&&range.end-start<=4*21;
 }
 return Object.assign(mesh,{indexes,lights,ranges,lite,season,snow});
}
