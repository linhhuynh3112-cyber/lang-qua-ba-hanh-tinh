// Serve dist on port 8000. Install playwright-core separately, then run
// CHROMIUM=/path/to/chromium node tools/audio-smoke.mjs
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {newGame,makeVillage} from '../dist/world.js';
import {field} from '../dist/field.js';
import {encodeSave,STORAGE_KEY,nextQuestion} from '../dist/store.js';

// Tap the real Web Audio outputs. Chromium headless may keep both tabs
// visible, so exercise visibility events explicitly as well as shared storage.
function observe(){
 const connect=AudioNode.prototype.connect,disconnect=AudioNode.prototype.disconnect;
 window.clips=[];
 window.Audio=class extends Audio{
  constructor(url){super(url);window.clips.push(this);}
 };
 const meters=[],sources=new Set(),contexts=new Set();
 AudioNode.prototype.connect=function(target,...args){
  if(target===this.context.destination){
   contexts.add(this.context);
   const meter=this.context.createAnalyser();
   connect.call(this,meter);meters.push(meter);
  }
  if(this instanceof AudioScheduledSourceNode)sources.add(this);
  return connect.call(this,target,...args);
 };
 AudioNode.prototype.disconnect=function(...args){
  sources.delete(this);return disconnect.apply(this,args);
 };
 window.measure=()=>meters.map(m=>{
  const data=new Float32Array(m.fftSize);m.getFloatTimeDomainData(data);
  return Math.max(...data.map(Math.abs));
 });
 window.count=()=>[contexts.size,sources.size,[...contexts][0]?.state];
 window.hideTab=hidden=>{
  if(hidden)Object.defineProperty(document,'hidden',{configurable:true,value:true});
  else delete document.hidden;
  document.dispatchEvent(new Event('visibilitychange'));
 };
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--disable-gpu']});
const url='http://127.0.0.1:8000/';
try{
 for(const [width,height] of [[390,844],[768,1024]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,
   reducedMotion:width===768?'reduce':'no-preference'});
  await context.addInitScript(observe);
  const errors=[];
  context.on('page',p=>{
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
  });
  const p=await context.newPage();
  p.setDefaultTimeout(7000);
  const act=k=>p.locator('[data-act="'+k+'"]').first();
  const open=()=>act('settings').tap();
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),STORAGE_KEY);
  const signal=i=>p.waitForFunction(i=>window.measure()[i]>.0001,i);
  const silent=()=>p.waitForFunction(()=>window.count()[1]===0);
  const playing=()=>p.waitForFunction(()=>window.count()[1]>0&&window.count()[2]==='running');
  const level=k=>p.locator('[data-volume='+k+']');
  const toggle=k=>p.locator('[data-channel='+k+']');
  await p.goto(url);
  if(width===390){
   for(const n of [1,2])await p.locator('[data-act=step][data-value="'+n+'"]').tap();
   await act('start').tap();
  }else{
   const s=newGame('earth','valley','human','female',82);
   s.era=3;s.worlds.moon=makeVillage('moon','coast',25);s.worlds.mars=makeVillage('mars','plateau',5);
   s.fieldwork={...field(s),garden:3,beds:[0,1]};
   delete s.history;nextQuestion(s,'math','add',0);
   await p.evaluate(([key,raw])=>{
    localStorage.setItem(key,raw);localStorage.setItem('lang-village-audio','on');
    localStorage.setItem('lang-volume-env','.35');
   },[STORAGE_KEY,encodeSave(s)]);
   await p.reload();
  }
  await p.waitForSelector('#scene');
  const saved=await read();
  assert.equal(await p.evaluate(()=>window.count()[0]),0);
  await open();
  assert.equal(await toggle('music').isChecked(),width===768);
  assert.equal(await level('music').inputValue(),width===768?'35':'100');
  assert(await p.locator('.panel-body').evaluate(b=>b.scrollWidth===b.clientWidth));
  assert(await p.locator('.mix-row label,.mix-row input[type=range], [data-act=mute]')
   .evaluateAll(els=>els.every(el=>el.getBoundingClientRect().height>=44)));
  await toggle('music').check();
  await level('music').press('Home');
  if(width===390)await silent();
  await level('music').press('ArrowRight');
  assert.equal(await level('music').inputValue(),'1');
  await level('music').fill('60');await signal(0);
  await toggle('env').check();await level('env').fill('45');
  await toggle('feedback').check();await signal(2);
  await p.locator('#sky-preset').selectOption('rain');await signal(1);
  await open();await toggle('music').uncheck();await signal(1);
  await level('env').fill('0');await silent();
  await level('env').fill('45');await toggle('music').check();await signal(0);
  await act('mute').dblclick();await playing();
  await act('mute').tap();await silent();
  await p.waitForFunction(()=>window.count()[2]==='suspended');
  await act('mute').press('Enter');await signal(0);
  await act('close').tap();
  await p.locator('.dock [data-act=learn]').tap();await silent();
  await p.keyboard.press('Escape');await playing();
  await act('world').tap();await act('neighbours').tap();await act('visit-neighbour').tap();
  await playing();await act('neighbours').tap();await silent();
  await p.keyboard.press('Escape');await playing();
  for(let i=0;i<5;i++){
   await p.evaluate(()=>window.hideTab(true));await silent();
   await p.evaluate(()=>window.hideTab(false));await playing();
  }
  assert.equal(await p.evaluate(()=>window.count()[0]),1);
  await p.evaluate(()=>window.hideTab(true));
  const other=await context.newPage();await other.goto(url);
  await other.locator('[data-act=settings]').tap();
  await other.locator('[data-act=mute]').tap();
  await p.waitForFunction(()=>localStorage.getItem('lang-audio-muted')==='true');
  await other.close();await p.bringToFront();await p.evaluate(()=>window.hideTab(false));
  await open();await silent();
  assert.equal(await act('mute').textContent(),'Bật lại');
  await act('mute').tap();await playing();
  assert.deepEqual(await read(),saved);
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await context.setOffline(true);await p.reload();await open();
  assert.equal(await level('music').inputValue(),'60');
  assert.equal(await level('env').inputValue(),'45');
  await signal(0);await act('close').tap();
  assert.deepEqual(await read(),saved);
  if(width===768){
   await p.locator('.dock [data-act=quest]').tap();
   await p.locator('dialog [data-act=field-go][data-value=garden]').tap();
   await p.locator('[data-value="voice:1"]').tap();
   await p.waitForFunction(()=>window.clips[0]?.currentTime>0);
   await p.locator('[data-value="voice:0.78"]').tap();
   await p.waitForFunction(()=>window.clips[1]?.currentTime>0);
   assert(await p.evaluate(()=>window.clips[0].paused&&window.clips[1].playbackRate===.78));
   await p.keyboard.press('Escape');await playing();
   assert(await p.evaluate(()=>window.clips.every(clip=>clip.paused)));
   for(const planet of ['moon','mars','earth']){
    await act('world').tap();await silent();
    await p.locator('[data-act=switch-world][data-value='+planet+']').tap();
    await playing();await signal(0);
    const now=await read();
    assert.equal(now.active,planet);
    for(const k of ['pending','wallet','supplies'])assert.deepEqual(now[k],saved[k]);
   }
  }
  assert.deepEqual(errors,[]);
  console.log(width,height,'OK',await p.evaluate(()=>window.count()));
  await context.close();
 }
}finally{await browser.close();}
