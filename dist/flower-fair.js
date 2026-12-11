import {field,flowers,chef} from './field.js';

export function fairOrder(s){
 const groups=3+s.seed%3,perGroup=2+(s.seed%2);
 return {groups,perGroup,total:groups*perGroup+1};
}
export function validFair(s){
 const f=s.flowerFair;
 if(f===undefined)return true;
 const story=field(s);
 return !!f&&Number.isInteger(f.step)&&f.step>=1&&f.step<=3&&story.cake===3&&
  (f.step===1||(story.garden===4&&[0,1].includes(f.bed)));
}
export function fairDecision(s,step,choice){
 const story=field(s),order=fairOrder(s);
 if(step!==(s.flowerFair?.step||0)||step>=3)return {error:'Mở lại gian hội để xem việc đang làm.'};
 if(story.cake!==3||step>0&&story.garden!==4)return {error:'Cư dân cần hoàn thành việc chuẩn bị trước.'};
 if(step===0&&choice!==order.total){
  if(choice===order.total-1)return {message:'Các đội đã đủ bánh rồi. Còn thiếu một chiếc cho bác chèo ghe.'};
  if(choice>order.total)return {message:'Khay này dư bánh. Thử chọn khay vừa đủ cho các đội và bác chèo ghe nhé.'};
  return {message:'Tính bánh cho các đội trước, rồi thêm phần của bác chèo ghe.'};
 }
 if(step===1&&![0,1].includes(choice))return {error:'Chọn một luống trong vườn.'};
 if(step===2&&choice!==s.flowerFair.bed)return {message:'Biển này dẫn đến luống '+flowers[story.beds[choice===1?1:0]][0]+'. Đối chiếu màu trên lời mời nhé.'};
 s.flowerFair={...s.flowerFair,step:step+1,...(step===1?{bed:choice}:{})};
 return {advanced:true};
}
export function fairPanel(s,button){
 const f=field(s),stage=s.flowerFair?.step||0,o=fairOrder(s);
 const choose=(label,num)=>button('fair-choice',label,'button secondary',stage+'/'+num);
 let body='';
 if(f.cake!==3)body='<p>Bà cần tìm phần bánh để dành trước khi mở khuôn làm mẻ bánh hoa cho ngày hội.</p>'+button('field-go','Giúp bà ở bếp','button primary','cake');
 else if(!stage)body=`<h3>Xếp bánh xuống ghe</h3><blockquote>“Có ${o.groups} đội tới dựng gian hoa. Mỗi đội nhận ${o.perGroup} chiếc. Nhớ dành một chiếc cho bác chèo ghe nhé!”</blockquote><p>${chef(s)} nhờ em chọn khay đủ bánh.</p>`+[0,1,2].map(i=>[o.total-1,o.total,o.total+o.perGroup][(i+o.groups)%3]).map(n=>choose(n+' bánh hoa',n)).join('');
 else if(f.garden!==4)body=`<p>Ghe đã chở đủ ${o.total} bánh. Vy đang chờ khu vườn nở hoa để chọn màu cho gian hội.</p>`+button('field-go','Tới vườn cùng Vy','button primary','garden');
 else if(stage===1)body=`<h3>Trang trí gian hội</h3><p>Ghe bánh đã cập bến. Bà Thu muốn kết vòng hoa từ một luống em đã trồng. Em chọn luống nào?</p>`+f.beds.map((id,i)=>choose((i?'Luống phải · ':'Luống trái · ')+flowers[id][0],i)).join('');
 else {
  const flower=flowers[f.beds[s.flowerFair.bed]];
  body=stage===2?`<h3>Đặt biển chỉ đường</h3><p>Vy viết lời mời theo đúng loài hoa em chọn.</p><blockquote lang="en">Meet us by the ${flower[1]} flowers.</blockquote><p>Đặt biển ở ngã rẽ để khách tới đúng luống.</p>`+f.beds.map((id,i)=>choose((i?'Rẽ phải · ':'Rẽ trái · ')+flowers[id][0],i)).join(''):
  `<h3>Gian bánh hoa đã mở!</h3><p>${o.groups} đội và bác chèo ghe đã có phần. Khách theo biển tới luống ${flower[0]}. Một quầy bánh treo vòng hoa cùng màu đã xuất hiện ở sân chung.</p>`+button('trail-view','Ra sân xem gian bánh','button primary');
 }
 const bloom=stage>=2?flowers[f.beds[s.flowerFair.bed]]:null;
 const art=(name,css)=>`<img class="${css}" src="./assets/blocks/${name}.webp" alt="">`;
 const steps=['Xếp bánh','Kết hoa','Đặt biển'].map((label,i)=>`<li ${stage===i?'aria-current="step"':''} class="${i<stage?'done':''}"><b aria-hidden="true">${i<stage?'✓':i+1}</b>${label}</li>`).join('');
 return {title:'Ghe bánh đi hội hoa',glyph:'boat',style:'fair-page',body:`<section class="flower-fair"><div class="harbour" aria-hidden="true" style="--flower:${bloom?.[2]||'#ffce70'}">${art('bamboo-1','shore-bamboo')}${art(stage===3?'market':'dock','shore-dock')}${art('sampan','shore-boat')}${bloom?'<span class="shore-flowers">'+bloom[4]+' '+bloom[4]+' '+bloom[4]+'</span>':''}</div><ol class="fair-steps" aria-label="Tiến độ ghe bánh · ${stage}/3">${steps}</ol><div class="fair-work">${body}</div></section>`};

}

export function fieldJob(s){
 const f=field(s);
 if(f.cake<3&&(f.active!=='garden'||f.garden===4)){
  const task=['Xem hai mâm bánh và tìm phần còn thiếu.',f.path?'Đọc giấy giao bánh và chỉ ra lời làm bằng chứng.':'Đối chiếu số bánh đã hấp, đã giao và còn trên mâm.','Trao chiếc bánh để dành cho người đã hấp bánh.'][f.cake];
  return {place:'cake',title:'Chiếc bánh ngồi nhầm mâm',who:chef(s),task,cta:'Đến bếp bánh',art:'kitchen'};
 }
 if(f.garden<4){
  const stage=f.garden;
  return {place:'garden',title:'Khu vườn gọi bướm',who:['Bác Tư','Bà Thu','Bà Thu','Vy'][stage],task:['Chia nước cho hai luống rồi mở van để cây hồi phục.','Đọc nhãn và tìm khay hạt có đặc điểm phù hợp.','Chọn hai loài hoa cho hai luống trong vườn.','Nghe vị khách và chọn lối dẫn đến khóm hoa.'][stage],cta:'Đến vườn',art:'garden'};
 }
 const step=s.flowerFair?.step||0;
 if(step===3)return null;
 return {place:'flowerFair',title:'Ghe bánh đi hội hoa',who:[chef(s),'Bà Thu','Vy'][step],task:['Chuẩn bị bánh cho các đội và bác chèo ghe.','Chọn hoa từ vườn của em để kết vòng cho gian bánh.','Đọc lời mời và đặt biển đưa khách đến gian hội.'][step],cta:['Xếp bánh xuống ghe','Chọn hoa cho gian bánh','Đặt biển đón khách'][step],art:step?'garden':'kitchen'};
}
