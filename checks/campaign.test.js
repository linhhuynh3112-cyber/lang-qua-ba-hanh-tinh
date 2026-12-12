import test from 'node:test';
import assert from 'node:assert/strict';
import {activeVillage,checkEra,claim,found,foundingPrice,getCost,newGame,questList,upgrade} from '../dist/world.js';
import {SUBJECTS} from '../dist/questions.js';
import {startPractice,questionFrom,submitLesson,lessonHelp,encodeSave,decodeSave} from '../dist/store.js';
import {reviewQueue,rotatingSkill} from '../dist/skill-reviews.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';
import {recordDay} from '../dist/village-history.js';
import {practiceReport} from '../dist/practice-history.js';
import {bonusRates} from '../dist/reward-bonus.js';
import {chapters,mastered,pickSpecialty,sendCargo} from '../dist/town-projects.js';
import {availableTurns,forecast,goods,turnNumber} from '../dist/village-economy.js';
import {openShift,shiftPlanner} from '../dist/shift-planner.js';
import {applyPlan,startPlan} from '../dist/plot-plan.js';
import {timeline} from '../dist/inventions.js';
import {survey,observe} from '../dist/wildlife.js';
import {openSeed} from '../dist/seed-story.js';
import {changeVillage} from '../dist/commons.js';
import {fly} from '../dist/space-trade.js';
import {moveBread} from '../dist/bread-routes.js';
import {calendar,shareBread} from '../dist/seasonal-fairs.js';

const subjects=Object.keys(SUBJECTS),awards=Object.fromEntries(subjects.map(k=>[k,SUBJECTS[k].award]));
const day=86400000;
const reload=s=>decodeSave(encodeSave(s));

// Read the action actually offered by the planner. No direct inventory grants.
function preview(s,choice={}){
 let token;
 const html=shiftPlanner(s,forecast(s),choice,x=>x,(act,label,cls,value)=>{
  if(act==='serve-town')token=value;
  return label;
 });
 return {html,token};
}

function shift(s,choice){
 const before=availableTurns(s),stock={food:0,books:0,craft:0,...s.supplies};
 const {token}=preview(s,choice);
 assert.ok(token);
 const {receipt:r}=openShift(s,token);
 assert.equal(availableTurns(s),before-1);
 for(const k of Object.keys(goods)){
  const made=r.sites.reduce((sum,b)=>sum+(b.made[k]||0),r.bonus[k]);
  assert.equal(s.supplies[k],stock[k]+made-r.used[k]-(r.kind===k?r.sent:0));
  assert.ok(s.supplies[k]>=0);
 }
 const after=structuredClone(s.supplies);
 assert.equal(typeof openShift(s,token),'string');
 assert.deepEqual(s.supplies,after);
 assert.equal(availableTurns(s),before-1);
}

function lesson(s,subject,mode){
 assert.equal(startPractice(s,subject),'');
 const q=questionFrom(s),turns=availableTurns(s),wallet={...s.wallet};
 if(mode==='retry'){
  const wrong=q.options.find(o=>o!==q.answer);
  assert.equal(submitLesson(s,q.id,wrong,awards).correct,false);
 }else if(mode==='hint')assert.equal(lessonHelp(s,q.id,'hint'),'');
 assert.deepEqual(s.wallet,wallet);
 assert.equal(availableTurns(s),turns);
 const base=awards[subject]*(q.difficulty==='advanced'?1.5:1);
 const cents=base*(100+bonusRates(s)[subject])+(s.bonusCarry?.[subject]||0);
 assert.ok(submitLesson(s,q.id,q.answer,awards).correct);
 assert.ok(submitLesson(s,q.id,q.answer,awards).error);
 assert.deepEqual(s.wallet,{...wallet,[subject]:wallet[subject]+Math.floor(cents/100)});
 assert.equal(s.bonusCarry[subject],cents%100);
 assert.equal(availableTurns(s),turns+1);
}

