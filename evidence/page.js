/* /evidence/ Pl. 01: a sealed record being verified. Data from assets/evidence/tern-15kg-evidence.pdf:
   R1..R24, unverified R15 R19 R20 R22 R23; five input hashes; the seal. Canvas line art, DOM words.
   Pauses off screen and in hidden tabs; reduced motion gets the finished frame. */
(function(){
  var root=document.querySelector('[data-seal]');if(!root)return;
  var cv=root.querySelector('canvas'),ctx=cv.getContext('2d'),lbls=root.querySelector('.seal-lbls'),hv=root.querySelector('[data-ro=v]'),hu=root.querySelector('[data-ro=u]');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var UNV={15:1,19:1,20:1,22:1,23:1};
  var FILES=[['design.json','bb3cdb99'],['mech_report.json','a17558dd'],['tern….step','f4236ba4'],['tern….nx.json','ceecc133'],['nx_check.json','55238584']];
  var SAGE='197,219,172',PAPER='238,242,240';
  var W,H,dpr,k,narrow,rows=[],files=[],seal={},parts=[],t0=0,raf=0,visible=true,sealLb,lbAll=[];
  function el(c,t,x,y){var s=document.createElement('span');s.className=c;if(t!=null)s.textContent=t;s.style.setProperty('--x',x+'px');s.style.setProperty('--y',y+'px');lbls.appendChild(s);return s}
  function build(){
    lbls.textContent='';rows=[];files=[];parts=[];
    narrow=W<520;
    // sheet
    var sx=narrow?W*.05:W*.06,sw=narrow?W*.46:W*.42,sy=H*(narrow?.15:.12),sh=H*(narrow?.79:.8);
    seal={sheet:{x:sx,y:sy,w:sw,h:sh}};
    el('s-h',narrow?'Record':'Record · 24 req.',sx,sy-18);
    var top=sy+(narrow?18:26),step=(sh-(narrow?26:38))/24;
    for(var i=1;i<=24;i++){var y=top+(i-.5)*step;
      var r={i:i,y:y,u:!!UNV[i],x0:sx+(narrow?10:34),x1:sx+sw-(narrow?18:22),len:.35+((i*37)%50)/100,on:0};
      if(!narrow)r.lb=el('s-r'+(r.u?' u':''),'R'+i,sx+8,y-5);
      rows.push(r)}
    // seal
    seal.x=narrow?W*.78:W*.77;seal.y=narrow?H*.7:H*.66;seal.r=Math.min(W,H)*(narrow?.15:.16);
    // input files
    var fx=narrow?W*.58:W*.56,fy0=H*(narrow?.13:.13),fstep=H*(narrow?.085:.07);
    FILES.forEach(function(f,j){var o={x:fx,y:fy0+j*fstep,on:0};
      o.lb=el('s-f','',fx+12,o.y-5);var b=document.createElement('b');b.textContent=narrow?f[1]:f[0];o.lb.appendChild(b);if(!narrow)o.lb.appendChild(document.createTextNode(f[1]+'…'));
      files.push(o)});
    sealLb=el('s-seal',narrow?'66c5db2c…':'seal 66c5db2c…0367',seal.x-(narrow?44:78),seal.y+seal.r*1.42+10);
    if(!reduce)for(var p=0;p<(narrow?24:44);p++)parts.push({j:(Math.random()*6)|0,u:Math.random(),v:.002+Math.random()*.003});
  }
  function size(){var r=root.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);build()}
  function src(j){if(j<5)return{x:files[j].x,y:files[j].y};var s=seal.sheet;return{x:s.x+s.w,y:s.y+s.h*.5}}
  function curve(j,u){var a=src(j),th=Math.atan2(a.y-seal.y,a.x-seal.x),b={x:seal.x+Math.cos(th)*seal.r*1.02,y:seal.y+Math.sin(th)*seal.r*1.02},mu=1-u,
    c1x=j<5?a.x:a.x+(b.x-a.x)*.55,c1y=j<5?a.y+(b.y-a.y)*.7:a.y,c2x=j<5?b.x-(b.x-a.x)*.55:b.x-(b.x-a.x)*.15;
    return{x:mu*mu*mu*a.x+3*mu*mu*u*c1x+3*mu*u*u*c2x+u*u*u*b.x,y:mu*mu*mu*a.y+3*mu*mu*u*c1y+3*mu*u*u*b.y+u*u*u*b.y}}
  var TS=.25,TR=2.6,TF=.9,TB=.32,TSEAL=TF+5*TB+.9;
  function clamp(x){return x<0?0:x>1?1:x}
  function draw(t){
    if(reduce)t=99;
    ctx.clearRect(0,0,W,H);ctx.lineWidth=1;
    var s=seal.sheet,scan=clamp((t-TS)/TR)*1.12;
    // sheet: folded corner, header rules
    ctx.strokeStyle='rgba('+PAPER+',.32)';ctx.beginPath();ctx.moveTo(s.x+.5,s.y+.5);ctx.lineTo(s.x+s.w-14,s.y+.5);ctx.lineTo(s.x+s.w+.5,s.y+14);ctx.lineTo(s.x+s.w+.5,s.y+s.h+.5);ctx.lineTo(s.x+.5,s.y+s.h+.5);ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.moveTo(s.x+s.w-14,s.y+.5);ctx.lineTo(s.x+s.w-14,s.y+14);ctx.lineTo(s.x+s.w,s.y+14);ctx.stroke();
    var v=0,u=0;
    rows.forEach(function(r){
      var ry=(r.y-s.y)/s.h,on=clamp((scan-ry)*12);r.on=on;
      ctx.strokeStyle='rgba('+PAPER+','+(.12+.14*on).toFixed(3)+')';ctx.beginPath();ctx.moveTo(r.x0,Math.round(r.y)+.5);ctx.lineTo(r.x0+(r.x1-r.x0-16)*r.len,Math.round(r.y)+.5);ctx.stroke();
      var m=narrow?5:7,mx=Math.round(r.x1-m/2)+.5,my=Math.round(r.y-m/2)+.5;
      if(r.u){ctx.setLineDash([2,2]);ctx.strokeStyle='rgba('+PAPER+','+(.3+.3*on).toFixed(3)+')';ctx.strokeRect(mx,my,m,m);ctx.setLineDash([])}
      else{ctx.strokeStyle=on>0?'rgba('+SAGE+',.85)':'rgba('+PAPER+',.3)';ctx.strokeRect(mx,my,m,m);if(on>0){ctx.fillStyle='rgba('+SAGE+','+on.toFixed(3)+')';ctx.fillRect(mx+1.5,my+1.5,m-3,m-3)}}
      if(on>=1){if(r.u)u++;else v++}
      if(r.lb)r.lb.classList.toggle('on',on>=1);
    });
    if(scan>0&&scan<1){var yy=s.y+s.h*scan;var g=ctx.createLinearGradient(0,yy-30,0,yy);g.addColorStop(0,'rgba('+SAGE+',0)');g.addColorStop(1,'rgba('+SAGE+',.10)');ctx.fillStyle=g;ctx.fillRect(s.x+1,yy-30,s.w-1,30);ctx.strokeStyle='rgba('+SAGE+',.8)';ctx.beginPath();ctx.moveTo(s.x-6,Math.round(yy)+.5);ctx.lineTo(s.x+s.w+6,Math.round(yy)+.5);ctx.stroke()}
    // strands: each input file's hash runs into the seal as a bundle of fine strands (the record sheet last)
    var R=seal.r,cx=seal.x,cy=seal.y,B=narrow?7:11,arrived=0;
    for(var j=0;j<6;j++){var on2=clamp((t-TF-j*TB)/.75);if(j<5)files[j].on=on2;if(on2>=1&&j<5)arrived++;
      var a=src(j),th=Math.atan2(a.y-cy,a.x-cx);
      for(var bb=0;bb<B;bb++){var o=bb-(B-1)/2,ax=j<5?a.x+o*1.3:a.x,ex=cx+Math.cos(th+o*.035)*R*1.02,ey=cy+Math.sin(th+o*.035)*R*1.02,ay=j<5?a.y:a.y+o*1.3,mx=(ex-a.x)*.55;
        ctx.strokeStyle='rgba('+SAGE+','+((o===0?.16:.05)+(o===0?.5:.2)*on2).toFixed(3)+')';ctx.lineWidth=o===0?.9:.6;ctx.beginPath();ctx.moveTo(j<5?ax:a.x,j<5?a.y:ay);
        var e2=Math.max(on2,.0001);for(var q=1;q<=28;q++){var uu=q/28*e2,mu=1-uu;
          var c1x=j<5?a.x+o*1.3:a.x+mx,c1y=j<5?ay+(ey-ay)*.7:ay,c2x=j<5?ex-(ex-a.x)*.55:ex-(ex-a.x)*.15,c2y=ey;
          ctx.lineTo(mu*mu*mu*a.x+3*mu*mu*uu*c1x+3*mu*uu*uu*c2x+uu*uu*uu*ex,mu*mu*mu*ay+3*mu*mu*uu*c1y+3*mu*uu*uu*c2y+uu*uu*uu*ey)}
        ctx.stroke()}
      // the travelling head: a small square riding the bundle while it draws
      if(on2>0&&on2<1){var P=curve(j,on2);ctx.fillStyle='rgba('+SAGE+',.95)';ctx.fillRect(P.x-2,P.y-2,4,4)}
      if(j<5){var f=files[j];ctx.lineWidth=1;ctx.strokeStyle=on2>0?'rgba('+SAGE+',.85)':'rgba('+PAPER+',.35)';ctx.strokeRect(Math.round(f.x-4)+.5,Math.round(f.y-4)+.5,8,8);if(on2>0){ctx.fillStyle='rgba('+SAGE+','+on2.toFixed(3)+')';ctx.fillRect(Math.round(f.x-2),Math.round(f.y-2),4,4)}f.lb.classList.toggle('on',on2>=1)}}
    ctx.lineWidth=1;
    // particles once lit
    parts.forEach(function(p){var on3=clamp((t-TF-p.j*TB)/.75);if(on3<1)return;p.u+=p.v;if(p.u>1){p.u=0;p.j=(Math.random()*6)|0}var P=curve(p.j,p.u);ctx.fillStyle='rgba('+SAGE+','+(.3+.5*Math.sin(Math.PI*p.u)).toFixed(3)+')';ctx.fillRect(P.x-1,P.y-1,2,2)});
    // the seal: engraved rings and fine radial hatching, ghosted from the first frame; each arriving hash fills its share
    // of the 8 x 8 lattice (the real seal digits); the outer ring closes when all five are in
    var sp=clamp((t-TSEAL)/1.1),a0=-Math.PI/2,fill=Math.min(1,arrived/5+(clamp((t-TF-4*TB)/.75)>=1?0:0));
    ctx.fillStyle='#090c0e';ctx.beginPath();ctx.arc(cx,cy,R*1.32,0,7);ctx.fill();
    for(var rr=0;rr<5;rr++){ctx.strokeStyle='rgba('+PAPER+','+(rr===0?.24:.07)+')';ctx.beginPath();ctx.arc(cx,cy,R*(1-rr*.045),0,7);ctx.stroke()}
    ctx.strokeStyle='rgba('+SAGE+',.95)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(cx,cy,R,a0,a0+Math.PI*2*sp);ctx.stroke();ctx.lineWidth=1;
    ctx.strokeStyle='rgba('+SAGE+','+(.12+.4*sp).toFixed(3)+')';ctx.beginPath();ctx.arc(cx,cy,R*1.22,a0,a0+Math.PI*2*sp);ctx.stroke();
    var n=narrow?96:144;ctx.lineWidth=.6;
    for(var h=0;h<n;h++){var an=a0+h/n*Math.PI*2,lit=h/n<=sp,l=h%12===0?.2:h%3===0?.12:.07;
      ctx.strokeStyle='rgba('+SAGE+','+(lit?(h%12===0?.8:.42):.09)+')';ctx.beginPath();ctx.moveTo(cx+Math.cos(an)*R*1.02,cy+Math.sin(an)*R*1.02);ctx.lineTo(cx+Math.cos(an)*R*(1.02+l),cy+Math.sin(an)*R*(1.02+l));ctx.stroke()}
    // concentric hatching inside the rim
    for(var hr=0;hr<10;hr++){ctx.strokeStyle='rgba('+SAGE+','+(.035+.05*fill).toFixed(3)+')';ctx.beginPath();ctx.arc(cx,cy,R*(.7+hr*.026),0,7);ctx.stroke()}
    ctx.lineWidth=1;
    var hex='66c5db2c82eb1348f15a4387177af907e77d19ce3905293b53f244b92f1e0367',c=R*1.04/8;
    for(var gi=0;gi<64;gi++){var gx=gi%8,gy=(gi/8)|0,dd=parseInt(hex[gi],16)/15,own=gi%5,got=files[own]&&files[own].on>=1;
      var px=cx-c*4+gx*c,py=cy-c*4+gy*c;if(Math.hypot(px+c/2-cx,py+c/2-cy)>R*.66)continue;
      var z=Math.max(1,c*.66*dd);
      if(got){ctx.fillStyle='rgba('+SAGE+','+(.1+.6*dd).toFixed(3)+')';ctx.fillRect(px+(c-z)/2,py+(c-z)/2,z,z)}
      else{ctx.strokeStyle='rgba('+PAPER+',.08)';ctx.strokeRect(Math.round(px+c*.3)+.5,Math.round(py+c*.3)+.5,Math.max(1,Math.round(c*.4)),Math.max(1,Math.round(c*.4)))}}
    if(sp>=1){var pulse=reduce?0:((t-TSEAL-1.1)%3.2)/3.2;if(pulse>0&&pulse<1){ctx.strokeStyle='rgba('+SAGE+','+(.45*(1-pulse)).toFixed(3)+')';ctx.beginPath();ctx.arc(cx,cy,R*(1.22+pulse*.3),0,7);ctx.stroke()}}
    sealLb.classList.toggle('on',sp>=1);
    if(hv)hv.textContent=v;if(hu)hu.textContent=u;
  }
  function loop(now){raf=0;if(!t0)t0=now;draw((now-t0)/1000);if(visible&&!document.hidden&&!reduce)raf=requestAnimationFrame(loop)}
  function kick(){if(!raf&&!reduce&&visible&&!document.hidden)raf=requestAnimationFrame(loop)}
  size();draw(reduce?99:0);
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){var r=root.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H){size();draw(reduce?99:(performance.now()-t0)/1000)}},120)});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible)kick();else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:.05}).observe(root);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)kick()});
  kick();
})();
