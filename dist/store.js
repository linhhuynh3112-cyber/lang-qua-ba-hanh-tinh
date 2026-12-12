import {validStamps} from './seasonal-fairs.js';
import {validKite} from './kite.js';
import {validFront} from './plot-plan.js';
import {validFreight} from './bread-routes.js';
import {validMemories} from './resident-memory.js';
import {validHistory} from './human-history.js';
import {validTrip} from './cart-journey.js';
import {validFair} from './flower-fair.js';
import {recordPractice,validPracticeHistory} from './practice-history.js';
import {validDays} from './village-history.js';
import {payReward} from './reward-bonus.js';
import {validEconomy} from './village-economy.js';
import {validField} from './field.js';
import {validCup} from './neighbours.js';
import {validCloset,validJournal} from './adventure.js';
import {validProjects,noteExample} from './town-projects.js';
import {guidedStep} from './guided-step.js';
import {difficultyFor,finishPractice,noteSupport,rotatingSkill} from './skill-reviews.js';
import {SKILLS,generate} from './questions.js';
import {CURRENCIES, PLANETS, TERRAINS, RACES, BUILDINGS, checkEra, dailyQuest, key} from './world.js';

export const STORAGE_KEY='lang-ba-hanh-tinh-save-v1';
const validDifficulty=value=>['standard','advanced'].includes(value);
const amount=n=>Number.isSafeInteger(n)&&n>=0;
const record=o=>o&&typeof o==='object'&&!Array.isArray(o);
function validAdditions(s){
 if(s.reviews!==undefined&&(!record(s.reviews)||!Object.values(s.reviews).every(r=>r&&amount(r.step)&&r.step<4&&amount(r.due)&&
  (r.support===undefined||(r.step===0&&['hint','retry','sample'].includes(r.support)))&&Object.hasOwn(CURRENCIES,r.subject))))return false;
 const islands=s.seedIslands===undefined?[]:s.seedIslands;
 if(!Array.isArray(islands)||new Set(islands).size!==islands.length||!islands.every(p=>typeof p==='string'&&Object.hasOwn(s.worlds,p))||(s.seedStory??0)!==islands.length)return false;
 return Object.values(s.worlds).every(v=>{
  if(v.pantry!==undefined&&(!record(v.pantry)||!Object.values(v.pantry).every(amount)))return false;
  if(!validStamps(v.fairStamps)||!validKite(v)||!validFreight(s,v)||!validMemories(v))return false;
  if(v.friends!==undefined&&(!record(v.friends)||!Object.values(v.friends).every(amount)))return false;
  if(v.trailMap!==undefined&&!['compact','habitats'].includes(v.trailMap))return false;
  if(v.foundSites!==undefined&&(!Array.isArray(v.foundSites)||!v.foundSites.every(i=>amount(i)&&i<3)))return false;
  return [v.orders,v.fairDay,v.receivedAt,v.exchangedAt].every(n=>n===undefined||amount(n));
 });
}
export function usable(s){
 try{return !!validate(s);}catch{return false;}
}
function validate(s){
 if(!record(s)||!record(s.worlds)||!record(s.completed)||!record(s.dynamic)||
    !Object.hasOwn(s.worlds,s.origin)||!Object.hasOwn(s.worlds,s.active)||
    !Object.hasOwn(RACES,s.race)||(s.awards!==undefined&&!Array.isArray(s.awards))||
    !Object.keys(CURRENCIES).every(k=>record(s.progress?.[k])&&Object.values(s.progress[k]).every(amount)))return false;
 if(![s.active,s.origin,s.race].every(k=>typeof k==='string'))return false;
 if(s.pending?.adaptive!==undefined&&typeof s.pending.adaptive!=='boolean')return false;
 if(s.pending&&(typeof s.pending.subject!=='string'||!Object.hasOwn(CURRENCIES,s.pending.subject)||s.pending.skill?.length>128))return false;
 if(s.savedAt!==undefined&&(!amount(s.savedAt)||s.savedAt>8640000000000000))return false;
 if(!(s&&s.schema===1&&Number.isSafeInteger(s.rev)&&s.rev>=0&&Number.isSafeInteger(s.seed)&&s.seed>=0&&RACES[s.race]&&['male','female'].includes(s.gender)&&s.worlds?.[s.active]&&s.worlds?.[s.origin]&&s.completed&&s.dynamic&&Number.isSafeInteger(s.serial)&&s.serial>=0&&Number.isInteger(s.era)&&s.era>=0&&s.era<=3))return false;
 if(s.dynamic.advanced!==undefined&&(!Number.isInteger(s.dynamic.advanced)||s.dynamic.advanced<0||s.dynamic.advanced>4))return false;
 for(const k of Object.keys(CURRENCIES)){
  if(s.difficultyBySubject?.[k]!==undefined&&!validDifficulty(s.difficultyBySubject[k]))return false;
  if(!Number.isSafeInteger(s.wallet?.[k])||s.wallet[k]<0||!s.progress?.[k]||!Number.isSafeInteger(s.counts?.[k])||s.counts[k]<0)return false;
 }
 if(s.bonusCarry!==undefined&&(!s.bonusCarry||typeof s.bonusCarry!=='object'||Array.isArray(s.bonusCarry)||!Object.entries(s.bonusCarry).every(([k,v])=>Object.hasOwn(CURRENCIES,k)&&Number.isInteger(v)&&v>=0&&v<100)))return false;
 if(s.puzzleStage!==undefined&&(!Number.isInteger(s.puzzleStage)||s.puzzleStage<0||s.puzzleStage>3))return false;
 if(!Object.entries(s.worlds).every(([p,v])=>Object.hasOwn(PLANETS,p)&&p===v.planet&&typeof v.terrain==='string'&&Object.hasOwn(TERRAINS,v.terrain)&&Number.isInteger(v.radius)&&v.radius>=12&&Number.isSafeInteger(v.seed)&&record(v.buildings)&&Object.entries(v.buildings).every(([k,b])=>typeof b.type==='string'&&Object.hasOwn(BUILDINGS,b.type)&&validFront(b)&&Number.isInteger(b.x)&&Number.isInteger(b.y)&&Math.abs(b.x)<=v.radius&&Math.abs(b.y)<=v.radius&&k===key(b.x,b.y)&&Number.isInteger(b.level)&&b.level>=1&&b.level<=3)))return false;
 if(s.practiceLog!==undefined&&(!s.practiceLog||typeof s.practiceLog!=='object'||Array.isArray(s.practiceLog)||!Object.values(s.practiceLog).every(r=>r&&Object.hasOwn(CURRENCIES,r.subject)&&Number.isSafeInteger(r.serial)&&['first','hint','retry','sample'].includes(r.outcome))))return false;
 if(s.duoWins!==undefined&&(!Number.isSafeInteger(s.duoWins)||s.duoWins<0))return false;
 if(Object.values(s.worlds).some(v=>v.planned!==undefined&&!Object.hasOwn(BUILDINGS,v.planned)))return false;
 if(Object.values(s.worlds).some(v=>v.crop!==undefined&&(!v.crop||!Number.isSafeInteger(v.crop.at)||v.crop.at<0)))return false;
 if(Object.values(s.worlds).some(v=>!validTrip(v.cartTrip)))return false;
 if(!validAdditions(s))return false;
 if(!validHistory(s.history)||!validProjects(s))return false;
 if(!validDays(s.villageDays)||!validPracticeHistory(s))return false;
 if(!validEconomy(s)||!validField(s.fieldwork)||!validFair(s)||!validCup(s.cup)||!validCloset(s)||!validJournal(s))return false;
 return !s.pending||((s.pending.help===undefined||['step','ready','worked'].includes(s.pending.help))&&CURRENCIES[s.pending.subject]&&Number.isSafeInteger(s.pending.serial)&&s.pending.serial===s.serial&&Number.isInteger(s.pending.level)&&s.pending.level>=0&&s.pending.level<=3&&typeof s.pending.skill==='string'&&(s.pending.difficulty===undefined||validDifficulty(s.pending.difficulty)));
}
// A checksum detects accidental damage. It is not an authentication mechanism.
// Keep schema 1 fields at the top level so earlier clients can open exported files.
function fingerprint(s){
 const text=JSON.stringify(s);
 let hash=2166136261;
 for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
 return (hash>>>0).toString(16).padStart(8,'0');
}
export function encodeSave(s){
 return JSON.stringify({...s,checksum:fingerprint(s)});
}
export function decodeSave(raw){
 let s;
 try{s=JSON.parse(raw);}catch{throw Error('Tệp bị hỏng hoặc không phải JSON.');}
 if(!record(s)||s.schema!==1)throw Error('Phiên bản bản lưu chưa được hỗ trợ.');
 if(Object.hasOwn(s,'checksum')){
  const expected=s.checksum;delete s.checksum;
  if(expected!==fingerprint(s))throw Error('Dữ liệu đã thay đổi hoặc bị hỏng. Hãy chọn bản khác.');
 }
 if(!usable(s))throw Error('Bản lưu thiếu dữ liệu hoặc có thông tin không hợp lệ.');
 return s;
}
export function readSave(storage){
 try{return decodeSave((storage??localStorage).getItem(STORAGE_KEY));}catch{return null;}
}
export const backupKey=STORAGE_KEY+'-previous';
export function previousSave(storage){
 try{return decodeSave((storage??localStorage).getItem(backupKey));}catch{return null;}
}
export function save(s,storage=localStorage,raw=encodeSave(s)){
 const prior=storage.getItem(STORAGE_KEY);
 // The active slot takes priority. A failed write must not displace either slot.
 storage.setItem(STORAGE_KEY,raw);
 if(prior){
  try{decodeSave(prior);storage.setItem(backupKey,prior);}
  catch{return false;}
 }
 return true;
}
export function nextQuestion(state,subject,skill,level,difficulty='standard'){
 if(!CURRENCIES[subject])return 'Em hãy chọn môn học.';
 const prev=state.pending;
 if(prev?.subject===subject&&prev.skill===skill&&prev.level===level&&(prev.difficulty??'standard')===difficulty)return '';
 state.serial++;
 state.pending={subject,skill,level,serial:state.serial,difficulty};
 return '';
}
// The skill rotation and the per-subject difficulty setting are independent.
// Freeze both skill and difficulty in pending so a reload never changes the question.
export function startPractice(s,subject,skill='',fresh=false,selection){
 if(!Object.hasOwn(SKILLS,subject)||skill&&!SKILLS[subject].some(k=>k.id===skill))return 'Em hãy chọn lại kỹ năng.';
 if(!fresh&&s.pending?.subject===subject)return '';
 if(selection){
  if(selection==='adaptive')delete s.difficultyBySubject?.[subject];
  else if(validDifficulty(selection))(s.difficultyBySubject??={})[subject]=selection;
  else return 'Em hãy chọn lại mức bài.';
 }
 const level=Math.min(2,s.era);
 const id=skill||(selection&&s.pending?.subject===subject&&questionFrom(s).skill)||rotatingSkill(s,subject,level);
 const difficulty=difficultyFor(s,subject,id);
 const last=s.practiceLog?.[id];
 // Avoid repeating the same example immediately, even when the skill is pinned.
 const previous=last&&generate(subject,s.seed,last.serial,level,id,difficulty);
 for(let i=0;i<128;i++){
  s.pending=null;
  nextQuestion(s,subject,id,level,difficulty);
  if(!previous||differentExample(previous,questionFrom(s)))break;
 }
 s.pending.auto=!skill;
 s.pending.adaptive=!s.difficultyBySubject?.[subject];
 return '';
}
function differentExample(a,b){
 return a.prompt!==b.prompt||a.passage!==b.passage||a.answer!==b.answer;
}
export function questionFrom(state){
 const p=state.pending;
 return p?generate(p.subject,state.seed,p.serial,p.level,p.skill,p.difficulty):null;
}
// Transitions are bound to the visible question, including after a reload or a tab switch.
export function lessonHelp(state,id,action,value){
 const q=questionFrom(state),p=state.pending;
 if(!q||q.id!==id)return 'Câu hỏi đã thay đổi. Em hãy mở lại bài.';
 if(action==='hint'&&!p.help){
  if(!p.usedHint){
   noteSupport(state,q,'hint');
   p.usedHint=true;
   recordPractice(state,q);
  }
  return '';
 }
 if(action==='step'&&p.usedHint&&!p.help){p.help='step';return '';}
 if(action==='try'&&p.help==='step'){
  if(value!==guidedStep(q).right)return 'Em thử lại bước nhỏ này nhé.';
  p.help='ready';return '';
 }
 if(action==='solution'&&p.help==='ready'){
  noteExample(state,q,false);p.help='worked';
  noteSupport(state,q,'sample');
  recordPractice(state,q,'sample');
  (state.practiceLog??={})[q.skill]={subject:q.subject,serial:p.serial,outcome:'sample'};
  return '';
 }
 if(action==='replace'&&p.help==='worked'){
  const difficulty=p.adaptive?difficultyFor(state,q.subject,q.skill):p.difficulty;
  for(let serial=p.serial+1;serial<=p.serial+128;serial++){
   const other=generate(q.subject,state.seed,serial,p.level,q.skill,difficulty);
   if(!differentExample(q,other))continue;
   state.serial=serial;
   state.pending={subject:q.subject,skill:q.skill,level:p.level,serial,difficulty,auto:p.auto,adaptive:p.adaptive};
   return '';
  }
  return 'Chưa tạo được câu mới cùng kỹ năng.';
 }
 return 'Bước hỗ trợ này đã thay đổi. Em hãy mở lại bài.';
}
export function answerReward(base,difficulty){
 return difficulty==='advanced'?Math.round(base*1.5):base;
}
export function grade(state,id,answer,awards,constructed=false){
 const q=questionFrom(state);
 if(!q||q.id!==id)return {error:'Câu này đã được xử lý. Em hãy mở câu tiếp theo.'};
 if(state.pending.help==='worked')return {error:'Em hãy làm câu mới cùng kỹ năng để nhận thưởng.'};
 if(constructed&&/^\d+$/.test(q.answer)&&/^\d{1,12}$/.test(answer))answer=String(Number(answer));
 if(!constructed&&!q.options.includes(answer))return {error:'Em hãy chọn một phương án.'};
 if(answer!==q.answer)return {correct:false,q};
 const base=answerReward(awards[q.subject],q.difficulty);
 if(q.difficulty==='advanced'){
  const task=dailyQuest(state);
  if(task.subject===q.subject&&!task.done)state.dynamic.advanced=(state.dynamic.advanced??0)+1;
 }
 const amount=payReward(state,q.subject,base);
 noteExample(state,q,true);
 state.counts[q.subject]++;
 state.progress[q.subject][q.skill]=(state.progress[q.subject][q.skill]??0)+1;
 finishPractice(state,q);
 recordPractice(state,q,'correct');
 state.pending=null;
 const promoted=checkEra(state);
 return {correct:true,amount,q,promoted};
}

// grade() leaves incorrect guesses untouched. Only a submitted attempt is saved.
export function submitLesson(s,id,answer,awards,constructed=false){
 const result=grade(s,id,answer,awards,constructed);
 if(result.correct===false&&!s.pending.retried){
  if(!s.pending.usedHint)noteSupport(s,result.q,'retry');
  s.pending.retried=true;
  recordPractice(s,result.q);
  result.attemptSaved=true;
 }
 return result;
}
