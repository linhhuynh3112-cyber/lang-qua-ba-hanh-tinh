// Earth scenery. Coordinates stay local to the owning plot, including the
// bevels cut into its exposed edges. None of these meshes defines a route.
import {noise,key,directions} from './world.js';
import {LAMP,LEAF,SOIL,WOOD,rise} from './world-geometry.js';

const tau=Math.PI*2;
export const groundZ=t=>t.wet?-.07:t.height*rise;
const rock=[0x978577,0xb9a792,0x857d71,0xc6b89f];
const leaves=[
 [0x236948,0x429345,0x76ad38,0xb7d949],
 [0x1d624c,0x308549,0x64a842,0x9bcc45],
 [0x924a32,0xd36c32,0xf59d39,0xffce61],
 [0x255d57,0x478e71,0x93bc97,0xe6f6f9]
];

function stone({round},x,y,z,r,col){
 round(x,y,z,r,r*.69,r*.65,col,6);
}

// Folded blades with a shared root and a lighter sun-facing half.
function tuft({point,triangle},x,y,z,h,angle){
 const base=point(x,y,z);
 for(let i=0;i<4;i++){
  const a=angle+2.4*i,c=Math.cos(a)*h,s=Math.sin(a)*h;
  const tip=point(x+c*.72,y+s*.72,z+h*(1-i*.12));
  const left=point(x+c*.17-s*.16,y+s*.17+c*.16,z+h*.32);
  const right=point(x+c*.17+s*.16,y+s*.17-c*.16,z+h*.32);
  triangle(base,left,tip,0x79a22e);triangle(base,tip,left,0x528437);
  triangle(base,tip,right,0xbdd948);triangle(base,right,tip,0x699132);
 }
}

function reeds({point,triangle,round},x,y){
 for(let i=0;i<3;i++){
  const u=x+(i-1)*.053,v=y+.036*i,h=.26+.09*i;
  const tip=point(u+(i-1)*.05,v,h);
  for(const [a,b] of [[.014,0],[0,.014]]){
   const p=point(u-a,v-b,0),q=point(u+a,v+b,0);
   triangle(p,q,tip,0x779238);triangle(q,p,tip,0x779238);
  }
  round(u+(i-1)*.05,v,h-.026,.029,.009,.132,0xffe9ae,5);
 }
}

export function bamboo({round},season){
 const [,mid,light]=leaves[season];
 for(const i of [-1,0,1]){
  const x=.26+i*.076,y=.17*i,h=.59+i*.14;
  round(x,y,0,.031,.026,h,mid,5);
  round(x,y,h-.18,.152,.022,.39,LEAF+(i?mid:light),5);
 }
}

export function grove(part,t,seed,season,lite,low){
 const {x,y}=t,{round}=part;
 const variant=noise(seed+137,x,y),angle=t.detail*tau;
 const [dark,mid,light,cap]=leaves[season];
 const u=.09*Math.cos(angle),v=.09*Math.sin(angle);
 if(low){
  round(u,v,0,.26,.16,.22,LEAF+mid,6);
  round(u-.105,v,.14,.15,.07,.15,LEAF+light,5);
  return;
 }
 // Give the largest trees a skirt of smaller crowns. Saplings leave gaps.
 const size=.68+.43*variant,h=.47*size;
 round(u,v,0,.126*size,.074*size,h+.09,WOOD+0x875033,6);
 if(!lite){
  for(let i=0;i<3;i++){
   const a=angle+i*tau/3;
   round(u+.098*Math.cos(a),v+.098*Math.sin(a),0,.077,.021,.15,0x925936,5);
  }
  tuft(part,u-.19,v+.1,0,.19,angle);
 }
 const crown=(a,b,z,r,n)=>{
  round(a,b,z,r*.56,r,r*.76,LEAF+dark,n);
  round(a,b,z+r*.76,r,r*.38,r*.78,LEAF+mid,n);
 };
 const r=.41*size;
 crown(u,v,h-.09,r,lite?5:6);
 if(variant>.31)crown(u+.205,v-.12,h-.15,r*.72,5);
 round(u-.09,v+.07,h+r*.86,r*.78,r*.37,r*.61,LEAF+light,5);
 if(lite)return;
 round(u-.072,v+.035,h+r*1.42,r*.42,r*.19,r*.23,LEAF+cap,5);
 if(variant>.76)round(-.25,-.26,.01,.24,.1,.35,LEAF+mid,6);
 if(season===0&&variant>.42){
  for(let i=0;i<3;i++){
   const a=angle+i*2.2;
   round(u+r*.89*Math.cos(a),v+r*.89*Math.sin(a),h+r*.56,.055,.026,.082,LEAF+0xffd8bb,5);
  }
 }
}

