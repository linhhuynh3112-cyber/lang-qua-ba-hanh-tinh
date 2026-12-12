import {calendar,shareBread} from './seasonal-fairs.js';
import {startPlan,applyPlan} from './plot-plan.js';
import {capacityFor,breadStock,routes} from './bread-routes.js';
import {specialties,cargo} from './space-trade.js';
import {technology} from './inventions.js';
import {activeVillage,PLANETS,BUILDINGS} from './world.js';
import {identity} from './villagers.js';
import {forecast} from './village-economy.js';
import {icon} from './icons.js';
import {connections,friendship,recall,remember} from './resident-memory.js';
import {makeResidents} from './residents.js';

export function household(s,w,people,button){
 const v=activeVillage(s),bond=friendship(v,w.id),{family,friends}=connections(w,people);
 const links=(label,group)=>group.length?`<div class="folk-links"><b>${label}</b>${group.map(p=>
  button('visit-friend',identity(p,v,people).name+icon('arrow'),'folk-link',p.id)).join('')}</div>`:'';
 const log=bond.events.length?`<details class="folk-log"><summary>${icon('journal')} Kỷ niệm gần đây (${bond.events.length})</summary>
  <ol>${bond.events.map(e=>`<li>Lần ${recall(e)}.</li>`).join('')}</ol></details>`:'';
 return `<section class="folk-bond" aria-label="Tình bạn và gia đình">
  <div class="folk-score"><strong>${icon('leaf')}${bond.title}</strong><span>${bond.helps} lần giúp · ${bond.gifts} lần tặng</span></div>
  ${bond.close?button('resident-topic','Kể tớ nghe bí mật nhé?','text-button','secret'):`<small>Giúp hoặc tặng thêm ${3-bond.helps-bond.gifts} lần để nghe bí mật của ${identity(w,v,people).name}.</small>`}
  ${log}${links('Gia đình',family)}${links('Bạn cùng làm',friends)}
 </section>`;
}
export function greeting(v,w,people,from){
 const {family,friends}=connections(w,people);
 const circle=[...family,...friends],source=circle.find(p=>p.id===from);
 const latest=p=>friendship(v,p.id).events[0];
 const other=source||circle.filter(latest).sort((a,b)=>latest(b).rev-latest(a).rev)[0];
 const own=latest(w);
 if(other&&latest(other)&&(source||!own)){
  const name=identity(other,v,people).name;
  return (family.includes(other)?'Ở nhà, ':'Lúc làm chung, ')+name+' kể tớ nghe chuyện '+recall(latest(other),true)+'.';
 }
 if(own)return 'Tớ vẫn nhớ lần '+recall(own)+'.';
 return '';
}
export function changeVillage(s,token){
 const [rev,op,arg,planet,...extra]=token.split('/');
 if(String(s.rev)!==rev)return 'Làng đã đổi. Em hãy mở lại sổ.';
 const v=activeVillage(s);
 if(op==='gift'){
  if(planet!==s.active)return 'Em hãy gặp lại cư dân ở làng hiện tại.';
  if(!s.supplies?.food)return 'Cần 1 giỏ rau trong kho.';
  const person=makeResidents(v,s.race).find(p=>String(p.id)===arg);
  if(!person)return 'Em hãy mở lại sổ cư dân.';
  s.supplies.food--;
  remember(s,person,{op:'gift'});
  return '';
 }
 if((op==='cook'||op==='special')&&Object.hasOwn(recipes,arg)){
  const special=op==='special';
  if(special&&(extra.length||planet!==s.active||specialties[planet]?.product!==arg))
   return 'Hãy chọn lại bếp ở làng hiện tại.';
  if(special&&!s.supplies?.craft)return 'Cần 1 kiện dụng cụ. Mở ca ở xưởng hoặc đổi 3 giỏ rau tại chợ.';
  const {input,cost}=recipes[arg],out=arg,pantry=v.pantry||{};
  const count=batchSize(s,out,special);
  const from=input==='food'?s.supplies:pantry;
  const gap=cost-(from?.[input]||0);
  if(gap>0)return 'Còn thiếu '+gap+(input==='food'?' giỏ thực phẩm. Gieo rau hoặc mở ca giao học liệu.':' túi bột. Xay thêm bột trước nhé.');
  const free=out==='bread'?breadStock(s,v).free:capacityFor(s,v)-(pantry.flour||0);
  if(count>free)return (out==='flour'?'Kho bột đầy. Hãy nướng bánh trước.':'Kho bánh đầy. Hãy giao bánh trước.')+' Cần thêm '+(count-free)+' chỗ.';
  if(special)s.supplies.craft--;
  from[input]-=cost;pantry[out]=(pantry[out]||0)+count;v.pantry=pantry;
  return '';
 }
 if(op==='sell'){
  if(v.freight?.lot)return 'Em hãy hoàn tất chuyến xe trước.';
  const {max:load,price}=routes(s).options.find(r=>r.to==='market');
  if(!load)return 'Cần bánh và đường tới sân chung hoặc chợ.';
  v.pantry.bread-=load;s.wallet.math+=price*load;v.exchangedAt=Date.now();return '';
 }
 if(op==='rotate'||op==='move'){
  const [source,to]=arg.split(':');
  const b=v.buildings[source];
  if(!b||!BUILDINGS[b.type]||BUILDINGS[b.type].infra)return 'Chọn công trình khác.';
  const plan=startPlan(s,b.type,source);
  if(op==='rotate'){
   if(b.gate===undefined)plan.flipped=!b.flipped;
   else plan.gate=(b.gate+1)%4;
   return applyPlan(s,plan,b);
  }
  if(!/^-?\d+,-?\d+$/.test(to))return 'Hãy chọn ô mới.';
  const [x,y]=to.split(',').map(Number);
  return applyPlan(s,plan,{x,y});
 }
 if(op==='seed'){
  const stage=s.seedStory||0;
  if(stage>=3||!v.foundSites?.length||s.seedIslands?.includes(s.active))return 'Hãy khảo sát một hành tinh khác.';
  (s.seedIslands??=[]).push(s.active);s.seedStory=stage+1;return '';
 }
 if(op==='order'){
  const qty=orderSize(s);
  if(Number(arg)!==qty*2)return 'Mỗi túi bột dùng 2 giỏ. Thử cộng từng cặp nhé.';
  if((s.supplies?.food||0)<qty*2)return 'Cần thu thêm thực phẩm.';
  s.supplies.food-=qty*2;s.wallet.math+=qty*3;v.orders=(v.orders||0)+1;return '';
 }
 // Older village books use the revision-only fair action.
 if(op==='fair'&&arg===undefined)return shareBread(s,calendar(s).token);
 if(op==='freight'){
  const target=s.worlds[arg];
  if(!Object.hasOwn(PLANETS,arg)||!target||arg===s.active||!v.pantry?.bread)return 'Chọn làng khác và chuẩn bị bánh.';
  if(v.freight?.lot)return 'Em hãy hoàn tất chuyến xe trước.';
  if(!breadStock(s,target).free)return 'Kho đích đã đầy.';
  v.pantry.bread--;const pantry=target.pantry??={};pantry.bread=(pantry.bread||0)+1;
  target.receivedAt=Date.now();return '';
 }
 return 'Hãy chọn lại việc trong làng.';
}

