/* Shared motion: reveals on enter, a header that firms up after the first scroll. No libraries.
   Pages mark things with data-reveal; stagger comes from the order inside the parent.
   Everything is visible without JS, and when motion is reduced. */
(function(){
  var d=document,root=d.documentElement;
  root.classList.add('js');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  function reveal(){
    var auto=root.getAttribute('data-reveal-auto');
    if(auto)[].forEach.call(d.querySelectorAll(auto),function(e){e.setAttribute('data-reveal','')});
    var items=[].slice.call(d.querySelectorAll('[data-reveal],img[data-fade]'));
    if(!items.length) return;
    if(reduce||!('IntersectionObserver' in window)){items.forEach(function(e){e.classList.add('in')});return}
    var seen=new WeakMap();
    items.forEach(function(e){
      var p=e.parentNode,n=seen.get(p)||0;seen.set(p,n+1);e.style.setProperty('--i',Math.min(n,6));
    });
    var io=new IntersectionObserver(function(es){es.forEach(function(x){
      if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}
    })},{rootMargin:'0px 0px -8% 0px',threshold:.06});
    items.forEach(function(e){io.observe(e)});
    setTimeout(function(){items.forEach(function(e){e.classList.add('in')})},6000); // never leave anything hidden
  }

  function bar(){
    var h=d.querySelector('.glass-bar,.ar-header');if(!h) return;
    var on=false;
    function tick(){var s=scrollY>8;if(s!==on){on=s;h.classList.toggle('is-stuck',s)}}
    addEventListener('scroll',tick,{passive:true});tick();
  }

  if(d.readyState==='loading') d.addEventListener('DOMContentLoaded',function(){reveal();bar()});
  else{reveal();bar()}
})();
