// Serve dist on port 8000. CHROMIUM=/path/to/chromium node tools/lighting-smoke.mjs
// Optional SHOTS=/tmp/light. Freeze simulation time separately from the
// presentation clock to compare the same pose while changing the sky.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await p.route('**/__light',r=>r.fulfill({contentType:'text/html',
  body:'<style>body{margin:0} canvas{position:absolute;width:100vw;height:100vh}</style><canvas id="scene"></canvas>'}));
 await p.goto('http://127.0.0.1:8000/__light');
 await p.evaluate(async()=>{
  const {Scene}=await import('./scene.js'),{newGame}=await import('./world.js');
  Date.now=()=>1797105600000;
  let clock=0;
  performance.now=()=>clock;
  const s=new Scene(document.querySelector('#scene'),()=>{},'detail');
  s.paused=true;s.skyPreset='sun';s.renderScale=1;s.size();
  const village=()=>newGame('earth','valley','human','female',82).worlds.earth;
  s.use(village(),'human',true,0,0);
  s.draw(5500);
  const gl=document.querySelector('.world-3d').getContext('webgl');
  window.drawFrame=({advance=500,reset=true,...args})=>{
   Object.assign(s,args);
   if(reset)s.renderSky=null;
   clock+=advance;
   s.draw(s.reduce?0:5500);
   if(!s.world||gl.getError())throw Error('WebGL failed');
   return s.renderSky?.sky.blend??1;
  };
  window.dense=()=>{
   const v=village();
   for(let i=-4;i<=1;i++)v.buildings[i+',2']={type:'house',level:1,x:i,y:2};
   v.buildings['5,1']={type:'bridge',level:1,x:5,y:1,direction:'x'};
   s.use(v,'human',true,0,0);
  };
 });
 await p.waitForTimeout(500);
 async function shot(name,skyPreset,zoom=1.06,cx=-2.1,cy=-1.8,turn=0,extra={}){
  const blend=await p.evaluate(args=>window.drawFrame(args),{skyPreset,zoom,cx,cy,yaw:turn*Math.PI/2,...extra});
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
  return blend;
 }
 for(const id of ['sun','night','noon','sunset','rain','snow'])await shot(id,id);
 for(const id of ['sun','night']){
  for(const zoom of [.52,1.44])await shot(id+zoom,id,zoom);
  await shot(id+'bank',id,2.7,4.6,1);
  await shot(id+'post',id,2.7,-1,-4);
  await shot(id+'face',id,2.7,-1,-2.4);
  await shot(id+'path',id,2.7,-1,-1.21);
 }
 const selected={x:-2,y:-1};
 await shot('evening','sunset',1.44,-1,-1,0,{selected});
 for(let i=0;i<=4;i++){
  const blend=await shot('fade'+i,'night',1.44,-1,-1,0,{reset:false,advance:120});
  const t=i/4;
  assert.equal(blend,t*t*(3-2*t));
 }
 await p.evaluate(()=>window.dense());
 await shot('bridge','sun',2.7,5,1);
 for(let i=0;i<4;i++)await shot('turn'+i,'night',1.44,-1,0,i);
 for(const zoom of [.78,.79,1.39,1.41,2.7])
  await shot('still'+zoom,'night',zoom,-1,-2.7,1,{reduce:true});
 // Pan across the visibility boundary with more than six light sources.
 // The door at (-3, 2.36) crosses the left edge from x=0.525 to -0.475.
 // Test stationary pixels after a pan of exactly one pixel in screen space.
 const diff=await p.evaluate(()=>{
  const gl=document.querySelector('.world-3d').getContext('webgl');
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
  const frame=i=>{
   window.drawFrame({cx:-1.73+i/105,cy:-i/105,yaw:0,zoom:1.5,reduce:true,skyPreset:'night'});
   const a=new Uint8Array(w*h*4);
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);
   return a;
  };
  const a=frame(0),b=frame(1);
  let large=0;
  for(let y=0;y<h;y++)for(let x=1;x<w;x++){
   const j=(w*y+x)*4;
   if(Math.abs(a[j]-b[j-4])>40)large++;
  }
  return large/(w*h);
 });
 assert.ok(diff<.005,'Large red-channel jump after pan: '+diff);
 assert.deepEqual(errors,[]);
 console.log('Sky, bridge, rotations, LOD and dense lights passed. Fraction with |ΔR| > 40:',diff);
}finally{await browser.close();}
