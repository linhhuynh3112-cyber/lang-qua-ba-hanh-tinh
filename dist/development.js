import {timeline,epoch,community} from './inventions.js';
import {periods,periodIndex} from './human-history.js';
import {chapters,projectGoals,cargoNames} from './town-projects.js';
import {ERAS, BUILDINGS, PLANETS, TERRAINS, CURRENCIES, activeVillage, capacity} from './world.js';
import {SUBJECTS} from './questions.js';
import {bonusRates} from './reward-bonus.js';
import {buildingSrc} from './era-buildings.js';
import {icon} from './icons.js';

const subjects = Object.keys(SUBJECTS);
const landmarks = ['school', 'workshop', 'greenhouse', 'station'];
const colours = ['#cf6f30', '#4874c9', '#14866c', '#9865bd'];
const format = n => n.toLocaleString('vi-VN');

export const eraGoals=projectGoals;
function path(state, selected) {
 return '<ol class="era-path" aria-label="Chọn thời kỳ để xem điều kiện">' + ERAS.map((name,i) => {
  const status = i < state.era ? 'Đã đi qua' : i === state.era ? 'Đang ở đây' : i === state.era+1 ? 'Kế tiếp' : 'Phía trước';
  return `<li><button type="button" data-act="era-inspect" data-value="${i}" aria-pressed="${selected===i}" style="--era-colour:${colours[i]}">
   <img src="${buildingSrc(landmarks[i],i)}" alt=""><span>${i===0?'Hạ tầng ban đầu':name}</span><small>${status}</small></button></li>`;
 }).join('') + '</ol>';
}

function detail(state, selected) {
 const goals = eraGoals(state, selected);
 const complete = goals.filter(g => g.value >= g.target).length;
 const unlocked = selected <= state.era;
 const names = Object.entries(BUILDINGS).filter(([,b])=>b.era===selected).map(([,b])=>b.name);
 const header = goals.length ? `<div class="era-ring" style="--degrees:${360*complete/goals.length}deg" aria-label="${complete} trên ${goals.length} điều kiện đã đạt"><b>${complete}/${goals.length}</b></div>` : '';
 const bars = goals.map((g,i) => {
  const left = Math.max(0,g.target-g.value);
  return `<div class="era-goal" style="--ink:${colours[i]}"><div><strong>${g.label}</strong><b>${g.value} / ${g.target}</b></div>
  <div class="dev-track" aria-hidden="true"><i style="width:${100*Math.min(1,g.value/g.target)}%"></i></div>
  <small>${left?'Còn '+left+(g.subject?' kỹ năng':''):'✓ Đã đủ'}</small></div>`;
 }).join('');
 const nextGoal = goals.find(g=>g.value<g.target);
 const action = selected===state.era+1 && nextGoal ? (nextGoal.subject ?
  `<button class="button primary" data-act="development-study" data-value="${nextGoal.subject}">Luyện ${SUBJECTS[nextGoal.subject].name}</button>` :
  '<button class="button primary" data-act="economy">Mở sổ dự án</button>') : '';
 return `<section class="era-detail" aria-label="Chi tiết thời kỳ"><header>${header}<div><small>${unlocked?'Đã mở':selected===state.era+1?'Mục tiêu kế tiếp':'Mục tiêu về sau'}</small><h3>${selected===0?'Hạ tầng ban đầu':ERAS[selected]}</h3></div></header>
  ${goals.length?`<div class="era-goals">${bars}</div><p>${chapters[selected-1].name}. Vận dụng mỗi kỹ năng vào một câu khác. Hoàn thành đủ các mục để chuyển thời kỳ.</p>`:'<p>Hành trình bắt đầu ngay khi em lập làng.</p>'}
  <div class="era-unlocks"><strong>Công trình mở ở thời kỳ này</strong><p>${names.join(' · ')}</p></div>${action}
  ${state.era===ERAS.length-1&&selected===state.era?'<button class="button primary" data-act="world">Khám phá các hành tinh</button>':''}</section>`;
}

