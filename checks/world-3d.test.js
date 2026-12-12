import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,makeVillage,PLANETS,TERRAINS,BUILDINGS,key} from '../dist/world.js';
import {startPractice,encodeSave,decodeSave} from '../dist/store.js';
import {Scene} from '../dist/scene.js';
import {Mesh,rise,mapCamera,offset,WATER,GRASS} from '../dist/world-geometry.js';
import {windowTiles,terrainHit} from '../dist/world-view.js';
import {landMesh,groundZ} from '../dist/world-land.js';
import {movingMesh} from '../dist/world-actors.js';
import {project,plotAt} from '../dist/model-render.js';
import {roomMesh} from '../dist/world-room.js';
import {rooms,crafts,enterRoom,useMaterial} from '../dist/interiors.js';
import {startPlan,previewPlan} from '../dist/plot-plan.js';

const village=()=>newGame('earth','valley','human','female',82);
const scene=(v=village().worlds.earth)=>Object.assign(Object.create(Scene.prototype),{
 v,race:'human',period:0,terrainCache:new Map(),streets:new Map(),peopleOnScreen:[],
 weather:{season:0,sky:'sun'},yaw:0,cx:-2.1,cy:-1.8,zoom:1.35,width:390,height:844
});
const valid=mesh=>{
 assert.ok(mesh.used>0&&mesh.used%21===0);
 assert.ok(mesh.vertices.every(Number.isFinite));
};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

test('Map, gesture anchor, building grid and GPU camera agree at all four angles',()=>{
 const s=scene();
 for(const zoom of [.48,1,2.7])for(let i=0;i<4;i++){
  s.yaw=i*Math.PI/2;s.zoom=zoom;
  const view=mapCamera(s);
  for(const [x,y] of [[-2,-2],[1,-1],[0,1],[-1,-4]]){
   const h=s.tile(x,y).height,[px,py]=s.project(x,y,h);
   near(project(view.right,x,y,h*rise),px);
   near(project(view.down,x,y,h*rise),py);
   const [dx,dy]=offset(s,px,py+.2*h*s.unit());
   near(dx+s.cx,x);near(dy+s.cy,y);
   assert.deepEqual(terrainHit(s,px,py),{x,y});
  }
 }
});

test('The main view extends beyond the tabletop and stays local on expanded maps',()=>{
 for(const planet of Object.keys(PLANETS))for(const terrain of Object.keys(TERRAINS)){
  const s=scene(makeVillage(planet,terrain,82));
  s.v.radius+=80;
  s.cx=s.v.radius;s.cy=-s.v.radius;s.yaw=Math.PI/2;
  const tiles=windowTiles(s);
  assert.ok(tiles.length>121&&tiles.length<1500);
  assert.equal(new Set(tiles.map(t=>key(t.x,t.y))).size,tiles.length);
  assert.ok(tiles.some(t=>t.x===s.cx&&t.y===s.cy));
  const mesh=landMesh(s,tiles,false);valid(mesh);
  assert.equal(mesh.indexes.size,tiles.length);
  for(const t of tiles){
   const index=mesh.indexes.get(key(t.x,t.y));
   assert.equal(mesh.tiles[index].t,t);
  }
 }
});

test('Shore and plateau picking respects the height of the visible surface',()=>{
 const s=scene();s.cx=2;s.cy=1;
 for(const level of [0,3,6,'water']){
  s.tile=()=>({wet:level==='water',height:level==='water'?0:level,detail:.35});
  const point=s.project(2,1,groundZ(s.tile())/rise);
  assert.deepEqual(terrainHit(s,...point),{x:2,y:1});
  const mesh=landMesh(s,[{x:2,y:1,...s.tile()}],true);
  near(mesh.vertices[2],groundZ(s.tile()));
  assert.equal(Math.floor(mesh.vertices[3]/256), (level==='water'?WATER:GRASS)>>>24);
 }
});

test('A tap picks the nearer triangle across terrain, roof and walking meshes',()=>{
 const s=scene();s.cx=1;s.cy=-1;s.period=4;
 const land=landMesh(s,windowTiles(s),false);
 const p={id:1,x:0,y:-1,role:'farmer',dx:1,dy:0,walking:true,phase:1};
 const moving=movingMesh(new Mesh(),s,[p],p,0);
 for(let turn=0;turn<4;turn++){
  s.yaw=turn*Math.PI/2;
  const view=mapCamera(s),screen=(x,y,z)=>[project(view.right,x,y,z),project(view.down,x,y,z)];
  const roof=screen(1,-1,rise+1),ray={};
  assert.equal(plotAt(land,view,...roof,ray).b?.type,'school');
  assert.equal(plotAt(moving,view,...roof,ray),undefined);
  const face=screen(p.x,p.y,rise+.55),hit={};
  const first=plotAt(land,view,...face,hit);
  const next=plotAt(moving,view,...face,hit);
  if(first?.b?.type==='school')assert.equal(next,undefined);
  else assert.equal(next.p,p);
 }
});

