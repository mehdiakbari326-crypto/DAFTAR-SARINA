/* themes-overflow-fix-v103: hero must not clip mascot */
(function(){
  if(window.__themesOverflow103) return;
  window.__themesOverflow103=true;
  var id='themes-overflow-fix-v103';
  if(document.getElementById(id)) return;
  var st=document.createElement('style');
  st.id=id;
  st.textContent=[
    'html.world-on .fun-hero, html.world-on .hero,',
    'body.mu-child .fun-hero, body.mu-child .hero,',
    '.fun-hero, .hero{overflow:visible!important;position:relative!important}'
  ].join('');
  document.head.appendChild(st);
  console.log('themes-overflow-fix-v103');
})();
