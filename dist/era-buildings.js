// Both the map (including hit masks) and the construction catalogue use the same model.
const images=new Map();
export let buildingRevision=0;
const feudalVariants=new Set(['school','centre','greenhouse','station']);

export function buildingSrc(type,era=0){
 const stage=Math.max(0,Math.min(3,Math.trunc(era)||0));
 const folder=stage===0&&!feudalVariants.has(type)?'blocks':'eras/'+stage;
 return './assets/'+folder+'/'+type+'.webp';
}

export function buildingImage(type,era=0){
 const src=buildingSrc(type,era);
 if(!images.has(src)){
  const image=new Image();
  image.onload=()=>{buildingRevision++;};
  image.src=new URL(src,import.meta.url).href;
  images.set(src,image);
 }
 return images.get(src);
}