test('All structures build finite geometry, and planning leaves the old save and its question intact',()=>{
 const state=village();delete state.history;startPractice(state,'math');
 const saved=encodeSave(state),copy=decodeSave(saved),s=scene(copy.worlds.earth);
 const plan=startPlan(copy,'school','1,-1');plan.ornament='flowers';
 const draft=previewPlan(copy,plan,{x:1,y:-1});
 s.setPlanPreview(draft,s.v.buildings['1,-1']);
 const land=landMesh(s,windowTiles(s),false);
 assert.equal(land.tiles.filter(o=>o.b?.type==='school').length,1);
 const moving=movingMesh(new Mesh(),s,[],null,3);valid(moving);
 assert.equal(moving.tiles[0].b.ornament,'flowers');
 assert.equal(encodeSave(copy),saved);
 const v=structuredClone(s.v);s.v=v;s.preview=null;
 Object.keys(BUILDINGS).forEach((type,i)=>{
  const x=i%5-3,y=Math.floor(i/5)-2;
  v.buildings[key(x,y)]={type,x,y,level:3,direction:'y'};
 });
 for(let period=0;period<8;period++){
  s.period=period;s.weather.season=period%4;
  const mesh=landMesh(s,windowTiles(s),false);valid(mesh);
  assert.equal(new Set(mesh.tiles.map(o=>o.b?.type).filter(Boolean)).size,15);
 }
});

test('Walking changes limb positions, reduced motion freezes the pose, tracking identifies the same person',()=>{
 const s=scene(),p={id:2,x:-2,y:-2,dx:1,dy:0,role:'farmer',phase:0,walking:true};
 const draw=()=>movingMesh(new Mesh(),s,[p],p,2);
 const before=draw();valid(before);assert.ok(before.tiles[0].tracked);
 p.phase=1;const drawn=draw().vertices;
 assert.ok(before.vertices.some((x,i)=>x!==drawn[i]));
 function frozen(phase){p.phase=phase;return draw().vertices;}
 s.reduce=true;assert.deepEqual(frozen(0),frozen(1));
});

test('All rooms stage each material without committing decorations or touching supplies',()=>{
 const state=village(),saved=encodeSave(state),visit=enterRoom(state,{x:1,y:-1});
 for(const type of Object.keys(rooms))for(const planet of Object.keys(PLANETS))
  valid(roomMesh({...visit,type,planet},'lantern'));
 for(const [project,steps] of Object.entries(crafts)){
  Object.assign(visit,{project,step:0});
  let previous=roomMesh(visit);
  for(const [id] of steps){
   useMaterial(visit,id);
   const room=roomMesh(visit);valid(room);
   assert.ok(room.used>previous.used);previous=room;
  }
  assert.deepEqual(roomMesh({...visit,project:null},project).vertices,previous.vertices);
 }
 assert.equal(encodeSave(state),saved);
});

test('Each plaza skit has a 3D cast and props before and after joining',async()=>{
 const {skits}=await import('../dist/square-comedy.js');
 const s=scene();s.eventTime=2000;
 for(const id of Object.keys(skits))for(const joined of [false,true]){
  s.event={id,skit:true,start:0,joined,joinTime:1};
  const moving=movingMesh(new Mesh(),s,[],null,2);
  valid(moving);
  assert.ok(moving.tiles.some(o=>o.p?.role===skits[id].role));
  assert.ok(moving.tiles.some(o=>o.b?.type==='plaza'));
 }
});

test('Old-style village coordinates and dry runs of work, bridges and crops keep their source data',()=>{
 const v=village().worlds.earth;delete v.layout;
 const b=v.buildings['1,-1'];delete v.buildings['1,-1'];b.x=0;v.buildings['0,-1']=b;
 v.buildings['3,1']={type:'bridge',x:3,y:1,level:1,direction:'x'};
 v.crop={at:Date.now()-61000};
 const saved=structuredClone(v),s=scene(v);
 const tiles=windowTiles(s),land=landMesh(s,tiles,false);
 valid(land);
 assert.ok(land.tiles.find(o=>o.b?.type==='school').t.x===0);
 assert.ok(land.tiles.find(o=>o.b?.type==='bridge'));
 s.production={step:2,sites:new Map([['0,-1',{x:0,y:-1,made:{books:3}}]])};
 const moving=movingMesh(new Mesh(),s,[],null,0);valid(moving);
 assert.equal(moving.tiles[0].b,b);
 assert.deepEqual(v,saved);
});

test('Resting, eating and work across all periods have distinct poses without advancing the day',async()=>{
 const {localWork}=await import('../dist/period-life.js');
 const s=scene(),p={id:1,x:-2,y:-2,phase:0,time:0,dx:1,dy:0};
 const draw=person=>{
  const mesh=movingMesh(new Mesh(),s,[person],person,2);
  valid(mesh);
  return mesh.vertices;
 };
 const sleep=draw({...p,activity:'sleep'});
 const height=data=>Math.max(...data.filter((_,i)=>i%7===2));
 assert.ok(height(sleep)<height(draw({...p,activity:'meal'})));
 assert.ok(height(sleep)<height(draw({...p,activity:'tea'})));
 for(let i=0;i<8;i++){
  s.period=i;
  for(const role of ['pupil','farmer','trader'])draw(localWork({...p,role,working:true},i));
 }
});
