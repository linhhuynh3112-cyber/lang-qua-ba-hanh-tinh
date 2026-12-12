import {PLANETS,activeVillage,buildCount,planetAvailability} from './world.js';
import {survey} from './wildlife.js';
import {changeVillage} from './commons.js';
import {icon} from './icons.js';

const letters={
 earth:{
  name:'Hạt Lá',kind:'butterfly',seal:'leaf',
  clue:'Tớ xòe chiếc quạt xanh trên cành. Gió đến, cả cây cùng vẫy tay.',
  hint:'Tìm thứ mọc trên cành cây.',
  note:'Năm ấy, suối dâng cuốn trôi cả vườn. Gói hạt từ Mặt Trăng đáp xuống mái trường. Mùa sau, chúng mình gửi hạt sang Sao Hỏa.'
 },
 moon:{
  name:'Hạt Sóng',kind:'fish',seal:'waves',
  clue:'Một viên sỏi chạm mặt hồ. Tớ chạy thành từng vòng, càng xa càng rộng.',
  hint:'Nhìn những đường cong trên mặt nước.',
  note:'Đêm vòm kính vỡ, giá lạnh làm héo hết mầm non. Sao Hỏa gửi hạt sang. Mùa sau, chúng mình dành một túi cho Trái Đất.'
 },
 mars:{
  name:'Hạt Nắng',kind:'lizard',seal:'sun',
  clue:'Tớ nhô lên sau đồi đỏ. Bóng em dài lúc sáng, ngắn lại giữa trưa.',
  hint:'Tìm vật tỏa sáng trên bầu trời ban ngày.',
  note:'Bão bụi vùi lấp kho giống. May có hạt từ Trái Đất! Đến vụ gặt, chúng mình gửi chuyến hạt đầu tiên lên Mặt Trăng.'
 }
};
const seals={waves:'Sóng nước',sun:'Mặt trời',leaf:'Chiếc lá'};
const planets=Object.keys(letters);

// The notebook and the original ordered list of seeds are the only checkpoints.
export function openSeed(s,token){
 const [rev,planet,seal,...extra]=token.split('/');
 if(extra.length||planet!==s.active||rev!==String(s.rev))return 'Làng đã đổi. Em hãy đọc lại manh mối.';
 if(s.seedIslands?.includes(planet))return 'Em đã mở ngăn hạt này rồi.';
 if(!activeVillage(s).foundSites?.length)return 'Hãy quan sát một dấu vết ở làng này.';
 const letter=letters[planet];
 if(seal!==letter.seal)return 'Nắp hộp vẫn khép. '+letter.hint;
 return changeVillage(s,rev+'/seed');
}

function sky(active,found,sphere){
 return '<ol class="seed-sky">'+planets.map(p=>{
  const collected=found.includes(p);
  return `<li ${p===active?'aria-current="location"':''}>${sphere(p)}
   <strong>${PLANETS[p].name}</strong><small>${collected?'✓ '+letters[p].name:'Chưa tìm'}</small></li>`;
 }).join('')+'</ol>';
}

function nextVillage(s,found,button){
 const missing=planets.filter(p=>!found.includes(p));
 const routes=missing.map(p=>{
  const name=PLANETS[p].name;
  if(s.worlds[p])return button('seed-travel','Đến '+name,'button primary',p);
  if(!planetAvailability(s,p))return button('settle','Lập làng trên '+name,'button secondary',p);
  return '';
 }).join('');
 const locked=missing.find(p=>planetAvailability(s,p));
 let help='';
 if(locked){
  if(s.era<3)help=button('development','Xem cách mở kỷ nguyên mới','button secondary');
  else if(s.active===s.origin)help=button('world','Tìm làng thứ hai trên bản đồ','button secondary');
  else help=button('build','Xây ở '+PLANETS[s.active].name+' · '+buildCount(activeVillage(s))+'/3','button secondary');
 }
 return `<h3>${found.length===1?'Tiếng ngân từ xa':'Ngăn cuối cùng'}</h3>
 <p>${found.length===1?'Hạt giống ngân lên. Hai ngăn còn lại rung theo. Em sẽ tìm tiếp ở đâu?':
 'Hai đường chỉ vàng trên nắp hộp cùng hướng về '+PLANETS[missing[0]].name+'.'}</p>
 <div class="seed-routes">${routes}</div>
 ${locked?`<p>${planetAvailability(s,locked)}</p>${help}`:''}`;
}

