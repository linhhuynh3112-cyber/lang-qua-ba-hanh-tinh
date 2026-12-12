import {historyLimit,practiceReport} from './practice-history.js';
import {SUBJECTS,SKILLS,generate} from './questions.js';
import {reviewQueue} from './skill-reviews.js';
import {stepPrompt} from './guided-step.js';
import {icon} from './icons.js';

const date=new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'});
const time=new Intl.DateTimeFormat('vi-VN',{hour:'2-digit',minute:'2-digit'});
const periods=[[1,'Hôm nay'],[7,'7 ngày qua'],[30,'30 ngày qua']];
const subjects=[['','Tất cả các môn'],...Object.entries(SUBJECTS).map(([id,s])=>[id,s.name])];
const outcomes={first:'Đúng ngay',hint:'Đúng sau gợi ý',retry:'Tự sửa đúng',sample:'Đã xem mẫu'};

function select(id,label,options,value){
 return `<label>${label}<select id="${id}">${options.map(([k,name])=>
  `<option value="${k}"${k===value?' selected':''}>${name}</option>`).join('')}</select></label>`;
}

function nextPractice(s,subject,button,escape,now){
 const {due,later}=reviewQueue(s,now);
 const matches=r=>!subject||r.subject===subject;
 const ready=due.filter(matches);
 const pending=s.pending&&matches(s.pending)&&SKILLS[s.pending.subject].find(k=>k.id===s.pending.skill);
 const skill=pending||ready[0]||later.find(r=>matches(r)&&r.support);
 if(!skill)return '';
 const reason=pending?(s.pending.help==='worked'?'Đang xem bài mẫu':'Đang làm'):
  ready.length?ready.length+' kỹ năng đến hạn ôn':'Có thể ôn sớm';
 const action=pending?button('learn','Mở lại bài','button secondary'):s.pending?
  '<small>Hoàn thành câu đang làm ở môn khác trước khi ôn.</small>':
  button('review-skill','Cùng con ôn bài','button secondary',skill.subject+'/'+skill.id);
 return `<section class="family-step"><small>${reason}</small><h3>${skill.name}</h3>
  <p>Thử hỏi con “${escape(stepPrompt(skill.id))}”</p>${action}</section>`;
}

function questionRow(s,r,escape){
 const q=generate(r.subject,s.seed,r.serial,r.level,r.skill,r.advanced?'advanced':'standard');
 const label=r.status==='open'?(s.pending?.serial===r.serial?'Đang làm':'Chưa hoàn thành'):
  r.status==='sample'?outcomes.sample:r.hint?outcomes.hint:r.retried?outcomes.retry:outcomes.first;
 const detail=[r.retried&&(r.hint||r.status==='open')&&'Đã thử sai',r.hint&&r.status!=='correct'&&'Đã mở gợi ý'].filter(Boolean);
 return `<li><small>${date.format(r.at)} · ${time.format(r.at)} · ${SUBJECTS[r.subject].name} · ${r.advanced?'Nâng cao':'Cơ bản'}</small>
  <strong>${r.name}</strong>${q.passage?'<p>'+escape(q.passage)+'</p>':''}<p>${escape(q.prompt)}</p>
  <b>${label}</b>${detail.length?' · '+detail.join(' · '):''}</li>`;
}

export function reportView(s,{days=7,subject=''},button,escape,now=new Date()){
 const data=practiceReport(s,days,subject,now);
 const {first,retry,guided,hints,correct,open,sample,breakdown,rows}=data;
 const range=(days===1?'':date.format(data.start)+' – ')+date.format(now);
 const metric=(n,label)=>`<span><b>${n}</b>${label}</span>`;
 const filter=select('report-days','Thời gian',periods,days)+select('report-subject','Môn học',subjects,subject);
 const total=rows.length?`<div class="family-total">
  <strong>${correct} câu đúng</strong><div class="family-metrics">
   ${metric(first,'Đúng ngay')}${metric(retry,'Tự sửa đúng')}${metric(guided,'Sau gợi ý')}
  </div>
  <p>${sample} câu xem mẫu · ${open} câu chưa xong</p></div>
  <p>Con đã mở gợi ý ở <strong>${hints} câu</strong>, tính cả câu xem mẫu và câu chưa xong.</p>`:
  '<p>Chưa ghi nhận câu nào trong khoảng này. Nhật ký bắt đầu khi con trả lời hoặc mở gợi ý trong Luyện tập.</p>';
 const skills=breakdown.map(r=>`<li><strong>${icon(SUBJECTS[r.subject].icon)} ${r.name}</strong>
  <p>${SUBJECTS[r.subject].name} · ${r.correct} câu đúng</p>
  <small>${[[r.first,'đúng ngay'],[r.retry,'tự sửa đúng'],[r.guided,'đúng sau gợi ý'],[r.sample,'xem mẫu'],[r.open,'chưa xong']].filter(([n])=>n).map(([n,l])=>n+' '+l).join(' · ')}</small></li>`).join('');
 return `<section class="family-report">
  <div class="family-filter">${filter}</div>
  <small class="family-range">${SUBJECTS[subject]?.name||'Cả ba môn'} · ${range}</small>
  <div role="status">${total}</div>
  ${nextPractice(s,subject,button,escape,now)}
  ${rows.length?`<details><summary>Kết quả theo kỹ năng (${breakdown.length})</summary><ul>${skills}</ul></details>
  <details class="family-journal"><summary>Nhật ký từng câu (${rows.length})</summary><ol>${rows.map(r=>questionRow(s,r,escape)).join('')}</ol></details>`:''}
  <small>Chỉ tính phần Luyện tập. Mỗi câu ghi một lần theo ngày cập nhật kết quả trên máy. Tự sửa đúng là sửa sau khi thử sai mà không mở gợi ý.</small>
  <small>${s.historyTrimmed?'Đã lược bớt câu cũ. ':''}Bản lưu giữ tối đa ${historyLimit} câu gần nhất của cả ba môn. Dữ liệu cũ chỉ có kết quả cuối theo kỹ năng.</small>
  ${rows.length?`<label class="family-print"><input type="checkbox" ${rows.length<=20?'checked':''}> In kèm nhật ký ${rows.length} câu</label>`:''}
  ${button('report-print','In hoặc lưu PDF','button secondary')}
 </section>`;
}

export function lastResults(s){
 const lines=Object.entries(SKILLS).flatMap(([k,list])=>list.filter(t=>s.practiceLog?.[t.id]?.subject===k)
  .map(t=>`<li>${SUBJECTS[k].name} · ${t.name} · ${outcomes[s.practiceLog[t.id].outcome]}</li>`));
 return lines.length?`<details><summary>Lần gần nhất của từng kỹ năng (${lines.length})</summary><ul>${lines.join('')}</ul></details>`:'';
}

// The modal and map have fixed heights. Print a separate, fully expanded copy.
export function preparePrint(dialog){
 if(!dialog?.open||document.querySelector('.report-paper'))return;
 const report=dialog.querySelector('.family-report');
 if(!report)return;
 const paper=report.cloneNode(true);
 paper.classList.add('report-paper');
 if(!report.querySelector('.family-print input')?.checked)paper.querySelector('.family-journal')?.remove();
 paper.querySelectorAll('.family-filter,.family-print,button').forEach(el=>el.remove());
 paper.querySelectorAll('details').forEach(el=>el.open=true);
 const title=document.createElement('h1');
 title.textContent='Làng Qua Ba Hành Tinh · Báo cáo luyện tập';
 paper.prepend(title);
 document.body.append(paper);
 window.addEventListener('afterprint',()=>paper.remove(),{once:true});
}
