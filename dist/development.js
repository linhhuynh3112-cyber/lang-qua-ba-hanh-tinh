import {timeline,stageCommunity} from './inventions.js';
import {periods} from './human-history.js';
import {chapters,projectGoals,cargoNames} from './town-projects.js';
import {ERAS, BUILDINGS, PLANETS, TERRAINS, CURRENCIES, activeVillage, capacity} from './world.js';
import {SUBJECTS} from './questions.js';
import {bonusRates} from './reward-bonus.js';
import {eraActivity} from './period-life.js';
import {activityNames,paintActivity} from './resident-life.js';
import {periodSheet,paintResident,residentHeight} from './art.js';
import {landmark} from './epoch-art.js';
import {buildingImage} from './era-buildings.js';
import {icon} from './icons.js';

const subjects = Object.keys(SUBJECTS);
const colours = ['#cf6f30', '#4874c9', '#14866c', '#9865bd'];
const format = n => n.toLocaleString('vi-VN');

export const eraGoals=projectGoals;
function project(state,era){
 const goals=eraGoals(state,era),done=state.era>=era;
 const complete=goals.filter(g=>g.value>=g.target).length;
 const names=Object.values(BUILDINGS).filter(b=>b.era===era).map(b=>b.name);
 const bars=goals.map(g=>{
  const left=Math.max(0,g.target-g.value);
  return `<div class="era-goal" style="--ink:${left?'#bb752b':'#178775'}"><div><strong>${g.label}</strong><b>${g.value} / ${g.target}</b></div>
   <div class="dev-track" aria-hidden="true"><i style="width:${100*Math.min(1,g.value/g.target)}%"></i></div>
   <small>${left?'Còn '+left+(g.subject?' kỹ năng':''):'✓ Đã đủ'}</small></div>`;
 }).join('');
 const next=goals.find(g=>g.value<g.target);
 let action='';
 if(era===state.era+1&&next){
  if(next.subject&&!state.pending)action=`<button class="button primary" data-act="development-study" data-value="${next.subject}">Luyện ${SUBJECTS[next.subject].name}</button>`;
  else if(next.subject||next.lessons)action=study(state);
  else action='<button class="button primary" data-act="economy">Mở sổ dự án</button>';
 }
 return `<section class="era-detail"><header>${done?'':`<div class="era-ring" style="--degrees:${360*complete/goals.length}deg"><b>${complete}/${goals.length}</b></div>`}
  <div><small>${done?'Đã hoàn thành':'Dự án tại làng đầu tiên'}</small><h3>${chapters[era-1].name}</h3></div></header>
  ${done?`<p>Điều kiện khi mở · ${goals.map(g=>g.label+' ('+g.target+')').join(' · ')}</p>`:`<p>${era>state.era+1?'Hoàn thành dự án “'+chapters[era-2].name+'” trước. ':''}Đạt đủ các mục dưới đây để chuyển thời kỳ. Hãy dùng mỗi kỹ năng vào một câu khác.</p><div class="era-goals">${bars}</div>`}
  <div class="era-unlocks"><strong>Mở công trình</strong><p>${names.join(' · ')}</p></div>${action}
  ${done&&era===ERAS.length-1?'<button class="button primary" data-act="world">Khám phá các hành tinh</button>':''}</section>`;
}

