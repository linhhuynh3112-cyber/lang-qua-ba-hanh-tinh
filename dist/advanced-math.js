// Advanced variants reuse the original skill IDs and grade-four subject matter.
function number(prompt,answer,errors,explain,hint,extra={}){
 const alternatives=[...new Set([...errors,answer+1,answer-1,answer+2,answer+3])].filter(v=>v!==answer&&Number.isSafeInteger(v)&&v>=0);
 return {prompt,answer:String(answer),wrong:alternatives.slice(0,3).map(String),explain,hint,...extra};
}
function fraction(prompt,top,den,otherTops,explain,hint){
 return {prompt,answer:top+'/'+den,wrong:otherTops.map(v=>v+'/'+den),explain,hint};
}
export function advancedMath(skill,{n,p}){
 const g=p(['khung đèn','tấm thẻ','túi hạt','cuốn sổ']),place=p(['sân làng','vườn ươm','nhà đọc sách']);
 switch(skill){
 case 'm-add':{
  const a=n(36,86),d=n(8,24),b=a+d;
  return number(`Buổi sáng, làng chuẩn bị ${a} ${g}. Buổi chiều chuẩn bị nhiều hơn buổi sáng ${d} ${g}. Cả ngày làng chuẩn bị bao nhiêu ${g}?`,a+b,[b,2*a,a+d*2],`Buổi chiều có ${a} + ${d} = ${b} ${g}. Cả ngày có ${a} + ${b} = ${a+b} ${g}.`,'Tính số lượng buổi chiều trước, rồi cộng số lượng của cả hai buổi.');
 }
 case 'm-subtract':{
  const a=n(85,160),b=n(18,35),d=n(3,9),c=b-d;
  return number(`Trong kho có ${a} ${g}. Tổ Một lấy ${b} ${g}. Tổ Hai lấy ít hơn tổ Một ${d} ${g}. Kho còn bao nhiêu ${g}?`,a-b-c,[a-b,a-b-d,a-2*b],`Tổ Hai lấy ${b} − ${d} = ${c}. Kho còn ${a} − ${b} − ${c} = ${a-b-c} ${g}.`,'Tìm số tổ Hai lấy, rồi trừ cả hai lượt khỏi số ban đầu.');
 }
 case 'm-multiply':{
  const a=n(12,27),b=n(4,9),c=n(2,7);
  return number(`Có ${b} sọt ở ${place}. Mỗi sọt có ${a} ${g}. Sau khi lấy ra ${c} ${g} từ mỗi sọt, tất cả các sọt còn bao nhiêu ${g}?`,(a-c)*b,[a*b-c,a*b,(a-c)+b],`Mỗi sọt còn ${a-c} ${g}. Tổng số còn lại là ${a-c} × ${b} = ${(a-c)*b}.`,'Từ “mỗi” cho biết việc lấy đồ diễn ra ở tất cả các sọt.');
 }
 case 'm-divide':{
  const groups=n(3,8),each=n(7,21),keep=n(5,16),total=each*groups+keep;
  return number(`Làng có ${total} ${g}, giữ lại ${keep} ${g} để dùng vào ngày mai. Số còn lại chia đều cho ${groups} tổ. Mỗi tổ nhận bao nhiêu ${g}?`,each,[total-keep,each+keep,each+groups],`Số đem chia là ${total} − ${keep} = ${each*groups}. Mỗi tổ nhận ${each*groups} : ${groups} = ${each} ${g}.`,'Chỉ chia phần đồ đem giao cho các tổ.');
 }
 case 'm-area':{
  const w=n(4,9),d=n(2,7),l=w+d,pad=n(2,3);
  return number(`Khoảnh đất hình chữ nhật ở ${place} rộng ${w} m, dài hơn chiều rộng ${d} m. Trong đó có một bồn cây hình vuông cạnh ${pad} m. Phần đất ngoài bồn cây có diện tích bao nhiêu mét vuông?`,l*w-pad*pad,[l*w,w*d,l*w-pad],`Chiều dài là ${w} + ${d} = ${l} m. Diện tích còn lại là ${l} × ${w} − ${pad} × ${pad} = ${l*w-pad*pad} m².`,'Vẽ hình chữ nhật có một hình vuông nhỏ ở bên trong. Tính riêng diện tích hai hình.',{modelNumbers:[l,w]});
 }
 case 'm-perimeter':{
  const w=n(5,14),d=n(3,9),l=w+d,gate=n(2,4);
  return number(`Mảnh vườn hình chữ nhật rộng ${w} m, dài hơn chiều rộng ${d} m. Bác Tư rào quanh vườn nhưng chừa một lối vào rộng ${gate} m. Bác cần bao nhiêu mét hàng rào?`,2*(l+w)-gate,[2*(l+w),l+w-gate,2*(w+d)-gate],`Chiều dài là ${l} m. Chu vi là (${l} + ${w}) × 2 = ${2*(l+w)} m. Trừ lối vào còn ${2*(l+w)-gate} m.`,'Tính độ dài đủ bốn cạnh trước khi chừa lối vào.',{modelNumbers:[l,w]});
 }
 case 'm-place':{
  const d=n(2,8),tail=n(110,988),k=p([100000,10000]),v=(k===100000?d*100000+10000+d*1000:100000+d*10000+d*1000)+tail;
  return number(`Trong số ${String(v).replace(/(\d{3})$/, ' $1')}, chữ số ${d} ở hàng ${k===100000?'trăm nghìn':'chục nghìn'} có giá trị lớn hơn chữ số ${d} ở hàng nghìn bao nhiêu đơn vị?`,d*(k-1000),[d*k,d*1000,k-1000],`Hai giá trị là ${d*k} và ${d*1000}. Hiệu của chúng là ${d*(k-1000)}.`,'Xác định giá trị của từng chữ số theo hàng, sau đó lấy hiệu.');
 }
 case 'm-round':{
  const base=n(15,70)*100;
  return number(`Sau khi làm tròn đến hàng trăm, số cây giống được ghi là ${base}. Số cây ít nhất có thể có trước khi làm tròn là bao nhiêu?`,base-50,[base-49,base,base-51],`${base-50} có chữ số hàng chục là 5 nên được làm tròn lên ${base}. Số liền trước là ${base-51} lại làm tròn xuống ${base-100}.`,'Tìm số nhỏ nhất nằm đúng ở mốc bắt đầu làm tròn lên.');
 }
 case 'm-sum-diff':{
  const small=n(16,40),move=n(3,9),big=small+2*move,total=small+big;
  return number(`Hai tổ có tất cả ${total} ${g}. Nếu tổ Một chuyển ${move} ${g} sang tổ Hai thì hai tổ có số lượng bằng nhau. Trước khi chuyển, tổ Một có bao nhiêu ${g}?`,big,[total/2,small,big+move],`Khi đã chia đều, mỗi tổ có ${total} : 2 = ${total/2} ${g}. Trả lại cho tổ Một ${move} ${g} vừa chuyển, ta được ${big} ${g}.`,'Sau khi chuyển, mỗi tổ có một nửa tổng số. Hãy đi ngược lại một bước.',{modelNumbers:[total,2*move]});
 }
 case 'm-unit':{
  const unit=p([['m','cm',100],['kg','g',1000],['giờ','phút',60]]),[large,small,f]=unit,a=n(2,5),b=n(2,4),r=n(5,19),used=n(2,8)*5;
  const setup={m:['cuộn dây dài','dây'],kg:['túi gạo nặng','gạo'],giờ:['khoảng thời gian dài','thời gian']}[large];
  const total=(a+b)*f+r;
  return number(`Có hai ${setup[0]} lần lượt là ${a} ${large} ${r} ${small} và ${b} ${large}. Sau khi dùng ${used} ${small}, phần ${setup[1]} còn lại là bao nhiêu ${small}?`,total-used,[total,total-r-used,total+used],`Đổi về ${small}, tổng là (${a} + ${b}) × ${f} + ${r} = ${total}. Phần còn lại là ${total} − ${used} = ${total-used} ${small}.`,'Đổi cả hai số đo về cùng đơn vị nhỏ. Cộng lại rồi trừ phần đã dùng.');
 }
 case 'm-angles':{
  const a=n(20,70),b=p([90-a,n(1,89-a),n(91-a,150-a),180-a]),v=a+b;
  const names=['Góc nhọn','Góc vuông','Góc tù','Góc bẹt'],answer=names[v<90?0:v===90?1:v<180?2:3];
  return {prompt:`Một tia nằm bên trong một góc, chia góc đó thành hai góc có số đo ${a}° và ${b}°. Góc ban đầu thuộc loại nào?`,answer,wrong:names.filter(x=>x!==answer),explain:`Góc ban đầu bằng ${a}° + ${b}° = ${v}°. Đó là ${answer.toLowerCase()}.`,hint:'Cộng hai phần của góc, rồi so sánh kết quả với 90° và 180°.'};
 }
 case 'm-order':{
  const k=n(3,7),a=n(8,18),b=n(4,9),d=n(2,5);
  return number(`Tính giá trị của biểu thức ${k} × (${a} + ${b}) − ${d}.`,k*(a+b)-d,[k*a+b-d,k*(a+b),k*(a+b-d)],`Trong ngoặc được ${a+b}. Sau đó tính ${k} × ${a+b} − ${d} = ${k*(a+b)-d}.`,'Xử lý phần trong ngoặc trước, rồi thực hiện phép nhân và phép trừ.');
 }
 case 'm-average':{
  const avg=n(17,45),a=avg-n(2,7),b=avg+n(1,6),c=3*avg-a-b;
  return number(`Ba ngày, trung bình mỗi ngày làng làm được ${avg} ${g}. Ngày đầu làm ${a} ${g}, ngày thứ hai làm ${b} ${g}. Ngày thứ ba làm bao nhiêu ${g}?`,c,[3*avg,3*avg-a,3*avg-b],`Tổng ba ngày là ${avg} × 3 = ${avg*3}. Ngày thứ ba làm ${avg*3} − ${a} − ${b} = ${c} ${g}.`,'Dùng số trung bình cộng để tìm tổng của cả ba ngày.');
 }
 case 'm-fraction-read':{
  const d=n(10,24),a=n(2,4),b=n(1,4),left=d-a-b;
  return fraction(`Một vườn chia thành ${d} phần bằng nhau. Đã trồng hoa ở ${a} phần và trồng rau ở ${b} phần khác. Phân số nào chỉ phần vườn còn trống? Giữ mẫu số ${d}.`,left,d,[left+1,left-1,left+2],`Còn ${d} − ${a} − ${b} = ${left} phần trong tổng số ${d} phần, nên phân số là ${left}/${d}.`,'Tử số đếm các phần còn trống. Mẫu số đếm tất cả các phần.');
 }
 case 'm-fraction-compare':{
  const d=n(8,18),a=n(2,d-4);
  const answer=(a+2)+'/'+d;
  return {prompt:`Hai tổ có hai tấm biển bằng nhau. Tổ Một đã tô ${a}/${d} tấm biển của mình. Tổ Hai tô nhiều hơn tổ Một một phần bằng 1/${d} tấm biển. Phân số nào dưới đây lớn hơn cả hai phần đã tô?`,answer,wrong:[a+'/'+d,(a+1)+'/'+d,(a-1)+'/'+d],explain:`Tổ Hai tô ${a+1}/${d}. Khi mẫu số bằng nhau, ${a+2}/${d} lớn hơn cả hai vì có tử số lớn nhất.`,hint:'Tìm phần tổ Hai đã tô, rồi so sánh từng tử số với tử số của phần đó.'};
 }
 case 'm-fraction-add':{
  const d=n(15,27),a=n(2,5),b=n(1,3),v=2*a+b;
  return fraction(`Ngày đầu, đội sơn được ${a}/${d} bức tường. Ngày sau sơn thêm một phần có diện tích lớn hơn phần ngày đầu ${b}/${d} bức tường. Hai ngày sơn được bao nhiêu phần bức tường? Giữ mẫu số ${d}.`,v,d,[a,a+b,v+1],`Ngày sau sơn ${a+b}/${d}. Cả hai ngày sơn ${a}/${d} + ${a+b}/${d} = ${v}/${d}.`,'Tính phần sơn trong ngày sau trước khi cộng hai ngày.');
 }
 case 'm-fraction-multiply':{
  const a=n(2,5),b=n(a+1,a+5),c=n(2,5),d=n(c+1,c+6),v=a*c;
  return fraction(`Đội dành ${a}/${b} diện tích khu đất làm vườn. Hoa chiếm ${c}/${d} diện tích vườn ấy. Hoa chiếm bao nhiêu phần toàn khu đất? Viết với mẫu số ${b*d}.`,v,b*d,[v-1,v+1,v+2],`Phần trồng hoa so với toàn khu đất là ${a}/${b} × ${c}/${d} = ${v}/${b*d}.`,'Em đang tìm một phần của một phần. Hãy dùng phép nhân phân số.');
 }
 case 'm-sequence':{
  const a=n(15,30),b=n(31,49),c=n(11,20),d=n(37,57);
  return number('Dựa vào sổ giao đồ bên dưới, hai tổ đã giao trong buổi chiều nhiều hơn buổi sáng bao nhiêu món?',b+d-a-c,[b+d,a+c,b-a],`Buổi sáng giao ${a+c} món, buổi chiều giao ${b+d} món. Hiệu là ${b+d-a-c} món.`,'Đọc số liệu theo buổi rồi mới so sánh.',{passage:`Tổ Tre: sáng ${a} món, chiều ${b} món.\nTổ Trúc: sáng ${c} món, chiều ${d} món.`});
 }
 default:throw Error('Thiếu dạng Toán nâng cao: '+skill);
 }
}
