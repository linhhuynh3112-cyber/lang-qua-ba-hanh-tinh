// An original side-on stage. Coordinates stay fixed while the scene scales with the panel.
const palettes={
 earth:['#f3cf99','#fff3ce','#93b693','#536e55','#e5ba78'],
 moon:['#303d65','#95a6c7','#878ba6','#555872','#c4c2ca'],
 mars:['#8d5268','#fac8a3','#cb806a','#955545','#e5a274']
};
const carrot='<path d="M0 0Q-7 -5 -9 0L-2 21Q0 23 2 18L7 1Z" fill="#ed8345" stroke="#8d522f" stroke-width="2"/><path d="M-2 -2l-6 -8m8 9l0 -12m1 12l8 -8" stroke="#557747" stroke-width="3"/>';
function person(x,y,shirt,hat,lean=0){
 return '<g transform="translate('+x+' '+y+') rotate('+lean+')"><ellipse cy="2" rx="14" ry="3" fill="#44392a35"/><path d="M-6 -17l-2 17m12 -16l3 16" stroke="#514e43" stroke-width="6"/><path d="M-9 -33q8 -5 17 0l3 21h-23z" fill="'+shirt+'"/><circle cy="-42" r="10" fill="#ca9061"/><path d="M-10 -43q-1 -18 15 -11l6 11" fill="'+hat+'"/><path d="M-13 -44h26" stroke="'+hat+'" stroke-width="4"/><circle cx="4" cy="-41" r="1.4" fill="#393a34"/><path d="M3 -36q3 2 5 -1" fill="none" stroke="#7d513d"/><path d="M6 -29l9 8 6 -4" stroke="#bf885b" stroke-width="5" fill="none" stroke-linecap="round"/></g>';
}
function house(x,y,w,colour){
 return '<g transform="translate('+x+' '+y+') scale('+w+')"><path d="M0 0v-30h50V0z" fill="#e6cfa2"/><path d="M-6 -29l27 -23 35 23z" fill="'+colour+'"/><path d="M11 0v-17h10V0m12 -14v-10h8v10" fill="#5e665a"/></g>';
}
function basket(x,y,n){
 return '<g transform="translate('+x+' '+y+')"><path d="M-10 -8q0 -22 20 0" fill="none" stroke="#735739" stroke-width="3"/><path d="M-14 -10h28l-4 16h-20z" fill="#c99650" stroke="#745238" stroke-width="2"/><path d="M-11 -5h22M-9 0h18" stroke="#956837"/><rect x="-6" y="-11" width="12" height="12" rx="2" fill="#fff1ca"/><text y="-2" text-anchor="middle" font-size="10" font-weight="bold" fill="#473d32">'+n+'</text></g>';
}
export function cartArt(planet,t,kg,slope,cover){
 const [sky,light,hills,low,ground]=palettes[planet],x=t.stage==='road'?105+t.steps*66:t.stage==='arrived'?300:185;
 const stacks={1:0,'-1':0,0:0};
 const cargo=t.slots.map((side,i)=>{
  const pos=stacks[side]++;
  return side?basket(side*(17+(pos%2)*24),-20-Math.floor(pos/2)*19,kg[i]):'';
 }).join('');
 const moons=planet==='earth'?'<path d="M37 38q15 -9 27 0m9 -10q12 -7 20 0" fill="none" stroke="#a69c78" stroke-width="2"/>':'<g fill="#fff2d3"><circle cx="45" cy="34" r="2"/><circle cx="160" cy="26" r="1.5"/><circle cx="360" cy="24" r="2"/><circle cx="305" cy="40" r="1.4"/></g>';
 return '<svg class="cart-scene" viewBox="0 0 440 190" role="img" aria-label="Xe chở rau trên đường, ở cột '+t.steps+' trên 3"><defs><linearGradient id="cart-sky" x2="0%" y2="100%"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+light+'"/></linearGradient></defs><rect width="440" height="190" fill="url(#cart-sky)"/>'+moons+
 '<circle cx="335" cy="42" r="20" fill="'+light+'"/><path d="M0 105Q64 48 136 90T266 82T440 70V175H0" fill="'+hills+'"/><path d="M0 104q80 34 142 5t130 -2 168 -8v78H0" fill="'+low+'"/>'+
 (planet==='earth'?house(36,115,.72,'#a9704f')+house(84,114,.54,'#736950'):'')+
 '<path d="M0 132q77 -18 174 1t266 -12v80H0" fill="'+ground+'"/><path d="M0 160q174 -30 440 -6" stroke="'+light+'" stroke-width="9" fill="none"/>'+
 (planet==='earth'?'<path d="M291 174l18 -33 24 -2 -9 35z" fill="#739f9d"/><path d="M285 146l56 -2m-53 8l50 -1" stroke="#9c6f43" stroke-width="5"/>':planet==='moon'?'<ellipse cx="210" cy="148" rx="36" ry="7" fill="#6c718a"/>'+[0,1,2].map((_,i)=>'<path d="M'+(220+i*53)+' 140v-17l12 3 -12 5" stroke="#696277" fill="#deb466"/>').join(''):'<path d="M'+(cover?304:72)+' 120v-24h66v24" fill="#ae7558"/><path d="M40 58h71m-60 9h35" stroke="#ffddac" stroke-width="3" stroke-linecap="round"/>')+
 '<g class="'+(t.stage==='road'&&t.steps?'cart-advance':'')+'">'+person(x-54,144,'#74905c','#d3aa67',Math.max(-8,Math.min(8,-slope)))+
 '<g transform="translate('+x+' 143)"><g class="cart-bed" style="transform:rotate('+Math.max(-16,Math.min(16,slope*3))+'deg)"><path d="M-43 -17h83l-7 12h-65z" fill="#a5764d" stroke="#684c37" stroke-width="2"/><path d="M-37 -10l-20 -8" stroke="#684c37" stroke-width="4"/>'+cargo+
 (planet==='mars'&&t.sail?'<path d="M4 -16v-47l29 36 -29 2" fill="#faf0c6" stroke="#796649" stroke-width="2"/>':'')+'</g><circle r="8" fill="#605446"/><circle r="3" fill="#e5c787"/></g>'+
 '</g>'+ (t.stage==='intro'?'<g class="loose-carrot"><g transform="translate(242 151) rotate(62)">'+carrot+'</g></g>':'')+
 (planet==='moon'&&t.stage==='road'?person(219+(t.catcher-1)*53,148,'#657998','#d5b971'):person(387,145,'#c1784b','#986a4e'))+
 (planet==='moon'&&t.stage==='road'&&t.feedback?'<g class="moon-flight" style="--flight:'+((t.force-1)*53+110)+'px">'+basket(111,115,kg[2])+'</g>':'')+
 (t.stage==='arrived'?basket(365,149,kg[2]):'')+'</svg>';
}

// Short visual result of a delivery attempt. Text instructions remain available alongside it.
export function messengerArt(pieces){
 const wrong=pieces.includes(3),specific=pieces.includes(2),x=wrong?303:specific?128:214;
 return '<svg viewBox="0 0 440 112" class="cart-mini" role="img" aria-label="Hai nhà mái xanh, một nhà bên cây bàng và một nhà bên bờ ao"><rect width="440" height="112" fill="#e4efd6"/><ellipse cx="342" cy="90" rx="43" ry="9" fill="#7eacac"/><path d="M49 86V55" stroke="#947653" stroke-width="8"/><ellipse cx="49" cy="52" rx="30" ry="18" fill="#7e9d67"/>'+house(83,84,.85,'#4d8d88')+house(266,84,.85,'#4d8d88')+'<g transform="translate('+x+',16) scale(.62)">'+person(0,146,'#b18752','#c6a55e')+'</g></svg>';
}
