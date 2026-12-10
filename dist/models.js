// Manipulatives illustrate the original prompt. They never set or grade an answer.
export function mathModel(q,value){
 const numbers=q.modelNumbers??Array.from(q.prompt.matchAll(/\d+/g),m=>Number(m[0]));
 const [a,b]=numbers;
 if(!a||!b)return '';
 if(q.skill==='m-sum-diff'){
  const first=value??Math.ceil(a/2),second=a-first;
  return `<div class="math-model"><strong>Chia thử ${a} đồ vật</strong><div class="split-bars"><i style="width:${first/a*100}%">${first}</i><b>${second}</b></div>
   <label>Chuyển đồ giữa hai tổ <input type="range" data-model="split" min="${Math.ceil(a/2)}" max="${a}" value="${first}" aria-label="Số đồ ở tổ Một"></label><output>Hai tổ chênh nhau ${first-second} đồ vật.</output></div>`;
 }
 if(['m-area','m-perimeter'].includes(q.skill)){
  const perimeter=q.skill==='m-perimeter',s=Math.min(115/a,76/b);
  return `<div class="math-model geometry"><div class="rect-grid" style="width:${a*s}px;height:${b*s}px;background-size:${s}px ${s}px"><span>${a} m</span><b>${b} m</b></div><p>${perimeter?'Dò ngón tay quanh bốn cạnh của mảnh đất.':'Mỗi ô vuông trong hình có diện tích 1 m².'}</p></div>`;
 }
 if(q.skill==='m-fraction-read'&&a<45){
  const filled=value??0;
  return `<div class="math-model"><strong>Tô thử các phần của mảnh vườn</strong><div class="fraction-garden" style="--parts:${a}">${Array.from({length:a},(_,i)=>`<i class="${i<filled?'painted':''}"></i>`).join('')}</div><label>Số phần tô màu <input type="range" data-model="parts" min="0" max="${a}" value="${filled}"></label><output>Đã tô ${filled} trong ${a} phần bằng nhau.</output></div>`;
 }
 return '';
}
