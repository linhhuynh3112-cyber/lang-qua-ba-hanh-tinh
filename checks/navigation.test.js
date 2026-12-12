import test from 'node:test';
import assert from 'node:assert/strict';
import {dock,villageMenu,submitField} from '../dist/navigation.js';
import {newGame,makeVillage} from '../dist/world.js';
import {decodeSave,encodeSave} from '../dist/store.js';

const button=(action,body)=>`<button data-act="${action}">${body}</button>`;
const actions=html=>[...html.matchAll(/data-act="([^"]+)"/g)].map(m=>m[1]);

test('Every main action has a visible label and village shortcuts have one destination each',()=>{
 const s=newGame('earth','valley','human','female',82);
 const bar=dock(button);
 assert.deepEqual(actions(bar),['village','build','learn','quest','world']);
 for(const label of ['Làng em','Xây dựng','Luyện tập','Nhiệm vụ','Bản đồ'])assert.ok(bar.includes(label));
 const view=villageMenu(s,'Làng Bên Suối',button);
 assert.deepEqual(actions(view.body),['commons','villagers','development','coordinates','model']);
 assert.match(view.body,/6 công trình · 6 chỗ ở · 1 lượt/);
});

test('The menu reads local housing and shared turns without modifying an older save',()=>{
 const s=newGame('earth','valley','human','female',82);
 delete s.history;
 s.worlds.moon=makeVillage('moon','valley',24);
 s.worlds.moon.buildings['4,4']={type:'house',x:4,y:4,level:1};
 for(const planet of ['earth','moon']){
  s.active=planet;
  const raw=encodeSave(s),loaded=decodeSave(raw);
  const {body}=villageMenu(loaded,'Làng',button);
  assert.match(body,planet==='moon'?/Mặt Trăng.*7 công trình · 9 chỗ ở · 1 lượt/s:/Trái Đất.*6 công trình · 6 chỗ ở · 1 lượt/s);
  assert.equal(encodeSave(loaded),raw);
 }
});

test('Only deliberate Enter on the final field activates the corresponding action',()=>{
 const calls=[];
 const panel={querySelector:selector=>({matches:()=>false,click:()=>calls.push(selector)})};
 const event={key:'Enter',preventDefault(){},target:{id:'lesson-number',matches:()=>true,closest:()=>panel}};
 for(const extra of [{key:'Tab'},{repeat:true},{isComposing:true}])submitField({...event,...extra});
 assert.deepEqual(calls,[]);
 for(const id of ['lesson-number','coord-y','valve-1','parcel-1','unrelated']){
  submitField({...event,target:{...event.target,id}});
 }
 assert.deepEqual(calls,['[data-act="check-answer"]','[data-act="coordinate-confirm"]','[data-value="water-check:"]','[data-value^="bakery-check:"]']);
});
