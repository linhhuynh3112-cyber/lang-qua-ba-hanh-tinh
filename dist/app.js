import {offlinePanel,connectOffline} from './pwa.js';
import {dock,villageMenu,fitPanels,navigateDock,submitField} from './navigation.js';
import {canReplay,report,replayCard} from './production.js';
import {inspect,archive,exclusive,commit,replaceSave,message as storageMessage,stale} from './save-history.js';
import {openSaves,download} from './save-panel.js';
import {preferences} from './preferences.js';
import {periodIndex,periodBuildingName,celebratePeriod} from './human-history.js';
import {trip,cartMove,cartMemory,dishes,loads,tilt} from './cart-journey.js';
import {cartPanel,english,names as cartActivities} from './cart-view.js';
import {friendship} from './resident-memory.js';
import {identity,confidence,neighbourStory,encounter,helpResident,actionKey} from './villagers.js';
import {eraGreeting,eraActivity} from './period-life.js';
import {paintActivity,activityNames} from './resident-life.js';
import {paintResident,residentSheet,residentHeight,periodSheet} from './art.js';
import {chapters,projectGoals,appliedSkill,decorate,sendCargo,pickSpecialty,chooseStall,jointDelivery} from './town-projects.js';
import {projectBoard,walletGap} from './project-board.js';
import {openShift,shiftPlanner} from './shift-planner.js';
import {canSpaceVillage,spaceVillage,starter,checkEra,upgradeRequirement} from './world.js';
import {buildProgress,cropStage,harvestSize,tend,barter} from './village-work.js';
import {calendar,finishFair,shareBread} from './seasonal-fairs.js';
import {seasonPanel} from './season-view.js';
import {fairPanel,fairDecision,fieldJob} from './flower-fair.js';
import {recordDay,weekHistory} from './village-history.js';
import {duoRound,finishDuo} from './lantern-duo.js';
import {developmentPanel,paintStages} from './development.js';

import {trail,unlock} from './lantern-trail.js';
import {bonusRates,rewardQuote} from './reward-bonus.js';
import {startSquareShow,joinEvent} from './life-events.js';
import {campArt} from './camp-art.js';
import {isCamp} from './camp.js';
import {buildingSrc} from './era-buildings.js';
import {characterAsset} from './art.js';
import {contribution,goods,forecast,schoolOrder,practicalOrder,availableTurns} from './village-economy.js';
import {startPlan,previewPlan,applyPlan,ornaments} from './plot-plan.js';
import {enterRoom,roomPlot,crafts,useMaterial,displayProject} from './interiors.js';
import {turnOffset,rgb} from './world-geometry.js';
import {openRoom3D} from './world-room.js';
import {roomPanel} from './interior-view.js';
import {workVisit} from './residents.js';
import {field,plan as fieldPlan,flowers,applyField,chef,guestRequest} from './field.js';
import {kitchen,garden,fieldReport,waterBudget} from './field-view.js';
import {syncFullscreen,toggleFullscreen} from './fullscreen.js';
import {villageSound,channels} from './village-sound.js';
import {themeName} from './village-score.js';
import {teams,rounds,visitingVillage,beginCup,recordCup,standings} from './neighbours.js';
import {guides,guideName,rank,takePath,readyToReturn,finishVisit,itemAt,closet,buy,changeRack,wear} from './adventure.js';
import {garment} from './wardrobe-art.js';
import {skies} from './climate.js';
import {challenge,pieces,joinPieces,words,clean} from './challenges.js';
import {SUBJECTS,SKILLS,SOURCES} from './questions.js';
import {
 PLANETS,TERRAINS,RACES,ERAS,TIERS,BUILDINGS,CURRENCIES,activeVillage,buildCount,studyCount,dailyQuest,questList,
 getBuildName as baseBuildingName,getCost,capacity,upgrades,upgrade,canAfford,key,terrainWater,terrainAt,
 settlementCount,planetAvailability,foundingPrice,found,expand,expansionPrice,newGame,claim
} from './world.js';
import {guidedStep} from './guided-step.js';
import {epoch,community,currentStage,timeline} from './inventions.js';
import {modelPanel,openModel} from './model-view.js';
import {describeDay} from './resident-routines.js';
import {spacePanel,newFlight} from './space-panel.js';
import {fly} from './space-trade.js';
import {breadPanel} from './bread-panel.js';
import {moveBread} from './bread-routes.js';
import {invitation,makeKite} from './kite.js';
import {kitePanel,paintKitePanel,updateCord} from './kite-view.js';
import {seedPanel,openSeed} from './seed-story.js';
import {observe} from './wildlife.js';
import {notebook,paintNotebook,watchCard} from './wildlife-view.js';
import {greeting,household,changeVillage,villageBook} from './commons.js';
import {reviewList,reviewFeedback} from './review-view.js';
import {reportView,lastResults,preparePrint} from './parent-report.js';
import {lessonHelp,encodeSave,STORAGE_KEY,startPractice,questionFrom,answerReward,submitLesson} from './store.js';
import {storyAt,villageStory,workshopPrompt} from './stories.js';
import {mathModel} from './models.js';
import {attachPad} from './scratchpad.js';
import {Scene} from './scene.js';
import {icon} from './icons.js';
import {nextReaction,reactionStage} from './answer-reactions.js';

const app=document.querySelector('#app'),announce=document.querySelector('#announce');
const subjects=Object.keys(SUBJECTS);
const lanternColours=[['Hổ phách','#f8ad46'],['Hồng đào','#ff8b96'],['Xanh ngọc','#71d9c1']];
function colourChoices(){
 return `<fieldset class="lantern-colours"><legend>Màu đèn trong làng</legend>${lanternColours.map(([name,hex],i)=>`<button type="button" data-act="lantern-colour" data-value="${i}" aria-pressed="${scene.lanternColour===hex}" aria-label="${name}" title="${name}" style="--swatch:${hex}"></button>`).join('')}</fieldset>`;
}
const signs={plain:'Đồng bằng',valley:'Thung lũng',plateau:'Cao nguyên',coast:'Ven biển'};
const number=n=>new Intl.NumberFormat('vi-VN').format(n);
const escape=v=>String(v).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s]);
const selected=v=>v?' aria-pressed="true"':' aria-pressed="false"';
const button=(action,text,cls='button',value='')=>`<button type="button" class="${cls}" data-act="${action}" data-value="${escape(value)}">${text}</button>`;
const round=(action,glyph,label,value='')=>`<button type="button" class="round-button" data-act="${action}" data-value="${escape(value)}" aria-label="${label}" title="${label}">${icon(glyph)}</button>`;
const tag=(text,css='')=>`<span class="tag ${css}">${text}</span>`;

let {state,raw:stored,warning}=inspect();
let archiveWarning=false;
function persist(draft,expected){
 const result=commit(draft,expected);
 stored=result.raw;warning=null;
 mirror(draft);
 if(!result.rotated)toast('Đã lưu làng nhưng không giữ được lượt trước.','error');
}
function mirror(draft,opening=false){
 archive(draft,'auto','',opening).then(()=>{archiveWarning=false;}).catch(()=>{
  if(!archiveWarning)toast('Chưa sao lưu được lịch sử. Em hãy tải tệp từ Sổ lưu làng.','error');
  archiveWarning=true;
 });
}
async function replaceWorld(draft){
 if(busy)return;
 const expected=stored;
 busy=true;
 try{
  await exclusive(()=>replaceSave(draft,expected));
  location.reload();
 }catch(e){showError(storageMessage(e));busy=false;}
}
let roomVisit,panelOpener,backToVillage=false;
let disposeViewer;
let scene,mode='',dialog,layer=null,filter='all',plan=null,picked=null;
let learn={subject:'',skill:'',level:0,chosen:'',result:null};
let flight;
let worldForm={planet:'',terrain:'valley'};
let setup={phase:0,planet:'earth',terrain:'valley',race:'woodland',gender:'female'};
let toastTimer;
let neighbourIndex=0,neighbourScene;
const audio=villageSound(()=>{
 if(mode!=='game')return null;
 if(layer==='neighbour')return neighbourScene;
 return !layer||layer==='settings'?scene:null;
},refreshAudio);
const sound=audio.feedback;
let busy=false,visiting=0,previewItem=null;

