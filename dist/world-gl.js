// Two passes share the same moving meshes. The first stores height as seen
// from the sun. The second samples that texture in the village camera.
const vertex=`
 attribute vec3 position,paint;
 attribute float plot;
 uniform vec4 right,down;
 uniform vec3 nearAxis;
 uniform vec2 size,center,sun;
 uniform float reach,clock,selected,tracked;
 uniform bool casting;
 varying vec3 colour,world,shadow;
 varying float material;
 void main(){
  material=floor(paint.r/256.);
  colour=vec3(mod(paint.r,256.),paint.gb)/255.;
  if(selected==plot)colour+=vec3(.11,.075,.015);
  world=position;
  if(material==3.)world.x+=.019*sin(2.*clock+position.y*3.+position.z);
  if(material==1.)world.z+=.014*sin(clock*2.+world.x*2.+world.y);
  vec2 xy=world.xy-center;
  shadow=vec3((xy+world.z*sun)/reach,world.z/12.);
  if(casting)gl_Position=vec4(shadow.xy,-shadow.z,1.);
  else{
   vec4 p=vec4(world,1.);
   vec2 ndc=vec2(dot(p,right),dot(p,down))*2./size-1.;
   gl_Position=vec4(ndc.x,-ndc.y,-dot(vec3(xy,world.z),nearAxis)/(reach+10.),1.);
   // Preserve the subject's own depth while following through doorways.
   if(plot==tracked){
    gl_Position.z=gl_Position.z*.08-.88;
    colour+=vec3(.15,.11,.04);
   }
  }
 }`;
const fragment=`
 #extension GL_OES_standard_derivatives : enable
 precision highp float;
 varying vec3 colour,world,shadow;
 varying float material;
 uniform bool casting;
 uniform vec2 sun;
 uniform float clock,night,strength,range,texel;
 uniform sampler2D heights;
 uniform vec2 lamps[6];
 float shade(vec2 p){
  vec2 packedHeight=texture2D(heights,p).rg;
  return step(shadow.z+.002,dot(packedHeight,vec2(1.,1./255.)));
 }
 void main(){
  if(casting){
   float h=max(0.,shadow.z)*255.;
   gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);
   return;
  }
  vec3 n=-normalize(cross(dFdx(world),dFdy(world)));
  vec3 light=normalize(vec3(-sun,1.));
  float exposure=max(0.,dot(n,light));
  vec2 uv=shadow.xy*.5+.5;
  vec2 o=vec2(texel*.48,texel*.48);
  float cover=(shade(uv+o)+shade(uv-o)+shade(uv+vec2(o.x,-o.y))+shade(uv+vec2(-o.x,o.y)))*.25;
  vec3 rgb=colour;
  if(material==4.){
   // Continuous meadow patches, anchored to the map instead of the camera.
   vec2 p=world.xy;
   float patch=sin(2.7*p.x+sin(3.7*p.y))+sin(2.3*p.y+sin(4.2*p.x));
   float blades=sin(26.*p.x+sin(19.*p.y))*sin(31.*p.y+3.*p.x);
   rgb+=vec3(.046,.029,.009)*patch+vec3(.011,.011,.004)*blades;
  }
  if(material==1.){
   float waves=sin(15.*world.x+clock*1.4+sin(6.*world.y))+sin(21.*world.y-clock);
   rgb+=vec3(.42,.30,.21)*smoothstep(1.28,2.,waves);
   rgb+=.04*sin(world.x*2.3+world.y*3.+clock);
  }
  vec3 lit=rgb*(.75+.37*exposure+.074*n.z)*(1.-cover*strength);
  lit+=vec3(.008,.014,.036)*(1.-exposure);
  if(night>.01){
   float glow=0.;
   for(int i=0;i<6;i++){
    vec2 delta=world.xy-lamps[i];
    glow+=max(0.,1.-dot(delta,delta)*.53)*.35;
   }
   lit=mix(lit,lit*vec3(.55,.65,.87)+glow*vec3(.99,.53,.16),night);
  }
  if(material==2.)lit=mix(rgb*1.03,vec3(1.,.84,.42),night);
  if(max(abs(world.x),abs(world.y))>range+.5)lit=mix(lit,vec3(.28,.42,.46),.43);
  gl_FragColor=vec4(lit,1.);
 }`;

