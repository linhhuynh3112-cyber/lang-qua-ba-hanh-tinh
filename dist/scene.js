import {startWorld,terrainHit} from './world-view.js';
import {turnOffset} from './world-geometry.js';
import {invitation} from './kite.js';
import {paintKite} from './kite-art.js';
import {survey} from './wildlife.js';
import {marker,paintWatch,paintTraces} from './wildlife-view.js';
import {landmark} from './epoch-art.js';
import {paintProduction,canReplay} from './production.js';
import {lampSites,castVector,actorShadow,lanterns} from './lighting.js';
import {FrameBudget} from './frame-budget.js';
import {localWork} from './period-life.js';
import {cartLabel,cartResident,paintCartLandmarks} from './cart-map.js';
import {tradeFor} from './villagers.js';
import {paintTool} from './trade-art.js';
import {buildProgress,carrier,cropStage,workLabels} from './village-work.js';
import {groundScroll} from './ground-scroll.js';
import {visibleTiles,indexTerrain,tileUnderPointer} from './map-view.js';
import {frontage,seedFlowers,festival,overhead,plotDetails} from './village-details.js';
import {activityNames,meetNeighbours,paintActivity} from './resident-life.js';
import {bindMapGestures} from './map-gestures.js';
import {campArt} from './camp-art.js';
import {isCamp} from './camp.js';
import {buildingImage,buildingRevision} from './era-buildings.js';
import {paintService,paintCargo} from './service-scene.js';
import {stepEvent,paintEvent} from './life-events.js';
import {addMayor,mayorId,mayorSheet,paintMayor} from './mayor-map.js';
import {mapGuides,paintGuide} from './guide-map.js';
import {previewSky} from './earth-light.js';
import {climate,groundLight,paintSky,villageLife} from './climate.js';
import {bridgeEnds,paintBridge,walkingHeight} from './bridge.js';
import {paintLetter,paintVillageEffects,paintPlazaLights,paintFloatingLights} from './village-effects.js';
import {BUILDINGS, RACES, starter, noise, terrainAt, inVillage, key} from './world.js';
import {dayFrame} from './resident-routines.js';
import {findWalk,makeResidents,connectResidents,poseAt} from './residents.js';
import {paintResident,residentSheet,residentHeight,periodSheet} from './art.js';
import {drawScenery,sceneryRevision} from './block-scenery.js';
import {paintGround,streetMap} from './landscape.js';

