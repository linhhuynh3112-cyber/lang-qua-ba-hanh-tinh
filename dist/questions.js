import {advancedMath} from './advanced-math.js';
import {advancedVietnamese} from './advanced-vi.js';
import {advancedEnglish} from './advanced-en.js';

const advancedGenerators={math:advancedMath,vi:advancedVietnamese,en:advancedEnglish};
export const SUBJECTS = {
  math: {name:'Toán', level:'Lớp 4', currency:'Vàng', icon:'coin', colour:'#b97926', award:12},
  vi: {name:'Tiếng Việt', level:'Lớp 4', currency:'Năng lượng', icon:'energy', colour:'#347855', award:10},
  en: {name:'Tiếng Anh', level:'A1 Movers', currency:'Điểm ngoại giao', icon:'flag', colour:'#775987', award:8}
};
export const SOURCES = {
  M1:'Toán 4, Kết nối tri thức với cuộc sống, tập 1',
  M2:'Toán 4, Kết nối tri thức với cuộc sống, tập 2',
  V1:'Tiếng Việt 4, Kết nối tri thức với cuộc sống, tập 1',
  V2:'Tiếng Việt 4, Kết nối tri thức với cuộc sống, tập 2',
  E1:'Cambridge English, A1 Movers preparation và Handbook for Teachers'
};
export function hash(value) {
  let h=2166136261;
  for(const ch of String(value)) h=Math.imul(h^ch.codePointAt(0),16777619);
  return h>>>0;
}
export function random(seed) {
  let state=seed>>>0;
  return () => {
    state=(state+0x6D2B79F5)>>>0;
    let x=Math.imul(state^(state>>>15),state|1);
    x^=x+Math.imul(x^(x>>>7),x|61);
    return ((x^(x>>>14))>>>0)/4294967296;
  };
}
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const people=['An','Bình','Chi','Duy','Hoa','Lan','Mai','Minh','Nam','Phúc','Sơn','Vy'];
const places=['sân trường','bến thuyền','nhà văn hóa','khu chợ','vườn hoa','thư viện','xưởng mộc','khu vui chơi'];
const goods=['viên gạch','cuốn sách','chậu cây','chiếc đèn','hộp bút','tấm ván','giỏ tre','chiếc cờ'];
const adjectives=['vui vẻ','chăm chỉ','cẩn thận','hiền lành','khéo léo','kiên nhẫn','nhanh nhẹn','thân thiện'];
const actions=['đọc sách','quét sân','tưới cây','nhặt lá','xếp ghế','gấp giấy','vẽ tranh','trồng hoa'];
const times=['Sáng nay','Chiều qua','Ngày mai','Vào buổi sáng','Sau giờ học','Trước giờ ra chơi'];
const tasks = {math:[],vi:[],en:[]};
function add(subject,id,name,source,rank,generate){tasks[subject].push({id,name,source,rank,generate});}
const m=(id,name,source,rank,fn)=>add('math','m-'+id,name,source,rank,fn);
const vi=(id,name,source,rank,fn)=>add('vi','vi-'+id,name,source,rank,fn);
const en=(id,name,rank,fn)=>add('en','en-'+id,name,'E1',rank,fn);
function question(prompt,answer,wrong,explain,hint,passage=''){
  return {prompt,answer:String(answer),wrong:wrong.map(String),explain,hint,passage};
}
function num(prompt,answer,explain,hint,offset=1){
  const left=answer>=offset?answer-offset:answer+3*offset;
  const right=answer>=2*offset&&hash(prompt)%2?answer-2*offset:answer+2*offset;
  return question(prompt,fmt(answer),[left,answer+offset,right].map(fmt),explain,hint);
}
m('add','Cộng số tự nhiên','M1',0,({n,p})=>{
 const a=n(12,89),b=n(16,90),g=p(goods),place=p(places);
 return num(`Đội ở ${place} nhận ${a} ${g} vào buổi sáng và ${b} ${g} vào buổi chiều. Đội nhận tất cả bao nhiêu ${g}?`,a+b,`${a} + ${b} = ${a+b}.`,'Em hãy cộng số lượng nhận vào hai buổi.',n(1,9));
});
m('subtract','Trừ số tự nhiên','M1',0,({n,p})=>{
 const a=n(40,198),b=n(12,a-8),g=p(goods),who=p(people);
 return num(`${who} có ${a} ${g}. Bạn đã dùng ${b} ${g}. Bạn còn lại bao nhiêu ${g}?`,a-b,`${a} − ${b} = ${a-b}.`,'Em hãy lấy số ban đầu trừ số đã dùng.',n(1,8));
});
m('multiply','Nhân với số có một chữ số','M2',0,({n,p,level})=>{
 const a=level? n(12,87):n(3,12),b=n(2,9),g=p(goods);
 return num(`Đội xây dựng có ${b} thùng. Mỗi thùng đựng ${a} ${g}. Đội có tất cả bao nhiêu ${g}?`,a*b,`${a} × ${b} = ${a*b}.`,'Em hãy nhân số đồ vật trong mỗi thùng với số thùng.',n(2,8));
});
m('divide','Chia thành các nhóm bằng nhau','M2',0,({n,p,level})=>{
 const a=level?n(21,167):n(4,27),b=n(2,9),g=p(goods);
 return num(`Có ${a*b} ${g} được chia đều vào ${b} nhóm. Mỗi nhóm nhận bao nhiêu ${g}?`,a,`${a*b} : ${b} = ${a}.`,'Em hãy chia tổng số đồ vật cho số nhóm.',n(1,6));
});
m('area','Diện tích hình chữ nhật','M1',0,({n,p})=>{
 const w=n(3,21),l=w+n(2,22);
 return num(`Đội muốn lát một sân hình chữ nhật ở ${p(places)}. Sân dài ${l} m và rộng ${w} m. Diện tích sân bằng bao nhiêu mét vuông?`,l*w,`Diện tích = ${l} × ${w} = ${l*w} m².`,'Em hãy nhân chiều dài với chiều rộng.',w);
});
m('place','Hàng và lớp','M1',1,({n,p})=>{
 const pos=n(0,2),places=['trăm','nghìn','chục nghìn'],k=10**(pos+2),d=n(1,9),base=n(1,9)*100000 + d*k+n(0,k-1);
 return question(`Trong số ${fmt(base)}, chữ số ${d} ở hàng ${places[pos]} có giá trị bằng bao nhiêu?`,fmt(d*k),[fmt(d*k*10),fmt(d*k/10),fmt(d*k+k)],`Chữ số ${d} có giá trị bằng ${d} × ${fmt(k)} = ${fmt(d*k)}.`,'Em hãy xác định giá trị của một đơn vị ở hàng đã nêu.');
});
m('round','Làm tròn số','M1',1,({n})=>{
 const k=n(1,2)===1?10:100,b=n(130,864)*k,r=n(1,k-1),x=b+r,y=(r>=k/2?b+k:b);
 return question(`Làm tròn số ${fmt(x)} đến hàng ${k===10?'chục':'trăm'}, em được số nào?`,fmt(y),[fmt(y+k),fmt(y-k),fmt(y+2*k)],`Số ${fmt(x)} được làm tròn thành ${fmt(y)}.`,`Em hãy nhìn chữ số hàng ${k===10?'đơn vị':'chục'}. Từ 5 trở lên thì làm tròn lên.`);
});
m('sum-diff','Tìm hai số biết tổng và hiệu','M1',1,({n,p})=>{
 const a=n(15,90),d=n(3,36),b=a+d,g=p(goods);
 return num(`Hai tổ có tất cả ${a+b} ${g}. Tổ Một có nhiều hơn Tổ Hai ${d} ${g}. Tổ Một có bao nhiêu ${g}?`,b,`Số lớn bằng (${a+b} + ${d}) : 2 = ${b}.`,'Em hãy cộng tổng với hiệu, rồi chia cho 2.',n(1,7));
});
m('unit','Đổi đơn vị đo','M1',1,({n,p})=>{
 const [from,to,k]=p([['m','cm',100],['km','m',1000],['kg','g',1000],['tạ','kg',100],['yến','kg',10],['m²','dm²',100],['phút','giây',60]]);
 const a=n(2,40);return num(`Em hãy đổi ${a} ${from} sang ${to}.`,a*k,`Vì 1 ${from} = ${k} ${to}, nên ${a} ${from} = ${fmt(a*k)} ${to}.`,`Em hãy dùng mối quan hệ 1 ${from} = ${k} ${to}.`,k);
});
m('angles','Nhận biết góc','M1',1,({n,p})=>{
 const type=n(0,3),values=[n(15,85),90,n(95,175),180],names=['Góc nhọn','Góc vuông','Góc tù','Góc bẹt'];
 return question(`Một góc có số đo ${values[type]}°. Đây là góc gì?`,names[type],names.filter((_,i)=>i!==type),`${names[type]} phù hợp với số đo ${values[type]}°.`,'Em hãy so sánh số đo với 90° và 180°.');
});
m('perimeter','Chu vi hình chữ nhật','M1',1,({n,p})=>{
 const w=n(3,24),l=w+n(2,32);
 return num(`Một mảnh đất ở ${p(places)} có hình chữ nhật, dài ${l} m, rộng ${w} m. Chu vi của mảnh đất là bao nhiêu mét?`,2*(l+w),`Chu vi = (${l} + ${w}) × 2 = ${2*(l+w)} m.`,'Em hãy cộng chiều dài với chiều rộng rồi nhân với 2.',n(1,9));
});
m('order','Tính giá trị biểu thức','M2',1,({n})=>{
 const a=n(6,67),b=n(3,24),c=n(2,11);
 return num(`Giá trị của biểu thức ${a} + ${b} × ${c} bằng bao nhiêu?`,a+b*c,`Em tính ${b} × ${c} = ${b*c} trước, rồi cộng với ${a} để được ${a+b*c}.`,'Trong biểu thức không có dấu ngoặc, em tính phép nhân trước phép cộng.',n(1,8));
});
m('average','Số trung bình cộng','M2',1,({n,p})=>{
 const a=n(15,90),d=n(3,11),g=p(goods);
 return num(`Ba tổ lần lượt chuẩn bị ${a-d}, ${a}, ${a+d} ${g}. Trung bình mỗi tổ chuẩn bị bao nhiêu ${g}?`,a,`Trung bình cộng = (${a-d} + ${a} + ${a+d}) : 3 = ${a}.`,'Em hãy cộng ba số, rồi chia tổng cho 3.',n(1,6));
});
m('fraction-read','Tử số và mẫu số','M2',1,({n})=>{
 const d=n(4,30),a=n(1,d-1);
 return question(`Mảnh vườn được chia thành ${d} phần bằng nhau. Đội đã trồng hoa ở ${a} phần. Phân số nào chỉ phần vườn đã trồng hoa?`,`${a}/${d}`,[`${d}/${a}`,`${a+1}/${d}`,`${a}/${d+1}`],`Đội dùng ${a} trong ${d} phần bằng nhau, nên phân số là ${a}/${d}.`,'Tử số là số phần đã dùng. Mẫu số là tổng số phần bằng nhau.');
});
m('fraction-compare','So sánh phân số','M2',2,({n})=>{
 const d=n(6,31),a=n(1,d-4),b=a+1,c=a+2,e=a+3;
 return question('Phân số nào lớn nhất?',`${e}/${d}`,[`${a}/${d}`,`${b}/${d}`,`${c}/${d}`],`Cùng mẫu số ${d}, phân số có tử số ${e} lớn nhất.`,'Khi mẫu số bằng nhau, em hãy so sánh các tử số.');
});
m('fraction-add','Cộng phân số cùng mẫu','M2',2,({n})=>{
 const d=n(8,31),a=n(1,Math.floor(d/3)),b=n(2,Math.floor(d/2));
 return question(`${a}/${d} + ${b}/${d} bằng phân số nào? Em giữ nguyên mẫu số.`,`${a+b}/${d}`,[`${a+b+1}/${d}`,`${a+b-1}/${d}`,`${a+b+2}/${d}`],`Cộng hai tử số: ${a} + ${b} = ${a+b}. Mẫu số vẫn là ${d}.`,'Em hãy cộng hai tử số và giữ nguyên mẫu số.');
});
m('fraction-multiply','Nhân phân số','M2',2,({n})=>{
 const a=n(1,5),b=n(a+1,a+7),c=n(2,6),d=n(c+1,c+8);
 return question(`Em hãy nhân ${a}/${b} với ${c}/${d}. Chọn phân số có mẫu số là ${b*d}.`,`${a*c}/${b*d}`,[`${a*c+1}/${b*d}`,`${a*c+2}/${b*d}`,`${a*c+3}/${b*d}`],`Tử số là ${a} × ${c} = ${a*c}. Mẫu số là ${b} × ${d} = ${b*d}.`,'Em nhân hai tử số với nhau và hai mẫu số với nhau.');
});
m('sequence','Đọc số liệu','M2',2,({n,p})=>{
 const a=n(12,76),b=a+n(2,14),c=b+n(2,13),d=c+n(2,12),g=p(goods);
 return num(`Bốn tổ đã chuẩn bị lần lượt ${a}, ${b}, ${c} và ${d} ${g}. Tổ có nhiều nhất hơn tổ có ít nhất bao nhiêu ${g}?`,d-a,`Số lớn nhất là ${d}, số nhỏ nhất là ${a}. Hiệu là ${d} − ${a} = ${d-a}.`,'Em hãy tìm số lớn nhất và số nhỏ nhất.',n(1,7));
});
vi('noun','Danh từ','V1',0,({p})=>{
 const obj=p(['cây bàng','con thuyền','chiếc bàn','mái nhà','cây cầu','quyển vở','dòng sông','ngọn đèn']),act=p(actions),adj=p(adjectives);
 return question('Từ hoặc cụm từ nào gọi tên một sự vật?',obj,[act,adj,'rất chậm'],`“${obj}” gọi tên một sự vật, nên từ chính là danh từ.`,'Em hãy tìm từ chỉ người, vật hoặc hiện tượng.');
});
vi('proper','Danh từ chung và danh từ riêng','V1',0,({p})=>{
 const name=p(['Hà Nội','Hội An','Đà Lạt','Nha Trang','sông Hồng','Đà Nẵng','Việt Nam']);
 return question('Từ hoặc cụm từ nào là tên riêng?',name,[p(places),p(goods),'người thợ'],`“${name}” là tên gọi riêng.`,'Tên riêng dùng để gọi riêng một người, địa danh hoặc sự vật.');
});
vi('verb','Động từ','V1',0,({p})=>{
 const who=p(people),a=p(actions),verb=a.split(' ')[0];
 return question('Động từ chỉ hoạt động của bạn trong câu là từ nào?',verb,[who,a.split(' ').slice(1).join(' '),'chiều'],`“${verb}” chỉ việc mà ${who} làm.`,'Em hãy hỏi: Bạn ấy làm gì?',`Buổi chiều, ${who} ${a}.`);
});
vi('adj','Tính từ','V1',0,({p})=>{
 const who=p(people),adj=p(adjectives),act=p(actions);
 return question('Cụm từ nào nêu đặc điểm của bạn?',adj,[who,act,'luôn'],`“${adj}” nêu đặc điểm của ${who}.`,'Em hãy hỏi: Bạn ấy có đặc điểm gì?',`${who} luôn ${adj} khi ${act}.`);
});
vi('subject','Chủ ngữ','V2',0,({p})=>{
 const who=p(people),a=p(actions),t=p(times),place=p(places);
 return question('Chủ ngữ trong câu là phần nào?',who,[t,a,`ở ${place}`],`“${who}” là người thực hiện hoạt động “${a}”.`,'Em hãy hỏi: Ai thực hiện hoạt động này?',`${t}, ${who} ${a} ở ${place}.`);
});
vi('predicate','Vị ngữ','V2',0,({p})=>{
 const who=p(people),a=p(actions),t=p(times),place=p(places);
 return question('Vị ngữ trong câu là phần nào?',`${a} ở ${place}`,[t,who,`${t}, ${who}`],`Vị ngữ cho biết ${who} làm gì, đó là “${a} ở ${place}”.`,'Em hãy tìm phần nêu hoạt động sau chủ ngữ.',`${t}, ${who} ${a} ở ${place}.`);
});
vi('time','Trạng ngữ chỉ thời gian','V2',1,({p})=>{
 const t=p(times),who=p(people),a=p(actions),place=p(places);
 return question('Phần nào cho biết hoạt động diễn ra khi nào?',t,[who,a,`ở ${place}`],`“${t}” là trạng ngữ chỉ thời gian.`,'Em hãy tìm phần trả lời câu hỏi “Khi nào?”.',`${t}, ${who} ${a} ở ${place}.`);
});
vi('place','Trạng ngữ chỉ nơi chốn','V2',1,({p})=>{
 const place=p(places),who=p(people),a=p(actions),location=`Ở ${place}`;
 return question('Phần nào là trạng ngữ chỉ nơi chốn?',location,[who,a,'cùng nhau'],`“${location}” cho biết hoạt động diễn ra ở đâu.`,'Em hãy tìm phần trả lời câu hỏi “Ở đâu?”.',`${location}, ${who} và các bạn cùng nhau ${a}.`);
});
vi('purpose','Trạng ngữ chỉ mục đích','V2',1,({p})=>{
 const who=p(people),place=p(places),g=p(['chuẩn bị ngày hội','giúp các em nhỏ','đón đoàn khách','làm đẹp khu phố','bảo vệ cây non','giữ gìn môi trường']);
 return question('Phần nào là trạng ngữ chỉ mục đích?',`Để ${g}`,[who,'phân công các bạn',`ở ${place}`],`“Để ${g}” cho biết mục đích của hoạt động.`,'Em hãy tìm phần trả lời câu hỏi “Để làm gì?”.',`Để ${g}, ${who} phân công các bạn ở ${place}.`);
});
vi('personification','Nhân hóa','V1',1,({p})=>{
 const [noun,action,ordinary]=p([['gió','nhón chân qua vườn','thổi qua vườn'],['mặt trời','mỉm cười với xóm nhỏ','mọc trên đồi'],['dòng suối','thì thầm với bờ cỏ','chảy bên bờ cỏ'],['bông hoa','chào các bạn nhỏ','nở trong vườn'],['cây bàng','vẫy tay chào em','rung lá trong gió']]);
 const cap=noun[0].toUpperCase()+noun.slice(1);
 return question('Câu nào sử dụng biện pháp nhân hóa?',`${cap} ${action}.`,[`${cap} ${ordinary}.`,`${p(people)} đi qua ${p(places)}.`,'Các bạn xếp bàn vào phòng.'],`Câu dùng “${action}” để tả ${noun} như con người.`,'Em hãy tìm sự vật được tả bằng hoạt động thường dùng cho con người.');
});
vi('quotes','Dấu ngoặc kép','V2',1,({p})=>{
 const who=p(people),line=p(['Mời các bạn vào lớp!','Chúng mình cùng dọn sân nhé!','Hẹn gặp các bạn vào ngày mai!','Xin mời mọi người ghé thăm!']);
 return question('Câu nào dùng dấu ngoặc kép đúng để đánh dấu lời nói trực tiếp?',`${who} nói: “${line}”`,[`“${who} nói:” ${line}`,`${who} “nói”: ${line}`,`${who} nói: (${line})`],'Dấu ngoặc kép đặt ở hai đầu lời nói được nhắc lại nguyên văn.','Em hãy tìm đúng phần lời của nhân vật.');
});
vi('dash','Dấu gạch ngang','V1',2,({p})=>{
 const who=p(people),line=p(['Các bạn đã sẵn sàng chưa?','Mình sẽ đến đúng giờ.','Hôm nay chúng ta trồng cây nhé!','Mời các bạn sang nhà văn hóa.']);
 return question('Dấu gạch ngang đứng đầu dòng dùng để làm gì trong đoạn này?','Đánh dấu lời nói trực tiếp',['Đánh dấu phần chú thích','Nối hai địa danh','Đánh dấu tên riêng'],'Dấu gạch ngang ở đầu dòng báo hiệu nhân vật bắt đầu nói.','Em hãy xem phần đứng ngay sau dấu gạch ngang.',`${who} lên tiếng:\n– ${line}`);
});
vi('reading','Đọc hiểu thông tin','V2',1,({p,n})=>{
 const who=p(people),t=p(times),place=p(places),other=places.filter(x=>x!==place),g=p(goods),amount=n(3,18);
 return question(`${who} đã mang đồ đến đâu?`,place,[other[0],other[1],other[2]],`Đoạn văn cho biết ${who} mang đồ đến ${place}.`,'Em hãy đọc lại câu đầu của đoạn văn.',`${t}, ${who} mang ${amount} ${g} đến ${place} để giúp các bạn chuẩn bị. Khi xong việc, cả nhóm cảm ơn ${who}.`);
});
vi('topic','Câu chủ đề','V1',2,({p})=>{
 const who=p(people),a=p(['góc đọc sách','chợ nhỏ','vườn hoa','sân chơi','phòng học']),topic=`${who} và các bạn cùng chuẩn bị ${a}.`;
 return question('Câu nào nêu ý chính của đoạn văn?',topic,['Một nhóm dọn chỗ trống.','Nhóm khác sắp xếp đồ dùng.','Mọi người kiểm tra lại khi làm xong.'],'Câu đầu giới thiệu việc chung mà các câu sau kể chi tiết.','Em hãy tìm câu bao quát được những việc ở các câu còn lại.',`${topic} Một nhóm dọn chỗ trống. Nhóm khác sắp xếp đồ dùng. Mọi người kiểm tra lại khi làm xong.`);
});
vi('parentheses','Dấu ngoặc đơn','V2',2,({p,n})=>{
 const place=p(places),who=p(people),time=n(6,10);
 return question('Phần nào chú thích thêm về thời gian?',`(lúc ${time} giờ)`,[who,`ở ${place}`,'Buổi gặp mặt'],`Cụm “lúc ${time} giờ” nằm trong ngoặc đơn và giải thích rõ thêm thời gian.`,'Em hãy đọc nội dung ở giữa hai dấu ngoặc đơn.',`Buổi gặp mặt diễn ra sáng mai (lúc ${time} giờ) ở ${place}. ${who} sẽ đến sớm để chuẩn bị.`);
});
vi('reason','Trạng ngữ chỉ nguyên nhân','V2',2,({p})=>{
 const who=p(people),place=p(places),[reason,predicate]=p([['trời mưa','mang áo mưa'],['đường trơn','đi chậm'],['trời nóng','mang theo nước uống'],['gió mạnh','giữ chặt chiếc mũ']]);
 return question('Trạng ngữ nào cho biết nguyên nhân?',`Vì ${reason}`,[who,predicate,`khi đi qua ${place}`],`“Vì ${reason}” giải thích vì sao ${who} ${predicate}.`,'Em hãy tìm phần trả lời câu hỏi “Vì sao?”.',`Vì ${reason}, ${who} ${predicate} khi đi qua ${place}.`);
});
const glossary = [
 ['a library','thư viện'],['a market','chợ'],['a bridge','cây cầu'],['an island','hòn đảo'],['a river','dòng sông'],['a waterfall','thác nước'],['a field','cánh đồng'],['a forest','khu rừng'],['a lake','hồ'],['a village','ngôi làng'],['a hospital','bệnh viện'],['a station','nhà ga'],['a bus stop','trạm xe buýt'],['a map','bản đồ'],['a ticket','vé'],['a towel','khăn tắm'],['a bowl','cái bát'],['a cup','cái cốc'],['a blanket','cái chăn'],['a toothbrush','bàn chải đánh răng'],['a sweater','áo len'],['a helmet','mũ bảo hiểm'],['a chest','chiếc rương'],['coins','những đồng xu'],['vegetables','rau củ'],['a salad','món rau trộn'],['soup','súp'],['a sandwich','bánh mì kẹp'],['a panda','gấu trúc'],['a snail','ốc sên'],['a kangaroo','chuột túi'],['a mountain','ngọn núi'],['a rock','tảng đá'],['a cloud','đám mây'],['a rainbow','cầu vồng'],['the moon','mặt trăng']
];
const englishNames=['Anna','Ben','Daisy','Jack','Lily','Lucy','Peter','Sam','Tom','Zoe','Emma','Alex'];
const englishPlaces=['the library','the park','the market','the village','the station','the river','the school'];
en('vocabulary','Từ vựng theo chủ đề',0,({p,shuffle,n})=>{
 const [word,meaning]=p(glossary),name=p(englishNames),others=shuffle(glossary.filter(x=>x[0]!==word)).slice(0,3);
 const reverse=n(0,1);
 return reverse?
  question(`${name} vừa nghe từ “${word}” ở hội làng. Từ ấy nghĩa là gì?`,meaning,others.map(x=>x[1]),`“${word}” có nghĩa là “${meaning}”.`,'Em hãy đọc từ rồi chọn nghĩa tiếng Việt tương ứng.'):
  question(`Trong chuyến đi, ${name} gặp “${meaning}”. Em chọn từ tiếng Anh phù hợp nhé.`,word,others.map(x=>x[0]),`“${meaning}” được gọi là “${word}”.`,'Em hãy đọc từng từ tiếng Anh và đối chiếu với nghĩa được hỏi.');
});
const clues=[
 ['a library','You can borrow books here.'],['a bridge','People can use it to cross a river.'],['a hospital','Doctors help ill people here.'],['an island','Water is all around this land.'],['a ticket','You get this before you get on some trains.'],['a toothbrush','You use this to clean your teeth.'],['a towel','You use this to dry yourself after a swim.'],['a mountain','This is much higher than a hill.'],['a waterfall','Water falls down from a high place here.'],['a map','This shows where places are.'],['a cloud','You can sometimes see this in the sky before it rains.'],['a rainbow','This has many colours and can appear after rain.']
];
en('meaning','Từ vựng theo định nghĩa',1,({p,shuffle})=>{
 const [word,clue]=p(clues),others=shuffle(clues.filter(x=>x[0]!==word)).slice(0,3);
 return question('Em hãy đọc lời giải thích và chọn từ phù hợp.',word,others.map(x=>x[0]),`Lời giải thích mô tả “${word}”.`,'Em hãy tìm công dụng hoặc đặc điểm được nhắc đến.',clue);
});
en('present','Hiện tại đơn',0,({p})=>{
 const name=p(englishNames),place=p(englishPlaces);
 const [base,third,ing,past]=p([['walk','walks','walking','walked'],['go','goes','going','went'],['run','runs','running','ran'],['cycle','cycles','cycling','cycled']]);
 return question('Em hãy chọn từ đúng để hoàn thành câu.',third,[base,ing,past],`“Every morning” nêu thói quen. Chủ ngữ ${name} dùng “${third}”.`,'Em hãy tìm động từ hiện tại đơn phù hợp với một người.',`${name} ____ to ${place} every morning.`);
});
en('continuous','Hiện tại tiếp diễn',0,({p})=>{
 const name=p(englishNames),[phrase,object]=p([['reading','a book'],['drawing','a boat'],['cleaning','the room'],['carrying','a bag'],['washing','a cup'],['painting','a chair']]);
 return question('Em hãy chọn từ còn thiếu.', 'is',['am','are','do'],`Một người đang làm việc gì đó: ${name} is ${phrase} ${object}.`,'Em cần dạng đúng của động từ “be” trước từ có đuôi -ing.',`Look! ${name} ____ ${phrase} ${object}.`);
});
en('past','Quá khứ đơn',1,({p})=>{
 const name=p(englishNames),time=p(['Yesterday','Last Sunday','Last Friday','Yesterday afternoon','Last weekend']);
 const [base,third,ing,past,object]=p([['go','goes','going','went','to the market'],['buy','buys','buying','bought','some fruit'],['see','sees','seeing','saw','a duck'],['find','finds','finding','found','a small coin'],['make','makes','making','made','a paper boat'],['carry','carries','carrying','carried','a heavy bag'],['paint','paints','painting','painted','a chair'],['visit','visits','visiting','visited','the village'],['eat','eats','eating','ate','an apple']]);
 return question('Em hãy chọn động từ ở dạng phù hợp.',past,[base,third,ing],`“${time}” chỉ quá khứ, nên “${base}” đổi thành “${past}”.`,'Em hãy nhìn cụm chỉ thời gian ở đầu câu.',`${time}, ${name} ____ ${object}.`);
});
en('comparative','So sánh hơn',1,({p})=>{
 const [adj,answer,top]=p([['old','older','oldest'],['long','longer','longest'],['big','bigger','biggest'],['small','smaller','smallest'],['heavy','heavier','heaviest'],['tall','taller','tallest']]);
 const thing=p(['box','boat','basket','bag','table','chair']);
 return question(`Em hãy chọn dạng so sánh hơn của “${adj}”.`,answer,[adj,top,`most ${adj}`],`Dạng so sánh hơn của “${adj}” là “${answer}”.`,'Từ “than” thường đi sau dạng so sánh hơn.',`This ${thing} is ____ than that one.`);
});
en('superlative','So sánh nhất',2,({p})=>{
 const [adj,answer,more]=p([['old','oldest','older'],['long','longest','longer'],['big','biggest','bigger'],['small','smallest','smaller'],['heavy','heaviest','heavier'],['tall','tallest','taller']]);
 const thing=p(['box','boat','basket','bag','table','chair']);
 return question(`Em hãy chọn dạng so sánh nhất của “${adj}”.`,answer,[adj,more,`more ${adj}`],`Dạng so sánh nhất của “${adj}” là “${answer}”.`,'Câu có “the” và so sánh một vật với cả nhóm.',`This is the ____ ${thing} of them all.`);
});
en('how-many','How many và How much',1,({p,n})=>{
 const count=n(0,1),item=count?p(['books','tickets','baskets','cups','coins','apples']):p(['water','milk','sugar','rice','tea','juice']),end=p(['do you need','would you like','have we got']);
 return question('Em hãy chọn cụm từ hỏi phù hợp.',count?'How many':'How much',[count?'How much':'How many','How old','How long'],`Dùng “${count?'How many':'How much'}” với “${item}”.`,'Em hãy xem danh từ có đếm được từng đơn vị hay không.',`____ ${item} ${end}?`);
});
en('can','Can và động từ nguyên thể',0,({p})=>{
 const name=p(englishNames),[base,s,ing,past]=p([['swim','swims','swimming','swam'],['run','runs','running','ran'],['jump','jumps','jumping','jumped'],['sing','sings','singing','sang'],['paint','paints','painting','painted']]);
 return question('Em hãy chọn dạng động từ đúng sau “can”.',base,[s,ing,past],`Sau “can”, em dùng động từ nguyên thể “${base}”.`,'Em hãy tìm dạng động từ chưa biến đổi.',`${name} can ____ very well.`);
});
en('before-after','Liên từ chỉ trình tự',2,({p,n})=>{
 const name=p(englishNames),which=n(0,1),[a,b]=p([['washed some cups','ate lunch'],['read the map','found the library'],['put on a coat','walked to the river'],['packed a bag','went to school'],['bought a ticket','got on the train']]);
 return question('Em hãy chọn từ diễn tả đúng thứ tự hai hoạt động.',which?'after':'before',[which?'before':'after','because','but'],`Hoạt động thứ nhất xảy ra trước hoạt động thứ hai. Trong câu cần điền, từ đúng là “${which?'after':'before'}”.`,'First là trước tiên, then là tiếp theo.',`First, ${name} ${a}. Then ${name} ${b}.\n${name} ${which?b:a} ____ ${name} ${which?a:b}.`);
});
en('need','Need to và động từ',2,({p})=>{
 const name=p(englishNames),[base,s,ing,past,object]=p([['buy','buys','buying','bought','a ticket'],['find','finds','finding','found','the library'],['open','opens','opening','opened','the gate'],['carry','carries','carrying','carried','a box'],['visit','visits','visiting','visited','the school']]);
 return question('Em hãy chọn dạng động từ đúng.',`to ${base}`,[s,ing,past],`Sau “needs” trong câu này dùng “to ${base}”.`,'Cấu trúc là “need to” rồi đến động từ nguyên thể.',`${name} needs ____ ${object}.`);
});
export const SKILLS=Object.fromEntries(Object.entries(tasks).map(([subject,entries])=>[subject,entries.map(({id,name,source,rank})=>({id,name,source,rank}))]));
export function generate(subject,seed,serial,level=0,requestedSkill='',difficulty='standard'){
  const rng=random(hash(`${seed}|${subject}|${serial}`));
  const n=(min,max)=>min+Math.floor(rng()*(max-min+1));
  const p=(array)=>array[n(0,array.length-1)];
  const shuffle=(array)=>{
    const result=[...array];for(let i=result.length-1;i>0;i--){const j=n(0,i);[result[i],result[j]]=[result[j],result[i]];}
    return result;
  };
  const available=tasks[subject];
  if(!available)throw new Error('Môn học không hợp lệ.');
  const eligible=available.filter(t=>t.rank<=Math.min(2,level+1));
  const entry=available.find(t=>t.id===requestedSkill)??eligible[serial%eligible.length];
  const params={n,p,shuffle,level};
  const advanced=difficulty==='advanced';
  const {wrong,...value}=advanced?advancedGenerators[subject](entry.id,params):entry.generate(params);
  if(advanced)value.difficulty='advanced';
  const options=shuffle([value.answer,...new Set(wrong.filter(x=>x!==value.answer))]).slice(0,4);
  if(options.length!==4||!options.includes(value.answer))throw new Error(`Phương án chưa hợp lệ: ${entry.id}`);
  return {...value,options,subject,skill:entry.id,skillName:entry.name,source:entry.source,id:`${subject}-${serial}`};
}
