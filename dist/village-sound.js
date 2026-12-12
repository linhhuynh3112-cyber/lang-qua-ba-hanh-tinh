import {preferences} from './preferences.js';
import {climate} from './climate.js';
import {scoreBar,surroundings} from './village-score.js';

const effects={
 basket:[210],balanced:[392,523],festival:[392,494,587,784,880],
 cheer:[523,659,784,1047],oops:[440,330,370],good:[523,659,784],build:[392,494,587]
};
export const channels={music:'Nhạc nền',env:'Môi trường',feedback:'Phản hồi',voice:'Lời nói'};
const key=k=>'lang-audio-'+k;
export function audioSettings(store=preferences){
 const read=k=>store.getItem(k);
 const village=read('lang-village-audio')==='on';
 const defaults={music:village,env:village,feedback:read('lang-quiet')==='false',voice:true};
 const mix={muted:read(key('muted'))==='true'};
 for(const k in channels){
  // Before the split both music and ambience used the environment slider.
  const old=read('lang-volume-'+(k==='music'?'env':k));
  const raw=Number(read(key(k+'-level'))??old??1);
  const level=Number.isFinite(raw)?Math.max(0,Math.min(1,raw)):1;
  mix[k]={on:(read(key(k))??String(defaults[k]))==='true',level};
 }
 return mix;
}

// Track scheduled sources too. Suspending alone would replay stale notes on resume.
function channel(ctx){
 const bus=ctx.createGain(),active=new Set();
 bus.connect(ctx.destination);
 function play(src,at,length,peak,filter){
  const gain=ctx.createGain(),end=at+length;
  gain.gain.setValueAtTime(.00001,at);
  gain.gain.linearRampToValueAtTime(peak,at+(filter ? .45 : .016));
  if(filter)gain.gain.linearRampToValueAtTime(.00001,end);
  else gain.gain.exponentialRampToValueAtTime(.00001,end);
  if(filter)src.connect(filter);
  (filter||src).connect(gain);gain.connect(bus);
  active.add(src);
  src.onended=()=>{active.delete(src);src.disconnect();filter?.disconnect();gain.disconnect();};
  src.start(at);src.stop(end);
 }
 return {
  level(value){bus.gain.setTargetAtTime(value,ctx.currentTime,.015);},
  stop(){
   for(const src of active){src.disconnect();src.stop();}
   active.clear();
  },
  at(time){
   return (from,to,offset,length,peak,type='sine')=>{
    const src=ctx.createOscillator(),at=time+offset;
    src.type=type;src.frequency.setValueAtTime(from,at);
    if(from!==to)src.frequency.exponentialRampToValueAtTime(to,at+length);
    play(src,at,length,peak);
   };
  },
  noise(buffer,at,freq,peak){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
   src.buffer=buffer;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.55;
   play(src,at,2.5,peak,filter);
  }
 };
}

