import {SKILLS} from './questions.js';

const day=86400000;
export const intervals=[1,7,14,30];

function reviewFor(s,subject,id){
 const row=s.reviews?.[id];
 return row?.subject===subject?row:null;
}

// Older saves have a completed practice log but no marker for unfinished work.
export function supportFor(s,subject,id){
 const prior=s.practiceLog?.[id];
 return reviewFor(s,subject,id)?.support||
  (prior?.subject===subject&&prior.outcome!=='first'?prior.outcome:null);
}

export function difficultyFor(s,subject,id){
 const fixed=s.difficultyBySubject?.[subject];
 if(fixed)return fixed;
 return reviewFor(s,subject,id)?.step>=1&&!supportFor(s,subject,id)?'advanced':'standard';
}

// A hint, wrong answer or example may be the last thing before closing the game.
// Keep already due work in the queue and never push the date back on repeated taps.
export function noteSupport(s,q,support,now=Date.now()){
 const prior=reviewFor(s,q.subject,q.skill);
 const due=Math.min(prior?.due??Infinity,now+day);
 (s.reviews??={})[q.skill]={subject:q.subject,step:0,due,support};
}

export function finishPractice(s,q,now=Date.now()){
 const {subject,skill}=q,p=s.pending;
 const outcome=p.usedHint?'hint':p.retried?'retry':'first';
 const prior=reviewFor(s,subject,skill);
 const step=outcome==='first'&&prior&&!supportFor(s,subject,skill)
  ?Math.min(intervals.length-1,prior.step+1):0;
 (s.reviews??={})[skill]={subject,step,due:now+intervals[step]*day};
 (s.practiceLog??={})[skill]={subject,serial:p.serial,outcome};
}

export function reviewQueue(s,now=Date.now()){
 const due=[],later=[];
 for(const [subject,skills] of Object.entries(SKILLS)){
  for(const {id,name} of skills){
   const row=reviewFor(s,subject,id);
   if(!row)continue;
   const support=supportFor(s,subject,id);
   (row.due<=now?due:later).push({subject,id,name,support,due:row.due});
  }
 }
 due.sort((a,b)=>Number(!!b.support)-Number(!!a.support)||a.due-b.due);
 later.sort((a,b)=>a.due-b.due);
 return {due,later};
}

export function rotatingSkill(s,subject,level,now=Date.now()){
 const review=reviewQueue(s,now).due.find(r=>r.subject===subject);
 if(review)return review.id;
 // Rotate within each subject so alternating subjects never skips a skill.
 const skills=SKILLS[subject].filter(k=>k.rank<=Math.min(2,level+1));
 const last=k=>s.practiceLog?.[k.id]?.serial??-1;
 return skills.reduce((best,k)=>last(k)<last(best)?k:best).id;
}
