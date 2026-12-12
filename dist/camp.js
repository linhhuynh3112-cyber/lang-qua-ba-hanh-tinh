// Hunting and gathering. Local +y is the entrance. All coordinates stay
// inside one plot, including the eaves, loose straw and crafted ornaments.
import {WOOD,CLOTH,ROOF} from './world-geometry.js';
import {cropStage} from './village-work.js';

const bark=WOOD+0x693825,wood=WOOD+0xa4552d,honey=WOOD+0xd98840,cord=0xffcf75,reed=0xffe1a0;
const sides=[-1,1];
// Below this projected tile width the separate ties and basket courses
// are smaller than two screen pixels. Keep the large folds and fruit.
export const campLite=s=>s.v.planet==='earth'&&s.race==='human'&&s.period===0&&s.unit()<98;
export const isCamp=(type,planet,race,period)=>planet==='earth'&&race==='human'&&period===0&&
 ['house','garden','school'].includes(type);

// A solid section of roof. The four upper corners run counterclockwise.
// Close the underside too, for the low angles available on the tabletop.
function panel({point,quad},corners,depth,colour,edge,lining){
 const top=corners.map(v=>point(...v)),bottom=corners.map(([x,y,z])=>point(x,y,z-depth));
 quad(...top,colour);
 quad(bottom[3],bottom[2],bottom[1],bottom[0],ROOF+lining);
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  quad(bottom[i],bottom[j],top[j],top[i],ROOF+edge);
 }
}

function post({round,contact},x,y,h,lite){
 contact(x,y,.009,.137,.137,.53);
 round(x,y,0,.065,.052,.096,bark,6);
 round(x,y,.08,.045,.034,h-.08,wood,6);
 round(x,y,h-.122,.048,.048,.044,cord,6);
 if(!lite){
  round(x,y,.115,.054,.054,.031,honey,6);
  round(x,y,h-.16,.046,.046,.023,honey,6);
  round(x,y,h,.031,.03,.008,reed,6);
 }
}

// Crossed rafters run past the ridge and meet under the lashings.
function rafters(part,x,y,z,lite){
 const {round,point,quad}=part;
 for(const k of sides){
  const pole=(u,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([dx,dy])=>
   point(x+u*k+dx*.034,y+dy*.034,z+h));
  const base=pole(-.114,-.175),tip=pole(.1,.146);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   quad(base[i],base[j],tip[j],tip[i],i%2?wood:honey);
  }
  quad(...tip,reed);
 }
 round(x,y,z-.052,.074,.07,.066,cord,8);
 if(!lite)round(x,y,z-.027,.076,.076,.012,wood,8);
}

function shelter(part,lift,lite){
 const {box,round}=part,h=1.22+lift;
 box(0,0,0,.81,.68,h-.046,0xb46a32,.018,.68);
 box(0,.348,.025,.276,.035,.426,0x341e1b);
 box(0,.41,0,.354,.16,.058,honey);
 box(0,.376,.438,.413,.08,.066,wood);
 box(0,.379,.47,.385,.105,.065,cord);
 box(0,0,h-.06,.087,.936,.096,bark);
 for(const k of sides){
  post(part,.16*k,.369,.49,lite);
  rafters(part,0,k*.375,h,lite);
  // Overlapping courses with separate straw ends at close range.
  for(let row=0;row<3;row++){
   const x=.48-row*.15,inner=row===2?0:x-.194;
   const low=.175+row*(h-.175)/3,high=.175+(row+1)*(h-.175)/3;
   const n=lite?4:9;
   for(let i=0;i<n;i++){
    const y=-.412+i*.824/n,end=y+.824/n;
    const z=low-(i%3)*.025;
    const corners=[[inner*k,y,high],[x*k,y,z],[x*k,end,z],[inner*k,end,high]];
    panel(part,k>0?corners:corners.reverse(),.088,
     ROOF+[0xffbf44,0xffd674,0xf4a132,0xffcf63][(i+row)%4],0xd7882a,0x905025);
   }
  }
  if(!lite){
   for(const y of [-.28,.28]){
    round(.393*k,y,0,.049,.038,.214,bark,6);
    round(.393*k,y,.097,.052,.05,.033,cord,6);
   }
   for(let i=0;i<3;i++)box(0,.35*k,.59+i*.122,.369-i*.079,.033,.032,honey);
   box(k*.223,-.351,.04,.047,.036,.439,wood);
   box(k*.223,-.351,.351,.062,.043,.041,cord);
  }
 }
 box(0,-.35,.186,.642,.038,.047,wood);
 box(0,-.35,.419,.46,.038,.043,honey);
 if(lift)box(0,.36,.562,.22,.058,.087,reed);
}

