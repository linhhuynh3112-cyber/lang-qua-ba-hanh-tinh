import {test} from 'node:test';
import assert from 'node:assert/strict';
import {audioSettings,villageSound} from '../dist/village-sound.js';
import {scoreBar,surroundings,themeName} from '../dist/village-score.js';
import {climate,skies} from '../dist/climate.js';

function village(planet='earth',skyPreset='sun'){
 const v={planet,terrain:'valley',seed:82};
 return {v,skyPreset,weather:climate(v,12345,skyPreset),era:0,period:0};
}
function storage(entries={}){
 const data=new Map(Object.entries(entries));
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
}

test('legacy village volume splits once, with quiet defaults and independent levels',()=>{
 const store=storage(),fresh=audioSettings(store);
 assert(!fresh.music.on&&!fresh.env.on&&!fresh.feedback.on&&fresh.voice.on);
 store.setItem('lang-village-audio','on');store.setItem('lang-volume-env','.28');
 store.setItem('lang-quiet','false');store.setItem('lang-volume-voice','0');
 const old=audioSettings(store);
 assert.deepEqual(old.music,{on:true,level:.28});
 assert.deepEqual(old.music,old.env);assert(old.feedback.on);assert.equal(old.voice.level,0);
 store.setItem('lang-audio-env-level','1.2');store.setItem('lang-audio-feedback-level','bad');
 store.setItem('lang-audio-env','false');store.setItem('lang-audio-voice-level','-1');
 const next=audioSettings(store);
 assert.deepEqual(next.music,old.music);assert.deepEqual(next.env,{on:false,level:1});
 assert.equal(next.feedback.level,1);assert.equal(next.voice.level,0);
});

test('three distinct eight-bar themes, quieter slower nights and finite pitches through all periods',()=>{
 const titles=new Set(),melodies=new Set();
 function bar(scene,i){
  const notes=[];
  const duration=scoreBar(scene,i,(from,to,at,length,peak)=>{
   assert(from>0&&from<2000&&to>0&&to<2000&&length>0&&peak>0&&peak<.1);
   notes.push([from,at,peak]);
  });
  assert(notes.length&&notes.every(([,at])=>at>=0&&at<duration));
  return {duration,notes};
 }
 for(const planet in skies){
  titles.add(themeName(planet));
  const day=village(planet),night=village(planet,'night');
  melodies.add(JSON.stringify(bar(day,0).notes));
  for(let period=0;period<8;period++){
   day.period=night.period=period;
   for(let i=0;i<8;i++){
    const a=bar(day,i),b=bar(night,i);
    assert.deepEqual(a,bar(day,i+8));
    assert(a.duration<b.duration&&b.notes.length<a.notes.length&&b.notes[0][2]<a.notes[0][2]);
   }
  }
 }
 assert.equal(titles.size,3);assert.equal(melodies.size,3);
});

test('weather, nearby residents and planet determine ambient cues without changing the scene',()=>{
 function cues(s,i=0){
  const before=structuredClone(s),tones=[],noise=[];
  surroundings(s,i,(...args)=>tones.push(args),(...args)=>noise.push(args));
  assert.deepEqual(s,before);
  return {tones,noise};
 }
 for(const p in skies)for(const [id] of skies[p]){
  const {tones,noise}=cues(village(p,id));
  assert(tones.length||noise.length);
 }
 assert.equal(cues(village('earth','night')).tones.length,4);
 assert.equal(cues(village('earth','rain')).noise[0][0],2100);
 assert.equal(cues(village('mars','dust')).noise[0][0],290);
 assert.equal(cues(village('moon')).tones[0][0],440);
 const s=village();s.peopleOnScreen=[{p:{walking:true}}];
 assert.equal(cues(s,1).tones[0][0],140);
 s.paused=true;assert.equal(cues(s,1).tones.length,0);
});

