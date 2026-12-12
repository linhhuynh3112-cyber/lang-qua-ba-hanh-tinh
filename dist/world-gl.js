import {lightField} from './earth-light.js';

// Two passes share the same moving meshes. The first stores height as seen
// from the sun. The second samples that texture in the village camera.
const vertex=`
 attribute vec3 position,paint;
 attribute float plot;
 uniform vec4 right,down;
 uniform vec3 nearAxis;
 uniform vec2 size,center,sun,shadowOrigin;
 uniform float reach,clock,selected,tracked;
 uniform bool casting,earth,contactPass;
 varying vec3 colour,world,shadow;
 varying float material,highlight;
 void main(){
  material=floor(paint.r/256.);
  colour=vec3(mod(paint.r,256.),paint.gb)/255.;
  highlight=selected==plot?1.:0.;
  if(contactPass)colour=paint;
  world=position;
  if(material==3.)world.x+=.019*sin(2.*clock+position.y*3.+position.z);
  if(!earth&&material==1.)world.z+=.014*sin(clock*2.+world.x*2.+world.y);
  vec2 xy=world.xy-center;
  shadow=vec3((world.xy-shadowOrigin+world.z*sun)/reach,(world.z+1.)/12.);
  if(casting)gl_Position=vec4(shadow.xy,-shadow.z,1.);
  else{
   vec4 p=vec4(world,1.);
   vec2 ndc=vec2(dot(p,right),dot(p,down))*2./size-1.;
   gl_Position=vec4(ndc.x,-ndc.y,-dot(vec3(xy,world.z),nearAxis)/(reach+10.),1.);
   // Preserve the subject's own depth while following through doorways.
   if(!contactPass&&plot==tracked){
    gl_Position.z=gl_Position.z*.08-.88;
    colour+=vec3(.15,.11,.04);
   }
  }
 }`;
