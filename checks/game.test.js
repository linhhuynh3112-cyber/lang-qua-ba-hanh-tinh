import {bonusRates,payReward,buildingBonus,rewardQuote} from '../dist/reward-bonus.js';
import {trail,unlock} from '../dist/lantern-trail.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,SKILLS,SUBJECTS} from '../dist/questions.js';
import {
 PLANETS,TERRAINS,RACES,BUILDINGS,TIERS,newGame,terrainAt,terrainWater,placement,
 activeVillage,construct,upgrade,checkEra,planetAvailability,found,dailyQuest,claim,expand,
 getCost,capacity,buildCount,studyCount
} from '../dist/world.js';
import {nextQuestion,questionFrom,grade,usable,readSave,save} from '../dist/store.js';

const awards=Object.fromEntries(Object.keys(SUBJECTS).map(k=>[k,SUBJECTS[k].award]));
const initial=(p='earth',t='valley')=>newGame(p,t,'woodland','female',1337);
function firstFree(s,type){
 const v=activeVillage(s);
 for(let x=-v.radius;x<=v.radius;x++)for(let y=-v.radius;y<=v.radius;y++){
  if(!placement(s,type,x,y))return {x,y};
 }
 throw new Error('No valid plot');
}
function build(s,type){
 const {x,y}=firstFree(s,type);
 assert.equal(construct(s,type,x,y),'');
 return {x,y};
}

test('45 generators produce closed, deterministic questions with one answer',()=>{
 const dimensions={math:0,vi:0,en:0};
 for(const [subject,skills] of Object.entries(SKILLS)){
  const seen=new Set();
  for(const skill of skills){
   for(let row=0;row<320;row++){
    const seed=104729+row%83,q=generate(subject,seed,row,2,skill.id);
    assert.equal(q.skill,skill.id);
    assert.equal(q.subject,subject);
    assert.equal(new Set(q.options).size,4);
    assert.equal(q.options.filter(a=>a===q.answer).length,1);
    assert.ok(q.prompt&&q.hint&&q.explain&&q.source);
    assert.deepEqual(q,generate(subject,seed,row,2,skill.id));
    seen.add(q.prompt+'|'+q.passage+'|'+q.answer);
   }
  }
  dimensions[subject]=seen.size;
 }
 assert.equal(Object.values(SKILLS).flat().length,45);
 assert.ok(dimensions.math>2500&&dimensions.vi>1100&&dimensions.en>500);
});
test('first term sum and difference and second term average answers verify independently',()=>{
 for(let i=0;i<350;i++){
  const q=generate('math',7,i,1,'m-sum-diff'), nums=q.prompt.match(/\d+/g).map(Number);
  assert.equal(Number(q.answer),(nums[0]+nums[1])/2);
  const a=generate('math',13,i,1,'m-average'), data=a.prompt.match(/\d+/g).map(Number);
  assert.equal(Number(a.answer),data.reduce((s,n)=>s+n,0)/3);
 }
});
test('all 12 planet and terrain combinations render stable maps with starting land and water',()=>{
 for(const p of Object.keys(PLANETS))for(const t of Object.keys(TERRAINS)){
  const s=initial(p,t),v=activeVillage(s);
  assert.equal(terrainAt(v,0,0).wet,false);
  let water=0,dry=0;
  for(let x=-12;x<=12;x++)for(let y=-12;y<=12;y++){
   const a=terrainAt(v,x,y);assert.deepEqual(a,terrainAt({...v},x,y));
   if(a.wet)water++;else dry++;
  }
  assert.ok(water>0&&dry>0);
  assert.ok(usable(s));
 }
 for(const r of Object.keys(RACES))for(const g of ['male','female']){
  const s=newGame('earth','plain',r,g,90);
  assert.equal(s.race,r);assert.equal(s.gender,g);assert.ok(usable(s));
 }
});
test('wrong answer, grant, double check, and currency mapping',()=>{
 for(const k of Object.keys(SUBJECTS)){
  const s=initial(),before={...s.wallet};
  assert.equal(nextQuestion(s,k,'',0),'');
  const q=questionFrom(s);
  assert.deepEqual(grade(s,q.id,q.options.find(o=>o!==q.answer),awards).correct,false);
  assert.deepEqual(s.wallet,before);
  assert.equal(grade(s,q.id,q.answer,awards).correct,true);
  assert.equal(s.wallet[k],before[k]+awards[k]);
  for(const other of Object.keys(SUBJECTS).filter(o=>o!==k))assert.equal(before[other],s.wallet[other]);
  assert.ok(grade(s,q.id,q.answer,awards).error);
  assert.equal(s.counts[k],1);
 }
});
test('construction validates land, shoreline, placement, balance and applies upgrades',()=>{
 const s=initial();
 assert.match(placement(s,'station',1,1),/thời kỳ/);
 assert.match(placement(s,'house',1,-1),/đã có/);
 assert.match(placement(s,'house',32,32),/ngoài vùng/);
 assert.match(placement(s,'bridge',0,1),/ô nước/);
 const {x,y}=build(s,'house');
 assert.equal(s.wallet.math,28-getCost('house').math);
 assert.match(construct(s,'house',x,y),/đã có/);
 assert.match(upgrade(s,x,y),/thêm tài nguyên/);
 s.wallet={math:1000,vi:1000,en:1000};
 assert.equal(upgrade(s,x,y),'');
 assert.equal(activeVillage(s).buildings[[x,y].join(',')].level,2);
 assert.ok(capacity({type:'library',level:2},'woodland')>capacity({type:'library',level:2},'human'));
 s.era=1;
 const pond=build(s,'pond');
 assert.ok(terrainWater(activeVillage(s),pond.x,pond.y));
 build(s,'dock');
});
test('eras need both milestones, interplanetary settlements pull from a single wallet',()=>{
 const s=initial(),ref=s.wallet;
 Object.assign(s.wallet,{math:5000,vi:5000,en:5000});
 assert.ok(planetAvailability(s,'moon'));
 for(let i=0;i<14;i++)build(s,'garden');
 assert.equal(s.era,0);
 // Existing interplanetary saves keep their earned era and shared treasury.
 s.era=3;
 assert.equal(found(s,'moon','coast'),'');
 assert.equal(s.wallet,ref);
 assert.ok(planetAvailability(s,'mars'));
 for(let i=0;i<3;i++)build(s,'garden');
 assert.equal(buildCount(activeVillage(s)),3);
 assert.equal(found(s,'mars','plateau'),'');
 assert.equal(Object.keys(s.worlds).length,3);
 assert.equal(s.wallet,ref);
 assert.ok(found(s,'mars','valley'));
});
test('repeatable requests and story claims award once',()=>{
 const s=initial(),quest=dailyQuest(s);
 assert.ok(claim(s,quest.id));
 s.counts[quest.subject]=quest.n;
 const amount=s.wallet[quest.subject];
 assert.equal(claim(s,quest.id),'');
 assert.equal(s.wallet[quest.subject],amount+quest.reward[quest.subject]);
 assert.ok(claim(s,quest.id));
 assert.notEqual(dailyQuest(s).id,quest.id);
 assert.equal(claim(s,'first-study'),'');
 assert.ok(claim(s,'first-study'));
});
test('a world can hold at least 60 active buildings and expand without moving old ones',()=>{
 const s=initial(),v=activeVillage(s);
 s.wallet={math:9999,vi:9999,en:9999};
 for(let i=0;i<60;i++)build(s,'garden');
 assert.equal(buildCount(v),60);
 const copy=structuredClone(v.buildings),radius=v.radius;
 assert.equal(expand(s),'');
 assert.equal(v.radius,radius+8);
 assert.deepEqual(v.buildings,copy);
});
test('save recover pending question and reject invalid state',()=>{
 const s=initial(),data=new Map();
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 nextQuestion(s,'en','en-past',1);
 const expected=questionFrom(s);
 save(s,storage);
 assert.deepEqual(questionFrom(readSave(storage)),expected);
 s.wallet.math=-1;
 save(s,storage);
 assert.equal(readSave(storage),null);
});

test('residents use reachable entrances and keep a continuous pace through a whole shift', async()=>{
 const {makeResidents,poseAt,findWalk}=await import('../dist/residents.js');
 const {makeVillage,key,terrainAt}=await import('../dist/world.js');
 for(const terrain of ['valley','coast','plateau','plain']){
  const v=makeVillage('earth',terrain,409),people=makeResidents(v,'human');
  assert.equal(people.length,6);
  for(const w of people){
   for(const [x,y] of w.steps){
    const type=v.buildings[key(x,y)]?.type;
    assert.ok(!type||['path','plaza','bridge'].includes(type));
    assert.ok(!terrainAt(v,x,y).wet||type==='bridge');
   }
   let last=poseAt(w,0),atWork=false,atHome=false,walked=false;
   for(let i=1;i<=Math.ceil(w.period*20)+2;i++){
    const p=poseAt(w,i/20),delta=Math.hypot(p.x-last.x,p.y-last.y);
    assert.ok(delta<.024,'jump at start, arrival or end of the return trip');
    if(p.walking&&delta>.001)walked=true;
    if(!p.walking&&delta<1e-7){if(p.working)atWork=true;else atHome=true;}
    last=p;
   }
   assert.ok(atWork&&atHome&&walked);
  }
  const job=v.buildings['1,-1'];
  for(const [x,y] of [[1,0],[2,-1],[0,-1],[1,-2]])v.buildings[key(x,y)]={x,y,type:'house',level:1};
  assert.deepEqual(findWalk(v,v.buildings['-5,-3'],job),[]);
 }
});

