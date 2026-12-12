import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,activeVillage,makeVillage,PLANETS,TERRAINS,terrainAt,directions,key,spaceVillage} from '../dist/world.js';
import {changeVillage} from '../dist/commons.js';
import {encodeSave,decodeSave,usable} from '../dist/store.js';
import {survey,observe,behaviour} from '../dist/wildlife.js';
import {notebook,marker,paintTraces,paintWatch} from '../dist/wildlife-view.js';

const start=()=>newGame('earth','valley','human','female',82);
const reload=s=>decodeSave(encodeSave(s));
const request=(s,index)=>({planet:s.active,rev:s.rev,index,...survey(activeVillage(s))[index]});
function record(s,index){
 assert.equal(observe(s,request(s,index)),'');
 s.rev++;
}

test('three different signs match the real terrain on every planet and terrain type',()=>{
 for(const planet in PLANETS)for(const terrain in TERRAINS)for(let seed=0;seed<60;seed++){
  const v=makeVillage(planet,terrain,seed),sites=survey(v);
  assert.deepEqual(sites.map(t=>t.kind),['fish','butterfly','lizard']);
  assert.equal(new Set(sites.map(t=>key(t.x,t.y))).size,3);
  assert.ok(sites.every(t=>!t.found&&t.name&&t.clue&&t.role&&Math.max(Math.abs(t.x),Math.abs(t.y))<=v.radius));
  const [water,grove,rock]=sites;
  assert.ok(terrainAt(v,water.x,water.y).wet);
  assert.ok(directions.some(([dx,dy])=>!terrainAt(v,water.x+dx,water.y+dy).wet));
  const tree=terrainAt(v,grove.x,grove.y);
  assert.ok(tree.vegetation&&!tree.stone);
  assert.ok(terrainAt(v,rock.x,rock.y).stone);
 }
});

test('a hint, travel and a return visit are read-only, only an observation unlocks the existing survey gate',()=>{
 const s=start(),v=activeVillage(s),before=structuredClone(s);
 const page=()=>notebook(v,(_op,label)=>label).body;
 assert.match(page(),/0\/3/);assert.doesNotMatch(page(),/Cá đuôi lửa/);
 assert.ok(changeVillage(s,'0/seed'));assert.deepEqual(s,before);
 record(s,0);
 const expected=structuredClone(before);
 Object.assign(activeVillage(expected),{trailMap:'habitats',foundSites:[0]});expected.rev++;
 assert.deepEqual(s,expected);
 assert.match(page(),/Cá đuôi lửa/);assert.match(page(),/Quay lại bờ nước/);
 assert.ok(observe(s,request(s,0)));assert.deepEqual(s,expected);
 assert.equal(changeVillage(s,'1/seed'),'');assert.equal(s.seedStory,1);
});

test('stale tab, forged coordinates, duplicate observations and wrong planet cannot mark a site',()=>{
 const s=start(),q=request(s,2),before=structuredClone(s);
 for(const patch of [{rev:1},{planet:'moon'},{index:0},{index:3},{index:'2'},{x:q.x+1},{y:q.y-1}]){
  assert.ok(observe(s,{...q,...patch}));assert.deepEqual(s,before);
 }
 record(s,2);assert.ok(observe(s,q));assert.ok(observe(s,request(s,2)));
 assert.deepEqual(activeVillage(s).foundSites,[2]);
});

test('legacy half-diamond entries retain the original indices and positions after new finds',()=>{
 const s=start(),v=activeVillage(s);v.foundSites=[1];
 const coords=state=>survey(activeVillage(state)).map(t=>[t.x,t.y,t.found]);
 assert.deepEqual(coords(reload(s)),[[0,2,false],[2,2,true],[4,0,false]]);
 record(s,2);record(s,0);
 assert.deepEqual(coords(reload(s)),[[0,2,true],[2,2,true],[4,0,true]]);
 assert.ok(!v.trailMap);
});

