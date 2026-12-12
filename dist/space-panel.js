import {PLANETS,planetAvailability} from './world.js';
import {specialties,kitchen,flightPlan} from './space-trade.js';
import {icon} from './icons.js';

export function newFlight(s){
 const other=Object.keys(s.worlds).find(p=>p!==s.active);
 return {to:other,out:s.active==='mars'?'bread':'flour',back:'empty',size:'2'};
}

function sky(from,to,sphere){
 const port=p=>`<div>${sphere(p)}<strong>${PLANETS[p].name}</strong><small>${specialties[p]?.name||'Bếp bên sân'}</small></div>`;
 return `<header class="flight-sky">${port(from)}
  <div class="flight-path" aria-hidden="true">
   <svg viewBox="0 0 96 48" fill="#18243e" shape-rendering="crispEdges">
    <path fill="#ff944b" d="M4 24h10v-4h18v12H14v-4H4z"/><path fill="#ffe279" d="M12 24h20v4H12z"/>
    <path d="M22 4h16v4h8v4h24v4h10v4h8v4h4v6h-6v4H72v4H46v4h-8v4H22v-8h6v-6h-6V18h6v-6h-6z"/>
    <path fill="#f57549" d="M26 8h10v4h6v4H32v-4h-6zm0 34h10v-4h6v-4H32v4h-6z"/>
    <path fill="#faf2cb" d="M32 16h36v4h10v4h8v4h-8v4H68v2H32z"/>
    <path fill="#88a7b4" d="M32 28h46v4H68v2H32z"/>
    <path fill="#e69542" d="M38 16h14v16H38z"/><path fill="#824430" d="M44 16h3v16h-3z"/>
    <path d="M58 18h12v12H58zm-32 3h7v8h-7z"/><path fill="#68e6e7" d="M61 21h6v6h-6z"/>
   </svg>
  </div>${port(to)}</header>`;
}

function ledger(stops){
 const rows=stops.map(({planet,before,after})=>{
  const value=k=>before[k]+(after&&before[k]!==after[k]?' → <b>'+after[k]+'</b>':'');
  return `<tr><th scope="row">${PLANETS[planet].name}</th><td>${value('flour')}</td><td>${value('bread')}</td><td>${before.aboard}</td></tr>`;
 });
 return `<table class="flight-ledger"><thead><tr><th scope="col">Bếp</th><th scope="col">Túi bột</th><th scope="col">Bánh</th><th scope="col">Trên xe</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

export function spacePanel(s,button,sphere,draft){
 const {to,out,back,size,done}=draft,from=s.active;
 const others=Object.keys(s.worlds).filter(p=>p!==from);
 const book=button('commons','Về sổ làng','button secondary');
 const map=button('world','Bản đồ hành tinh','button secondary');
 const page=body=>({title:'Bến tàu vũ trụ',glyph:'rocket',style:'space-port',body});
 if(!to){
  const next=from==='moon'?'mars':'moon',locked=planetAvailability(s,next);
  return page(`${sky(from,next,sphere)}
   <h3>Lập thêm một làng để mở đường bay</h3>
   <p>Cối đá trăng xay thêm bột. Lò gương trên Sao Hỏa nướng thêm bánh. Mở Sổ làng để xem bếp của em.</p>
   <p>${locked||'Chọn hành tinh tiếp theo trên bản đồ.'}</p>
   ${locked?button('development','Xem cây công nghệ','button primary'):''}
   <div class="haul-footer">${book}${map}</div>`);
 }
 const route=sky(from,to,sphere);
 if(done)return page(`${route}<h3>${icon('check')} Tàu đã về bến</h3><strong>${done.summary}</strong>
  ${ledger(done.stops)}<p>Đã ghi vào cả hai bếp. Kho chung và ví vẫn như cũ.</p>
  ${button('space','Chuẩn bị chuyến mới','button primary')}
  <div class="haul-footer">${book}${button('switch-world','Đến '+PLANETS[to].name,'button secondary',to)}</div>`);
 const option=(key,value,label)=>`<button type="button" class="choice" data-act="flight-option" data-value="${key}/${value}" aria-pressed="${draft[key]===value}">${label}</button>`;
 const group=(label,choices)=>`<div role="group" aria-label="${label}" class="flight-pick"><strong>${label}</strong>${choices}</div>`;
 const token=[from,s.rev,to,out,back,size].join('/');
 const plan=flightPlan(s,token),other=out==='flour'?'bread':'flour';
 const stops=plan.stops||[from,to].map(planet=>({planet,before:kitchen(s,s.worlds[planet])}));
 const status=plan.error?`<p class="haul-alert">${plan.error}</p>`:button('fly',plan.summary,'button primary',token);
 return page(`${route}
  ${others.length>1?group('Bay đến',others.map(p=>option('to',p,PLANETS[p].name)).join('')):''}
  ${group('Gửi đi',option('out','flour','Bột')+option('out','bread','Bánh'))}
  ${group('Mang về',option('back','empty','Để trống')+option('back',other,other==='bread'?'Bánh':'Bột'))}
  ${group('Số lượng',['1','2'].map(n=>option('size',n,n)).join(''))}
  <div aria-live="polite">${ledger(stops)}${status}</div>
  <p class="flight-note">${stops.map(t=>PLANETS[t.planet].name+' có '+t.before.capacity+' chỗ').join(' · ')} cho mỗi loại. Bánh trên xe vẫn giữ chỗ.</p>
  <div class="haul-footer">${book}${map}</div>`);
}
