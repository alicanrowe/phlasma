/* Home Timeline strip, kept live: reads the newest entries from the Timeline page (/investors/, served at /timeline/ too)
   and renders them in place of the static list. Each entry there is a .log-e with an id (e.g. keyseat-15-dec), a .log-d date,
   an h3 title and a list whose first item is used as the one-line summary. If the fetch or the parse fails, the static list stays. */
(function(){
  var list=document.querySelector('.tl .tl-list');if(!list||!window.fetch||!window.DOMParser)return;
  var MAX=5,MON={JAN:'01',FEB:'02',MAR:'03',APR:'04',MAY:'05',JUN:'06',JUL:'07',AUG:'08',SEP:'09',OCT:'10',NOV:'11',DEC:'12'};
  function txt(el){return el?el.textContent.replace(/\s+/g,' ').trim():''}
  function summary(e){
    var li=e.querySelector('ul li'),s='';
    if(li){var c=li.cloneNode(true),b=c.querySelector('b');if(b&&c.firstChild===b)c.removeChild(b);s=txt(c)}
    if(!s)s=txt(e.querySelector('h3 + p'));
    var m=s.match(/^.+?[.!?](?=\s|$)/);if(m&&m[0].length>40)s=m[0];
    if(s.length>140)s=s.slice(0,140).replace(/\s+\S*$/,'')+'…';
    return s;
  }
  fetch('/investors/',{credentials:'same-origin'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(html){
    var doc=new DOMParser().parseFromString(html,'text/html'),es=[].slice.call(doc.querySelectorAll('.log-e[id]')).slice(0,MAX),out=[];
    es.forEach(function(e){
      var title=txt(e.querySelector('h3')),d=txt(e.querySelector('.log-d')),p=d.split(' ');
      if(!title||p.length<2)return;
      var li=document.createElement('li'),t=document.createElement('time'),b=document.createElement('b'),a=document.createElement('a'),s=document.createElement('span');
      var mon=MON[(p[1]||'').toUpperCase()];
      if(mon&&p[2])t.dateTime=p[2]+'-'+mon+'-'+('0'+p[0]).slice(-2);
      t.textContent=p[0]+' '+p[1].charAt(0)+p[1].slice(1).toLowerCase();
      a.href='/investors/#'+encodeURIComponent(e.id);a.textContent=title;b.appendChild(a);
      s.textContent=summary(e);
      li.appendChild(t);li.appendChild(b);li.appendChild(s);out.push(li);
    });
    if(out.length<4)return;
    list.textContent='';out.forEach(function(li){list.appendChild(li)});
    list.dataset.live='1';
    var h=document.getElementById('tl-h');if(h)h.textContent='Newest on the Timeline.';
  }).catch(function(){});
})();
