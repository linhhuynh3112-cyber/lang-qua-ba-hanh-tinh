function exercise(passage,prompt,answer,wrong,explain,hint){
 return {passage,prompt,answer,wrong,explain,hint};
}
export function advancedEnglish(skill,{p,n}){
 const name=p(['Ben','Anna','Daisy','Jack','Lucy','Tom']),friend=p(['Sam','Lily','Alex','May']);
 const plural=n(0,1),who=plural?name+' and '+friend:name;
 switch(skill){
 case 'en-vocabulary':{
  const [lines,word,wrong,why]=p([
   ['My hair is wet after my swim. I want to dry it before I put my sweater on.','a towel',['a blanket','a sweater','a toothbrush'],'Tóc đang ướt sau khi bơi, nên cần khăn để lau.'],
   ['I know the name of the village. I want to see which road goes there.','a map',['a ticket','a helmet','a towel'],'Bạn biết tên làng nhưng cần bản đồ để tìm đường.'],
   ['I have my bike and my bag. I need something to keep my head safe.','a helmet',['a sweater','a blanket','a ticket'],'Khi đi xe đạp, mũ bảo hiểm giúp bảo vệ đầu.'],
   ['I want to go home by train. I have my map, but I must buy something to show on the train.','a ticket',['a map','a cup','a helmet'],'Bạn đã có bản đồ và cần mua vé để đi tàu.'],
   ['I am at the market. I want to make soup with carrots and potatoes. What do I need?','vegetables',['a salad','a sandwich','coins'],'Cà rốt và khoai tây thuộc nhóm rau củ cần cho món súp.']
  ]);
  return exercise(name+' says: “'+lines+'”','Bạn đang cần thứ gì? Chọn từ trong sổ làng.',word,wrong,why,'Tìm chi tiết cho biết bạn cần làm gì, rồi thử xem vật nào giúp được bạn.');
 }
 case 'en-meaning':{
  const [clue,word,wrong,why]=p([
   ['People come here to read. They can take a book home and bring it back next week.','a library',['a market','a station','a hospital'],'Có thể mượn sách mang về rồi trả lại.'],
   ['There is water on both sides of me. Walk over me and your feet can stay dry.','a bridge',['a river','an island','a lake'],'Có thể đi qua phía trên để sang bên kia.'],
   ['Boats can come to me, but cars cannot drive here from the village. There is water all around me.','an island',['a lake','a bridge','a mountain'],'Đó là phần đất có nước bao quanh.'],
   ['I am made of water. I come down from a high place in a river. I can be very loud.','a waterfall',['a cloud','a lake','a rainbow'],'Nước của dòng sông đổ từ trên cao xuống.'],
   ['You can see my colours in the sky. Look for me when the sun comes out after rain.','a rainbow',['a waterfall','a cloud','the moon'],'Dải màu xuất hiện trên trời khi có nắng sau mưa.']
  ]);
  return exercise(clue,'Địa điểm hoặc sự vật nào phù hợp với tất cả các manh mối?',word,wrong,why,'Thử từng phương án với từng manh mối và bỏ phương án chỉ khớp một chi tiết.');
 }
 case 'en-present':
 case 'en-continuous':{
  const [base,third,ing,obj]=p([['carry','carries','carrying','the books'],['wash','washes','washing','the cups'],['paint','paints','painting','the chairs'],['clean','cleans','cleaning','the tables']]);
  const regular=plural?base:third,now=(plural?'are ':'is ')+ing;
  const routine=skill==='en-present';
  const passage=routine?`Look! ${friend} is helping today. On most days, ${who} ____ ${obj} without any help.`:
   `On most days, ${who} ${regular} ${obj} outside. Look! Today ${who} ____ them inside.`;
  return exercise(passage,'Chọn cụm đúng với cả thời điểm và người thực hiện.',routine?regular:now,
   routine?[plural?third:base,now,ing]:[(plural?'is ':'are ')+ing,regular,ing],
   routine?`“On most days” chỉ thói quen. Chủ ngữ “${who}” đi với “${regular}”.`:`“Look!” hướng tới việc đang diễn ra. Chủ ngữ “${who}” đi với “${now}”.`,
   'Xác định thời điểm ở câu có chỗ trống, rồi xem có mấy người làm việc đó.');
 }
 case 'en-past':{
  const [base,past,third,ing,obj]=p([['buy','bought','buys','buying','some apples'],['find','found','finds','finding','the map'],['make','made','makes','making','a paper boat'],['see','saw','sees','seeing','the ducks']]);
  const negative=n(0,1);
  const passage=negative?`Yesterday ${name} wanted to ${base} ${obj}, but didn't ____ ${obj}. Today ${friend} is helping.`:
   `Yesterday ${name} didn't ${base} ${obj}, but ${friend} ____ ${obj} before lunch.`;
  return exercise(passage,'Điền động từ vào lời kể về ngày hôm qua.',negative?base:past,[negative?past:base,third,ing],
   negative?`“Didn't” đã đánh dấu quá khứ nên sau đó dùng “${base}”.`:`Vế của ${friend} kể việc đã xảy ra và không có “didn't”, nên dùng “${past}”.`,
   'Tìm chủ ngữ và xem ngay trước chỗ trống có trợ động từ hay không.');
 }
 case 'en-comparative':
 case 'en-superlative':{
  const [thing,cmp,sup,opp,oppSup]=p([['bag','heavier','heaviest','lighter','lightest'],['tree','taller','tallest','shorter','shortest'],['pencil','longer','longest','shorter','shortest']]);
  const [a,b,c]=p([['red','blue','green'],['green','red','blue'],['blue','green','red']]);
  const owner=color=>thing==='tree'?color+' team’s tree':color+' '+thing;
  const x=owner(a),y=owner(b),z=owner(c),superlative=skill==='en-superlative',reverse=n(0,1);
  const target=reverse?z:x,other=reverse?x:z;
  const answer=superlative?'the '+(reverse?oppSup:sup):(reverse?opp:cmp)+' than';
  const wrong=superlative?['the '+(reverse?sup:oppSup),'the '+(reverse?opp:cmp),(reverse?opp:cmp)+' than']:[(reverse?cmp:opp)+' than','the '+sup,'the '+oppSup];
  return exercise(`The ${x} is ${cmp} than the ${y}. The ${y} is ${cmp} than the ${z}.\nThe ${target} is ____ ${superlative?'of the three.':'the '+other+'.'}`,
   'Dựa vào cả hai manh mối để hoàn thành câu cuối.',answer,wrong,
   `Theo thứ tự từ “${sup}” đến “${oppSup}”, ba màu là ${a}, ${b}, ${c}. Câu cuối đúng là “The ${target} is ${answer} ${superlative?'of the three.':'the '+other+'.'}”`,
   'Xếp ba màu theo thứ tự, rồi xem câu cuối so sánh hai vật hay chọn một vật trong cả nhóm.');
 }
 case 'en-how-many':{
  const [unit,food]=p([['cups','milk'],['bags','rice'],['bottles','water'],['bowls','soup']]),count=n(0,1);
  return exercise(`${name} is getting ${food} ready for lunch.\n“____ ${count?unit:food} do we need?”\n“${count?'Six.':'Enough to fill six '+unit+'.'}”`,
   'Chọn cách hỏi đúng với thứ đang được đo hoặc đếm.',count?'How many':'How much',[count?'How much':'How many','How long','How often'],
   count?`Đang đếm từng đơn vị “${unit}”, nên dùng “How many”.`:`Đang hỏi lượng “${food}”. Dù câu trả lời nhắc tới ${unit}, câu hỏi dùng “How much”.`,'Nhìn vào danh từ ngay sau chỗ trống để biết bạn đang hỏi số đơn vị hay lượng thức ăn, đồ uống.');
 }
 case 'en-can':{
  const [base,ing,yes,no]=p([['swim','swimming','I can go from one side of the pool to the other.','I need someone to help me in the pool. I am learning.'],['ride','riding','I go to school on my bike every day.','I am learning to use my bike. Dad still has to hold it for me.'],['read','reading','I read these books to my little sister every night.','I know some letters, but these books are too hard for me.']]);
  const able=n(0,1),verb=base+(base==='ride'?' a bike':base==='read'?' these books':''),answer=(able?'can ':'can’t ')+base;
  return exercise(`${name} says, “${able?yes:no}”\nSo ${name} ____${verb.slice(base.length)} without help.`,'Chọn cụm diễn tả đúng khả năng của bạn.',answer,[(able?'can’t ':'can ')+base,'can '+ing,'can’t '+ing],
   `Lời bạn nói cho biết bạn ${able?'có thể':'chưa thể'} tự làm việc đó. Sau “can” hoặc “can’t” dùng “${base}”.`,'Đọc xem bạn có cần người giúp không, rồi kiểm tra dạng động từ.');
 }
 case 'en-before-after':{
  const [a,b,c]=p([['packed a bag','walked to the station','got on the train'],['washed the apples','cut them up','made a fruit salad'],['wrote a letter','put it in a bag','rode to the village']]),later=n(0,1);
  return exercise(`First, ${name} ${a}. Next, ${name} ${b}. Last, ${name} ${c}.\n${name} ${later?c:a} ____ ${name} ${later?a:c}.`,'Điền từ chỉ đúng thứ tự hai việc trong câu cuối.',later?'after':'before',[later?'before':'after','when','while'],
   `“${a}” xảy ra đầu tiên, “${c}” xảy ra cuối cùng. Vì thế cần “${later?'after':'before'}”.`,'Tìm hai việc được nhắc lại và xem việc nào đứng trước chỗ trống.');
 }
 case 'en-need':{
  const [base,wrongVerb,obj,clue]=p([['buy','show','a ticket','The train leaves soon. There is a ticket shop, but we have no tickets yet.'],['open','close','the door','The door is closed. We want to go inside.'],['carry','wash','the boxes','The boxes are clean. We must take them from here to the boat.']]);
  const form=plural?'need':'needs',answer=form+' to '+base;
  return exercise(clue+'\n'+who+' ____ '+obj+'.','Chọn cụm vừa hợp tình huống vừa hợp chủ ngữ.',answer,[form+' to '+wrongVerb,(plural?'needs':'need')+' to '+base,form+' '+base],
   `Việc cần làm là “${base} ${obj}”. Với “${who}”, ta viết “${answer}”.`,'Chọn việc có thể giải quyết tình huống, rồi kiểm tra “need” hoặc “needs” và “to”.');
 }
 default:throw Error('Thiếu dạng Movers nâng cao: '+skill);
 }
}