let trailTokens=[],trailMessage='';
function motion(){
 const reduced=preferences.getItem('lang-motion')==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.documentElement.classList.toggle('low-motion',reduced);if(scene)scene.reduce=reduced;if(neighbourScene)neighbourScene.reduce=reduced;
}
fitPanels();
function objective(){
 return fieldJob(state)?.place||'archive';
}
function travel(where){
 if(where==='archive'||where==='flowerFair'){show(where);return;}
 const spot=where==='cake'?scene.guides.find(g=>g.guide===0):starter(activeVillage(state),'garden');
 if(spot&&layer!=='room'){scene.cx=spot.x;scene.cy=spot.y;scene.zoom=Math.max(scene.zoom,1.5);}
 transact(s=>applyField(s,'where',where),()=>show(where));
}
function valveDraft(){
 try{
  const raw=JSON.parse(sessionStorage.getItem('water-draft'));
  if(raw?.seed===state.seed&&Array.isArray(raw.values)&&raw.values.length===2&&raw.values.every(x=>typeof x==='string'&&/^\d{0,2}$/.test(x)))return raw.values;
 }catch{}
}
function updateWaterBudget(){
 const output=dialog?.querySelector('#water-budget');
 if(!output)return;
 const inputs=[0,1].map(i=>dialog.querySelector('#valve-'+i));
 output.textContent=waterBudget(fieldPlan(state).total,inputs.map(el=>el.valueAsNumber));
 try{sessionStorage.setItem('water-draft',JSON.stringify({seed:state.seed,values:inputs.map(el=>el.value)}));}catch{}
 for(const el of inputs)el.closest('.valve').querySelector('meter').value=el.valueAsNumber||0;
}
app.addEventListener('input',e=>{if(e.target.matches('.valve input'))updateWaterBudget();});
function fieldAction(value){
 const [op,raw]=value.split(':');
 if(op==='back'){close();return;}if(op==='where'){travel(raw);return;}
 if(op==='adjust'||op==='preset'){
  const p=fieldPlan(state),inputs=[0,1].map(i=>dialog.querySelector('#valve-'+i));
  if(op==='preset'){inputs[0].value=raw;inputs[1].value=p.total-Number(raw);}
  else{const input=inputs[Number(raw[0])];input.value=Math.min(p.total,Math.max(0,Number(input.value)+(raw[1]==='+'?1:-1)));}
  updateWaterBudget();return;
 }
 if(op==='voice'){
  if(!audio.canSpeak){toast('Lời nói đang tắt. Em có thể xem lời khách bên cạnh.');return;}
  audio.playClip('./assets/guest-'+guestRequest(state).clip+'.mp3',Number(raw),()=>toast('Em có thể mở lời khách nói bên cạnh.'));return;
 }
 const read=id=>{const value=dialog.querySelector('#'+id)?.value??'';return /^\d{1,2}$/.test(value)?Number(value):null;};
 let action=op,arg=/^\d+$/.test(raw)?Number(raw):raw;
 if(op==='water-check'){action='water';arg=[read('valve-0'),read('valve-1')];if(arg.includes(null)){toast('Điền số lít vào cả hai van.');return;}}
 if(op==='return-guest')arg=raw.split('-').map(Number);
 if(op==='bakery-check'){
  const a=read('parcel-0'),b=read('parcel-1');
  if(a===null||b===null){toast('Điền số gói cho cả hai loại nhé.');return;}
  action='bakery-pack';arg=[Number(raw),a,b];
 }
 if(op==='cake-check'){action='cake-answer';arg=dialog.querySelectorAll('.cake-basket input:checked').length;}
 const previous=field(state);
 transact(s=>applyField(s,action,arg),result=>{
  if(!dialog?.open||!['cake','garden'].includes(layer))return;
  const next=field(state);
  if(op==='bakery-check'){
   if(next.deliveries!==previous.deliveries){renderDialog();dialog.querySelector('.bakery-order').open=true;sound('good');}
   dialog.querySelector('.parcel-result').textContent=result.message;return;
  }
  if(previous.garden!==next.garden||previous.cake!==next.cake){show(layer);sound('good');}
  else {renderDialog();if(op==='return-guest'){const card=dialog.querySelector('.town-record');if(card)card.open=true;}}
  if(result?.message)toast(result.message);
 });
}
function toast(text,type=''){
 const notice=dialog?.open?dialog.querySelector('.panel-toast'):null;
 if(notice){
  notice.className='panel-toast '+type;notice.textContent=text;return;
 }
 announce.textContent=text;
 const el=document.querySelector('.toast');
 if(!el)return;
 el.className='toast visible '+type;el.textContent=text;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3800);
}
async function transact(change,onDone=()=>{}){
 if(busy)return;
 busy=true;
  const expected=stored;
  const perform=()=>{
   const {state:current,raw}=inspect();
   if(raw!==expected)throw Error(stale);
   if(!current||!state||current.seed!==state.seed)throw new Error('Bản lưu đã thay đổi. Em hãy mở lại trò chơi.');
   const draft=structuredClone(current),result=change(draft);
   if(typeof result==='string'&&result)throw new Error(result);
   if(result?.error)throw new Error(result.error);
   if(result?.readOnly)return {result};
   if(result?.correct!==false||result?.cupChanged||result?.attemptSaved){
    checkEra(draft);
    recordDay(current,draft);
    draft.rev=current.rev+1;
    persist(draft,expected);
   }
   const newEra=epoch(draft)!==epoch(state);
   state=draft;syncGame(false);
   return {result,newEra};
  };
  try{
   const {result,newEra}=await exclusive(perform);
   if(result?.receipt){
    scene.receipt=result.receipt;
    scene.startProduction(result.receipt.sites);
   }
   onDone(result);
   if(newEra)toast(`Làng đã bước vào thời kỳ ${epoch(state)}!`,'success');
  }catch(e){showError(storageMessage(e)||'Trò chơi chưa lưu được thay đổi. Em hãy thử lại.');}
  finally{busy=false;}
}
function balance(wallet,compact=false){
 return `<div class="balance ${compact?'compact':''}" aria-label="Kho tài nguyên dùng chung">${subjects.map(k=>`<span class="${k}" title="${CURRENCIES[k]}" aria-label="${CURRENCIES[k]} ${number(wallet[k])}">${icon(SUBJECTS[k].icon)}<span class="balance-label">${CURRENCIES[k]}</span><strong>${number(wallet[k])}</strong></span>`).join('')}</div>`;
}
function price(cost){
 return `<div class="price">${Object.entries(cost).filter(([,n])=>n>0).map(([k,n])=>`<span class="${k}" title="${CURRENCIES[k]}" aria-label="${n} ${CURRENCIES[k]}">${icon(SUBJECTS[k].icon)}${number(n)}</span>`).join('')}</div>`;
}
function sphere(p){return `<span class="sphere ${p}" aria-hidden="true"><i></i></span>`;}
function terrainSketch(t){return `<span class="terrain-sketch ${t}" aria-hidden="true"><i></i><b></b><em></em></span>`;}
function portrait(r,g){
 const col=Object.keys(RACES).indexOf(r);
 return `<span class="portrait painted-portrait" style="background-image:url('${characterAsset('mayors',state?.era??0)}');background-position:${col*20}% ${g==='male'?'100%':'0%'}" aria-hidden="true"></span>`;
}
function terrainChoices(t,act='terrain'){
 return `<div class="terrain-grid">${Object.keys(TERRAINS).map(k=>`<button type="button" class="choice terrain-choice${t===k?' active':''}" data-act="${act}" data-value="${k}"${selected(t===k)}>${terrainSketch(k)}<span>${signs[k]}</span></button>`).join('')}</div>`;
}
function startScreen(action,value){
 mode='setup';
 const p=setup.phase,r=RACES[setup.race],art=PLANETS[setup.planet];
 const steps=p? `<ol class="steps"><li class="${p===1?'current':'done'}">Thế giới</li><li class="${p===2?'current':''}">Thị trưởng</li></ol>`:'';
 const content=p===0?
  `<div class="welcome-content"><span class="crest"><img src="./assets/blocks/hall.webp" alt=""></span><h1>Làng <span>Trạng</span></h1><p>Em làm bài, xây làng và cùng cư dân khám phá ba hành tinh.</p>
   ${button('step','Bắt đầu xây làng','button primary large','1')}${warning?'<p class="save-warning">'+escape(warning)+'</p>':''}
   ${button('saves','Sổ lưu làng · Khôi phục','button secondary')}
   <div class="preview-subjects"><span>${icon('coin')} Toán lớp 4</span><span>${icon('energy')} Tiếng Việt lớp 4</span><span>${icon('flag')} A1 Movers</span></div>${offlinePanel()}</div>`:
  p===1?
   `${steps}<h2>Tạo thế giới</h2><p>Em muốn đặt ngôi làng đầu tiên ở đâu?</p><div class="planet-choices">${Object.entries(PLANETS).map(([k,x])=>`<button type="button" class="choice planet-choice${setup.planet===k?' active':''}" data-act="planet" data-value="${k}"${selected(setup.planet===k)}>${sphere(k)}<span>${x.name}</span></button>`).join('')}</div>
   <h3>Địa hình</h3>${terrainChoices(setup.terrain)}<p class="details">${TERRAINS[setup.terrain].story}</p>
   <div class="actions">${button('step','Quay lại','button secondary','0')}${button('step','Chọn thị trưởng','button primary','2')}</div>`:
   `${steps}<h2>Chọn thị trưởng</h2><p>Chủng tộc của thị trưởng quyết định phong cách xây làng.</p>
   <div class="mayor-card">${portrait(setup.race,setup.gender)}<div><h3>${r.name}</h3><p>${r.style}</p><p class="feature">${r.feature}</p></div></div>
   <div class="race-grid">${Object.entries(RACES).map(([k,x])=>`<button type="button" class="choice race-choice${setup.race===k?' active':''}" data-act="race" data-value="${k}"${selected(setup.race===k)}>${portrait(k,setup.gender)}<span>${x.name}</span></button>`).join('')}</div>
   <div class="gender"><span>Thị trưởng</span><div><button type="button" class="choice${setup.gender==='female'?' active':''}" data-act="gender" data-value="female"${selected(setup.gender==='female')}>Nữ</button><button type="button" class="choice${setup.gender==='male'?' active':''}" data-act="gender" data-value="male"${selected(setup.gender==='male')}>Nam</button></div></div>
   <div class="actions">${button('step','Quay lại','button secondary','1')}${button('start','Tạo làng','button primary')}</div>`;
 app.innerHTML=`<main class="setup-page"><section class="cover ${setup.planet}" aria-label="${art.name} · ${signs[setup.terrain]}"><div class="cover-note">${p?`${sphere(setup.planet)}<div><strong>${art.name}</strong><span>${art.story}</span></div>`:`<div class="village-stamp">${icon('leaf')} Làng Bên Suối</div>`}</div></section><section class="setup-content" aria-label="Thiết lập trò chơi">${content}</section></main><div class="toast" role="status"></div>`;
 offline.refresh();
 if(action){
  const next=action==='step'?app.querySelector('.setup-content h2,.setup-content h1'):[...app.querySelectorAll('button[data-act]')].find(b=>b.dataset.act===action&&b.dataset.value===value);
  if(next?.matches('h1,h2'))next.tabIndex=-1;
  next?.focus({preventScroll:action!=='step'});
 }

}
function enterGame(){
 mode='game';
 app.innerHTML=`<main class="game">
  <canvas id="scene" tabindex="0" aria-label="Bản đồ xây làng. Chụm hoặc tách hai ngón để thu nhỏ hoặc phóng to. Em dùng các phím mũi tên để di chuyển và nhấn Enter để chọn ô giữa. Khi theo dấu, nhấn Enter để quan sát. Nhấn Escape để dừng quan sát hoặc hủy quy hoạch."></canvas>
  ${dock(button)}
  <header class="hud"><div class="village-head"></div><div class="hud-right"><div id="wallet"></div>${round('settings','settings','Cài đặt')}</div><section id="goal" aria-label="Việc cần làm"></section></header>
  <aside id="life-notice" aria-live="polite"></aside>
  <div class="map-actions" aria-label="Điều khiển bản đồ"><span class="map-scale" aria-label="Tỷ lệ bản đồ"></span>
   ${round('zoom-in','plus','Phóng to')}${round('zoom-out','minus','Thu nhỏ')}${round('overview','expand','Đổi góc nhìn làng')}${round('centre','center','Về xóm đầu tiên')}${round('fullscreen','fullscreen','Toàn màn hình')}
  </div>
  <div class="map-panels"><div id="build-callout"></div></div><div id="reveal" aria-live="polite"></div>
  <dialog class="panel" aria-labelledby="panel-title"></dialog>
  <div class="toast" role="status"></div>
 </main>`;
 scene=new Scene(document.querySelector('#scene'),tileClick,preferences.getItem('lang-map-mode'));
 scene.onGraphics=active=>{
  const controls=document.querySelector('.map-actions');
  controls.querySelector('[data-act=turn-world]')?.remove();
  if(active)controls.querySelector('[data-act=overview]').insertAdjacentHTML('afterend',round('turn-world','turn','Xoay làng 3D'));
 };
 scene.onGraphics(!!scene.world);
 scene.talkTo=id=>openResident(id);
 scene.onFollow=p=>{
  const visit=scene.visit;
  if(visit.lastPlan===p.plan&&visit.waiting===p.waiting&&visit.walking===p.walking&&visit.activity===p.activity)return;
  const card=document.querySelector('.route-watch');
  if(!card)return;
  const info=describeDay(p,visit.destination);
  if(!info)return;
  Object.assign(visit,{lastPlan:p.plan,waiting:p.waiting,walking:p.walking,activity:p.activity});
  const lines=[visit.name+' · '+info.place,info.action,info.reason,info.next];
  card.querySelectorAll('[data-day]').forEach((el,i)=>{if(el.textContent!==lines[i])el.textContent=lines[i];});
 };
 scene.onWildlife=()=>show('nature');
 scene.onTrace=inspectTrace;
 scene.onSign=followTrace;
 scene.scaleLabel=document.querySelector('.map-scale');
 scene.lanternColour=lanternColours[Number(preferences.getItem('lang-lantern-'+state.seed))]?.[1]||lanternColours[0][1];
 scene.visitGuide=i=>{visiting=i;if(!i)travel('cake');else show('visit');};
 scene.eventChanged=event=>{
  const notice=document.querySelector('#life-notice');if(!notice)return;
  notice.innerHTML=event?button('join-event',icon('spark')+'<span><strong>'+event.words[0]+'</strong><small>'+event.words[1]+'</small></span>','event-button'):'';
 };
 scene.onManualPan=()=>{if(scene.visit){stopWorkVisit();renderCallout();}};
 scene.openMayor=()=>show('journal');
 scene.openCart=()=>openCart();
 scene.openLetter=()=>{if(!dialog?.open)travel(objective());};
 const canvas=scene.canvas;
 canvas.addEventListener('keydown',e=>{
  const moves={ArrowUp:[-1,-1],ArrowDown:[1,1],ArrowLeft:[-1,1],ArrowRight:[1,-1]};
  if(e.key==='Enter'){
   e.preventDefault();if(scene.watch){inspectTrace();return;}tileClick({x:Math.round(scene.cx),y:Math.round(scene.cy)});return;
  }
  if(e.key==='Escape'||moves[e.key])scene.onManualPan();
  if(moves[e.key]&&plan&&!activeVillage(state).buildings[plan.source]?.starter){
   e.preventDefault();
   const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
   const [dx,dy]=turnOffset(scene.yaw,...delta).map(Math.round);
   const x=(picked?.x??Math.round(scene.cx))+dx,y=(picked?.y??Math.round(scene.cy))+dy;
   scene.cx=x;scene.cy=y;scene.limit();tileClick({x:scene.cx,y:scene.cy});return;
  }
  if(moves[e.key]){e.preventDefault();scene.step(...moves[e.key]);}
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&['q','e'].includes(e.key)){scene.turn(e.key==='q'?-1:1);if(plan)renderCallout();}
  if(e.key==='+'||e.key==='=')scene.changeZoom(1);
  if(e.key==='-')scene.changeZoom(-1);
 });
 document.querySelector('.dock').addEventListener('keydown',navigateDock);
 dialog=document.querySelector('dialog');
 dialog.addEventListener('keydown',submitField);
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  neighbourScene?.dispose();neighbourScene=null;
  disposeViewer?.();disposeViewer=null;
  clearTimeout(fairTimer);audio.stopVoice();
  if(roomVisit){
   roomVisit=null;
   (document.querySelector('#build-callout [data-act="room"]')||scene.canvas).focus({preventScroll:true});
  }
  // Transactions can replace the map control that originally opened the dialog.
  if(document.activeElement===document.body){
   const from=panelOpener?.dataset;
   const replacement=[...app.querySelectorAll('button[data-act]')].find(el=>
    !dialog.contains(el)&&el.dataset.act===from?.act&&el.dataset.value===from?.value);
   (replacement||scene.canvas).focus({preventScroll:true});
  }
  layer=null;scene.paused=false;scene.eventsPaused=false;highlightDock();audio.sync();
 });
 syncGame(true);
 canvas.focus({preventScroll:true});
}
function villageName(v){return v.planet===state.origin?{valley:'Làng Bên Suối',plain:'Làng Đồng Xanh',plateau:'Làng Trên Đồi',coast:'Làng Ven Biển'}[v.terrain]:`Làng ${PLANETS[v.planet].name}`;}
function syncGame(reset){
 if(mode!=='game')return;
 const v=activeVillage(state),race=RACES[state.race];
 const stage=currentStage(state);
 scene.use(v,state.race,reset,state.era,stage.period,stage.motif);motion();scene.fieldwork=field(state);scene.fieldColours=scene.fieldwork.beds.map(i=>flowers[i][2]);
 scene.returnedMail=state.active===state.origin&&Object.values(state.worlds).some(w=>w.cartTrip?.card);
 scene.projectEra=state.active===state.origin?state.era:0;
 scene.mayorLook={gender:state.gender,items:closet(state).worn.filter(id=>id!==null).map(id=>itemAt(state.seed,id))};
 syncFullscreen();
 document.querySelector('.village-head').innerHTML=`<div class="title-tile"><button data-act="journal" class="mayor-open" aria-label="Nhật ký phiêu lưu" title="Nhật ký phiêu lưu">${mayorPortrait()}</button><div><h1>${villageName(v)}</h1><p>${PLANETS[v.planet].name} <span>·</span> ${stage.name}</p><small id="village-weather"></small></div></div>`;
 document.querySelector('#wallet').innerHTML=balance(state.wallet);
 const story=villageStory(state);
 scene.storyIndex=story.index;scene.storyProgress=story.task.progress;scene.storyReady=story.task.done;
 document.querySelector('#goal').innerHTML=`<button class="map-letter" data-act="quest"><img alt="" src="${story.art}"><span><small>${story.task.done?'Phần thưởng đã sẵn sàng':story.who+' gửi lời nhắn'}</small><strong>${story.name}</strong></span>${icon('journal')}</button>`;
 const job=fieldJob(state);
 if(job)document.querySelector('#goal').innerHTML=button('field-go','<img alt="" src="./assets/field-'+job.art+'.webp"><span><small>'+job.who+' đang chờ em</small><strong>'+job.title+'</strong></span>','map-letter',job.place);
 const cart=v.cartTrip;
 if(!cart?.delivered||cart.promise||cart.stage!=='arrived'){
  const goal=cart?.promise?(cart.promise==='basket'?'Mầm đợi bên chiếc giỏ':'Vừng đợi bên bàn ăn'):cart&&cart.stage!=='intro'?'Tiếp tục chuyến xe':'Theo củ cà rốt lăn';
  document.querySelector('#goal').innerHTML=button('cart-open',icon('leaf')+'<span><small>Chuyến xe của Mầm</small><strong>'+goal+'</strong></span>','map-letter');
 }
 const appointment=v.buildings[v.promise];
 if(appointment){
  const goal=appointment.type==='school'?(appointment.level===1?'Mở góc đọc':'Mở lớp thực hành'):'Nâng '+getBuildName(appointment.type,state.race);
  document.querySelector('#goal').innerHTML=button('advice-plot','<span><small>Việc em đã hẹn</small><strong>'+goal+'</strong></span>','map-letter',v.promise);
 }
 document.querySelector('#goal').insertAdjacentHTML('beforeend',button('adviser',icon('people')+' Trợ lý Mây','map-adviser'));
 scene.seedFlowers=state.seedStory===3;
 scene.duoLights=state.active===state.origin&&state.duoWins?duoRound(state.seed,state.duoWins-1).order:null;
 scene.fairColour=state.active===state.origin&&state.flowerFair?.step===3?flowers[field(state).beds[state.flowerFair.bed]][2]:null;scene.festivalSeed=state.seed;scene.festivalLights=state.active===state.origin?(state.puzzleStage||0):0;
 const study=document.querySelector('.dock-button[data-act="learn"]');
 study.classList.toggle('pending',!!state.pending);
 study.setAttribute('aria-label',state.pending?'Luyện tập · Tiếp tục '+SUBJECTS[state.pending.subject].name:'Luyện tập');
 if(reset){
  plan=null;picked=null;scene.watch=null;scene.placement=false;scene.preview=null;
  const promised=v.buildings[v.promise];
  if(promised){scene.cx=promised.x;scene.cy=promised.y;scene.zoom=1.65;picked={x:promised.x,y:promised.y};}
 }
 if(scene.visit?.follow){
  const w=localPeople().find(p=>p.id===scene.visit.walker.id);
  if(w)Object.assign(scene.visit,{walker:w,name:identity(w,activeVillage(state),localPeople()).name,destination:getBuildName(w.job.type,state.race)});else stopWorkVisit();
 }
 if(plan||picked||scene.visit?.follow||scene.watch)renderCallout();
 else document.querySelector('#build-callout').innerHTML='';
}
function highlightDock(){
 document.querySelectorAll('.dock-button').forEach(el=>el.classList.toggle('current',el.dataset.act===layer||(el.dataset.act==='build'&&!!plan)));
}
function show(name){
 if(name!=='room')roomVisit=null;
 if(!dialog.open)panelOpener=document.activeElement;
 backToVillage=layer==='village'&&name!=='village';
 if(scene?.watch)cancelPlan();
 if(name==='economy')shiftChoice={};
 if(scene?.production?.replay)renderCallout();
 if(plan&&name!=='coordinates')cancelPlan();
 if(scene?.visit&&!(name==='resident'&&scene.visit.follow&&scene.visit.walker.id===conversation?.id)){stopWorkVisit();renderCallout();}
 document.querySelector('#reveal')?.replaceChildren();
 layer=name;
 renderDialog();
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('.panel-body').scrollTop=0;
 attachPad(dialog,learn);
 dialog.querySelector('h2')?.focus({preventScroll:true});
 highlightDock();
}
function close(){
 layer=null;if(dialog.open)dialog.close();
 highlightDock();
}
function focusStage(index){
 const item=dialog.querySelector('[data-stage="'+index+'"]');
 if(!item)return;
 item.open=true;
 item.querySelector('summary').focus({preventScroll:true});
 item.scrollIntoView({block:'start'});
}
let fairTimer,fairDraft;
function refreshFair(){
 if(layer!=='seasons'||!dialog.open)return;
 const current=calendar(state);
 if(current.event!==fairDraft.event||current.day!==fairDraft.day){
  const changed=current.event!==fairDraft.event;
  renderDialog();
  if(changed){
   dialog.querySelector('.panel-body').scrollTop=0;
   dialog.querySelector('h2').focus({preventScroll:true});
   toast('Làng vừa sang mùa mới. Các dấu hội của em vẫn còn nguyên.');
  }
 }else scheduleFair(current);
}
function scheduleFair(current){
 clearTimeout(fairTimer);
 fairTimer=setTimeout(refreshFair,Math.max(0,current.refreshAt-Date.now())+20);
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshFair();});
function seasonalView(){
 const current=calendar(state);
 if(fairDraft?.event!==current.event)fairDraft={event:current.event,picks:[]};
 fairDraft.day=current.day;
 scheduleFair(current);
 return seasonPanel(state,button,current,fairDraft);
}
function renderDialog(){
 neighbourScene?.dispose();neighbourScene=null;
 disposeViewer?.();disposeViewer=null;
 audio.stopVoice();
 clearTimeout(fairTimer);
 const focused=document.activeElement;
 const former=dialog.querySelector('.panel-body')?.scrollTop??0;
 const returnKey=focused?.dataset.act?{act:focused.dataset.act,value:focused.dataset.value}:null;
 const views={
  village:()=>villageMenu(state,villageName(activeVillage(state)),button),
  room:()=>roomPanel(state,roomVisit,getBuildName(roomVisit.type,state.race),button,localPeople()),
  model:()=>modelPanel(activeVillage(state),villageName(activeVillage(state)),type=>getBuildName(type,state.race),button,round),
  'shift-report':()=>scene.receipt?report(scene.receipt,activeVillage(state),type=>getBuildName(type,state.race),button):economyPanel(),
  commons:()=>villageBook(state,button),
  space:()=>spacePanel(state,button,sphere,flight),
  seasons:seasonalView,
  kite:()=>kitePanel(state,button),
  seeds:()=>seedPanel(state,button,sphere),
  nature:()=>notebook(activeVillage(state),button),
  'bread-routes':()=>breadPanel(state,button),
  cart:()=>cartPanel(state,cartSelected),
  villagers:residentList,resident:residentPanel,
  development:()=>developmentPanel(state,villageName(activeVillage(state))),flowerFair:()=>fairPanel(state,button),parent:parentPanel,duo:duoPanel,adviser:adviserPanel,trail:trailPanel,economy:economyPanel,cake:()=>kitchen(state),garden:()=>garden(state,valveDraft()),archive:archivePanel,neighbours:scorePanel,neighbour:neighbourPanel,journal:journalPanel,visit:visitPanel,tailor:tailorPanel,build:buildPanel,learn:learningPanel,quest:questPanel,world:worldPanel,settle:settlementPanel,
  settings:settingsPanel,reset:resetPanel,coordinates:coordinatesPanel,about:aboutPanel
 };
 const {title,caption='',glyph='spark',body,footer='',style=''}=views[layer]();
 dialog.className=`panel ${style}`;
 dialog.innerHTML=`<div class="panel-inner"><div class="panel-heading">${backToVillage?round('village','arrow','Quay lại Làng em'):'<span class="panel-icon">'+icon(glyph)+'</span>'}<div><h2 id="panel-title" tabindex="-1">${title}</h2>${caption?`<p>${caption}</p>`:''}</div>${round('close','close','Đóng')}</div><p class="panel-toast" role="status"></p><div class="panel-body">${body}</div>${footer}</div>`;
 scene.paused=true;scene.eventsPaused=true;
 if(layer==='neighbour'){
  const canvas=dialog.querySelector('.visiting-map');
  neighbourScene=new Scene(canvas,()=>{},scene.budget.mode);neighbourScene.guestView=true;
  neighbourScene.use(visitingVillage(state,neighbourIndex),teams[neighbourIndex].race,true,state.era,scene.period,scene.motif);
  neighbourScene.zoom=1;neighbourScene.storyIndex=neighbourIndex*3;
  const turn=dialog.querySelector('[data-act=neighbour-turn]');
  neighbourScene.onGraphics=active=>{turn.hidden=!active;};
  neighbourScene.onGraphics(!!neighbourScene.world);
  canvas.addEventListener('keydown',e=>{
   const moves={ArrowUp:[-1,-1],ArrowDown:[1,1],ArrowLeft:[-1,1],ArrowRight:[1,-1]};
   if(e.key==='q'||e.key==='e')neighbourScene.turn(e.key==='q'?-1:1);
   if(moves[e.key]){e.preventDefault();neighbourScene.step(...moves[e.key]);}
  });
 }else neighbourScene=null;
 audio.sync();
 refreshAudio();
 if(layer==='settings')offline.refresh();
 dialog.querySelector('.panel-body').scrollTop=former;
 if(layer==='room'&&scene.world)disposeViewer=openRoom3D(dialog,roomVisit,roomPlot(state,roomVisit)?.ornament);
 if(layer==='model')disposeViewer=openModel(dialog,activeVillage(state),periodIndex(state),
  picked||{x:scene.cx,y:scene.cy},type=>getBuildName(type,state.race),scene.budget.mode==='eco',goToTile,state.race,scene.fieldColours.map(rgb));
 if(layer==='kite')paintKitePanel(dialog);
 if(layer==='nature')paintNotebook(dialog,activeVillage(state));
 if(layer==='resident')drawPortrait();
 if(layer==='development')paintStages(dialog,state);
 if(dialog.open)attachPad(dialog,learn);
 if(returnKey&&dialog.open){
  const match=[...dialog.querySelectorAll('[data-act]')].find(b=>b.dataset.act===returnKey.act&&b.dataset.value===returnKey.value);
  if(match&&!match.disabled)match.focus({preventScroll:true});
  else if(layer==='learn'){
   const next=dialog.querySelector('.feedback:last-of-type, .answer:not(:disabled), .piece-bank button:not(:disabled), [data-act="check-answer"]:not(:disabled)');
   if(next?.matches('.feedback'))next.tabIndex=-1;
   next?.focus();
  }
 }
}
function getBuildName(type,race){
 return periodBuildingName(type,periodIndex(state))||baseBuildingName(type,race);
}
let cropTimer,shiftChoice={};
let conversation=null;
function visiblePose(w){return scene.residentPoses?.find(p=>p.id===w.id);}
function localPeople(){return scene.walkers.filter(w=>w.id>=0&&identity(w));}
function currentSpeaker(){
 return conversation?.planet===state.active&&localPeople().find(w=>w.id===conversation.id&&key(w.job.x,w.job.y)===conversation.work);
}
function openResident(id,from){
 const w=localPeople().find(person=>person.id===id);
 if(!w)return;
 conversation={planet:state.active,id,from,work:key(w.job.x,w.job.y),topic:'work',reply:''};show('resident');
}
function residentList(){
 const people=localPeople();
 return {title:'Cư dân trong làng',glyph:'people',body:`<div class="folk-list">${people.map(w=>{
  const t=identity(w,activeVillage(state),people),bond=friendship(activeVillage(state),w.id),today=describeDay(visiblePose(w),getBuildName(w.job.type,state.race));
  return `<button class="folk-person" data-act="talk-resident" data-value="${w.id}" style="--trade:${t.colour}"><strong>${t.name}</strong><span>${t.title}</span><small>${today?today.action+' · '+today.place:t.habit}</small><small class="folk-rank">${icon('leaf')}${bond.title}</small></button>`;
 }).join('')||'<p>Hãy nối nhà ở với một công trình để cư dân có thể đến làm việc.</p>'}</div>`};
}
function residentPanel(){
 const w=currentSpeaker();if(!w)return residentList();
 const v=activeVillage(state),people=localPeople(),t=identity(w,v,people),task=encounter(state,w);
 const {topic,reply,from}=conversation;
 const working=topic==='work'&&!reply;
 const memory=cartMemory(trip(state),t.prop);
 const today=describeDay(visiblePose(w),getBuildName(w.job.type,state.race));
 const past=working?greeting(v,w,people,from):'';
 const line=reply||(topic==='history'?community(state).voice:topic==='route'?neighbourStory(state,w):
  topic==='story'?t.story:topic==='secret'&&friendship(v,w.id).close?confidence(w):task.line);
 const supply=state.supplies?.food||0;
 return {title:t.name+' · '+t.title,glyph:'people',body:`<article class="folk-talk" style="--trade:${t.colour}">
  <div class="folk-intro"><canvas width="144" height="144" aria-hidden="true"></canvas><div><strong>${getBuildName(w.job.type,state.race)} · cấp ${w.job.level}</strong>${today?`<p><b>${today.action} · ${today.place}</b><br>${today.reason}</p><small>${today.next}</small>`:''}
  <p>${!today||visiblePose(w)?.historical?eraGreeting(scene.period,w.role,scene.motif):''}${memory?' '+escape(memory):''}</p></div></div>
  <blockquote role="status" tabindex="-1">${past?`<strong>${escape(past)}</strong>`:''}${escape(line)}</blockquote>
  <div class="folk-choices">
  ${working&&task.action?button('help-resident',task.action.label,'button primary',helpToken(w,task.action)):''}
  ${conversation.served&&scene.receipt?button('shift-report','Xem kết quả ca vừa rồi','button secondary'):''}
  ${!working?button('resident-topic','Hôm nay cần gì?','button secondary','work'):''}
  ${working&&supply?button('resident-gift','Tặng 1 giỏ rau (có '+supply+')','button secondary',state.rev+'/gift/'+w.id+'/'+state.active):''}
  </div>
  ${household(state,w,people,button)}
  <div class="actions">
  ${button('resident-follow','Theo chân '+t.name,'button secondary')}
  ${topic!=='story'?button('resident-topic','Kể mình nghe một chuyện','button secondary','story'):''}
  ${topic!=='history'?button('resident-topic','Đời sống thời này ra sao?','text-button','history'):''}
  ${topic!=='route'?button('resident-topic','Hàng của mình đi đâu?','text-button','route'):''}
  ${['seed','ladle','stamp','measure','flag'].includes(t.prop)?button('cart-open','Ghé chuyến xe của Mầm','text-button'):''}
  ${button('resident-work','Xem nơi làm việc','text-button')}${button('villagers','Gặp người khác','text-button')}</div></article>`};
}
function refreshConversation(){
 renderDialog();
 const line=dialog.querySelector('.folk-talk blockquote');
 line?.focus({preventScroll:true});
 line?.scrollIntoView({block:'nearest'});
}
function giveResident(token){
 const person=conversation,w=currentSpeaker();
 if(!w||token!==state.rev+'/gift/'+w.id+'/'+state.active)return renderDialog();
 transact(s=>changeVillage(s,token),()=>{
  if(layer!=='resident'||conversation!==person)return;
  person.reply='Cảm ơn bạn đã tặng tớ một giỏ rau! Tối nay tớ sẽ nấu canh.';
  person.served=false;
  refreshConversation();sound('good');
 });
}
const helpToken=(w,a)=>[state.active,w.id,state.rev,actionKey(a)].join('|');
function drawPortrait(){
 const w=currentSpeaker(),canvas=dialog.querySelector('.folk-talk canvas');
 if(!w||!canvas)return;
 const c=canvas.getContext('2d'),period=scene.period,sheet=residentSheet(state.race,state.era),strides=periodSheet(state.race);
 const pose={id:w.id,role:w.role,time:0,phase:0,period,motif:scene.motif,activity:eraActivity(period,w.role,scene.motif),beat:.25,...visiblePose(w),dx:1,dy:0};
 canvas.setAttribute('aria-label',pose.walking?'Đang đi':activityNames[pose.activity]);
 function paint(){
  if(!canvas.isConnected)return;
  c.clearRect(0,0,144,144);c.imageSmoothingEnabled=false;
  paintResident(c,pose,63,133,227,sheet,strides);
  paintActivity(c,pose,63,133,residentHeight(w.role,227));
 }
 paint();for(const img of [sheet,strides])if(!img.complete)img.addEventListener('load',paint,{once:true});
}
function assistSpeaker(token){
 const w=currentSpeaker();if(!w)return show('villagers');
 const a=encounter(state,w).action;if(!a||helpToken(w,a)!==token)return renderDialog();
 if(a.op==='learn'){show('learn');return;}
 if(a.op==='place'){close();scene.cx=w.job.x;scene.cy=w.job.y;tileClick({x:w.job.x,y:w.job.y});return;}
 const planet=state.active,person=conversation;
 transact(s=>s.active===planet?helpResident(s,w,actionKey(a)):'Em hãy gặp lại cư dân ở làng hiện tại.',r=>{
  if(layer!=='resident'||conversation!==person)return;
  const replies={barter:'Cân vừa khít. Ba giỏ rau đã đổi thành một kiện dụng cụ trong kho!',expedition:'Cờ lên rồi! Mười hai kiện hàng của làng mình đã ghi vào sổ chuyến chung.',practice:'Hai bộ học liệu vừa đóng xong. Em sờ thử xem, gáy sách vẫn còn thơm mùi giấy!',sow:'Tớ cắm que đánh dấu ở đầu luống rồi. Khi lá xòe kín đất, mình ra hái nhé!',harvest:'Giỏ đã ở trong kho. Tối nay bếp chung có rau tươi rồi!',order:'Ba bộ học liệu đã giao tận nơi. Nhìn dấu mực trên ngón tay tớ này!',cargo:'Đã đánh dấu phần mình góp trong sổ dự án. Cảm ơn bạn cùng khuân!',serve:'Xong chuyến rồi! Mình vừa giao '+(r?.sent||0)+' '+goods[identity(w).kind].use+'.'};
  conversation.served=!!r?.receipt;conversation.reply=replies[a.op];refreshConversation();
 });
}
let cartSelected=-1;
function openCart(){cartSelected=-1;show('cart');}
function actOnCart(encoded){
 const [planet,revision,op,value]=encoded.split('|');
 if(op==='place'&&value.startsWith('-1,')){toast('Em chọn một giỏ trước nhé.');return;}
 const before=trip(state);
 transact(s=>cartMove(s,planet,Number(revision),op,value),()=>{
  if(layer!=='cart')return;
  const after=trip(state);
  if(op==='place'||op==='replay')cartSelected=-1;
  if(after.stage!==before.stage||after.task!==before.task)show('cart');else renderDialog();
  if(op==='place'){sound(after.slots.every(Boolean)&&tilt(state,after)===0?'balanced':'basket');}
  else if((op==='push'&&after.steps>before.steps)||op==='piece')sound('good');
  if(!before.delivered&&after.delivered)sound('festival');
 });
}
function economyAction(value,change){
 const [planet,...args]=value.split('/');
 transact(s=>s.active===planet?change(s,...args):'Em hãy mở lại làng.',()=>show('economy'));
}
function economyPanel(){
 clearTimeout(cropTimer);
 const growing=activeVillage(state).crop;
 if(growing&&cropStage(activeVillage(state))<3){
  const delay=20000-Math.max(0,Date.now()-growing.at)%20000;
  cropTimer=setTimeout(()=>{if(dialog?.open&&layer==='economy')renderDialog();},delay+50);
 }
 const f=forecast(state),v=activeVillage(state),r=v.service;
 const stage=currentStage(state),period=stage.period,guide=community(state);
 return {title:'Sinh hoạt & kinh tế',glyph:'market',style:'wide town-economy',body:`
 ${scene.receipt?button('shift-report','Xem lại ca thứ '+scene.receipt.number,'button secondary'):''}
 ${shiftPlanner(state,f,shiftChoice,type=>getBuildName(type,state.race),button)}
 ${f.idle.length?`<details><summary>${f.idle.length} công trình thiếu lối đi</summary><p>${f.idle.map(b=>getBuildName(b.type,state.race)+' ('+b.x+', '+b.y+')').join(' · ')}</p></details>`:''}
 ${r?`<div class="service-results"><strong>Đã phục vụ qua ${r.runs} ca</strong><p>${Object.entries(goods).map(([k,g])=>r.served[k]+' '+g.use).join(' · ')}</p>${button('see-service','Ghé sân chung','button secondary')}</div>`:''}
 ${button('commons','Xem bếp bánh và đơn xay bột','button secondary')}
 <header class="era-banner"><img src="${buildingSrc('school',state.era,period)}" alt=""><div><small>${stage.name}</small><h3>${stage.invention||guide.activity}</h3><p>${stage.benefit||guide.economy}</p></div></header>
 ${projectBoard(state,button)}<section class="shift-status"><h3>Luống rau của làng</h3><p>${['Đất đã xới. Gieo một luống rau để bổ sung thực phẩm cho phiên chợ.','Hạt đang nảy mầm.','Rau non đã lên lá.','Rau đang lớn.','Rau đã đủ lớn. Thu hoạch được '+harvestSize(v)+' giỏ thực phẩm.'][cropStage(v)+1]}</p>${cropStage(v)<0?button('crop','Gieo rau','button primary','sow'):cropStage(v)===3?button('crop','Thu '+harvestSize(v)+' giỏ rau','button primary','harvest'):button('economy','Xem lại luống rau','button secondary')}<small>Một vụ kéo dài một phút. Rau chín chờ em thu hoạch.</small></section>
 <section class="shift-status"><strong>Quầy đổi hàng của cư dân</strong><p>Người làm vườn mang 3 giỏ thực phẩm đến chợ. Người thợ nhận rau và gửi lại 1 kiện dụng cụ.</p>${Object.values(v.buildings).some(b=>b.type==='market')?button('barter','Đổi 3 giỏ lấy 1 kiện','button secondary'):button('build-pick','Xem vị trí xây chợ','button secondary','market')}</section>
 ${v.planet==='earth'&&scene.woodTrail?.length?button('wild-view','Theo dấu hoẵng ở bìa rừng','button secondary'):''}
 <details class="town-record"><summary>Hành trình qua 12 thời kỳ</summary><p>${guide.society} ${guide.culture}</p>${button('development','Xem dòng thời gian và hoạt động','button secondary')}${milestone()}</details>
 <section class="shift-status"><strong>Thưởng học tập của làng</strong><p>${Object.entries(bonusRates(state)).map(([k,n])=>'+'+n+'% '+CURRENCIES[k]).join(' · ')}</p><small>Phần thưởng lẻ được cộng dồn cho lần nhận tiếp theo.</small></section>
 <p>Một ngày trong làng kéo dài 20 phút, mỗi mùa gồm 4 ngày. Ánh sáng và thời tiết tự chuyển dần trong một phút.</p>`};
}
function projectAdvice(){
 const type=activeVillage(state).planned;
 if(!type||!Object.hasOwn(BUILDINGS,type))return null;
 const cost=getCost(type),missing=subjects.filter(k=>cost[k]>state.wallet[k]);
 const name=getBuildName(type,state.race);
 if(!missing.length)return [name+' đã đủ vật liệu. Chọn một ô để xem đường đi trước khi xây.','Đặt '+name,'build-pick',type];
 const k=missing[0];
 return [name+' còn thiếu '+missing.map(k=>(cost[k]-state.wallet[k])+' '+CURRENCIES[k]).join(', ')+'.','Luyện '+SUBJECTS[k].name,'study-subject',k];
}
function buildPanel(){
 const period=periodIndex(state);
 const options=Object.entries(BUILDINGS).filter(([,b])=>filter==='all'||(filter==='ready'?b.era<=state.era:b.role===filter));
 const categories=[['all','Tất cả'],['ready','Đã mở'],['Học tập','Học tập'],['Đi lại','Đi lại'],['Trồng trọt','Trồng trọt']];
 return {title:'Xây dựng',caption:'Em hãy chọn một công trình, sau đó chọn vị trí trên bản đồ.',glyph:'hammer',style:'wide',body:`
  ${projectAdvice()?'<section class="shift-status"><strong>Công trình đã ghim</strong><p>'+projectAdvice()[0]+'</p>'+button(projectAdvice()[2],projectAdvice()[1],'button primary',projectAdvice()[3])+'</section>':''}<div class="shift-link">${button('economy',icon('market')+' Sinh hoạt & kinh tế','button secondary')}</div>
  <div class="filters">${categories.map(([k,v])=>`<button type="button" data-act="filter" data-value="${k}" class="choice filter${filter===k?' active':''}"${selected(filter===k)}>${v}</button>`).join('')}</div>
  <div class="build-grid">${options.map(([k,b])=>{
   const locked=b.era>state.era;const rac=RACES[state.race],special=rac.special===k;
   const card=k==='house'&&['woodland','fairy'].includes(state.race)?'wood-house':k;
   const src=isCamp(k,state.active,state.race,period)?campArt(k).toDataURL():buildingSrc(card,Math.max(state.era,b.era),period);
   const art=`<img alt="" loading="lazy" src="${src}">`;
   return `<button class="build-card${locked?' locked':''}" type="button" data-act="build-pick" data-value="${k}"${locked?' aria-disabled="true"':''}><span class="building-art">${art}</span>
   <strong>${getBuildName(k,state.race)}</strong><span class="card-description">${special?rac.feature:b.description}</span><small class="work-yield">${contribution({type:k,level:1},state.race)}</small>
   ${locked?`<span class="lock-label">${icon('lock')} ${ERAS[b.era]}</span>`:price(getCost(k))}</button>`;}).join('')}</div>`};
}
function stopWorkVisit(){
 if(!scene?.visit)return;
 scene.visit=null;scene.residentId=null;
}
function beginWorkVisit(){
 if(!picked)return;
 const v=activeVillage(state),b=v.buildings[key(picked.x,picked.y)];
 if(!b)return;
 const w=workVisit(v,b,scene.walkers,state.race);
 if(!w){toast(BUILDINGS[b.type].infra?'Chưa có chuyến đi thường ngày qua ô này.':'Chưa có đường đi phù hợp giữa nhà ở và nơi làm việc.');return;}
 const time=scene.clock||0;
 scene.visit={walker:w,start:time,atWork:scene.reduce};
 scene.residentId=120;
 renderCallout();
}
function centreTrace(){
 const w=scene.watch;
 if(!w)return;
 const {x,y}=w.site,offset=scene.tile(x,y).height*.4;
 scene.cx=x-offset;scene.cy=y-offset;scene.zoom=1.65;
 scene.canvas.focus({preventScroll:true});
}
function followTrace(index){
 const site=scene.traces[index];
 if(!site||busy)return;
 close();stopWorkVisit();picked=null;scene.residentId=null;
 scene.watch={site,index};
 renderCallout();centreTrace();
}
function inspectTrace(){
 const w=scene.watch;
 if(!w||busy)return;
 if(w.site.found){show('nature');return;}
 centreTrace();
 const request={planet:state.active,rev:state.rev,index:w.index,x:w.site.x,y:w.site.y};
 transact(s=>observe(s,request),()=>{
  if(scene.watch!==w)return;
  sound('good');announce.textContent='Đã ghi '+w.site.name+' vào sổ tay thiên nhiên.';
  scene.canvas.focus({preventScroll:true});
 });
}
let compactPlot=false;
function renderCallout(){
 if(scene.production?.replay)scene.production=null;
 const el=document.querySelector('#build-callout'),v=activeVillage(state),existing=picked?v.buildings[key(picked.x,picked.y)]:null;
 scene.selected=picked;scene.placement=!!plan;scene.preview=null;
 if(scene.watch){
  const w=scene.watch;
  w.site=scene.traces[w.index];w.weather=null;
  el.innerHTML=watchCard(w.site,button,round,!state.seedIslands?.includes(state.active));
  w.note=el.querySelector('.animal-note');
  if(w.preview&&w.site.found)el.querySelector('select').value=w.preview;
  announce.textContent=w.site.found?w.site.name:w.site.clue+' Nhấn Enter để quan sát.';
  highlightDock();return;
 }
 if(plan){renderPlan(el,v);highlightDock();return;}
 if(scene.visit?.follow){
  const visit=scene.visit;
  visit.lastPlan=null;
  el.innerHTML=`<section class="build-inspector route-watch" aria-label="Theo chân cư dân">
   <header><strong data-day>${visit.name}</strong>${round('visit-stop','close','Dừng theo dõi')}</header>
   <b data-day></b><p data-day></p><small data-day></small>
   <label>Xem buổi<select id="day-preview">${[['','Giờ làng'],['sun','Sáng'],['noon','Trưa'],['sunset','Chiều'],['night','Tối']].map(([id,title])=>`<option value="${id}" ${visit.preview===id?'selected':''}>${title}</option>`).join('')}</select></label>
   </section>`;
  highlightDock();return;
 }
 if(existing){
  const taskAt={garden:'water',school:'shelf',plaza:'portions',market:'order',hall:'order',library:'sign',house:'message'}[existing.type];
  const journey=trip(state);
  const b=BUILDINGS[existing.type],cap=capacity(existing,state.race),available=upgrades(existing);
  el.innerHTML=`<section class="build-inspector"><header><span class="tile-icon ${existing.type}">${icon(b.icon)}</span><div><h2>${getBuildName(existing.type,state.race)}</h2><p>Cấp ${existing.level}${existing.ornament&&existing.ornament!=='none'?' · '+ornaments[existing.ornament]:''}</p></div>${round('cancel-build','close','Đóng chi tiết')}</header>
   ${buildProgress(existing)<1?`<section class="site-clock"><strong>Nhật trình thi công</strong><progress max="100" value="${Math.round(buildProgress(existing)*100)}" data-build-clock="${key(existing.x,existing.y)}"></progress><small>Đang chuẩn bị</small></section>`:''}
   ${!b.infra?button('room','Vào trong','button secondary'):''}
   ${!b.infra?button('plan-edit',existing.starter?'Xoay và trang trí':'Di chuyển, xoay và trang trí','button secondary',key(existing.x,existing.y)):''}
   ${existing.starter&&['school','garden','plaza'].includes(existing.type)?button('kite','Diều đón bạn','button secondary'):''}
   ${journey.delivered&&taskAt?button('cart-work',cartActivities[taskAt],'button secondary',taskAt):''}${journey.delivered&&existing.type==='plaza'&&journey.dish>=0?'<p>Hôm nay bếp nấu '+dishes[journey.dish]+'.</p>':''}
   ${existing.type==='house'&&journey.card?'<p>Bưu thiếp treo trước cửa · '+loads[journey.card]+'</p>':''}
   ${existing.type==='school'&&journey.sign===1?'<p>Biển em viết · Qua nhà mái xanh, rẽ ở cây bàng.</p>':''}
   ${existing.type==='garden'&&existing.starter?button('field-go','Vào khu vườn gọi bướm','button primary','garden'):''}<p>${b.description}</p><p class="work-yield">${contribution(existing,state.race,available)}</p>${scene.visit?`<div class="work-visit"><p id="work-caption" role="status">${scene.visit.atWork?'Đến nơi làm việc':'Cư dân rời nhà đến '+getBuildName(scene.visit.walker.job.type,state.race)+'.'}</p>${button('visit-arrive','Xem lúc đến nơi','button secondary')}${button('visit-stop','Dừng theo dõi','text-button')}</div>`:button('visit-work','Theo chân cư dân','button secondary')}${button('economy','Xem ca làm việc','text-button')}
   ${available?`${price(getCost(existing.type,existing.level+1))}<p>${walletGap(state,getCost(existing.type,existing.level+1))}</p><p>${upgradeRequirement(state,existing)}</p>${existing.type==='garden'?'<p>Sau nâng cấp, mỗi vụ có thể thu '+(existing.level+2)+' giỏ rau.</p>':''}
   ${button('pin-upgrade','Hẹn buổi sau','text-button',key(existing.x,existing.y))}
   ${existing.type==='school'&&existing.level===2?button('upgrade','Lớp trồng trọt','button secondary','food')+button('upgrade','Lớp chế tạo','button secondary','craft'):button('upgrade',existing.type==='school'?'Mở góc đọc':'Nâng lên cấp '+(existing.level+1),'button primary')}`:''}</section>`;
 }else el.innerHTML='';
 if(el.firstElementChild){
  const card=el.firstElementChild;
  card.classList.toggle('compact-plot',compactPlot);
  card.querySelector('header').insertAdjacentHTML('afterend',`<button class="plot-toggle" type="button" data-act="toggle-plot" aria-expanded="${!compactPlot}">${compactPlot?'Xem chi tiết':'Thu gọn bảng'}</button>`);
 }
 highlightDock();
}
function renderPlan(el,v){
 const {type,source,gate,ornament}=plan,old=v.buildings[source],def=BUILDINGS[type];
 const sides=['Dưới phải','Dưới trái','Trên trái','Trên phải'];
 const gates=sides.map((_,i)=>sides[(i+Math.round(scene.yaw/(Math.PI/2)))%4]);
 const draft=previewPlan(state,plan,picked),buy=getCost(type),enough=!!old||canAfford(state.wallet,buy);
 scene.setPlanPreview(draft,old);
 const location=picked?'('+key(picked.x,picked.y)+')':'Chọn ô';
 const action=!old?'Xây tại đây':picked&&source===key(picked.x,picked.y)?'Lưu thay đổi':'Chuyển tới đây';
 const hint=old?.starter?'Giữ vị trí đầu làng':old?'Chạm ô khác để di chuyển':'Xây mới';
 const status=draft.error||(draft.route?.length?'Có đường đi · '+draft.route.length+' ô':'')||
  (def.infra?'Có thể đặt tại đây.':'Chưa có đường đi tới đây.');
 const focus=el.contains(document.activeElement)?document.activeElement.dataset.act:null;
 el.innerHTML=`<section class="build-inspector planner" aria-label="Quy hoạch công trình">
  <header><span class="tile-icon ${type}">${icon(def.icon)}</span>
   <div><h2>${getBuildName(type,state.race)}</h2><p>${hint}</p></div>
   ${old?.starter?'':button('coordinates',location,'plan-coord')}
  </header>
  ${old?'':`<div class="plan-price">${price(buy)}${button('pin-project','Ghim mục tiêu','text-button',type)}</div>`}
  ${def.infra?'':`<div class="plan-row">
    ${type==='plaza'?button('plan-flip','Đổi hướng','plan-turn'):`<label>Xoay lối vào<select id="plan-gate"><option value="">Tự động</option>${gates.map((side,i)=>`<option value="${i}" ${gate===i?'selected':''}>${side}</option>`).join('')}</select></label>`}
    <label>Trang trí<select id="plan-ornament">${Object.entries(ornaments).map(([id,name])=>`<option value="${id}" ${ornament===id?'selected':''}>${name}</option>`).join('')}</select></label>
   </div>`}
  <p class="plan-status ${picked&&draft.error?'blocked':''}" role="status">${enough?status:walletGap(state,buy)}</p>
  <div class="plan-row">${button('cancel-build','Hủy','button secondary')}
   ${enough?`<button type="button" class="button primary" data-act="commit-build" ${draft.error||draft.unchanged?'disabled':''}>${action}</button>`:button('learn','Luyện tập','button primary')}
  </div>
 </section>`;
 if(focus)el.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true});
}
function cancelPlan(){
 scene.watch=null;stopWorkVisit();plan=null;picked=null;renderCallout();scene.canvas.focus({preventScroll:true});
}
function goToTile({x,y}){
 close();scene.cx=x;scene.cy=y;tileClick({x,y});
 (document.querySelector('#build-callout button:not(:disabled)')||scene.canvas).focus({preventScroll:true});
 const t=terrainAt(activeVillage(state),x,y),name=terrainWater(activeVillage(state),x,y)?'mặt nước':t.shore?'ven bờ':'đất';
 if(!plan&&!scene.watch)toast(`Đã chọn ô (${x}, ${y}) · ${name}.`);
}
function tileClick(tile){
 if(tile&&!plan&&!scene.watch&&!scene.visit&&!activeVillage(state).buildings[key(tile.x,tile.y)]){
  const index=scene.traces.findIndex(t=>t.x===tile.x&&t.y===tile.y);
  if(index>=0){followTrace(index);return;}
 }
 scene.watch=null;
 if(plan&&(busy||activeVillage(state).buildings[plan.source]?.starter))return;
 compactPlot=false;
 stopWorkVisit();
 picked=tile;
 renderCallout();
}
function artBand(story,kicker,title,small=false){
 return `<div class="story-art${small?' small':''}" style="--art:url('${story.art}')"><div><span>${kicker}</span><h3>${title}</h3></div></div>`;
}
function storyTrack(story){
 const {progress,n}=story.task;
 return `<div class="story-track" aria-label="${progress} trên ${n} câu đúng"><span class="stamps" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i class="${i<progress?'filled':''}">${icon(i<progress?'check':['spark','leaf','planet'][story.episode])}</i>`).join('')}</span><strong>${progress} / ${n} câu đúng</strong></div>`;
}
function storyCard(story){
 if(story.episode===1&&field(state).garden<4&&!story.task.done)return '<section class="field-hub" style="--field-art:url(./assets/field-garden.webp)"><h3>Khu vườn gọi bướm</h3>'+button('field-go','Gặp người làm vườn','button primary','garden')+'</section>';
 const {task}=story;
 return `<article class="letter">${artBand(story,story.book.title+' · Chặng '+(story.part+1)+' / 3',story.name)}
 <div class="letter-body"><p class="speaker">${story.who} nhắn em</p><p class="dialogue">“${story.line}”</p>
 <div class="letter-footer">${storyTrack(story)}${task.done?button('claim','Hoàn thành và nhận thưởng','button primary',task.id):button('story-start',task.progress?'Tiếp tục giúp '+story.who[0].toLocaleLowerCase('vi')+story.who.slice(1):story.verb,'button primary')}</div></div></article>`;
}
function lanternDigits(value){
 return [...(value||'·')].map(d=>'<b>'+escape(d)+'</b>').join('');
}
function learningPanel(){
 const subject=learn.subject,sub=SUBJECTS[subject],story=villageStory(state);
 if(!sub){
  return {title:'Luyện tập',glyph:'book',style:'wide field-journal study-home',body:`
  <h3 class="journal-subhead">Em muốn luyện môn nào?</h3><div class="study-routes">${subjects.map(k=>{
   const x=SUBJECTS[k];
   return button('study-subject',icon(x.icon)+'<span>'+x.name+'<small>'+x.currency+'</small></span>','study-route '+k,k);
  }).join('')}</div>
  ${reviewList(state,button)}${storyCard(story)}
  ${button('kite','Diều đón bạn · Giúp Vy ở điểm hẹn','button secondary')}`};
 }
 const q=learn.result?.q??questionFrom(state);
 if(!q)return {title:sub.name,body:button('next-question','Mở câu hỏi','button primary')};
 const chapter=storyAt(story.index-story.part+subjects.indexOf(subject)),inStory=story.task.subject===subject;
 const done=learn.result?.correct===true,wrong=learn.result?.correct===false;
 const pending=state.pending;
 if(!done&&pending?.help==='worked'){
  return {title:'Đã học mẫu · '+q.skillName,glyph:sub.icon,body:`<div class="question">
   ${q.passage?'<blockquote>'+escape(q.passage)+'</blockquote>':''}<h3>${escape(q.prompt)}</h3>
   <strong>Lời giải</strong><p>${escape(q.explain)}</p><p>Em hãy vận dụng cách làm vào một câu mới cùng kỹ năng để nhận thưởng.</p>
   ${button('lesson-replace','Làm câu cùng kỹ năng','button primary')}</div>`};
 }
 const earned=done&&inStory&&learn.advanced;
 const claimReady=inStory&&story.task.done;
 const nextLesson=learn.skill?'':button('next-question',claimReady?'Luyện tiếp':'Tiếp tục',claimReady?'button secondary':'button primary');
 let guide='';
 if(done||wrong){
  const {line,prop}=learn.reaction;
  const title=done?'Đúng rồi!':'Chưa đúng, thử lại nhé!';
  const detail=earned?'Đã chuẩn bị thêm một '+chapter.unit+'! ':'';
  guide=`<section class="feedback reaction ${done?'good':'try'}" tabindex="-1" aria-label="${title} ${line}">
   <div class="reaction-strip">${reactionStage(prop,mayorPortrait())}
    <div class="reaction-speech"><small>${title}</small><strong>${line}</strong></div></div>
   <div class="reaction-detail"><p>${escape(detail+(done?q.explain:'Em hãy đọc lại yêu cầu và kiểm tra phần em vừa chọn.'))}</p>${done?price({[subject]:learn.result.amount}):''}</div></section>`;
 }
 if(!done&&pending?.usedHint){
  guide+=`<div class="feedback try" role="status"><strong>Gợi ý</strong><p>${escape(q.hint)}</p></div>`;
 }
 let helpAction=button('hint','Gợi ý miễn phí','button secondary');
 if(!done&&pending?.usedHint){
  helpAction='';
  if(!pending.help)helpAction=button('lesson-step','Cùng làm bước đầu','button secondary');
  if(pending.help==='step'){
   const step=guidedStep(q);
   guide+=`<section class="feedback"><strong>Cùng làm bước đầu</strong><p>${escape(step.prompt)}</p>
    <div class="actions">${step.options.map((v,i)=>button('lesson-try',escape(v),'button secondary',i)).join('')}</div></section>`;
  }
  if(pending.help==='ready'){
   guide+='<p role="status">Em đã làm đúng bước đầu. Giờ em hãy thử lại câu chính.</p>';
   helpAction=button('lesson-solution','Xem lời giải và đổi câu nhận thưởng','text-button');
  }
 }
 const kind=learn.choice?'choice':challenge(q);
 const model=subject==='math'?mathModel(q,learn.modelValue):'';
 const difficulty=q.difficulty??'standard';
 const automatic=!state.difficultyBySubject?.[subject];
 const payout=done?learn.result.amount:rewardQuote(state,subject,answerReward(sub.award,difficulty)).amount;
 const levelPicker=`<label class="skill-control"><span>Mức bài</span><select id="study-difficulty"><option value="adaptive">Tự động</option><option value="standard"${!automatic&&difficulty==='standard'?' selected':''}>Cơ bản</option><option value="advanced"${!automatic&&difficulty==='advanced'?' selected':''}>Nâng cao</option></select></label>`;
 const skills=`<label class="skill-control"><span>Kỹ năng</span><select id="study-skill"><option value="">Luân phiên theo tiến trình</option>${SKILLS[subject].map(s=>`<option value="${s.id}"${s.id===learn.skill?' selected':''}>${escape(s.name)}</option>`).join('')}</select></label>`;
 let passage=q.passage?escape(q.passage):'';
 if(kind==='extract'){
  passage=words(q.passage).map((word,i)=>`<button type="button" class="ink-word${learn.range&&i>=Math.min(...learn.range)&&i<=Math.max(...learn.range)?' marked':''}" data-act="extract" data-value="${i}" ${done?'disabled':''}>${escape(word)}</button>`).join(' ');
 }else if(subject==='vi'&&q.passage){
  passage=q.passage.split(/(\s+)/).map((word,i)=>word.trim()?`<button type="button" class="ink-word${learn.marks?.has(i)?' marked':''}" data-act="mark-word" data-value="${i}" aria-pressed="${learn.marks?.has(i)||false}">${escape(word)}</button>`:word).join('');
 }else if(subject==='en'&&q.passage?.includes('____')){
  passage=passage.replace('____',`<mark class="gap-fill">${escape(learn.chosen||'…')}</mark>`);
 }
 const tools=subject==='math'?button('scratch-toggle',learn.pad?'Gấp giấy nháp':'Mở giấy nháp','text-button'):kind==='extract'?'<strong>Bắt đom đóm tìm manh mối! Chạm từ đầu rồi chạm từ cuối của cụm làm bằng chứng.</strong>':subject==='vi'&&q.passage?'<span class="reading-tip">Chạm vào từ để đánh dấu khi đọc.</span>':
 subject==='en'&&q.passage&&window.speechSynthesis?button('listen','Nghe câu tiếng Anh','text-button'):'';
 let response;
 if(kind==='choice')response=` <div class="answers" role="group" aria-label="Phương án trả lời">${q.options.map((o,i)=>`<button type="button" class="answer${learn.chosen===o?' active':''}${done&&o===q.answer?' correct':''}" aria-pressed="${learn.chosen===o}" data-act="pick-answer" data-value="${i}"${done?' disabled':''}><span>${String.fromCharCode(65+i)}</span><strong>${escape(o)}</strong></button>`).join('')}</div>`;
 else{
  const lock=done?' disabled':'';
  let controls;
  if(kind==='garden'){
   const count=Number(q.answer.split('/')[1]),filled=learn.planted??0;
   controls=`<strong>${q.difficulty==='advanced'?'Đánh dấu số ô còn trống':'Đánh dấu số ô đã trồng'}</strong><span>Chạm một ô để tô đến ô đó.</span><div class="garden-tiles">${Array.from({length:count},(_,i)=>`<button type="button" data-act="fill-garden" data-value="${i+1}" class="${i<filled?'planted':''}" aria-label="Tô ${i+1} trên ${count} ô"${lock}>${i<filled?'✿':'·'}</button>`).join('')}</div><output>${filled} / ${count}</output>`;
  }else if(kind==='number'){
   controls=`<strong>Dây đèn mật mã</strong>
    ${done?'':'<label>Gõ kết quả hoặc chạm các số<input id="lesson-number" type="text" inputmode="numeric" enterkeyhint="done" autocomplete="off" maxlength="12" pattern="[0-9]*" value="'+escape(learn.chosen)+'" aria-describedby="number-error"></label><small id="number-error" role="status"></small>'}
    <div class="lantern-wire" aria-live="polite" aria-label="Số đã ghép">${lanternDigits(learn.chosen)}</div><div class="digit-rack">${[1,2,3,4,5,6,7,8,9,0].map(d=>`<button type="button" data-act="hang-digit" data-value="${d}" aria-label="Treo số ${d}"${lock}>${d}</button>`).join('')}</div>${done?'':button('unhang','Gỡ đèn cuối','text-button')}`;
  }
  else if(kind==='pair'){
   const labels={'vi-noun':['Nơi chốn','Đồ vật'],'vi-adj':['Đặc điểm đồ vật','Phẩm chất người thợ'],'vi-verb':['Việc làm trước','Việc làm sau']}[q.skill];
   const slots=learn.baskets||[],active=learn.basket??0;
   controls='<strong>Gánh chữ ra chợ</strong><span>Chọn một giỏ, rồi chạm thẻ phù hợp để xếp vào. Em có thể thay thẻ trong giỏ.</span><div class="word-baskets">'+labels.map((label,i)=>`<button type="button" data-act="word-basket" data-value="${i}" aria-pressed="${active===i}"${lock}>🧺 ${label}<b>${escape(slots[i]||'…')}</b></button>`).join('')+'</div><div class="piece-bank">'+pieces(q,kind).map((t,i)=>`<button type="button" data-act="pack-word" data-value="${i}"${lock}>${escape(t)}</button>`).join('')+'</div>';
  }
  else{
   const titles={spell:'Phòng thu của làng · ráp chữ còn thiếu',tiles:subject==='en'?'Phòng thu của làng · ráp lời thoại':'Ghép thẻ thành đáp án',pair:'Ghép hai thẻ theo thứ tự',extract:'🔎 Manh mối em bắt được'};
   const bank=kind==='extract'?'':pieces(q,kind).map((t,i)=>`<button type="button" data-act="piece" data-value="${i}" ${done||learn.ids?.includes(i)?'disabled':''}>${escape(t)}</button>`).join('');
   controls=`<strong>${titles[kind]}</strong><div class="work-line"><output>${escape(learn.chosen||'…')}</output>${done?'':button('undo-piece',kind==='extract'?'Chọn lại':'Lùi một thẻ','text-button')}</div><div class="piece-bank">${bank}</div>${subject==='en'&&learn.chosen&&q.passage?.includes('____')&&window.speechSynthesis?button('listen','▶ Nghe thử câu vừa ráp','text-button'):''}`;
  }
  response=`<div class="workbench">${controls}${done?'':button('use-choices','Dùng trắc nghiệm','text-button')}</div>`;
 }
 return {title:sub.name+' · '+sub.level,glyph:sub.icon,style:'field-journal lesson '+subject,
 footer:done?'':`<div class="actions learn-actions">${helpAction}<button type="button" data-act="check-answer" class="button primary"${learn.chosen?'':' disabled'}>Kiểm tra</button></div>`,
 body:`
 ${learn.guide!==undefined?artBand(chapter,guideName(state.race,learn.guide)+' · '+sub.name,guides[learn.guide].title,true):artBand(chapter,chapter.who+' · '+(inStory?story.book.title:sub.name),chapter.activity,true)}
 <div class="lesson-content">${state.cup&&state.cup.marks.length<rounds&&!done?`<div class="cup-ribbon">${icon('flag')} Hội làng · Lượt ${state.cup.marks.length+1}/5 <b>${state.cup.marks.reduce((sum,n)=>sum+n,0)} điểm</b></div>`:''}${inStory?storyTrack(story):''}
 <details class="study-settings" ${learn.settingsOpen?'open':''}><summary>${icon('settings')} Môn, mức bài và kỹ năng</summary><div class="learn-toolbar">${button('choose-subject','Đổi môn','text-button')}${levelPicker}${skills}</div>
 <p>${automatic?'Đúng ngay hai lần liền cùng kỹ năng, em sẽ lên mức Nâng cao. Nếu em thử sai hoặc cần gợi ý, câu sau của kỹ năng đó sẽ ở mức Cơ bản.':'Em đang chọn một mức cho cả môn. Chọn Tự động để thay đổi mức theo từng kỹ năng.'}</p></details>
 <div class="lesson-bounty">${automatic?'Tự động · ':''}${difficulty==='advanced'?'Nâng cao (+50%)':'Cơ bản'} ${price({[subject]:payout})} · Làng +${bonusRates(state)[subject]}%</div>
 <div class="question"><span class="question-skill">${icon(sub.icon)} ${escape(q.skillName)}</span>
 ${passage?`<blockquote>${passage}</blockquote>`:''}<h3>${escape(inStory&&subject==='math'?workshopPrompt(q,story.episode):q.prompt)}</h3>
 ${model?`<details class="model-case" ${learn.modelOpen?'open':''}><summary>Thử bằng mô hình</summary>${model}</details>`:''}
 ${tools?`<div class="lesson-tool">${tools}</div>`:''}
 ${subject==='math'&&learn.pad?`<div class="scratchpad"><canvas aria-label="Giấy nháp để vẽ hoặc viết phép tính"></canvas>${button('erase-pad','Xóa nét','text-button')}</div>`:''}
 ${response}</div>
 ${guide}${done?reviewFeedback(state,q,button,!!learn.skill):''}${done&&learn.result.cupChanged?cupFeedback():''}${done?guides.map((_,i)=>readyToReturn(state,i)&&guides[i].paths[state.journal[i].path][1]===subject?button('visit-guide','Báo tin cho '+guideName(state.race,i),'button secondary',i):'').join(''):''}${done?`<div class="actions learn-actions">${button('close','Về làng','button secondary')}${nextLesson}${claimReady?button('claim','Hoàn thành và nhận thưởng','button primary',story.task.id):''}</div>`:''}</div>`};
}
const meter=(now,total)=>`<span class="meter" role="progressbar" aria-valuenow="${Math.min(now,total)}" aria-valuemin="0" aria-valuemax="${total}"><i style="--fill:${Math.min(now/total,1)*100}%"></i></span>`;
function milestone(){
 const next=TIERS[state.era];
 if(!next)return `<div class="milestones"><div><span class="tile-icon">${icon('rocket')}</span><h3>Kỷ nguyên liên hành tinh</h3></div><p>Em có thể mở Bản đồ để lập làng trên hành tinh mới.</p></div>`;
 return `<div class="milestones"><h3>${next.name}</h3>${projectGoals(state,state.era+1).map(g=>`<div class="milestone-row"><span>${g.label}</span><b>${Math.min(g.value,g.target)}/${g.target}</b></div>${meter(g.value,g.target)}`).join('')}</div>`;

}
function mayorPortrait(worn=closet(state).worn){
 const layers=worn.filter(id=>id!==null).map(id=>garment(itemAt(state.seed,id),true)).join('');
 return portrait(state.race,state.gender).replace('</span>',layers+'</span>');
}
const guidePic=i=>`<img class="guide-figure" alt="" src="${characterAsset('guide-'+state.race+'-'+i,state.era)}">`;
const journalBack=()=>button('journal','Nhật ký phiêu lưu','text-button');
function journalPanel(){
 const records=state.journal||{},finished=Object.values(records).filter(r=>r.done).length;
 return {title:'Nhật ký phiêu lưu',glyph:'journal',style:'wide field-journal',body:`
 <div class="rpg-id">${mayorPortrait()}<div><small>Danh hiệu thị trưởng</small><h3>${rank(state)}</h3><p>${finished} / 3 kỷ vật của làng</p></div>${button('tailor','Tiệm may & tủ đồ','button secondary')}</div>
 <div class="rpg-entry">${button('locate-mayor','Tìm thị trưởng trên bản đồ','button secondary')}</div>
 <details class="town-record"><summary>Nhật ký khu vườn và nhận xét cho phụ huynh</summary>${fieldReport(state)}${subjects.flatMap(k=>SKILLS[k].filter(t=>state.practiceLog?.[t.id]).map(t=>'<p>'+escape(t.name)+' · '+({first:'đúng ngay',hint:'đúng sau gợi ý',retry:'đúng sau khi tự sửa',sample:'đã học mẫu'}[state.practiceLog[t.id].outcome]||'đã luyện')+'.</p>')).join('')}${button('field-go','Thăm lại khu vườn','button secondary','garden')}</details><div class="rpg-guides">${guides.map((g,i)=>`<button data-act="visit-guide" data-value="${i}">${guidePic(i)}<span><small>${g.role} · ${guideName(state.race,i)}</small><strong>${g.title}</strong><em>${records[i]?.done?'Đã nhận '+g.item:readyToReturn(state,i)?'Quay lại báo tin':records[i]?'Đang giúp':'Gặp và trò chuyện'}</em></span></button>`).join('')}</div>`};
}
function visitPanel(){
 const i=visiting,g=guides[i],r=state.journal?.[i],route=r&&g.paths[r.path],ready=readyToReturn(state,i);
 let foot;
 if(!r)foot=g.paths.map(([name,sub],path)=>button('take-path',name+' · '+SUBJECTS[sub].name,'button secondary',i+','+path)).join('');
 else if(r.done)foot=`<p class="keepsake">${icon('spark')} Kỷ vật trong nhật ký · ${g.item}</p>${journalBack()}`;
 else if(ready)foot=button('return-guide','Báo tin và nhận '+g.item,'button primary',i);
 else foot=button('guide-study','Mở thử thách '+SUBJECTS[route[1]].name,'button primary',i);
 return {title:guideName(state.race,i)+' · '+g.role,glyph:'people',body:`
 <div class="guide-story">${guidePic(i)}<div><small>${g.where}</small><h3>${g.title}</h3><p>“${r?.done?route[3]:ready?'Em về rồi! Lại đây kể ta nghe nào.':r?route[2]:g.line}”</p></div></div>
 <div class="route-choices">${foot}</div>${!r?.done?journalBack():''}`};
}
function tailorPanel(){
 const c=closet(state),rack=[0,1,2].map(k=>3*c.batch+k),selected=previewItem!==null&&(rack.includes(previewItem)||c.owned.includes(previewItem))?itemAt(state.seed,previewItem):null;
 const outfit=[...c.worn];if(selected)outfit[selected.slot]=selected.id;
 const swatch=id=>{
  const it=itemAt(state.seed,id);
  return `<button type="button" data-act="try-item" data-value="${id}" class="swatch${selected?.id===id?' current':''}" aria-pressed="${selected?.id===id}">${garment(it)}<strong>${it.name}</strong><small>${it.pattern}</small><span>${c.worn.includes(id)?'Đang mang':c.owned.includes(id)?'Trong tủ':Object.entries(it.cost).map(([k,n])=>n+' '+CURRENCIES[k]).join('')}</span></button>`;
 };
 let action='';
 if(selected){
  if(c.owned.includes(selected.id))action=button('wear',c.worn.includes(selected.id)?'Tháo khỏi trang phục':'Trang bị','button primary',selected.id);
  else{const [[k,n]]=Object.entries(selected.cost);action=`<button type="button" data-act="buy" data-value="${selected.id}" class="button primary"${canAfford(state.wallet,selected.cost)?'':' disabled'}>${canAfford(state.wallet,selected.cost)?'Mua với':'Cần'} ${n} ${CURRENCIES[k]}</button>`;}
 }
 return {title:'Tiệm may & tủ đồ',glyph:'market',style:'wide field-journal',body:`
 <div class="fitting-room">${mayorPortrait(outfit)}<div><small>${selected?'Đang thử trên thị trưởng':'Trang phục hiện tại'}</small><h3>${selected?selected.name:rank(state)}</h3>${selected?`<p>Họa tiết ${selected.pattern}</p>`:''}${action}</div></div>
 ${balance(state.wallet,true)}<div class="rack-title"><h3>Mẫu ở quầy</h3>${button('new-rack','Xem lô khác','text-button',c.batch)}</div>
 <div class="swatches">${rack.map(swatch).join('')}</div><h3 class="rack-title">Tủ đồ · ${c.owned.length} món</h3>
 ${c.owned.length?`<div class="swatches">${[...c.owned].reverse().map(swatch).join('')}</div>`:'<p>Chọn một mẫu ở quầy để thử và xem giá mua.</p>'}${journalBack()}`};
}

function trailPanel(){
 const q=trail(state);
 if(!q)return {title:'Mật mã cổng đình',glyph:'spark',body:'<h3>Cổng đình đã sáng đèn!</h3><p>Ba chiếc đèn sao đã được treo trên sân chung của làng đầu tiên.</p>'+button('trail-view','Ra sân ngắm đèn','button primary')};
 const stage=state.puzzleStage||0;
 return {title:'Mật mã cổng đình',glyph:'spark',body:`<article class="puzzle-card"><small>Chặng ${stage+1} / 3</small><h3>${q.title}</h3><p>${q.story}</p><blockquote>${q.clue}</blockquote><div class="puzzle-lock" aria-live="polite">${Array.from({length:q.slots},(_,i)=>'<b>'+(trailTokens[i]||'◇')+'</b>').join('')}</div><div class="piece-bank">${q.tokens.map((v,i)=>button('trail-piece',v,'button secondary',i)).join('')}</div><p role="status">${trailMessage}</p><div class="actions">${button('trail-undo','Gỡ thẻ cuối','text-button')}${button('trail-hint','Gợi ý','text-button')}<button data-act="trail-check" class="button primary" ${trailTokens.length!==q.slots?'disabled':''}>Thử mật mã</button></div></article>`};
}
function advice(){
 if(projectAdvice())return projectAdvice();
 const task=dailyQuest(state),f=field(state),tier=TIERS[state.era];
 const claimable=questList(state).find(q=>q.done&&!q.claimed);
 if(task.done||claimable)return ['Phần thưởng đã sẵn sàng. Mình nhận trước để có thêm tài nguyên xây làng nhé.','Nhận thưởng','claim',task.done?task.id:claimable.id];
 if(state.pending)return ['Em còn một bài đang làm. Mình tiếp tục từ câu đó để nhận tài nguyên nhé.','Tiếp tục bài học','learn',''];
 const job=fieldJob(state);
 if(job)return [job.who+' nhắn em: '+job.task,job.cta,'field-go',job.place];
 if(trail(state))return ['Bác thợ đèn còn một ổ khóa ở cổng đình. Mỗi chặng giải mã giúp treo thêm đèn cho hội làng.','Giải mật mã','trail',''];
 const k=tier&&subjects.find(k=>studyCount(state,k)<tier.skills);
 if(k)return ['Muốn sang thời kỳ mới, em còn cần luyện '+(tier.skills-studyCount(state,k))+' kỹ năng '+SUBJECTS[k].name+' khác nhau.','Luyện '+SUBJECTS[k].name,'study-subject',k];
 if(availableTurns(state)>0)return ['Làng có lượt làm việc. Mình xem kho hàng rồi chọn một việc cho cư dân nhé.','Điều phối ca làm','economy',''];
 return ['Cư dân đang nhờ em giúp một việc về '+SUBJECTS[task.subject].name+'.','Xem việc cư dân nhờ','archive',''];
}
function adviserPanel(){
 const [line,label,action,value]=advice();
 const supply=forecast(state),idle=supply.idle[0],need=supply.people<supply.dispatch?'house':'plaza';
 const missing=subjects.map(k=>[k,(getCost(need)[k]||0)-state.wallet[k]]).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1])[0];
 let tip,cta,op,val='';
 if(idle){tip=getBuildName(idle.type,state.race)+' đang thiếu lối đi tới nhà dân. Mình kiểm tra cửa vào trước nhé.';cta='Xem công trình';op='advice-plot';val=idle.x+','+idle.y;}
 else if(availableTurns(state)>0&&Object.values(supply.delivery).some(Boolean)){const kind=Object.keys(goods).sort((a,b)=>supply.delivery[b]-supply.delivery[a])[0];tip='Ca tới có thể giao '+supply.delivery[kind]+' '+goods[kind].use+'. '+goods[kind].benefit;cta='Xem ca làm việc';op='economy';}
 else if(missing){tip='Muốn tăng sức phục vụ của làng bằng '+getBuildName(need,state.race).toLowerCase()+', mình cần thêm '+missing[1]+' '+CURRENCIES[missing[0]]+'.';cta='Luyện '+SUBJECTS[missing[0]].name;op='study-subject';val=missing[0];}
 else{tip='Kho đã đủ để xây '+getBuildName(need,state.race).toLowerCase()+' và tăng số người làng có thể phục vụ mỗi ca.';cta='Xem chỗ xây';op='build-pick';val=need;}
 return {title:'Trợ lý Mây',glyph:'people',body:`<div class="guide-story"><img class="guide-figure" alt="" src="${characterAsset('adviser-'+state.race,state.era)}"><div><h3>Thị trưởng ơi!</h3><p>${line}</p></div></div><div class="actions">${button(action,label,'button primary',value)}</div><section class="puzzle-card"><h3>Kinh tế làng</h3><p>${tip}</p>${button(op,cta,'button secondary',val)}</section>`};
}
function questPanel(){
 const job=fieldJob(state),destination=job?.place||'archive',story=villageStory(state);
 const groups=[
  ['Khám phá trong làng',[['seasons','Lễ hội bốn mùa','','sun'],['kite','Diều đón bạn','','flag'],['seeds','Bí mật của ba hạt giống','','planet'],['nature','Sổ tay thiên nhiên','','leaf'],['field-go','Bếp bánh','cake','market'],['field-go','Vườn bướm','garden','leaf'],['flowerFair','Ghe bánh đi hội hoa','','boat'],['trail','Mật mã cổng đình','','spark']]],
  ['Quản lý làng',[['development','Phát triển làng','','flag'],['economy','Sinh hoạt & kinh tế','','coin'],['adviser','Hỏi trợ lý Mây','','people']]],
  ['Hội làng và nhật ký',[['neighbours','Hội làng','','people'],['square-show','Chuyện cười sân làng','','spark'],['archive','Chuyện làng & thành tựu','','flag'],['journal','Nhật ký & tủ đồ','','journal']]]
 ];
 const paths=groups.map(([label,links],i)=>{
  const items=links.filter(([op,,val])=>op!==destination&&(op!=='field-go'||val!==destination));
  return `<details class="quest-section" ${i===0?'open':''}><summary>${label}</summary><div class="quest-paths">${items.map(([op,label,val,glyph])=>button(op,icon(glyph)+'<span>'+label+'</span>'+icon('arrow'),'quest-link',val)).join('')}</div></details>`;
 }).join('');
 const f=field(state);
 const memory=state.duoWins?'Ở sân chung, hai bạn đã thắp đèn theo thứ tự '+duoRound(state.seed,state.duoWins-1).order.map(i=>['hoa sen','cá chép','ngôi sao'][i]).join(', ')+'.':state.flowerFair?.step===3?'Gian bánh đang mở với vòng hoa '+flowers[f.beds[state.flowerFair.bed]][0]+'.':f.garden===4?'Vườn của em có '+f.beds.map(i=>flowers[i][0]).join(' và ')+'.':f.cake===3?chef(state)+' đang dùng khuôn hoa em đã mang về.':'';
 return {title:'Sổ thị trưởng',glyph:'journal',style:'quest-board',body:`<section class="field-hub quest-feature" data-place="${destination}" style="--field-art:url('./assets/field-${job?.art||'garden'}.webp')"><small>${job?job.who+' đang chờ em':'Chuyện làng'}</small><h3>${job?.title||story.name}</h3><p>${job?.task||story.line}</p>${button('field-go',job?.cta||'Mở thư','button primary',destination)}</section>${memory?`<aside class="village-memory"><strong>Dấu tay em trong làng</strong><p>${memory}</p>${state.duoWins||state.flowerFair?.step===3?button('trail-view','Ghé sân chung','button secondary'):button('field-go',f.garden===4?'Ghé vườn':'Ghé bếp','button secondary',f.garden===4?'garden':'cake')}</aside>`:''}<section class="shift-status"><h3>Việc buổi sau</h3>${button('cart-open','Chuyến xe của Mầm','button primary')}${Object.values(activeVillage(state).buildings).filter(b=>b.type==='school'&&b.level<3).slice(0,1).map(b=>button('pin-upgrade',b.level===1?'Hẹn mở góc đọc':'Hẹn mở lớp thực hành','button secondary',key(b.x,b.y))).join('')}${button('economy','Xem dự án và phiên chợ','button secondary')}</section>${paths}`};
}
function archivePanel(){
 const quests=questList(state),story=villageStory(state),d=story.task;
 const first=story.index-story.part;
 return {title:'Sổ thị trưởng',glyph:'journal',style:'wide field-journal',body:`
 <div class="rpg-entry">${button('neighbours','Hội làng','button secondary')}${button('journal','Nhật ký phiêu lưu','button secondary')}${button('tailor','Tiệm may & tủ đồ','text-button')}</div>
 ${storyCard(story)}
 <div class="chapter-strip" aria-label="Ba chặng của câu chuyện">${story.book.chapters.map((ch,i)=>{
  const s=storyAt(first+i);
  return `<div class="chapter-stop ${i===story.part?'now':''}"><img src="${s.art}" alt=""><div><small>${i<story.part?'Đã hoàn thành':i===story.part?'Đang thực hiện':'Chặng tiếp theo'}</small><strong>${ch.name}</strong></div></div>`;
 }).join('')}</div>
 ${story.index>0?colourChoices():''}<div class="errand"><div><strong>Việc cư dân nhờ</strong><p>${d.description} Mỗi câu nâng cao góp thêm vào phần thưởng khi hoàn thành.</p></div>${price(d.reward)}</div>
 <details class="town-record"${quests.some(q=>q.done&&!q.claimed)?' open':''}><summary>Thành tựu và phần thưởng của làng</summary><div class="quests">${quests.map(q=>`<article class="quest-item"><span class="tile-icon">${icon(q.icon)}</span><div><strong>${q.name}</strong><p>${q.description}</p></div><div class="quest-prize">${q.claimed?tag('Đã nhận','done'):q.done?button('claim','Nhận thưởng','button primary small',q.id):price(q.reward)}</div></article>`).join('')}</div></details>
 <details class="town-record"><summary>Tiến độ chuyển thời kỳ</summary>${milestone()}</details>`};
}
function cupFeedback(){
 const rows=standings(state),ours=rows.find(row=>row.team===-1),marks=ours.marks;
 const previousRank=1+rows.filter(row=>row.score-(row.marks.at(-1)??0)>ours.score-(marks.at(-1)??0)).length;
 const movement=ours.rank<previousRank?'Vươn lên hạng '+ours.rank:ours.rank===1&&rows.filter(row=>row.rank===1).length===1?'Đang dẫn đầu':'Hạng '+ours.rank;
 return `<div class="meet-link"><strong>Hội làng · +${marks.at(-1)} điểm · ${movement}</strong>${button('neighbours',marks.length===rounds?'Xem kết quả hội thi':'Xem bảng điểm','text-button')}</div>`;
}
let duoStep=0,duoChosen=[],duoRoundNumber=0;
function duoPanel(){
 const q=duoRound(state.seed,duoRoundNumber);
 const body=duoStep<2?`<p>Hai bạn cùng xếp ba đèn cho thuyền hội. Mỗi bạn đọc một lời nhắn rồi kể lại cho bạn kia.</p><h3>Bạn ${duoStep+1} đọc</h3><blockquote>${q.clues[duoStep]}</blockquote>${button('duo-next',duoStep?'Cùng xếp đèn':'Chuyển cho bạn thứ hai','button primary')}`:
 duoStep===2?`<h3>Xếp đèn từ trái sang phải</h3><details><summary>Đọc lại hai lời nhắn</summary>${q.clues.map(c=>'<p>'+c+'</p>').join('')}</details><p aria-live="polite">${[0,1,2].map((_,i)=>duoChosen[i]==null?'◇':q.lamps[duoChosen[i]]).join(' · ')}</p><div class="actions">${q.lamps.map((l,i)=>duoChosen.includes(i)?'':button('duo-lamp',l,'button secondary',i)).join('')}${button('duo-undo','Gỡ đèn cuối','button secondary')}${duoChosen.length===3?button('duo-check','Thắp đèn','button primary'):''}</div>`:
 `<h3>Thuyền hội đã lên đèn!</h3><div class="duo-boat">${q.order.map(i=>'<span>'+['🪷','🐟','⭐'][i]+' '+q.lamps[i]+'</span>').join('')}</div><p>Hai bạn đã hoàn thành ${state.duoWins} lượt cùng nhau.</p>${button('trail-view','Ra sân xem đèn của hai bạn','button primary')}${button('duo','Đổi vai và chơi lượt mới','button secondary')}`;
 return {title:'Thuyền đèn đôi bạn',glyph:'boat',body};
}
function cupRecap(cup){
 if(!cup?.marks.length)return '';
 const skillFor=i=>{const q=cup.skills?.[i];return q&&SKILLS[q.subject].find(k=>k.id===q.skill);};
 const replay=cup.marks.findIndex((mark,i)=>mark===1&&skillFor(i));
 return `<section class="fair-recap"><h3>Nhìn lại từng lượt</h3><ol>${cup.marks.map((mark,i)=>`<li><b>${i+1}</b><span>${skillFor(i)?.name||'Lượt thi'}<small>${mark===2?'Đúng ngay':'Đã tự sửa sau lần thử sai'}</small></span><strong>+${mark} đ</strong></li>`).join('')}</ol>${cup.marks.length===rounds&&replay>=0?button('fair-review','Luyện lại kỹ năng ở lượt '+(replay+1),'button secondary',replay):''}</section>`;
}
function scorePanel(){
 const cup=state.cup,played=cup?.marks.length??0,finished=played===rounds;
 const board=standings(state),ours=board.find(row=>row.team===-1);
 const frontRunner=teams[board.find(row=>row.team>=0).team];
 const table=cup?`<div class="meet-results"><h3>${finished?'Kết quả hội thi':'Bảng điểm sau '+played+' / '+rounds+' lượt'}</h3><ol>${board.map(row=>{
  const team=teams[row.team],own=row.team===-1;
  return `<li class="${own?'our-team':''}"><b class="placing">${row.rank}</b><span>${own?'Làng của em':team.name}</span><span class="round-marks" aria-label="Điểm từng lượt">${Array.from({length:rounds},(_,i)=>`<i>${row.marks[i]??'·'}</i>`).join('')}</span><strong>${row.score} đ</strong></li>`;
 }).join('')}</ol></div>`:'';
 const headline=finished?(ours.rank===1?(board.filter(row=>row.rank===1).length>1?'Làng mình đồng hạng nhất!':'Cờ nhất hội về làng!'):'Làng mình về hạng '+ours.rank):'Hội thi Cờ Tri Thức';
 return {title:'Hội làng láng giềng',glyph:'flag',style:'wide field-journal',body:`
 <div class="meet-head"><div><small>${cup?'Kỳ hội '+cup.edition:'Ba đội bạn đang chờ'} · ${PLANETS[state.origin].name}</small><h3>${headline}</h3><p>${finished?'Làng em đạt '+ours.score+' / 10 điểm. Kỷ lục của làng là '+cup.best+' điểm.':'Thi cùng ba làng do game mô phỏng. Mỗi kỳ có năm câu ở bất kỳ môn nào. Đúng ngay được 2 điểm hội, sửa đúng được 1 điểm.'}</p></div></div>
 ${button('duo','Hai người cùng chơi · Thuyền đèn','button secondary')}${table}${cupRecap(cup)}${finished?`<p class="meet-letter">${frontRunner.finish}</p>`:''}<div class="meet-actions">${!cup||finished?button('begin-cup',finished?'Thi kỳ mới':'Đăng ký thi','button primary',cup?.edition??0):button('cup-study','Làm câu thứ '+(played+1),'button primary')}
 ${cup&&!finished?'<small>Đội bạn ghi điểm cùng lượt với em.</small>':''}</div>
 <h3 class="journal-subhead">Ghé thăm làng bạn</h3><div class="neighbour-grid">${teams.map((team,i)=>`<button type="button" data-act="visit-neighbour" data-value="${i}" style="--ink-team:${team.colour};--village-art:url('./assets/${team.banner}.webp')">${portrait(team.race,team.gender)}<strong>${team.name}</strong><small>${TERRAINS[team.terrain].name} · ${RACES[team.race].name}</small></button>`).join('')}</div>`};
}
function neighbourPanel(){
 const team=teams[neighbourIndex];
 return {title:team.name,glyph:team.sign,style:'wide field-journal',body:`
 <div class="neighbour-intro">${portrait(team.race,team.gender)}<div><strong>Thị trưởng ${team.mayor}</strong><p>“${team.greeting}”</p></div></div>
 <div class="guest-map"><canvas class="visiting-map" aria-label="Toàn cảnh ${team.name}, kéo để xem quanh làng" tabindex="0"></canvas></div>
 <div class="meet-actions">${button('neighbours','Về sân hội','button primary')}${round('neighbour-out','minus','Thu nhỏ làng bạn')}${round('neighbour-in','plus','Phóng to làng bạn')}${round('neighbour-turn','turn','Xoay làng bạn')}<small id="neighbour-weather"></small></div>`};
}

function worldPanel(){
 const v=activeVillage(state),newPrice=expansionPrice(v);
 return {title:'Bản đồ hành tinh',caption:'Các làng dùng chung Vàng, Năng lượng và Điểm ngoại giao.',glyph:'planet',style:'wide map-panel',body:`
 <div class="meet-link"><div>${icon('flag')} <strong>Hội làng láng giềng</strong></div>${button('neighbours','Thăm làng & thi tài','button secondary')}</div>
 <div class="meet-link"><div>${icon('rocket')} <strong>Giao thương vũ trụ</strong></div>${button('space','Bến tàu vũ trụ','button primary')}</div>
 <div class="planet-stage">${Object.entries(PLANETS).map(([p,x])=>{
  const w=state.worlds[p],reason=planetAvailability(state,p);
  return `<article class="planet-card${p===state.active?' current':''}">${sphere(p)}<h3>${x.name}</h3>
   <p>${w?TERRAINS[w.terrain].name:reason||x.story}</p>
   ${p===state.active?tag('Làng đang mở','done'):w?button('switch-world','Đến làng','button secondary',p):reason?`<span class="lock-label">${icon('lock')} Chưa mở</span>`:button('settle','Lập làng','button primary',p)}</article>`;}).join('')}</div>
  <div class="expansion"><span class="tile-icon">${icon('expand')}</span><div><h3>Mở rộng ${villageName(v).toLowerCase()}</h3><p>Em mở thêm vành đất quanh làng để đặt công trình mới.</p></div>${price(newPrice)}${button('expand-land','Mở thêm đất','button primary')}</div>
  <div class="world-footer">${button('zoom-region','Xem toàn làng','button secondary')}${tag(`${settlementCount(state)}/3 hành tinh có làng`)}</div>`};
}
function settlementPanel(){
 const p=worldForm.planet,opt=PLANETS[p];
 return {title:`Lập làng trên ${opt.name}`,caption:'Em hãy chọn địa hình cho làng mới.',glyph:'rocket',body:`
  <div class="new-world">${sphere(p)}<p>${opt.story}</p></div>${terrainChoices(worldForm.terrain,'settlement-terrain')}
  <p class="details">Chi phí lập làng được trừ từ kho chung.</p>${price(foundingPrice(state))}
  <div class="actions">${button('world','Quay lại bản đồ','button secondary')}${button('found','Xác nhận lập làng','button primary')}</div>`};
}
function weeklyPanel(){
 const week=weekHistory(state),max=Math.max(1,...week.map(d=>d.total)),active=week.filter(d=>d.total);
 const labels={projects:'việc dự án',lessons:'bài học',builds:'lần xây hoặc nâng cấp',shifts:'ca phục vụ',visits:'lượt dẫn khách',duos:'lượt chơi đôi'};
 return `<section class="week-book"><h3>Bảy ngày trong làng</h3><p>${active.length?'Đã ghi nhận hoạt động trong '+active.length+' ngày.':'Sổ sẽ ghi lại ngày đầu khi con hoàn thành một hoạt động.'}</p><div class="week-bars" aria-hidden="true">${week.map(d=>`<div><b>${d.total}</b><i style="height:${Math.max(2,48*d.total/max)}px"></i><small>${d.label}</small></div>`).join('')}</div><details><summary>Hoạt động từng ngày</summary>${week.map(d=>'<p><strong>'+d.label+'</strong> · '+(d.total?Object.entries(labels).filter(([k])=>d.row[k]).map(([k,label])=>d.row[k]+' '+label).join(', '):'Chưa ghi nhận')+'</p>').join('')}</details><small>Bài học ở đây gồm cả nhiệm vụ trong làng. Biểu đồ luôn tính bảy ngày và cả ba môn.</small></section>`;
}
let reportFilter={};
function parentPanel(){
 const f=field(state);
 return {title:'Góc phụ huynh',glyph:'book',style:'family',body:`
  ${reportView(state,reportFilter,button,escape)}
  <section class="family-more"><h3>Toàn bộ hành trình</h3>
  ${lastResults(state)}
  <details><summary>Quyết định trong bếp và vườn</summary>${fieldReport(state)}</details>
  ${weeklyPanel()}
  <h3>Cùng con kể chuyện làng</h3><p>${f.garden===4?'Con đã trồng hoa gì ở mỗi luống? Nếu khách muốn đến luống còn lại, con sẽ nghe được từ chỉ màu nào?':f.cake===3?'Chiếc bánh cuối cùng thuộc về ai? Chi tiết nào trong bếp giúp con biết điều đó?':'Con có thể chỉ cho bố mẹ cư dân đang cần giúp và nói xem mình sẽ thử cách nào trước không?'}</p>
  ${button('duo','Cùng con chơi Thuyền đèn','button primary')}
  ${button('settings','Quay lại Cài đặt','text-button')}</section>`};
}
function frameReport(){
 const {mode,scale}=scene.budget,r=scene.budget.report();
 const options=[['auto','Tự động'],['eco','Tiết kiệm'],['detail','Ưu tiên độ nét']];
 return `<p>${scene.world?'Bản đồ 3D · WebGL. Nhấn Q, E hoặc nút xoay để đổi hướng nhìn.':mode==='eco'?'Đang dùng bản đồ 2D tiết kiệm.':'Máy đang dùng bản đồ 2D dự phòng. Chọn Ưu tiên độ nét để thử lại 3D.'}</p>
 <label class="setting-row"><strong>Chế độ vẽ</strong><select id="map-mode">${options.map(([value,name])=>
  `<option value="${value}" ${value===mode?'selected':''}>${name}</option>`).join('')}</select></label>
 <p>${mode==='auto'?'Làng tự giảm độ nét khi máy chậm và tăng lại khi máy chạy ổn định.':mode==='eco'?'Dùng bản đồ 2D và giới hạn ở 30 hình/giây để máy đỡ tốn pin.':'Giữ hình ảnh rõ nhất trong giới hạn bộ nhớ của bản đồ.'}</p>
 <div class="frame-stats"><span>Độ nét <strong>${Math.round(scale*100)}%</strong></span>
 ${!r||r.n<20?'<span>Dạo làng vài giây rồi mở lại để xem số đo.</span></div>':`
 <span><strong>${r.fps.toFixed(1)}</strong> hình/giây</span></div>
 <details><summary>Số liệu chi tiết</summary><p>Trong ${r.n} khoảng gần nhất, 95% khoảng giữa hai hình không quá ${r.p95.toFixed(1)} ms. Chi phí gọi lệnh vẽ ở phân vị 95 là ${r.drawP95.toFixed(1)} ms.</p>
 <p>${r.slow}/${r.count} khoảng dài hơn 50 ms từ lúc bắt đầu đo.</p></details>`}
 ${button('reset-frames','Đo lại trên bản đồ','button secondary')}`;
}
function audioPanel(){
 return `<section class="village-mix" aria-label="Âm thanh">
  <header><strong>Âm thanh</strong>${button('mute','Tắt tất cả','button secondary')}</header>
  <p>${themeName(state.active)} · ${PLANETS[state.active].name}</p>
  ${Object.entries(channels).map(([k,name])=>`<div class="mix-row">
   <label><input type="checkbox" data-channel="${k}">${name}</label>
   <input type="range" min="0" max="100" data-volume="${k}" aria-label="Âm lượng ${name.toLowerCase()}">
   <span aria-hidden="true"></span>
  </div>`).join('')}
  <small role="status"></small>
 </section>`;
}
function refreshAudio(){
 if(layer!=='settings')return;
 const panel=dialog.querySelector('.village-mix'),{muted}=audio.mix;
 panel.querySelector('[data-act=mute]').textContent=muted?'Bật lại':'Tắt tất cả';
 panel.querySelector('small').textContent=muted?'Đã tắt tất cả âm thanh. Em vẫn có thể chỉnh từng mục.':
  !audio.supported?'Trình duyệt này chưa phát được nhạc, tiếng làng và âm phản hồi.':
  'Đánh dấu để bật. Nhạc và tiếng làng tạm dừng khi em làm bài.';
 for(const k in channels){
  const {on,level}=audio.mix[k],slider=panel.querySelector('[data-volume="'+k+'"]');
  panel.querySelector('[data-channel="'+k+'"]').checked=on;
  slider.value=Math.round(level*100);
  slider.setAttribute('aria-valuetext',slider.value+'%');
  slider.nextElementSibling.textContent=slider.value+'%';
 }
}
function settingsPanel(){
 return {title:'Cài đặt',glyph:'settings',body:`<div class="settings">${offlinePanel()}<details class="map-performance"><summary>Độ mượt bản đồ</summary>${frameReport()}</details>${button('parent','Góc phụ huynh · Báo cáo luyện tập','button secondary')}${audioPanel()}
  <label class="setting-row motion-option"><input type="checkbox" id="reduce-field" ${preferences.getItem('lang-motion')==='reduce'?'checked':''}> Giảm chuyển động</label>
  <label class="setting-row"><span><strong>Bầu trời trong làng</strong><br>Tự đổi theo ngày và mùa trong game.</span><select id="sky-preset"><option value="">Tự nhiên</option>${skies[state.active].map(([v,n])=>`<option value="${v}" ${scene.skyPreset===v?'selected':''}>${n}</option>`).join('')}</select></label>
  ${canSpaceVillage(activeVillage(state))?`<div class="setting-row"><div><strong>Làng mở đầu</strong><p>Giãn nhà, trường và vườn để chừa thêm lối đi.</p></div>${button('space-village','Giãn bố cục','button secondary')}</div>`:''}
  <div class="setting-row"><div><strong>Lưu và khôi phục</strong><p>${archiveWarning?'Chưa sao lưu được lịch sử. Hãy tải tệp về máy.':'Tạo mốc, tải bản sao hoặc mở lại làng cũ.'}</p></div>${button('saves','Sổ lưu làng','button secondary')}</div>
  <div class="setting-row"><div><strong>Thông tin học tập</strong><p>Xem nguồn kỹ năng Toán, Tiếng Việt và Tiếng Anh.</p></div>${button('about','Xem nguồn','button secondary')}</div>
  <div class="setting-row"><div><strong>Thế giới mới</strong><p>Em có thể tải bản sao của thế giới đang chơi trước khi tạo thế giới mới.</p></div>${button('reset','Tạo thế giới mới','button secondary warning')}</div></div>`};
}
function aboutPanel(){
 return {title:'Nguồn học tập',glyph:'book',body:`<p>Các câu hỏi trong trò chơi được biên soạn lại theo kỹ năng và được tạo biến thể khi em luyện tập.</p>
 <ul class="sources">${Object.entries(SOURCES).filter(([key])=>key!=='E1').map(([,name])=>`<li>${name}</li>`).join('')}<li><a target="_blank" rel="noopener noreferrer" href="https://www.cambridgeenglish.org/vn/exams-and-tests/movers/preparation/">Cambridge English A1 Movers</a>, tài liệu từ vựng và cẩm nang giáo viên.</li></ul>
 ${button('settings','Về cài đặt','button secondary')}`};
}
function resetPanel(){
 return {title:'Tạo thế giới mới?',glyph:'map',body:`<p>Game sẽ giữ một bản dự phòng trước khi đưa em về trang tạo làng. Em có thể tải thêm bản sao về máy.</p>
 <div class="actions">${button('settings','Quay lại','button secondary')}${button('export','Tải bản lưu','button secondary')}${button('reset-confirm','Tạo thế giới mới','button primary')}</div>`};
}
function coordinatesPanel(){
 const radius=activeVillage(state).radius;
 const axis=(id,label)=>`<div><label for="coord-${id}">${label} (${id.toUpperCase()})</label>
  <div class="axis"><input id="coord-${id}" type="number" inputmode="numeric" enterkeyhint="${id==='x'?'next':'done'}" value="${picked?.[id]??0}">
  <button type="button" class="button secondary" data-act="change-sign" data-value="${id}" aria-label="Đổi dấu ${id.toUpperCase()}">±</button></div></div>`;
 return {title:'Chọn tọa độ',glyph:'center',body:`
 <div class="coordinates">${axis('x','Ngang')}${axis('y','Dọc')}</div>
 <p class="details">Điền số từ −${radius} đến ${radius}. Chạm ± để đổi dấu.</p>`,
 footer:`<div class="actions coordinate-actions">${button('coordinate-confirm','Chọn ô','button primary')}</div>`};
}
function useLessonHelp(action,index){
 const q=questionFrom(state);
 if(!q||learn.result?.correct||q.id!==learn.subject+'-'+learn.serial)return;
 const value=action==='try'?guidedStep(q).options[Number(index)]:undefined;
 transact(s=>lessonHelp(s,q.id,action,value),()=>{
  if(action==='replace'){
   const guide=learn.guide;
   resumeLesson(state.pending);
   learn.guide=guide;
  }
  learn.result=null;
  renderDialog();
 });
}
function resumeLesson(pending){
 learn={subject:pending.subject,skill:pending.auto?'':pending.skill,level:pending.level,serial:pending.serial,settingsOpen:learn.settingsOpen??false,chosen:'',result:null};
}
function ask(subject,skill='',fresh=false,selection,guide){
 transact(draft=>startPractice(draft,subject,skill,fresh,selection),()=>{
  resumeLesson(state.pending);
  learn.guide=guide;
  show('learn');
 });
}
function refreshRoom(){
 renderDialog();
 const task=dialog.querySelector('.room-task h3');
 task.tabIndex=-1;
 task.focus({preventScroll:true});
 task.scrollIntoView({block:'nearest'});
}
function showError(message){
 toast(message,'error');
}
const menuActions={
 'reset-frames':()=>{scene.budget.reset();close();toast('Đang đo lại độ mượt bản đồ.');},
 'report-print':()=>window.print(),
 model:()=>show('model'),
 room:()=>{
  roomVisit=enterRoom(state,picked);
  if(roomVisit)show('room');
 },
 'room-project':project=>{
  if(busy||!roomPlot(state,roomVisit)||!Object.hasOwn(crafts,project))return;
  Object.assign(roomVisit,{project,step:0});
  refreshRoom();
 },
 'room-reset':()=>{
  if(busy||!roomVisit)return;
  Object.assign(roomVisit,{project:null,step:0});
  refreshRoom();
 },
 'room-piece':id=>{
  if(busy||!roomPlot(state,roomVisit))return;
  const hint=useMaterial(roomVisit,id);
  if(hint){toast(hint);return;}
  refreshRoom();
 },
 'room-display':()=>{
  const visit=roomVisit;
  if(layer!=='room'||!visit||busy)return;
  transact(s=>displayProject(s,visit),()=>{
   if(layer!=='room'||roomVisit!==visit)return;
   roomVisit=enterRoom(state,picked);
   refreshRoom();
   sound('build');
   toast('Đã đặt '+ornaments[visit.project].toLowerCase()+' ngoài cửa.','success');
  });
 },
 'review-skill':value=>{const [subject,id]=value.split('/');ask(subject,id,questionFrom(state)?.skill!==id);},
 kite:()=>show('kite'),
 'kite-count':v=>updateCord(dialog,Number(v)),
 'kite-choose':value=>{
  const [rev,planet,step,answer]=value.split('/');
  const choice=answer==='bows'?Number(dialog.querySelector('[data-bows]')?.dataset.bows):step==='2'?Number(answer):answer;
  const ribbon=Number(dialog.querySelector('[name=ribbon]:checked')?.value);
  transact(s=>makeKite(s,[rev,planet,step].join('/'),choice,ribbon),result=>{
   if(layer==='kite'){show('kite');toast(result.message,'success');}
   sound(step==='2'?'festival':'good');
  });
 },
 'kite-view':()=>{
  const {site,place}=invitation(activeVillage(state));
  if(!site)return;
  close();cancelPlan();scene.cx=site.x;scene.cy=site.y;scene.zoom=2.5;
  toast(getBuildName(place,state.race)+' · Chọn công trình để mở lại Diều đón bạn.');
 },
 seeds:()=>show('seeds'),
 'open-seed':token=>transact(s=>openSeed(s,token),()=>{
  if(layer==='seeds')show('seeds');
  sound(state.seedStory===3?'festival':'good');
 }),
 'seed-travel':p=>transact(s=>{
  if(!Object.hasOwn(s.worlds,p)||s.active===p)return 'Em hãy chọn lại làng.';
  s.active=p;
 },()=>{syncGame(true);if(layer==='seeds')show('seeds');}),
 'seed-view':()=>{
  close();cancelPlan();scene.cx=-1;scene.cy=0;scene.zoom=2.5;
 },
 nature:()=>show('nature'),
 survey:value=>followTrace(Number(value)),
 observe:inspectTrace,
 'survey-centre':centreTrace,
 'plan-edit':source=>{
  const b=activeVillage(state).buildings[source];
  if(!b||busy)return;
  document.querySelector('.toast').classList.remove('visible');
  stopWorkVisit();plan=startPlan(state,b.type,source);picked={x:b.x,y:b.y};
  scene.cx=b.x;scene.cy=b.y;renderCallout();scene.canvas.focus({preventScroll:true});
 },
 'plan-flip':()=>{if(plan){plan.flipped=!plan.flipped;renderCallout();}},
 commons:()=>show('commons'),
 seasons:()=>{fairDraft=null;show('seasons');},
 'fair-slot':value=>{
  const n=Number(value),picks=fairDraft.picks;
  if(calendar(state).event!==fairDraft.event)return refreshFair();
  if(picks.includes(n))picks.splice(picks.indexOf(n),1);
  else if(picks.length<3)picks.push(n);
  else return toast('Chạm lại một ô đã chọn để bỏ ô đó nhé.');
  renderDialog();
 },
 'fair-again':()=>{fairDraft.replay=true;fairDraft.picks=[];show('seasons');},
 'fair-finish':token=>{
  const picks=[...fairDraft.picks];
  if(picks.length!==3)return toast('Em hãy chọn đủ 3 ô nhé.');
  transact(s=>finishFair(s,token,picks),r=>{
   if(layer!=='seasons')return;
   if(!r.correct)return toast(r.message);
   fairDraft=null;show('seasons');sound('festival');
   toast(r.readOnly?'Đúng rồi! Em đã có dấu hội này.':'Em đã nhận một dấu hội mới!','success');
  });
 },
 'fair-bread':token=>transact(s=>shareBread(s,token),()=>{
  if(layer==='seasons'){renderDialog();sound('good');toast('Đã góp 1 bánh · +3 điểm ngoại giao','success');}
 }),
 space:()=>{flight=newFlight(state);show('space');},
 'flight-option':value=>{
  if(layer!=='space'||busy||flight.done)return;
  const [key,choice]=value.split('/');
  if(!['to','out','back','size'].includes(key))return;
  flight[key]=choice;
  if(key==='out'&&flight.back===choice)flight.back='empty';
  renderDialog();
 },
 fly:token=>transact(s=>fly(s,token),done=>{
  if(layer==='space'){flight.done=done;show('space');sound('good');}
 }),
 'bread-routes':()=>show('bread-routes'),
 'move-bread':token=>transact(s=>moveBread(s,token),()=>{
  show('bread-routes');
  sound('good');
  if(token.endsWith('/return'))toast('Bánh đã về kho.','success');
 }),
 'village-action':v=>transact(s=>changeVillage(s,v),()=>{
  renderDialog();sound('good');
  const special=v.includes('/special/');
  if(special)dialog.querySelector('.local-kitchen summary')?.focus({preventScroll:true});
  toast(special?'Mẻ mới đã vào bếp. Đã dùng 1 kiện dụng cụ.':'Đã ghi vào sổ làng.','success');
 }),
 saves:()=>openSaves(state,stored,warning),
 flowerFair:()=>show('flowerFair'),
 'fair-choice':v=>{const [step,choice]=v.split('/').map(Number);transact(s=>fairDecision(s,step,choice),r=>{if(r.message){toast(r.message);return;}show('flowerFair');sound(step===2?'festival':'good');});},
 'toggle-plot':()=>{compactPlot=!compactPlot;renderCallout();document.querySelector('.plot-toggle')?.focus({preventScroll:true});},
 'fair-review':v=>{const q=state.cup?.skills?.[v];if(q&&state.cup.marks.length===rounds)ask(q.subject,q.skill,true);},
 'visit-work':beginWorkVisit,
 'visit-arrive':()=>{if(scene.visit)scene.visit.atWork=true;},
 'visit-stop':()=>{stopWorkVisit();renderCallout();scene.canvas.focus({preventScroll:true});},
 parent:()=>{reportFilter={};show('parent');},
 duo:()=>{duoStep=0;duoChosen=[];duoRoundNumber=state.duoWins||0;show('duo');},
 'duo-next':()=>{duoStep=Math.min(2,duoStep+1);show('duo');},
 'duo-lamp':v=>{const n=Number(v);if(!duoChosen.includes(n))duoChosen.push(n);renderDialog();},
 'duo-undo':()=>{duoChosen.pop();renderDialog();},
 'duo-check':()=>transact(s=>finishDuo(s,duoRoundNumber,duoChosen),r=>{if(!r.correct){toast('Đọc lại từng lời nhắn rồi gỡ đèn để đổi chỗ nhé.');return;}duoStep=3;show('duo');sound('festival');}),
 'pin-project':v=>transact(s=>{activeVillage(s).planned=v;},()=>{show('build');toast('Đã ghim công trình cho làng này.');}),
 'history-celebrate':v=>transact(s=>celebratePeriod(s,Number(v)),()=>{
  sound('festival');renderDialog();
  focusStage(timeline(state).findIndex(row=>row.period===Number(v)));
  toast('Làng đã hoàn thành hoạt động cộng đồng.','success');
 }),
 development:()=>show('development'),
 'stage-jump':v=>focusStage(Number(v)),
 'development-study':subject=>{
  const skill=SKILLS[subject].find(skill=>skill.rank<=Math.min(2,state.era+1)&&!appliedSkill(state,subject,skill.id));
  const pending=state.pending?.subject===subject?questionFrom(state):null;
  const resume=pending&&pending.skill===skill?.id;
  ask(subject,skill?.id||'',!resume);
 },
 adviser:()=>show('adviser'),
 'advice-plot':v=>{const [x,y]=v.split(',').map(Number);close();scene.cx=x;scene.cy=y;tileClick({x,y});},
 trail:()=>{trailTokens=[];trailMessage='';show('trail');},
 'trail-view':()=>{close();if(state.active!==state.origin){transact(s=>{s.active=s.origin;},()=>{scene.cx=-1;scene.cy=0;scene.zoom=1.65;});}else{scene.cx=-1;scene.cy=0;scene.zoom=1.65;}},
 'trail-piece':v=>{const q=trail(state);if(q&&trailTokens.length<q.slots){trailTokens.push(q.tokens[Number(v)]);trailMessage='';renderDialog();}},
 'trail-undo':()=>{trailTokens.pop();trailMessage='';renderDialog();},
 'trail-hint':()=>{trailMessage=trail(state)?.hint||'';renderDialog();},
 'trail-check':()=>{const stage=state.puzzleStage||0,tokens=[...trailTokens];transact(s=>unlock(s,stage,tokens),r=>{if(r.correct){trailTokens=[];trailMessage='';sound('good');renderDialog();toast('Mở khóa thành công · +'+r.amount+' '+CURRENCIES[r.subject],'success');}else{trailMessage='Khóa chưa mở. '+trail(state).hint;renderDialog();}});},
 'field-go':travel,'field-action':fieldAction,archive:()=>show('archive'),
 neighbours:()=>show('neighbours'),
 'visit-neighbour':v=>{neighbourIndex=Number(v);show('neighbour');},
 'neighbour-turn':()=>neighbourScene?.turn(1),
 'neighbour-in':()=>neighbourScene?.changeZoom(1),
 'neighbour-out':()=>neighbourScene?.changeZoom(-1),
 'begin-cup':v=>transact(s=>beginCup(s,Number(v)),()=>show('neighbours')),
 'cup-study':()=>{const turn=state.cup?.marks.length??0;ask(state.pending?.subject??subjects[turn%subjects.length]);},
 journal:()=>show('journal'),
 tailor:()=>{previewItem=null;show('tailor');},
 'visit-guide':v=>{visiting=Number(v);if(!visiting)travel('cake');else show('visit');},
 'take-path':v=>{const [i,path]=v.split(',').map(Number);transact(s=>takePath(s,i,path),()=>show('visit'));},
 'guide-study':v=>{const i=Number(v),r=state.journal?.[i];if(r)ask(guides[i].paths[r.path][1],'',false,undefined,i);},
 'return-guide':v=>transact(s=>finishVisit(s,Number(v)),()=>{sound('festival');show('visit');}),
 'try-item':v=>{previewItem=Number(v);renderDialog();dialog.querySelector('.fitting-room')?.scrollIntoView({block:'nearest'});},
 'new-rack':v=>transact(s=>changeRack(s,Number(v)),()=>{previewItem=null;renderDialog();}),
 buy:v=>transact(s=>buy(s,Number(v)),()=>{sound('good');renderDialog();toast('Đã cất món mới vào tủ đồ.','success');}),
 wear:v=>transact(s=>wear(s,Number(v)),()=>{previewItem=null;renderDialog();}),

 step:v=>{setup.phase=Number(v);startScreen('step',v);},
 planet:v=>{setup.planet=v;startScreen('planet',v);},
 terrain:v=>{setup.terrain=v;startScreen('terrain',v);},
 race:v=>{setup.race=v;startScreen('race',v);},
 gender:v=>{setup.gender=v;startScreen('gender',v);},
 start:async()=>{
  if(busy)return;
  if(warning&&!confirm('Bản đang có không đọc được. Em có thể tải dữ liệu gốc trong Sổ lưu làng. Vẫn tạo làng mới?'))return;
  busy=true;
  const expected=stored;
  const seed=crypto.getRandomValues(new Uint32Array(1))[0];
  try{const draft=newGame(setup.planet,setup.terrain,setup.race,setup.gender,seed);
   await exclusive(()=>persist(draft,expected));
   state=draft;enterGame();
  }catch(e){toast(storageMessage(e),'error');}finally{busy=false;}
 },
 build:()=>{filter='all';show('build');},learn:()=>{const pend=state.pending;if(pend){resumeLesson(pend);}else learn.subject='';show('learn');},
 economy:()=>show('economy'),
 'cart-open':openCart,
 'cart-work':task=>{
  const t=trip(state);openCart();
  if(!t.task)actOnCart([state.active,t.rev,'activity',task].join('|'));
 },
 'cart-select':v=>{cartSelected=Number(v);renderDialog();},
 'cart-do':v=>actOnCart(v),
 'cart-listen':()=>{
  if(!window.speechSynthesis||!audio.canSpeak){toast(english(state,trip(state)));return;}
  const voice=new SpeechSynthesisUtterance(english(state,trip(state)));voice.lang='en-GB';voice.rate=.82;audio.speak(voice);
 },
 'pin-upgrade':pos=>transact(s=>{const v=activeVillage(s);if(!v.buildings[pos]||!upgrades(v.buildings[pos]))return 'Hãy chọn công trình khác.';v.promise=pos;},()=>{renderCallout();toast('Đã hẹn cho buổi sau.');}),
 'decorate':v=>economyAction(v,(s,k,n)=>decorate(s,k,Number(n))),
 'specialty':v=>economyAction(v,(s,k)=>pickSpecialty(s,k)),
 'practical-order':v=>economyAction(v,(s,k,n)=>practicalOrder(s,k,Number(n))),
 'school-order':v=>economyAction(v,(s,k)=>schoolOrder(s,k)),
 'send-cargo':v=>economyAction(v,(s,era,k,sent)=>sendCargo(s,Number(era),k,Number(sent))),
 'choose-stall':v=>economyAction(v,(s,k,n)=>chooseStall(s,k,Number(n))),
 'joint-delivery':v=>economyAction(v,(s,n)=>jointDelivery(s,Number(n))),
 villagers:()=>show('villagers'),
 'talk-resident':v=>openResident(Number(v)),
 'visit-friend':v=>openResident(Number(v),conversation?.id),
 'resident-gift':giveResident,
 'resident-topic':v=>{if(!currentSpeaker())return show('villagers');conversation.reply='';conversation.topic=v;conversation.from=undefined;refreshConversation();},
 'space-village':()=>{
  const draft=structuredClone(state);
  if(!spaceVillage(activeVillage(draft)))return;
  if(confirm('Giãn nhà, trường và vườn của làng này? Game sẽ sao lưu bố cục cũ trong Sổ lưu làng. Cấp công trình và tài nguyên được giữ nguyên.'))replaceWorld(draft);
 },
 'resident-follow':()=>{
  const walker=currentSpeaker();if(!walker)return show('villagers');
  close();picked=null;plan=null;
  if(scene.visit?.follow&&scene.visit.walker===walker){scene.canvas.focus({preventScroll:true});return;}
  scene.visit={follow:true,walker,name:identity(walker,activeVillage(state),localPeople()).name,destination:getBuildName(walker.job.type,state.race)};
  scene.residentId=walker.id;
  renderCallout();scene.canvas.focus({preventScroll:true});
 },
 'resident-work':()=>{const w=currentSpeaker();if(!w)return show('villagers');close();scene.cx=w.job.x;scene.cy=w.job.y;tileClick({x:w.job.x,y:w.job.y});},
 'help-resident':assistSpeaker,
 'shift-report':()=>show('shift-report'),
 'work-step':value=>{
  if(!scene.production?.replay)return;
  scene.production.step=value==='auto'?undefined:Number(value);
  scene.production.start=scene.clock||0;
  for(const control of document.querySelectorAll('[data-act="work-step"]'))control.setAttribute('aria-pressed',String(control.dataset.value===value));
 },
 'watch-shift':index=>{
  const site=scene.receipt?.sites[Number(index)];
  if(!canReplay(activeVillage(state),site))return show('shift-report');
  close();stopWorkVisit();plan=null;picked=null;renderCallout();
  scene.cx=site.x;scene.cy=site.y;scene.zoom=2.5;
  scene.startProduction([site],true);
  document.querySelector('#build-callout').innerHTML=replayCard(site,getBuildName(site.type,state.race),button,round,scene.period,scene.reduce);
  const controls=document.querySelectorAll('[data-act="work-step"]');
  scene.production.controls=controls;
  controls[scene.reduce?2:3].setAttribute('aria-pressed','true');
 },
 'plan-shift':value=>{
  const [key,arg]=value.split('/');
  if(key==='recipe'){shiftChoice.recipe=arg;shiftChoice.batches=1;}
  if(key==='batches')shiftChoice.batches=Number(arg);
  if(key==='kind')shiftChoice.kind=arg;
  if(key==='size')shiftChoice.one=arg==='one';
  renderDialog();
 },
 'serve-town':value=>transact(s=>openShift(s,value),()=>{show('shift-report');sound('good');}),
 barter:()=>transact(s=>barter(s,activeVillage(s)),()=>{show('economy');toast('Đã đổi ba giỏ thực phẩm lấy một kiện dụng cụ.');}),
 crop:op=>transact(s=>tend(s,activeVillage(s),op),()=>{show('economy');sound('good');}),
 'wild-view':()=>{close();const trail=scene.woodTrail;if(trail.length){[scene.cx,scene.cy]=trail[Math.floor(trail.length*.7)];scene.zoom=2;}},
 'see-service':()=>{close();scene.cx=-1;scene.cy=0;scene.zoom=Math.max(1.6,scene.zoom);picked={x:-1,y:0};plan=null;renderCallout();},
 'check-update':()=>offline.check(),'install-game':()=>offline.install(),
 village:()=>show('village'),quest:()=>show('quest'),world:()=>show('world'),settings:()=>show('settings'),about:()=>show('about'),reset:()=>show('reset'),
 coordinates:()=>show('coordinates'),close:()=>close(),filter:v=>{filter=v;renderDialog();},
 'build-pick':v=>{
  if(BUILDINGS[v].era>state.era){showError(`Em cần đạt thời kỳ ${ERAS[BUILDINGS[v].era]} để xây công trình này.`);return;}
  document.querySelector('.toast').classList.remove('visible');
  compactPlot=false;plan=startPlan(state,v);picked=null;close();renderCallout();scene.canvas.focus({preventScroll:true});
 },
 'cancel-build':cancelPlan,
 'commit-build':()=>{
  if(!picked||!plan||busy)return;
  const draft={...plan},tile={...picked};
  transact(s=>applyPlan(s,draft,tile),()=>{
   plan=null;picked=tile;renderCallout();sound('build');
   if(!draft.source)scene.constructionFx={...tile,start:scene.clock||0};
   toast(draft.source?'Đã lưu cách bố trí mới.':'Đội thợ đã nhận việc xây '+getBuildName(draft.type,state.race).toLowerCase()+'.','success');
  });
 },
 upgrade:track=>{
  if(!picked)return;
  const {x,y}=picked;
  stopWorkVisit();
  const planet=state.active,level=activeVillage(state).buildings[key(x,y)]?.level;
  transact(s=>s.active===planet&&activeVillage(s).buildings[key(x,y)]?.level===level?upgrade(s,x,y,track):'Công trình đã thay đổi.',()=>{renderCallout();scene.constructionFx={x,y,start:scene.clock||0};sound('build');toast(contribution(activeVillage(state).buildings[key(x,y)],state.race)+'.','success');});
 },
 'turn-world':()=>{scene.turn(1);if(plan)renderCallout();},
 'zoom-in':()=>scene.changeZoom(1),'zoom-out':()=>scene.changeZoom(-1),overview:()=>scene.overview(),centre:()=>{if(scene.watch)cancelPlan();scene.onManualPan();scene.recenter();},
 'zoom-region':()=>{close();scene.zoom=.52;scene.recenter();},
 'choose-subject':()=>{learn.subject='';show('learn');},
 'study-subject':v=>ask(v),
 'story-start':()=>villageStory(state).episode===1&&field(state).garden<4?travel('garden'):ask(dailyQuest(state).subject),
 'scratch-toggle':()=>{learn.pad=!learn.pad;renderDialog();},
 'erase-pad':()=>{learn.strokes=[];renderDialog();},
 'mark-word':v=>{const i=Number(v);learn.marks??=new Set();if(learn.marks.has(i))learn.marks.delete(i);else learn.marks.add(i);renderDialog();},
 listen:()=>{
  const q=learn.result?.q??questionFrom(state);
  if(!q?.passage||!window.speechSynthesis)return;
  if(!audio.canSpeak){toast('Em có thể bật Lời nói trong Cài đặt.');return;}
  const read=new SpeechSynthesisUtterance(q.passage.replace('____',learn.chosen||'blank'));
  read.lang='en-GB';read.rate=.84;audio.speak(read);
 },
 'next-question':()=>ask(learn.subject,learn.skill,true),
 'word-basket':v=>{if(!learn.result?.correct){learn.basket=Number(v);renderDialog();}},
 'pack-word':v=>{
  const q=questionFrom(state);if(!q||learn.result?.correct)return;
  const slot=learn.basket??0;learn.baskets??=['',''];
  learn.baskets[slot]=pieces(q,'pair')[Number(v)];learn.basket=1-slot;
  learn.chosen=learn.baskets.every(Boolean)?joinPieces(q,'pair',learn.baskets):'';
  learn.result=null;renderDialog();
 },
 'hang-digit':v=>{
  if(learn.result?.correct||learn.chosen.length>=12)return;
  learn.chosen+=v;learn.result=null;renderDialog();
 },
 'unhang':()=>{if(!learn.result?.correct){learn.chosen=learn.chosen.slice(0,-1);learn.result=null;renderDialog();}},
 'fill-garden':v=>{
  const q=questionFrom(state);if(!q||learn.result?.correct)return;
  learn.planted=Number(v);learn.chosen=v+'/'+q.answer.split('/')[1];learn.result=null;renderDialog();
 },
 'use-choices':()=>{learn.choice=true;learn.chosen='';learn.result=null;renderDialog();},
 extract:v=>{
  if(learn.result?.correct)return;
  const q=questionFrom(state),i=Number(v),r=learn.range;
  learn.range=r?.length===1?[r[0],i]:[i];
  learn.chosen=clean(words(q.passage).slice(Math.min(...learn.range),Math.max(...learn.range)+1).join(' '));
  learn.result=null;renderDialog();
 },
 piece:v=>{
  if(learn.result?.correct)return;
  const q=questionFrom(state),kind=challenge(q),bank=pieces(q,kind);
  learn.ids??=[];if(learn.ids.includes(Number(v)))return;
  learn.ids.push(Number(v));learn.chosen=joinPieces(q,kind,learn.ids.map(i=>bank[i]));learn.result=null;renderDialog();
 },
 'undo-piece':()=>{
  const q=questionFrom(state);if(!q)return;
  const kind=challenge(q),bank=pieces(q,kind);
  learn.range=null;learn.ids?.pop();learn.chosen=joinPieces(q,kind,(learn.ids||[]).map(i=>bank[i]));learn.result=null;renderDialog();
 },
 'pick-answer':v=>{
  const q=questionFrom(state);
  if(!q||learn.result?.correct)return;
  learn.chosen=q.options[Number(v)];learn.result=null;renderDialog();
 },
 hint:()=>useLessonHelp('hint'),
 'lesson-step':()=>useLessonHelp('step'),
 'lesson-try':v=>useLessonHelp('try',v),
 'lesson-solution':()=>useLessonHelp('solution'),
 'lesson-replace':()=>useLessonHelp('replace'),
 'check-answer':()=>{
  const q=questionFrom(state),option=learn.chosen,lesson=learn;
  if(!q||!option||q.id!==learn.subject+'-'+learn.serial)return;
  transact(s=>{
   const before=dailyQuest(s).progress;
   const result=submitLesson(s,q.id,option,Object.fromEntries(subjects.map(k=>[k,SUBJECTS[k].award])),!learn.choice&&challenge(q)!=='choice');
   if(result.error)return result;
   result.advanced=dailyQuest(s).progress>before;
   result.cupChanged=recordCup(s,result.correct,q);return result;
  },result=>{
   if(layer!=='learn'||learn!==lesson||learn.subject!==q.subject)return;
   learn.reaction=nextReaction(result.correct,learn.retried);
   if(!result.correct)learn.retried=true;
   learn.result=result;learn.advanced=result.advanced;renderDialog();
   const card=dialog.querySelector('.reaction');
   card.classList.add('react-now');
   card.focus({preventScroll:true});
   card.scrollIntoView({block:result.correct?'start':'nearest',behavior:'instant'});
   sound(result.correct?'cheer':'oops');
   if(result.correct)announce.textContent=`Em nhận ${result.amount} ${SUBJECTS[q.subject].currency}.`;
  });
 },
 claim:v=>{
  const st=villageStory(state);
  transact(s=>claim(s,v),()=>{
   if(v!==st.task.id){renderDialog();sound('good');toast('Phần thưởng đã vào kho chung.','success');return;}
   close();scene.recenter();scene.revealEpisode=st.episode;scene.revealTime=scene.clock||0;
   sound('festival');
   document.querySelector('#reveal').innerHTML=`<article class="village-reveal"><img alt="" src="${st.art}"><div><small>${st.book.title}</small><strong>${st.done}</strong>${price(st.task.reward)}${st.episode===0?colourChoices():''}</div>${round('end-reveal','close','Đóng lời nhắn')}</article>`;
  });
 },
 'lantern-colour':v=>{
  const entry=lanternColours[Number(v)];if(!entry)return;
  scene.lanternColour=entry[1];preferences.setItem('lang-lantern-'+state.seed,v);
  document.querySelectorAll('[data-act="lantern-colour"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===v)));
 },
 'end-reveal':()=>document.querySelector('#reveal').replaceChildren(),
 settle:v=>{worldForm={planet:v,terrain:'valley'};show('settle');},
 'settlement-terrain':v=>{worldForm.terrain=v;renderDialog();},
 found:()=>{
  const {planet,terrain}=worldForm;
  transact(s=>found(s,planet,terrain),()=>{close();syncGame(true);sound('build');toast(`Em đã lập làng trên ${PLANETS[planet].name}.`,'success');});
 },
 'switch-world':v=>transact(s=>{if(!s.worlds[v])return 'Làng này chưa được mở.';s.active=v;return '';},()=>{close();syncGame(true);}),
 'expand-land':()=>transact(s=>expand(s),()=>{renderDialog();toast('Làng đã có thêm đất xây dựng.','success');}),
 'change-sign':id=>{
  const input=dialog.querySelector('#coord-'+id);
  if(Number.isFinite(input.valueAsNumber))input.value=-input.valueAsNumber;
 },
 'coordinate-confirm':()=>{
  const x=document.querySelector('#coord-x').valueAsNumber,y=document.querySelector('#coord-y').valueAsNumber,r=activeVillage(state).radius;
  if(!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>r||Math.abs(y)>r){showError('Em hãy nhập hai số nguyên trong phạm vi làng.');return;}
  goToTile({x,y});
 },
 'square-show':()=>{close();startSquareShow(scene);},
 'join-event':()=>{const e=scene.event;if(!joinEvent(scene))return;document.querySelector('#life-notice').replaceChildren();sound('good');toast(e.words[2],'success');},
 'locate-mayor':()=>{close();scene.locateMayor();},
 fullscreen:()=>toggleFullscreen(),
 mute:()=>audio.update('muted','on',!audio.mix.muted),
 export:()=>download(encodeSave(state)),
 'reset-confirm':()=>replaceWorld(null)
};
app.addEventListener('click',e=>{
 const target=e.target.closest('button[data-act]');
 if(target)menuActions[target.dataset.act]?.(target.dataset.value);
});
app.addEventListener('dragstart',e=>{
 const b=e.target.closest('[data-cart-basket]');if(b)e.dataTransfer.setData('text/x-cart-basket',b.dataset.cartBasket);
});
app.addEventListener('dragover',e=>{if(e.target.closest('[data-cart-side]'))e.preventDefault();});
app.addEventListener('drop',e=>{
 const side=e.target.closest('[data-cart-side]');if(!side)return;
 e.preventDefault();const i=e.dataTransfer.getData('text/x-cart-basket');
 if(!['0','1','2'].includes(i))return;
 const [planet,rev]=side.dataset.value.split('|');actOnCart([planet,rev,'place',i+','+side.dataset.cartSide].join('|'));
});
app.addEventListener('toggle',e=>{if(!e.target.isConnected)return;if(e.target.matches('.model-case'))learn.modelOpen=e.target.open;if(e.target.matches('.study-settings'))learn.settingsOpen=e.target.open;},true);
app.addEventListener('input',e=>{
 const input=e.target;
 if(input.id==='lesson-number'){
  // Avoid rebuilding the dialog and interrupting the on-screen keyboard.
  const valid=/^\d{0,12}$/.test(input.value);
  learn.chosen=valid?input.value:'';
  learn.result=null;
  input.setAttribute('aria-invalid',String(!valid));
  dialog.querySelector('#number-error').textContent=valid?'':'Chỉ nhập các chữ số từ 0 đến 9.';
  dialog.querySelector('.lantern-wire').innerHTML=lanternDigits(learn.chosen);
  dialog.querySelector('[data-act="check-answer"]').disabled=!learn.chosen;
  dialog.querySelector('.reaction')?.remove();
  return;
 }
 if(input.name==='ribbon')updateCord(dialog);
 if(input.dataset.channel){audio.update(input.dataset.channel,'on',input.checked);return;}
 if(input.dataset.volume){audio.update(input.dataset.volume,'level',Number(input.value)/100);return;}
 if(input.id==='reduce-field'){preferences.setItem('lang-motion',input.checked?'reduce':'auto');motion();return;}
 if(!input.dataset.model)return;
 const q=learn.result?.q??questionFrom(state);if(!q)return;
 learn.modelValue=Number(input.value);
 const box=input.closest('.math-model'),total=Number(input.max);
 if(input.dataset.model==='split'){
  const second=total-learn.modelValue,bar=box.querySelector('.split-bars i');
  bar.style.width=100*learn.modelValue/total+'%';bar.textContent=learn.modelValue;
  box.querySelector('.split-bars b').textContent=second;box.querySelector('output').textContent=`Hai tổ chênh nhau ${learn.modelValue-second} đồ vật.`;
 }else{
  box.querySelectorAll('.fraction-garden i').forEach((v,i)=>v.classList.toggle('painted',i<learn.modelValue));
  box.querySelector('output').textContent=`Đã tô ${learn.modelValue} trong ${total} phần bằng nhau.`;
 }
});
app.addEventListener('keydown',e=>{
 if((plan||scene.watch)&&!dialog.open&&e.key==='Escape'){e.preventDefault();cancelPlan();}
});
app.addEventListener('change',async e=>{
 const {id,value}=e.target;
 if(layer==='parent'&&(id==='report-days'||id==='report-subject')){
  reportFilter={days:Number(dialog.querySelector('#report-days').value),subject:dialog.querySelector('#report-subject').value};
  renderDialog();
  document.getElementById(id).focus();
  return;
 }
 if(plan&&(id==='plan-gate'||id==='plan-ornament')){
  if(id==='plan-gate')plan.gate=value===''?undefined:Number(value);
  else plan.ornament=value==='none'?undefined:value;
  renderCallout();document.getElementById(id).focus({preventScroll:true});return;
 }
 if(e.target.id==='map-mode'){
  scene.setGraphics(e.target.value);
  preferences.setItem('lang-map-mode',scene.budget.mode);
  close();toast('Đã đổi chế độ vẽ bản đồ.');return;
 }
 if(id==='wild-hour'&&scene.watch){
  scene.watch.preview=value;scene.watch.previewStart=Math.floor(Date.now()/1000);return;
 }
 if(e.target.id==='day-preview'&&scene.visit?.follow){
  scene.visit.preview=e.target.value;scene.visit.previewStart=Math.floor(Date.now()/1000);return;
 }
 if(e.target.id==='sky-preset'){
  scene.skyPreset=e.target.value;
  if(scene.visit?.follow){scene.visit.preview='';renderCallout();}
  close();return;
 }
 if(e.target.id==='study-difficulty'){ask(learn.subject,learn.skill,true,e.target.value);return;}
 if(e.target.id==='study-skill'){ask(learn.subject,e.target.value,true);return;}
});
window.addEventListener('beforeprint',()=>preparePrint(dialog));
window.addEventListener('storage',e=>{
 if(e.key!==STORAGE_KEY&&e.key!==null)return;
 const {state:current,raw}=inspect();
 if(raw===stored)return;
 if(!current||!state||current.seed!==state.seed||mode!=='game'){location.reload();return;}
 if(scene.watch)cancelPlan();
 if(plan){cancelPlan();toast('Làng vừa thay đổi ở thẻ khác. Em hãy chọn lại ô.');}
 stored=raw;
 const moved=current.active!==state.active;
 state=current;syncGame(moved);
 if(layer==='model'){
  close();
  toast('Làng vừa thay đổi ở thẻ khác. Em hãy mở lại sa bàn.');
 }
 if(layer==='space'){
  close();
  toast('Làng đã thay đổi ở thẻ khác. Em hãy xem lại chuyến tàu.');
 }
 if(layer==='room'){
  close();
  toast('Làng đã thay đổi ở thẻ khác. Em hãy vào lại phòng.');
 }
 if(layer==='economy')shiftChoice={};
 if(layer==='learn'&&learn.subject&&current.pending?.subject!==learn.subject){learn.subject='';learn.result=null;}
 if(layer==='learn'&&learn.subject&&current.pending&&current.pending.serial!==learn.serial)resumeLesson(current.pending);
 if(dialog.open&&layer)renderDialog();
});
const offline=connectOffline(toast);
if(state){enterGame();mirror(state,true);}else startScreen();
