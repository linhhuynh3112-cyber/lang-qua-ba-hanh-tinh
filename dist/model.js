// Geometry is local to an 11 × 11 window, even in a very large village.
// Each triangle carries its plot number for both shading and hit testing.
import {buildProgress} from './village-work.js';
import {Mesh} from './world-geometry.js';
import {camp,isCamp} from './camp.js';
import {key,terrainAt,PLANETS} from './world.js';

const palettes={
 earth:{grass:[0x91c967,0x99cf70,0x88c568,0xa3d574],leaf:[0x297d58,0x46a75a,0x91ce50],shade:0x629f59},
 moon:{grass:[0xb4a6d5,0xbcaedd,0xab9dc9,0xcabbe5],leaf:[0x50539d,0x677dda,0x93e6ed],shade:0x837db6},
 mars:{grass:[0xe78c62,0xe99865,0xd97a57,0xf1a875],leaf:[0xa9364a,0xe94d32,0xffb640],shade:0xb05b48}
};
const wood=0x915139,cream=0xffebbd,slate=0x355366,red=0xdf5033,gold=0xffc23e;
const roofs={school:0x229d99,library:0x5567ad,hall:0xaf4765,centre:0x3372b2,greenhouse:0x6fe0cb,
 workshop:0x965448,station:0x516991,market:0xf07836};
const rotation=[[0,-1],[1,0],[0,1],[-1,0]];

// The tabletop and the catalogue have no lighting shader. Bake one
// directional light per face of the same mesh that the map uses.
export function campModel(partMesh,b,v,angle,lite,flowers=[]){
 partMesh.reset();
 const part=partMesh.part(b,0,0,0,angle);
 const progress=buildProgress(b);
 if(progress<.65)construction(part.box,progress);
 else camp(part,b,v,lite,b.starter&&b.type==='garden'?flowers:[]);
 const data=partMesh.vertices;
 for(let i=0;i<data.length;i+=21){
  const ax=data[i+7]-data[i],ay=data[i+8]-data[i+1],az=data[i+9]-data[i+2];
  const bx=data[i+14]-data[i],by=data[i+15]-data[i+1],bz=data[i+16]-data[i+2];
  const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
  const light=.69+.33*Math.max(0,(-.43*x+.61*y+.67*z)/(Math.hypot(x,y,z)||1));
  for(let j=i;j<i+21;j+=7){
   data[j+3]%=256; // The upper byte is a material tag in the world shader.
   for(let c=3;c<=5;c++)data[j+c]*=light;
  }
 }
 return data;
}

export function construction(box,progress){
 box(0,0,0,.91,.89,.05,0xd89761);
 for(let i=-1;i<=1;i++)box(.18*i,0,.05,.14,.45,.13,0x915339);
 if(progress>.48)for(const k of [-1,1]){
  for(const j of [-1,1])box(k*.34,j*.34,0,.075,.075,.84,0x915339);
  box(0,k*.34,.84,.81,.09,.08,0xffbf55);
 }
}

