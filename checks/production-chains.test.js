import {test} from 'node:test';
import assert from 'node:assert/strict';
import {activeVillage,makeVillage,newGame} from '../dist/world.js';
import {availableTurns,forecast,goods,planShift,serve,turnNumber} from '../dist/village-economy.js';
import {openShift,shiftPlanner} from '../dist/shift-planner.js';
import {report,ledger} from '../dist/production.js';
import {changeVillage,villageBook} from '../dist/commons.js';
import {sendCargo} from '../dist/town-projects.js';
import {decodeSave,encodeSave,STORAGE_KEY} from '../dist/store.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';

const start=()=>newGame('earth','valley','human','female',82);
const zeros={food:0,books:0,craft:0};
const name=x=>x;
const button=(action,label,cls,value)=>action+' '+label+' '+value;
const ui=(s,choice)=>shiftPlanner(s,forecast(s),choice,name,button);
function workshop(v,level=3){
 v.buildings['-3,-2']={type:'workshop',x:-3,y:-2,level};
}
function balanced(r){
 for(const k of Object.keys(goods)){
  const made=r.sites.reduce((n,b)=>n+(b.made[k]||0),r.bonus[k]);
  assert.equal(r.output[k],made);
  assert.equal(r.after[k],r.before[k]+made-r.used[k]-(k===r.kind?r.sent:0));
  assert.ok(Number.isSafeInteger(r.after[k])&&r.after[k]>=0);
 }
}
test('a new village can reserve food for the project from the first shift',()=>{
 const s=start(),before=structuredClone(s),f=forecast(s),original=structuredClone(f);
 const choice={recipe:'food',one:true};
 const preview=planShift(f,'food',choice);
 assert.deepEqual(preview.before,zeros);
 assert.deepEqual(preview.used,{...zeros,books:2});
 assert.deepEqual(preview.after,{food:3,books:3,craft:0});
 assert.match(ui(s,choice),/3\/6 thực phẩm/);
 assert.deepEqual(f,original);
 assert.deepEqual(s,before);
 const {receipt:r}=openShift(s,'earth/0/0/food/food/1/one');
 balanced(r);
 assert.deepEqual(r,{...preview,number:1,planet:'earth'});
 assert.equal(activeVillage(s).service.served.food,1);
 assert.equal(availableTurns(s),0);
 assert.equal(sendCargo(s,1,'food',0),'');
 assert.equal(s.supplies.food,0);
 assert.equal(r.after.food,3);
 assert.deepEqual(s.wallet,before.wallet);
});

test('old village with no history, stock or service keeps the ordinary shift',()=>{
 const s=start();delete s.history;
 const old=decodeSave(JSON.stringify(s));
 const {receipt:r}=serve(old,'food',0);
 assert.equal(r.sent,2);
 assert.equal(r.chain,null);
 assert.deepEqual(r.used,zeros);
 assert.deepEqual(old.supplies,{...zeros,books:5});
 assert.deepEqual(decodeSave(encodeSave(old)),old);
});

test('insufficient ingredients and consumed deliveries do not debit stock or turns',()=>{
 const s=start(),v=activeVillage(s);
 const unchanged=structuredClone(s);
 assert.match(serve(s,'books',0,{recipe:'books'}),/thiếu 1 kiện dụng cụ/);
 assert.match(ui(s,{recipe:'books'}),/Xem cách mở workshop/);
 assert.doesNotMatch(ui(s,{recipe:'books'}),/serve-town/);
 assert.equal(typeof serve(s,'food',0,{recipe:'craft'}),'string');
 assert.deepEqual(s,unchanged);
 workshop(v);
 const before=structuredClone(s);
 assert.equal(typeof serve(s,'food',0,{recipe:'craft',batches:2}),'string');
 assert.match(serve(s,'books',0,{recipe:'craft',batches:3}),/thiếu 1 giỏ thực phẩm/);
 assert.deepEqual(s,before);
 const r=serve(s,'books',0,{recipe:'craft',batches:2}).receipt;
 assert.equal(r.sent,3);
 assert.deepEqual(s.supplies,{...zeros,craft:12});
 balanced(r);
});

test('blocked and low-level producers cannot run extra batches even with supplies',()=>{
 const s=start(),v=activeVillage(s);
 s.supplies={books:20,food:20,craft:20};
 const g=v.buildings['-1,-4'];
 assert.match(serve(s,'books',0,{recipe:'food',batches:2}),/1 mẻ/);
 g.level=3;
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const x=g.x+dx,y=g.y+dy;
  v.buildings[x+','+y]={x,y,type:'school',level:1};
 }
 const before=structuredClone(s);
 assert.match(serve(s,'books',0,{recipe:'food'}),/lối đi/);
 assert.match(ui(s,{recipe:'food'}),/garden \(-1, -4\)/);
 assert.deepEqual(s,before);
 delete v.buildings['-1,-3'];
 const r=serve(s,'food',0,{recipe:'food',batches:3}).receipt;
 assert.equal(r.sent,4);assert.equal(r.used.books,6);balanced(r);
});

test('a three-batch shift consumes stored and fresh ingredients once, including in replay',()=>{
 const s=start(),v=activeVillage(s);
 workshop(v);
 s.era=3;s.counts.math=230;s.supplies={food:1,books:0,craft:3};
 const options={recipe:'craft',batches:3,one:true};
 const preview=planShift(forecast(s),'books',options);
 const r=serve(s,'books',0,options).receipt;
 assert.deepEqual(s.supplies,{food:0,books:1,craft:17});
 assert.equal(r.chain.extra,6);balanced(r);
 const saved=encodeSave(s);
 for(let n=0;n<3;n++)assert.ok(report(r,v,name,button).body.includes(ledger(preview)));
 assert.equal(encodeSave(s),saved);
 assert.equal(typeof serve(s,'books',0,options),'string');
 assert.equal(encodeSave(s),saved);
});

