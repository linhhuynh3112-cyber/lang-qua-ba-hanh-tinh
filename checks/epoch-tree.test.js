import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,activeVillage,makeVillage,checkEra} from '../dist/world.js';
import {SKILLS} from '../dist/questions.js';
import {encodeSave,decodeSave,nextQuestion,questionFrom,grade} from '../dist/store.js';
import {timeline,currentStage,technology,community,epoch} from '../dist/inventions.js';
import {periodIndex,celebratePeriod} from '../dist/human-history.js';
import {eraGreeting,localWork} from '../dist/period-life.js';
import {activityNames,paintActivity} from '../dist/resident-life.js';
import {landmark,sash} from '../dist/epoch-art.js';
import {historyPanel} from '../dist/development.js';
import {forecast} from '../dist/village-economy.js';
import {changeVillage} from '../dist/commons.js';
import {routes,capacityFor} from '../dist/bread-routes.js';
import {chapters,projectGoals} from '../dist/town-projects.js';

function start(era=0,total=0){
 const s=newGame('earth','valley','human','female',82);
 s.era=era;s.counts.math=total;s.supplies={food:20,books:20,craft:20};
 return s;
}
const reload=s=>decodeSave(encodeSave(s));
const steps=[[0,0],[0,4],[0,10],[0,14],[0,17],[0,24],[0,27],[1,30],[1,70],[2,108],[2,164],[3,228]];

test('all twelve previews track the active stage without touching a save or a pending question',()=>{
 for(const [index,[era,n]] of steps.entries()){
  const s=start(era,n);
  nextQuestion(s,'en','en-past',1);
  const before=encodeSave(s),rows=timeline(s),html=historyPanel(s);
  assert.equal(rows.length,12);
  assert.deepEqual(rows.map(r=>r.open),rows.map((_,i)=>i<=index));
  assert.equal(currentStage(s).period,periodIndex(s));
  assert.equal(rows[index].name,epoch(s));
  assert.ok(html.includes('data-stage="'+index+'" open aria-current="step"'));
  assert.equal(html.match(/data-stage=/g).length,12);
  assert.equal(html.match(/data-mark=/g).length,4);
  assert.equal(html.match(/data-act="history-celebrate"/g).length,periodIndex(s)+1);
  for(const r of rows)assert.ok(html.includes(r.name)&&(!r.invention||html.includes(r.benefit)));
  assert.ok(html.includes(community(s).voice));
  assert.doesNotMatch(html,/undefined|NaN/);
  assert.equal(encodeSave(s),before);
 }
});

test('one correct answer changes work, never the saved activity index or technical tier',()=>{
 for(const [era,n,motif] of [[0,14,'mill'],[0,27,'sail'],[1,70,'light'],[2,164,'green']]){
  const s=start(era,n-1),period=periodIndex(s);
  assert.equal(currentStage(s).motif,undefined);
  nextQuestion(s,'en','en-past',1);
  const q=questionFrom(s);
  assert.equal(grade(s,q.id,q.options.find(a=>a!==q.answer),{en:1}).correct,false);
  assert.equal(currentStage(s).motif,undefined);
  assert.ok(grade(s,q.id,q.answer,{en:1}).correct);
  assert.equal(currentStage(reload(s)).motif,motif);
  assert.equal(periodIndex(s),period);assert.equal(s.era,era);
  const after=encodeSave(s);
  assert.ok(grade(s,q.id,q.answer,{en:1}).error);
  assert.equal(encodeSave(s),after);
 }
});

test('extra lessons cannot bypass projects and each project checks the last missing shipment',()=>{
 const s=start(0,250),v=activeVillage(s);
 for(const subject in SKILLS)for(const skill of SKILLS[subject].slice(0,6))s.progress[subject][skill.id]=2;
 v.service={runs:2,last:'books',served:{food:1,books:1,craft:0}};
 v.buildings['-1,0'].level=2;v.shipments={};
 for(const era of [1,2,3]){
  if(era===2)v.specialty='food';
  const chapter=chapters[era-1],loads=v.shipments[era]={...chapter.loads};
  loads.food--;
  assert.equal(checkEra(s),false);
  assert.equal(projectGoals(s,era).filter(g=>g.value<g.target).length,1);
  const html=historyPanel(s);
  assert.ok(html.includes(chapter.name));
  if(era<3){
   assert.ok(html.includes('Xem dự án '+chapter.name));
   assert.equal(technology(s,era===1?'Lò bánh':'Kho tuần hoàn'),0);
  }
  loads.food++;
  assert.ok(checkEra(s));
  assert.equal(s.era,era);
  assert.equal(epoch(reload(s)),['Điện khí hóa','Sinh thái tương lai','Kỷ nguyên liên hành tinh'][era-1]);
 }
});