function polygon(c,pts,fill){
 c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();
 if(fill){c.fillStyle=fill;c.fill();}
}
function line(c,points,color,width=1){
 c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function oval(c,x,y,rx,ry,color){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function drawBuilding(c,x,y,u,b,race,era,questGarden=false,period=4,motif,planet){
 if(b.type==='path'){
  polygon(c,[[x,y-u*.16],[x+u*.32,y],[x,y+u*.16],[x-u*.32,y]],'#efbf72');
  return;
 }
 if(b.type==='bridge'){paintBridge(c,x,y,u,b,[0,0],false,era);paintBridge(c,x,y,u,b,[0,0],true,era);return;}
 if(isCamp(b.type,planet,race,period)){
  const width=u*(1+.087*(b.level-1));
  c.drawImage(campArt(b.type,b.gate??(b.flipped?0:1)),x-width/2,y-width,width,width*1.25);
  plotDetails(c,x,y,u,b);
  return;
 }
 const name=questGarden?'garden-beds':b.type==='house'&&['fairy','woodland'].includes(race)?'wood-house':b.type;
 const img=buildingImage(name,era,period);
 if(!img?.naturalWidth)return;
 const width=({school:1.17,hall:1.06,centre:1.06,garden:.90,'garden-beds':.90,pond:.90,plaza:.90,house:.92,'wood-house':.92}[name]??.94)*u*(1+.087*(b.level-1));
 const height=width*img.naturalHeight/img.naturalWidth;
 c.save();
 if(b.flipped){c.translate(2*x,0);c.scale(-1,1);}
 c.drawImage(img,x-width*.5,y-height+width*.23,width,height);c.restore();
 // Replace the usual awning so that it cannot cover the new landmark.
 if(motif&&b.type==='school')landmark(c,x-width*.14,y-width*.045,width*.78,motif);
 else if(motif&&b.type==='plaza')landmark(c,x,y,width,motif);
 else if(period>=4)frontage(c,x,y,width,b,race,era);
 if(period>=4&&race!=='human'&&['school','hall','market','workshop','house'].includes(b.type)){
  const xx=x+width*.31,yy=y+width*.075;
  line(c,[[xx,yy],[xx,yy-width*.29]],'#58413d',Math.max(1,width*.014));
  polygon(c,[[xx,yy-width*.29],[xx+width*.11,yy-width*.25],[xx+width*.11,yy-width*.16],[xx,yy-width*.20]],RACES[race].colour);
 }
 plotDetails(c,x,y,u,b);
}
function paintFlowerBeds(c,x,y,u,field,colours,time){
 if(!field.garden)return;
 c.save();
 line(c,[[x-u*.34,y-u*.075],[x,y+u*.1],[x+u*.34,y-u*.075]],'#42c3c2',u*.022);
 for(let bed=0;bed<2;bed++){
  const cx=x+(bed-.5)*u*.29;
  for(const [dx,dy] of [[-.04,-.05],[.07,-.02],[-.08,.006],[.035,.04]]){
   const px=cx+dx*u,py=y+dy*u-u*.05;
   c.fillStyle='#368853';c.fillRect(px-u*.012,py-u*.06,u*.023,u*.07);
   c.fillStyle='#70c44f';c.fillRect(px+u*.01,py-u*.033,u*.029,u*.016);
   const id=field.beds[bed];if(id==null)continue;
   const bloom=py-u*.075;
   c.fillStyle=colours[bed];
   if(id===2){
    c.fillRect(px-u*.035,bloom-u*.011,u*.07,u*.033);
    c.fillRect(px-u*.025,bloom-u*.034,u*.03,u*.035);
   }else{
    const petals=id===1?5:8;
    for(let k=0;k<petals;k++){
     const a=k*Math.PI*2/petals;
     c.fillRect(px+Math.cos(a)*u*.024-u*.012,bloom+Math.sin(a)*u*.019-u*.01,u*.026,u*.023);
    }
    c.fillStyle='#efae37';c.fillRect(px-u*.011,bloom-u*.008,u*.023,u*.019);
   }
  }
 }
 if(field.garden===4){
  const px=x+(field.route?1:-1)*u*.16,py=y-u*.22+Math.sin(time*.002)*u*.018;
  const wing=u*(.03+.026*Math.abs(Math.cos(time*.005)));
  c.fillStyle='#ffb33e';c.fillRect(px-wing,py-u*.024,wing,u*.032);c.fillRect(px,py-u*.04,wing,u*.035);
  c.fillStyle='#6b4554';c.fillRect(px-u*.008,py-u*.03,u*.016,u*.055);
 }
 c.restore();
}
export class Scene {
 constructor(canvas,onTap,mode){
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.onTap=onTap;this.zoom=1;this.cx=0;this.cy=0;
  this.visible=[];this.dpr=1;this.width=0;this.height=0;this.selected=null;this.placement=false;this.hover=null;
  this.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.resize=new ResizeObserver(()=>this.size());this.resize.observe(canvas);
  bindMapGestures(this,canvas);
  canvas.addEventListener('pointerleave',()=>{this.hover=null;});
  canvas.addEventListener('wheel',e=>{e.preventDefault();this.changeZoom(e.deltaY<0?1:-1);},{passive:false});
  const budget=this.budget=new FrameBudget(mode);
  this.renderScale=budget.scale;
  this.yaw=0;
  this.setGraphics(mode);
  let clock=0;
  this.tick=time=>{
   this.frameId=null;
   if(!this.canvas.isConnected){this.dispose();return;}
   if(this.paused)return;
   if(document.hidden||this.guestView&&!this.canvas.closest('dialog')?.open)budget.suspend();
   else if(this.v&&this.width&&this.height&&budget.due(time)){
    if(budget.last!==null){
     const dt=Math.min(time-budget.last,80);
     if(!this.eventsPaused)this.eventTime=(this.eventTime||0)+dt;
     if(!this.reduce)clock+=dt;
    }
    if(this.renderScale!==budget.scale){this.renderScale=budget.scale;this.size();}
    const start=performance.now();
    this.draw(clock);
    budget.record(time,performance.now()-start);
   }
   if(!this.paused)this.frameId=requestAnimationFrame(this.tick);
  };
  this.frameId=requestAnimationFrame(this.tick);
 }
 setGraphics(mode){
  this.requestedMode=mode;this.budget.setMode(mode);
  if(!this.canvas.matches('#scene,.visiting-map'))return;
  const wanted=mode!=='eco';
  if(wanted&&!this.world)this.world=startWorld(this);
  if(!wanted||!this.world){
   this.world?.dispose();this.world=null;
   this.yaw=0;this.cacheKey=null;this.lastPaint=null;
  }
  this.canvas.dataset.renderer=this.world?'webgl':'canvas';
  this.canvas.classList.toggle('over-world',!!this.world);
  this.onGraphics?.(!!this.world);
 }
 dispose(){
  this.paused=true;this.resize.disconnect();this.world?.dispose();this.world=null;
 }
 turn(step){
  if(!this.world)return;
  this.yaw=((Math.round(this.yaw/(Math.PI/2))+step+4)%4)*Math.PI/2;
  this.hover=null;
 }
 set paused(value){
  this.stopped=value;
  if(value){
   if(this.frameId!=null)cancelAnimationFrame(this.frameId);
   this.frameId=null;this.budget.suspend();
  }else if(this.frameId==null)this.frameId=requestAnimationFrame(this.tick);
 }
 get paused(){return !!this.stopped;}
 size(){
  const box=this.canvas.getBoundingClientRect();this.width=box.width;this.height=box.height;
  const pad=Math.min(160,box.width*.19);
  this.dpr=this.renderScale*Math.min(devicePixelRatio||1,3,Math.sqrt(7500000/Math.max(1,(box.width+2*pad)*(box.height+2*pad))));
  const width=Math.max(1,Math.round(box.width*this.dpr)),height=Math.max(1,Math.round(box.height*this.dpr));
  if(this.canvas.width!==width)this.canvas.width=width;
  if(this.canvas.height!==height)this.canvas.height=height;
 }
 unit(){return (this.width<580?70:88)*this.zoom;}
 changeZoom(delta){this.zoom=Math.max(.48,Math.min(2.7,this.zoom*(delta>0?1.2:.8333333)));}
 overview(){this.zoom=this.zoom<=.62?1:.52;}
 recenter(){
  if(this.v?.layout===2){this.cx=-2.1;this.cy=-1.8;}
  else{this.cx=-1.85;this.cy=-.85;}
 }
 limit(){
  const n=this.v.radius+2;this.cx=Math.max(-n,Math.min(n,this.cx));this.cy=Math.max(-n,Math.min(n,this.cy));
 }
 step(dx,dy){
  if(!this.v)return;
  const [x,y]=turnOffset(this.yaw,dx,dy);
  this.cx+=Math.round(x);this.cy+=Math.round(y);this.limit();
 }
 startProduction(sites,replay=false){
  this.production={replay,start:this.clock||0,sites:new Map(sites.filter(s=>canReplay(this.v,s)).map(s=>[key(s.x,s.y),s]))};
 }
 use(v,race,reset,era=0,period=era+4,motif){
  if(reset||this.v?.planet!==v.planet||this.v?.seed!==v.seed){this.receipt=null;this.production=null;}
  else if(this.v!==v)this.production=null;
  this.period=period;this.motif=motif;
  this.kitePlan=v.kite?invitation(v):null;
  this.era=era;
  if(this.v&&this.v.layout!==v.layout)reset=true;
  if(!this.v||this.v.layout!==v.layout){
   const width=this.canvas.getBoundingClientRect().width||window.innerWidth;
   this.zoom=v.layout===2?Math.min(1.65,width/((width<580?70:88)*5.25)):width<=360?1.18:width<580?1.35:1.65;
  }
  if(!this.guestView&&(reset||!this.traces||this.v?.planet!==v.planet||this.v?.seed!==v.seed||
    this.v?.foundSites?.join()!==v.foundSites?.join()))this.traces=survey(v);
  this.v=v;this.race=race;this.residentArt=residentSheet(race,era);this.strides=periodSheet(race);
  if(reset){this.renderSky=null;this.visit=null;this.event=null;this.nextEvent=null;this.eventChanged?.(null);this.residentId=null;this.recenter();this.selected=null;this.hover=null;}
  const sig=[v.seed,v.planet,v.terrain,v.layout,v.radius,race,era,period,motif].join(':')+'|'+Object.values(v.buildings).map(b=>[b.type,b.x,b.y,b.level,b.flipped,b.gate,b.ornament].join(':')).join('|');
  if(reset||this.routeSig!==sig){this.routeSig=sig;
   const depot=v.buildings['-1,0'];
   const garden=starter(v,'garden');
   this.cartWalk=depot&&garden?findWalk(v,depot,garden):[];
   if(depot&&!this.cartWalk.length)this.cartWalk=[[depot.x,depot.y]];
   this.woodTrail=[];
   if(depot&&v.planet==='earth'){
    for(const [x,y] of [[-5,-2],[4,-3],[-3,5],[5,2]]){
     if(v.buildings[key(x,y)]||terrainAt(v,x,y).wet)continue;
     const path=findWalk(v,depot,{x,y});if(path.length>=4){this.woodTrail=path;break;}
    }
   }
   const market=Object.values(v.buildings).find(b=>b.type==='market')||starter(v,'garden');
   this.marketRoute=depot&&market?findWalk(v,market,depot):[];
   this.jobs=Object.values(v.buildings).filter(b=>buildProgress(b)<1).map((b,i)=>({b,id:500+i,route:depot?findWalk(v,depot,b):[]}));
   this.guides=this.guestView?[]:mapGuides(v,race,era);
   const next=makeResidents(v,race);
   if(!this.guestView){this.mayorArt=mayorSheet(race,era);addMayor(next);}
   // The mayor keeps the original loop. dayFrame reroutes residents from their last pose.
   if(!reset&&this.walkers)connectResidents(v,this.walkers,next.filter(w=>w.id===mayorId),this.clock??0,this.traffic);
   const previous=this.traffic;
   this.traffic=new Map();
   if(!reset&&previous)for(const w of next){
    const prior=previous.get(w.id);
    if(prior&&!w.transfer)this.traffic.set(w.id,{...prior,delay:0});
   }
   this.residentPoses=null;this.walkers=next;this.streets=streetMap(this.walkers,v);this.terrainCache=new Map();this.cacheKey=null;
  }
 }
 tile(x,y){
  const k=key(x,y),c=this.terrainCache;
  if(!c.has(k)){if(c.size>26000)c.clear();c.set(k,terrainAt(this.v,x,y));}
  return c.get(k);
 }
 project(x,y,h=0){
  const u=this.unit(),[a,b]=turnOffset(-this.yaw,x-this.cx,y-this.cy);
  return [this.width*.49+(a-b)*u*.5,this.height*.49+(a+b)*u*.25-h*u*.20];
 }
 worldToScreen(x,y){
  return this.project(x,y,this.tile(x,y).height);
 }
 hit(x,y){
  return this.world?terrainHit(this,x,y):tileUnderPointer(this,this.hitIndex,x,y);
 }
 // Retain the painted ground and scenery across frames. A padded view lets a
 // short camera drag scroll the painting without rebuilding hundreds of tiles.
 rebuild(scroll){
  const u=this.unit(),pad=this.pad,w=this.width,h=this.height,d=this.dpr;
  this.anchor=[this.cx,this.cy];
  this.waterDirty=true;this.visible=visibleTiles(this);
  this.hitIndex=indexTerrain(this.visible);
  const layer=this.layer??=document.createElement('canvas');
  if(!scroll){
   layer.width=Math.ceil((w+2*pad)*d);layer.height=Math.ceil((h+2*pad)*d);
  }
  const ctx=layer.getContext('2d');
  ctx.save();
  if(scroll){
   const {dx,dy,x,y,width,height}=scroll;
   // Integer device pixels avoid progressive blurring during long drags.
   ctx.drawImage(layer,dx,dy);
   ctx.beginPath();ctx.rect(0,0,layer.width,layer.height);ctx.rect(x,y,width,height);
   ctx.clip('evenodd');
  }
  ctx.setTransform(d,0,0,d,pad*d,pad*d);ctx.imageSmoothingQuality='high';
  paintGround(this,ctx,scroll?.overlap);
  ctx.restore();
  this.refreshObjects();
 }
 refreshObjects(){
  const u=this.unit();
  this.artKey=buildingRevision+'|'+sceneryRevision;
  this.shadowKey=null;
  this.objects=[];this.ripples=[];
  for(const t of this.visible){
   const b=this.v.buildings[key(t.x,t.y)],drawTree=t.vegetation&&(!inVillage(this.v,t.x,t.y)||Math.abs(t.x)+Math.abs(t.y)>5);
   if(t.wet&&!b&&t.detail>.64)this.ripples.push(t);
   const decor=!b&&this.v.planet==='earth'&&!this.streets.has(key(t.x,t.y))?this.decoration(t):null;
   if(b?.type==='path'||(!b&&!drawTree&&!decor)) continue;
   const bridge=b?.type==='bridge',depth=t.x+t.y-(bridge ? .95 : 0);
   const o={t,b,depth,decor,variation:noise(this.v.seed+137,t.x,t.y)};
   if(bridge)o.ends=bridgeEnds(this,b);
   this.objects.push(o);
   if(bridge)this.objects.push({...o,depth:t.x+t.y+.95,rail:true});
   if(b?.type==='plaza'&&t.x===-1&&t.y===0)this.objects.push({...o,depth:depth+.12,lights:true});
  }
  this.objects.sort((a,b)=>a.depth-b.depth||a.t.x-b.t.x);
  this.masks=new Map();
  this.sceneryRows=[];
  for(const o of this.objects){
   const depth=Math.floor(o.depth),last=this.sceneryRows.at(-1);
   if(last&&last.depth===depth)last.items.push(o);
   else this.sceneryRows.push({depth,items:[o]});
  }
  // Bound overview caches on high-density screens. Sparse rows draw directly.
  let remainingPixels=2500000;
  for(const row of this.sceneryRows){
   if(row.items.length<10||u>78||row.items.some(o=>o.b&&buildProgress(o.b)<1||o.lights||o.b?.type==='garden'&&o.b.starter))continue;
   const xs=row.items.map(o=>o.t.sx),ys=row.items.map(o=>o.t.sy);
   row.left=Math.floor(Math.min(...xs)-u);row.top=Math.floor(Math.min(...ys)-2.6*u);
   const right=Math.ceil(Math.max(...xs)+u),bottom=Math.ceil(Math.max(...ys)+u);
   const scale=this.dpr,width=Math.ceil((right-row.left)*scale),height=Math.ceil((bottom-row.top)*scale);
   if(width*height>remainingPixels)continue;
   remainingPixels-=width*height;
   const bitmap=document.createElement('canvas');bitmap.width=width;bitmap.height=height;
   const rc=bitmap.getContext('2d');rc.setTransform(scale,0,0,scale,-row.left*scale,-row.top*scale);rc.imageSmoothingQuality='high';
   for(const o of row.items)this.paintItem(rc,o);
   row.bitmap=bitmap;row.scale=scale;
  }
 }
 decoration(t){
  const {x,y,wet,detail}=t;
  if(wet){
   if(detail>.80&&detail<.93)return 'lotus';
   if(y===1&&!this.tile(x+1,y).wet){
    const nearBridge=[-1,0,1].some(dx=>[-1,0,1].some(dy=>this.v.buildings[key(x+dx,y+dy)]?.type==='bridge'));
    if(!nearBridge)return 'sampan';
   }
   return null;
  }
  if(Math.abs(x)+Math.abs(y)>5&&!t.vegetation){
   const terrain=this.v.terrain;
   if(terrain==='plain'&&detail<.17)return 'paddy';
   if(terrain==='plateau'&&t.height>=3&&detail<.06)return 'rocks';
   if(terrain==='coast'&&t.shore&&detail<.08)return 'fence';
   if(terrain==='valley'&&detail<.055&&this.tile(x+1,y).wet)return 'bamboo';
  }
  if((x===1||x===2)&&(y===2||y===3))return 'paddy';
  if(x===0&&y===3)return 'buffalo';
  if(x===-3&&y===2)return 'flower-cart';
  if(x===-2&&y===2||this.v.layout!==2&&x===-3&&y===-3)return 'fence';
  return null;
 }
 paintItem(c,o,time=0){
  const {t,b}=o,{sx,sy,detail,stone}=t,u=this.unit(),earth=this.v.planet==='earth';
  if(o.lights){
   paintPlazaLights(this,c,sx,sy,time);
   paintService(c,sx,sy,u,this.v.service,this.era,time);
   festival(c,sx,sy,u,this.festivalLights,this.festivalSeed||0);
   if(this.seedFlowers)seedFlowers(c,sx,sy,u,b.flipped);
   return;
  }
  if(o.ends&&paintBridge(c,sx,sy,u,b,o.ends,o.rail,this.era))return;
  if(o.rail)return;
  if(o.decor){
   const bob=!this.reduce&&['lotus','sampan'].includes(o.decor)?Math.sin(time*.0017+t.x)*u*.009:0;
   drawScenery(c,o.decor,sx,sy+bob,u,0);return;
  }
  if(b){

   const questGarden=Boolean(this.fieldwork)&&b.type==='garden'&&b.starter;
   const kite=b.starter&&b.type===this.kitePlan?.place;
   const progress=buildProgress(b);
   if(progress<1){
    if(b.level>1)drawBuilding(c,sx,sy,u,{...b,level:b.level-1},this.race,this.era,questGarden,this.period,this.motif,this.v.planet);
    c.save();c.translate(sx,sy);c.scale(u,u);
    polygon(c,[[-.42,0],[0,-.2],[.42,0],[0,.2]],'#b98f5b');
    for(let i=0;i<3;i++){c.fillStyle='#906041';c.fillRect(-.31+i*.09,-.03,.075,.07);}
    if(progress>.48){c.strokeStyle='#663f29';c.lineWidth=.035;c.beginPath();
     for(const [x,y] of [[-.32,0],[0,.14],[.32,0]]){c.moveTo(x,y);c.lineTo(x,y-.35);}
     c.stroke();line(c,[[-.32,-.35],[0,-.21],[.32,-.35]],'#ba824d',.045);}
    c.restore();
    if(progress>.65){c.save();c.beginPath();c.rect(sx-u,sy-u*(progress-.65)*4,2*u,2*u);c.clip();drawBuilding(c,sx,sy,u,b,this.race,this.era,questGarden,this.period,this.motif,this.v.planet);c.restore();}
    if(kite)paintKite(c,sx,sy,u,this.v.kite,this.kitePlan);
    return;
   }
   drawBuilding(c,sx,sy,u,b,this.race,this.era,questGarden,this.period,this.motif,this.v.planet);
   if(b.type==='school'&&b.level>=2){
    const colors=['#6b9981','#4185ab','#8665ad'];
    c.fillStyle='#8a603c';c.fillRect(sx-u*.32,sy,u*.30,u*.05);
    for(let i=0;i<4;i++){c.fillStyle=colors[((this.v.bookCover||0)+i)%3];c.fillRect(sx+u*(-.31+i*.07),sy-u*.09,u*.05,u*.10);}
    if(b.track){c.fillStyle=b.track==='food'?'#70984a':'#496887';c.fillRect(sx-u*.12,sy-u*.18,u*.16,u*.08);}
   }
   if(b.type==='plaza'&&b.starter){
    const chapter=this.v.shipments?.[3]||{};
    const progress=['food','books','craft'].filter(k=>chapter[k]>0).length;
    for(let i=0;i<progress;i++){c.fillStyle=['#c89154','#669297','#7b829c'][i];c.fillRect(sx+u*(.12+i*.09),sy-u*.13,u*.085,u*.11);}
    if(this.v.stall||this.projectEra){
     const signX=sx+u*(this.motif ? .14 : -.34);
     c.fillStyle='#694e38';c.fillRect(signX,sy-u*.25,u*.025,u*.25);
     c.fillStyle=({food:'#d58e49',books:'#569b96',craft:'#8474ad'})[this.v.stall]||['#e6c577','#81ad91','#8785b4'][this.v.marketSign||0];
     c.fillRect(signX,sy-u*.25,u*.22,u*.10);
    }
   }
   if(questGarden&&this.v.crop){const stage=cropStage(this.v);for(let i=0;i<5;i++){
    const xx=sx+(i-2)*u*.08,yy=sy+u*.08;c.fillStyle=stage===3?'#eac34e':'#78ab4d';c.fillRect(xx,yy-(stage+1)*u*.025,u*.025,(stage+1)*u*.025);
   }}
   if(kite)paintKite(c,sx,sy,u,this.v.kite,this.kitePlan);
   if(questGarden)paintFlowerBeds(c,sx,sy,u*(1+.087*(b.level-1)),this.fieldwork,this.fieldColours,time);

   return;
  }
  const variant=o.variation,width=u*(.57+.29*variant);
  if(!earth){
   const moon=this.v.planet==='moon',i=Math.min(2,Math.floor(variant*3));
   const name=variant>.77?(moon?'moon-geode':'sandstone-arch'):(moon?['lunar-basalt','lunar-crater','lunar-split']:['mars-mesa','mars-fins','mars-shale'])[i];
   drawScenery(c,name,sx,sy,width*(.76+variant*.48),0,t.y%2===0);
   return;
  }
  const species=stone?'rocks':variant>.78?'banyan':detail>.92?'flame-tree':detail>.848?'bamboo':'fruit';
  c.save();
  if(!stone&&!this.reduce&&time){
   const phase=time*.00125+t.x*.8+t.y*.45,wind=this.weather?.sky==='wind'?1.7:1;
   const sway=(Math.sin(phase)*.023+Math.sin(phase*2.1)*.009)*wind;
   c.transform(1,0,sway,1,-sway*sy,0);
  }
  drawScenery(c,species,sx,sy,width*(species==='rocks'?.8:1.22),Math.min(3,Math.floor(variant*4)),t.x%2===0);
  c.restore();
 }
 drawGroundShadows(target,light,time,shiftX,shiftY){
  const {pad,width,height}=this;
  // One silhouette layer keeps overlapping shadows from darkening each other.
  const key=[light.dx.toFixed(2),light.dy.toFixed(2),
   this.jobs?.some(j=>buildProgress(j.b)<1)?Math.floor(Date.now()/1000):'ready'].join('|');
  if(this.shadowKey!==key){
   const layer=this.shadowLayer??=document.createElement('canvas');
   layer.width=Math.ceil(width+2*pad);layer.height=Math.ceil(height+2*pad);
   const c=layer.getContext('2d');
   for(const o of this.objects){
    if(o.lights)continue;
    const {sx,sy}=o.t;
    c.setTransform(1,0,-light.dx,-light.dy,sx+pad,sy+pad);
    c.translate(-sx,-sy);
    this.paintItem(c,o,time);
   }
   c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';
   c.fillStyle='#253344';c.fillRect(0,0,layer.width,layer.height);
   c.globalCompositeOperation='source-over';
   // Contact stays beneath the footprint even when the sun is directly overhead.
   const u=this.unit();
   c.globalAlpha=.78;c.beginPath();
   for(const {t,b,lights,rail,decor} of this.objects){
    if(lights||rail||t.wet||decor==='lotus'||decor==='sampan')continue;
    const x=t.sx+pad,y=t.sy+pad,r=u*(b?.34:decor?.14:.20);
    c.moveTo(x+r,y);c.ellipse(x,y,r,r*.39,0,0,Math.PI*2);
   }
   c.fill();this.shadowKey=key;
  }
  target.save();target.globalAlpha*=light.alpha;
  target.drawImage(this.shadowLayer,shiftX-pad,shiftY-pad);target.restore();
 }
 drawWater(target,time,shiftX,shiftY,light){
  if(!this.ripples.length)return;
  const u=this.unit(),d=this.dpr;
  const overlay=this.waterLayer??=document.createElement('canvas');
  const changed=overlay.width!==this.canvas.width||overlay.height!==this.canvas.height;
  if(changed){overlay.width=this.canvas.width;overlay.height=this.canvas.height;}
  const phase=[Math.floor(time/100),light.rain,light.lamps].join("|");
  if(changed||this.waterDirty||this.waterPhase!==phase||this.waterX!==shiftX||this.waterY!==shiftY||this.waterStory!==this.storyIndex){
   const c=overlay.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,overlay.width,overlay.height);
   c.setTransform(d,0,0,d,0,0);
  c.save();c.translate(shiftX,shiftY);
  if(this.waterClip)c.clip(this.waterClip,'evenodd');
  for(const bank of this.raisedBanks)c.clip(bank,'evenodd');
  c.translate(-shiftX,-shiftY);
  for(const t of this.ripples){
   if(t.sx+shiftX< -u||t.sx+shiftX>this.width+u||t.sy+shiftY< -u||t.sy+shiftY>this.height+u)continue;
   const beat=(time*.00019+t.detail*8)%1,rx=u*(.025+.105*beat);
   c.beginPath();c.ellipse(t.sx+shiftX,t.sy+shiftY,rx,rx*.27,0,.16,Math.PI*1.76);
   c.moveTo(t.sx+shiftX-u*.18+beat*u*.06,t.sy+shiftY+u*.065);c.quadraticCurveTo(t.sx+shiftX-u*.12,t.sy+shiftY+u*.044,t.sx+shiftX-u*.06+beat*u*.06,t.sy+shiftY+u*.062);
   c.lineWidth=Math.max(.65,u*.0085);c.strokeStyle='rgba(225,253,229,'+(.49*Math.sin(Math.PI*beat))+')';c.stroke();
  }
  if(!this.reduce)for(const tile of this.ripples){
   const f=(time/3400+tile.detail*39)%1;
   const x=tile.sx+shiftX+u*(f-.5)*.42,y=tile.sy+shiftY;
   const size=Math.sin(f*Math.PI)**6*u*.046;
   if(size<.6)continue;
   line(c,[[x-size,y],[x+size,y]],'#e2fff1ce',1.4);
   line(c,[[x,y-size*.7],[x,y+size*.7]],'#fffac7dc',1.3);
  }
  if(this.v.planet==='earth'){
   for(const t of this.ripples.slice(0,12)){
    const phase=time*.001+t.detail*41;
    const x=t.sx+shiftX+u*.19*Math.sin(phase),y=t.sy+shiftY+u*.04*Math.cos(phase);
    oval(c,x,y,u*.041,u*.016,'#f9a258cc');
    const tail=Math.cos(phase)>0?-1:1;
    polygon(c,[[x,y],[x+u*.069*tail,y-u*.022],[x+u*.069*tail,y+u*.022]],'#ee874388');
   }
  }
  if(!this.reduce&&this.budget.mode!=='eco'&&(light.rain||light.lamps)){
   c.save();
   for(const t of this.ripples){
    const x=t.sx+shiftX,y=t.sy+shiftY;
    if(x< -u||y< -u||x>this.width+u||y>this.height+u)continue;
    const f=(time/850+t.detail*73)%1;
    if(light.rain){
     c.globalAlpha=light.rain*(1-f);c.strokeStyle='#dcf8ff';c.lineWidth=1;
     c.beginPath();c.ellipse(x-u*.13,y,u*.13*f,u*.05*f,0,0,Math.PI*2);c.stroke();
    }
    if(light.lamps){
     c.globalAlpha=light.lamps*Math.sin(f*Math.PI)*.74;c.fillStyle='#c8efff';
     c.fillRect(x+u*.08*Math.cos(f*6),y+u*.08*f,u*.14,1.5);
    }
   }
   c.restore();
  }
  paintFloatingLights(this,c,time);c.restore();
   this.waterDirty=false;this.waterPhase=phase;this.waterX=shiftX;this.waterY=shiftY;this.waterStory=this.storyIndex;
  }
  target.drawImage(overlay,0,0,this.width,this.height);
 }
 draw(time){
  const c=this.ctx,u=this.unit(),d=this.dpr;
  const percent=Math.round(this.zoom*100);
  if(this.scaleLabel&&this.lastPercent!==percent){this.scaleLabel.textContent=percent+'%';this.lastPercent=percent;}
  if(!this.world&&this.pinching&&!this.visit&&this.lastPaint&&this.lastPaint.w===this.canvas.width&&this.lastPaint.h===this.canvas.height){
   const base=this.lastPaint,ratio=u/base.unit;
   const x=this.width*.49*(1-ratio)+(base.cx-this.cx-base.cy+this.cy)*u*.5;
   const y=this.height*.49*(1-ratio)+(base.cx-this.cx+base.cy-this.cy)*u*.25;
   // Reuse the last complete scene only while it covers every screen pixel.
   if(performance.now()-base.at<160&&ratio>=1&&ratio<1.35&&x<=0&&y<=0&&x+ratio*this.width>=this.width&&y+ratio*this.height>=this.height){
    if(!this.pinchBitmap){
     this.pinchBitmap=document.createElement('canvas');this.pinchBitmap.width=base.w;this.pinchBitmap.height=base.h;
     this.pinchBitmap.getContext('2d').drawImage(this.canvas,0,0);
    }
    c.setTransform(ratio,0,0,ratio,x*d,y*d);c.drawImage(this.pinchBitmap,0,0);return;
   }
  }
  this.pinchBitmap=null;if(!this.world)this.lastPaint={at:performance.now(),cx:this.cx,cy:this.cy,unit:u,w:this.canvas.width,h:this.canvas.height};
  this.peopleOnScreen=[];this.pad=Math.round(Math.min(160,this.width*.19));
  const cart=cartResident(this,time);
  const obstacles=cart?[...this.guides,cart]:this.guides;
  const stamp=Math.floor(Date.now()/1000),preview=this.watch?.preview||this.visit?.preview,preset=preview||this.skyPreset;
  const weatherKey=[stamp,this.v.planet,this.v.seed,preset].join('|');
  if(this.weatherKey!==weatherKey){
   this.weatherKey=weatherKey;this.weather=climate(this.v,stamp,preset);
  }
  if(this.lastPreset!==this.skyPreset){this.lastPreset=this.skyPreset;this.presetStart=stamp;}
  const start=preview?(this.watch||this.visit).previewStart:this.presetStart;
  const second=preset?Math.min(299,Math.max(0,stamp-start)):stamp%300;
  const day={hour:this.weather.hour,sky:this.weather.sky,second,reduce:this.reduce};
  const actors=dayFrame(this.walkers,time/1000,this.v,this.traffic,obstacles,day).map(p=>localWork(p,this.period,this.motif));
  meetNeighbours(actors);
  this.residentPoses=actors;
  let visitor=null,following=null;
  if(this.visit?.follow){
   following=actors.find(p=>p.id===this.visit.walker.id);
   if(following){
    this.cx=following.x;this.cy=following.y;
    this.onFollow?.(following);
   }else this.onManualPan?.();
  }else if(this.visit){
   const v=this.visit,w=v.walker;
   const elapsed=Math.max(0,time/1000-v.start);
   if(v.atWork&&v.arrival==null)v.arrival=elapsed;
   const workElapsed=v.atWork?elapsed-v.arrival:elapsed-w.travel;
   const t=workElapsed>=0?w.travel+.05+workElapsed%(w.workTime-.1):elapsed;
   visitor={...localWork(poseAt(w,t),this.period,this.motif),id:120};
   this.cx=visitor.x;this.cy=visitor.y;
   if(visitor.working&&!v.announced){
    const note=document.querySelector('#work-caption');
    if(note)note.textContent=BUILDINGS[w.job.type].name+' · '+(activityNames[visitor.activity]||'Đã đến nơi làm việc')+'.';
    v.announced=true;
   }
  }
  const label=document.getElementById(this.guestView?'neighbour-weather':'village-weather');
  if(label&&label.textContent!==this.weather.label)label.textContent=this.weather.label;
  if(visitor){if(this.visit.walker.id!==120){const i=actors.findIndex(a=>a.id===this.visit.walker.id);if(i>=0)actors.splice(i,1);}actors.push(visitor);}
  for(const job of this.jobs||[]){
   const progress=buildProgress(job.b);
   if(progress>=1)continue;
   const person=carrier(job.route,(progress-.1)/.38,job.id);
   if(person)actors.push(person);
  }
  if(this.woodTrail?.length){
   const cycle=(time/1000+this.v.seed%30)%80/80;
   const distance=cycle<.5?2*cycle:2-2*cycle;
   for(const [id,f,animal] of [[800,.55+.40*distance,true],[801,.22+.46*distance,false]]){
    const p=carrier(this.woodTrail,f,id);p.animal=animal;p.scout=!animal;p.crew=false;
    if(cycle>.5){p.dx*=-1;p.dy*=-1;}actors.push(p);
   }
  }
  const shipmentAt=Math.max(this.v.service?.deliveredAt||0,this.v.exchangedAt||0);
  if(shipmentAt){
   const progress=(Date.now()-shipmentAt)/30000;
   if(progress>=0&&progress<1){const p=carrier(this.marketRoute,progress,810);if(p){p.crew=false;p.shipment=true;actors.push(p);}}
  }
  const meter=document.querySelector('[data-build-clock]');
  if(meter&&!this.guestView){const b=this.v.buildings[meter.dataset.buildClock],p=buildProgress(b);
   meter.value=Math.round(p*100);const msg=p>=1?'Đã hoàn thiện':workLabels[p<.1?0:p<.48?1:p<.75?2:3];
   if(meter.nextElementSibling.textContent!==msg)meter.nextElementSibling.textContent=msg;}
  actors.push(...this.guides);
  if(cart)actors.push(cart);
  if(!this.guestView&&!this.walkers.length)actors.push({id:mayorId,x:-1,y:0,dx:1,dy:0,walking:false,phase:0});
  const people=actors.sort((a,b)=>a.x+a.y-b.x-b.y);
  const elapsed=time/1000-(this.production?.start||0);
  if(this.production&&!this.production.replay&&(elapsed>=12||this.reduce))this.production=null;
  const work=this.production?.sites;
  if(this.production?.controls){
   const current=this.production.step??(this.reduce?2:Math.floor(elapsed/2)%3);
   if(current!==this.production.current){
    this.production.current=current;
    this.production.controls.forEach((btn,i)=>btn.classList.toggle('working',i===current));
   }
  }
  this.renderSky=this.world&&this.v.planet==='earth'?
   previewSky(this.renderSky,this.weather,preset,performance.now(),this.reduce):null;
  const light=groundLight(this.renderSky?.sky||this.weather);
  stepEvent(this,this.eventTime||0);
  if(this.world){
   if(this.world.draw(people,following,time,light)){
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,this.width,this.height);
    this.worldHints(c,time,following,light);
    return;
   }
   // Recover on the same map and simulation frame, including an active draft.
   const mode=this.requestedMode;this.setGraphics('eco');this.budget.setMode(mode);
   this.peopleOnScreen=[];
  }
  const signature=[this.width,this.height,u,d,this.v.kite?.step,this.v.kite?.ribbon].join('|');
  let shiftX=0,shiftY=0;
  if(this.anchor){
   const dx=this.anchor[0]-this.cx,dy=this.anchor[1]-this.cy;
   shiftX=(dx-dy)*u*.5;shiftY=(dx+dy)*u*.25;
  }
  if(this.cacheKey!==signature||Math.max(Math.abs(shiftX),Math.abs(shiftY))>this.pad-2){
   const scroll=this.cacheKey===signature&&groundScroll(this.layer,d,this.pad,shiftX,shiftY);
   const {cx,cy}=this;
   shiftX=scroll?shiftX-scroll.dx/d:0;
   shiftY=scroll?shiftY-scroll.dy/d:0;
   // Anchor the raster on whole pixels. Keep the true camera for hit tests.
   this.cx+=(shiftX+2*shiftY)/u;this.cy+=(2*shiftY-shiftX)/u;
   try{this.rebuild(scroll);}finally{this.cx=cx;this.cy=cy;}
   this.cacheKey=signature;
  }else if(this.artKey!==buildingRevision+'|'+sceneryRevision){
   this.refreshObjects();
  }
  c.setTransform(1,0,0,1,0,0);
  c.drawImage(this.layer,Math.round((shiftX-this.pad)*d),Math.round((shiftY-this.pad)*d));
  c.setTransform(d,0,0,d,0,0);c.imageSmoothingQuality=this.renderScale<1?'low':'high';
  const sites=light.lamps?lampSites(this.objects,u,b=>buildProgress(b)>=1):[];
  this.drawWater(c,time,shiftX,shiftY,light);
  this.drawGroundShadows(c,light,time,shiftX,shiftY);
  if(following){
   const route=this.visit.walker.daily||this.visit.walker;
   c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();
   for(const [i,[x,y]] of route.points.entries()){
    const point=this.project(x,y,walkingHeight(this,x,y));
    if(i)c.lineTo(...point);else c.moveTo(...point);
   }
   c.lineWidth=6;c.strokeStyle='#184b45bc';c.stroke();
   c.setLineDash([3,7]);c.lineWidth=3;c.strokeStyle='#ffed9a';c.stroke();c.restore();
  }
  const mark=this.placement?this.hover:this.selected;
  if(mark){
   const [x,y]=this.worldToScreen(mark.x,mark.y);
   polygon(c,[[x,y-u*.248],[x+u*.496,y],[x,y+u*.248],[x-u*.496,y]],'#ffe89d41');
   c.lineJoin='round';c.strokeStyle='#244239';c.lineWidth=5;c.stroke();
   c.strokeStyle='#fff1ae';c.lineWidth=2.5;c.stroke();
  }
  for(const p of people){
   const [x,y]=this.project(p.x,p.y,walkingHeight(this,p.x,p.y));
   if(p.opacity===0||x< -u||y< -u||x>this.width+u||y>this.height+u)continue;
   this.peopleOnScreen.push({p,x,y,depth:p.x+p.y});
   const height=p.animal?u*.22:p.id===mayorId?u*.55:residentHeight(p.role,u);
   actorShadow(c,x,y,height,p,castVector(light,x-shiftX,y-shiftY,u,sites));
  }
  let person=0,cartBadge;
  c.save();c.translate(shiftX,shiftY);
  const focus=following&&this.peopleOnScreen.find(o=>o.p===following);
  const drawPeopleBefore=depth=>{
   while(person<this.peopleOnScreen.length&&this.peopleOnScreen[person].depth<depth){
    const {p,x,y}=this.peopleOnScreen[person++];
    if(focus){
     const overlaps=p!==following&&Math.abs(x-focus.x)<u*.24&&Math.abs(y-focus.y)<u*.42;
     c.globalAlpha=overlaps?.24:1;
    }
    if(p===following){
     c.save();c.strokeStyle='#fff59b';c.lineWidth=3;
     c.beginPath();c.ellipse(x-shiftX,y-shiftY,u*.19,u*.095,0,0,Math.PI*2);c.stroke();c.restore();
    }
    if(p.id===mayorId){paintMayor(c,p,x-shiftX,y-shiftY,u,this.mayorArt,this.mayorLook);continue;}
    if(p.guide!==undefined){paintGuide(c,p,x-shiftX,y-shiftY,u,time);continue;}
    if(p.animal){
     c.save();c.translate(x-shiftX,y-shiftY);c.scale((p.dx-p.dy<0?-1:1)*u,u);
     c.fillStyle='#b57b4e';c.fillRect(-.09,-.16,.16,.085);c.fillRect(.035,-.22,.077,.095);
     c.fillStyle='#e4c295';c.fillRect(.07,-.23,.027,.05);c.fillRect(-.098,-.17,.035,.035);
     const stride=Math.sin(p.phase)*.026;
     c.fillStyle='#74503b';c.fillRect(-.066+stride,-.09,.026,.08);c.fillRect(.035-stride,-.09,.026,.08);
     c.fillStyle='#302a28';c.fillRect(.092,-.198,.012,.012);c.restore();continue;
    }
    paintResident(c,{...p,period:this.period,motif:this.motif},x-shiftX,y-shiftY,u,this.residentArt,this.strides);
    if(p.cartIcon){
     // Leave the tracked walker's face clear of the cart interaction badge.
     if(!following||Math.abs(x+16-this.width*.49)>u*.19+14||Math.abs(y-16-this.height*.49)>u*.55+14)
      cartBadge=[x+16,y-16,p.cartIcon];
     continue;
    }
    if(p.crew||p.shipment){c.fillStyle=p.shipment?'#83aa51':'#bb803f';c.fillRect(x-shiftX-u*.07,y-shiftY-u*.21,u*.14,u*.09);continue;}
    const trade=tradeFor(p.job);
    if(!p.historical&&trade&&p.working&&p.activity!=='chat'&&Math.floor((p.time+p.id)/6)%2===0){
     const h=residentHeight(p.role,u);
     paintTool(c,trade.prop,x-shiftX+(p.dx-p.dy<0?-1:1)*h*.27,y-shiftY-h*.40,h*.8,p.beat||0);
    }else paintActivity(c,p,x-shiftX,y-shiftY,residentHeight(p.role,u));
    paintCargo(c,p,x-shiftX,y-shiftY,u,this.era,this.v.service);
    villageLife(c,p,x-shiftX,y-shiftY,u,this.weather,this.reduce);
   }
   if(focus)c.globalAlpha=1;
  };
  for(const row of this.sceneryRows){
   drawPeopleBefore(row.depth);
   if(row.bitmap&&!this.preview?.rows.has(row.depth)&&!following&&!(work&&row.items.some(o=>o.b&&work.has(key(o.t.x,o.t.y))))&&!(this.peopleOnScreen[person]?.depth<row.depth+1)){
    c.drawImage(row.bitmap,row.left,row.top,row.bitmap.width/row.scale,row.bitmap.height/row.scale);continue;
   }
   for(const o of row.items){
    drawPeopleBefore(o.depth);
    const sx=o.t.sx+shiftX,sy=o.t.sy+shiftY;
    if(sx< -u||sx>this.width+u||sy< -u||sy>this.height+2.6*u)continue;
    const planning=this.preview?.rows.has(row.depth)&&this.preview.fade.has(key(o.t.x,o.t.y));
    const dim=planning||following&&o.depth>following.x+following.y&&Math.abs(sx-this.width*.49)<u*.62&&sy>this.height*.49-u*.5&&sy<this.height*.49+u;
    if(this.preview?.plot&&o.t.x===this.selected.x&&o.t.y===this.selected.y)continue;
    if(dim){c.save();c.globalAlpha=.36;}
    this.paintItem(c,o,time);
    if(work&&o.b&&!o.lights&&!dim){
     const site=work.get(key(o.t.x,o.t.y));
     if(site)paintProduction(c,site,o.t.sx,o.t.sy,u,elapsed,this.reduce,this.budget.mode==='eco',this.period,this.production.step);
    }
    if(dim)c.restore();
   }
  }
  drawPeopleBefore(Infinity);c.restore();
  this.clock=time/1000;
  paintVillageEffects(this,c,time,light);
  this.atmosphere(c,time,shiftX,shiftY);
  paintSky(this,c,time/1000,this.weather);
  lanterns(this,c,sites,time,shiftX,shiftY,light.lamps);
  this.mapHints(c,time,cartBadge);
 }
 worldHints(c,time,following,light){
  const u=this.unit();
  this.clock=time/1000;
  paintVillageEffects(this,c,time,light);
  // Earth materials already receive moonlight in the world pass.
  c.save();c.globalAlpha=this.v.planet==='earth' ? .5-.27*light.lamps : .5;
  paintSky(this,c,time/1000,this.renderSky?.sky||this.weather);c.restore();
  const mark=this.placement?this.hover:this.selected;
  if(mark){
   const [x,y]=this.worldToScreen(mark.x,mark.y);
   c.save();polygon(c,[[x,y-u*.25],[x+u*.5,y],[x,y+u*.25],[x-u*.5,y]]);
   c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#174b45';c.stroke();
   c.lineWidth=2.5;c.strokeStyle='#ffe799';c.stroke();c.restore();
  }
  if(following){
   const path=this.visit.walker.daily||this.visit.walker;
   c.save();c.beginPath();c.setLineDash([4,7]);c.lineWidth=3;c.strokeStyle='#fff1a1';
   for(const [x,y] of path.points)c.lineTo(...this.project(x,y,walkingHeight(this,x,y)));
   c.stroke();c.restore();
  }
  let cartBadge;
  for(const {p,x,y} of this.peopleOnScreen){
   if(p.cartIcon&&(!following||Math.abs(x+16-this.width*.49)>u*.19+14||Math.abs(y-16-this.height*.49)>u*.55+14))
    cartBadge=[x+16,y-16,p.cartIcon];
   if(p.guide!==undefined&&!this.placement&&!following){
    c.save();oval(c,x,y-u*.61,7,7,'#ffdf83');
    c.textAlign='center';c.font='bold 12px system-ui';c.fillStyle='#694421';c.fillText('!',x,y-u*.61+4);c.restore();
   }
  }
  this.mapHints(c,time,cartBadge);
 }
 mapHints(c,time,cartBadge){
  const u=this.unit();
  this.traceHits=this.traces&&!this.watch?paintTraces(this,c):[];
  paintLetter(this,c,time);
  if(cartBadge)cartLabel(c,...cartBadge);
  overhead(this,c,time);
  paintCartLandmarks(this,c);
  if(this.preview&&this.selected)this.drawPlan(c,u);
  if(!this.world||!this.event?.skit)paintEvent(this,c,this.eventTime||0);
  this.mayorBadge=null;
  if(this.focusMayorUntil>performance.now()){
   const at=this.peopleOnScreen.find(o=>o.p.id===mayorId);
   if(at){
    const x=at.x,y=at.y-u*.72;
    c.save();c.fillStyle='#284a3e';c.strokeStyle='#ffda87';c.lineWidth=1.4;
    c.beginPath();c.roundRect(x-42,y-12,84,24,9);c.fill();c.stroke();
    c.fillStyle='#fff3cb';c.font='600 12px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('Thị trưởng',x,y);c.restore();
    this.mayorBadge=[x,y];
   }
  }
  const chosen=this.peopleOnScreen.find(o=>o.p.id===this.residentId);
  if(chosen)this.showResident(c,chosen);
  if(this.watch)paintWatch(this,c,time);
 }
 atmosphere(c,time,dx,dy){
  if(this.reduce||this.v.planet!=='earth')return;
  const u=this.unit(),s=time*.001;
  for(const {t,b} of this.objects){
   if(b||t.wet||t.stone||t.detail<=.92)continue;
   const x=t.sx+dx,y=t.sy+dy;
   if(x< -u||x>this.width+u||y<0||y>this.height+u)continue;
   const f=(s*.12+t.detail*67)%1,wind=Math.sin(f*8+t.x);
   c.save();c.translate(x+u*(.2*f+.06*wind),y-u*(.54-.57*f));c.rotate(wind);
   c.globalAlpha=Math.sin(Math.PI*f)*.85;
   oval(c,0,0,u*.022,u*.011,'#f3ae70');c.restore();
  }
 }
 locateMayor(){
  const walker=this.walkers.find(w=>w.id===mayorId);const p=this.traffic?.get(mayorId)?.pose??(walker?poseAt(walker,this.clock||0):{x:-1,y:0});
  this.cx=p.x;this.cy=p.y;this.zoom=Math.max(1.5,this.zoom);this.focusMayorUntil=performance.now()+6500;
 }
 setPlanPreview({plot,route,error},source){
  // Only redraw the scenery rows touched by the preview. The original site
  // and incidental scenery on the proposed walk fade until the player decides.
  const rows=new Set(),fade=new Set();
  const mark=(x,y)=>{rows.add(x+y);fade.add(key(x,y));};
  if(plot){
   rows.add(plot.x+plot.y);
   if(source)mark(source.x,source.y);
   for(const [x,y] of route||[])if(!this.v.buildings[key(x,y)])mark(x,y);
  }
  this.preview={plot,route,error,rows,fade};
 }
 drawPlan(c,u){
  const {plot,route,error}=this.preview;
  const {x,y}=this.selected,[sx,sy]=this.worldToScreen(x,y);
  c.save();c.lineJoin='round';c.lineCap='round';
  const stroke=(colour,width)=>{c.strokeStyle=colour;c.lineWidth=width;c.stroke();};
  if(route?.length){
   c.beginPath();
   for(const [i,p] of route.entries()){
    const point=this.worldToScreen(...p);
    if(i)c.lineTo(...point);else c.moveTo(...point);
   }
   stroke('#154739',6);c.setLineDash([4,6]);stroke('#ffef9c',3);c.setLineDash([]);
   for(const p of [route[0],route.at(-1)]){
    c.beginPath();c.arc(...this.worldToScreen(...p),5,0,Math.PI*2);
    c.fillStyle='#fff6bb';c.fill();stroke('#184236',2);
   }
  }
  polygon(c,[[sx,sy-u*.25],[sx+u*.5,sy],[sx,sy+u*.25],[sx-u*.5,sy]],error?'#ee5b4559':'#6ed29b88');
  stroke(error?'#872d26':'#184236',5);stroke(error?'#ffb197':'#fff6bb',2);
  if(plot){
   c.globalAlpha=error?.42:.92;
   if(!this.world)drawBuilding(c,sx,sy,u,plot,this.race,this.era,plot.starter&&plot.type==='garden'&&this.fieldwork,this.period,this.motif,this.v.planet);
   c.globalAlpha=1;
   if(plot.gate!==undefined){
    const gate=(plot.gate+Math.round(this.yaw/(Math.PI/2)))%4;
    const dx=[1,-1,-1,1][gate],dy=gate<2?1:-1;
    c.save();c.translate(sx+.34*u*dx,sy+.17*u*dy);c.rotate(Math.atan2(dy,2*dx));
    polygon(c,[[9,0],[-6,-7],[-3,0],[-6,7]],'#ffed85');stroke('#214837',2);c.restore();
   }
  }
  if(error){
   c.beginPath();c.arc(sx,sy,12,0,Math.PI*2);c.fillStyle='#b9382f';c.fill();stroke('#fff2cc',2);
   line(c,[[sx-6,sy],[sx+6,sy]],'#fff2cc',3);
  }
  c.restore();
 }
 objectAt(x,y){
  const u=this.unit(),dprKey=this.motif+'|'+this.period+'|'+this.race+'|'+buildingRevision+'|'+sceneryRevision;
  if(this.maskKey!==dprKey){this.masks=new Map();this.maskKey=dprKey;}
  for(let i=(this.objects?.length||0)-1;i>=0;i--){
   const o=this.objects[i];if(o.lights)continue;
   const [sx,sy]=this.worldToScreen(o.t.x,o.t.y),px=(x-sx)/u,py=(y-sy)/u;
   if(Math.abs(px)>.85||py< -1.65||py>.4)continue;
   const k=key(o.t.x,o.t.y)+(o.rail?'/rail':'');
   let data=this.masks.get(k);
   if(!data){
    const mask=document.createElement('canvas');mask.width=132;mask.height=164;
    const mc=mask.getContext('2d',{willReadFrequently:true});mc.translate(66,132);mc.scale(80/u,80/u);this.paintItem(mc,{...o,t:{...o.t,sx:0,sy:0}});
    data=mc.getImageData(0,0,132,164).data;this.masks.set(k,data);
   }
   const ix=Math.round(66+px*80),iy=Math.round(132+py*80);
   if(ix>=0&&ix<132&&iy>=0&&iy<164&&data[(iy*132+ix)*4+3]>90)return o;
  }
  return null;
 }
 pick(x,y){
  if(!this.v)return;
  if(this.watch){
   const {sx,sy,top,scale}=marker(this);
   if(Math.hypot(x-sx,y-top)<=36*scale||Math.hypot(x-sx,y-sy)<=24*scale)this.onTrace();
   else this.onTap(this.hit(x,y));
   return;
  }
  if(!this.placement&&this.mayorBadge&&Math.abs(x-this.mayorBadge[0])<42&&Math.abs(y-this.mayorBadge[1])<12){this.openMayor?.();return;}
  if(!this.placement&&this.letterAnchor&&Math.hypot(x-this.letterAnchor[0],y-this.letterAnchor[1])<20){
   this.openLetter?.();return;
  }
  const front=!this.placement&&this.world?.pick(x,y);
  const o=this.placement?null:this.world?front?.t?front:null:this.objectAt(x,y);
  if(!this.placement){
   const u=this.unit();
   // The visible subject gets the tap even when a faded neighbour is in front.
   const focus=this.visit?.follow&&this.peopleOnScreen?.find(a=>a.p.id===this.residentId);
   if(focus&&Math.abs(x-focus.x)<u*.13&&y<focus.y+2&&y>focus.y-residentHeight(focus.p.role,u)){
    this.talkTo?.(focus.p.id);return;
   }
   const visible=this.peopleOnScreen||[];
   const actor=visible.find(a=>a.p===front?.p)||visible.slice().reverse().find(a=>{
    if(this.world){
     if(a.p.cartIcon&&Math.abs(x-a.x-16)<=14&&Math.abs(y-a.y+16)<=14)return true;
     if(a.p.guide!==undefined&&Math.hypot(x-a.x,y-a.y+u*.61)<12)return true;
     return false;
    }
    if(o&&o.depth>a.depth)return false;
    if(a.p.cartIcon&&Math.abs(x-a.x-16)<=14&&Math.abs(y-a.y+16)<=14)return true;
    const width=u*(a.p.id===mayorId?.22:a.p.guide!==undefined?.19:.12);
    const height=a.p.id===mayorId?u*.62:a.p.guide!==undefined?u*.52:residentHeight(a.p.role,u);
    return Math.abs(a.x-x)<width&&y<a.y+2&&y>a.y-height;
   });
   if(actor?.p.cartIcon){this.openCart?.();return;}
   if(actor?.p.id===mayorId){this.openMayor?.();return;}
   if(actor?.p.guide!==undefined){this.visitGuide?.(actor.p.guide);return;}
   if(actor?.p.animal||actor?.p.scout){this.onWildlife?.();return;}
   if(actor?.p.crew||actor?.p.shipment)return;
   if(actor&&!this.guestView&&this.talkTo&&this.walkers.some(w=>w.id===actor.p.id)){this.talkTo(actor.p.id);return;}
   const sign=this.traceHits?.find(p=>Math.hypot(x-p.x,y-p.y)<=22);
   if(sign&&!o?.b&&!this.visit&&!this.selected&&!actor){this.onSign?.(sign.index);return;}
   if(actor){this.residentId=this.residentId===actor.p.id?null:actor.p.id;this.onTap(null);return;}
  }
  this.residentId=null;
  const tile=o?{x:o.t.x,y:o.t.y}:this.hit(x,y);if(tile)this.onTap(tile);
 }
 showResident(c,{p,x,y}){
  const names=['An','Bình','Chi','Duy','Hà','Lan','Minh','Nam','Thảo','Trúc','Sơn','Linh'];
  const action=p.walking&&p.plan?.goal==='home'?'Đang về nhà':p.walking&&p.plan?.goal==='plaza'?'Đang ra sân chung':p.walking?(p.returning?'Đang về nhà':'Đang đến '+(this.visit?.destination||BUILDINGS[p.job].name).toLocaleLowerCase('vi')):p.working?({garden:'Đang tưới luống rau',school:'Đang đọc bài',plaza:this.v.service?({food:'Đang chia cơm ở sân',books:'Đang phát sách',craft:'Đang sửa đồ'})[this.v.service.last]:'Đang nghỉ ở sân làng',dock:'Đang chuyển hàng lên ghe',station:'Đang lắp linh kiện',pond:'Đang gom cá',hall:'Đang đón khách',centre:'Đang chuẩn bị bộ thí nghiệm',market:'Đang trông gian hàng',workshop:'Đang làm việc ở xưởng',library:'Đang đọc sách',greenhouse:'Đang chăm cây'}[p.job]||'Đang làm việc'):'Đang nghỉ ở hiên nhà';
  const label=(this.visit?.name||names[p.id%names.length])+' · '+(p.waiting?'Đang đợi qua cầu':activityNames[p.activity]||action);
  c.save();c.font='600 14px system-ui';const w=c.measureText(label).width+24,h=32;
  const left=Math.max(6,Math.min(this.width-w-6,x-w/2)),top=Math.max(6,y-(this.world?this.unit()*(p.activity==='sleep'?.31:.65):residentHeight(p.role,this.unit()))-4-h);
  c.beginPath();c.roundRect(left,top,w,h,9);c.fillStyle='#183d37f0';c.fill();c.strokeStyle='#d6b67e';c.lineWidth=1;c.stroke();
  c.fillStyle='#fff5dc';c.textBaseline='middle';c.fillText(label,left+12,top+h/2);c.restore();
 }
}
