import test from 'node:test';
import assert from 'node:assert/strict';
import {lightField,streamPaint,previewSky} from '../dist/earth-light.js';
import {climate,groundLight} from '../dist/climate.js';
import {newGame} from '../dist/world.js';
import {landMesh,facing,groundZ} from '../dist/world-land.js';
import {Scene} from '../dist/scene.js';
import {Mesh,SKIN,CLOTH,WOOD,ROOF} from '../dist/world-geometry.js';
import {actorMesh} from '../dist/world-actors.js';
import {campModel} from '../dist/model.js';

const state=()=>Object.assign(Object.create(Scene.prototype),{
 v:newGame('earth','valley','human','female',82).worlds.earth,race:'human',period:0,
 terrainCache:new Map(),weather:{season:0,sky:'sun'},streets:new Map(),zoom:1.06,width:390,yaw:0
});
const plot=(s,x,y)=>({x,y,...s.tile(x,y)});
const tagged=(m,tag)=>m.vertices.some((v,i)=>i%7===3&&Math.floor(v/256)===(tag>>>24));

test('The fire follows the rotated hearth, unfinished doors stay dark, no preview lights',()=>{
 const s=state(),site=s.v.buildings['-1,0'],house=s.v.buildings['-3,1'];
 const tiles=[plot(s,-1,0),plot(s,-3,1)];
 const draw=()=>landMesh(s,tiles,false);
 house.startedAt=Date.now()-32000;
 assert.equal(draw().lights.length,1);
 for(let gate=0;gate<4;gate++){
  site.gate=gate;
  const m=draw(),[x,y,z,fire]=m.lights[0];
  assert.ok(fire&&z>0);
  assert.ok(Math.abs(Math.hypot(x+1,y)-Math.hypot(.155,.136))<1e-6);
  const local=new Mesh().part(site,-1,0,groundZ(tiles[0]),facing(site));
  assert.deepEqual([x,y,z],local.point(-.155,.136,.34));
 }
 delete house.startedAt;
 assert.equal(draw().lights.length,2);
 s.preview={plot:house,fade:new Set(['-3,1'])};
 assert.equal(draw().lights.length,1);
});

test('Light fades with distance and a seventh or eighth door cannot evict a visible source',()=>{
 const lights=Array.from({length:8},(_,i)=>[3*i,0,.67,i===0]);
 function sample(m,x,y,channel){
  const [a,b,u,v]=m.uv;
  return m.bytes[4*(Math.floor((x-a)*u*m.width)+m.width*Math.floor((y-b)*v*m.height))+channel];
 }
 const a=lightField(lights),b=lightField([[-6,-8,.67,false],...lights]);
 for(const [x,y,,fire] of lights){
  const f=d=>sample(a,x+d,y,+fire);
  assert.ok(f(0)>f(.4)&&f(.4)>f(.9)&&f(.9)>0);
  assert.equal(f(0),sample(b,x,y,+fire));
  assert.equal(sample(a,x,y,+!fire),0);
 }
 assert.equal(sample(a,0,1.99,1),0);
 assert.deepEqual(lightField([]).bytes,new Uint8Array(4));
});

test('Water records all banks, bends, both pier axes and negative-coordinate parity',()=>{
 const s={tile:(x,y)=>({wet:x!==-2&&y!==0})};
 const a=streamPaint(s,-1,-1);
 assert.equal((a>>8)&15,9);
 assert.equal((a>>12)&3,3);
 assert.equal(a&15,13);
 for(const [direction,flag] of [['x',1],['y',2]])
  assert.equal(streamPaint(s,-1,-1,{type:'bridge',direction}),a+flag*65536);
});

test('Skin, cloth and wood keep separate shading at both LODs. Contacts never enter hit geometry',()=>{
 const s=state(),m=new Mesh();
 for(const zoom of [.52,2.7]){
  s.zoom=zoom;
  actorMesh(m.reset(),s,{id:-810,role:'farmer',x:0,y:0,cartIcon:'🥕'},0,0,false);
  for(const tag of [SKIN,CLOTH,WOOD])assert.ok(tagged(m,tag));
  assert.equal(m.contacts.length,2*6*7);
  assert.equal(m.tiles.length,1);
  const camp=landMesh(s,[plot(s,-1,-4),plot(s,1,-1)],zoom<.7);
  assert.ok(tagged(camp,ROOF)&&tagged(camp,CLOTH)&&camp.contacts.length>0);
  const data=campModel(m,s.v.buildings['-1,-4'],s.v,0,zoom<.7);
  assert.ok(data.every((n,i)=>i%7!==3||n<270));
 }
});

test('Changing preview interpolates light only, motion reduction and natural blends stay immediate',()=>{
 const v=state().v,sunset=climate(v,0,'sunset'),night=climate(v,0,'night'),natural=climate(v,913);
 const last=previewSky(null,sunset,'sunset',0,false);
 const begin=previewSky(last,night,'night',20,false);
 assert.deepEqual(groundLight(begin.sky),groundLight(sunset));
 assert.equal(previewSky(begin,night,'night',260,false).sky.blend,.5);
 assert.equal(previewSky(begin,night,'night',500,false).sky,night);
 assert.equal(previewSky(last,night,'night',20,true).sky,night);
 assert.equal(previewSky(last,natural,null,20,false).sky,natural);
 assert.equal(night.previous,undefined);
});
