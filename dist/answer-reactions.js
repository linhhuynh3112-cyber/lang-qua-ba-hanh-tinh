// Props are small ink drawings from the mayor’s desk. Keep their silhouettes legible on phones.
const drawings={
 drum:'<path fill="#f2b04d" d="M8 19h32v15c-1 9-30 9-32 0z"/><path d="m9 23 5 12 5-11 5 13 6-13 5 10 4-11" fill="none"/><ellipse cx="24" cy="19" rx="16" ry="6" fill="#fff1cd"/><path d="m5 3 14 11m24-12L29 13" fill="none"/><circle cx="18" cy="13" r="2.5" fill="#d85d43"/><circle cx="30" cy="12" r="2.5" fill="#d85d43"/>',
 lantern:'<path d="M24 2v7m0 28v7m-3-3-1 4m7-4 1 4" fill="none"/><path fill="#de6847" d="M16 10c-13 6-13 21 0 26h16c13-5 13-20 0-26z"/><path fill="#ffca62" d="M19 10c-7 6-7 19 0 26h10c7-7 7-20 0-26z"/><path fill="#81a78b" d="M15 7h18v5H15zm0 27h18v5H15z"/>',
 rocket:'<path fill="#f19b46" d="M20 31c-1 8-8 12-15 12 0-7 4-14 11-16z"/><path fill="#ce604a" d="m22 12-10 2-7 10 12-2m18 4-2 10-10 7 2-12"/><path fill="#f6e5bb" d="M14 25C19 13 30 5 42 5c0 12-8 23-20 29z"/><circle cx="30" cy="16" r="4" fill="#74b9b6"/>',
 chick:'<path d="m20 36-1 6-5 1m16-7 2 6 5 1" fill="none"/><path fill="#ffce5f" d="M7 21c-4 13 7 19 17 18 11 0 17-6 16-16 0-9-8-15-17-12-5 2-8 6-9 12z"/><path fill="#fff0a0" d="M14 26q5 8 12 0"/><path fill="#e99648" d="m39 19 7 4-7 3z"/><path fill="#d95f4c" d="M22 12c-4-7 1-9 5-4 0-8 7-7 6 2z"/><circle cx="34" cy="19" r="1.8" fill="#533626" stroke="none"/>',
 banana:'<path fill="#f5c449" d="m22 12 5-2c2 13 6 20 17 22-7 7-15 2-19-8 0 10-6 16-17 16 4-5 9-12 11-20-5 7-10 7-16 3 8-1 14-5 19-11z"/><path d="m23 11 1-6 4 1-1 6z" fill="#957340"/><path d="m11 36 8-10m10-5 7 10" stroke="#c18c32" fill="none"/>',
 kettle:'<path d="M32 16c16-8 18 11 4 13" fill="none" stroke-width="4"/><path fill="#80b7ab" d="m12 22-9-6 3 11 7 4c3 12 24 11 26-1 2-9-5-14-13-14-7 0-12 1-14 6z"/><path fill="#f6c778" d="M13 17q8-10 19-2l2 3-21 2z"/><circle cx="23" cy="11" r="3" fill="#dd8c4d"/><path d="M18 27q4 4 9 0" fill="none"/>'
};
const cheers=[
 ['drum','Tùng tùng! Cả làng vỗ tay cho em!'],
 ['lantern','Thắp đèn lên! Làng mình có một đáp án sáng choang!'],
 ['rocket','Vút! Đáp án chuẩn tới tận Mặt Trăng!']
];
const jokes=[
 ['chick','Ơ kìa, gà con mổ nhầm ô rồi!'],
 ['banana','Úi! Đáp án vừa giẫm phải vỏ chuối!'],
 ['kettle','Khoan rót trà! Ấm reo sớm mất rồi!']
];
const last={};
export function nextReaction(correct,retried){
 const variants=correct?cheers:jokes;
 const previous=last[correct];
 const i=previous===undefined?Math.floor(Math.random()*variants.length):
  (previous+1+Math.floor(Math.random()*(variants.length-1)))%variants.length;
 last[correct]=i;
 const [prop,line]=variants[i];
 return {prop,line:correct&&retried?'Gỡ được rồi! '+line:line};
}
export function reactionStage(prop,portrait){
 const particles=Array.from({length:7},(_,i)=>'<i style="--n:'+i+'"></i>').join('');
 return '<span class="reaction-stage" aria-hidden="true"><span class="reaction-bits">'+particles+'</span>'+
  '<span class="reaction-mayor">'+portrait+'</span><svg class="reaction-prop prop-'+prop+'" viewBox="0 0 48 48" fill="none" stroke="#62452e" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+drawings[prop]+'</svg></span>';
}
