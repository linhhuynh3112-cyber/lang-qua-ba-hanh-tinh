import {renderScaleFor} from './map-view.js';

const modes={
 auto:{scale:1,fps:40},
 eco:{scale:.8,fps:30},
 detail:{scale:1,fps:40}
};
export const mapMode=value=>Object.hasOwn(modes,value)?value:'auto';
const quantile=(sorted,p)=>sorted[Math.ceil(sorted.length*p)-1];

// Measure actual frame spacing separately from time spent submitting canvas commands.
// Keep the adaptation window independent from the report and from paused intervals.
export class FrameBudget{
 constructor(mode){
  this.intervals=new Float32Array(120);
  this.costs=new Float32Array(120);
  this.setMode(mode);
 }
 setMode(mode){
  this.mode=mapMode(mode);
  this.scale=modes[this.mode].scale;
  this.minInterval=1000/modes[this.mode].fps-1;
  this.reset();
 }
 reset(){
  this.count=0;this.slow=0;this.suspend();
 }
 suspend(){
  this.last=null;this.window=[];this.fastWindows=0;
 }
 due(time){
  return this.last===null||time-this.last>=this.minInterval;
 }
 record(time,cost){
  const dt=this.last===null?0:time-this.last;
  this.last=time;
  if(dt<=0)return;
  if(dt>=1000){this.window=[];this.fastWindows=0;return;}
  const index=this.count++%this.intervals.length;
  this.intervals[index]=dt;this.costs[index]=cost;
  if(dt>50)this.slow++;
  if(this.mode!=='auto')return;
  this.window.push(dt);
  if(this.window.length<24)return;
  const next=renderScaleFor(this.window,this.scale);
  const fast=this.window.filter(ms=>ms<=37).length>=22;
  this.window.length=0;
  this.fastWindows=fast&&this.scale<1?this.fastWindows+1:0;
  // Four healthy windows before increasing the pixel load, one slow window to reduce it.
  if(this.fastWindows===4){
   this.scale=this.scale<.8?.8:1;
   this.fastWindows=0;
  }else this.scale=next;
 }
 report(){
  const n=Math.min(this.count,this.intervals.length);
  if(!n)return null;
  const intervals=this.intervals.slice(0,n).sort(),costs=this.costs.slice(0,n).sort();
  return {n,fps:1000*n/intervals.reduce((a,b)=>a+b,0),p95:quantile(intervals,.95),
   drawP95:quantile(costs,.95),slow:this.slow,count:this.count};
 }
}
