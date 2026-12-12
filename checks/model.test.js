import test from 'node:test';
import assert from 'node:assert/strict';
import {makeVillage,newGame,key,BUILDINGS,PLANETS,TERRAINS,inVillage,terrainAt} from '../dist/world.js';
import {startPractice,encodeSave,decodeSave} from '../dist/store.js';
import {modelMesh} from '../dist/model.js';
import {camera,project,plotAt,canvasModel,webglModel} from '../dist/model-render.js';

const centre={x:-2,y:-2},pose={yaw:Math.PI/4,pitch:.67,zoom:1};
const village=()=>newGame('earth','valley','human','female',82).worlds.earth;
const locate=(mesh,x,y)=>mesh.tiles.find(t=>t.x===x&&t.y===y);

test('All planets and terrains provide a bounded window, even at the expanded village edge',()=>{
 for(const planet of Object.keys(PLANETS))for(const terrain of Object.keys(TERRAINS)){
  const v=makeVillage(planet,terrain,82);
  v.radius+=80;
  for(const sign of [-1,1]){
   const x=v.radius*sign,y=-x;
   const {tiles,vertices}=modelMesh(v,{x,y},4);
   assert.equal(tiles.length,121);
   assert.equal(new Set(tiles.map(t=>key(t.x,t.y))).size,121);
   assert.ok(tiles.some(t=>t.x===x&&t.y===y));
   assert.ok(vertices.every(Number.isFinite));
   assert.equal(vertices.length%21,0);
   for(const tile of tiles){
    assert.ok(inVillage(v,tile.x,tile.y));
    assert.deepEqual(tile.cell,terrainAt(v,tile.x,tile.y));
    assert.equal(tile.z===0,tile.cell.wet);
   }
  }
 }
});

test('The mesh follows the 15 plot types, tiers, entrances, bridge direction, period and craft items',()=>{
 const v=village();
 Object.keys(BUILDINGS).forEach((type,n)=>{
  const x=n%5-3,y=Math.floor(n/5)-2;
  v.buildings[key(x,y)]={type,x,y,level:1};
 });
 const mesh=()=>modelMesh(v,centre,4);
 const initial=mesh();
 for(const b of Object.values(v.buildings)){
  const t=locate(initial,b.x,b.y);
  assert.equal(t.b.type,b.type);
  if(b.type==='pond')assert.equal(t.z,0);
  else assert.ok(t.top>t.z,b.type);
 }
 const house=Object.values(v.buildings).find(b=>b.type==='house');
 const bridge=Object.values(v.buildings).find(b=>b.type==='bridge');
 const height=m=>locate(m,house.x,house.y).top;
 house.level=3;
 assert.ok(height(mesh())>height(initial));
 const different=fn=>{
  const before=mesh().vertices;
  fn();
  const after=mesh().vertices;
  assert.ok(before.length!==after.length||before.some((value,i)=>value!==after[i]));
 };
 different(()=>bridge.direction='x');
 different(()=>house.gate=3);
 for(const ornament of ['flowers','flag','lantern'])different(()=>house.ornament=ornament);
 assert.notEqual(height(modelMesh(v,centre,0)),height(mesh()));
});

test('Taps on a school roof keep its world coordinate after zoom, tilt and rotation',()=>{
 const mesh=modelMesh(village(),centre,0),school=locate(mesh,1,-1);
 for(const zoom of [1,1.5,3])for(const pitch of [.42,.67,1.02])for(let step=0;step<8;step++){
  const view=camera(376,312,{zoom,pitch,yaw:step*Math.PI/4},school);
  const at=row=>project(row,school.i,school.j,school.z+1.02);
  assert.equal(plotAt(mesh,view,at(view.right),at(view.down))?.id,school.id);
  assert.equal(plotAt(mesh,view,-1,-1),undefined);
 }
});

test('Canvas fallback and pointer choose the front triangle independent of insertion order',()=>{
 const view={width:16,height:16,right:[1,0,0,0],down:[0,1,0,0],near:[0,0,1]};
 const triangle=(z,id)=>[[1,1],[14,1],[1,14]].flatMap(([x,y])=>[x,y,z,10,20,id,id]);
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  putImageData(image){this.pixels=image.data;}};
 const canvas={getContext:type=>type==='2d'?ctx:null};
 assert.equal(webglModel(canvas),null);
 const renderer=canvasModel(canvas);
 for(const ids of [[0,1],[1,0]]){
  const mesh={tiles:['rear','front'],vertices:new Float32Array(ids.flatMap(id=>triangle(id*2,id)))};
  renderer.draw(mesh.vertices,view,1);
  const pixel=(16*3+3)*4;
  assert.deepEqual([...ctx.pixels.slice(pixel,pixel+4)],[46,38,1,255]);
  assert.equal(plotAt(mesh,view,3,3),'front');
  assert.equal(plotAt(mesh,view,13,13),undefined);
  renderer.draw([],view,0);
  assert.ok(ctx.pixels.every(p=>p===0));
 }
 renderer.dispose();
});

test('New and legacy saves keep the pending lesson, turn, stock, wallet and original plots',()=>{
 for(const legacy of [true,false]){
  const s=newGame('earth','valley','human','female',82);
  s.supplies={food:3,books:5,craft:1};
  if(legacy){
   delete s.history;
   const v=s.worlds.earth;
   delete v.layout;
   const school=v.buildings['1,-1'];
   delete v.buildings['1,-1'];
   v.buildings['0,-1']={...school,x:0};
  }
  assert.equal(startPractice(s,'math'),'');
  const raw=encodeSave(s),loaded=decodeSave(raw);
  for(let i=0;i<3;i++){
   const m=modelMesh(loaded.worlds.earth,centre,legacy?4:0);
   assert.equal(locate(m,legacy?0:1,-1).b.type,'school');
  }
  assert.equal(encodeSave(loaded),raw);
 }
});
