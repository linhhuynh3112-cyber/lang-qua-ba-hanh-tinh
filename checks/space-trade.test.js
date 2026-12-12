import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,makeVillage,activeVillage} from '../dist/world.js';
import {changeVillage,villageBook} from '../dist/commons.js';
import {moveBread} from '../dist/bread-routes.js';
import {availableTurns} from '../dist/village-economy.js';
import {newFlight,spacePanel} from '../dist/space-panel.js';
import {fly,flightPlan,kitchen} from '../dist/space-trade.js';
import {encodeSave,decodeSave,nextQuestion} from '../dist/store.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';

const reload=s=>decodeSave(encodeSave(s));
const button=(op,label)=>label;
function start(){
 const s=newGame('moon','valley','human','female',82);
 s.worlds.mars=makeVillage('mars','plateau',5);
 s.worlds.earth=makeVillage('earth','coast',25);
 s.era=3;s.supplies={food:4,books:2,craft:2};
 s.worlds.mars.pantry={bread:4,flour:0};
 nextQuestion(s,'math','add',0);
 return s;
}
const token=(s,route)=>[s.active,s.rev,route].join('/');
function send(s,route){
 const t=token(s,route),before=encodeSave(s),preview=flightPlan(s,t);
 assert.equal(encodeSave(s),before);
 assert.ok(preview.stops,preview.error);
 assert.deepEqual(fly(s,t),preview);
 s.rev++;
 for(const {planet,after} of preview.stops)assert.deepEqual(kitchen(s,s.worlds[planet]),after);
 denied(s,t);
}
function denied(s,t,action=fly){
 const before=encodeSave(s),reason=action(s,t);
 assert.equal(typeof reason,'string');assert.ok(reason,t);
 assert.equal(encodeSave(s),before);
 return reason;
}
function cook(s,product){
 const t=[s.rev,'special',product,s.active].join('/');
 assert.equal(changeVillage(s,t),'');
 s.rev++;
 denied(s,t,changeVillage);
}

test('single settlement shows a path to travel without allowing a transfer or changing the save',()=>{
 for(const p of ['earth','moon','mars']){
  const s=newGame(p,'plain','human','female',25),before=encodeSave(s);
  const view=spacePanel(s,button,p=>p,newFlight(s));
  assert.match(view.body,/Kỷ nguyên liên hành tinh/);
  assert.match(view.body,/Xem cây công nghệ/);
  assert.equal(encodeSave(s),before);
  denied(s,token(s,(p==='moon'?'mars':'moon')+'/flour/empty/1'));
  const book=villageBook(s,button).body;
  assert.equal(book.includes('Cối đá trăng'),p==='moon');
  assert.equal(book.includes('Lò gương'),p==='mars');
 }
});

test('lunar mill and solar oven use actual stock, one tool crate and the unlocked technology',()=>{
 for(const era of [0,3]){
  let s=start();s.era=era;
  const before=structuredClone(s.pending);
  cook(s,'flour');
  assert.equal(s.worlds.moon.pantry.flour,era?4:3);
  send(s,'mars/flour/bread/2');
  s=reload(s);s.active='mars';
  assert.deepEqual(activeVillage(s).pantry,{flour:2,bread:2});
  cook(s,'bread');
  assert.deepEqual(s.supplies,{food:2,books:2,craft:0});
  assert.deepEqual(activeVillage(s).pantry,{flour:0,bread:era?8:7});
  send(s,'moon/bread/empty/1');
  assert.deepEqual(reload(s).worlds.moon.pantry,{flour:era?2:1,bread:3});
  assert.deepEqual(s.pending,before);
  assert.deepEqual(s.wallet,{math:28,vi:20,en:8});
 }
});

test('failed batches never spend a crate, ingredients or a reserved place',()=>{
 const s=start();
 for(const t of ['0/special/bread/moon','0/special/flour/mars','0/special/flour/moon/x'])
  denied(s,t,changeVillage);
 s.supplies.food=1;
 denied(s,'0/special/flour/moon',changeVillage);
 s.supplies.food=2;s.worlds.moon.pantry={flour:15};
 denied(s,'0/special/flour/moon',changeVillage);
 s.active='earth';
 denied(s,'0/special/flour/earth',changeVillage);
 s.active='mars';
 denied(s,'0/special/bread/mars',changeVillage);
 activeVillage(s).pantry={flour:2,bread:13};
 assert.equal(moveBread(s,token(s,'load/market/max')),'');s.rev++;
 denied(s,'1/special/bread/mars',changeVillage);
 activeVillage(s).pantry.bread=0;s.supplies.craft=0;
 denied(s,'1/special/bread/mars',changeVillage);
 assert.equal(changeVillage(s,'1/cook/bread'),'');
 assert.equal(activeVillage(s).pantry.bread,4);
});

