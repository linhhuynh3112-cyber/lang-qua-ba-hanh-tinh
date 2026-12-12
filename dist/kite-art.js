import {kiteDesign} from './kite.js';

export const ribbonColours=['#ffcb36','#fc7799'];
function patch(c,points,fill,edge){
 c.beginPath();
 for(const [x,y] of points)c.lineTo(x,y);
 c.closePath();c.fillStyle=fill;c.fill();
 if(edge){c.strokeStyle=edge;c.stroke();}
}

// Same paper, pattern and binding on the choice cards and on the village map.
export function paperKite(c,x,y,r,id){
 const {red,star}=kiteDesign(id);
 const ink='#502f39',paper=red?'#e34936':'#1768bc',light=red?'#ff7a4f':'#3cb3ec';
 c.save();c.translate(x,y);c.scale(r,r);c.lineJoin='round';c.lineWidth=.075;
 patch(c,[[0,-1],[-.86,-.17],[0,1],[.86,-.17]],paper,ink);
 patch(c,[[0,-.94],[-.8,-.17],[0,.91]],light);
 c.lineWidth=.036;
 patch(c,[[-.69,-.18],[0,-.85],[.69,-.18],[0,.79]],'transparent','#fff3bb');
 c.fillStyle='#fff9dd';c.beginPath();
 if(star){
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,r=i%2?.21:.44;
   c.lineTo(Math.sin(a)*r,-Math.cos(a)*r-.08);
  }
 }else{
  c.moveTo(0,.32);
  c.bezierCurveTo(-.88,-.27,-.19,-.65,0,-.3);
  c.bezierCurveTo(.19,-.65,.88,-.27,0,.32);
 }
 c.fill();c.restore();
}

export function paintKite(c,x,y,u,k,plan){
 const ink='#593441',size=u*.225;
 c.save();c.translate(x+u*.39,y+u*.055);c.scale(u,u);
 c.fillStyle=ink;c.fillRect(-.021,-.96,.042,.96);
 c.fillStyle='#ffcf75';c.fillRect(-.01,-.96,.016,.95);
 for(const dy of [-.05,-.48,-.88]){c.fillStyle='#985336';c.fillRect(-.024,dy,.048,.025);}
 c.lineWidth=.009;
 if(k.step>=2){
  c.beginPath();c.moveTo(0,-.75);c.quadraticCurveTo(.27,-.54,.12,-.19);
  c.strokeStyle=ink;c.stroke();
  for(let i=0;i<plan.bows;i++){
   const t=(i+.65)/plan.bows;
   const px=.54*t-.42*t*t,py=-.75+.42*t+.14*t*t;
   patch(c,[[px-.065,py-.038],[px,py-.012],[px+.065,py-.038],[px+.065,py+.038],[px,py+.012],[px-.065,py+.038]],ribbonColours[k.ribbon],ink);
   c.fillStyle='#fffae3';c.fillRect(px-.012,py-.012,.024,.024);
  }
 }
 if(k.step<3)patch(c,[[0,-.98],[.21,-.91],[0,-.84]],'#ffbd3e',ink);
 c.restore();
 if(k.step===3)paperKite(c,x+u*.39,y-u*.92,size,plan.design);
}
