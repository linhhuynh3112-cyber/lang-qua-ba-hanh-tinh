import test from 'node:test';
import assert from 'node:assert/strict';
import {makeVillage,newGame,key,terrainAt,PLANETS,TERRAINS,starter,canSpaceVillage,spaceVillage} from '../dist/world.js';
import {makeResidents,findWalk,connectedWorkplaces,pedestrianFrame,connectResidents} from '../dist/residents.js';
import {changeVillage} from '../dist/commons.js';
import {usable} from '../dist/store.js';
import {addMayor} from '../dist/mayor-map.js';

function place(v,type,x,y,level=1){
 return v.buildings[key(x,y)]={x,y,type,level};
}
function oldVillage(){
 const v=makeVillage('earth','valley',409);
 delete v.layout;v.buildings={};
 for(const [t,x,y] of [['house',-2,-2],['house',-3,0],['garden',-1,-2],['school',0,-1],['plaza',-1,0],['path',0,0]])
  place(v,t,x,y).starter=true;
 return v;
}

test('new starter buildings have open plots between them and all six workers can reach jobs',()=>{
 for(const planet in PLANETS)for(const terrain in TERRAINS)for(let i=0;i<10;i++){
  const v=makeVillage(planet,terrain,i);
  const sites=Object.values(v.buildings).filter(b=>b.type!=='path');
  assert.equal(sites.length,5);
  for(const b of sites){
   assert.ok(!terrainAt(v,b.x,b.y).wet);
   for(const a of sites)if(a!==b)assert.ok(Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))>=2);
  }
  const walkers=makeResidents(v,'human');
  assert.equal(walkers.length,6);
  assert.equal(new Set(walkers.map(w=>w.job.type)).size,3);
  assert.equal(connectedWorkplaces(v).size,5);
 }
});
test('spacing an old settlement is optional and keeps upgrades, promises, resources and progress',()=>{
 const s=newGame('earth','valley','human','female',82),v=s.worlds.earth=oldVillage();
 const school=starter(v,'school');school.level=3;school.track='craft';school.flipped=true;
 v.promise='0,-1';v.pantry={bread:3};s.counts.vi=14;
 const old=structuredClone(s);
 assert.ok(usable(s)&&canSpaceVillage(v));assert.deepEqual(s,old);
 assert.ok(spaceVillage(v));assert.equal(v.promise,'1,-1');
 assert.deepEqual(starter(v,'school'),{...school,x:1});
 assert.deepEqual(v.pantry,old.worlds.earth.pantry);assert.deepEqual(s.wallet,old.wallet);
 assert.deepEqual(s.counts,old.counts);assert.ok(usable(s));assert.ok(!spaceVillage(v));
 const developed=oldVillage();place(developed,'path',1,1);
 const before=structuredClone(developed);
 assert.ok(!spaceVillage(developed));assert.deepEqual(developed,before);
});
test('an isolated first doorway cannot strand a connected workplace or its workers',()=>{
 const v=makeVillage('earth','plain',23);v.buildings={};
 const home=place(v,'house',-2,-2),school=place(v,'school',1,-2);
 for(const [x,y] of [[-3,-1],[-1,-1],[-2,0]])place(v,'house',x,y);
 const route=findWalk(v,home,school);
 assert.deepEqual(route,[[-1,-2],[0,-2]]);
 assert.ok(connectedWorkplaces(v).has('1,-2'));
 for(const [x,y] of [[0,-2],[1,-1],[1,-3],[2,-2]])place(v,'house',x,y);
 assert.deepEqual(findWalk(v,home,school),[]);
 assert.ok(!connectedWorkplaces(v).has('1,-2'));
});
test('opposing walkers yield on both bridge axes and all reach the opposite bank',()=>{
 for(const axis of ['x','y']){
  const v=makeVillage('earth','plain',31);v.buildings={};
  const at=(a,b)=>axis==='x'?[a,b]:[b,a];
  for(let a=-2;a<=2;a++)for(const b of [-1,1])place(v,'house',...at(a-1,b-1));
  const bridge=place(v,'bridge',-1,-1);bridge.direction=axis;
  const [x0,y0]=at(-2,-1),[x1,y1]=at(0,-1);
  const people=[0,1,2].map(id=>{
   const job={type:'school',x:x1,y:y1};
   return {id,job,role:'pupil',points:[[x0,y0],[-1,-1],[x1,y1]],lengths:[0,1,2],total:2,
    crossings:[bridge],pause:0,speed:.3,rest:1,travel:7,workTime:1,period:16,offset:id===1?9:1};
  });
  const traffic=new Map(),arrived=new Set(),waiting=new Set();
  for(let frame=0;frame<900;frame++){
   const actors=pedestrianFrame(people,frame/30,v,traffic);
   let onDeck=0;
   for(const p of actors){
    const [along,across]=at(p.x+1,p.y+1);
    if(Math.abs(along)<.64){onDeck++;assert.ok(Math.abs(across)<.16);assert.ok(p.walking,JSON.stringify({frame,p}));}
    if(p.waiting)waiting.add(p.id);
    if(p.id===1?along<-.85:along>.85)arrived.add(p.id);
   }
   assert.ok(onDeck<=1);
  }
  assert.equal(arrived.size,3);assert.ok(waiting.size>=2);
 }
});
test('moving a house preserves other household IDs and assignments',()=>{
 const s=newGame('earth','plain','human','female',12),v=s.worlds.earth;
 place(v,'house',-2,-2);place(v,'house',-3,0);
 const before=makeResidents(v,'human').filter(w=>w.home.x===-3).map(w=>w.id);
 assert.ok(before.length);
 assert.equal(changeVillage(s,'0/move/-2,-2:-2,-1'),'');
 assert.deepEqual(makeResidents(v,'human').filter(w=>w.home.x===-3).map(w=>w.id),before);
});
test('construction on a pedestrian tile hides the blocked transfer until the new entrance',()=>{
 const v=makeVillage('earth','plain',16),old=makeResidents(v,'human'),traffic=new Map();
 const poses=pedestrianFrame(old,8,v,traffic);
 const p=poses.find(p=>!v.buildings[key(Math.round(p.x),Math.round(p.y))]);
 assert.ok(p);const x=Math.round(p.x),y=Math.round(p.y);
 place(v,'market',x,y);
 const next=makeResidents(v,'human');
 connectResidents(v,old,next,8,traffic);
 const walker=next.find(w=>w.id===p.id);
 assert.ok(walker.transfer?.covered);
 const updated=new Map();let visible=false;
 for(let i=0;i<1200;i++){
  const [a]=pedestrianFrame([walker],8+i/30,v,updated);
  if(a.opacity===0)continue;
  visible=true;
  assert.notEqual(key(Math.round(a.x),Math.round(a.y)),key(x,y));
 }
 assert.ok(visible);
});
test('two-minute walks stay continuous, face movement and avoid solid tiles in old and new towns',()=>{
 for(const v of [oldVillage(),makeVillage('earth','valley',409)]){
  for(const [x,y,type] of [[-3,-3,'house'],[-1,-3,'market'],[1,1,'house'],[-3,1,'house'],[-2,1,'library'],[1,-3,'house'],[0,1,'workshop'],[-3,-1,'house']])
   if(!v.buildings[key(x,y)])place(v,type,x,y,2);
  const walkers=makeResidents(v,'human');addMayor(walkers);
  const traffic=new Map();let previous=[],close=0;
  for(let frame=0;frame<=3600;frame++){
   const people=pedestrianFrame(walkers,frame/30,v,traffic);
   for(const [i,p] of people.entries()){
    const x=Math.round(p.x),y=Math.round(p.y),cell=v.buildings[key(x,y)];
    assert.ok(cell?['path','plaza','bridge'].includes(cell.type):!terrainAt(v,x,y).wet);
    const last=previous[i];
    if(last){
     const dx=p.x-last.x,dy=p.y-last.y;
     assert.ok(Math.hypot(dx,dy)<.035);
     if(p.walking)assert.ok(dx*p.dx+dy*p.dy>=-.0001);
    }
    for(let j=0;j<i;j++)if(Math.hypot(p.x-people[j].x,p.y-people[j].y)<.16)close++;
   }
   previous=people;
  }
  assert.ok(close<1500,'sustained crowding on the same tile');
  assert.equal(traffic.size,walkers.length);
 }
});
