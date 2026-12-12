import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,key} from '../dist/world.js';
import {encodeSave,startPractice} from '../dist/store.js';
import {periodBuildingName} from '../dist/human-history.js';
import {Mesh,mapCamera} from '../dist/world-geometry.js';
import {architecture,facing} from '../dist/world-land.js';
import {modelMesh} from '../dist/model.js';
import {plotAt,project} from '../dist/model-render.js';
import {isCamp} from '../dist/camp.js';
import {makeResidents} from '../dist/residents.js';
import {applyPlan,startPlan} from '../dist/plot-plan.js';
import {tend} from '../dist/village-work.js';

const start=()=>newGame('earth','valley','human','female',82);
const plots=['-3,1','-1,-4','1,-1'];
function geometry(v,b,lite=false,progress=1,extra={}){
 const mesh=new Mesh(),part=mesh.part(b,0,0,0,facing(b));
 architecture(part,b,{v,race:'human',period:0,...extra},progress,lite);
 return mesh;
}
const height=m=>Math.max(...m.vertices.filter((_,i)=>i%7===2));

test('Only three Human plots in the first Earth period use the camp shapes',()=>{
 const v=start().worlds.earth;
 for(const [i,id] of plots.entries()){
  const b=v.buildings[id];
  assert.equal(periodBuildingName(b.type,0),['Lều trú','Bãi hái quả','Lều kể chuyện'][i]);
  assert.ok(isCamp(b.type,'earth','human',0));
  for(const [planet,race,period] of [['moon','human',0],['mars','human',0],['earth','fairy',0],['earth','human',1],['earth','human',4]])
   assert.equal(isCamp(b.type,planet,race,period),false);
 }
 assert.equal(isCamp('plaza','earth','human',0),false);
 const human=modelMesh(v,{x:0,y:0},0),fairy=modelMesh(v,{x:0,y:0},0,'fairy');
 assert.notEqual(human.vertices.length,fairy.vertices.length);
 assert.deepEqual(modelMesh(v,{x:0,y:0},1),modelMesh(v,{x:0,y:0},1,'fairy'));
});

test('Both detail levels retain three distinct heights, keep feet grounded and stay on the assigned plot',()=>{
 const v=start().worlds.earth;
 for(const id of plots){
  const b=v.buildings[id],near=geometry(v,b),far=geometry(v,b,true);
  assert.ok(far.used<near.used);
  assert.equal(height(near),height(far));
  assert.ok(height(geometry(v,{...b,level:2}))>height(near));
  assert.ok(height(geometry(v,b,false,.2))<height(geometry(v,b,false,.56)));
  for(const ornament of ['flag','lantern','flowers'])for(let gate=0;gate<4;gate++){
   const m=geometry(v,{...b,level:3,ornament,gate});
   assert.ok(m.used>near.used);
   let low=Infinity;
   for(let i=0;i<m.used;i+=7){
    const [x,y,z]=m.buffer.subarray(i,i+3);
    assert.ok(Math.abs(x)<=.5&&Math.abs(y)<=.5&&z>=0,b.type);
    low=Math.min(low,z);
    assert.equal(m.buffer[i+6],0);
   }
   assert.equal(low,0);
  }
 }
 for(const lite of [true,false]){
  const [hut,fruit,story]=plots.map(k=>height(geometry(v,v.buildings[k],lite)));
  assert.ok(hut>story&&story>fruit);
 }
});

test('The tabletop uses the same rotated vertices and ornament as the distant map',()=>{
 const v=start().worlds.earth;
 for(let gate=0;gate<4;gate++){
  for(const id of plots)Object.assign(v.buildings[id],{gate,ornament:'flowers'});
  const model=modelMesh(v,{x:0,y:0},0,'human');
  for(const id of plots){
   const t=model.tiles.find(t=>key(t.x,t.y)===id);
   const expected=geometry(v,t.b,true).vertices;
   const actual=model.vertices.filter((_,i)=>model.vertices[i-i%7+6]===t.id);
   // The ground precedes the structure in the same plot.
   const offset=actual.length-expected.length;
   assert.ok(offset>0);
   for(let i=0;i<expected.length;i+=7)for(const [j,base] of [t.i,t.j,t.z].entries())
    assert.ok(Math.abs(actual[offset+i+j]-base-expected[i+j])<1e-6);
  }
 }
});

