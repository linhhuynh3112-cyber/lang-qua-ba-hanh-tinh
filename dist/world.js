import {payReward,previewRewards} from './reward-bonus.js';
import {chapters,projectGoals,mastered} from './town-projects.js';
import {hash} from './questions.js';

export const PLANETS = {
 earth:{name:'Trái Đất',colour:'#538e68',soil:'#a98b55',water:'#5aa6a2',light:'#dce7a8',story:'Những dòng suối, ruộng bậc thang và vườn cây bao quanh ngôi làng.'},
 moon:{name:'Mặt Trăng',colour:'#aaa0c3',soil:'#8c7a92',water:'#62a9bf',light:'#e1d4ef',story:'Những vịnh biển sáng nằm giữa các sườn đá tím nhạt.'},
 mars:{name:'Sao Hỏa',colour:'#c77e5b',soil:'#975741',water:'#508eaa',light:'#f2b57e',story:'Những cao nguyên đỏ có sông, hồ và biển xanh.'}
};
export const TERRAINS={
 plain:{name:'Đồng bằng',story:'Các lối đi nối được nhiều cụm nhà.'},
 valley:{name:'Thung lũng',story:'Dòng suối chia bản đồ thành hai bờ.'},
 plateau:{name:'Cao nguyên',story:'Những bậc cao thấp định hình lối đi.'},
 coast:{name:'Ven biển',story:'Vịnh biển và đất cao có thể đón khách.'}
};
export const RACES={
 human:{name:'Người',style:'Mái ngói, hiên gỗ',colour:'#a75f3d',skin:'#e5a170',hair:'#48312a',special:'market',building:'Chợ mái ngói',feature:'Chợ có thêm gian hàng và đón nhiều cư dân hơn.',bonus:3},
 fairy:{name:'Tiên Hoa',style:'Cánh hoa, vườn treo',colour:'#bb6888',skin:'#f0b589',hair:'#774458',special:'garden',building:'Vườn hội hoa',feature:'Vườn có thêm chỗ chăm cây và mở hội hoa.',bonus:3},
 demon:{name:'Quỷ',style:'Gạch nung, mái cong',colour:'#a15549',skin:'#bc725b',hair:'#402d2d',special:'workshop',building:'Xưởng lò nung',feature:'Xưởng có thêm bàn thợ và khu phơi gốm.',bonus:3},
 woodland:{name:'Dân Rừng',style:'Gỗ, mái lá',colour:'#477653',skin:'#db9c74',hair:'#254844',special:'library',building:'Nhà đọc trên tán cây',feature:'Nhà đọc có thêm góc học trên cao cho cư dân.',bonus:4},
 beast:{name:'Người Thú',style:'Hiên rộng, lối dốc',colour:'#b47d45',skin:'#c78d61',hair:'#623c2b',special:'dock',building:'Trạm vận chuyển bờ nước',feature:'Bến có thêm chỗ cho người chở hàng, ghe và thuyền.',bonus:4},
 tiny:{name:'Thợ Tí Hon',style:'Gian nhà lắp ghép',colour:'#688f9b',skin:'#e5a984',hair:'#48435d',special:'centre',building:'Xưởng học lắp ghép',feature:'Trung tâm có thêm bàn làm mô hình và đón nhiều nhóm học.',bonus:4}
};
export const ERAS=['Làng thời trung đại','Thời công nghiệp','Thời thông tin','Kỷ nguyên liên hành tinh'];
export const CURRENCIES={math:'Vàng',vi:'Năng lượng',en:'Điểm ngoại giao'};
export const TIERS=chapters;
const cost=(gold=0,energy=0,envoys=0)=>({math:gold,vi:energy,en:envoys});
export const BUILDINGS={
 house:{name:'Nhà ở',role:'Nhà ở',description:'Cư dân chuyển đến và đi lại giữa nhà với những nơi làm việc.',era:0,icon:'home',cost:cost(18,10),cap:3},
 garden:{name:'Vườn cây',role:'Trồng trọt',description:'Cư dân tưới cây và thu hoạch trong vườn.',era:0,icon:'leaf',cost:cost(18,6),cap:2},
 plaza:{name:'Sân chung',role:'Gặp gỡ',description:'Cư dân gặp nhau, nghỉ ngơi và trò chuyện.',era:0,icon:'people',cost:cost(18,12,4),cap:4},
 school:{name:'Trường làng',role:'Học tập',description:'Các em nhỏ đến lớp khi có đường đi đến trường.',era:0,icon:'book',cost:cost(28,20,6),cap:5},
 path:{name:'Lối lát gạch',role:'Đi lại',description:'Cư dân ưu tiên lối lát khi chọn đường đi.',era:0,icon:'path',cost:cost(8,4),cap:0,infra:true},
 bridge:{name:'Cầu gỗ',role:'Đi lại',description:'Cầu nối hai bờ để cư dân có đường qua suối.',era:0,icon:'bridge',cost:cost(26,16),cap:0,infra:true,needs:'water'},
 library:{name:'Nhà đọc sách',role:'Học tập',description:'Cư dân có thêm nơi đọc sách và gặp các nhóm học.',era:1,icon:'book',cost:cost(32,22,8),cap:5},
 market:{name:'Chợ ven sông',role:'Giao thương',description:'Những người trồng trọt và thợ thủ công đem đồ đến chợ.',era:1,icon:'market',cost:cost(26,16,32),cap:5},
 workshop:{name:'Xưởng thủ công',role:'Sản xuất',description:'Cư dân tập làm đồ gỗ, đồ gốm và sửa dụng cụ.',era:1,icon:'hammer',cost:cost(30,24,8),cap:4},
 dock:{name:'Bến thuyền',role:'Vận chuyển',description:'Thuyền ghé bến và cư dân tập kết hàng bên bờ.',era:1,icon:'boat',cost:cost(28,14,34),cap:4,needs:'shore'},
 pond:{name:'Hồ do làng đào',role:'Cảnh quan',description:'Cư dân tạo vùng nước mới và chăm cây quanh bờ.',era:1,icon:'waves',cost:cost(34,30,6),cap:2},
 hall:{name:'Nhà đón khách',role:'Giao lưu',description:'Các nhóm cư dân và khách có nơi gặp gỡ.',era:2,icon:'flag',cost:cost(50,32,20),cap:7},
 centre:{name:'Trung tâm học tập',role:'Học tập',description:'Nhiều nhóm học có thể đọc sách và thực hành cùng lúc.',era:2,icon:'book',cost:cost(50,40,18),cap:8},
 greenhouse:{name:'Vườn nhà kính',role:'Trồng trọt',description:'Cư dân có không gian chăm cây dưới mái trong suốt.',era:2,icon:'leaf',cost:cost(46,34,14),cap:6},
 station:{name:'Trạm định cư',role:'Khám phá',description:'Thị trưởng đón các đoàn khảo sát và chuẩn bị chuyến đi xa.',era:3,icon:'rocket',cost:cost(65,44,24),cap:6}
};
export const bounds=12;
export const directions=[[1,0],[-1,0],[0,1],[0,-1]];
export const key=(x,y)=>`${x},${y}`;
export function noise(seed,x,y){
 let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(seed|0,1274126177);
 n=Math.imul(n^(n>>>13),1274126177);
 return ((n^(n>>>16))>>>0)/4294967296;
}
export function field(seed,x,y,scale){
 const a=Math.floor(x/scale),b=Math.floor(y/scale);
 const ease=t=>t*t*(3-2*t);
 const u=ease(x/scale-a),v=ease(y/scale-b);
 const mix=(l,r,t)=>l+(r-l)*t;
 return mix(mix(noise(seed,a,b),noise(seed,a+1,b),u),mix(noise(seed,a,b+1),noise(seed,a+1,b+1),u),v);
}
export function terrainAt(village,x,y){
 const seed=village.seed,variation=field(seed,x,y,9),detail=noise(seed,x,y);
 const a=field(seed+41,x,y,15), b=field(seed+19,x,y,7);
 const centre=3.4+1.8*Math.sin(y/7+(seed%23)*.09)+1.3*Math.sin(y/17);
 let distance=Math.abs(x-centre),wet=false,h=0;
 if(village.terrain==='valley'){
  wet=distance<.82;h=Math.floor(Math.min(5,Math.max(0,distance-1.7)*.15+variation*2.7));
 }else if(village.terrain==='coast'){
  wet=x>centre+(a-.5)*4;h=Math.floor(Math.min(4,Math.max(0,centre-x)*.13+variation*1.8));
 }else if(village.terrain==='plateau'){
  wet=(a<.24&&b<.45)||distance<.53;h=Math.floor(a*5.5+b*1.4);
 }else{
  wet=(a<.30&&b<.41)||distance<.58;h=Math.floor(variation*2.8);
 }
 // Keep the original terrain under existing saves, including their player-built plots.
 const clearing=village.layout===2&&x>=-5&&x<=1&&y>=-4&&y<=1;
 if(clearing||x>=-3&&x<=1&&y>=-3&&y<=1){wet=false;h=1;}
 const shore=!clearing&&village.terrain==='coast'&&x>centre-2.6&&!wet;
 return {wet,shore,height:wet?0:h,detail,vegetation:!clearing&&!wet&&!shore&&detail>.77,stone:!clearing&&!wet&&detail>.965};
}
export const inVillage=(v,x,y)=>Math.abs(x)<=v.radius&&Math.abs(y)<=v.radius;
export const terrainWater=(v,x,y)=>terrainAt(v,x,y).wet||v.buildings[key(x,y)]?.type==='pond';
export const upgrades=b=> !BUILDINGS[b.type]?.infra&&b.level<3;
export const getBuildName=(type,race)=>RACES[race]?.special===type?RACES[race].building:BUILDINGS[type].name;
export function capacity(b,race){
 const d=BUILDINGS[b.type];
 return d.cap+(d.cap?(b.level-1)*2:0)+(RACES[race]?.special===b.type?RACES[race].bonus:0);
}
export function getCost(type,level=1){
 if(type==='school'&&level===2)return cost(42,36,12);
 if(type==='school'&&level===3)return cost(80,70,24);
 const base=BUILDINGS[type].cost,m=level===1?1:level===2?1.75:3.5;
 return Object.fromEntries(Object.entries(base).map(([k,n])=>[k,Math.round(n*m)]));
}
export const canAfford=(wallet,price)=>Object.entries(price).every(([subject,n])=>wallet[subject]>=n);
function debit(wallet,price){for(const k of Object.keys(price))wallet[k]-=price[k];}
// The original map is still playable. Moving its landmarks is an explicit
// operation limited to villages that have no player-built plots.
const starterPlots=[
 ['house',-2,-2,-5,-3],['house',-3,0,-3,1],['garden',-1,-2,-1,-4],
 ['school',0,-1,1,-1],['plaza',-1,0,-1,0],['path',0,0,0,0]
];
export function canSpaceVillage(v){
 return v.layout===undefined&&Object.keys(v.buildings).length===starterPlots.length&&
  starterPlots.every(([type,x,y])=>{
   const b=v.buildings[key(x,y)];return b?.starter&&b.type===type;
  });
}
export function spaceVillage(v){
 if(!canSpaceVillage(v))return false;
 const plots={};
 for(const [,ox,oy,x,y] of starterPlots){
  const old=key(ox,oy),to=key(x,y);
  plots[to]={...v.buildings[old],x,y};
  if(v.promise===old)v.promise=to;
 }
 // Preserve the old survey walk before the wider clearing changes the terrain.
 if(v.foundSites?.length&&!v.trailMap)v.trailMap='compact';
 v.buildings=plots;v.layout=2;return true;
}
export function makeVillage(planet,terrain,seed){
 const started=starterPlots.map(([type,,,x,y])=>({type,x,y,level:1,starter:true}));
 return {planet,terrain,seed,layout:2,radius:bounds,buildings:Object.fromEntries(started.map(b=>[key(b.x,b.y),b])),foundedAt:Date.now()};
}
export const starter=(v,type)=>Object.values(v.buildings).find(b=>b.starter&&b.type===type);
export function newGame(planet,terrain,race,gender,seed){
 if(!PLANETS[planet]||!TERRAINS[terrain]||!RACES[race]||!['female','male'].includes(gender))throw new Error('Em hãy kiểm tra các lựa chọn.');
 return {schema:1,history:{floor:0,done:[]},seed,race,gender,origin:planet,active:planet,era:0,wallet:{math:28,vi:20,en:8},
  worlds:{[planet]:makeVillage(planet,terrain,hash(`${seed}|${planet}|${terrain}`))},
  progress:{math:{},vi:{},en:{}},counts:{math:0,vi:0,en:0},serial:0,pending:null,completed:{},dynamic:{index:0,start:0},awards:[],rev:0};
}
export const settlementCount=s=>Object.keys(s.worlds).length;
export const activeVillage=s=>s.worlds[s.active];
export const buildCount=v=>Object.values(v.buildings).filter(b=>!b.starter&&!BUILDINGS[b.type].infra).length;
export const studyCount=mastered;
export function checkEra(s){
 const goals=projectGoals(s,s.era+1);
 if(!goals.length||!goals.every(g=>g.value>=g.target))return false;
 s.era++;return true;
}
export function expansionPrice(v){
 const levels=(v.radius-bounds)/8;
 return cost(30+levels*18,22+levels*14,8+levels*4);
}
export function expand(s){
 const v=activeVillage(s),price=expansionPrice(v);
 if(!canAfford(s.wallet,price))return 'Em cần thêm tài nguyên để mở vùng xây dựng.';
 debit(s.wallet,price);v.radius+=8;return '';
}
export function planetAvailability(s,p){
 if(s.worlds[p])return '';
 if(s.era<3)return 'Em cần bước vào Kỷ nguyên liên hành tinh.';
 if(settlementCount(s)===2&&Object.values(s.worlds).filter(v=>v.planet!==s.origin).every(v=>buildCount(v)<3))return 'Em hãy dựng 3 công trình tại làng mới trước khi đi tiếp.';
 return '';
}
export const foundingPrice=s=>settlementCount(s)===1?cost(42,30,16):cost(54,40,20);
export function found(s,p,t){
 if(!PLANETS[p]||!TERRAINS[t])return 'Em hãy chọn hành tinh và địa hình.';
 if(s.worlds[p])return 'Hành tinh này đã có làng.';
 const reason=planetAvailability(s,p);
 if(reason)return reason;
 const price=foundingPrice(s);
 if(!canAfford(s.wallet,price))return 'Kho chung chưa đủ tài nguyên để lập làng này.';
 debit(s.wallet,price);s.worlds[p]=makeVillage(p,t,hash(`${s.seed}|${p}|${t}`));s.active=p;return '';
}
export function bridgeDirection(v,x,y){
 if(!terrainWater(v,x-1,y)&&!terrainWater(v,x+1,y))return 'x';
 if(!terrainWater(v,x,y-1)&&!terrainWater(v,x,y+1))return 'y';
 return null;
}
export function placement(s,type,x,y){
 const def=BUILDINGS[type],v=activeVillage(s);
 if(!def||!Number.isInteger(x)||!Number.isInteger(y))return 'Em hãy chọn một ô trên bản đồ.';
 if(def.era>s.era)return `Em cần đạt thời kỳ ${ERAS[def.era]}.`;
 if(!inVillage(v,x,y))return 'Ô này nằm ngoài vùng xây dựng. Em có thể mở thêm đất từ Bản đồ.';
 if(v.buildings[key(x,y)])return 'Ô này đã có công trình.';
 const wet=terrainWater(v,x,y);
 if(def.needs==='water'&&(!wet||!bridgeDirection(v,x,y)))return 'Em hãy chọn ô nước có đất ở hai phía đối diện.';
 if(def.needs==='shore'&&(wet||!directions.some(([dx,dy])=>terrainWater(v,x+dx,y+dy))))return 'Em hãy chọn một ô đất sát mặt nước.';
 if(def.needs!=='water'&&wet)return 'Em hãy chọn một ô đất khô.';
 return '';
}
export function construct(s,type,x,y){
 const error=placement(s,type,x,y);
 if(error)return error;
 const v=activeVillage(s),price=getCost(type);
 if(!canAfford(s.wallet,price))return 'Em cần thêm tài nguyên trong kho chung.';
 debit(s.wallet,price);
 v.buildings[key(x,y)]={type,x,y,level:1,starter:false,startedAt:Date.now(),...(type==='bridge'?{direction:bridgeDirection(v,x,y)}:{})};
 checkEra(s);return '';
}
export function upgradeRequirement(s,b){
 if(b.type!=='school')return '';
 if(b.level===1&&(s.supplies?.books||0)<1)return 'Cần 1 bộ học liệu trong kho. Mở ca giao thực phẩm để dành học liệu.';
 if(b.level===2&&(activeVillage(s).bookOrders?.length||0)<2)return 'Hoàn thành hai đơn học liệu ở mục Sinh hoạt & kinh tế.';
 return '';
}
export function upgrade(s,x,y,track){
 const b=activeVillage(s).buildings[key(x,y)];
 if(!b||!upgrades(b))return 'Công trình này đã đạt cấp cao nhất hoặc không có cấp nâng.';
 const price=getCost(b.type,b.level+1);
 if(!canAfford(s.wallet,price))return 'Em cần thêm tài nguyên trong kho chung.';
 const requirement=upgradeRequirement(s,b);
 if(requirement)return requirement;
 if(b.type==='school'&&b.level===2&&!['food','craft'].includes(track))return 'Em hãy chọn lớp trồng trọt hoặc chế tạo.';
 if(b.type==='school'&&b.level===1)s.supplies.books--;
 if(b.type==='school'&&b.level===2)b.track=track;
 debit(s.wallet,price);b.level++;
 if(activeVillage(s).promise===key(x,y))delete activeVillage(s).promise;
 checkEra(s);b.startedAt=Date.now();return '';
}
const phases=[
 {id:'first-study',name:'Việc nhỏ đầu tiên',description:'Trả lời đúng một câu hỏi ở môn em chọn.',icon:'book',done:s=>Object.values(s.counts).some(x=>x>0),reward:cost(10,8,4)},
 {id:'first-build',name:'Ngôi làng có thêm một nơi mới',description:'Xây một công trình mới tại làng đầu tiên.',icon:'hammer',done:s=>buildCount(s.worlds[s.origin])>0,reward:cost(12,8,4)},
 {id:'connect',name:'Kết nối các xóm',description:'Đạt Thời công nghiệp bằng xây dựng và học tập.',icon:'bridge',done:s=>s.era>=1,reward:cost(22,16,8)},
 {id:'grow',name:'Một nơi dùng được nhiều hơn',description:'Nâng một công trình lên cấp 2.',icon:'spark',done:s=>Object.values(s.worlds).some(v=>Object.values(v.buildings).some(b=>b.level>=2)),reward:cost(22,12,6)},
 {id:'gather',name:'Ngày làng đón khách',description:'Đạt Thời thông tin.',icon:'flag',done:s=>s.era>=2,reward:cost(30,18,14)},
 {id:'travel',name:'Một mái nhà trên hành tinh mới',description:'Lập làng thứ hai và dùng kho chung để bắt đầu.',icon:'rocket',done:s=>settlementCount(s)>=2,reward:cost(38,26,16)},
 {id:'all',name:'Ba hành tinh cùng sáng đèn',description:'Lập làng tại cả Trái Đất, Mặt Trăng và Sao Hỏa.',icon:'planet',done:s=>settlementCount(s)>=3,reward:cost(55,44,26)}
];
const scenarios={
 math:['đo lại sân chung','kiểm kê ván gỗ','sắp xếp giỏ hàng','chia vật liệu cho các tổ'],
 vi:['viết thông báo cho xóm','soạn lời mời dự hội','đọc nội quy nhà chung','sửa bảng chỉ đường'],
 en:['chào đoàn khách mới','ghi từ vựng vào sổ hành trình','giúp khách hỏi đường','viết nhãn đồ dùng cho khách']
};
export function dailyQuest(s){
 const keys=Object.keys(CURRENCIES),i=s.dynamic.index,subject=keys[i%keys.length],v=activeVillage(s);
 const n=2+((Math.floor(i/3)+s.seed)%3);
 const scenario=scenarios[subject][hash(`${v.planet}|${v.terrain}|${i}|${buildCount(v)}`)%4];
 const progress=Math.min(n,s.counts[subject]-s.dynamic.start);
 const base=subject==='math'?6:subject==='vi'?5:4;
 const bonus=Math.round(base*.5*Math.min(progress,s.dynamic.advanced??0)/n);
 return {id:`request-${i}`,name:'Việc cư dân nhờ',description:`Em hãy luyện ${subject==='math'?'Toán':subject==='vi'?'Tiếng Việt':'Tiếng Anh'} để giúp làng ${scenario}.`,
  subject,progress,n,done:progress>=n,baseReward:{[subject]:base+bonus},reward:previewRewards(s,{[subject]:base+bonus})};
}
export function questList(s){return phases.map(({done,...x})=>({...x,baseReward:x.reward,reward:previewRewards(s,x.reward),done:done(s),claimed:Boolean(s.completed[x.id])}));}
export function claim(s,id){
 const daily=dailyQuest(s),quest=questList(s).find(x=>x.id===id);
 if(id===daily.id&&daily.done){
  const i=s.dynamic.index+1,keys=Object.keys(CURRENCIES);
  s.dynamic={index:i,start:s.counts[keys[i%keys.length]]};
  for(const [k,n] of Object.entries(daily.baseReward))payReward(s,k,n);
  return '';
 }
 if(!quest||!quest.done||quest.claimed)return 'Phần thưởng này chưa thể nhận.';
 s.completed[id]=true;
 for(const [k,n] of Object.entries(quest.baseReward))payReward(s,k,n);
 return '';
}
