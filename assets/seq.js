/* Home: the Stinger proof case, pinned. Adapted from the unshipped award pass.
   html.seq-pin (decided in the page head before first paint) pins one stage; scroll progress drives
   one canvas (assembled -> push in to the drum -> the drum indexes 0..60 deg -> exploded) and steps
   the readout column in sync. Without .seq-pin the page shows the same frames stacked. No libraries. */
(function(){
  var d=document,root=d.documentElement,sec=d.querySelector('.seq');if(!sec)return;
  var mq=matchMedia('(min-width:900px) and (min-height:560px)'),rm=matchMedia('(prefers-reduced-motion: reduce)');
  var cv=sec.querySelector('.seq-canvas'),ctx=cv.getContext('2d'),hero=sec.querySelector('.seq-hero'),
      steps=[].slice.call(sec.querySelectorAll('.seq-step')),meter=sec.querySelector('.seq-meter'),
      num=sec.querySelector('.seq-num'),deg=sec.querySelector('.seq-deg');
  var webp=false;try{webp=d.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp')===0}catch(e){}
  var DIM={hero:[2000,1599],idx:[1600,1600],exploded:[2000,1384]};
  var IM={},on=false,W=0,H=0,dpr=1,tp=0,sp=-1,drawn=-1,raf=0,cur=-2,loaded=false;
  // step boundaries in scroll progress, and the canvas timeline
  var B=[.10,.28,.46,.62,.78],SE=.86;
  function cl(x,a,b){return x<a?a:x>b?b:x}
  function seg(p,a,b){return cl((p-a)/(b-a),0,1)}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function sm(t){return t*t*(3-2*t)}
  function load(name,file,hi){
    var im=new Image();im.decoding='async';if(hi)im.fetchPriority='high';
    im.onload=function(){im.ok=1;if(name==='hero')cv.classList.add('is-ready');drawn=-1;kick()};
    im.onerror=function(){if(!im.fb){im.fb=1;im.src='/assets/stinger/'+file+'.jpg'}};
    im.src=webp?'/assets/stinger/seq/'+file+'.webp':'/assets/stinger/'+file+'.jpg';IM[name]=im;
  }
  function loadAll(){
    if(loaded)return;loaded=true;
    load('hero','hero');
    for(var i=0;i<5;i++)load('i'+i,'index-'+i);load('exploded','exploded');
  }
  // frames load only when the section comes near the viewport
  function near(){
    if(loaded)return;
    if(!('IntersectionObserver' in window)){loadAll();return}
    var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();loadAll()}},{rootMargin:'900px 0px'});o.observe(sec);
  }
  function size(){
    var r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;
    cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));drawn=-1;
  }
  function put(im,dim,s,ax,ay,px,py,a){
    if(!im||!im.ok||a<=0)return;ctx.globalAlpha=a>1?1:a;
    ctx.drawImage(im,px-ax*s,py-ay*s,dim[0]*s,dim[1]*s);
  }
  function draw(p){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    var cx=W/2,cy=H/2;
    // fitted, assembled view: hero content box 188..1812 x 59..1540
    var sF=Math.min(W/1624,H/1481)*.96,hx=cx+(1080-1000)*sF,hy=cy+(760-799.5)*sF;
    // close view: index frame covers the stage; drum (750,1000) lines up with the hero's drum (1080,760)
    var sI=Math.max(W,H)/1600*1.02,ix=cx+(750-800)*sI,iy=cy+(1000-800)*sI,k=1.55;
    var push=ease(seg(p,.14,.36)),sweep=seg(p,.38,.70),out=sm(seg(p,.72,.86));
    if(push<1){
      var s=sF+(sI*k-sF)*push,px=hx+(ix-hx)*push,py=hy+(iy-hy)*push;
      s*=1+.025*seg(p,0,.14);
      put(IM.hero,DIM.hero,s,1080,760,px,py,1);
      put(IM.i0,DIM.idx,s/k,750,1000,px,py,sm(seg(push,.62,.96)));
    }else if(out<1){
      var f=sweep*4,i=Math.min(4,Math.floor(f)),fr=f-i,z=sI*(1+.035*sweep);
      var dip=out<.5?1-out*2:0;
      if(dip>0){put(IM['i'+i],DIM.idx,z*(1+.05*out),800,800,cx,cy,dip);
        if(i<4&&sweep>0)put(IM['i'+(i+1)],DIM.idx,z*(1+.05*out),800,800,cx,cy,dip*sm(seg(fr,.3,.8)));}
      if(out>.5){
        var sE=Math.min(W/1264,H/1281)*SE*(1.06-.06*sm((out-.5)*2));
        put(IM.exploded,DIM.exploded,sE,1000,691.5,cx,cy,sm((out-.5)*2));
      }
    }else{
      var sE2=Math.min(W/1264,H/1281)*SE;
      put(IM.exploded,DIM.exploded,sE2,1000,691.5,cx,cy,1);
    }
    // lift render black to the page ground, so the stage has no box
    ctx.globalAlpha=1;ctx.globalCompositeOperation='lighten';ctx.fillStyle='#090c0e';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';
  }
  var CH='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  function scramble(el,txt){
    var n=0,steps=7;clearTimeout(el._t);
    (function t(){n++;var k=Math.floor(txt.length*n/steps),o=txt.slice(0,k);
      for(var i=k;i<txt.length;i++)o+=CH[(Math.random()*CH.length)|0];
      el.textContent=o;if(n<steps)el._t=setTimeout(t,34);else el.textContent=txt})();
  }
  function ui(p){
    var idx=-1;for(var i=0;i<B.length;i++)if(p>=B[i])idx=i;
    if(idx!==cur){
      cur=idx;hero.classList.toggle('is-off',idx>=0);
      steps.forEach(function(s,i){s.classList.toggle('is-on',i===idx)});
      var t=idx<0?'00':'0'+(idx+1);if(rm.matches)num.textContent=t;else scramble(num,t);
    }
    meter.style.setProperty('--p',seg(p,B[0],.97).toFixed(4));
    var sw=seg(p,.38,.70),a=Math.round(sw*60);
    var t2=(p<.30||p>=.78)?'':'Drum '+a+'°'+(sw>=1?', locked':'');
    if(deg.textContent!==t2)deg.textContent=t2;
  }
  var stage=sec.querySelector('.seq-stage');
  function measure(){
    var r=sec.getBoundingClientRect(),top=parseFloat(getComputedStyle(stage).top)||0,travel=sec.offsetHeight-stage.offsetHeight;
    tp=travel>0?cl((top-r.top)/travel,0,1):0;
  }
  function frame(){
    raf=0;if(!on)return;
    if(sp<0)sp=tp;else sp+= (tp-sp)*.2;
    if(Math.abs(tp-sp)<.0004)sp=tp;
    if(sp!==drawn){draw(sp);drawn=sp}
    if(sp!==tp)kick();
  }
  function kick(){if(!raf&&on)raf=requestAnimationFrame(frame)}
  function onScroll(){if(!on)return;measure();ui(tp);kick()}
  function onResize(){if(!on)return;size();onScroll()}
  function set(){
    var want=mq.matches&&!rm.matches;root.classList.toggle('seq-pin',want);
    if(want&&!on){on=true;near();size();measure();sp=-1;cur=-2;ui(tp);kick()}
    else if(!want&&on){on=false;hero.classList.remove('is-off');steps.forEach(function(s){s.classList.remove('is-on')})}
  }
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onResize);
  (mq.addEventListener?mq.addEventListener('change',set):mq.addListener(set));
  (rm.addEventListener?rm.addEventListener('change',set):rm.addListener(set));
  set();
})();
