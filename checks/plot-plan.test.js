import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,activeVillage,makeVillage,key} from '../dist/world.js';
import {decodeSave,encodeSave,usable} from '../dist/store.js';
import {connectedWorkplaces,makeResidents,workVisit} from '../dist/residents.js';
import {startPlan,previewPlan,applyPlan} from '../dist/plot-plan.js';
import {changeVillage} from '../dist/commons.js';
import {forecast} from '../dist/village-economy.js';

const start=()=>newGame('earth','valley','human','female',82);
const shore={x:3,y:-2},water={x:4,y:-2};
const at=(s,k)=>activeVillage(s).buildings[k];
const edit=(s,k)=>startPlan(s,at(s,k).type,k);

test('Preview, rejected sites and a blocked door leave even the pending project untouched',()=>{
 const s=start(),plan=startPlan(s,'house');
 activeVillage(s).planned='house';
 const before=structuredClone(s);
 for(const tile of [null,water,{x:0,y:0},{x:-13,y:1},{x:.5,y:1},{x:6,y:-2}]){
  assert.ok(previewPlan(s,plan,tile).error);
  assert.ok(applyPlan(s,plan,tile));
 }
 assert.match(applyPlan(s,{...plan,gate:0},shore),/chặn/);
 assert.ok(previewPlan(s,{...plan,gate:2},shore).route.length);
 assert.deepEqual(s,before);
});

test('Build once, rotate, decorate and move along the bank without spending twice',()=>{
 const s=start(),v=activeVillage(s),plan={...startPlan(s,'house'),gate:2,ornament:'flowers'};
 v.planned='house';
 assert.equal(applyPlan(s,plan,shore),'');
 assert.ok(applyPlan(s,plan,shore));
 assert.equal(v.planned,undefined);
 assert.deepEqual(s.wallet,{math:10,vi:10,en:8});
 const old=at(s,'3,-2');old.level=2;v.promise='3,-2';
 s.supplies={books:7,food:3,craft:0};
 v.buildings['-2,-2']={x:-2,y:-2,type:'house',level:1};
 const ids=makeResidents(v,s.race).map(w=>[w.id,w.home===old]);
 const move={...edit(s,'3,-2'),gate:1,ornament:'lantern'},target={x:3,y:-3};
 const draft=previewPlan(s,move,target);
 assert.deepEqual(draft.route[0],[3,-2]); // The old plot must be passable for this preview.
 assert.equal(applyPlan(s,move,target),'');
 const b=at(s,'3,-3');
 assert.deepEqual(workVisit(v,b,[],s.race).steps,draft.route);
 assert.deepEqual(makeResidents(v,s.race).map(w=>[w.id,w.home===b]),ids);
 assert.equal(v.promise,'3,-3');assert.equal(b.level,2);assert.equal(b.startedAt,old.startedAt);
 assert.equal(at(s,'3,-2'),undefined);
 const copy=decodeSave(encodeSave(s));
 assert.equal(at(copy,'3,-3').ornament,'lantern');
 assert.equal(at(copy,'3,-3').gate,1);
 assert.deepEqual(copy.supplies,{books:7,food:3,craft:0});
 assert.deepEqual(copy.wallet,{math:10,vi:10,en:8});
});

test('Each entrance is used by residents, guided visits and service forecasts',()=>{
 for(const [gate,step] of [[0,[-1,-2]],[1,[-2,-1]],[2,[-3,-2]],[3,[-2,-3]]]){
  const s=start(),v=activeVillage(s);
  assert.equal(applyPlan(s,{...startPlan(s,'house'),gate},{x:-2,y:-2}),'');
  const b=at(s,'-2,-2'),people=makeResidents(v,s.race).filter(w=>w.home===b);
  assert.ok(people.length);
  for(const w of people)assert.deepEqual(w.steps[0],step);
  assert.deepEqual(workVisit(v,b,[],s.race).steps[0],step);
  assert.equal(forecast(s).people,9);
  const before=structuredClone(s);
  assert.match(applyPlan(s,startPlan(s,'plaza'),water),/đất khô/);
  assert.match(applyPlan(s,startPlan(s,'garden'),{x:step[0],y:step[1]}),/chặn/);
  assert.deepEqual(s,before);
 }
});

