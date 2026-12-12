import {SUBJECTS} from './questions.js';
import {difficultyFor,intervals,reviewQueue,supportFor} from './skill-reviews.js';
import {icon} from './icons.js';

const levels={standard:'Cơ bản',advanced:'Nâng cao'};
const reasons={retry:'Thử lại',hint:'Đã dùng gợi ý',sample:'Đã xem bài mẫu'};

export function reviewList(s,button,now=Date.now()){
 const {due,later}=reviewQueue(s,now);
 if(!due.length&&!later.length)return '';
 const row=r=>{
  const sub=SUBJECTS[r.subject],level=levels[difficultyFor(s,r.subject,r.id)];
  const when=r.due<=now?'Ôn ngay':'Còn '+Math.ceil((r.due-now)/86400000)+' ngày';
  const detail=[sub.name,reasons[r.support],level].filter(Boolean).join(' · ');
  return button('review-skill',`<span class="review-icon ${r.subject}">${icon(sub.icon)}</span>
   <span><strong>${r.name}</strong><small>${detail}</small></span>
   <b>${when} ${icon('arrow')}</b>`,'review-row',r.subject+'/'+r.id);
 };
 const more=(rows,title)=>rows.length?`<details><summary>${title} (${rows.length})</summary>${rows.map(row).join('')}</details>`:'';
 return `<section class="review-list">
  <h3>${icon('journal')} Lịch ôn của em <small>${due.length?due.length+' bài đến hạn':'Đã ôn đủ hôm nay'}</small></h3>
  ${due.slice(0,2).map(row).join('')}${more(due.slice(2),'Xem thêm bài đến hạn')}${more(later,'Ôn sớm')}
 </section>`;
}

export function reviewFeedback(s,q,button,pinned){
 const {subject,skill}=q;
 const step=s.reviews[skill].step,support=supportFor(s,subject,skill);
 const message=support==='hint'?'Lần sau, em thử tự làm nhé!':
  support?'Em đã tự sửa được rồi!':step>1?'Em tiếp tục làm đúng ngay!':step?'Em đã làm đúng ngay hai lần liền!':'Em đã đúng ngay lần đầu!';
 const level=levels[difficultyFor(s,subject,skill)];
 return `<section class="review-result">
  <strong>${icon('journal')} Ôn lại sau ${intervals[step]} ngày</strong>
  <p>${message}</p>
  ${button('review-skill','Luyện thêm · '+level,pinned?'button primary':'button secondary',subject+'/'+skill)}
  ${button('choose-subject','Xem lịch ôn','text-button')}
 </section>`;
}
