// Linux • Node 22, isolated temporary Chromium profiles.
// npm install --no-save --package-lock=false playwright-core@1.66.0 @sparticuz/chromium@158.0.1
// python3 -m http.server 8000 --directory dist
// node tools/save-recovery.mjs
import assert from 'node:assert/strict';
import chromium from '@sparticuz/chromium';
import {chromium as playwright} from 'playwright-core';

for(const scenario of ['restore','failure']){
const b=await playwright.launch({args:[...chromium.args,"--disable-gpu"],executablePath:await chromium.executablePath(),headless:true});
const context=await b.newContext({viewport:{width:390,height:844},hasTouch:true});const p=await context.newPage();
context.on('weberror',e=>{console.error(e.error());process.exitCode=1;});
await p.goto('http://127.0.0.1:8000/');
p.setDefaultTimeout(18000);

const key='lang-ba-hanh-tinh-save-v1',act=a=>p.locator('[data-act="'+a+'"]:visible').first(),op=a=>p.locator('.save-panel [data-op="'+a+'"]:visible').first();
const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const open=async()=>{await act('settings').tap();await act('saves').tap();await p.locator('.save-list h3').first().waitFor()};
const close=async()=>{await op('close').click();await p.keyboard.press('Escape');};
p.on('dialog',d=>d.accept());
try{
 if(scenario==='restore'){
 await act('step').first().tap();await p.locator('button[data-act=step][data-value="2"]').tap();await act('start').tap();
 await act('settings').waitFor();const first=await read();console.log('started',first.rev,first.checksum);
 await open();await p.fill('.save-panel input[type=text]','Trước chuyến thám hiểm');await op('manual').tap();await op('restore').waitFor();
 const dl=p.waitForEvent('download');await op('export').click();const file=await dl;const path=await file.path();
 await close();
 await act('commons').click();await act('survey').click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).rev===1,key);
 console.log('survey passed');await open();
 await Promise.all([p.waitForEvent('load'),op('restore').click()]);await act('settings').waitFor();
 assert.equal((await read()).rev,2);assert.equal((await read()).worlds.earth.foundSites,undefined);console.log('restored');
 await p.setViewportSize({width:768,height:1024});await open();
 const input=p.locator('.save-panel input[type=file]');
 await input.setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"a":')});
 await p.locator('.save-panel [role=status]').filter({hasText:'JSON'}).waitFor();assert.equal((await read()).rev,2);
 await Promise.all([p.waitForEvent('load'),input.setInputFiles(path)]);await act('settings').waitFor();
 assert.equal((await read()).rev,3);console.log('file round trip passed');
 await act('settings').click();await act('reset').click();await Promise.all([p.waitForEvent('load'),act('reset-confirm').click()]);
 assert.equal(await read(),null);await act('saves').click();await op('restore').waitFor();
 await Promise.all([p.waitForEvent('load'),op('restore').click()]);await act('settings').waitFor();console.log('reset recovered');
 await p.evaluate(k=>localStorage.setItem(k,'{'),key);await p.reload();await act('saves').click();await op('damaged').waitFor();await op('restore').waitFor();
 await Promise.all([p.waitForEvent('load'),op('restore').click()]);await act('settings').waitFor();console.log('corruption recovered');
 await open();
 const other=await p.context().newPage();await other.goto('http://127.0.0.1:8000/');
 await other.locator('[data-act=commons]').first().click();await other.locator('[data-act=survey]').first().click();
 await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).worlds.earth.foundSites?.length,key);
 const expected=await read();await op('restore').click();
 await p.locator('.save-panel [role=status]').filter({hasText:'cửa sổ khác'}).waitFor();
 assert.deepEqual(await read(),expected);console.log('stale tab protected');

 }else{
 await p.evaluate(async k=>{const {newGame}=await import('./world.js');localStorage.setItem(k,JSON.stringify(newGame('earth','plain','human','male',555)))},key);
 await p.reload();await open();await p.getByText('Tự động · 1/6').waitFor();
 for(let i=1;i<=3;i++){
  await p.fill('.save-panel input[type=text]','Mốc '+i);await op('manual').click();await p.getByText('Mốc của em · '+i+'/3').waitFor();
 }
 await op('manual').click();await p.getByText(/Đã đủ 3 mốc/).waitFor();await op('remove').click();
 await p.getByText('Mốc của em · 2/3').waitFor();await close();console.log('manual retention OK');
 const old=await read();
 await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')}});
 await act('commons').click();await act('survey').click();await p.getByText(/không còn đủ chỗ/).first().waitFor();
 assert.deepEqual(await read(),old);console.log('quota preserves state OK');
 await p.addInitScript(()=>{Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('Denied','SecurityError')}})});
 await p.reload();await open();await p.getByText(/Không mở được lịch sử/).waitFor();
 await close();await act('settings').click();await act('reset').click();await Promise.all([p.waitForEvent('load'),act('reset-confirm').click()]);
 await act('saves').click();await op('restore').waitFor();await Promise.all([p.waitForEvent('load'),op('restore').click()]);await act('settings').waitFor();
 assert.equal((await read()).seed,555);console.log('IDB blocked, reset fallback OK');
 await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Denied','SecurityError')}})});
 await p.reload();await p.locator('.save-warning').waitFor();console.log('blocked storage warning OK')

 }
}finally{await b.close();}
}
