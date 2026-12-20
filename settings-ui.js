/* Settings UI: readable labels + edit for health items and behaviors */
(function(){
  try{
    var st=document.createElement('style');
    st.textContent=[
      '.set-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line)}',
      '.set-row:last-of-type{border-bottom:0}',
      '.set-info{display:flex;align-items:center;gap:10px;min-width:0;flex:1}',
      '.set-info .emoji{font-size:22px}',
      '.set-info .txt{display:flex;flex-direction:column;min-width:0}',
      '.set-info .txt strong{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.set-info .txt small{color:var(--muted);font-size:12px}',
      '.set-actions{display:flex;gap:6px;flex-shrink:0}',
      '.set-actions .edit-btn,.set-actions .del{border:1.5px solid var(--line);border-radius:10px;padding:6px 10px;font-size:12px;font-weight:700;background:#fff}',
      '.set-actions .edit-btn{color:var(--accent-deep);border-color:var(--accent)}',
      '.set-actions .del{color:var(--neg);border-color:var(--neg)}',
      '.chip-edit{display:inline-flex;align-items:center;gap:4px;margin:3px;padding:4px 6px 4px 10px;border-radius:999px;background:var(--accent-soft);border:1px solid var(--line)}',
      '.chip-edit .chip-label{font-size:13px;font-weight:600}',
      '.chip-edit .chip-btns{display:inline-flex;gap:2px}',
      '.chip-edit .chip-btns button{border-radius:8px;padding:2px 8px;font-size:12px;font-weight:700;min-height:28px}',
      '.chip-edit .chip-btns .edit-btn{border:1.5px solid var(--accent);color:var(--accent-deep);background:var(--accent-soft)}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  function esc(s){
    return String(s==null?'':s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function fa(n){
    return String(n).replace(/[0-9]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[+d];});
  }

  function healthSettingsHTML(){
    var hi=getHealthItems();
    var h='<section class="card"><div class="card-h"><h2>🥗 مدیریت سلامتی</h2></div>';
    if(hi.length){
      hi.forEach(function(it){
        h+='<div class="set-row">';
        h+='<div class="set-info">';
        h+='<span class="emoji">'+(it.emoji||'🍱')+'</span>';
        h+='<div class="txt"><strong>'+esc(it.title)+'</strong>';
        h+='<small>هر '+fa(it.cooldownDays||7)+' روز یک‌بار</small></div>';
        h+='</div>';
        h+='<div class="set-actions">';
        h+='<button type="button" class="edit-btn" data-act="edit-health" data-id="'+esc(it.id)+'">ویرایش</button>';
        h+='<button type="button" class="del" data-act="del-health" data-id="'+esc(it.id)+'">حذف</button>';
        h+='</div></div>';
      });
    }else{
      h+='<p class="muted">آیتمی نیست.</p>';
    }
    h+='<form class="add3" id="healthFormSet" style="margin-top:10px">';
    h+='<input class="inp" id="healthTitleIn" placeholder="نام">';
    h+='<input class="inp" id="healthDaysIn" placeholder="روز" inputmode="numeric">';
    h+='<button class="btn" type="submit">+</button></form>';
    if(typeof PRESET_HEALTH!=='undefined'){
      h+='<div class="chips" style="margin-top:8px">';
      PRESET_HEALTH.forEach(function(p){
        var exists=(S.healthItems||[]).some(function(x){return x.title===p.t});
        if(!exists){
          h+='<button type="button" class="chip" data-act="chip-health" data-t="'+esc(p.t)+'" data-e="'+esc(p.e)+'" data-d="'+p.d+'">'+p.e+' '+esc(p.t)+'</button>';
        }
      });
      h+='</div>';
    }
    h+='</section>';
    return h;
  }

  function behaviorsSettingsHTML(){
    var pos=getPosBehaviors();
    var neg=getNegBehaviors();
    var h='<section class="card"><div class="card-h"><h2>🌸 مدیریت رفتارهای امروز</h2></div>';
    h+='<p class="muted" style="margin:0 0 6px">مثبت</p><div class="chips">';
    pos.forEach(function(c,i){
      h+='<span class="chip-edit"><span class="chip-label">'+esc(c)+'</span>';
      h+='<span class="chip-btns">';
      h+='<button type="button" class="edit-btn" data-act="edit-pos-beh" data-i="'+i+'">ویرایش</button>';
      h+='<button type="button" class="del" data-act="del-pos-beh" data-i="'+i+'">×</button>';
      h+='</span></span> ';
    });
    h+='</div>';
    h+='<form class="add2" id="posBehForm" style="margin-top:8px"><input class="inp" id="posBehIn" placeholder="رفتار مثبت جدید"><button class="btn" type="submit">+</button></form>';
    h+='<p class="muted" style="margin:14px 0 6px">منفی</p><div class="chips">';
    neg.forEach(function(c,i){
      h+='<span class="chip-edit"><span class="chip-label">'+esc(c)+'</span>';
      h+='<span class="chip-btns">';
      h+='<button type="button" class="edit-btn" data-act="edit-neg-beh" data-i="'+i+'">ویرایش</button>';
      h+='<button type="button" class="del" data-act="del-neg-beh" data-i="'+i+'">×</button>';
      h+='</span></span> ';
    });
    h+='</div>';
    h+='<form class="add2" id="negBehForm" style="margin-top:8px"><input class="inp" id="negBehIn" placeholder="رفتار منفی جدید"><button class="btn" type="submit">+</button></form>';
    h+='</section>';
    return h;
  }

  var _settingsView=typeof settingsView==='function'?settingsView:null;
  if(_settingsView){
    settingsView=function(){
      var html=_settingsView();
      try{
        // Only replace the health card (do NOT start from first section — that wiped tasks)
        var healthRe=/<section class="card"><div class="card-h"><h2>[^<]*سلامت[^<]*<\/h2><\/div>[\s\S]*?<\/section>/;
        if(healthRe.test(html) || /healthFormSet/.test(html)){
          if(healthRe.test(html)){
            html=html.replace(healthRe, healthSettingsHTML());
          }else{
            html=html.replace(/<section class="card">[\s\S]*?healthFormSet[\s\S]*?<\/section>/, healthSettingsHTML());
          }
        }else{
          if(/taskFormSet|مدیریت تسک/.test(html)){
            html=html.replace(/(<section class="card"><div class="card-h"><h2>[^<]*تسک[^<]*<\/h2><\/div>[\s\S]*?<\/section>)/, '$1'+healthSettingsHTML());
          }else{
            html+=healthSettingsHTML();
          }
        }

        var behRe=/<section class="card"><div class="card-h"><h2>[^<]*رفتار[^<]*<\/h2><\/div>[\s\S]*?<\/section>/;
        if(behRe.test(html)){
          html=html.replace(behRe, behaviorsSettingsHTML());
        }else if(/posBehForm/.test(html)){
          html=html.replace(/<section class="card">[\s\S]*?posBehForm[\s\S]*?<\/section>/, behaviorsSettingsHTML());
        }else if(/پاداش|rewardFormSet|مدیریت پاداش/.test(html)){
          html=html.replace(/(<section class="card"><div class="card-h"><h2>[^<]*پاداش[^<]*<\/h2><\/div>[\s\S]*?<\/section>)/, behaviorsSettingsHTML()+'$1');
        }else if(/سلامت|healthFormSet/.test(html)){
          html=html.replace(/(<section class="card"><div class="card-h"><h2>[^<]*سلامت[^<]*<\/h2><\/div>[\s\S]*?<\/section>)/, '$1'+behaviorsSettingsHTML());
        }else{
          html+=behaviorsSettingsHTML();
        }

        // Safety: if tasks card vanished, reinject from live S.tasks
        if(!/taskFormSet|مدیریت تسک/.test(html) && typeof S!=='undefined'){
          var tasksHtml='<section class="card"><div class="card-h"><h2>✅ مدیریت تسک‌ها</h2></div>';
          var list=(S.tasks||[]);
          if(list.length){
            tasksHtml+='<ul>'+list.map(function(t){
              return '<li class="task" style="padding:10px"><div class="task-t"><span>'+esc(t.title)+'</span><button type="button" class="del" data-act="del-task-perm" data-id="'+esc(t.id)+'">حذف</button></div></li>';
            }).join('')+'</ul>';
          }else{
            tasksHtml+='<p class="muted">تسکی نیست.</p>';
          }
          tasksHtml+='<form class="add" id="taskFormSet" style="margin-top:10px"><input id="taskInSet" class="inp" placeholder="تسک جدید..."><button class="btn" type="submit">افزودن</button></form></section>';
          if(/سلامت|healthFormSet/.test(html)){
            html=html.replace(/(<section class="card"><div class="card-h"><h2>[^<]*سلامت)/, tasksHtml+'$1');
          }else if(/theme-grid/.test(html)){
            html=html.replace(/(<\/div><\/section>)/, '$1'+tasksHtml);
          }else{
            html=tasksHtml+html;
          }
        }
      }catch(err){}
      return html;
    };
  }

  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-act]');
    if(!t)return;
    var a=t.getAttribute('data-act');

    if(a==='edit-health'){
      e.preventDefault();e.stopPropagation();
      var items=getHealthItems();
      var it=items.find(function(x){return x.id===t.dataset.id});
      if(!it)return;
      var nt=prompt('نام جدید:', it.title);
      if(nt===null)return;
      nt=nt.trim();
      if(!nt){showToast('نام خالی نباشد');return}
      var nd=prompt('هر چند روز یک‌بار؟', String(it.cooldownDays||7));
      if(nd===null)return;
      nd=parseInt(String(nd).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-1776)}),10);
      if(isNaN(nd)||nd<1)nd=it.cooldownDays||7;
      it.title=nt;
      it.cooldownDays=nd;
      S.healthItems=items;
      saveProfile();
      showToast('ویرایش شد ✓');
      render();
      return;
    }

    if(a==='edit-pos-beh'){
      e.preventDefault();e.stopPropagation();
      var pos=getPosBehaviors().slice();
      var i=+t.dataset.i;
      if(i<0||i>=pos.length)return;
      var nv=prompt('متن رفتار مثبت:', pos[i]);
      if(nv===null)return;
      nv=nv.trim();
      if(!nv){showToast('متن خالی نباشد');return}
      pos[i]=nv;
      S.posBehaviors=pos;
      saveProfile();
      showToast('ویرایش شد ✓');
      render();
      return;
    }

    if(a==='edit-neg-beh'){
      e.preventDefault();e.stopPropagation();
      var neg=getNegBehaviors().slice();
      var j=+t.dataset.i;
      if(j<0||j>=neg.length)return;
      var nv2=prompt('متن رفتار منفی:', neg[j]);
      if(nv2===null)return;
      nv2=nv2.trim();
      if(!nv2){showToast('متن خالی نباشد');return}
      neg[j]=nv2;
      S.negBehaviors=neg;
      saveProfile();
      showToast('ویرایش شد ✓');
      render();
      return;
    }

    if(a==='del-pos-beh' || a==='del-neg-beh'){
      if (typeof window.__hardDeleteHandle === 'function') {
        e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
        window.__hardDeleteHandle(t);
      }
      return;
    }
  },true);

  document.addEventListener('submit',function(e){
    var form=e.target;
    if(form.id==='posBehForm'){
      e.preventDefault();e.stopPropagation();
      var v=(document.getElementById('posBehIn').value||'').trim();
      if(!v)return;
      var pos=getPosBehaviors().slice();
      pos.push(v);
      S.posBehaviors=pos;
      saveProfile();render();
    }
    if(form.id==='negBehForm'){
      e.preventDefault();e.stopPropagation();
      var v2=(document.getElementById('negBehIn').value||'').trim();
      if(!v2)return;
      var neg=getNegBehaviors().slice();
      neg.push(v2);
      S.negBehaviors=neg;
      saveProfile();render();
    }
  },true);

  console.log('settings-ui.js loaded');
})();
