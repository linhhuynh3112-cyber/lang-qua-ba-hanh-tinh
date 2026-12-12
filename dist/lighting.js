// One model for the ground pass, reflections and the lights above the roofs.
export function lampSites(objects,u,complete){
 const sites=[];
 for(const {t,b,lights,rail} of objects){
  if(!b||lights||rail||['bridge','path','garden','field'].includes(b.type)||!complete(b))continue;
  const side=t.x%2===0?1:-1;
  sites.push({x:t.sx+side*u*.28,y:t.sy+u*.105,phase:t.x*3+t.y});
 }
 return sites;
}
export function castVector(light,x,y,u,sites){
 if(!light.lamps)return light;
 let nearest=1.35*u,source;
 for(const lamp of sites){
  const d=Math.hypot(x-lamp.x,y-lamp.y);
  if(d<nearest){source=lamp;nearest=d;}
 }
 if(!source)return light;
 const weight=light.lamps*(1-nearest/(1.35*u)),scale=.78/Math.max(nearest,u*.18);
 return {dx:light.dx*(1-weight)+(x-source.x)*scale*weight,
  dy:light.dy*(1-weight)+(y-source.y)*scale*weight,alpha:light.alpha+.23*weight};
}

export function actorShadow(c,x,y,h,actor,light){
 const dx=light.dx*h,dy=light.dy*h;
 c.save();c.translate(x,y);c.fillStyle='#18253b';
 c.globalAlpha*=actor.opacity??1;
 c.save();c.globalAlpha*=.24;
 c.beginPath();c.ellipse(0,0,h*.21,h*.072,0,0,2*Math.PI);c.fill();c.restore();
 c.globalAlpha*=light.alpha;c.rotate(Math.atan2(dy,dx));
 const len=Math.hypot(dx,dy);
 c.beginPath();c.ellipse(len*.42,0,len*.46+h*.06,h*.135,0,0,2*Math.PI);
 if(!actor.animal){
  c.moveTo(len*.9+h*.15,0);
  c.ellipse(len*.9,0,h*.15,h*.14,0,0,2*Math.PI);
 }
 c.fill();c.restore();
}

export function lanterns(scene,c,sites,time,shiftX,shiftY,intensity){
 if(!intensity)return;
 const u=scene.unit(),cool=scene.v.planet!=='earth',steady=scene.reduce||scene.budget.mode==='eco';
 c.save();c.translate(shiftX,shiftY);c.globalCompositeOperation='screen';
 for(const {x,y,phase} of sites){
  if(x+shiftX< -u||x+shiftX>scene.width+u||y+shiftY< -u||y+shiftY>scene.height+u)continue;
  const r=u*(steady?.64:.64+.023*Math.sin(time*.003+phase)),cy=y-u*.12;
  c.globalAlpha=intensity;
  const pool=c.createRadialGradient(x,cy,0,x,cy,r);
  pool.addColorStop(0,cool?'#ceffff':'#fff9bb');
  pool.addColorStop(.10,cool?'#84e9ffe0':'#ffbf53eb');
  pool.addColorStop(.38,cool?'#4fa6fc64':'#ff792974');
  pool.addColorStop(1,cool?'#155fff00':'#ff511000');
  c.fillStyle=pool;c.fillRect(x-r,cy-r,2*r,2*r);
  c.fillStyle=cool?'#b2eeff88':'#ffb04280';
  c.beginPath();c.ellipse(x,y,u*.15,u*.04,0,0,Math.PI*2);c.fill();
  c.fillStyle='#fffadc';c.beginPath();c.ellipse(x,cy,u*.028,u*.045,0,0,Math.PI*2);c.fill();
 }
 c.restore();
}
