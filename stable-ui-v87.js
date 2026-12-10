/* stable-ui-v87
 * - Fix tabs: always allow navigation renders (view/day/range)
 * - Task/behavior clicks: NO full page rebuild — in-place only
 * - Outermost render wrapper
 */
(function(){
  if(window.__stableUi87) return;
  window.__stableUi87=true;

  var skipUntil=0;
  var forceNav=false;
  var lastNavAt=0;

  function isTyping(){
    try{
      var ae=document.activeElement;
      if(!ae) return false;
      var t=ae.tagName;
      if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT') return true;
      if(ae.isContentEditable) return true;
    }catch(e){}
    return false;
  }

  function paintInPlace(btn){
    try{
      if(!btn) return;
      var s=btn.getAttribute('data-s')||'';
      var card=btn.closest('.card,.task,.row,li,section,[class*="task"],[class*="beh"]')||btn.parentElement;
      var group=card||document;
      group.querySelectorAll('[data-act="mark"],[data-act="mark-beh"]').forEach(function(b){
        if(card && !card.contains(b)) return;
        var same=true;
        if(btn.getAttribute('data-id') && b.getAttribute('data-id') && btn.getAttribute('data-id')!==b.getAttribute('data-id')) same=false;
        if(btn.getAttribute('data-title') && b.getAttribute('data-title') && btn.getAttribute('data-title')!==b.getAttribute('data-title')) same=false;
        if(btn.getAttribute('data-kind') && b.getAttribute('data-kind') && btn.getAttribute('data-kind')!==b.getAttribute('data-kind')) same=false;
        if(!same) return;
        b.classList.remove('on');
        b.setAttribute('aria-pressed','false');
        if(b.getAttribute('data-s')===s){
          b.classList.add('on');
          b.setAttribute('aria-pressed','true');
        }
      });
      if(card){
        card.classList.remove('s-done','s-missed','done','missed');
        if(s==='done') card.classList.add('s-done','done');
        if(s==='missed') card.classList.add('s-missed','missed');
      }
    }catch(e){}
  }

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__stable87) return true;
    var _r=render;
    render=function(){
      if(forceNav){
        forceNav=false;
        lastNavAt=Date.now();
        return _r.apply(this, arguments);
      }
      if(Date.now()<skipUntil){
        return;
      }
      if(isTyping()) return;
      return _r.apply(this, arguments);
    };
    render.__stable87=true;
    render.__stable86=true;
    render.__stable85=true;
    try{ render.__gate76=true; render.__reg71=true; }catch(e){}
    return true;
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(!a) return;

    if(a==='view'||a==='day'||a==='range'||a==='type'){
      forceNav=true;
      skipUntil=0;
      setTimeout(function(){
        try{ forceNav=true; if(typeof render==='function') render(); }catch(err){}
      }, 0);
      setTimeout(function(){
        try{ forceNav=true; if(typeof render==='function') render(); }catch(err){}
      }, 30);
      return;
    }

    if(a==='theme'){
      forceNav=true;
      skipUntil=0;
      return;
    }

    if(a==='mark'||a==='mark-beh'){
      skipUntil=Date.now()+2500;
      paintInPlace(t);
      setTimeout(function(){ skipUntil=Math.max(skipUntil, Date.now()+500); }, 850);
      return;
    }
  }, true);

  try{
    var st=document.createElement('style');
    st.id='stable-ui-v87-css';
    st.textContent=[
      'html,body,#app{overflow-anchor:none!important}',
      '#mainTabs button, body.sh-child .fun-tabs button{',
      '  transform:none!important;',
      '  transition:background .12s ease,color .12s ease,opacity .12s ease!important;',
      '}',
      '[data-act="mark"],[data-act="mark-beh"]{ transform:none!important; }',
      '.card.s-done,.card.done{outline:2px solid rgba(46,158,106,.35)}',
      '.card.s-missed,.card.missed{outline:2px solid rgba(232,106,74,.35)}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  var n=0;
  (function boot(){
    n++;
    patchRender();
    if(n<50) setTimeout(boot, 80);
  })();

  console.log('stable-ui-v87: tabs fixed + in-place mark (no rebuild)');
})();
