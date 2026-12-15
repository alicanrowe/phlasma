/* Home: the K demold clip plays only while on screen and only when motion is allowed. The poster is the still.
   A pause button stops it for good (until pressed again); a paused clip is not restarted by scrolling. */
(function(){
  var v=document.querySelector('.kp-video');if(!v)return;
  var rm=matchMedia('(prefers-reduced-motion: reduce)'),sd=navigator.connection&&navigator.connection.saveData;
  if(rm.matches||sd||!('IntersectionObserver' in window))return;
  var b=document.querySelector('.kp-pause'),user=false,seen=false;
  function play(){if(v.preload!=='auto')v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){})}
  function mark(){if(!b)return;var paused=user;b.classList.toggle('is-paused',paused);b.setAttribute('aria-label',paused?'Play the clip':'Pause the clip')}
  if(b){b.hidden=false;b.addEventListener('click',function(){user=!user;mark();if(user)v.pause();else if(seen)play()})}
  new IntersectionObserver(function(es){es.forEach(function(e){
    seen=e.isIntersecting;
    if(seen&&!document.hidden&&!user)play();else v.pause();
  })},{threshold:.25}).observe(v);
  document.addEventListener('visibilitychange',function(){if(document.hidden)v.pause();else if(seen&&!user)play()});
})();