test('a blocked return leg cancels both legs, including when the cart holds the last places',()=>{
 const s=start(),v=activeVillage(s);
 v.pantry={bread:18,flour:4};
 assert.equal(moveBread(s,token(s,'load/market/max')),'');s.rev++;
 const t=token(s,'mars/flour/bread/2');
 assert.match(denied(s,t),/xe bánh/);
 assert.equal(moveBread(s,token(s,'return')),'');s.rev++;
 assert.equal(v.pantry.bread,18);
 send(s,'earth/bread/empty/2');
 s.worlds.mars.pantry.bread=1;
 denied(s,token(s,'mars/flour/bread/2'));
 s.worlds.mars.pantry.flour=18;
 denied(s,token(s,'mars/flour/bread/1'));
 s.worlds.mars.pantry.flour=17;
 send(s,'mars/flour/bread/1');
 assert.equal(v.pantry.bread,17);
 assert.equal(s.worlds.mars.pantry.flour,18);
});

test('only shelf stock can travel and only valid actions from the current village can run',()=>{
 const s=start();
 activeVillage(s).pantry={bread:2,flour:3};
 assert.equal(moveBread(s,token(s,'load/market/max')),'');s.rev++;
 for(const route of ['mars/bread/empty/1','moon/flour/empty/1','mars/flour/flour/2','earth/flour/bread/1',
  'mars/food/empty/2','mars/flour/craft/1','mars/flour/empty/0','mars/flour/empty/3',
  'mars/flour/empty/1/x','constructor/flour/empty/1','mars/toString/empty/1'])
  denied(s,token(s,route));
 const stale=token(s,'mars/flour/empty/1');
 s.active='earth';denied(s,stale);
 s.active='moon';send(s,'mars/flour/bread/2');
 assert.equal(moveBread(s,token(s,'return')),'');s.rev++;
 assert.deepEqual(activeVillage(reload(s)).pantry,{bread:4,flour:1});
});

test('two tabs, recovery and an old village with no history or spare turn',async()=>{
 const map=new Map(),db={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const s=start();delete s.history;
 s.worlds.moon.service={runs:1,last:'food',served:{food:2,books:0,craft:0}};
 assert.equal(availableTurns(s),0);
 cook(s,'flour');
 const {raw}=commit(s,null,db),a=inspect(db).state,b=inspect(db).state;
 const old=token(a,'mars/flour/bread/2');
 send(a,'mars/flour/bread/2');send(b,'earth/flour/empty/1');
 const saved=commit(a,raw,db);
 assert.throws(()=>commit(b,raw,db),/khác/);
 assert.deepEqual(inspect(db).state.worlds.moon.pantry,{flour:2,bread:2});
 await replaceSave(decodeSave(raw),saved.raw,db,async()=>{});
 const restored=inspect(db).state;
 denied(restored,old);
 assert.deepEqual(restored.worlds,s.worlds);
 send(restored,'mars/flour/bread/2');
 assert.deepEqual(restored.pending,s.pending);
 assert.equal(availableTurns(restored),0);
});

test('every directed route balances through 600 exchanges, including reloads and the existing truck',()=>{
 let s=start();
 for(const w of Object.values(s.worlds))w.pantry={flour:8,bread:8};
 assert.equal(moveBread(s,token(s,'load/market/max')),'');s.rev++;
 const before=structuredClone(s),worlds=Object.keys(s.worlds);
 for(let i=0;i<600;i++){
  const pair=Math.floor(i/2)%3,reverse=i%2;
  s.active=worlds[(pair+reverse)%3];
  const to=worlds[(pair+1-reverse)%3],size=1+Math.floor(i/6)%2;
  send(s,to+(i%8<4?'/bread/flour/':'/flour/bread/')+size);
  s=reload(s);
  const stocks=Object.values(s.worlds).map(w=>kitchen(s,w));
  assert.equal(stocks.reduce((n,w)=>n+w.aboard+w.bread,0),24);
  assert.equal(stocks.reduce((n,w)=>n+w.flour,0),24);
 }
 for(const p of worlds)assert.deepEqual(s.worlds[p].pantry,before.worlds[p].pantry);
 assert.deepEqual(s.worlds.moon.freight,before.worlds.moon.freight);
 for(const k of ['wallet','supplies','pending','counts'])assert.deepEqual(s[k],before[k]);
});
