import {availableTurns,forecast,goods,serve,turnNumber,schoolOrder,practicalOrder} from './village-economy.js';
import {chapters,sendCargo,jointDelivery} from './town-projects.js';
import {remember} from './resident-memory.js';
import {cropStage,tend,barter} from './village-work.js';
import {BUILDINGS,key} from './world.js';

const trades={
 grower:{jobs:['garden','greenhouse'],title:'Người ươm giống',prop:'seed',colour:'#769746',kind:'food',names:['Mầm','Tía Tô','Húng'],habit:'Ươm từng hạt vào bầu',hello:'Suỵt, hạt này vừa nứt áo. Em cúi xuống sẽ thấy một cái đuôi trắng tí xíu!',story:'Tớ từng cắm bảng “cà rốt” ngược đầu. Lá lên hết rồi mà ngày nào tớ cũng đi tìm cà rốt trên ngọn.'},
 fisher:{jobs:['pond'],title:'Người coi ao',prop:'net',colour:'#438f94',kind:'food',names:['Rô','Bống','Tép'],habit:'Giũ nước khỏi vợt',hello:'Cá quẫy một cái, tớ ướt cả chóp mũi. Em giữ hộ quai giỏ nhé?',story:'Cái vợt thủng một mắt này từng để lọt đúng con cá bé nhất. Giờ nó lớn bằng hai bàn tay rồi đấy.'},
 reader:{jobs:['school','library'],title:'Người giữ sách',prop:'stamp',colour:'#a85d67',kind:'books',names:['Mực','Giấy','Bìa'],habit:'Đóng dấu lên bìa sách',hello:'Cộp! Dấu hơi nghiêng. Thế lại hay, nhìn là biết sách từ làng mình.',story:'Tớ ép một chiếc lá vào trang nói về mùa khô. Đọc đến đó, các bạn cứ đưa mũi ngửi giấy.'},
 maker:{jobs:['workshop'],title:'Thợ sửa tí hon',prop:'measure',colour:'#bb8241',kind:'craft',names:['Đục','Chốt','Mộng'],habit:'Đo hai đầu thanh gỗ',hello:'Tớ đo hai lần rồi mới cưa. Lần trước chân ghế ngắn quá, cả xưởng phải ngồi nghiêng!',story:'Chiếc thước của tớ có một vạch màu đỏ. Đó là chiều cao của em bé đầu tiên ngồi vừa chiếc ghế tớ đóng.'},
 merchant:{jobs:['market'],title:'Chủ sạp cân tay',prop:'scale',colour:'#ac7450',kind:'food',names:['Quýt','Ổi','Mận'],habit:'Chỉnh hai đĩa cân',hello:'Một bên cân là cam, bên kia là quả cân. Để tớ nhấc ngón tay cái ra đã!',story:'Ngày mở sạp, tớ bán được đúng một quả ổi. Người mua quay lại đưa tớ nửa quả vì “chủ sạp cũng phải nếm”.'},
 pilot:{jobs:['dock','station'],title:'Người dẫn chuyến',prop:'flag',colour:'#456f98',kind:'craft',names:['Neo','Buồm','Sóng'],habit:'Phất cờ báo chuyến',hello:'Thấy lá cờ xanh không? Khi kiện cuối lên đủ, em được hô “khởi hành” nhé.',story:'Chuyến đầu tớ buộc dây chắc đến mức cả bến ăn trưa xong mới tháo được nút.'},
 host:{jobs:['plaza','hall'],title:'Người lo bữa chung',prop:'ladle',colour:'#bc7545',kind:'food',names:['Vừng','Gạo','Nếp'],habit:'Múc thử một vá',hello:'Tớ để phần cơm cháy ở đáy nồi cho người đến cuối. Đến muộn cũng phải có phần ngon chứ!',story:'Cái muôi có một vết lõm do hồi nhỏ tớ dùng nó gõ trống gọi cả xóm ăn cơm.'},
 inventor:{jobs:['centre'],title:'Nhà chế tạo mô hình',prop:'wheel',colour:'#6f78a0',kind:'books',names:['Ốc','Cót','Trục'],habit:'Quay thử bánh răng',hello:'Em nghe tiếng “tách” chứ? Vừa rồi hai bánh răng ăn khớp. Lần này mô hình chạy thật!',story:'Tớ thử làm xe chạy bằng gió. Xe chưa đi được nhưng chong chóng thì quay đẹp đến mức tớ giữ lại.'}
};
const byJob=Object.fromEntries(Object.values(trades).flatMap(t=>t.jobs.map(j=>[j,t])));
export const tradeFor=job=>byJob[job];
function givenName(w,v){
 const original=tradeFor(v?.memories?.[w.id]?.job||w.job.type);
 return original?.names[Math.abs(w.id)%original.names.length];
}
export function identity(w,v,people){
 const t=tradeFor(w.job.type),name=givenName(w,v);
 const duplicate=people?.some(p=>p.id!==w.id&&givenName(p,v)===name);
 return t&&{...t,name:duplicate?name+' (số '+(w.id+1)+')':name};
}
// Talk offers a real operation at its current price and with the same stale-turn guards as the town panel.
export function encounter(s,w){
 const who=identity(w),v=s.worlds[s.active],f=forecast(s),kind=who.kind;
 const job=v.buildings[key(w.job.x,w.job.y)];
 const work={op:'place',label:'Ghé '+BUILDINGS[w.job.type].name.toLowerCase()};
 if(!job||job.type!==w.job.type)return {line:'Tớ vừa chuyển chỗ làm. Em tìm tớ ở sổ cư dân nhé.',action:null};
 if(f.idle.some(b=>b.x===job.x&&b.y===job.y))return {line:'Từ nhà sang đây còn thiếu lối đi. Em xem cửa vào cùng tớ nhé?',action:work};
 if(who.prop==='seed'){
  const stage=cropStage(v);
  if(stage===-1)return {line:'Đất vừa tơi. Mình gieo luống đầu để dành rau cho phiên chợ nhé?',action:{op:'sow',label:'Cùng gieo rau'}};
  if(stage===3)return {line:'Lá đã xòe kín luống rồi. Tớ giữ giỏ, em thu rau nhé!',action:{op:'harvest',label:'Thu rau vào kho'}};
 }
 if(who.prop==='scale'&&(s.supplies?.food||0)>=3)return {line:'Ba giỏ rau đổi một kiện dụng cụ. Tớ buộc dây kiện rồi, em muốn đổi cho xưởng chứ?',action:{op:'barter',arg:String(v.exchangedAt||0),label:'Đổi 3 giỏ rau lấy 1 kiện'}};
 if(who.prop==='flag'&&s.era===3&&v.specialty&&v.lastExpedition!==(s.expeditions||0)+1&&v.service?.served[v.specialty]>0&&(s.supplies?.[v.specialty]||0)>=12)return {line:'Mười hai kiện hàng chủ lực đã đủ. Em phất cờ để làng mình góp vào chuyến chung nhé?',action:{op:'expedition',arg:String(s.expeditions||0),label:'Gửi 12 kiện lên chuyến chung'}};
 if(job.track&&(s.supplies?.[job.track]||0)>=3)return {line:job.track==='food'?'Ba giỏ mẫu này vừa đủ cho cả lớp ghi hai bộ sổ mùa vụ. Em mở trang đầu nhé?':'Ba kiện mẫu đã lên bàn. Mình cùng soạn hai bộ học liệu chế tạo nhé?',action:{op:'practice',arg:job.track+'/'+(v.practicalOrders||0),label:'Soạn 2 bộ học liệu'}};
 if(who.prop==='stamp'&&job.level>=2){
  const order=['garden','workshop'].find(k=>!v.bookOrders?.includes(k));
  if(order&&(s.supplies?.books||0)>=3)return {line:order==='garden'?'Bên vườn cần sổ tay chăm cây. Để tớ đóng dấu ba bộ học liệu này nhé?':'Bên xưởng vừa hỏi tập mẫu chế tạo. Mình đóng ba bộ học liệu thành một gói nhé?',action:{op:'order',arg:order,label:'Giao 3 bộ học liệu'}};
 }
 const era=s.era+1,target=chapters[s.era]?.loads[kind],sent=v.shipments?.[era]?.[kind]||0;
 if(s.active===s.origin&&target>sent&&(s.supplies?.[kind]||0)>0){
  const n=Math.min(target-sent,s.supplies[kind]);
  return {line:chapters[s.era].name+' còn thiếu '+(target-sent)+' '+goods[kind].use+'. Tớ đã đếm được '+n+' trong kho. Em cùng chuyển qua chứ?',action:{op:'cargo',arg:era+'/'+sent,label:'Góp '+n+' '+goods[kind].use}};
 }
 if(availableTurns(s)>0&&f.delivery[kind])return {line:'Ca này mình giao được '+f.delivery[kind]+' '+goods[kind].use+'. '+({food:'Còn nóng đấy, đi cùng tớ nhé!',books:'Tớ chừa trang đầu để các bạn viết tên.',craft:'Mình thử quai xách trước khi nhấc nhé.'})[kind],action:{op:'serve',arg:String(turnNumber(s)),label:'Mở ca giao '+goods[kind].name.toLowerCase()}};
 if(availableTurns(s)<=0)return {line:'Ca vừa hết. Mỗi bài em làm đúng sẽ mở thêm một lượt để chúng mình giao hàng.',action:{op:'learn',label:'Vào luyện tập'}};
 return {line:'Kho đang chờ '+goods[kind].name.toLowerCase()+'. Em ghé chỗ tớ làm để xem làng có thể chuẩn bị thêm gì nhé.',action:work};
}
export function helpResident(s,w,token){
 const a=encounter(s,w).action;
 if(!a||token!==actionKey(a))return 'Việc ở làng vừa thay đổi. Em mở lại lời nhờ nhé.';
 const kind=identity(w).kind,v=s.worlds[s.active];
 const event={op:a.op};
 let result;
 switch(a.op){
  case 'serve':
   result=serve(s,kind,Number(a.arg));
   event.kind=kind;event.n=result?.sent;break;
  case 'sow':case 'harvest':{
   const before=s.supplies?.food||0;
   result=tend(s,v,a.op);
   if(a.op==='harvest')event.n=s.supplies?.food-before;
   break;
  }
  case 'barter':result=barter(s,v);break;
  case 'expedition':
   event.kind=v.specialty;result=jointDelivery(s,Number(a.arg));break;
  case 'practice':{
   const [track,n]=a.arg.split('/');
   event.kind=track;result=practicalOrder(s,track,Number(n));break;
  }
  case 'order':event.kind=a.arg;result=schoolOrder(s,a.arg);break;
  case 'cargo':{
   const [era,sent]=a.arg.split('/').map(Number);
   result=sendCargo(s,era,kind,sent);
   event.kind=kind;event.n=v.shipments?.[era]?.[kind]-sent;break;
  }
  default:return 'Em hãy chọn lại việc muốn làm.';
 }
 if(typeof result!=='string'||!result)remember(s,w,event);
 return result;
}
export const actionKey=a=>a.op+':'+(a.arg||'');

