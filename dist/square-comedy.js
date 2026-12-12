import {paintResident} from './art.js';

// The two frames are composed around the same spot in the village square.
export const skits={
 duck:{words:['Đội trưởng chân vịt','Giơ cờ cho đàn vịt','Bác vừa hô “quay trái”, cả đội quay lại… xin ăn!'],role:'farmer',prop:'duck'},
 hat:{words:['Nón lá biết đi','Gọi chiếc nón lại','Nón dừng. Một chú vịt thò mỏ ra: “Cạp?”'],role:'trader',prop:'hat'},
 bun:{words:['Bánh bao hay quả cầu?','Hứng chiếc bánh','Hứng trúng xửng! Bà đếm lại: “Đủ bánh, thiếu người tâng cầu!”'],role:'pupil',prop:'bun'},
 orange:{words:['Quýt trốn phiên chợ','Đặt giỏ đón quýt','Ba quả vào giỏ. Quả thứ tư nằm chễm chệ trên đầu bác bán hàng!'],role:'trader',prop:'orange'},
 frog:{words:['Nhạc trưởng ếch','Gõ một nhịp cuối','Ba chú ếch đồng loạt cúi chào. Nhạc trưởng cúi theo… muộn một nhịp!'],role:'pupil',prop:'frog'},
 fish:{words:['Cá gì mà có quai?','Kéo cần giúp bác','Một chiếc dép! Bác nhìn xuống chân: “Thảo nào nãy giờ thấy mát!”'],role:'farmer',prop:'shoe'},
 tea:{words:['Ấm trà hụt hơi','Nhấc nắp ấm','Hơi nước phụt lên. Cái nắp đáp xuống đầu bác vừa khít như mũ!'],role:'trader',prop:'tea'},
 kite:{words:['Diều đòi làm học sinh','Thu dây diều','Diều hạ cánh ngay trên quyển vở. Bạn nhỏ hỏi: “Cậu cũng quên làm bài à?”'],role:'pupil',prop:'kite'},
 drum:{words:['Trống hội biết cạp','Đánh thử một tiếng','Trống kêu “cạp”! Thì ra có bạn vịt đứng sau nhại từng nhịp.'],role:'trader',prop:'drum'},
 carrot:{words:['Củ cà rốt khổng lồ','Cùng bác nhổ nào','Bác ngồi phịch xuống. Dưới chùm lá to đùng là một củ bé bằng ngón tay!'],role:'farmer',prop:'carrot'}
};
export const patterns={
 duck:['     yy ','    yyky','    yyoo',' yyyyy  ','  yyyy  ','   o o  '],
 frog:[' g  g ',' kggk ','ggllgg',' gggg ','gg  gg'],
 hat:['   s   ','  ssS  ',' sssSS ','ssssSSS','SSSSSSS'],
 bun:['  www  ',' wswSw ','wwwwwww',' wwwww '],
 orange:['  g ',' ooo','osoo',' oo '],
 bowl:['b    b','bSSSSb',' bbbb '],
 shoe:['  bb  ','  ws  ','  ws  ',' bwwSb',' bSSSb','  bbb '],
 tea:['   bb   ','  tttt  ','ttttttbb',' ttttt b','  ttttbb','   tt   '],
 kite:['   o   ','  oos  ',' oosss ','  tts  ','   t   ','   b   '],
 drum:[' ssssss ','soooooos',' obssbo ',' obssbo ',' ssssss '],
 carrot:[' g g ','  gg ','  oo ','  o  '],
 book:['ww  ww','wswwsw','wswwsw',' bbbb ']
};
export const palette={y:'#fff086',k:'#2c303c',o:'#fa8d39',g:'#65a552',l:'#caf283',s:'#f4cc7c',S:'#cd935c',b:'#78503e',w:'#fff3d8',t:'#56b6af'};
function stamp(c,name,x,y,scale=1){
 const rows=patterns[name],size=2*scale;
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
  const col=palette[rows[j][i]];if(!col)continue;
  c.fillStyle=col;c.fillRect(Math.round(x+i*size),Math.round(y+(j-rows.length)*size),Math.ceil(size),Math.ceil(size));
 }
}
export function paintSkit(scene,c,e,now){
 const play=skits[e.id],after=e.joined;
 const t=scene.reduce?1:Math.max(0,now-(after?e.joinTime:e.start)),f=scene.reduce?1:Math.min(1,t/1.45);
 const [x,y]=scene.worldToScreen(-1,0),unit=scene.unit(),hop=(k=0)=>Math.abs(Math.sin(t*3+k));
 c.save();c.translate(x,y);c.scale(unit/76,unit/76);
 const sit=play.prop==='carrot'&&after?6*f:0;
 paintResident(c,{id:4,period:scene.period,role:play.role,dx:1,dy:0,working:false,walking:false,phase:0,time:t},-13,sit,89,scene.residentArt,scene.strides);
 const draw=(name,px,py,size)=>stamp(c,name,px,py,size);
 switch(play.prop){
 case 'duck':if(after){c.fillStyle='#78503e';c.fillRect(-5,-31,2,17);c.fillStyle='#e36144';c.fillRect(-3,-31,9,6);}for(let i=0;i<3;i++)draw('duck',after?15-i*6:7+i*11,2+i*3-hop(i)*2,.72);break;
 case 'hat':{const x=9+Math.sin(t*2)*7*(after?0:1);if(after)draw('duck',x,2,.9);draw('hat',x,after?-9:1-hop()*2);break;}
 case 'bun':draw('bowl',10,2,1.15);draw('bun',after?12:10+Math.sin(t*3)*9,after?-3-(1-f)*22:-10-hop()*22);break;
 case 'orange':draw('bowl',7,3);for(let i=0;i<4;i++)draw('orange',after?(i===3?-16:7+i*3):5+i*8+4*Math.sin(t*2+i),after?(i===3?-34*f:0):-hop(i)*4,.8);break;
 case 'frog':c.save();c.translate(-6,-15);c.rotate(after?.6:.5*Math.sin(t*3));c.fillStyle='#f6d79a';c.fillRect(0,-12,2,13);c.restore();for(let i=0;i<3;i++){c.save();c.translate(3+13*i,1+i);if(after)c.rotate(.27*f);draw('frog',0,after?0:-hop(i)*6,.8);c.restore();}break;
 case 'shoe':{const h=after?26*f:2*hop();c.strokeStyle='#694b37';c.beginPath();c.moveTo(-6,-15);c.lineTo(17,-35);c.lineTo(24,-h);c.stroke();if(after)draw('shoe',21,9-h);break;}
 case 'tea':draw('tea',7,1);draw('hat',7-(after?24*f:0),-10-(after?22*f:2*hop())-(!scene.reduce&&after?13*Math.sin(f*Math.PI):0),.8);break;
 case 'kite':draw('book',4,1);{const ky=after?-8-(1-f)*30:-40-hop()*5;c.strokeStyle='#75563f';c.beginPath();c.moveTo(-6,-16);c.quadraticCurveTo(15,-10,17,ky);c.stroke();draw('kite',11,ky);}break;
 case 'drum':if(after)draw('duck',11+12*f,0,.9);draw('drum',4,1+hop()*2);break;
 case 'carrot':draw('carrot',4-(after?14*f:0),after?-11*f:3,after?.85:1.45);break;
 }
 c.restore();
}