export function modelMesh(v,focus,period,race='human',flowers=[]){
 let local;
 const vertices=[],tiles=[],palette=palettes[v.planet],earth=v.planet==='earth';
 const centre=n=>Math.max(5-v.radius,Math.min(v.radius-5,Math.round(n)));
 const ox=centre(focus.x),oy=centre(focus.y);
 const land=PLANETS[v.planet];
 const water=parseInt(land.water.slice(1),16),soil=earth?0xb47c4c:parseInt(land.soil.slice(1),16);
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  const x=i+ox,y=j+oy,cell=terrainAt(v,x,y),b=v.buildings[key(x,y)];
  const wet=cell.wet||b?.type==='pond',z=wet?0:.12+.16*cell.height;
  const tile={x,y,i,j,z,top:z,b,cell,id:tiles.length};
  tiles.push(tile);
  // Local +y faces the entrance. Bridges run along local x.
  const gate=b?.type==='bridge'?(b.direction==='x'?1:0):b?.gate??(b?.flipped?0:1);
  const [cos,sin]=rotation[gate];
  function point(u,w,h){
   tile.top=Math.max(tile.top,h+z);
   return [i+cos*u-sin*w,j+sin*u+cos*w,z+h];
  }
  function face(a,b,c,d,color,k=1){
   const r=(color>>16)*k,g=((color>>8)&255)*k,blue=(color&255)*k;
   for(const p of [a,b,c,c,d,a])vertices.push(p[0],p[1],p[2],r,g,blue,tile.id);
  }
  // Flat-topped, tapered solids share one sun direction in world coordinates.
  function block(u,w,h,width,depth,height,color,cap=width,end=depth){
   const ring=(a,b,t)=>[point(u-a,w-b,t),point(u+a,w-b,t),point(u+a,w+b,t),point(u-a,w+b,t)];
   const top=ring(cap/2,end/2,h+height);
   if(height>0){
    const base=ring(width/2,depth/2,h);
    for(let n=0;n<4;n++){
     const next=(n+1)%4;
     face(base[n],base[next],top[next],top[n],color,[.70,.62,.86,.96][(n+gate+3)%4]);
    }
   }
   face(...top,color);
  }
  const {detail:d,shore}=cell;
  const grass=palette.grass[Math.floor(d*4)];
  const surface=wet?(d>.5?water:0x5dc3c1):shore?0xf6d291:grass;
  block(0,0,-z-.52,1,1,.13,earth?0x80503e:slate);
  block(0,0,-z-.39,1,1,z+.29,soil);
  block(0,0,-.1,1,1,.1,surface);
  if(wet){
   block(.23-d*.55,-.22,.005,.22+d*.32,.044,0,0xb1f7de);
   block(d*.4-.15,.1+.22*d,.005,.22,.052,0,0x85e2df);
  }
  if(b){
   if(isCamp(b.type,v.planet,race,period)){
    local??=new Mesh();
    const data=campModel(local,b,v,(gate-1)*Math.PI/2,true,flowers);
    for(let n=0;n<data.length;n+=7){
     tile.top=Math.max(tile.top,z+data[n+2]);
     vertices.push(i+data[n],j+data[n+1],z+data[n+2],data[n+3],data[n+4],data[n+5],tile.id);
    }
   }else building(block,b,period,palette,wet);
  }else if(cell.stone){
   block(-.07,0,0,.65,.52,.36,0x93a3a0,.4,.28);
   block(.27,.18,0,.3,.3,.17,0xbec6b7,.18,.18);
  }else if(cell.vegetation){
   const [dark,mid,light]=palette.leaf;
   block(.09,-.08,.006,.78,.76,0,palette.shade);
   block(.12,-.1,.009,.48,.55,0,earth?0x458651:slate);
   block(0,0,0,.16,.16,.52,wood);
   const h=.55+(d-.77)*2;
   if(d>.87){
    for(const [n,col] of [dark,mid,light].entries())
     block(0,0,.27+h*.32*n,.83-.16*n,.83-.16*n,h*.53,col,.11,.11);
   }else{
    block(0,0,.34,.76,.74,h*.6,dark,.69,.66);
    block(-.08,.07,.34+h*.39,.68,.69,h*.51,mid,.5,.51);
    block(-.09,.09,.34+h*.9,.4,.38,.09,light,.32,.32);
    block(.26,.25,.52,.13,.15,.15,0xff9735);
   }
  }else if(!wet&&!shore){
   if(d<.3){
    const u=d*1.8-.25,w=d-.17;
    block(u,w,0,.055,.055,.15,0x509449);
    block(u,w,.15,.106,.106,.085,d<.14?0xff8463:0xffefa1);
    block(u+.12,w+.07,0,.1,.08,.075,0x5ca762);
   }else{
    block(.18-d*.6,.24,.006,.17,.055,0,palette.grass[3]);
    block(.28,-.26,.006,.11,.07,0,palette.grass[2]);
   }
  }
 }
 return {tiles,vertices:new Float32Array(vertices)};
}