// A supply chain gives each occupation a reason to care about its neighbours.
const routes={
 seed:['Giỏ rau của tớ qua sân chung. Người lo bữa giữ lại phần cơm cháy cho bạn đến cuối đấy.','Vườn lên cấp rồi, nhớ mang giỏ lớn. Tớ từng phải chạy về lấy cái thứ hai!'],
 net:['Cá gom ở hồ cũng tính vào thực phẩm của làng. Khi bếp nhận hàng, tớ thích nghe tiếng giỏ trượt xuống bờ nhất.','Mấy giỏ cá hôm trước hẳn đã lên mâm. Lần sau em đến sân chung nghe kể thử nhé.'],
 stamp:['Bộ học liệu mình xếp hôm nay có thể ra vườn làm sổ tay, hoặc sang xưởng làm tập mẫu. Hai nơi đọc cùng một cuốn theo hai cách khác nhau.','Kệ sách đã mở. Em thích bìa Vườn bướm hay bìa Bầu trời sao hơn?'],
 measure:['Xưởng làm dụng cụ. Ngoài sân chung người ta dùng chúng mở bàn sửa đồ, còn đoàn khảo sát cần cả kiện để mang đi.','Tớ khắc một vạch lên quai kiện mới đóng. Thế là nhìn xa cũng biết kiện nào của xưởng mình.'],
 scale:['Người trồng rau mang ba giỏ tới đây. Tớ đổi lấy một kiện dụng cụ cho làng. Không có cái cân này là dễ đếm nhầm lắm!','Hôm trước có bạn giúp tớ đổi rau lấy dụng cụ. Giờ tớ luôn xếp rau thành từng nhóm ba.'],
 flag:['Bến lo phần vận chuyển. Có hàng đầy kho vẫn cần người nhận ở nhà và chỗ phân phát để mở ca.','Cờ đầu bến đã sẵn sàng. Khi ba làng cùng góp hàng, đoàn mới đủ đồ cho chuyến chung.'],
 ladle:['Vườn làm ra rau, sân chung chia thành suất. Thêm một nhà có thể giúp làng chăm thêm người nếu sân còn chỗ.','Bếp đã chia đủ tám suất đầu. Tớ kê thêm ghế để mỗi ca có thể chăm thêm hai người.'],
 wheel:['Khi lớp thực hành soạn thêm học liệu, các nhóm lại có mẫu mới để thử. Tớ thường vẽ cả những bánh xe chưa chạy được vào sổ.','Học liệu của làng có thể giúp người làm vườn. Một cuốn sổ đi xa hơn một cái bánh xe đấy!']
};
export function neighbourStory(s,w){
 const t=identity(w),v=s.worlds[s.active],row=routes[t.prop];
 const extra={seed:w.job.level>1,net:v.service?.served.food>0,stamp:w.job.level>=2,measure:w.job.level>1,scale:!!v.exchangedAt,flag:s.era===3,ladle:v.service?.served.food>=8,wheel:v.service?.served.books>=8};
 return row[extra[t.prop]?1:0];
}

