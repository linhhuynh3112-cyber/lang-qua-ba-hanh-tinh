import {test} from 'node:test';
import assert from 'node:assert/strict';
import {activeVillage,newGame,makeVillage} from '../dist/world.js';
import {moveBread,breadStock,routes} from '../dist/bread-routes.js';
import {breadPanel} from '../dist/bread-panel.js';
import {changeVillage} from '../dist/commons.js';
import {serve,turnNumber} from '../dist/village-economy.js';
import {encodeSave,decodeSave,usable} from '../dist/store.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';

const start=()=>newGame('earth','valley','human','female',82);
const reload=s=>decodeSave(encodeSave(s));
const option=(s,to)=>routes(s).options.find(r=>r.to===to);
const token=(s,op)=>[s.active,s.rev,op].join('/');
const total=s=>Object.values(s.worlds).reduce((n,v)=>n+(v.pantry?.bread||0)+(v.freight?.lot?.qty||0),0);
function move(s,op){
 assert.equal(moveBread(s,token(s,op)),'',op);
 s.rev++;
 assert.ok(usable(s));
}
function denied(s,t){
 const before=encodeSave(s);
 assert.ok(moveBread(s,t),t);
 assert.equal(encodeSave(s),before);
}
function villages(){
 const s=start();
 s.worlds.moon=makeVillage('moon','plain',44);
 s.worlds.mars=makeVillage('mars','plain',99);
 activeVillage(s).pantry={bread:5,flour:2};
 activeVillage(s).buildings['-1,0'].level=2;
 return s;
}

test('from the first harvest to the first school order, without a second debit',()=>{
 const s=start();
 denied(s,token(s,'load/school/one'));
 assert.ok(serve(s,'books',0,{recipe:'food'}).sent);
 for(const item of ['flour','flour','bread'])assert.equal(changeVillage(s,s.rev+'/cook/'+item),'');
 const stock=structuredClone(s.supplies);
 assert.equal(total(s),3);
 assert.equal(option(s,'school').price,6);
 const original=token(s,'load/school/one');
 move(s,'load/school/one');
 denied(s,original);
 assert.equal(total(s),3);
 const delivery=token(s,'deliver/school');
 move(s,'deliver/school');
 denied(s,delivery);
 denied(s,token(s,'deliver/school'));
 assert.equal(s.wallet.math,34);
 assert.equal(option(s,'school').price,5);
 assert.equal(total(s),2);
 assert.deepEqual(s.supplies,stock);
 assert.equal(turnNumber(s),1);
});

test('school demand only recovers with local shifts, never on preview or reload',()=>{
 let s=villages();
 move(s,'load/school/max');
 move(s,'deliver/school');
 assert.equal(s.wallet.math,38);
 assert.equal(option(s,'school').room,0);
 denied(s,token(s,'load/school/one'));
 const before=encodeSave(s);
 for(let i=0;i<4;i++)breadPanel(s,(_,label)=>label);
 assert.equal(encodeSave(s),before);
 s.active='moon';s.counts.math=2;
 assert.ok(serve(s,'books',0).sent);
 s.active='earth';s=reload(s);
 assert.equal(option(s,'school').room,0);
 for(let i=1;i<=2;i++){
  assert.ok(serve(s,'books',i).sent);
  s=reload(s);
  assert.equal(option(s,'school').room,i);
 }
 assert.equal(option(s,'school').price,6);
});

test('recheck unloading after destination fills, redirect the same lot without minting stock',()=>{
 let s=villages();
 s.worlds.moon.pantry={bread:9,flour:2};
 move(s,'load/moon/max');
 const id=activeVillage(s).freight.lot.id;
 s.active='moon';
 assert.equal(changeVillage(s,s.rev+'/cook/bread'),'');
 s.rev++;
 s.active='earth';s=reload(s);
 assert.equal(total(s),17);
 denied(s,token(s,'deliver/moon'));
 move(s,'redirect/mars');
 assert.equal(activeVillage(s).freight.lot.id,id);
 denied(s,token(s,'deliver/moon'));
 move(s,'deliver/mars');
 assert.equal(s.worlds.moon.pantry.bread,12);
 assert.equal(s.worlds.mars.pantry.bread,2);
 assert.equal(total(s),17);
 assert.equal(s.wallet.math,28);
 assert.deepEqual(activeVillage(reload(s)).freight.last,{id,to:'mars',qty:2,gold:0});
});

test('reserved places protect returns from both fresh batches and incoming carts',()=>{
 const s=villages(),v=activeVillage(s);
 v.pantry.bread=10;
 move(s,'load/school/max');
 assert.deepEqual(breadStock(s,v),{shelf:8,aboard:2,capacity:12,free:2});
 assert.match(changeVillage(s,s.rev+'/cook/bread'),/đầy/);
 assert.ok(changeVillage(s,s.rev+'/sell'));
 assert.ok(changeVillage(s,s.rev+'/freight/moon'));
 s.active='moon';activeVillage(s).pantry={bread:3};
 activeVillage(s).buildings['-1,0'].level=3;
 assert.equal(option(s,'earth').max,2);
 move(s,'load/earth/max');move(s,'deliver/earth');
 assert.ok(changeVillage(s,s.rev+'/freight/earth'));
 denied(s,token(s,'load/earth/one'));
 s.active='earth';
 move(s,'return');
 denied(s,token(s,'return'));
 assert.equal(v.pantry.bread,12);
 assert.equal(total(s),13);
 assert.equal(v.pantry.flour,2);
});

