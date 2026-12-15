/* Stinger heat maps: WebGL views of the CAD, shaded on the site's sage ramp.
   Dark is calm, pale is where the design falls short. Data loads only when a map nears the viewport. */
(function(){
'use strict';
var RAMP=[[0,[0,0,0]],[.12,[18,26,21]],[.3,[44,61,48]],[.5,[79,106,73]],[.7,[138,168,119]],[.85,[197,219,172]],[1,[241,247,230]]];
function sage(b){b=Math.max(0,Math.min(1,b));for(var i=1;i<RAMP.length;i++)if(b<=RAMP[i][0]){var a=RAMP[i-1],c=RAMP[i],t=(b-a[0])/(c[0]-a[0]);return a[1].map(function(v,k){return (v+(c[1][k]-v)*t)/255})}return RAMP[RAMP.length-1][1].map(function(v){return v/255})}
function lerp(xs,ys,x){if(x<=xs[0])return ys[0];for(var i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);return ys[ys.length-1]}
// scales: ratio = value / required (1 = pass line, hard step there); gap = mm; move = mm
var SC={
 ratio:{b:function(x){return x<1?1-.15*x:.62-.37*Math.min(1,(x-1)/1.5)},max:2,ticks:['0','half','required','1.5×','2× or more'],step:.5},
 gap:{b:function(d){return lerp([0,1,3,8,20,40],[1,.92,.85,.6,.4,.22],d)},max:40,ticks:['touching','10 mm','20 mm','30 mm','40 mm or more']},
 move:{b:function(m){return .2+.8*Math.min(1,m/1.07)},max:1.07,ticks:['0','0.27 mm','0.54 mm','0.8 mm','1.07 mm']}};
function heat(k,x){return sage(SC[k].b(x))}
var GHOST=[.44,.47,.46],PAPER='#eef2f0';
function hx(c){return 'rgb('+c.map(function(v){return Math.round(v*255)})+')'}
[].forEach.call(document.querySelectorAll('[data-s]'),function(el){var k=el.dataset.s,s=SC[k],g=[];for(var i=0;i<=80;i++)g.push(hx(heat(k,(i===40&&k==='ratio')?.9999:s.max*i/80))+' '+(i/.8)+'%');
 if(k==='ratio')g.splice(41,0,hx(heat(k,1))+' 50%');
 el.className='lg-scale';el.innerHTML='<div class="lg-bar" style="background:linear-gradient(90deg,'+g.join(',')+')"></div><div class="lg-ticks">'+s.ticks.map(function(t){return '<span>'+t+'</span>'}).join('')+'</div>'});

function bytes(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function get(f){return fetch(f).then(function(r){if(!r.ok)throw Error(f);return r.json()})}
function fail(id,e){var el=document.getElementById(id);if(el)el.insertAdjacentHTML('afterend','<p class="fig-note">This picture did not load. Reload the page to try again.</p>');console.warn(e)}
function on(id){var c=document.getElementById(id);if(c&&c.parentNode.classList.contains('hm-view'))c.parentNode.classList.add('is-on')}
// run a loader once its section is within ~1.5 screens
function near(id,fn){var el=document.getElementById(id);if(!el)return;if(!('IntersectionObserver' in window)){fn();return}
 var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();fn()}},{rootMargin:'1200px 0px'});io.observe(el)}

