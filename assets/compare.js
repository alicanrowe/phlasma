/* Before/after compare: drag (mouse, pen or touch) or use the range input (keyboard: arrows, Home, End).
   Markup: .cmp > img (after), img.cmp-before, .cmp-line, input.cmp-range. --x is the divider position. */
(function(){
  [].forEach.call(document.querySelectorAll('.cmp'),function(c){
    var r=c.querySelector('.cmp-range'),down=false;
    function set(v){v=Math.max(0,Math.min(100,v));c.style.setProperty('--x',v+'%');if(+r.value!==Math.round(v))r.value=Math.round(v)}
    function at(e){var b=c.getBoundingClientRect();set((e.clientX-b.left)/b.width*100)}
    r.addEventListener('input',function(){set(+r.value)});
    c.addEventListener('pointerdown',function(e){if(e.button>0)return;down=true;try{c.setPointerCapture(e.pointerId)}catch(_){}at(e)});
    c.addEventListener('pointermove',function(e){if(down)at(e)});
    function up(){down=false}
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    set(+r.value);
  });
})();
