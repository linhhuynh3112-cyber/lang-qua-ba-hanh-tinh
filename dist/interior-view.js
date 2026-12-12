import {identity} from './villagers.js';
import {PLANETS,BUILDINGS,activeVillage,key} from './world.js';
import {ornaments} from './plot-plan.js';
import {contribution} from './village-economy.js';
import {rooms,crafts,roomPlot} from './interiors.js';
import {itemArt,roomArt} from './interior-art.js';

export function roomPanel(s,visit,title,button,people=[]){
 const b=roomPlot(s,visit);
 if(!b)return {title:'Công trình đã đổi',body:button('close','Về bản đồ','button primary')};
 const [first,place,request,action,label]=rooms[b.type];
 const {project,step}=visit,steps=crafts[project];
 const current=b.ornament&&b.ornament!=='none'?b.ornament:null;
 const choice=(action,id,name,used=false)=>
  `<button type="button" data-act="${action}" data-value="${id}" ${used?'disabled':''}>${itemArt(id)}<span>${used?'✓ ':''}${name}</span></button>`;
 const members=people.filter(w=>{
  const plot=b.type==='house'?w.home:w.job;
  return plot&&key(plot.x,plot.y)===visit.source;
 });
 const roster=members.map(w=>button('talk-resident',identity(w,activeVillage(s),people).name,'text-button',w.id)).join('');
 let work='';
 if(!steps){
  const options=[first,...Object.keys(crafts).filter(k=>k!==first)];
  work=`<h3>${place}</h3><p>${current?'Muốn đổi đồ ngoài cửa, em hãy làm thử món mới.':request}</p>
   <div class="room-tray" role="group" aria-label="Chọn món để làm">${options.map(k=>choice('room-project',k,ornaments[k])).join('')}</div>
   <small>Vật liệu có sẵn. Làm thử không tốn lượt.</small>`;
 }else if(step<steps.length){
  const order={flowers:[2,0,1],lantern:[1,2,0],flag:[0,2,1]}[project];
  work=`<h3>${ornaments[project]} · Bước ${step+1}/3</h3><p>${steps[step][2]}</p>
   <div class="room-tray" role="group" aria-label="Chọn vật liệu">${order.map(i=>choice('room-piece',steps[i][0],steps[i][1],i<step)).join('')}</div>`;
 }else{
  const same=project===current;
  work=`<h3>${ornaments[project]} đã làm xong!</h3>
   <p>${same?'Ngoài cửa đã có món này. Em có thể thử làm món khác.':
    current?'Món mới sẽ thay '+ornaments[current].toLowerCase()+' ngoài cửa.':'Em có muốn đặt món này ngoài cửa không?'}</p>
   ${same?'':button('room-display',current?'Thay đồ trang trí':'Đặt ngoài cửa','button primary')}`;
 }
 return {title,caption:`${PLANETS[s.active].name} · Ô (${visit.source}) · Cấp ${b.level}`,glyph:BUILDINGS[b.type].icon,style:'interior',
  body:`${roomArt(s.active,b.type,project||current,project?step:3)}
  <div class="room-status">Ngoài cửa · ${current?ornaments[current]:'Chưa trang trí'}</div>
  <section class="room-task">${work}</section>
  <nav>${button('close','Ra ngoài','button secondary')}
  ${project?button('room-reset','Chọn món khác','text-button'):button(action,label,'text-button',action==='field-go'?'garden':'')}</nav>
  ${!project&&roster?`<div class="room-roster"><b>${b.type==='house'?'Sống ở đây':'Làm việc ở đây'}</b>${roster}</div>`:''}
  <small>${contribution(b,s.race)}</small>`};
}