// The edge runs counterclockwise. Both ends return to the exact shared
// corners. The last strip meets the adjacent tile and skirts moving water.
export function meadow(part,s,t,top,lite,clear){
 const {x,y}=t,{point,quad,triangle}=part,seed=s.v.seed;
 const centre=point(0,0,0),snow=s.weather.sky==='snow';
 for(const [dx,dy] of directions){
  const next=s.tile(x+dx,y+dy);
  const bottom=groundZ(next)-groundZ(t);
  const at=(d,inset,z)=>point(dx*(.5-inset)-dy*d,dy*(.5-inset)+dx*d,z);
  if(bottom>=0){
   // Match the tessellation of the wall directly above this edge.
   // One long edge against shorter edges can expose subpixels under MSAA.
   const count=bottom>0?(lite?2:4):1;
   for(let i=0;i<count;i++)triangle(centre,at(i/count-.5,0,0),at((i+1)/count-.5,0,0),top);
   continue;
  }
  const bank=next.wet,k=key(x+dx,y+dy);
  const bare=clear||s.v.buildings[k]||s.preview?.plot&&key(s.preview.plot.x,s.preview.plot.y)===k;
  const random=i=>noise(seed+59*i,x*3+dx,y*3+dy);
  // At an exposed corner, roll both adjacent edges down together.
  const dip=sign=>{
   if(bare)return 0;
   const side=s.tile(x-sign*dy,y+sign*dx);
   const k=key(x-sign*dy,y+sign*dx);
   if(s.v.buildings[k]||s.preview?.plot&&key(s.preview.plot.x,s.preview.plot.y)===k)return 0;
   return Math.min(.126,-bottom*.58,(groundZ(t)-groundZ(side))*.58);
  };
  const n=lite?2:4,lo=Math.max(0,dip(-1)),hi=Math.max(0,dip(1));
  let last;
  for(let i=0;i<=n;i++){
   const d=i/n-.5,j=4*i/n;
   const inset=i===0||i===n?0:(bare?.012:.036+.088*random(j));
   const roll=i===0?lo:i===n?hi:0;
   const lip=Math.min(-bottom*.72,roll+.056+.045*random(j+5));
   const row=[at(d,inset,-roll),at(d,inset*.84,-lip),
    at(d,bank?0:inset*.42,bottom*.77),at(d,0,bottom-(bank?.023:0))];
   if(last){
    if(i===1&&lo){
     const inner=at(-.275,.225,0);
     triangle(centre,inner,row[0],top);triangle(inner,last[0],row[0],top);
    }else if(i===n&&hi){
     const inner=at(.275,.225,0);
     triangle(centre,last[0],inner,top);triangle(last[0],row[0],inner,top);
    }else triangle(centre,last[0],row[0],top);
    quad(last[1],row[1],row[0],last[0],snow?0xb9d9dd:t.shore?0xeebe7b:0x799f37);
    quad(last[2],row[2],row[1],last[1],random(j+11)<.5?0xc58552:0xaf754d);
    quad(last[3],row[3],row[2],last[2],bank?0x725448:0x986344);
   }
   if(!bare&&!lite&&i===2&&bottom<-.22&&random(21)>.4){
    // Anchor the roots directly on the lip and taper into the soil.
    const a=at(0,inset*.84-.009,-lip),b=at(.042,inset*.84-.009,-lip);
    triangle(a,at(.03,inset*.48-.012,bottom*.57),b,0x714427);
    triangle(a,at(-.079,inset*.63-.014,bottom*.39),b,0x714427);
   }
   last=row;
  }
  if(bare)continue;
  const r=random(21),d=(random(22)-.5)*.52;
  const place=(dist,offset)=>[dx*dist-dy*offset,dy*dist+dx*offset];
  if(bank&&r>.41){
   const radius=.095+r*.107;
   stone(part,...place(.506,d),bottom-.024,radius,rock[Math.floor(4*r)]);
   if(!lite)stone(part,...place(.52,d-.17),bottom-.015,radius*.57,rock[1]);
  }
  if(lite||snow)continue;
  if((bank&&r<.68)||r>.83){
   const [u,v]=place(.294,-d*.75);
   const tall=bank&&r<.53;
   tuft(part,u,v,0,tall?.28:.16,r*tau);
   if(tall)reeds(part,u,v);
   if(r>.7)stone(part,...place(.29,-d+.114),0,.082,rock[2]);
  }

 }
}

