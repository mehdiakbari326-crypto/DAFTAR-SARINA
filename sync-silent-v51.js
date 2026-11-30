/* sync-silent-v51: ensure silent pull exists; never toast on background sync */
(function(){
  function patch(){
    var a = window.__sarinaSync;
    if(!a) return false;
    if(typeof a.pullSilent !== 'function' && typeof a.pull === 'function'){
      // wrap noisy pull
      var noisy = a.pull.bind(a);
      a.pullSilent = function(){
        var _t = null;
        try{
          if(typeof showToast === 'function'){
            _t = showToast;
            showToast = function(msg){
              var m = String(msg||'');
              if(m.indexOf('دریافت')>=0 || m.indexOf('همگام')>=0 || m.indexOf('خطا دریافت')>=0) return;
              return _t.apply(this, arguments);
            };
          }
        }catch(e){}
        return Promise.resolve(noisy()).then(function(ok){
          try{ if(_t) showToast = _t; }catch(e){}
          return ok;
        }).catch(function(err){
          try{ if(_t) showToast = _t; }catch(e){}
          return false;
        });
      };
    }
    return true;
  }
  var tries=0;
  (function wait(){
    tries++;
    if(patch()) return;
    if(tries<40) setTimeout(wait, 100);
  })();
  console.log('sync-silent-v51 active');
})();
