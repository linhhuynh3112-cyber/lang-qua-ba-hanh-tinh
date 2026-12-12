import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame} from '../dist/world.js';
import {SKILLS} from '../dist/questions.js';
import {guidedStep} from '../dist/guided-step.js';
import {startPractice,questionFrom,submitLesson,lessonHelp,encodeSave,decodeSave,usable} from '../dist/store.js';
import {commit,inspect,replaceSave} from '../dist/save-history.js';
import {practiceReport,historyLimit} from '../dist/practice-history.js';
import {lastResults,reportView} from '../dist/parent-report.js';

const game=()=>newGame('earth','valley','human','female',82);
const reload=s=>decodeSave(encodeSave(s));
const view=(s,filter={})=>reportView(s,filter,(act,label)=>act+' '+label,String);
function open(s,subject='math',id='m-add',selection){
 assert.equal(startPractice(s,subject,id,true,selection),'');
 return questionFrom(s);
}
function answer(s,q,right=true){
 const result=submitLesson(s,q.id,right?q.answer:q.options.find(o=>o!==q.answer),{math:12,en:8,vi:10});
 assert.equal(result.correct,right);
}
function help(s,q,action='hint'){
 assert.equal(lessonHelp(s,q.id,action,guidedStep(q).right),'');
}

test('repeating a skill counts questions, not taps or unique skills, and preserves overlapping help',()=>{
 let s=game();
 const first=open(s);answer(s,first);
 const retry=open(s);answer(s,retry,false);answer(s,retry,false);answer(s,retry);
 const mixed=open(s);answer(s,mixed,false);help(s,mixed);help(s,mixed);
 s=reload(s);
 assert.equal(practiceReport(s).open,1);
 assert.equal(practiceReport(s).correct,2);
 answer(s,mixed);
 const hint=open(s);help(s,hint);answer(s,hint);
 const before=encodeSave(s);
 const report=practiceReport(s);
 assert.deepEqual(report.breakdown,[{id:'m-add',subject:'math',name:first.skillName,
  correct:4,first:1,retry:1,guided:2,hints:2,open:0,sample:0}]);
 assert.ok(report.rows[1].retried&&report.rows[1].hint);
 assert.match(view(s),/Đúng sau gợi ý.*Đã thử sai/);
 assert.equal(s.counts.math,4);
 assert.equal(Object.keys(s.practiceLog).length,1);
 assert.ok(submitLesson(s,hint.id,hint.answer,{}).error);
 assert.equal(encodeSave(s),before);
});

test('a sample, its replacement and a skipped question have distinct outcomes',()=>{
 const s=game(),q=open(s,'en','en-past','advanced'),wallet={...s.wallet};
 for(const action of ['hint','step','try','solution'])help(s,q,action);
 assert.equal(practiceReport(s).open,0);
 assert.ok(lessonHelp(s,q.id,'solution'));
 help(s,q,'replace');
 assert.ok(submitLesson(s,q.id,q.answer,{}).error);
 answer(s,questionFrom(s),false);
 const other=open(s,'vi','vi-noun');
 assert.deepEqual(s.wallet,wallet);
 assert.equal(practiceReport(s).rows.length,2);
 assert.match(view(s),/Chưa hoàn thành/);
 assert.doesNotMatch(view(s,{subject:'en'}),/review-skill/);
 answer(s,other);
 const r=practiceReport(reload(s));
 assert.deepEqual([r.open,r.sample,r.hints,r.correct],[1,1,1,1]);
 assert.equal(r.rows[2].advanced,true);
 assert.deepEqual(s.counts,{math:0,vi:1,en:0});
});

