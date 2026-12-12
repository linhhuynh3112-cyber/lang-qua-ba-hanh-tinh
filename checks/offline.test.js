import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {offlineStatus} from '../dist/pwa.js';

const scope='https://example.org/game/';
const source=readFileSync('dist/offline.js','utf8');
function worker(){
 const events={},stores=new Map();
 const self={registration:{scope},clients:{claim(){}},addEventListener:(type,fn)=>events[type]=fn};
 const caches={
  keys:async()=>[...stores.keys()],delete:key=>stores.delete(key),
  open:async key=>{
   if(!stores.has(key))stores.set(key,new Map());
   const map=stores.get(key);
   return {
    addAll:async requests=>{
     for(const request of requests){
      assert.match(request.integrity,/^sha256-/);
      if(request.url===self.reject)throw Error('incomplete');
      map.set(request.url,request.url);
     }
    },
    keys:async()=>[...map.keys()].map(url=>({url}))
   };
  },
  match:async(url,{cacheName})=>new Response(stores.get(cacheName).get(url))
 };
 runInNewContext(source,{self,caches,URL,Request,Response});
 const call=(type,data={})=>{
  let result;
  const accept=p=>result=p;
  events[type]({...data,waitUntil:accept,respondWith:accept});
  return result;
 };
 const get=(url,options)=>call('fetch',{request:new Request(url,options)});
 const status=async repair=>{
  let reply;
  await call('message',{data:{type:'offline-status',repair},ports:[{postMessage:r=>reply=r}]});
  return reply.ready;
 };
 return {self,stores,call,get,status};
}

test('offline index includes the current worker policy and each file in dist',()=>{
 execFileSync(process.execPath,['checks/offline.mjs','--check']);
 const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest'));
 assert.equal(manifest.name,'Làng Trạng');
 assert.equal(manifest.short_name,manifest.name);
 for(const k of ['scope','id','start_url'])assert.equal(new URL(manifest[k],scope).href,scope);
});

test('home screen and browser icons are opaque RGB PNGs at their declared sizes',()=>{
 const html=readFileSync('dist/index.html','utf8');
 const manifest=JSON.parse(readFileSync('dist/manifest.webmanifest'));
 function checkIcon(src,size){
  const png=readFileSync('dist/'+src);
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),size);
  assert.equal(png.readUInt32BE(20),size);
  assert.equal(png[25],2); // Truecolour without an alpha channel.
  assert.ok(!png.includes('tRNS'));
 }
 for(const [rel,size] of [['apple-touch-icon',180],['icon',32]]){
  const link=html.match(new RegExp('<link [^>]*rel="'+rel+'"[^>]*>'))?.[0];
  assert.ok(link?.includes(`sizes="${size}x${size}"`),rel);
  checkIcon(link.match(/href="([^"]+)"/)[1],size);
 }
 for(const size of [192,512]){
  const icon=manifest.icons.find(i=>i.sizes===`${size}x${size}`);
  assert.equal(icon.type,'image/png');
  checkIcon(icon.src,size);
 }
});

test('a partial deployment cannot replace a working game',async()=>{
 const {self,stores,call}=worker();
 const old='lang-trang:'+scope+':old';
 stores.set(old,new Map());
 self.reject=scope+'world.js';
 await assert.rejects(call('install'),/incomplete/);
 assert.deepEqual([...stores.keys()],[old]);
});

test('activation cleans only game caches owned by this scope',async()=>{
 const {stores,call}=worker();
 const legacy='lang-ba-hanh-tinh-123456789abcde',other='lang-ba-hanh-tinh-123456789abcdf';
 stores.set(legacy,new Map([[scope,'old']]));
 stores.set(other,new Map([['https://example.org/other/','keep']]));
 stores.set('lang-trang:'+scope+':old',new Map());
 stores.set('lang-trang:'+scope+'demo/:current',new Map());
 await call('install');await call('activate');
 assert.equal(stores.size,3);
 assert(stores.has(other)&&stores.has('lang-trang:'+scope+'demo/:current'));
 assert(!stores.has(legacy)&&!stores.has('lang-trang:'+scope+':old'));
});

test('missing files prevent a ready signal and can be repaired',async()=>{
 const {call,stores,status}=worker();
 await call('install');
 assert(await status(false));
 stores.values().next().value.delete(scope+'app.js');
 assert.equal(await status(false),false);
 assert(await status(true));
 assert(await status(false));
});

test('the home screen and known files work with a query string, unrelated requests pass through',async()=>{
 const {call,get}=worker();
 await call('install');
 for(const path of ['','?from=home','index.html?v=5'])assert.equal(await (await get(scope+path)).text(),scope+'index.html');
 assert.equal(await (await get(scope+'app.js?v=2')).text(),scope+'app.js');
 for(const path of ['missing.js','offline.js','other/'])assert.equal(get(scope+path),undefined);
 assert.equal(get('https://example.org/other/app.js'),undefined);
 assert.equal(get(scope,{method:'POST'}),undefined);
});

test('cached voices support bounded, open, suffix and unsatisfiable byte ranges',async()=>{
 const {call,get}=worker();
 await call('install');
 const url=scope+'assets/guest-left.mp3';
 for(const [range,expected] of [['0-5',url.slice(0,6)],['9-',url.slice(9)],['-5',url.slice(-5)],['6-999',url.slice(6)]]){
  const r=await get(url,{headers:{range:'bytes='+range}});
  assert.equal(r.status,206);
  assert.equal(Number(r.headers.get('content-length')),expected.length);
  assert.equal(await r.text(),expected);
 }
 const r=await get(url,{headers:{range:'bytes=999-'}});
 assert.equal(r.status,416);assert.equal(r.headers.get('content-range'),'bytes */'+url.length);
});

test('network status alone never indicates readiness and failed updates preserve the offline option',()=>{
 const base={supported:true,online:true};
 assert.match(offlineStatus(base)[0],/chuẩn bị/);
 assert.match(offlineStatus({...base,online:false})[0],/Chưa tải đủ/);
 assert.match(offlineStatus({...base,ready:true,error:true})[1],/bản hiện tại/);
 assert.match(offlineStatus({...base,ready:true,online:false})[0],/không cần mạng/);
 assert.match(offlineStatus({...base,waiting:true})[1],/đóng tất cả/);
 assert.match(offlineStatus({supported:false})[0],/trình duyệt/);
});
