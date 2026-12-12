import test from 'node:test';
import assert from 'node:assert/strict';
import {activeVillage,BUILDINGS,makeVillage,newGame,PLANETS} from '../dist/world.js';
import {decodeSave,encodeSave,save,startPractice} from '../dist/store.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';
import {availableTurns,serve} from '../dist/village-economy.js';
import {applyPlan,startPlan} from '../dist/plot-plan.js';
import {makeResidents} from '../dist/residents.js';
import {crafts,displayProject,enterRoom,roomPlot,useMaterial} from '../dist/interiors.js';
import {roomPanel} from '../dist/interior-view.js';

const start=()=>newGame('earth','valley','human','female',82);
const school={x:1,y:-1};
const at=(s,id='1,-1')=>activeVillage(s).buildings[id];
const button=(act,label,cls,value='')=>`[${act} ${value}]${label}`;
function complete(s,project,tile=school){
 const visit={...enterRoom(s,tile),project};
 for(const [id] of crafts[project])useMaterial(visit,id);
 return visit;
}
function storage(s){
 const map=new Map(),db={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 save(s,db);
 return db;
}

test('All non-infrastructure plots have a room and a functioning workbench on every planet',()=>{
 for(const planet in PLANETS){
  const s=newGame(planet,'valley','human','female',82);
  for(const [type,def] of Object.entries(BUILDINGS)){
   const b=activeVillage(s).buildings['2,3']={type,x:2,y:3,level:2};
   const visit=enterRoom(s,b);
   if(def.infra){assert.equal(visit,null);continue;}
   assert.equal(roomPlot(s,visit),b);
   const {body,caption}=roomPanel(s,visit,def.name,button);
   assert.ok(caption.includes(PLANETS[planet].name));
   assert.match(caption,/2,3.*Cấp 2/);
   assert.equal(body.match(/room-project/g).length,3);
   assert.doesNotMatch(body,/undefined|NaN/);
   for(const project in crafts){
    const done=complete(s,project,b);
    assert.match(roomPanel(s,done,def.name,button).body,/room-display/);
    assert.equal(displayProject(s,done),'');
    assert.equal(at(s,'2,3').ornament,project);
   }
  }
  assert.equal(enterRoom(s,null),null);
  assert.equal(enterRoom(s,{x:9,y:9}),null);
 }
});

test('Wrong, repeated and unfinished steps do not change a plot or the save',()=>{
 const s=start(),before=encodeSave(s);
 for(const [project,steps] of Object.entries(crafts)){
  const visit={...enterRoom(s,school),project};
  for(const [i,[id]] of steps.entries()){
   assert.ok(useMaterial(visit,steps[(i+2)%3][0]));
   assert.equal(visit.step,i);
   assert.ok(displayProject(s,visit));
   const {body}=roomPanel(s,visit,'Lớp',button);
   assert.ok(body.includes('data-value="'+id+'"'));
   assert.doesNotMatch(body,/room-display|undefined/);
   useMaterial(visit,id);assert.equal(visit.step,i+1);
  }
  useMaterial(visit,steps[2][0]);
  assert.equal(visit.step,3);
  assert.ok(displayProject(s,{...visit,project:'other'}));
  assert.equal(enterRoom(s,school).step,0);
  assert.equal(encodeSave(s),before);
 }
});

test('A house lists its own family and a workplace lists its own workers',()=>{
 const s=start(),people=makeResidents(activeVillage(s),s.race);
 for(const b of Object.values(activeVillage(s).buildings)){
  const visit=enterRoom(s,b);
  if(!visit)continue;
  const {body}=roomPanel(s,visit,b.type,button,people);
  for(const w of people){
   const member=(b.type==='house'?w.home:w.job)===b;
   assert.equal(body.includes('[talk-resident '+w.id+']'),member);
  }
 }
});

test('A legacy village with an active lesson and no turns can decorate without changing its accounts',()=>{
 const s=start();delete s.history;
 startPractice(s,'math');
 assert.ok(serve(s,'food',0).sent);
 assert.equal(availableTurns(s),0);
 const old=decodeSave(JSON.stringify(s));
 const visit=complete(old,'flag');
 assert.equal(displayProject(old,visit),'');
 const saved=decodeSave(encodeSave(old));
 assert.ok(displayProject(old,visit));
 assert.doesNotMatch(roomPanel(old,visit,'Lớp',button).body,/room-display/);
 assert.equal(encodeSave(old),encodeSave(saved));
 assert.equal(at(saved).ornament,'flag');
 delete at(saved).ornament;
 assert.deepEqual(saved,s);
});

test('Planning and the room share one decoration through moves, replacement and removal',()=>{
 const s=start(),tile={x:3,y:-2};
 assert.equal(applyPlan(s,{...startPlan(s,'house'),gate:2,ornament:'flowers'},tile),'');
 const v=activeVillage(s),house=at(s,'3,-2');v.promise='3,-2';
 const done=complete(s,'lantern',tile);
 assert.match(roomPanel(s,done,'Nhà',button).body,/thay bồn hoa/);
 assert.equal(displayProject(s,done),'');
 assert.deepEqual(at(s,'3,-2'),{...house,ornament:'lantern'});
 const move={...startPlan(s,'house','3,-2'),gate:1};
 assert.equal(applyPlan(s,move,{x:3,y:-3}),'');
 assert.ok(displayProject(s,done));
 assert.equal(v.promise,'3,-3');
 const b=at(s,v.promise);
 assert.equal(b.ornament,'lantern');
 assert.equal(applyPlan(s,{...startPlan(s,'house',v.promise),ornament:undefined},b),'');
 assert.match(roomPanel(s,enterRoom(s,b),'Nhà',button).body,/Chưa trang trí/);
});

test('A visit cannot follow the same coordinates to a new village, revision or building',()=>{
 const s=start(),visit=complete(s,'flag');
 s.worlds.moon=makeVillage('moon','plain',37);s.active='moon';
 assert.ok(displayProject(s,visit));
 assert.equal(at(s).ornament,undefined);
 assert.equal(displayProject(s,complete(s,'flowers')),'');
 s.active='earth';
 for(const changed of [{...visit,rev:1},{...visit,type:'house'},{...visit,source:'0,0'}]){
  assert.ok(displayProject(s,changed));
 }
 assert.equal(at(s).ornament,undefined);
});

test('Two tabs preparing different pieces cannot overwrite the first confirmed choice',()=>{
 const db=storage(start()),a=inspect(db),b=inspect(db);
 for(const [tab,project] of [[a,'lantern'],[b,'flag']]){
  assert.equal(displayProject(tab.state,complete(tab.state,project)),'');
  tab.state.rev++;
 }
 commit(a.state,a.raw,db);
 assert.throws(()=>commit(b.state,b.raw,db),/cửa sổ khác/);
 assert.equal(at(inspect(db).state).ornament,'lantern');
});

test('Restoring an older display invalidates a bench still open on the later save',async()=>{
 const s=start();
 assert.equal(displayProject(s,complete(s,'flowers')),'');
 const db=storage(s),checkpoint=inspect(db).state;
 assert.equal(displayProject(s,complete(s,'flag')),'');
 s.rev++;save(s,db);
 const visit=complete(s,'lantern');
 await replaceSave(checkpoint,inspect(db).raw,db,async()=>{});
 const restored=inspect(db).state;
 assert.ok(displayProject(restored,visit));
 assert.equal(at(restored).ornament,'flowers');
 at(restored).ornament='bad';
 assert.throws(()=>decodeSave(encodeSave(restored)));
});