test('Ridges and entrances pick their own plot with four door orientations and four camera angles',()=>{
 const v=start().worlds.earth;
 for(const id of plots)for(const lite of [true,false])for(let gate=0;gate<4;gate++){
  const b={...v.buildings[id],gate},mesh=geometry(v,b,lite);
  const roof={house:1.18,garden:.86,school:1.02}[b.type];
  for(let turn=0;turn<4;turn++){
   const view=mapCamera({cx:0,cy:0,yaw:turn*Math.PI/2,width:390,height:844,unit:()=>lite?36.4:189});
   for(const [y,z] of [[0,roof],[.34,.18]]){
    const at=row=>project(row,-Math.sin(facing(b))*y,Math.cos(facing(b))*y,z);
    assert.equal(plotAt(mesh,view,at(view.right),at(view.down)),b,[id,lite,gate,turn,y].join('/'));
   }
  }
 }
});

test('Crop and flower displays reflect progress without harvesting, spending or solving the pending lesson',()=>{
 const s=start(),v=s.worlds.earth,b=v.buildings['-1,-4'];
 startPractice(s,'math');
 const empty=geometry(v,b).vertices,now=Date.now();
 tend(s,v,'sow',now);
 let previous=empty;
 for(let stage=0;stage<4;stage++){
  v.crop.at=now-stage*20000;
  const raw=encodeSave(s);
  const current=geometry(v,b).vertices;
  assert.notDeepEqual(current,previous);
  assert.ok(geometry(v,b,false,1,{fieldColours:['#ffd455','#afe675']}).used>current.length);
  modelMesh(v,b,0);
  assert.equal(encodeSave(s),raw);
  previous=current;
 }
 tend(s,v,'harvest',now);
 assert.deepEqual(geometry(v,b).vertices,empty);
 assert.equal(s.supplies.food,2);
});

test('A rotated entrance leaves the routes of residents outside the posts',()=>{
 for(const id of plots)for(let gate=0;gate<4;gate++){
  const s=start(),v=s.worlds.earth,b=v.buildings[id];
  const error=applyPlan(s,{...startPlan(s,b.type,id),gate},b);
  assert.equal(error,'');
  const people=makeResidents(v,s.race);
  assert.ok(people.length>0);
  for(const p of people)for(const [x,y] of p.steps)
   assert.ok(!plots.includes(key(x,y)));
 }
});

test('Crossing the detail boundary preserves the roof in front of neighbouring terrain',async()=>{
 const {Scene}=await import('../dist/scene.js');
 const {windowTiles}=await import('../dist/world-view.js');
 const {landMesh,groundZ}=await import('../dist/world-land.js');
 const v=start().worlds.earth;
 const s=Object.assign(Object.create(Scene.prototype),{v,period:0,race:'human',width:390,height:844,
  terrainCache:new Map(),streets:new Map(),weather:{season:0,sky:'sun'},cx:-1.5,cy:-1});
 for(let turn=0;turn<4;turn++){
  s.yaw=turn*Math.PI/2;
  let previous;
  for(const zoom of [1.39,1.41]){
   s.zoom=zoom;
   const land=landMesh(s,windowTiles(s),false),view=mapCamera(s);
   for(const id of plots){
    const b=v.buildings[id],{x,y,type}=b;
    const z=groundZ(s.tile(x,y))+({house:1.16,garden:.86,school:1.02})[type];
    const at=row=>project(row,x,y,z);
    assert.equal(plotAt(land,view,at(view.right),at(view.down))?.b,b,[turn,zoom,type,at(view.right),at(view.down)].join('/'));
   }
   if(previous)assert.ok(land.used>previous.used);
   previous=land;
  }
 }
});
