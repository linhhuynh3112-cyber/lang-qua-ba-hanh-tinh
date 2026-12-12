import test from 'node:test';
import assert from 'node:assert/strict';
import {makeVillage,newGame,key,terrainAt} from '../dist/world.js';
import {makeResidents} from '../dist/residents.js';
import {dayFrame,describeDay,intention} from '../dist/resident-routines.js';
import {meetNeighbours} from '../dist/resident-life.js';
import {localWork} from '../dist/period-life.js';
import {identity} from '../dist/villagers.js';
import {climate} from '../dist/climate.js';
import {usable} from '../dist/store.js';
import {addMayor} from '../dist/mayor-map.js';

const day=(hour,second,reduce=false,sky='sun')=>({hour,second,reduce,sky});
function setup(v=makeVillage('earth','valley',82)){
 const walkers=makeResidents(v,'human'),traffic=new Map();
 const run=(t,d)=>dayFrame(walkers,t,v,traffic,[],d);
 return {v,walkers,traffic,run};
}

test('a gardener eats at the square while a neighbour works, then returns to the same job',()=>{
 const {v,walkers,run}=setup(),farmer=walkers[0],who=identity(farmer);
 assert.equal(who.name,'Mầm');
 let prev=run(0,day(0,299))[0];
 assert.ok(prev.working);
 const seen=new Set();
 for(let frame=1;frame<=30*110;frame++){
  const t=frame/30,people=run(t,day(1,Math.floor(t)));
  const p=people[0];
  assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y)<.035);
  const x=Math.round(p.x),y=Math.round(p.y),b=v.buildings[key(x,y)];
  assert.ok(b?['path','plaza'].includes(b.type):!terrainAt(v,x,y).wet);
  if(frame===1){
   assert.ok(p.walking&&!p.working);
   assert.equal(p.plan.goal,'plaza');
   assert.equal(people[1].plan.need,'work');
   assert.match(describeDay(p,'Vườn').reason,/cơm hộp/);
  }
  if(p.activity==='meal'){
   assert.equal(b.type,'plaza');assert.ok(!p.working);
   assert.equal(localWork(p,6).activity,'meal');
   assert.match(describeDay(p,'Vườn').next,/Trở lại/);
   seen.add('ate');
  }
  if(p.plan.need==='work'&&p.walking)seen.add('return');
  if(p.working){assert.ok(seen.has('ate'));seen.add('back');}
  prev=p;
 }
 assert.deepEqual([...seen],['ate','return','back']);
 assert.deepEqual(identity(farmer),who);
 assert.equal(prev.job,'garden');
});

test('a closed square sends lunch home, another reachable square wins, reopening restores the route',()=>{
 const {v}=setup();
 for(const [x,y] of [[-2,0],[0,0],[-1,1],[-1,-1]])v.buildings[key(x,y)]={x,y,type:'workshop',level:1};
 const traffic=new Map();
 function visit(){
  const walkers=makeResidents(v,'human');
  const p=dayFrame(walkers,0,v,traffic,[],day(1,18,true))[0];
  assert.equal(p.activity,'meal');
  return p;
 }
 const home=visit();
 assert.equal(home.plan.goal,'home');assert.match(home.plan.reason,/Không có lối/);
 assert.equal(key(Math.round(home.x),Math.round(home.y)),key(...makeResidents(v,'human')[0].steps[0]));
 v.buildings['-3,-2']={type:'plaza',level:1,x:-3,y:-2};
 const other=visit();assert.equal(other.plan.goal,'plaza');
 assert.equal(key(Math.round(other.x),Math.round(other.y)),'-3,-2');
 delete v.buildings['-3,-2'];delete v.buildings['-1,-1'];
 const open=visit();assert.equal(open.plan.goal,'plaza');
 assert.equal(key(Math.round(open.x),Math.round(open.y)),'-1,0');
});

