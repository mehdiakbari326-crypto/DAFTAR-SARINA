/* ui-stable-v39: stop page shake on task taps — preserve scroll + soft mark UI */
(function(){
  try{
    var st=document.createElement('style');
    st.id='ui-stable-v39-css';
    st.textContent=[
      'html,body{scroll-behavior:auto!important}',
      '.shell,.card,.task,.set-row{transform:translateZ(0)}',
      '#wxTehran,.wx-card{min-height:92px}',
      '[data-act="mark"][aria-pressed="true"],[data-act="mark-beh"][aria-pressed="true"]{transform:none}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  var scrollY = 0;
  var renderTimer = null;
  var rendering = false;

  function captureScroll(){
    try{
      scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    }catch(e){ scrollY = 0; }
  }
  function restoreScroll(){
    try{
      var y = scrollY;
      window.scrollTo(0, y);
      requestAnimationFrame(function(){ window.scrollTo(0, y); });
      setTimeout(function(){ window.scrollTo(0, y); }, 30);
      setTimeout(function(){ window.scrollTo(0, y); }, 120);
    }catch(e){}
  }

  function softMark(btn){
    try{
      if(!btn) return;
      var act = btn.getAttribute('data-act');
      var s = btn.getAttribute('data-s');
      var id = btn.getAttribute('data-id');
      var title = btn.getAttribute('data-title');
      var kind = btn.getAttribute('data-kind');
      var row = btn.closest('.task, .set-row, .card, li, div') || btn.parentElement;
      if(!row) return;
      var buttons = row.querySelectorAll('[data-act="'+act+'"]');
      buttons.forEach(function(b){
        var bs = b.getAttribute('data-s');
        var sameTarget = true;
        if(id && b.getAttribute('data-id') && b.getAttribute('data-id') !== id) sameTarget = false;
        if(title && b.getAttribute('data-title') && b.getAttribute('data-title') !== title) sameTarget = false;
        if(kind && b.getAttribute('data-kind') && b.getAttribute('data-kind') !== kind) sameTarget = false;
        if(!sameTarget) return;
        var on = (bs === s);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        if(on){
          b.classList.add('on');
          if(s === 'done') b.style.outline = '2px solid var(--pos,#2E9E6A)';
          else if(s === 'missed') b.style.outline = '2px solid var(--neg,#E86A4A)';
        }else{
          b.classList.remove('on');
          b.style.outline = '';
        }
      });
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a = t.getAttribute('data-act');
    if(a === 'mark' || a === 'mark-beh'){
      captureScroll();
      softMark(t);
      setTimeout(restoreScroll, 0);
      setTimeout(restoreScroll, 80);
    }
  }, true);

  try{
    if(typeof render === 'function'){
      var _render = render;
      render = function(){
        captureScroll();
        if(renderTimer) clearTimeout(renderTimer);
        var args = arguments;
        var self = this;
        renderTimer = setTimeout(function(){
          if(rendering) return;
          rendering = true;
          try{
            var out = _render.apply(self, args);
            restoreScroll();
            return out;
          }finally{
            rendering = false;
            restoreScroll();
          }
        }, 16);
      };
    }
  }catch(e){}

  console.log('ui-stable-v39 active');
})();