function study(s){
 return `<button class="button primary" data-act="learn">${s.pending?'Tiếp tục bài học':'Chọn môn luyện tập'}</button>`;
}
function customAction(state,row,current,until){
 const p=periods[row.period],done=state.history?.done.includes(row.period);
 const benefit=p.bonus==='dispatch'?'thêm 1 suất phân phát nếu có điểm giao có lối đi':'thêm 1 kiện '+cargoNames[p.bonus]+' nếu làng sản xuất mặt hàng này';
 const stock=state.supplies?.[p.input]||0;
 const active=row.period===current.period;
 return `<div class="stage-reward"><strong>${p.activity}</strong>
  <p>Dùng ${p.cost} ${cargoNames[p.input]} · Nhận ${p.gain} ${CURRENCIES[p.reward].toLowerCase()} một lần.</p>
  <p>${row.open&&!active?'Đã qua thời gian thưởng theo ca.':`Sau khi làm xong, mỗi ca ${benefit}.${until?' Áp dụng đến trước '+until+'.':''}`}</p>
  ${!row.open?'':done?'<b>✓ Đã hoàn thành</b>':`<button class="button secondary" data-act="history-celebrate" data-value="${row.period}" ${stock<p.cost?'disabled':''}>Làm ngay · Kho có ${stock} ${cargoNames[p.input]}</button>
    ${stock<p.cost?`<button class="button secondary" data-act="economy">Kiếm thêm ${p.cost-stock} ${cargoNames[p.input]}</button>`:''}`}</div>`;
}
function jump(index,label){
 return `<button type="button" data-act="stage-jump" data-value="${index}">${label}</button>`;
}
export function historyPanel(state,rows=timeline(state)){
 const here=rows.findLastIndex(r=>r.open),total=Object.values(state.counts).reduce((a,b)=>a+b,0);
 const tech=rows.map((row,i)=>{
  if(!row.invention)return '';
  const status=row.open?'✓ Đã có':row.lessons+' bài'+(row.era>state.era?'<br>+ dự án':'');
  return jump(i,`<canvas width="100" height="100" aria-hidden="true" data-mark="${i}"></canvas>
   <strong>${row.invention}</strong><small>${status}</small>`);
 }).join('');
 return `<section class="history-tour"><h3 class="dev-heading">Cây công nghệ</h3>
  <nav class="tech-path" aria-label="Xem điều kiện từng phát minh">${tech}</nav>
  <p>Chọn phát minh để xem cách mở. Khi sang thời kỳ mới, mọi làng vẫn dùng được phát minh cũ.</p>
  <nav class="stage-shortcuts">${jump(here,'Đang ở mốc '+(here+1)+'/12')}${rows[here+1]?jump(here+1,'Xem mốc kế tiếp →'):''}</nav>
  <ol>${rows.map((row,i)=>{
   const {period,era,invention,lessons,open}=row;
   const status=i===here?'Đang ở đây':open?'Đã mở':i===here+1?'Kế tiếp':'Chưa mở';
   const info=stageCommunity(row),base=periods[period];
   const work=role=>activityNames[eraActivity(period,role,row.motif)].replace(/^Đang /,'');
   const prerequisite=invention?`${base.name} · ${lessons} bài tích lũy`:i===0?'Lập làng':`${lessons} bài tích lũy`;
   const inherited=open&&lessons>total;
   const gate=lessons===undefined?project(state,era):inherited?
    '<div class="stage-gate">✓ Giữ mốc đã mở từ bản lưu trước.</div>':
    `<div class="stage-gate">${open?'✓ Đã đạt':'Điều kiện'} · ${prerequisite}
     ${open?'':`<p>${total} / ${lessons} bài · ${total<lessons?'Còn '+(lessons-total)+' bài':'Đã đủ bài'}</p>
     ${state.era<era?jump(rows.findIndex(r=>r.period===period),'Xem dự án '+chapters[era-1].name):total<lessons?study(state):''}`}</div>`;
   const benefit=invention?`<div class="stage-reward"><strong>${invention} · Giữ lâu dài</strong><p>${row.benefit}</p>
     ${open?`<button class="button secondary" data-act="${row.motif==='sail'?'bread-routes':'commons'}">${row.motif==='sail'?'Xem xe bánh':'Đến bếp bánh'}</button>`:''}</div>`:
     customAction(state,row,rows[here],rows.find(r=>r.period>period)?.name);
   return `<li><details data-stage="${i}" ${i===here?'open aria-current="step"':''}>
    <summary><b>${i+1}</b><canvas data-scene="${i}" width="212" height="140" aria-hidden="true"></canvas>
    <span><strong>${row.name}</strong><small>${status}${invention?' · '+invention:''}</small></span></summary>
    <div class="stage-body">${gate}${benefit}
     <p><b>Trong làng</b> · ${row.landmark?row.landmark+'. ':''}Người làm vườn ${work('farmer')}, học trò ${work('pupil')}.</p>
     <p>${info.society} ${info.culture} ${info.economy||''}</p>
     <q>${info.voice}</q>
     <div class="stage-links">
      ${invention?jump(i-1,'Việc chung · '+base.activity):''}
      ${rows[i+1]?jump(i+1,'Tiếp theo · '+rows[i+1].name):''}
     </div></div>
    </details></li>`;
  }).join('')}</ol>
  <p>Hành trình lấy cảm hứng từ nhiều nền văn hóa. Mỗi cộng đồng có thể phát triển theo cách riêng. Chặng liên hành tinh là viễn tưởng.</p></section>`;
}