function search(s,button){
 const v=activeVillage(s),sites=survey(v),letter=letters[s.active];
 const site=sites[v.foundSites?.[0]]??sites.find(t=>t.found);
 if(!v.foundSites?.length){
  const index=sites.findIndex(t=>t.kind===letter.kind),target=sites[index];
  return `<h3>Mảnh giấy trong suốt</h3>
  <p>Bà Thu dặn “Cháu áp giấy lên một dấu vết trong làng. Chữ trên giấy sẽ hiện ra.”</p>
  <p><strong>${target.sign} · ${target.label} (${target.x}, ${target.y})</strong><br>${target.clue}</p>
  ${button('survey','Theo dấu trên bản đồ','button primary',index)}
  <p>Chọn <b>Quan sát</b> rồi <b>Đọc manh mối</b>. Dấu nào ở làng này cũng được.</p>`;
 }
 return `<h3>Dấu khắc trên hộp</h3>
 <p>${site?`Bên hình ${site.name.toLowerCase()} ở ${site.label.toLowerCase()} (${site.x}, ${site.y}),`:'Trên trang khảo sát cũ,'} một dòng chữ hiện ra.</p>
 <blockquote>“${letter.clue}”</blockquote>
 <strong>Chạm vào hình khắc đúng để mở ngăn hạt.</strong>
 <div class="seed-seals">${Object.entries(seals).map(([id,label])=>
  button('open-seed',icon(id)+label,'button secondary',[s.rev,s.active,id].join('/'))).join('')}</div>`;
}

export function seedPanel(s,button,sphere){
 const found=s.seedIslands||[],done=found.length===3,local=found.includes(s.active);
 const chapter=done?`<h3>Lời hẹn của ba làng</h3>
 <p>Ba người giữ giống đã cất hạt vào hộp. Ghép ba lá thư lại, em thấy bản đồ những chuyến gửi hạt cứu mùa.</p>
 <blockquote>“Mỗi mùa gặt, hãy để dành một túi hạt cho bạn ở xa.”</blockquote>
 <p>Bà Thu chia hạt cho cả ba làng. Giờ sân chung nào cũng có một chậu hoa ba màu!</p>
 ${button('seed-view','Ra sân ngắm hoa','button primary')}`:
 local?nextVillage(s,found,button):search(s,button);
 const notes=found.map(p=>`<section class="seed-note">
  <h4>${icon(letters[p].seal)} ${letters[p].name} · Thư từ ${PLANETS[p].name}</h4>
  <p>${letters[p].note}</p></section>`);
 // Keep the newly opened letter visible, including the last one at the reveal.
 const latest=local&&found.at(-1)===s.active?notes.pop():'';
 return {title:'Bí mật của ba hạt giống',glyph:'leaf',style:'seed-book',body:`
 ${sky(s.active,found,sphere)}
 <div class="seed-page">
 <small>${PLANETS[s.active].name} · Đã tìm ${found.length}/3 hạt</small>
 ${!found.length?'<p>Bà Thu tìm thấy chiếc hộp có ba ngăn. Trên nắp có khắc tên ba làng. Ai đã giấu hạt giống ở đây?</p>':''}
 ${latest}${chapter}
 ${notes.length?`<details><summary>Đọc lại thư đã mở (${notes.length})</summary>${notes.join('')}</details>`:''}
 ${button('commons','Về Sổ làng','text-button')}</div>`};
}
