import {icon} from './icons.js';
import {capacity,activeVillage,PLANETS} from './world.js';
import {availableTurns} from './village-economy.js';

const destinations=[
 ['village','home','Làng em'],['build','hammer','Xây dựng'],['learn','book','Luyện tập'],
 ['quest','journal','Nhiệm vụ'],['world','planet','Bản đồ']
];

export function dock(button){
 return '<nav class="dock" aria-label="Các chức năng chính">'+destinations.map(([act,glyph,label])=>
  button(act,icon(glyph)+'<span>'+label+'</span>','dock-button')).join('')+'</nav>';
}

export function villageMenu(state,name,button){
 const v=activeVillage(state),plots=Object.values(v.buildings);
 const beds=plots.filter(b=>b.type==='house').reduce((sum,b)=>sum+capacity(b,state.race),0);
 const links=[
  ['commons','journal','Sổ làng','Xem kho, mở ca và giao hàng'],
  ['villagers','people','Cư dân','Trò chuyện và theo chân bạn'],
  ['development','flag','Phát triển làng','Tìm điều kiện mở thời kỳ mới'],
  ['coordinates','center','Chọn tọa độ','Tìm một ô trên bản đồ'],
  ['model','expand','Sa bàn 3D','Xoay làng và chọn nơi muốn đến']
 ];
 return {title:'Làng em',glyph:'home',style:'village-menu',body:`
  <div class="village-summary ${v.planet}">
   <small>${PLANETS[v.planet].name}</small><h3>${name}</h3>
   <p>${plots.length} công trình · ${beds} chỗ ở · ${availableTurns(state)} lượt</p>
  </div>
  ${links.map(([action,glyph,label,detail])=>button(action,
   icon(glyph)+'<span><strong>'+label+'</strong><small>'+detail+'</small></span>'+icon('arrow'),'village-link')).join('')}`};
}

// The keyboard can pan the visual viewport without resizing the layout viewport.
export function fitPanels(view=window.visualViewport){
 if(!view)return;
 const root=document.documentElement;
 function update(){
  if(view.scale!==1)return; // Let the browser handle pinch zoom.
  root.style.setProperty('--visual-height',view.height+'px');
  root.style.setProperty('--visual-top',view.offsetTop+'px');
  root.classList.toggle('short-view',view.height<500);
  const field=document.activeElement;
  if(field?.matches('dialog input[inputmode="numeric"]'))field.scrollIntoView({block:'nearest'});
 }
 view.addEventListener('resize',update);
 view.addEventListener('scroll',update);
 update();
}

export function navigateDock(event){
 const item=event.target.closest('.dock-button');
 if(!item||event.altKey||event.ctrlKey||event.metaKey)return;
 const items=[...item.parentElement.children],i=items.indexOf(item);
 const target={Home:0,End:items.length-1,ArrowLeft:(i+items.length-1)%items.length,ArrowRight:(i+1)%items.length}[event.key];
 if(target===undefined)return;
 event.preventDefault();
 items[target].focus();
}

// Keep the second step accessible on keyboards that only offer a Done key.
export function submitField(event){
 if(event.key!=='Enter'||event.isComposing||!event.target.matches('input[inputmode="numeric"]'))return;
 const panel=event.target.closest('dialog');
 const next={
  'coord-x':'#coord-y','coord-y':'[data-act="coordinate-confirm"]',
  'valve-0':'#valve-1','valve-1':'[data-value="water-check:"]',
  'parcel-0':'#parcel-1','parcel-1':'[data-value^="bakery-check:"]',
  'lesson-number':'[data-act="check-answer"]'
 }[event.target.id];
 if(!next||!panel)return;
 event.preventDefault();
 if(event.repeat)return;
 const target=panel.querySelector(next);
 if(target?.matches('input')){target.focus();target.select();}
 else target?.click();
}
