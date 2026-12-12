// Serve dist on port 8000. CHROMIUM=/path/to/chromium node tools/lighting-benchmark.mjs
// Ablate one effect at a time in the test page only. All variants keep the
// same meshes, night sky and camera. Includes readback, excludes startup.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright-core';

const source=readFileSync(new URL('../dist/world-gl.js',import.meta.url),'utf8');
const variants={
 full:[],
 shadows:[['[true,false]','[false]'],[/float cover=mix\(mix[^;]+;/,'float cover=0.;'],
  ['if(lighting.earth&&(fixed.contacts','if(false&&(fixed.contacts']],
 lamps:[['if(night>0.)','if(false)']],
 water:[['rgb=stream(colour);','rgb=vec3(.1,.56,.59);']]
};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const pages=[];
 for(const [name,edits] of Object.entries(variants)){
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  const body=edits.reduce((s,[a,b])=>{const next=s.replace(a,b);assert.notEqual(next,s);return next;},source);
  await p.route('**/world-gl.js',r=>r.fulfill({contentType:'text/javascript',body}));
  await p.route('**/__cost',r=>r.fulfill({contentType:'text/html',
   body:'<style>body{margin:0} canvas{position:absolute;width:100vw;height:100vh}</style><canvas id="scene"></canvas>'}));
  await p.goto('http://127.0.0.1:8000/__cost');
  await p.evaluate(async()=>{
   const {Scene}=await import('./scene.js'),{makeVillage}=await import('./world.js');
   const s=new Scene(document.querySelector('#scene'),()=>{},'detail');
   s.paused=true;s.skyPreset='night';s.use(makeVillage('earth','valley',82),'human',true,0,0);
   s.size();s.zoom=1.35;s.cx=1.6;s.cy=0;
   const gl=document.querySelector('.world-3d').getContext('webgl'),pixel=new Uint8Array(4);
   window.sample=()=>{
    const start=performance.now();
    s.draw(5500);
    if(!s.world)throw Error('WebGL unavailable');
    gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    s.ctx.getImageData(1,1,1,1);
    return performance.now()-start;
   };
   window.sample();
  });
  pages.push({name,p,samples:[]});
 }
 for(let i=0;i<13;i++){
  for(const {p,samples} of pages){
   const t=await p.evaluate(()=>window.sample());
   if(i>=4)samples.push(t);
  }
  pages.push(pages.shift());
 }
 for(const {name,samples} of pages)console.log(name,samples.sort((a,b)=>a-b)[4].toFixed(1),samples);
}finally{await browser.close();}
