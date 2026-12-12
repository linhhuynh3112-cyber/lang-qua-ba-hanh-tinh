import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,makeVillage,activeVillage} from '../dist/world.js';
import {makeResidents} from '../dist/residents.js';
import {identity,encounter,actionKey,helpResident,confidence} from '../dist/villagers.js';
import {connections,friendship,recall} from '../dist/resident-memory.js';
import {changeVillage,greeting,household} from '../dist/commons.js';
import {usable,encodeSave,decodeSave} from '../dist/store.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';

const start=()=>newGame('earth','valley','human','female',82);
const people=s=>makeResidents(activeVillage(s),s.race);
const person=(s,id=0)=>people(s).find(w=>w.id===id);
const roundTrip=s=>decodeSave(encodeSave(s));
function help(s,id,op){
 const w=person(s,id),action=encounter(s,w).action;
 assert.equal(action.op,op);
 const result=helpResident(s,w,actionKey(action));
 assert.ok(!result||result.receipt,result);
 s.rev++;
 assert.ok(usable(s));
 return result;
}
function gift(s,id){
 const token=s.rev+'/gift/'+id+'/'+s.active;
 assert.equal(changeVillage(s,token),'');
 s.rev++;
 assert.ok(changeVillage(s,token));
 assert.ok(usable(s));
}

test('a story travels to family and workmates, without giving them the credit',()=>{
 const s=start();
 help(s,0,'sow');
 const loaded=roundTrip(s),v=activeVillage(loaded),all=people(loaded);
 const [farmer,unrelated,reader]=all,group=connections(farmer,all);
 assert.deepEqual(group.family.map(p=>p.id),[1,2]);
 assert.deepEqual(group.friends.map(p=>p.id),[7]);
 assert.match(greeting(v,farmer,all),/chúng mình gieo hạt/);
 assert.match(greeting(v,reader,all),/Ở nhà, Mầm.*gieo hạt/);
 assert.match(greeting(v,group.friends[0],all,0),/Lúc làm chung, Mầm.*gieo hạt/);
 assert.equal(greeting(v,unrelated,all),'');
 assert.equal(friendship(v,reader.id).title,'Hàng xóm');
 assert.deepEqual(loaded,s);
});

test('harvest quantities survive changing yields, the last three memories keep their order',()=>{
 const s=start(),v=activeVillage(s);
 help(s,0,'sow');
 v.crop.at-=65000;
 help(s,0,'harvest');
 v.buildings['-1,-4'].level=3;
 gift(s,0);
 const bond=friendship(v,0);
 assert.equal(bond.title,'Bạn thân');
 assert.equal(bond.helps,2);assert.equal(bond.gifts,1);
 assert.equal(s.supplies.food,1);
 assert.match(recall(bond.events[1]),/thu 2 giỏ/);
 assert.match(confidence(person(s)),/hạt/);
 help(s,0,'sow');
 assert.deepEqual(friendship(roundTrip(s).worlds.earth,0).events.map(e=>e.op),['sow','gift','harvest']);
 assert.equal(friendship(v,0).helps,3);
 assert.deepEqual(s.wallet,start().wallet);
});

test('old gift counts still unlock the secret, opening dialogue does not write a save',()=>{
 const s=start(),v=activeVillage(s);v.friends={0:3};
 const before=encodeSave(s);
 assert.match(household(s,person(s),people(s),(_,label)=>label),/bí mật/);
 assert.match(greeting(v,person(s),people(s)),/tặng tớ một giỏ/);
 assert.equal(encodeSave(s),before);
 const loaded=decodeSave(before);
 help(loaded,0,'sow');
 assert.equal(friendship(activeVillage(loaded),0).gifts,3);
 assert.equal(friendship(activeVillage(loaded),0).close,true);
});

test('gifts need a real recipient, a current village and stock, and stay local to one planet',()=>{
 const s=start();
 assert.ok(changeVillage(s,'0/gift/0/earth'));
 s.supplies={food:1,books:0,craft:0};
 for(const token of ['0/gift/89/earth','0/gift/0/moon','1/gift/0/earth','0/gift/01/earth']){
  assert.ok(changeVillage(s,token));assert.equal(s.supplies.food,1);
 }
 assert.equal(activeVillage(s).memories,undefined);
 gift(s,0);
 s.worlds.moon=makeVillage('moon','valley',11);s.active='moon';
 assert.equal(friendship(activeVillage(s),0).title,'Hàng xóm');
 assert.equal(s.supplies.food,0);
 help(s,0,'sow');
 assert.equal(friendship(s.worlds.earth,0).events[0].op,'gift');
 assert.equal(friendship(s.worlds.moon,0).events[0].op,'sow');
});