function pay(s,price,action){
 const wallet={...s.wallet};
 assert.equal(action(),'');
 for(const k of subjects)assert.equal(s.wallet[k],wallet[k]-price[k]);
}
function build(s,type,x,y){
 pay(s,getCost(type),()=>applyPlan(s,startPlan(s,type),{x,y}));
}

function contribute(s){
 const v=activeVillage(s),era=s.era+1;
 for(const [kind,target] of Object.entries(chapters[era-1].loads)){
  const sent=v.shipments?.[era]?.[kind]||0,stock=s.supplies[kind];
  if(sent===target||!stock)continue;
  assert.equal(sendCargo(s,era,kind,sent),'');
  assert.ok(sendCargo(s,era,kind,sent));
  assert.equal(v.shipments[era][kind],Math.min(target,sent+stock));
  assert.equal(s.supplies[kind],stock+sent-v.shipments[era][kind]);
 }
}

// The three villages share one treasury, but the kitchens and surveys stay local.
function explore(s,planets){
 const seals={earth:'leaf',moon:'waves',mars:'sun'};
 for(const [i,planet] of planets.entries()){
  if(i)pay(s,foundingPrice(s),()=>found(s,planet,'plain'));
  if(i===1){
   const wallet={...s.wallet};
   assert.ok(found(s,planets[2],'plain'));
   assert.deepEqual(s.wallet,wallet);
   build(s,'garden',-3,-2);build(s,'house',-4,-1);build(s,'workshop',0,-3);
  }
  const site=survey(activeVillage(s))[0];
  assert.equal(observe(s,{planet,rev:s.rev,index:0,x:site.x,y:site.y}),'');
  const seal=s.rev+'/'+planet+'/'+seals[planet];
  assert.equal(openSeed(s,seal),'');
  assert.ok(openSeed(s,seal));
 }
 assert.deepEqual(s.seedIslands,planets);
 assert.equal(s.seedStory,3);
 // Refresh the quote after every payout because fractional bonuses carry over.
 for(const {id} of questList(s)){
  const task=questList(s).find(q=>q.id===id);
  const wallet={...s.wallet};
  assert.equal(claim(s,task.id),'');
  assert.ok(claim(s,task.id));
  for(const k of subjects)assert.equal(s.wallet[k],wallet[k]+task.reward[k]);
 }
}

function trade(s){
 const {moon,mars}=s.worlds,stock={...s.supplies},wallet={...s.wallet},turns=availableTurns(s);
 s.active='moon';
 assert.equal(changeVillage(s,s.rev+'/special/flour/moon'),'');
 s.rev++;
 assert.ok(fly(s,'moon/'+s.rev+'/mars/flour/empty/2').stops);
 s.active='mars';
 assert.equal(changeVillage(s,s.rev+'/special/bread/mars'),'');
 s.rev++;
 assert.deepEqual(s.supplies,{...stock,food:stock.food-2,craft:stock.craft-2});
 assert.deepEqual(s.wallet,wallet);
 assert.equal(moon.pantry.flour,2);
 assert.deepEqual(mars.pantry,{flour:0,bread:6});
 assert.equal(moveBread(s,'mars/'+s.rev+'/load/school/max'),'');
 s.rev++;
 s=reload(s);
 const token='mars/'+s.rev+'/deliver/school';
 assert.equal(moveBread(s,token),'');
 assert.ok(moveBread(s,token));
 assert.equal(shareBread(s,calendar(s).token),'');
 assert.ok(shareBread(s,calendar(s).token));
 assert.deepEqual(s.wallet,{...wallet,math:wallet.math+10,en:wallet.en+3});
 assert.equal(activeVillage(s).pantry.bread,3);
 assert.equal(availableTurns(s),turns);
 return s;
}

