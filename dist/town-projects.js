// Each chapter uses the same requirements for payment, promotion and the dashboard.
export const cargoNames={food:'thực phẩm',books:'học liệu',craft:'dụng cụ'};
export const chapters=[
 {name:'Bữa cơm đầu làng',gift:'Chiếc bát của bữa cơm đầu làng',lessons:30,skills:2,loads:{food:6}},
 {name:'Phiên chợ liên làng',gift:'Biển hiệu phiên chợ',lessons:108,skills:4,loads:{food:18,books:12}},
 {name:'Đoàn khảo sát đầu tiên',gift:'Bản đồ đoàn khảo sát',lessons:228,skills:6,loads:{food:36,books:30,craft:24}}
];
const subjects={math:'Toán',vi:'Tiếng Việt',en:'Tiếng Anh'};
export function appliedSkill(s,subject,id){
 const example=s.practiceExamples?.[id];
 return example===true||(example===undefined&&s.progress[subject][id]>=2);
}
export function mastered(s,k){
 return Object.keys(s.progress[k]).filter(id=>appliedSkill(s,k,id)).length;
}
export function projectGoals(s,era){
 const chapter=chapters[era-1];
 if(!chapter)return [];
 const village=s.worlds[s.origin],served=village.service?.served||{};
 const goals=Object.entries(chapter.loads).map(([kind,target])=>({
  label:'Góp '+cargoNames[kind],value:village.shipments?.[era]?.[kind]||0,target,kind
 }));
 goals.push({label:'Bài đã hoàn thành',lessons:true,value:Object.values(s.counts).reduce((a,b)=>a+b,0),target:chapter.lessons});
 for(const [subject,name] of Object.entries(subjects))goals.push({label:'Kỹ năng đã vận dụng · '+name,value:mastered(s,subject),target:chapter.skills,subject});
 if(era===1)goals.push({label:'Suất ăn đã giao cho cư dân',value:served.food||0,target:1});
 if(era===2)goals.push({label:'Loại hàng đã giao',value:Object.values(served).filter(Boolean).length,target:2},
  {label:'Công trình đã nâng cấp',value:Object.values(village.buildings).filter(b=>b.level>1).length,target:1},
  {label:'Đã chọn mặt hàng chủ lực',value:Number(Boolean(village.specialty)),target:1});
 return goals;
}
export function sendCargo(s,era,kind,expected){
 const v=s.worlds[s.active];
 if(era!==s.era+1||s.active!==s.origin||!Object.hasOwn(chapters[era-1]?.loads||{},kind))return 'Em hãy mở lại dự án hiện tại.';
 const sent=v.shipments?.[era]?.[kind]||0,limit=chapters[era-1].loads[kind];
 const qty=Math.min(limit-sent,s.supplies?.[kind]||0);
 if(sent!==expected||qty<=0)return 'Em cần hàng trong kho hoặc đợt này đã giao đủ.';
 const book=v.shipments??={},row=book[era]??={};
 row[kind]=sent+qty;s.supplies[kind]-=qty;
 return '';
}
export const specialties={food:'Canh tác',books:'Học liệu',craft:'Chế tạo'};
export function pickSpecialty(s,kind){
 if(s.era<1||!Object.hasOwn(specialties,kind))return 'Chuyên môn mở từ Thời công nghiệp.';
 s.worlds[s.active].specialty=kind;return '';
}
// One contribution per planet per expedition; a finished expedition opens another.
export function jointDelivery(s,round){
 const v=s.worlds[s.active],kind=v.specialty,n=s.expeditions||0;
 if(s.era<3||n!==round||!kind||v.lastExpedition===n+1)return 'Làng cần chọn chuyên môn hoặc đã góp cho chuyến này.';
 if(!(v.service?.served[kind]>0)||(s.supplies?.[kind]||0)<12)return 'Hãy giao mặt hàng chủ lực cho cư dân và dành 12 kiện trong kho.';
 s.supplies[kind]-=12;v.lastExpedition=n+1;
 if(Object.values(s.worlds).filter(w=>w.lastExpedition===n+1).length===3)s.expeditions=n+1;
 return '';
}
export const stalls={food:'Quầy bánh',books:'Quầy sách',craft:'Quầy đồ thủ công'};
export function chooseStall(s,kind,expected){
 const n=s.marketVisits||0;
 if(n!==expected||Math.floor((s.playDays||0)/3)<=n||!Object.hasOwn(stalls,kind))return 'Em cần hoàn thành thêm buổi chơi.';
 s.worlds[s.active].stall=kind;s.marketVisits=n+1;return '';
}
export function validProjects(s){
 const nat=n=>Number.isSafeInteger(n)&&n>=0,opt=n=>n===undefined||nat(n);
 if(s.practiceExamples!==undefined&&(!s.practiceExamples||typeof s.practiceExamples!=='object'||Array.isArray(s.practiceExamples)||!Object.values(s.practiceExamples).every(v=>v===true||typeof v==='string')))return false;
 if(s.lastPlayDate!==undefined&&!/^\d{4}-\d{2}-\d{2}$/.test(s.lastPlayDate))return false;
 if(![s.expeditions,s.playDays,s.marketVisits].every(opt)||(s.marketVisits||0)>Math.floor((s.playDays||0)/3))return false;
 return Object.values(s.worlds).every(v=>
  ([v.marketSign,v.bookCover].every(n=>n===undefined||(nat(n)&&n<3)))&&
  (v.specialty===undefined||Object.hasOwn(specialties,v.specialty))&&(v.stall===undefined||Object.hasOwn(stalls,v.stall))&&opt(v.practicalOrders)&&opt(v.lastExpedition)&&
  (v.promise===undefined||Object.hasOwn(v.buildings,v.promise))&&
  Object.values(v.buildings).every(b=>!b.track||['food','craft'].includes(b.track))&&
  (v.shipments===undefined||v.shipments&&Object.entries(v.shipments).every(([era,row])=>chapters[era-1]&&row&&Object.entries(row).every(([k,n])=>Object.hasOwn(chapters[era-1].loads,k)&&nat(n)&&n<=chapters[era-1].loads[k])))&&
  (v.bookOrders===undefined||Array.isArray(v.bookOrders)&&v.bookOrders.length<=2&&new Set(v.bookOrders).size===v.bookOrders.length&&v.bookOrders.every(k=>['garden','workshop'].includes(k))));
}

export function noteExample(s,q,solved){
 const log=s.practiceExamples??={};
 if(log[q.skill]===true)return;
 const signature=JSON.stringify([q.prompt,q.passage,q.answer]);
 if(log[q.skill]===undefined&&(s.progress[q.subject][q.skill]||0)>0){
  if(solved||s.progress[q.subject][q.skill]>=2){log[q.skill]=true;return;}
 }
 if(solved&&typeof log[q.skill]==='string'&&log[q.skill]!==signature)log[q.skill]=true;
 else if(log[q.skill]===undefined)log[q.skill]=signature;
}

export const bookCovers=['Vườn bướm','Chuyện dòng sông','Bầu trời sao'];
export const marketSigns=['Chợ hoa nắng','Chợ ven suối','Chợ trăng non'];
export function decorate(s,kind,index){
 const v=s.worlds[s.active];
 if(!Number.isInteger(index)||index<0||index>=3)return 'Mẫu này chưa có.';
 if(kind==='book'&&Object.values(v.buildings).some(b=>b.type==='school'&&b.level>=2))v.bookCover=index;
 else if(kind==='sign'&&s.era>=2)v.marketSign=index;
 else return 'Làng chưa mở vật trang trí này.';
 return '';
}
