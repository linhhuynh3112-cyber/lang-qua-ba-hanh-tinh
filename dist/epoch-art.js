// Draw on the same footprint in the village, its picking mask and the preview.
// One unit is the width of the building, with the origin at its feet.
export function landmark(c,x,y,width,motif){
 if(!motif)return;
 c.save();c.translate(x-width*.29,y+width*.06);c.scale(width/100,width/100);
 const beam=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
 const line=(x,y,a,b,w,col)=>{
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
 };
 const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const wood='#774731',honey='#d99145',cream='#fff1bb',iron='#334959';
 c.fillStyle='#26364750';c.beginPath();c.ellipse(1,0,14,4,0,0,Math.PI*2);c.fill();
 switch(motif){
 case 'mill':
  for(const end of [-9,9])line(end,0,0,-36,5,wood);
  beam(-10,-8,20,5,honey);
  c.translate(0,-35);c.rotate(.49);
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);beam(-2,-22,4,22,wood);beam(1,-21,7,14,honey);
   beam(1,-20,6,5,cream);beam(1,-14,6,5,cream);
  }
  disc(0,0,5,iron);disc(-1,-1,2,'#c6dcda');break;
 case 'sail':
  beam(-2,-58,4,58,wood);beam(-13,-9,29,6,wood);beam(-10,-7,24,3,honey);
  line(-14,-13,19,-13,3,wood);
  c.fillStyle=cream;c.beginPath();c.moveTo(2,-51);c.quadraticCurveTo(21,-29,17,-15);c.lineTo(2,-15);c.fill();
  c.fillStyle='#db5740';c.beginPath();c.moveTo(-2,-44);c.lineTo(-14,-15);c.lineTo(-2,-15);c.fill();
  beam(2,-56,13,5,'#137b87');beam(3,-23,15,3,'#e2b461');break;
 case 'light':
  beam(-3,-49,6,49,iron);beam(-2,-43,2,40,'#9fc9c7');beam(-7,-7,14,7,iron);
  beam(-14,-50,28,4,iron);
  for(const end of [-12,12]){
   disc(end,-39,13,'#ffe17755');disc(end,-39,7,'#f5a92e');disc(end,-39,5,'#fffbd3');
   beam(end-8,-47,16,4,'#166579');beam(end-5,-50,10,3,iron);
  }
  break;
 case 'green':
  for(const end of [-12,12])beam(end,-43,4,43,iron);
  for(let i=0;i<3;i++){
   const top=-10-15*i;
   beam(-15,top,34,10,'#258a80');beam(-15,top,34,3,'#91e4d0');
   for(let j=0;j<4;j++){
    disc(-11+8*j,top-3-(i+j)%2*4,5,'#286d45');
    disc(-12+8*j,top-5-(i+j)%2*4,4,j%2?'#79c958':'#c8e973');
   }
  }
 }
 c.restore();
}

// A different sash for each workshop, over the original eight clothing sets.
const threads={mill:['#87452a','#f5b651'],sail:['#185378','#fcf7d8'],light:['#c97615','#fff08a'],green:['#15785b','#bbef79']};
export function sash(c,h,motif,back){
 if(!motif)return;
 const [cloth,trim]=threads[motif];
 c.save();c.scale((back?-1:1)*h,h);
 c.fillStyle=cloth;c.fillRect(-.145,-.41,.29,.058);c.fillRect(-.14,-.36,.065,.104);
 c.fillStyle=trim;c.fillRect(-.145,-.41,.29,.019);c.fillRect(-.14,-.286,.065,.023);
 c.restore();
}