function viewer(cv,cam){var gl=cv.getContext('webgl2',{antialias:true,premultipliedAlpha:true});if(!gl){cv.parentNode.insertAdjacentHTML('afterend','<p class="fig-note">This browser cannot draw 3D.</p>');return null}
 function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}var pr=gl.createProgram();
 gl.attachShader(pr,sh(35633,'#version 300 es\nin vec3 p;in vec3 c;uniform mat4 M;out vec3 w;out vec3 k;void main(){w=(M*vec4(p,1)).xyz;k=c;gl_Position=vec4(w.x,w.y,w.z,1);}'));
 gl.attachShader(pr,sh(35632,'#version 300 es\nprecision highp float;in vec3 w;in vec3 k;uniform float a;uniform vec2 asp;out vec4 o;void main(){vec3 q=vec3(w.x*asp.x,w.y*asp.y,w.z);vec3 n=normalize(cross(dFdx(q),dFdy(q)));float l=.45+.55*abs(n.z);o=vec4(k*l*a,a);}'));
 gl.linkProgram(pr);gl.useProgram(pr);var meshes=[],ctr=[0,0,0],rad=1;
 function add(m,color,alpha,pick){var v=new Int16Array(bytes(m.v).buffer),f=new Uint32Array(bytes(m.f).buffer),pos=new Float32Array(f.length*3),c=new Float32Array(f.length*3);
  for(var i=0;i<f.length;i++){var j=f[i];pos[i*3]=v[j*3]/20;pos[i*3+1]=v[j*3+1]/20;pos[i*3+2]=v[j*3+2]/20;c.set(pick?pick(j):color,i*3)}
  var vao=gl.createVertexArray();gl.bindVertexArray(vao);[['p',pos],['c',c]].forEach(function(e){var b=gl.createBuffer(),l=gl.getAttribLocation(pr,e[0]);gl.bindBuffer(34962,b);gl.bufferData(34962,e[1],35044);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,5126,false,0,0)});
  meshes.push({vao:vao,n:f.length,alpha:alpha,pos:pos})}
 function frame(){var lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];meshes.forEach(function(m){for(var i=0;i<m.pos.length;i+=3)for(var k=0;k<3;k++){if(m.pos[i+k]<lo[k])lo[k]=m.pos[i+k];if(m.pos[i+k]>hi[k])hi[k]=m.pos[i+k]}});for(var k=0;k<3;k++)ctr[k]=(lo[k]+hi[k])/2;rad=Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2;draw()}
 function draw(){var r=Math.min(2,devicePixelRatio||1),W=cv.clientWidth*r|0,H=cv.clientHeight*r|0;if(!W||!H)return;if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);
  var ca=Math.cos(cam.az),sa=Math.sin(cam.az),ce=Math.cos(cam.el),se=Math.sin(cam.el),R=[-ca,sa,0],U=[-sa*se,-ca*se,ce],D=[sa*ce,ca*ce,se];
  var s=cam.zoom/rad*Math.min(1,W/H)*1.15,sx=s*Math.min(1,H/W)/Math.min(1,W/H),sy=sx*W/H,sz=.5/rad,dot=function(v){return v[0]*ctr[0]+v[1]*ctr[1]+v[2]*ctr[2]};
  var M=[R[0]*sx,U[0]*sy,-D[0]*sz,0, R[1]*sx,U[1]*sy,-D[1]*sz,0, R[2]*sx,U[2]*sy,-D[2]*sz,0, -dot(R)*sx,-dot(U)*sy,dot(D)*sz,1];
  gl.uniformMatrix4fv(gl.getUniformLocation(pr,'M'),false,M);gl.uniform2f(gl.getUniformLocation(pr,'asp'),1/sx*sz,1/sy*sz);
  gl.clearColor(0,0,0,0);gl.clear(16640);gl.enable(2929);
  meshes.slice().sort(function(a,b){return b.alpha-a.alpha}).forEach(function(m){var solid=m.alpha>=1;gl.depthMask(solid);if(solid)gl.disable(3042);else{gl.enable(3042);gl.blendFunc(1,771)}gl.uniform1f(gl.getUniformLocation(pr,'a'),m.alpha);gl.bindVertexArray(m.vao);gl.drawArrays(4,0,m.n)});gl.depthMask(true)}
 return {add:add,frame:frame,draw:draw}}
function orbit(cv,cam,all){var last=null,redraw=function(){all.forEach(function(v){v.draw()})};
 cv.onpointerdown=function(e){last=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointerup=cv.onpointercancel=function(){last=null};
 cv.onpointermove=function(e){if(!last)return;cam.az+=(e.clientX-last[0])*.008;cam.el=Math.max(-.2,Math.min(1.4,cam.el+(e.clientY-last[1])*.006));last=[e.clientX,e.clientY];redraw()};
 cv.onkeydown=function(e){var k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key];if(!k)return;e.preventDefault();cam.az+=k[0];cam.el=Math.max(-.2,Math.min(1.4,cam.el+k[1]));redraw()}}
function resize(all){if('ResizeObserver' in window)all.forEach(function(v,i){new ResizeObserver(function(){v.draw()}).observe(v.cv)});else addEventListener('resize',function(){all.forEach(function(v){v.draw()})})}

