/* Scroll scrub for [data-scrub] plates: sets --p from 0 (section top enters) to 1 (section well in view).
   CSS draws from it: the engraved cut through the old number, the new number wiping in, the bars growing.
   Reduced motion or no JS: --p is 1 (the finished frame). Passive, rAF-throttled, only on-screen plates. */
(function(){
  var els=[].slice.call(document.querySelectorAll('[data-scrub]'));if(!els.length)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){els.forEach(function(e){e.style.setProperty('--p',1)});return}
  document.documentElement.classList.add('z-scrub');
  var raf=0;
  function run(){raf=0;var vh=innerHeight;els.forEach(function(e){var r=e.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
    var p=(vh*.92-r.top)/(vh*.62);p=p<0?0:p>1?1:p;e.style.setProperty('--p',p.toFixed(3))})}
  function k(){if(!raf)raf=requestAnimationFrame(run)}
  addEventListener('scroll',k,{passive:true});addEventListener('resize',k);run();
})();
