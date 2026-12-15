/* /built-on/: the credits ledger (from /credits.json) and Pl. 01, the pipeline drawn from the stage list.
   Canvas line art, DOM words. Pauses off screen / hidden tab; reduced motion gets a still frame. */
(function(){
  // ---------- credits ledger ----------
  var host=document.getElementById('credits-list');
  function e(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n}
  function group(title,idx,rows){
    var s=e('section','bo-group');var h=e('header','bo-gh');
    var cap=e('p','plate-cap');var sp=e('span');var b=e('b','','G.'+String(idx).padStart(2,'0'));sp.append(b,document.createTextNode(' / '+rows.length+(rows.length===1?' entry':' entries')));cap.append(sp);
    h.append(cap,e('h3','',title));s.append(h);
    var t=e('table','bo-table');var th=e('thead');var tr=e('tr');['Tool','Used for','Licence'].forEach(function(x){var c=e('th','',x);c.scope='col';tr.append(c)});th.append(tr);t.append(th);
    var tb=e('tbody');rows.forEach(function(r,i){var tr=e('tr');var c0=e('th');c0.scope='row';c0.append(e('span','bo-i',idx+'.'+String(i+1).padStart(2,'0')));
      if(r.url){var a=e('a','bo-name',r.name);a.href=r.url;a.rel='noopener';c0.append(a)}else c0.append(e('span','bo-name',r.name));
      tr.append(c0,e('td','bo-use',r.use),e('td','bo-lic',r.lic||'—'));tb.append(tr)});
    t.append(tb);s.append(t);return s}
  if(host)fetch('/credits.json?v=r7').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
    var total=d.groups.reduce(function(a,g){return a+g.items.length},0),seen=0;
    // pacing bands: a big-number statement after G.03 and G.06 so the ledger reads in three parts
    function band(cap,num,small,t,em,note,noSq){var a=e('aside','pb');a.setAttribute('aria-label',t+' '+em);
      var c=e('p','pb-cap');c.append(e('b','',cap[0]),document.createTextNode(' / '+cap[1]));
      var row=e('div','pb-row'),pn=e('p','pb-n',String(num));pn.append(e('small','',small));
      var pt=e('p','pb-t',t+' ');pt.append(e('em','',em));if(note)pt.append(e('small','',note));row.append(pn,pt);
      var q=e('p','pb-sq');q.setAttribute('aria-hidden','true');for(var k=0;k<total;k++){var i=e('i',k<seen?'on':'');q.append(i)}
      a.append(c,row);if(!noSq)a.append(q);return a}
    var n=0;d.groups.forEach(function(g){n++;host.append(group(g.title,n,g.items.map(function(i){return{name:i.name,url:i.url,use:i.use,lic:i.licence}})));seen+=g.items.length;
      if(n===3&&d.groups.length>4)host.append(band(['G.01–03','the base'],seen,'of '+total+' tools','Rendering, platform, simulation.','What every check stands on.',''));
      if(n===6&&d.groups.length>7)host.append(band(['Licences','two exceptions'],2,'not open source','Everything else is open source.','Two exceptions, named.','The NVIDIA driver that runs the GPU, and the Triangle mesher, which has its author’s own terms. Yale OpenHand is non-commercial and used only as a reference.',true))});
    if(d.methods&&d.methods.length){n++;host.append(group('Method',n,d.methods.map(function(i){return{name:i.name+' ('+i.authors+', '+i.year+')',use:i.use,lic:''}})))}
    if(d.pending)host.append(e('p','fig-note bo-pending',d.pending));
  }).catch(function(){host.textContent='The list did not load. Reload the page to try again.'});

  // ---------- Pl. 01 pipeline ----------
  var root=document.querySelector('[data-pipe]');if(!root)return;
  var cv=root.querySelector('canvas'),ctx=cv.getContext('2d'),lbls=root.querySelector('.pipe-lbls');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tools(n){return [].map.call(n.querySelectorAll('.bo-tools a'),function(a){return a.textContent})}
  var stages=[].map.call(document.querySelectorAll('.bo-stage'),function(s){return{name:s.getAttribute('data-stage'),tools:tools(s)}});
  var loopT=tools(document.querySelector('[data-aux=loop]')),clothT=tools(document.querySelector('[data-aux=branch]'));
  var SAGE='197,219,172',PAPER='238,242,240';
  var W,H,dpr,narrow,buses=[],cloth,edges=[],parts=[],t0=0,raf=0,visible=true,loop;
  function lab(c,t,x,y){var s=document.createElement('span');s.className=c;s.textContent=t;s.style.setProperty('--x',x+'px');s.style.setProperty('--y',y+'px');lbls.appendChild(s);return s}
  function bus(name,list,x,y0,y1,k,small){
    var b={name:name,pts:[],k:k};var n=list.length;
    list.forEach(function(t,i){var y=n===1?(y0+y1)/2:y0+(y1-y0)*i/(n-1);var p={x:x,y:y,t:t};b.pts.push(p);
      if(!narrow)p.lb=lab('p-t',t,x+12,y-5.5)});
    b.x=x;b.y0=y0;b.y1=y1;return b}
  function busH(name,list,y,x0,x1,k){var b={name:name,pts:[],k:k,h:1};var n=list.length;
    list.forEach(function(t,i){b.pts.push({x:x0+(x1-x0)*(n===1?.5:i/(n-1)),y:y,t:t})});b.y=y;b.x0=x0;b.x1=x1;return b}
  function build(){
    lbls.textContent='';buses=[];edges=[];parts=[];narrow=W<700;
    if(!narrow){
      var xs=[.07,.3,.53,.76],yc=H*.5;
      stages.forEach(function(s,k){var n=s.tools.length,half=H*.07*(n-1)/2+H*.0;var b=bus(s.name,s.tools,W*xs[k],yc-half-H*.06,yc+half+H*.06,k);buses.push(b);
        lab('p-s','0'+(k+1)+' '+s.name,W*xs[k]-4,H*.2)});
      cloth=bus('Cloth',clothT,W*.42,H*.8,H*.88,9);
      lab('p-s p-aux','Branch · Cloth',W*.42-4,H*.73);
      lab('p-s p-aux','Loop · Optimizer: '+loopT.join(', '),W*.215,H*.155);
    }else{
      var ys=[.22,.43,.64,.85];
      stages.forEach(function(s,k){var b=busH(s.name,s.tools,H*ys[k],W*.1,W*.72,k);buses.push(b);lab('p-s','0'+(k+1)+' '+s.name,W*.1-4,H*ys[k]-26)});
      cloth=busH("Cloth",clothT,H*.535,W*.8,W*.9,9);lab('p-s p-aux','Cloth',W*.77,H*.535-26);
      lab('p-s p-aux','Loop',W*.84,H*.27);
    }
    for(var k=0;k<buses.length-1;k++)buses[k].pts.forEach(function(p){buses[k+1].pts.forEach(function(q){edges.push({a:p,b:q,k:k})})});
    buses[1].pts.forEach(function(p){cloth.pts.forEach(function(q){edges.push({a:p,b:q,k:1.5,br:1})})});
    if(!reduce)for(var i=0;i<(narrow?36:80);i++)parts.push({e:edges[(Math.random()*edges.length)|0],u:Math.random(),v:.002+Math.random()*.003});
  }
  function pt(e,u){var a=e.a,b=e.b,mu=1-u,c1,c2;
    if(narrow&&!e.br){var m=(b.y-a.y)*.5;c1={x:a.x,y:a.y+m};c2={x:b.x,y:b.y-m}}else{var mx=(b.x-a.x)*.5;c1={x:a.x+mx,y:a.y};c2={x:b.x-mx,y:b.y}}
    return{x:mu*mu*mu*a.x+3*mu*mu*u*c1.x+3*mu*u*u*c2.x+u*u*u*b.x,y:mu*mu*mu*a.y+3*mu*mu*u*c1.y+3*mu*u*u*c2.y+u*u*u*b.y,c1:c1,c2:c2}}
  function size(){var r=root.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);build()}
  function clamp(x){return x<0?0:x>1?1:x}
  function draw(t){
    if(reduce)t=99;ctx.clearRect(0,0,W,H);
    // strands grow stage by stage
    edges.forEach(function(e){var g=clamp((t-.3-e.k*.6)/.8);if(g<=0)return;var c=pt(e,0);
      ctx.strokeStyle='rgba('+SAGE+','+(e.br?.12:.16)*g+')';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(e.a.x,e.a.y);
      if(g>=1)ctx.bezierCurveTo(c.c1.x,c.c1.y,c.c2.x,c.c2.y,e.b.x,e.b.y);else for(var q=1;q<=16;q++){var P=pt(e,q/16*g);ctx.lineTo(P.x,P.y)}ctx.stroke()});
    parts.forEach(function(p){if(clamp((t-.3-p.e.k*.6)/.8)<1)return;p.u+=p.v;if(p.u>1){p.u=0;p.e=edges[(Math.random()*edges.length)|0]}var P=pt(p.e,p.u);ctx.fillStyle='rgba('+SAGE+','+(.3+.5*Math.sin(Math.PI*p.u)).toFixed(3)+')';ctx.fillRect(P.x-1,P.y-1,2,2)});
    // optimizer loop: dashed, from Checks back to Design
    var lg=clamp((t-2.6)/1);if(lg>0){var a=buses[2],b=buses[0];ctx.setLineDash([3,4]);ctx.strokeStyle='rgba('+SAGE+','+(.55*lg).toFixed(3)+')';ctx.lineWidth=1;ctx.beginPath();
      if(!narrow){var ya=a.pts[0].y-14,yb=b.pts[0].y-14,top=H*.02;ctx.moveTo(a.x,ya);ctx.bezierCurveTo(a.x,top,b.x,top,b.x,yb)}
      else{var xa=a.x1+10,top2=W*.93;ctx.moveTo(xa,a.y);ctx.bezierCurveTo(top2,a.y,top2,b.y,b.x1+10,b.y)}
      ctx.stroke();ctx.setLineDash([]);
      var ex=narrow?b.x1+10:b.x,ey=narrow?b.y:b.pts[0].y-14;ctx.fillStyle='rgba('+SAGE+','+(.8*lg)+')';ctx.beginPath();
      if(narrow){ctx.moveTo(ex,ey);ctx.lineTo(ex+6,ey-4);ctx.lineTo(ex+6,ey+4)}else{ctx.moveTo(ex,ey);ctx.lineTo(ex-4,ey-6);ctx.lineTo(ex+4,ey-6)}ctx.fill()}
    // buses and tool ticks
    buses.concat([cloth]).forEach(function(b){var on=clamp((t-.1-(b.k===9?1.5:b.k)*.6)/.4);
      ctx.strokeStyle='rgba('+PAPER+','+(.18+.3*on).toFixed(3)+')';ctx.lineWidth=1;ctx.beginPath();
      if(b.h){ctx.moveTo(b.x0-8,Math.round(b.y)+.5);ctx.lineTo(b.x1+8,Math.round(b.y)+.5)}else{ctx.moveTo(Math.round(b.x)+.5,b.y0-8);ctx.lineTo(Math.round(b.x)+.5,b.y1+8)}ctx.stroke();
      b.pts.forEach(function(p){var s=7,x=Math.round(p.x-s/2)+.5,y=Math.round(p.y-s/2)+.5;ctx.fillStyle='#090c0e';ctx.fillRect(x-1,y-1,s+2,s+2);
        ctx.strokeStyle=on>0?'rgba('+SAGE+',.9)':'rgba('+PAPER+',.35)';ctx.strokeRect(x,y,s,s);if(on>0){ctx.fillStyle='rgba('+SAGE+','+on.toFixed(3)+')';ctx.fillRect(x+2,y+2,s-4,s-4)}
        if(p.lb)p.lb.classList.toggle('on',on>=1)})});
  }
  function frame(now){raf=0;if(!t0)t0=now;draw((now-t0)/1000);if(visible&&!document.hidden&&!reduce)raf=requestAnimationFrame(frame)}
  function kick(){if(!raf&&!reduce&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
  size();draw(reduce?99:0);
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){var r=root.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H){size();draw(reduce?99:(performance.now()-t0)/1000)}},120)});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible)kick();else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:.05}).observe(root);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});
  kick();
})();
