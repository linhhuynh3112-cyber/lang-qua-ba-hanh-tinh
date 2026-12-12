// Optional Linux benchmark. From the repository root with Node 22:
// npm install --no-save --package-lock=false playwright-core@1.66.0 @sparticuz/chromium@158.0.1
// python3 -m http.server 8000 --directory dist
// node tools/map-benchmark.mjs
// Compare the same browser and machine, serving a different dist/ for the baseline.
// The canvas readback synchronizes drawing. This measures elapsed draw time, not FPS.
import chromium from '@sparticuz/chromium';
import {chromium as playwright} from 'playwright-core';
const b=await playwright.launch({args:[...chromium.args,'--disable-gpu'],executablePath:await chromium.executablePath(),headless:true});
try{
const p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>{console.error(e.message);process.exitCode=1;});

await p.route('**/__benchmark',route=>route.fulfill({contentType:'text/html',
 body:'<style>body{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>'}));
await p.goto('http://127.0.0.1:8000/__benchmark');
await p.evaluate(async()=>{
 const {Scene}=await import('./scene.js'),{makeVillage}=await import('./world.js');
 const s=window.s=new Scene(document.querySelector('canvas'),()=>{});
 s.paused=true;s.skyPreset='sun';s.use(makeVillage('earth','valley',82),'human',true,0,0);s.size();s.draw(1000);
});
await p.waitForTimeout(500);
for(const [width,height] of [[390,844],[768,1024]]){
 await p.setViewportSize({width,height});
 for(const zoom of [1.35,.52]){
 const result=await p.evaluate(async zoom=>{
 const s=window.s;s.size();s.zoom=zoom;s.recenter();s.draw(1000);
 await new Promise(resolve=>setTimeout(resolve,300));s.draw(1000);
 function sample(pan){
 const times=[];
 for(let j=0;j<15;j++){
  const dir=j%2?1:-1;
  if(pan){const d=dir*(s.pad+12)/s.unit();s.cx+=d;s.cy-=d;}
  const start=performance.now();s.draw(1200+j*33);
  s.ctx.getImageData(0,0,1,1);
  times.push(performance.now()-start);
 }
 return times.slice(2).sort((a,b)=>a-b).map(x=>+x.toFixed(1));
 }
 return {idle:sample(false),pan:sample(true),tiles:s.visible.length};
 },zoom);console.log({width,zoom,tiles:result.tiles,idleMedianMs:result.idle[6],panMedianMs:result.pan[6]});
 }
}

// Compare incremental ground rasterization with a fresh repaint at the same anchor.
// Allow small rasterizer differences near antialiased edges.
for(const [width,height] of [[390,844],[768,1024]]){
 await p.setViewportSize({width,height});
 for(const [planet,terrain,zoom,dpr] of [['earth','valley',1.35,1],['earth','coast',.52,1],['moon','plateau',.8,1.25],['mars','plateau',1.1,.8]]){
 const result=await p.evaluate(async ([planet,terrain,zoom,dpr])=>{
 const s=window.s,{makeVillage}=await import('./world.js');
 s.use(makeVillage(planet,terrain,82),'human',true,0,0);s.renderScale=dpr;s.size();s.zoom=zoom;s.draw(1000);
 const data=()=>s.layer.getContext('2d').getImageData(0,0,s.layer.width,s.layer.height).data;
 let max=0,mismatch=0,total=0;
 for(const [dx,dy] of [[1,0],[0,1],[-1,-1],[.35,1],[-1,-.1]]){
  const d=(s.pad+12.31)/s.unit();s.cx+=d*(dx+2*dy);s.cy+=d*(2*dy-dx);s.draw(1140);
  const before=data();
  const {cx,cy}=s;[s.cx,s.cy]=s.anchor;s.rebuild();s.cx=cx;s.cy=cy;
  const after=data();let errors=0;
  for(let i=0;i<before.length;i+=4){
   let diff=0;
   for(let k=0;k<4;k++)diff=Math.max(diff,Math.abs(before[i+k]-after[i+k]));
   if(diff>12)errors++;
  }
  mismatch+=errors;total+=before.length/4;max=Math.max(max,errors/(before.length/4));
 }
 return {max,ratio:mismatch/total};
 },[planet,terrain,zoom,dpr]);console.log(width,planet,terrain,result);
 if(result.max>.001)throw Error("More than 0.1% of terrain pixels differ");
 }
}
}finally{await b.close();}
