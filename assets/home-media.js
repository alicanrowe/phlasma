/* Home: the K demold clip plays only while on screen and only when motion is allowed. The poster is the still. */
(function(){
  var v=document.querySelector('.kp-video');if(!v)return;
  var rm=matchMedia('(prefers-reduced-motion: reduce)'),sd=navigator.connection&&navigator.connection.saveData;
  if(rm.matches||sd||!('IntersectionObserver' in window))return;
  new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting&&!document.hidden){if(v.preload!=='auto')v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause();
  })},{threshold:.25}).observe(v);
  document.addEventListener('visibilitychange',function(){if(document.hidden)v.pause()});
})();
