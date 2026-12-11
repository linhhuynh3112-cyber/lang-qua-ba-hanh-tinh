import {trip,dishes} from './cart-journey.js';
import {field,flowers,chef} from './field.js';

export const firstDayTitle='Dấu chân đầu làng';

export function firstDay(s){
 if(s.active!==s.origin)return null;
 const t=trip(s),f=field(s);
 const dish=t.dish>=0?dishes[t.dish]:null;
 const blooms=f.garden>=3?f.beds.map(id=>flowers[id]?.[0]).filter(Boolean):[];
 const steps=[
  {id:'cart',title:'Giao rau',person:'Mầm và Vừng',skill:'Cân hai bên xe',done:t.delivered,where:'sân chung',label:t.stage==='intro'?'Theo Mầm đi giao rau':'Tiếp tục chuyến xe',act:'cart-open',value:'',result:dish?'Vừng giữ tên món “'+dish+'” cho mẻ rau em giao.':'Chuyến rau đầu tiên đã được ghi sổ.'},
  {id:'cake',title:'Chia bánh',person:chef(s),skill:'Đếm bánh hoặc đọc giấy giao',done:f.cake===3,where:'bếp bánh',label:'Qua bếp giúp '+chef(s),act:'field-go',value:'cake',result:chef(s)+' đã nhận bánh và mở khuôn bánh hoa.'},
  {id:'garden',title:'Chia nước',person:'Bác Tư',skill:'Chia đủ nước cho hai luống',done:f.garden>=1,where:'vườn bướm',label:'Sang vườn mở nước',act:'field-go',value:'garden',result:blooms.length?'Vườn đang có '+blooms.join(' và ')+'.':'Hai luống đã nhận đủ nước. Em có thể trở lại để chọn hạt.'},
 ];
 return {steps,current:steps.find(step=>!step.done)??null,count:steps.filter(step=>step.done).length};
}

export const harvestSpot=Object.freeze({x:-.7,y:.28});
const marker={cart:'🥕',cake:'✿',garden:'💧'};
export function firstDayTarget(s,id,guides=[]){
 const step=firstDay(s)?.steps.find(row=>row.id===id&&row.done);
 if(!step)return null;
 const position=id==='cart'?harvestSpot:id==='cake'?guides.find(g=>g.guide===0):s.worlds[s.active].buildings['-1,-2'];
 if(!position||id==='garden'&&position.type!=='garden'||!Number.isFinite(position.x)||!Number.isFinite(position.y))return null;
 return {step,x:position.x,y:position.y,marker:marker[id]};
}

export function firstDayPanel(s,button){
 const day=firstDay(s);
 if(!day)return {title:firstDayTitle,glyph:'journal',body:'<p>Nhật ký này kể về ngôi làng em dựng đầu tiên.</p>'};
 const {steps,current,count}=day;
 const header=current?'Người đang chờ em: '+current.person+'. Em có thể khám phá làng rồi quay lại bất cứ lúc nào.':'Ba việc em đã làm vẫn được ghi lại ở sân chung, bếp bánh và vườn.';
 return {title:firstDayTitle,glyph:'journal',style:'first-day-panel',body:
  '<section class="first-day"><header><small>NHẬT KÝ THỊ TRƯỞNG · '+count+'/3</small><h3>'+(current?'Một ngày giúp làng':'Nhìn lại một ngày giúp làng')+'</h3><p>'+header+'</p></header>'+
  '<ol aria-label="Ba việc đầu tiên">'+steps.map((step,i)=>{
   const active=step===current;
   const revisit=step.id==='cart'?'Ghé sân chung':'Ghé '+step.where;
   return '<li class="'+(step.done?'done':active?'current':'later')+'"'+(active?' aria-current="step"':'')+'><span class="first-day-number" aria-hidden="true">'+(step.done?'✓':i+1)+'</span><div><small>'+step.person+' · '+step.where+'</small><h4>'+step.title+'</h4><p>'+(step.done?step.result:step.skill)+'</p>'+
    (active?button(step.act,step.label,'button primary',step.value):step.done?button('first-day-visit',revisit,'button secondary',step.id):'')+'</div></li>';
  }).join('')+'</ol></section>'};
}
