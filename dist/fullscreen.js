const nativeElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
const expanded=()=>document.documentElement.classList.contains('expanded-map');
export function syncFullscreen(){
 const active=Boolean(nativeElement()||expanded());
 for(const el of document.querySelectorAll('[data-act="fullscreen"]')){
  const label=active?'Thoát toàn màn hình':'Toàn màn hình';
  el.setAttribute('aria-label',label);el.title=label;el.setAttribute('aria-pressed',String(active));
  if(el.classList.contains('button'))el.textContent=label;
 }
}
export async function toggleFullscreen(){
 const root=document.documentElement;
 if(nativeElement())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else if(expanded())root.classList.remove('expanded-map');
 else{
  try{
   const enter=root.requestFullscreen||root.webkitRequestFullscreen;
   if(!enter)throw new Error();
   await enter.call(root);
  }catch{root.classList.add('expanded-map');}
 }
 syncFullscreen();
}
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncFullscreen);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&expanded()&&!document.querySelector('dialog[open]')){
  document.documentElement.classList.remove('expanded-map');syncFullscreen();
 }
});
