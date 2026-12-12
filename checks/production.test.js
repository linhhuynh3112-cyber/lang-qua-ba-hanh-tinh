import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,activeVillage,capacity} from '../dist/world.js';
import {usable} from '../dist/store.js';
import {forecast,serve,goods} from '../dist/village-economy.js';
import {canReplay,report,stages,paintProduction} from '../dist/production.js';

const initial=()=>newGame('earth','valley','human','female',82);

test('each receipt balances all stocks and replays leave saved progress alone',()=>{
 const s=initial(),v=activeVillage(s);
 s.supplies={food:4,books:2,craft:0};
 const {receipt:r}=serve(s,'food',0),saved=JSON.stringify(s);
 assert.deepEqual(r.before,{food:4,books:2,craft:0});
 for(const k of Object.keys(goods)){
  assert.equal(r.before[k]+r.output[k]-(k===r.kind?r.sent:0),r.after[k]);
  assert.equal(r.after[k],s.supplies[k]);
 }
 assert.ok(usable(JSON.parse(saved)));
 assert.equal(saved.includes('receipt'),false);
 for(let n=0;n<3;n++)assert.match(report(r,v,x=>x,()=>'').body,/Hàng đến từ đâu/);
 assert.equal(typeof serve(s,'food',0),'string');
 assert.equal(JSON.stringify(s),saved);
 s.supplies.food++;
 assert.notEqual(r.after.food,s.supplies.food);
});

test('farm bonuses, class output and village bonuses have separate origins',()=>{
 const s=initial(),v=activeVillage(s);
 const school=Object.values(v.buildings).find(b=>b.type==='school');
 school.track='food';school.level=3;
 v.specialty='food';v.stall='food';
 v.service={runs:1,served:{food:0,books:8,craft:0},last:'books'};
 const f=forecast(s);
 assert.equal(f.sites.find(b=>b.type==='school').made.food,2);
 const garden=f.sites.find(b=>b.type==='garden');
 assert.equal(garden.made.food,capacity(garden,s.race)+1);
 assert.equal(f.bonus.food,2);
 for(const k in goods)assert.equal(f.output[k],f.sites.reduce((n,b)=>n+(b.made[k]||0),f.bonus[k]));
});

test('blocked sites do not produce and moved or unfinished sites cannot replay',()=>{
 const s=initial(),v=activeVillage(s),g=forecast(s).sites.find(b=>b.type==='garden');
 assert.ok(canReplay(v,g));
 const b=v.buildings[g.x+','+g.y];
 b.startedAt=Date.now();assert.ok(!canReplay(v,g));delete b.startedAt;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const x=g.x+dx,y=g.y+dy;v.buildings[x+','+y]={x,y,type:'school',level:1};
 }
 assert.equal(forecast(s).sites.some(site=>site.type==='garden'),false);
 delete v.buildings[g.x+','+g.y];assert.ok(!canReplay(v,g));
});

test('all eight producer types support three steps and frozen reduced-motion views',()=>{
 const trace=(type,kind,period,time,step)=>{
  const calls=[];
  const c=new Proxy({},{get:(_,k)=>(...args)=>calls.push([k,...args])});
  paintProduction(c,{type,made:{[kind]:2}},50,100,80,time,true,false,period,step);
  return calls;
 };
 for(const [kind,list] of Object.entries({food:['garden','pond','greenhouse'],books:['school','library','centre'],craft:['workshop','station']})){
  for(const type of list)for(const period of [0,2,6]){
   assert.equal(stages(type,period).length,3);
   assert.deepEqual(trace(type,kind,period,0),trace(type,kind,period,42));
   assert.notDeepEqual(trace(type,kind,period,0,0),trace(type,kind,period,0,2));
  }
 }
 assert.ok(stages('school',0).includes('Khắc hình'));
});
