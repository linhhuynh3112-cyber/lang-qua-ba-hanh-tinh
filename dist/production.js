import {goods,recipes} from './village-economy.js';
import {buildProgress} from './village-work.js';

const steps={
 garden:['Nhổ rau','Xếp rau vào sọt','Đưa giỏ rau vào kho'],
 greenhouse:['Tưới cây','Hái quả','Đóng giỏ trái cây'],
 pond:['Thả lưới','Kéo cá lên','Xếp cá vào giỏ'],
 school:['Xếp giấy','Đóng vở','Gói học liệu'],
 library:['Chọn sách','Xếp theo chủ đề','Buộc sách thành bộ'],
 centre:['Đo mẫu','Kiểm tra mẫu','Đóng bộ thí nghiệm'],
 workshop:['Chọn vật liệu','Gõ chỉnh dụng cụ','Xếp vào thùng'],
 station:['Chọn linh kiện','Lắp ráp','Đóng kiện']
};
export function stages(type,period){
 if(period===0&&type==='garden')return ['Hái quả','Chọn quả chín','Đóng giỏ'];
 if(period<3&&type==='garden')return ['Gặt lúa','Tách hạt','Đóng giỏ'];
 if(period<2&&type==='school')return ['Chọn gỗ','Khắc hình','Buộc thẻ'];
 if(period<4&&type==='school')return ['Trải cuộn','Ghi chép','Buộc cuộn'];
 return steps[type];
}
export const summary=made=>Object.entries(made).filter(([,n])=>n).map(([k,n])=>n+' '+goods[k].name.toLowerCase()).join(' · ');

export function canReplay(v,site){
 if(!site)return false;
 const b=v.buildings[site.x+','+site.y];
 return b?.type===site.type&&b.level===site.level&&buildProgress(b)>=1;
}
export function ledger(r){
 const keys=Object.keys(goods);
 const row=(label,value)=>`<tr><th scope="row">${label}</th>${keys.map(k=>`<td>${value(k)}</td>`).join('')}</tr>`;
 const minus=n=>n?'−'+n:'0';
 return `<table class="stock-ledger"><thead><tr><th>Kho chung</th>${keys.map(k=>`<th scope="col">${goods[k].name}</th>`).join('')}</tr></thead>
 <tbody>${row('Đầu ca',k=>r.before[k])}${row('Làm ra',k=>r.output[k]?'+'+r.output[k]:0)}
 ${r.chain?row('Dùng',k=>minus(r.used[k])):''}${row('Giao',k=>minus(k===r.kind?r.sent:0))}
 ${row('Còn lại',k=>r.after[k])}</tbody></table>`;
}
export function report(r,v,name,button){
 const bonus=summary(r.bonus);
 const sites=r.sites.map((s,i)=>`<section><div><strong>${name(s.type)} · (${s.x}, ${s.y})</strong><p>${summary(s.made)}</p></div>
 ${canReplay(v,s)?button('watch-shift','Xem lại','button secondary',String(i)):'<small>Đang xây hoặc đã thay đổi</small>'}</section>`).join('');
 return {title:'Ca làm việc thứ '+r.number,glyph:'market',body:`<div class="shift-report">
 <h3>Đã giao ${r.sent} ${goods[r.kind].use} tại sân chung</h3>
 ${ledger(r)}
 ${r.chain?`<p><b>${recipes[r.chain.recipe].label} · ${r.chain.batches} mẻ</b> tại ${name(r.chain.site.type)} (${r.chain.site.x}, ${r.chain.site.y}). Dùng ${summary(r.used)} để làm thêm ${r.chain.extra} ${goods[r.chain.recipe].name.toLowerCase()}. Đã tính vào hàng làm ra.</p>`:''}
 ${r.after.food>=2?button('commons','Xem bếp bánh','button secondary'):''}
 <h3>Hàng đến từ đâu?</h3>
 ${sites||'<p>Ca này chỉ dùng hàng có sẵn trong kho.</p>'}
 ${bonus?'<p>Thưởng chung đã tính vào cột “Làm ra” · '+bonus+'</p>':''}
 <p>Xem lại ca vừa rồi không tốn lượt và không cộng thêm hàng.</p>
 ${button('economy','Trở về sổ kinh tế','button primary')}</div>`};
}
export function replayCard(site,name,button,round,period,reduce){
 return `<section class="build-inspector"><header><div><strong>${name} · Xem lại</strong></div>${round('cancel-build','close','Đóng')}</header>
 <strong>${summary(site.made)}</strong>
 <div class="work-steps">${stages(site.type,period).map((text,i)=>button('work-step',text,'work-step',String(i))).join('')}</div>
 ${reduce?'':button('work-step','Phát tự động','text-button','auto')}
 ${button('shift-report','Kết quả cả ca','button secondary')}</section>`;
}

