import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame} from '../dist/world.js';
import {STORAGE_KEY,backupKey,decodeSave,encodeSave,previousSave,readSave,nextQuestion,questionFrom,grade,lessonHelp} from '../dist/store.js';
import {inspect,plan,commit,replaceSave,snapshot,limits,stale,noSpace,message} from '../dist/save-history.js';

const start=(seed=31)=>newGame('earth','valley','human','female',seed);
const quota=()=>new DOMException('Full','QuotaExceededError');
function memory(){
 const entries=new Map();
 return {
  getItem:k=>entries.get(k)??null,
  setItem(k,v){if(this.fail===k)throw quota();entries.set(k,v);},
  removeItem:k=>entries.delete(k)
 };
}

test('legacy schema 1, pending hint and reward survive file round trip without duplicate credit',()=>{
 const s=start();
 delete s.history;delete s.awards;
 nextQuestion(s,'en','en-past',1);
 const q=questionFrom(s);
 lessonHelp(s,q.id,'hint');
 const legacy=decodeSave(JSON.stringify(s));
 const copy=decodeSave(encodeSave(legacy));
 assert.deepEqual(copy,s);assert.equal(copy.pending.usedHint,true);
 assert.deepEqual(questionFrom(copy),q);
 assert.ok(grade(copy,q.id,q.answer,{en:3}).correct);
 const paid=copy.wallet.en;
 const reload=decodeSave(encodeSave(copy));
 assert.ok(grade(reload,q.id,q.answer,{en:3}).error);
 assert.equal(reload.wallet.en,paid);assert.equal(reload.counts.en,1);
});
test('refuse damaged files, invalid references, missing maps and unfamiliar versions',()=>{
 const copy=JSON.parse(encodeSave(start()));copy.wallet.en++;
 assert.throws(()=>decodeSave(JSON.stringify(copy)),/thay đổi/);
 for(const bad of ['{','null','[]','{"schema":2}',...[
  {active:'constructor'},{worlds:{}},{worlds:{earth:null}},{worlds:{earth:{...start().worlds.earth,buildings:{bad:null}}}},
  {race:'toString'},{progress:{math:{a:-1},vi:{},en:{}}}
 ].map(patch=>JSON.stringify({...start(),...patch}))])assert.throws(()=>decodeSave(bad));
});
test('blocked storage is different from an empty slot and an unreadable slot',()=>{
 const db=memory();assert.equal(inspect(db).raw,null);
 db.setItem(STORAGE_KEY,'{');assert.ok(inspect(db).warning);assert.equal(inspect(db).raw,'{');
 const blocked=inspect({getItem(){throw new DOMException('Denied','SecurityError');}});
 assert.equal(blocked.raw,undefined);assert.match(blocked.warning,/chặn/);
});
test('quota failure keeps both slots intact and a failed rotation still commits the main save',()=>{
 const db=memory();
 const a=commit(start(),null,db),b=commit(start(32),a.raw,db);
 db.fail=STORAGE_KEY;
 assert.throws(()=>commit(start(33),b.raw,db),e=>message(e)===noSpace);
 assert.equal(readSave(db).seed,32);assert.equal(previousSave(db).seed,31);
 db.fail=backupKey;
 assert.equal(commit(start(34),b.raw,db).rotated,false);
 assert.equal(readSave(db).seed,34);assert.equal(previousSave(db).seed,31);
});
test('restoring a damaged main slot preserves the last readable backup',async()=>{
 const db=memory();db.setItem(STORAGE_KEY,'{');db.setItem(backupKey,encodeSave(start()));
 await replaceSave(previousSave(db),'{',db);
 assert.equal(readSave(db).rev,1);assert.equal(previousSave(db).rev,0);
});
test('stale tabs cannot replace, reset or award over another turn even during archive writes',async()=>{
 const db=memory(),a=commit(start(),null,db);
 const racingWrite=async()=>commit({...start(),rev:1},a.raw,db);
 await assert.rejects(replaceSave(start(88),a.raw,db,racingWrite),{message:stale});
 await assert.rejects(replaceSave(null,a.raw,db),{message:stale});
 assert.throws(()=>commit(start(33),a.raw,db),{message:stale});
 assert.equal(readSave(db).rev,1);assert.equal(readSave(db).seed,31);
});
test('replacement increments revision and protects the exact previous state before reset',async()=>{
 const db=memory(),before={...start(),rev:42};
 const a=commit(before,null,db),rows=[];
 const protect=async(s,kind)=>rows.push(snapshot(s,kind));
 await replaceSave(start(99),a.raw,db,protect);
 assert.deepEqual(decodeSave(rows[0].raw),before);assert.equal(rows[0].kind,'safety');
 const restored=readSave(db);assert.equal(restored.rev,43);
 await replaceSave(null,db.getItem(STORAGE_KEY),db,protect);
 assert.equal(readSave(db),null);assert.deepEqual(decodeSave(rows[1].raw),restored);
});
test('when IndexedDB fails, reset requires a verified copy in the fallback slot',async()=>{
 const db=memory(),a=commit(start(),null,db);
 const fail=async()=>{throw quota();};
 db.fail=backupKey;
 await assert.rejects(replaceSave(null,a.raw,db,fail));
 assert.equal(db.getItem(STORAGE_KEY),a.raw);
 db.fail=null;
 await replaceSave(null,a.raw,db,fail);
 assert.equal(db.getItem(backupKey),a.raw);assert.equal(readSave(db),null);
});
test('a thousand updates and repeated resets never evict a manual checkpoint',()=>{
 const rows=new Map(),s=start();
 const insert=(kind,at)=>{
  const next=snapshot(s,kind,at);
  for(const key of plan([...rows.values()],next))rows.delete(key);
  rows.set(next.id,next);
 };
 for(let i=0;i<3;i++)insert('manual',i);
 assert.throws(()=>insert('manual',4),/3 mốc/);
 for(let i=0;i<1000;i++){s.rev=i;insert('auto',i*60000);if(i%10===0)insert('safety',i);}
 for(const kind in limits)assert.equal([...rows.values()].filter(r=>r.kind===kind).length,limits[kind]);
 assert.equal(decodeSave(rows.get('auto-31-99').raw).rev,999);
});
