/* A thin line down the left edge that draws as you scroll and ties the sections together. No framework. */
(function(){
  var main=document.getElementById('main');if(!main)return;
  var secs=[].slice.call(main.querySelectorAll(':scope > section[id]'));if(secs.length<3)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var t=document.createElement('div');t.className='thread';t.setAttribute('aria-hidden','true');
  t.innerHTML='<i class="tl"></i><i class="tf"></i><i class="tp"></i>';
  var nodes=secs.map(function(s){var a=document.createElement('a');a.className='tn';a.href='#'+s.id;a.tabIndex=-1;
    var h=s.querySelector('h2,h1');a.title=h?(h.tagName==='H1'?'Top':h.textContent):s.id;t.appendChild(a);return a});
  main.appendChild(t);
  var fill=t.querySelector('.tf'),tops=[];
  function layout(){
    var m=main.getBoundingClientRect().top+scrollY;
    secs.forEach(function(s,i){var y=s.getBoundingClientRect().top+scrollY-m+(i?44:60);tops[i]=y;nodes[i].style.top=y+'px'});
    t.style.setProperty('--end',(main.offsetHeight-24)+'px');
    paint();
  }
  function paint(){
    var m=main.getBoundingClientRect().top+scrollY;
    var y=reduce?main.offsetHeight:Math.max(0,Math.min(main.offsetHeight-24,scrollY+innerHeight*.45-m));
    fill.style.height=y+'px';
    var cur=-1;tops.forEach(function(v,i){var on=v<=y;nodes[i].classList.toggle('on',on);if(on)cur=i});
  }
  var q=false;addEventListener('scroll',function(){if(q)return;q=true;requestAnimationFrame(function(){q=false;paint()})},{passive:true});
  addEventListener('resize',layout);addEventListener('load',layout);
  if('ResizeObserver' in window)new ResizeObserver(layout).observe(main);
  layout();
})();