// A single fan per band avoids coplanar overlapping quads at junctions.
// Widths at each exit are fixed, independent of drawing order and LOD.
export function trail(part,t,street,lite){
 const {point,triangle}=part,{x,y,detail}=t;
 const bend=(detail-.5)*.14;
 const ring=[];
 for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const open=street.has(key(x+dx,y+dy));
  const edge=(u,v)=>ring.push([dx*u-dy*v,dy*u+dx*v]);
  if(open){
   edge(.31,-.20+bend);edge(.5,-.199);edge(.5,.199);edge(.31,.20+bend);
  }else edge(.174+bend*.36,0);
  edge(.153,.153);
 }
 const band=(size,z,col)=>{
  const center=point(bend,-bend,z);
  const rim=ring.map(([a,b])=>point(Math.abs(a)===.5?a:a*size,Math.abs(b)===.5?b:b*size,z));
  rim.forEach((p,i)=>triangle(center,p,rim[(i+1)%rim.length],col));
 };
 band(1.24,.003,0xb8b75d);
 band(1,.006,SOIL+0xd6a565);
 band(.69,.009,SOIL+0xeabe80);
 if(lite)return;
 for(const [i,[a,b]] of ring.entries()){
  if(i%3||Math.abs(a)===.5||Math.abs(b)===.5)continue;
  if((i+Math.floor(detail*9))%4===0)stone(part,a*.79,b*.79,.007,.031+detail*.022,i%2?0xf7dcaa:0xb38859);
  if((i===3&&detail>.32)||(i===9&&detail<.32))tuft(part,a*1.38,b*1.38,.003,.084,detail*tau);
 }
}

export const fireCentre=[-.155,.136];
export function hearth({round,box,point,triangle}){
 // Leave the east side open for the workers and the path to the school.
 const [x,y]=fireCentre;
 round(0,0,.004,.499,.49,.048,SOIL+0xe2af70,16);
 round(x,y,.052,.287,.29,.014,0x845237,12);
 for(let i=0;i<11;i++){
  const a=tau*i/11;
  round(x+.229*Math.cos(a),y+.229*Math.sin(a),.057,.078,.061,.085+i%3*.012,rock[i%4],6);
 }
 for(const k of [-1,1]){
  box(x,y+k*.084,.075,.37,.085,.074,0x703921,.335,.067);
  box(x+k*.076,y,.144,.087,.357,.062,0xb46633,.068,.325);
 }
 // Flame tongues are tapered, leaning solids, lit like existing lanterns.
 for(const [u,v,r,h,lean,col] of [[0,0,.134,.52,.064,0xff7830],[-.104,.035,.079,.31,-.066,0xffb422],
  [.012,.092,.094,.39,-.031,0xffdf45],[.085,-.055,.074,.3,.083,0xffcc32],[-.035,.133,.057,.211,.024,0xfff8ac]]){
  const cx=x+u,cy=y+v;
  round(cx,cy,.157,r*.6,r,.137,LAMP+col,6);
  const p=i=>point(cx+r*Math.cos(tau*i/6),cy+r*Math.sin(tau*i/6),.294);
  const tip=point(cx+lean,cy,.188+h);
  for(let i=0;i<6;i++)triangle(p(i),p(i+1),tip,LAMP+col);
 }
}
