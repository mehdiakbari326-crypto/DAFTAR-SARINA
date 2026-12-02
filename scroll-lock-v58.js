/* scroll-lock-v58c: NO scrollTo — previous versions were stable without it.
 * Only CSS overflow-anchor to reduce browser jump on DOM insert.
 */
(function(){
  try{
    var st=document.createElement('style');
    st.id='scroll-lock-v58-css';
    st.textContent='html,body,#app,.shell{overflow-anchor:none!important;scroll-behavior:auto!important}';
    document.head.appendChild(st);
  }catch(e){}
  try{ window.__sarinaPinScroll = function(){}; }catch(e){}
  console.log('scroll-lock-v58c: no scrollTo (stable like older builds)');
})();
