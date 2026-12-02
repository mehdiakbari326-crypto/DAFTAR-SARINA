/* themes-3d-v59: creative theme skins + true 3D mascots (not just hue swap) */
(function(){
  var css=[
    '.mascot,.sh-mascot,#shMascotBtn,.fun-hero .mascot{',
    '  font-size:52px!important;line-height:1;display:inline-block;',
    '  transform:perspective(240px) rotateX(18deg) translateZ(12px);',
    '  filter:drop-shadow(0 3px 0 rgba(0,0,0,.12)) drop-shadow(0 10px 14px rgba(107,63,191,.35));',
    '  animation:m3d-bob 2.4s ease-in-out infinite;',
    '  text-shadow:0 1px 0 rgba(255,255,255,.8),0 8px 16px rgba(0,0,0,.18);',
    '}',
    '.sh-mascot-3d,.sh-pick-mascot{',
    '  transform:perspective(200px) rotateX(12deg);',
    '  filter:drop-shadow(0 6px 8px rgba(155,109,255,.28));',
    '  transition:transform .2s, filter .2s;',
    '}',
    '.sh-mascot-3d:active,.sh-pick-mascot:active{transform:perspective(200px) rotateX(0) scale(.94)}',
    '.sh-mascot-3d.on,.sh-pick-mascot.on{',
    '  filter:drop-shadow(0 8px 14px rgba(167,139,250,.55));',
    '  transform:perspective(200px) rotateX(12deg) scale(1.08);',
    '}',
    '@keyframes m3d-bob{0%,100%{transform:perspective(240px) rotateX(18deg) translateY(0)}50%{transform:perspective(240px) rotateX(18deg) translateY(-8px)}}',

    '[data-theme="unicorn"] body{background-image:radial-gradient lim(circle at 20% 20%,rgba(255,255,255,.9),transparent 40%),radial-gradient(circle at 80% 0%,rgba(244,114,182,.2),transparent 45%),linear-gradient(180deg,#FBF7FF,#F3E8FF)!important}'.replace(' lim',''),
    '[data-theme="unicorn"] .card,.sh-card{border:2px dashed #D8B4FE!important;background:linear-gradient(145deg,#fff,#FDF4FF)!important}',
    '[data-theme="unicorn"] .fun-hero,.hero{background:linear-gradient(135deg,#C084FC 0%,#F472B6 50%,#FDE68A 100%)!important}',

    '[data-theme="princess"] body{background:repeating-linear-gradient(45deg,rgba(255,182,193,.12) 0 12px,transparent 12px 24px),#FFF5F8!important}',
    '[data-theme="princess"] .card,.sh-card{border-radius:28px 10px 28px 10px!important;border:2px solid #F9A8D4!important;box-shadow:0 8px 0 #FBCFE8!important}',
    '[data-theme="princess"] .fun-hero,.hero{background:linear-gradient(145deg,#E85A9B,#FF8BC2 40%,#FDE68A)!important;border-radius:0 0 40px 40px!important}',

    '[data-theme="candy"] body{background:radial-gradient(circle at 10% 90%,rgba(253,224,71,.25),transparent 40%),radial-gradient(circle at 90% 10%,rgba(244,114,182,.2),transparent 40%),#FFF5FB!important}',
    '[data-theme="candy"] .card,.sh-card{border-radius:50px 20px 50px 20px!important;border:3px solid #F9A8D4!important;background:linear-gradient(160deg,#fff,#FFF1F2,#FEF3C7)!important}',
    '[data-theme="candy"] .btn,.ok{border-radius:999px!important}',

    '[data-theme="ocean"] body{background:linear-gradient(180deg,#E0F2FE 0%,#BAE6FD 40%,#7DD3FC 100%)!important}',
    '[data-theme="ocean"] .card,.sh-card{border-radius:24px!important;border:2px solid #7DD3FC!important;background:rgba(255,255,255,.85)!important;backdrop-filter:blur(6px)}',
    '[data-theme="ocean"] .fun-hero,.hero{background:linear-gradient(160deg,#0EA5E9,#38BDF8 40%,#A5F3FC)!important}',

    '[data-theme="mint"] body{background:repeating-linear-gradient(90deg,rgba(167,243,208,.15) 0 8px,transparent 8px 16px),#F0FDFA!important}',
    '[data-theme="mint"] .card,.sh-card{border:2px solid #5EEAD4!important;border-radius:20px!important;box-shadow:0 10px 24px rgba(20,184,166,.15)!important}',
    '[data-theme="mint"] .fun-hero,.hero{background:linear-gradient(145deg,#14B8A6,#5EEAD4 50%,#ECFDF5)!important}',

    '[data-theme="rainbow"] body{background:linear-gradient(180deg,#FFE4E6,#FEF3C7,#D1FAE5,#DBEAFE,#EDE9FE)!important}',
    '[data-theme="rainbow"] .card,.sh-card{border:3px solid transparent!important;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#F472B6,#FBBF24,#34D399,#60A5FA,#A78BFA) border-box!important;border-radius:22px!important}',
    '[data-theme="rainbow"] .fun-hero,.hero{background:linear-gradient(135deg,#F472B6,#FBBF24 30%,#34D399 55%,#60A5FA 75%,#A78BFA)!important}',

    '[data-theme="sunset"] body{background:linear-gradient(180deg,#FFF7ED,#FFEDD5,#FECACA)!important}',
    '[data-theme="sunset"] .card,.sh-card{border-radius:16px 32px 16px 32px!important;border:2px solid #FDBA74!important;box-shadow:0 12px 28px rgba(251,146,60,.2)!important}',
    '[data-theme="sunset"] .fun-hero,.hero{background:linear-gradient(145deg,#F97316,#FB7185 50%,#FDE68A)!important}',

    '[data-theme="lavender"] body{background:radial-gradient(ellipse at top,rgba(196,181,253,.35),transparent 55%),#F5F3FF!important}',
    '[data-theme="lavender"] .card,.sh-card{border:2px solid #C4B5FD!important;border-radius:24px!important;background:linear-gradient(180deg,#fff,#F5F3FF)!important}',
    '[data-theme="lavender"] .fun-hero,.hero{background:linear-gradient(145deg,#7C3AED,#A78BFA 50%,#DDD6FE)!important}',

    '[data-theme="forest"] body{background:linear-gradient(180deg,#ECFDF5,#D1FAE5 40%,#A7F3D0)!important}',
    '[data-theme="forest"] .card,.sh-card{border-radius:12px!important;border:2px solid #6EE7B7!important;box-shadow:inset 0 0 0 4px rgba(167,243,208,.35)!important}',
    '[data-theme="forest"] .fun-hero,.hero{background:linear-gradient(145deg,#059669,#34D399 45%,#A7F3D0)!important}',

    '[data-theme="sky"] body{background:linear-gradient(180deg,#F0F9FF,#E0F2FE 50%,#BAE6FD)!important}',
    '[data-theme="sky"] .card,.sh-card{border-radius:999px 24px 24px 24px!important;border:2px solid #7DD3FC!important}',
    '[data-theme="sky"] .fun-hero,.hero{background:linear-gradient(160deg,#0284C7,#38BDF8,#BAE6FD)!important}',

    '[data-theme="peach"] body{background:radial-gradient(circle at 80% 20%,rgba(253,186,116,.3),transparent 40%),#FFF7ED!important}',
    '[data-theme="peach"] .card,.sh-card{border:2px solid #FDBA74!important;border-radius:30px!important;background:linear-gradient(145deg,#fff,#FFF1F2)!important}',
    '[data-theme="peach"] .fun-hero,.hero{background:linear-gradient(145deg,#FB7185,#FDBA74 55%,#FEF3C7)!important}',

    '[data-theme="berry"] body{background:linear-gradient(180deg,#FDF4FF,#FAE8FF,#F5D0FE)!important}',
    '[data-theme="berry"] .card,.sh-card{border:3px double #E879F9!important;border-radius:20px!important;box-shadow:0 0 0 4px rgba(232,121,249,.12)!important}',
    '[data-theme="berry"] .fun-hero,.hero{background:linear-gradient(145deg,#A21CAF,#E879F9 50%,#F5D0FE)!important}',

    '[data-theme] .card,[data-theme] .sh-card{box-shadow:0 10px 24px rgba(0,0,0,.08), inset 0 1px 0 rgba(255,255,255,.8)!important}',
    '[data-theme] .ok.on,[data-theme] button.ok.on{box-shadow:0 6px 0 rgba(0,0,0,.12),0 8px 16px rgba(46,158,106,.25)!important;transform:translateY(-1px)}'
  ].join('');

  try{
    var old=document.getElementById('themes-3d-v59');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var st=document.createElement('style');
    st.id='themes-3d-v59';
    st.textContent=css;
    document.head.appendChild(st);
  }catch(e){}
  console.log('themes-3d-v59 active');
})();