near('wl',function(){get('walls.json').then(function(W){var host=document.getElementById('wl');W.forEach(function(p){var d=document.createElement('div');d.innerHTML='<h3>'+p.label+'</h3><div class="fg fg-2 keep"></div>';var row=d.lastChild;
 ['before','after'].forEach(function(side){var m=p[side],g=bytes(m.grid),c=document.createElement('canvas');c.width=m.w+16;c.height=m.h+16;c.setAttribute('role','img');c.setAttribute('aria-label',p.label+', '+side+': thinnest '+m.thin_mm.toFixed(2)+' mm, needs '+m.need_mm.toFixed(2)+' mm');
  var x=c.getContext('2d'),im=x.createImageData(m.w,m.h),lut=[],best=999,bx=0,by=0;for(var v=1;v<255;v++)lut[v]=heat('ratio',(v-1)/253*3);
  for(var i=0;i<g.length;i++){var q=g[i];if(!q)continue;var k=lut[q];im.data[i*4]=k[0]*255;im.data[i*4+1]=k[1]*255;im.data[i*4+2]=k[2]*255;im.data[i*4+3]=255;if(q<best){best=q;bx=i%m.w;by=i/m.w|0}}
  x.putImageData(im,8,8);x.lineWidth=4;x.strokeStyle='#090c0e';x.beginPath();x.arc(bx+8,by+8,16,0,7);x.stroke();x.lineWidth=1.6;x.strokeStyle=PAPER;x.beginPath();x.arc(bx+8,by+8,16,0,7);x.stroke();
  var ok=m.thin_mm>=m.need_mm-.01,fig=document.createElement('figure');fig.append(c);
  fig.insertAdjacentHTML('beforeend','<figcaption><b>'+(side==='before'?'Before':'After')+'</b><span class="val"><b>'+m.thin_mm.toFixed(2)+' mm</b> '+(ok?'passes':'fails')+', needs '+m.need_mm.toFixed(2)+'</span></figcaption>');row.append(fig)});
 host.append(d)})}).catch(function(e){fail('wl',e)})});

var NAMES={drum:'Drum turning motor',tiltm:'Tilt motor',gearbox:'Tilt gearbox strength',lift:'Lift motor',stroke:'Stroke motor'};
var machine=null;function getMachine(){return machine||(machine=Promise.all([get('machine_before.json'),get('machine_after.json')]))}
near('mb',function(){Promise.all([get('motors.json'),getMachine()]).then(function(r){var M=r[0],b=r[1][0],a=r[1][1],cam={az:.7,el:.42,zoom:1},all=[];
 [['mb',b,'before'],['ma',a,'after']].forEach(function(e){var cv=document.getElementById(e[0]),v=viewer(cv,cam);if(!v)return;v.cv=cv;
  Object.keys(NAMES).forEach(function(g){v.add(e[1][g],heat('ratio',M[e[2]][g].margin/2),1)});v.add(e[1].rest,GHOST,.16);all.push(v);orbit(cv,cam,all);on(e[0])});
 all.forEach(function(v){v.frame()});resize(all);
 var cell=function(x){return '<span class="dot" style="background:'+hx(heat('ratio',x/2))+'"></span>'+x.toFixed(2)+'×'};
 document.getElementById('mt').innerHTML='<tr><th>Times what it needs (target 2)</th><th>Before</th><th>After</th></tr>'+Object.keys(NAMES).map(function(k){return '<tr><td>'+NAMES[k]+'</td><td>'+cell(M.before[k].margin)+'</td><td>'+cell(M.after[k].margin)+'</td></tr>'}).join('')}).catch(function(e){fail('mt',e)})});

// small octahedra as joint markers
function dots(list,held){var v=[],f=[];list.filter(function(j){return j.held===held}).forEach(function(j){var n=v.length/3,x=j.at[0],y=j.at[1],z=j.at[2],r=9;[[r,0,0],[-r,0,0],[0,r,0],[0,-r,0],[0,0,r],[0,0,-r]].forEach(function(d){v.push((x+d[0])*20,(y+d[1])*20,(z+d[2])*20)});[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]].forEach(function(t){f.push(t[0]+n,t[1]+n,t[2]+n)})});
 var enc=function(a){var u=new Uint8Array(a.buffer),s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)};return f.length?{v:enc(new Int16Array(v)),f:enc(new Uint32Array(f))}:null}
