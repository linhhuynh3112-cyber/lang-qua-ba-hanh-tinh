import {dailyQuest} from './world.js';

// The existing request index, subject, quota and claim determine every chapter.
// Story progress is a view of the save, so imports and older villages stay in sync.
export const stories=[
 {title:'Đêm hội hoa đăng',chapters:[
  {name:'Xưởng đèn vừa mở cửa',who:'Chị Mây',line:'Trời sắp tối rồi! Em giúp chị tính vật liệu treo đèn nhé. Xong một việc, chị sẽ thắp thử một chiếc đèn.',verb:'Ghé xưởng treo đèn',activity:'Giàn đèn trước sân',unit:'chiếc đèn',done:'Chị Mây đã treo dãy đèn đầu tiên trước sân làng.'},
  {name:'Những lá thư dưới mái hiên',who:'Bạn An',line:'Đèn đã treo rồi mà các bạn vẫn chưa biết tin. Em cùng mình làm việc ở bàn viết để chuẩn bị thư mời nhé!',verb:'Đến bàn viết',activity:'Bàn viết thư mời',unit:'lá thư',done:'Những lá thư đã rời bàn viết. Cờ giấy bay dọc sân hội.'},
  {name:'Vị khách dưới bến',who:'Cô Lan',line:'Các bạn ở bên kia sông đã đến. Có bạn nói tiếng Anh đấy! Em cùng cô chuẩn bị đón khách nhé.',verb:'Ra đón khách',activity:'Góc đón khách',unit:'vé đón khách',done:'Cả làng đã đến đông đủ. Đêm hội hoa đăng bắt đầu!'}]},
 {title:'Khu vườn gọi bướm',chapters:[
  {name:'Mương nước đầu vườn',who:'Bác Tư',line:'Các luống hoa đang khát. Bác còn mấy việc tính toán trước khi mở dòng nước đầu tiên. Em phụ bác nhé?',verb:'Ghé vườn ươm',activity:'Trạm tưới vườn ươm',unit:'bình nước',done:'Dòng nước đã về tới vườn ươm. Những lá non vừa hé mở.'},
  {name:'Tủ hạt giống của bà',who:'Bà Thu',line:'Bà cất những hạt giống quý trong tủ gỗ. Em sang góc đọc cùng bà để chuẩn bị nhãn cho từng khay nhé.',verb:'Mở tủ hạt giống',activity:'Góc chữ của bà Thu',unit:'nhãn cây',done:'Từng khay cây đã có nhãn. Nụ hoa đầu mùa bắt đầu hé nở.'},
  {name:'Lối vào vườn bướm',who:'Bạn Vy',line:'Có đoàn khách nhỏ ghé thăm vườn! Em cùng mình luyện tiếng Anh để làm người dẫn đường nhé.',verb:'Đón bạn thăm vườn',activity:'Trạm hướng dẫn trong vườn',unit:'thẻ tham quan',done:'Khóm hoa trước sân đã nở rộ. Đàn bướm đầu tiên bay về làng!'}]},
 {title:'Cuộc hẹn với sao băng',chapters:[
  {name:'Chiếc kính trên mái nhà',who:'Chú Sơn',line:'Đêm nay có thể nhìn thấy sao băng. Chú đã mang kính ra sân, cháu giúp chú tính số vật liệu để lắp kính nhé!',verb:'Đến xưởng kính',activity:'Xưởng kính ngắm sao',unit:'bộ phận',done:'Chiếc kính thiên văn đã sẵn sàng cho buổi ngắm sao.'},
  {name:'Trang sổ bầu trời',who:'Bạn Chi',line:'Mình đang soạn sổ tay cho các bạn ngắm sao lần đầu. Em cùng mình làm biên tập viên nhé!',verb:'Mở sổ bầu trời',activity:'Bàn biên tập sổ tay',unit:'trang sổ',done:'Những trang sổ đã được đóng thành tập. Cả đội nhận ra các chòm sao.'},
  {name:'Tín hiệu từ đồi cao',who:'Bạn Minh',line:'Các bạn ở đài quan sát vừa gửi lời chào bằng tiếng Anh. Em vào ca trực cùng mình chứ?',verb:'Nhận ca trực',activity:'Trạm liên lạc ngắm sao',unit:'tín hiệu',done:'Một vệt sáng vừa băng qua mái làng. Điều ước của đội quan sát đã thành hiện thực!'}]}
];
export function storyAt(index){
 const episode=Math.floor(index/3)%stories.length,part=index%3,book=stories[episode];
 return {...book.chapters[part],book,episode,part,index,art:'./assets/story-'+episode+'-'+part+'.webp'};
}
export function villageStory(state){
 const task=dailyQuest(state);
 return {...storyAt(state.dynamic.index),task};
}

// A problem can borrow the current workshop's objects while keeping the
// generated skill, quantities, choices, solution and grading record.
export function workshopPrompt(q,episode){
 if(q.difficulty==='advanced')return q.prompt;
 const [a,b,c]=q.prompt.match(/\d+/g)?.map(Number)??[];
 const [material,place]=[
  ['khung đèn','Sân treo đèn'],['chậu cây','Vườn ươm'],['thẻ ngắm sao','Sân đặt kính']
 ][episode];
 switch(q.skill){
  case 'm-add':return `Buổi sáng, cả nhóm chuẩn bị được ${a} ${material}. Buổi chiều, các bạn làm thêm ${b} ${material}. Cả hai buổi có bao nhiêu ${material}?`;
  case 'm-subtract':return `Trong kho có ${a} ${material}. Các bạn đã mang ${b} ${material} ra sân. Trong kho còn bao nhiêu ${material}?`;
  case 'm-multiply':return `Có ${a} nhóm. Mỗi nhóm chuẩn bị ${b} ${material}. Cả xưởng cần tổng cộng bao nhiêu ${material}?`;
  case 'm-divide':return `Đội có ${a} ${material} để chia đều cho ${b} nhóm. Em giao cho mỗi nhóm bao nhiêu ${material}?`;
  case 'm-area':return `${place} hình chữ nhật, dài ${a} m và rộng ${b} m. Em ghi diện tích sân vào bản vẽ là bao nhiêu mét vuông?`;
  case 'm-perimeter':return `${place} hình chữ nhật, dài ${a} m và rộng ${b} m. Cần bao nhiêu mét dây để căng vừa đủ một vòng quanh sân?`;
  case 'm-sum-diff':return `Hai tổ chuẩn bị tất cả ${a} ${material}. Tổ Một chuẩn bị nhiều hơn tổ Hai ${b} ${material}. Tổ Một đã chuẩn bị bao nhiêu ${material}?`;
  case 'm-average':return `Ba tổ lần lượt chuẩn bị ${a}, ${b} và ${c} ${material}. Trung bình mỗi tổ chuẩn bị bao nhiêu ${material}?`;
  default:return q.prompt;
 }
}
