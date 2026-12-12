import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,makeVillage,activeVillage,PLANETS,TERRAINS,found} from '../dist/world.js';
import {observe,survey} from '../dist/wildlife.js';
import {openSeed,seedPanel} from '../dist/seed-story.js';
import {watchCard} from '../dist/wildlife-view.js';
import {decodeSave,encodeSave,usable,STORAGE_KEY} from '../dist/store.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';

const seals={earth:'leaf',moon:'waves',mars:'sun'};
const start=(p='earth',t='valley')=>newGame(p,t,'human','female',82);
const reload=s=>decodeSave(encodeSave(s));
const buttons=(op,label,cls,value)=>`[${op}:${value}] ${label}`;
const page=s=>seedPanel(s,buttons,()=>'').body;
const token=s=>[s.rev,s.active,seals[s.active]].join('/');
function record(s,index){
 const {x,y}=survey(activeVillage(s))[index];
 assert.equal(observe(s,{planet:s.active,rev:s.rev,index,x,y}),'');
 s.rev++;
}
function collect(s){
 assert.ok(page(s).includes('[open-seed:'+token(s)+']'));
 assert.equal(openSeed(s,token(s)),'');
 s.rev++;
}

test('each suggested trail exists on the active map, any one real observation reveals the clue',()=>{
 for(const p in PLANETS)for(const t in TERRAINS){
  const s=start(p,t),before=structuredClone(s);
  const index={earth:1,moon:0,mars:2}[p],site=survey(activeVillage(s))[index];
  assert.ok(page(s).includes('[survey:'+index+']'));
  assert.ok(page(s).includes(`(${site.x}, ${site.y})`));
  assert.doesNotMatch(page(s),/open-seed/);
  assert.ok(openSeed(s,token(s)));assert.deepEqual(s,before);
  record(s,(index+1)%3);
  const resumed=reload(s),seen=survey(activeVillage(resumed))[(index+1)%3];
  assert.ok(page(resumed).includes(seen.name.toLowerCase()));
  assert.match(watchCard(seen,buttons,()=>'',true),/Đọc manh mối/);
  collect(resumed);
  assert.doesNotMatch(watchCard(seen,buttons,()=>'',false),/Đọc manh mối/);
 }
});

test('all six routes survive reload after each clue and letter, with one ending and no resource change',()=>{
 for(const a in PLANETS)for(const b in PLANETS){
  if(a===b)continue;
  const order=[a,b,Object.keys(PLANETS).find(p=>p!==a&&p!==b)];
  let s=start(a);
  s.era=3;s.supplies={food:4,books:3,craft:2};
  for(const p of order.slice(1))s.worlds[p]=makeVillage(p,'coast',51);
  for(const [i,p] of order.entries()){
   s.active=p;
   record(s,i);s=reload(s);
   const before=structuredClone(s);
   collect(s);s=reload(s);
   assert.deepEqual(s,{...before,seedIslands:order.slice(0,i+1),seedStory:i+1,rev:before.rev+1});
   assert.doesNotMatch(page(s),/open-seed/);
   assert.equal(page(s).match(/Thư từ /g).length,i+1);
   if(i<2)assert.ok(page(s).includes('[seed-travel:'+order[i+1]+']'));
   assert.equal(page(s).includes('Ra sân ngắm hoa'),i===2);
  }
  for(const p of order){
   s.active=p;
   const before=structuredClone(s);
   assert.ok(openSeed(s,token(s)));
   assert.equal((page(s).match(/seed-view/g)||[]).length,1);
   assert.deepEqual(s,before);
  }
 }
});

test('wrong seals give planet-specific hints and stale or malformed choices never change progress',()=>{
 const hints=new Set();
 for(const p in PLANETS){
  const s=start(p);record(s,1);
  const before=structuredClone(s);
  for(const [other,seal] of Object.entries(seals)){
   if(other===p)continue;
   const message=openSeed(s,'1/'+p+'/'+seal);
   assert.match(message,/Nắp hộp/);hints.add(message);
   assert.ok(openSeed(s,'1/'+other+'/'+seals[p]));
  }
  for(const bad of ['',token(s)+'/extra','0/'+p+'/'+seals[p],'1/'+p+'/'])assert.ok(openSeed(s,bad));
  assert.deepEqual(s,before);collect(s);
  const after=structuredClone(s);
  assert.ok(openSeed(s,token(s)));assert.deepEqual(s,after);
 }
 assert.equal(hints.size,3);
});

test('the story respects era, establishment cost and the three-building rule',()=>{
 const s=start();record(s,2);collect(s);
 assert.match(page(s),/Kỷ nguyên liên hành tinh/);
 assert.doesNotMatch(page(s),/seed-travel|settle:/);
 s.era=3;
 assert.match(page(s),/settle:moon/);
 const before=structuredClone(s);
 assert.ok(found(s,'moon','plain'));assert.deepEqual(s,before);
 s.wallet={math:42,vi:30,en:16};
 assert.equal(found(s,'moon','plain'),'');
 assert.deepEqual(s.wallet,{math:0,vi:0,en:0});
 record(s,0);collect(s);
 assert.match(page(s),/3 công trình/);assert.match(page(s),/Xây ở Mặt Trăng · 0\/3/);assert.doesNotMatch(page(s),/settle:mars/);
 for(let x=2;x<5;x++)activeVillage(s).buildings[x+',1']={x,y:1,level:1,type:'house'};
 assert.match(page(s),/settle:mars/);
});

test('old survey positions, partial saves and completed villages need no new fields',()=>{
 const s=start();s.worlds.earth.foundSites=[1];
 assert.match(page(reload(s)),/\(2, 2\)/);
 s.worlds.mars=makeVillage('mars','plain',42);
 s.seedStory=1;s.seedIslands=['mars'];
 assert.match(page(reload(s)),/Thư từ Sao Hỏa/);
 collect(s);s.worlds.moon=makeVillage('moon','plain',24);
 s.seedStory=3;s.seedIslands.push('moon');
 const old=decodeSave(JSON.stringify(s));
 assert.match(page(old),/Lời hẹn của ba làng/);
 assert.doesNotMatch(page(old),/open-seed|seed-travel/);assert.deepEqual(old,s);
});

test('reject missing, duplicate or non-string planet keys and inconsistent counts',()=>{
 const s=start();
 for(const seedIslands of [['moon'],['earth','earth'],[['earth']],['earth',['earth']]]){
  assert.ok(!usable({...s,seedIslands,seedStory:seedIslands.length}));
 }
 assert.ok(!usable({...s,seedIslands:['earth'],seedStory:3}));
});

test('two tabs and a restored checkpoint cannot duplicate the last discovery',async()=>{
 const s=start();
 for(const p of ['moon','mars'])s.worlds[p]=makeVillage(p,'valley',51);
 s.seedIslands=['moon','mars'];s.seedStory=2;record(s,0);
 const rows=new Map([[STORAGE_KEY,encodeSave(s)]]);
 const db={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};
 const first=inspect(db),other=inspect(db);
 collect(first.state);collect(other.state);
 const {raw}=commit(first.state,first.raw,db);
 assert.throws(()=>commit(other.state,other.raw,db),/cửa sổ khác/);
 assert.equal(inspect(db).raw,raw);
 await replaceSave(s,raw,db,async()=>{});
 const restored=inspect(db);collect(restored.state);
 commit(restored.state,restored.raw,db);
 const final=inspect(db).state;
 assert.deepEqual(final.seedIslands,['moon','mars','earth']);assert.equal(final.seedStory,3);
 assert.deepEqual(final.wallet,s.wallet);assert.equal(page(final),page(first.state));
});