// A deterministic audio clock lets us count even sources scheduled in the future.
function harness(t,available=true){
 const window=new EventTarget(),document=new EventTarget(),store=storage();
 const active=new Set(),contexts=[],timers=new Set(),voices=[];
 const param={setValueAtTime(){},setTargetAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}};
 class Node{
  gain=param;frequency={...param};Q={};
  connect(){}
  disconnect(){active.delete(this);}
  start(at){this.at=at;active.add(this);}
  stop(end){this.end=end;}
 }
 class Context{
  state='running';currentTime=0;sampleRate=200;
  constructor(){contexts.push(this);}
  createBuffer(){return {getChannelData:()=>new Float32Array(500)};}
  createGain(){return new Node();}
  createOscillator(){return new Node();}
  createBiquadFilter(){return new Node();}
  createBufferSource(){return new Node();}
  async suspend(){this.state='suspended';}
  async resume(){this.state='running';this.onstatechange();}
 }
 if(available)window.AudioContext=Context;
 window.speechSynthesis={speak:v=>voices.push(v),cancel:()=>voices.length=0};
 class Audio{
  async play(){voices.push(this);}
  pause(){voices.length=0;}
 }
 document.hasFocus=()=>true;
 const globals={window,document,Audio,localStorage:store,
  setTimeout:fn=>{timers.add(fn);return fn;},clearTimeout:fn=>timers.delete(fn)};
 for(const [k,v] of Object.entries(globals)){
  const original=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  t.after(()=>{if(original)Object.defineProperty(globalThis,k,original);else delete globalThis[k];});
 }
 let scene=village();
 const audio=villageSound(()=>scene,()=>{});
 const hide=value=>{document.hidden=value;document.dispatchEvent(new Event('visibilitychange'));};
 const move=s=>{scene=s;audio.sync();};
 return {audio,active,contexts,timers,voices,move,hide,store,window,document};
}

test('one scheduler on repeated unlock, late clock, scene change, mute and tab switches',async t=>{
 const {audio,active,contexts,timers,move,hide,window,document}=harness(t);
 audio.sync();assert.equal(contexts.length,0);
 audio.update('music','on',true);
 const first=new Set(active);
 assert(first.size>1);
 for(let i=0;i<50;i++){
  document.dispatchEvent(new Event('click'));audio.sync();audio.update('music','level',.5);
 }
 assert.deepEqual(active,first);assert.equal(timers.size,1);
 const ctx=contexts[0];ctx.currentTime=180;
 for(const node of first)node.onended();
 [...timers][0]();
 assert(active.size>0&&active.size<12);
 assert([...active].every(node=>node.at>=180));
 const old=[...active];move(village('moon'));
 assert(old.every(node=>!active.has(node)));
 move(null);assert.equal(active.size,0);assert.equal(timers.size,0);
 audio.feedback('festival');audio.feedback('festival');assert.equal(active.size,0);
 audio.update('feedback','on',true);audio.feedback('festival');audio.feedback('festival');
 assert.equal(active.size,5);
 hide(true);assert.equal(active.size,0);move(village('mars'));assert.equal(active.size,0);
 hide(false);await Promise.resolve();
 assert.equal(ctx.state,'running');assert.equal(timers.size,1);
 window.dispatchEvent(new Event('pagehide'));assert.equal(active.size,0);
 window.dispatchEvent(new Event('pageshow'));assert(active.size>0);
 audio.update('muted','on',true);assert.equal(active.size,0);assert.equal(timers.size,0);
 audio.update('muted','on',false);assert(active.size>0);assert.equal(contexts.length,1);
});

test('music and sound effects can be silenced while ambience continues, including remote mute',t=>{
 const {audio,active,store,window}=harness(t);
 audio.update('env','on',true);const env=new Set(active);
 assert(env.size>0);
 audio.update('music','on',true);assert(active.size>env.size);
 audio.update('music','level',0);assert.deepEqual(active,env);
 audio.update('feedback','on',true);assert(active.size>env.size);
 audio.update('feedback','on',false);assert.deepEqual(active,env);
 store.setItem('lang-audio-muted','true');
 window.dispatchEvent(Object.assign(new Event('storage'),{key:'lang-audio-muted'}));
 assert.equal(active.size,0);assert.deepEqual(audio.mix,audioSettings(store));
});

test('a new reading replaces a clip, leaving or muting cancels both, neither auto-replays',t=>{
 const {audio,voices,hide}=harness(t);
 audio.update('voice','level',.4);
 audio.playClip('guest',.78);assert.equal(voices[0].volume,.4);
 audio.speak({text:'hello'});assert.deepEqual(voices,[{text:'hello',volume:.4}]);
 audio.playClip('guest',1);assert.equal(voices.length,1);
 hide(true);hide(false);assert.equal(voices.length,0);
 audio.speak({});audio.update('muted','on',true);audio.playClip('guest',1);
 assert.equal(voices.length,0);
 audio.update('muted','on',false);audio.speak({});audio.stopVoice();assert.equal(voices.length,0);
});

test('no Web Audio support still permits voice, preferences and navigation',t=>{
 const {audio,timers,move,voices}=harness(t,false);
 audio.update('music','on',true);audio.update('feedback','on',true);
 move(null);audio.feedback('good');audio.speak({});
 assert.equal(voices.length,1);assert.equal(timers.size,0);
});