export function villageSound(current,changed){
 let mix=audioSettings(),ctx,noise,timer,clip,reading,unlocked=false,away=false;
 let sceneKey='',lastScene,pausing;
 let supported=!!(window.AudioContext||window.webkitAudioContext);
 const buses={},tracks={music:scoreBar,env:surroundings},next={},index={};
 const visible=()=>!away&&!document.hidden&&document.hasFocus();
 const enabled=k=>!mix.muted&&mix[k].on&&mix[k].level>0;
 function stopVoice(){
  clip?.pause();clip=null;
  if(reading){reading=null;window.speechSynthesis?.cancel();}
 }
 function stop(k){
  buses[k]?.stop();next[k]=0;index[k]=0;
 }
 function silence(){
  clearTimeout(timer);
  for(const k in buses)stop(k);
  stopVoice();
  if(ctx?.state==='running'&&!pausing){
   pausing=ctx.suspend().catch(()=>{}).then(()=>{
    pausing=null;
    // A quick return can arrive before suspend() finishes.
    if(visible()&&!mix.muted)sync();
   });
  }
 }
 function rustle(freq,peak){
  if(!noise){
   noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2.5),ctx.sampleRate);
   const data=noise.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  buses.env.noise(noise,next.env,freq,peak);
 }
 // Use the audio clock for rhythm. A late frame starts a fresh bar, never a burst.
 function tick(){
  clearTimeout(timer);
  if(!visible()||mix.muted){silence();return;}
  const s=current();
  // The map's last frame may still belong to the previous planet or preview.
  const preset=s?.watch?.preview||s?.visit?.preview||s?.skyPreset;
  const w=s&&climate(s.v,Math.floor(Date.now()/1000),preset);
  const id=w?[s.v.planet,s.v.seed,s.period,s.era,w.sky,w.hour].join('/'):'';
  const reset=lastScene!==s||id!==sceneKey;
  lastScene=s;sceneKey=id;
  let playing=false;
  for(const k in tracks){
   if(reset||!enabled(k)||!s)stop(k);
   if(!s||!enabled(k)||ctx?.state!=='running')continue;
   playing=true;
   if(next[k]>ctx.currentTime+.35)continue;
   next[k]=Math.max(next[k],ctx.currentTime+.025);
   const frame={v:s.v,era:s.era,period:s.period,paused:s.paused,weather:w,
    peopleOnScreen:s.peopleOnScreen,ripples:s.ripples};
   const duration=tracks[k](frame,index[k]++,buses[k].at(next[k]),rustle);
   next[k]+=duration;
  }
  if(playing)timer=setTimeout(tick,180);
 }
 function levels(){
  for(const k in buses)buses[k].level(mix[k].level);
  if(!enabled('feedback'))stop('feedback');
  if(!enabled('voice'))stopVoice();
  else if(clip)clip.volume=mix.voice.level;
 }
 function wake(){
  if(!visible()||mix.muted||!unlocked||!supported)return;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    for(const k of ['music','env','feedback'])buses[k]=channel(ctx);
    levels();
    ctx.onstatechange=()=>{if(ctx.state==='running')tick();};
   }
   if(pausing||ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{supported=false;changed();return false;}
  return true;
 }
 function sync(){
  if(!visible()||mix.muted){silence();return;}
  if(current()&&(enabled('music')||enabled('env')))wake();
  tick();
 }
 function unlock(){
  if(!visible())return;
  unlocked=true;
  if(ctx?.state!=='running')sync();
 }
 function feedback(kind){
  if(!enabled('feedback')||!visible())return;
  unlocked=true;
  if(!wake())return;
  stop('feedback');
  const tone=buses.feedback.at(ctx.currentTime),oops=kind==='oops';
  (effects[kind]||[440]).forEach((f,i)=>{
   tone(f,oops?f*(i===2?1.22:.79):f,i*.065,.2,oops ? .042 : .09,oops?'triangle':'sine');
  });
 }
 function update(k,field,value){
  if(k==='muted')mix.muted=value;
  else mix[k][field]=value;
  preferences.setItem(key(k+(field==='level'?'-level':'')),String(value));
  unlocked=true;
  levels();sync();changed();
  if(k==='feedback'&&field==='on'&&value)feedback('good');
 }
 document.addEventListener('click',unlock);
 document.addEventListener('keydown',unlock);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('blur',silence);
 window.addEventListener('focus',sync);
 window.addEventListener('pagehide',()=>{away=true;silence();});
 window.addEventListener('pageshow',()=>{away=false;sync();});
 window.addEventListener('storage',e=>{
  if(e.key!==null&&!e.key.startsWith(key('')))return;
  mix=audioSettings();levels();sync();changed();
 });
 return {
  get mix(){return mix;},get supported(){return supported;},sync,update,feedback,stopVoice,
  get canSpeak(){return visible()&&enabled('voice');},
  speak(utterance){
   stopVoice();
   if(!this.canSpeak)return;
   reading=utterance;reading.volume=mix.voice.level;
   window.speechSynthesis.speak(reading);
  },
  playClip(url,rate,failed){
   stopVoice();
   if(!this.canSpeak)return;
   const audio=clip=new Audio(url);
   audio.volume=mix.voice.level;audio.playbackRate=rate;
   audio.play().catch(()=>{if(clip===audio)failed();});
  }
 };
}
