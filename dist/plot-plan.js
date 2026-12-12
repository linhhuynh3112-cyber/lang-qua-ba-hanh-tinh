import {activeVillage,BUILDINGS,bridgeDirection,construct,directions,key,placement,terrainWater} from './world.js';
import {connectedHomes,connectedWorkplaces,workVisit} from './residents.js';

export const ornaments={none:'Trống',flowers:'Bồn hoa',lantern:'Đèn lồng',flag:'Cờ đuôi cá'};
export function validFront(b){
 return (b.gate===undefined||Number.isInteger(b.gate)&&b.gate>=0&&b.gate<4&&b.type!=='plaza'&&!BUILDINGS[b.type].infra)
  &&(b.flipped===undefined||typeof b.flipped==='boolean')
  &&(b.ornament===undefined||typeof b.ornament==='string'&&Object.hasOwn(ornaments,b.ornament)&&!BUILDINGS[b.type].infra);
}

export function startPlan(s,type,source=null){
 const b=activeVillage(s).buildings[source];
 return {planet:s.active,rev:s.rev,source,type,gate:b?.gate,flipped:b?.flipped,ornament:b?.ornament};
}

// Substitute the plot in place so household IDs, job priority and promises survive a move.
function proposedVillage(v,source,id,plot){
 const buildings=source?Object.fromEntries(Object.entries(v.buildings).map(([k,b])=>
  k===source?[id,plot]:[k,b])):{...v.buildings,[id]:plot};
 return {...v,buildings};
}
const byWater=(v,b)=>directions.some(([dx,dy])=>terrainWater(v,b.x+dx,b.y+dy));

export function previewPlan(s,plan,tile){
 const {planet,rev,source,type,gate,flipped,ornament}=plan;
 const v=activeVillage(s),old=v.buildings[source],def=BUILDINGS[type];
 if(planet!==s.active||rev!==s.rev||!Object.hasOwn(BUILDINGS,type)||
    source!==null&&(!old||old.type!==type||def.infra))return {error:'Làng đã đổi. Em hãy chọn lại công trình.'};
 if(!tile)return {error:'Chạm vào bản đồ để thử một vị trí.'};
 const {x,y}=tile,id=key(x,y),moved=source!==null&&source!==id;
 if(moved&&old.starter)return {error:'Công trình đầu làng giữ nguyên vị trí.'};
 const plot={level:1,...old,type,x,y,gate,flipped:gate===undefined?flipped:gate===1||gate===2,ornament};
 if(!validFront(plot))return {error:'Hãy chọn lại hướng hoặc vật trang trí.'};
 if(source!==id){
  const error=placement(s,type,x,y);
  if(error)return {error};
 }
 if(type==='bridge')plot.direction=bridgeDirection(v,x,y);
 if(def.infra)return {plot};
 const village=proposedVillage(v,source,id,plot);
 const route=workVisit(village,plot,[],s.race)?.steps||[];
 const changedDoor=old?.gate!==gate;
 if(!route.length&&(source!==id||changedDoor))
  return {plot,error:gate===undefined?'Chưa có đường đi. Thử ô khác hoặc nối đường trước.':'Lối vào bị chặn. Xoay cửa hoặc chọn tự động.'};
 if(source!==id||changedDoor){
  const before=connectedWorkplaces(v),after=connectedWorkplaces(village);
  for(const k of before){
   if(k===source||after.has(k))continue;
   const b=v.buildings[k];
   return {plot,error:'Ô này chặn lối đến '+BUILDINGS[b.type].name+' ('+k+').'};
  }
  // An open doorstep alone counts for housing capacity. Also keep a path to work.
  const homes=connectedHomes(village);
  for(const b of Object.values(v.buildings)){
   const k=key(b.x,b.y);
   if(b.type==='house'&&k!==source&&!homes.has(k)&&workVisit(v,b,[],s.race))
    return {plot,error:'Nhà ở ('+k+') sẽ mất đường đi làm.'};
  }
  if(moved&&type==='pond'&&Object.values(v.buildings).some(b=>b.type==='dock'&&byWater(v,b)&&!byWater(village,b)))
   return {plot,error:'Bến thuyền cần hồ này để còn sát mặt nước.'};
 }
 const unchanged=source===id&&!changedDoor&&!!old.flipped===!!plot.flipped&&old.ornament===ornament;
 return {plot,route,village,unchanged};
}

export function applyPlan(s,plan,tile){
 const {plot,village,error,unchanged}=previewPlan(s,plan,tile);
 if(error||unchanged)return error||'Em chưa thay đổi công trình.';
 const v=activeVillage(s),id=key(plot.x,plot.y);
 if(plan.source===null){
  const reason=construct(s,plot.type,plot.x,plot.y);
  if(reason)return reason;
  Object.assign(v.buildings[id],{gate:plot.gate,flipped:plot.flipped,ornament:plot.ornament});
  if(v.planned===plot.type)delete v.planned;
 }else{
  v.buildings=village.buildings;
  if(v.promise===plan.source)v.promise=id;
 }
 return '';
}
