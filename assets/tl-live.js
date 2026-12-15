/* Home Timeline strip, kept live: reads the newest entries from the Timeline page (/investors/, served at /timeline/ too)
   and renders them in place of the static list, as date + title. Each entry there is a .log-e with an id (e.g. keyseat-15-dec),
   a .log-d date and an h3 title. The page is streamed and only read up to the sixth entry; the rest is not downloaded or parsed.
   If the fetch or the parse fails, the static list stays. */
(function(){
  var list=document.querySelector('.tl .tl-list');if(!list||!window.fetch||!window.DOMParser)return;
  var MAX=5,MON={JAN:'01',FEB:'02',MAR:'03',APR:'04',MAY:'05',JUN:'06',JUL:'07',AUG:'08',SEP:'09',OCT:'10',NOV:'11',DEC:'12'};
  var MARK='<div class="log-e"';
  function txt(el){return el?el.textContent.replace(/\s+/g,' ').trim():''}
  function enough(s){var n=0,i=s.indexOf(MARK);while(i>=0){if(++n>MAX)return i;i=s.indexOf(MARK,i+1)}return -1}
  function head(r){
    if(!r.body||!r.body.getReader||!window.TextDecoder)return r.text();
    var rd=r.body.getReader(),dec=new TextDecoder(),buf='';
    return (function pump(){return rd.read().then(function(x){
      if(x.done)return buf+dec.decode();
      buf+=dec.decode(x.value,{stream:true});
      var cut=enough(buf);if(cut>=0){rd.cancel().catch(function(){});return buf.slice(0,cut)}
      return pump();
    })})();
  }
  function render(html){
    var i=html.indexOf(MARK);if(i<0)return;
    var doc=new DOMParser().parseFromString('<div>'+html.slice(i)+'</div>','text/html'),es=[].slice.call(doc.querySelectorAll('.log-e[id]')).slice(0,MAX),out=[];
    es.forEach(function(e){
      var title=txt(e.querySelector('h3')),d=txt(e.querySelector('.log-d')),p=d.split(' ');
      if(!title||p.length<2)return;
      var li=document.createElement('li'),t=document.createElement('time'),b=document.createElement('b'),a=document.createElement('a');
      var mon=MON[(p[1]||'').toUpperCase()];
      if(mon&&p[2])t.dateTime=p[2]+'-'+mon+'-'+('0'+p[0].replace(/\D.*$/,'')).slice(-2);
      t.textContent=p[0]+' '+p[1].charAt(0)+p[1].slice(1).toLowerCase();
      a.href='/investors/#'+encodeURIComponent(e.id);a.textContent=title;b.appendChild(a);
      li.appendChild(t);li.appendChild(b);out.push(li);
    });
    if(out.length<4)return;
    var same=out.length===list.children.length&&out.every(function(li,k){return list.children[k].textContent===li.textContent});
    if(same){list.dataset.live='1';return}
    list.textContent='';out.forEach(function(li){list.appendChild(li)});
    list.dataset.live='1';
  }
  function go(){fetch('/investors/',{credentials:'same-origin'}).then(function(r){if(!r.ok)throw 0;return head(r)}).then(render).catch(function(){})}
  // fetch when the strip is near, not at load
  if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();go()}},{rootMargin:'800px 0px'});o.observe(list)}
  else go();
})();
