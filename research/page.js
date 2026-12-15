/* Research page: Pl. 01 cantilever line art, contents highlight, footnote previews. No libraries.
   The beam is a schematic drawn from the cantilever formula (deflection exaggerated); all text is DOM. */
(function(){
  var d=document,root=d.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Pl. 01: cantilever ---------- */
  (function(){
    var art=d.querySelector('.rs-art'),cv=art&&art.querySelector('.rs-cv');if(!cv||!cv.getContext)return;
    var ctx=cv.getContext('2d'),labs={};
    [].forEach.call(art.querySelectorAll('[data-l]'),function(e){labs[e.getAttribute('data-l')]=e});
    var W=0,H=0,dpr=1,G={},parts=[],t0=0,raf=0,vis=true,shown=!d.hidden,s=reduce?1:0;
    var A='197,219,172',P='238,242,240';
    function hash(i,j){var x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)}
    function f(x){return x*x*(3-x)/2} /* normalised cantilever deflection, tip load */
    function geo(){
      var m=W<560;
      G.x0=W*(m?.13:.14);G.L=W*(m?.72:.69);G.y0=H*(m?.38:.33);G.d=Math.max(12,H*(m?.07:.08));G.D=H*(m?.17:.21);
      G.mY=G.y0+G.d+H*(m?.30:.31);G.mH=H*(m?.13:.14);
    }
    function size(){
      var r=art.getBoundingClientRect();W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));
      dpr=Math.min(2,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);geo();
      parts=[];for(var i=0;i<(W<560?34:60);i++)parts.push({t:hash(i,3),x:hash(i,7),v:.05+.09*hash(i,11)});
    }
    function yAt(xi,t,k){return G.y0+t*G.d+G.D*k*f(xi)}
    function line(x1,y1,x2,y2){ctx.moveTo(x1,y1);ctx.lineTo(x2,y2)}
    function draw(time){
      ctx.clearRect(0,0,W,H);
      var x0=G.x0,L=G.L,y0=G.y0,dd=G.d,tip=x0+L,k=s;
      ctx.lineWidth=1;
      /* wall and its hatch */
      ctx.strokeStyle='rgba('+P+',.62)';ctx.beginPath();line(x0,y0-H*.17,x0,y0+dd+H*.17);ctx.stroke();
      ctx.strokeStyle='rgba('+P+',.22)';ctx.beginPath();
      for(var yy=y0-H*.17+6;yy<y0+dd+H*.17;yy+=9)line(x0,yy,x0-11,yy+11);ctx.stroke();
      /* undeformed outline */
      ctx.setLineDash([3,5]);ctx.strokeStyle='rgba('+P+',.2)';ctx.strokeRect(x0+.5,y0+.5,L,dd);ctx.setLineDash([]);
      /* load steps: ghost centre lines */
      for(var g=1;g<5;g++){var kk=k*g/5;ctx.strokeStyle='rgba('+A+','+(.08+g*.03)+')';ctx.beginPath();
        for(var xi=0;xi<=1.0001;xi+=1/48){var X=x0+xi*L,Y=yAt(xi,.5,kk);xi?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.stroke()}
      /* strands across the depth */
      var N=W<560?22:34;
      for(var j=0;j<=N;j++){var t=j/N,edge=(j===0||j===N);
        ctx.strokeStyle='rgba('+A+','+(edge?.95:.07+.16*Math.abs(2*t-1))+')';ctx.lineWidth=edge?1.2:.7;ctx.beginPath();
        for(xi=0;xi<=1.0001;xi+=1/60){X=x0+xi*L;Y=yAt(xi,t,k);xi?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.stroke()}
      ctx.lineWidth=1;
      /* bending-stress hatch: density follows (L - x) and distance from the neutral axis */
      ctx.strokeStyle='rgba('+A+',.75)';ctx.beginPath();
      var step=W<560?6:5,rows=6;
      for(var i=0;x0+i*step<tip;i++){xi=(i*step)/L;
        for(var r=0;r<rows;r++){var tr=(r+.5)/rows,m=(1-xi)*Math.abs(2*tr-1);
          if(m*1.15>hash(i,r)){X=x0+i*step;Y=yAt(xi,tr,k);line(X-1.6,Y+1.6,X+1.6,Y-1.6)}}}
      ctx.stroke();
      /* end cap */
      var ty=yAt(1,0,k);ctx.strokeStyle='rgba('+A+',.95)';ctx.beginPath();line(tip,ty,tip,ty+dd);ctx.stroke();
      /* tip load arrow */
      var al=H*.13*(.35+.65*k);ctx.strokeStyle='rgba('+P+',.85)';ctx.beginPath();line(tip,ty-al,tip,ty-4);line(tip-4,ty-10,tip,ty-4);line(tip+4,ty-10,tip,ty-4);ctx.stroke();
      /* tip deflection dimension */
      var dx=tip+22,yt=yAt(1,.5,k),yu=y0+dd/2;ctx.strokeStyle='rgba('+P+',.45)';ctx.beginPath();
      line(tip+6,yu,dx+6,yu);line(tip+6,yt,dx+6,yt);line(dx,yu,dx,yt);line(dx-3,yu+3,dx+3,yu-3);line(dx-3,yt+3,dx+3,yt-3);ctx.stroke();
      /* moment diagram M = P(L - x), hatched triangle */
      var mY=G.mY,mH=G.mH*k;ctx.strokeStyle='rgba('+P+',.35)';ctx.beginPath();line(x0,mY,tip,mY);ctx.stroke();
      ctx.strokeStyle='rgba('+A+',.8)';ctx.beginPath();ctx.moveTo(x0,mY);ctx.lineTo(x0,mY+mH);ctx.lineTo(tip,mY);ctx.stroke();
      ctx.strokeStyle='rgba('+A+',.3)';ctx.beginPath();
      for(X=x0+7;X<tip;X+=7){var hh=mH*(1-(X-x0)/L);line(X,mY,X,mY+hh)}ctx.stroke();
      /* particles: small squares drifting wall to tip along the fibres */
      ctx.fillStyle='rgba('+A+',.9)';
      for(i=0;i<parts.length;i++){var p=parts[i],px=reduce?p.x:(p.x+time*.001*p.v)%1;
        var a=Math.sin(Math.PI*px);ctx.globalAlpha=.25+.75*a;ctx.fillRect(x0+px*L-1,yAt(px,p.t,k)-1,2,2)}
      ctx.globalAlpha=1;
      place(ty,yt,yu,al,mY);
    }
    function pos(e,x,y){if(e)e.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)'}
    function place(ty,yt,yu,al,mY){
      var m=W<560,tip=G.x0+G.L;
      pos(labs.wall,G.x0-(m?8:12),G.y0+G.d+H*.17+10);
      pos(labs.load,tip-(m?96:110),ty-al-22);
      pos(labs.sig,G.x0+14,G.y0-30);
      pos(labs.del,tip+32,(yu+yt)/2-9);
      pos(labs.mom,G.x0+14,mY+G.mH+10);
    }
    function frame(now){
      raf=0;if(!t0)t0=now;var e=(now-t0)/2400;
      s=e>=1?(.94+.06*Math.cos((now-t0-2400)/1600)):1-Math.pow(1-e,3);
      draw(now);loop();
    }
    function loop(){if(!reduce&&vis&&shown&&!raf)raf=requestAnimationFrame(frame)}
    size();draw(0);root.classList.add('rs-art-on');
    if(!reduce){
      if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;loop()}).observe(art);
      d.addEventListener('visibilitychange',function(){shown=!d.hidden;loop()});
      loop();
    }
    var rt;function rs(){clearTimeout(rt);rt=setTimeout(function(){size();draw(performance.now())},80)}
    if('ResizeObserver' in window)new ResizeObserver(rs).observe(art);else addEventListener('resize',rs);
  })();

  /* ---------- contents: mark the section in view ---------- */
  (function(){
    var links=[].slice.call(d.querySelectorAll('.rs-toc a'));if(!links.length||!('IntersectionObserver' in window))return;
    var map={};links.forEach(function(a){var el=d.getElementById(a.getAttribute('href').slice(1));if(el)map[el.id]=a});
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){
      links.forEach(function(a){a.removeAttribute('aria-current')});map[x.target.id].setAttribute('aria-current','true')}})},{rootMargin:'-25% 0px -65% 0px'});
    Object.keys(map).forEach(function(id){io.observe(d.getElementById(id))});
  })();

  /* ---------- footnotes: preview the source on hover or focus ---------- */
  (function(){
    var refs=[].slice.call(d.querySelectorAll('sup.fn a'));if(!refs.length)return;
    var pop=d.createElement('div');pop.className='rs-pop';pop.setAttribute('role','tooltip');pop.id='rs-pop';pop.hidden=true;d.body.appendChild(pop);
    var cur=null,ht;
    function show(a){
      var li=d.getElementById(a.getAttribute('href').slice(1));if(!li)return;clearTimeout(ht);cur=a;
      pop.innerHTML='<b>'+a.textContent+'</b><span></span>';
      var txt=li.cloneNode(true);[].forEach.call(txt.querySelectorAll('a'),function(x){var s=d.createElement('i');s.textContent=x.textContent;x.replaceWith(s)});
      pop.lastChild.innerHTML=txt.innerHTML;pop.hidden=false;a.setAttribute('aria-describedby','rs-pop');
      var r=a.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight,vw=root.clientWidth;
      var x=Math.min(Math.max(12,r.left+r.width/2-w/2),vw-w-12),y=r.top-h-10;if(y<70)y=r.bottom+10;
      pop.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
    }
    function hide(){ht=setTimeout(function(){pop.hidden=true;if(cur)cur.removeAttribute('aria-describedby');cur=null},60)}
    var hover=matchMedia('(hover:hover)').matches;
    refs.forEach(function(a){
      a.setAttribute('aria-label','Source '+a.textContent);
      if(hover){a.addEventListener('mouseenter',function(){show(a)});a.addEventListener('mouseleave',hide)}
      a.addEventListener('focus',function(){if(a.matches(':focus-visible'))show(a)});a.addEventListener('blur',hide);
    });
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pop.hidden){pop.hidden=true}});
    addEventListener('scroll',function(){if(!pop.hidden){pop.hidden=true}},{passive:true});
  })();
})();
