/* Timeline page (investors/index.html, served at /timeline/ too): an enhancement layer over the existing markup.
   The entry markup is written by another thread and read by assets/tl-live.js, so it is never changed in the file:
     <div class="log-e" id="keyseat-15-dec"><span class="log-d">15 DEC 2026</span><i class="log-dot"></i>
       <div><span class="badge ...">..</span><h3>Title</h3><p>Summary</p><ul class="tl-list">..</ul>..</div></div>
   At run time this script: puts the Timeline first, sorts entries newest first, groups them by month with a
   "show more" per month, makes each entry's detail collapsible (newest open), builds a sticky index (month, day,
   topic from simple keyword rules on the title), opens and scrolls to /investors/#<id>, and turns the catches and
   roadmap into captioned plates. Without JS everything is shown, in file order. */
/* Round 6: the shared header nav (all seven pages, a menu sheet on phones). Other pages carry it in their HTML;
   this page's HTML is appended to by another thread, so the header is upgraded here instead. */
(function(){
  var d=document,nav=d.querySelector('header .f-nav');
  if(!nav||nav.querySelector('.nv-btn'))return;
  var t=d.createElement('template');
  t.innerHTML="<nav class=\"f-nav\" aria-label=\"Main navigation\"><a class=\"f-hide-s\" href=\"/checks/\">Checks</a><a class=\"f-hide-s\" href=\"/results/\">Results</a><a class=\"f-hide-s\" href=\"/research/\">Research</a><a class=\"f-hide-s\" href=\"/timeline/\" aria-current=\"page\">Timeline</a><a class=\"f-hide-s\" href=\"/built-on/\">Built on</a><a class=\"f-hide-s\" href=\"/evidence/\">Evidence</a><a class=\"f-btn\" href=\"https://alicanrowe.com/info\">Get in touch</a><button class=\"nv-btn\" type=\"button\" popovertarget=\"nv-sheet\" aria-label=\"Menu: all seven pages\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 9h16M4 15h16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\"/></svg></button></nav>";nav.replaceWith(t.content.firstChild);
  t.innerHTML="<div class=\"nv-sheet\" id=\"nv-sheet\" popover><div class=\"f-wrap nv-in\"><div class=\"nv-top\"><p class=\"nv-cap\"><b>Index</b> / seven pages</p><button class=\"nv-x\" type=\"button\" popovertarget=\"nv-sheet\" popovertargetaction=\"hide\" aria-label=\"Close menu\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6 6 18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\"/></svg></button></div><nav aria-label=\"All pages\"><ol class=\"nv-list\"><li><a href=\"/\"><b>Pl. 01</b><span>Home</span></a></li><li><a href=\"/checks/\"><b>Pl. 02</b><span>Checks</span></a></li><li><a href=\"/results/\"><b>Pl. 03</b><span>Results</span></a></li><li><a href=\"/research/\"><b>Pl. 04</b><span>Research</span></a></li><li><a href=\"/timeline/\" aria-current=\"page\"><b>Pl. 05</b><span>Timeline</span></a></li><li><a href=\"/built-on/\"><b>Pl. 06</b><span>Built on</span></a></li><li><a href=\"/evidence/\"><b>Pl. 07</b><span>Evidence</span></a></li></ol></nav><p class=\"nv-foot\"><a class=\"f-btn\" href=\"https://alicanrowe.com/info\">Get in touch</a><span>Calculated so far. Nothing built yet.</span></p></div></div>";var hd=d.querySelector('header.f-bar');hd.parentNode.insertBefore(t.content.firstChild,hd.nextSibling);
  var f=d.querySelector('footer nav a[href="/built-on/"]');
  if(f&&!d.querySelector('footer nav a[href="/evidence/"]')){var a=d.createElement('a');a.href='/evidence/';a.textContent='Evidence';f.after(a)}
})();
(function(){
  var d=document,root=d.documentElement,main=d.getElementById('main');
  var prog=d.getElementById('progress'),log=prog&&prog.querySelector('.log');
  if(!main||!log)return;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var UNTIL='onbeforematch' in d.body;   // hidden="until-found": collapsed text stays findable with Ctrl+F
  var cDone=false,cWait=[];  // catches render later (fetch); deep links to them wait
  var OPEN_FIRST=window.innerWidth<900?1:3, PER_MONTH=10, STEP=12;
  var MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  var MONTH_NAME=['January','February','March','April','May','June','July','August','September','October','November','December'];

  // Topics: first match on the title wins nothing; an entry can carry several. Order = chip order.
  var TOPICS=[
    ['gears','Gears',/\bgears?\b|teeth|tooth/i],
    ['shafts','Shafts & bearings',/shaft|bearing|keyseat|\bkey\b|fillet|shoulder/i],
    ['sources','Stress & sources',/stress|factor|handbook|roark|peterson|noda|fatigue|friction|table|sources?d?\b|published|maker/i],
    ['generators','Generators',/generator|from requirements|requirements in|requirements\b|spring|screw jack|clamp|honing guide|\bstage\b|sweep|grids?\b/i],
    ['stinger','Stinger',/stinger/i],
    ['vehicles','Vehicles & robots',/tern|wayfarer|dart|drone|aircraft|vtol|robot|\barm\b|\bhand\b|openhand|controllers?/i],
    ['garments','Garments',/ikiya|coat|jacket|glove|panel|backwards/i],
    ['records','Records & tooling',/record|verify|evidence|suite|hand-off|drawings?|report|cache|optimi[sz]er|solver|feature history|mates?\b|sketch|cut files?|laser|tolerance|step\b|electronics|physics|test/i]
  ];

  function el(t,c,x){var n=d.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
  function txt(n){return n?n.textContent.replace(/\s+/g,' ').trim():''}
  function plural(n,w){return n+' '+w+(n===1?'':'s')}
  function accentHeading(h2){ // "What changed,<br>newest first." -> second line in sage, like the home page
    if(!h2||h2.querySelector('em'))return;var br=h2.querySelector('br');if(!br)return;
    var em=el('em');while(br.nextSibling)em.appendChild(br.nextSibling);h2.appendChild(em);
  }
  function cap(sec,n,label,right){
    var head=sec.querySelector('.section-heading');if(!head)return null;
    var p=el('p','plate-cap tlp-cap'),l=el('span'),b=el('b','','Pl. '+n);l.append(b,' / '+label);p.appendChild(l);
    var r=el('span','tlp-cap-r',right||'');p.appendChild(r);head.insertBefore(p,head.firstChild);
    accentHeading(head.querySelector('h2'));return r;
  }
  function hide(n,yes){ // findable hide where supported
    if(yes){if(UNTIL)n.setAttribute('hidden','until-found');else n.hidden=true}
    else n.removeAttribute('hidden');
  }

  /* ---------- 1. order: the Timeline first ---------- */
  var h1=main.querySelector('h1');
  if(h1&&prog.previousElementSibling!==h1)main.insertBefore(prog,h1.nextSibling);

  /* ---------- 2. read entries ---------- */
  var entries=[].slice.call(log.children).filter(function(e){return e.classList&&e.classList.contains('log-e')});
  var items=entries.map(function(e,i){
    var ds=txt(e.querySelector('.log-d')),m=ds.match(/(\d{1,2})(?:\s*[–—-]\s*(\d{1,2}))?\s+([A-Za-z]{3})[A-Za-z]*\.?\s+(\d{4})/);
    var day=0,mon=-1,yr=0;
    if(m){day=+(m[2]||m[1]);mon=MON.indexOf(m[3].toUpperCase());yr=+m[4]}
    var h3=e.querySelector('h3'),title=txt(h3);
    var tops=TOPICS.filter(function(t){return t[2].test(title)}).map(function(t){return t[0]});
    if(!tops.length)tops=['other'];
    if(!e.id)e.setAttribute('data-anon','');
    return {e:e,i:i,day:day,mon:mon,yr:yr,key:mon<0?0:yr*10000+(mon+1)*100+day,
      mkey:mon<0?'undated':yr+'-'+('0'+(mon+1)).slice(-2),title:title,tops:tops,h3:h3};
  });
  // newest first; same day keeps file order (the writer adds newest at the top)
  items.sort(function(a,b){return b.key-a.key||a.i-b.i});

  /* ---------- 3. collapsible detail ---------- */
  items.forEach(function(it,k){
    var e=it.e,box=e.querySelector(':scope>div'),h3=it.h3;e.classList.add('tlp-e');
    if(!box||!h3)return;
    var n=h3.nextSibling,sum=null;
    while(n&&n.nodeType!==1)n=n.nextSibling;
    if(n&&n.tagName==='P'){sum=n;sum.classList.add('tlp-sum')}
    var start=sum?sum.nextSibling:h3.nextSibling,rest=[];
    for(var x=start;x;x=x.nextSibling)rest.push(x);
    var real=rest.some(function(r){return r.nodeType===1&&r.tagName!=='STYLE'||r.nodeType===3&&r.textContent.trim()});
    var bt=el('button','tlp-t');bt.type='button';
    var tt=el('span','tlp-tt');while(h3.firstChild)tt.appendChild(h3.firstChild);bt.appendChild(tt);
    h3.appendChild(bt);it.btn=bt;
    if(e.id){var a=el('a','tlp-link','#');a.href='#'+e.id;a.setAttribute('aria-label','Link to this entry');h3.appendChild(a)}
    if(!real){bt.disabled=true;bt.classList.add('is-static');e.classList.add('is-open','is-short');return}
    var x2=el('div','tlp-x');x2.id='tlx-'+(e.id||('n'+it.i));
    rest.forEach(function(r){x2.appendChild(r)});box.appendChild(x2);it.x=x2;
    bt.setAttribute('aria-controls',x2.id);
    var ic=el('span','tlp-ic');ic.setAttribute('aria-hidden','true');bt.appendChild(ic);
    var li=x2.querySelectorAll('li').length,fi=x2.querySelectorAll('img').length,more=[];
    if(li)more.push(plural(li,'point'));if(fi)more.push(plural(fi,'figure'));
    if(more.length){var mc=el('span','tlp-more',more.join(', '));mc.setAttribute('aria-hidden','true');bt.appendChild(mc)}
    setOpen(it,k<OPEN_FIRST);
    if(UNTIL)x2.addEventListener('beforematch',function(){setOpen(it,true)});
    bt.addEventListener('click',function(){setOpen(it,!e.classList.contains('is-open'));status()});
  });
  function setOpen(it,o){
    if(!it.x)return;it.e.classList.toggle('is-open',o);it.btn.setAttribute('aria-expanded',o?'true':'false');hide(it.x,!o);
  }

  /* ---------- 4. months, re-laid newest first, with "show more" ---------- */
  var months=[],byM={};
  items.forEach(function(it){
    var g=byM[it.mkey];
    if(!g){g=byM[it.mkey]={key:it.mkey,yr:it.yr,mon:it.mon,items:[],shown:PER_MONTH};months.push(g)}
    g.items.push(it);it.g=g;
  });
  var frag=d.createDocumentFragment();
  months.forEach(function(g){
    var lab=g.mon<0?'Undated':MONTH_NAME[g.mon]+' '+g.yr;g.label=lab;g.short=g.mon<0?'Undated':MON[g.mon].charAt(0)+MON[g.mon].slice(1).toLowerCase()+' '+g.yr;
    var hd=el('div','tlp-m');hd.id='m-'+g.key;g.head=hd;
    var hn=el('h3','tlp-m-n',lab),hc=el('span','tlp-m-c');g.count=hc;hd.append(hn,hc);
    frag.appendChild(hd);
    g.items.forEach(function(it){frag.appendChild(it.e)});
    var row=el('div','tlp-row'),b=el('button','tlp-btn');b.type='button';row.appendChild(b);g.row=row;g.btn=b;
    b.addEventListener('click',function(){
      var first=g.items.filter(function(it){return it.e.hasAttribute('hidden')&&match(it)})[0];
      g.shown+=STEP;apply();if(first&&first.btn)first.btn.focus({preventScroll:true});
    });
    frag.appendChild(row);
    // leftovers that are not entries (none today) stay after the list
  });
  log.insertBefore(frag,log.firstChild);
  log.classList.add('tlp-on');

  /* ---------- 5. sticky index: month filter, day jumps, topics ---------- */
  var topicCount={};items.forEach(function(it){it.tops.forEach(function(t){topicCount[t]=(topicCount[t]||0)+1})});
  var tlist=TOPICS.map(function(t){return [t[0],t[1]]}).concat([['other','Other']]).filter(function(t){return topicCount[t[0]]});
  var state={m:'',t:'',d:''};
  var rail=el('nav','tlp-rail');rail.setAttribute('aria-label','Timeline index');
  var inner=el('div','tlp-rail-in');rail.appendChild(inner);
  function group(label,cls){var w=el('div','tlp-g '+(cls||''));var l=el('p','tlp-gl',label);w.appendChild(l);var u=el('div','tlp-chips');u.setAttribute('role','group');u.setAttribute('aria-label',label);w.appendChild(u);inner.appendChild(w);return u}
  function chip(host,label,n,kind,val){
    var b=el('button','tlp-chip');b.type='button';b.dataset.k=kind;b.dataset.v=val;
    b.append(el('span','',label));if(n!=null){var c=el('span','tlp-n',String(n));b.appendChild(c)}
    b.setAttribute('aria-pressed',val===''?'true':'false');
    b.addEventListener('click',function(){state[kind]=state[kind]===val?'':val;apply();syncChips()});
    host.appendChild(b);return b;
  }
  /* Entries-per-day plate: one tick per entry, coloured by status; each day is a filter (replaces the month and day chips) */
  var KIND=function(it){var b=it.e.querySelector('.badge'),t=txt(b).toLowerCase();
    return !b?'calc':/released|measured|built/.test(t)?'meas':/progress/.test(t)?'wip':b.classList.contains('b-open')?'open':'calc'};
  var dated=items.filter(function(it){return it.key});
  var pl=null,dayBtns=[];
  if(dated.length){
    var D0=new Date(dated[dated.length-1].yr,dated[dated.length-1].mon,dated[dated.length-1].day),D1=new Date(dated[0].yr,dated[0].mon,dated[0].day);
    var nDays=Math.round((D1-D0)/864e5)+1,byDay={};
    dated.forEach(function(it){(byDay[it.key]=byDay[it.key]||[]).push(it)});
    pl=el('figure','plate plate-grid tlp-plate');
    var pc=el('p','plate-cap');var pcl=el('span');pcl.append(el('b','','Per day'),d.createTextNode(' / one tick per entry, '+plural(nDays,'day')));
    var clr=el('button','tlp-clr','All days');clr.type='button';clr.hidden=true;
    clr.addEventListener('click',function(){state.d='';apply();syncChips()});
    var pcr=el('span','tlp-pc-r');pcr.append(el('span','tlp-pc-h','Choose a day to filter'),clr);pc.append(pcl,pcr);
    var strip=el('div','tlp-strip');strip.setAttribute('role','group');strip.setAttribute('aria-label','Entries per day. Choose a day to show only its entries.');
    var seq=0,mx=0;Object.keys(byDay).forEach(function(k){mx=Math.max(mx,byDay[k].length)});
    strip.style.setProperty('--mx',mx);strip.style.setProperty('--cols',nDays);
    for(var i=0;i<nDays;i++){
      var dt=new Date(D0.getFullYear(),D0.getMonth(),D0.getDate()+i),key=dt.getFullYear()*10000+(dt.getMonth()+1)*100+dt.getDate();
      var list=(byDay[key]||[]).slice().reverse(),mname=MON[dt.getMonth()].charAt(0)+MON[dt.getMonth()].slice(1).toLowerCase();
      var col=el(list.length?'button':'span','tlp-day'+(list.length?'':' is-empty'));
      if(list.length){col.type='button';col.dataset.v=key;col.setAttribute('aria-pressed','false');
        col.setAttribute('aria-label',dt.getDate()+' '+mname+' '+dt.getFullYear()+': '+plural(list.length,'entry').replace(/entrys$/,'entries'));
        col.addEventListener('click',(function(k){return function(){state.d=state.d===k?'':k;apply();syncChips()}})(key));dayBtns.push(col)}
      else col.setAttribute('aria-hidden','true');
      var st=el('span','tlp-stack');st.setAttribute('aria-hidden','true');
      list.forEach(function(it){var t=el('i','k-'+KIND(it));t.style.setProperty('--k',seq++);st.appendChild(t)});
      var cnt=el('span','tlp-dc',list.length?String(list.length):'');cnt.setAttribute('aria-hidden','true');
      var dl=el('span','tlp-dl',String(dt.getDate()));dl.setAttribute('aria-hidden','true');
      if(i===0||dt.getDate()===1){col.classList.add('is-m');dl.setAttribute('data-m',mname)}
      col.append(cnt,st,dl);strip.appendChild(col);
    }
    var key=el('p','tlp-key');key.setAttribute('aria-hidden','true');
    [['calc','Calculated'],['wip','In progress'],['open','Open'],['meas','Released']].forEach(function(k){
      if(items.some(function(it){return KIND(it)===k[0]})){var s=el('span');s.append(el('i','k-'+k[0]),d.createTextNode(k[1]));key.appendChild(s)}});
    pl.append(pc,strip,key);
    prog.insertBefore(pl,prog.querySelector('.section-heading').nextSibling);
    if(!RM&&'IntersectionObserver' in window){pl.classList.add('is-wait');var pio=new IntersectionObserver(function(es){if(es[0].isIntersecting){pl.classList.remove('is-wait');pl.classList.add('is-in');pio.disconnect()}},{threshold:.2});pio.observe(pl)}
  }
  var tHost=group('Topic','tlp-g-t');chip(tHost,'All topics',null,'t','');
  tlist.forEach(function(t){chip(tHost,t[1],topicCount[t[0]],'t',t[0])});
  var foot=el('div','tlp-g tlp-g-f');
  var stat=el('p','tlp-stat');stat.setAttribute('aria-live','polite');
  var all=el('button','tlp-btn tlp-all');all.type='button';
  all.addEventListener('click',function(){
    var vis=items.filter(function(it){return it.x&&!it.e.hasAttribute('hidden')});
    var open=vis.some(function(it){return !it.e.classList.contains('is-open')});
    vis.forEach(function(it){setOpen(it,open)});status();
  });
  foot.append(stat,all);inner.appendChild(foot);
  prog.insertBefore(rail,log);
  prog.classList.add('tlp-grid');

  function match(it){return (!state.m||it.mkey===state.m)&&(!state.t||it.tops.indexOf(state.t)>=0)&&(!state.d||it.key===state.d)}
  function syncChips(){[].forEach.call(rail.querySelectorAll('.tlp-chip'),function(b){b.setAttribute('aria-pressed',state[b.dataset.k]===b.dataset.v?'true':'false')});
    dayBtns.forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.v===state.d))});if(pl){pl.classList.toggle('has-d',!!state.d);pl.querySelector('.tlp-clr').hidden=!state.d}}
  function apply(){
    var filt=!!state.t||!!state.d;
    months.forEach(function(g){
      var ms=g.items.filter(match),n=0;
      g.items.forEach(function(it){
        var ok=match(it),show=ok&&(filt||n<g.shown);
        if(ok)n++;
        if(!ok){it.e.hidden=true;it.e.classList.add('is-out')}
        else{it.e.classList.remove('is-out');hide(it.e,!show)}
      });
      var vis=ms.filter(function(it){return !it.e.hasAttribute('hidden')}).length;
      g.head.hidden=!ms.length;
      g.count.textContent=(ms.length<g.items.length?ms.length+' of ':'')+plural(g.items.length,'entry').replace(/entrys$/,'entries');
      var left=ms.length-vis;
      g.row.hidden=left<=0;
      if(left>0){g.btn.textContent='Show '+Math.min(STEP,left)+' more ('+left+' left)';g.btn.setAttribute('aria-label','Show '+Math.min(STEP,left)+' more entries from '+g.label+', '+left+' left')}
    });
    status();
  }
  function status(){
    var vis=items.filter(function(it){return !it.e.hasAttribute('hidden')}),m=items.filter(match).length;
    stat.textContent='Showing '+vis.length+' of '+(m<items.length?m+' matching ('+items.length+' in all)':plural(items.length,'entry').replace(/entrys$/,'entries'));
    var closed=vis.some(function(it){return it.x&&!it.e.classList.contains('is-open')});
    all.textContent=closed?'Open all shown':'Close all shown';
  }
  // beforematch on a hidden entry (Ctrl+F) reveals its month
  if(UNTIL)items.forEach(function(it){it.e.addEventListener('beforematch',function(){reveal(it)})});
  function reveal(it){
    var g=it.g,idx=g.items.indexOf(it);
    if(!match(it)){state.m='';state.t='';state.d='';syncChips()}
    if(idx>=g.shown)g.shown=Math.ceil((idx+1)/STEP)*STEP;
    apply();
  }

  /* summary under the heading: counts per badge label, honest; the "nothing built" line only while it is true */
  var bc={},order=[];
  [].forEach.call(log.querySelectorAll('.tlp-e .badge'),function(b){var k=txt(b).split(/[,.;]/)[0].toLowerCase();if(!bc[k]){bc[k]=0;order.push(k)}bc[k]++});
  var parts=order.sort(function(a,b){return bc[b]-bc[a]}).map(function(k){return bc[k]+' '+k});
  var built=order.some(function(k){return /measured|built|tested/.test(k)});
  var first=items[items.length-1],last=items[0];
  function dstr(it){return it&&it.mon>=0?it.day+' '+MON[it.mon].charAt(0)+MON[it.mon].slice(1).toLowerCase()+' '+it.yr:''}
  cap(prog,'01','Timeline',plural(items.length,'entry').replace(/entrys$/,'entries')+' \u00b7 '+dstr(first)+' to '+dstr(last));
  var lede=el('p','tlp-lede');
  lede.textContent='Every change, newest first: '+parts.join(', ')+'.'+(built?'':' Nothing listed here has been built or measured on a bench yet.');
  var sh=prog.querySelector('.section-heading');if(sh)sh.appendChild(lede);

  /* ---------- 6. deep links: /investors/#<id> opens and scrolls to the entry ---------- */
  function goTo(id,instant){
    if(!id)return false;var t=d.getElementById(id);if(!t)return false;
    var e=t.closest?t.closest('.log-e'):null;
    if(e){
      var it=items.filter(function(o){return o.e===e})[0];
      if(it){reveal(it);setOpen(it,true);status()}
      e.classList.remove('is-target');void e.offsetWidth;e.classList.add('is-target');
      scrollTo(t,instant);if(it&&it.btn)it.btn.focus({preventScroll:true});return true;
    }
    if(t.closest&&t.closest('#catches'))whenCatches(function(){scrollTo(t,true)});
    else if(t.hidden&&t.classList.contains('tlp-m')){state.m='';state.t='';state.d='';syncChips();apply();scrollTo(t,instant)}
    else scrollTo(t,instant);
    return true;
  }
  function scrollTo(t,instant){t.scrollIntoView({block:'start',behavior:(instant||RM)?'instant':'smooth'})}
  d.addEventListener('click',function(ev){
    var a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(!a||ev.defaultPrevented||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
    var id=decodeURIComponent(a.getAttribute('href').slice(1));var t=id&&d.getElementById(id);if(!t)return;
    ev.preventDefault();if(location.hash!=='#'+id)history.pushState(null,'','#'+id);goTo(id,false);
  });
  window.addEventListener('hashchange',function(){goTo(decodeURIComponent(location.hash.slice(1)),false)});
  window.addEventListener('popstate',function(){goTo(decodeURIComponent(location.hash.slice(1)),true)});

  apply();
  var h=decodeURIComponent(location.hash.slice(1));
  if(h){
    if('scrollRestoration' in history)history.scrollRestoration='manual';
    goTo(h,true);
    // fonts and late layout can move things: settle once more after load
    window.addEventListener('load',function(){var t=d.getElementById(h);if(t&&location.hash.slice(1)===h){var e=t.closest('.log-e')||t;var r=e.getBoundingClientRect();if(Math.abs(r.top-parseFloat(getComputedStyle(root).scrollPaddingTop||0))>40)scrollTo(e,true)}});
  }

  /* ---------- 7. roadmap plate ---------- */
  var rm=d.getElementById('roadmap');
  if(rm){
    cap(rm,'03','Roadmap','Compute and benchmarks');
    var tl=rm.querySelector('.timeline');
    if(tl){tl.classList.add('plate','tlp-road');
      [].forEach.call(tl.querySelectorAll('article>span:first-child'),function(s){
        var t=txt(s),m=t.match(/^(.*?)\s*\/\s*(.+)$/),dt=m?m[1]:'',st=m?m[2]:t;
        var cls=/^not\b/i.test(st)?'status--no':/^done\b/i.test(st)?'status--ok':'status--wip';
        s.textContent='';s.classList.add('tlp-rd');
        if(dt)s.appendChild(el('span','tlp-rd-d',dt));
        s.appendChild(el('span','status '+cls,st.charAt(0)+st.slice(1).toLowerCase()));
        s.parentNode.classList.add('is-'+cls.slice(8));
      });
    }
  }

  /* ---------- 8. catches plate (the list is drawn from catches.json by the inline script) ---------- */
  var cs=d.getElementById('catches'),host=d.getElementById('catches-list'),cR=cs&&cap(cs,'02','Catches','');
  function whenCatches(f){if(cDone)f();else cWait.push(f)}
  function enhanceCatches(){
    var list=[].slice.call(host.querySelectorAll(':scope>.catch'));if(!list.length||cDone)return;cDone=true;
    host.classList.add('plate','tlp-catches');
    var openN=list.filter(function(a){var p=a.querySelector('.f-pill');return p&&p.dataset.s==='next'}).length;
    if(cR)cR.textContent=plural(list.length,'catch').replace(/catchs$/,'catches')+' · '+openN+' open';
    var SHOW=4,shown=SHOW;
    list.forEach(function(a,k){
      var p=a.querySelector('.f-pill');
      if(p){p.className='status '+(p.dataset.s==='next'?'status--wip':'status--ok')}
      var h=a.querySelector('h3');if(!h)return;
      var rest=[];for(var x=h.nextSibling;x;x=x.nextSibling)rest.push(x);
      if(!rest.length)return;
      var bx=el('div','tlp-x');bx.id='tlc-'+k;rest.forEach(function(r){bx.appendChild(r)});a.appendChild(bx);
      var bt=el('button','tlp-t');bt.type='button';bt.setAttribute('aria-controls',bx.id);
      var tt=el('span','tlp-tt');while(h.firstChild)tt.appendChild(h.firstChild);bt.appendChild(tt);
      var ic=el('span','tlp-ic');ic.setAttribute('aria-hidden','true');bt.appendChild(ic);h.appendChild(bt);
      function so(o){a.classList.toggle('is-open',o);bt.setAttribute('aria-expanded',o?'true':'false');hide(bx,!o)}
      so(k===0);bt.addEventListener('click',function(){so(!a.classList.contains('is-open'))});
      if(UNTIL)bx.addEventListener('beforematch',function(){so(true)});
      if(k>=SHOW){hide(a,true);if(UNTIL)a.addEventListener('beforematch',function(){hide(a,false)})}
    });
    if(list.length>SHOW){
      var row=el('div','tlp-row'),b=el('button','tlp-btn');b.type='button';row.appendChild(b);host.appendChild(row);
      var lbl=function(){var left=list.filter(function(a){return a.hasAttribute('hidden')}).length;row.hidden=!left;b.textContent='Show '+Math.min(8,left)+' more catches ('+left+' left)'};
      b.addEventListener('click',function(){var n=0,f=null;list.forEach(function(a){if(a.hasAttribute('hidden')&&n<8){hide(a,false);n++;if(!f)f=a}});lbl();var fb=f&&f.querySelector('.tlp-t');if(fb)fb.focus({preventScroll:true})});
      lbl();
    }
    cWait.splice(0).forEach(function(f){f()});
  }
  if(host){
    if(host.querySelector('.catch'))enhanceCatches();
    else if('MutationObserver' in window){var mo=new MutationObserver(function(){if(host.querySelector('.catch')){mo.disconnect();enhanceCatches()}});mo.observe(host,{childList:true})}
  }

  /* ---------- 9. about: same heading voice ---------- */
  var ab=d.getElementById('about');if(ab)accentHeading(ab.querySelector('h2'));

  root.classList.add('tlp-ready');
})();
