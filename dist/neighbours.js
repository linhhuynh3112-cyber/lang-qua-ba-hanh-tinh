import {hash,random,SKILLS} from './questions.js';
import {makeVillage,terrainAt} from './world.js';

export const teams=[
 {name:'Làng Đồi Mực',mayor:'Cụ Nét',race:'tiny',gender:'male',terrain:'plateau',banner:'story-2-0',sign:'book',colour:'#77618b',landmark:'library',greeting:'Bên ta có cả một giá sách ghi những lần đoán sai. Nhờ nó mà đội nhớ rất lâu!',finish:'Đội Đồi Mực khép sổ và gửi em một tràng vỗ tay.'},
 {name:'Làng Bến Quýt',mayor:'Cam Vàng',race:'beast',gender:'female',terrain:'coast',banner:'story-0-2',sign:'boat',colour:'#ac673b',landmark:'market',greeting:'Mỗi lần đội mình ghi điểm, bác bán quýt lại rung chuông. Hẹn em ở sân hội nhé!',finish:'Đội Bến Quýt rung chuông chào cả bốn làng.'},
 {name:'Làng Cánh Đèn',mayor:'Hương Đêm',race:'fairy',gender:'female',terrain:'valley',banner:'story-1-0',sign:'leaf',colour:'#4e7c63',landmark:'greenhouse',greeting:'Chúng mình thay nhau giải bài dưới giàn đèn hoa. Hôm nay em cùng thi chứ?',finish:'Đội Cánh Đèn giương cao lá cờ hội.'}
];
export const rounds=5;
export function visitingVillage(s,index){
 const team=teams[index],seed=hash(s.seed+'-lang-ban-'+index);
 const village=makeVillage(s.origin,team.terrain,seed);
 const rng=random(seed),choices=[];
 for(let x=-4;x<=3;x++)for(let y=-3;y<=3;y++){
  const k=x+','+y,t=terrainAt(village,x,y);
  if(!village.buildings[k]&&!t.wet&&!(t.vegetation&&Math.abs(x)+Math.abs(y)>5))choices.push({x,y,k,order:Math.abs(x+1)+Math.abs(y)+rng()*3});
 }
 choices.sort((a,b)=>a.order-b.order);
 for(const [n,type] of [team.landmark,'house','path','house','plaza'].entries()){
  const spot=choices[n];if(spot)village.buildings[spot.k]={type,x:spot.x,y:spot.y,level:n===0?2:1};
 }
 return village;
}
export function beginCup(s,previous){
 if(previous!==(s.cup?.edition??0)||s.cup&&s.cup.marks.length<rounds)return 'Kỳ hội này đang diễn ra.';
 s.cup={edition:previous+1,marks:[],stumbled:false,best:s.cup?.best??0};
}
// A miss marks the open round. Leaving the question or reloading cannot clear it.
export function recordCup(s,correct,question){
 const cup=s.cup;
 if(!cup||cup.marks.length===rounds||typeof correct!=='boolean')return false;
 if(!correct){if(cup.stumbled)return false;cup.stumbled=true;return true;}
 if(question&&SKILLS[question.subject]?.some(skill=>skill.id===question.skill)){
  cup.skills??={};cup.skills[cup.marks.length]={subject:question.subject,skill:question.skill};
 }
 cup.marks.push(cup.stumbled?1:2);cup.stumbled=false;
 if(cup.marks.length===rounds)cup.best=Math.max(cup.best,total(cup.marks));
 return true;
}
const total=a=>a.reduce((sum,n)=>sum+n,0);
export function standings(s){
 const cup=s.cup,played=cup?.marks.length??0;
 const rows=teams.map((_,i)=>{
  const rng=random(hash(s.seed+'-cup-'+(cup?.edition??1)+'-'+i));
  const marks=Array.from({length:played},()=>rng()<[.64,.49,.76][i]?2:1);
  return {team:i,marks,score:total(marks)};
 });
 const marks=cup?.marks??[];rows.unshift({team:-1,marks,score:total(marks)});
 rows.sort((a,b)=>b.score-a.score);
 return rows.map(row=>({...row,rank:1+rows.filter(other=>other.score>row.score).length}));
}
export function validCup(c){
 return c===undefined||!!c&&Number.isSafeInteger(c.edition)&&c.edition>0&&Array.isArray(c.marks)&&c.marks.length<=rounds&&c.marks.every(n=>n===1||n===2)&&(c.skills===undefined||c.skills&&typeof c.skills==='object'&&Object.entries(c.skills).every(([index,q])=>/^[0-4]$/.test(index)&&Number(index)<c.marks.length&&q&&Object.hasOwn(SKILLS,q.subject)&&SKILLS[q.subject].some(k=>k.id===q.skill)))&&typeof c.stumbled==='boolean'&&Number.isInteger(c.best)&&c.best>=0&&c.best<=rounds*2;
}
