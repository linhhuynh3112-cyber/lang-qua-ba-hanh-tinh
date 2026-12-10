// A local, two-reader puzzle. Only the joint answer is scored.
const lamps=['Hoa sen','Cá chép','Ngôi sao'];
export function duoRound(seed,round){
 const slot=(seed%6+round)%6,first=Math.floor(slot/2);
 const other=[0,1,2].filter(i=>i!==first);
 if(slot%2)other.reverse();
 const order=[first,...other];
 const [left,middle,right]=order.map(i=>lamps[i]);
 const variants=[
  [left+' đứng ngay bên trái '+middle+'.',right+' đứng bên phải '+middle+'.'],
  [middle+' nằm giữa hai chiếc đèn còn lại.',left+' đứng bên trái '+right+'.'],
  [right+' ở đầu ngoài cùng bên phải.',middle+' nằm sát '+right+'.']
 ];
 return {order,lamps,clues:variants[round%3]};

}
export function finishDuo(s,round,chosen){
 if(round!==(s.duoWins||0))return {error:'Vòng này đã kết thúc.'};
 const q=duoRound(s.seed,round);
 if(!q.order.every((n,i)=>chosen[i]===n))return {correct:false};
 s.duoWins=round+1;return {correct:true};
}