test('story chapters present the existing endless request without changing saves, quotas or currency',async()=>{
 const {villageStory,workshopPrompt}=await import('../dist/stories.js');
 const s=newGame('earth','valley','human','female',901);
 for(let i=0;i<24;i++){
  const before=structuredClone(s),chapter=villageStory(s);
  assert.deepEqual(chapter.task,dailyQuest(s));
  assert.equal(chapter.part,i%3);
  assert.equal(chapter.episode,Math.floor(i/3)%3);
  assert.deepEqual(s,before);
  const q=chapter.task;
  s.counts[q.subject]+=q.n;
  const wallet={...s.wallet};
  assert.equal(claim(s,q.id),'');
  for(const sub of Object.keys(wallet))assert.equal(s.wallet[sub],wallet[sub]+(q.reward[sub]||0));
  assert.notEqual(claim(s,q.id),'');
 }
 for(const skill of ['m-add','m-subtract','m-multiply','m-divide','m-area','m-perimeter','m-sum-diff','m-average']){
  for(let seed=0;seed<15;seed++){
   const q=generate('math',seed,7,2,skill);
   for(let episode=0;episode<3;episode++){
    const data=workshopPrompt(q,episode).match(/\d+/g).map(Number),[a,b,c]=data;
    const answers={'m-add':a+b,'m-subtract':a-b,'m-multiply':a*b,'m-divide':a/b,'m-area':a*b,'m-perimeter':2*(a+b),'m-sum-diff':(a+b)/2,'m-average':(a+b+c)/3};
    assert.equal(Number(q.answer.replaceAll(' ','')),answers[skill]);
   }
  }
 }
});

test('advanced variants keep the same 45 topics, four distinct choices and reproducible prompts',async()=>{
 const {workshopPrompt}=await import('../dist/stories.js');
 for(const [subject,skills] of Object.entries(SKILLS)){
  for(const {id,name,source} of skills){
   for(let serial=0;serial<200;serial++){
    const args=[subject,731+serial,serial,2,id,'advanced'];
    const q=generate(...args);
    assert.deepEqual(q,generate(...args));
    assert.equal(q.skill,id);
    assert.equal(q.skillName,name);
    assert.equal(q.source,source);
    assert.equal(q.difficulty,'advanced');
    assert.equal(q.options.length,4);
    assert.equal(new Set(q.options).size,4);
    assert.ok(q.options.includes(q.answer));
    assert.ok(q.hint&&q.explain);
    if(subject==='math')assert.equal(workshopPrompt(q,serial%3),q.prompt);
    else assert.ok(q.passage);
   }
  }
  for(let level=0;level<3;level++){
   for(let serial=0;serial<skills.length;serial++){
    assert.equal(generate(subject,14,serial,level,'','advanced').skill,generate(subject,14,serial,level).skill);
   }
  }
 }
});
test('multi-step math answers agree with the data shown to pupils',()=>{
 for(let serial=0;serial<200;serial++){
  for(const {id} of SKILLS.math){
   const q=generate('math',853,serial,2,id,'advanced');
   const [a,b,c,d]=((q.passage||q.prompt).replace(/(\d) (?=\d{3}\b)/g,'$1').match(/\d+/g)||[]).map(Number);
   const nums=q.prompt.match(/\d+/g)?.map(Number)??[];
   const expected={
    'm-add':2*a+b,'m-subtract':a-b-(b-c),'m-multiply':a*(b-c),'m-divide':(a-b)/c,
    'm-area':a*(a+b)-c*c,'m-perimeter':2*(2*a+b)-c,'m-place':b*(q.prompt.includes('trăm nghìn')?99000:9000),
    'm-round':a-50,'m-sum-diff':a/2+b,'m-angles':a+b<90?'Góc nhọn':a+b===90?'Góc vuông':a+b===180?'Góc bẹt':'Góc tù',
    'm-unit':(a+c)*(q.prompt.includes('cuộn dây')?100:q.prompt.includes('túi gạo')?1000:60)+b-d,
    'm-order':a*(b+c)-d,'m-average':3*a-b-c,'m-fraction-read':(a-b-c)+'/'+a,'m-fraction-compare':(a+2)+'/'+b,
    'm-fraction-add':(2*a+c)+'/'+b,'m-fraction-multiply':a*c+'/'+(b*d),'m-sequence':b+d-a-c
   }[id];
   assert.equal(q.answer,String(expected),q.prompt);
   if(id==='m-fraction-add')assert.ok(2*nums[0]+nums[2]<=nums[1]);
  }
 }
});
test('old pending questions resume, and switching level preserves rewards and quest progress',()=>{
 const s=initial();
 for(const {id} of SKILLS.math.slice(0,2)){
  nextQuestion(s,'math',id,0);
  delete s.pending.difficulty;
  const old=questionFrom(s);
  assert.ok(usable(s));
  assert.deepEqual(old,generate('math',s.seed,s.serial,0,id));
  nextQuestion(s,'math',id,0,'advanced');
  assert.notEqual(questionFrom(s).id,old.id);
  assert.ok(grade(s,old.id,old.answer,awards).error);
  const q=questionFrom(s),restored=JSON.parse(JSON.stringify(s));
  nextQuestion(restored,'math',id,0,'advanced');
  assert.deepEqual(questionFrom(restored),q);
  const prev={...s.wallet},count=s.counts.math;
  assert.equal(grade(s,q.id,q.options.find(o=>o!==q.answer),awards).correct,false);
  assert.deepEqual(s.wallet,prev);
  const paid=rewardQuote(s,q.subject,18).amount;
  assert.equal(grade(s,q.id,q.answer,awards).amount,paid);
  assert.equal(s.counts.math,count+1);
  assert.deepEqual(s.wallet,{...prev,math:prev.math+paid});
  assert.ok(grade(s,q.id,q.answer,awards).error);
 }
});

test('construction reconnects moving people without jumping on a reachable route',async()=>{
 const {makeResidents,connectResidents,poseAt}=await import('../dist/residents.js');
 const v=activeVillage(initial()),old=makeResidents(v,'woodland'),at=47.25;
 v.buildings['-2,-1']={type:'market',x:-2,y:-1,level:1};
 v.buildings['-3,1'].level=2;
 const next=makeResidents(v,'woodland');
 connectResidents(v,old,next,at);
 for(const w of next){
  const prev=old.find(o=>o.id===w.id);
  if(!prev){assert.equal(poseAt(w,at).walking,false);continue;}
  const a=poseAt(prev,at),b=poseAt(w,at);
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-5);
  if(!w.transfer){assert.deepEqual(a,b);continue;}
  let last=b;
  for(let k=1;k<=Math.ceil((w.transfer.duration+.5)*30);k++){
   const pose=poseAt(w,at+k/30);
   assert.ok(Math.hypot(last.x-pose.x,last.y-pose.y)<.018);
   last=pose;
  }
 }
 assert.ok(next.some(w=>w.transfer));
});
test('both bridge directions keep the feet on a continuous deck between unequal banks',async t=>{
 const original=globalThis.Image;globalThis.Image=class {};
 t.after(()=>{if(original)globalThis.Image=original;else delete globalThis.Image;});
 const {walkingHeight}=await import('../dist/bridge.js');
 for(const dir of ['x','y']){
  const b={x:0,y:0,type:'bridge',direction:dir};
  const scene={v:{buildings:{'0,0':b}},tile:(x,y)=>({height:(dir==='x'?x:y)>0?1:0})};
  const h=t=>walkingHeight(scene,dir==='x'?t:0,dir==='y'?t:0);
  assert.equal(h(-1),0);assert.equal(h(1),1);
  assert.equal(h(-.64),0);assert.equal(h(.64),1);assert.ok(h(0)>1);
  for(let i=1;i<=200;i++)assert.ok(Math.abs(h(-1+i/100)-h(-1+(i-1)/100))<.04);
 }
});