test('Cannot remove a school entrance or move a starter, even through the old move action',()=>{
 const s=start(),v=activeVillage(s),school=at(s,'1,-1');
 assert.equal(applyPlan(s,{...edit(s,'1,-1'),gate:2},school),'');
 assert.ok(connectedWorkplaces(v).has('1,-1'));
 assert.equal(applyPlan(s,startPlan(s,'garden'),shore),'');
 const before=structuredClone(s);
 assert.match(changeVillage(s,'0/move/3,-2:0,-1'),/chặn/);
 assert.ok(changeVillage(s,'0/move/1,-1:0,-2'));
 assert.ok(changeVillage(s,'0/move/3,-2:0,'));
 assert.deepEqual(s,before);
});

test('An open doorstep must still lead to work, even with another household serving the school',()=>{
 const s=start(),v=activeVillage(s);
 v.buildings['-3,1'].gate=3;
 for(const [x,y,gate] of [[-4,0,2],[-3,-1,3]])v.buildings[key(x,y)]={x,y,gate,type:'garden',level:1};
 assert.ok(workVisit(v,v.buildings['-3,1'],[],s.race));
 assert.match(applyPlan(s,{...startPlan(s,'garden'),gate:0},{x:-2,y:0}),/mất đường đi làm/);
});

test('A dock must keep water when moving either the dock or its only pond',()=>{
 const s=start();s.era=1;s.wallet={math:500,vi:500,en:500};
 assert.equal(applyPlan(s,startPlan(s,'pond'),{x:-2,y:-2}),'');
 assert.equal(applyPlan(s,startPlan(s,'dock'),{x:-2,y:-1}),'');
 const before=structuredClone(s);
 assert.match(applyPlan(s,edit(s,'-2,-2'),{x:0,y:-3}),/Bến thuyền/);
 assert.match(applyPlan(s,edit(s,'-2,-1'),{x:0,y:-3}),/mặt nước/);
 assert.deepEqual(s,before);
 assert.equal(applyPlan(s,edit(s,'-2,-1'),shore),'');
 assert.equal(applyPlan(s,edit(s,'-2,-2'),{x:0,y:-3}),'');
});

test('Bridges keep their axis, paths stay open and neither accepts ornaments or relocation',()=>{
 const s=start(),plan=startPlan(s,'bridge');
 assert.equal(previewPlan(s,plan,water).plot.direction,'x');
 assert.equal(applyPlan(s,plan,water),'');
 assert.equal(at(s,'4,-2').direction,'x');
 for(const k of ['0,0','4,-2']){
  assert.ok(applyPlan(s,edit(s,k),shore));
  assert.ok(applyPlan(s,{...edit(s,k),ornament:'flag'},at(s,k)));
 }
});

test('Reject old tabs, switching planets, unaffordable and repeated edits',()=>{
 const s=start(),plan={...startPlan(s,'house'),ornament:'flag'};
 s.worlds.moon=makeVillage('moon','plain',30);s.active='moon';
 assert.ok(applyPlan(s,plan,shore));
 s.active='earth';s.rev++;
 assert.ok(applyPlan(s,plan,shore));
 s.wallet.math=0;
 assert.match(applyPlan(s,{...plan,rev:s.rev},shore),/tài nguyên/);
 const square={...edit(s,'-1,0'),flipped:true,ornament:'flag'};
 assert.equal(applyPlan(s,square,at(s,'-1,0')),'');
 assert.ok(applyPlan(s,square,at(s,'-1,0')));
 assert.equal(s.worlds.moon.buildings['-1,0'].ornament,undefined);
 assert.equal(s.wallet.math,0);
});

test('Old mirrored plots keep automatic entrances, decor is removable and corrupt fields fail validation',()=>{
 const s=start(),b=at(s,'-5,-3');b.flipped=true;
 const old=decodeSave(JSON.stringify(s)),before=forecast(old);
 for(const ornament of ['flag','flowers','lantern',undefined]){
  assert.equal(applyPlan(old,{...edit(old,'-5,-3'),ornament},b),'');
  assert.equal(at(old,'-5,-3').flipped,true);
  assert.equal(at(old,'-5,-3').gate,undefined);
  assert.deepEqual(forecast(old),before);
  assert.ok(usable(decodeSave(encodeSave(old))));
 }
 for(const patch of [{gate:4},{gate:-1},{gate:1.1},{gate:null},{flipped:1},{ornament:'<script>'},{ornament:['flag']}]){
  const copy=structuredClone(s);Object.assign(at(copy,'-5,-3'),patch);
  assert.equal(usable(copy),false);
 }
});
