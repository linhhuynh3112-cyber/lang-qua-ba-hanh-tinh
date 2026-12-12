import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,activeVillage,makeVillage,spaceVillage,key,PLANETS,TERRAINS} from '../dist/world.js';
import {decodeSave,encodeSave,usable,nextQuestion,questionFrom,STORAGE_KEY} from '../dist/store.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';
import {availableTurns} from '../dist/village-economy.js';
import {rewardQuote} from '../dist/reward-bonus.js';
import {invitation,kiteDesign,kiteToken,makeKite,places} from '../dist/kite.js';
import {kitePanel} from '../dist/kite-view.js';
import {paintKite} from '../dist/kite-art.js';

const start=()=>newGame('earth','valley','human','female',82);
const reload=s=>decodeSave(encodeSave(s));
const page=s=>kitePanel(s,(_,label,cls,value)=>'['+value+'] '+label).body;
function finishStep(s,ribbon=1){
 const v=activeVillage(s),step=v.kite?.step??0;
 const {place,bows,design}=invitation(v);
 const token=kiteToken(s),answer=[place,bows,design][step];
 assert.ok(page(s).includes('['+token+'/'+(step===1?'bows':answer)+']'));
 assert.ok(makeKite(s,token,answer,ribbon).message);
 assert.equal(v.kite.step,step+1);
 const after=structuredClone(s);
 assert.ok(makeKite(s,token,answer,ribbon).error);
 assert.deepEqual(s,after);
 s.rev++;
}

test('all invitations have a real starter and exactly one fitting length and paper design',()=>{
 const options=new Set();
 for(const planet in PLANETS)for(const terrain in TERRAINS)for(let seed=0;seed<192;seed++){
  const v=makeVillage(planet,terrain,seed);
  const {place,site,length,cut,bows,design}=invitation(v);
  assert.equal(site.type,place);assert.ok(site.starter);
  assert.deepEqual([1,2,3,4,5,6,7,8].filter(n=>n*cut+10===length),[bows]);
  const message=kiteDesign(design).message;
  assert.deepEqual([0,1,2,3].filter(i=>message.includes(i<2?'red':'blue')&&message.includes(i%2?'heart':'star')),[design]);
  options.add([place,cut,bows,design].join('/'));
 }
 assert.equal(options.size,192);
});

test('a lesson in progress survives all three decisions, including bonuses and reloads with an empty store',()=>{
 let s=start();
 s.wallet={math:0,vi:0,en:0};s.bonusCarry={math:99,vi:99,en:99};
 nextQuestion(s,'math','m-add',0);
 const pending=questionFrom(s);
 for(const [k,id,base] of [['vi','vi-reading',10],['math','m-divide',12],['en','en-vocabulary',8]]){
  const before=structuredClone(s),quote=rewardQuote(s,k,base);
  finishStep(s);s=reload(s);
  assert.deepEqual(s.wallet,{...before.wallet,[k]:quote.amount});
  assert.deepEqual(s.bonusCarry,{...before.bonusCarry,[k]:quote.carry});
  assert.deepEqual(s.counts,{...before.counts,[k]:1});
  assert.equal(s.progress[k][id],1);assert.equal(availableTurns(s),availableTurns(before)+1);
  assert.deepEqual(questionFrom(s),pending);assert.equal(s.supplies,undefined);
 }
 const done=structuredClone(s);
 assert.match(page(s),/5 nơ hồng/);assert.doesNotMatch(page(s),/data-bows/);
 assert.ok(makeKite(s,kiteToken(s),3).error);assert.deepEqual(s,done);
});

test('feedback distinguishes a wrong stop, short or long ribbon, wrong colour and wrong shape without spending',()=>{
 const s=start(),{place,cut,bows,design}=invitation(activeVillage(s));
 function miss(choice,pattern,ribbon=0){
  const before=structuredClone(s);
  assert.match(makeKite(s,kiteToken(s),choice,ribbon).error,pattern);assert.deepEqual(s,before);
 }
 for(const p of places)if(p!==place)miss(p,/Vy/);
 finishStep(s);
 miss(bows-1,new RegExp('dư '+cut));miss(bows+1,new RegExp('thiếu '+cut));
 for(const n of [null,'5',NaN,1.5,-1,9])miss(n,/Chọn số/);
 miss(bows,/Chọn số/,2);
 finishStep(s);
 miss(design^2,/Màu diều/);miss(design^1,/Đúng màu/);miss('3',/Chọn một/);
});

