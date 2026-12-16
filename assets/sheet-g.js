/* Plate index: tracks which plate is at the reading line; marks it with aria-current. No motion of its own. */
(function(){
  var d=document,nav=d.querySelector('.pidx');if(!nav)return;
  var links=[].slice.call(nav.querySelectorAll('a')),secs=links.map(function(a){return d.querySelector(a.getAttribute('href'))});
  var cur=-1,tick=false;
  function upd(){
    tick=false;var line=innerHeight*.4,at=0;
    secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<=line)at=i});
    if(innerHeight+scrollY>=d.documentElement.scrollHeight-4)at=secs.length-1;
    if(at!==cur){
      if(cur>=0)links[cur].removeAttribute('aria-current');
      links[at].setAttribute('aria-current','true');cur=at;
      nav.setAttribute('data-cur',links[at].firstChild.textContent+' / 10  '+links[at].dataset.t);
    }
    nav.classList.toggle('is-on',scrollY>innerHeight*.5);
    var tl=d.getElementById('pl-8');if(tl){var r=tl.getBoundingClientRect();nav.classList.toggle('is-fade',innerWidth>900&&r.top<innerHeight&&r.bottom>0)}
  }
  function req(){if(!tick){tick=true;requestAnimationFrame(upd)}}
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
})();
