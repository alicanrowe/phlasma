/* Home: the Stinger proof case.
   Wide screens with motion (html.seq-pin, decided in the page head): one stage pins for ~320vh and scroll moves
   one camera over the renders, a distinct framing per step: 01 assembled, 02 push into the drum as it indexes
   0..60 deg, 03 the drum and its drive with a torque gauge, 04 the arm yoke, 05 exploded. Numbers are HTML overlays.
   Frames crossfade over each other (no dip to black); the grade is low-key and the edges feathered.
   Phones: the five steps are a swipe strip with square ←/→ controls. Reduced motion: stacked stills. No libraries. */
(function(){
  var d=document,root=d.documentElement,sec=d.querySelector('.seq');if(!sec)return;
  var mq=matchMedia('(min-width:900px) and (min-height:560px)'),rm=matchMedia('(prefers-reduced-motion: reduce)');
  var cv=sec.querySelector('.seq-canvas'),ctx=cv.getContext('2d'),hero=sec.querySelector('.seq-hero'),
      steps=[].slice.call(sec.querySelectorAll('.seq-step')),meter=sec.querySelector('.seq-meter'),
      num=sec.querySelector('.seq-num'),deg=sec.querySelector('.seq-deg'),
      ovs=[].slice.call(sec.querySelectorAll('.ov')),ovDeg=sec.querySelector('.ov-deg'),ovLock=sec.querySelector('.ov-lock');
  var webp=false;try{webp=d.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp')===0}catch(e){}
  var DIM={hero:[2000,1599],idx:[1600,1600],exploded:[2000,1384]};
  var IM={},on=false,W=0,H=0,FW=0,FH=0,OX=0,OY=0,dpr=1,tp=0,sp=-1,drawn=-1,raf=0,cur=-2,loaded=false;
  var B=[.08,.26,.46,.64,.82];
  function cl(x,a,b){return x<a?a:x>b?b:x}
  function seg(p,a,b){return cl((p-a)/(b-a),0,1)}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function sm(t){t=cl(t,0,1);return t*t*(3-2*t)}
  function lerp(a,b,k){return a+(b-a)*k}
  function load(name,file){
    var im=new Image();im.decoding='async';
    im.onload=function(){im.ok=1;if(name==='hero')cv.classList.add('is-ready');drawn=-1;kick()};
    im.onerror=function(){if(!im.fb){im.fb=1;im.src='/assets/stinger/'+file+'.jpg?v=r14c'}};
    im.src=webp?'/assets/stinger/seq/'+file+'.webp?v=r14c':'/assets/stinger/'+file+'.jpg?v=r14c';IM[name]=im;
  }
  // the assembled render first; the five index frames only once the scroll heads for them; the exploded view last
  var idxLoaded=false,expLoaded=false;
  function loadAll(){if(loaded)return;loaded=true;load('hero','hero')}
  function loadMore(p){if(!loaded)return;if(!idxLoaded&&p>.04){idxLoaded=true;for(var i=0;i<5;i++)load('i'+i,'index-'+i)}if(!expLoaded&&p>.3){expLoaded=true;load('exploded','exploded')}}
  function near(){
    if(loaded)return;
    if(!('IntersectionObserver' in window)){loadAll();return}
    var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();loadAll()}},{rootMargin:'900px 0px'});o.observe(sec);
  }
  function size(){var r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);FW=r.width;FH=r.height;cv.width=Math.max(1,Math.round(FW*dpr));cv.height=Math.max(1,Math.round(FH*dpr));
    // the render plate sits inside the frame: a margin all round, and the label gets its own line above it
    var m=Math.round(Math.max(16,Math.min(28,FW*.03))),lab=sec.querySelector('.seq-pl'),lb=lab?lab.offsetTop+lab.offsetHeight:30;
    OX=m;OY=Math.max(m,lb+12);W=Math.max(1,FW-2*m);H=Math.max(1,FH-OY-m);root.style.setProperty('--seq-ox',OX+'px');drawn=-1}
  // cameras on the assembled render: centre (image px) and zoom over the fitted view
  var CA={x:1000,y:790,z:1},CD={x:1080,y:760,z:0},CM={x:840,y:650,z:2.05},CY={x:905,y:480,z:2.35};
  function sF(){return Math.min(W/1624,H/1481)*.94}
  function sI(){return Math.max(W,H)/1600*1.02}
  function heroAt(c,a){if(!IM.hero||!IM.hero.ok||a<=0)return;var s=sF()*c.z;ctx.globalAlpha=Math.min(1,a);ctx.drawImage(IM.hero,W/2-c.x*s,H/2-c.y*s,DIM.hero[0]*s,DIM.hero[1]*s)}
  // the five index frames are full-bleed close renders: shown whole, as a hard-edged square plate on black (no feathering)
  // g (0..1) opens the square plate out to the whole frame, so a crossfade is always frame over frame, never a
  // translucent square over another render
  function idxAt(i,z,a,cx,cy,g){var im=IM['i'+i];if(!im||!im.ok||a<=0)return;g=g||0;var side=Math.min(W,H)*.9,rw=lerp(side,W,g),rh=lerp(side,H,g),x0=(W-rw)/2,y0=(H-rh)/2,s=lerp(side/1600,sI(),g)*z;
    ctx.save();ctx.globalAlpha=Math.min(1,a);ctx.beginPath();ctx.rect(x0,y0,rw,rh);ctx.clip();ctx.drawImage(im,W/2-800*s,H/2-800*s,1600*s,1600*s);ctx.restore();
    if(g>0)return;ctx.globalAlpha=Math.pow(Math.min(1,a),3)*.5;ctx.strokeStyle='#eef2f0';ctx.lineWidth=1;ctx.strokeRect(x0+.5,y0+.5,rw-1,rh-1);ctx.globalAlpha=1}
  // the exploded parts fill the plate: fitted to their own extent in the render (x 365..1635, y 26..1356 of 2000x1384),
  // never drawn past the render's native resolution
  function expAt(z,a){var im=IM.exploded;if(!im||!im.ok||a<=0)return;var s=Math.min(W/1310,H/1370,1/dpr)*z;ctx.globalAlpha=Math.min(1,a);ctx.drawImage(im,W/2-1000*s,H/2-691*s,2000*s,1384*s)}
  function camLerp(a,b,k){return{x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),z:lerp(a.z,b.z,k)}}
  var cam=CA,camHero=true;
  function draw(p){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,FW,FH);
    ctx.save();ctx.translate(OX,OY);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
    // the drum close-up matches the hero's drum (1080,760) when the hero is at zoom zD
    CD.z=sI()*1.55/sF();
    var push=ease(seg(p,.22,.32)),sweep=seg(p,.33,.44),toM=sm(seg(p,.44,.5)),pan=ease(seg(p,.62,.68)),back=ease(seg(p,.8,.88)),ex=sm(seg(p,.83,.9));
    camHero=true;
    if(p<.32){
      cam=camLerp({x:CA.x,y:CA.y,z:1+.05*seg(p,0,.22)},CD,push);heroAt(cam,1);
      // the close-up dissolves in full-frame over the push, then draws in to its square plate on black
      if(push>.75){ctx.globalAlpha=sm((push-.75)/.25);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
      if(push>.45)idxAt(0,1,sm((push-.45)/.3),750,1000,1-sm((push-.75)/.25));
    }else if(p<.5){
      var i=Math.min(4,Math.floor(sweep*5)),z=1+.04*sweep;
      var ic=ease(seg(p,.32,.37)),icx=lerp(750,800,ic),icy=lerp(1000,800,ic);cam={x:CM.x,y:CM.y,z:CM.z*(1.06-.06*toM)};camHero=toM>.5;
      // the square opens to the whole frame, then dissolves into the drive frame underneath
      var gO=sm(seg(p,.44,.47)),ia=1-sm(seg(p,.47,.5));
      if(gO>=1)heroAt(cam,1);
      if(ia>0)idxAt(i,z,ia,icx,icy,gO);
    }else if(p<.8){
      cam=camLerp({x:CM.x,y:CM.y,z:CM.z+.08*seg(p,.5,.62)},{x:CY.x,y:CY.y,z:CY.z+.1*seg(p,.68,.8)},pan);heroAt(cam,1);
    }else{
      cam=camLerp({x:CY.x,y:CY.y,z:CY.z+.1},CA,back);var dk=sm(seg(p,.81,.845)),ea=sm(seg(p,.835,.875));if(dk<1){heroAt(cam,1);ctx.globalAlpha=dk;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
      // settle: a little overshoot on the exploded parts
      var k=seg(p,.83,.94),zz=1-.05*Math.exp(-5*k)*Math.cos(9*k)*(k<1?1:0);
      expAt(zz,ea);
    }
    // true colour, no tint, no vignette: the renders sit straight on the page's black
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.restore();
    // the plate's own hairline edge
    ctx.strokeStyle='rgba(238,242,240,.14)';ctx.lineWidth=1;ctx.strokeRect(OX+.5,OY+.5,W-1,H-1);
    place(p);
  }
  function proj(x,y){var s=sF()*cam.z;return[OX+W/2+(x-cam.x)*s,OY+H/2+(y-cam.y)*s]}
  function place(p){
    var idx=-1;for(var i=0;i<B.length;i++)if(p>=B[i])idx=i;
    ovs.forEach(function(o,i){
      var vis=i===idx&&(i!==1||p>.3)&&(i!==2||p>.49)&&(i!==3||p<.78)&&(i!==4||p>.9);
      if(o._v!==vis){o._v=vis;o.classList.toggle('is-on',vis)}
      if(!vis)return;
      var xy;
      if(i===0)xy=proj(1560,1230);
      else if(i===3)xy=proj(880,440);
      else if(i===1)xy=[OX+20,OY+20];
      else if(i===2)xy=[OX+20,OY+20];
      else xy=[OX+W-20,OY+20];
      if(i===0||i===3){xy[0]=cl(xy[0],OX+40,OX+W-40);xy[1]=cl(xy[1],OY+60,OY+H-60)}
      o.style.transform='translate('+Math.round(xy[0])+'px,'+Math.round(xy[1])+'px)';
    });
    var a=Math.round(seg(p,.33,.44)*60);
    if(ovDeg&&ovDeg.textContent!==String(a)){ovDeg.textContent=a;ovLock.textContent=a>=60?'locked':'indexing'}
  }
  var CH='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  function scramble(el,txt){var n=0,st=7;clearTimeout(el._t);(function t(){n++;var k=Math.floor(txt.length*n/st),o=txt.slice(0,k);for(var i=k;i<txt.length;i++)o+=CH[(Math.random()*CH.length)|0];el.textContent=o;if(n<st)el._t=setTimeout(t,34);else el.textContent=txt})()}
  function ui(p){
    var idx=-1;for(var i=0;i<B.length;i++)if(p>=B[i])idx=i;
    if(idx!==cur){cur=idx;hero.classList.toggle('is-off',idx>=0);steps.forEach(function(s,i){s.classList.toggle('is-on',i===idx)});scramble(num,idx<0?'00':'0'+(idx+1))}
    meter.style.setProperty('--p',seg(p,B[0],.95).toFixed(4));
    var sw=seg(p,.33,.44),a=Math.round(sw*60),t2=(p<.3||p>=.5)?'':'Drum '+a+'°'+(sw>=1?', locked':'');
    if(deg.textContent!==t2)deg.textContent=t2;
  }
  var stage=sec.querySelector('.seq-stage');
  function measure(){var r=sec.getBoundingClientRect(),top=parseFloat(getComputedStyle(stage).top)||0,travel=sec.offsetHeight-stage.offsetHeight;tp=travel>0?cl((top-r.top)/travel,0,1):0}
  function frame(){raf=0;if(!on)return;loadMore(tp);if(sp<0)sp=tp;else sp+=(tp-sp)*.12;if(Math.abs(tp-sp)<.0004)sp=tp;if(sp!==drawn){draw(sp);drawn=sp}if(sp!==tp)kick()}
  function kick(){if(!raf&&on)raf=requestAnimationFrame(frame)}
  function onScroll(){if(!on)return;measure();loadMore(tp);ui(tp);kick()}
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

  /* phone swipe strip: square controls and a counter follow the scroll position */
  var list=sec.querySelector('.seq-steps'),sw=sec.querySelector('.seq-swipe'),sn=sec.querySelector('.seq-sn'),sbar=sec.querySelector('.seq-sbar i');
  if(list&&sw){
    var at=0;
    function cardW(){return steps[1]?steps[1].offsetLeft-steps[0].offsetLeft:list.clientWidth}
    function upd(){var i=Math.round(list.scrollLeft/Math.max(1,cardW()));i=cl(i,0,steps.length-1);at=i;var tx='0'+(at+1)+' / 05';if(sn.textContent!==tx)sn.textContent=tx;sbar.style.transform='scaleX('+((at+1)/steps.length)+')';
      sw.querySelector('[data-dir="-1"]').disabled=at===0;sw.querySelector('[data-dir="1"]').disabled=at===steps.length-1}
    list.addEventListener('scroll',function(){if(!list._r)list._r=requestAnimationFrame(function(){list._r=0;upd()})},{passive:true});
    [].forEach.call(sw.querySelectorAll('.sq'),function(b){b.addEventListener('click',function(){var i=cl(at+(+b.dataset.dir),0,steps.length-1);list.scrollTo({left:i*cardW(),behavior:rm.matches?'auto':'smooth'})})});
    upd();
  }
})();