const cases=[
 ['human','valley',['earth','moon','mars'],subjects,'hint'],
 ['fairy','coast',['moon','mars','earth'],[...subjects,...subjects],'retry'],
 ['demon','plain',['mars','earth','moon'],['math','math','math','math','vi','en'],'mixed',36],
 ['tiny','plateau',['earth','mars','moon'],subjects,'first'],
 ['woodland','valley',['moon','earth','mars'],Array(3).fill(subjects).flat(),'mixed'],
 ['beast','coast',['mars','moon','earth'],Array(5).fill(subjects).flat(),'first']
];
for(const [i,[race,terrain,planets,pattern,support,firstGate=30]] of cases.entries()){
 test(`360 lessons, ${360/pattern.length} sessions, ${race}, ${support}, ${planets.join(' → ')}`,t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.UTC(2026,0,1,5)});
  let s=newGame(planets[0],terrain,race,'female',82+i),n=0;
  const milestones=[],stages=new Set(),sessions=360/pattern.length;
  function act(run){
   const before=structuredClone(s);
   run();
   checkEra(s);
   recordDay(before,s);
   s.rev++;
   if(before.era!==s.era)milestones.push(n);
   stages.add(timeline(s).findLastIndex(r=>r.open));
  }
  act(()=>shift(s));
  assert.equal(availableTurns(s),0);
  assert.equal(preview(s).token,undefined);
  for(let session=1;session<=sessions;session++){
   for(const subject of pattern){
    n++;
    const mode=support==='mixed'?(n%5===0?'hint':n%4===0?'retry':'first'):support;
    act(()=>lesson(s,subject,mode));
    if(s.era===1&&!activeVillage(s).specialty){
     act(()=>pay(s,getCost('school',2),()=>upgrade(s,1,-1)));
     act(()=>pickSpecialty(s,'food'));
     act(()=>build(s,'workshop',-3,-2));
    }
    if(s.era<3&&n%3===0){
     const v=activeVillage(s),loads=chapters[s.era].loads;
     if(Object.entries(loads).some(([k,target])=>v.shipments?.[s.era+1]?.[k]!==target)){
      act(()=>shift(s));
      act(()=>contribute(s));
     }
    }
    if(n===30){
     const skills=subjects.map(k=>mastered(s,k));
     t.diagnostic('skills at 30 '+skills.join(','));
     if(firstGate>30)assert.equal(skills[2],1);
    }
    if(s.era===3&&!s.seedStory){
     if(s.supplies.food<2||s.supplies.craft<2)act(()=>shift(s,{kind:'books'}));
     act(()=>explore(s,planets));
     act(()=>{s=trade(s);});
    }
   }
   const saved=encodeSave(s);
   s=decodeSave(saved);
   assert.equal(encodeSave(s),saved);
   assert.equal(s.playDays,session);
   assert.equal(availableTurns(s),n+1-turnNumber(s));
   t.mock.timers.tick(day);
  }
  t.diagnostic(JSON.stringify({milestones,shifts:turnNumber(s),wallet:s.wallet,stock:s.supplies,bytes:Buffer.byteLength(encodeSave(s))}));
  assert.deepEqual(milestones,[firstGate,108,228]);
  assert.deepEqual([...stages],Array.from({length:12},(_,i)=>i));
  assert.equal(s.seedStory,3);
  assert.deepEqual(s.worlds[s.origin].shipments,Object.fromEntries(chapters.map((c,index)=>[index+1,c.loads])));
  assert.equal(Object.keys(s.villageDays).length,Math.min(sessions,35));
  assert.equal(s.historyTrimmed,true);
  const report=practiceReport(s,sessions+1);
  assert.equal(report.correct,300);
  if(support==='hint')assert.equal(report.guided,300);
  if(support==='retry')assert.equal(report.retry,300);
  if(support==='first')assert.equal(report.first,300);
  for(const k of subjects){
   assert.equal(s.counts[k],pattern.filter(subject=>subject===k).length*sessions);
   assert.ok(mastered(s,k)>=6);
  }
 });
}

