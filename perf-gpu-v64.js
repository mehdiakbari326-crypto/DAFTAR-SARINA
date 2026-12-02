/* perf-gpu-v64b: light GPU pass — no content-visibility (caused blank/jump) */
(function(){
  var css=[
    /* keep task rows simple but visible */
    '.task,.sh-task,.task-row,.bh-row,.behavior-row{',
    '  backdrop-filter:none!important;',
    '  -webkit-backdrop-filter:none!important;',
    '}',
    /* one-shot done animation only */
    '@keyframes sarina-done-pop{',
    '  0%{transform:scale(1)}',
    '  40%{transform:scale(1.03)}',
    '  100%{transform:scale(1)}',
    '}',
    '.sarina-done-anim{',
    '  animation:sarina-done-pop .3s ease-out 1 both!important;',
    '}'
  ].join('');

  try{
    var old=document.getElementById('perf-gpu-v64');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var st=document.createElement('style');
    st.id='perf-gpu-v64';
    st.textContent=css;
    document.head.appendChild(st);
  }catch(e){}

  function flashDone(el){
    if(!el) return;
    try{
      el.classList.remove('sarina-done-anim');
      void el.offsetWidth;
      el.classList.add('sarina-done-anim');
      setTimeout(function(){ try{ el.classList.remove('sarina-done-anim'); }catch(e){} }, 350);
    }catch(e){}
  }

  try{
    document.addEventListener('click', function(e){
      var t=e.target;
      if(!t||!t.closest) return;
      var btn=t.closest('.ok,button.ok,[data-act="done"],[data-act="yes"],.btn-done,[data-act="mark"]');
      if(!btn) return;
      var row=btn.closest('.task,.sh-task,.task-row,.bh-row,.behavior-row');
      if(row) flashDone(row);
    }, true);
  }catch(e){}

  console.log('perf-gpu-v64b active');
})();
