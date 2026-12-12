import {technology} from './inventions.js';
import {activeVillage,PLANETS,BUILDINGS,key,placement,terrainAt} from './world.js';
import {identity} from './villagers.js';
import {forecast} from './village-economy.js';
import {icon} from './icons.js';
import {connections,friendship,recall,remember} from './resident-memory.js';
import {connectedWorkplaces,makeResidents} from './residents.js';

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
 const [rev,op,arg,planet]=token.split('/');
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
 if(op==='cook'&&Object.hasOwn(recipes,arg)){
  const {input,cost}=recipes[arg],out=arg,pantry=v.pantry||{};
  const count=batchSize(s,out);
  const from=input==='food'?s.supplies:pantry;
  const gap=cost-(from?.[input]||0);
  if(gap>0)return 'Còn thiếu '+gap+(input==='food'?' giỏ thực phẩm. Gieo rau hoặc mở ca giao học liệu.':' túi bột. Xay thêm bột trước nhé.');
  if((pantry[out]||0)+count>capacityFor(s,v))return out==='flour'?'Kho bột đầy. Hãy nướng bánh trước.':'Kho bánh đầy. Hãy giao bánh trước.';
  from[input]-=cost;pantry[out]=(pantry[out]||0)+count;v.pantry=pantry;
  return '';
 }
 if(op==='sell'){
  const {load,price}=bakery(s,v);
  if(!load)return 'Cần bánh và đường tới sân chung hoặc chợ.';
  v.pantry.bread-=load;s.wallet.math+=price*load;v.exchangedAt=Date.now();return '';
 }
 if(op==='rotate'||op==='move'){
  const [source,to]=arg.split(':');
  const b=v.buildings[source];
  if(!b||!BUILDINGS[b.type]||BUILDINGS[b.type].infra)return 'Chọn công trình khác.';
  if(op==='rotate'){b.flipped=!b.flipped;return '';}
  if(b.starter||!to)return 'Hãy chọn công trình xây thêm.';
  const [x,y]=to.split(',').map(Number);
  const error=placement(s,b.type,x,y);
  if(error)return error;
  if(v.promise===source)v.promise=key(x,y);
  // Keep household and job order stable when a building moves.
  b.x=x;b.y=y;
  v.buildings=Object.fromEntries(Object.entries(v.buildings).map(([id,building])=>
   [id===source?key(x,y):id,building]));
  return '';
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
 if(op==='fair'){
  const day=Math.floor((Date.now()+7*3600000)/86400000);
  if((v.fairDay??-1)>=day)return 'Làng đã mở hội hôm nay.';
  if(!v.pantry?.bread)return 'Em hãy nướng bánh trước.';
  v.pantry.bread--;v.fairDay=day;s.wallet.en+=3;return '';
 }
 if(op==='freight'){
  const target=s.worlds[arg];
  if(!Object.hasOwn(PLANETS,arg)||!target||arg===s.active||!v.pantry?.bread)return 'Chọn làng khác và chuẩn bị bánh.';
  if((target.pantry?.bread||0)>=capacityFor(s,target))return 'Kho đích đã đầy.';
  v.pantry.bread--;const pantry=target.pantry??={};pantry.bread=(pantry.bread||0)+1;
  target.receivedAt=Date.now();return '';
 }
 return 'Hãy chọn lại việc trong làng.';
}

