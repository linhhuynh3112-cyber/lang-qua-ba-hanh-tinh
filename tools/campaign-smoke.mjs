// Serve dist on port 8000, install playwright-core and run
// CHROMIUM=/path/to/chromium node tools/campaign-smoke.mjs (optional SHOTS=docs).
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {newGame,studyCount} from '../dist/world.js';
import {STORAGE_KEY,decodeSave,encodeSave,questionFrom} from '../dist/store.js';

const url='http://127.0.0.1:8000/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [width,height] of [[390,844],[768,1024]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,
   timezoneId:'Asia/Ho_Chi_Minh',reducedMotion:width===768?'reduce':'no-preference'});
  const errors=[];
  context.setDefaultTimeout(15000);
  context.on('page',page=>{
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  });
  const p=await context.newPage();
  const raw=()=>p.evaluate(k=>localStorage.getItem(k),STORAGE_KEY);
  const read=async()=>decodeSave(await raw());
  const tap=act=>p.locator('[data-act="'+act+'"]:visible').first().tap();
  const close=()=>p.keyboard.press('Escape');
  const openEconomy=async page=>{
   await page.locator('.dock [data-act=build]').tap();
   await page.locator('.shift-link [data-act=economy]').click();
   await page.waitForSelector('.planner .stock-ledger');
  };
  const capture=async name=>{
   if(!process.env.SHOTS)return;
   await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+width+'.jpg',quality:90,scale:'css'});
  };
  const date=i=>new Date(Date.UTC(2026,0,i,5));
  await p.clock.setFixedTime(date(1));
  await p.goto(url);
  await p.locator('[data-status]').filter({hasText:'Sẵn sàng'}).waitFor();
  const initial=newGame('earth','valley','human','female',82);
  if(width===768)delete initial.history;
  await p.evaluate(([key,data])=>localStorage.setItem(key,data),[STORAGE_KEY,encodeSave(initial)]);
  await context.setOffline(true);
  for(let i=1;i<=10;i++){
   const saved=await raw();
   await p.clock.setFixedTime(date(i));
   await p.reload();
   await p.waitForSelector('#scene');
   assert.equal(await raw(),saved);
   if(i<=4){
    await openEconomy(p);
    const serve=p.locator('[data-act=serve-town]');
    let other;
    if(i===2){
     assert.match(await serve.textContent(),/4 bộ sách/);
     assert.equal(await p.locator('.planner').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
     await capture('goi-y-ca');
     await p.locator('[data-value="kind/food"]').tap();
     assert.match(await serve.textContent(),/2 phần ăn/);
     assert.equal(await raw(),saved);
     await p.locator('[data-value="kind/books"]').press('Enter');
     other=await context.newPage();await other.goto(url);await openEconomy(other);
    }
    await serve.tap();
    await p.waitForSelector('.shift-report');
    if(other){
     await other.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).worlds.earth.service.runs===2,STORAGE_KEY);
     await other.locator('.planner h3').filter({hasText:'thứ 3'}).waitFor();
     assert.equal((await read()).supplies.food,2);
     await other.close();
    }
    if(i===4){
     await tap('economy');
     const send=p.locator('[data-act=send-cargo]');
     assert.match(await send.textContent(),/Góp 6/);
     await send.evaluate(button=>{button.click();button.click();});
     await send.waitFor({state:'detached'});
     assert.equal((await read()).worlds.earth.shipments[1].food,6);
    }
    await close();
   }
   for(const subject of ['math','vi','en']){
    await p.locator('.dock [data-act=learn]').tap();
    await p.locator('[data-act=study-subject][data-value='+subject+']').tap();
    await tap('hint');await p.waitForSelector('[data-act=lesson-step]');
    const q=questionFrom(await read());
    if(i===3&&subject==='math'){
     const attempt=await raw();
     await p.reload();await tap('learn');
     await p.waitForSelector('[data-act=lesson-step]');
     assert.equal(await raw(),attempt);
     assert.deepEqual(questionFrom(await read()),q);
    }
    if(await p.locator('[data-act=use-choices]').count())await tap('use-choices');
    await p.locator('[data-act=pick-answer][data-value="'+q.options.indexOf(q.answer)+'"]').click();
    await tap('check-answer');
    await p.waitForSelector('.reaction.good');
    await close();
   }
   const current=await read();
   assert.equal(current.playDays,i);
   assert.equal(current.era,i===10?1:0);
   console.log(width,i,current.counts,current.wallet);
  }
  const finished=await read();
  assert.equal(finished.practiceHistory.filter(r=>r.hint&&r.status==='correct').length,30);
  for(const k of ['math','vi','en'])assert.equal(studyCount(finished,k),3);
  assert.deepEqual(finished.supplies,{food:1,books:8,craft:0});
  await p.reload();await tap('village');await tap('development');
  await p.waitForSelector('[data-stage="7"][aria-current=step]');
  await p.locator('[data-stage="7"]').evaluate(el=>el.scrollIntoView({block:'start'}));
  await capture('du-an-dau');
  assert.deepEqual(await read(),finished);
  assert.deepEqual(errors,[]);
  await context.close();
 }
}finally{await browser.close();}
