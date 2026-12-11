// Load only the scenery used by the current planet. A completed sprite
// invalidates the overview row cache as well as the touch hit masks.
export let sceneryRevision=0;
const sprites=new Map();
const dimensions={
 banyan:[1.04,.06],'moon-geode':[1,.09],'sandstone-arch':[1.12,.10],
 fruit:[.97,.03],'flame-tree':[1.02,.03],bamboo:[.79,.03],
 paddy:[.99,.23],buffalo:[.66,.13],'flower-cart':[.70,.13],sampan:[.82,.13],
 lotus:[.38,.23],fence:[.70,.13],rocks:[.88,.13]
};
export function drawScenery(c,kind,x,y,u,variant=0,flip=false){
 const varied=kind==='fruit'||kind==='flame-tree'||kind==='bamboo';
 const name=varied?kind+'-'+variant:kind;
 if(!sprites.has(name)){
  const image=new Image();
  image.onload=()=>sceneryRevision++;
  image.src=new URL('./assets/blocks/'+name+'.webp',import.meta.url).href;
  sprites.set(name,image);
 }
 const img=sprites.get(name);if(!img.naturalWidth)return;
 const [scale,foot]=dimensions[kind]||[.9,.13],w=u*scale,h=w*img.naturalHeight/img.naturalWidth;
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);
 c.drawImage(img,-w*.5,-h+w*foot,w,h);c.restore();
}
