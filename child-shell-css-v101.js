/* child-shell-css-v101.1
 * Single CSS authority for child hero + mascot shell.
 * Inject stylesheet ONCE; on render only re-mark child class.
 * Does not touch sync/score.
 */
(function(){
  if(window.__childShellCss101) return;
  window.__childShellCss101=true;

  var CSS_ID='child-shell-css-v101';
  var injected=false;

  function injectOnce(){
    if(injected && document.getElementById(CSS_ID)) return;
    if(document.getElementById(CSS_ID)){ injected=true; return; }
    var st=document.createElement('style');
    st.id=CSS_ID;
    st.textContent=[
      'body.mu-child .fun-hero, body.mu-child .hero, body.sh-child .fun-hero, body.sh-child .hero,',
      'html.world-on body.mu-child .fun-hero, html.world-on body.mu-child .hero{',
      '  position:relative!important;',
      '  overflow:visible!important;',
      '}',
      'body.mu-child .fun-hero::before, body.mu-child .hero::before,',
      'body.mu-child .fun-hero::after, body.mu-child .hero::after{',
      '  pointer-events:none!important;',
      '  z-index:0!important;',
      '}',
      'body.mu-child .mu-stage{',
      '  position:relative!important;',
      '  z-index:50!important;',
      '  display:inline-flex!important;',
      '  align-items:center!important;',
      '  justify-content:center!important;',
      '  min-width:88px!important;',
      '  min-height:88px!important;',
      '  pointer-events:auto!important;',
      '}',
      'body.mu-child .mu-face{',
      '  display:block!important;',
      '  line-height:1!important;',
      '  font-size:58px!important;',
      '}',
      'body.mu-child #muHeroMascot, body.mu-child #shMascotBtn, body.mu-child .fun-hero > .sh-mascot, body.mu-child .hero > .sh-mascot{',
      '  position:absolute!important;',
      '  top:10px!important;',
      '  left:10px!important;',
      '  right:auto!important;',
      '  bottom:auto!important;',
      '  z-index:50!important;',
      '  opacity:1!important;',
      '  visibility:visible!important;',
      '  display:inline-flex!important;',
      '  margin:0!important;',
      '  transform:none!important;',
      '  max-width:none!important;',
      '  max-height:none!important;',
      '}',
      'body.mu-child .kw-blob, body.mu-child .kw-acc{display:none!important}',
      'html.world-on .card, html.world-on .sh-card{position:relative;overflow:hidden}'
    ].join('\n');
    document.head.appendChild(st);
    injected=true;
  }

  function markChild(){
    try{
      var role=(typeof deviceRole!=='undefined'&&deviceRole)||localStorage.getItem('daftar-device-role-v2')||'';
      if(role==='child' && document.body){
        document.body.classList.add('mu-child');
        document.body.classList.add('sh-child');
      }
    }catch(e){}
  }

  function bootLight(){
    markChild();
    injectOnce();
  }

  bootLight();
  setTimeout(bootLight, 400);

  function hookRender(){
    if(typeof render!=='function') return false;
    if(render.__shell101) return true;
    var _r=render;
    render=function(){
      var o=_r.apply(this,arguments);
      // only class mark; do NOT rebuild stylesheet
      try{ markChild(); }catch(e){}
      return o;
    };
    render.__shell101=true;
    return true;
  }

  if(!hookRender()){
    var n=0;(function w(){
      n++;
      if(hookRender()) return;
      if(n<40) setTimeout(w,100);
    })();
  }

  console.log('child-shell-css-v101.1 once-inject');
})();
