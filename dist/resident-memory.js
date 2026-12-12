import {BUILDINGS} from './world.js';

// IDs are the household index and the resident's slot, local to one planet.
// Keep event facts, never rendered dialogue or a copy of the production receipt.
const limit=3;
const positive=n=>Number.isSafeInteger(n)&&n>0;
const goods=['food','books','craft'];
const units={food:'phần ăn',books:'bộ sách',craft:'bộ dụng cụ'};
const facts={
 gift:()=> 'tặng tớ một giỏ rau',
 sow:()=> 'gieo hạt trên luống rau',
 harvest:n=>'thu '+n+' giỏ rau vào kho',
 barter:()=> 'đổi 3 giỏ rau lấy 1 kiện dụng cụ',
 order:(_,target)=>'giao 3 bộ học liệu cho '+(target==='garden'?'vườn':'xưởng'),
 practice:(_,kind)=>'dùng 3 '+(kind==='food'?'giỏ thực phẩm':'kiện dụng cụ')+' để soạn 2 bộ học liệu',
 serve:(n,kind)=>'giao '+n+' '+units[kind]+' trong ca',
 cargo:(n,kind)=>'góp '+n+' '+units[kind]+' cho dự án',
 expedition:(_,kind)=>'gửi 12 '+({food:'giỏ thực phẩm',books:'bộ học liệu',craft:'kiện dụng cụ'})[kind]+' lên chuyến chung'
};
function validEvent(e){
 if(!e||typeof e.op!=='string'||!Object.hasOwn(facts,e.op)||!Number.isSafeInteger(e.rev)||e.rev<0)return false;
 if(['harvest','serve','cargo'].includes(e.op)?!positive(e.n):e.n!==undefined)return false;
 if(e.op==='order')return ['garden','workshop'].includes(e.kind);
 return ['serve','cargo','expedition','practice'].includes(e.op)?
  goods.includes(e.kind)&&!(e.op==='practice'&&e.kind==='books'):e.kind===undefined;
}
export function validMemories(v){
 if(v.memories===undefined)return true;
 return v.memories!==null&&typeof v.memories==='object'&&!Array.isArray(v.memories)&&
  Object.entries(v.memories).every(([id,m])=>/^[1-8]?\d$/.test(id)&&m&&
   typeof m.job==='string'&&Object.hasOwn(BUILDINGS,m.job)&&m.job!=='house'&&BUILDINGS[m.job].cap>0&&
   Number.isSafeInteger(m.helps)&&m.helps>=0&&Array.isArray(m.events)&&m.events.length>0&&m.events.length<=limit&&
   m.events.every(validEvent)&&m.events.filter(e=>e.op==='gift').length<=(v.friends?.[id]||0)&&
   m.events.filter(e=>e.op!=='gift').length<=m.helps);
}
export function remember(s,w,event){
 const v=s.worlds[s.active],book=v.memories??={};
 const entry=book[w.id]??={job:w.job.type,helps:0,events:[]};
 if(event.op==='gift'){
  const gifts=v.friends??={};gifts[w.id]=(gifts[w.id]||0)+1;
 }else entry.helps++;
 entry.events.unshift({...event,rev:s.rev});
 entry.events.length=Math.min(limit,entry.events.length);
}
export function friendship(v,id){
 const gifts=v.friends?.[id]||0,entry=v.memories?.[id],helps=entry?.helps||0;
 // Old saves can prove a gift was given, but have no date or other details.
 const events=entry?.events||(gifts?[{op:'gift',rev:-1}]:[]);
 const score=gifts+helps;
 return {gifts,helps,events,title:score>=3?'Bạn thân':score?'Bạn mới':'Hàng xóm',close:score>=3};
}
export function recall(event,shared=false){
 const {op,n,kind}=event;
 if(shared&&op==='gift')return 'bạn tặng một giỏ rau';
 const subject=shared?'hai bạn':op==='gift'?'bạn':'chúng mình';
 return subject+' '+facts[op](n,kind);
}
export function connections(w,people){
 const others=people.filter(p=>p.id!==w.id);
 return {
  family:others.filter(p=>p.home===w.home),
  friends:others.filter(p=>p.home!==w.home&&p.job===w.job)
 };
}
