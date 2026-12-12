import {icon} from './icons.js';

export function offlinePanel(){
 return `<details class="offline-panel">
  <summary><span class="offline-icon">${icon('home')}</span><span>Chơi ngoại tuyến
   <small role="status" data-status></small></span>${icon('arrow')}</summary>
  <div class="offline-body">
   <p data-info aria-live="polite"></p>
   <button type="button" class="button secondary" data-act="check-update">Kiểm tra cập nhật</button>
   <h3>Làng Trạng trên máy này</h3>
   <p data-install></p>
   <button type="button" class="button primary" data-act="install-game" hidden>Cài Làng Trạng</button>
   <p>Tiến trình lưu trên máy. Trước khi đổi trình duyệt hoặc mở bằng biểu tượng mới, hãy tải bản sao từ Sổ lưu làng.</p>
  </div>
 </details>`;
}

export function offlineStatus({supported,online,ready,waiting,loading,error,checked}){
 if(!supported)return ['Cần trình duyệt hỗ trợ','Mở game bằng HTTPS trong trình duyệt hỗ trợ chơi ngoại tuyến.'];
 if(waiting)return ['Đã tải bản mới','Hoàn tất thao tác đang làm, đóng tất cả thẻ và cửa sổ Làng Trạng rồi mở lại. Làng đã lưu sẽ được giữ nguyên.'];
 if(!ready){
  if(!online)return ['Chưa tải đủ trò chơi','Giữ trang này mở. Khi có mạng, game sẽ thử lại.'];
  if(error)return ['Chưa tải đủ trò chơi','Kiểm tra kết nối và dung lượng trống rồi thử lại. Đừng xóa dữ liệu trang vì làng được lưu tại đây.'];
  return ['Đang chuẩn bị…','Giữ kết nối trong lúc tải trò chơi lần đầu (khoảng 15 MB).'];
 }
 const title=online?'Sẵn sàng chơi khi mất mạng':'Đang chơi không cần mạng';
 if(!online)return [title,'Em có thể đóng và mở lại game trên trình duyệt này. Khi có mạng, game sẽ kiểm tra bản mới.'];
 if(loading)return [title,'Đang kiểm tra và tải bản mới nếu có. Em cứ chơi tiếp nhé.'];
 if(error)return [title,'Chưa cập nhật được. Em vẫn có thể chơi bản hiện tại.'];
 return [title,checked?'Em đang dùng bản mới nhất.':'Em có thể mở lại game trên trình duyệt này kể cả khi mất mạng.'];
}

function inspect(worker,repair){
 return new Promise(resolve=>{
  const {port1,port2}=new MessageChannel();
  const finish=ready=>{clearTimeout(timer);port1.close();resolve(ready);};
  const timer=setTimeout(()=>finish(false),repair?60000:5000);
  port1.onmessage=e=>finish(e.data.ready);
  try{worker.postMessage({type:'offline-status',repair},[port2]);}
  catch{finish(false);}
 });
}

export function connectOffline(notify){
 const supported='serviceWorker' in navigator;
 const standalone=matchMedia('(display-mode: standalone)');
 let installed=standalone.matches||navigator.standalone,installEvent,registration;
 let ready=false,error=false,checking=false,checked=false,announced=false,inspection=0;
 function refresh(){
  const waiting=!!registration?.waiting&&!!registration.active;
  const loading=checking||!!registration?.installing;
  const online=navigator.onLine;
  const [title,info]=offlineStatus({supported,online,ready,waiting,loading,error,checked});
  const panel=document.querySelector('.offline-panel');
  if(waiting&&!announced){
   announced=true;
   if(!panel&&!document.querySelector('dialog[open]'))notify('Đã tải bản mới. Xem Cài đặt → Chơi ngoại tuyến.');
  }
  if(!panel)return;
  panel.classList.toggle('ready',ready||waiting);
  panel.querySelector('[data-status]').textContent=title;
  panel.querySelector('[data-info]').textContent=info;
  const check=panel.querySelector('[data-act="check-update"]');
  check.hidden=!supported||waiting;
  check.disabled=!online||loading||(!ready&&!error);
  check.textContent=!online?'Cần mạng để cập nhật':loading?'Đang tải…':ready?'Kiểm tra cập nhật':'Thử tải lại';
  panel.querySelector('[data-act="install-game"]').hidden=!installEvent||!!installed;
  panel.querySelector('[data-install]').textContent=installed?'Đã cài trên máy này.':
   installEvent?'Thêm biểu tượng để mở game nhanh hơn.':
   'Trên iPhone hoặc iPad, mở Safari, chọn Chia sẻ → Thêm vào Màn hình chính. Trên máy khác, tìm tùy chọn cài ứng dụng trong trình đơn trình duyệt.';
 }

 async function verify(repair=false){
  const worker=registration?.active;
  if(!worker)return;
  const id=++inspection;
  const complete=await inspect(worker,repair);
  if(id!==inspection)return;
  ready=complete;
  if(!ready)error=true;
  refresh();
 }
 function watch(worker){
  if(!worker)return;
  worker.addEventListener('statechange',()=>{
   if(worker.state==='redundant')error=true;
   if(worker.state==='activated')verify();
   refresh();
  });
  refresh();
 }
 async function check(){
  if(!supported||checking||registration?.installing||registration?.waiting)return;
  checking=true;error=false;checked=false;refresh();
  try{
   if(!registration||!registration.active){
    const next=await navigator.serviceWorker.register('./offline.js',{updateViaCache:'none'});
    if(next!==registration){
     registration=next;
     next.addEventListener('updatefound',()=>watch(next.installing));
     watch(next.installing);
    }
   }else{
    await registration.update();
    checked=true;
   }
   if(registration.active)await verify(navigator.onLine&&!registration.installing&&!registration.waiting);
  }catch{error=true;}
  finally{checking=false;refresh();}
 }

 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();installEvent=event;refresh();
 });
 window.addEventListener('appinstalled',()=>{installed=true;installEvent=null;refresh();});
 window.addEventListener('offline',()=>{refresh();verify();});
 window.addEventListener('online',()=>{refresh();check();});
 if(supported)navigator.serviceWorker.addEventListener('controllerchange',()=>verify());
 check();
 return {refresh,check,async install(){
  const event=installEvent;
  if(!event)return;
  installEvent=null;
  try{await event.prompt();}
  catch{notify('Hãy thử cài từ trình đơn của trình duyệt.');}
  refresh();
 }};
}
