import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,makeVillage,activeVillage,PLANETS} from '../dist/world.js';
import {climate} from '../dist/climate.js';
import {calendar,fairs,finishFair,shareBread} from '../dist/seasonal-fairs.js';
import {moveBread} from '../dist/bread-routes.js';
import {decodeSave,encodeSave,usable,save,readSave,nextQuestion} from '../dist/store.js';
import {inspect,commit,replaceSave} from '../dist/save-history.js';
import {availableTurns} from '../dist/village-economy.js';

const span=80*60000,now=Date.parse('2026-12-12T08:00:00+07:00');
const start=()=>newGame('earth','valley','human','female',82);
const solve=(s,t)=>{const c=calendar(s,t);return finishFair(s,c.token,fairs[c.season].slots,t);};
function storage(){
 const map=new Map();
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
}

test('A fair follows the natural calendar on each planet including exact boundaries and previews',()=>{
 const s=start();
 for(const p in PLANETS)for(let seed=0;seed<96;seed++){
  const v=s.worlds[p]=makeVillage(p,'valley',seed);s.active=p;
  const edge=calendar(s,now).nextFair;
  assert.ok(edge>now&&edge<=now+span);
  for(let i=0;i<4;i++){
   const t=edge+i*span,c=calendar(s,t),before=calendar(s,t-1);
   assert.equal(c.season,(before.season+1)%4);
   assert.equal(c.nextFair,t+span);
   assert.equal(c.season,climate(v,t/1000).season);
   assert.equal(before.season,climate(v,Math.floor((t-1)/1000)).season);
   assert.equal(climate(v,t/1000,'sun').season,0);
   assert.deepEqual(calendar(s,t),c);
  }
 }
});

test('Each puzzle accepts exactly its three positions in any order, with no spending or lesson changes',()=>{
 let s=start();
 nextQuestion(s,'math','add',0);
 s.supplies={food:0,books:0,craft:0};
 activeVillage(s).service={runs:1,last:'food',served:{food:2,books:0,craft:0}};
 assert.equal(availableTurns(s),0);
 const first=calendar(s,now).nextFair;
 const answers=[[1,3,5],[2,3,4],[1,2,5],[2,3,5]];
 for(let i=0;i<4;i++){
  const t=first+i*span,{season,token}=calendar(s,t),before=structuredClone(s);
  for(let a=1;a<=3;a++)for(let b=a+1;b<=4;b++)for(let c=b+1;c<=5;c++){
   const picks=[a,b,c];
   if(String(picks)===String(answers[season]))continue;
   const r=finishFair(s,token,picks,t);
   assert.equal(r.correct,false);assert.ok(r.message);
  }
  for(const invalid of [null,[],[1,1,1],answers[season].map(String),[...answers[season],4]]){
   assert.equal(finishFair(s,token,invalid,t).correct,false);
  }
  assert.deepEqual(s,before);
  assert.deepEqual(finishFair(s,token,answers[season].toReversed(),t),{correct:true});
  (activeVillage(before).fairStamps??=[]).push(season);
  s=decodeSave(encodeSave(s));
  assert.deepEqual(s,before);
  assert.equal(solve(s,t).readOnly,true);assert.deepEqual(s,before);
 }
 assert.equal(activeVillage(s).fairStamps.length,4);
});

test('Missed fairs return without catch-up rewards or erasing earlier stamps',()=>{
 const s=start(),t=calendar(s,now).nextFair;
 assert.ok(solve(s,t).correct);
 const before=structuredClone(s);
 assert.equal(solve(s,t+400*span).readOnly,true);
 assert.deepEqual(s,before);
 assert.ok(solve(s,t+401*span).correct);
 assert.deepEqual(activeVillage(s).fairStamps,[calendar(s,t).season,calendar(s,t+span).season]);
 assert.deepEqual(s.wallet,before.wallet);
});

