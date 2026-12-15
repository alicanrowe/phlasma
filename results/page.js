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

/* ---- Pl. 00 on /results/stinger/: six-chisel drum indexed by a Geneva drive ---- */
function drum(c,W,H,t){
  var cx=W*.4,cy=H*.45,R=Math.min(W*.85,H)*.27,step=2.6,n=Math.floor(t/step),f=(t%step)/step,a=(n+(RM?0:ease(Math.min(1,f/.45))))*Math.PI/3;
  c.lineWidth=.7;
  for(var i=0;i<14;i++){c.strokeStyle='rgba('+S+','+(i%4===0?.4:.13)+')';c.beginPath();c.arc(cx,cy,R*(.28+i*.055),0,7);c.stroke()}
  // six guides
  for(i=0;i<6;i++){var g=a+i*Math.PI/3-Math.PI/2,ca=Math.cos(g),sa=Math.sin(g),on=i===((6-n%6)%6);
    for(var k=-3;k<=3;k++){var o=k*2.2;c.strokeStyle='rgba('+S+','+(on?.8:.42)+')';c.beginPath();c.moveTo(cx+ca*R*.3-sa*o,cy+sa*R*.3+ca*o);c.lineTo(cx+ca*R*1.08-sa*o,cy+sa*R*1.08+ca*o);c.stroke()}
    c.fillStyle='rgba('+S+',.9)';c.fillRect(cx+ca*R*1.13-2,cy+sa*R*1.13-2,4,4)}
  c.strokeStyle='rgba('+S+',.85)';c.lineWidth=1.1;c.beginPath();c.arc(cx,cy,R*.22,0,7);c.stroke();
  // Geneva wheel beside the drum
  var gx=cx+R*1.55,gy=cy-R*.6,gr=R*.3,pa=t*Math.PI*2/step;if(RM)pa=0;
  c.lineWidth=.8;c.strokeStyle='rgba('+S+',.55)';c.beginPath();c.arc(gx,gy,gr,0,7);c.stroke();
  c.strokeStyle='rgba('+S+',.2)';for(i=0;i<6;i++){c.beginPath();c.arc(gx,gy,gr*(.35+i*.11),0,7);c.stroke()}
  c.fillStyle='rgba('+P+',.85)';c.fillRect(gx+Math.cos(pa)*gr*.8-2,gy+Math.sin(pa)*gr*.8-2,4,4);
  c.strokeStyle='rgba('+P+',.3)';c.beginPath();c.moveTo(gx,gy);c.lineTo(gx+Math.cos(pa)*gr*.8,gy+Math.sin(pa)*gr*.8);c.stroke();
  // stone table below, hatched
  var sy=cy+R*1.32,sx0=cx-R*1.1,sx1=cx+R*1.1;c.strokeStyle='rgba('+P+',.35)';c.beginPath();c.rect(sx0,sy,sx1-sx0,H*.07);c.stroke();
  c.strokeStyle='rgba('+P+',.12)';c.beginPath();for(var x=sx0;x<sx1;x+=6){c.moveTo(x,sy+H*.07);c.lineTo(Math.min(sx1,x+H*.07),sy)}c.stroke();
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
