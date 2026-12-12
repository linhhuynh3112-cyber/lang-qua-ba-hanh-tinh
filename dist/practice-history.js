import {SKILLS} from './questions.js';

export const historyLimit=300;
const skills=new Map(Object.entries(SKILLS).flatMap(([subject,list])=>
 list.map(({id,name})=>[id,{subject,name}])));

// One row per question. Keep both flags even when a hint follows a wrong answer.
// The date is the last change of status, so finishing tomorrow moves the row.
export function recordPractice(s,q,status='open',at=Date.now()){
 const p=s.pending,rows=s.practiceHistory??=[];
 const row={serial:p.serial,skill:q.skill,level:p.level,advanced:q.difficulty==='advanced',
  retried:!!p.retried,hint:status==='sample'||!!p.usedHint,status,at};
 if(rows.at(-1)?.serial===p.serial)rows.pop();
 rows.push(row);
 if(rows.length>historyLimit){
  rows.shift();
  s.historyTrimmed=true;
 }
}

export function validPracticeHistory(s){
 const rows=s.practiceHistory;
 if(s.historyTrimmed!==undefined&&(s.historyTrimmed!==true||rows?.length!==historyLimit))return false;
 return rows===undefined||Array.isArray(rows)&&rows.length<=historyLimit&&rows.every((r,i)=>
  r&&Number.isSafeInteger(r.serial)&&r.serial>=0&&r.serial<=s.serial&&(!i||rows[i-1].serial<r.serial)&&
  skills.has(r.skill)&&Number.isInteger(r.level)&&r.level>=0&&r.level<=3&&
  Number.isSafeInteger(r.at)&&r.at>=0&&r.at<=8640000000000000&&
  [r.hint,r.retried,r.advanced].every(v=>typeof v==='boolean')&&
  (r.status==='correct'||r.status==='sample'&&r.hint||r.status==='open'&&(r.hint||r.retried)));
}

function counts(rows){
 const result={first:0,retry:0,guided:0,correct:0,sample:0,open:0,hints:0};
 for(const r of rows){
  if(r.hint)result.hints++;
  result[r.status]++;
  if(r.status==='correct')result[r.hint?'guided':r.retried?'retry':'first']++;
 }
 return result;
}

export function practiceReport(s,days=7,subject='',now=new Date()){
 const start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-days+1);
 const rows=[],groups=new Map();
 for(const r of s.practiceHistory??[]){
  const info=skills.get(r.skill);
  if(r.at<start||r.at>now||subject&&subject!==info.subject)continue;
  const row={...r,...info};
  rows.push(row);
  if(!groups.has(r.skill))groups.set(r.skill,[]);
  groups.get(r.skill).push(row);
 }
 const breakdown=Array.from(groups,([id,group])=>({id,...skills.get(id),...counts(group)}));
 return {start,now,subject,rows:rows.reverse(),breakdown,...counts(rows)};
}
