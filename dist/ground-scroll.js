// Compute a reusable device-pixel rectangle and its bounds in scene coordinates.
// Outside the overlap a full painter's pass runs under a clip. Large jumps start fresh.
export function groundScroll(layer,d,pad,sx,sy){
 const dx=Math.round(sx*d),dy=Math.round(sy*d);
 const width=layer.width-Math.abs(dx),height=layer.height-Math.abs(dy);
 if(width<=0||height<=0||width*height<layer.width*layer.height*.35)return null;
 const x=Math.max(0,dx),y=Math.max(0,dy);
 return {dx,dy,x,y,width,height,overlap:{
  left:x/d-pad,right:(x+width)/d-pad,top:y/d-pad,bottom:(y+height)/d-pad
 }};
}
