import {activeVillage,starter,CURRENCIES} from './world.js';
import {SUBJECTS} from './questions.js';
import {payReward} from './reward-bonus.js';

export const places=['school','garden','plaza'];
export const ribbons=['vàng','hồng'];
const lessons=[['vi','vi-reading'],['math','m-divide'],['en','en-vocabulary']];

// A village keeps one invitation. Reordering or spacing the starter plots must
// never move the invitation to another building or reset its rewards.
export function invitation(v){
 const n=v.seed>>>0;
 const place=places[n%3],bows=3+Math.floor(n/3)%4,cut=12+Math.floor(n/12)%4;
 const design=Math.floor(n/48)%4;
 return {place,site:starter(v,place),bows,cut,length:10+cut*bows,design};
}
export function validKite(v){
 const k=v.kite;
 if(k===undefined)return true;
 if(!k||![1,2,3].includes(k.step)||!invitation(v).site)return false;
 return k.step===1?k.ribbon===undefined:[0,1].includes(k.ribbon);
}
export function kiteDesign(id){
 const red=id<2,star=id%2===0,colour=red?'Đỏ':'Xanh dương',shape=star?'ngôi sao':'trái tim';
 return {red,star,name:colour+' · '+shape,description:colour.toLowerCase()+' có hình '+shape,
  message:'Look for the '+(red?'red':'blue')+' kite with a '+(star?'star':'heart')+'!'};
}
export function kiteToken(s){
 return [s.rev,s.active,activeVillage(s).kite?.step??0].join('/');
}
export function makeKite(s,token,choice,ribbon){
 const v=activeVillage(s),step=v.kite?.step??0;
 const {place,site,bows,cut,design}=invitation(v);
 if(!site||step>=3||token!==kiteToken(s))return {error:'Điểm hẹn đã thay đổi. Em mở lại thư nhé.'};
 if(step===0&&choice!==place)return {error:'Vy chưa thấy cột tre ở đó. Đọc lại câu nói về nơi Vy đang chờ nhé.'};
 if(step===1){
  if(!Number.isInteger(choice)||choice<1||choice>8||![0,1].includes(ribbon))return {error:'Chọn số nơ và màu ruy băng nhé.'};
  const gap=(bows-choice)*cut;
  if(gap)return {error:(gap>0?'Còn dư ':'Còn thiếu ')+Math.abs(gap)+' cm sau khi chừa dây buộc. Em thử lại nhé.'};
 }
 if(step===2){
  if(![0,1,2,3].includes(choice))return {error:'Chọn một trong bốn con diều nhé.'};
  if(choice!==design){
   const a=kiteDesign(choice),b=kiteDesign(design);
   return {error:a.red!==b.red?'Màu diều chưa đúng. Tìm từ chỉ màu đứng trước “kite”.':'Đúng màu rồi! Xem lại hình được nhắc đến sau “with a”.'};
  }
 }
 v.kite=step===0?{step:1}:{step:step+1,ribbon:step===1?ribbon:v.kite.ribbon};
 const [subject,skill]=lessons[step];
 s.counts[subject]++;
 s.progress[subject][skill]=(s.progress[subject][skill]||0)+1;
 const amount=payReward(s,subject,SUBJECTS[subject].award);
 return {message:['Đã dựng cột tre','Đã buộc đủ '+bows+' nơ','Vy đã đón được bạn'][step]+' · +'+amount+' '+CURRENCIES[subject].toLowerCase()};
}
