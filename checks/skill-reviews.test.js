import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame} from '../dist/world.js';
import {SUBJECTS,SKILLS} from '../dist/questions.js';
import {guidedStep} from '../dist/guided-step.js';
import {availableTurns} from '../dist/village-economy.js';
import {rewardQuote} from '../dist/reward-bonus.js';
import {lessonHelp,questionFrom,startPractice,submitLesson,decodeSave,encodeSave,usable} from '../dist/store.js';
import {difficultyFor,reviewQueue,rotatingSkill} from '../dist/skill-reviews.js';
import {reviewList,reviewFeedback} from '../dist/review-view.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';

const start=()=>newGame('earth','valley','human','female',82);
const awards={math:12,vi:10,en:8},day=86400000;
const reload=s=>decodeSave(encodeSave(s));
const button=(act,text,cls,value)=>'['+value+']'+text;

function open(s,subject='math',id='m-add',selection){
 assert.equal(startPractice(s,subject,id,true,selection),'');
 return questionFrom(s);
}
function answer(s,q=questionFrom(s),right=true){
 const result=submitLesson(s,q.id,right?q.answer:q.options.find(a=>a!==q.answer),awards);
 assert.equal(result.correct,right);
 return result;
}

test('each skill advances separately after two independent successes and pays its own currency once',()=>{
 for(const [subject,list] of Object.entries(SKILLS)){
  for(const {id} of list){
   let s=start(),prior;
   for(const [i,days] of [1,7,14,30,30].entries()){
    const q=open(s,subject,id);
    assert.equal(q.difficulty,i<2?undefined:'advanced');
    if(i===1)assert.notDeepEqual([q.prompt,q.passage,q.answer],prior);
    prior=[q.prompt,q.passage,q.answer];
    const wallet={...s.wallet},before=Date.now();
    const quote=rewardQuote(s,subject,awards[subject]*(i<2?1:1.5));
    assert.equal(answer(s,q).amount,quote.amount);
    assert.deepEqual(s.wallet,{...wallet,[subject]:wallet[subject]+quote.amount});
    assert.equal(s.bonusCarry[subject],quote.carry);
    assert.equal(availableTurns(s),2+i);
    const {due}=s.reviews[id];
    assert.ok(due>=before+day*days&&due<=Date.now()+day*days);
    assert.ok(reviewFeedback(s,q,button,true).includes('sau '+days+' ngày'));
    s=reload(s);
    const paid=encodeSave(s);
    assert.ok(submitLesson(s,q.id,q.answer,awards).error);
    assert.equal(encodeSave(s),paid);
   }
   assert.equal(open(s,subject,list.find(k=>k.id!==id).id).difficulty,undefined);
  }
 }
});

test('a retry or hint resets only that skill, including when the player leaves mid-question',()=>{
 for(const action of ['retry','hint']){
  let s=start();
  for(let i=0;i<3;i++)answer(s,open(s));
  answer(s,open(s,'math','m-area'));
  const q=open(s),wallet={...s.wallet},other={...s.reviews['m-area']};
  assert.equal(q.difficulty,'advanced');
  const assist=()=>action==='retry'?answer(s,q,false):lessonHelp(s,q.id,'hint');
  assist();
  const snapshot=encodeSave(s);
  assist();
  assert.equal(encodeSave(s),snapshot);
  assert.equal(s.reviews[q.skill].support,action);
  assert.ok(s.reviews[q.skill].due<=Date.now()+day);
  assert.deepEqual(s.wallet,wallet);
  assert.equal(availableTurns(s),5);
  s=reload(s);
  assert.equal(startPractice(s,'math'),'');
  assert.deepEqual(questionFrom(s),q);
  assert.equal(open(reload(s)).difficulty,undefined);
  answer(s,q);
  assert.equal(s.practiceLog[q.skill].outcome,action);
  assert.equal(s.reviews[q.skill].step,0);
  for(let i=0;i<2;i++){
   const basic=open(s);
   assert.equal(basic.difficulty,undefined);
   answer(s,basic);
   assert.equal(s.reviews[q.skill].step,i);
  }
  assert.equal(open(s).difficulty,'advanced');
  assert.deepEqual(s.reviews['m-area'],other);
 }
});

test('a worked example resets adaptive practice, keeps manual choices and never pays the old question',()=>{
 for(const selection of ['advanced','adaptive']){
  let s=start();
  const next=()=>open(s,'en','en-past',selection);
  answer(s,next());answer(s,next());
  const q=next(),wallet={...s.wallet},step=guidedStep(q);
  for(const action of ['hint','step','try','solution']){
   assert.equal(lessonHelp(s,q.id,action,step.right),'');
   s=reload(s);
  }
  assert.equal(s.reviews[q.skill].support,'sample');
  assert.ok(submitLesson(s,q.id,q.answer,awards).error);
  assert.equal(lessonHelp(s,q.id,'replace'),'');
  assert.equal(questionFrom(s).skill,q.skill);
  assert.equal(s.pending.difficulty,selection==='adaptive'?'standard':'advanced');
  assert.ok(lessonHelp(s,q.id,'replace'));
  assert.ok(submitLesson(s,q.id,q.answer,awards).error);
  assert.deepEqual(s.wallet,wallet);
  answer(s);
  assert.equal(s.reviews[q.skill].step,0);
 }
});

