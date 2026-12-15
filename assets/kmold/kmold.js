/* K mold, rev d: the demold drawn live in WebGL2 from the rev d parts.
   Geometry: assets/kmold/k-revd.bin (meshopt-encoded), manifest k-revd.json. Motion: the rev d demold clip, per part.
   Look: matte pale parts, depth/normal/id edge lines, a cheap screen-space occlusion term, stippled dissolve.
   Renders only when the state changes; nothing runs while the figure is off screen or the tab is hidden. */
import {MeshoptDecoder} from './meshopt_decoder-1.3.0.mjs';

const BASE = '/assets/kmold/';
const STOPS = [
  {id:'set',   n:'Assembled',      line:'Rev d, assembled: 53 mold parts around the cast. The hold-down hardware is not drawn.'},
  {id:'top',   n:'Top off',        line:'The pour funnel and the core cap lift straight up, 300 mm.', parts:['F','CAP']},
  {id:'neck',  n:'Neck band',      line:'Neck band: 4 panels slide straight out 280 mm, at 0, 90, 180 and 270 degrees.', parts:['D1','D2','D3','D4']},
  {id:'sh',    n:'Shoulder band',  line:'Shoulder band: 8 panels, each 280 mm out along the pull in its file name.', parts:['C1','C2','C3','C4','C5','C6','C7','C8']},
  {id:'belly', n:'Belly band',     line:'Belly band: 8 panels, the same six pull directions as the shoulder.', parts:['B1','B2','B3','B4','B5','B6','B7','B8']},
  {id:'low',   n:'Lower band',     line:'Lower band: 8 panels, the last of the outside mold.', parts:['A1','A2','A3','A4','A5','A6','A7','A8']},
  {id:'base',  n:'Base off',       line:'The base plate comes away, 260 mm, from under the pot.', parts:['BASE']},
  {id:'core',  n:'Core out',       line:'22 core pieces leave one at a time through the neck or a side opening, the shoulder and neck keys first. The cast stays.', parts:'core'}
];
const TAG = {
  set:  'Worst panel 6.0 of 10 MPa, 1.71 of 1.9 mm',
  top:  'F, CAP · 300 mm up',
  neck: 'D1–D4 · 280 mm',
  sh:   'C1–C8 · 280 mm',
  belly:'B1–B8 · 280 mm',
  low:  'A1–A8 · 280 mm',
  base: 'Base · 260 mm down',
  core: 'The cast · 18.23 L'
};
const COL = {shell:[0.93,0.94,0.915], base:[0.62,0.65,0.62], core:[0.70,0.78,0.63], cast:[0.52,0.535,0.51]};

