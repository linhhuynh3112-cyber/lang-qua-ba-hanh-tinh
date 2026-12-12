import {activeVillage,key} from './world.js';
import {applyPlan,startPlan} from './plot-plan.js';

// The first project on the bench answers a request specific to this building.
export const rooms={
 house:['lantern','Góc sum họp','Treo đèn để cả nhà nhận ra cửa khi về muộn.','villagers','Thăm cư dân'],
 school:['flag','Bàn thủ công','Làm lá cờ để các bạn tìm đúng lớp kể chuyện.','learn','Ngồi vào bàn học'],
 library:['lantern','Gác đọc sách','Thêm ánh đèn cho các bạn tới trả sách buổi tối.','archive','Mở truyện làng'],
 centre:['flag','Bàn mô hình','Làm cờ để cả nhóm quan sát hướng gió.','learn','Luyện tập'],
 garden:['flowers','Góc ươm cây','Đặt bồn hoa cạnh vườn để đón bướm.','field-go','Ghé luống hoa'],
 greenhouse:['flowers','Bàn cây giống','Cho cây con một chỗ đón nắng ngoài cửa.','economy','Xem vụ rau'],
 pond:['flowers','Chòi bên hồ','Trồng hoa cạnh hồ cho các bạn tới ngắm cá.','nature','Mở sổ thiên nhiên'],
 plaza:['lantern','Bếp bên sân','Treo đèn để mọi người tìm thấy bữa cơm tối.','commons','Mở bếp bánh'],
 hall:['flowers','Bàn đón khách','Đặt bồn hoa để chào đoàn khách ghé làng.','villagers','Gặp cư dân'],
 market:['flag','Sạp hàng','Dựng cờ cho khách nhìn thấy sạp từ xa.','commons','Xem đơn hàng'],
 workshop:['lantern','Bàn thợ mộc','Làm đèn đánh dấu cửa xưởng sau ca chiều.','economy','Xem ca sản xuất'],
 dock:['flag','Nhà ven bến','Dựng cờ cho thuyền nhận ra bến làng.','economy','Xem ca sản xuất'],
 station:['flag','Phòng trực','Cắm cờ đánh dấu nơi cả đoàn tập trung.','world','Xem các hành tinh']
};

export const crafts={
 flowers:[
  ['box','Bồn gỗ','Chọn vật đựng đất có thành cao.'],
  ['soil','Đất mùn','Rễ cây cần bám vào đâu?'],
  ['buds','Cây hoa','Đặt cây vào lớp đất mềm.']
 ],
 lantern:[
  ['frame','Khung tre','Chọn phần giữ cho đèn tròn.'],
  ['paper','Giấy màu','Bọc quanh khung để ánh sáng dịu hơn.'],
  ['light','Bóng đèn','Đặt nguồn sáng vào trong.']
 ],
 flag:[
  ['pole','Cán cờ','Chọn thanh dài để dựng cờ.'],
  ['cloth','Vải cờ','Chọn tấm có hai đuôi bay theo gió.'],
  ['cord','Dây buộc','Buộc chặt vải vào cán để gió khỏi cuốn đi.']
 ]
};

// Only the confirmed ornament belongs in the save. The bench is local to this visit.
export function enterRoom(s,tile){
 if(!tile)return null;
 const source=key(tile.x,tile.y),b=activeVillage(s).buildings[source];
 if(!b||!Object.hasOwn(rooms,b.type))return null;
 return {planet:s.active,rev:s.rev,source,type:b.type,project:null,step:0};
}
export function roomPlot(s,visit){
 if(!visit||s.active!==visit.planet||s.rev!==visit.rev)return null;
 const b=activeVillage(s).buildings[visit.source];
 return b&&b.type===visit.type&&Object.hasOwn(rooms,b.type)?b:null;
}
export function useMaterial(visit,id){
 const steps=crafts[visit.project];
 if(!steps?.[visit.step])return;
 if(steps[visit.step][0]!==id)return 'Thử lại nhé. Tìm '+steps[visit.step][1].toLowerCase()+'.';
 visit.step++;
}
export function displayProject(s,visit){
 const b=roomPlot(s,visit);
 if(!b)return 'Công trình đã đổi. Em hãy vào lại phòng.';
 const {type,source,project,step}=visit;
 if(!Object.hasOwn(crafts,project)||step!==crafts[project].length)return 'Em hãy làm xong món đồ trước.';
 if(b.ornament===project)return 'Món này đã có ngoài cửa.';
 const plan=startPlan(s,type,source);
 return applyPlan(s,{...plan,ornament:project},b);
}
