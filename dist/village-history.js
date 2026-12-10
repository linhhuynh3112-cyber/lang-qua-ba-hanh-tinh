// Only count completed activities. Opening a menu or reloading never creates a day.
import {turnNumber} from './village-economy.js';
const fields=['lessons','builds','shifts','visits','duos'];
const dayKey=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
function buildingTotal(s){return Object.values(s.worlds).reduce((n,v)=>n+Object.values(v.buildings).reduce((m,b)=>m+(b.starter?b.level-1:b.level),0),0);}
function totals(s){return [Object.values(s.counts).reduce((a,b)=>a+b,0),buildingTotal(s),turnNumber(s),s.fieldwork?.visits||0,s.duoWins||0];}
export function recordDay(before,after,date=new Date()){
 const previous=totals(before),delta=totals(after).map((v,i)=>Math.max(0,v-previous[i]));
 if(!delta.some(Boolean))return;
 const key=dayKey(date),history=after.villageDays??={};
 const row=history[key]??=Object.fromEntries(fields.map(k=>[k,0]));
 fields.forEach((k,i)=>row[k]+=delta[i]);
 for(const old of Object.keys(history).sort().slice(0,-35))delete history[old];
}
export function validDays(days){
 return days===undefined||days!==null&&typeof days==='object'&&!Array.isArray(days)&&Object.keys(days).length<=35&&Object.entries(days).every(([key,row])=>/^\d{4}-\d{2}-\d{2}$/.test(key)&&row&&fields.every(k=>Number.isSafeInteger(row[k])&&row[k]>=0));
}
export function weekHistory(s,now=new Date()){
 return Array.from({length:7},(_,i)=>{
  const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-6+i);
  const row=s.villageDays?.[dayKey(date)];
  return {label:date.getDate()+'/'+(date.getMonth()+1),row,total:row?fields.reduce((n,k)=>n+row[k],0):0};
 });
}
