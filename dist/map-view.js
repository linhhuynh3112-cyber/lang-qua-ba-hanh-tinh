// Traverse projected diagonals in painter's order. Elevation moves a tile up
// by at most six height steps on the plateau, so include that entire band.
export function visibleTiles(scene){
 const {width:w,height:h,pad,cx,cy}=scene,u=scene.unit(),tiles=[];
 const span=Math.ceil(((w*.52+pad)+(h+2*pad)*1.08)/u)+7;
 const xmin=Math.floor(cx-span),xmax=Math.floor(cx+span);
 const ymin=Math.floor(cy-span),ymax=Math.floor(cy+span);
 const minSum=Math.floor(cx+cy+4*(-pad-u-h*.49)/u)-1;
 const maxSum=Math.ceil(cx+cy+4*(h+pad+u*(1.5+6*.2)-h*.49)/u)+1;
 const minDiff=cx-cy+2*(-pad-u-w*.49)/u;
 const maxDiff=cx-cy+2*(w+pad+u-w*.49)/u;
 for(let sum=minSum;sum<=maxSum;sum++){
  const first=Math.max(xmin,sum-ymax,Math.floor((sum+minDiff)/2));
  const last=Math.min(xmax,sum-ymin,Math.ceil((sum+maxDiff)/2));
  for(let x=first;x<=last;x++){
   const y=sum-x,t=scene.tile(x,y),[sx,sy]=scene.project(x,y,t.height);
   if(sx>=-pad-u&&sx<=w+pad+u&&sy>=-pad-u&&sy<=h+pad+u*1.5)tiles.push({x,y,sx,sy,...t});
  }
 }
 return tiles;
}

// A tile occupies one half-unit either side of its projected centre.
// Search the diagonals crossing the pointer, nearest in painter's order first.
export function indexTerrain(tiles){
 const columns=new Map();
 let low=Infinity,high=-Infinity;
 for(const tile of tiles){
  let column=columns.get(tile.x);
  if(!column){column=new Map();columns.set(tile.x,column);}
  column.set(tile.y,tile);
  low=Math.min(low,tile.height);high=Math.max(high,tile.height);
 }
 return {columns,low,high};
}
export function tileUnderPointer(scene,index,px,py){
 if(!index)return null;
 const u=scene.unit(),sum=scene.cx+scene.cy+4*(py-scene.height*.49)/u;
 const diff=scene.cx-scene.cy+2*(px-scene.width*.49)/u;
 for(let diagonal=Math.ceil(sum+.8*index.high+1);diagonal>=Math.floor(sum+.8*index.low-1);diagonal--){
  for(let x=Math.ceil((diagonal+diff+1)/2);x>=Math.floor((diagonal+diff-1)/2);x--){
   const tile=index.columns.get(x)?.get(diagonal-x);
   if(!tile)continue;
   const [sx,sy]=scene.project(x,tile.y,tile.height);
   if(Math.abs(sx-px)/(u*.5)+Math.abs(sy-py)/(u*.25)<=1)return {x,y:tile.y};
  }
 }
 return null;
}

// Require a sustained slow window. Exclude long suspensions and single camera rebuilds.
export function renderScaleFor(samples,scale){
 if(samples.length<24)return scale;
 const sorted=[...samples].sort((a,b)=>a-b);
 const median=sorted[Math.floor(sorted.length/2)];
 return median>70?Math.max(.65,scale-.2):scale;
}