const fragment=`
 #extension GL_OES_standard_derivatives : enable
 precision highp float;
 varying vec3 colour,world,shadow;
 varying float material,highlight;
 uniform bool casting,earth,contactPass;
 uniform vec2 sun;
 uniform float clock,night,strength,range,texel;
 uniform sampler2D heights,lightMap;
 uniform vec4 lightUV;
 uniform float detail;
 uniform vec2 lamps[6];
 float shade(vec2 p){
  vec2 packedHeight=texture2D(heights,p).rg;
  return step(shadow.z+.002,dot(packedHeight,vec2(1.,1./255.)));
 }
 float bitAt(float value,float mask){return mod(floor(value/mask),2.);}
 vec3 stream(vec3 code){
  vec3 data=floor(code*255.+.5);
  vec2 parity=vec2(bitAt(data.g,16.),bitAt(data.g,32.));
  vec2 p=mod(world.xy-parity+1.,2.)-1.,d=.5-abs(p);
  float x=p.x<0.?1.:2.,y=p.y<0.?1.:4.;
  float shore=min(d.x+1.-bitAt(data.g,x),d.y+1.-bitAt(data.g,p.y<0.?4.:8.));
  shore=min(shore,length(d)+1.-bitAt(data.b,x*y));
  vec2 q=world.xy;
  float bend=sin(q.y*6.+q.x*2.-clock*.85);
  float ripple=sin(q.x*7.+q.y*3.+clock*.6)+bend*.64;
  shore+=.012*ripple;
  vec3 water=mix(vec3(.032,.505,.54),vec3(.38,.813,.676),1.-smoothstep(.0,.37,shore));
  water+=vec3(.036,.07,.052)*ripple;
  water+=vec3(.28,.26,.19)*(1.-smoothstep(.0,.045,shore));
  if(detail>0.){
   float foam=sin(q.x*26.+bend*1.7+clock*1.1);
   float glitter=smoothstep(.77,1.,foam)*smoothstep(.96,1.55,ripple);
   water+=vec3(.41,.32,.26)*glitter*detail;
   if(data.r>0.){
    vec2 pier=abs(data.r==1.?p:p.yx)-vec2(.29,.3);
    float r=length(pier);
    water+=vec3(.47,.31,.26)*detail*smoothstep(.57,1.,sin(r*57.-clock*3.))*(1.-smoothstep(.06,.2,r));
   }
  }
  return water;
 }
 vec3 daylight(vec3 n,float exposure,float cover){
  // The angle of the sun changes with the village clock, not camera yaw.
  float dusk=clamp((sun.y-sun.x)*.65,0.,1.);
  vec3 warm=mix(vec3(1.,.962,.84),vec3(1.27,.74,.41),dusk);
  float shade=cover*strength;
  vec3 sky=vec3(.59,.67,.78)+.078*n.z;
  vec3 key=warm*(.13+.38*exposure);
  return sky*(1.-.52*shade)+key*(1.-2.2*shade);
 }
 vec3 village(vec3 rgb,vec3 n,float exposure,float cover){
  float dark=night*night;
  float sunlit=exposure*(1.-cover);
  vec3 light=daylight(n,exposure,cover);
  vec3 moon=vec3(.298,.396,.71)+vec3(.14,.19,.26)*sunlit+.04*n.z;
  vec3 lit=rgb*mix(light,moon,dark);
  // Warm bounce under the brim and on hands, without washing out the eyes.
  if(material==5.){
   vec3 fill=mix(vec3(.96,.88,.82),vec3(.86,.81,.84),dark);
   float bounce=.92+.12*dot(n,normalize(vec3(.84,.36,.44)));
   lit=rgb*max(mix(light,moon,dark),fill*bounce);
  }
  if(material==8.)lit+=dark*vec3(.196,.167,.112);
  if(material==7.)lit+=dark*rgb*vec3(.19,.18,.13);
  if(material==6.)lit+=dark*rgb*vec3(.18,.15,.11);
  if(material==3.)lit+=rgb*vec3(.16,.095,.02)*sunlit;
  if(material==1.)lit+=vec3(.05,.18,.19)*dark;
  if(night>0.){
   vec3 field=texture2D(lightMap,(world.xy-lightUV.xy)*lightUV.zw).rgb;
   float height=field.b*3./max(.01,field.r+field.g);
   float dz=world.z-height;
   float falloff=1.-smoothstep(.25,.69,abs(dz));
   // Light below the roof cannot illuminate its upper face.
   falloff*=1.-max(n.z,0.)*smoothstep(0.,.16,dz);
   if(material==9.||(material==7.&&n.z>.5))falloff=0.;
   float pulse=1.+detail*(.032*sin(clock*4.)+.018*sin(clock*7.));
   float glow=night*falloff*(.64*field.r+1.53*field.g*pulse);
   lit+=vec3(1.,.49,.125)*(.19+rgb*.81)*glow;
  }
  return lit;
 }
 void main(){
  if(contactPass){
   float a=colour.z*(1.-smoothstep(.03,1.,dot(colour.xy,colour.xy)));
   gl_FragColor=vec4(1.-vec3(.95,.89,.76)*a,1.);
   return;
  }
  if(casting){
   float h=max(0.,shadow.z)*255.;
   gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);
   return;
  }
  vec3 n=-normalize(cross(dFdx(world),dFdy(world)));
  vec3 light=normalize(vec3(-sun,1.));
  float exposure=max(0.,dot(n,light));
  vec2 uv=shadow.xy*.5+.5;
  // Interpolate comparisons instead of averaging heights across a silhouette.
  vec2 f=fract(uv/texel-.5),base=uv-f*texel;
  float cover=mix(mix(shade(base),shade(base+vec2(texel,0.)),f.x),
                  mix(shade(base+vec2(0.,texel)),shade(base+vec2(texel)),f.x),f.y);
  vec3 rgb=colour;
  if(material==4.){
   // Continuous meadow patches, anchored to the map instead of the camera.
   vec2 p=world.xy;
   float patch=sin(2.7*p.x+sin(3.7*p.y))+sin(2.3*p.y+sin(4.2*p.x));
   float blades=sin(26.*p.x+sin(19.*p.y))*sin(31.*p.y+3.*p.x);
   rgb+=vec3(.046,.029,.009)*patch+vec3(.011,.011,.004)*blades;
  }
  if(earth&&material==1.)rgb=stream(colour);
  else if(material==1.){
   float waves=sin(15.*world.x+clock*1.4+sin(6.*world.y))+sin(21.*world.y-clock);
   rgb+=vec3(.42,.30,.21)*smoothstep(1.28,2.,waves);
   rgb+=.04*sin(world.x*2.3+world.y*3.+clock);
  }
  if(earth&&detail>0.){
   vec2 p=world.xy;
   if(material==6.){
    float grain=sin(84.*(p.x+p.y)+2.*sin(8.*world.z+4.*p.x));
    rgb*=1.+.095*grain*detail;
   }
   if(material==7.)rgb*=1.+.046*detail*sin(68.*(p.x+p.y)) * sin(71.*(p.x-p.y+world.z));
   if(material==8.)rgb*=1.+.029*detail*sin(p.x*56.+2.*sin(p.y*23.))*sin(p.y*43.);
  }
  rgb+=highlight*vec3(.11,.075,.015);
  vec3 lit=rgb*(.75+.37*exposure+.074*n.z)*(1.-cover*strength);
  lit+=vec3(.008,.014,.036)*(1.-exposure);
  if(earth)lit=village(rgb,n,exposure,cover);
  else if(night>.01){
   float glow=0.;
   for(int i=0;i<6;i++){
    vec2 delta=world.xy-lamps[i];
    glow+=max(0.,1.-dot(delta,delta)*.53)*.35;
   }
   lit=mix(lit,lit*vec3(.55,.65,.87)+glow*vec3(.99,.53,.16),night);
  }
  if(material==2.)lit=earth?rgb*1.11+night*vec3(.15,.05,.016):mix(rgb*1.03,vec3(1.,.84,.42),night);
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
 const loc=Object.fromEntries('right down nearAxis size center shadowOrigin sun reach clock selected tracked casting night strength range texel lamps[0] lightUV lightMap earth detail contactPass'.split(' ').map(k=>[k,uniform(k)]));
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
 const terrain=gl.createBuffer(),actors=gl.createBuffer(),contacts=gl.createBuffer();
 const field=gl.createTexture();
 gl.activeTexture(gl.TEXTURE1);
 gl.bindTexture(gl.TEXTURE_2D,field);
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.uniform1i(loc.lightMap,1);
 gl.activeTexture(gl.TEXTURE0);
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
   const map=lightField(lighting.earth?fixed.lights:[]);
   gl.activeTexture(gl.TEXTURE1);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,map.width,map.height,0,gl.RGBA,gl.UNSIGNED_BYTE,map.bytes);
   gl.uniform4fv(loc.lightUV,map.uv);
   gl.activeTexture(gl.TEXTURE0);
   uploaded=fixed;
  }
  if(moving?.used){
   gl.bindBuffer(gl.ARRAY_BUFFER,actors);gl.bufferData(gl.ARRAY_BUFFER,moving.vertices,gl.STREAM_DRAW);
  }
  gl.uniform4fv(loc.right,right);gl.uniform4fv(loc.down,down);gl.uniform3fv(loc.nearAxis,near);
  gl.uniform2f(loc.size,width,height);gl.uniform2fv(loc.center,center);gl.uniform1f(loc.reach,span);
  // Panning by a fraction of a texel must not move the shadow sampling grid.
  const unit=2*span/side;
  gl.uniform2f(loc.shadowOrigin,Math.round(center[0]/unit)*unit,Math.round(center[1]/unit)*unit);
  gl.uniform2fv(loc.sun,lighting.sun);gl.uniform1f(loc.strength,lighting.shadow);
  gl.uniform1f(loc.clock,lighting.time);gl.uniform1f(loc.night,lighting.night);
  gl.uniform1f(loc.range,lighting.range);
  gl.uniform1i(loc.earth,lighting.earth?1:0);
  gl.uniform1f(loc.detail,lighting.detail??0);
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
  if(lighting.earth&&(fixed.contacts.length||moving?.contacts.length)){
   const data=new Float32Array(fixed.contacts.concat(moving?.contacts||[]));
   gl.bindBuffer(gl.ARRAY_BUFFER,contacts);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);
   gl.uniform1i(loc.contactPass,1);
   gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);
   paint(contacts,{used:data.length},-1);
   gl.disable(gl.BLEND);gl.depthMask(true);
   gl.uniform1i(loc.contactPass,0);
  }
  return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR;
 }
 function dispose(){
  gl.deleteBuffer(terrain);gl.deleteBuffer(actors);gl.deleteProgram(program);
  gl.deleteBuffer(contacts);gl.deleteTexture(field);gl.deleteTexture(texture);gl.deleteFramebuffer(shadow);gl.deleteRenderbuffer(depth);lose();
 }
 return {render,dispose};
}
