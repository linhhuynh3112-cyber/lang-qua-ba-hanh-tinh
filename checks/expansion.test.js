import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,activeVillage,makeVillage,PLANETS,TERRAINS} from '../dist/world.js';
import {readSave,save,usable,previousSave,STORAGE_KEY,grade,questionFrom,nextQuestion} from '../dist/store.js';
import {changeVillage,survey} from '../dist/commons.js';
import {timeline,epoch} from '../dist/inventions.js';
import {passingLanes} from '../dist/residents.js';

function start(){
 const s=newGame('earth','plain','human','female',22);
 s.supplies={food:20,books:0,craft:0};
 return s;
}
function execute(s,op){
 assert.equal(changeVillage(s,s.rev+'/'+op),'',op);
 s.rev++;
}
function slots(){
 const data=new Map();
 return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
}
test('Restore the previous valid snapshot when the main slot is corrupt',()=>{
 const s=start(),storage=slots();
 save(s,storage);execute(s,'cook/flour');save(s,storage);
 storage.setItem(STORAGE_KEY,'{');
 assert.equal(readSave(storage),null);
 assert.deepEqual(previousSave(storage),startWithDate(s));
 function startWithDate(s){
  const original=start();original.worlds.earth.foundedAt=s.worlds.earth.foundedAt;
  return original;
 }
});
test('Conserve ingredients and reject replay, full stores and repeated festivals',()=>{
 const s=start(),v=activeVillage(s);
 execute(s,'cook/flour');
 assert.ok(changeVillage(s,'0/cook/flour'));
 execute(s,'cook/flour');execute(s,'cook/bread');
 assert.equal(s.supplies.food,16);assert.equal(v.pantry.bread,3);
 execute(s,'fair');assert.ok(changeVillage(s,s.rev+'/fair'));assert.equal(s.wallet.en,11);
 s.worlds.moon=makeVillage('moon','plain',99);
 execute(s,'freight/moon');assert.equal(s.worlds.moon.pantry.bread,1);
 s.worlds.moon.pantry.bread=12;assert.ok(changeVillage(s,s.rev+'/freight/moon'));
 assert.equal(v.pantry.bread,1);
 execute(s,'sell');assert.equal(v.pantry.bread,0);assert.equal(s.wallet.math,32);
 assert.ok(usable(s));
});
test('1000 shifts across all planets survive save and reload without inflation',()=>{
 let s=start();const storage=slots();
 for(const planet in PLANETS)s.worlds[planet]=makeVillage(planet,'plain',33);
 s.supplies.food=4000;
 for(let i=0;i<1000;i++){
  s.active=Object.keys(PLANETS)[i%3];
  execute(s,'cook/flour');execute(s,'cook/flour');execute(s,'cook/bread');
  for(let j=0;j<3;j++)execute(s,'sell');
  save(s,storage);s=readSave(storage);
  assert.ok(s);assert.equal(s.wallet.math,28+(i+1)*12);
 }
 assert.equal(s.supplies.food,0);assert.equal(s.rev,6000);
});
test('Discovery, seed completion and distinct milestones',()=>{
 const s=start();
 for(const planet in PLANETS){
  for(const terrain in TERRAINS)for(let i=0;i<40;i++)assert.ok(survey(makeVillage(planet,terrain,i)).length);
  s.active=planet;s.worlds[planet]=makeVillage(planet,'plain',10);
  assert.ok(changeVillage(s,s.rev+'/seed'));
  activeVillage(s).foundSites=[0];execute(s,'seed');assert.ok(changeVillage(s,s.rev+'/seed'));
 }
 assert.equal(s.seedStory,3);assert.ok(usable(s));
 const names=new Set();
 for(const [era,n] of [[0,0],[0,4],[0,10],[0,14],[0,17],[0,24],[0,27],[1,50],[1,70],[2,99],[2,164],[3,200]]){
  s.era=era;s.counts.math=n;names.add(epoch(s));
 }
 assert.equal(names.size,12);assert.ok(timeline(s).every(r=>r.open));
});
test('Review intervals increase with independent success and reset with a hint',()=>{
 const s=start();
 for(const [i,days] of [1,7,14,30,1].entries()){
  nextQuestion(s,'en','en-past',1);
  const q=questionFrom(s);
  if(i===4)s.pending.usedHint=true;
  const before=Date.now();assert.ok(grade(s,q.id,q.answer,{en:1}).correct);
  const due=s.reviews[q.skill].due;
  assert.ok(due>=before+days*86400000&&due<=Date.now()+days*86400000);
  assert.ok(usable(s));
 }
});
test('Reject untrusted save fields and illegal moves',()=>{
 for(const patch of [{friends:{1:'<svg>'}},{pantry:{bread:-1}},{orders:1.1},{foundSites:[3]}]){
  const s=start();Object.assign(activeVillage(s),patch);assert.equal(usable(s),false);
 }
 const s=start(),v=activeVillage(s);
 v.buildings['-1,-1']={type:'house',level:1,x:-1,y:-1};
 assert.ok(changeVillage(s,'0/move/-1,-1:0,0'));
 execute(s,'rotate/-1,-1');execute(s,'move/-1,-1:0,-2');
 assert.ok(v.buildings['0,-2'].flipped);assert.ok(usable(s));
});
test('People pass within the road and stay on narrow bridges',()=>{
 const v=activeVillage(start());
 const pair=()=>[0,1].map(id=>({id,walking:true,x:0,y:0,dx:id?1:-1,dy:0}));
 const a=pair();passingLanes(a,v);
 assert.ok(a[0].y!==a[1].y&&a.every(p=>Math.abs(p.y)<.36));
 v.buildings['0,0'].type='bridge';const b=pair();passingLanes(b,v);assert.deepEqual(b,pair());
});
