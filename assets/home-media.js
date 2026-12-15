/* Home, Pl. 05: the K mold demold as eight Cycles renders of the rev d parts, one per stage.
   Scrolling steps through the stages; the ruler and the arrows take over once touched, until the section has
   left the screen. Frames crossfade. Reduced motion or no JS: the assembled frame stays, the bar is hidden. */
(function(){
  var root=document.querySelector('.kp'); if(!root) return;
  var STOPS=[
    ['Assembled','Rev d, assembled: 53 mold parts around the cast. The hold-down hardware is not drawn.'],
    ['Top off','The pour funnel and the core cap lift straight up, 300 mm.'],
    ['Neck band','Neck band: 4 panels slide straight out 280 mm, at 0, 90, 180 and 270 degrees.'],
    ['Shoulder band','Shoulder band: 8 panels, each 280 mm out along the pull in its file name.'],
    ['Belly band','Belly band: 8 panels, the same six pull directions as the shoulder.'],
    ['Lower band','Lower band: 8 panels, the last of the outside mold.'],
    ['Base off','The base plate comes away, 260 mm, from under the pot.'],
    ['Core out','22 core pieces leave one at a time through the neck or a side opening, the shoulder and neck keys first. The cast stays: 18.23 L.']
  ];
  var N=STOPS.length, rm=matchMedia('(prefers-reduced-motion: reduce)');
  var media=root.querySelector('.kp-media'), ims=[].slice.call(root.querySelectorAll('.kp-st'));
  var rng=root.querySelector('.kp-range'), ruler=root.querySelector('.kp-ruler');
  var num=root.querySelector('.kp-num'), name=root.querySelector('.kp-name'), line=root.querySelector('.kp-line'), hn=root.querySelector('.kp-hn');
  var prev=root.querySelector('.sq[data-dir="-1"]'), next=root.querySelector('.sq[data-dir="1"]');
  if(!ims.length||!rng) return;
  var u=0, manual=false, seen=false, stage=-1, loaded=false;

  function loadAll(){ if(loaded) return; loaded=true; ims.forEach(function(im){ im.loading='eager'; }); }
  function fromScroll(){
    var r=media.getBoundingClientRect(), vh=innerHeight;
    var a=vh*.8-r.top, span=r.height+vh*.55;
    return Math.max(0,Math.min(1,a/span))*(N-1);
  }
  function show(force){
    var k=Math.max(0,Math.min(N-1,Math.round(u)));
    rng.value=Math.round(u*100); ruler.style.setProperty('--p',(u/(N-1)).toFixed(4)); ruler.style.setProperty('--hx',(u/(N-1)*ruler.clientWidth).toFixed(1)+'px');
    if(k===stage&&!force) return;
    stage=k; var n=('0'+(k+1)).slice(-2);
    ims.forEach(function(im,i){ var on=i===k; im.classList.toggle('is-on',on); if(on) im.removeAttribute('aria-hidden'); else im.setAttribute('aria-hidden','true'); });
    num.textContent=n; name.textContent=STOPS[k][0]; line.textContent=STOPS[k][1]; if(hn) hn.textContent=n+' / 08';
    rng.setAttribute('aria-valuetext','Stage '+(k+1)+' of 8, '+STOPS[k][0]);
    prev.disabled=k<=0; next.disabled=k>=N-1;
  }
  function set(v){ u=Math.max(0,Math.min(N-1,v)); show(false); }

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting) loadAll(); })},{rootMargin:'900px 0px'}).observe(media);
    new IntersectionObserver(function(es){es.forEach(function(e){
      seen=e.isIntersecting;
      if(!seen) manual=false; else if(!manual&&!rm.matches) set(fromScroll());
    })},{threshold:0}).observe(media);
  } else loadAll();
  addEventListener('scroll',function(){ if(!seen||manual||rm.matches) return; set(fromScroll()); },{passive:true});

  rng.addEventListener('input',function(){ manual=true; set(+rng.value/100); });
  function step(dir){ manual=true; set(Math.round(u)+dir); }
  prev.addEventListener('click',function(){step(-1)}); next.addEventListener('click',function(){step(1)});
  rng.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();step(1)}
    else if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();step(-1)}
    else if(e.key==='Home'){e.preventDefault();manual=true;set(0)}
    else if(e.key==='End'){e.preventDefault();manual=true;set(N-1)}
  });
  root.classList.add('kp-live'); show(true);
})();