near('jb',function(){Promise.all([get('joints.json'),getMachine()]).then(function(r){var J=r[0],b=r[1][0],a=r[1][1],cam={az:.7,el:.42,zoom:1},all=[];
 [['jb',b,'before'],['ja',a,'after']].forEach(function(e){var id=e[0],side=e[2],cv=document.getElementById(id),v=viewer(cv,cam);if(!v)return;v.cv=cv;
  var no=dots(J[side],false),yes=dots(J[side],true);if(no)v.add(no,sage(1),1);if(yes)v.add(yes,sage(.62),1);v.add(e[1].rest,GHOST,.14);all.push(v);orbit(cv,cam,all);on(id);
  var n=J[side].filter(function(j){return !j.held}).length;document.getElementById(id+'t').textContent=(n+' of '+J[side].length+' joints had nothing holding them.').replace('had',side==='after'?'have':'had')});
 all.forEach(function(v){v.frame()});resize(all)}).catch(function(e){fail('jb',e)})});

near('yb',function(){get('yoke.json').then(function(Y){var cam={az:.66,el:.42,zoom:1},all=[];[['yb','before'],['ya','after']].forEach(function(e){var cv=document.getElementById(e[0]),v=viewer(cv,cam);if(!v)return;v.cv=cv;
  var m=Y[e[1]],mv=new Float32Array(bytes(m.move).buffer);v.add(m,null,1,function(j){return heat('move',mv[j])});all.push(v);orbit(cv,cam,all);on(e[0])});
 all.forEach(function(v){v.frame()});resize(all);
 var N=Y.numbers,row=function(l,a,b){return '<tr><td>'+l+'</td><td>'+a+'</td><td>'+b+'</td></tr>'},deg=function(r){return Math.max(Math.abs(r.drive_deg),Math.abs(r.idle_deg)).toFixed(3)+'°'};
 document.getElementById('yt').innerHTML='<tr><th>What moves</th><th>Before, r11</th><th>After, r12</th></tr>'+row('Furthest point, under weight and force',N['r11 full'].max_move_mm.toFixed(2)+' mm',N['r12 full'].max_move_mm.toFixed(2)+' mm')+row('Arm tilt, under weight and force',deg(N['r11 full']),deg(N['r12 full']))+row('Arm tilt from the sharpening force alone (budget 0.05°)',deg(N['r11 push']),deg(N['r12 push']))}).catch(function(e){fail('yt',e)})});

near('tg',function(){get('tilt.json').then(function(T){var modes={hone:'Honing',micro:'Fine edge',back:'Back',flatten:'Flattening'},host=document.getElementById('tg'),order=T.before.subsets.map(function(s,i){return i}).sort(function(i,j){return T.before.subsets[i].length-T.before.subsets[j].length}),sum={};
 ['before','after'].forEach(function(side){var d=T[side];host.insertAdjacentHTML('beforeend','<p class="tg-side">'+(side==='before'?'Before':'After')+'</p><div class="tg"></div>');var g=host.lastChild,n=0,w=0;
  Object.keys(modes).forEach(function(k){var l=modes[k],c=document.createElement('canvas');c.width=63*8;c.height=8;c.setAttribute('role','img');c.setAttribute('aria-label',l+': worst load '+Math.max.apply(null,d.modes[k])+' N m');var x=c.getContext('2d');
   order.forEach(function(i,p){var t=d.modes[k][i];w=Math.max(w,t);if(d.rated/t<2)n++;x.fillStyle=hx(heat('ratio',d.rated/t/2));x.fillRect(p*8,0,7,8)});g.append(Object.assign(document.createElement('span'),{textContent:l}),c)});
  sum[side]={n:n,w:w,m:d.rated/w}});
 document.getElementById('tsum').textContent='Before, '+sum.before.n+' of 252 squares were under the target and the worst was '+sum.before.m.toFixed(2)+' times. After moving the tilt axis 25 mm, '+sum.after.n+' are under and the worst is '+sum.after.m.toFixed(2)+' times.'}).catch(function(e){fail('tg',e)})});

near('cl',function(){get('clear.json').then(function(C){var cv=document.getElementById('cl'),cam={az:1.2,el:.3,zoom:1},v=viewer(cv,cam);if(!v)return;v.cv=cv;var d=bytes(C.move.d);
 v.add(C.move,null,1,function(j){return heat('gap',d[j])});v.add(C.still,GHOST,.2);v.frame();orbit(cv,cam,[v]);resize([v]);on('cl');
 var s=C.per_state;document.getElementById('clt').textContent='Smallest gaps: honing '+s.hone+' mm, back '+s.back+' mm, inspect '+s.inspect+' mm, fine edge '+s.micro+' mm, flattening '+s.flatten+' mm, lifted '+s.lift+' mm. Surface sampling makes these good to about 1 mm.'}).catch(function(e){fail('cl',e)})});
})();