test('closed school and lost cart access allow rerouting or an unconditional return',()=>{
 const s=villages(),v=activeVillage(s);
 move(s,'load/school/max');
 const block=(x,y)=>v.buildings[x+','+y]={x,y,type:'garden',level:1};
 block(0,-1);block(2,-1);block(1,-2);block(1,0);
 denied(s,token(s,'deliver/school'));
 move(s,'redirect/market');
 block(-2,0);block(-1,1);block(-1,-1);block(0,0);
 assert.equal(routes(s).seats,0);
 denied(s,token(s,'deliver/market'));
 move(s,'return');
 assert.equal(v.pantry.bread,5);
});

test('price counts loaded bread and updates on supply changes, not cart movement',()=>{
 const s=villages(),v=activeVillage(s);
 move(s,'load/market/max');
 assert.equal(option(s,'market').price,3);
 assert.equal(changeVillage(s,s.rev+'/cook/bread'),'');
 s.rev++;
 assert.equal(option(s,'market').price,2);
 move(s,'deliver/market');
 assert.equal(s.wallet.math,32);
 assert.equal(v.pantry.bread,6);
 assert.equal(option(s,'market').price,3);
});

test('reject malformed actions, wrong village and unsafe credit without side effects',()=>{
 const s=villages();
 for(const op of ['load/earth/one','load/__proto__/max','load/market/0','load/moon/max/1','redirect/mars','return'])denied(s,token(s,op));
 denied(s,'moon/0/load/school/one');
 move(s,'load/market/one');
 for(const op of ['load/market/one','return/moon','redirect/market','deliver/market/2','deliver/mars'])denied(s,token(s,op));
 s.wallet.math=Number.MAX_SAFE_INTEGER;
 denied(s,token(s,'deliver/market'));
 move(s,'return');
});

test('older saves, technologies and corrupted freight data',()=>{
 const s=villages(),v=activeVillage(s);
 delete s.history;
 s.era=3;
 v.buildings['-2,0']={type:'market',level:2,x:-2,y:0};
 assert.equal(breadStock(s,v).capacity,30);
 assert.equal(routes(s).seats,5);
 assert.equal(reload(s).worlds.earth.freight,undefined);
 const lot={qty:1,id:1,to:'moon'};
 s.rev=1;
 for(const f of [null,[],{lot:null},{lot:{...lot,id:2}},{lot:{...lot,to:'earth'}},{lot:{...lot,to:'<img>'}},
  {lot:{...lot,qty:6}},{lot:{...lot,qty:-1}},{lot:{...lot,qty:1.1}},{school:{at:1,left:1}},
  {school:{at:0,left:3}},{last:{...lot,gold:2}},{lot,last:{...lot,gold:0}}]){
  v.freight=f;assert.equal(usable(s),false);
 }
 v.freight={lot};v.pantry.bread=30;
 assert.equal(usable(s),false);
});

test('two tabs, stale delivery and recovery of an in-flight snapshot',async()=>{
 const map=new Map(),db={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const s=villages();
 move(s,'load/market/max');
 const {raw}=commit(s,null,db),a=inspect(db).state,b=inspect(db).state;
 const stale=token(b,'deliver/market');
 move(a,'deliver/market');move(b,'redirect/school');
 const saved=commit(a,raw,db);
 assert.throws(()=>commit(b,raw,db),/khác/);
 assert.equal(inspect(db).state.wallet.math,34);
 await replaceSave(decodeSave(raw),saved.raw,db,async()=>{});
 const restored=inspect(db).state;
 denied(restored,stale);
 assert.equal(restored.wallet.math,28);
 assert.equal(total(restored),5);
 move(restored,'deliver/market');
 assert.equal(restored.wallet.math,34);
 assert.equal(total(restored),3);
});

test('600 shipments across three villages reconcile after loading, rerouting and unloading',()=>{
 let s=villages();
 const worlds=Object.keys(s.worlds);
 s.era=3;s.supplies={food:1200,books:3,craft:2};
 for(const v of Object.values(s.worlds))v.pantry={bread:4,flour:0};
 let bread=12,gold=28,food=1200;
 for(let i=0;i<600;i++){
  s.active=worlds[i%3];
  const v=activeVillage(s);
  if(v.pantry.bread<4){
   for(const item of ['flour','bread'])assert.equal(changeVillage(s,s.rev+'/cook/'+item),'');
   food-=2;bread+=4;
  }
  const target=worlds[(i+1)%3];
  const dest=i%4===0&&option(s,target).max?target:'market';
  const qty=option(s,dest).max;
  move(s,'load/'+dest+'/max');s=reload(s);
  assert.equal(total(s),bread);
  if(i%7===0)move(s,'return');
  else{
   if(dest!=='market'&&i%5===0)move(s,'redirect/market');
   const to=activeVillage(s).freight.lot.to;
   if(to==='market'){
    gold+=qty*Math.max(1,4-Math.floor((activeVillage(s).pantry.bread+qty)/4));
    bread-=qty;
   }
   move(s,'deliver/'+to);
  }
  s=reload(s);
  assert.equal(total(s),bread);
  assert.deepEqual(s.supplies,{food,books:3,craft:2});
  assert.deepEqual(s.wallet,{math:gold,vi:20,en:8});
  for(const w of Object.values(s.worlds))assert.ok(w.pantry.bread>=0&&w.pantry.bread<=18);
 }
});