// Raised rim with alternating dark and light courses of woven cane.
function basket({round,contact},x,y,z,r,lite){
 contact(x,y,z?z+.002:.009,r*1.35,r*1.35,.56);
 const n=lite?6:10;
 round(x,y,z,r*.68,r,r*.79,WOOD+0xb4622a,n);
 round(x,y,z+r*.76,r*1.04,r*1.04,r*.17,cord,n);
 round(x,y,z+r*.935,r*.86,r*.86,.004,0x593326,n);
 if(!lite)for(let i=1;i<=3;i++){
  const w=r*(.72+i*.073);
  round(x,y,z+i*r*.19,w,w,r*.066,0xea9e4b,n);
 }
}

function fruit({round},x,y,z,r,col,lite){
 const n=lite?5:7;
 round(x,y,z,r*.55,r,r*.82,col,n);
 round(x,y,z+.82*r,r,r*.54,r*.8,col,n);
 if(!lite)round(x+.018,y,z+r*1.55,.034,.006,.046,0x60952c,5);
}

function grove(part,lift,lite,stage,flowers){
 const {box,round}=part,h=.78+lift;
 for(const k of sides){
  for(const y of [-.284,.125])post(part,.354*k,y,h,lite);
  box(0,k*.205-.08,h-.099,.895,.066,.073,bark);
 }
 // A low leafy arbor, with long folded leaves projected beyond the rail.
 box(0,-.041,h-.05,.85,.562,.121,0x386c31,.64,.4);
 box(0,-.052,h+.116,.94,.045,.035,0x558027);
 const n=lite?4:5;
 for(let i=0;i<n;i++){
  const x=(i+.5)*.946/n-.473,w=.473/n;
  for(const k of sides){
   const y=-.052+k*(.355+(i%2)*.046);
   const colour=[0x8ebb2d,0x6dac2b,0xa8cc3a][i%3];
   const mid=-.052+k*.235;
   const base=[[x-w,-.052,h+.144],[x+w,-.052,h+.144],[x+w,mid,h+.087],[x-w,mid,h+.087]];
   const tip=[base[3],base[2],[x+w*.25,y,h-.026],[x-w*.25,y,h-.026]];
   for(const strip of [base,tip])panel(part,k>0?strip:strip.reverse(),.046,ROOF+colour,0x457a24,0x37672b);
   if(!lite){
    const rib=[[x-.01,-.052,h+.151],[x+.01,-.052,h+.151],[x+.008,mid,h+.094],[x-.008,mid,h+.094]];
    part.quad(...(k>0?rib:rib.reverse()).map(v=>part.point(...v)),0xc8de65);
   }
  }
 }
 // One basket of gathered fruit remains as a landmark. Only the second
 // basket on the original plot follows the village's current crop.
 box(0,.032,.098,.67,.38,.064,wood);
 for(const k of sides){
  box(.26*k,0,0,.065,.25,.102,bark);
  const x=k*.162;
  basket(part,x,.068,.162,.147,lite);
  if(k<0||stage===3){
   for(const j of sides)fruit(part,x+.062*j,.101,.293,.072,k<0?0xffce32:0xf04c35,lite);
   fruit(part,x,.023,.361,.076,k<0?0xffad1d:0xff6040,lite);
  }else if(stage>=0){
   const z=.32+.06*stage;
   round(x,.068,.29,.019,.016,z-.29,0x448d32,5);
   for(const j of sides)round(x+j*.048,.068,z-.03,.057,.019,.07,0xa1cf32,5);
   if(stage===2)fruit(part,x,.068,z,.06,reed,lite);
  }
 }
 // Fruit drying on the outer rail remains visible behind a visiting group.
 for(const k of sides){
  for(const j of sides)fruit(part,k*.398,-.043+j*.069,h-.249,.077,0xf05032,lite);
  fruit(part,k*.398,-.043,h-.33,.074,0xfdb728,lite);
  box(.397*k,-.043,h-.145,.041,.042,.108,wood);
 }
 basket(part,.348,.375,0,.107,lite);
 for(const [i,col] of flowers.entries())for(const k of [-1,0,1]){
  const x=(2*i-1)*.205+k*.071;
  round(x,.326,0,.022,.016,.206,0x45853d,5);
  round(x,.326,.2,.052,.037,.076,col,6);
 }
}

