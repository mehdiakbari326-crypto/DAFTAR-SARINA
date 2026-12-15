/* home-dedupe-v514
 * Root fix: duplicate home blocks (prizes / week / suggestions)
 * Anti-jump: never move #qalak514
 */
(function(){
  if (window.__homeDedupe514) return;
  window.__homeDedupe514 = true;

  function stripDuplicatePrizes(html){
    try{
      if (!html || html.indexOf('prizes-card') < 0) return html;
      var re = /<section[^>]*class="[^"]*prizes-card[^"]*"[^>]*>[\s\S]*?<\/section>/gi;
      var n = 0;
      return html.replace(re, function(m){
        n++;
        return n === 1 ? m : '';
      });
    }catch(e){ return html; }
  }

  function stripDuplicateSuggest(html){
    try{
      if (!html || html.indexOf('\u067e\u06cc\u0634\u0646\u0647\u0627\u062f\u0647\u0627\u06cc \u0645\u0646') < 0) return html;
      var re = /<section[^>]*>[\s\S]*?\u067e\u06cc\u0634\u0646\u0647\u0627\u062f\u0647\u0627\u06cc \u0645\u0646[\s\S]*?<\/section>/gi;
      var n = 0;
      return html.replace(re, function(m){
        n++;
        return n === 1 ? m : '';
      });
    }catch(e){ return html; }
  }

  function cleanHtml(html){
    html = stripDuplicatePrizes(html);
    html = stripDuplicateSuggest(html);
    return html;
  }

  function wrapToday(){
    if (typeof todayView !== 'function') return false;
    if (todayView.__dedupe514) return true;
    var _tv = todayView;
    todayView = function(){
      var html = _tv.apply(this, arguments);
      try{ html = cleanHtml(html); }catch(e){}
      return html;
    };
    todayView.__dedupe514 = true;
    return true;
  }

  function placeQalak(){ /* ANTI-JUMP: never move #qalak514 */ }

  function domDedupe(){
    try{
      var prizes = document.querySelectorAll('section.prizes-card, .prizes-card');
      if (prizes.length > 1) {
        for (var i = 1; i < prizes.length; i++) {
          try{ prizes[i].parentNode.removeChild(prizes[i]); }catch(e){}
        }
      }
      var suggests = [];
      document.querySelectorAll('section.card, section.sh-card').forEach(function(sec){
        if ((sec.textContent || '').indexOf('\u067e\u06cc\u0634\u0646\u0647\u0627\u062f\u0647\u0627\u06cc \u0645\u0646') >= 0) suggests.push(sec);
      });
      for (var s = 1; s < suggests.length; s++) {
        try{ suggests[s].parentNode.removeChild(suggests[s]); }catch(e){}
      }
      placeQalak();
    }catch(e){}
  }

  function hookRender(){
    if (typeof render !== 'function') return false;
    if (render.__dedupe514) return true;
    var _r = render;
    render = function(){
      var o = _r.apply(this, arguments);
      setTimeout(domDedupe, 100);
      return o;
    };
    render.__dedupe514 = true;
    return true;
  }

  var n = 0;
  (function boot(){
    n++;
    wrapToday();
    hookRender();
    domDedupe();
    if (n < 4) setTimeout(boot, 500);
  })();

  console.log('home-dedupe-v514 active');
})();
