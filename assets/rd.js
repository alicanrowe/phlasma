/* Pl. 02, the scroll-drawn screen: one request read into four numbers, 66 candidate strands fanned out, judged in
   order by the named checks, rejects stopped at an engraved cross, the one kept pair resolved into its gear mesh.
   Data: the spur gear screen on its test input (same record as assets/engrave.js): 20 N·m, 600 rpm, ratio 3, HB 300;
   66 module, tooth and face candidates, smallest module first; 17/51 m 1.25 bending 290 MPa > 123; 28/84 m 1.5 Hertz
   2.09 < 3; 20/60 m 2 Hertz 2.58 < 3; 22/66 m 2 Hertz 3.07, contact ratio 1.69, first to pass, kept, a = 88 mm; meshed
   over one pitch in 40 steps. Strand placement and which unnamed strand stops at which check are schematic.
   Wide screens: the stage pins and scroll scrubs it. Phones: no pin, the same story scrubs as the plate crosses the
   screen. Reduced motion: the finished frame. Art is textless; every word is DOM. Draws only while on screen. */
(function(){
  var d=document,rd=d.querySelector('.rd');if(!rd)return;
  var cv=rd.querySelector('.rd-cv'),ctx=cv.getContext('2d');if(!ctx)return;
  var plate=rd.querySelector('.rd-plate'),stage=rd.querySelector('.rd-stage');
  var q=function(s){return [].slice.call(rd.querySelectorAll(s))};
  var toks=q('.rd-t'),chips=q('.rd-chip'),gl=q('.rd-g'),xl=q('.rd-x'),keepL=rd.querySelector('.rd-keep'),meshL=rd.querySelector('.rd-mesh'),dimL=rd.querySelector('.rd-dim'),
      n66=rd.querySelector('.rd-n66'),stepsL=q('.rd-steps li'),cap=rd.querySelector('.rd-cap'),
      rejL=rd.querySelector('.rd-rej'),keptL=rd.querySelector('.rd-kept');
  var pinMq=matchMedia('(min-width:900px) and (min-height:560px)'),rm=matchMedia('(prefers-reduced-motion: reduce)');
  var N=66,KEEP=65,NAMED={0:0,23:1,50:2};          // screening order index -> named reject label
  var CAP=['A language model reads the request into four numbers. It judges nothing.',
           '66 module, tooth and face candidates are generated from those numbers, smallest module first.',
           'Named checks judge each in turn. A candidate stops at the first check it fails.',
           '22 / 66, module 2, is the first to pass and is kept. The record is written as it runs.'];
  function cl(x,a,b){return x<a?a:x>b?b:x}
  function seg(p,a,b){return cl((p-a)/(b-a),0,1)}
  function eo(t){return 1-Math.pow(1-t,3)}                       // ease out cubic
  function eio(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}    // ease in-out cubic
  function sm(t){t=cl(t,0,1);return t*t*(3-2*t)}
  function lerp(a,b,k){return a+(b-a)*k}

  /* ---------- strands: screening order i -> lane v; rejects close in from both edges, the kept pair is the axis ---------- */
  var S=[];
  for(var i=0;i<N;i++){
    var v;if(i===KEEP)v=.5;else{var j=Math.floor(i/2),side=i%2?1:-1;v=.5+side*.43*(1-j/33.5)}
    S.push({i:i,v:v,g:i===KEEP?3:(i<22?0:1)});
  }
  // judged at t: deliberate at first, quick through the middle, the last few slow again
  S.forEach(function(s){var x=s.i/KEEP;s.t=.39+.33*(x<.5?.5*Math.pow(2*x,1.35):1-.5*Math.pow(2-2*x,1.35))});
  var rank=S.slice().sort(function(a,b){return Math.abs(a.v-.5)-Math.abs(b.v-.5)});rank.forEach(function(s,k){s.r=k/(N-1)});

  /* ---------- involute gears, the kept pair: z 22 and 66, module 2, 20 degree pressure angle (mm) ---------- */
  var PI=Math.PI,TAU=2*PI,PA=20*PI/180,inv=function(a){return Math.tan(a)-a};
  function geo(z,m){var rp=m*z/2;return{z:z,rp:rp,rb:rp*Math.cos(PA),ra:rp+m,rf:rp-1.25*m,half:PI/(2*z)+inv(PA),pa:TAU/z}}
  function beta(g,r){return g.half-inv(Math.acos(g.rb/Math.max(r,g.rb)))}
  function outline(g){var p=new Path2D(),len=0,lx=null,ly=0,r0=Math.max(g.rb,g.rf),Nn=6;
    function put(r,a){var x=r*Math.cos(a),y=r*Math.sin(a);if(lx===null)p.moveTo(x,y);else{p.lineTo(x,y);len+=Math.hypot(x-lx,y-ly)}lx=x;ly=y}
    for(var i=0;i<g.z;i++){var c=i*g.pa,bR=beta(g,r0),bT=beta(g,g.ra),k;
      for(k=0;k<=2;k++)put(g.rf,c-g.pa/2+(g.pa/2-bR)*k/2);if(g.rf<g.rb)put(g.rf,c-bR);
      for(k=0;k<=Nn;k++){var r=r0+(g.ra-r0)*k/Nn;put(r,c-beta(g,r))}
      put(g.ra,c);
      for(k=Nn;k>=0;k--){r=r0+(g.ra-r0)*k/Nn;put(r,c+beta(g,r))}
      if(g.rf<g.rb)put(g.rf,c+bR);for(k=1;k<=2;k++)put(g.rf,c+bR+(g.pa/2-bR)*k/2)}
    p.closePath();return{p:p,len:len}}
  var G1=geo(22,2),G2=geo(66,2),O1=outline(G1),O2=outline(G2),A=88;

  /* ---------- layout ---------- */
  var W=0,H=0,dpr=1,vert=false,L={},tokPos=[],chipSz=[];
  // u runs along the flow (left to right wide, top to bottom on phones), v across it
  function P(u,v){return vert?[L.lx+v*L.lw,L.y0+u*L.h]:[L.x0+u*L.w,L.y0+v*L.h]}
  function layout(){
    var r=plate.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;
    cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
    vert=W<640;
    if(vert){L={x0:14,y0:14,w:W-28,h:900,chip:.03,node:.11,fan:.19,gate:[.235,.38,.585],end:.66};L.gut=Math.round(Math.min(168,L.w*.44));L.lx=L.x0+L.gut;L.lw=L.w-L.gut}
    else{L={x0:28,y0:W<1100?70:54,w:W-56,h:H-84,chip:.045,node:.12,fan:.215,gate:[.31,.42,.53],end:.565}}
    // gear pair: line of centres runs across the flow; scale fits the space after the last check
    var R2=G2.ra,pairMM=G1.ra+A+G2.ra,s0,e=P(L.end,.5);
    if(vert){var laneX=L.lx+L.lw/2;s0=Math.min((L.x0+L.w-laneX-4)/(G1.rp+G1.ra),(laneX-L.x0-4)/(G2.rp+G2.ra),1.5);L.s=s0;
      // phones: the pitch point sits straight under the kept lane, pinion right and wheel left, under the last word;
      // the plate is then cut to fit, so there is no empty band at its foot
      var kEnd=stack(),ppx=laneX,ppy=Math.max(kEnd+18,P(L.end,.5)[1])+R2*s0+12,need=Math.ceil(ppy+R2*s0+14+64);
      if(Math.abs(need-H)>1){plate.style.height=need+'px';H=need;cv.height=Math.max(1,Math.round(H*dpr))}L.pp=[ppx,ppy];L.c1=[ppx+G1.rp*s0,ppy];L.c2=[ppx-G2.rp*s0,ppy];
      L.ap=[ppx,ppy-R2*s0-12]}
    else{var right=L.x0+L.w-100,avail=right-Math.max(e[0]+110,P(L.gate[2]+.012,.5)[0]+keepL.offsetWidth+28);s0=Math.min(L.h*.94/pairMM,avail/(2*R2),2.6);L.s=s0;
      var cx=right-R2*s0,top=L.y0+L.h/2-pairMM*s0/2,ppy2=top+(G1.ra+G1.rp)*s0;L.pp=[cx,ppy2];L.c1=[cx,ppy2-G1.rp*s0];L.c2=[cx,ppy2+G2.rp*s0];
      L.ap=[cx-R2*s0-14,ppy2]}
    L.rot=vert?0:PI/2;
    // where each request token sits, in plate px (the chips start there)
    var pr=plate.getBoundingClientRect();
    tokPos=toks.map(function(t){var b=t.getBoundingClientRect();return[b.left-pr.left+b.width/2,b.top-pr.top+b.height/2]});
    chipSz=chips.map(function(c){return[c.offsetWidth,c.offsetHeight]});
    drawn=-1;
  }
  function stack(){
    var gw=L.gut-14,cur=0;
    gl.forEach(function(e,g){if(e._mw!==gw){e._mw=gw;e.style.maxWidth=gw+'px';e.style.whiteSpace='normal';e.style.textAlign='left'}
      var y0=Math.max(P(L.gate[g],.03)[1]-9,cur);e._y=y0;cur=y0+e.offsetHeight+10;
      for(var ix in NAMED)if(S[ix].g===g){var ex=xl[NAMED[ix]];if(ex._mw!==gw){ex._mw=gw;ex.style.maxWidth=gw+'px';ex.style.whiteSpace='normal'}ex._y=cur;cur+=ex.offsetHeight+8}
      L['gy'+g]=cur});
    if(keepL._mw!==gw){keepL._mw=gw;keepL.style.maxWidth=gw+'px';keepL.style.whiteSpace='normal'}
    keepL._y=L.gy2;return L.gy2+keepL.offsetHeight;
  }
  function chipSlot(k){if(vert)return[L.x0+L.w*(.125+.25*k),L.y0+L.chip*L.h];return P(L.chip,.2+.2*k)}
  function chipOut(k){var c=chipSlot(k),z=chipSz[k]||[80,30];return vert?[c[0],c[1]+z[1]/2+6]:[c[0]+z[0]/2+8,c[1]]}

  /* ---------- strand geometry: a cubic from the node into its lane, then straight along the lane ---------- */
  function bez(a,b,c,e,t){var m=1-t;return m*m*m*a+3*m*m*t*b+3*m*t*t*c+t*t*t*e}
  function lanePt(s,u){return P(u,s.v)}
  function strandPath(s,u1){ // path from node to u1 (u1 may be inside the curve)
    var uN=L.node,uF=L.fan,steps=22,pts=[],cu1=lerp(uN,uF,.55),cu2=lerp(uN,uF,.45);
    for(var k=0;k<=steps;k++){var t=k/steps,u=bez(uN,cu1,cu2,uF,t),v=bez(.5,.5,s.v,s.v,t);if(u>u1){pts.push(P(u1,lerp(.5,s.v,sm((u1-uN)/(uF-uN)))));return pts}pts.push(P(u,v))}
    pts.push(P(u1,s.v));return pts;
  }
  function stroke(pts){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(var k=1;k<pts.length;k++)ctx.lineTo(pts[k][0],pts[k][1]);ctx.stroke()}
  function cross(x,y,r,a){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.moveTo(-r,-r);ctx.lineTo(r,r);ctx.moveTo(r,-r);ctx.lineTo(-r,r);ctx.stroke();ctx.restore()}

  var PAPER='238,242,240',ACC=getComputedStyle(d.documentElement).getPropertyValue('--accent').trim()||'#c5dbac';
  function rgba(a){return 'rgba('+PAPER+','+a.toFixed(3)+')'}

  /* ---------- the frame ---------- */
  var tp=0,sp=-1,drawn=-1,raf=0,vis=false,on=false,ui={};
  function draw(p){
    p=.2+.8*p;                                                    // the stage opens already reading: no empty first frames
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.lineCap='round';ctx.lineJoin='round';
    var hl=1/dpr*(dpr>1?1.5:1);                                   // the hairline: one device pixel and a half
    // the drawn underlay: every strand to where it will stop, the three gate columns and the kept pair's outline are
    // on the plate from the first frame, so the stage reads at any scroll depth; the live drawing then inks over it
    var gh=1-.55*sm(seg(p,.3,.6)),gk=1-sm(seg(p,.82,.95));
    ctx.lineWidth=hl;ctx.strokeStyle=rgba(.16*gh);
    for(var gg=0;gg<N;gg++){var sg=S[gg];stroke(strandPath(sg,sg.i===KEEP?L.end:L.gate[sg.g]))}
    ctx.strokeStyle=rgba(.36*gh);ctx.beginPath();for(var g9=0;g9<3;g9++){var ga=P(L.gate[g9],.03),gb=P(L.gate[g9],.97);ctx.moveTo(ga[0],ga[1]);ctx.lineTo(gb[0],gb[1])}ctx.stroke();
    if(gk>0){ctx.save();ctx.setLineDash([2,4]);ctx.strokeStyle=rgba(.3*gk);ctx.beginPath();ctx.arc(L.c1[0],L.c1[1],G1.rp*L.s,0,TAU);ctx.stroke();ctx.beginPath();ctx.arc(L.c2[0],L.c2[1],G2.rp*L.s,0,TAU);ctx.stroke();ctx.restore();
      ctx.strokeStyle=rgba(.62*gk);[[L.c1,O1,0],[L.c2,O2,G2.pa/2]].forEach(function(o){ctx.save();ctx.translate(o[0][0],o[0][1]);ctx.rotate(L.rot+o[2]);ctx.scale(L.s,L.s);ctx.lineWidth=Math.max(hl,1)/L.s;ctx.stroke(o[1].p);ctx.restore();
        ctx.beginPath();ctx.moveTo(o[0][0]-4,o[0][1]);ctx.lineTo(o[0][0]+4,o[0][1]);ctx.moveTo(o[0][0],o[0][1]-4);ctx.lineTo(o[0][0],o[0][1]+4);ctx.stroke()})}
    // 01 read: chips fly from their words to their slots, leaders run to the node
    var lead=eio(seg(p,.13,.21)),node=eo(seg(p,.17,.23));
    var NODE=P(L.node,.5);
    for(var k=0;k<4;k++){
      if(lead<=0)break;var a=chipOut(k),b=NODE;
      ctx.strokeStyle=rgba(.5);ctx.lineWidth=hl;
      // an engraved elbow: out from the chip, then into the node
      var pl=vert?(function(){var by=lerp(a[1],b[1],.45);return[a,[a[0],by],[b[0],by],b]})():[a,[lerp(a[0],b[0],.55),a[1]],b];
      var tot=0,ls=[];for(var q1=1;q1<pl.length;q1++){ls.push(Math.hypot(pl[q1][0]-pl[q1-1][0],pl[q1][1]-pl[q1-1][1]));tot+=ls[q1-1]}
      var Ld=tot*lead;ctx.beginPath();ctx.moveTo(a[0],a[1]);
      for(var q2=1;q2<pl.length&&Ld>0;q2++){var f=Math.min(1,Ld/Math.max(ls[q2-1],1e-6));ctx.lineTo(lerp(pl[q2-1][0],pl[q2][0],f),lerp(pl[q2-1][1],pl[q2][1],f));Ld-=ls[q2-1]}
      ctx.stroke();
    }
    if(node>0){ctx.strokeStyle=rgba(.9);ctx.lineWidth=hl;ctx.beginPath();ctx.arc(NODE[0],NODE[1],6*node,0,TAU*node);ctx.stroke();
      ctx.fillStyle=rgba(.9);ctx.beginPath();ctx.arc(NODE[0],NODE[1],1.6*node,0,TAU);ctx.fill();
      var ring=seg(p,.2,.3);if(ring>0&&ring<1){ctx.strokeStyle=rgba(.35*(1-ring));ctx.beginPath();ctx.arc(NODE[0],NODE[1],6+26*eo(ring),0,TAU);ctx.stroke()}}
    // check gates: double engraved rules with a tick per lane
    for(var g=0;g<3;g++){
      var gp=eio(seg(p,.27+g*.025,.37+g*.025));if(gp<=0)continue;var u=L.gate[g];
      var g0=P(u,.03),g1=P(u,lerp(.03,.97,gp));
      ctx.strokeStyle=rgba(.42);ctx.lineWidth=hl;ctx.beginPath();ctx.moveTo(g0[0],g0[1]);ctx.lineTo(g1[0],g1[1]);ctx.stroke();
      var o=vert?[0,3]:[3,0];ctx.strokeStyle=rgba(.14);ctx.beginPath();ctx.moveTo(g0[0]+o[0],g0[1]+o[1]);ctx.lineTo(g1[0]+o[0],g1[1]+o[1]);ctx.stroke();
      ctx.strokeStyle=rgba(.22);ctx.beginPath();
      for(var n=0;n<N;n++){if(S[n].v>lerp(.03,.97,gp))continue;var t0=P(u,S[n].v),tk=vert?[0,-3]:[-3,0];ctx.moveTo(t0[0],t0[1]);ctx.lineTo(t0[0]+tk[0],t0[1]+tk[1])}
      ctx.stroke();
    }
    // 02 generate, 03 judge
    var rej=0,uPre=L.gate[0]-.018;
    for(var n2=0;n2<N;n2++){
      var s=S[n2],grow=eio(seg(p,.2+s.r*.07,.31+s.r*.07));if(grow<=0)continue;
      var uHead=lerp(L.node,uPre,grow),judged=seg(p,s.t,s.t+.03),alpha=.34;
      if(s.i!==KEEP){
        var uStop=L.gate[s.g],uNow=lerp(uPre,uStop,eo(judged));if(judged>0)uHead=uNow;
        var hit=judged>=1,fade=seg(p,s.t+.03,s.t+.08);
        alpha=hit?lerp(.62,.17,sm(fade)):(judged>0?.62:.34);
        if(NAMED[s.i]!==undefined&&hit)alpha=lerp(.62,.3,sm(fade));
        ctx.strokeStyle=rgba(alpha);ctx.lineWidth=hl;stroke(strandPath(s,uHead));
        if(hit){rej++;var st=seg(p,s.t+.03,s.t+.045),xp=lanePt(s,uStop),off=vert?[0,-4]:[-4,0];
          var sc=1+.9*Math.pow(1-st,3);ctx.strokeStyle=rgba(lerp(.95,NAMED[s.i]!==undefined?.85:.5,sm(fade)));ctx.lineWidth=hl*(NAMED[s.i]!==undefined?1.2:1);
          cross(xp[0]+off[0],xp[1]+off[1],2.6*sc,0)}
      }else{
        // the kept strand: through every gate, then a last eased bend into the pitch point
        var run=seg(p,s.t,.86),u2=lerp(uPre,L.end,eio(run));
        ctx.strokeStyle=judged>0?ACC:rgba(.34);ctx.lineWidth=judged>0?hl*1.6:hl;
        var pts=strandPath(s,run>0?u2:uHead);
        if(run>0&&u2>=L.end-.0005){var bend=eio(seg(p,.84,.9)),e0=P(L.end,.5),ap=L.ap,steps=24,tot=1+Math.hypot(L.pp[0]-ap[0],L.pp[1]-ap[1])/Math.max(1,Math.hypot(ap[0]-e0[0],ap[1]-e0[1]));
          // an S into the approach point, then along the common tangent into the pitch point
          var kS=Math.min(1,bend*tot);
          for(var b2=1;b2<=steps;b2++){var t=b2/steps*kS,x,y;
            if(vert){x=bez(e0[0],e0[0],ap[0],ap[0],t);y=bez(e0[1],lerp(e0[1],ap[1],.5),lerp(e0[1],ap[1],.5),ap[1],t)}
            else{x=bez(e0[0],lerp(e0[0],ap[0],.5),lerp(e0[0],ap[0],.5),ap[0],t);y=bez(e0[1],e0[1],ap[1],ap[1],t)}pts.push([x,y])}
          if(bend*tot>1){var f2=Math.min(1,(bend*tot-1)/(tot-1));pts.push([lerp(ap[0],L.pp[0],f2),lerp(ap[1],L.pp[1],f2)])}}
        stroke(pts);
        // a pass notch at each gate as the head crosses it
        for(var g2=0;g2<3;g2++)if(u2>=L.gate[g2]&&run>0){var gp2=P(L.gate[g2],.5),ns=eo(seg(u2,L.gate[g2],L.gate[g2]+.04));
          ctx.fillStyle=ACC;var sz=3.2*ns;ctx.fillRect(gp2[0]-sz,gp2[1]-sz,sz*2,sz*2)}
      }
    }
    ui.rej=rej;
    // 04 keep: the kept pair drawn as its real involute outlines, meshed over one pitch in 40 steps
    var gd=eio(seg(p,.82,.95));
    if(gd>0){
      var mesh=Math.floor(seg(p,.9,1)*40)/40,r1=-mesh*G1.pa,r2=G2.pa/2+mesh*G1.pa*22/66;
      // the pitch circles and the line of centres, faint, under the teeth
      ctx.save();ctx.strokeStyle=rgba(.2*gd);ctx.lineWidth=hl;ctx.setLineDash([2,4]);
      ctx.beginPath();ctx.arc(L.c1[0],L.c1[1],G1.rp*L.s,0,TAU);ctx.stroke();ctx.beginPath();ctx.arc(L.c2[0],L.c2[1],G2.rp*L.s,0,TAU);ctx.stroke();
      ctx.setLineDash([]);ctx.strokeStyle=rgba(.3*gd);ctx.beginPath();ctx.moveTo(L.c1[0],L.c1[1]);ctx.lineTo(L.c2[0],L.c2[1]);ctx.stroke();ctx.restore();
      [[L.c1,O1,r1,G1],[L.c2,O2,r2,G2]].forEach(function(o,k3){
        ctx.save();ctx.translate(o[0][0],o[0][1]);ctx.rotate(L.rot+o[2]);ctx.scale(L.s,L.s);
        ctx.lineWidth=hl/L.s*(k3?1:1.2);ctx.strokeStyle=k3?rgba(.78):rgba(.95);
        ctx.setLineDash([o[1].len*gd,o[1].len]);ctx.stroke(o[1].p);ctx.restore();
        // centre cross
        ctx.strokeStyle=rgba(.6*gd);ctx.lineWidth=hl;ctx.beginPath();ctx.moveTo(o[0][0]-5,o[0][1]);ctx.lineTo(o[0][0]+5,o[0][1]);ctx.moveTo(o[0][0],o[0][1]-5);ctx.lineTo(o[0][0],o[0][1]+5);ctx.stroke();
      });
      // the pitch point, where the kept strand lands
      var pp=eo(seg(p,.88,.93));if(pp>0){ctx.fillStyle=ACC;ctx.beginPath();ctx.arc(L.pp[0],L.pp[1],3*pp,0,TAU);ctx.fill();
        ctx.strokeStyle=ACC;ctx.lineWidth=hl;ctx.beginPath();ctx.arc(L.pp[0],L.pp[1],3+7*pp,0,TAU);ctx.globalAlpha=.6;ctx.stroke();ctx.globalAlpha=1}
      // centre-distance dimension, beside the pair, with engraved end ticks
      var dd=seg(p,.9,.97);if(dd>0){var nrm=vert?[0,1]:[1,0],off2=G2.ra*L.s+14;
        var a1=[L.c1[0]+nrm[0]*off2,L.c1[1]+nrm[1]*off2],a2=[L.c2[0]+nrm[0]*off2,L.c2[1]+nrm[1]*off2];
        if(!vert){off2=G2.ra*L.s+22;a1=[L.c1[0]+off2,L.c1[1]];a2=[L.c2[0]+off2,L.c2[1]]}
        ctx.strokeStyle=rgba(.5*dd);ctx.lineWidth=hl;ctx.beginPath();ctx.moveTo(a1[0],a1[1]);ctx.lineTo(lerp(a1[0],a2[0],eo(dd)),lerp(a1[1],a2[1],eo(dd)));
        var tk2=vert?[0,4]:[4,0];ctx.moveTo(a1[0]-tk2[0],a1[1]-tk2[1]);ctx.lineTo(a1[0]+tk2[0],a1[1]+tk2[1]);
        if(dd>=1){ctx.moveTo(a2[0]-tk2[0],a2[1]-tk2[1]);ctx.lineTo(a2[0]+tk2[0],a2[1]+tk2[1])}ctx.stroke();L.dimA=a1;L.dimB=a2}
    }
    place(p);
  }

  /* ---------- the DOM words, placed from the same coordinates ---------- */
  function tf(el,x,y,o){el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';el.style.opacity=o.toFixed(3)}
  function place(p){
    // tokens light as they are read; chips lift out of them
    toks.forEach(function(t,k){t.classList.toggle('is-on',p>=.02+.025*k)});
    chips.forEach(function(c,k){var f=eio(seg(p,.035+.025*k,.12+.025*k)),a=tokPos[k]||chipSlot(k),b=chipSlot(k),z=chipSz[k]||[0,0];
      tf(c,lerp(a[0],b[0],f)-z[0]/2,lerp(a[1],b[1],f)-z[1]/2,sm(seg(p,.03+.025*k,.06+.025*k)))});
    var n6=P(L.fan,S[0].v);if(vert)tf(n66,L.x0,P((L.node+L.fan)/2,0)[1]-n66.offsetHeight/2,1);else tf(n66,n6[0]-n66.offsetWidth-14,n6[1]-n66.offsetHeight/2-14,1);
    var gw=vert?L.gut-14:Math.round((L.gate[1]-L.gate[0])*L.w)-10;
    // phones: every word sits in the left gutter, level with its gate, never over a strand
    var gy=[0,0,0],cur=0;
    gl.forEach(function(e,g){if(e._mw!==gw){e._mw=gw;e.style.maxWidth=gw+'px';e.style.whiteSpace=(vert||gw<130)?'normal':'nowrap';e.style.textAlign=vert?'left':''}var q2=P(L.gate[g],.03);
      if(vert){var y0=Math.max(q2[1]-9,cur);tf(e,L.x0,y0,1);cur=y0+e.offsetHeight+10;
        for(var ix2 in NAMED)if(S[ix2].g===g){var ex=xl[NAMED[ix2]];if(ex._mw!==gw){ex._mw=gw;ex.style.maxWidth=gw+'px';ex.style.whiteSpace='normal'}ex._y=cur;cur+=ex.offsetHeight+8}gy[g]=cur}else tf(e,q2[0]-e.offsetWidth/2,q2[1]-e.offsetHeight-12,1)});
    for(var ix in NAMED){var s=S[ix],e=xl[NAMED[ix]],o=sm(seg(p,s.t+.035,s.t+.06)),xp=P(L.gate[s.g],s.v);
      if(vert)tf(e,L.x0,e._y,o)
      else tf(e,xp[0]+12,xp[1]-e.offsetHeight/2,o)}
    var ks=S[KEEP],kp=P(L.gate[2]+.012,.5);
    if(vert){if(keepL._mw!==gw){keepL._mw=gw;keepL.style.maxWidth=gw+'px';keepL.style.whiteSpace='normal'}tf(keepL,L.x0,gy[2],sm(seg(p,.8,.85)));L.kEnd=gy[2]+keepL.offsetHeight+12}else tf(keepL,kp[0]+6,kp[1]+30,sm(seg(p,.8,.85)));
    var dv=sm(seg(p,.93,.98));
    if(L.dimA){var mx=(L.dimA[0]+L.dimB[0])/2,my=(L.dimA[1]+L.dimB[1])/2;
      if(vert)tf(dimL,mx-dimL.offsetWidth/2,my+8,dv);else tf(dimL,mx+10,my-dimL.offsetHeight/2,dv)}else dimL.style.opacity=0;
    var mo=sm(seg(p,.95,1));
    if(vert){if(L.dimA)tf(meshL,(L.dimA[0]+L.dimB[0])/2-meshL.offsetWidth/2,(L.dimA[1]+L.dimB[1])/2+8+dimL.offsetHeight+2,mo)}else if(L.dimA)tf(meshL,(L.dimA[0]+L.dimB[0])/2+10,(L.dimA[1]+L.dimB[1])/2+dimL.offsetHeight/2+10,mo);
    keepL.classList.toggle('is-kept',p>=.9);
    // the foot: step, caption, the running count
    var st=p<.26?0:p<.38?1:p<.8?2:3;
    if(ui.st!==st){ui.st=st;stepsL.forEach(function(li,k){li.classList.toggle('is-on',k===st);li.classList.toggle('is-done',k<st)});cap.textContent=CAP[st]}
    if(ui.r!==ui.rej){ui.r=ui.rej;rejL.textContent=ui.rej}
    var kept=p>=.86?1:0;if(ui.k!==kept){ui.k=kept;keptL.textContent=kept;keptL.parentNode.classList.toggle('is-kept',!!kept)}
  }

  /* ---------- scroll: progress through the pinned run (wide) or across the screen (phones) ---------- */
  function measure(){
    var r=rd.getBoundingClientRect(),vh=innerHeight;
    if(pinned()){var travel=rd.offsetHeight-stage.offsetHeight;tp=travel>0?cl(-r.top/travel,0,1):1}
    else{var pr=plate.getBoundingClientRect(),bar=parseFloat(getComputedStyle(d.documentElement).getPropertyValue('--bar-h'))||56,
      a=vh*.9,b=vh*.62-pr.height+300;tp=cl((a-pr.top)/Math.max(1,a-b),0,1)}
  }
  function pinned(){return pinMq.matches&&!rm.matches}
  function frame(){raf=0;if(!vis)return;if(sp<0)sp=tp;else sp+=(tp-sp)*.16;if(Math.abs(tp-sp)<.0005)sp=tp;if(sp!==drawn){draw(sp);drawn=sp}if(sp!==tp)kick()}
  function kick(){if(!raf&&vis)raf=requestAnimationFrame(frame)}
  function onScroll(){if(!vis||rm.matches)return;measure();kick()}
  function still(){layout();sp=tp=1;draw(1);drawn=1}
  function onResize(){layout();if(rm.matches){draw(1);return}measure();sp=tp;draw(sp);drawn=sp}
  d.documentElement.classList.add('rd-on');
  layout();
  if(rm.matches){still()}else{measure();sp=tp;draw(sp);drawn=sp}
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis){onScroll()}},{rootMargin:'120px 0px'}).observe(rd)}else vis=true;
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onResize);
  (rm.addEventListener?rm.addEventListener('change',onResize):rm.addListener(onResize));
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){onResize()});
})();
