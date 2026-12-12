import {activeVillage,bounds,directions,key,terrainAt} from './world.js';

const species={
 fish:{sign:'Vòng sóng',names:{earth:'Cá đuôi lửa',moon:'Cá vây bạc',mars:'Cá vây đồng'},
  clue:'Ba vòng sóng loang ra. Một chiếc đuôi vừa quẫy dưới nước.',
  role:'Cá đớp bọ rơi xuống nước. Bóng cây ven bờ cho cá chỗ ẩn mình.',
  day:'Cá đang đớp bọ trên mặt nước.',night:'Cá lặng lẽ bơi sát đáy.',shelter:'Cá lặn xuống tránh sóng.'},
 butterfly:{sign:'Bụi phấn',names:{earth:'Bướm nắng',moon:'Bướm bụi sao',mars:'Bướm hổ phách'},
  clue:'Một vệt phấn vàng bay lên theo nhịp đôi cánh mỏng.',
  role:'Khi hút mật, bướm mang phấn từ hoa này sang hoa khác, giúp cây kết quả.',
  day:'Bướm bay tìm mật. Thử đặt bồn hoa trong vòng hai ô rồi quay lại nhé!',
  night:'Bướm khép cánh nghỉ qua đêm.',shelter:'Bướm nép mình chờ trời yên.'},
 lizard:{sign:'Vệt đuôi',names:{earth:'Thằn lằn sọc',moon:'Thằn lằn ngọc',mars:'Thằn lằn lửa'},
  clue:'Những dấu chân tí xíu nằm hai bên một vệt đuôi dài.',
  role:'Thằn lằn sưởi ấm dưới nắng rồi đi bắt sâu bọ quanh gốc cây.',
  day:'Thằn lằn đang sưởi nắng.',night:'Thằn lằn cuộn mình trong hốc kín.',shelter:'Thằn lằn chui vào chỗ trú.'}
};

// Old saves recorded indices into this exact half-diamond walk, including repeats of one habitat.
function originalSites(v){
 const sites=[];
 for(let r=2;r<=bounds&&sites.length<3;r++){
  for(let x=-r;x<=r&&sites.length<3;x++){
   const y=r-Math.abs(x),t=terrainAt(v,x,y);
   if(t.wet||t.vegetation||t.stone)sites.push({x,y,kind:t.wet?'fish':t.stone?'lizard':'butterfly'});
  }
 }
 return sites.length?sites:[{x:2,y:0,kind:'lizard'}];
}

function habitats(v){
 // Sample only the initial ring, outside both starter clearings. Construction and
 // expansion may change animal behaviour, never the location of a notebook entry.
 const tiles=[];
 for(let x=-bounds;x<=bounds;x++)for(let y=-bounds;y<=bounds;y++){
  const distance=Math.abs(x)+Math.abs(y);
  if(distance<=5||x>=-5&&x<=1&&y>=-4&&y<=1)continue;
  tiles.push({x,y,distance,...terrainAt(v,x,y)});
 }
 tiles.sort((a,b)=>a.distance-b.distance||b.detail-a.detail);
 const banks=tiles.filter(t=>t.wet&&directions.some(([dx,dy])=>!terrainAt(v,t.x+dx,t.y+dy).wet));
 // Prefer open water and the side of the valley with the starter houses.
 const bank=banks.find(t=>!terrainAt(v,t.x+1,t.y).vegetation&&!terrainAt(v,t.x,t.y+1).vegetation)
  ??banks[0]??tiles.find(t=>t.wet);
 const trees=tiles.filter(t=>t.vegetation&&!t.stone);
 const grove=trees.find(t=>t.x<0)??trees[0]??tiles.find(t=>!t.wet);
 const dry=tiles.filter(t=>!t.wet&&t!==grove);
 const rock=dry.find(t=>t.stone)??dry.reduce((a,b)=>a.height>=b.height?a:b);
 return [bank,grove,rock].map(({x,y},i)=>({x,y,kind:['fish','butterfly','lizard'][i]}));
}

export function survey(v){
 const legacy=v.foundSites?.length&&v.trailMap!=='habitats';
 const sites=legacy?originalSites(v.trailMap==='compact'?{...v,layout:1}:v):habitats(v);
 return sites.map(({x,y,kind},i)=>{
  const t=terrainAt(v,x,y),animal=species[kind];
  const label=kind==='fish'?(v.terrain==='coast'?'Vịnh biển':'Bờ nước'):
   kind==='butterfly'?(v.planet==='earth'?'Rặng cây':v.planet==='moon'?'Đá tím':'Đá đỏ'):
   t.stone?'Bãi đá':'Gò đất';
  return {x,y,kind,label,sign:animal.sign,name:animal.names[v.planet],role:animal.role,clue:animal.clue,found:!!v.foundSites?.includes(i)};
 });
}

export function observe(s,request){
 const v=activeVillage(s),{planet,rev,index,x,y}=request;
 if(planet!==s.active||rev!==s.rev||!Number.isInteger(index))return 'Làng đã đổi. Hãy mở lại sổ tay.';
 const site=survey(v)[index];
 if(!site||x!==site.x||y!==site.y)return 'Em hãy tìm lại dấu trên bản đồ.';
 if(site.found)return 'Sổ đã có dấu này.';
 if(!v.foundSites?.length)v.trailMap='habitats';
 (v.foundSites??=[]).push(index);
 return '';
}

export function behaviour(v,site,weather){
 const {x,y,kind}=site,animal=species[kind],plot=v.buildings[key(x,y)];
 if(kind!=='fish'&&plot&&plot.ornament!=='flowers'&&plot.type!=='garden')
  return {rest:true,text:'Chỗ này đã có công trình. Con vật đã dời đi, em vẫn giữ được ký họa.'};
 if(weather.hour===3)return {rest:true,text:animal.night};
 if(['rain','snow','dust','wind'].includes(weather.sky))return {rest:true,text:animal.shelter};
 if(kind==='butterfly'){
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){
   if(Math.abs(dx)+Math.abs(dy)>2)continue;
   const b=v.buildings[key(x+dx,y+dy)];
   if(b?.ornament==='flowers'||b?.type==='garden')
    return {feeding:true,text:'Bướm ghé hút mật ở '+(b.ornament==='flowers'?'bồn hoa':'vườn cây')+' ('+b.x+', '+b.y+').'};
  }
 }
 return {text:animal.day};
}