test('resident art uses each mayor’s race and keeps every animation crop in its role and view',async t=>{
 const original=globalThis.Image;
 globalThis.Image=class {complete=true;naturalWidth=592;naturalHeight=768;};
 t.after(()=>{if(original)globalThis.Image=original;else delete globalThis.Image;});
 const {residentSheet,paintResident}=await import('../dist/art.js');
 const {access}=await import('node:fs/promises');
 for(const race of Object.keys(RACES)){
  const img=residentSheet(race);
  assert.equal(residentSheet(race),img);
  assert.equal(new URL(img.src).pathname.split('/').at(-1),'residents-'+race+'.webp');
  await access(new URL(img.src));
  for(const [row,role] of ['farmer','pupil','trader'].entries()){
   for(const back of [false,true])for(const walking of [false,true]){
    const draws=[];
    const ctx=new Proxy({globalAlpha:1,drawImage:(...args)=>draws.push(args)},{
     get:(obj,key)=>obj[key]??(()=>{})
    });
    paintResident(ctx,{role,dx:back?-1:1,dy:0,walking,working:!walking,phase:1,time:2,id:1},20,30,80,img);
    assert.equal(draws.length,walking?3:1);
    for(const [sheet,x,y,w,h] of draws){
     assert.equal(sheet,img);
     assert.ok(x>=Number(back)*296&&x+w<=(Number(back)+1)*296);
     assert.ok(y>=row*256&&y+h<=(row+1)*256);
    }
   }
  }
 }
});

test('constructed activities can reproduce the original answers across both levels',async()=>{
 const {challenge,clean,words,pieces,joinPieces}=await import('../dist/challenges.js');
 const modes=new Set();
 for(const difficulty of ['standard','advanced'])for(const [subject,list] of Object.entries(SKILLS)){
  for(const {id} of list)for(let n=1;n<=12;n++){
   const q=generate(subject,87,n,2,id,difficulty),k=challenge(q);
   modes.add(k);
   if(['pair','tiles','spell'].includes(k)){
    const bank=pieces(q,k);
    const items=k==='pair'?q.answer.split(/[,;] /):k==='spell'?[...q.answer]:words(q.answer);
    for(const item of items){const i=bank.indexOf(item);assert.ok(i>=0);bank.splice(i,1);}
    assert.equal(joinPieces(q,k,items),q.answer);
   }else if(k==='extract'){
    const w=words(q.passage),size=words(q.answer).length;
    assert.ok(w.some((_,i)=>clean(w.slice(i,i+size).join(' '))===q.answer),q.id);
   }else if(k==='garden'){
    const [a,b]=q.answer.split('/').map(Number);assert.ok(a>=1&&a<=b);
   }
  }
 }
 assert.equal(modes.size,7);
 const s=initial();nextQuestion(s,'math','m-add',0,'advanced');
 const q=questionFrom(s),before=structuredClone(s);
 assert.equal(grade(s,q.id,'9999999',awards,true).correct,false);assert.deepEqual(s,before);
 assert.equal(grade(s,q.id,'0'+q.answer,awards,true).amount,18);
 assert.ok(grade(s,q.id,q.answer,awards,true).error);
});
test('village climates cycle across four seasons and keep precipitation on Earth',async()=>{
 const {climate}=await import('../dist/climate.js');
 for(const planet of ['earth','mars','moon']){
  const seasons=new Set(),hours=new Set(),skies=new Set();
  for(let t=0;t<38400;t+=300){
   const w=climate({planet,seed:23,terrain:'valley'},t);
   seasons.add(w.season);hours.add(w.hour);skies.add(w.sky);
  }
  assert.equal(hours.size,4);
  if(planet==='earth'){assert.equal(seasons.size,4);assert.ok(skies.has('rain')&&skies.has('snow')&&skies.has('wind'));}
  else assert.ok(!skies.has('rain')&&!skies.has('snow'));
 }
});
test('every encounter branch ties a new subject answer to one keepsake, and survives export',async()=>{
 const {guides,rank,takePath,finishVisit,readyToReturn}=await import('../dist/adventure.js');
 for(let path=0;path<2;path++){
  const s=initial(),initialWallet={...s.wallet};
  for(const [i,guide] of guides.entries()){
   const subject=guide.paths[path][1];assert.equal(takePath(s,i,path),undefined);
   assert.ok(takePath(s,i,1-path));assert.ok(finishVisit(s,i));
   nextQuestion(s,subject,'',0);
   const q=questionFrom(s);grade(s,q.id,q.options.find(x=>x!==q.answer),awards);
   assert.equal(readyToReturn(s,i),false);grade(s,q.id,q.answer,awards);
   initialWallet[subject]+=awards[subject];assert.ok(readyToReturn(s,i));
   assert.equal(finishVisit(s,i),undefined);assert.ok(finishVisit(s,i));assert.deepEqual(s.wallet,initialWallet);
   assert.ok(usable(JSON.parse(JSON.stringify(s))));
  }
  assert.equal(rank(s),'Tri kỷ của làng');
 }
});
test('tailor prices and artwork persist, old offers and duplicate purchases cannot charge twice',async()=>{
 const {closet,itemAt,buy,wear,changeRack}=await import('../dist/adventure.js');
 const {garment}=await import('../dist/wardrobe-art.js');const s=initial();assert.ok(usable(s));
 for(let rack=0;rack<8;rack++){
  for(let slot=0;slot<3;slot++){
   const id=rack*3+slot,it=itemAt(s.seed,id),[[k,n]]=Object.entries(it.cost);assert.equal(it.slot,slot);
   const previous={...s.wallet};s.wallet[k]=0;assert.ok(buy(s,id));assert.deepEqual(closet(s).owned.includes(id),false);
   s.wallet[k]=n+10;assert.equal(buy(s,id),undefined);assert.equal(s.wallet[k],10);assert.ok(buy(s,id));assert.equal(s.wallet[k],10);
   assert.equal(wear(s,id),undefined);assert.equal(closet(s).worn[slot],id);
   const copy=JSON.parse(JSON.stringify(s));assert.ok(usable(copy));assert.deepEqual(it,itemAt(copy.seed,copy.closet.worn[slot]));assert.ok(garment(it).includes(it.ink));
   wear(s,id);assert.equal(closet(s).worn[slot],null);s.wallet=previous;
  }
  assert.equal(changeRack(s,rack),undefined);assert.ok(changeRack(s,rack));assert.ok(buy(s,rack*3));
 }
 s.closet.worn[0]=999;assert.ok(!usable(s));
});
test('cup standings survive retries, time away, ties and rematches without changing game rewards',async()=>{
 const {beginCup,recordCup,standings,rounds}=await import('../dist/neighbours.js');
 const s=initial(),before=structuredClone(s);
 assert.equal(recordCup(s,true),false);assert.ok(usable(s));
 assert.equal(beginCup(s,0),undefined);assert.ok(beginCup(s,0));assert.ok(beginCup(s,1));
 const miss=recordCup(s,false);assert.equal(miss,true);assert.equal(recordCup(s,false),false);
 const loaded=JSON.parse(JSON.stringify(s));assert.ok(usable(loaded));assert.ok(recordCup(loaded,true));assert.deepEqual(loaded.cup.marks,[1]);
 for(let i=1;i<rounds;i++)recordCup(loaded,true);
 assert.equal(loaded.cup.best,9);assert.equal(recordCup(loaded,true),false);
 const rows=standings(loaded);assert.deepEqual(rows,standings(JSON.parse(JSON.stringify(loaded))));
 for(const row of rows){assert.equal(row.marks.length,5);assert.equal(row.rank,1+rows.filter(r=>r.score>row.score).length);}
 assert.equal(beginCup(loaded,1),undefined);assert.equal(loaded.cup.best,9);assert.equal(loaded.cup.edition,2);
 delete loaded.cup;assert.deepEqual(loaded,before);
});
test('guest maps are distinct settlements of the home planet and are independent of the own village',async()=>{
 const {visitingVillage,teams}=await import('../dist/neighbours.js');
 for(const planet of Object.keys(PLANETS)){
  const s=initial(planet),before=structuredClone(s);
  const villages=teams.map((_,i)=>visitingVillage(s,i));
  assert.equal(new Set(villages.map(v=>v.seed)).size,teams.length);
  for(const [i,v] of villages.entries()){
   assert.equal(v.planet,planet);assert.equal(v.terrain,teams[i].terrain);
   assert.ok(Object.values(v.buildings).some(b=>b.type===teams[i].landmark));
   for(const b of Object.values(v.buildings))assert.ok(!terrainAt(v,b.x,b.y).wet);
  }
  assert.deepEqual(s,before);
 }
});

