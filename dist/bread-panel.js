import {activeVillage,PLANETS} from './world.js';
import {routes,breadStock} from './bread-routes.js';
import {icon} from './icons.js';

export function breadPanel(s,button){
 const v=activeVillage(s),{stock,seats,options}=routes(s),{lot,last}=v.freight||{};
 const find=to=>options.find(r=>r.to===to);
 const act=(op,label,style='secondary')=>button('move-bread',label,'button '+style,s.active+'/'+s.rev+'/'+op);
 const chosen=lot&&find(lot.to);
 const payout=(r,n)=>r.price?n*r.price+' vàng':'tiếp tế';
 const art={school:'school',market:'market',earth:'greenhouse',moon:'moon-geode',mars:'mars-mesa'};
 const cards=options.slice().sort((a,b)=>Number(b===chosen)-Number(a===chosen)).map(r=>{
  const here=r===chosen;
  const action=()=>{
   if(r.reason)return r.reason===r.note||!lot&&!stock.shelf?'':'<p class="haul-alert">'+r.reason+'</p>';
   if(here)return act('deliver/'+r.to,r.price?'Giao bánh · Nhận '+payout(r,lot.qty):'Giao '+lot.qty+' bánh · Tiếp tế','primary');
   if(lot)return act('redirect/'+r.to,'Đổi tuyến · '+payout(r,lot.qty));
   const load=n=>act('load/'+r.to+'/'+(n===1?'one':'max'),'Xếp '+n+' bánh · '+payout(r,n),n===r.max?'primary':'secondary');
   return (r.max>1?load(1):'')+load(r.max);
  };
  return `<section class="haul-route ${here?'haul-selected':''}">
   <div><img alt="" src="./assets/blocks/${art[r.to]}.webp"><div>
    ${here?'<small>ĐIỂM ĐẾN</small>':''}<h3>${r.name}</h3>
    <strong>${r.price?(r.room?r.price+' vàng / bánh':'Tạm ngừng mua'):'Tiếp tế · không thu vàng'}</strong>
   </div></div><p>${r.note}</p>${action()}</section>`;
 }).join('');
 const villages=Object.values(s.worlds).map(w=>{
  const dest=w.freight?.lot?.to;
  return {name:PLANETS[w.planet].name,...breadStock(s,w),target:PLANETS[dest]?.name||find(dest)?.name};
 });
 const total=key=>villages.reduce((sum,w)=>sum+w[key],0);
 const summary=lot?'Chuyến #'+lot.id+' · '+lot.qty+' bánh':last?'Đã giao '+last.qty+' bánh':'Chọn nơi nhận bánh';
 const status=lot?'Nơi nhận · '+chosen.name:last?find(last.to).name+(last.gold?' · +'+last.gold+' vàng':' · Tiếp tế'):'Xe chở tối đa '+seats+' bánh mỗi chuyến';
 return {title:'Xe bánh',caption:PLANETS[s.active].name,glyph:'market',style:'wide haul',body:`
  <header class="haul-ticket">
   <div><div><small>${lot?(chosen.reason?'ĐANG CHỜ GIAO':'ĐANG VẬN CHUYỂN'):last?'LẦN GIAO GẦN NHẤT #'+last.id:'BẾP BÁNH BÊN SÂN'}</small>
   <h3>${summary}</h3><p>${status}</p></div><img src="./assets/blocks/flower-cart.webp" alt=""></div>
   <div class="haul-count"><span>Trong kho <b>${stock.shelf}/${stock.capacity}</b></span><span>Trên xe <b>${stock.aboard}</b></span><span>Chỗ trống <b>${stock.free}</b></span></div>
  </header>
  ${lot?`<div class="haul-return"><p>${chosen.reason?'Chưa giao được. Đổi tuyến hoặc đưa bánh về kho.':'Kho giữ '+lot.qty+' chỗ nếu xe quay về. Giá tính lúc giao.'}</p>${act('return','Trả bánh về kho')}</div>`:
   !stock.shelf?button('commons','Về bếp nướng bánh','button primary'):''}
  <div class="haul-grid">${cards}</div>
  <section class="haul-ledger"><h3>${icon('journal')} Tổng cộng ${total('shelf')+total('aboard')} bánh</h3>
   ${villages.map(w=>`<p><b>${w.name}</b><span>${w.shelf} trong kho · ${w.aboard} trên xe${w.target?' → '+w.target:''}</span></p>`).join('')}
   <p><b>Kho chung</b><span>${s.supplies?.food||0} giỏ thực phẩm</span></p>
  </section>
  <p>Giá chợ giảm khi làng có nhiều bánh. Trường trả thêm 1–2 vàng mỗi bánh tùy số còn thiếu. Sau mỗi ca, trường dùng 1 bánh đã nhận.</p>
  <p>Xe chở tối đa ${seats} bánh. Nâng cấp sân chung hoặc chợ có lối đi để chở thêm. Mỗi cấp chợ thêm 6 chỗ trong kho bánh.</p>
  <div class="haul-footer">${button('commons','Về sổ làng','button secondary')}${button('economy','Xem ca làm việc','button secondary')}</div>
 `};
}
