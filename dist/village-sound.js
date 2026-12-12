import {preferences} from './preferences.js';
// A single quiet soundscape follows the visible village and its inhabitants.
export function villageSound(current){
 let context,timer,noise,master,enabled=preferences.getItem('lang-village-audio')==='on';
 let phrase=0;
 const tone=(from,to,offset,length,volume,wave='sine')=>{
  const o=context.createOscillator(),g=context.createGain(),at=context.currentTime+offset;
  o.type=wave;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.016);g.gain.exponentialRampToValueAtTime(.0001,at+length);
  o.connect(g);g.connect(master);o.start(at);o.stop(at+length+.02);
  o.onended=()=>{o.disconnect();g.disconnect();};
 };
 function rustle(freq,level){
  const src=context.createBufferSource(),filter=context.createBiquadFilter(),g=context.createGain(),at=context.currentTime;
  src.buffer=noise;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.55;
  g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(level,at+.7);g.gain.linearRampToValueAtTime(.0001,at+2.4);
  src.connect(filter);filter.connect(g);g.connect(master);src.start();src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect();};
 }
 function play(){
  clearTimeout(timer);const scene=current();
  if(!enabled||document.hidden||!context||context.state!=='running')return;
  if(scene?.weather){
   master.gain.value=.58*Number(preferences.getItem('lang-volume-env')??1);
   const {sky,hour}=scene.weather,earth=scene.v.planet==='earth',r=Math.random();
   const root=[196,220,247,262,294,330,349,392][scene.period]||262;
   const phraseNotes=[[1,1.25,1.5,2],[1.5,1.25,1,1.125],[1,1.5,1.125,1.25],[1.5,1.125,1,1]];
   if(!scene.paused){
    const notes=phraseNotes[phrase++%phraseNotes.length];
    notes.forEach((ratio,i)=>tone(root*ratio,root*ratio,i*.51,.64,.019,scene.era===1?'triangle':'sine'));
   }
   if(sky==='rain'||sky==='wind'||sky==='dust')rustle(sky==='rain'?2100:440,.13);
   else if(scene.ripples?.length)rustle(870,.055);
   if(earth&&r<.53&&sky!=='rain'){
    if(hour===3){for(let i=0;i<4;i++)tone(3200,3000,i*.12,.07,.013);}
    else{const n=1500+Math.random()*800;tone(n,n*1.42,.06,.14,.027);tone(n*1.22,n*.85,.26,.19,.022);}
   }else{
    const people=(scene.peopleOnScreen||[]).filter(a=>a.p.working||a.p.walking);
    if(people.length){
     const p=people[Math.floor(Math.random()*people.length)].p;
     if(p.walking||p.job==='workshop'){for(let i=0;i<3;i++)tone(p.walking?140:640,p.walking?68:260,i*.32,.075,p.walking?.046:.038,'triangle');}
     else if(p.job==='school'||p.job==='plaza'){tone(540,630,.1,.22,.019);tone(680,540,.38,.26,.016);}
     else rustle(1300,.036);
    }
   }
  }
  timer=setTimeout(play,3000+Math.random()*2600);
 }
 async function wake(){
  if(!enabled||document.hidden)return;
  try{
   if(!context){
    context=new (window.AudioContext||window.webkitAudioContext)();master=context.createGain();master.gain.value=.58;master.connect(context.destination);
    noise=context.createBuffer(1,Math.ceil(context.sampleRate*2.5),context.sampleRate);
    const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   }
   if(context.state!=='running')await context.resume();
   if(enabled&&!document.hidden)play();
  }catch{}
 }
 function hush(){clearTimeout(timer);if(context?.state==='running')context.suspend().catch(()=>{});}
 document.addEventListener('visibilitychange',()=>document.hidden?hush():wake());
 const unlock=()=>{if(enabled&&context?.state!=='running')wake();};
 document.addEventListener('click',unlock);
 return {get enabled(){return enabled;},toggle(){enabled=!enabled;preferences.setItem('lang-village-audio',enabled?'on':'off');if(enabled)wake();else hush();}};
}
