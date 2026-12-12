// Serve dist on port 8000 and install playwright-core. Run with
// CHROMIUM=/path/to/chromium node tools/world-smoke.mjs
// Optional SHOTS=docs writes the screenshots used in the progress notes.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {newGame,makeVillage} from '../dist/world.js';
import {encodeSave,startPractice,STORAGE_KEY} from '../dist/store.js';

const url='http://127.0.0.1:8000/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [width,height] of [[390,844],[768,1024]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,
   deviceScaleFactor:1,reducedMotion:width===768?'reduce':'no-preference'});
  const errors=[];
  context.on('page',page=>{
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  });
  context.setDefaultTimeout(30000);
  const p=await context.newPage(),session=await context.newCDPSession(p);
  const key=k=>p.keyboard.press(k);
  const tap=action=>p.locator('[data-act="'+action+'"]').first().tap();
  const get=()=>p.evaluate(k=>localStorage.getItem(k),STORAGE_KEY);
  const paint=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
  const capture=async name=>{
   if(!process.env.SHOTS)return;
   await paint();
   await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg',quality:88,scale:'css'});
  };
  const pinch=async element=>{
   const r=await element.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
   const send=(type,d)=>session.send('Input.dispatchTouchEvent',{type,
    touchPoints:d?[-1,1].map((sign,id)=>({id,x:x+d*sign,y})):[]});
   await send('touchStart',34);await send('touchMove',56);await send('touchMove',70);await send('touchEnd');
   await paint();
  };
  const drag=async element=>{
   const r=await element.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
   await p.mouse.move(x,y);await p.mouse.down();
   await p.mouse.move(x+85,y+35,{steps:5});await p.mouse.up();await paint();
  };
  const s=newGame('earth','valley','human','female',82);
  if(width===768)delete s.history;
  s.supplies={books:3,craft:2,food:4};
  startPractice(s,'math');
  await p.goto(url);
  await p.locator('[data-status]').filter({hasText:'Sẵn sàng'}).waitFor();
  assert.equal(await p.title(),'Làng Trạng');
  await p.evaluate(([k,v])=>localStorage.setItem(k,v),[STORAGE_KEY,encodeSave(s)]);
  await context.setOffline(true);await p.reload();
  await p.waitForSelector('#scene');
  const raw=await get();
  assert.equal(raw,encodeSave(s));
  const map=p.locator('#scene');
  const main=async mode=>{
   await p.waitForSelector('#scene[data-renderer="'+mode+'"]');await paint();
   assert.equal(await p.locator('[data-act=turn-world]').count(),mode==='webgl'?1:0);
  };
  const setMode=async mode=>{
   await tap('settings');await p.locator('.map-performance > summary').click();
   await p.selectOption('#map-mode',mode);
   await main(mode==='eco'?'canvas':'webgl');
  };
  const lose=selector=>p.locator(selector).evaluate(c=>c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext());
  const project=async(name,ids)=>{
   await p.tap('[data-act=room-project][data-value='+name+']');
   for(const id of ids)await p.tap('[data-act=room-piece][data-value='+id+']');
   await p.waitForSelector('canvas.room-scene');
   await p.waitForSelector('[data-act=room-display]');
  };
  await main('webgl');
  await tap('settings');await p.selectOption('#sky-preset','sun');await key('Escape');
  await paint();
  if(width===390)await capture('lang-3d');
  console.log(width,'pick school');
  // Test a direct roof tap, including the area where the resulting panel opens.
  const u=Math.min(width/5.25,1.65*(width<580?70:88));
  const x=width*.49+1.15*u,y=height*.49+.47*u;
  await p.touchscreen.tap(x,y);await paint();
  await p.waitForSelector('[data-act=room]');
  assert.equal(await p.locator('dialog[open]').count(),0);
  assert.equal(await p.locator('.build-inspector h2').textContent(),width===390?'Lều kể chuyện':'Trường làng');
  await tap('room');const room=p.locator('canvas.room-scene');
  await room.waitFor();await room.press('ArrowRight');await drag(room);
  await project('lantern',['frame','paper','light']);
  if(width===768)await capture('phong-3d');
  await tap('room-reset');await project('flowers',['box','soil','buds']);
  await tap('room-reset');await project('flag',['pole','cloth','cord']);
  assert.equal(await get(),raw);
  await lose('canvas.room-scene');await p.waitForSelector('svg.room-scene');
  await key('Escape');
  await tap('plan-edit');await p.selectOption('#plan-ornament','flowers');
  await map.press('q');await paint();await tap('cancel-build');await map.press('e');
  assert.equal(await get(),raw);
  console.log(width,'turn and pinch');
  await tap('turn-world');await paint();
  const scale=()=>p.locator('.map-scale').textContent();
  const was=await scale();
  await pinch(map);assert.ok(parseInt(await scale())>parseInt(was));
  await drag(map);await map.press('ArrowLeft');await tap('centre');
  await tap('village');await tap('villagers');await tap('talk-resident');await tap('resident-follow');
  await p.selectOption('#day-preview','sun');await paint();
  await p.selectOption('#day-preview','night');await paint();
  await main('webgl');
  if(width===768)await capture('theo-chan-3d');
  await tap('visit-stop');assert.equal(await get(),raw);
  console.log(width,'neighbour');
  await tap('quest');await p.locator('.quest-section summary').last().click();await tap('neighbours');await tap('visit-neighbour');
  const neighbour=p.locator('.visiting-map[data-renderer=webgl]');
  await neighbour.waitFor();await tap('neighbour-turn');await drag(neighbour);await neighbour.press('q');await paint();
  await key('Escape');await p.waitForSelector('dialog[open]',{state:'detached'});
  await p.waitForSelector('.guest-map .world-3d',{state:'detached'});
  console.log(width,'context loss');
  await lose('.world-3d');await main('canvas');await setMode('detail');await setMode('eco');
  await p.reload();await main('canvas');await setMode('auto');
  assert.equal(await get(),raw);
  await p.mouse.click(x,y);await tap('room');await project('flag',['pole','cloth','cord']);
  await tap('room-display');
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).worlds.earth.buildings['1,-1'].ornament==='flag',STORAGE_KEY);
  const saved=await get(),data=JSON.parse(saved);
  for(const field of ['pending','supplies','wallet','awards'])assert.deepEqual(data[field],s[field]);
  await p.reload();await main('webgl');assert.equal(await get(),saved);
  console.log(width,'other planets');
  for(const planet of ['moon','mars']){
   s.worlds[planet]=makeVillage(planet,'plateau',44);s.active=planet;s.rev++;
   await p.evaluate(([k,v])=>localStorage.setItem(k,v),[STORAGE_KEY,encodeSave(s)]);
   await p.reload();await main('webgl');await map.press('q');await paint();
   if(width===390&&planet==='mars')await capture('sao-hoa-3d');
   assert.equal(await get(),encodeSave(s));
  }
  assert.deepEqual(errors,[]);
  await context.close();console.log(width,'passed');
 }
}finally{await browser.close();}