const recipes={
 flour:{input:'food',cost:2,base:1,tech:'Cối xay'},
 bread:{input:'flour',cost:2,base:3,tech:'Lò bánh'}
};
function batchSize(s,out,special=false){
 const {base,tech}=recipes[out];
 return base+technology(s,tech)+(special?2:0);
}
function action(s,button,label,op){
 return button('village-action',label,'button secondary',s.rev+'/'+op);
}
function localKitchen(s,button){
 const site=specialties[s.active];
 if(!site)return '';
 const out=site.product,flour=out==='flour';
 const cost=recipes[out].cost+' '+(flour?'giỏ thực phẩm':'túi bột');
 const label=(flour?'Xay ':'Nướng ')+batchSize(s,out,true)+' '+cargo[out];
 return `<section class="local-kitchen"><img alt="" src="./assets/blocks/${site.art}.webp">
  <h3>${site.name}</h3><p>${site.story} Mỗi mẻ làm thêm 2 ${cargo[out]}.</p>
  <p>Cần ${cost} và 1 kiện dụng cụ.</p>
  <details><summary>Chuẩn bị mẻ mới</summary>
   <p>Kho chung còn ${s.supplies?.craft||0} kiện dụng cụ.</p>
   ${action(s,button,label,'special/'+out+'/'+s.active)}
  </details></section>`;
}
export function villageBook(s,button){
 const v=activeVillage(s),stock=s.supplies||{},pantry=v.pantry||{};
 return {title:'Sổ làng',glyph:'home',style:'wide village-book',body:`
 <header class="dev-hero"><div><small>${PLANETS[s.active].name}</small><h3>Phiên chợ hôm nay</h3><strong>${forecast(s).people} người có thể nhận hàng</strong></div><img alt="" src="./assets/blocks/market.webp"></header>
 <section><h3>Bếp bánh bên sân</h3><p>Kho chung · ${stock.food||0} giỏ thực phẩm</p>
 <p>Bếp tại ${PLANETS[s.active].name} · ${pantry.flour||0}/${capacityFor(s,v)} túi bột · ${pantry.bread||0} bánh</p>
 ${action(s,button,'Xay '+recipes.flour.cost+' giỏ thành '+batchSize(s,'flour')+' túi bột','cook/flour')}
 ${action(s,button,'Nướng '+recipes.bread.cost+' túi bột thành '+batchSize(s,'bread')+' bánh','cook/bread')}
 ${button('economy','Gieo rau và mở ca','button secondary')}</section>
 ${localKitchen(s,button)}
 <section><h3>Giao thương vũ trụ</h3><p>Gửi bột hoặc bánh. Chọn hàng để tàu mang về.</p>
 ${button('space','Bến tàu vũ trụ','button primary')}</section>
 <section><h3>Lễ hội bốn mùa</h3><p>Đã sưu tầm ${v.fairStamps?.length||0}/4 dấu hội. Chơi miễn phí hoặc góp 1 bánh để đón khách.</p>
 ${button('seasons','Xem hội mùa này','button secondary')}</section>
 <section><h3>Xe bánh</h3>
 <p>Kho bánh · ${pantry.bread||0}/${capacityFor(s,v)} bánh · ${breadStock(s,v).free} chỗ trống</p>
 <p>${v.freight?.lot?'Đang chở '+v.freight.lot.qty+' bánh. Kho giữ chỗ nếu xe quay về.':'So giá ở trường và phiên chợ, hoặc gửi bánh sang làng khác.'}</p>
 ${button('bread-routes',v.freight?.lot?'Theo dõi chuyến xe':'Chọn tuyến giao bánh','button primary')}</section>
 <section><h3>12 thời kỳ</h3>${button('development','Xem cây công nghệ','button secondary')}</section>
 <section><h3>Sổ tay thiên nhiên</h3><p>Đã khảo sát ${new Set(v.foundSites).size}/3 địa điểm</p>${button('nature','Theo dấu con vật','button secondary')}</section>
 <section><h3>Bí mật của ba hạt giống</h3><p>Đã tìm ${s.seedStory||0}/3 hạt</p>
 ${button('seeds',s.seedStory===3?'Xem lại lời hẹn':s.seedStory?'Tiếp tục tìm hạt':'Mở hộp của bà Thu','button primary')}</section>
 <section><h3>Đơn xay bột</h3><p>Khách đặt ${orderSize(s)} túi, mỗi túi cần 2 giỏ. Em sẽ giao bao nhiêu giỏ để nhận ${orderSize(s)*3} vàng?</p>
 ${[4,6,8,10].map(n=>action(s,button,n+' giỏ','order/'+n)).join('')}</section>
 <section><h3>Ngắm làng từ trên cao</h3><p>Xoay mô hình quanh ô em chọn trên bản đồ.</p>${button('model','Sa bàn 3D','button secondary')}</section>
`};
}

export {survey} from './wildlife.js';

function orderSize(s){
 const v=activeVillage(s);
 return 2+((v.orders||0)+Object.keys(v.buildings).length)%4;
}
