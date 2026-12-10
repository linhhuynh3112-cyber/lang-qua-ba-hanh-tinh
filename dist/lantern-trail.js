import {payReward} from './reward-bonus.js';
export function trail(s){
 const n=3+s.seed%5,stage=s.puzzleStage||0;
 if(stage===0)return {title:'Ổ khóa của bác thợ đèn',story:'Bác đã gắn sáu đèn lên cổng đình. Hai đèn cuối bị mưa xóa số. Hãy tìm quy luật để mở hòm dây treo.',clue:[n,n+2,n+7,n+9,'?','?'].join('   ·   '),slots:2,tokens:[n+11,n+14,n+16,n+19].map(String),answer:[n+14,n+16].map(String),hint:'Hai bước nhảy luân phiên. Từ đèn đầu sang đèn thứ hai tăng mấy? Từ đèn thứ hai sang đèn thứ ba thì sao?',subject:'math',base:12};
 if(stage===1)return {title:'Bức thư khâu ngược',story:'Trong hòm có ba mảnh thư. Bác dặn đọc từ đầu mỗi dòng theo thứ tự một, hai, ba nút chỉ để biết phải làm gì.',clue:'●●●  Đình làng đang đợi khách.\n●  Mở hội khi trăng lên.\n●●  Cửa gỗ vừa sơn xong.',slots:3,tokens:['Đình','Gỗ','Mở','Hội','Cửa'],answer:['Mở','Cửa','Đình'],hint:'Dòng chỉ có một nút bắt đầu bằng “Mở”. Tìm dòng có hai nút chỉ, rồi tới dòng có ba nút.',subject:'vi',base:10};
 if(stage===2){const flip=s.seed%2===1;
  return {title:'Treo sao đón khách',story:'Vy mang ba chiếc đèn đến cổng đình. Đọc lời nhắn của khách và xếp đèn từ trái sang phải.',clue:(flip?'The red lantern is on the right.':'The blue lantern is on the right.')+' The yellow lantern is between the other two.',slots:3,tokens:['Đỏ','Vàng','Xanh dương'],answer:flip?['Xanh dương','Vàng','Đỏ']:['Đỏ','Vàng','Xanh dương'],hint:'“On the right” là ở bên phải. “Between” cho biết chiếc đèn nằm giữa hai chiếc còn lại.',subject:'en',base:8};
 }
 return null;
}
export function unlock(s,stage,tokens){
 const q=trail(s);if(!q||stage!==(s.puzzleStage||0))return {error:'Chặng này đã được xử lý.'};
 if(tokens.length!==q.slots||!q.answer.every((a,i)=>a===tokens[i]))return {correct:false};
 const amount=payReward(s,q.subject,q.base);s.puzzleStage=stage+1;
 return {correct:true,amount,subject:q.subject};
}
