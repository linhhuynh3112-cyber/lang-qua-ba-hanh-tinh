// Cache a small orthographic view for the construction menu and 2D map.
// These canvases never replace the depth-tested meshes in the 3D views.
import {Mesh} from './world-geometry.js';
import {campModel} from './model.js';
import {canvasModel} from './model-render.js';

const cache=new Map();
export function campArt(type,gate=1){
 const key=type+gate;
 if(!cache.has(key)){
  const canvas=document.createElement('canvas');
  const width=canvas.width=192,height=canvas.height=240;
  const view={width,height,right:[96,-96,0,96],down:[48,48,-96*Math.sqrt(1.5),192],near:[1,1,Math.sqrt(2/3)]};
  const data=campModel(new Mesh(),{type,level:1},{},(gate-1)*Math.PI/2,false);
  const renderer=canvasModel(canvas);
  renderer.draw(data,view,-1);
  renderer.dispose();
  cache.set(key,canvas);
 }
 return cache.get(key);
}