test('a short session can introduce a new skill without losing a due review or overriding a manual choice',t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.UTC(2026,0,1,5)});
 const s=newGame('earth','valley','human','female',82);
 for(let i=0;i<2;i++){
  lesson(s,'math','hint');
  t.mock.timers.tick(day);
 }
 const queue=reviewQueue(s);
 assert.equal(queue.due[0].id,'m-add');
 const legacy=reload(s);
 delete legacy.history;
 delete legacy.practiceExamples;
 assert.equal(rotatingSkill(legacy,'math',0),'m-subtract');
 assert.equal(startPractice(legacy,'math','m-add',true,'standard'),'');
 assert.equal(questionFrom(legacy).skill,'m-add');
 assert.equal(startPractice(s,'math'),'');
 assert.equal(questionFrom(s).skill,'m-subtract');
 assert.deepEqual(reviewQueue(s),queue);
 assert.deepEqual(questionFrom(reload(s)),questionFrom(s));
 lesson(s,'math','first');
 assert.equal(rotatingSkill(s,'math',0),'m-add');
 assert.deepEqual(reviewQueue(s).due,queue.due);
});

test('suggestions keep manual choices and reserve only what is still missing',()=>{
 const s=newGame('earth','valley','human','female',82);
 assert.match(preview(s).token,/food\/plain\/1\/max$/);
 shift(s);
 lesson(s,'vi','first');
 const before=encodeSave(s);
 assert.match(preview(s).html,/Gợi ý giao 4 bộ sách/);
 assert.match(preview(s).token,/books\/plain\/1\/max$/);
 const manual=preview(s,{kind:'food',recipe:'food',one:true});
 assert.match(manual.token,/food\/food\/1\/one$/);
 assert.doesNotMatch(manual.html,/Gợi ý giao/);
 assert.equal(encodeSave(s),before);
 shift(s);
 assert.equal(sendCargo(s,1,'food',0),'');
 lesson(s,'math','first');
 assert.match(preview(s).html,/2\/4 thực phẩm/);
 // A full dispatch would consume all of either product.
 s.era=1;
 activeVillage(s).buildings['-1,0'].level=2;
 assert.match(preview(s).token,/food\/plain\/1\/one$/);
 assert.match(preview(s,{one:false}).token,/food\/plain\/1\/max$/);
 activeVillage(s).shipments[2]={food:18,books:12};
 assert.match(preview(s).token,/food\/plain\/1\/max$/);
 assert.doesNotMatch(preview(s).html,/Gợi ý giao/);
});

test('a long-running village survives a stale tab and restoration halfway through a hinted question',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.UTC(2026,0,1,5)});
 const s=newGame('moon','coast','fairy','female',83);
 delete s.history;
 for(let i=0;i<300;i++){
  lesson(s,subjects[i%3],'first');
  t.mock.timers.tick(day);
 }
 startPractice(s,'vi');
 const q=questionFrom(s);
 assert.equal(lessonHelp(s,q.id,'hint'),'');
 assert.equal(s.historyTrimmed,true);
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const {raw}=commit(s,null,storage);
 const a=inspect(storage).state,b=inspect(storage).state;
 lesson(a,'vi','first');
 lesson(b,'vi','first');
 const paid=commit(a,raw,storage);
 assert.throws(()=>commit(b,raw,storage),/cửa sổ khác/);
 assert.deepEqual(inspect(storage).state,a);
 let safety;
 await replaceSave(s,paid.raw,storage,async prior=>{safety=prior;});
 assert.deepEqual(safety,a);
 const restored=inspect(storage);
 assert.deepEqual(questionFrom(restored.state),q);
 assert.equal(restored.state.pending.usedHint,true);
 lesson(restored.state,'vi','first');
 commit(restored.state,restored.raw,storage);
 const final=inspect(storage).state;
 assert.deepEqual(final.wallet,a.wallet);
 assert.deepEqual(final.counts,a.counts);
 assert.deepEqual(final.practiceHistory,a.practiceHistory);
 assert.equal(final.practiceHistory.length,300);
 assert.equal(final.practiceHistory.at(-1).hint,true);
 assert.equal(availableTurns(final),302);
});