// Use the village's own building, clothing and work gestures for each miniature.
export function paintStages(root,state){
 const rows=timeline(state),strides=periodSheet(state.race);
 for(const mark of root.querySelectorAll('[data-mark]'))landmark(mark.getContext('2d'),92,94,146,rows[mark.dataset.mark].motif);
 for(const canvas of root.querySelectorAll('[data-scene]')){
  const {period,era,motif}=rows[canvas.dataset.scene];
  const img=buildingImage('plaza',era,period),c=canvas.getContext('2d');
  function draw(){
   if(!canvas.isConnected||!img.naturalWidth)return;
   c.clearRect(0,0,212,140);c.imageSmoothingEnabled=false;
   const h=136*img.naturalHeight/img.naturalWidth;
   c.drawImage(img,3,132-h,136,h);
   landmark(c,71,101,136,motif);
   const pose={id:0,role:'farmer',dx:1,dy:0,time:0,beat:.22,activity:eraActivity(period,'farmer',motif),period,motif};
   paintResident(c,pose,149,131,230,null,strides);
   if(strides.naturalWidth)paintActivity(c,pose,149,131,residentHeight('farmer',230));
  }
  draw();
  for(const image of [img,strides])if(!image.complete)image.addEventListener('load',draw,{once:true});
 }
}

export function developmentPanel(state, villageName) {
 const rows=timeline(state),here=rows.findLastIndex(r=>r.open);
 const v=activeVillage(state), buildings=Object.values(v.buildings), rates=bonusRates(state);
 const housing=buildings.filter(b=>b.type==='house').reduce((n,b)=>n+capacity(b,state.race),0);
 const max=Math.max(1,...Object.values(rates));
 const stats=[[buildings.length,'Công trình','home'],[housing,'Chỗ ở','people'],[v.service?.runs||0,'Ca đã làm','hammer']];
 return {title:'Phát triển làng',glyph:'flag',style:'wide development',body:`
  <section class="dev-hero"><div><small>${PLANETS[v.planet].name} · ${TERRAINS[v.terrain].name}</small><h3>${villageName}</h3><strong>${icon('flag')} ${rows[here].name}</strong></div><canvas width="212" height="140" aria-hidden="true" data-scene="${here}"></canvas></section>
  <div class="dev-stats">${stats.map(([n,label,glyph])=>`<div>${icon(glyph)}<b>${format(n)}</b><small>${label}</small></div>`).join('')}</div>
  ${historyPanel(state,rows)}
  <section class="dev-economy"><h3>Thưởng thêm từ công trình</h3><p>Khi làm nhiệm vụ hoặc luyện tập ở ${villageName}, em nhận thêm tài nguyên theo các mức sau.</p>
  ${subjects.map((k,i)=>`<div class="dev-rate" style="--ink:${colours[[0,2,3][i]]}">${icon(SUBJECTS[k].icon)}<strong>${CURRENCIES[k]}</strong><div class="dev-track" aria-hidden="true"><i style="width:${rates[k]/max*100}%"></i></div><b>+${rates[k]}%</b></div>`).join('')}
  <button class="button secondary" data-act="economy">Xem hoạt động kinh tế</button></section>`};
}
