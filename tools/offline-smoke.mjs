// CHROMIUM=/path/to/chromium node tools/offline-smoke.mjs (requires playwright-core).
// A local server under a Pages-style subpath switches releases without changing dist.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {extname} from 'node:path';
import {chromium} from 'playwright-core';
import {newGame} from '../dist/world.js';
import {STORAGE_KEY,encodeSave,questionFrom} from '../dist/store.js';

const root='/lang-trang/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css',
 '.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const files=new Map();
for(const path of readdirSync('dist',{recursive:true})){
 if(types[extname(path)])files.set(root+path,readFileSync('dist/'+path));
}
const html=files.get(root+'index.html').toString();
const next=html.replace('<body>','<body data-updated="yes">');
const digest=s=>createHash('sha256').update(s).digest('base64');
const worker=files.get(root+'offline.js').toString().replace(digest(html),digest(next))
 .replace(/const version='[^']+'/, "const version='test-update'");
let release;
const server=createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost').pathname;
 const path=url===root?root+'index.html':url;
 if(!files.has(path)){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',types[extname(path)]);
 res.setHeader('Cache-Control','no-store');
 if(release!=='first'&&path===root+'offline.js')return res.end(worker);
 if(release==='next'&&path===root+'index.html')return res.end(next);
 res.end(files.get(path));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+root;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']});
try{
 for(const [width,height] of [[390,844],[768,1024]]){
  release='first';
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,
   reducedMotion:width===768?'reduce':'no-preference'});
  context.setDefaultTimeout(15000);
  const errors=[];
  context.on('page',page=>{
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  });
  let p=await context.newPage();
  const tap=act=>p.locator('[data-act="'+act+'"]').first().tap();
  const status=text=>p.locator('[data-status]').filter({hasText:text}).waitFor();
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),STORAGE_KEY);
  const capture=async name=>{
   if(!process.env.SHOTS||width!==390)return;
   await p.waitForTimeout(400);
   await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg',quality:88});
  };
  await p.goto(url);
  await status('Sẵn sàng');
  assert.equal(await p.title(),'Làng Trạng');
  await capture('lang-trang');
  if(width===390){
   await tap('step');await p.locator('[data-act=step][data-value="2"]').tap();await tap('start');
  }else{
   const old=newGame('earth','valley','human','female',82);
   delete old.history;
   await p.evaluate(([k,s])=>localStorage.setItem(k,s),[STORAGE_KEY,encodeSave(old)]);
   await p.reload();
  }
  await p.waitForSelector('#scene');
  await context.setOffline(true);
  await p.close();
  p=await context.newPage();
  await p.goto(url+'?from=home');
  await tap('settings');await status('Đang chơi không cần mạng');
  await p.locator('.offline-panel summary').press('Enter');
  assert(await p.locator('[data-act=check-update]').isDisabled());
  await capture('choi-ngoai-tuyen');
  await p.keyboard.press('Escape');
  assert.deepEqual(await p.evaluate(async()=>{
   const r=await fetch('./assets/guest-left.mp3',{headers:{Range:'bytes=10-19'}});
   return [r.status,(await r.arrayBuffer()).byteLength];
  }),[206,10]);
  await tap('learn');await p.locator('[data-act=study-subject][data-value=math]').tap();
  await p.waitForSelector('#lesson-number');
  const initial=await read();
  await p.locator('#lesson-number').fill(questionFrom(initial).answer);
  await p.keyboard.press('Enter');await p.waitForSelector('.reaction.good');
  await tap('review-skill');
  await p.waitForSelector('[data-act=check-answer]');
  const saved=await read();
  assert.equal(saved.wallet.math,initial.wallet.math+12);
  assert(saved.pending);
  await p.keyboard.press('Escape');
  await tap('settings');await p.locator('.offline-panel summary').click();
  const other=await context.newPage();
  await other.goto(url+'index.html');
  assert.equal(await other.locator('body').getAttribute('data-updated'),null);
  await other.locator('.dock [data-act=learn]').click();
  await other.waitForSelector('[data-act=check-answer]');
  // Simulate a rollout where the new worker arrives before its HTML.
  release='mixed';
  await context.setOffline(false);
  await p.locator('[data-info]').filter({hasText:'Chưa cập nhật được'}).waitFor();
  assert.equal((await p.evaluate(()=>caches.keys())).length,1);
  release='next';
  await tap('check-update');
  await status('Đã tải bản mới');
  await capture('ban-cap-nhat');
  assert.deepEqual(await read(),saved);
  await p.close();
  assert.equal(await other.locator('body').getAttribute('data-updated'),null);
  assert(await other.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting));
  await other.close();
  await context.setOffline(true);
  p=await context.newPage();
  await p.goto(url);
  await p.waitForSelector('body[data-updated] #scene');
  await tap('learn');await p.waitForSelector('[data-act=check-answer]');
  assert.deepEqual(await read(),saved);
  assert.equal((await p.evaluate(()=>caches.keys())).length,1);
  assert.deepEqual(errors,[]);
  console.log(width,height,'OK',saved.wallet,saved.pending.serial);
  await context.close();
 }
}finally{await browser.close();server.close();}