const recipes={
 flour:{input:'food',cost:2,base:1,tech:'Cối xay'},
 bread:{input:'flour',cost:2,base:3,tech:'Lò bánh'}
};
function batchSize(s,out){
 const {base,tech}=recipes[out];
 return base+technology(s,tech);
}
function action(s,button,label,op){
 return button('village-action',label,'button secondary',s.rev+'/'+op);
}
export function villageBook(s,button){
 const v=activeVillage(s),stock=s.supplies||{},pantry=v.pantry||{};
 return {title:'Sổ làng',glyph:'home',style:'wide village-book',body:`
 <header class="dev-hero"><div><small>${PLANETS[s.active].name}</small><h3>Phiên chợ hôm nay</h3><strong>${forecast(s).people} người có thể nhận hàng</strong></div><img alt="" src="./assets/blocks/market.webp"></header>
 <section><h3>Bếp bánh bên sân</h3><p>Kho chung · ${stock.food||0} giỏ thực phẩm</p>
 <p>Bếp tại ${PLANETS[s.active].name} · ${pantry.flour||0} túi bột · ${pantry.bread||0} bánh</p>
 ${action(s,button,'Xay '+recipes.flour.cost+' giỏ thành '+batchSize(s,'flour')+' túi bột','cook/flour')}
 ${action(s,button,'Nướng '+recipes.bread.cost+' túi bột thành '+batchSize(s,'bread')+' bánh','cook/bread')}
 ${button('economy','Gieo rau và mở ca','button secondary')}</section>
 <section><h3>Xe bánh</h3><p>Mỗi mặt hàng chứa tối đa ${capacityFor(s,v)} đơn vị. Hàng càng nhiều, giá bán càng giảm. Mỗi cấp chợ hoặc sân chung có kết nối chở thêm 1 bánh.</p>
 ${bakery(s,v).load?action(s,button,'Giao '+bakery(s,v).load+' bánh · '+bakery(s,v).price+' vàng mỗi bánh','sell'):'<p>Hãy chuẩn bị bánh và nối đường đến sân chung hoặc chợ.</p>'}</section>
 <section><h3>Sổ tay thiên nhiên</h3>${survey(v).map((site,i)=>button('survey',site.label+' ('+site.x+', '+site.y+')'+(v.foundSites?.includes(i)?' ✓':''),'button secondary',String(i))).join('')}</section>
 <section><h3>Bí mật ba hạt giống · ${s.seedStory||0}/3</h3><p>${['Một vỏ hạt khắc ba vòng tròn nằm bên đường. Khảo sát vùng đất quanh làng để tìm hạt đầu tiên.','Hạt thứ nhất phát ra tiếng ngân. Đến một hành tinh khác và khảo sát để tìm âm thanh đáp lại.','Hai hạt vẽ lên trời đường đi đến làng cuối cùng. Tìm hạt còn thiếu ở đó.','Ba mầm cây cùng vươn lên. Hóa ra bản đồ cổ ghi đường gửi giống cứu mùa giữa các làng.'][s.seedStory||0]}</p>
 ${s.seedIslands?.includes(s.active)?'Đã tìm thấy hạt tại đây.':action(s,button,'Tìm hạt sau khảo sát','seed')}</section>
 <section><h3>Đơn xay bột</h3><p>Khách đặt ${orderSize(s)} túi, mỗi túi cần 2 giỏ. Em sẽ giao bao nhiêu giỏ để nhận ${orderSize(s)*3} vàng?</p>
 ${[4,6,8,10].map(n=>action(s,button,n+' giỏ','order/'+n)).join('')}</section>
 <section><h3>${['Hội hoa xuân','Hội thuyền hè','Hội trăng thu','Hội lửa đông'][Math.floor(((new Date().getUTCMonth()+11)%12)/3)]}</h3><p>Chia bánh với khách để nhận 3 điểm ngoại giao, mỗi ngày một lần.</p>${action(s,button,'Góp 1 bánh','fair')}</section>
 <section><h3>Tiếp tế liên hành tinh</h3>${Object.keys(s.worlds).length===1?button('world','Khám phá hành tinh','button secondary'):Object.keys(s.worlds).filter(k=>k!==s.active).map(k=>action(s,button,'Gửi 1 bánh tới '+PLANETS[k].name+' · kho đích '+(s.worlds[k].pantry?.bread||0),'freight/'+k)).join('')}</section>
 <section><h3>Ngắm làng từ trên cao</h3><p>Xoay mô hình quanh ô em chọn trên bản đồ.</p>${button('model','Sa bàn 3D','button secondary')}</section>
`};
}

function capacityFor(s,v){
 return 12+technology(s,'Kho tuần hoàn')+Object.values(v.buildings).filter(b=>b.type==='market').reduce((n,b)=>n+6*b.level,0);
}

function bakery(s,v){
 const open=connectedWorkplaces(v);
 const stalls=Object.values(v.buildings).filter(b=>['market','plaza'].includes(b.type)&&open.has(key(b.x,b.y)));
 const load=Math.min(v.pantry?.bread||0,stalls.reduce((n,b)=>n+b.level,stalls.length?technology(s,'Xe hàng'):0));
 const price=Math.max(1,4-Math.floor((v.pantry?.bread||0)/4));
 return {load,price};
}

export function survey(v){
 const sites=[];
 for(let r=2;r<=Math.min(12,v.radius)&&sites.length<3;r++){
  for(let x=-r;x<=r&&sites.length<3;x++){
   const y=r-Math.abs(x),t=terrainAt(v,x,y);
   if(t.wet||t.vegetation||t.stone)sites.push({x,y,label:t.wet?'Bờ nước':t.stone?'Vách đá':'Rặng cây'});
  }
 }
 if(!sites.length)sites.push({x:2,y:0,label:'Bãi đất'});
 return sites;
}

function orderSize(s){
 const v=activeVillage(s);
 return 2+((v.orders||0)+Object.keys(v.buildings).length)%4;
}