test('due work is ranked by support then age, all rows accessible, with no early automatic review',()=>{
 const s=start(),now=Date.now();
 s.reviews={};
 for(const [id,subject,due,support] of [
  ['m-add','math',-10],['en-past','en',-5,'sample'],['vi-noun','vi',-4,'hint'],
  ['m-area','math',0,'retry'],['m-unit','math',1,'hint'],['en-can','en',10]
 ])s.reviews[id]={subject,step:0,due:now+due*day,support};
 const before=encodeSave(s);
 const {due,later}=reviewQueue(s,now);
 assert.deepEqual(due.map(r=>r.id),['en-past','vi-noun','m-area','m-add']);
 assert.deepEqual(later.map(r=>r.id),['m-unit','en-can']);
 assert.equal(rotatingSkill(s,'math',0,now-1),'m-add');
 assert.equal(rotatingSkill(s,'math',0,now),'m-area');
 const html=reviewList(s,button,now);
 assert.match(html,/4 bài đến hạn/);
 for(const r of [...due,...later])assert.ok(html.includes('['+r.subject+'/'+r.id+']'));
 assert.equal(encodeSave(s),before);
 const q=open(s,'math','');
 assert.equal(q.skill,'m-area');
 answer(s,q,false);
 assert.equal(s.reviews[q.skill].due,now);
 answer(s,q);
 assert.equal(open(s,'math','').skill,'m-add');
});

test('interleaved subjects rotate across eligible skills and honour pinned work',()=>{
 const s=start(),seen={math:new Set(),vi:new Set(),en:new Set()};
 for(let i=0;i<14;i++)for(const subject in SUBJECTS){
  const q=open(s,subject,'');
  assert.ok(s.pending.auto);
  seen[subject].add(q.skill);
  answer(s,q);
 }
 for(const subject in SUBJECTS)assert.deepEqual([...seen[subject]],SKILLS[subject].filter(k=>k.rank<=1).map(k=>k.id));
 s.reviews['m-add'].due=0;
 assert.equal(open(s,'math','m-area').skill,'m-area');
 assert.equal(s.pending.auto,false);
 assert.equal(open(s,'math','').skill,'m-add');
});

test('legacy saves keep pending work and manual levels until automatic is selected for that subject',()=>{
 const old=start();
 delete old.history;
 old.difficultyBySubject={vi:'advanced',en:'standard'};
 old.reviews={'en-past':{subject:'en',step:2,due:1}};
 old.pending={subject:'vi',skill:'vi-noun',serial:++old.serial,level:0,difficulty:'advanced',usedHint:true};
 const s=reload(old);
 startPractice(s,'vi');
 assert.deepEqual(s.pending,old.pending);
 answer(s);
 assert.equal(open(s,'vi','vi-noun').difficulty,'advanced');
 assert.equal(open(s,'vi','vi-noun','adaptive').difficulty,undefined);
 assert.equal(open(s,'en','').difficulty,undefined);
 assert.equal(open(s,'en','','adaptive').difficulty,'advanced');
 assert.equal(s.pending.skill,'en-past');
 assert.equal(s.pending.auto,true);
 assert.ok(usable(reload(s)));
});

test('a stale tab cannot claim a second reward, restore resumes the exact attempt with empty stores and no turns',async()=>{
 const s=start(),data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 s.worlds.earth.service={runs:1,last:'food',served:{food:2,books:0,craft:0}};
 s.supplies={food:0,books:0,craft:0};
 assert.equal(availableTurns(s),0);
 const q=open(s,'vi','vi-verb');
 answer(s,q,false);
 const {raw}=commit(s,null,storage);
 const a=inspect(storage).state,b=inspect(storage).state;
 answer(a,q);answer(b,q);
 const paid=commit(a,raw,storage);
 assert.throws(()=>commit(b,raw,storage),/cửa sổ khác/);
 assert.equal(availableTurns(inspect(storage).state),1);
 await replaceSave(s,paid.raw,storage,async()=>{});
 const restored=inspect(storage).state;
 assert.deepEqual(questionFrom(restored),q);
 assert.equal(restored.pending.retried,true);
 assert.deepEqual(restored.wallet,s.wallet);
 answer(restored,q);
 assert.deepEqual(restored.wallet,a.wallet);
 assert.deepEqual(restored.supplies,s.supplies);
 assert.equal(restored.practiceLog[q.skill].outcome,'retry');
});

test('invalid markers and foreign skill references do not affect practice',()=>{
 const s=start(),before=encodeSave(s);
 assert.ok(startPractice(s,'math','en-can',true));
 assert.ok(startPractice(s,'vi','vi-time',true,'unknown'));
 assert.equal(encodeSave(s),before);
 open(s);
 assert.equal(usable({...s,pending:{...s.pending,adaptive:1}}),false);
 for(const support of [false,'unknown',{},'first']){
  s.reviews={'m-add':{subject:'math',step:0,due:1,support}};
  assert.equal(usable(s),false);
 }
 s.reviews={'m-add':{subject:'vi',step:2,due:1}};
 assert.equal(reviewList(s,button),'');
 assert.equal(difficultyFor(s,'math','m-add'),'standard');
});