test('advanced answers and the mission bonus follow the actual completed questions',()=>{
 for(const mode of ['standard','mixed','advanced']){
  const s=initial();
  for(const subject of ['math','vi','en']){
   const task=dailyQuest(s),base=task.baseReward[subject];let advanced=0;
   for(let i=0;i<task.n;i++){
    const level=mode==='mixed'?(i%2?'advanced':'standard'):mode;
    nextQuestion(s,subject,'',0,level);
    const q=questionFrom(s),before=s.wallet[subject];
    assert.equal(grade(s,q.id,'wrong',awards,true).correct,false);
    const payout=rewardQuote(s,subject,awards[subject]*(level==='advanced'?1.5:1)).amount;
    assert.equal(grade(s,q.id,q.answer,awards).amount,payout);
    assert.equal(s.wallet[subject]-before,payout);
    if(level==='advanced')advanced++;
    assert.ok(grade(s,q.id,q.answer,awards).error);
   }
   const restored=JSON.parse(JSON.stringify(s)),expected=base+Math.round(base*.5*advanced/task.n);
   assert.ok(usable(restored));assert.equal(dailyQuest(restored).baseReward[subject],expected);
   nextQuestion(s,subject,'',0,'advanced');const extra=questionFrom(s);
   grade(s,extra.id,extra.answer,awards);const before=s.wallet[subject];
   const missionPay=rewardQuote(s,subject,expected).amount;assert.equal(claim(s,task.id),'');assert.equal(s.wallet[subject]-before,missionPay);assert.ok(claim(s,task.id));
  }
 }
});

test('mayors walk continuous resident routes and local events expire without touching resources',async()=>{
 const {makeResidents,poseAt}=await import('../dist/residents.js');
 const {addMayor,mayorId}=await import('../dist/mayor-map.js');
 const {eventChoices,stepEvent}=await import('../dist/life-events.js');
 for(const planet of Object.keys(PLANETS))for(const race of Object.keys(RACES)){
  const s=newGame(planet,'valley',race,'female',265),v=activeVillage(s),actors=makeResidents(v,race);
  addMayor(actors);const mayor=actors.find(a=>a.id===mayorId);assert.ok(mayor);
  const a=poseAt(mayor,0),b=poseAt(mayor,.1);
  assert.ok(a.walking&&Math.hypot(a.x-b.x,a.y-b.y)<.1);
  const scene={v,weather:{hour:3,sky:'night'},nextEvent:1};
  const before=JSON.stringify(s);stepEvent(scene,1000);
  assert.ok(eventChoices(planet,scene.weather).includes(scene.event.id));
  const last=scene.event.id;stepEvent(scene,20000);assert.equal(scene.event,null);
  stepEvent(scene,scene.nextEvent*1000+1);assert.notEqual(scene.event.id,last);assert.equal(JSON.stringify(s),before);
 }
});

test('field investigations use local evidence, retain decisions and pay once',async()=>{
 const {field,applyField:act,plan,validField}=await import('../dist/field.js');
 for(let seed=0;seed<32;seed++)for(const path of [0,1]){
  let s=newGame('earth','valley','woodland','female',seed),p=plan(s);
  const reload=()=>{s=JSON.parse(JSON.stringify(s));assert.ok(usable(s));};
  act(s,'cake-path',path);act(s,'cake-hint');const before={...s.wallet};
  if(path){assert.ok(act(s,'cake-answer','chef').message);act(s,'cake-proof',1);}
  assert.ok(act(s,'cake-answer',path?'courier':2).message);reload();
  act(s,'cake-answer',path?'chef':1);act(s,'cake-give');reload();
  assert.ok(s.journal[0].done);assert.equal(s.wallet[path?'vi':'math']-before[path?'vi':'math'],path?10:12);
  assert.ok(act(s,'cake-give').error);
  act(s,'water',[p.a+2,p.b-2]);reload();assert.deepEqual(field(s).valves,[p.a+2,p.b-2]);
  act(s,'water',[p.a,p.b]);assert.equal(field(s).marks.water,'sau khi tự sửa');
  act(s,'seed-proof',1);assert.ok(act(s,'tray',(p.seed+1)%4).message);act(s,'tray',p.seed);
  act(s,'plant',3);reload();act(s,'plant',3);assert.equal(field(s).garden,2);act(s,'plant',1);
  act(s,'route',1-p.target);act(s,'garden-hint');reload();act(s,'route',p.target);reload();
  assert.deepEqual(field(s).beds,[3,1]);assert.equal(field(s).garden,4);const wallet={...s.wallet};
  assert.ok(act(s,'route',p.target).error);assert.deepEqual(wallet,s.wallet);assert.ok(validField(s.fieldwork));
 }
 const old=initial();old.journal={0:{path:1,start:0,done:true}};assert.equal(field(old).cake,3);assert.ok(usable(old));
});

test('a school and gardens supply shared stock, upgrades change output and one lesson funds one more shift',async()=>{
 const {forecast,serve,availableTurns,turnNumber}=await import('../dist/village-economy.js');
 const s=initial(),v=activeVillage(s),before=forecast(s),wallet={...s.wallet};
 assert.ok(before.output.food>0&&before.output.books>0);
 assert.equal(before.output.craft,0);
 assert.equal(availableTurns(s),1);
 assert.ok(serve(s,'food',0).sent>0);
 assert.equal(s.supplies.books,before.output.books);
 const snapshot=JSON.stringify(s);assert.equal(typeof serve(s,'books',0),'string');
 assert.equal(JSON.stringify(s),snapshot);assert.ok(usable(JSON.parse(snapshot)));
 v.buildings['-1,-4'].level++;assert.equal(forecast(s).output.food,before.output.food+2);
 s.counts.vi++;assert.ok(serve(s,'books',turnNumber(s)).sent>0);
 assert.equal(availableTurns(s),0);assert.deepEqual(s.wallet,wallet);
});

test('a blocked workplace rejoins production when a legal entrance opens; completed services affect the next shift',async()=>{
 const {forecast,validEconomy}=await import('../dist/village-economy.js');
 const s=initial(),v=activeVillage(s);
 const before=forecast(s);
 const g=v.buildings['-1,-4'];
 for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const x=g.x+dx,y=g.y+dy;v.buildings[x+','+y]={type:'school',x,y,level:1};
 }
 assert.equal(forecast(s).output.food,0);
 delete v.buildings['-1,-3'];assert.equal(forecast(s).output.food,before.output.food);
 v.service={runs:1,served:{food:8,books:8,craft:8},last:'craft'};
 const f=forecast(s);assert.equal(f.output.food,before.output.food+1);
 assert.ok(validEconomy(s));s.supplies={food:-1,books:2,craft:0};assert.equal(validEconomy(s),false);
});

test('pinch keeps map midpoint anchored, clamps zoom, resumes dragging and suppresses accidental selection',async()=>{
 const {bindMapGestures}=await import('../dist/map-gestures.js');
 const handlers={},canvas={setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0}),addEventListener:(k,f)=>handlers[k]=f};
 let taps=0;
 const s={v:{},width:600,height:400,cx:0,cy:0,zoom:1,unit(){return 100*this.zoom;},limit(){},pick(){taps++;}};
 bindMapGestures(s,canvas);
 const send=(type,id,x,y)=>handlers[type]({type,pointerId:id,clientX:x,clientY:y});
 send('pointerdown',1,100,120);send('pointerdown',2,200,120);send('pointermove',2,300,120);
 assert.equal(s.zoom,2);
 const anchorX=600*.49+((-1.44-s.cx)-(1.44-s.cy))*s.unit()/2;
 assert.ok(Math.abs(anchorX-200)<.001);
 send('pointermove',2,1200,120);assert.equal(s.zoom,2.7);
 send('pointermove',2,101,120);assert.equal(s.zoom,.48);
 send('pointercancel',2,101,120);const old=s.cx;send('pointermove',1,115,120);assert.notEqual(s.cx,old);
 send('pointerup',1,115,120);assert.equal(taps,0);
 send('pointerdown',3,50,50);send('pointerup',3,50,50);assert.equal(taps,1);
});

test('all building types contribute by level and fractional income survives save/load',()=>{
 assert.deepEqual(Object.keys(buildingBonus).sort(),Object.keys(BUILDINGS).sort());
 for(const [type,[k,n]] of Object.entries(buildingBonus)){
  const s=initial();activeVillage(s).buildings={'0,0':{type,x:0,y:0,level:2}};
  assert.equal(bonusRates(s)[k],n*2);
  const money=s.wallet[k];for(let i=0;i<10;i++)payReward(s,k,10);
  assert.equal(s.wallet[k]-money,100+2*n);assert.equal(s.bonusCarry[k],0);assert.ok(usable(JSON.parse(JSON.stringify(s))));
 }
});
test('three locks resume in order and cannot be paid twice',()=>{
 for(let seed=0;seed<10;seed++){
  let s=initial();s.seed=seed;
  for(let i=0;i<3;i++){
   const q=trail(s),before={...s.wallet};assert.equal(unlock(s,i,[]).correct,false);assert.deepEqual(s.wallet,before);
   assert.ok(q.answer.every(a=>q.tokens.includes(a)));assert.ok(unlock(s,i,q.answer).correct);
   assert.ok(unlock(s,i,q.answer).error);s=JSON.parse(JSON.stringify(s));assert.ok(usable(s));
  }
  assert.equal(trail(s),null);
 }
});