export function historyPanel(state){
 const current=periodIndex(state),total=Object.values(state.counts).reduce((a,b)=>a+b,0);
 return '<section class="history-tour"><h3>Dòng thời gian của làng</h3><p>Làng mô phỏng một hành trình lấy cảm hứng từ nhiều vùng. Các cộng đồng trong lịch sử có thể phát triển theo những con đường khác nhau. Chặng liên hành tinh là viễn tưởng.</p>'+
 periods.map((p,i)=>{
  const status=i===current?'Đang sống ở đây':i<current?'Đã mở':'Chưa mở';
  const tech=Math.max(0,i-4),done=state.history?.done.includes(i);
  const benefit=p.bonus==='dispatch'?'thêm 1 suất tại điểm phân phát có kết nối':'thêm 1 kiện '+cargoNames[p.bonus]+' nếu làng đang sản xuất mặt hàng này';
  const stock=state.supplies?.[p.input]||0;
  const unlock=i<=4?'Hoàn thành '+p.lessons+' bài trong hành trình ('+Math.min(total,p.lessons)+'/'+p.lessons+').':'Hoàn thành dự án “'+chapters[tech-1].name+'”.';
  return `<details ${i===current?'open':''}><summary><img loading="lazy" src="${buildingSrc('plaza',tech,i)}" alt=""><span><strong>${p.name}</strong><small>${status}</small></span></summary>
   <p><b>Xã hội</b> · ${p.society}</p><p><b>Văn hoá</b> · ${p.culture}</p><p><b>Kinh tế</b> · ${p.economy}</p>
   <p>${i===0?'Mở khi lập làng.':unlock}</p>
   <p>${p.activity} · Dùng ${p.cost} ${cargoNames[p.input]} (kho có ${stock}), nhận ${p.gain} ${CURRENCIES[p.reward].toLowerCase()}. Trong thời kỳ này, mỗi ca được ${benefit}.</p>
   ${i<=current?`<button class="button secondary" data-act="history-celebrate" data-value="${i}" ${done||stock<p.cost?'disabled':''}>${done?'Đã hoàn thành':p.activity}</button>`:''}</details>`;
 }).join('')+'</section>';
}

export function developmentPanel(state, villageName, selected) {
 const v=activeVillage(state), buildings=Object.values(v.buildings), rates=bonusRates(state);
 const housing=buildings.filter(b=>b.type==='house').reduce((n,b)=>n+capacity(b,state.race),0);
 const max=Math.max(1,...Object.values(rates));
 const stats=[[buildings.length,'Công trình','home'],[housing,'Chỗ ở','people'],[v.service?.runs||0,'Ca đã làm','hammer']];
 return {title:'Phát triển làng',glyph:'flag',style:'wide development',body:`
  <section class="dev-hero"><div><small>${PLANETS[v.planet].name} · ${TERRAINS[v.terrain].name}</small><h3>${villageName}</h3><strong>${icon('flag')} ${epoch(state)}</strong></div><img src="${buildingSrc(landmarks[state.era],state.era,periodIndex(state))}" alt=""></section>
  <div class="dev-stats">${stats.map(([n,label,glyph])=>`<div>${icon(glyph)}<b>${format(n)}</b><small>${label}</small></div>`).join('')}</div>
  <h3>12 chặng văn minh</h3><p>${community(state).society} ${community(state).culture}</p><ol>${timeline(state).map(t=>`<li>${t.open?'✓ ':''}${t.name}${t.invention?' · '+t.invention+' +'+t.bonus+' · '+t.lessons+' bài tích lũy':''}</li>`).join('')}</ol>
  ${historyPanel(state)}<h3 class="dev-heading">Các dự án mở công nghệ</h3>${path(state,selected)}${detail(state,selected)}
  <section class="dev-economy"><h3>Thưởng thêm từ công trình</h3><p>Khi làm nhiệm vụ hoặc luyện tập ở ${villageName}, em nhận thêm tài nguyên theo các mức sau.</p>
  ${subjects.map((k,i)=>`<div class="dev-rate" style="--ink:${colours[[0,2,3][i]]}">${icon(SUBJECTS[k].icon)}<strong>${CURRENCIES[k]}</strong><div class="dev-track" aria-hidden="true"><i style="width:${rates[k]/max*100}%"></i></div><b>+${rates[k]}%</b></div>`).join('')}
  <button class="button secondary" data-act="economy">Xem hoạt động kinh tế</button></section>`};
}