test('pre-history saves keep their floor, completed activities and inherited inventions',()=>{
 for(const era of [0,1,2,3]){
  let s=start(era);delete s.history;
  s=decodeSave(JSON.stringify(s));
  const before=epoch(s);
  assert.equal(periodIndex(s),4+era);
  assert.match(historyPanel(s),/Giữ mốc đã mở/);
  assert.equal(technology(s,'Cối xay'),1);
  assert.equal(technology(s,'Xe hàng'),Number(era>0));
  assert.equal(technology(s,'Lò bánh'),Number(era>1));
  assert.equal(technology(s,'Kho tuần hoàn'),era===3?6:0);
  assert.equal(celebratePeriod(s,4+era),'');
  s=reload(s);
  assert.equal(epoch(s),before);
  assert.equal(s.history.floor,4);
  const paid=encodeSave(s);
  assert.ok(celebratePeriod(s,4+era));assert.equal(encodeSave(s),paid);
 }
});

test('a community bonus spans the intervening invention but expires at the next base period',()=>{
 const s=start(0,10),books=forecast(s).output.books;
 assert.ok(celebratePeriod(s,3));
 assert.equal(celebratePeriod(s,2),'');
 s.counts.math=14;
 assert.equal(forecast(s).output.books,books+1);
 assert.ok(celebratePeriod(s,2));
 s.counts.math=17;
 assert.equal(forecast(s).output.books,books);
 assert.equal(technology(s,'Cối xay'),1);
 assert.ok(celebratePeriod(reload(s),2));
 assert.match(historyPanel(s),/Đã qua thời gian thưởng theo ca/);
});

test('inventions stay usable at all three settlements after the last milestone',()=>{
 const s=start(3,228);
 s.worlds.moon=makeVillage('moon','plain',44);
 s.worlds.mars=makeVillage('mars','plain',99);
 for(const planet in s.worlds){
  s.active=planet;
  const v=activeVillage(s),early={...s,era:0,counts:{math:0,vi:0,en:0}};
  assert.equal(routes(s).seats,routes(early).seats+1);
  assert.equal(capacityFor(s,v),capacityFor(early,v)+6);
  for(const product of ['flour','bread']){
   assert.equal(changeVillage(s,s.rev+'/cook/'+product),'');
   s.rev++;
  }
  assert.deepEqual(v.pantry,{flour:0,bread:4});
 }
 assert.equal(reload(s).supplies.food,14);
});

test('the same work, words and tools are available to map and preview without overwriting rest',()=>{
 const actions=new Set(),voices=new Set(),draws=[];
 const c=new Proxy({},{get:(_,op)=>(...args)=>draws.push([op,...args])});
 for(const {period,motif} of timeline(start())){
  for(const role of ['farmer','pupil','trader']){
   const pose={role,working:true,id:0,time:0,beat:.4,dx:1,dy:0};
   const active=localWork(pose,period,motif);
   voices.add(eraGreeting(period,role,motif));
   actions.add(active.activity);
   assert.ok(activityNames[active.activity]);
   for(const change of [{working:false},{walking:true},{activity:'chat'},{id:-1}]){
    const other={...pose,...change};assert.equal(localWork(other,period,motif),other);
   }
   draws.length=0;paintActivity(c,active,0,0,60);
   assert.ok(draws.some(([op])=>['fillRect','fill','stroke'].includes(op)));
  }
  if(motif){
   draws.length=0;landmark(c,0,0,100,motif);sash(c,50,motif,false);
   assert.ok(draws.length>15);
   assert.equal(draws.filter(([op])=>op==='save').length,draws.filter(([op])=>op==='restore').length);
  }
 }
 assert.equal(actions.size,24);assert.equal(voices.size,36);
});
