import {surfacePattern} from './surface-art.js';
import {field,key,noise} from './world.js';

export function streetMap(people,v){
 const ways=new Map();
 function link(a,b){
  if(!a||!b||a[0]===b[0]&&a[1]===b[1])return;
  const k=key(...a);
  if(!ways.has(k))ways.set(k,new Map());
  ways.get(k).set(key(...b),b);
 }
 for(const p of people){
  const cells=p.steps,first=cells[0];
  const entrance=[p.home.x,p.home.y];
  link(first,entrance);link(cells.at(-1),[p.job.x,p.job.y]);
  for(let i=1;i<cells.length;i++){link(cells[i-1],cells[i]);link(cells[i],cells[i-1]);}
 }
 for(const b of Object.values(v.buildings)){
  if(b.type!=='path')continue;
  for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){
   const n=v.buildings[key(b.x+dx,b.y+dy)];
   if(n)link([b.x,b.y],[n.x,n.y]);
  }
 }
 return ways;
}

// Surfaces follow the same x/y and elevation as the game's clickable grid.
const palettes={
 earth:{tops:['#47a975','#62b664','#85c358','#a4c959'],rim:'#bada68',left:'#94714d',right:'#69564c',under:'#e0a663',water:['#138b9e','#18a9b0','#36bfb9'],spark:'#82dcd0'},
 moon:{tops:['#64698f','#8286b3','#adaacf','#cac1db'],rim:'#d3cef0',left:'#807598',right:'#605e84',under:'#a094b4',water:['#4589be','#5596cf','#5ea4d3'],spark:'#aad7ee'},
 mars:{tops:['#a6584c','#c26d4e','#e88d54','#efae70'],rim:'#ffbf77',left:'#b36350',right:'#8f4850',under:'#d88860',water:['#288fab','#2e9db7','#39abbd'],spark:'#9be2df'}
};
const earthSoils={
 valley:['#397e58','#51a459','#84b94d','#adc85a'],plain:['#527e3f','#77a746','#a2bd4d','#c3c259'],
 plateau:['#687e58','#849359','#a5a463','#c3ba75'],coast:['#418875','#62a578','#92b96f','#bec782']
};
function face(c,points,colour){
 c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=colour;c.fill();
}
function diamond(c,x,y,rx,ry,colour){
 face(c,[[x,y-ry],[x+rx,y],[x,y+ry],[x-rx,y]],colour);
}
function groundDetail(c,t,u,p,planet,seed){
 const {sx,sy,x,y,shore}=t;
 for(let i=0;i<4;i++){
  const a=noise(seed+19*i,x,y)-.5,b=noise(seed-31*i-3,x,y)-.5;
  const px=sx+(a-b)*u*.41,py=sy+(a+b)*u*.205;
  diamond(c,px,py,u*(.025+.065*(b+.5)),u*.015,i%2?'#203a4f13':'#ffefb523');
  if(i===1&&a>.05){
   if(planet==='earth'&&!shore){
    for(const [dx,dy,h] of [[-.023,0,.041],[.011,.012,.066],[.029,-.011,.038]]){
     const xx=px+u*dx,yy=py+u*dy;
     face(c,[[xx,yy],[xx+u*.012,yy+u*.006],[xx+u*.012,yy-u*h],[xx,yy-u*h-u*.007]],'#509253');
     if(t.detail>.56&&t.detail<.69)diamond(c,xx+u*.006,yy-u*h,u*.017,u*.01,t.detail>.63?'#ffce71':'#fff1b0');
    }
   }else{
    diamond(c,px,py-u*.009,u*.032,u*.015,p.rim);
   }
  }
 }
}
// Low relief details live in the cached terrain pass, beneath feet and buildings.
function terrainAccent(c,t,u,planet){
 const {sx,sy,detail}=t;
 c.save();c.translate(sx,sy);c.scale(u,u*.50);
 if(planet==='earth'){
  const bloom=detail>.37?'#fff2bd':'#ecc1c4';
  for(let i=0;i<8;i++){
   const angle=i*2.4,r=.075*Math.sqrt(i);
   const x=r*Math.cos(angle),y=r*Math.sin(angle);
   face(c,[[x-.049,y],[x-.024,y-.038],[x+.027,y-.007],[x+.043,y+.012]],'#527e48');
   for(let j=0;j<4;j++){
    const a=j*Math.PI/2;
    diamond(c,x+.019*Math.cos(a),y-.045+.022*Math.sin(a),.017,.024,bloom);
   }
   diamond(c,x,y-.047,.012,.017,'#e7a742');
  }
 }else if(planet==='moon'){
  for(const [x,y,r] of [[-.07,-.02,.17],[.16,.09,.065]]){
   for(const [offset,scale,col] of [[0,1,'#dedcee'],[-.011,.94,'#797799'],[.013,.75,'#9692b5']]){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y+offset,r*scale,r*.76*scale,-.25,0,Math.PI*2);c.fill();
   }
  }
 }else{
  for(let i=0;i<4;i++){
   const y=(i-1.5)*.067,span=.24-.028*Math.abs(i-1);
   c.beginPath();c.moveTo(-span,y+.05);c.quadraticCurveTo(-.03,y-.09,span,y);
   c.quadraticCurveTo(0,y-.043,-span,y+.05);c.fillStyle=i%2?'#f4b777':'#ad664f';c.fill();
  }
 }
 c.restore();
}
function edge(c,start,end,drop,u,p,detail){
 if(drop<=0)return;
 const [x,y]=start,[xx,yy]=end;
 face(c,[start,end,[xx,yy+drop+.55],[x,y+drop+.55]],yy>y?p.left:p.right);
 const band=Math.min(drop,u*.035);
 face(c,[start,end,[xx,yy+band],[x,y+band]],p.rim);
 if(drop<=band||u<47)return;
 const rows=Math.ceil((drop-band)/(u*.075));
 const at=(f,d)=>[x+(xx-x)*f,y+(yy-y)*f+d];
 for(let row=0;row<rows;row++){
  const d=band+(drop-band)*row/rows;
  const bottom=band+(drop-band)*(row+1)/rows;
  const offset=(detail+row*.5)%1;
  for(let i=-1;i<5;i++){
   const l=Math.max(0,(i+offset)/5),r=Math.min(1,(i+1+offset)/5);
   if(r<=l)continue;
   const tone=noise(Math.floor(detail*1000),row,i);
   face(c,[at(l,d),at(r,d),at(r,bottom),at(l,bottom)],tone>.6?'#ffda962d':'#20214430');
   const bevel=Math.min(u*.009,(bottom-d)*.28);
   face(c,[at(l,d),at(r,d),at(r,d+bevel),at(l,d+bevel)],'#ffe4ae45');
   face(c,[at(l,bottom-bevel),at(r,bottom-bevel),at(r,bottom),at(l,bottom)],'#171b3944');
  }
 }
}
function streetLayer(scene,c){
 const palette=[['#af794a','#edbc79','#ffe0aa'],['#964f42','#c78562','#efd39d'],['#526472','#89999c','#dfdfa9'],['#344e75','#597c96','#72f2e2']][scene.era??0];
 const u=scene.unit(),seen=new Set();
 const stones={earth:['#d6b388','#edd1a4'],moon:['#a9a4bf','#d6d2df'],mars:['#d68e68','#eeb589']}[scene.v.planet];
 c.lineJoin='bevel';c.lineCap='butt';
 for(const t of scene.visible){
  const id=key(t.x,t.y),ways=scene.streets.get(id),b=scene.v.buildings[id];
  if(b?.type==='bridge')continue;
  if(b?.type==='path')diamond(c,t.sx,t.sy,u*.31,u*.155,palette[1]);
  for(const [dest,[nx,ny]] of ways||[]){
   if(seen.has(dest+'/'+id))continue;
   seen.add(id+'/'+dest);
   const [ex,ey]=scene.worldToScreen(nx,ny),reach=scene.streets.has(dest)?1:.81;
   const dx=(ex-t.sx)*reach,dy=(ey-t.sy)*reach;
   for(const [width,col] of [[.154,palette[0]],[.131,palette[1]]]){
    c.beginPath();c.moveTo(t.sx,t.sy);c.lineTo(t.sx+dx,t.sy+dy);c.lineWidth=u*width;c.strokeStyle=col;c.stroke();
   }
   const length=Math.hypot(dx,dy);
   if(length && u>42){
    c.save();c.translate(t.sx,t.sy);c.rotate(Math.atan2(dy,dx));
    const step=length/4;
    for(let row=0;row<2;row++){
     const top=(row-1)*u*.062;
     for(let i=-row;i<4;i++){
      const from=Math.max(0,(i+row*.5)*step)+u*.004;
      const to=Math.min(length,(i+1+row*.5)*step)-u*.004;
      if(to<=from)continue;
      const bevel=Math.min((to-from)*.2,u*.012),bottom=top+u*.057;
      face(c,[[from,top+bevel],[from+bevel,top],[to,top],[to,bottom-bevel],[to-bevel,bottom],[from,bottom]],
       scene.era<2?stones[(i+row+4)%2]:palette[1]);
      c.fillStyle=palette[2];c.fillRect(from+bevel,top,to-from-bevel,u*.005);
     }
    }
    c.restore();
   }
  }
 }
}
export function paintGround(scene,c,overlap){
 const {v,visible}=scene,u=scene.unit(),p=palettes[v.planet],rx=u*.5,ry=u*.25;
 const landInk=surfacePattern(scene,c,v.planet),sandInk=surfacePattern(scene,c,'sand'),waterInk=surfacePattern(scene,c,'water');
 const soils=v.planet==='earth'?earthSoils[v.terrain]:p.tops;
 const ramp=Array.from({length:48},(_,i)=>{
  const pos=i/47*3,lo=Math.floor(pos),hi=Math.min(3,lo+1);
  const rgb=[1,3,5].map(k=>{
   const a=parseInt(soils[lo].slice(k,k+2),16),b=parseInt(soils[hi].slice(k,k+2),16);
   return Math.round(a+(b-a)*(pos-lo));
  });
  return 'rgb('+rgb.join(',')+')';
 });
 const water=new Path2D(),full=new Path2D(),frontBanks=new Path2D();
 full.rect(-scene.pad,-scene.pad,scene.width+scene.pad*2+2,scene.height+scene.pad*2+2);
 c.fillStyle=p.tops[1];c.fill(full);
 for(const t of visible){
  const {x,y,sx,sy,height,detail,shore,wet}=t;
  // Clip geometry must cover the whole water layer, even for reused pixels.
  const cached=overlap&&sx-rx-2>=overlap.left&&sx+rx+2<=overlap.right&&
   sy-ry-2>=overlap.top&&sy+ry+height*u*.2+u*.05+2<=overlap.bottom;
  if(wet){
   const surface=[[sx,sy-ry],[sx+rx,sy],[sx,sy+ry],[sx-rx,sy]];
   water.moveTo(...surface[0]);for(const pt of surface.slice(1))water.lineTo(...pt);water.closePath();
   if(cached)continue;
   const coast=[[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>!scene.tile(x+dx,y+dy).wet);
   diamond(c,sx,sy,rx+.55,ry+.4,p.water[coast.some(Boolean)?1:0]);
   coast.forEach((land,i)=>{
    if(!land)return;
    const a=surface[i],b=surface[(i+1)%4];
    const inner=([xx,yy],f)=>[sx+(xx-sx)*f,sy+(yy-sy)*f];
    face(c,[a,b,inner(b,.74),inner(a,.74)],p.water[2]);
    face(c,[a,b,inner(b,.93),inner(a,.93)],'#b6f1cd93');
   });

   if(v.planet==='earth'){
    // Break up the river into sky-lit facets and darker bands below the banks.
    const eddy=noise(v.seed+31,x,y);
    const wash=c.createLinearGradient(sx-rx,sy-ry,sx+rx,sy+ry);
    wash.addColorStop(0,coast.some(Boolean)?'#164d635c':'#14556b66');
    wash.addColorStop(1,eddy>.55?'#70ded05c':'#54c4b73d');
    diamond(c,sx,sy,rx,ry,wash);
    for(let i=0;i<4;i++){
     const offset=noise(v.seed+41+i,x,y)-.5,xx=sx+offset*u*.42,yy=sy+(i-1.5)*u*.055;
     diamond(c,xx,yy,u*(.035+eddy*.055),u*.008,coast.some(Boolean)&&i===2?'#ffe599ad':'#9fe2d655');
    }
   }
   if(waterInk)diamond(c,sx,sy,rx,ry,waterInk);
   if(detail>.32)diamond(c,sx+(.5-detail)*u*.24,sy,u*.095,u*.012,p.spark);
   continue;
  }
  const left=[sx-rx,sy],near=[sx,sy+ry],right=[sx+rx,sy];
  // Elevated cells behind water can project over its upper surface. Record
  // only dry silhouettes that actually lie in front of a previously drawn wet cell.
  if(height>0){
   const reach=Math.ceil(height*.8)+1;
   let nearWater=false;
   for(let dx=0;dx<=reach&&!nearWater;dx++)for(let dy=0;dy<=reach&&!nearWater;dy++){
    if(dx+dy&&Math.abs(dx-dy)<=1&&scene.tile(x-dx,y-dy).wet)nearWater=true;
   }
   if(nearWater){
    frontBanks.moveTo(...left);frontBanks.lineTo(sx,sy-ry);frontBanks.lineTo(...right);
    frontBanks.lineTo(...near);frontBanks.closePath();
   }
  }
  if(cached)continue;
  const neighbours=[scene.tile(x,y+1),scene.tile(x+1,y)];
  const sides=[[left,near],[near,right]];
  for(let i=0;i<2;i++){
   const n=neighbours[i],drop=(height-n.height)*u*.20+(n.wet?u*.042:0);
   edge(c,...sides[i],drop,u,p,detail);
  }
  const region=field(v.seed+107,x,y,6);
  const shade=Math.min(47,Math.floor((.66*region+.25*field(v.seed-31,x,y,2.8)+.09*detail)*48));
  diamond(c,sx,sy,rx+.48,ry+.28,shore?'#dbb772':ramp[shade]);
  const grain=shore?sandInk:landInk;
  if(grain)diamond(c,sx,sy,rx,ry,grain);
  if(!v.buildings[key(x,y)]){
   groundDetail(c,t,u,p,v.planet,v.seed);
   if(!shore&&!t.vegetation&&detail>.29&&detail<.46&&!scene.streets.has(key(x,y))){
    terrainAccent(c,t,u,v.planet);
   }
  }
  const top=[sx,sy-ry];
  for(const [dx,dy,outer] of [[-1,0,left],[0,-1,right]]){
   const rise=scene.tile(x+dx,y+dy).height-height;
   if(rise>0){
    const length=Math.min(.35,rise*.12);
    face(c,[top,outer,[outer[0]+(sx-outer[0])*length,outer[1]+ry*length],[top[0],top[1]+ry*length]],'#27374729');
   }
  }

 }
 scene.waterClip=water;
 // The outer contour lets the ripple pass clip away raised land.
 const outside=new Path2D(full);outside.addPath(frontBanks);scene.raisedBanks=[outside];
 streetLayer(scene,c);
 const r=v.radius+.5;c.save();c.beginPath();
 for(const [i,[x,y]] of [[-r,-r],[r,-r],[r,r],[-r,r]].entries()){
  const at=scene.project(x,y);if(i)c.lineTo(...at);else c.moveTo(...at);
 }
 c.closePath();c.setLineDash([u*.065,u*.085]);c.strokeStyle='#fff2ba92';c.lineWidth=1.3;c.stroke();c.restore();
}
