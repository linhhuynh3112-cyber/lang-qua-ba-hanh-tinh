import {availableTurns,goods,planShift,recipes,serve,turnNumber} from './village-economy.js';
import {ledger,summary} from './production.js';
import {activeVillage,BUILDINGS,PLANETS} from './world.js';
import {chapters,cargoNames} from './town-projects.js';

export function openShift(s,token){
 const [planet,rev,turn,kind,recipe,batches,size]=token.split('/');
 if(planet!==s.active||rev!==String(s.rev)||!['one','max'].includes(size))return 'Làng vừa thay đổi. Em hãy xem lại ca.';
 return serve(s,kind,Number(turn),{recipe,batches:Number(batches),one:size==='one'});
}

function remaining(s,kind){
 const target=chapters[s.era]?.loads[kind]||0;
 return target-(activeVillage(s).shipments?.[s.era+1]?.[kind]||0);
}

// Keep the first meal. Use the same forecast as the receipt, including bonuses.
function suggestedShift(s,f){
 const orders=Object.keys(goods).filter(k=>f.delivery[k]);
 const first={kind:orders[0]||'food',one:false};
 const project=chapters[s.era],served=activeVillage(s).service?.served;
 if(!project||s.active!==s.origin||!availableTurns(s)||!served?.food)return first;
 const variety=s.era===1&&!served.books&&!served.craft&&orders.some(k=>k!=='food');
 const candidates=orders.filter(k=>!variety||k!=='food');
 for(const one of [false,true]){
  const plans=candidates.map(k=>planShift(f,k,{one})).filter(p=>p.sent);
  // Deliver surplus first. If every item is needed, leave a growing stock.
  const best=plans.find(p=>p.after[p.kind]>=remaining(s,p.kind))
   ??plans.find(p=>p.after[p.kind]>f.stock[p.kind]);
  if(!best)continue;
  if(!variety&&best.kind===first.kind&&!one)return first;
  const reason=variety?'để làng giao đủ hai loại hàng':'để dành '+cargoNames[first.kind];
  return {kind:best.kind,one,reason};
 }
 return first;
}

function projectHint(s,after){
 const project=chapters[s.era];
 if(!project||s.origin!==s.active)return '';
 const gaps=Object.keys(project.loads).flatMap(k=>{
  const left=remaining(s,k);
  return left>0?[Math.min(left,after[k])+'/'+left+' '+cargoNames[k]]:[];
 });
 return gaps.length?`<p class="plan-hint"><b>${project.name}</b> · Sau ca có thể góp ${gaps.join(', ')}.</p>`:'';
}