export function building(box,b,period,palette,wet){
 const {type,level,ornament}=b;
 const early=period<2,modern=period>=6;
 if(!wet)box(.03,-.025,.008,.94,.92,0,palette.shade);
 if(type==='bridge'||type==='dock'){
  const h=wet ? .26 : .09;
  for(let k=-3;k<=3;k++)box(k*.146,0,h-.08,.14,.63,.1,k%2?0xf7c67c:0xe7a867);
  for(const side of [-1,1]){
   box(0,side*.31,h+.15,1,.05,.07,wood);
   for(const k of [-1,0,1])box(k*.44,side*.31,0,.08,.08,h+.28,0xa15932);
  }
 }else if(type==='garden'){
  box(0,0,0,.88,.85,.07,0xb47c4c);
  for(const k of [-1,0,1]){
   box(k*.27,0,.07,.21,.78,.18,0x61a537,.17,.75);
   for(const n of [-1,0,1])box(k*.27,n*.27,.25,.14,.14,.085,k===1?red:gold);
  }
 }else if(type==='path'||type==='plaza'){
  box(0,0,0,.89,.89,.05,early?0xe5bc7a:0xe0c6a2);
  if(type==='path'){
   for(const k of [-1,0,1])box(.08*k,.25*k,.05,.54,.17,.026,cream);
  }else if(early){
   for(const k of [-1,1])box(k*.27,0,.05,.13,.56,.13,wood);
   box(0,0,.05,.38,.37,.29,red,.17,.17);
   box(0,0,.31,.17,.17,.24,gold,.03,.03);
  }else{
   box(0,0,.05,.6,.6,.15,slate);
   box(0,0,.2,.54,.54,.02,0x62dedd);
   box(0,0,.22,.14,.14,.44,cream);
   box(0,0,.66,.32,.32,.12,gold,.11,.11);
  }
 }else if(type!=='pond'){
  const roof=roofs[type]??(early?0xe89b42:modern?0x5c8fb7:red);
  const h=(early ? .35 : .62)+(level-1)*.27;
  box(0,0,0,.8,.76,.1,wood);
  box(0,0,.1,.7,.63,h,type==='greenhouse'?0xa6efe1:cream);
  box(0,.32,.1,.2,.05,.32,wood);
  for(const side of [-1,1]){
   box(side*.23,.323,.18,.13,.03,.16,slate);
   box(side*.35,0,.18,.04,.31,.16,slate);
   if(level>1)box(side*.35,0,h-.08,.04,.44,.12,0x40819b);
  }
  box(0,0,h+.1,.9,.84,.08,wood);
  box(0,0,h+.18,.96,.9,modern ? .14 : early ? .54 : .39,roof,modern ? .84 : .6,modern ? .81 : .09);
  const ridge=h+(modern ? .32 : early ? .72 : .57);
  box(0,0,ridge,.69,.09,.06,early?wood:gold);
  // Posts, eaves and a stepped threshold keep small facades readable at high zoom.
  for(const side of [-1,1]){
   box(.32*side,.32,.09,.055,.055,h+.02,wood);
   box(.23*side,.345,.24,.085,.04,.07,gold);
  }
  box(0,.422,.02,.29,.12,.05,0xc9874d);
  box(0,.368,.06,.23,.087,.05,cream);
  if(early){
   for(const side of [-1,1])box(0,side*.255,h+.395,.825,.043,.045,wood);
  }
  if(['school','hall','station'].includes(type)&&ornament!=='flag'){
   box(.17,0,ridge,.04,.04,.46,wood);
   box(.3,0,ridge+.26,.26,.04,.2,red);
  }
  if(type==='workshop')box(.23,-.2,h,.18,.19,.92,slate);
  if(type==='market')for(let k=-2;k<=2;k++)box(k*.17,.35,.46,.17,.28,.13,k%2?cream:red);
 }
 if(ornament==='lantern'||ornament==='flag'){
  box(-.4,.39,0,.045,.045,.74,wood);
  if(ornament==='flag')box(-.26,.39,.54,.26,.04,.19,red);
  else box(-.4,.39,.59,.16,.16,.19,gold);
 }else if(ornament==='flowers'){
  box(-.25,.41,0,.39,.14,.18,wood);
  for(const k of [-1,0,1])box(-.25+k*.12,.41,.18,.11,.11,.14,k?red:gold);
 }
}