test('Reject actions from another season, year, village or revision before spending or stamping',()=>{
 const s=start(),t=calendar(s,now).nextFair;
 activeVillage(s).pantry={bread:2};
 s.worlds.moon=makeVillage('moon','plain',activeVillage(s).seed);
 const {token}=calendar(s,t-1);
 function reject(time){
  const before=structuredClone(s);
  assert.ok(finishFair(s,token,fairs[calendar(s,time).season].slots,time).error);
  assert.ok(shareBread(s,token,time));assert.deepEqual(s,before);
 }
 assert.ok(shareBread(s,undefined,t));
 reject(t);reject(t-1+4*span);
 s.active='moon';reject(t-1);
 s.active='earth';s.rev++;reject(t-1);
});

test('Local bread only, once per Vietnam day even after a season changes or the clock moves back',()=>{
 const s=start(),v=activeVillage(s),midnight=Date.parse('2026-12-13T00:00:00+07:00');
 const give=t=>shareBread(s,calendar(s,t).token,t);
 assert.ok(give(now));
 v.pantry={bread:1};
 assert.equal(moveBread(s,'earth/0/load/market/one'),'');
 assert.ok(give(now));assert.equal(v.freight.lot.qty,1);
 assert.equal(moveBread(s,'earth/0/return'),'');
 v.pantry.bread=3;
 assert.equal(give(now),'');assert.ok(give(now+span));
 const last=calendar(s,midnight-1);
 assert.ok(last.donated);assert.equal(last.refreshAt,midnight);
 assert.ok(shareBread(s,last.token,midnight));
 assert.equal(give(midnight),'');assert.ok(give(midnight));assert.ok(give(now));
 assert.deepEqual(s.wallet,{math:28,vi:20,en:14});
 assert.equal(v.pantry.bread,1);assert.equal(v.fairStamps,undefined);
});

test('Keep village albums and daily limits separate while sharing one wallet',()=>{
 const s=start();
 for(const p in PLANETS){
  s.active=p;
  const v=s.worlds[p]=makeVillage(p,'plain',22);v.pantry={bread:2};
  assert.deepEqual(solve(s,now),{correct:true});
  assert.equal(shareBread(s,calendar(s,now).token,now),'');
 }
 assert.equal(s.wallet.en,17);
 for(const p in PLANETS){
  s.active=p;
  assert.ok(calendar(s,now).donated);
  assert.equal(activeVillage(s).pantry.bread,1);
  assert.equal(solve(s,now).readOnly,true);
 }
 assert.ok(usable(s));
});

test('Keep old fairDay and validate the optional album on import and restore',async()=>{
 const s=start(),db=storage(),v=activeVillage(s);
 v.fairDay=calendar(s,now).day;v.pantry={bread:1};
 const old=decodeSave(JSON.stringify(s));
 assert.ok(shareBread(old,calendar(old,now).token,now));
 assert.ok(solve(old,now).correct);save(old,db);
 const checkpoint=readSave(db);
 solve(old,now+span);save(old,db);
 await replaceSave(checkpoint,inspect(db).raw,db,async()=>{});
 const restored=readSave(db);
 assert.equal(solve(restored,now).readOnly,true);
 assert.ok(shareBread(restored,calendar(restored,now).token,now));
 assert.equal(restored.wallet.en,8);
 for(const bad of [null,3,{},[1,1],[4],[-1],[1.5],['0'],[0,1,2,3,0]]){
  v.fairStamps=bad;assert.throws(()=>decodeSave(encodeSave(s)));
 }
});

test('Two tabs cannot overwrite a newer stamp or duplicate a bread gift',()=>{
 const s=start(),db=storage();activeVillage(s).pantry={bread:3};save(s,db);
 for(const action of [d=>assert.ok(solve(d,now).correct),d=>assert.equal(shareBread(d,calendar(d,now).token,now),'')]){
  const a=inspect(db),b=inspect(db);
  for(const {state} of [a,b]){action(state);state.rev++;}
  commit(a.state,a.raw,db);
  assert.throws(()=>commit(b.state,b.raw,db),/cửa sổ khác/);
 }
 const end=readSave(db);
 assert.equal(end.wallet.en,11);assert.equal(activeVillage(end).pantry.bread,2);
 assert.equal(activeVillage(end).fairStamps.length,1);
});