export function shiftPlanner(s,f,choice,name,button){
 const v=activeVillage(s),turns=availableTurns(s);
 const suggested=suggestedShift(s,f);
 const {recipe='plain',batches=1,one=suggested.one,kind=suggested.kind}=choice;
 const plan=planShift(f,kind,{recipe,batches,one}),rule=recipes[recipe];
 const explain=suggested.reason&&recipe==='plain'&&kind===suggested.kind&&one===suggested.one;
 const pick=(key,value,label,on)=>`<button type="button" data-act="plan-shift" data-value="${key}/${value}" aria-pressed="${on}">${label}</button>`;
 const options=Object.entries(recipes).map(([k,r])=>pick('recipe',k,r.label,k===recipe)).join('');
 const orders=Object.entries(goods).map(([k,g])=>{
  const art={food:'garden',books:'school',craft:'workshop'}[k];
  return pick('kind',k,`<img alt="" src="./assets/blocks/${art}.webp">${g.order}`,k===kind);
 }).join('');
 const limit=plan.limit||plan.chain?.site.level;
 const token=[s.active,s.rev,turnNumber(s),kind,recipe,batches,one?'one':'max'].join('/');
 const build=types=>{
  const idle=f.idle.find(b=>types.includes(b.type));
  if(idle)return `Mở lối tới ${name(idle.type)} (${idle.x}, ${idle.y}) hoặc xây thêm gần nhà.`;
  const type=types[0];
  return BUILDINGS[type].era>s.era?button('development','Xem cách mở '+name(type),'button secondary'):
   button('build-pick','Xây '+name(type),'button secondary',type);
 };
 function next(){
  if(plan.error){
   let advice=plan.missingSite?build(plan.missingSite):'';
   for(const {kind:k} of plan.gaps||[]){
    if(f.output[k])advice+='<p>Thử ít mẻ hơn hoặc mở ca thường, giao mặt hàng khác để dành '+cargoNames[k]+'.</p>';
    else if(k==='food')advice+='<p>Gieo rau ở luống bên dưới. Một phút sau em có thể thu hoạch, kể cả khi hết lượt.</p>';
    else advice+=build(recipes[k].sites);
   }
   return `<p><b>${plan.error}</b></p>${advice}`+button('plan-shift','Trở về ca thường','button secondary','recipe/plain');
  }
  if(!turns)return '<p>Em vẫn có thể gieo và thu rau bên dưới khi hết lượt.</p>'+button('learn','Luyện tập để mở ca tiếp','button primary');
  if(!f.people||!f.dispatch)return '<p>Làng cần nhà ở và điểm phân phát có lối đi.</p>'+build([!f.people?'house':'plaza']);
  if(!plan.sent){
   const missing=!f.stock[kind]&&!f.output[kind];
   return `<p>Chưa có ${cargoNames[kind]} để giao. Chọn mặt hàng khác${missing?' hoặc bổ sung nguồn hàng.':' hoặc giảm số mẻ.'}</p>`+
    (missing?build(recipes[kind].sites):button('plan-shift','Trở về ca thường','button secondary','recipe/plain'));
  }
  return button('serve-town','Mở ca · Giao '+plan.sent+' '+goods[kind].use,'button primary',token);
 }
 const chosen=goods[kind];
 return `<section class="planner">
 <header><div><small>${PLANETS[s.active].name} · ${turns} lượt mở ca</small><h3>Ca làm việc thứ ${(v.service?.runs||0)+1}</h3>
 <p>${turnNumber(s)?'':'Có sẵn 1 lượt. '}Mỗi câu đúng thêm 1 lượt.</p></div><img alt="" src="./assets/blocks/market.webp"></header>
 <h4>1. Chọn cách sản xuất</h4>
 <div class="plan-options">${pick('recipe','plain','Ca thường',recipe==='plain')}${options}</div>
 ${rule?`<p>${rule.task}. Mỗi mẻ dùng ${summary(rule.cost)} để làm thêm <b>${rule.yield} ${goods[recipe].name.toLowerCase()}</b>.</p>
 ${plan.chain?`<small>${name(plan.chain.site.type)} cấp ${limit} · tối đa ${limit} mẻ mỗi ca.</small>`:''}
 ${limit>1?`<div class="plan-options">${Array.from({length:limit},(_,i)=>pick('batches',i+1,i+1+' mẻ',i+1===batches)).join('')}</div>`:''}`:
 '<p>Các cơ sở có lối đi đưa hàng vào kho chung. Em có thể dùng ngay hàng mới để làm thêm một loại hàng.</p>'}
 <h4>2. Chọn hàng giao cho cư dân</h4>
 ${explain?`<p class="plan-hint">Gợi ý giao ${plan.sent} ${goods[kind].use} ${suggested.reason} cho <b>${chapters[s.era].name}</b>.</p>`:''}
 <div class="plan-options destinations">${orders}</div>
 <div class="plan-options">${pick('size','max','Giao tối đa',!one)}${pick('size','one','Chỉ giao 1',one)}</div>
 <small>${f.people} người nhận · Tối đa ${f.dispatch} suất phân phát.</small>
 <div class="plan-result" aria-live="polite">
 ${plan.error?`<p>Kho đầu ca · ${summary(f.stock)||'Chưa có hàng'}</p>`:ledger(plan)}
 ${next()}
 ${plan.sent&&turns?projectHint(s,plan.after):''}
 </div>
 <small class="service-goal"><b>${chosen.place} · ${Math.min(8,v.service?.served[kind]||0)}/8</b> ${chosen.benefit}</small>
 </section>`;
}
