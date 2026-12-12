import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,key} from '../dist/world.js';
import {encodeSave,decodeSave} from '../dist/store.js';
import {makeResidents} from '../dist/residents.js';
import {streetMap} from '../dist/landscape.js';
import {startPlan,previewPlan,applyPlan} from '../dist/plot-plan.js';
import {Scene} from '../dist/scene.js';
import {landMesh,groundZ} from '../dist/world-land.js';
import {terrainHit,windowTiles} from '../dist/world-view.js';
import {mapCamera,rise,LAMP,LEAF} from '../dist/world-geometry.js';
import {plotAt} from '../dist/model-render.js';

const game=(terrain='valley',seed=82)=>newGame('earth',terrain,'human','female',seed);
function scene(v){
 return Object.assign(Object.create(Scene.prototype),{
  v,race:'human',period:0,terrainCache:new Map(),streets:streetMap(makeResidents(v,'human'),v),
  weather:{season:0,sky:'sun'},yaw:0,cx:5,cy:1,zoom:1.44,width:390,height:844
 });
}
const cell=(s,x,y)=>({x,y,...s.tile(x,y)});
const material=(mesh,flag)=>mesh.vertices.some((n,i)=>i%7===3&&Math.floor(n/256)===flag>>>24);

test('Earth bank, clear approaches and wooden deck keep their plot IDs through all turns',()=>{
 const state=game(),v=state.worlds.earth;
 const plan=startPlan(state,'bridge');
 assert.ok(previewPlan(state,plan,{x:4,y:1}).error);
 assert.equal(applyPlan(state,plan,{x:5,y:1}),'');
 delete v.buildings['5,1'].startedAt;
 assert.equal(v.buildings['5,1'].direction,'x');
 const saved=encodeSave(state);
 const s=scene(v),tiles=windowTiles(s);
 for(const lite of [true,false]){
  const mesh=landMesh(s,tiles,lite);
  for(let i=0;i<4;i++){
   s.yaw=i*Math.PI/2;
   for(const x of [4,5,6]){
    const z=groundZ(s.tile(x,1));
    assert.deepEqual(terrainHit(s,...s.project(x,1,z/rise)),{x,y:1});
    const screen=s.project(x,1,x===5?1.525:z/rise);
    const hit=plotAt(mesh,mapCamera(s),...screen,{});
    assert.deepEqual([hit.t.x,hit.t.y],[x,1]);
   }
  }
 }
 assert.equal(encodeSave(state),saved);
 assert.equal(encodeSave(decodeSave(saved)),saved);
});

test('A bank has a joined turf lip and soil down below the lowest water displacement',()=>{
 const s=scene(game().worlds.earth),t=cell(s,4,1);
 assert.equal(t.wet,false);assert.ok(s.tile(5,1).wet);
 for(const lite of [true,false]){
  const mesh=landMesh(s,[t],lite),points=mesh.vertices;
  const z=groundZ(t);
  const rim=new Set(),depths=new Set();
  for(let i=0;i<points.length;i+=7){
   const [x,y,h]=points.subarray(i,i+3);
   if(x>4.32&&Math.abs(y-1)<.4&&Math.abs(h-z)<1e-5)rim.add(x);
   if(x>=4.35&&y===1)depths.add(h);
  }
  assert.ok([...rim].some(x=>x<4.5));
  assert.ok(depths.size>=4&&Math.min(...depths)<-.084);
  assert.equal(mesh.indexes.get('4,1'),0);
  assert.ok(mesh.vertices.every(Number.isFinite));
 }
});

test('Reusing plot ranges matches a full draw after panning, switching LOD and changing seasons',()=>{
 for(const state of [game(),game('plateau',137)]){
  const s=scene(state.worlds.earth);
  const saved=encodeSave(state);
  let previous;
  for(const [cx,turn,lite,season] of [[4,0,false,0],[6,1,false,0],[5,2,true,0],[5,2,false,2],[4,3,false,3],[4,0,false,0]]){
   s.cx=cx;s.yaw=turn*Math.PI/2;s.weather={season,sky:season===3?'snow':'sun'};
   const tiles=windowTiles(s);
   const mesh=landMesh(s,tiles,lite,previous),fresh=landMesh(s,tiles,lite);
   assert.deepEqual(mesh.vertices,fresh.vertices);
   assert.deepEqual(mesh.indexes,fresh.indexes);
   assert.deepEqual(mesh.lights,fresh.lights);
   previous=mesh;
  }
  assert.equal(encodeSave(state),saved);
 }
});

test('Only the early starter plaza gets a hearth, and a route suppresses trees at either detail level',()=>{
 const s=scene(game().worlds.earth);
 const plaza=[cell(s,-1,0)];
 const early=landMesh(s,plaza,false);
 assert.ok(material(early,LAMP));
 s.period=2;
 const later=landMesh(s,plaza,false);
 assert.ok(later.used<early.used);
 const tree=windowTiles(s).find(t=>t.vegetation&&!t.stone&&Math.abs(t.x)+Math.abs(t.y)>5);
 const id=key(tree.x,tree.y);
 const detail=landMesh(s,[tree],false),far=landMesh(s,[tree],true);
 assert.ok(detail.used>far.used&&material(far,LEAF));
 s.streets.set(id,new Map([[key(tree.x+1,tree.y),[tree.x+1,tree.y]]]));
 for(const lite of [false,true])assert.ok(!material(landMesh(s,[tree],lite),LEAF));
});

test('A compact legacy village and a second terrain keep routes and placement after drawing',()=>{
 for(const state of [game(),game('plateau',137)]){
  const v=state.worlds.earth;
  if(state.seed===82){
   delete v.layout;
   for(const [id,x,y] of [['-5,-3',-2,-2],['-3,1',-3,0],['-1,-4',-1,-2],['1,-1',0,-1]]){
    v.buildings[key(x,y)]={...v.buildings[id],x,y};delete v.buildings[id];
   }
  }
  const snapshot=()=>[encodeSave(state),makeResidents(v,'human').map(w=>w.steps),
   ...[3,4,5,6].map(x=>previewPlan(state,startPlan(state,'house'),{x,y:-2}).error)];
  const before=snapshot(),s=scene(v);
  s.recenter();
  for(const zoom of [.52,1.06,1.44,2.7]){
   s.zoom=zoom;
   const mesh=landMesh(s,windowTiles(s),s.unit()<55);
   assert.ok(mesh.vertices.every(Number.isFinite));
   assert.ok(mesh.tiles.some(o=>o.b?.type==='school'));
  }
  assert.deepEqual(snapshot(),before);
 }
});