test('dashboard and promotion use identical project, delivery and mastery gates',async()=>{
 const {eraGoals,developmentPanel}=await import('../dist/development.js');
 const s=initial(),v=activeVillage(s);
 assert.deepEqual(eraGoals(s,0),[]);
 v.shipments={1:{food:6}};v.service={runs:1,last:'food',served:{food:1,books:0,craft:0}};
 for(const k of Object.keys(SUBJECTS)){
  s.counts[k]=10;
  for(const skill of SKILLS[k].slice(0,2))s.progress[k][skill.id]=2;
 }
 s.progress.math['m-add']=1;
 assert.equal(checkEra(s),false);s.progress.math['m-add']=2;
 assert.ok(eraGoals(s,1).every(g=>g.value>=g.target));assert.ok(checkEra(s));
 assert.match(developmentPanel(s,'Làng',2).body,/Phiên chợ liên làng/);
 assert.ok(usable(s));s.era=3;
 assert.match(developmentPanel(s,'Làng',3).body,/Khám phá các hành tinh/);
});

test('irrigation cannot release more water than the reservoir and remembers each bed',async()=>{
 const {applyField,plan}=await import('../dist/field.js');
 const {garden,waterBudget}=await import('../dist/field-view.js');
 for(let seed=0;seed<12;seed++){
  const s=initial();s.seed=seed;
  const p=plan(s);
  applyField(s,'water',[p.a,p.b-1]);
  assert.match(garden(s).body,/Thiếu 1 lít/);
  assert.match(garden(s).body,/cây hồi phục/);
  applyField(s,'water',[p.a+2,p.b]);
  assert.deepEqual(s.fieldwork.valves,[p.a,p.b-1]);
  assert.match(waterBudget(p.total,[p.a+2,p.b]),/vượt nguồn 2 lít/);
  applyField(s,'water',[p.a,p.b]);
  assert.equal(s.fieldwork.garden,1);
 }
});

test('two-player clues uniquely resolve all six routes and cannot award a turn twice',async()=>{
 const {duoRound,finishDuo}=await import('../dist/lantern-duo.js');
 const s=initial();const seen=new Set();
 for(let i=0;i<6;i++){
  const q=duoRound(s.seed,i);seen.add(q.order.join());
  assert.equal(finishDuo(s,i,[...q.order].reverse()).correct,false);
  assert.equal(finishDuo(s,i,q.order).correct,true);
  assert.ok(finishDuo(s,i,q.order).error);
  assert.ok(usable(JSON.parse(JSON.stringify(s))));
 }
 assert.equal(seen.size,6);
});

test('garden guests use the actual planted flowers without farming currency',async()=>{
 const {field,applyField,guestTarget}=await import('../dist/field.js');
 const s=initial();s.fieldwork={...field(s),garden:4,beds:[2,0],route:0};
 const wallet={...s.wallet},side=guestTarget(s);
 applyField(s,'return-guest',[0,1-side]);assert.equal(s.fieldwork.visits,undefined);
 applyField(s,'return-guest',[0,side]);assert.equal(s.fieldwork.visits,1);
 assert.ok(applyField(s,'return-guest',[0,side]).error);assert.equal(guestTarget(s),1-side);
 assert.deepEqual(s.wallet,wallet);assert.ok(usable(JSON.parse(JSON.stringify(s))));
});

test('guided visits travel from a real home to work and do not alter the economy',async()=>{
 const {makeResidents,workVisit,poseAt}=await import('../dist/residents.js');
 const s=initial(),v=activeVillage(s),original=JSON.stringify(s),walkers=makeResidents(v,s.race);
 for(const b of Object.values(v.buildings).filter(b=>['house','garden','school'].includes(b.type))){
  const w=workVisit(v,b,walkers,s.race);assert.ok(w);assert.equal(w.home.type,'house');
  assert.ok(w.home===b||w.job===b);assert.ok(w.steps.length);
  assert.ok(poseAt(w,w.travel/2).walking);assert.ok(poseAt(w,w.travel+.1).working);
 }
 assert.equal(workVisit(v,{type:'bridge',x:100,y:100},walkers,s.race),null);
 assert.equal(JSON.stringify(s),original);
});

test('family history counts outcomes once, preserves old saves and rolls over calendar months',async()=>{
 const {recordDay,weekHistory,validDays}=await import('../dist/village-history.js');
 const before=initial(),after=structuredClone(before),today=new Date(2026,0,3);
 recordDay(before,after,today);assert.equal(after.villageDays,undefined);
 after.counts.math++;recordDay(before,after,today);
 assert.equal(weekHistory(after,today).at(-1).row.lessons,1);
 assert.equal(weekHistory(after,today)[0].label,'28/12');
 assert.ok(usable(after));assert.equal(validDays({'2026-01-01':{lessons:-1}}),false);
});
test('fair recap uses the skill actually scored and preserves old fair saves',async()=>{
 const {recordCup,beginCup,validCup}=await import('../dist/neighbours.js');
 const s=initial();beginCup(s,0);const q={subject:'math',skill:SKILLS.math[0].id};
 recordCup(s,false,q);recordCup(s,true,q);
 assert.deepEqual(s.cup.skills[0],q);assert.deepEqual(s.cup.marks,[1]);
 assert.ok(validCup(s.cup));delete s.cup.skills;assert.ok(validCup(s.cup));
});

test('every visit matches its spoken instruction, actual beds and audio asset',async()=>{
 const {field,guestRequest,guestTarget,flowers}=await import('../dist/field.js');
 const {existsSync}=await import('node:fs');
 for(let a=0;a<4;a++)for(let b=0;b<4;b++){
  if(a===b)continue;
  const s=initial();s.fieldwork={...field(s),garden:4,beds:[a,b]};
  for(let i=0;i<12;i++){
   s.fieldwork.visits=i;
   const side=guestTarget(s),request=guestRequest(s);
   const expected=i%3===0?flowers[[a,b][side]][1]:i%3===1?(side?'right':'left'):'other-'+flowers[[a,b][1-side]][1];
   assert.equal(request.clip,expected);assert.ok(existsSync(new URL('../dist/assets/guest-'+expected+'.mp3',import.meta.url)));
  }
 }
});

test('diagonal terrain culling matches the previous visible tiles and drawing order',async()=>{
 const {visibleTiles}=await import('../dist/map-view.js');
 for(const [w,h] of [[390,844],[768,1024],[1366,768]]){
  for(const zoom of [.48,1.35,2.7]){
   const u=(w<580?70:88)*zoom,pad=Math.round(Math.min(160,w*.19)),cx=-3.62,cy=6.45;
   for(const terrain of ['plain','valley','plateau','coast']){
    const v=initial('earth',terrain).worlds.earth;
    const s={width:w,height:h,pad,cx,cy,unit:()=>u,tile:(x,y)=>terrainAt(v,x,y),project:(x,y,z)=>[w*.49+(x-cx-y+cy)*u*.5,h*.49+(x-cx+y-cy)*u*.25-z*u*.2]};
    const expected=[],span=Math.ceil(((w*.52+pad)+(h+2*pad)*1.08)/u)+7;
    for(let x=Math.floor(cx-span);x<=cx+span;x++)for(let y=Math.floor(cy-span);y<=cy+span;y++){
     const [sx,sy]=s.project(x,y,s.tile(x,y).height);
     if(sx>=-pad-u&&sx<=w+pad+u&&sy>=-pad-u&&sy<=h+pad+u*1.5)expected.push([x,y]);
    }
    expected.sort((a,b)=>a[0]+a[1]-b[0]-b[1]||a[0]-b[0]);
    assert.deepEqual(visibleTiles(s).map(t=>[t.x,t.y]),expected);
   }
  }
 }
});

test('bakery orders have a unique viable packing and never double-count a delivery',async()=>{
 const {field,bakeryOrder,applyField}=await import('../dist/field.js');
 const s=initial();s.fieldwork={...field(s),cake:3};const wallet={...s.wallet};
 for(let i=0;i<24;i++){
  const o=bakeryOrder(s),ways=[];
  for(let a=0;a<=o.parcels;a++)if(a*2+(o.parcels-a)*o.largeSize===o.cakes)ways.push([a,o.parcels-a]);
  assert.equal(ways.length,1);applyField(s,'bakery-pack',[i,0,0]);
  assert.equal(bakeryOrder(s).batch,i);
  applyField(s,'bakery-pack',[i,...ways[0]]);
  assert.ok(applyField(s,'bakery-pack',[i,...ways[0]]).error);
  assert.equal(bakeryOrder(s).batch,i+1);assert.deepEqual(s.wallet,wallet);assert.ok(usable(s));
 }
});

