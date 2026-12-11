// Each accepted move carries the village and trip revision drawn on screen.
export const dishes=['Canh cà rốt cong','Súp nắng đầu mùa','Canh vườn của Mầm'];
export const activities=['portions','water','shelf','message','sign','order'];
export const loads={food:'rau vườn',books:'học liệu',craft:'dụng cụ'};
export const planets={earth:'Trái Đất',moon:'Mặt Trăng',mars:'Sao Hỏa'};
const stages=['intro','load','road','arrived'];
export const signTexts=['Qua nhà mái xanh','Rẽ ở cây bàng','Rẽ ở bờ ao'];
const natural=n=>Number.isSafeInteger(n)&&n>=0;
export function initialTrip(){return {rev:0,round:0,stage:'intro',slots:[0,0,0],force:1,catcher:1,sail:0,path:0,steps:0,delivered:false,task:'',pieces:[],done:[],dish:-1,promise:'',keepsakes:[],cargo:'food'};}
export function trip(s){return s.worlds[s.active].cartTrip??initialTrip();}
export function validTrip(t){
 if(t===undefined)return true;
 return !!t&&natural(t.rev)&&natural(t.round)&&stages.includes(t.stage)&&Array.isArray(t.slots)&&t.slots.length===3&&t.slots.every(n=>[-1,0,1].includes(n))&&
 [1,2,3].includes(t.force)&&[1,2,3].includes(t.catcher)&&[0,1].includes(t.sail)&&[0,1].includes(t.path)&&natural(t.steps)&&t.steps<=3&&typeof t.delivered==='boolean'&&
 (t.task===''||activities.includes(t.task))&&Array.isArray(t.pieces)&&t.pieces.length<=12&&t.pieces.every(n=>natural(n)&&n<8)&&
 Array.isArray(t.done)&&t.done.length<=activities.length&&new Set(t.done).size===t.done.length&&t.done.every(n=>activities.includes(n))&&
 [-1,0,1,2].includes(t.dish)&&['','basket','table'].includes(t.promise)&&Array.isArray(t.keepsakes)&&t.keepsakes.length<=2&&new Set(t.keepsakes).size===t.keepsakes.length&&t.keepsakes.every(n=>['basket','table'].includes(n))&&Object.hasOwn(loads,t.cargo)&&
 (t.sign===undefined||[1,2].includes(t.sign))&&(t.card===undefined||Object.hasOwn(loads,t.card))&&(t.feedback===undefined||typeof t.feedback==='string'&&t.feedback.length<260);
}
export function weights(s,t){const a=t.round?1+(s.seed+t.round)%4:1,b=t.round?a+1+t.round%3:2;return [a,b,a+b];}
export function tilt(s,t){return weights(s,t).reduce((sum,n,i)=>sum+n*t.slots[i],0);}
export function landing(t){return t.force;}
export function shelter(s){
 const works=Object.values(s.worlds[s.active].buildings).filter(b=>b.type==='workshop');
 return works.some(b=>b.x>=0)?0:1;
}
export function orderSize(s,t){return 2+(t.round%2);}
export function targetDepth(s){return 2+s.seed%3;}
export function hint(s,t){
 if(t.task)return ({shelf:'Mực kê thước sát chân kệ. Hãy nhìn khoảng trống dưới chân ngắn.',sign:'Nếu chỉ thấy màu mái, người đi đường có phân biệt được hai ngôi nhà không?',message:'Người giao thư chỉ vào hai mái xanh. Chi tiết nào giúp phân biệt hai nhà?',order:'Khách chỉ vào chiếc cốc nhỏ, rồi giơ từng ngón tay.',portions:'Vừng đặt một bát cạnh mỗi ghế. Bàn nào còn thiếu?',water:'Mầm mở từng van một. Đếm số giọt mỗi luống còn cần.'})[t.task];
 if(t.stage==='load')return 'Mầm đặt một ngón tay dưới trục xe. Bên nào đang kéo tay Mầm xuống?';
 return ({earth:'Nhìn tấm ván nối hai bờ trước khi đẩy.',moon:'Một nấc lực đưa kiện qua một cột mốc. Hãy cho Neo đứng ở nơi kiện sẽ rơi.',mars:'Cờ chỉ chiều gió. Dọc tường chắn gió, xe có thể giương buồm mà giữ được hàng.'})[s.active];
}
export function taskFeedback(s,t){
 const p=t.pieces;
 if(t.task==='shelf')return p.length===1&&p[0]===targetDepth(s)?'':!p.length?'Hãy đặt một miếng chêm dưới chân kệ.':p[0]<targetDepth(s)?'Kệ vẫn nghiêng về chân ngắn.':'Sách trượt về phía bên kia. Miếng chêm quá dày.';
 if(t.task==='sign'){
  if(p.length!==2||p[0]!==0)return 'Em hãy viết màu mái trước rồi thêm một dấu mốc.';
  if(p[1]!==1)return 'Khách đang đứng cạnh ao. Em cần dẫn khách đến lớp dưới tán bàng.';
  return '';
 }
 if(t.task==='message'){
  if(p.length<2)return 'Người giao thư thấy hai mái xanh. Bên cạnh nhà cần có gì nữa?';
  return p.join(',')==='0,1,2'?'':p.includes(3)?'Người đưa thư đến bờ ao. Mực đang đợi ở nhà cạnh cây bàng.':'Hãy xếp lời chỉ dẫn từ hành động, qua mái nhà, đến dấu hiệu cuối đường.';
 }
 if(t.task==='order')return p.includes(1)?'Khách nhấc chiếc cốc lớn ra: “Small, please.”':p.length!==orderSize(s,t)?'Khách đếm từng chiếc rồi chỉ lại số lượng trong đơn.':'';
 const targets=t.task==='water'?[2,3]:[3,2],counts=[p.filter(n=>n===0).length,p.filter(n=>n===1).length];
 const off=counts.findIndex((n,i)=>n!==targets[i]);
 return off<0?'':(t.task==='water'?'Luống ':'Bàn ')+(off+1)+(counts[off]<targets[off]?' vẫn còn thiếu.':' đang nhận quá nhiều.');
}
function deliver(s,t){
 t.stage='arrived';t.feedback='Vừng đã dỡ hàng. Em có thể xếp lại xe để thử một cách khác.';
 if(t.delivered)return;
 t.delivered=true;
 // The three display baskets represent one crate of produce from the introductory harvest.
 const v=s.worlds[s.active],first=s.active===s.origin&&s.era===0;
 if(first&&(v.shipments?.[1]?.food||0)<6){
  const ledger=v.shipments??={},row=ledger[1]??={};row.food=(row.food||0)+1;
  t.feedback='Vừng đã đặt một kiện rau cạnh bếp. Bữa cơm đầu làng có thêm một phần nguyên liệu.';
 }else{
  const stock=s.supplies??={food:0,books:0,craft:0};stock.food++;
  t.feedback='Vừng vừa nhận một kiện rau và ghi vào kho chung.';
 }
}
export function cartMove(s,planet,revision,op,value){
 if(planet!==s.active)return 'Em hãy mở lại chuyến xe ở làng hiện tại.';
 const t=trip(s);
 if(t.rev!==revision)return 'Chuyến xe đã thay đổi. Em hãy xem lại xe.';
 const n=Number(value),v=s.worlds[planet];
 if(t.task&&!['back','undo','piece','check','hint'].includes(op))return 'Em hãy cất đồ trên bàn trước.';
 let feedback='';
 if(op==='start'&&t.stage==='intro')t.stage='load';
 else if(op==='place'&&t.stage==='load'&&!t.task){
  const [i,side]=String(value).split(',').map(Number);
  if(![0,1,2].includes(i)||![-1,0,1].includes(side))return 'Hãy chọn giỏ và một bên xe.';
  t.slots[i]=side;
 }else if(op==='depart'&&t.stage==='load'){
  if(t.slots.includes(0))feedback='Còn giỏ dưới đất. Mầm giữ xe cho em xếp tiếp.';
  else if(tilt(s,t))feedback='Dây buộc chùng một bên. Em có thể chuyển ngay một giỏ.';
  else t.stage='road';
 }else if(t.stage==='road'&&['force','catcher','sail','path'].includes(op)){
  const settings={earth:['path'],moon:['force','catcher'],mars:['sail','path']};
  if(!settings[planet].includes(op))return 'Dụng cụ này thuộc tuyến khác.';
  const choices=op==='force'||op==='catcher'?[1,2,3]:[0,1];
  if(!choices.includes(n))return 'Vị trí chưa hợp lệ.';
  t[op]=n;
 }else if(op==='push'&&t.stage==='road'){
  if(planet==='moon'&&(landing(t)!==t.catcher||landing(t)===1))feedback=landing(t)===1?'Kiện chạm mép khe. Thử đẩy xa thêm một cột mốc.':'Kiện hạ xuống ở cột '+landing(t)+'. Neo đang đứng ở cột '+t.catcher+'.';
  else if(planet==='mars'&&t.sail&&t.path!==shelter(s))feedback='Gió tạt ngang buồm. Hạ buồm hoặc đi sát tường để giữ kiện.';
  else{
   let stride=1;
   if((planet==='earth'&&t.path===0)||(planet==='mars'&&t.sail))stride=2;
   if(planet==='earth'&&value==='along')stride=3;
   t.steps=Math.min(3,t.steps+stride);
   if(t.steps===3)deliver(s,t);
   else feedback='Xe đã tới cột mốc '+t.steps+' trên 3.';
  }
 }else if(op==='replay'&&t.stage==='arrived'&&!t.task){
  Object.assign(t,{round:t.round+1,stage:'load',steps:0,slots:[0,0,0],force:1,catcher:1,sail:0,path:0});
 }else if(op==='dish'&&t.delivered&&[0,1,2].includes(n))t.dish=n;
 else if(op==='promise'&&t.delivered&&['basket','table'].includes(value)&&!t.keepsakes.includes(value))t.promise=value;
 else if(op==='keep'&&t.promise&&value===t.promise){
  t.keepsakes.push(t.promise);t.promise='';feedback=value==='basket'?'Mầm thử chiếc quai em vừa đan. Giỏ đã kín đáy!':'Vừng đặt chiếc bát đầu tiên lên bàn em vừa lắp.';
 }else if(op==='activity'&&t.delivered&&activities.includes(value)){t.task=value;t.pieces=[];}
 else if(op==='back'&&t.task){t.task='';t.pieces=[];}
 else if(op==='undo'&&t.task)t.pieces.pop();
 else if(op==='piece'&&t.task){
  const allowed={shelf:[1,2,3,4,5],message:[0,1,2,3],sign:[0,1,2],order:[0,1],water:[0,1],portions:[0,1]};
  if(!allowed[t.task].includes(n))return 'Em hãy chọn một vật trên bàn.';
  if(t.task==='shelf')t.pieces=[n];
  else if(t.pieces.length<12)t.pieces.push(n);
 }else if(op==='check'&&t.task){
  feedback=taskFeedback(s,t);
  if(!feedback){
   if(!t.done.includes(t.task))t.done.push(t.task);
   if(t.task==='sign')t.sign=t.pieces[1];
   feedback=({sign:'Khách đã đến lớp. Tấm biển của em được gắn cạnh trường.',shelf:'Kệ đã đứng thẳng. Mực xếp tập mẫu lên kệ mới.',sign:'Nếu chỉ thấy màu mái, người đi đường có phân biệt được hai ngôi nhà không?',message:'Người giao thư đã tìm đúng nhà của Mực.',order:'Khách kiểm túi rồi gật đầu: “Thank you!”',water:'Hai luống đã đủ nước. Mầm khóa van.',portions:'Năm người đã có phần ăn. Vừng mời cả bàn ngồi xuống.'})[t.task];
   t.task='';t.pieces=[];
  }
 }else if(op==='dispatch'&&t.delivered&&Object.hasOwn(loads,value)&&s.active===s.origin){
  const dest=Object.values(s.worlds).find(w=>w.planet!==s.origin&&!w.cartTrip?.card);
  if(!dest)return 'Cần một làng mới chưa nhận bưu thiếp.';
  if(!(s.supplies?.[value]>0))return 'Kho chưa có kiện hàng này.';
  s.supplies[value]--;const remote=dest.cartTrip??=initialTrip();remote.card=value;remote.rev++;t.cargo=value;
  feedback='Neo mang một kiện '+loads[value]+' đến '+planets[dest.planet]+'. Bưu thiếp đã treo tại nhà.';
 }else if(op==='hint')feedback=hint(s,t);
 else return 'Việc này chưa sẵn sàng.';
 if(op!=='push'||t.stage!=='arrived')t.feedback=feedback;
 t.rev++;v.cartTrip=t;return '';
}

export function cartMemory(t,prop){
 if(prop==='seed'&&t.keepsakes.includes('basket'))return 'Tớ thử nhấc giỏ lên rồi. Chiếc quai hai đứa sửa chắc thật, hôm nay chẳng rơi một củ nào!';
 if(prop==='ladle'&&t.keepsakes.includes('table'))return 'Chiếc bàn mình lắp đã có bát đũa. Tớ để cho em một chỗ ở đầu bàn.';
 if(['seed','ladle'].includes(prop)&&t.dish>=0)return 'Hôm nay trên bảng thực đơn có món “'+dishes[t.dish]+'”. Tớ vẫn nhớ chuyến rau đầu tiên của em.';
 if(['stamp','measure'].includes(prop)&&t.done.includes('shelf'))return 'Tập mẫu vẫn đứng thẳng trên chiếc kệ em đã chêm. Tớ vừa xếp thêm một cuốn ở đầu hàng.';
 if(prop==='flag'&&t.card)return 'Bưu thiếp đã tới nhà rồi! Tớ vẽ đúng kiện '+loads[t.card]+' em gửi trên chuyến ấy.';
 return '';
}
