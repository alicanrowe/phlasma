/* Results pages: opening-plate line art, drawn in code. Labels are HTML (see .op-lab).
   Paused offscreen and in hidden tabs, capped at 30 fps and devicePixelRatio 2; a still, finished frame for reduced motion. */
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var S='197,219,172',P='238,242,240';
var RAMP=[[0,[0,0,0]],[.12,[18,26,21]],[.3,[44,61,48]],[.5,[79,106,73]],[.7,[138,168,119]],[.85,[197,219,172]],[1,[241,247,230]]];
function ramp(b){b=Math.max(0,Math.min(1,b));for(var i=1;i<RAMP.length;i++)if(b<=RAMP[i][0]){var a=RAMP[i-1],c=RAMP[i],t=(b-a[0])/(c[0]-a[0]);return a[1].map(function(v,k){return Math.round(v+(c[1][k]-v)*t)})}return RAMP[RAMP.length-1][1]}
function ease(t){t=Math.max(0,Math.min(1,t));return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function rnd(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}

/* ---- Pl. 00 on /results/: the arm yoke as a cantilever, before and after ---- */
function yoke(c,W,H,t){
  var x0=W*.12,x1=W*.7,y0=H*.36,th=Math.max(14,H*.11),N=26,dB=H*.36,dA=dB*.067/1.07;
  var k=RM?1:ease((t-.8)/3.2),d=dB+(dA-dB)*k,shape=function(x,dd){var u=(x-x0)/(x1-x0);return dd*u*u*(3-u)/2};
  function band(dd,a,ae,step){for(var j=0;j<=N;j++){var e=j===0||j===N;c.strokeStyle='rgba('+S+','+(e?ae:a*(.6+.4*Math.abs(Math.sin(j*1.9))))+')';c.lineWidth=e?1.1:.6;c.beginPath();
    for(var x=x0;x<=x1+.5;x+=step){var y=y0-th/2+th*j/N+shape(x,dd);x===x0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}}
  // wall with hatching
  c.strokeStyle='rgba('+P+',.4)';c.lineWidth=1;c.beginPath();c.moveTo(x0,y0-H*.2);c.lineTo(x0,y0+H*.5);c.stroke();
  c.strokeStyle='rgba('+P+',.16)';c.beginPath();for(var yy=y0-H*.2;yy<y0+H*.5;yy+=7){c.moveTo(x0,yy);c.lineTo(x0-12,yy+12)}c.stroke();
  // the before shape stays as a faint, dashed bundle
  c.setLineDash([2,5]);band(dB,.07,.38,5);c.setLineDash([]);
  // fan of intermediate shapes while it settles
  if(!RM&&k<1){for(var f=1;f<6;f++){var df=dB+(d-dB)*f/6;c.strokeStyle='rgba('+S+','+(.05+.03*f)+')';c.lineWidth=.6;c.beginPath();for(var x=x0;x<=x1;x+=5){var y=y0+th/2+shape(x,df);x===x0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}}
  // the current shape as a bundle of strands
  band(d,.3,.95,3);
  c.strokeStyle='rgba('+S+',.4)';c.lineWidth=.8;c.beginPath();for(var i=1;i<16;i++){x=x0+(x1-x0)*i/16;var yc=y0+shape(x,d);c.moveTo(x,yc-th/2);c.lineTo(x,yc+th/2)}c.stroke();
  // drifting square particles along strands
  var r=rnd(7);c.fillStyle='rgba('+S+',.95)';
  for(i=0;i<110;i++){var sj=Math.floor(r()*N),sp=.015+r()*.05,u=(r()+t*sp)%1;x=x0+(x1-x0)*u;y=y0-th/2+th*sj/N+shape(x,d);var s=r()<.15?2.4:1.3;c.fillRect(x-s/2,y-s/2,s,s)}
  // load arrow at the drum end
  var top=y0-th/2+shape(x1,d);c.strokeStyle='rgba('+P+',.75)';c.lineWidth=1;c.beginPath();c.moveTo(x1,top-H*.15);c.lineTo(x1,top-6);c.moveTo(x1-4,top-11);c.lineTo(x1,top-5);c.lineTo(x1+4,top-11);c.stroke();
  // ruler: neutral line to each tip
  var xd=x1+W*.04;c.strokeStyle='rgba('+P+',.22)';c.setLineDash([1,3]);c.beginPath();c.moveTo(x0,y0);c.lineTo(xd+8,y0);c.stroke();c.setLineDash([]);
  c.strokeStyle='rgba('+S+',.5)';c.beginPath();c.moveTo(xd,y0);c.lineTo(xd,y0+dB);for(i=0;i<=20;i++){var ty=y0+dB*i/20,w=i%5?2.5:5;c.moveTo(xd-w,ty);c.lineTo(xd+w,ty)}c.stroke();
  c.fillStyle='rgba('+S+',1)';c.fillRect(xd-4,y0+d-1,8,2);
  return t>4.4;
}

/* ---- Pl. 00 on /results/stinger/: six-chisel drum indexed by a Geneva drive ----
   The drive pin turns at a steady rate; while it is in a slot the wheel (and the drum, 1:1) turns 60 degrees with the
   true Geneva motion, then locks while the stones stroke under the chisel at the bottom. Fine hatching, no fills. */
var DR={cap:null,last:-1};
function hatch(c,x0,y0,x1,y1,gap,ang){ // parallel lines over a box, caller clips
  var ca=Math.cos(ang),sa=Math.sin(ang),cx=(x0+x1)/2,cy=(y0+y1)/2,L=Math.hypot(x1-x0,y1-y0)/2+2;
  c.beginPath();for(var d=-L;d<=L;d+=gap){c.moveTo(cx-sa*d-ca*L,cy+ca*d-sa*L);c.lineTo(cx-sa*d+ca*L,cy+ca*d+sa*L)}c.stroke()}
function drum(c,W,H,t){
  var PER=3.2,TAU=Math.PI*2,narrow=W<560;
  var cx=W*.4,cy=H*.43,R=Math.min(W*.78,H)*.29;
  // drive pin: one turn per step; engaged for the 120 degrees around the line of centres (6-slot Geneva)
  var ph=RM?0:t/PER,n=Math.floor(ph),f=ph-n,phi=(f-.5)*TAU; // phi=0 mid-index
  var eng=Math.abs(phi)<=Math.PI/3,C=Math.min(R*.5,W*(narrow?.08:.1)),ga=C*.5,gb=C*Math.cos(Math.PI/6);
  var th=eng?Math.atan2(ga*Math.sin(phi),C-ga*Math.cos(phi)):(phi<0?-Math.PI/6:Math.PI/6); // -30..30 deg
  if(RM){th=Math.PI/6;n=0}
  var A=n*Math.PI/3+th+Math.PI/6; // drum angle
  var act=((6-((n+(th>=Math.PI/6-1e-6?1:0))%6))%6); // the guide at the bottom
  // drum face: turned rings and fine radial hatching
  c.lineWidth=.6;
  for(var i=0;i<22;i++){var rr=R*(.2+i*.042);c.strokeStyle='rgba('+S+','+(i%5===0?.34:.09)+')';c.beginPath();c.arc(cx,cy,rr,0,TAU);c.stroke()}
  c.strokeStyle='rgba('+S+',.07)';c.beginPath();
  for(i=0;i<180;i++){var g=A+i*TAU/180,r0=R*(i%2?.62:.5);c.moveTo(cx+Math.cos(g)*r0,cy+Math.sin(g)*r0);c.lineTo(cx+Math.cos(g)*R*1.08,cy+Math.sin(g)*R*1.08)}c.stroke();
  c.strokeStyle='rgba('+S+',.6)';c.lineWidth=1;c.beginPath();c.arc(cx,cy,R*1.08,0,TAU);c.stroke();
  // hub and bolt circle
  c.strokeStyle='rgba('+S+',.85)';c.lineWidth=1.1;c.beginPath();c.arc(cx,cy,R*.18,0,TAU);c.stroke();
  c.lineWidth=.7;for(i=0;i<6;i++){var bg=A+i*TAU/6+Math.PI/6;c.strokeStyle='rgba('+S+',.6)';c.beginPath();c.arc(cx+Math.cos(bg)*R*.3,cy+Math.sin(bg)*R*.3,R*.032,0,TAU);c.stroke()}
  c.beginPath();c.moveTo(cx-R*.07,cy);c.lineTo(cx+R*.07,cy);c.moveTo(cx,cy-R*.07);c.lineTo(cx,cy+R*.07);c.stroke();
  // six guides, each holding a chisel: clamp block and a tapered blade, hatched along its length; bevel cross-hatched
  for(i=0;i<6;i++){
    var gg=A+i*TAU/6+Math.PI/2,ca=Math.cos(gg),sa=Math.sin(gg),on=i===act;
    c.save();c.translate(cx,cy);c.rotate(gg);
    var r0=R*.42,r1=R*1.02,r2=R*1.42,w=R*.13,wt=R*.1;
    // clamp
    c.beginPath();c.rect(r0,-w*.75,r1-r0,w*1.5);c.strokeStyle='rgba('+S+','+(on?.85:.5)+')';c.lineWidth=.9;c.stroke();
    c.save();c.clip();c.lineWidth=.5;c.strokeStyle='rgba('+S+','+(on?.42:.2)+')';hatch(c,r0,-w,r1,w,2.4,Math.PI/4);c.restore();
    c.beginPath();c.arc((r0+r1)/2,0,w*.22,0,TAU);c.strokeStyle='rgba('+P+','+(on?.6:.3)+')';c.stroke();
    // blade
    c.beginPath();c.moveTo(r1-R*.1,-w*.5);c.lineTo(r2-R*.08,-wt*.5);c.lineTo(r2,wt*.5);c.lineTo(r1-R*.1,w*.5);c.closePath();
    c.strokeStyle='rgba('+(on?P:S)+','+(on?.9:.6)+')';c.lineWidth=.9;c.stroke();
    c.save();c.clip();c.lineWidth=.45;c.strokeStyle='rgba('+S+','+(on?.5:.26)+')';
    c.beginPath();for(var k=-w*.5;k<=w*.5;k+=1.8){c.moveTo(r1-R*.1,k);c.lineTo(r2,k*.8)}c.stroke();
    c.strokeStyle='rgba('+P+','+(on?.55:.22)+')';c.beginPath();for(var q=0;q<10;q++){var xq=r2-R*.08+q*R*.008;c.moveTo(xq,-wt);c.lineTo(xq,wt)}c.stroke();
    c.restore();
    c.restore();
    c.fillStyle='rgba('+S+','+(on?.95:.6)+')';c.fillRect(cx+ca*R*1.08-2,cy+sa*R*1.08-2,4,4);
  }
  // stones: three grits on a carriage under the bottom chisel; they stroke while the drum is locked
  var dwell=eng?0:1,sw=R*.46,sh=R*.2,gap=R*.05,sy=cy+R*1.47,stroke=RM?0:Math.sin((ph*TAU)*1.5)*R*.16*dwell;
  var sx=cx-1.5*sw-gap+stroke;
  c.strokeStyle='rgba('+P+',.22)';c.lineWidth=.7;c.beginPath();c.moveTo(cx-R*1.35,sy+sh+R*.08);c.lineTo(cx+R*1.35,sy+sh+R*.08);c.stroke();
  for(i=0;i<3;i++){var x0=sx+i*(sw+gap);
    c.beginPath();c.rect(x0,sy,sw,sh);c.strokeStyle='rgba('+P+',.55)';c.lineWidth=.8;c.stroke();
    c.save();c.clip();c.lineWidth=.45;c.strokeStyle='rgba('+P+','+(.1+i*.06)+')';hatch(c,x0,sy,x0+sw,sy+sh,[3.6,2.6,1.8][i],-Math.PI/4);
    if(i===1){c.strokeStyle='rgba('+P+',.08)';hatch(c,x0,sy,x0+sw,sy+sh,2.6,Math.PI/4)}c.restore();
  }
  // contact: a few sparks of slurry at the bevel while it hones
  if(dwell&&!RM){var rg=rnd(1+Math.floor(t*12));c.fillStyle='rgba('+S+',.8)';for(i=0;i<6;i++){var u=rg(),v=rg();c.fillRect(cx+(u-.5)*R*.3,sy-2-v*R*.12,1.5,1.5)}}
  // Geneva drive, up and to the right, turning with the drum (1:1)
  var gx=W*(narrow?.8:.79),gy=H*(narrow?.3:.27),gr=gb,dx=gx+C,dy=gy;
  var GA=A; // the wheel turns with the drum
  c.save();c.beginPath();c.arc(gx,gy,gr,0,TAU);c.clip();
  c.lineWidth=.45;c.strokeStyle='rgba('+S+',.3)';hatch(c,gx-gr,gy-gr,gx+gr,gy+gr,2.2,Math.PI/4);
  c.fillStyle='#090c0e';for(i=0;i<6;i++){var lg=GA+i*TAU/6+Math.PI/6;c.beginPath();c.arc(gx+Math.cos(lg)*C,gy+Math.sin(lg)*C,ga*.62,0,TAU);c.fill()}
  c.restore();
  c.lineWidth=.9;c.strokeStyle='rgba('+S+',.7)';
  for(i=0;i<6;i++){var lg2=GA+i*TAU/6+Math.PI/6,ox=gx+Math.cos(lg2)*C,oy=gy+Math.sin(lg2)*C;c.beginPath();c.arc(ox,oy,ga*.62,lg2+Math.PI-1.02,lg2+Math.PI+1.02);c.stroke()}
  for(i=0;i<6;i++){var sg=GA+i*TAU/6,ca2=Math.cos(sg),sa2=Math.sin(sg),sl=C-ga,sw2=R*.05;
    c.fillStyle='#090c0e';c.save();c.translate(gx,gy);c.rotate(sg);c.fillRect(sl,-sw2,gr-sl+2,sw2*2);c.beginPath();c.moveTo(gr+1,-sw2);c.lineTo(sl,-sw2);c.arc(sl,0,sw2,-Math.PI/2,Math.PI/2,true);c.lineTo(gr+1,sw2);c.stroke();c.restore()}
  c.beginPath();c.arc(gx,gy,R*.07,0,TAU);c.stroke();
  // drive crank and pin (pin angle phi, measured from the line of centres, pointing back at the wheel)
  var pa=Math.PI+(RM?Math.PI/3:phi),px=dx+Math.cos(pa)*ga,py=dy+Math.sin(pa)*ga;
  c.strokeStyle='rgba('+P+',.35)';c.lineWidth=.7;c.beginPath();c.arc(dx,dy,ga*1.12,0,TAU);c.stroke();
  c.strokeStyle='rgba('+P+',.12)';for(i=1;i<5;i++){c.beginPath();c.arc(dx,dy,ga*1.12*i/5,0,TAU);c.stroke()}
  c.strokeStyle='rgba('+P+',.75)';c.lineWidth=1;c.beginPath();c.moveTo(dx,dy);c.lineTo(px,py);c.stroke();
  c.fillStyle=eng?'rgba('+S+',1)':'rgba('+P+',.85)';c.fillRect(px-2.5,py-2.5,5,5);
  // drum to wheel: the 1:1 coupling as a fine belt
  c.strokeStyle='rgba('+S+',.18)';c.lineWidth=.6;c.beginPath();c.moveTo(cx+R*.18*Math.cos(-.9),cy+R*.18*Math.sin(-.9));c.lineTo(gx-R*.07,gy);c.stroke();
  // caption: which chisel is on the stones (DOM text, not canvas)
  if(!DR.cap)DR.cap=c.canvas.parentNode.querySelector('.plate-cap span:last-child');
  var shown=eng?-1:((n+(phi>0?1:0))%6+6)%6;
  if(DR.cap&&shown!==DR.last){DR.last=shown;DR.cap.textContent=shown<0?'indexing 60°':'chisel '+(shown+1)+' of 6 on the stones'}
  return RM;
}

/* ---- Pl. 00 on /results/design-from-goal/: load paths grown backwards from the load ---- */
function truss(c,W,H,t){
  var P2=function(x,y){return [W*x,H*y]},A=P2(.13,.2),B=P2(.13,.8),C=P2(.43,.38),D=P2(.43,.62),E=P2(.62,.5),L=P2(.84,.5);
  var M=[[L,A,0],[L,B,0],[E,C,1],[E,D,1],[C,B,2],[D,A,2],[L,E,.5]],g=RM?1:t/3.4;
  c.strokeStyle='rgba('+P+',.32)';c.lineWidth=1;c.beginPath();c.moveTo(A[0],A[1]-H*.08);c.lineTo(B[0],B[1]+H*.08);c.stroke();
  c.strokeStyle='rgba('+P+',.14)';c.beginPath();for(var y=A[1]-H*.08;y<B[1]+H*.08;y+=7){c.moveTo(A[0],y);c.lineTo(A[0]-10,y+10)}c.stroke();
  var r=rnd(3);
  M.forEach(function(m){var p=m[0],q=m[1],start=m[2]/3,u=Math.max(0,Math.min(1,(g-start)/.55));if(u<=0)return;u=ease(u);
    var dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,ex=p[0]+dx*u,ey=p[1]+dy*u;
    for(var k=-4;k<=4;k++){var o=k*1.9,bow=Math.sin(k*1.3)*4;c.strokeStyle='rgba('+S+','+(Math.abs(k)===4?.75:.22)+')';c.lineWidth=Math.abs(k)===4?1:.7;c.beginPath();c.moveTo(p[0]+nx*o,p[1]+ny*o);c.quadraticCurveTo((p[0]+ex)/2+nx*(o+bow),(p[1]+ey)/2+ny*(o+bow),ex+nx*o,ey+ny*o);c.stroke()}
    c.fillStyle='rgba('+S+',.95)';for(var i=0;i<10;i++){var v=((r()+(RM?0:t*(.05+r()*.05)))%1)*u,s=r()<.2?2.2:1.3,oo=(r()-.5)*15;c.fillRect(p[0]+dx*v+nx*oo-s/2,p[1]+dy*v+ny*oo-s/2,s,s)}});
  // load arrow
  c.strokeStyle='rgba('+P+',.75)';c.lineWidth=1;c.beginPath();c.moveTo(L[0],L[1]-H*.2);c.lineTo(L[0],L[1]-7);c.moveTo(L[0]-4,L[1]-12);c.lineTo(L[0],L[1]-6);c.lineTo(L[0]+4,L[1]-12);c.stroke();
  c.strokeStyle='rgba('+S+',.9)';c.strokeRect(L[0]-4,L[1]-4,8,8);
  return RM||t>12;
}

/* ---- Pl. 00 on /results/heat-maps/: one field drawn as sage contours ---- */
function field(c,W,H,t){
  var gx=Math.max(40,Math.round(W/9)),gy=Math.max(28,Math.round(H/9)),ph=RM?0:t*.25,v=new Float32Array((gx+1)*(gy+1));
  for(var j=0;j<=gy;j++)for(var i=0;i<=gx;i++){var x=i/gx,y=j/gy;
    v[j*(gx+1)+i]=.95*Math.exp(-((x-.78)*(x-.78)*7+(y-.42)*(y-.42)*11))+.42*Math.exp(-((x-.3-.03*Math.sin(ph))*(x-.3)*14+(y-.68)*(y-.68)*16))+.18*Math.sin(x*6+ph)*Math.cos(y*5-ph*.7)*.5+.1}
  var sx=W/gx,sy=H/gy;
  for(var L=1;L<=12;L++){var lv=L/13,col=ramp(.12+lv*.88),req=L===8;
    c.strokeStyle=req?'rgba('+P+',.9)':'rgba('+col.join(',')+','+(.35+lv*.6)+')';c.lineWidth=req?1.1:.8;if(req)c.setLineDash([4,4]);c.beginPath();
    for(j=0;j<gy;j++)for(i=0;i<gx;i++){var a=v[j*(gx+1)+i],b=v[j*(gx+1)+i+1],d=v[(j+1)*(gx+1)+i],e=v[(j+1)*(gx+1)+i+1],pts=[];
      if((a<lv)!==(b<lv))pts.push([i+(lv-a)/(b-a),j]);if((b<lv)!==(e<lv))pts.push([i+1,j+(lv-b)/(e-b)]);if((d<lv)!==(e<lv))pts.push([i+(lv-d)/(e-d),j+1]);if((a<lv)!==(d<lv))pts.push([i,j+(lv-a)/(d-a)]);
      for(var p=0;p+1<pts.length;p+=2){c.moveTo(pts[p][0]*sx,pts[p][1]*sy);c.lineTo(pts[p+1][0]*sx,pts[p+1][1]*sy)}}
    c.stroke();c.setLineDash([])}
  return RM;
}

var ARTS={yoke:yoke,drum:drum,truss:truss,field:field};
[].forEach.call(document.querySelectorAll('[data-art]'),function(fig){
  var cv=fig.querySelector('canvas'),fn=ARTS[fig.getAttribute('data-art')];if(!cv||!fn||!cv.getContext)return;
  var c=cv.getContext('2d'),W=0,H=0,vis=false,raf=0,last=0,t=0,done=false;
  function size(){var r=Math.min(2,devicePixelRatio||1),b=cv.getBoundingClientRect();W=b.width;H=b.height;cv.width=Math.round(W*r);cv.height=Math.round(H*r);c.setTransform(r,0,0,r,0,0)}
  function paint(){c.clearRect(0,0,W,H);done=fn(c,W,H,t)}
  function loop(now){raf=0;if(!vis||document.hidden)return;if(now-last>=32){t+=Math.min(.1,(now-(last||now))/1000);last=now;paint();if(done)return}raf=requestAnimationFrame(loop)}
  function go(){if(!raf&&vis&&!document.hidden&&!RM&&!done){last=0;raf=requestAnimationFrame(loop)}}
  size();paint();fig.classList.add('is-on');
  if(RM)done=true;
  if('ResizeObserver' in window)new ResizeObserver(function(){size();paint()}).observe(cv);
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;go()}).observe(fig);else{vis=true;go()}
  document.addEventListener('visibilitychange',go);
});
})();

/* Folded "Earlier research" groups: a link or hash to anything inside opens the group first */
(function(){
  function open(){var h=decodeURIComponent(location.hash.slice(1));if(!h)return;var t=document.getElementById(h);if(!t)return;
    var dd=t.closest&&t.closest('details');if(dd&&!dd.open){dd.open=true;requestAnimationFrame(function(){t.scrollIntoView({block:'start'})})}}
  open();addEventListener('hashchange',open);
})();
