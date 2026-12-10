import {characterAsset} from './art.js';
import {field,plan,bakeryOrder,flowers,chef,descriptions,guestTarget,guestRequest} from './field.js';
const btn=(op,v,txt,primary=false,selected=false)=>`<button type="button" data-act="field-action" data-value="${op}:${v}" class="button ${primary?'primary':'secondary'}${selected?' picked':''}">${txt}</button>`;
const group=html=>'<div class="field-options">'+html+'</div>';
const hint=(op,shown,copy)=>shown?'<p class="field-hint">'+copy+'</p>':btn(op,'','Xin gợi ý');
const frame=(title,body)=>({title,glyph:'journal',style:'field-page wide',body});
function orderedEvidence(items,offset,render){
 return items.map((_,i)=>{const id=(i+offset)%items.length;return render(items[id],id);}).join('');
}
export function kitchen(s){
 const f=field(s),p=plan(s),name=chef(s),total=p.tray+12;
 const note=['Hai mâm giao sau giờ học.','Chiếc trên nắp xửng dành cho người hấp bánh từ sáng.','Tôi đã giao sáu chiếc ở bến.'];
 const props=[['Xửng tre',`Bếp đã hấp ${total} chiếc. Một chiếc nằm riêng trên nắp xửng.`],['Mâm lá',p.tray+' chiếc, còn ở bếp.'],['Mâm hoa','5 chiếc, còn ở bếp.'],['Giấy giao bánh',note.join(' ')]];
 const scene=`<div class="field-stage kitchen"><img class="field-person" alt="${name}" src="${characterAsset('guide-'+s.race+'-0',s.era)}">${f.cake===3?'<span class="stamped-cake" aria-label="Bánh mới in hoa">✿</span>':''}<div class="field-props">${props.map(([n,m],i)=>`<details name="kitchen-evidence"><summary><b aria-hidden="true">${i===1||i===2?'<i class="cake-tray">'+Array.from({length:i===1?p.tray:5},()=>'<i></i>').join('')+'</i>':['♨','','','✉'][i]}</b>${n}</summary><p>${m}</p></details>`).join('')}</div></div>`;
 let work='';
 if(f.cake===0)work='<p>“Hai mâm còn nguyên mà ta đếm mãi vẫn thiếu một chiếc. Cháu xem giúp ta chiếc cuối là của ai nhé!”</p>'+group(btn('cake-path',1,'Đọc giấy giao bánh',true)+btn('cake-path',0,'Kiểm lại hai mâm'));
 if(f.cake===1){
  work=f.path?'<h3>Chiếc bánh trên nắp xửng dành cho ai?</h3><p>Đọc mẩu giấy và chạm vào câu làm bằng chứng.</p>'+group(orderedEvidence(note,s.seed%3,(n,i)=>btn('cake-proof',i,n,false,f.proof===i)))+group(btn('cake-answer','courier','Người giao bánh')+btn('cake-answer','chef',name)+btn('cake-answer','pupil','Bạn học sinh')):`<h3>Còn mấy chiếc dành cho người đứng bếp?</h3><p>${name} giữ phần còn lại sau khi xếp hai mâm và giao bánh. Chạm hai mâm và xửng để xem số bánh. Trong mẻ bánh dưới đây, chạm những chiếc em muốn để riêng cho người đứng bếp.</p><fieldset class="cake-basket"><legend>Chia phần bánh</legend>${Array.from({length:total},(_,i)=>`<label><input type="checkbox" aria-label="Để dành chiếc bánh thứ ${i+1}"><span aria-hidden="true">🥮</span></label>`).join('')}</fieldset>`+btn('cake-check','','Mời bà xem phần bánh',true);
  work+=group(hint('cake-hint',f.attempts[f.path?'note':'count']?.hint,f.path?'Tìm câu có chữ “dành cho”. Ai hấp bánh từ sáng?':`Từ ${total} chiếc, trừ ${p.tray} chiếc mâm lá, 5 chiếc mâm hoa và 6 chiếc đã giao.`)+btn('cake-path',1-f.path,'Đổi cách điều tra'));
 }
 if(f.cake===2)work='<h3>Chiếc cuối dành cho người làm bánh!</h3><p>Hai mâm đã đủ. Phần trên nắp xửng vẫn còn ấm.</p>'+btn('cake-give','','Trao bánh cho '+name,true);
 if(f.cake===3)work='<h3>✿ Khuôn bánh hoa</h3><p>'+name+' ấn khuôn xuống bột, nhấc tay lên. Một bông hoa nhỏ nằm gọn trên chiếc bánh mới. “Mẻ sau ta lại làm cùng nhau nhé!”</p>'+btn('where','garden','Sang vườn gặp Bác Tư',true);
 if(f.cake===3){
  const o=bakeryOrder(s);
  work+=`<details class="bakery-order"><summary>Gói bánh hoa cho ghe chợ · đã giao ${o.batch} mẻ</summary><h3>Phiếu đặt hàng bên bến</h3><p>Ghe cần đúng <b>${o.cakes} bánh hoa</b> trong <b>${o.parcels} gói</b>. Mỗi gói lá nhỏ đựng 2 bánh. Mỗi hộp tre đựng ${o.largeSize} bánh. Em xếp bao nhiêu gói mỗi loại?</p><div class="valves">${['Gói lá nhỏ','Hộp tre'].map((label,i)=>`<label class="valve">${label}<input id="parcel-${i}" type="number" min="0" max="20" inputmode="numeric"></label>`).join('')}</div><p class="parcel-result" role="status"></p>${btn('bakery-check',o.batch,'Giao bánh cho ghe',true)}</details>`;
 }
 if(f.cake===3)work+='<button class="button secondary" data-act="flowerFair">Chuẩn bị ghe bánh đi hội hoa</button>';
 return frame('Chiếc bánh ngồi nhầm mâm',scene+'<article><small>Bếp bánh · '+name+'</small>'+work+'</article>');
}
function gardenScene(f,p,s){
 const lastRoute=f.visits?guestTarget(s,f.visits-1):f.route;
 const applied=f.valves&&f.valves[0]+f.valves[1]<=p.total?f.valves:null;
 const beds=[0,1].map(i=>{
  const flower=flowers[f.beds[i]],need=i?p.b:p.a,actual=nWater(i);
  const label=i?'Luống tím':'Luống vàng';
  const status=actual===need?'Vừa đủ · cây hồi phục':actual>need?'Thừa '+(actual-need)+' lít':'Thiếu '+(need-actual)+' lít';
  return `<div class="plot" style="--bloom:${flower?.[2]||'#88ad67'}"><b>${f.garden===4&&lastRoute===i?'🦋 ':''}${flower?(flower[4]+' ').repeat(4):actual===need?'🌱 🌱':actual>need?'💧 🌿':'⌁ ⌁'}</b><span>${flower?.[0]||label}</span>${!f.garden&&applied?`<small class="water-result">${actual} L · ${status}</small>`:''}</div>`;
 }).join('');
 function nWater(i){return f.garden?(i?p.b:p.a):(applied?.[i]||0);}
 return `<div class="field-stage garden ${f.garden||applied?.some(n=>n>0)?'irrigated':''}"><span class="source">Nguồn · ${p.total} lít</span><div class="channels"><i></i><i></i></div><div class="plots">${beds}</div>${lastRoute!=null?`<div class="tour side-${lastRoute}"><img alt="Khách thăm vườn" src="${characterAsset('guide-human-1',s.era)}">${f.garden===4?'<img alt="" src="'+characterAsset('guide-human-2',s.era)+'">':''}</div>`:''}</div>`;
}
export function garden(s,draft){
 const f=field(s),p=plan(s),n=f.garden;let work;
 if(n===0){
  const values=draft||f.valves||[Math.floor(p.total/2),Math.ceil(p.total/2)];
  const valve=i=>{
   const colour=i?'tím':'vàng',name='Van '+colour;
   const adjust=(direction,symbol,label)=>`<button type="button" class="button secondary" aria-label="${label} một lít ở van ${colour}" data-act="field-action" data-value="adjust:${i}${direction}">${symbol}</button>`;
   return `<div class="valve"><label for="valve-${i}">${name} (lít)</label><span>${adjust('-','−','Bớt')}<input aria-label="${name}" id="valve-${i}" inputmode="numeric" type="number" min="0" max="${p.total}" value="${values[i]}">${adjust('+','+','Thêm')}</span><meter aria-label="Lượng nước dự kiến ở van ${colour}" min="0" max="${p.total}" value="${Number(values[i])||0}"></meter></div>`;
  };
  work=`<h3>Bác Tư mở mương</h3><p>“Nắng lên rồi! Cháu chia hết ${p.total} lít trước khi cây rũ lá nhé.”</p><p class="field-data">Luống vàng cần ${p.a} lít. ${p.variant===1?'Luống tím nhận toàn bộ phần còn lại.':'Luống tím cần '+p.b+' lít.'}</p>`+(p.variant===2?group([p.a,p.a+2].map(a=>btn('preset',a,a+' lít vàng · '+(p.total-a)+' lít tím')).join('')):'')+'<div class="valves">'+valve(0)+valve(1)+'</div><output id="water-budget" aria-live="polite">'+waterBudget(p.total,values.map(v=>v===''?NaN:Number(v)))+'</output>'+group(btn('water-check','','Mở van',true)+hint('garden-hint',f.attempts.water?.hint,'Lấy lượng nước ở nguồn trừ số lít luống vàng cần.'));
 }else if(n===1){
  work='<h3>Bà Thu tìm hạt</h3><p>Nước đã tới cả hai luống. “Mưa làm nhòe tên túi hạt mất rồi. Cháu xem phần còn đọc được nhé!”</p><h4>Nhãn hạt · chọn cụm từ làm bằng chứng</h4>'+group(orderedEvidence(['túi giấy nâu',flowers[p.seed][3],'gieo buổi sáng'],Math.floor(s.seed/3)%3,(x,i)=>btn('seed-proof',i,x,false,f.seedProof===i)))+'<h4>Sổ của bà · đặt túi vào khay phù hợp</h4>'+group(flowers.map((x,i)=>btn('tray',i,x[0]+' · '+x[3])).join(''))+hint('garden-hint',f.attempts.seed?.hint,'So cụm tả cánh hoa trên nhãn với từng dòng trong sổ.');
 }else if(n===2){
  work='<h3>Phối hai luống hoa của em</h3><p>Đã xếp đúng túi '+flowers[p.seed][0]+'. Bà Thu mở cả tủ hạt cho em chọn. Chọn loài để gieo bên '+(f.beds.length?'phải':'trái')+'.</p>'+group(flowers.map((x,i)=>btn('plant',i,x[4]+' '+x[0],false,f.beds.includes(i))).join(''));
 }else if(n===3){
  const line=guestRequest(s).line;
  work='<h3>Vy đón khách</h3><p>“Hoa em trồng đã nở rồi! Nghe xem khách muốn tới đâu rồi chọn biển ở ngã rẽ nhé.”</p>'+group(btn('voice',1,'▶ Nghe khách nói',true)+btn('voice',0.78,'Nghe chậm'))+'<details><summary>Xem lời khách nói</summary><p lang="en">'+line+'</p></details>'+group(f.beds.map((id,i)=>btn('route',i,(i?'↗ Lối phải':'↖ Lối trái')+' · '+flowers[id][0])).join(''))+hint('garden-hint',f.attempts.route?.hint,'Nghe từ chỉ màu ngay trước “flowers”, rồi so với hai khóm em trồng.');
 }else{
  work='<h3>Bướm đã về vườn!</h3><p>Đoàn khách theo lối '+(f.route?'phải':'trái')+' tới khóm '+flowers[f.beds[p.target]][0]+'. Vy đứng lại đếm bướm. Nhật ký đã ghi hai luống của em theo thứ tự từ trái sang phải.</p>'+group(btn('back','','Về làng',true));
 }
 if(n===4){
  const visit=f.visits||0;
  work+=`<details class="town-record"><summary>Vy nhờ em đón thêm khách · đã dẫn ${visit} lượt</summary><p>Nghe vị khách mới, rồi chọn luống để dẫn khách tới.</p>${group(btn('voice',1,'Nghe khách mới',true)+btn('voice',0.78,'Nghe chậm'))}<details><summary>Xem lời khách</summary><p lang="en">${guestRequest(s).line}</p></details>${group(f.beds.map((id,i)=>btn('return-guest',visit+'-'+i,(i?'Luống phải · ':'Luống trái · ')+flowers[id][0])).join(''))}</details>`;
 }
 if(n===4&&f.cake===3)work+='<button class="button secondary" data-act="flowerFair">Ghé gian bánh hội hoa</button>';
 const stage=n===0?0:n<3?1:n===3?2:3;
 const path=['Mở mương','Gieo hoa','Đón khách'].map((label,i)=>`<li class="${i<stage?'done':''}" ${i===stage?'aria-current="step"':''}><b aria-hidden="true">${i<stage?'✓':i+1}</b>${label}</li>`).join('');
 return frame('Khu vườn gọi bướm',gardenScene(f,p,s)+'<ol class="fair-steps garden-steps" aria-label="Hành trình khu vườn">'+path+'</ol><article><small>'+['Chặng 1 · Toán','Chặng 2 · Tiếng Việt','Chặng 2 · Gieo hạt','Chặng 3 · English A1','Nhật ký khu vườn'][n]+'</small>'+work+'</article>');
}
export function fieldReport(s){return Object.entries(field(s).marks).map(([k,v])=>'<p>'+descriptions[k]+' · đúng '+v+'.</p>').join('')||'<p>Hoàn thành một quyết định trong bếp hoặc vườn để ghi nhận kỹ năng.</p>';}

export function waterBudget(total,values){
 if(values.some(n=>!Number.isInteger(n)||n<0))return 'Điền số lít vào cả hai van.';
 const left=total-values[0]-values[1];
 return 'Dự kiến mở van · '+(left<0?'vượt nguồn '+(-left)+' lít':left?'còn '+left+' lít ở nguồn':'dùng vừa hết nước ở nguồn');
}
