// Right-handed map coordinates. Each flat face keeps the same plot id as the
// tabletop, so selecting a ridge or a hand uses the same depth test as a tile.
export const WATER=0x1000000,LAMP=0x2000000,LEAF=0x3000000,GRASS=0x4000000;
export const SKIN=0x5000000,WOOD=0x6000000,CLOTH=0x7000000,SOIL=0x8000000,ROOF=0x9000000;
export const rgb=hex=>parseInt(hex.slice(1),16);
export const rise=.2/Math.sqrt(.375);
export function mapCamera(s){
 const angle=Math.PI/4+s.yaw,c=Math.cos(angle),a=Math.sin(angle),u=s.unit()/Math.SQRT2;
 const row=(x,y,z,bias)=>[u*x,u*y,u*z,bias-u*(s.cx*x+s.cy*y)];
 return {width:s.width,height:s.height,right:row(c,-a,0,s.width*.49),
  down:row(a*.5,c*.5,-Math.sqrt(.75),s.height*.49),near:[a*Math.sqrt(.75),c*Math.sqrt(.75),.5],
  center:[s.cx,s.cy],span:Math.hypot(s.width/2,s.height)/u+5};
}
export function offset(s,px,py){
 const u=s.unit(),x=(px-s.width*.49)/u,y=2*(py-s.height*.49)/u;
 return turnOffset(s.yaw||0,x+y,y-x);
}
export function turnOffset(yaw,x,y){
 const c=Math.cos(yaw),a=Math.sin(yaw);
 return [c*x+a*y,c*y-a*x];
}

// RGB values occupy the low 24 bits. The upper byte selects a shader material.
export class Mesh{
 constructor(size=8192){
  this.buffer=new Float32Array(size);
  this.reset();
 }
 reset(){this.used=0;this.tiles=[];this.contacts=[];return this;}
 get vertices(){return this.buffer.subarray(0,this.used);}
 // Copy an unchanged plot from the preceding window. Its index can
 // change even when all positions and colours stay the same.
 appendPlot(source,start,end,id){
  const limit=this.used+end-start;
  if(limit>this.buffer.length){
   const next=new Float32Array(Math.max(limit,this.buffer.length*2));
   next.set(this.buffer);this.buffer=next;
  }
  this.buffer.set(source.buffer.subarray(start,end),this.used);
  for(let i=this.used+6;i<limit;i+=7)this.buffer[i]=id;
  this.used=limit;
 }
 part(item,x,y,z,angle=0,scale=1){
  const id=this.tiles.push(item)-1,c=Math.cos(angle)*scale,s=Math.sin(angle)*scale;
  const point=(u,v,w)=>[x+u*c-v*s,y+u*s+v*c,z+w*scale];
  const triangle=(a,b,d,col)=>{
   if(this.used+21>this.buffer.length){
    const next=new Float32Array(this.buffer.length*2);
    next.set(this.buffer);this.buffer=next;
   }
   const r=col>>>16,g=col>>8&255,blue=col&255,out=this.buffer;
   let k=this.used;
   for(const p of [a,b,d]){
    out[k++]=p[0];out[k++]=p[1];out[k++]=p[2];
    out[k++]=r;out[k++]=g;out[k++]=blue;out[k++]=id;
   }
   this.used=k;
  };
  function quad(a,b,d,e,col){triangle(a,b,d,col);triangle(a,d,e,col);}
  function solid(bottom,top,col){
   for(let i=0;i<top.length;i++){
    const j=(i+1)%top.length;
    if(bottom)quad(bottom[i],bottom[j],top[j],top[i],col);
    if(i>0&&j)triangle(top[0],top[i],top[j],col);
   }
  }
  // The last argument pivots limbs and tools about the upper joint.
  function box(u,v,h,w,d,l,col,cap=w,end=d,swing=0){
   const dy=l*Math.sin(swing),dz=l*(1-Math.cos(swing));
   const ring=(a,b,t,q)=>[point(u-a,q-b,t),point(u+a,q-b,t),point(u+a,q+b,t),point(u-a,q+b,t)];
   solid(l?ring(w/2,d/2,h+dz,v+dy):null,ring(cap/2,end/2,h+l,v),col);
  }
  function round(u,v,h,r,t,l,col,n=8){
   const ring=(radius,level)=>Array.from({length:n},(_,i)=>{
    const a=i*Math.PI*2/n;
    return point(u+radius*Math.cos(a),v+radius*Math.sin(a),level);
   });
   solid(l?ring(r,h):null,ring(t,h+l),col);
  }
  // Soft occlusion on a supporting surface. Keep it out of picking and
  // the sun pass. Each vertex carries local disc coordinates and opacity.
  const contact=(u,v,h,a,b,opacity)=>{
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[1,1],[-1,1],[-1,-1]])
    this.contacts.push(...point(u+i*a,v+j*b,h),i,j,opacity,-1);
  };
  return {box,round,point,quad,triangle,contact,id};
 }
}
