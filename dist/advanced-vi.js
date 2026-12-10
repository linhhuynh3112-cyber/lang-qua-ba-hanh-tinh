function item(prompt,passage,answer,wrong,explain,hint){
 return {prompt,passage,answer,wrong,explain,hint};
}
export function advancedVietnamese(skill,{p}){
 const who=p(['An','Hà','Chi','Mai','Minh','Lan','Bình','Vy']),other=p(['Phúc','Nam','Sơn','Thảo']);
 const [place,obj,act]=p([['sân làng','dải cờ','treo cờ'],['nhà đọc sách','giá sách','xếp sách'],['xưởng đèn','khung tre','ghép đèn'],['vườn ươm','chậu cây','tưới cây']]);
 const time=p(['Sáng hôm ấy','Chiều thứ sáu','Sau giờ học','Sáng chủ nhật']);
 switch(skill){
 case 'vi-noun':return item('Dòng nào gồm hai danh từ, một từ ngữ gọi tên nơi chốn và một từ ngữ gọi tên đồ vật trong đoạn?',
  `${time}, ${who} ghé ${place}. Thấy ${obj} bị nghiêng, bạn cẩn thận chỉnh lại.`,`${place}; ${obj}`,
  [`${place}; cẩn thận`,`chỉnh; ${obj}`,`ghé; chỉnh`],`“${place}” gọi tên nơi chốn, “${obj}” gọi tên đồ vật. Cả hai đều có danh từ làm từ chính.`,'Kiểm tra cả hai vế: một nơi em có thể đến và một vật em có thể nhìn thấy.');
 case 'vi-proper':{
  const [province,city]=p([['Quảng Nam','Hội An'],['Lâm Đồng','Đà Lạt'],['Khánh Hòa','Nha Trang']]);
  const right=`Bạn ${who} sưu tầm ảnh về ${city} và ${province}.`;
  return item('Câu nào viết đúng tất cả các tên riêng để in trên bảng tin?', 'Nhóm biên tập cần kiểm tra tên bạn và hai địa danh.',right,
  [right.replace(city,city.toLowerCase()),right.replace(who,who.toLowerCase()),right.replace(province,province.toLowerCase())],
  `Tên người “${who}” và tên địa lí “${city}”, “${province}” đều phải viết hoa chữ đầu mỗi tiếng.`,'Đọc lần lượt tên người, địa danh thứ nhất và địa danh thứ hai.');
 }
 case 'vi-verb':{
  const [a,b,tool]=p([['gấp','buộc','tờ giấy'],['nâng','đặt','chiếc giỏ'],['nhấc','xoay','chậu hoa']]);
  return item(`Hai động từ nào diễn tả hai việc ${who} làm sau khi nhận ${tool}?`,`${other} đưa ${tool} cho ${who}. Bạn cẩn thận ${a} rồi ${b} nó theo lời hướng dẫn.`,`${a}, ${b}`,
   [`đưa, ${a}`,`đưa, ${b}`,`cẩn thận, ${b}`],`“Đưa” là việc của ${other}. Hai việc sau đó do ${who} thực hiện là “${a}” và “${b}”.`,'Xác định ai làm hành động ở mỗi câu.');
 }
 case 'vi-adj':{
  const [thing,feature]=p([['cánh cửa','nhẵn bóng'],['tấm vải','mềm mại'],['bức tranh','rực rỡ']]);
  return item('Cặp từ nào lần lượt chỉ đặc điểm của đồ vật và phẩm chất của người thợ?',
   `${who} ngắm ${thing} ${feature} ở ${place}. Người thợ kiên nhẫn sửa từng chi tiết nhỏ.`,`${feature}; kiên nhẫn`,
   [`kiên nhẫn; ${feature}`,`${thing}; người thợ`,`ngắm; sửa`],`“${feature}” miêu tả ${thing}, còn “kiên nhẫn” miêu tả người thợ.`,'Giữ đúng thứ tự mà câu hỏi yêu cầu.');
 }
 case 'vi-subject':{
  const group=`${who} cùng các bạn nhỏ trong tổ Tre`;
  return item('Phần nào là toàn bộ chủ ngữ của câu thứ hai?',`${time}, ${other} mang dụng cụ đến ${place}. Bên hiên nhà, ${group} đang ${act}.`,group,
  [who,'các bạn nhỏ trong tổ Tre',`Bên hiên nhà, ${group}`],`Cả cụm “${group}” trả lời câu hỏi “Ai đang ${act}?”. “Bên hiên nhà” chỉ địa điểm.`,'Bỏ phần chỉ nơi chốn và giữ đủ những người cùng làm việc.');
 }
 case 'vi-predicate':{
  const v=`đã ${act} và thu dọn dụng cụ`;
  return item('Phần nào là toàn bộ vị ngữ trong câu thứ hai?',`${time}, cả tổ đến ${place}. Trước khi ra về, ${who} và ${other} ${v}.`,v,
  [`đã ${act}`,'thu dọn dụng cụ',`${who} và ${other} ${v}`],`Vị ngữ “${v}” nêu đủ hai việc. “${who} và ${other}” là chủ ngữ.`,'Tìm cả hai hoạt động nối với nhau bằng từ “và”.');
 }
 case 'vi-time':return item('Khi chép lại câu thứ hai, em có thể bỏ phần nào nếu chỉ muốn lược bớt thông tin về thời gian?',
  `Cả tổ hẹn gặp ở ${place}. ${time}, bên hàng tre, ${who} trao cho ${other} một lá thư.`,time,
  ['bên hàng tre',`${who}`,'một lá thư'],`“${time}” trả lời câu hỏi “Khi nào?”. “Bên hàng tre” cho biết nơi chốn.`,'Có hai cụm đứng trước chủ ngữ nhưng chúng trả lời hai câu hỏi khác nhau.');
 case 'vi-place':return item('Nếu muốn đổi nơi diễn ra hoạt động mà giữ nguyên thời gian, em cần thay phần nào của câu thứ hai?',
  `Các bạn hẹn nhau ở cổng trường. ${time}, tại ${place}, ${who} mở chiếc hộp gỗ.`,`tại ${place}`,
  [time,'ở cổng trường','chiếc hộp gỗ'],`“Tại ${place}” chỉ nơi mở hộp trong câu thứ hai. “Ở cổng trường” là một địa điểm ở câu thứ nhất.`,'Tìm nơi của chính việc mở hộp.');
 case 'vi-purpose':{
  const [aim,job]=p([['để các em nhỏ dễ tìm sách','dán nhãn lên từng ngăn'],['để khách dễ tìm đường','vẽ bản đồ của làng'],['để cây non đủ nước','đào một rãnh nhỏ']]);
  return item('Phần nào cho biết mục đích của việc làm trong câu thứ hai?',`Vì trời vừa tạnh, cả nhóm ra sân. ${who} ${job} ${aim}.`,aim,
  ['Vì trời vừa tạnh',job,'ra sân'],`Cụm “${aim}” trả lời câu hỏi “${who} làm việc đó để làm gì?”. Câu đầu nêu một nguyên nhân khác.`,'Đừng nhầm điều đã xảy ra với kết quả người làm đang hướng tới.');
 }
 case 'vi-personification':{
  const [thing,v,plain]=p([['hàng tre','thì thầm kể chuyện với gió','lay động trong gió'],['dòng suối','ngân nga hát cho rừng nghe','chảy qua những mỏm đá'],['nắng sớm','rón rén ghé thăm bậu cửa','chiếu vào bậu cửa']]);
  return item('Bạn nào giải thích đúng vì sao câu thứ hai có hình ảnh nhân hóa?',`${who} dừng lại bên đường. Kìa, ${thing} đang ${v}!`,
  `Sự vật được tả bằng hoạt động của người: “${v}”.`,
  [`Cứ nhắc tới ${thing} là đã có nhân hóa.`,'Câu có dấu chấm than nên sự vật được nhân hóa.',`Vì ${thing} có thể ${plain} trong thực tế.`],`Cách viết “${v}” khiến ${thing} hiện lên như một người bạn.`,'Tìm chi tiết làm sự vật giống con người, rồi xét lời giải thích.');
 }
 case 'vi-quotes':{
  const speech=p(['Mình mang đủ hạt giống rồi!','Chúng mình gặp nhau ở bến nhé!','Tớ sẽ giữ bản đồ!']);
  return item('Em hãy chọn cách chép lại để người đọc biết chính xác lời bạn nói.',`Người kể cho biết ${who} đã nói nguyên văn câu sau: ${speech}`,
  `${who} nói: “${speech}”`,[`“${who} nói”: ${speech}`,`${who} “nói”: ${speech}`,`“${who} nói: ${speech}”`],`Chỉ lời nhân vật “${speech}” được đặt trong ngoặc kép. Phần giới thiệu của người kể đứng ngoài.`,'Xác định chỗ kết thúc lời giới thiệu và chỗ bắt đầu lời nói trực tiếp.');
 }
 case 'vi-dash':return item('Hai dấu gạch ngang đứng đầu dòng cho em biết điều gì về đoạn văn?',
  `${who} nhìn quanh ${place} rồi hỏi:\n– Ai sẽ mang bảng tên?\n– Mình sẽ mang! – ${other} đáp.`,
  `Có hai lượt lời: ${who} hỏi, ${other} trả lời.`,
  ['Cả hai dòng đều là lời của người kể.','Hai dòng liệt kê hai dụng cụ cần mang.',`Cả hai lượt lời đều của ${who}.`], 'Mỗi gạch ngang đầu dòng đánh dấu một lượt nói. Các từ “hỏi” và “đáp” giúp xác định người nói.','Phân biệt hai dấu ở đầu dòng với dấu ở giữa dòng cuối.');
 case 'vi-reading':{
  const [signal,cover]=p([['mưa mỗi lúc một nặng hạt','một mảnh vải không thấm nước'],['gió thổi tung các tờ giấy','mấy viên sỏi để chặn giấy']]);
  return item(`Vì sao ${who} quay về lấy thêm đồ dù nhóm đã đủ bút và giấy?`,
  `${time}, nhóm của ${who} trải tranh ở ${place}. Bút và giấy đã đủ. Thấy ${signal}, ${who} chạy về lấy ${cover}. Lát sau, cả nhóm vẫn tiếp tục trưng bày được tranh.`,
  'Bạn muốn bảo vệ tranh khi thời tiết thay đổi.',['Bạn muốn mang thêm giấy để vẽ.','Bạn muốn chuyển cả cuộc trưng bày về nhà.','Bạn đã để quên bút ở nhà.'],
  `Chi tiết “${signal}” và đồ bạn mang ra cho thấy bạn muốn giữ tranh an toàn.`,'Ghép dấu hiệu thời tiết với công dụng của món đồ bạn lấy.');
 }
 case 'vi-topic':return item('Câu nào thích hợp nhất để mở đầu và bao quát cả đoạn?',
  `${who} phụ trách ${act}. ${other} kiểm tra lối đi cho khách. Các bạn còn lại lau bàn, xếp ghế. Cuối buổi, mọi việc chuẩn bị ở ${place} đều xong.`,
  `Cả nhóm chia nhau chuẩn bị đón khách ở ${place}.`,[`${who} được giao ${act}.`,`${other} kiểm tra lối đi rất kĩ.`,'Những chiếc ghế trong làng đã cũ.'],
  'Câu chủ đề phải bao quát việc chia công chuẩn bị của cả nhóm. Hai câu nói về từng bạn chỉ nêu một chi tiết.','Tìm ý chung nối các công việc riêng lẻ.');
 case 'vi-parentheses':{
  const note=p(['người giữ chìa khóa','người trông vườn','đội trưởng tổ Tre']);
  return item('Khi bỏ phần trong ngoặc đơn, thông tin nào mất đi nhưng việc chính vẫn rõ?',
  `${time}, ${who} (${note}) đã đưa ${other} tới ${place} để nhận dụng cụ.`,`Vai trò của ${who}.`,
  ['Thời điểm hai bạn tới nơi.','Địa điểm nhận dụng cụ.',`Tên người đi cùng ${who}.`],`“${note}” bổ sung vai trò của ${who}. Bỏ cụm này, câu vẫn cho biết ai đưa ai đi đâu.`,'Đọc lại câu hai lần, một lần có và một lần bỏ phần chú thích.');
 }
 case 'vi-reason':return item('Cụm nào giải thích vì sao nhân vật đổi kế hoạch trong câu thứ hai?',
  `${who} định mang sách ra sân để các em cùng đọc. Vì trời đổ mưa, bạn chuyển buổi đọc vào ${['sân làng','vườn ươm'].includes(place)?'gian nhà chung':place}.`,
  'Vì trời đổ mưa',['để các em cùng đọc','mang sách ra sân','chuyển buổi đọc'], 'Mưa là sự việc khiến bạn đổi kế hoạch. Cụm bắt đầu bằng “để” nói đến mục đích ban đầu.','Hỏi “Do đâu bạn phải đổi chỗ?” rồi tìm lời đáp trong đoạn.');
 default:throw Error('Thiếu dạng Tiếng Việt nâng cao: '+skill);
 }
}
