// Same setup as model-smoke.mjs. This is elapsed draw + synchronized pixel
// readback, not FPS. Timings exclude mesh creation and shader compilation.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();
 const cdp=await page.context().newCDPSession(page);
 await page.route('**/__model',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Model</title>'}));
 await page.goto('http://127.0.0.1:8000/__model');
 for(const [width,height,slowdown] of [[376,312,1],[732,492,1],[376,312,4]]){
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:slowdown});
  const result=await page.evaluate(async ([width,height])=>{
   const {newGame}=await import('./world.js'),{modelMesh}=await import('./model.js');
   const {camera,canvasModel,webglModel,plotAt,project}=await import('./model-render.js');
   const v=newGame('earth','valley','human','female',82).worlds.earth;
   const mesh=modelMesh(v,{x:-2,y:-2},0);
   const school=mesh.tiles.find(t=>t.b?.type==='school');
   const canvas=()=>Object.assign(document.createElement('canvas'),{width,height});
   const a=canvas(),b=canvas(),gpu=webglModel(a),cpu=canvasModel(b);
   const gl=a.getContext('webgl'),ctx=b.getContext('2d');
   const pixel=new Uint8Array(4),rgba=gl.RGBA,type=gl.UNSIGNED_BYTE;
   const at=(n,zoom)=>camera(width,height,{yaw:n*Math.PI/12,pitch:.67,zoom},school);
   function median(times){return +times.slice(4).sort((x,y)=>x-y)[8].toFixed(2);}
   function sample(zoom){
    const gpuMs=[],cpuMs=[],hitMs=[];
    let roofs=0;
    for(let i=0;i<21;i++){
     const view=at(i,zoom);
     const start=performance.now();
     if(!gpu.draw(mesh.vertices,view,school.id))throw Error('WebGL failed');
     gl.readPixels(0,0,1,1,rgba,type,pixel);
     const middle=performance.now();
     cpu.draw(mesh.vertices,view,school.id);ctx.getImageData(0,0,1,1);
     const end=performance.now();
     const point=row=>project(row,school.i,school.j,school.z+1.02);
     if(plotAt(mesh,view,point(view.right),point(view.down))===school)roofs++;
     gpuMs.push(middle-start);cpuMs.push(end-middle);hitMs.push(performance.now()-end);
    }
    return {zoom,webgl:median(gpuMs),canvas:median(cpuMs),pick:median(hitMs),roofs};
   }
   const times=[sample(1),sample(2)];
   // Compare edges separately from flat interiors. WebGL may antialias.
   const view=at(3,1),data=new Uint8Array(width*height*4);
   gpu.draw(mesh.vertices,view,school.id);cpu.draw(mesh.vertices,view,school.id);
   gl.readPixels(0,0,width,height,rgba,type,data);
   const ref=ctx.getImageData(0,0,width,height).data;
   let diff=0,painted=0;
   for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const src=((height-y-1)*width+x)*4,dst=(y*width+x)*4;
    if(!ref[dst+3]&&!data[src+3])continue;
    painted++;
    for(let k=0;k<4;k++)if(Math.abs(data[src+k]-ref[dst+k])>24){diff++;break;}
   }
   gpu.dispose();cpu.dispose();
   return {times,painted,differentPercent:+(100*diff/painted).toFixed(2)};
  },[width,height]);
  console.log(JSON.stringify({width,height,slowdown,...result}));
  assert.ok(result.painted>width*height*.2&&result.differentPercent<12);
  assert.ok(result.times.every(t=>t.roofs===21));
 }
}finally{await browser.close();}