export async function start(root){
  const media = root.querySelector('.kp-media');
  const cv = root.querySelector('.kp-cv');
  const gl = cv.getContext('webgl2', {antialias:false, alpha:true, premultipliedAlpha:true, preserveDrawingBuffer:false, powerPreference:'low-power'});
  if(!gl) throw new Error('no webgl2');
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('kp-live');root.classList.add('kp-nogl')});
  const [man, bin] = await Promise.all([
    fetch(BASE+'k-revd.json?v=r5').then(r=>r.json()),
    fetch(BASE+'k-revd.bin?v=r5').then(r=>r.arrayBuffer()),
    MeshoptDecoder.ready
  ]);
  const src = new Uint8Array(bin);

  // ---------- GL programs
  const VS1 = `#version 300 es
  layout(location=0) in vec3 aQ; layout(location=1) in vec3 aN;
  uniform mat4 uVP; uniform vec3 uOff; uniform vec3 uBB; uniform float uQS;
  out vec3 vN; out vec3 vW;
  void main(){ vec3 p=uBB+aQ*uQS+uOff; vW=p; vN=aN; gl_Position=uVP*vec4(p,1.); }`;
  const FS1 = `#version 300 es
  precision highp float;
  in vec3 vN; in vec3 vW;
  layout(location=0) out vec4 oC; layout(location=1) out vec4 oG;
  uniform vec3 uCol; uniform float uA; uniform float uMv; uniform float uId; uniform vec3 uEye; uniform vec3 uL1; uniform vec3 uL2; uniform mat3 uVR;
  float bayer(vec2 p){ ivec2 q=ivec2(mod(p,4.)); int i=q.x+q.y*4;
    int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[i])+.5)/16.; }
  void main(){
    if(uA<.999 && bayer(floor(gl_FragCoord.xy/2.))>=uA) discard;
    vec3 n=normalize(vN); vec3 v=normalize(uEye-vW); if(dot(n,v)<0.) n=-n;
    float k=max(dot(n,uL1),0.), f=max(dot(n,uL2),0.), h=.5+.5*n.z;
    vec3 c=uCol*(.16+.20*h+.66*k+.12*f);
    float rim=pow(1.-max(dot(n,v),0.),4.);
    c+=vec3(.77,.86,.67)*rim*.10;
    c=mix(c, vec3(.773,.859,.675)*(.35+.75*k+.2*h), uMv*.55);
    oC=vec4(c,1.);
    vec3 vn=normalize(uVR*n);
    oG=vec4(vn*.5+.5, uId/255.);
  }`;
  const VS2 = `#version 300 es
  void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;
  const FS2 = `#version 300 es
  precision highp float;
  uniform sampler2D tC, tG, tD; uniform vec2 uPx; uniform float uN, uF, uS; uniform vec3 uInk, uSage;
  out vec4 o;
  float L(float d){ float z=d*2.-1.; return 2.*uN*uF/(uF+uN-z*(uF-uN)); }
  void main(){
    vec2 uv=gl_FragCoord.xy*uPx;
    float d=texture(tD,uv).r; bool obj=d<1.;
    vec4 g=texture(tG,uv); float z=L(d);
    float e=0., sil=0.;
    vec2 off[4]=vec2[4](vec2(uS,0.),vec2(-uS,0.),vec2(0.,uS),vec2(0.,-uS));
    for(int i=0;i<4;i++){
      vec2 q=uv+off[i]*uPx; float dn=texture(tD,q).r; bool o2=dn<1.;
      if(obj!=o2){ sil=1.; continue; }
      if(!obj) continue;
      vec4 gn=texture(tG,q); float zn=L(dn);
      if(abs(gn.a-g.a)>.002) e=max(e, zn>z-1. ? 1. : 0.);
      float dz=(zn-z)/z; e=max(e, smoothstep(.006,.014,dz));
      float cn=dot(g.xyz*2.-1., gn.xyz*2.-1.); e=max(e, smoothstep(.86,.62,cn)*.85);
    }
    if(!obj){ o = sil>0. ? vec4(uSage*.55,.55) : vec4(0.); return; }
    // occlusion: ring of 8 taps, darker where the neighbours sit in front
    float ao=0.; float R=uS*9.;
    for(int i=0;i<8;i++){ float a=float(i)*.785+.39; vec2 q=uv+vec2(cos(a),sin(a))*R*uPx;
      float dn=texture(tD,q).r; if(dn<1.){ float dz=z-L(dn); ao+=smoothstep(2.,30.,dz)*(1.-smoothstep(80.,160.,dz)); } }
    ao=1.-ao/8.*.55;
    vec3 c=texture(tC,uv).rgb*ao;
    c=mix(c,uInk,e*.78);
    if(sil>0.) c=mix(c,uSage,.65);
    o=vec4(c,1.);
  }`;
  function prog(vs,fs){
    const p=gl.createProgram();
    for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));gl.attachShader(p,sh)}
    gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={}; const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace(/\[0\]$/,'')]=gl.getUniformLocation(p,a.name)}
    return {p,u};
  }
  const P1=prog(VS1,FS1), P2=prog(VS2,FS2);

  // ---------- geometry
  const parts=man.parts.map((m,i)=>{
    const vb=new Uint8Array(m.nv*12); MeshoptDecoder.decodeVertexBuffer(vb,m.nv,12,src.subarray(m.v[0],m.v[0]+m.v[1]));
    const ib=new Uint32Array(m.ni); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(ib.buffer),m.ni,4,src.subarray(m.i[0],m.i[0]+m.i[1]));
    const vao=gl.createVertexArray(); gl.bindVertexArray(vao);
    const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,vb,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,false,12,0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.BYTE,true,12,8);
    const e=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ib,gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const tr=m.tr; const t0=tr.length>1?tr[0][0]:Infinity, t1=tr[tr.length-1][0];
    return {m, vao, n:m.ni, id:i+1, col:COL[m.k], tr, t0, t1, gone:m.gone, off:[0,0,0], a:1};
  });
  const byName=Object.fromEntries(parts.map(p=>[p.m.n,p]));

  // ---------- timeline: stop k = the moment its group has finished leaving
  const groupEnd=names=>Math.max(...names.map(n=>byName[n].gone ?? byName[n].t1));
  const groupStart=names=>Math.min(...names.map(n=>byName[n].t0));
  const coreNames=parts.filter(p=>p.m.k==='core').map(p=>p.m.n);
  STOPS.forEach(s=>{ if(s.parts==='core') s.parts=coreNames; });
  const T=[groupStart(STOPS[1].parts)-0.25];
  for(let k=1;k<STOPS.length;k++) T.push(groupEnd(STOPS[k].parts)+0.15);

  // stage progress u in [0, STOPS.length-1] -> clip time
  const timeAt=u=>{const k=Math.min(Math.floor(u),STOPS.length-2), f=u-k; return T[k]+(T[k+1]-T[k])*f};

  function pose(t){
    for(const p of parts){
      const tr=p.tr; let o=[0,0,0];
      if(t<=tr[0][0]) o=[tr[0][1],tr[0][2],tr[0][3]];
      else if(t>=tr[tr.length-1][0]) {const q=tr[tr.length-1]; o=[q[1],q[2],q[3]]}
      else { let i=1; while(tr[i][0]<t)i++; const a=tr[i-1],b=tr[i],f=(t-a[0])/(b[0]-a[0]); o=[a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,a[3]+(b[3]-a[3])*f]; }
      p.off=o;
      // dissolve over the last stretch of travel, gone where the clip removes the part
      if(p.gone==null){p.a=1;p.mv=0;continue}
      const end=p.gone, len=Math.max(.35,(end-p.t0)*.32);
      p.a=Math.max(0,Math.min(1,(end-t)/len));
      p.mv=Math.max(0,Math.min(1,(t-p.t0)/.35));
    }
  }

  // ---------- camera
  const bb=man.bb, ctr=[(bb[0]+bb[3])/2,(bb[1]+bb[4])/2,(bb[2]+bb[5])/2-15];
  const FOV=24*Math.PI/180;
  let view, proj, eye, vp, W=0, H=0;
  function camera(u){
    const az=(-62+u*4.2)*Math.PI/180, el=13*Math.PI/180;
    const aspect=W/H, tf=Math.tan(FOV/2), dist=Math.max(700/tf, 450/(tf*aspect));
    eye=[ctr[0]+dist*Math.cos(el)*Math.cos(az), ctr[1]+dist*Math.cos(el)*Math.sin(az), ctr[2]+dist*Math.sin(el)];
    view=lookAt(eye,ctr,[0,0,1]); proj=persp(FOV,aspect,dist-1400,dist+1400); vp=mul(proj,view);
    P2.near=dist-1400; P2.far=dist+1400;
  }

  // ---------- framebuffers
  let fbo, tC, tG, tD;
  function tex(fmt,ifmt,type){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,W,H,0,fmt,type,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
  function targets(){
    if(fbo){gl.deleteFramebuffer(fbo);[tC,tG,tD].forEach(t=>gl.deleteTexture(t))}
    tC=tex(gl.RGBA,gl.RGBA8,gl.UNSIGNED_BYTE); tG=tex(gl.RGBA,gl.RGBA8,gl.UNSIGNED_BYTE); tD=tex(gl.DEPTH_COMPONENT,gl.DEPTH_COMPONENT24,gl.UNSIGNED_INT);
    fbo=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tC,0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,tG,0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tD,0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  const SS=2; // the buffer is always 2x the CSS size (supersampled on 1x screens, native on 2x; never above 2)
  function resize(){
    const r=media.getBoundingClientRect(); const w=Math.round(r.width*SS), h=Math.round(r.height*SS);
    if(w===W&&h===H) return false; W=cv.width=w; H=cv.height=h; targets(); return true;
  }

  const L1=norm([-0.45,-0.75,0.62]), L2=norm([0.7,0.35,0.15]);
  function draw(u){
    const t=timeAt(u); pose(t); camera(u);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo); gl.viewport(0,0,W,H);
    gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]); gl.clearBufferfv(gl.COLOR,1,[.5,.5,.5,0]); gl.clearBufferfi(gl.DEPTH_STENCIL,0,1,0);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(P1.p); const u1=P1.u;
    gl.uniformMatrix4fv(u1.uVP,false,vp); gl.uniform3fv(u1.uBB,[bb[0],bb[1],bb[2]]); gl.uniform1f(u1.uQS,man.qs);
    gl.uniform3fv(u1.uEye,eye); gl.uniform3fv(u1.uL1,L1); gl.uniform3fv(u1.uL2,L2);
    gl.uniformMatrix3fv(u1.uVR,false,[view[0],view[1],view[2],view[4],view[5],view[6],view[8],view[9],view[10]]);
    for(const p of parts){ if(p.a<=0.001) continue;
      gl.uniform3fv(u1.uOff,p.off); gl.uniform3fv(u1.uCol,p.col); gl.uniform1f(u1.uA,p.a); gl.uniform1f(u1.uMv,p.mv||0); gl.uniform1f(u1.uId,p.id);
      gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES,p.n,gl.UNSIGNED_INT,0); }
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,W,H); gl.disable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P2.p); const u2=P2.u;
    [[tC,'tC'],[tG,'tG'],[tD,'tD']].forEach(([t,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u2[n],i)});
    gl.uniform2f(u2.uPx,1/W,1/H); gl.uniform1f(u2.uN,P2.near); gl.uniform1f(u2.uF,P2.far); gl.uniform1f(u2.uS,SS*0.75);
    gl.uniform3fv(u2.uInk,[0.035,0.047,0.055]); gl.uniform3fv(u2.uSage,[0.773,0.859,0.675]);
    gl.drawArrays(gl.TRIANGLES,0,3);
    place(u);
  }

  // ---------- the tag that follows the moving group
  const tag=root.querySelector('.kp-tag'), tagT=tag&&tag.querySelector('.kp-tag-t'), lead=root.querySelector('.kp-lead');
  function project(p){const x=vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12], y=vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13], w=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];
    return [(x/w*.5+.5)*W/SS, (1-(y/w*.5+.5))*H/SS]}
  let tagFor=null;
  const KEYS={KA2:1,KA5:1,KC2:1,KC5:1,KD2:1,KD5:1};
  function place(u){
    if(!tag) return;
    const k=Math.min(STOPS.length-1, Math.max(0, Math.ceil(u-0.001))), s=STOPS[k], t=timeAt(u);
    let text=TAG[s.id], anchor=null, lineOn=true;
    const vis=n=>{const p=byName[n];return p&&p.a>0.02};
    const pos=p=>[p.m.c[0]+p.off[0],p.m.c[1]+p.off[1],p.m.c[2]+p.off[2]];
    const d2=q=>(q[0]-eye[0])**2+(q[1]-eye[1])**2+(q[2]-eye[2])**2;
    if(k===0){ anchor=null; lineOn=false; }
    else if(s.id==='core'){
      const moving=coreNames.map(n=>byName[n]).filter(p=>p.a>0.02&&p.t0<=t).sort((x,y)=>y.t0-x.t0);
      if(moving.length){ const p=moving[0]; anchor=pos(p); text=p.m.n+(KEYS[p.m.n]?' · key piece':' · core piece'); }
      else if(u>=STOPS.length-1.02){ anchor=pos(byName.CAST); }
    } else {
      const g=s.parts.filter(vis).map(n=>byName[n]);
      if(g.length){ const p=g.reduce((x,y)=>d2(pos(x))<d2(pos(y))?x:y); anchor=pos(p); }
    }
    const off = k>0 && !anchor;
    root.classList.toggle('kp-tag-off', off);
    if(off) return;
    if(tagFor!==text){ tagT.textContent=text; tagFor=text; }
    const bw=W/SS, bh=H/SS, tw=tag.offsetWidth, th=tag.offsetHeight, pad=12;
    let tx, ty, x=0, y=0, right=false;
    if(anchor){ [x,y]=project(anchor); right = x < bw*.5; tx = right ? x+26 : x-26-tw; ty = y-th-24; }
    else { tx=pad+4; ty=bh-th-pad-4; }
    tx=Math.max(pad,Math.min(bw-tw-pad,tx)); ty=Math.max(42,Math.min(bh-th-pad,ty));
    tag.style.transform=`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px)`;
    if(lead){
      const svg=lead.parentNode, sq=svg.querySelector('rect');
      svg.style.visibility = anchor&&lineOn ? '' : 'hidden';
      if(anchor){ const ax=Math.max(4,Math.min(bw-4,x)), ay=Math.max(4,Math.min(bh-4,y)), ex = right ? tx : tx+tw, ey = ty+th;
        lead.setAttribute('x1',ax.toFixed(1)); lead.setAttribute('y1',ay.toFixed(1)); lead.setAttribute('x2',ex.toFixed(1)); lead.setAttribute('y2',ey.toFixed(1));
        sq.setAttribute('x',(ax-2.5).toFixed(1)); sq.setAttribute('y',(ay-2.5).toFixed(1)); }
    }
  }

  resize();
  return {draw, resize, stops:STOPS, timeAt, n:STOPS.length};
}

// ---------- small math
function norm(v){const l=Math.hypot(...v);return v.map(x=>x/l)}
function lookAt(e,c,up){const z=norm([e[0]-c[0],e[1]-c[1],e[2]-c[2]]);const x=norm(cross(up,z));const y=cross(z,x);
  return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -dot(x,e),-dot(y,e),-dot(z,e),1]}
function persp(f,a,n,fa){const t=1/Math.tan(f/2);return [t/a,0,0,0, 0,t,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,2*fa*n/(n-fa),0]}
function mul(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
