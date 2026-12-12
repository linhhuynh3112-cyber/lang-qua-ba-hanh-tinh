// Orthographic camera rows in drawing-buffer pixels. The two backends and
// the pointer test use the same axes, zoom anchor and nearest-triangle rule.
export function camera(width,height,{yaw,pitch,zoom},tile){
 const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.sin(pitch),b=Math.cos(pitch);
 // Leave headroom for tall plots on the back edge when looking down.
 const unit=Math.min(width/16.1,height/Math.max(13.8,16*a+5.6*b))*zoom;
 const follow=Math.min(1,(zoom-1)*1.5);
 const x=tile.i*follow,y=tile.j*follow,z=.38+(tile.top*.5+tile.z*.5-.38)*follow;
 const row=(u,v,w,offset)=>[u*unit,v*unit,w*unit,offset-unit*(u*x+v*y+w*z)];
 return {width,height,right:row(c,-s,0,width/2),down:row(a*s,a*c,-b,height/2),near:[s*b,c*b,a]};
}
export const project=(row,x,y,z)=>row[0]*x+row[1]*y+row[2]*z+(row[3]??0);

const vertex=`
 attribute vec3 position, paint;
 attribute float plot;
 uniform float selected;
 uniform vec2 size;
 uniform vec4 right, down;
 uniform vec3 nearAxis;
 varying vec3 colour;
 void main(){
  vec4 p=vec4(position,1.);
  vec2 ndc=vec2(dot(p,right),dot(p,down))*2./size-1.;
  gl_Position=vec4(ndc.x,-ndc.y,-dot(position,nearAxis)/16.,1.);
  colour=(paint+(plot==selected?vec3(36.,18.,0.):vec3(0.)))/255.;
 }`;
const fragment=`
 precision mediump float;
 varying vec3 colour;
 void main(){gl_FragColor=vec4(colour,1.);}`;

export function webglModel(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',depth:true});
 if(!gl)return null;
 const program=gl.createProgram(),buffer=gl.createBuffer();
 function dispose(){
  gl.deleteBuffer(buffer);gl.deleteProgram(program);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
 }
 function shader(type,source){
  const sh=gl.createShader(type);
  gl.shaderSource(sh,source);gl.compileShader(sh);
  gl.attachShader(program,sh);gl.deleteShader(sh);
 }
 shader(gl.VERTEX_SHADER,vertex);shader(gl.FRAGMENT_SHADER,fragment);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)||!gl.getContextAttributes()?.depth){
  dispose();return null;
 }
 gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(const [name,n,offset] of [['position',3,0],['paint',3,3],['plot',1,6]]){
  const attr=gl.getAttribLocation(program,name);
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,n,gl.FLOAT,false,28,offset*4);
 }
 const uniform=name=>gl.getUniformLocation(program,name);
 const uniforms=['right','down','nearAxis','size','selected'].map(uniform);
 gl.enable(gl.DEPTH_TEST);
 // Positive projected area is clockwise after flipping the vertical axis.
 gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);
 let uploaded;
 return {
  draw(vertices,{width,height,right,down,near},selected){
   if(uploaded!==vertices){
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    uploaded=vertices;
   }
   gl.viewport(0,0,width,height);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform4fv(uniforms[0],right);gl.uniform4fv(uniforms[1],down);gl.uniform3fv(uniforms[2],near);
   gl.uniform2f(uniforms[3],width,height);gl.uniform1f(uniforms[4],selected);
   gl.drawArrays(gl.TRIANGLES,0,vertices.length/7);
   return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR;
  },dispose
 };
}

// Canvas 2D has no depth buffer. Rasterize flat faces directly into ImageData.
// For a tap only test one point, without a GPU readback or a full hit bitmap.
function raster(v,{width,height,right,down,near},px,py,output,selected,ray){
 const pixels=output?.image.data,depth=output?.depth;
 let hit=-1,closest=ray?.depth??-Infinity;
 for(let k=0;k<v.length;k+=21){
  const ax=project(right,v[k],v[k+1],v[k+2]),ay=project(down,v[k],v[k+1],v[k+2]);
  const bx=project(right,v[k+7],v[k+8],v[k+9]),by=project(down,v[k+7],v[k+8],v[k+9]);
  const cx=project(right,v[k+14],v[k+15],v[k+16]),cy=project(down,v[k+14],v[k+15],v[k+16]);
  const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)-.5));
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy)-.5));
  if(x1<x0||y1<y0||!output&&(px<x0||px>x1||py<y0||py>y1))continue;
  const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
  if(area<1e-7)continue;
  const az=project(near,v[k],v[k+1],v[k+2]);
  const dzB=project(near,v[k+7],v[k+8],v[k+9])-az,dzC=project(near,v[k+14],v[k+15],v[k+16])-az;
  const id=v[k+6],lit=id===selected;
  for(let y=output?y0:py;y<=(output?y1:py);y++){
   const dy=y+.5-ay;
   for(let x=output?x0:px;x<=(output?x1:px);x++){
    const dx=x+.5-ax;
    const u=(dx*(cy-ay)-dy*(cx-ax))/area,t=(dy*(bx-ax)-dx*(by-ay))/area;
    if(u< -1e-8||t< -1e-8||u+t>1.00000001)continue;
    const z=az+u*dzB+t*dzC;
    if(!output){
     if(z>closest){hit=id;closest=z;}
     continue;
    }
    const p=y*width+x;
    if(depth[p]>=z)continue;
    depth[p]=z;
    pixels[p*4]=v[k+3]+(lit?36:0);pixels[p*4+1]=v[k+4]+(lit?18:0);
    pixels[p*4+2]=v[k+5];pixels[p*4+3]=255;
   }
  }
 }
 if(ray)ray.depth=closest;
 return hit;
}
export function plotAt(mesh,view,x,y,ray){
 return mesh.tiles[raster(mesh.vertices,view,Math.floor(x),Math.floor(y),null,null,ray)];
}
export function canvasModel(canvas){
 const ctx=canvas.getContext('2d');
 let output;
 return {
  draw(vertices,view,selected){
   const {width,height}=view;
   if(output?.image.width!==width||output.image.height!==height)
    output={image:ctx.createImageData(width,height),depth:new Float32Array(width*height)};
   output.depth.fill(-Infinity);
   output.image.data.fill(0);
   raster(vertices,view,0,0,output,selected);
   ctx.putImageData(output.image,0,0);
   return true;
  },dispose(){output=null;}
 };
}
