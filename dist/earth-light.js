// A map-aligned field shared by the entire window. Each texel stores the
// contributions from doors and fire, plus the weighted height of the sources.
// Rebuild with the static mesh, never on a camera turn within the same window.
export function lightField(lights){
 if(!lights.length)return {width:1,height:1,bytes:new Uint8Array(4),uv:[0,0,1,1]};
 const scale=8;
 const xs=lights.map(l=>l[0]),ys=lights.map(l=>l[1]);
 const x0=Math.floor(Math.min(...xs)-2),y0=Math.floor(Math.min(...ys)-2);
 const width=(Math.ceil(Math.max(...xs)+2)-x0)*scale;
 const height=(Math.ceil(Math.max(...ys)+2)-y0)*scale;
 const sums=new Float32Array(width*height*3);
 for(const [x,y,z,fire] of lights){
  const u=(x-x0)*scale-.5,v=(y-y0)*scale-.5,r=(fire?1.93:1.28)*scale;
  for(let j=Math.ceil(v-r);j<=v+r;j++)for(let i=Math.ceil(u-r);i<=u+r;i++){
   const d=((i-u)**2+(j-v)**2)/(r*r);
   if(d>=1)continue;
   const f=(1-d)**2/(1+3*d),k=(j*width+i)*3;
   sums[k+(fire?1:0)]+=f;
   sums[k+2]+=f*z;
  }
 }
 const bytes=new Uint8Array(width*height*4);
 for(let i=0,k=0;i<sums.length;i+=3,k+=4){
  const total=sums[i]+sums[i+1];
  if(!total)continue;
  const weight=255/Math.max(1,total);
  bytes[k]=Math.round(sums[i]*weight);
  bytes[k+1]=Math.round(sums[i+1]*weight);
  bytes[k+2]=Math.round(sums[i+2]*weight/3);
  bytes[k+3]=255;
 }
 return {width,height,bytes,uv:[x0,y0,scale/width,scale/height]};
}

// Bits in green describe the four banks. Blue records diagonal corners.
// The shader can distinguish a bend from an uninterrupted stretch of stream.
export function streamPaint(s,x,y,bridge){
 const dry=(dx,dy)=>+!s.tile(x+dx,y+dy).wet;
 const edges=dry(-1,0)+2*dry(1,0)+4*dry(0,-1)+8*dry(0,1);
 const corners=dry(-1,-1)+2*dry(1,-1)+4*dry(-1,1)+8*dry(1,1);
 const piers=bridge?.type==='bridge'?(bridge.direction==='x'?1:2):0;
 // Preserve tile parity at shared edges. An MSAA sample may interpolate
 // world position just beyond the triangle and wrap to the opposite bank.
 const parity=(x&1)+2*(y&1);
 return (piers<<16)+((edges+16*parity)<<8)+corners;
}

// Preview changes affect the presentation only. Leave the village's natural
// minute-long blend, the active weather and the residents' schedules intact.
export function previewSky(last,weather,preset,now,reduce){
 if(!last||reduce||weather.previous)return {preset,sky:weather};
 const changed=last.preset!==preset;
 const from=changed?last.sky:last.from;
 if(!from)return {preset,sky:weather};
 const start=changed?now:last.start;
 const t=Math.max(0,(now-start)/480);
 if(t>=1)return {preset,sky:weather};
 return {preset,start,from,sky:{...weather,previous:from,blend:t*t*(3-2*t)}};
}
