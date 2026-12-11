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
 mutDay=function(key,fn){
   var before=clone((S.days||{})[key]||{});
   var result=original.apply(this,arguments);
   try{
     var day=(S.days||{})[key];
     if(!day)return result;
     var now=Date.now(),eid=eventId();
     day.tasks=day.tasks||{};
     day.taskTombstones=Array.isArray(day.taskTombstones)?day.taskTombstones:[];
     var oldTasks=before.tasks||{},newTasks=day.tasks||{};
     Object.keys(newTasks).forEach(function(id){
       if(JSON.stringify(oldTasks[id])!==JSON.stringify(newTasks[id])&&newTasks[id]&&typeof newTasks[id]==='object'){
         newTasks[id].updatedAt=now;newTasks[id].eventId=eid;
       }
     });
     Object.keys(oldTasks).forEach(function(id){
       if(!Object.prototype.hasOwnProperty.call(newTasks,id)){
         day.taskTombstones.push({id:id,_deleted:true,updatedAt:now,eventId:eid});
       }
     });
     var oldNotes=Array.isArray(before.notes)?before.notes:[];
     var newNotes=Array.isArray(day.notes)?day.notes:[];
     var newKeys=Object.create(null);
     newNotes.forEach(function(n){newKeys[M.keyOf(n)]=1;});
     day.noteTombstones=Array.isArray(day.noteTombstones)?day.noteTombstones:[];
     oldNotes.forEach(function(n){
       var k=M.keyOf(n);
       if(!newKeys[k])day.noteTombstones.push({id:n&&n.id!=null?String(n.id):undefined,_key:k,_deleted:true,updatedAt:now,eventId:eid});
     });
     day.taskTombstones=M.mergeById(before.taskTombstones,day.taskTombstones);
     day.noteTombstones=M.mergeById(before.noteTombstones,day.noteTombstones);
   }catch(e){console.warn('v5 metadata adapter',e);}
   return result;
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
   },120);
 },true);
 console.log('sarina-v5 adapter active');
})();