test('spacing a compact village cannot change its old field notes',()=>{
 const s=start(),v=activeVillage(s);
 delete v.layout;v.foundSites=[0];
 const original=[[-2,-2],[-3,0],[-1,-2],[0,-1],[-1,0],[0,0]];
 v.buildings=Object.fromEntries(Object.values(v.buildings).map((b,i)=>{
  const [x,y]=original[i];return [key(x,y),{...b,x,y}];
 }));
 const sites=survey(v);
 assert.ok(spaceVillage(v));assert.deepEqual(survey(activeVillage(reload(s))),sites);
});

test('discovery order survives expansion, reload and a round trip across three villages',()=>{
 let s=start();
 for(const planet in PLANETS){
  if(!s.worlds[planet])s.worlds[planet]=makeVillage(planet,'coast',122);
  s.active=planet;
  const before=survey(activeVillage(s));
  for(const index of [1,2,0]){
   record(s,index);s=reload(s);
   const v=activeVillage(s);v.radius+=8;
   assert.deepEqual(survey(v),before.map((t,i)=>({...t,found:v.foundSites.includes(i)})));
  }
 }
 assert.ok(Object.values(s.worlds).every(v=>survey(v).every(t=>t.found)));
 assert.deepEqual(s.wallet,start().wallet);assert.equal(s.seedStory,undefined);
});

test('nearby flowers change butterfly behaviour, and shelter, night and a new building have priority',()=>{
 const s=start(),v=activeVillage(s),site=survey(v)[1],{x,y}=site;
 const day={hour:0,sky:'sun'},read=(weather=day)=>behaviour(v,site,weather);
 const flowers={x:x+2,y,type:'house',level:1,ornament:'flowers'};
 assert.ok(!read().feeding);v.buildings[key(flowers.x,y)]=flowers;
 assert.ok(read().feeding);assert.match(read().text,/bồn hoa/);
 for(const sky of ['wind','dust','snow','rain'])assert.ok(read({hour:0,sky}).rest);
 assert.ok(read({hour:3,sky:'night'}).rest);
 delete flowers.ornament;assert.ok(!read().feeding);
 flowers.type='garden';assert.match(read().text,/vườn cây/);
 v.buildings[key(x,y)]={type:'path',x,y,level:1};
 assert.match(read().text,/dời đi/);assert.deepEqual(survey(v)[1],site);
});

test('reject malformed survey data while accepting saves without a notebook',()=>{
 for(const patch of [{foundSites:[-1]},{foundSites:[1.5]},{foundSites:'1'},{trailMap:{}},{trailMap:'other'}]){
  const s=start();assert.ok(usable(s));Object.assign(activeVillage(s),patch);
  assert.ok(!usable(s));assert.throws(()=>reload(s));
 }
});

test('map signs keep clear of building tasks, visits and occupied plots, and painting never writes a save',()=>{
 const s=start(),v=activeVillage(s),traces=survey(v);
 const scene={v,traces,zoom:1,width:900,height:900,unit:()=>115,worldToScreen:(x,y)=>[400+x*50,400+y*50]};
 const c=new Proxy({},{get:(o,k)=>o[k]??(()=>{})});
 assert.equal(paintTraces(scene,c).length,3);
 assert.equal(paintTraces({...scene,placement:true},c).length,0);
 assert.equal(paintTraces({...scene,visit:{}},c).length,0);
 const {x,y}=traces[1];
 v.buildings[key(x,y)]={type:'path',level:1,x,y};
 assert.deepEqual(paintTraces(scene,c).map(t=>t.index),[0,2]);
 const before=structuredClone(s);
 for(const site of traces)for(const reduce of [false,true])for(const found of [false,true]){
  scene.reduce=reduce;scene.weather={label:'Sáng',hour:0,sky:'sun'};
  scene.watch={site:{...site,found},note:{}};
  const {sx,sy,top}=marker(scene);
  assert.deepEqual([sx,sy],scene.worldToScreen(site.x,site.y));assert.ok(top<sy);
  for(let frame=0;frame<100;frame++)paintWatch(scene,c,frame*40);
 }
 assert.deepEqual(s,before);
});