test('a shift remembers its actual delivery once, even when the next action is study',()=>{
 const s=start(),v=activeVillage(s);
 const result=help(s,1,'serve');
 const event=friendship(v,1).events[0];
 assert.equal(event.n,result.sent);assert.equal(event.kind,'books');
 assert.match(recall(event),/giao 4 bộ sách/);
 assert.ok(!JSON.stringify(event).includes('receipt'));
 const before=encodeSave(s);
 for(const token of ['serve:0','learn:','sow:'])assert.ok(helpResident(s,person(s,1),token));
 assert.equal(encodeSave(s),before);
});

test('project, class, order, barter and expedition remember the right goods',()=>{
 const s=start(),v=activeVillage(s),school=v.buildings['1,-1'];
 s.supplies={food:20,books:3,craft:3};
 help(s,2,'cargo');
 assert.match(recall(friendship(v,2).events[0]),/góp 6 phần ăn/);
 school.level=2;
 help(s,1,'order');
 school.track='craft';
 help(s,1,'practice');
 const [lesson,order]=friendship(v,1).events;
 assert.match(recall(lesson),/3 kiện dụng cụ/);
 assert.match(recall(order),/cho vườn/);
 v.buildings['-1,-4'].type='market';
 help(s,0,'barter');
 assert.match(recall(friendship(v,0).events[0]),/đổi 3 giỏ rau/);
 v.buildings['-1,-4'].type='dock';
 s.era=3;v.specialty='food';s.supplies.food=12;
 v.service={runs:1,last:'food',served:{food:1,books:0,craft:0}};
 help(s,0,'expedition');
 assert.match(recall(friendship(v,0).events[0]),/12 giỏ thực phẩm/);
 assert.equal(s.supplies.food,0);
});

test('a changed job keeps the same resident name, new trade and prior memory',()=>{
 const s=start(),v=activeVillage(s);
 help(s,0,'sow');
 v.buildings['-1,-4'].type='workshop';
 const w=person(s),who=identity(w,v);
 assert.equal(who.name,'Mầm');
 assert.equal(who.prop,'measure');
 assert.match(greeting(v,w,people(s)),/gieo hạt/);
});

test('reject damaged memories even in schema 1 files without checksums',()=>{
 const s=start();
 help(s,1,'serve');
 for(const corrupt of [
  m=>m.job='house',m=>m.helps=0,m=>m.events[0].op='unknown',
  m=>m.events[0].n=-1,m=>m.events[0].kind='gold',m=>m.events[0].rev=0.5,
  m=>m.events.push(...Array(3).fill(m.events[0])),m=>m.events=[{op:'gift',rev:0}]
 ]){
  const bad=structuredClone(s);
  corrupt(activeVillage(bad).memories[1]);
  assert.throws(()=>decodeSave(JSON.stringify(bad)));
 }
});

test('a stale tab cannot double spend, restoring brings back both memory and inventory',async()=>{
 const s=start();s.supplies={food:2,books:0,craft:0};
 const data=new Map(),db={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const {raw}=commit(s,null,db);
 const a=decodeSave(raw),b=decodeSave(raw);
 gift(a,0);gift(b,1);
 const saved=commit(a,raw,db);
 assert.throws(()=>commit(b,raw,db));
 assert.deepEqual(inspect(db).state,a);
 await replaceSave(s,saved.raw,db,async()=>{});
 const restored=inspect(db).state;
 assert.equal(restored.supplies.food,2);
 assert.equal(friendship(activeVillage(restored),0).title,'Hàng xóm');
});

test('two people with the same given name have distinct labels and independent memories',()=>{
 const s=start(),v=activeVillage(s);
 v.buildings['-5,-3'].level=2;
 const all=people(s),a=all.find(p=>p.id===0),b=all.find(p=>p.id===3);
 assert.equal(identity(a,v).name,identity(b,v).name);
 assert.notEqual(identity(a,v,all).name,identity(b,v,all).name);
 help(s,3,'sow');
 assert.equal(friendship(v,0).helps,0);
 assert.match(greeting(v,a,all),/Mầm \(số 4\)/);
 assert.equal(friendship(v,3).helps,1);
});
