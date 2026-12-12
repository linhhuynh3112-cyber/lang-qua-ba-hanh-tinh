// Serve dist on port 8000, install playwright-core, then run
// CHROMIUM=/path/to/chromium node tools/parent-report-smoke.mjs
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {newGame} from '../dist/world.js';
import {STORAGE_KEY,encodeSave,questionFrom} from '../dist/store.js';
import {guidedStep} from '../dist/guided-step.js';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']});
const url='http://127.0.0.1:8000/';
try{
 for(const [width,height] of [[390,844],[768,1024]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,
   reducedMotion:width===768?'reduce':'no-preference',timezoneId:'Asia/Ho_Chi_Minh'});
  const errors=[];
  context.setDefaultTimeout(6500);
  context.on('page',page=>{
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  });
  const p=await context.newPage();
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),STORAGE_KEY);
  const tap=act=>p.locator('[data-act="'+act+'"]').first().tap();
  const close=()=>p.keyboard.press('Escape');
  const report=async page=>{
   await page.locator('.hud [data-act=settings]').click();
   await page.locator('[data-act=parent]').tap();
   await page.waitForSelector('.family-report');
  };
  const submit=async right=>{
   await p.waitForSelector("[data-act=check-answer]");
   const q=questionFrom(await read());
   if(await p.locator('#lesson-number').count()){
    await p.locator('#lesson-number').fill(right?q.answer:'0');
    await p.keyboard.press('Enter');
   }else{
    const index=q.options.findIndex(o=>(o===q.answer)===right);
    await p.locator('[data-act=pick-answer][data-value="'+index+'"]').tap();
    await tap('check-answer');
   }
   await p.waitForSelector(right?'.reaction.good':'.reaction.try');
  };
  await p.goto(url);
  if(width===390){
   await tap('step');await p.locator('[data-act=step][data-value="2"]').tap();await tap('start');
  }else{
   const s=newGame('earth','valley','human','female',82);
   delete s.history;
   s.practiceLog={'en-past':{subject:'en',serial:0,outcome:'retry'}};
   await p.evaluate(([k,raw])=>localStorage.setItem(k,raw),[STORAGE_KEY,encodeSave(s)]);
   await p.reload();
  }
  await report(p);
  assert.match(await p.innerText('.family-report'),/Chưa ghi nhận/);
  if(width===768)assert.match(await p.textContent('.family-more'),/Quá khứ đơn/);
  await p.locator('.family-more [data-act=settings]').click();await close();
  await tap('learn');await p.locator('[data-act=study-subject][data-value=math]').tap();
  await p.waitForSelector('#lesson-number');
  await submit(true);await tap('review-skill');
  await submit(false);await submit(true);await tap('review-skill');
  await submit(false);await tap('hint');await p.waitForSelector('[data-act=lesson-step]');
  const before=await read();
  const other=await context.newPage();
  await other.goto(url);await report(other);
  assert.match(await other.innerText('.family-total'),/1 câu chưa xong/);
  await other.selectOption('#report-subject','math');
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await context.setOffline(true);
  await p.reload();await report(p);
  assert.deepEqual(await read(),before);
  await p.locator('.family-step [data-act=learn]').click();
  await p.waitForSelector('[data-act=lesson-step]');
  await submit(true);
  await other.waitForSelector('.family-total strong:text("3 câu đúng")');
  assert.equal(await other.inputValue('#report-subject'),'math');
  await other.close();
  await tap('review-skill');await tap('hint');await tap('lesson-step');
  const step=guidedStep(questionFrom(await read()));
  await p.locator('[data-act=lesson-try][data-value="'+step.options.indexOf(step.right)+'"]').tap();
  await tap('lesson-solution');await p.waitForSelector('[data-act=lesson-replace]');
  await close();await report(p);
  const saved=await read();
  assert.equal(saved.practiceHistory.length,4);
  assert.deepEqual(saved.wallet,{math:65,vi:20,en:8});
  assert.deepEqual(await p.locator('.family-metrics b').allTextContents(),['1','1','1']);
  assert.match(await p.innerText('.family-report'),/1 câu xem mẫu.*0 câu chưa xong/);
  assert.match(await p.innerText('.family-report'),/gợi ý ở 2 câu/);
  await p.selectOption('#report-days','1');
  await p.selectOption('#report-subject','vi');
  assert.match(await p.innerText('.family-report'),/Chưa ghi nhận/);
  await p.selectOption('#report-days','30');await p.selectOption('#report-subject','math');
  assert.equal(await p.evaluate(()=>document.activeElement.id),'report-subject');
  const fits=()=>p.locator('.family .panel-body').evaluate(el=>el.scrollWidth<=el.clientWidth);
  assert.ok(await fits());
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/report-'+width+'.jpg',quality:90});
  await p.locator('.family-report summary').last().focus();await p.keyboard.press('Enter');
  assert.equal(await p.locator('.family-report ol li:visible').count(),4);
  assert.match(await p.innerText('.family-report ol'),/Đúng sau gợi ý · Đã thử sai/);
  await p.locator('.family-report details:last-of-type').evaluate(el=>el.scrollIntoView());
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/journal-'+width+'.jpg',quality:90});
  await p.locator('.family-report summary').last().click();
  await p.evaluate(()=>{
   window.addEventListener('beforeprint',()=>queueMicrotask(()=>{
    window.printed=document.querySelectorAll('.report-paper details[open] ol li').length;
   }));
  });
  await p.pdf({format:'A4',path:process.env.CAPTURE?'/tmp/report-'+width+'.pdf':undefined});
  assert.equal(await p.evaluate(()=>window.printed),4);
  assert.equal(await p.locator('.report-paper').count(),0);
  await p.locator('.family-print input').uncheck();
  await p.pdf({format:'A4'});
  assert.equal(await p.evaluate(()=>window.printed),0);
  await p.setViewportSize({width:320,height:568});
  assert.ok(await fits());
  assert.deepEqual(await read(),saved);
  await tap('close');
  assert.deepEqual(errors,[]);
  console.log(width,height,'OK',saved.wallet);
  await context.close();
 }
}finally{await browser.close();}
