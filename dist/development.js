import {ERAS, TIERS, BUILDINGS, PLANETS, TERRAINS, CURRENCIES, buildCount, studyCount, activeVillage, capacity} from './world.js';
import {SUBJECTS} from './questions.js';
import {bonusRates} from './reward-bonus.js';
import {buildingSrc} from './era-buildings.js';
import {icon} from './icons.js';

const subjects = Object.keys(SUBJECTS);
const landmarks = ['school', 'workshop', 'greenhouse', 'station'];
const colours = ['#cf6f30', '#4874c9', '#14866c', '#9865bd'];
const format = n => n.toLocaleString('vi-VN');

export function eraGoals(state, era) {
 const rule = TIERS[era - 1];
 if (!rule) return [];
 return [
  {label:'Công trình mới', value:buildCount(state.worlds[state.origin]), target:rule.build},
  ...subjects.map(k => ({label:SUBJECTS[k].name, value:studyCount(state,k), target:rule.skills, subject:k}))
 ];
}

function path(state, selected) {
 return '<ol class="era-path" aria-label="Chọn thời kỳ để xem điều kiện">' + ERAS.map((name,i) => {
  const status = i < state.era ? 'Đã đi qua' : i === state.era ? 'Đang ở đây' : i === state.era+1 ? 'Kế tiếp' : 'Phía trước';
  return `<li><button type="button" data-act="era-inspect" data-value="${i}" aria-pressed="${selected===i}" style="--era-colour:${colours[i]}">
   <img src="${buildingSrc(landmarks[i],i)}" alt=""><span>${name}</span><small>${status}</small></button></li>`;
 }).join('') + '</ol>';
}

function detail(state, selected) {
 const goals = eraGoals(state, selected);
 const complete = goals.filter(g => g.value >= g.target).length;
 const unlocked = selected <= state.era;
 const names = Object.entries(BUILDINGS).filter(([,b])=>b.era===selected).map(([,b])=>b.name);
 const header = goals.length ? `<div class="era-ring" style="--degrees:${complete*90}deg" aria-label="${complete} trên 4 điều kiện đã đạt"><b>${complete}/4</b></div>` : '';
 const bars = goals.map((g,i) => {
  const left = Math.max(0,g.target-g.value);
  return `<div class="era-goal" style="--ink:${colours[i]}"><div><strong>${g.label}</strong><b>${g.value} / ${g.target}</b></div>
  <div class="dev-track" aria-hidden="true"><i style="width:${100*Math.min(1,g.value/g.target)}%"></i></div>
  <small>${left?'Còn '+left+(g.subject?' kỹ năng':' công trình'):'✓ Đã đủ'}</small></div>`;
 }).join('');
 const nextGoal = goals.find(g=>g.value<g.target);
 const action = selected===state.era+1 && nextGoal ? (nextGoal.subject ?
  `<button class="button primary" data-act="development-study" data-value="${nextGoal.subject}">Luyện kỹ năng ${nextGoal.label} mới</button>` :
  '<button class="button primary" data-act="build">Chọn công trình để xây</button>') : '';
 return `<section class="era-detail" aria-label="Chi tiết thời kỳ"><header>${header}<div><small>${unlocked?'Đã mở':selected===state.era+1?'Mục tiêu kế tiếp':'Mục tiêu về sau'}</small><h3>${ERAS[selected]}</h3></div></header>
  ${goals.length?`<div class="era-goals">${bars}</div><p>Chỉ tính công trình em xây ở làng đầu tiên, trừ lối đi và cầu. Mỗi kỹ năng của từng môn được tính một lần. Đủ cả bốn điều kiện, làng tự chuyển thời kỳ.</p>`:'<p>Hành trình bắt đầu ngay khi em lập làng.</p>'}
  <div class="era-unlocks"><strong>Công trình mở ở thời kỳ này</strong><p>${names.join(' · ')}</p></div>${action}
  ${state.era===ERAS.length-1&&selected===state.era?'<button class="button primary" data-act="world">Khám phá các hành tinh</button>':''}</section>`;
}

export function developmentPanel(state, villageName, selected) {
 const v=activeVillage(state), buildings=Object.values(v.buildings), rates=bonusRates(state);
 const housing=buildings.filter(b=>b.type==='house').reduce((n,b)=>n+capacity(b,state.race),0);
 const max=Math.max(1,...Object.values(rates));
 const stats=[[buildings.length,'Công trình','home'],[housing,'Chỗ ở','people'],[v.service?.runs||0,'Ca đã làm','hammer']];
 return {title:'Phát triển làng',glyph:'flag',style:'wide development',body:`
  <section class="dev-hero"><div><small>${PLANETS[v.planet].name} · ${TERRAINS[v.terrain].name}</small><h3>${villageName}</h3><strong>${icon('flag')} ${ERAS[state.era]}</strong></div><img src="${buildingSrc(landmarks[state.era],state.era)}" alt=""></section>
  <div class="dev-stats">${stats.map(([n,label,glyph])=>`<div>${icon(glyph)}<b>${format(n)}</b><small>${label}</small></div>`).join('')}</div>
  <h3 class="dev-heading">Cây phát triển của làng</h3>${path(state,selected)}${detail(state,selected)}
  <section class="dev-economy"><h3>Thưởng thêm từ công trình</h3><p>Khi làm nhiệm vụ hoặc luyện tập ở ${villageName}, em nhận thêm tài nguyên theo các mức sau.</p>
  ${subjects.map((k,i)=>`<div class="dev-rate" style="--ink:${colours[[0,2,3][i]]}">${icon(SUBJECTS[k].icon)}<strong>${CURRENCIES[k]}</strong><div class="dev-track" aria-hidden="true"><i style="width:${rates[k]/max*100}%"></i></div><b>+${rates[k]}%</b></div>`).join('')}
  <button class="button secondary" data-act="economy">Xem hoạt động kinh tế</button></section>`};
}
