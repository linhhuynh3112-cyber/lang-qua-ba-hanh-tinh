import {STORAGE_KEY,backupKey,decodeSave,encodeSave,save,usable} from './store.js';

// Automatic snapshots share ten-minute buckets. Manual slots are never evicted.
export const limits={auto:6,manual:3,safety:3};
export const stale='Làng đã thay đổi ở cửa sổ khác. Hãy tải lại trước khi tiếp tục.';
export const noSpace='Máy không còn đủ chỗ lưu. Hãy tải bản sao và giải phóng dung lượng rồi thử lại.';
export const message=e=>e?.name==='QuotaExceededError'?noSpace:
 e?.name==='SecurityError'?'Trình duyệt đang chặn lưu dữ liệu. Hãy cho phép lưu trên thiết bị này.':e.message;
export function inspect(storage){
 try{
  const raw=(storage??localStorage).getItem(STORAGE_KEY);
  if(raw===null)return {raw,state:null};
  try{return {raw,state:decodeSave(raw)};}
  catch(e){return {raw,state:null,warning:e.message};}
 }catch(e){return {state:null,warning:message(e)};}
}
export function assertCurrent(expected,storage=localStorage){
 if(expected===undefined||storage.getItem(STORAGE_KEY)!==expected)throw Error(stale);
}
export function exclusive(work){
 return navigator.locks?navigator.locks.request(STORAGE_KEY,work):work();
}
export function snapshot(s,kind,at=Date.now()){
 if(!Object.hasOwn(limits,kind)||!usable(s))throw Error('Không thể sao lưu dữ liệu này.');
 const token=kind==='auto'?s.seed+'-'+Math.floor(at/600000):crypto.getRandomValues(new Uint32Array(4)).join('-');
 return {id:kind+'-'+token,kind,at,raw:encodeSave(s)};
}
export function plan(rows,next){
 const peers=rows.filter(r=>r.kind===next.kind&&r.id!==next.id).sort((a,b)=>b.at-a.at);
 if(next.kind==='manual'&&peers.length>=limits.manual)throw Error('Đã đủ 3 mốc. Hãy xóa một mốc cũ sau khi tải tệp về máy.');
 return peers.slice(limits[next.kind]-1).map(r=>r.id);
}

function openHistory(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(STORAGE_KEY+'-history',1);
  let blocked=false;
  request.onupgradeneeded=()=>request.result.createObjectStore('snapshots',{keyPath:'id'});
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>{blocked=true;reject(Error('Hãy đóng các cửa sổ game khác rồi thử lại.'));};
  request.onsuccess=()=>blocked?request.result.close():resolve(request.result);
 });
}
// Read, prune and insert in one IndexedDB transaction, including across tabs.
async function historyTransaction(write,change){
 const db=await openHistory();
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('snapshots',write?'readwrite':'readonly');
   const store=tx.objectStore('snapshots'),query=store.getAll();
   let result,reason;
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(reason||tx.error||Error('Không ghi được lịch sử.'));
   query.onsuccess=()=>{
    try{result=change(store,query.result);}catch(e){reason=e;tx.abort();}
   };
  });
 }finally{db.close();}
}
export const listHistory=()=>historyTransaction(false,(_,rows)=>rows.sort((a,b)=>b.at-a.at));
export const removeSnapshot=id=>historyTransaction(true,(store,rows)=>{
 if(!rows.some(r=>r.kind==='manual'&&r.id===id))throw Error('Mốc lưu không còn tồn tại.');
 store.delete(id);
});
export function archive(s,kind,label='',opening=false){
 const next=snapshot(s,kind,opening&&s.savedAt?s.savedAt:Date.now());
 if(kind==='manual')next.label=label.trim().slice(0,48);
 return historyTransaction(true,(store,rows)=>{
  // Reloading a tab must not rotate the archive or replace a more recent turn.
  if(kind==='auto'&&rows.some(r=>r.kind==='auto'&&(
    (opening&&r.raw===next.raw)||(r.id===next.id&&r.at>next.at))))return;
  for(const id of plan(rows,next))store.delete(id);
  store.put(next);
  return next.id;
 });
}
export function commit(s,expected,storage=localStorage){
 if(!usable(s))throw Error('Dữ liệu chưa hợp lệ. Làng vẫn giữ lượt trước.');
 assertCurrent(expected,storage);
 s.savedAt=Date.now();
 const raw=encodeSave(s);
 return {raw,rotated:save(s,storage,raw)};
}
// Called inside the same lock as regular gameplay. Check again after asynchronous I/O.
export async function replaceSave(next,expected,storage=localStorage,protect=archive){
 assertCurrent(expected,storage);
 const current=inspect(storage);
 if(current.raw!==expected)throw Error(stale);
 if(next&&!usable(next))throw Error('Bản lưu không hợp lệ.');
 if(current.state){
  try{await protect(current.state,'safety');}
  catch{
   // Browsers with IndexedDB disabled still need a verified undo slot.
   assertCurrent(expected,storage);
   storage.setItem(backupKey,expected);
   if(storage.getItem(backupKey)!==expected)throw Error('Không tạo được bản dự phòng. Làng vẫn giữ nguyên.');
  }
 }
 assertCurrent(expected,storage);
 if(!next){storage.removeItem(STORAGE_KEY);return;}
 const restored=structuredClone(next);
 restored.rev=Math.max(current.state?.rev??0,next.rev)+1;
 return commit(restored,expected,storage);
}