export function createWorldGL(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'low-power'});
 if(!gl)return null;
 const lose=()=>gl.getExtension('WEBGL_lose_context')?.loseContext();
 if(!gl.getExtension('OES_standard_derivatives')||!gl.getContextAttributes()?.depth){lose();return null;}
 const program=gl.createProgram();
 for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const sh=gl.createShader(type);
  gl.shaderSource(sh,source);gl.compileShader(sh);gl.attachShader(program,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){lose();return null;}
 gl.useProgram(program);
 const uniform=name=>gl.getUniformLocation(program,name);
 const loc=Object.fromEntries('right down nearAxis size center sun reach clock selected tracked casting night strength range texel lamps[0]'.split(' ').map(k=>[k,uniform(k)]));
 const attributes=[['position',3,0],['paint',3,3],['plot',1,6]].map(([name,n,offset])=>{
  const key=gl.getAttribLocation(program,name);
  gl.enableVertexAttribArray(key);
  return {key,n,offset};
 });
 const shadow=gl.createFramebuffer(),texture=gl.createTexture(),depth=gl.createRenderbuffer();
 const side=canvas.classList.contains('room-scene')?512:1024;
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadow);
 gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,side,side,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,side,side);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){lose();return null;}
 const terrain=gl.createBuffer(),actors=gl.createBuffer();
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);
 gl.uniform1f(loc.texel,1/side);
 let uploaded;
 function paint(buffer,mesh,selected,tracked=-1){
  if(!mesh?.used)return;
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const {key,n,offset} of attributes)gl.vertexAttribPointer(key,n,gl.FLOAT,false,28,offset*4);
  gl.uniform1f(loc.selected,selected);gl.uniform1f(loc.tracked,tracked);
  gl.drawArrays(gl.TRIANGLES,0,mesh.used/7);
 }
 function render(fixed,moving,view,lighting,selected=-1){
  if(gl.isContextLost())return false;
  const {width,height,right,down,near,center,span}=view;
  if(uploaded!==fixed){
   gl.bindBuffer(gl.ARRAY_BUFFER,terrain);gl.bufferData(gl.ARRAY_BUFFER,fixed.vertices,gl.STATIC_DRAW);
   uploaded=fixed;
  }
  if(moving?.used){
   gl.bindBuffer(gl.ARRAY_BUFFER,actors);gl.bufferData(gl.ARRAY_BUFFER,moving.vertices,gl.STREAM_DRAW);
  }
  gl.uniform4fv(loc.right,right);gl.uniform4fv(loc.down,down);gl.uniform3fv(loc.nearAxis,near);
  gl.uniform2f(loc.size,width,height);gl.uniform2fv(loc.center,center);gl.uniform1f(loc.reach,span);
  gl.uniform2fv(loc.sun,lighting.sun);gl.uniform1f(loc.strength,lighting.shadow);
  gl.uniform1f(loc.clock,lighting.time);gl.uniform1f(loc.night,lighting.night);
  gl.uniform1f(loc.range,lighting.range);
  gl.uniform2fv(loc['lamps[0]'],lighting.lamps);
  for(const cast of [true,false]){
   gl.bindTexture(gl.TEXTURE_2D,cast?null:texture);
   gl.bindFramebuffer(gl.FRAMEBUFFER,cast?shadow:null);
   gl.viewport(0,0,cast?side:canvas.width,cast?side:canvas.height);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.frontFace(cast?gl.CCW:gl.CW);
   gl.uniform1i(loc.casting,cast?1:0);
   paint(terrain,fixed,selected);paint(actors,moving,-1,moving?.tiles.findIndex(o=>o.tracked));
  }
  return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR;
 }
 function dispose(){
  gl.deleteBuffer(terrain);gl.deleteBuffer(actors);gl.deleteProgram(program);
  gl.deleteTexture(texture);gl.deleteFramebuffer(shadow);gl.deleteRenderbuffer(depth);lose();
 }
 return {render,dispose};
}
