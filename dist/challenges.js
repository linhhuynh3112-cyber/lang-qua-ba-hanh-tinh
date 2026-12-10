import {hash,random} from './questions.js';

export const words=s=>s.trim().split(/\s+/);
export const clean=s=>s.normalize('NFC').replace(/^[“"(]+|[.,!?;:”")]+$/g,'').trim();
const extractSkills=['vi-subject','vi-predicate','vi-time','vi-place','vi-purpose','vi-reason'];
export function challenge(q){
 if(Number(q.id.split('-').at(-1))%4===0)return 'choice';
 if(q.skill==='m-fraction-read'&&/^\d+\/\d+$/.test(q.answer))return 'garden';
 if(q.subject==='math'&&/^\d+$/.test(q.answer)&&! /dưới đây|trong các số|số nào sau/i.test(q.prompt))return 'number';
 if(q.subject==='vi'&&extractSkills.includes(q.skill)&&q.passage&&words(q.passage).map(clean).join(' ').includes(q.answer))return 'extract';
 if(q.subject==='vi'&&['vi-adj','vi-verb','vi-noun'].includes(q.skill)&&q.options.every(o=>o.split(/[,;] /).length===2))return 'pair';
 if(q.subject==='en'&&words(q.answer).length>1)return 'tiles';
 if(q.subject==='en'&&q.passage?.includes('____')&&['en-present','en-past','en-can','en-before-after'].includes(q.skill)&&q.passage.toLowerCase().includes(q.answer.toLowerCase())===false)return 'spell';
 return 'choice';
}
export function pieces(q,kind){
 const split=s=>kind==='pair'?s.split(/[,;] /):kind==='spell'?[...s]:words(s);
 const right=split(q.answer),pool=[...right];
 for(const option of q.options)for(const piece of split(option)){
  if(!pool.includes(piece)&&pool.length<right.length+4)pool.push(piece);
 }
 const rng=random(hash(q.id+'|'+q.answer));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 return pool;
}
export function joinPieces(q,kind,items){
 return items.join(kind==='pair'?(q.answer.includes('; ')?'; ':', '):kind==='spell'?'':' ');
}
