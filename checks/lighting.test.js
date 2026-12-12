import test from 'node:test';
import assert from 'node:assert/strict';
import {climate,groundLight} from '../dist/climate.js';
import {lampSites,castVector} from '../dist/lighting.js';

test('sun positions are available on all three worlds without changing the save',()=>{
 for(const planet of ['earth','moon','mars']){
  const v=Object.freeze({planet,seed:82,terrain:'valley'});
  const lights=['sun','noon','sunset','night'].map((id,i)=>{
   const w=climate(v,320,id);
   assert.equal(w.hour,i);
   assert.equal(w.previous,undefined);
   return groundLight(w);
  });
  assert.ok(lights[0].dx>lights[1].dx&&lights[2].dx<0);
  assert.equal(lights[1].lamps,0);
  assert.ok(lights[2].lamps>0&&lights[2].lamps<lights[3].lamps);
  if(planet!=='earth')assert.deepEqual(climate(v,320,'rain'),climate(v,320));
 }
});

test('shadows, rain and lanterns stay continuous across each natural transition',()=>{
 const v={planet:'earth',seed:0,terrain:'valley'};
 for(let t=0;t<=4800;t+=300){
  const start=groundLight(climate(v,t)),middle=groundLight(climate(v,t+30)),end=groundLight(climate(v,t+60));
  if(t)assert.deepEqual(start,groundLight(climate(v,t-1)));
  for(const key in start)assert.ok(Math.abs(middle[key]-(start[key]+end[key])/2)<1e-8);
 }
});

test('only completed buildings emit one light each, even with extra draw passes',()=>{
 const t={sx:50,sy:100,x:1,y:2},home={t,b:{type:'house',ready:true}};
 const sites=lampSites([home,{...home,lights:true},{t},{t,b:{type:'school'}},
  {t,b:{type:'bridge',ready:true}},{t,b:{type:'garden',ready:true}}],100,b=>b.ready);
 assert.equal(sites.length,1);
 assert.equal(sites[0].y,110.5);
});

test('people cast shadows away from the closest lamp and return to ambient light outside its reach',()=>{
 const lamps=[{x:0,y:0},{x:100,y:0}],night=groundLight({hour:3,sky:'night'});
 assert.ok(castVector(night,80,0,100,lamps).dx<0);
 assert.ok(castVector(night,20,0,100,lamps).dx>0);
 assert.equal(castVector(night,400,0,100,lamps),night);
 const day=groundLight({hour:0,sky:'sun'});
 assert.equal(castVector(day,80,0,100,lamps),day);
});