test('date ranges use local calendar days and each question moves to its final day only once',()=>{
 const s=game(),now=new Date(2026,0,2,12);
 for(const [day,subject,id] of [[-29,'math','m-add'],[-27,'vi','vi-noun'],[-5,'en','en-can'],[-4,'math','m-add'],[2,'en','en-past'],[3,'vi','vi-noun']]){
  answer(s,open(s,subject,id));
  s.practiceHistory.at(-1).at=+new Date(2026,0,day);
 }
 const count=(days,subject='')=>practiceReport(s,days,subject,now).correct;
 assert.deepEqual([count(1),count(7),count(30),count(7,'math'),count(7,'vi')],[1,2,4,1,0]);
 const q=open(s);help(s,q);
 s.practiceHistory.at(-1).at=+new Date(2026,0,1);
 answer(s,q);
 assert.equal(practiceReport(s,7,'',now).hints,0);
 assert.equal(practiceReport(s).guided,1);
});

test('older records are shown separately without inventing dates or overwriting pending work',()=>{
 const s=game();
 delete s.history;
 s.practiceLog={'vi-noun':{subject:'vi',serial:0,outcome:'retry'}};
 const q=open(s);s.pending.usedHint=true;
 const old=reload(s),before=encodeSave(old);
 assert.match(lastResults(old),/Tiếng Việt.*Tự sửa đúng/);
 assert.match(view(old),/Chưa ghi nhận/);
 assert.match(view(old),/Mở lại bài/);
 assert.equal(encodeSave(old),before);
 answer(old,q);
 assert.equal(practiceReport(reload(old)).guided,1);
 assert.equal(practiceReport(old,30,'vi').correct,0);
});

test('report and question reconstruction cover every skill and both levels without changing a save',()=>{
 const s=game();
 for(const [subject,list] of Object.entries(SKILLS)){
  for(const {id} of list){
   for(const level of ['standard','advanced']){
    const q=open(s,subject,id,level);help(s,q);answer(s,q);
   }
  }
 }
 const before=encodeSave(s),html=view(s);
 assert.equal(practiceReport(s).breakdown.length,45);
 assert.equal(practiceReport(s).hints,90);
 assert.equal((html.match(/Đúng sau gợi ý/g)||[]).length,90);
 assert.ok(html.includes('Cùng con ôn bài'));
 assert.equal(encodeSave(s),before);
});

test('bounded history evicts whole questions without changing a lifetime count',()=>{
 const s=game();
 for(let i=0;i<historyLimit+3;i++)answer(s,open(s));
 const latest=reload(s);
 assert.equal(latest.counts.math,historyLimit+3);
 assert.equal(latest.practiceHistory.length,historyLimit);
 assert.match(view(latest),/Đã lược bớt/);
 assert.equal(practiceReport(latest).rows[0].serial,s.serial);
 assert.ok(!usable({...s,practiceHistory:[...s.practiceHistory,s.practiceHistory[0]]}));
});

test('reject malformed dates, flags, unknown skills, repeated serials and impossible outcomes',()=>{
 const s=game();answer(s,open(s));
 const [row]=s.practiceHistory;
 for(const bad of [{serial:2},{at:9e15},{at:-1},{hint:'true'},{retried:1},{advanced:null},{skill:'constructor'},
  {level:-1},{status:'sample'},{status:'open'},{status:'other'}]){
  assert.ok(!usable({...s,practiceHistory:[{...row,...bad}]}));
 }
 for(const rows of [{},null,[null],[row,row]])assert.throws(()=>reload({...s,practiceHistory:rows}));
});

test('stale tabs and restoring a snapshot keep the report and wallet together',async()=>{
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const s=game(),q=open(s);answer(s,q,false);
 const {raw}=commit(s,null,storage);
 const a=inspect(storage).state,b=inspect(storage).state;
 answer(a,q);help(b,q);
 const paid=commit(a,raw,storage);
 assert.throws(()=>commit(b,raw,storage),/cửa sổ khác/);
 assert.equal(practiceReport(inspect(storage).state).retry,1);
 await replaceSave(s,paid.raw,storage,async()=>{});
 const restored=inspect(storage).state;
 assert.equal(practiceReport(restored).open,1);
 assert.equal(practiceReport(restored).correct,0);
 answer(restored,q);
 assert.deepEqual(restored.wallet,a.wallet);
 assert.equal(practiceReport(restored).rows.length,1);
});
