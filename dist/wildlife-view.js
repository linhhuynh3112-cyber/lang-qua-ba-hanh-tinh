import {PLANETS,TERRAINS} from './world.js';
import {survey,behaviour} from './wildlife.js';

const colours={fish:'#a0e2ec',butterfly:'#d4eaa1',lizard:'#f5cf8d'};
export function notebook(v,button){
 const sites=survey(v),count=sites.filter(t=>t.found).length;
 return {title:'Sổ tay thiên nhiên',glyph:'leaf',style:'nature',body:`
 <header class="dev-hero"><div><small>${PLANETS[v.planet].name} · ${TERRAINS[v.terrain].name}</small>
 <h3>${count===3?'Đã tìm đủ dấu!':'Ai vừa đi qua?'}</h3><strong>Đã khảo sát ${count}/3 địa điểm</strong></div>
 <img src="./assets/${{earth:'bamboo',moon:'lunar-basalt',mars:'mars-mesa'}[v.planet]}.webp" alt=""></header>
 ${sites.map((t,i)=>`<article><canvas width="144" height="144" aria-hidden="true"></canvas><div>
 <small>${t.label} · (${t.x}, ${t.y})</small><h3>${t.found?'✓ '+t.name:t.sign}</h3>
 <p>${t.found?t.role:t.clue}</p>
 ${button('survey',t.found?'Quay lại '+t.label.toLowerCase():'Tìm dấu ở '+t.label.toLowerCase(),'button '+(t.found?'secondary':'primary'),i)}
 </div></article>`).join('')}
 ${button('commons','Về Sổ làng','text-button')}`};
}

export function watchCard(site,button,round,canReadSeed){
 return `<section class="build-inspector wildlife" aria-label="Quan sát thiên nhiên">
 <header><div><small>${site.label} · (${site.x}, ${site.y})</small><h2>${site.found?site.name:'Dấu vết lạ'}</h2></div>
 ${round('cancel-build','close','Dừng quan sát')}</header>
 <p>${site.found?site.role:site.clue}</p>
 ${site.found?`<p class="animal-note" role="status"></p>
 <label>Xem buổi<select id="wild-hour"><option value="">Giờ làng</option><option value="sun">Sáng</option><option value="night">Tối</option></select></label>`:
 '<p class="animal-note">Chạm vào dấu tròn hoặc nhấn Enter để ghi vào sổ.</p>'}
 <div class="wild-actions">${button('nature','Sổ tay','button secondary')}
 ${site.found?button('survey-centre','Về điểm xem','button secondary'):button('observe','Quan sát','button primary')}</div>
 ${site.found&&canReadSeed?button('seeds', 'Đọc manh mối','button primary'):''}</section>`;
}