function stories(part,lift,lite,track){
 const {box,round}=part,h=1.13+lift;
 // The ridge sits to the left of the mat. The long side dips, then
 // turns upwards at the outer rail. The audience can see in on three sides.
 const profile=[[-.48,-.39],[-.32,-.319],[-.15,0],[.05,-.218],[.29,-.337],[.48,-.278]];
 for(let i=1;i<profile.length;i++){
  const [x,a]=profile[i-1],[u,b]=profile[i];
  const cloth=(y,v,d,col)=>panel(part,[[x,y,h+a+d],[u,y,h+b+d],[u,v,h+b+d],[x,v,h+a+d]],
   d?.014:.061,CLOTH+col,d?col:0x35396a,0x292848);
  cloth(-.433,.278,0,[0,0x4956a0,0x6274be,0x515fac,0x4858a0,0x6478be][i]);
  cloth(.208,.242,.008,reed);
  if(!lite)cloth(-.401,-.377,.008,cord);
 }
 box(-.15,-.08,h-.054,.068,.83,.091,bark);
 for(const y of [-.363,.245]){
  if(y<0)post(part,-.15,y,h,lite);
  box(0,y,h-.397,.85,.066,.064,wood);
  rafters(part,-.15,y,h+.008,lite);
  for(const k of sides)post(part,.407*k,y,h+(k<0?-.335:-.265),lite);
 }
 // A trail print recalls the storyteller's lesson about animal tracks.
 // The motif follows the plane of the long roof panel.
 const print=(x,y,r)=>{
  const at=(a,b)=>part.point(a,b,h-.218-(a-.05)*.119/.24+.006);
  for(let i=0;i<8;i++){
   const p=j=>at(x+r*Math.cos(j*Math.PI/4),y+r*Math.sin(j*Math.PI/4));
   part.triangle(at(x,y),p(i),p(i+1),reed);
  }
 };
 print(.19,-.061,.069);
 for(const k of [-1,0,1])print(.093+.023*Math.abs(k),-.061+k*.08,.03);
 // Plaited mat continued out into the courtyard, with two low log seats.
 box(0,-.037,0,.878,.714,.092,bark);
 box(0,.389,0,.64,.182,.09,honey);
 box(0,.079,.088,.693,.811,.031,0xffce6d);
 for(const k of sides){
  box(.301*k,.077,.119,.033,.811,.006,0xb45033);
  box(.217*k,-.096,.12,.121,.347,.098,wood,.139,.352);
  box(.217*k,-.096,.218,.137,.35,.022,honey);
 }
 box(0,.424,.119,.67,.026,.006,0xb45033);
 if(!lite){
  for(let i=0;i<7;i++)box(0,.107+.044*i,.12,.562,.015,.005,reed);
  for(let i=-2;i<=2;i++)box(i*.114,.466,.12,.064,.026,.006,wood);
 }
 if(lift)basket(part,.236,-.211,.24,.105,lite);
 if(track)round(.236,-.211,.337,.09,.048,.12,track==='food'?0x8ec739:0x6facf1,6);
}

function ornament(part,kind){
 const {box,round}=part;
 if(kind==='flowers'){
  box(-.318,.424,0,.302,.133,.14,wood);
  for(const i of [-1,0,1])round(-.32+i*.099,.425,.14,.055,.039,.102,i?0xe84946:cord,6);
 }else if(kind==='lantern'||kind==='flag'){
  round(-.41,.42,0,.026,.021,.96,bark,6);
  if(kind==='flag'){
   box(-.278,.42,.726,.253,.027,.203,0xe73829);
   box(-.288,.42,.78,.087,.031,.086,cord);
  }else{
   round(-.41,.42,.695,.054,.078,.09,0xe34b2b);
   round(-.41,.42,.785,.078,.049,.095,cord);
  }
 }
}

export function camp(part,b,v,lite,flowers=[]){
 const lift=(b.level-1)*.126;
 part.round(0,0,.007,.49,.49,0,0x777338,10);
 part.contact(0,0,.008,.49,.49,.42);
 if(b.type==='house')shelter(part,lift,lite);
 if(b.type==='garden')grove(part,lift,lite,b.starter?cropStage(v):3,flowers);
 if(b.type==='school')stories(part,lift,lite,b.track);
 ornament(part,b.ornament);
}