test('flower fair resumes between the two chapters and opens exactly one stall in the chosen colour',async()=>{
 const {fairPanel,fairDecision,fairOrder}=await import('../dist/flower-fair.js');
 const {field,flowers}=await import('../dist/field.js');
 for(const bed of [0,1]){
  let s=initial();s.fieldwork={...field(s),cake:3};const o=fairOrder(s),wallet={...s.wallet};
  assert.match(fairDecision(s,0,o.total-1).message,/Còn thiếu một chiếc cho bác chèo ghe/);
  assert.equal(s.flowerFair,undefined);
  assert.match(fairDecision(s,0,o.total+o.perGroup).message,/dư bánh/);
  assert.equal(s.flowerFair,undefined);
  fairDecision(s,0,o.total);assert.ok(fairDecision(s,1,bed).error);
  s=JSON.parse(JSON.stringify(s));assert.ok(usable(s));
  Object.assign(s.fieldwork,{garden:4,beds:[2,0]});
  fairDecision(s,1,bed);s=JSON.parse(JSON.stringify(s));assert.ok(usable(s));
  assert.match(fairPanel(s,()=> '').body,new RegExp(flowers[s.fieldwork.beds[bed]][1]));
  assert.ok(fairDecision(s,2,1-bed).message);assert.ok(fairDecision(s,2,bed).advanced);
  assert.ok(fairDecision(s,2,bed).error);assert.ok(usable(s));assert.deepEqual(wallet,s.wallet);
 }
});

test('the map and journal can follow both field chapters and every fair decision',async()=>{
 const {fieldJob}=await import('../dist/flower-fair.js');
 const {field}=await import('../dist/field.js');
 const s=initial();
 s.fieldwork=field(s);
 assert.equal(fieldJob(s).place,'cake');
 s.fieldwork.active='garden';
 assert.equal(fieldJob(s).who,'Bác Tư');
 s.fieldwork.garden=4;
 assert.equal(fieldJob(s).place,'cake');
 s.fieldwork.cake=3;
 assert.equal(fieldJob(s).place,'flowerFair');
 for(const [step,who] of [[1,'Bà Thu'],[2,'Vy']]){
  s.flowerFair={step,bed:0};
  assert.equal(fieldJob(s).who,who);
 }
 s.flowerFair.step=3;
 assert.equal(fieldJob(s),null);
});

test('an irrigation draft survives a hint redraw and keeps an empty input editable',async()=>{
 const {garden}=await import('../dist/field-view.js');
 const s=initial(),view=garden(s,['','9']).body;
 assert.match(view,/id="valve-0"[^>]+value=""/);
 assert.match(view,/id="valve-1"[^>]+value="9"/);
 assert.match(view,/Điền số lít vào cả hai van/);
 assert.match(view,/Thêm một lít ở van tím/);
});

test('map picking preserves the frontmost tile across viewport sizes, elevations, zoom and pan',async()=>{
 const {visibleTiles,indexTerrain,tileUnderPointer}=await import('../dist/map-view.js');
 for(const [width,height,u] of [[390,844,34],[768,1024,46],[1440,900,95]]){
  let projections=0;
  const scene={width,height,cx:.7,cy:-1.5,pad:90,unit:()=>u,
   tile(x,y){return {height:Math.abs(x*3+y*7)%7};},
   project(x,y,h){projections++;return [width*.49+(x-this.cx-y+this.cy)*u*.5,height*.49+(x-this.cx+y-this.cy)*u*.25-h*u*.2];}
  };
  const tiles=visibleTiles(scene),index=indexTerrain(tiles);
  scene.cx+=.24;scene.cy-=.7;
  let oldCount=0,newCount=0,points=0;
  for(let py=0;py<height;py+=31)for(let px=0;px<width;px+=29){
   projections=0;
   let expected=null;
   for(let i=tiles.length-1;i>=0;i--){
    const t=tiles[i],[x,y]=scene.project(t.x,t.y,t.height);
    if(Math.abs(x-px)/(u*.5)+Math.abs(y-py)/(u*.25)<=1){expected={x:t.x,y:t.y};break;}
   }
   oldCount+=projections;projections=0;
   assert.deepEqual(tileUnderPointer(scene,index,px,py),expected);
   newCount+=projections;points++;
  }
  console.log(width+'×'+height+' · '+points+' points · projections/pick '+(oldCount/points).toFixed(1)+' → '+(newCount/points).toFixed(1));
  assert.ok(newCount<oldCount*.1);
 }
});

test('map resolution responds only to sustained slow frames and keeps a detail floor',async()=>{
 const {renderScaleFor}=await import('../dist/map-view.js');
 assert.equal(renderScaleFor(Array(23).fill(120),1),1);
 assert.equal(renderScaleFor([...Array(23).fill(32),180],1),1);
 assert.equal(renderScaleFor(Array(24).fill(100),1),.8);
 assert.equal(renderScaleFor(Array(24).fill(100),.8),.65);
 assert.equal(renderScaleFor(Array(24).fill(100),.65),.65);
});

test('garden route highlights the current task and retains all completed stops',async()=>{
 const {garden}=await import('../dist/field-view.js'),{field}=await import('../dist/field.js');
 const s=initial();s.fieldwork=field(s);
 for(const [stage,label] of [[0,'Mở mương'],[1,'Gieo hoa'],[2,'Gieo hoa'],[3,'Đón khách']]){
  s.fieldwork.garden=stage;s.fieldwork.beds=stage===3?[0,1]:[];
  assert.match(garden(s).body,new RegExp('aria-current="step"><b aria-hidden="true">[123]</b>'+label));
 }
});

test('both readers together identify one lantern arrangement in each clue variant',async()=>{
 const {duoRound}=await import('../dist/lantern-duo.js');
 const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 for(let seed=0;seed<6;seed++)for(let round=0;round<6;round++){
  const q=duoRound(seed,round),[a,b,c]=q.order;
  const matches=orders.filter(order=>{
   const pos=n=>order.indexOf(n);
   if(round%3===0)return pos(b)===pos(a)+1&&pos(c)>pos(b);
   if(round%3===1)return pos(b)===1&&pos(a)<pos(c);
   return pos(c)===2&&Math.abs(pos(b)-pos(c))===1;
  });
  assert.deepEqual(matches,[q.order]);
 }
});

test('village work persists across reload and harvest and barter conserve goods',async()=>{
 const {tend,barter,buildProgress,carrier}=await import('../dist/village-work.js');
 const s=initial(),v=activeVillage(s);
 tend(s,v,'sow',1000);assert.ok(tend(s,v,'harvest',60999));
 const copy=JSON.parse(JSON.stringify(s));assert.ok(usable(copy));
 tend(copy,activeVillage(copy),'harvest',61000);assert.equal(copy.supplies.food,2);
 assert.ok(tend(copy,activeVillage(copy),'harvest',61000));
 assert.ok(barter(copy,activeVillage(copy)));
 copy.supplies.food=3;activeVillage(copy).buildings['4,4']={type:'market',x:4,y:4,level:1};
 barter(copy,activeVillage(copy));assert.deepEqual(copy.supplies,{food:0,books:0,craft:1});
 assert.equal(buildProgress({level:1,startedAt:1000},21000),.5);
 assert.equal(buildProgress({level:2}),1);
 assert.equal(carrier([[0,0],[1,0],[1,1]],.75,500).y,.5);
});

test('guided examples, saved help and one reward per worked-example turn across skills', async()=>{
 const {lessonHelp}=await import('../dist/store.js');
 const {guidedStep}=await import('../dist/guided-step.js');
 for(const [subject,skills] of Object.entries(SKILLS)){
  for(const skill of skills)for(const difficulty of ['standard','advanced']){
   let s=initial();
   nextQuestion(s,subject,skill.id,1,difficulty);
   const q=questionFrom(s),step=guidedStep(q);
   assert.equal(new Set(step.options).size,2);
   const wallet={...s.wallet};
   const help=(action,value)=>lessonHelp(s,q.id,action,value);
   assert.ok(help('solution'));
   assert.equal(grade(s,q.id,q.options.find(v=>v!==q.answer),awards).correct,false);
   assert.equal(s.pending.usedHint,undefined);
   assert.equal(help('hint'),'');
   assert.equal(help('hint'),'');
   assert.equal(help('step'),'');
   assert.ok(help('try',step.options.find(v=>v!==step.right)));
   assert.ok(help('solution'));
   assert.equal(help('try',step.right),'');
   assert.equal(help('solution'),'');
   const raw=JSON.stringify(s);
   s=readSave({getItem:()=>raw});
   assert.equal(s.pending.help,'worked');
   assert.equal(s.practiceLog[q.skill].outcome,'sample');
   assert.ok(grade(s,q.id,q.answer,awards).error);
   assert.equal(help('replace'),'');
   assert.ok(help('replace'));
   const other=questionFrom(s);
   assert.notDeepEqual([q.prompt,q.passage,q.answer],[other.prompt,other.passage,other.answer]);
   assert.equal(other.skill,q.skill);
   assert.equal(other.difficulty,q.difficulty);
   assert.equal(s.counts[subject],0);
   assert.deepEqual(s.wallet,wallet);
   assert.equal(grade(s,other.id,other.answer,awards).correct,true);
   assert.ok(grade(s,other.id,other.answer,awards).error);
   assert.equal(s.counts[subject],1);
   assert.equal(s.progress[subject][q.skill],1);
   assert.equal(studyCount(s,subject),1);
  }
 }
});

