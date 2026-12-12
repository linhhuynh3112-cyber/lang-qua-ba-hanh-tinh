// Serve dist on port 8000. Use CHROMIUM=/path/to/chromium node tools/riverside-smoke.mjs
// Inspect the actual WebGL buffer before compositing the 2D overlay.
// Even a partially transparent sample can expose the background during a pan.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 await page.route('**/__world',r=>r.fulfill({contentType:'text/html',
  body:'<style>body{margin:0} canvas{position:absolute;width:100vw;height:100vh}</style><canvas id="scene"></canvas>'}));
 await page.goto('http://127.0.0.1:8000/__world');
 const result=await page.evaluate(async()=>{
  const {Scene}=await import('./scene.js'),{newGame}=await import('./world.js');
  const s=new Scene(document.querySelector('#scene'),()=>{},'detail');
  s.paused=true;s.skyPreset='sun';s.renderScale=1;s.size();
  const gl=document.querySelector('.world-3d').getContext('webgl');
  let frames=0;
  const gaps=[];
  for(const [terrain,seed] of [['valley',82],['plateau',137]]){
   s.use(newGame('earth',terrain,'human','female',seed).worlds.earth,'human',true,0,0);
   for(let turn=0;turn<4;turn++){
    s.yaw=turn*Math.PI/2;s.cx=4;s.cy=1;
    for(const zoom of [.52,.78,.79,1.06,1.44,2.7]){
     s.zoom=zoom;s.cx+=.26;s.cy-=.12;s.draw(turn*500+zoom*300);
     if(!s.world)throw Error('WebGL unavailable');
     const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
     const pixels=new Uint8Array(w*h*4);
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
     let count=0;
     for(let j=3;j<pixels.length;j+=4)if(pixels[j]<255)count++;
     if(count)gaps.push({terrain,turn,zoom,count});
     frames++;
    }
   }
  }
  const error=gl.getError();
  s.dispose();
  return {frames,gaps,error};
 });
 assert.deepEqual(result,{frames:48,gaps:[],error:0});
 console.log(result);
}finally{await browser.close();}
