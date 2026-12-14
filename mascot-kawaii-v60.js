/* mascot-kawaii-v60 shim — defers to mascot-unify-v100
 * Prevents old catalog / 350ms interval from overwriting unified picker & hero.
 */
(function(){
  function waitUnify(fn){
    var n=0;(function w(){
      if(window.__mascotUnify100 || n>80){ try{ fn(); }catch(e){} return; }
      n++; setTimeout(w,50);
    })();
  }

  function api(){
    if(window.__sarinaKawaii && window.__sarinaKawaii.__mu) return window.__sarinaKawaii;
    return null;
  }

  // Placeholder until unify boots; unify will replace this object.
  if(!window.__sarinaKawaii){
    window.__sarinaKawaii={
      catalog:[],
      getId:function(){ try{ return localStorage.getItem('sarina-mascot-v1')||'uni'; }catch(e){ return 'uni'; } },
      setId:function(id){ try{ localStorage.setItem('sarina-mascot-v1', id); }catch(e){} },
      normalize:function(id){ return id; },
      pickerHtml:function(){ return '<p class="muted" style="padding:12px;text-align:center">\u062F\u0631 \u062D\u0627\u0644 \u0622\u0645\u0627\u062F\u0647\u200C\u0633\u0627\u0632\u06CC \u0645\u0627\u0633\u06A9\u0648\u062A\u200C\u0647\u0627\u2026</p>'; },
      paintAll:function(){ try{ if(window.__muPaint) window.__muPaint(false); }catch(e){} },
      html:function(){ return ''; }
    };
  }

  // No interval, no paint, no old catalog reinjection.
  waitUnify(function(){
    try{
      if(window.__muPaint) window.__muPaint(true);
    }catch(e){}
  });

  console.log('mascot-kawaii-v60 shim active (defers to unify)');
})();
