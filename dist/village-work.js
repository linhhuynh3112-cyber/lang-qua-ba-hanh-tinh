export const workLabels=['Soạn kiện ở kho sân chung','Chuyển vật liệu','Dựng khung','Lợp mái và hoàn thiện'];
export function buildProgress(b,now=Date.now()){
 if(!Number.isFinite(b?.startedAt))return 1;
 return Math.min(1,Math.max(0,(now-b.startedAt)/(1000*(30+10*b.level))));
}
export function cropStage(v,now=Date.now()){
 if(!v.crop)return -1;
 return Math.min(3,Math.floor(Math.max(0,now-v.crop.at)/20000));
}
export function harvestSize(v){
 return 1+Math.max(1,...Object.values(v.buildings||{}).filter(b=>b.type==='garden').map(b=>b.level));
}
export function tend(s,v,request,now=Date.now()){
 const stage=cropStage(v,now);
 if(request==='sow'&&stage===-1){v.crop={at:now};return;}
 if(request==='harvest'&&stage===3){
  s.supplies??={food:0,books:0,craft:0};s.supplies.food+=harvestSize(v);delete v.crop;return;
 }
 return 'Luống đã thay đổi. Hãy xem lại mùa vụ.';
}
export function carrier(route,fraction,id){
 if(!route?.length)return null;
 const last=route.length-1,position=Math.max(0,Math.min(1,fraction))*last,i=Math.min(Math.floor(position),Math.max(0,last-1)),[x,y]=route[i],[nx,ny]=route[i+1]||route[i];
 return {x:x+(nx-x)*(position-i),y:y+(ny-y)*(position-i),dx:nx-x,dy:ny-y,role:'trader',id,phase:position*9,time:position,walking:fraction>0&&fraction<1,job:'plaza',crew:true};
}

export function barter(s,v){
 if(!Object.values(v.buildings).some(b=>b.type==='market'))return 'Làng cần có chợ để mở quầy đổi hàng.';
 if((s.supplies?.food||0)<3)return 'Người làm vườn cần đủ ba giỏ rau để đổi một kiện dụng cụ.';
 s.supplies.food-=3;s.supplies.craft++;
 v.exchangedAt=Date.now();
}
