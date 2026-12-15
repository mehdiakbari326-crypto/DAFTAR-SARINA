/* v5 mutation metadata adapter: stamps task edits and records deletion tombstones. */
(function(){
 'use strict';
 window.__SARINA_V5_SYNC_OWNER=true;
 if(window.__sarinaV5Adapter)return;
 window.__sarinaV5Adapter=true;
 var M=window.SarinaV5Merge;
 if(!M||typeof mutDay!=='function')return;
 try{
   var saved=JSON.parse(localStorage.getItem('daftar-sarina-v9')||'null');
   if(saved&&saved._v5Tombstones)S._v5Tombstones=saved._v5Tombstones;
   S._v5Tombstones=S._v5Tombstones||{};
 }catch(e){S._v5Tombstones=S._v5Tombstones||{};}
 function clone(v){try{return JSON.parse(JSON.stringify(v||{}));}catch(e){return {};}}
 function eventId(){return 'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);}
 var original=mutDay;
 function cloneDay(v){try{return JSON.parse(JSON.stringify(v||{}));}catch(e){return {};}}
 mutDay=function(key,fn){
   key=String(key||'');
   var before=cloneDay((S.days||{})[key]||{});
   var day=cloneDay(typeof getDay==='function'?getDay(key):((S.days||{})[key]||{tasks:{},notes:[]}));
   day.tasks=day.tasks||{};
   day.notes=day.notes||[];
   if(typeof fn==='function') fn(day);

   // A single monotonic edit stamp is attached before saveProfile can trigger a push.
   var now=Date.now(), maxClock=0;
   Object.keys(before.tasks||{}).forEach(function(id){
     var x=before.tasks[id]; if(x&&typeof x==='object') maxClock=Math.max(maxClock,Number(x.updatedAt)||0);
   });
   Object.keys(day.tasks||{}).forEach(function(id){
     var old=before.tasks&&before.tasks[id], cur=day.tasks[id];
     if(JSON.stringify(old)!==JSON.stringify(cur) && cur&&typeof cur==='object'){
       cur.updatedAt=Math.max(now,maxClock+1);
       cur.eventId=eventId();
       cur._localDirty=true;
       maxClock=cur.updatedAt;
     }
   });

   day.taskTombstones=Array.isArray(day.taskTombstones)?day.taskTombstones:[];
   Object.keys(before.tasks||{}).forEach(function(id){
     if(!Object.prototype.hasOwnProperty.call(day.tasks,id)){
       day.taskTombstones.push({id:id,_deleted:true,updatedAt:Math.max(now,maxClock+1),eventId:eventId()});
     }
   });
   day.taskTombstones=M.mergeById(before.taskTombstones,day.taskTombstones);

   var oldNotes=Array.isArray(before.notes)?before.notes:[];
   var newNotes=Array.isArray(day.notes)?day.notes:[];
   var newKeys=Object.create(null);
   newNotes.forEach(function(n){newKeys[M.keyOf(n)]=1;});
   day.noteTombstones=Array.isArray(day.noteTombstones)?day.noteTombstones:[];
   oldNotes.forEach(function(n){
     var k=M.keyOf(n);
     if(!newKeys[k]) day.noteTombstones.push({id:n&&n.id!=null?String(n.id):undefined,_key:k,_deleted:true,updatedAt:Math.max(now,maxClock+1),eventId:eventId()});
   });
   day.noteTombstones=M.mergeById(before.noteTombstones,day.noteTombstones);

   S.days=S.days||{};
   S.days[key]=day;
   try{ if(typeof updateStreak==='function') updateStreak(); }catch(e){}
   try{ if(typeof saveProfile==='function') saveProfile(); else if(typeof lsSave==='function') lsSave(); }catch(e){}
   try{
     if(typeof window.smartRefresh==='function' && window.smartRefresh('local-mut')){ /* partial UI */ }
     else if(typeof render==='function') render();
   }catch(e){}
   return day;
 };
 document.addEventListener('click',function(e){
   var el=e.target&&e.target.closest&&e.target.closest('[data-act]');
   if(!el)return;
   var action=el.getAttribute('data-act'), id=el.getAttribute('data-id');
   var map={'del-task-perm':'tasks','del-reward':'rewards','del-health':'healthItems','del-pos-beh':'posBehaviors','del-neg-beh':'negBehaviors'};
   var collection=map[action];
   if(!collection||!id)return;
   setTimeout(function(){
     try{
       S._v5Tombstones=S._v5Tombstones||{};
       S._v5Tombstones[collection]=S._v5Tombstones[collection]||{};
       S._v5Tombstones[collection][String(id)]={_deleted:true,updatedAt:Date.now(),eventId:eventId()};
       if(typeof saveProfile==='function')saveProfile();
     }catch(err){}
   },0);
 },true);
 console.log('sync-v5-adapter: mutDay metadata + smartRefresh');
})();
