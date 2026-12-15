/* Home, Pl. 05: the K mold demold, drawn live from the rev d parts (assets/kmold/kmold.js, WebGL2).
   Loads only when the section comes near the screen. Until then, and for reduced motion, no WebGL2 or save-data,
   the still (rendered from the same parts) stays. Scrolling scrubs the demold; the ruler and the arrows take over
   once touched, until the section has left the screen. Nothing draws while it is off screen or the tab is hidden. */
(function(){
  var root=document.querySelector('.kp'); if(!root) return;
  var rm=matchMedia('(prefers-reduced-motion: reduce)'), sd=navigator.connection&&navigator.connection.saveData;
  if(rm.matches||sd||!('IntersectionObserver' in window)) return;
  var probe=document.createElement('canvas'), ok=false;
  try{ ok=!!(window.WebGL2RenderingContext&&probe.getContext('webgl2')); }catch(e){}
  if(!ok){ root.classList.add('kp-nogl'); return; }

  var media=root.querySelector('.kp-media'), rng=root.querySelector('.kp-range'), ruler=root.querySelector('.kp-ruler');
  var num=root.querySelector('.kp-num'), name=root.querySelector('.kp-name'), line=root.querySelector('.kp-line'), hn=root.querySelector('.kp-hn');
  var prev=root.querySelector('.sq[data-dir="-1"]'), next=root.querySelector('.sq[data-dir="1"]');
  var R=null, u=0, goal=0, manual=false, seen=false, raf=0, stage=-1, started=false, last=0;

  function boot(){
    if(started) return; started=true;
    import('/assets/kmold/kmold.js?v=r5').then(function(m){ return m.start(root); }).then(function(r){
      R=r; root.classList.add('kp-live'); goal=u=manual?goal:fromScroll(); kick(true);
      root.__kp={set:function(v){manual=true;u=goal=v;R.draw(u);show(true)},shot:function(){R.draw(u);return root.querySelector('.kp-cv').toDataURL('image/png')}};
      new ResizeObserver(function(){ if(R&&R.resize()) kick(true); }).observe(media);
    }).catch(function(){ root.classList.add('kp-nogl'); });
  }
  function fromScroll(){
    var r=media.getBoundingClientRect(), vh=innerHeight;
    var a=vh*.8-r.top, span=r.height+vh*.55;
    return Math.max(0,Math.min(1,a/span))*(7);
  }
  function show(force){
    var k=Math.max(0,Math.min(7,Math.ceil(u-.001)));
    rng.value=Math.round(u*100); ruler.style.setProperty('--p',(u/7).toFixed(4)); ruler.style.setProperty('--hx',(u/7*ruler.clientWidth).toFixed(1)+'px');
    if(k!==stage||force){
      stage=k; var s=R.stops[k], n=('0'+(k+1)).slice(-2);
      num.textContent=n; name.textContent=s.n; line.textContent=s.line; hn.textContent=n+' / 08';
      rng.setAttribute('aria-valuetext','Stage '+(k+1)+' of 8, '+s.n);
      prev.disabled=u<=0.001; next.disabled=u>=6.999;
    }
  }
  function frame(now){
    raf=0; if(!R||!seen||document.hidden){ last=0; return; }
    var dt=last?Math.min(.1,(now-last)/1000):1/60; last=now;
    var d=goal-u, f=1-Math.exp(-dt*(manual?5.5:9));
    u=Math.abs(d)<.002?goal:u+d*f;
    R.draw(u); show(false);
    if(u!==goal) raf=requestAnimationFrame(frame); else last=0;
  }
  function kick(redraw){
    if(!R) return;
    if(redraw&&seen&&!document.hidden){ R.draw(u); show(true); }
    if(!raf&&u!==goal&&seen) raf=requestAnimationFrame(frame);
  }

  new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting) boot(); })},{rootMargin:'700px 0px'}).observe(media);
  new IntersectionObserver(function(es){es.forEach(function(e){
    seen=e.isIntersecting;
    if(!seen){ manual=false; if(raf){cancelAnimationFrame(raf);raf=0} }
    else { if(!manual) goal=fromScroll(); kick(true); }
  })},{threshold:0}).observe(media);
  addEventListener('scroll',function(){ if(!seen||manual||!R) return; goal=fromScroll(); kick(false); },{passive:true});
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) kick(true); });

  rng.addEventListener('input',function(){ manual=true; goal=+rng.value/100; kick(false); });
  function step(dir){
    manual=true;
    var k=dir>0?Math.floor(goal+.001)+1:Math.ceil(goal-.001)-1;
    goal=Math.max(0,Math.min(7,k)); kick(false);
  }
  prev.addEventListener('click',function(){step(-1)}); next.addEventListener('click',function(){step(1)});
  rng.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();step(1)}
    else if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();step(-1)}
    else if(e.key==='Home'){e.preventDefault();manual=true;goal=0;kick(false)}
    else if(e.key==='End'){e.preventDefault();manual=true;goal=7;kick(false)}
  });
})();
