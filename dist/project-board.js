import {chapters,bookCovers,marketSigns,cargoNames,specialties,stalls} from './town-projects.js';
import {activeVillage,CURRENCIES} from './world.js';
import {bonusRates} from './reward-bonus.js';
import {SUBJECTS} from './questions.js';

export function walletGap(s,cost){
 const rates=bonusRates(s);
 return Object.keys(SUBJECTS).flatMap(k=>{
  const gap=cost[k]-s.wallet[k];
  if(gap<=0)return [];
  const per=SUBJECTS[k].award*(100+rates[k]);
  const lessons=Math.ceil((100*gap-(s.bonusCarry?.[k]||0))/per);
  return ['Còn '+gap+' '+CURRENCIES[k]+' · '+lessons+' câu '+SUBJECTS[k].name+' cơ bản'];
 }).join(' · ');
}
export function projectBoard(s,button){
 const v=activeVillage(s),era=s.era,chapter=chapters[era],days=s.playDays||0,visits=s.marketVisits||0;
 const orders=v.bookOrders||[],special=v.specialty;
 function action(op,title,...args){return button(op,title,'button secondary',[s.active,...args].join('/'));}
 const display=(kind,labels,index)=>labels.map((label,i)=>i===(index??0)?'<strong>'+label+'</strong>':action('decorate',label,kind,i)).join(' · ');
 const tracks=[...new Set(Object.values(v.buildings).map(b=>b.track).filter(Boolean))];
 const practical=tracks.map(k=>action('practical-order',k==='food'?'Lập sổ mùa vụ':'Soạn mẫu máy',k,v.practicalOrders||0)).join('');
 const shipments=chapter&&s.active===s.origin?Object.entries(chapter.loads).map(([k,n])=>{
  const sent=v.shipments?.[era+1]?.[k]||0,stock=s.supplies?.[k]||0;
  return `<p>${cargoNames[k]} · đã góp ${sent}/${n} · kho ${stock}
   ${stock&&sent<n?action('send-cargo','Góp '+Math.min(stock,n-sent),era+1,k,sent):''}</p>`;
 }).join(''):'';
 return `<div class="project-board"><section class="shift-status"><h3>${chapter?.name||'Ba làng cùng phát triển'}</h3>
 ${shipments}${chapter?button('development','Xem điều kiện chuyển thời kỳ','text-button'):`<p>Chuyến chung ${(s.expeditions||0)+1} · ${Object.values(s.worlds).filter(w=>w.lastExpedition===(s.expeditions||0)+1).length}/3 làng đã góp. Mỗi làng giao mặt hàng chủ lực cho cư dân, rồi dành 12 kiện cho đoàn.</p>${action('joint-delivery','Góp từ làng này',s.expeditions||0)}`}
 ${era?'<p>Kỷ vật của làng: '+chapters.slice(0,era).map(c=>c.gift).join(' · ')+'</p>':''}
 ${era?'<h4>Mặt hàng chủ lực · '+(special?specialties[special]:'Chọn chuyên môn')+'</h4><p>Cơ sở đang sản xuất mặt hàng chủ lực làm thêm một kiện mỗi ca.</p>'+Object.entries(specialties).filter(([k])=>k!==special).map(([k,n])=>action('specialty',n,k)).join(''):''}
 ${era>=2?'<p>Biển hiệu của em · '+display('sign',marketSigns,v.marketSign)+'</p>':''}
 </section><section class="shift-status"><h3>Hẹn phiên chợ</h3><p>${v.stall?stalls[v.stall]+' đang mở. ':''}${days} buổi đã chơi. Cứ 3 ngày có hoạt động, em được chọn một quầy giúp làng làm thêm một kiện mỗi ca.</p>
 ${Math.floor(days/3)>visits?Object.entries(stalls).map(([k,n])=>action('choose-stall',n,k,visits)).join(''):'Buổi tiếp theo có thể chơi bất kỳ ngày nào.'}</section>
 ${Object.values(v.buildings).some(b=>b.type==='school'&&b.level>=2)?`<section class="shift-status"><h4>Sách trên kệ</h4><p>${display('book',bookCovers,v.bookCover)}</p><h3>Đơn của góc đọc · ${orders.length}/2</h3><p>Mỗi đơn cần 3 bộ học liệu.</p>${[['garden','Sổ tay chăm cây'],['workshop','Tập mẫu chế tạo']].map(([k,n])=>orders.includes(k)?'<p>✓ '+n+'</p>':action('school-order',n,k)).join('')}</section>`:''}
 ${practical?'<section class="shift-status"><h3>Lớp thực hành</h3><p>Dùng 3 kiện sản phẩm chuyên ngành để biên soạn 2 bộ học liệu cho làng.</p>'+practical+'</section>':''}</div>`;
}