// A confidence unlocked by helping, even when there is no food to give.
const secrets={
 seed:'Tớ chôn một chiếc cốc nứt cạnh luống rau. Trong đó là hạt của cây cao nhất vườn. Mùa sau mình thi xem cây của ai chạm vai trước nhé!',
 net:'Tớ đặt tên con cá hay trốn dưới lá là Chớp. Gõ nhẹ hai lần vào mạn thuyền, nó sẽ thò đúng một con mắt ra nhìn.',
 stamp:'Sau cuốn sổ dày nhất có một tập giấy trắng. Tớ muốn viết chuyện làng mình vào đó. Bạn nghĩ trang đầu nên kể chuyện gì?',
 measure:'Tớ đang làm một chiếc ghế nhỏ có ngăn bí mật. Trong ấy vừa đủ chỗ cho hai đứa mình cất thư.',
 scale:'Tớ giữ hạt của quả ổi đầu tiên bán được. Khi cây ra trái, hai đứa mình chia đôi quả đầu nhé!',
 flag:'Lần nào đi xa tớ cũng nhét một hòn sỏi của làng vào túi. Nắm nó trong tay, tớ bớt nhớ nhà.',
 ladle:'Hồi bé tớ hay trốn dưới bàn ăn để nghe người lớn kể chuyện. Bây giờ tớ vẫn để trống chỗ ấy cho tụi nhỏ.',
 wheel:'Tớ vẽ một cỗ máy bắt tiếng cười. Khó nhất là làm sao để nó không cười theo rồi rung bung hết ốc!'
};
export const confidence=w=>secrets[identity(w).prop];
