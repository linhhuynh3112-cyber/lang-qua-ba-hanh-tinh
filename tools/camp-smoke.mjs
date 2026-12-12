// Serve dist on port 8000. CHROMIUM=/path/to/chromium node tools/camp-smoke.mjs
// Set SHOTS to capture the room sequence, construction menu and tabletop.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {newGame,getCost,terrainAt} from '../dist/world.js';
import {encodeSave,decodeSave,startPractice,STORAGE_KEY} from '../dist/store.js';
import {crafts,rooms} from '../dist/interiors.js';
import {periodBuildingName} from '../dist/human-history.js';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [width,height] of [[390,844],[768,1024]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,
   isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  p.setDefaultTimeout(20000);
  const tap=a=>p.locator('[data-act="'+a+'"]:visible').first().tap();
  const close=()=>p.keyboard.press('Escape');
  const paint=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
  const shot=async name=>{
   if(!process.env.SHOTS)return;
   await paint();
   await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+width+'.png',scale:'css'});
  };
  const read=async()=>decodeSave(await p.evaluate(k=>localStorage.getItem(k),STORAGE_KEY));
  const s=newGame('earth','valley','human','female',82);
  s.wallet={math:180,vi:120,en:20};s.supplies={food:2,books:5,craft:3};
  startPractice(s,'math');
  await p.goto('http://127.0.0.1:8000/');
  await p.locator('[data-status]').filter({hasText:'Sẵn sàng'}).waitFor();
  await p.evaluate(([k,v])=>localStorage.setItem(k,v),[STORAGE_KEY,encodeSave(s)]);
  await context.setOffline(true);
  await p.reload();await p.waitForSelector('#scene[data-renderer=webgl]');
  await tap('settings');await p.selectOption('#sky-preset','sun');await close();
  await shot('map');await tap('build');
  for(const type of ['house','school','garden']){
   const img=p.locator('.build-card[data-value='+type+'] img');
   await img.scrollIntoViewIfNeeded();
   assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalWidth;}),192);
  }
  await shot('menu');await close();
  const balance={...s.wallet};
  for(const id of ['1,-1','-3,1','-1,-4']){
   const {type,x,y}=s.worlds.earth.buildings[id];
   const project=rooms[type][0];
   console.log(width,type);
   await tap('village');await tap('model');await p.selectOption('.model-find',id);
   for(let i=0;i<4;i++)await p.locator('.model-stage').press('=');
   await shot(type+'-model');await tap('go-model');await tap('cancel-build');
   if(type==='school')for(let i=0;i<6;i++)await tap('zoom-in');
   await paint();
   const u=(width<580?70:88)*2.7,cy=height*.49-.2*u*terrainAt(s.worlds.earth,x,y).height;
   const name=periodBuildingName(type,0);
   const selected=async()=>{
    await p.locator('.build-inspector h2').filter({hasText:name}).waitFor();
    assert.equal(await p.locator('[data-act=plan-edit]').getAttribute('data-value'),id);
   };
   await shot(type+'-map');
   // Hit a roof on the centred plot, close, then touch the opening.
   const roof={house:1.16,garden:.86,school:1.02}[type];
   await p.mouse.click(width*.49,cy-u*Math.sqrt(.375)*roof);
   await selected();await tap('cancel-build');await paint();
   // Keep the doorway clear of the occasional invitation on the left.
   const shift=width===390?86:0;
   if(shift){
    await p.mouse.move(130,537);await p.mouse.down();
    await p.mouse.move(130+shift,537,{steps:3});await p.mouse.up();await paint();
   }
   // The visiting group stands at the left edge of the open arbor.
   // Aim at the visible basket rim beside its entrance.
   const [a,b,z]=type==='garden'?[.162,.21,.24]:[0,.34,.18];
   await p.touchscreen.tap(width*.49+shift+(a-b)*u/2,cy+u*((a+b)/4-z*Math.sqrt(.375)));
   await selected();await shot(type+'-entry');
   await tap('room');await p.waitForSelector('canvas.room-scene');
   await p.tap('[data-act=room-project][data-value='+project+']');
   for(const [piece] of crafts[project])await p.tap('[data-act=room-piece][data-value='+piece+']');
   await shot(type+'-inside');
   await tap('room-display');
   await p.waitForFunction(([k,id,project])=>JSON.parse(localStorage.getItem(k)).worlds.earth.buildings[id].ornament===project,
    [STORAGE_KEY,id,project]);
   await close();await selected();await shot(type+'-outside');
   await tap('plan-edit');await p.selectOption('#plan-gate','2');await shot(type+'-preview');
   await tap('cancel-build');assert.equal((await read()).worlds.earth.buildings[id].gate,undefined);
   await p.mouse.click(width*.49,cy-u*Math.sqrt(.375)*roof);await selected();
   await tap('upgrade');
   await p.waitForFunction(([k,id])=>JSON.parse(localStorage.getItem(k)).worlds.earth.buildings[id].level===2,[STORAGE_KEY,id]);
   const saved=await read();
   const cost=getCost(type,2);
   for(const k in balance)balance[k]-=cost[k];
   assert.deepEqual(saved.wallet,balance);
   assert.deepEqual(saved.supplies,{food:2,books:4,craft:3});
   assert.deepEqual(saved.pending,s.pending);assert.deepEqual(saved.awards,s.awards);
   assert.equal(saved.worlds.earth.buildings[id].ornament,project);
   await shot(type+'-upgrade');await tap('cancel-build');
  }
  const saved=await read();
  await p.reload();await p.waitForSelector('#scene[data-renderer=webgl]');
  assert.deepEqual(await read(),saved);assert.deepEqual(errors,[]);
  console.log(width,'passed',balance);
  await context.close();
 }
}finally{await browser.close();}
