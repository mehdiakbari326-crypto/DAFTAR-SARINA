/* child-shell-css-v101
 * Single CSS authority for child hero + mascot shell.
 * Does not touch sync/score. Themes keep colors; this prevents layout wars.
 */
(function(){
  if(window.__childShellCss101) return;
  window.__childShellCss101=true;

  function inject(){
    var old=document.getElementById('child-shell-css-v101');
    if(old) old.remove();
    var st=document.createElement('style');
    st.id='child-shell-css-v101';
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

  function boot(){
    markChild();
    inject();
  }

  boot();
  setTimeout(boot, 400);
  if(typeof render==='function' && !render.__shell101){
    var _r=render;
    render=function(){
      var o=_r.apply(this,arguments);
      setTimeout(boot, 80);
      return o;
    };
    render.__shell101=true;
  } else {
    var n=0;(function w(){
      n++;
      if(typeof render==='function' && !render.__shell101){
        var _r=render;
        render=function(){
          var o=_r.apply(this,arguments);
          setTimeout(boot, 80);
          return o;
        };
        render.__shell101=true;
        return;
      }
      if(n<40) setTimeout(w,100);
    })();
  }
  console.log('child-shell-css-v101 active');
})();