test('weather, work and individual break times affect decisions even when animation is off',()=>{
 const {v,walkers,run}=setup();
 const reader=walkers[1],pause=intention(reader,2,0,'sun').inSeconds;
 assert.equal(intention(reader,2,pause,'sun').need,'shuttle');
 assert.equal(intention(reader,2,pause,'rain').need,'tea');
 assert.ok(intention(walkers[0],0,0,'sun').inSeconds<pause);
 for(const [preset,need] of [['sun','work'],['noon','meal'],['sunset','work'],['night','sleep'],['sun','work']]){
  const p=run(0,{...climate(v,0,preset),second:0,reduce:true})[0];
  assert.equal(p.plan.need,need);assert.ok(!p.walking);
  if(need!=='work')assert.equal(p.activity,need);
  else assert.ok(p.working);
 }
});

test('work gestures, greetings and conversation cannot replace eating, drinking or sleeping',()=>{
 const {run}=setup();
 for(const [hour,second,activity] of [[0,55,'tea'],[1,5,'meal'],[3,100,'sleep']]){
  const a=run(0,day(hour,second,true))[0],b={...a,id:1,x:a.x+.4};
  a.time=b.time=0;
  meetNeighbours([a,b]);
  assert.equal(a.activity,activity);assert.equal(localWork(b,7).activity,activity);
 }
});

test('a delayed trip still allows time to eat and a new hour can interrupt it',()=>{
 const {walkers,run}=setup();
 walkers[0].speed=.045;
 run(0,day(0,299));
 run(1,day(1,0));
 const after=run(75,day(1,74))[0];
 assert.equal(after.plan.need,'meal');assert.ok(after.walking);
 assert.equal(run(76,day(3,0))[0].plan.need,'sleep');
});

test('old village, reload, mayor and frame rate leave saves, stock, wallet and rewards intact',()=>{
 const s=newGame('earth','valley','human','female',82),v=s.worlds.earth;
 delete v.layout;v.buildings={};
 for(const [type,x,y] of [['house',-2,-2],['house',-3,0],['garden',-1,-2],['school',0,-1],['plaza',-1,0],['path',0,0]])
  v.buildings[key(x,y)]={type,x,y,level:1,starter:true};
 s.supplies={food:2,books:5,craft:0};
 assert.ok(usable(s));
 const before=structuredClone(s),snapshots=[];
 for(const rate of [12,40]){
  const {walkers,run}=setup(v);addMayor(walkers);
  const needs=[];
  for(let f=0;f<rate*100;f++){
   const t=f/rate,poses=run(t,day(1,Math.floor(t)));
   if(f%rate===0)needs.push(poses.map(p=>p.plan?.need));
   assert.equal(poses.at(-1).plan,undefined);
  }
  snapshots.push(needs);
  assert.deepEqual(s,before);
 }
 assert.deepEqual(snapshots[0],snapshots[1]);
 const restored=setup(JSON.parse(JSON.stringify(s)).worlds.earth);
 assert.deepEqual(restored.run(0,day(1,55)).map(p=>p.plan.need),snapshots[0][55].slice(0,-1));
});

test('a shared meal changes the explanation without restarting the walk or serving twice',()=>{
 const {run,walkers,v}=setup();
 run(0,day(0,299));run(.1,day(1,0));
 const trip=walkers[0].daily;
 v.service={served:{food:2}};
 const p=run(.2,day(1,0))[0];
 assert.match(p.plan.reason,/ăn cơm/);assert.equal(walkers[0].daily,trip);
 assert.equal(v.service.served.food,2);
});

test('a new wall across a lunch route triggers a detour from the actual position',()=>{
 const {v,walkers,traffic,run}=setup();
 run(0,day(0,299));run(.1,day(1,0));
 const prior=run(.13,day(1,0))[0];
 const [x,y]=walkers[0].daily.steps[1];
 v.buildings[key(x,y)]={type:'workshop',level:1,x,y};
 const next=makeResidents(v,'human');
 let last=prior;
 for(let i=1;i<=30*40;i++){
  const p=dayFrame(next,.13+i/30,v,traffic,[],day(1,Math.floor(i/30)))[0];
  assert.notEqual(key(Math.round(p.x),Math.round(p.y)),key(x,y));
  assert.ok(Math.hypot(p.x-last.x,p.y-last.y)<.035);
  last=p;
 }
 assert.equal(last.activity,'meal');
 assert.equal(last.plan.goal,'plaza');
});
