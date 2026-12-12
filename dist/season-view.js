import {PLANETS,activeVillage} from './world.js';
import {seasons} from './climate.js';
import {fairs} from './seasonal-fairs.js';

// Each stamp doubles as a playing piece. Numbers and check marks work without colour.
const symbols=[
 '<path fill="#61ae72" d="M24 43Q7 44 6 30Q21 30 24 43Q26 28 42 29Q40 44 24 43Z"/><path d="M24 41V22"/><path fill="#ff9298" d="M17 12C15 1 33 1 31 12C43 8 44 24 34 24C40 34 23 37 24 27C19 37 6 30 13 23C3 19 7 6 17 12Z"/><circle cx="24" cy="18" r="6" fill="#ffda56"/>',
 '<path fill="#fff4cc" d="M23 5L6 29H23Z"/><path fill="#fb8063" d="M27 10L40 29H27Z"/><path fill="#ffbd53" d="M3 32H45L36 41H12Z"/><path d="M5 44Q10 41 15 44T25 44T35 44T45 44" stroke="#167b98"/>',
 '<path d="M24 2V9M24 37V45M20 38L18 43M28 38L30 43"/><path fill="#ffc84b" d="M24 6L30 17L44 19L34 28L36 40L24 34L12 40L14 28L4 19L18 17Z"/><path fill="#ff875c" d="M24 15L32 22L29 30H19L16 22Z"/>',
 '<path fill="#ff7846" d="M25 3Q24 14 35 19L37 13C49 48 4 49 8 23Q17 29 17 17Q17 8 25 3Z"/><path fill="#ffe76a" d="M23 20Q39 34 24 38Q11 34 23 20Z"/><path d="M10 43L38 37M10 37L38 43" stroke-width="5"/>'
];
function piece(i){
 return `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#55352e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${symbols[i]}</svg>`;
}
const clock=new Intl.DateTimeFormat('vi-VN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Ho_Chi_Minh'});

export function seasonPanel(s,button,current,draft){
 const {season,token,donated,nextFair}=current,v=activeVillage(s),stamps=v.fairStamps||[];
 const fair=fairs[season],bread=v.pantry?.bread||0;
 const done=stamps.includes(season)&&!draft.replay;
 const picks=done?fair.slots:draft.picks;
 const board=[1,2,3,4,5].map(n=>{
  const placed=picks.includes(n);
  const label=(placed?piece(season):done?'<i>·</i>':'<i>+</i>')+'<b>'+n+'</b>';
  if(done)return `<span class="season-slot" aria-hidden="true">${label}</span>`;
  return `<button class="season-slot" data-act="fair-slot" data-value="${n}" aria-label="Ô ${n} · ${fair.piece}" aria-pressed="${placed}">${label}</button>`;
 }).join('');
 const album=seasons.map((name,i)=>{
  const has=stamps.includes(i);
  return `<li class="${has?'stamped':''}" ${season===i?'aria-current="true"':''}>${piece(i)}<span>${has?'✓ ':''}${name}</span><span class="sr-only">${has?'Đã có dấu':'Chưa có dấu'}</span></li>`;
 }).join('');
 return {title:'Lễ hội bốn mùa',glyph:'flag',style:'season-page',body:`
 <section class="season-stage season-${season}">
  <svg class="season-flags" viewBox="0 0 100 60" aria-hidden="true">
   <path d="M-4 10Q50 58 104 -2" stroke="#ffe7a4" stroke-width="2" fill="none"/>
   <path d="M3 16L20 25L4 37Z" fill="#fa9560"/><path d="M25 27L42 30L31 46Z" fill="#ffda6a"/>
   <path d="M47 30L64 26L59 45Z" fill="#98ded6"/><path d="M69 24L83 17L85 36Z" fill="#ff8b71"/>
  </svg>
  <strong>${PLANETS[s.active].name} · Mùa ${seasons[season]}</strong>
  <h3>${fair.title}</h3>
  <div class="season-slots">${board}</div>
  ${done?'<span class="sr-only">Đã xếp ở các ô '+picks.join(', ')+'.</span>':''}
 </section>
 <div class="season-work">
  <p>${done?fair.result:fair.request}</p>
  ${done?button('fair-again','Chơi lại','button secondary'):
    button('fair-finish','Xem kết quả · '+picks.length+'/3','button primary',token)}
  <section class="season-album">
   <h3>Sổ dấu hội · ${stamps.length}/4</h3>
   <ul>${album}</ul>
   <p>Tiếp theo · <b>${fairs[(season+1)%4].title}</b> lúc ${clock.format(nextFair)} (giờ Việt Nam)</p>
   <p>Mỗi mùa dài 80 phút. Lỡ hội, em vẫn giữ dấu cũ và có thể chơi khi mùa ấy trở lại.</p>
  </section>
  <section class="season-gift">
   <h3>Bánh mời khách · Còn ${bread} bánh</h3>
   ${donated?'<p>Hôm nay làng đã góp 1 bánh và nhận 3 điểm ngoại giao.</p>':
     '<p>Góp 1 bánh để nhận 3 điểm ngoại giao. Em vẫn chơi được khi chưa có bánh.</p>'+
     (bread?button('fair-bread','Góp 1 bánh','button secondary',token):button('commons','Vào bếp nướng bánh','button secondary'))}
   <p>Mỗi làng góp một lần mỗi ngày, tính từ 0 giờ Việt Nam.</p>
  </section>
  <nav>${button('quest','Về nhiệm vụ','text-button')}${button('commons','Về sổ làng','text-button')}</nav>
 </div>`};
}
