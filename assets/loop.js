/* Home hero: the PHLASMA loop drawn live on a spur gear pair.
   01 requirement -> 02 generate -> 03 judge -> 04 optimize -> 05 calibrate.
   Fine line art on one 2D canvas; every word is HTML (the step list and the .tag labels).
   Steps auto-advance while the stage is on screen; ←/→ buttons and arrow keys step by hand.
   Reduced motion: no auto-advance, no drift; each step is drawn as a finished still. */
(function(){
  var d=document,root=d.documentElement,fig=d.querySelector('.loop');if(!fig)return;
  var cv=fig.querySelector('.loop-cv'),ctx=cv.getContext('2d');if(!ctx)return;
  var art=fig.querySelector('.loop-art'),items=[].slice.call(fig.querySelectorAll('.loop-steps li')),
      prog=fig.querySelector('.loop-prog'),tags={};
  [].forEach.call(fig.querySelectorAll('.tag'),function(t){tags[t.dataset.t]=t});
  var rmq=matchMedia('(prefers-reduced-motion: reduce)'),RM=rmq.matches;
  var SAGE='197,219,172',PAPER='238,242,240',N=items.length,DUR=6.2;

  /* ---- gear geometry (mm), 20 degree involute, addendum 1 m, dedendum 1.25 m ---- */
  function inv(a){return Math.tan(a)-a}
  function gear(z,m){
    var r=m*z/2,rb=r*Math.cos(20*Math.PI/180),ra=r+m,rf=r-1.25*m,hb=Math.PI/(2*z)+inv(20*Math.PI/180),
        p=new Path2D(),pts=[],K=7,i,k;
    var r0=Math.max(rb,rf);
    for(k=0;k<z;k++){
      var c=k*2*Math.PI/z,fl=[];
      for(i=0;i<=K;i++){var rho=r0+(ra-r0)*i/K,th=inv(Math.acos(Math.min(1,rb/rho)));fl.push([rho,hb-th])}
      if(rf<rb)fl.unshift([rf,hb]);
      for(i=0;i<fl.length;i++)pts.push([fl[i][0],c-fl[i][1]]);
      for(i=fl.length-1;i>=0;i--)pts.push([fl[i][0],c+fl[i][1]]);
      var a0=c+hb,a1=c+2*Math.PI/z-hb;for(i=1;i<3;i++)pts.push([rf,a0+(a1-a0)*i/3]);
    }
    pts.forEach(function(q,j){var x=q[0]*Math.cos(q[1]),y=q[0]*Math.sin(q[1]);j?p.lineTo(x,y):p.moveTo(x,y)});p.closePath();
    // engraving: radial hatch from the hub to the root circle, a web ring, the bore and a keyseat
    var h=new Path2D(),hub=Math.max(m*2.2,r*.26),bore=hub*.52,n=Math.max(36,Math.round(z*2.2));
    for(i=0;i<n;i++){var a=i*2*Math.PI/n;h.moveTo(hub*Math.cos(a),hub*Math.sin(a));h.lineTo(rf*.97*Math.cos(a),rf*.97*Math.sin(a))}
    var w=new Path2D();w.arc(0,0,hub,0,7);w.moveTo(rf*.97,0);w.arc(0,0,rf*.97,0,7);
    var b=new Path2D(),kw=bore*.5,kd=bore*.28,ka=Math.asin(kw/2/bore);
    b.moveTo(bore*Math.cos(ka),-kw/2);b.arc(0,0,bore,-ka,-2*Math.PI+ka,true);b.lineTo(bore+kd,kw/2);b.lineTo(bore+kd,-kw/2);b.closePath();
    var pc=new Path2D();pc.arc(0,0,r,0,7);
    var bc=new Path2D();bc.arc(0,0,rb,0,7);
    return {z:z,m:m,r:r,rb:rb,ra:ra,o:p,h:h,w:w,b:b,pc:pc,bc:bc};
  }
  /* Candidates: real, from the spur gear screen in alicanrowe/phlasma-studio (phlasma/cad/spur_gear.py at 95e0521),
     run on its test input (tests/test_verify.py): torque_nm 20, pinion_rpm 600, ratio 3, hardness_hb 300
     (Sc = 2.22 x 300 + 200 = 866 MPa), defaults: 1018 cold drawn Sy 370 MPa, design factor 3 (bending limit 123.3 MPa),
     milled. It tries modules 1 to 2, 17 to 28 pinion teeth, faces of 3 to 5 circular pitches: 66 combinations, first pass kept.
     Shown at the widest face (5 pitches):
       m 1.25 17/51 F19: pinion bending 290 MPa > 123  -> fails Lewis bending
       m 1.5  28/84 F23: bending 95 MPa ok; (Sc/sigma_c)^2 = (866/599)^2 = 2.09 < 3 -> fails Hertz contact
       m 2    20/60 F31: bending 60 MPa ok; (866/539)^2 = 2.58 < 3 -> fails Hertz contact
       m 2    22/66 F31: bending 54 MPa ok; (866/494)^2 = 3.07 >= 3, contact ratio 1.69 -> first to pass, kept; a = 88 mm */
  var C=[{m:1.25,z:17,v:-1,y:.13,why:'✕ Lewis bending'},{m:1.5,z:28,v:-1,y:.38,why:'✕ Hertz contact'},{m:2,z:20,v:-1,y:.63,why:'✕ Hertz contact'},{m:2,z:22,v:1,y:.88,keep:1,why:'✓ first to pass'}];
  C.forEach(function(c){c.g1=gear(c.z,c.m);c.g2=gear(c.z*3,c.m);c.a=c.g1.r+c.g2.r;c.app=0;c.jud=0;c.fade=0;c.ph=Math.random()*6});
  var KEEP=C[3];

  /* ---- state ---- */
  var W=0,H=0,dpr=1,step=0,t=0,ac=0,last=0,raf=0,visible=false,manual=0,hover=false,grid=null;
  var S={req:0,fan:0,zoom:0,ghost:0,back:0,spin:0,mesh:0};
  function cl(x,a,b){return x<a?a:x>b?b:x}
  function seg(x,a,b){return cl((x-a)/(b-a),0,1)}
  function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
  function lerp(a,b,k){return a+(b-a)*k}

  function size(){
    var r=art.getBoundingClientRect();W=r.width;H=r.height;dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
    // dot grid, cached
    grid=d.createElement('canvas');grid.width=cv.width;grid.height=cv.height;var g=grid.getContext('2d'),sp=24*dpr;
    g.fillStyle='rgba('+PAPER+',.13)';
    for(var y=sp*.5;y<grid.height;y+=sp)for(var x=sp*.5;x<grid.width;x+=sp)g.fillRect(Math.round(x),Math.round(y),Math.max(1,dpr),Math.max(1,dpr));
    layout();
  }
  // layout in CSS px
  var L={};
  function layout(){
    var narrow=W<560;
    L.sx=W*(narrow?.2:.17);L.sy=H*.5;
    // candidate column: one scale for all, so sizes compare honestly
    var maxA=0,maxD=0;C.forEach(function(c){maxA=Math.max(maxA,c.g1.ra*2+c.g2.ra*2);maxD=Math.max(maxD,c.g2.ra*2)});
    L.k=Math.min(H*.232/maxD,W*(narrow?.46:.36)/maxA);
    L.cx=W*(narrow?.4:.43);
    C.forEach(function(c){c.x=L.cx+c.g1.ra*L.k;c.yy=H*c.y});
    // the kept pair, close up
    var kz=Math.min(H*.8/(KEEP.g2.ra*2),W*(narrow?.88:.74)/(KEEP.g1.ra*2+KEEP.g2.ra*2+KEEP.m));
    L.kk=kz;L.kpx=W*(narrow?.5:.6)-KEEP.g2.r*kz;L.ky=H*.5;
  }

  /* ---- drawing helpers ---- */
  function strokeP(p,x,y,s,rot,lw,col){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);ctx.lineWidth=lw/s;ctx.strokeStyle=col;ctx.stroke(p);ctx.restore();
  }
  function drawGear(g,x,y,s,rot,col,a,reveal,dash){
    if(a<=0.003)return;
    ctx.save();
    if(reveal<1){ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,g.ra*s+4,rot-Math.PI/2,rot-Math.PI/2+reveal*2*Math.PI);ctx.closePath();ctx.clip()}
    if(dash){ctx.setLineDash([3,4])}
    strokeP(g.o,x,y,s,rot,.9,'rgba('+col+','+(.9*a)+')');
    if(!dash){
      strokeP(g.o,x,y,s*.992,rot,.5,'rgba('+col+','+(.28*a)+')');
      strokeP(g.h,x,y,s,rot,.5,'rgba('+col+','+(.16*a)+')');
      strokeP(g.w,x,y,s,rot,.6,'rgba('+col+','+(.38*a)+')');
      strokeP(g.b,x,y,s,rot,.8,'rgba('+col+','+(.7*a)+')');
    }
    ctx.setLineDash([2,5]);strokeP(g.pc,x,y,s,rot,.6,'rgba('+col+','+(.32*a)+')');
    ctx.restore();
  }
  function pair(c,x,y,s,phi,col,a,reveal,dash){
    // pinion at (x,y); wheel to the right at the centre distance; wheel phase leaves a gap facing the pinion's tooth at 0
    var w2=Math.PI+Math.PI/c.g2.z-phi*c.g1.z/c.g2.z;
    drawGear(c.g1,x,y,s,phi,col,a,reveal,dash);
    drawGear(c.g2,x+c.a*s,y,s,w2,col,a,reveal,dash);
  }
  function bez(p0,p1,p2,p3,u){var v=1-u;return v*v*v*p0+3*v*v*u*p1+3*v*u*u*p2+u*u*u*p3}
  // a ribbon bundle: strands twist around a cubic from (x0,y0) to (x1,y1)
  function ribbon(x0,y0,x1,y1,n,wid,col,a,grow,time,seed){
    if(a<=0.003||grow<=0)return;
    var dx=x1-x0,c1x=x0+dx*.5,c2x=x1-dx*.5,STEPS=48,end=Math.ceil(STEPS*grow);
    ctx.lineWidth=.6;
    for(var i=0;i<n;i++){
      var ph=seed+i*(Math.PI*2/n),amp=wid*(.35+.65*((i*7)%n)/n);
      ctx.beginPath();
      for(var j=0;j<=end;j++){
        var u=j/STEPS,x=bez(x0,c1x,c2x,x1,u),y=bez(y0,y0,y1,y1,u),env=Math.sin(Math.PI*u);
        y+=amp*env*Math.sin(ph+u*5.2+time*.55);x+=amp*.25*env*Math.cos(ph+u*3+time*.4);
        j?ctx.lineTo(x,y):ctx.moveTo(x,y);
      }
      ctx.strokeStyle='rgba('+col+','+(a*(i%5===0?.42:.13))+')';ctx.stroke();
    }
    // drifting square particles
    var np=Math.round(n*.55);
    for(var q=0;q<np;q++){
      var uu=((q/np)+time*.045*(1+(q%3)*.35)+seed*.1)%1;if(uu>grow)continue;
      var px=bez(x0,c1x,c2x,x1,uu),py=bez(y0,y0,y1,y1,uu),e=Math.sin(Math.PI*uu),ph2=seed+q*2.1;
      py+=wid*.8*e*Math.sin(ph2+uu*5.2+time*.55);
      var sz=q%4===0?2.4:1.4;
      ctx.fillStyle='rgba('+(q%4===0?PAPER:col)+','+(a*(q%4===0?.85:.6))+')';ctx.fillRect(px-sz/2,py-sz/2,sz,sz);
    }
  }
  function node(x,y,col,a){
    if(a<=0)return;ctx.lineWidth=1;ctx.strokeStyle='rgba('+col+','+a+')';ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.stroke();
    ctx.fillStyle='rgba('+col+','+a+')';ctx.fillRect(x-3,y-3,6,6);
  }
  function place(t,x,y,on,st){
    if(!t)return;t.style.setProperty('--x',Math.round(x)+'px');t.style.setProperty('--y',Math.round(y)+'px');
    t.classList.toggle('is-on',!!on);if(st!==undefined){if(t.dataset.st!==st)t.dataset.st=st}
  }

  /* ---- targets for each step, from time t inside the step ---- */
  function targets(){
    var T={req:1,fan:0,zoom:0,ghost:0,back:0},tt=RM?99:t;
    T.req=step===0?seg(tt,.1,1.6):1;
    T.fan=step===0?0:step===1?seg(tt,.1,1.8):1;
    C.forEach(function(c,i){
      c.tApp=step===0?0:step===1?seg(tt,.5+i*.45,1.6+i*.45):1;
      c.tJud=step<2?0:step===2?seg(tt,.6+i*.7,1.1+i*.7):1;
    });
    T.zoom=step>=3?1:0;T.ghost=step>=4?1:0;T.back=step>=4?seg(tt,.6,2.4):0;
    return T;
  }

  function frame(now){
    raf=0;
    var dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    t=Math.min(99,t+dt);
    if(manual&&now-manual>14000)manual=0;
    if(!RM&&!manual&&!hover){ac+=dt;if(ac>DUR)go(step+1,true)}
    if(prog)prog.style.setProperty('--p',RM?0:Math.min(1,ac/DUR).toFixed(3));
    var T=targets(),k=RM?1:1-Math.pow(.0016,dt);
    S.req=lerp(S.req,T.req,k);S.fan=lerp(S.fan,T.fan,k);S.zoom=lerp(S.zoom,T.zoom,RM?1:1-Math.pow(.02,dt));
    S.ghost=lerp(S.ghost,T.ghost,k);S.back=lerp(S.back,T.back,k);
    C.forEach(function(c){c.app=lerp(c.app,c.tApp,RM?1:1-Math.pow(.004,dt));c.jud=lerp(c.jud,c.tJud,k)});
    if(!RM)S.spin+=dt*(step>=3?.22:.05);
    if(step>=3&&!RM)S.mesh=(S.mesh+dt*.11)%1;
    if(RM&&step>=3){S.mesh=.999;S.spin=.4}
    draw(now/1000);
    if(visible&&!d.hidden&&!RM)kick();
  }
  function kick(){if(!raf)raf=requestAnimationFrame(frame)}

  function draw(time){
    if(RM)time=3.2;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
    if(grid)ctx.drawImage(grid,0,0);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    var z=ease(S.zoom),ghost=S.ghost,othersA=1-z;
    // requirement line: a tight bundle from the left edge into the source node
    var ia=.9*(1-z*.75);
    for(var r=0;r<3;r++){
      var iy=H*(.24+r*.26),g=seg(S.req,r*.18,.64+r*.18);
      ribbon(-8,iy,L.sx,L.sy,r===1?12:9,r===1?3:4,SAGE,ia,g,time,.3+r*2.3);
      if(r!==1){ctx.fillStyle='rgba('+SAGE+','+(ia*Math.min(1,g*3))+')';ctx.fillRect(2,iy-2,4,4)}
      place(tags['r'+r],8,iy-(r===1?24:22),g>.25&&z<.5);
    }
    node(L.sx,L.sy,SAGE,Math.min(1,S.req*1.4));
    // fan out to the candidates
    C.forEach(function(c,i){
      var rej=c.v<0?c.jud:0,col=rej>.5?PAPER:SAGE,a=(1-rej*.72)*othersA;
      if(c===KEEP)a=Math.max(a,(1-z)*1);
      ribbon(L.sx,L.sy,c.x-c.g1.ra*L.k-6,c.yy,22,7,col,a*(c.v>0?1:.85),S.fan*Math.min(1,c.app*1.6+.25),time,i*1.7);
      node(c.x-c.g1.ra*L.k-6,c.yy,col,Math.min(1,c.app*2)*a*.9);
    });
    // candidate pairs (the kept one flies to the centre in step 4)
    C.forEach(function(c,i){
      var rej=c.v<0?c.jud:0,pass=c.v>0?c.jud:0;
      var col=rej>.5?PAPER:SAGE,a=c.app*(1-rej*.68);
      var x=c.x,y=c.yy,s=L.k;
      if(c===KEEP){x=lerp(c.x,L.kpx,z);y=lerp(c.yy,L.ky,z);s=lerp(L.k,L.kk,z)}
      else a*=othersA;
      var phi=S.spin*(c===KEEP?1:.6);
      pair(c,x,y,s,phi,col,a*(c===KEEP?1-ghost*.55:1),RM?1:Math.min(1,c.app*1.02),c===KEEP&&ghost>.5);
      // judge: a scan line sweeps down each candidate as it is checked
      if(c.jud>0.02&&c.jud<.98&&step===2){
        var top=c.yy-c.g2.ra*L.k,bot=c.yy+c.g2.ra*L.k,yy=lerp(top,bot,c.jud);
        ctx.strokeStyle='rgba('+SAGE+',.8)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(c.x-c.g1.ra*L.k-14,yy);ctx.lineTo(c.x+c.a*L.k+c.g2.ra*L.k+14,yy);ctx.stroke();
      }
      // tag beside the wheel
      var tx=c.x+c.a*L.k+c.g2.ra*L.k+14,ty=c.yy-(c.jud>.5?12:6),label=c.t0||(c.t0=tags['c'+i]&&tags['c'+i].textContent);if(W<560)label=c.z+'/'+c.z*3;
      var st=c.jud>.5?(c.v<0?'fail':(step>=3&&c===KEEP?'keep':'pass')):'';
      var el=tags['c'+i];
      if(el){
        var txt=label;
        if(c.jud>.5)txt=W<560?(c.v<0?'✕ ':'✓ ')+label:label+'\n'+c.why;
        if(el.textContent!==txt)el.textContent=txt;
        var on=c.app>.6&&(c===KEEP?z<.3:z<.5);
        place(el,tx,ty,on,st);
      }
    });
    // close-up furniture: line of action, centre distance, mesh steps
    if(z>.02){
      var k=KEEP,s=L.kk,px=L.kpx,py=L.ky,pp=px+k.g1.r*s,al=z*(1-ghost*.85);
      // base circles
      ctx.save();ctx.setLineDash([1,4]);
      strokeP(k.g1.bc,px,py,s,0,.6,'rgba('+PAPER+','+(.35*al)+')');strokeP(k.g2.bc,px+k.a*s,py,s,0,.6,'rgba('+PAPER+','+(.35*al)+')');
      ctx.restore();
      // line of action at 20 degrees through the pitch point, tangent to both base circles
      var pa=20*Math.PI/180,L1=k.g1.r*Math.sin(pa)*s,L2=k.g2.r*Math.sin(pa)*s;
      var ux=Math.sin(pa),uy=Math.cos(pa);
      ctx.strokeStyle='rgba('+SAGE+','+(.75*al)+')';ctx.lineWidth=.8;ctx.beginPath();
      ctx.moveTo(pp-ux*L1,py-uy*L1);ctx.lineTo(pp+ux*L2,py+uy*L2);ctx.stroke();
      var LE=k.g2.ra*s*.92;ctx.save();ctx.setLineDash([2,4]);ctx.strokeStyle='rgba('+SAGE+','+(.45*al)+')';ctx.beginPath();
      ctx.moveTo(pp-ux*L1,py-uy*L1);ctx.lineTo(pp-ux*LE,py-uy*LE);ctx.stroke();ctx.restore();
      // centre distance dimension below
      var dy=py+k.g2.ra*s+22,x1=px,x2=px+k.a*s;
      if(dy<H-18){
        ctx.strokeStyle='rgba('+PAPER+','+(.45*al)+')';ctx.lineWidth=.7;ctx.beginPath();
        ctx.moveTo(x1,py);ctx.lineTo(x1,dy+6);ctx.moveTo(x2,py);ctx.lineTo(x2,dy+6);ctx.moveTo(x1,dy);ctx.lineTo(x2,dy);ctx.stroke();
        ctx.fillStyle='rgba('+PAPER+','+(.7*al)+')';ctx.fillRect(x1-1.5,dy-1.5,3,3);ctx.fillRect(x2-1.5,dy-1.5,3,3);
        place(tags.a,(x1+x2)/2-34,dy-18,z>.8&&ghost<.5);
      }else place(tags.a,0,0,false);
      // 40 mesh steps over one pinion pitch, as ticks on an arc at the pitch point
      var steps=40,done=Math.floor(S.mesh*steps)+1,R=k.g1.ra*s+16,span=2*Math.PI/k.g1.z*3.2;
      for(var i=0;i<steps;i++){
        var a=-span/2+span*i/(steps-1),on=i<done;
        var cx=px+Math.cos(a)*R,cy=py+Math.sin(a)*R,cx2=px+Math.cos(a)*(R+(i%10===0?9:5)),cy2=py+Math.sin(a)*(R+(i%10===0?9:5));
        ctx.strokeStyle='rgba('+(on?SAGE:PAPER)+','+((on?.9:.22)*al)+')';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx2,cy2);ctx.stroke();
      }
      var mt=tags.mesh;if(mt){var lab='mesh step '+(done<10?'0':'')+done+' / 40\none pitch, overlap none';if(mt.textContent!==lab)mt.textContent=lab;
        place(mt,16,16,z>.8&&ghost<.5)}
      if(tags.loa)place(tags.loa,pp-ux*LE-tags.loa.offsetWidth-10,py-uy*LE-6,z>.8&&ghost<.5&&W>=560);
    }else{place(tags.a,0,0,false);place(tags.mesh,0,0,false);place(tags.loa,0,0,false)}
    // calibrate: the loop closes back to the source, dashed, and stays open (nothing built yet)
    if(S.back>.01){
      var k2=KEEP,s2=L.kk,bx=L.kpx+k2.a*s2,by=L.ky+k2.g2.ra*s2+6,ex=L.sx,ey=L.sy+12,ctrlY=H-8;
      ctx.save();ctx.setLineDash([4,6]);ctx.lineDashOffset=-time*14;ctx.strokeStyle='rgba('+SAGE+','+(.7*S.back)+')';ctx.lineWidth=1;
      ctx.beginPath();var STEPS=60,end=Math.ceil(STEPS*S.back);
      for(var j=0;j<=end;j++){var u=j/STEPS,x=bez(bx,bx-(bx-ex)*.45,ex+30,ex,u),y=bez(by,ctrlY,ctrlY,ey,u);j?ctx.lineTo(x,y):ctx.moveTo(x,y)}
      ctx.stroke();ctx.restore();
      node(L.sx,L.sy,SAGE,1);
      place(tags.cal,L.sx+18,L.sy+28,S.back>.7);
    }else place(tags.cal,0,0,false);
  }

  /* ---- stepping ---- */
  function go(n,auto){
    step=(n+N)%N;t=0;ac=0;
    items.forEach(function(li,i){li.classList.toggle('is-on',i===step)});
    if(step===0&&auto){C.forEach(function(c){c.app=0;c.jud=0})}
    if(!auto)manual=performance.now();
    kick();
  }
  fig.querySelectorAll('.sq').forEach(function(b){b.addEventListener('click',function(){go(step+(+b.dataset.dir),false)})});
  fig.addEventListener('keydown',function(e){
    if(e.target.closest&&e.target.closest('a'))return;
    if(e.key==='ArrowRight'){e.preventDefault();go(step+1,false)}
    else if(e.key==='ArrowLeft'){e.preventDefault();go(step-1,false)}
  });
  // hovering the art pauses the clock; focus inside pauses it too; manual stepping pauses it until the stage is left
  art.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true});
  art.addEventListener('pointerleave',function(){hover=false});
  fig.addEventListener('focusin',function(){hover=true});
  fig.addEventListener('focusout',function(){hover=false});

  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting;if(visible){last=0;kick()}else manual=0})},{threshold:.05}).observe(art);
  }else{visible=true}
  d.addEventListener('visibilitychange',function(){if(!d.hidden&&visible){last=0;kick()}});
  if('ResizeObserver' in window)new ResizeObserver(function(){size();if(RM||!raf)draw(RM?0:performance.now()/1000);kick()}).observe(art);
  else addEventListener('resize',function(){size();kick()});
  (rmq.addEventListener?rmq.addEventListener('change',function(e){RM=e.matches;kick()}):0);
  size();
  if(RM){go(3,false)}else{kick()}
  // reduced motion: show the finished optimize frame; arrows still step through stills
})();
