/* home-dedupe-v514
 * Root fix: duplicate home blocks (prizes / week / suggestions)
 * caused by stacked todayView wrappers (enhance + home-layout + sarina-play).
 * - Keep only the FIRST prizes-card in HTML and DOM
 * - Park #qalak514 directly under the first prizes section
 * - Do not touch cloud sync or mark handlers
 */
(function(){
  if (window.__homeDedupe514) return;
  window.__homeDedupe514 = true;

  function stripDuplicatePrizes(html){
    try{
      if (!html || html.indexOf('prizes-card') < 0) return html;
      var parts = html.split(/(<section[^>]*class="[^"]*prizes-card[^"]*"[^>]*>[\s\S]*?<\/section>)/i);
      if (parts.length < 3) return html;
      var out = '';
      var kept = 0;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (/prizes-card/i.test(p) && /<section/i.test(p)) {
          if (kept === 0) { out += p; kept++; }
        } else {
          out += p;
        }
      }
      return out;
    }catch(e){ return html; }
  }

  function stripDuplicateSuggest(html){
    try{
      if (!html || html.indexOf('پیشنهادهای من') < 0) return html;
      var re = /<section[^>]*>[\s\S]*?پیشنهادهای من[\s\S]*?<\/section>/gi;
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

  function placeQalak(){
    try{
      var q = document.getElementById('qalak514');
      if (!q) return;
      var host = document.querySelector('section.prizes-card, .prizes-card');
      if (!host || !host.parentNode) return;
      if (q.previousElementSibling !== host) {
        if (host.nextSibling) host.parentNode.insertBefore(q, host.nextSibling);
        else host.parentNode.appendChild(q);
      }
    }catch(e){}
  }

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
        if ((sec.textContent || '').indexOf('پیشنهادهای من') >= 0) suggests.push(sec);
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
      setTimeout(domDedupe, 40);
      setTimeout(domDedupe, 200);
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
    if (n < 40) setTimeout(boot, 100);
  })();

  console.log('home-dedupe-v514 active');
})();
