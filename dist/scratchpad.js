// Coordinates are normalized so notes survive reflow, hints and answer selection.
export function attachPad(dialog,learn){
 const canvas=dialog.querySelector('.scratchpad canvas');
 if(!canvas||canvas.dataset.ready||!canvas.clientWidth)return;
 canvas.dataset.ready='1';learn.strokes??=[];
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
 const c=canvas.getContext('2d');c.scale(d,d);c.lineWidth=2;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#224e65';
 function draw(path){
  if(!path.length)return;
  c.beginPath();c.moveTo(path[0][0]*w,path[0][1]*h);
  for(const [x,y] of path)c.lineTo(x*w,y*h);
  if(path.length===1)c.lineTo(path[0][0]*w+.25,path[0][1]*h+.25);c.stroke();
 }
 learn.strokes.forEach(draw);
 let stroke=null;
 function point(e){const box=canvas.getBoundingClientRect();return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height];}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);stroke=[point(e)];learn.strokes.push(stroke);draw(stroke);};
 canvas.onpointermove=e=>{if(stroke){const next=point(e);draw([stroke.at(-1),next]);stroke.push(next);}};
 canvas.onpointerup=canvas.onpointercancel=()=>{stroke=null;};
}
