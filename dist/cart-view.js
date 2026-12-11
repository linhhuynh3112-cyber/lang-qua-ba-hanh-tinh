import {trip,weights,tilt,planets,dishes,loads,activities,targetDepth,orderSize,shelter,signTexts} from './cart-journey.js';
import {cartArt,messengerArt} from './cart-art.js';
import {firstDay,firstDayTitle} from './first-day.js';

export const names={portions:'Chia bữa ở sân làng',water:'Dẫn nước vào luống',shelf:'Chêm chân kệ của Mực',message:'Gửi lời chỉ đường',sign:'Viết biển tới lớp',order:'Chuẩn bị túi cho khách'};
const parts=['Hãy đến','nhà mái xanh','cạnh cây bàng','bên bờ ao'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const english=(s,t)=>'May I have '+(orderSize(s,t)===2?'two':'three')+' small cups, please?';
export {english};
function toolsFor(s,t){
 return (op,label,value='',chosen=false,extra='')=>'<button type="button" class="cart-btn" data-act="cart-do" data-value="'+[s.active,t.rev,op,value].join('|')+'"'+(chosen?' aria-pressed="true"':'')+' '+extra+'>'+label+'</button>';
}
function workbench(s,t,btn){
 const p=t.pieces,add=(n,label)=>btn('piece',label,n);
 let text='',body='';
 if(t.task==='order'){
  text='Khách đặt: “'+english(s,t)+'”';
  body='<button type="button" data-act="cart-listen" class="cart-btn">♫ Nghe khách gọi món</button><div class="cart-tray">'+(p.map(i=>i?'🥤':'☕').join(' ')||'Túi đồ đang trống')+'</div>'+add(0,'☕ Thêm cốc nhỏ')+add(1,'🥤 Thêm cốc lớn');
 }else if(t.task==='sign'){
  text='Hai ngôi nhà có cùng màu mái. Viết biển dẫn khách đến lớp dưới tán bàng bằng hai mảnh chữ.';
  body=messengerArt(p.includes(2)?[3]:p.includes(1)?[2]:[])+'<div class="cart-tray">'+(p.map(i=>signTexts[i]).join(' · ')||'Biển gỗ chưa có chữ')+'</div>'+[2,0,1].map(i=>add(i,signTexts[i])).join('');
 }else if(t.task==='message'){
  text='Mực đợi ở nhà mái xanh cạnh cây bàng. Em ghép một lời chỉ đường để người giao thư tìm được nhà.';
  body=messengerArt(p)+'<div class="cart-houses"><span>🌳 🏠<small>Cạnh cây bàng</small></span><span>🏠 🐟<small>Bên bờ ao</small></span></div><div class="cart-tray">'+(p.map(i=>parts[i]).join(' ')||'Lời nhắn của em…')+'</div>'+[2,0,3,1].map(i=>add(i,parts[i])).join('');
 }else if(t.task==='shelf'){
  const gap=targetDepth(s),n=p[0]||0;
  text='Mực mang tập mẫu sang xưởng. Người thợ làm xong chiếc kệ nhưng sách cứ trượt sang một bên. Chân bên phải hụt '+gap+' cm. Em đo rồi đặt một miếng chêm để sách đứng thẳng.';
  body='<div class="cart-shelf"><span style="transform:rotate('+((gap-n)*3)+'deg)">📚 📗 📖</span></div><p>Thước đo khe hở · '+gap+' cm. Miếng chêm · '+n+' cm.</p>'+[1,2,3,4,5].map(i=>add(i,i+' cm')).join('');
 }else{
  const water=t.task==='water',targets=water?[2,3]:[3,2];
  text=water?'Hai luống cần lần lượt 2 và 3 gáo. Mỗi lần em mở van, một gáo nước chảy vào luống.':'Bàn bên trái có ba khách. Bàn bên phải có hai khách. Mỗi người cần một phần ăn.';
  body='<div class="cart-houses">'+targets.map((n,i)=>'<div><strong>'+(water?'Luống ':'Bàn ')+(i+1)+'</strong><small>'+(water?'🌱':'🪑').repeat(n)+'</small><small>'+((water?'💧':'🍚').repeat(p.filter(x=>x===i).length)||'—')+'</small>'+add(i,water?'Mở van':'Đặt bát')+'</div>').join('')+'</div>';
 }
 return '<h3>'+names[t.task]+'</h3><p>'+text+'</p>'+body+'<div class="cart-actions">'+btn('undo','Bỏ vật cuối')+btn('check',t.task==='message'?'Cho người giao thư đi thử':'Thử xem')+btn('hint','Nhờ một tay')+btn('back','Về sân chung')+'</div>';
}
export function cartPanel(s,selected=-1){
 const t=trip(s),btn=toolsFor(s,t),kg=weights(s,t),tilted=tilt(s,t);
 let content='';
 if(t.task)content=workbench(s,t,btn);
 else if(t.stage==='intro')content='<h3>Củ cà rốt chạy mất rồi!</h3><p>Mầm ôm chiếc giỏ thủng. “Tớ cứ tưởng hôm nay hái được ít. Hóa ra rau về làng trước cả tớ!”</p>'+btn('start','Nhặt củ cà rốt')+btn('start','Theo Mầm về vườn');
 else if(t.stage==='load'){
  const weightSide=side=>kg.reduce((sum,n,i)=>sum+(t.slots[i]===side?n:0),0);
  content='<h3>Xếp xe cho Mầm</h3><p>Chạm một giỏ rồi chạm bên xe, hoặc kéo thả giỏ vào thùng.</p><div class="cart-baskets">'+kg.map((n,i)=>'<button type="button" draggable="true" data-cart-basket="'+i+'" data-act="cart-select" data-value="'+i+'" class="cart-basket" aria-pressed="'+(i===selected)+'"><b>'+n+' kg</b><small>'+({'-1':'Bên trái',0:'Dưới đất',1:'Bên phải'})[t.slots[i]]+'</small></button>').join('')+'</div><div class="cart-houses">'+[-1,1].map(side=>btn('place',(side<0?'Trái':'Phải')+' · '+weightSide(side)+' kg',selected+','+side,false,'data-cart-side="'+side+'"')).join('')+'</div>'+btn('depart','Thử cho xe lăn')+btn('hint','Nhờ Mầm giữ cân');
 }else if(t.stage==='road'){
  if(s.active==='earth')content='<h3>Qua cầu đến bếp</h3><p>Vừng đang đợi ở sân chung. Qua cầu là lối tắt. Men bờ suối đi chậm hơn để em tự đẩy từng chặng.</p>'+btn('path','Qua cầu',0,t.path===0)+btn('path','Men bờ suối',1,t.path===1)+'<p>Em tự đẩy xe hay đi cạnh Mầm?</p>'+btn('push','Đẩy xe một chặng')+btn('push','Đi cùng Mầm','along');
  if(s.active==='moon')content='<h3>Đón kiện qua miệng hố</h3><p>Cột 1 ở mép hố. Cột 2 và 3 là đất chắc. Chọn lực rồi đặt Neo ở cột đón.</p><p>Lực đẩy '+[1,2,3].map(n=>btn('force',n+' nấc',n,n===t.force)).join('')+'</p><p>Neo đứng ở '+[1,2,3].map(n=>btn('catcher','Cột '+n,n,n===t.catcher)).join('')+'</p>'+btn('push','Phóng kiện');
  if(s.active==='mars')content='<h3>Đi giữa gió đỏ</h3><p>Tường chắn nằm trên '+(shelter(s)?'đường vòng':'đường thẳng')+'. Buồm mở giúp xe đi hai chặng ở phía khuất gió. Xây xưởng ở nửa đông của làng sẽ che đường thẳng.</p><p>'+btn('path','Đường thẳng',0,t.path===0)+btn('path','Đường vòng',1,t.path===1)+'</p><p>'+btn('sail','Hạ buồm',0,!t.sail)+btn('sail','Giương buồm',1,!!t.sail)+'</p>'+btn('push','Cho xe chạy');
  content+=btn('hint','Quan sát cùng Mầm');
 }else{
  const cards=Object.values(s.worlds).filter(v=>v.cartTrip?.card),day=firstDay(s),next=day?.current;
  const handoff=next&&next.id!=='cart'?'<section class="first-day-footer"><h3>Việc tiếp theo</h3><p>'+next.person+' đang chờ em.</p><button type="button" class="cart-btn" data-act="'+next.act+'" data-value="'+next.value+'">'+next.label+'</button></section>':'';
  content=handoff+'<h3>'+((t.dish<0)?'Vừng mời em đặt tên món':dishes[t.dish])+'</h3><p>“Nhìn củ cà rốt cong này! Đúng là rau Mầm trồng.”</p>'+dishes.map((name,i)=>btn('dish',name,i,t.dish===i)).join('')+
   '<h3>Hẹn buổi sau</h3>'+(t.promise?'<p>'+(t.promise==='basket'?'Mầm đang chờ em đan lại đáy giỏ.':'Vừng để sẵn mặt bàn và chân gỗ.')+'</p>'+btn('keep',t.promise==='basket'?'Đan quai vào đáy giỏ':'Lắp chân bàn',t.promise):['basket','table'].filter(k=>!t.keepsakes.includes(k)).map(k=>btn('promise',k==='basket'?'Hẹn sửa giỏ với Mầm':'Hẹn làm bàn với Vừng',k)).join(''))+
   '<h3>Việc quanh sân</h3>'+activities.map(k=>btn('activity',(t.done.includes(k)?'✓ ':'')+names[k],k)).join('')+
   (s.active===s.origin&&Object.values(s.worlds).some(v=>v.planet!==s.origin&&!v.cartTrip?.card)?'<h3>Kiện quà tới làng mới</h3>'+Object.entries(loads).map(([k,n])=>btn('dispatch','Gửi 1 kiện '+n,k)).join(''):'')+
   (cards.length?'<h3>Bưu thiếp treo ở nhà</h3><div class="cart-postcards">'+cards.map(v=>'<span>'+({food:'🥕',books:'📚',craft:'🛠'})[v.cartTrip.card]+'<br>'+planets[v.planet]+' · '+loads[v.cartTrip.card]+'</span>').join('')+'</div>':'')+
   '<div class="cart-actions">'+btn('replay','Xếp lại xe với giỏ mới')+'<small>Chơi lại để thử cách xếp khác. Kiện đầu đã được ghi sổ.</small></div>';
 }
 return {title:'Chuyến xe của Mầm',glyph:'leaf',style:'cart-panel',body:'<article class="cart-play"><header><span>'+planets[s.active]+'</span><span>'+({intro:'Ở vườn',load:'Bên xe',road:'Trên đường',arrived:'Sân chung'})[t.stage]+'</span></header>'+cartArt(s.active,t,kg,tilted,shelter(s))+'<div class="cart-controls">'+(t.feedback?'<p role="status" class="cart-feedback">'+esc(t.feedback)+'</p>':'')+content+'</div></article>'};
}
