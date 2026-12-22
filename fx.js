/* The data-analyst layer: dot-matrix name, dot grids, cursor, progress line, pause switch, lab typing, correction glitch.
   Canvas 2D only. Every loop stops when off screen, when the tab is hidden, when paused, and never runs with reduced motion. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var DPR=Math.min(2,window.devicePixelRatio||1);
  window.FXP=false;

  /* ---------- pause switch ---------- */
  var pb=document.createElement('button');pb.type='button';pb.className='pause-btn';pb.setAttribute('aria-pressed','false');pb.textContent='Pause animations';
  if(!reduce)(document.querySelector('.foot .row')||document.getElementById('main')||document.body).appendChild(pb);
  pb.addEventListener('click',function(){
    window.FXP=!window.FXP;document.documentElement.classList.toggle('paused',window.FXP);
    pb.setAttribute('aria-pressed',window.FXP);pb.textContent=window.FXP?'Play animations':'Pause animations';
    document.dispatchEvent(new Event('fxstate'));
  });

  /* run a draw loop only while its element is visible, the tab is shown and animations are not paused */
  function runner(el,frame){
    var vis=false,on=false,raf=0,last=0;
    function loop(t){if(!on)return;var dt=Math.min(.05,(t-last)/1000||.016);last=t;frame(dt);raf=requestAnimationFrame(loop)}
    function sync(){var want=vis&&!document.hidden&&!window.FXP;
      if(want&&!on){on=true;last=performance.now();raf=requestAnimationFrame(loop)}else if(!want&&on){on=false;cancelAnimationFrame(raf)}}
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync()}).observe(el);
    document.addEventListener('visibilitychange',sync);document.addEventListener('fxstate',sync);
    return {sync:sync};
  }

  /* shared pointer, read once per frame */
  var ptr={x:-9999,y:-9999,has:false};
  addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;ptr.x=e.clientX;ptr.y=e.clientY;ptr.has=true},{passive:true});
  addEventListener('pointerleave',function(){ptr.has=false});
  document.addEventListener('mouseleave',function(){ptr.has=false});

  /* ---------- progress line ---------- */
  var prog=document.createElement('div');prog.className='prog';prog.setAttribute('aria-hidden','true');document.body.appendChild(prog);
  var pq=false;
  function pp(){pq=false;var h=document.documentElement.scrollHeight-innerHeight;prog.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'}
  addEventListener('scroll',function(){if(!pq){pq=true;requestAnimationFrame(pp)}},{passive:true});pp();

  /* ---------- hero name: solid type that bends to the cursor, on the variable width and weight axes ---------- */
  function hero(){
    var h1=$('.hero h1');if(!h1||reduce||!fine)return;
    var ls=$$('i',h1);if(!ls.length)return;
    var rest=[],cur=ls.map(function(){return 0}),reach=200;
    /* letter centres are measured at rest, so a squeezed letter cannot move its own target */
    function measure(){
      ls.forEach(function(l){l.style.fontWeight=l.style.fontStretch=''});
      reach=parseFloat(getComputedStyle(h1).fontSize)*1.15;
      rest=ls.map(function(l){var r=l.getBoundingClientRect();return [r.left+r.width/2+scrollX,r.top+r.height/2+scrollY]});
      cur=cur.map(function(){return 0});
    }
    setTimeout(function(){
      ls.forEach(function(l){l.style.animation='none'});measure();
      runner(h1,function(){
        for(var i=0;i<ls.length;i++){
          var f=0;
          if(ptr.has){var d=Math.hypot(ptr.x+scrollX-rest[i][0],ptr.y+scrollY-rest[i][1]);f=Math.max(0,1-d/reach)}
          var n=cur[i]+(f-cur[i])*.16;if(n<.004)n=0;
          if(Math.abs(n-cur[i])<.002&&n)continue;
          if(n===cur[i])continue;
          cur[i]=n;
          ls[i].style.fontWeight=n?Math.round(900-600*n):'';
          ls[i].style.fontStretch=n?(125-55*n).toFixed(1)+'%':'';
        }
      });
      var rt=0;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(measure,200)});
    },1700);
  }
  hero();

  /* ---------- dot grids behind About and Contact ---------- */
  function grid(sec,light){
    var cv=document.createElement('canvas');cv.className='dotgrid';cv.setAttribute('aria-hidden','true');
    var ctx=cv.getContext&&cv.getContext('2d');if(!ctx)return;
    sec.classList.add('hasgrid');sec.insertBefore(cv,sec.firstChild);
    var W=0,H=0,S=24,near=0,col=light?'#000':'#fff';
    function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;paint(0)}
    function paint(){
      var r=cv.getBoundingClientRect(),cx=ptr.has&&fine?ptr.x-r.left:-9999,cy=ptr.has&&fine?ptr.y-r.top:-9999;
      ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle=col;ctx.beginPath();near=0;
      for(var y=S/2;y<H;y+=S)for(var x=S/2;x<W;x+=S){
        var dx=x-cx,dy=y-cy,q=dx*dx+dy*dy,px=x,py=y,rr=1.15;
        if(q<16900){var d=Math.sqrt(q)||1,f=1-d/130;px+=dx/d*f*7;py+=dy/d*f*7;rr+=f*1.4;near=1}
        ctx.moveTo(px+rr,py);ctx.arc(px,py,rr,0,6.283);
      }
      ctx.fill();
    }
    size();addEventListener('resize',size);
    if(reduce||!fine)return;
    runner(sec,function(){if(ptr.has||near)paint()});
  }
  var ab=$('#about'),ct=$('#contact');
  if(ab)grid(ab,true);if(ct)grid(ct,false);

  /* ---------- custom cursor ---------- */
  if(fine&&!reduce){
    var dot=document.createElement('i'),ring=document.createElement('i');dot.className='cur';ring.className='cur-r';
    dot.setAttribute('aria-hidden','true');ring.setAttribute('aria-hidden','true');document.body.append(dot,ring);
    document.documentElement.classList.add('has-cur');
    var rx=0,ry=0,seen=false;
    addEventListener('pointermove',function(e){seen=true;
      var tg=e.target&&e.target.closest?e.target:null;
      var txt=tg&&tg.closest('input,textarea,select,.lab-ed');
      dot.classList.toggle('hide',!!txt);ring.classList.toggle('hide',!!txt);
      ring.classList.toggle('big',!!(tg&&tg.closest('a,button,summary,[role=button]')));
    },{passive:true});
    (function cur(){
      if(seen&&!window.FXP){rx+=(ptr.x-rx)*.2;ry+=(ptr.y-ry)*.2;
        dot.style.transform='translate('+ptr.x+'px,'+ptr.y+'px)';ring.style.transform='translate('+rx+'px,'+ry+'px)'}
      requestAnimationFrame(cur);
    })();
  }

  /* ---------- sql lab: the first query is written out, rows arrive one by one ---------- */
  var lab=$('#lab');
  if(lab){
    var out=$('#lab-out');
    if(out&&'MutationObserver' in window&&!reduce){
      new MutationObserver(function(){$$('tbody tr',out).forEach(function(tr,i){tr.style.setProperty('--i',Math.min(i,22))})}).observe(out,{childList:true});
    }
    if(!reduce&&'IntersectionObserver' in window){
      var once=new IntersectionObserver(function(es){
        if(!es[0].isIntersecting)return;once.disconnect();
        var ed=$('#lab-sql',lab),box=$('.lab-ed',lab);if(!ed||!ed.value||document.activeElement===ed||window.FXP)return;
        var full=ed.value,n=0,step=Math.max(2,Math.ceil(full.length/55)),stop=false;
        function abort(){if(stop)return;stop=true;if(full.indexOf(ed.value)===0)ed.value=full;ed.dispatchEvent(new Event('input'));box.classList.remove('typing')}
        lab.addEventListener('pointerdown',abort,{once:true});lab.addEventListener('keydown',abort,{once:true});
        ed.value='';ed.dispatchEvent(new Event('input'));box.classList.add('typing');
        var iv=setInterval(function(){
          if(stop){clearInterval(iv);return}
          n+=step;ed.value=full.slice(0,n);ed.dispatchEvent(new Event('input'));
          if(n>=full.length){clearInterval(iv);setTimeout(function(){box.classList.remove('typing')},1600)}
        },22);
      },{threshold:.35});
      once.observe(lab);
    }
  }

  /* ---------- corrections: the fake bar glitches once after it grows ---------- */
  $$('.bar.fake .t i').forEach(function(i){
    i.addEventListener('transitionend',function(e){if(e.propertyName==='width'&&!reduce){i.classList.add('gl')}},{once:true});
  });

  /* ---------- scroll thread: pulse a node once when it is reached ---------- */
  var th=$('.thread');
  if(th&&'MutationObserver' in window&&!reduce){
    $$('.tn',th).forEach(function(n){
      var was=n.classList.contains('on');
      new MutationObserver(function(){var on=n.classList.contains('on');if(on&&!was){n.classList.remove('pulse');void n.offsetWidth;n.classList.add('pulse')}was=on}).observe(n,{attributes:true,attributeFilter:['class']});
      n.addEventListener('animationend',function(){n.classList.remove('pulse')});
    });
  }
})();
