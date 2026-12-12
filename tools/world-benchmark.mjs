// Serve dist on port 8000. Run with CHROMIUM=/path/to/chromium node tools/world-benchmark.mjs
// Synchronize both layers. This measures elapsed rendering time, not display FPS.
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const p=await browser.newPage({deviceScaleFactor:1});
 const session=await p.context().newCDPSession(p);
 await p.route('**/__world',r=>r.fulfill({contentType:'text/html',
  body:'<style>body{margin:0} canvas{position:absolute;width:100vw;height:100vh}</style><canvas id="scene"></canvas>'}));
 await p.goto('http://127.0.0.1:8000/__world');
 for(const [width,height,rate] of [[390,844,1],[768,1024,1],[390,844,4]]){
  await p.setViewportSize({width,height});
  await session.send('Emulation.setCPUThrottlingRate',{rate});
  for(const mode of ['detail','eco']){
   const report=await p.evaluate(async mode=>{
    const {Scene}=await import('./scene.js'),{makeVillage}=await import('./world.js');
    const canvas=document.querySelector('#scene');
    const s=new Scene(canvas,()=>{},mode);
    s.paused=true;s.skyPreset='sun';s.use(makeVillage('earth','valley',82),'human',true,0,0);
    s.renderScale=1;s.size();s.zoom=1.35;s.draw(0);
    await new Promise(r=>setTimeout(r,400));
    const gl=document.querySelector('.world-3d')?.getContext('webgl'),pixel=new Uint8Array(4);
    const results=[];
    for(let j=0;j<13;j++){
     s.cx+=.05;s.cy-=.05;
     const start=performance.now();s.draw(1200+j*33);
     gl?.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
     s.ctx.getImageData(1,1,1,1);
     results.push(performance.now()-start);
    }
    if((mode==='detail')!==!!s.world)throw Error('Unexpected renderer');
    s.dispose();canvas.replaceWith(canvas.cloneNode(false));
    return results.slice(4).sort((a,b)=>a-b)[4].toFixed(1);
   },mode);
   console.log(width,rate,mode,report);
  }
 }
}finally{await browser.close();}
