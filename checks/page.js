/* /checks/ Pl. 01: the lattice of named checks. Canvas line art; every word is DOM.
   Reads the ledger on this page, so the drawing and the list cannot drift apart.
   Pauses when off screen or the tab is hidden; reduced motion gets the finished frame. */
(function(){
  var root=document.querySelector('[data-lat]');if(!root)return;
  var cv=root.querySelector('canvas'),ctx=cv.getContext('2d'),lbls=root.querySelector('.lat-lbls'),hud=root.querySelector('[data-ro=n]');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doms=[].map.call(document.querySelectorAll('.ck[data-domain]'),function(a){
    return{name:a.getAttribute('data-domain'),checks:[].map.call(a.querySelectorAll('.ck-row'),function(r){return r.getAttribute('data-short')})}});
  if(!doms.length)return;
  var total=doms.reduce(function(s,d){return s+d.checks.length},0);
  var W=0,H=0,dpr=1,layers=[],edges=[],nodes=[],labelEls=[],parts=[],t0=0,raf=0,visible=true,done=false,narrow=false;
  var SAGE='197,219,172',PAPER='238,242,240';

  function el(cls,txt){var s=document.createElement('span');s.className=cls;s.textContent=txt;lbls.appendChild(s);return s}
  function build(){
    lbls.textContent='';labelEls=[];nodes=[];layers=[];edges=[];
    narrow=W<700;
    var top=narrow?.22:.2,bot=narrow?.95:.93,cx=narrow?[.24,.43,.62,.81]:[.18,.385,.59,.795];
    var inp={x:W*(narrow?.07:.045),y:H*(top+bot)/2,col:-1,on:0,io:1};
    layers.push([inp]);
    doms.forEach(function(d,k){
      var L=[],n=d.checks.length,span=(bot-top)*H,step=span/Math.max(n-1,1),y0=top*H+(n<12?(span-step*(n-1))/2:0);
      if(n<12){step=Math.min(step,span/11*1.25);y0=top*H+(span-step*(n-1))/2}
      d.checks.forEach(function(c,j){
        var nd={x:W*cx[k],y:y0+step*j,col:k,row:j,on:0,name:c};L.push(nd);nodes.push(nd);
        nd.lb=el('lat-c',c);labelEls.push(nd.lb);
        nd.lb.style.setProperty('--x',(nd.x+12)+'px');nd.lb.style.setProperty('--y',(nd.y-5.5)+'px');
      });
      var h=el('lat-d','');h.textContent=narrow?d.name.charAt(0):d.name;var b=document.createElement('b');b.textContent=n;h.appendChild(b);
      h.style.setProperty('--x',(W*cx[k]-4)+'px');h.style.setProperty('--y',(H*(narrow?.15:.12))+'px');
      layers.push(L);
    });
    var out={x:W*(narrow?.93:.955),y:inp.y,col:4,on:0,io:1};layers.push([out]);
    var a=el('lat-io',narrow?'In':'Design');a.style.setProperty('--x',(inp.x-(narrow?10:12))+'px');a.style.setProperty('--y',(inp.y-(narrow?40:42))+'px');
    var v=el('lat-io',narrow?'Out':'Verdict');v.style.setProperty('--x',(out.x-(narrow?28:52))+'px');v.style.setProperty('--y',(out.y-(narrow?40:42))+'px');
    inp.lb=a;out.lb=v;
    for(var i=0;i<layers.length-1;i++)layers[i].forEach(function(p){layers[i+1].forEach(function(q){edges.push([p,q])})});
    parts=[];if(!reduce)for(var k=0;k<(narrow?40:90);k++)parts.push(newPart(Math.random()));
  }
  function newPart(u){return{e:edges[(Math.random()*edges.length)|0],u:u==null?0:u,v:.0016+Math.random()*.0032,s:Math.random()<.2?2.2:1.5}}
  function bez(e,u){var p=e[0],q=e[1],m=(q.x-p.x)*.5,mu=1-u;
    return{x:mu*mu*mu*p.x+3*mu*mu*u*(p.x+m)+3*mu*u*u*(q.x-m)+u*u*u*q.x,y:mu*mu*mu*p.y+3*mu*mu*u*p.y+3*mu*u*u*q.y+u*u*u*q.y}}
  function size(){
    var r=root.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);dpr=Math.min(devicePixelRatio||1,2);
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);build();
  }
  // schedule: input at .3s, then column by column, then the verdict
  function when(n){if(n.io)return n.col<0?.3:.9+4*.85+.3;return .9+n.col*.85+n.row*.055}
  function draw(t){
    ctx.clearRect(0,0,W,H);
    var count=0;
    layers.forEach(function(L){L.forEach(function(n){n.on=reduce?1:Math.max(0,Math.min(1,(t-when(n))/.35))})});
    // strands
    ctx.lineWidth=.6;
    for(var i=0;i<edges.length;i++){var e=edges[i],p=e[0],q=e[1],lit=Math.min(p.on,q.on);
      ctx.strokeStyle='rgba('+SAGE+','+(.07+.13*lit).toFixed(3)+')';
      var m=(q.x-p.x)*.5;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.bezierCurveTo(p.x+m,p.y,q.x-m,q.y,q.x,q.y);ctx.stroke()}
    // particles drift along lit strands
    for(i=0;i<parts.length;i++){var pt=parts[i];var lit2=Math.min(pt.e[0].on,pt.e[1].on);
      pt.u+=pt.v;if(pt.u>1){parts[i]=newPart();continue}
      if(lit2<.5)continue;var P=bez(pt.e,pt.u);ctx.fillStyle='rgba('+SAGE+','+(.35+.4*Math.sin(Math.PI*pt.u)).toFixed(3)+')';ctx.fillRect(P.x-pt.s/2,P.y-pt.s/2,pt.s,pt.s)}
    // nodes
    layers.forEach(function(L){L.forEach(function(n){
      var s=n.io?12:(narrow?6:8),x=Math.round(n.x-s/2)+.5,y=Math.round(n.y-s/2)+.5;
      ctx.fillStyle='#090c0e';ctx.fillRect(x-1.5,y-1.5,s+3,s+3);
      ctx.strokeStyle=n.on>0?'rgba('+SAGE+',.9)':'rgba('+PAPER+',.4)';ctx.lineWidth=1;ctx.strokeRect(x,y,s,s);
      if(n.on>0){ctx.fillStyle='rgba('+SAGE+','+n.on.toFixed(3)+')';var f=n.io?4:s-3;ctx.fillRect(x+(s-f)/2,y+(s-f)/2,f,f);
        if(n.on<1&&!n.io){ctx.strokeStyle='rgba('+SAGE+','+(.5*(1-n.on)).toFixed(3)+')';var g=s+10*n.on;ctx.strokeRect(n.x-g/2,n.y-g/2,g,g)}}
      if(n.io&&n.col>=0&&n.on>0){ctx.strokeStyle='rgba('+SAGE+','+(.45*n.on).toFixed(3)+')';ctx.strokeRect(x-5,y-5,s+10,s+10)}
      if(!n.io&&n.on>=1)count++;
      if(n.lb)n.lb.classList.toggle('on',n.on>=1);
    })});
    if(hud&&hud.textContent!=String(count))hud.textContent=count;
    if(count>=total&&layers[layers.length-1][0].on>=1)done=true;
  }
  function loop(now){raf=0;if(!t0)t0=now;draw((now-t0)/1000);if(visible&&!document.hidden&&!reduce)raf=requestAnimationFrame(loop)}
  function kick(){if(!raf&&!reduce&&visible&&!document.hidden)raf=requestAnimationFrame(loop)}
  size();
  if(reduce)draw(99);else{if(hud)hud.textContent='0';draw(0)}
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){var w=root.getBoundingClientRect().width;if(Math.round(w)!==W||Math.round(root.getBoundingClientRect().height)!==H){size();draw(reduce||done?99:(performance.now()-t0)/1000)}},120)});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible)kick();else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:.05}).observe(root);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});
  kick();
})();

/* Folded "Earlier research" groups: a link or hash to anything inside opens the group first */
(function(){
  function open(){var h=decodeURIComponent(location.hash.slice(1));if(!h)return;var t=document.getElementById(h);if(!t)return;
    var dd=t.closest&&t.closest('details');if(dd&&!dd.open){dd.open=true;requestAnimationFrame(function(){t.scrollIntoView({block:'start'})})}}
  open();addEventListener('hashchange',open);
})();