test('a specialist school uses tools without multiplying market or class output',()=>{
 const s=start(),v=activeVillage(s);
 v.specialty='books';v.stall='books';
 v.buildings['1,-1'].track='craft';v.buildings['1,-1'].level=3;
 const r=serve(s,'books',0,{recipe:'books',batches:2}).receipt;
 assert.equal(r.bonus.books,2);
 assert.equal(r.output.books,15);
 assert.equal(r.output.craft,2);
 assert.deepEqual(r.used,{food:2,craft:2,books:0});
 balanced(r);
});

test('invalid, stale, cross-planet and exhausted requests are read only',()=>{
 const s=start(),before=structuredClone(s);
 for(const bad of ['moon/0/0/food/plain/1/max','earth/2/0/food/plain/1/max','earth/0/1/food/food/1/one',
  'earth/0/0/food/plain/2/one','earth/0/0/food/food/0.5/one','earth/0/0/food/food/-1/one',
  'earth/0/0/food/food/NaN/one','earth/0/0/food/__proto__/1/max','earth/0/0/food/food/1/all']){
  assert.equal(typeof openShift(s,bad),'string',bad);
 }
 assert.deepEqual(s,before);
 serve(s,'food',0);
 const saved=encodeSave(s);
 assert.match(serve(s,'food',1,{recipe:'food'}),/lượt/);
 assert.match(ui(s,{}),/Luyện tập/);
 assert.equal(encodeSave(s),saved);
});

test('two writers, reload and restore preserve the wallet, service counters and stock',async()=>{
 const data=new Map([[STORAGE_KEY,JSON.stringify(start())]]);
 const db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const a=inspect(db),b=inspect(db);
 for(const tab of [a,b]){
  assert.equal(openShift(tab.state,'earth/0/0/books/food/1/max').sent,3);
  tab.state.rev++;
 }
 const saved=commit(a.state,a.raw,db);
 assert.throws(()=>commit(b.state,b.raw,db),/khác/);
 assert.deepEqual(inspect(db).state,a.state);
 await replaceSave(decodeSave(a.raw),saved.raw,db,async()=>{});
 const recovered=inspect(db);
 assert.equal(availableTurns(recovered.state),1);
 assert.equal(recovered.state.supplies,undefined);
 assert.equal(typeof openShift(recovered.state,'earth/0/0/books/food/1/max'),'string');
 await replaceSave(decodeSave(saved.raw),recovered.raw,db,async()=>{});
 const {state}=inspect(db);
 assert.deepEqual(state.supplies,{...zeros,food:4});
 assert.deepEqual(state.wallet,a.state.wallet);
 assert.equal(availableTurns(state),0);
});

test('shift to flour to bread respects technology, capacity and missing ingredients',()=>{
 for(const era of [0,3]){
  const s=start(),v=activeVillage(s);
  s.era=era;
  const act=op=>{const err=changeVillage(s,s.rev+'/cook/'+op);if(!err)s.rev++;return err;};
  assert.match(act('flour'),/thiếu 2 giỏ/);
  assert.match(act('bread'),/thiếu 2 túi/);
  assert.equal(v.pantry,undefined);
  serve(s,'books',0,{recipe:'food'});
  assert.equal(s.supplies.food,4);
  assert.ok(villageBook(s,button).body.includes('Xay 2 giỏ thành '+(era?2:1)+' túi bột'));
  assert.equal(act('flour'),'');
  if(!era)assert.equal(act('flour'),'');
  assert.equal(act('bread'),'');
  assert.equal(s.supplies.food,era?2:0);
  assert.deepEqual(v.pantry,{flour:0,bread:era?4:3});
  v.pantry.bread=era?18:12;v.pantry.flour=2;
  const saved=encodeSave(s);
  assert.match(act('bread'),/đầy/);
  assert.equal(encodeSave(s),saved);
 }
});

test('600 shifts across mature villages reconcile after each reload',()=>{
 let s=start();s.counts.math=599;s.era=3;
 for(const p of ['moon','mars'])s.worlds[p]=makeVillage(p,'plain',99);
 for(const v of Object.values(s.worlds)){
  workshop(v);v.specialty='craft';v.stall='books';
  v.buildings['1,-1'].level=3;v.buildings['-1,-4'].level=3;
 }
 const wallet={...s.wallet},stock={...zeros};
 for(let n=0;n<600;n++){
  s.active=['earth','moon','mars'][n%3];
  const recipe=['food','books','craft'][Math.floor(n/3)%3];
  const {receipt:r}=serve(s,recipe,n,{recipe,batches:3,one:n%2===0});
  balanced(r);
  for(const k in goods)stock[k]+=r.output[k]-r.used[k]-(k===recipe?r.sent:0);
  s.rev++;s=decodeSave(encodeSave(s));
  assert.deepEqual(s.supplies,stock);
  assert.deepEqual(s.wallet,wallet);
 }
 assert.equal(turnNumber(s),600);assert.equal(availableTurns(s),0);
 for(const v of Object.values(s.worlds))assert.equal(v.service.runs,200);
});
