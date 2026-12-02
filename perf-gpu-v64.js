/* perf-gpu-v64: deeper GPU savings
 * 1) shadows only on main cards (not every task row)
 * 2) one-shot "done" motion (no infinite loops on lists)
 * 3) content-visibility for off-screen rows
 */
(function(){
  var css=[
    '.task,.sh-task,.task-row,.bh-row,.behavior-row,.list-row,',
    '.sh-list > *,.tasks > *,.day-tasks > div,.bh-list > div{',
    '  box-shadow:none!important;',
    '  filter:none!important;',
    '  backdrop-filter:none!important;',
    '  transform:none!important;',
    '  will-change:auto!important;',
    '}',
    '.task,.sh-task,.task-row,.bh-row{',
    '  border:1px solid var(--line,#EDE4FF)!important;',
    '  border-radius:16px!important;',
    '  background:var(--surface,#fff)!important;',
    '}',
    '@keyframes sarina-done-pop{',
    '  0%{transform:scale(1)}',
    '  40%{transform:scale(1.04)}',
    '  100%{transform:scale(1)}',
    '}',
    '.sarina-done-anim{',
    '  animation:sarina-done-pop .35s ease-out 1 both!important;',
    '}',
    '.task,.sh-task,.sh-pick-mascot,.fun-tabs button{',
    '  animation:none!important;',
    '}',
    '.task,.sh-task,.task-row,.bh-row,.behavior-row,',
    '.sh-list > *,.tasks > *{',
    '  content-visibility:auto;',
    '  contain-intrinsic-size:auto 72px;',
    '}',
    '.settings-list > *,.report-row,.day-cell{',
    '  content-visibility:auto;',
    '  contain-intrinsic-size:auto 56px;',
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
      setTimeout(function(){
        try{ el.classList.remove('sarina-done-anim'); }catch(e){}
      }, 400);
    }catch(e){}
  }

  try{
    document.addEventListener('click', function(e){
      var t=e.target;
      if(!t||!t.closest) return;
      var btn=t.closest('.ok,button.ok,[data-act="done"],[data-act="yes"],.btn-done');
      if(!btn) return;
      var row=btn.closest('.task,.sh-task,.task-row,.bh-row,.behavior-row,li,div');
      if(row) flashDone(row);
    }, true);
  }catch(e){}

  console.log('perf-gpu-v64 active');
})();
