import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FrameBudget} from '../dist/frame-budget.js';
import {groundScroll} from '../dist/ground-scroll.js';

const feed=(b,n,interval,cost=4)=>{
 if(b.last===null)b.record(0,0);
 for(let i=0;i<n;i++)b.record(b.last+interval,cost);
};

test('adaptive rendering recovers one level at a time without oscillating on short bursts',()=>{
 const b=new FrameBudget();
 feed(b,24,95);assert.equal(b.scale,.8);
 feed(b,24,85);assert.equal(b.scale,.65);
 feed(b,95,33);assert.equal(b.scale,.65);
 feed(b,1,33);assert.equal(b.scale,.8);
 feed(b,72,33);feed(b,24,43);feed(b,24,33);assert.equal(b.scale,.8);
 feed(b,72,33);assert.equal(b.scale,1);
});
test('pauses and tab suspensions cannot cause false drops or a spurious recovery',()=>{
 const b=new FrameBudget();
 feed(b,23,105);b.suspend();b.record(60000,1);feed(b,1,105);
 assert.equal(b.scale,1);assert.equal(b.count,24);
 b.record(70000,3);assert.equal(b.count,24);
 feed(b,24,33);assert.equal(b.scale,1);
 b.reset();assert.equal(b.report(),null);
});
test('manual modes stay fixed and respect the scheduling interval',()=>{
 const b=new FrameBudget('eco');
 feed(b,144,120);assert.equal(b.scale,.8);
 assert.ok(!b.due(b.last+30)&&b.due(b.last+33));
 b.setMode('detail');assert.equal(b.report(),null);
 feed(b,144,120);assert.equal(b.scale,1);
 assert.ok(!b.due(b.last+23)&&b.due(b.last+25));
 b.setMode('toString');assert.equal(b.mode,'auto');
});
test('report uses mean frame rate, correct percentiles and a bounded rolling sample',()=>{
 const b=new FrameBudget();
 feed(b,1,500,500);feed(b,112,30,3);feed(b,8,60,9);
 const r=b.report();
 assert.equal(r.n,120);assert.equal(r.slow,9);assert.equal(r.count,121);
 assert.equal(r.fps,31.25);assert.equal(r.p95,60);assert.equal(r.drawP95,9);
 assert.equal(b.costs.length,120);
});
test('cached overlap stays inside both rasters across fractional zoom and all drag directions',()=>{
 const layer={width:700,height:1220};
 for(const d of [.65,.8,1,1.25,2,3])for(const dx of [-93,0,93])for(const dy of [-82,0,82]){
  const s=groundScroll(layer,d,70,dx+.31,dy-.31);
  assert.ok(s);
  assert.ok(Math.abs(s.dx-(dx+.31)*d)<=.5&&Math.abs(s.dy-(dy-.31)*d)<=.5);
  for(const x of [s.x,s.x-s.dx])assert.ok(x>=0&&x+s.width<=layer.width);
  for(const y of [s.y,s.y-s.dy])assert.ok(y>=0&&y+s.height<=layer.height);
  assert.ok(Math.abs((s.overlap.right-s.overlap.left)*d-s.width)<1e-6);
 }
 assert.equal(groundScroll(layer,1,70,600,0),null);
 assert.equal(groundScroll(layer,1,70,0,-1300),null);
});
