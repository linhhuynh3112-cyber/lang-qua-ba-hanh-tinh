import {activeVillage,starter,getBuildName,PLANETS} from './world.js';
import {periodBuildingName,periodIndex} from './human-history.js';
import {buildingSrc} from './era-buildings.js';
import {invitation,kiteDesign,kiteToken,places,ribbons} from './kite.js';
import {paperKite,ribbonColours} from './kite-art.js';

// The meeting place follows the local building, even if a lesson changes the era.
const clues={
 school:['nghe bà kể chuyện trong lều','xem bác thợ dạy đan giỏ','ghi lại số giỏ vào sổ','học bên những cột đá','đọc dòng chữ cô vừa viết trên bảng'],
 garden:['hái những quả chín','gieo hạt trên ruộng','dẫn nước vào ruộng','tưới cây bên con kênh','tưới những luống cây'],
 plaza:['nấu cơm bên đống lửa','cất hạt giống vào kho','xếp ghế trên các bậc thềm cho buổi lễ','tập múa trên sân diễn','dọn bữa ở sân chung']
};
function letter(type,period){
 const earlier={school:'hái quả',garden:'nghe kể chuyện',plaza:'tưới cây'};
 return 'Tớ đã '+earlier[type]+' xong rồi. Giờ tớ đang '+clues[type][Math.min(4,period)]+'. Hẹn gặp nhau ở đây nhé!';
}

export function kitePanel(s,button){
 const v=activeVillage(s),k=v.kite,step=k?.step??0;
 const {site,place,cut,length,bows,design}=invitation(v);
 const token=kiteToken(s);
 const choose=(label,value)=>button('kite-choose',label,'button secondary',token+'/'+value);
 const help=text=>'<details><summary>Gợi ý</summary><p>'+text+'</p></details>';
 const drawing=id=>'<canvas width="144" height="144" aria-hidden="true" data-kite="'+id+'"></canvas>';
 const period=periodIndex(s);
 const name=type=>periodBuildingName(type,period)||getBuildName(type,s.race);
 const address=site?name(place)+' ('+site.x+', '+site.y+')':'';
 const steps=['Điểm hẹn','Thắt nơ','Treo diều'].map((label,i)=>
  `<li class="${i<step?'done':''}" ${i===step?'aria-current="step"':''}><b>${i<step?'✓':i+1}</b>${label}</li>`).join('');
 let task;
 if(!site)task='<p>Làng này thiếu công trình ở điểm hẹn của Vy.</p>';
 else if(step===0){
  task=`<h3>Vy đợi ở đâu?</h3>
   <p>Vy muốn treo một con diều giấy để bạn mới dễ tìm chỗ hẹn. Em dựng cột tre giúp Vy nhé!</p>
   <blockquote>“${letter(place,period)}”</blockquote>
   <div class="kite-places">${places.map(p=>{
    const b=starter(v,p);
    return b?choose(`<img alt="" src="${buildingSrc(p,s.era,period)}">${name(p)}<small>(${b.x}, ${b.y})</small>`,p):'';
   }).join('')}</div>${help('Việc nào đã xong? Tìm việc Vy đang làm sau hai chữ “Giờ tớ”.')}`;
 }else if(step===1){
  task=`<h3>Làm đuôi diều cho Vy</h3>
   <p>Cột tre đã dựng ở <b>${address}</b>. Em có <b>${length} cm</b> ruy băng. Chừa <b>10 cm</b> để buộc diều vào cột. Dùng hết phần còn lại để thắt nơ, mỗi nơ <b>${cut} cm</b>.</p>
   <fieldset><legend>Em thích nơ màu nào?</legend>${ribbons.map((name,i)=>
    `<label><input type="radio" name="ribbon" value="${i}" ${i?'':'checked'}><i style="background:${ribbonColours[i]}"></i>${name}</label>`).join('')}</fieldset>
   <div class="kite-cord" aria-hidden="true"></div>
   <div class="kite-count">${button('kite-count','Bớt','button secondary','-1')}<output aria-live="polite" data-bows="1">1 nơ</output>${button('kite-count','Thêm','button secondary','1')}</div>
   ${button('kite-choose','Buộc nơ vào đuôi diều','button primary',token+'/bows')}
   ${help('Trừ phần buộc cột trước. Với '+(length-10)+' cm còn lại, em chia được mấy đoạn dài '+cut+' cm?')}`;
 }else if(step===2){
  task=`<h3>Chọn diều để bạn nhận ra</h3>
   <p>Em đã buộc ${bows} nơ ${ribbons[k.ribbon]} ở ${address}. Bạn mới sẽ tìm con diều theo lời nhắn này.</p>
   <blockquote lang="en">${kiteDesign(design).message}</blockquote>
   <div class="kite-paper">${[0,1,2,3].map(id=>choose(drawing(id)+kiteDesign(id).name,id)).join('')}</div>
   ${help('Tìm màu trước “kite”, rồi tìm hình sau “with a”. “Star” là ngôi sao, còn “heart” là trái tim.')}`;
 }else{
  task=`<div class="kite-finish">${drawing(design)}<h3>Bạn đã tìm thấy Vy!</h3>
   <p>“Từ xa tớ đã nhìn thấy diều ${kiteDesign(design).description} rồi. Tớ còn đếm được ${bows} nơ ${ribbons[k.ribbon]} nữa!”</p></div>
   <p><b>${address}</b> · ${length} cm vừa đủ cho ${bows} nơ dài ${cut} cm và 10 cm buộc cột.</p>`;
 }
 const map=k?button('kite-view',['','Xem cột tre','Xem đuôi diều','Ngắm diều trên bản đồ'][step],step===3?'button primary':'button secondary'):'';
 return {title:'Diều đón bạn',glyph:'flag',style:'kite-page',caption:PLANETS[s.active].name+' · '+['Tiếng Việt','Toán','Tiếng Anh','Đã đón bạn'][step],
  body:`<ol class="fair-steps">${steps}</ol><section class="kite-work">${task}${map}${button('quest','Về nhiệm vụ','text-button')}</section>`};
}

export function updateCord(dialog,delta=0){
 const out=dialog.querySelector('[data-bows]');
 if(!out)return;
 const n=Math.max(1,Math.min(8,Number(out.dataset.bows)+delta));
 out.dataset.bows=n;out.textContent=n+' nơ';
 const cord=dialog.querySelector('.kite-cord');
 cord.style.setProperty('--ribbon',ribbonColours[dialog.querySelector('[name=ribbon]:checked').value]);
 cord.innerHTML='<i></i>'.repeat(n);
 for(const b of dialog.querySelectorAll('[data-act=kite-count]'))b.disabled=n+Number(b.dataset.value)<1||n+Number(b.dataset.value)>8;
}
export function paintKitePanel(dialog){
 updateCord(dialog);
 for(const canvas of dialog.querySelectorAll('canvas[data-kite]')){
  paperKite(canvas.getContext('2d'),72,72,66,Number(canvas.dataset.kite));
 }
}