test('school, trade, repeat visits and shared expeditions persist without double spending',async()=>{
 const {schoolOrder,forecast,serve}=await import('../dist/village-economy.js');
 const {sendCargo,pickSpecialty,jointDelivery,chooseStall}=await import('../dist/town-projects.js');
 const {recordDay}=await import('../dist/village-history.js');
 const s=initial(),v=activeVillage(s);
 Object.assign(s.wallet,{math:1000,vi:1000,en:1000});
 assert.ok(upgrade(s,1,-1));assert.equal(s.wallet.math,1000);
 serve(s,'food',0);
 assert.equal(upgrade(s,1,-1),'');assert.equal(s.wallet.math,958);
 s.supplies.books=9;
 for(const k of ['garden','workshop']){assert.equal(schoolOrder(s,k),'');assert.ok(schoolOrder(s,k));}
 assert.ok(upgrade(s,1,-1));assert.equal(upgrade(s,1,-1,'craft'),'');
 assert.equal(forecast(s).output.craft,2);
 s.supplies.food=20;assert.equal(sendCargo(s,1,'food',0),'');assert.ok(sendCargo(s,1,'food',0));assert.equal(s.supplies.food,14);
 for(const day of [1,1,7,14]){
  const before=structuredClone(s);s.counts.math++;recordDay(before,s,new Date(2026,0,day));
 }
 assert.equal(s.playDays,3);assert.equal(chooseStall(s,'books',0),'');assert.ok(chooseStall(s,'food',0));
 s.era=3;
 for(const planet of ['earth','moon','mars']){
  if(!s.worlds[planet])s.worlds[planet]=initial(planet).worlds[planet];
  s.active=planet;assert.equal(pickSpecialty(s,'food'),'');
  s.worlds[planet].service={runs:1,last:'food',served:{food:1,craft:0,books:0}};
  s.supplies.food=12;assert.equal(jointDelivery(s,0),'');assert.ok(jointDelivery(s,0));
 }
 assert.equal(s.expeditions,1);assert.ok(usable(JSON.parse(JSON.stringify(s))));
});

test('balance simulation: three daily play patterns reach each chapter by study and deliveries',async()=>{
 const {forecast,serve,turnNumber}=await import('../dist/village-economy.js');
 const {chapters,sendCargo,pickSpecialty}=await import('../dist/town-projects.js');
 const patterns=[['math','vi','en'],['math','vi','en','math','vi','en'],['math','math','math','math','vi','en']];
 for(const pattern of patterns){
  const s=initial(),v=activeVillage(s),milestones=[];
  for(let day=1;day<=90&&s.era<3;day++){
   for(const k of pattern){
    const skill=SKILLS[k][Math.floor(s.counts[k]/2)%6].id;
    nextQuestion(s,k,skill,1);
    const q=questionFrom(s);assert.ok(grade(s,q.id,q.answer,awards).correct);
    if(!v.specialty&&s.era)pickSpecialty(s,'food');
    if(s.era&&!Object.values(v.buildings).some(b=>b.type==='workshop')){
     for(const [x,y] of [[1,0],[0,1],[1,-1]])if(!placement(s,'workshop',x,y)&&construct(s,'workshop',x,y)==='')break;
    }
    if(v.buildings['1,-1'].level===1)upgrade(s,1,-1);
    const k2=turnNumber(s)%2?'books':'food',f=forecast(s);
    if(f.delivery[k2])serve(s,k2,turnNumber(s));
    if(s.era<3)for(const kind of Object.keys(chapters[s.era].loads))sendCargo(s,s.era+1,kind,v.shipments?.[s.era+1]?.[kind]||0);
    checkEra(s);
    if(milestones.length<s.era)milestones.push(day);
   }
  }
  assert.equal(s.era,3);assert.equal(milestones.length,3);
  console.log('Buổi đạt ba mốc ('+pattern.join('/')+'):',milestones.join(', '));
 }
});


test('duplicate buildings have diminishing learning bonuses and full production capacity',()=>{
 const s=initial(),v=activeVillage(s);
 v.buildings={};
 const rates=[];
 for(let i=0;i<4;i++){
  v.buildings[i+',0']={type:'garden',x:i,y:0,level:1};
  rates.push(bonusRates(s).math);
  assert.equal(capacity(v.buildings[i+',0'],s.race),capacity(v.buildings['0,0'],s.race));
 }
 assert.deepEqual(rates,[3,5,5,6]);
});

test('villagers use actual workplaces, harvests, orders and project stock',async()=>{
 const {makeResidents}=await import('../dist/residents.js');
 const {encounter,identity,actionKey,helpResident,tradeFor}=await import('../dist/villagers.js');
 const s=initial(),v=activeVillage(s),people=makeResidents(v,s.race);
 for(const type of Object.keys(BUILDINGS).filter(k=>!['house','path','bridge'].includes(k)))assert.ok(tradeFor(type));
 for(const w of people)assert.deepEqual(identity(w),identity(w));
 const farmer=people.find(w=>w.job.type==='garden'),reader=people.find(w=>w.job.type==='school');
 let token=actionKey(encounter(s,farmer).action);assert.equal(token,'sow:');
 helpResident(s,farmer,token);assert.ok(v.crop);assert.ok(helpResident(s,farmer,token));
 v.crop.at-=65000;
 token=actionKey(encounter(s,farmer).action);helpResident(s,farmer,token);
 assert.equal(s.supplies.food,2);assert.ok(helpResident(s,farmer,token));assert.equal(s.supplies.food,2);
 v.buildings['1,-1'].level=2;s.supplies.books=3;token=actionKey(encounter(s,reader).action);
 assert.equal(token,'order:garden');assert.equal(helpResident(s,reader,token),'');assert.equal(s.supplies.books,0);
 assert.ok(helpResident(s,reader,token));assert.deepEqual(v.bookOrders,['garden']);assert.ok(usable(s));
 const host=people.find(w=>w.job.type==='plaza'),cargo=actionKey(encounter(s,host).action);
 assert.equal(cargo,'cargo:1/0');assert.equal(helpResident(s,host,cargo),'');assert.equal(s.supplies.food,0);
 assert.ok(helpResident(s,host,cargo));assert.equal(v.shipments[1].food,2);
});

test('cart trips restore every step, apply different transport rules, and pay only once',async()=>{
 const {trip,cartMove,weights,tilt,shelter}=await import('../dist/cart-journey.js');
 for(const planet of ['earth','moon','mars']){
  let s=initial(planet);
  assert.ok(usable(s));const move=(op,v='')=>{const result=cartMove(s,planet,trip(s).rev,op,v);assert.equal(result,'');assert.ok(usable(s));};
  move('start');move('place','0,-1');s=JSON.parse(JSON.stringify(s));
  assert.deepEqual(trip(s).slots,[-1,0,0]);assert.deepEqual(weights(s,trip(s)),[1,2,3]);
  move('depart');assert.equal(trip(s).stage,'load');
  move('place','1,1');move('place','2,1');move('depart');assert.equal(trip(s).stage,'load');
  move('place','1,-1');assert.equal(tilt(s,trip(s)),0);move('depart');
  if(planet==='moon'){move('push');assert.equal(trip(s).steps,0);move('force',3);move('push');assert.match(trip(s).feedback,/cột 3/);move('catcher',3);}
  if(planet==='mars'){move('sail',1);move('path',1-shelter(s));move('push');assert.equal(trip(s).steps,0);move('path',shelter(s));move('push');assert.equal(trip(s).steps,2);}
  const old=trip(s).rev;
  while(!trip(s).delivered)move('push');
  const wallet={...s.wallet},load=s.worlds[planet].shipments[1].food;
  assert.equal(load,1);assert.ok(cartMove(s,planet,old,'push',''));move('dish',1);
  move('promise','table');s=JSON.parse(JSON.stringify(s));move('keep','table');assert.deepEqual(trip(s).keepsakes,['table']);
  move('replay');assert.notDeepEqual(weights(s,trip(s)),[1,2,3]);for(const [i,side] of [[0,1],[1,1],[2,-1]])move('place',i+','+side);move('depart');
  if(planet==='moon'){move('force',2);move('catcher',2);}
  while(trip(s).stage==='road')move('push');
  assert.equal(s.worlds[planet].shipments[1].food,load);assert.deepEqual(wallet,s.wallet);
  const malformed=structuredClone(s);malformed.worlds[planet].cartTrip.slots=[8];assert.equal(usable(malformed),false);
 }
});

