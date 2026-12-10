import {hash,random} from './questions.js';

export const guides=[
 {role:'Đầu bếp',title:'Chiếc bánh ngồi nhầm mâm',where:'Bếp bánh',line:'Ôi, mâm bánh còn thiếu một chiếc! Ta đếm lại từng xửng hay đọc mẩu giấy người giao bánh để quên nhỉ?',paths:[
  ['Kiểm lại xửng bánh','math','Tính đúng một bài để đối chiếu sổ bếp.','Đếm tới chiếc cuối cùng, hai bác cháu mới thấy nó đang nằm chễm chệ trên nắp xửng.'],
  ['Đọc mẩu giấy','vi','Giải một bài Tiếng Việt để lần theo lời nhắn.','Mẩu giấy ghi “phần của bác”. Hóa ra cả làng đã để dành chiếc bánh cuối cùng cho đầu bếp!']],item:'Khuôn bánh hoa'},
 {role:'Người đưa thư',title:'Lá thư chỉ vẽ một chiếc lá',where:'Trạm thư',line:'Có thư mà chẳng thấy tên người nhận. Mặt trước vẽ một chiếc lá, mặt sau có lời chào của một vị khách. Em muốn lần theo dấu nào?',paths:[
  ['Đọc dấu hiệu trên thư','vi','Giải một bài Tiếng Việt để tìm người nhận.','Em ghép được lời nhắn. Chủ vườn nhận thư và tặng lại em một con tem ép bằng lá thật.'],
  ['Hỏi vị khách','en','Giải một bài Tiếng Anh để hỏi thăm vị khách.','Vị khách nhận ra nét vẽ của em gái mình. Hai chị em gửi lại cho em con tem đầu tiên của bộ sưu tập.']],item:'Tem thư lá'},
 {role:'Nhạc công',title:'Bản nhạc mất nhịp cuối',where:'Sân đàn',line:'Bác gảy tới đoạn cuối là cả sân vỗ tay sớm một nhịp! Em đếm phách cùng bác, hay hỏi người khách đang ngân nga câu cuối?',paths:[
  ['Đếm phách theo đàn','math','Giải một bài Toán để bắt lại nhịp.','Một, hai, ba… lần này cả sân vỗ tay đúng lúc! Bác nhạc công khắc một nốt nhạc lên miếng gảy tặng em.'],
  ['Học câu hát của khách','en','Giải một bài Tiếng Anh để hiểu câu hát.','Nghe em hát câu cuối, bác nhạc công bật cười: đó là tiếng chim hót! Cả sân cùng ngân nga theo.']],item:'Miếng gảy trăng'}
];
const names={human:['Bác Bột','Miên','Ông Tơ'],fairy:['Bà Mật Hoa','Cánh Hồng','Ông Chuông Gió'],demon:['Bác Than Hồng','Tia Lửa','Ông Nhịp Lửa'],woodland:['Bà Hạt Dẻ','Lá Non','Ông Dây Leo'],beast:['Bác Mướp','Chân Êm','Ông Râu Bạc'],tiny:['Bác Nồi Đồng','Tí Tách','Ông Dây Thiếc']};
export const guideName=(race,i)=>names[race][i];
export const rank=s=>['Người mới đến','Bạn của xóm','Người giữ chuyện','Tri kỷ của làng'][Object.values(s.journal||{}).filter(r=>r.done).length];
export function takePath(s,i,path){
 const route=guides[i]?.paths[path];if(!route||s.journal?.[i])return 'Chặng này đã được nhận hoặc đã kết thúc.';
 s.journal??={};s.journal[i]={path,start:s.counts[route[1]],done:false};
}
export function readyToReturn(s,i){
 const r=s.journal?.[i];return !!r&&!r.done&&s.counts[guides[i].paths[r.path][1]]>r.start;
}
export function finishVisit(s,i){
 if(!readyToReturn(s,i))return 'Em hãy hoàn thành việc đã hẹn rồi quay lại.';
 s.journal[i].done=true;
}
export function validJournal(s){return s.journal===undefined||(s.journal!==null&&typeof s.journal==='object'&&!Array.isArray(s.journal)&&Object.entries(s.journal).every(([i,r])=>
 /^[012]$/.test(i)&&r&&[0,1].includes(r.path)&&Number.isSafeInteger(r.start)&&r.start>=0&&r.start<=s.counts[guides[i].paths[r.path][1]]&&typeof r.done==='boolean'));}

const colours=[['ngọc bích','#397f73'],['hồng đào','#bf696c'],['chàm','#52608b'],['vàng nghệ','#c89038'],['tím sim','#89639a'],['lá non','#779443'],['đỏ gạch','#aa523a'],['xanh hồ','#4984a0']];
const types=[['Mũ vành','Khăn vấn','Mũ chỏm'],['Áo choàng','Khăn quàng','Áo cổ sen'],['Quạt xếp','Đèn lồng','Túi thổ cẩm']];
const motifs=['hoa mai','trăng non','lá tre','ánh sao'];
export function itemAt(seed,id){
 const roll=random(hash(seed+'-may-'+id)),slot=id%3,style=Math.floor(roll()*3),[colour,ink]=colours[Math.floor(roll()*colours.length)],motif=Math.floor(roll()*motifs.length);
 const trim=['#fbe3a1','#f5c4b1','#c4e8cc'][Math.floor(roll()*3)],currency=['math','vi','en'][Math.floor(roll()*3)];
 const cost={ [currency]:({math:12,vi:10,en:8})[currency]*(1+Math.floor(roll()*2)) };
 return {id,slot,style,ink,trim,motif,name:types[slot][style]+' '+colour,pattern:motifs[motif],cost};
}
export function closet(s){return s.closet??{batch:0,owned:[],worn:[null,null,null]};}
const natural=n=>Number.isSafeInteger(n)&&n>=0&&n<1e12;
export function validCloset(s){
 if(s.closet===undefined)return true;
 const c=s.closet;
 return !!c&&natural(c.batch)&&Array.isArray(c.owned)&&c.owned.every(i=>natural(i)&&Math.floor(i/3)<=c.batch)&&new Set(c.owned).size===c.owned.length&&Array.isArray(c.worn)&&c.worn.length===3&&c.worn.every((id,slot)=>id===null||(c.owned.includes(id)&&id%3===slot));
}
export function buy(s,id){
 const c=closet(s);if(!natural(id)||Math.floor(id/3)!==c.batch||c.owned.includes(id))return 'Mẫu này đã bán hoặc quầy vừa đổi mẫu.';
 const [[currency,price]]=Object.entries(itemAt(s.seed,id).cost);
 if(s.wallet[currency]<price)return 'Kho chưa đủ tài nguyên cho món này.';
 s.closet=c;s.wallet[currency]-=price;c.owned.push(id);
}
export function changeRack(s,batch){
 const c=closet(s);if(c.batch!==batch)return 'Quầy vừa đổi mẫu.';
 s.closet=c;c.batch++;
}
export function wear(s,id){
 const c=closet(s);if(!c.owned.includes(id))return 'Món này chưa có trong tủ đồ.';
 c.worn[id%3]=c.worn[id%3]===id?null:id;
}