test('a stale answer cannot follow a player to another planet or another turn',()=>{
 let s=start();
 for(const p of ['moon','mars'])s.worlds[p]=makeVillage(p,'coast',0);
 const token=kiteToken(s);
 s.active='moon';assert.ok(makeKite(s,token,'school').error);
 s.active='earth';s.rev++;assert.ok(makeKite(s,token,'school').error);
 s.supplies={books:1,food:2,craft:0};
 for(const p in PLANETS){
  s.active=p;
  assert.equal(activeVillage(s).kite,undefined);
  for(let step=0;step<3;step++){finishStep(s,p==='moon'?0:1);s=reload(s);}
 }
 assert.deepEqual(Object.values(s.worlds).map(v=>v.kite.ribbon),[1,0,1]);
 assert.deepEqual(s.supplies,{books:1,food:2,craft:0});
 assert.deepEqual(s.counts,{math:3,vi:3,en:3});
});

test('the invitation follows a compact starter after spacing and uses the name of its period',()=>{
 const s=start(),v=activeVillage(s);
 assert.match(page(s),/Lều kể chuyện/);
 delete v.layout;delete s.history;
 const original=[[-2,-2],[-3,0],[-1,-2],[0,-1],[-1,0],[0,0]];
 v.buildings=Object.fromEntries(Object.values(v.buildings).map((b,i)=>{
  const [x,y]=original[i];return [key(x,y),{...b,x,y}];
 }));
 assert.match(page(decodeSave(JSON.stringify(s))),/Trường làng/);
 finishStep(s);assert.match(page(s),/Trường làng \(0, -1\)/);
 const before={...s.wallet};
 assert.ok(spaceVillage(v));assert.match(page(reload(s)),/Trường làng \(1, -1\)/);
 assert.deepEqual(s.wallet,before);assert.equal(v.kite.step,1);
});

test('invalid progress, missing destinations and impossible ribbons cannot be loaded',()=>{
 const s=start(),v=activeVillage(s);
 for(const k of [null,0,[],{step:0},{step:4},{step:'1'},{step:1,ribbon:1},{step:2},{step:3,ribbon:-1},{step:2,ribbon:'0'}]){
  v.kite=k;assert.ok(!usable(s));assert.throws(()=>reload(s));
 }
 v.kite={step:3,ribbon:1};assert.ok(usable(s));
 delete v.buildings['1,-1'];assert.ok(!usable(s));
});

test('two tabs and restoring the last unfinished step cannot duplicate a reward',async()=>{
 const s=start();finishStep(s);finishStep(s);
 const rows=new Map([[STORAGE_KEY,encodeSave(s)]]);
 const db={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};
 const a=inspect(db),b=inspect(db);
 finishStep(a.state);finishStep(b.state);
 const {raw}=commit(a.state,a.raw,db);
 assert.throws(()=>commit(b.state,b.raw,db),/cửa sổ khác/);
 await replaceSave(s,raw,db,async()=>{});
 const restored=inspect(db);
 assert.ok(makeKite(restored.state,kiteToken(s),3).error);
 finishStep(restored.state);commit(restored.state,restored.raw,db);
 assert.deepEqual(inspect(db).state.wallet,a.state.wallet);
 assert.deepEqual(inspect(db).state.counts,{math:1,vi:1,en:1});
});

test('map paints the chosen ribbon and design only after their steps without changing the save',()=>{
 for(const seed of [0,48,96,144]){
  const s=start(),v=activeVillage(s);v.seed=seed;
  const plan=invitation(v);
  for(let step=1;step<=3;step++){
   finishStep(s,0);
   const before=structuredClone(s),fills=[];
   const c=new Proxy({fill(){fills.push(this.fillStyle);}},{get:(obj,k)=>obj[k]??(()=>{})});
   paintKite(c,100,100,125,v.kite,plan);
   assert.equal(fills.filter(f=>f==='#ffcb36').length,step>=2?plan.bows:0);
   assert.equal(fills.includes(plan.design<2?'#e34936':'#1768bc'),step===3);
   assert.deepEqual(s,before);
  }
 }
});