test('school sign gives route-specific feedback and persists completion after a retry',async()=>{
 const {cartMove,initialTrip,trip}=await import('../dist/cart-journey.js');
 const s=initial(),v=activeVillage(s);v.cartTrip={...initialTrip(),delivered:true,stage:'arrived',steps:3};
 const act=(op,val='')=>assert.equal(cartMove(s,s.active,trip(s).rev,op,val),'');
 act('activity','sign');act('hint');assert.match(trip(s).feedback,/màu mái/);
 act('piece',0);act('piece',2);act('check');
 assert.match(trip(s).feedback,/Khách đang đứng cạnh ao/);
 assert.equal(trip(s).task,'sign');assert.ok(!trip(s).done.includes('sign'));
 act('undo');act('piece',1);act('check');
 assert.equal(trip(s).feedback,'Khách đã đến lớp. Tấm biển của em được gắn cạnh trường.');
 assert.equal(trip(s).task,'');
 const restored=JSON.parse(JSON.stringify(s));
 assert.ok(usable(restored));assert.equal(trip(restored).sign,1);
 assert.equal(trip(restored).done.filter(task=>task==='sign').length,1);
});

test('town activities provide retries, keep signs, shelf and menu, and send one actual parcel per destination',async()=>{
 const {cartMove,initialTrip,trip,targetDepth,cartMemory,activities}=await import('../dist/cart-journey.js');
 const s=initial(),v=activeVillage(s);v.cartTrip={...initialTrip(),delivered:true,stage:'arrived',steps:3};
 const act=(op,val='')=>assert.equal(cartMove(s,s.active,trip(s).rev,op,val),'');
 const keys={shelf:[targetDepth(s)],message:[0,1,2],sign:[0,1],order:[0,0],water:[0,0,1,1,1],portions:[0,0,0,1,1]};
 for(const task of activities){
  act('activity',task);act('check');assert.equal(trip(s).task,task);assert.ok(trip(s).feedback);
  act('hint');for(const n of keys[task])act('piece',n);
  assert.ok(usable(JSON.parse(JSON.stringify(s))));act('check');assert.ok(trip(s).done.includes(task));
 }
 assert.equal(trip(s).sign,1);assert.match(cartMemory(trip(s),'stamp'),/kệ/);
 act('dish',2);assert.match(cartMemory(trip(s),'ladle'),/Canh vườn/);
 s.worlds.moon=initial('moon').worlds.moon;s.supplies={food:1,books:1,craft:0};
 const old=trip(s).rev;act('dispatch','books');assert.equal(s.supplies.books,0);
 assert.equal(s.worlds.moon.cartTrip.card,'books');assert.ok(cartMove(s,s.active,old,'dispatch','books'));
 assert.ok(cartMove(s,s.active,trip(s).rev,'dispatch','food'));assert.equal(s.supplies.food,1);
 assert.ok(usable(s));
});

test('cart resident turns on the garden approach and waits on a walkable tile',async()=>{
 const {cartResident}=await import('../dist/cart-map.js');
 const {findWalk}=await import('../dist/residents.js');
 const v=activeVillage(initial()),plaza=v.buildings['-1,0'],garden=v.buildings['-1,-4'];
 const route=findWalk(v,plaza,garden),scene={v,cartWalk:route};
 assert.ok(route.length>=2);
 for(let ms=0;ms<8000;ms+=100){
  const a=cartResident(scene,ms),b=cartResident(scene,ms+1);
  assert.ok((b.x-a.x)*a.dx+(b.y-a.y)*a.dy>0);
  const building=v.buildings[[Math.round(a.x),Math.round(a.y)]];
  assert.ok(!building||['plaza','bridge','path'].includes(building.type));
 }
 scene.reduce=true;
 assert.deepEqual(cartResident(scene,0),cartResident(scene,6000));
 scene.reduce=false;scene.cartWalk=[route[0]];
 assert.equal(cartResident(scene,2000).walking,false);
 v.cartTrip={stage:'load'};assert.equal(cartResident(scene,0),null);
});

test('ground shadows reverse in the afternoon and soften in poor light',async()=>{
 const {groundLight}=await import('../dist/climate.js');
 const morning={hour:0,sky:'sun'},afternoon={hour:2,sky:'sun'},a=groundLight(morning),b=groundLight(afternoon);
 assert.ok(a.dx>0&&b.dx<0);
 assert.ok(Math.abs(groundLight({hour:1,sky:'sun'}).dx)<a.dx);
 for(const sky of ['rain','dust','snow'])assert.ok(groundLight({hour:0,sky}).alpha<a.alpha);
 assert.ok(groundLight({hour:3,sky:'night'}).alpha<a.alpha);
 const midpoint=groundLight({...afternoon,previous:morning,blend:.5});
 assert.ok(Math.abs(midpoint.dx-(a.dx+b.dx)/2)<1e-8);
});

test('history follows lesson milestones, preserves old villages and pays once',async()=>{
 const {periodIndex,celebratePeriod,periods}=await import('../dist/human-history.js');
 const {buildingSrc}=await import('../dist/era-buildings.js');
 const {existsSync}=await import('node:fs');
 const s=initial();assert.equal(celebratePeriod(s,2).length>0,true);
 for(const [i,n] of [0,4,10,17,24].entries()){
  s.counts.math=n;assert.equal(periodIndex(s),i);
 }
 for(let i=0;i<8;i++){
  s.era=Math.max(0,i-4);
  for(const kind of ['school','house','garden','plaza']){
   assert.ok(existsSync(new URL('../dist/'+buildingSrc(kind,s.era,i),import.meta.url)));
  }
 }
 for(const era of [0,1,2,3]){
  const old=structuredClone(s);delete old.history;old.era=era;old.counts.math=0;
  assert.equal(periodIndex(old),4+era);
  old.supplies={food:30,books:30,craft:30};
  const p=periods[4+era],cash=old.wallet[p.reward];
  assert.equal(celebratePeriod(old,4+era),'');
  assert.equal(old.wallet[p.reward],cash+p.gain);
  assert.equal(old.supplies[p.input],30-p.cost);
  assert.ok(celebratePeriod(old,4+era));assert.ok(usable(old));
  assert.equal(periodIndex(old),4+era);
 }
});

test('historical customs improve the active economy without producing from a closed site',async()=>{
 const {forecast}=await import('../dist/village-economy.js');
 const {celebratePeriod}=await import('../dist/human-history.js');
 const s=initial();s.supplies={food:4,books:0,craft:0};
 const dispatch=forecast(s).dispatch;
 assert.equal(celebratePeriod(s,0),'');assert.equal(forecast(s).dispatch,dispatch+1);
 s.counts.math=4;const food=forecast(s).output.food;
 assert.equal(forecast(s).dispatch,dispatch);
 assert.equal(celebratePeriod(s,1),'');assert.equal(forecast(s).output.food,food+1);
 delete activeVillage(s).buildings['-1,-4'];assert.equal(forecast(s).output.food,0);
});

test('resident period cues cover three voices and two stationary gestures per era',async()=>{
 const {eraGreeting,eraActivity,localWork}=await import('../dist/period-life.js');
 const {activityNames}=await import('../dist/resident-life.js');
 const voices=new Set(),activities=new Set();
 for(let period=0;period<8;period++){
  for(const role of ['farmer','pupil','trader']){
   voices.add(eraGreeting(period,role));
   const pose={role,id:0,time:0,working:true,walking:false,activity:'water'};
   const active=localWork(pose,period);assert.equal(active.activity,eraActivity(period,role));
   assert.ok(activityNames[active.activity]);activities.add(active.activity);
   for(const change of [{walking:true},{working:false},{activity:'chat'},{id:-1}]){
    const other={...pose,...change};assert.equal(localWork(other,period),other);
   }
  }
 }
 assert.equal(voices.size,24);assert.equal(activities.size,16);
});

test('historical walking frames and portraits select the same period and role row',async()=>{
 const {paintResident}=await import('../dist/art.js');
 const atlas={complete:true,naturalWidth:432,naturalHeight:3456},draws=[];
 const c=new Proxy({globalAlpha:1,drawImage:(_img,...coords)=>draws.push(coords)},{
  get:(obj,key)=>key in obj?obj[key]:()=>{}
 });
 for(let period=0;period<8;period++){
  for(const [roleRow,role] of ['farmer','pupil','trader'].entries()){
   const pose={id:1,role,period,dx:1,dy:0,time:0,phase:Math.PI/2};
   for(const [back,walking,col] of [[false,false,0],[true,true,3],[false,true,2]]){
    paintResident(c,{...pose,dx:back?-1:1,walking},10,10,72,null,atlas);
    assert.deepEqual(draws.at(-1).slice(0,4),[col*72,(period*6+roleRow+3)*72,72,72]);
   }
  }
 }
});