function oval(c,x,y,w,h,fill,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
function stroke(c,points,ink,width){
 c.beginPath();c.moveTo(...points[0]);
 for(const p of points.slice(1))c.lineTo(...p);
 c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}
const ink='#273e40',cream='#fff6d7';
function trace(c,kind){
 if(kind==='fish'){
  for(const [x,y,r] of [[-9,-8,14],[12,4,10],[-10,15,7]]){
   c.beginPath();c.ellipse(x,y,r,r*.44,0,0,Math.PI*2);c.lineWidth=2.7;c.strokeStyle='#216380';c.stroke();
   oval(c,x,y-3,2.6,2.6,cream);
  }
 }else if(kind==='butterfly'){
  oval(c,-5,6,19,9,'#347852',-.62);stroke(c,[[-20,16],[5,0]],'#9bd770',2);
  for(const [x,y] of [[-14,-11],[0,-16],[14,-9],[19,6],[4,9]]){
   oval(c,x,y,3.8,3.8,'#c4791c');oval(c,x-1,y-1,2.3,2.3,'#ffdf55');
  }
 }else{
  stroke(c,[[-8,22],[-2,14],[1,2],[-3,-7],[4,-21]],'#aa663e',2.5);
  for(const [x,y] of [[-14,7],[12,-2],[-9,-12]]){
   oval(c,x,y,3.6,4,ink);
   for(const dx of [-5,0,5])oval(c,x+dx,y-(dx?5:7),1.5,2,ink);
  }
 }
}

function specimen(c,kind,planet,time,{rest,feeding}){
 const wave=rest?0:Math.sin(time*4);
 const tint=planet==='moon'?'#9b90f0':planet==='mars'?'#e35a39':
  {fish:'#ed6a37',butterfly:'#f1872b',lizard:'#68af41'}[kind];
 if(kind==='butterfly'){
  if(feeding){
   for(let i=0;i<6;i++)oval(c,15+6*Math.cos(i*1.047),15+6*Math.sin(i*1.047),4,4,'#dc426c');
   oval(c,15,15,4,4,'#ffda53');
  }
  c.translate(feeding?-5:0,rest?5:wave*2);c.rotate(feeding?.6:-.23);
  for(const d of [-1,1]){
   c.save();c.scale(d*(rest?.42:.87+wave*.13),1);
   oval(c,10,8,10,12,ink,-.58);oval(c,10,8,7,9,'#ffc857',-.58);
   oval(c,13,-7,10,17,ink,.8);oval(c,12,-6,7,13,tint,.8);
   oval(c,16,-9,3,4,'#ffe683',.6);oval(c,12,10,3,3,ink);oval(c,12,10,1.4,1.4,cream);
   stroke(c,[[0,-7],[5,-16],[8,-17]],ink,1.6);c.restore();
  }
  oval(c,0,3,3,12,ink);oval(c,0,-7,4,4,ink);
  return;
 }
 if(kind==='fish'){
  c.translate(0,rest?7:wave*2);
  oval(c,-17,-4,6,11,tint,-.68+wave*.14);oval(c,-17,5,6,10,tint,.68+wave*.14);
  oval(c,0,-9,9,5,tint,.3);oval(c,5,0,18,12,ink);oval(c,5,0,16,10,'#ffdb7c');
  oval(c,6,-3,15,7,tint);oval(c,0,4,6,3,'#db5131',-.48);
  oval(c,17,-17,3,3,cream);oval(c,11,-22,1.7,1.7,cream);
 }else{
  stroke(c,[[-7,3],[-15,8],[-22,4],[-23,-4],[-19,-9+wave]],ink,6);
  stroke(c,[[-7,3],[-15,8],[-22,4],[-23,-4],[-19,-9+wave]],tint,4);
  for(const x of [-7,7])for(const d of [-1,1])
   stroke(c,[[x,1],[x-3,d*10],[x+1,d*15],[x+4,d*14]],ink,3);
  oval(c,0,1,14,9,ink);oval(c,0,1,12,7,tint);oval(c,14,-2,10,9,ink);oval(c,14,-2,8,7,tint);
  for(const x of [-6,0,6])stroke(c,[[x-1,-3],[x+1,2]],'#ffe675',2);
 }
 if(rest)stroke(c,[[12,-2],[15,0],[18,-2]],ink,2);
 else{oval(c,15,-3,4,4,cream);oval(c,16,-3,2.6,2.6,ink);oval(c,17,-4,1,1,'white');}
}

function lens(c,site,planet,scale,time=0,activity={}){
 c.save();c.scale(scale,scale);c.lineCap='round';c.lineJoin='round';
 oval(c,0,0,35,35,ink);oval(c,0,0,33,33,cream);
 oval(c,0,0,30,30,colours[site.kind]);
 if(site.found)specimen(c,site.kind,planet,time,activity);
 else trace(c,site.kind);
 c.restore();
}
export function paintNotebook(dialog,v){
 const sites=survey(v);
 dialog.querySelectorAll('article canvas').forEach((canvas,i)=>{
  const c=canvas.getContext('2d');c.translate(72,72);lens(c,sites[i],v.planet,2);
 });
}

// Use the same elevated map projection for the marker and its pointer target.
export function marker(scene){
 const {x,y}=scene.watch.site,[sx,sy]=scene.worldToScreen(x,y);
 const scale=Math.max(.85,Math.min(1.5,scene.unit()/115));
 return {sx,sy,scale,top:sy-46*scale};
}
export function paintWatch(scene,c,time){
 const w=scene.watch,{sx,sy,scale,top}=marker(scene);
 if(w.weather!==scene.weather.label){
  w.weather=scene.weather.label;
  w.activity=behaviour(scene.v,w.site,scene.weather);
  if(w.site.found)w.note.textContent=w.activity.text;
 }
 c.save();c.translate(sx,sy);
 oval(c,0,0,22*scale,9*scale,'#17343b88');oval(c,0,0,17*scale,6*scale,'#fff4a9');
 oval(c,0,0,12*scale,4*scale,'#236454');
 stroke(c,[[0,0],[0,-18*scale]],ink,6*scale);
 c.translate(0,top-sy);lens(c,w.site,scene.v.planet,scale,scene.reduce?0:time/1000,w.activity);
 c.restore();
}

// Small signs on the open map. Hidden during other map tasks and on built plots.
export function paintTraces(scene,c){
 const hits=[];
 if(scene.zoom<.85||scene.placement||scene.visit||scene.selected||scene.production?.replay)return hits;
 for(const [index,site] of scene.traces.entries()){
  if(scene.v.buildings[site.x+','+site.y])continue;
  const [x,y]=scene.worldToScreen(site.x,site.y);
  if(x<0||x>scene.width||y<0||y>scene.height)continue;
  if(hits.some(p=>Math.hypot(p.x-x,p.y-y)<46))continue;
  hits.push({x,y,index});
  c.save();c.translate(x,y);lens(c,site,scene.v.planet,.53);c.restore();
 }
 return hits;
}