// Pixel props use the same projection and depth order as their building.
export function paintProduction(c,site,x,y,u,time,reduce,eco,period,step){
 const fixed=step!==undefined||reduce;
 const t=fixed?(step??2)*2+1:(eco?Math.floor(time*8)/8:time)%6;
 const phase=Math.floor(t/2),wave=fixed?0:Math.sin(t*6),lift=Math.sin(t*Math.PI/2)**2;
 const type=site.type,kind=Object.keys(site.made)[0];
 c.save();c.translate(x+u*.22,y+u*.105);c.scale(u/100,u/100);
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const edge='#503832',gold='#ffca66',paper='#fff4ce',green='#77ae44',blue='#478dad';
 c.fillStyle='#17223455';c.beginPath();c.ellipse(0,0,20,5,0,0,Math.PI*2);c.fill();
 box(-15,-10,30,10,edge);box(-14,-8,28,6,'#b36d35');box(-16,-11,32,3,gold);
 for(let i=-12;i<=12;i+=6)box(i,-8,1,6,'#82492e');
 c.save();c.translate(0,-11);
 if(kind==='food'){
  if(type==='pond'){
   for(let i=0;i<=phase;i++){
    c.save();c.translate(-8+i*8,-3-(i===phase&&phase<2?lift*13:0));c.rotate(-.4);
    box(-5,-2,9,5,blue);box(-7,-3,3,7,'#76d5ce');box(1,-1,2,2,paper);c.restore();
   }
  }else{
   for(let i=0;i<3+phase;i++){
    const a=i*5-10,b=i===phase+2&&phase<2?-lift*12:0;
    if(type==='garden'&&period<3){
     if(period===0){
      box(a-3,b-7,7,7,edge);box(a-2,b-6,5,5,i%2?'#ed5746':'#ffb936');box(a,b-9,4,3,green);
     }else{
      box(a,b-12,1,12,gold);box(a-1,b-15,3,7,'#ffe491');box(a-2,b-8,5,2,'#ce8b33');
     }
     continue;
    }
    box(a-2,b-8,6,9,edge);box(a-1,b-7,4,7,type==='garden'?'#ff982e':'#ed5644');
    box(a-2,b-10,4,4,green);box(a+2,b-12,3,5,'#bdde55');
   }
  }
 }else if(kind==='books'){
  if(type==='school'&&period<4){
   for(let i=0;i<phase+1;i++){
    const a=-10+i*7,b=-15-(i===phase&&phase<2?lift*5:0);
    box(a,b,7,20,edge);box(a+1,b+1,5,18,period<2?'#e8a95e':paper);
    if(phase>0)for(let k=0;k<3;k++)box(a+2,b+3+k*4,3,2,edge);
   }
  }else if(type==='centre'){
   for(let i=0;i<=phase;i++){
    const a=i*9-9,b=i===phase&&phase<2?-lift*6:0;
    box(a-2,b-15,4,8,paper);box(a-4,b-9,8,9,paper);box(a-3,b-6,6,5,[blue,green,'#dc6358'][i]);
   }
  }else for(let i=0;i<phase+1;i++){
   const b=-5-i*5-(phase<2&&i===phase?lift*9:0);
   box(-11,b,22,5,[blue,'#b34a39','#4a9574'][i]);box(-9,b+1,19,3,paper);
  }
 }else{
  for(let i=-1;i<phase;i++){
   if(type==='station'){
    box(i*8-3,-10,7,10,'#32787b');box(i*8-2,-8,5,5,'#83ead8');
   }else{
    box(i*7-1,-11,3,11,'#6f4437');box(i*7-3,-14,7,5,'#a9cfdd');
   }
  }
  if(phase===1&&type==='station'){
   box(2,-19+wave*3,7,7,blue);box(3,-18+wave*3,5,5,paper);
  }else if(phase===1){
   c.save();c.translate(10,-16-wave*4);c.rotate(.55+wave*.45);
   box(-1,-11,3,17,'#985737');box(-6,-13,12,6,'#475b68');box(-5,-13,10,2,paper);c.restore();
  }
 }
 if(phase===2){
  box(-2,-11,4,21,paper);box(-6,-6,12,3,paper);
  if(!fixed){box(-2,-26-lift*4,4,10,gold);box(-5,-23-lift*4,10,4,gold);}
 }
 c.restore();c.restore();
}
