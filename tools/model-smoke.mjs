// Serve dist on port 8000 and install playwright-core. Run with
// CHROMIUM=/path/to/chromium node tools/model-smoke.mjs
// Optional SHOTS=docs writes the two screenshots used in the progress notes.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {newGame,makeVillage} from '../dist/world.js';
import {encodeSave,startPractice,STORAGE_KEY} from '../dist/store.js';
import {camera,project} from '../dist/model-render.js';
import {modelMesh} from '../dist/model.js';

const url='http://127.0.0.1:8000/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
 args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [width,height] of [[390,844],[768,1024]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,
   deviceScaleFactor:2,reducedMotion:width===768?'reduce':'no-preference'});
  const errors=[];
  context.on('page',page=>{
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  });
  context.setDefaultTimeout(30000);
  const p=await context.newPage(),session=await context.newCDPSession(p);
  const key=k=>p.keyboard.press(k);
  const tap=action=>p.locator('[data-act="'+action+'"]').first().tap();
  const status=text=>p.locator('.model-foot small').filter({hasText:text}).waitFor();
  const get=()=>p.evaluate(k=>localStorage.getItem(k),STORAGE_KEY);
  const paint=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
  const open=async()=>{await tap('village');await tap('model');await paint();};
  const capture=async name=>{
   if(!process.env.SHOTS)return;
   await paint();
   await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg',quality:88,scale:'css'});
  };
  const stage=p.locator('.model-stage'),selection=p.locator('.model-focus small');
  const value=()=>selection.textContent();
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
  await open();await status('WebGL');
  const small=await p.locator('dialog button,dialog select').evaluateAll(items=>items.filter(b=>{
   const r=b.getBoundingClientRect();
   return r.width<44||r.height<44||r.left<0||r.right>innerWidth;
  }).map(b=>b.outerHTML.slice(0,90)));
  assert.deepEqual(small,[]);
  if(width===390)await capture('sa-ban-3d');
  const before=await value();
  await drag(stage);assert.equal(await value(),before);
  await pinch(stage);assert.equal(await value(),before);
  assert.ok(parseInt(await p.locator('[data-act=reset-model]').textContent())>=190);
  await tap('reset-model');await p.locator('[data-act=reset-model]').filter({hasText:'100%'}).waitFor();await paint();
  const mesh=modelMesh(s.worlds.earth,{x:-2,y:-2},width===390?0:4);
  const school=mesh.tiles.find(t=>t.b?.type==='school');
  const box=await stage.boundingBox();
  const [w,h]=await p.locator('.town-model').evaluate(c=>[c.width,c.height]);
  for(let step=0;step<4;step++){
   const view=camera(w,h,{yaw:Math.PI/4+step*Math.PI/2,pitch:.67,zoom:1},school);
   const at=row=>project(row,school.i,school.j,school.z+1.02);
   const x=box.x+at(view.right)*box.width/w,y=box.y+at(view.down)*box.height/h;
   if(step%2)await p.mouse.click(x,y);
   else await p.touchscreen.tap(x,y);
   await paint();
   assert.match(await value(),/\(1, -1\)/,'roof at step '+step+' · '+await value());
   await stage.press('ArrowLeft');assert.doesNotMatch(await value(),/\(1, -1\)/);
   await p.locator('[data-act=turn-model][data-value="1"]').tap();await paint();
  }
  await p.selectOption('.model-find','1,-1');
  await stage.press('e');await stage.press('q');await stage.press('=');
  await p.locator('[data-act=zoom-model][data-value="1"]').click();await paint();
  assert.equal(await p.locator('[data-act=reset-model]').textContent(),'200%');
  if(width===768)await capture('truong-lang-3d');
  await p.locator('.town-model').evaluate(c=>c.getContext('webgl').getExtension('WEBGL_lose_context').loseContext());
  await status('Canvas 2D');await paint();
  assert.match(await value(),/\(1, -1\)/);
  await stage.press('ArrowLeft');await stage.press('ArrowRight');await stage.press('Enter');
  await p.waitForSelector('[data-act=room]');
  assert.equal(await p.locator('.build-inspector h2').textContent(),width===390?'Lều kể chuyện':'Trường làng');
  await tap('room');await key('Escape');await tap('cancel-build');
  await drag(p.locator('#scene'));await pinch(p.locator('#scene'));
  await p.locator('#scene').press('ArrowRight');await tap('centre');
  await tap('village');await tap('villagers');await tap('talk-resident');await tap('resident-follow');
  await p.selectOption('#day-preview','sun');await paint();
  await p.selectOption('#day-preview','night');await paint();
  await tap('visit-stop');
  assert.equal(await get(),raw);
  await tap('settings');await p.locator('.map-performance > summary').click();
  await p.selectOption('#map-mode','eco');
  await open();await status('Tiết kiệm');
  await tap('reset-model');await p.locator('[data-act=reset-model]').filter({hasText:'100%'}).waitFor();await paint();
  await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  await p.selectOption('.model-find','-1,-4');await tap('go-model');
  assert.equal(await p.locator('.build-inspector h2').textContent(),width===390?'Bãi hái quả':'Vườn cây');
  await tap('cancel-build');await open();await p.locator('dialog [data-act=village]').click();
  await tap('commons');await tap('model');await status('Tiết kiệm');await key('Escape');
  assert.equal(await get(),raw);
  // Deny context creation independently of eco mode and the loss event.
  await p.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:get.call(this,type,...args);};
  });
  await p.evaluate(()=>localStorage.removeItem('lang-map-mode'));
  await p.reload();await open();await status('bản nhẹ');await paint();
  assert.equal(await get(),raw);
  const other=await context.newPage();
  await other.goto(url);
  for(const planet of ['moon','mars']){
   s.worlds[planet]=makeVillage(planet,'plateau',44);
   s.active=planet;s.rev++;
   await other.evaluate(([k,v])=>localStorage.setItem(k,v),[STORAGE_KEY,encodeSave(s)]);
   await p.waitForSelector('dialog[open]',{state:'detached'});
   await open();await status('bản nhẹ');
   assert.match(await p.locator('.panel-heading p').textContent(),planet==='moon'?/Mặt Trăng/:/Sao Hỏa/);
   await p.selectOption('.model-find','-3,1');await paint();
   assert.match(await value(),/\(-3, 1\)/);
   assert.equal(await get(),encodeSave(s));
  }
  await tap('close');await other.close();await p.reload();await p.waitForSelector('#scene');
  assert.equal(await get(),encodeSave(s));
  assert.deepEqual(errors,[]);
  console.log(width,height,'OK',s.wallet,s.pending.subject);
  await context.close();
 }
}finally{await browser.close();}
