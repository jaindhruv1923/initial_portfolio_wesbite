/* The building: a foundation of skills, floors built at Udaghosh, then the Digii Campus floors on top.
   Data: data/foundation.js (foundation and Udaghosh floors) and data/floors.js (Digii floors, newest first). No framework. */
(function(){
  var root=document.getElementById('bld'),D=window.FLOORS,P=window.PRIOR_FLOORS||[],B=window.FOUNDATION;
  if(!root||!D||!D.length)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,wide=matchMedia('(min-width:861px)');
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  /* newest at the top: Digii floors, then Udaghosh floors, then the foundation */
  var items=[];
  D.forEach(function(f){items.push({f:f,org:'Digii Campus'})});
  P.forEach(function(f){items.push({f:f,org:'Udaghosh Social Welfare Society'})});
  var n=items.length,hasB=!!(B&&B.blocks&&B.blocks.length),sel=0;

  var h='<div class="tower" role="group" aria-label="The building: floors, newest at the top, and the foundation"><div class="roof" aria-hidden="true"><i class="mast"></i><span class="beacon"></span></div><div class="floors">';
  items.forEach(function(it,i){
    var f=it.f,num=n-i,wins='',small=f.short.length>4;
    for(var k=0;k<f.weeks.length;k++)wins+='<i></i>';
    h+='<button type="button" class="floor" data-i="'+i+'" style="--k:'+(n-1-i)+'" aria-pressed="'+(i===0)+'" aria-controls="bld-panel"><span class="fl-n">Floor '+num+'</span><span class="fl-m'+(small?' small':'')+'">'+esc(f.short)+'</span><span class="fl-w" aria-hidden="true">'+wins+'</span><span class="fl-t">'+esc(f.name)+'</span></button>';
    var next=items[i+1];
    if(!next||next.org!==it.org)h+='<span class="phase" aria-hidden="true">'+(it.org==='Digii Campus'?'Digii Campus \u00b7 joined 12 Oct 2026':esc(it.org)+' \u00b7 '+esc(f.month))+'</span>';
  });
  h+='<span class="lift" aria-hidden="true"></span></div>';
  if(hasB){
    h+='<button type="button" class="foundation" data-i="'+n+'" aria-pressed="false" aria-controls="bld-panel"><span class="fd-t"><b>Foundation</b><small>Skills from before the internships</small></span><span class="fd-b" aria-hidden="true">';
    B.blocks.forEach(function(b){h+='<i>'+esc(b.short)+'</i>'});
    h+='</span></button>';
  }
  h+='<div class="ground" aria-hidden="true"></div><button type="button" class="bld-replay" hidden>Build it again</button></div><div class="panel" id="bld-panel" aria-live="polite"></div>';
  root.innerHTML=h;

  var tower=root.querySelector('.tower'),floorsEl=root.querySelector('.floors'),floors=[].slice.call(root.querySelectorAll('.floor')),fd=root.querySelector('.foundation'),
      panel=document.getElementById('bld-panel'),lift=root.querySelector('.lift'),replay=root.querySelector('.bld-replay');

  function weeks(list){var w='';list.forEach(function(k){w+='<li><time>'+esc(k.when)+'</time><div><h4>'+esc(k.title)+'</h4><p>'+esc(k.text)+'</p></div></li>'});return w}
  function chips(list){var l='';list.forEach(function(x){l+='<li>'+esc(x)+'</li>'});return l}
  function show(i,focus){
    sel=i;
    if(hasB&&i===n){
      var w='';B.blocks.forEach(function(k){w+='<li><time>'+esc(k.when)+'</time><div><h4>'+esc(k.name)+'</h4><p>'+esc(k.note)+'</p></div></li>'});
      panel.innerHTML='<p class="pn-f">Foundation \u00b7 before the internships</p><h3>What I learned first</h3><p class="pn-s">'+esc(B.summary)+'</p><ol class="wk">'+w+'</ol>';
      floors.forEach(function(b){b.setAttribute('aria-pressed','false');b.classList.remove('on')});
      fd.setAttribute('aria-pressed','true');fd.classList.add('on');lift.style.opacity='0';
      if(focus)fd.focus();return;
    }
    var it=items[i],f=it.f;
    panel.innerHTML='<p class="pn-f">Floor '+(n-i)+' \u00b7 '+esc(it.org)+(i===0?' \u00b7 where I am now':'')+'</p><h3>'+esc(f.month)+': '+esc(f.name)+'</h3><p class="pn-s">'+esc(f.summary)+'</p><ol class="wk">'+weeks(f.weeks)+'</ol><h4 class="lh">What I learned</h4><ul class="chips">'+chips(f.learned)+'</ul>';
    floors.forEach(function(b,j){b.setAttribute('aria-pressed',j===i);b.classList.toggle('on',j===i)});
    if(fd){fd.setAttribute('aria-pressed','false');fd.classList.remove('on')}
    var b=floors[i];lift.style.opacity='';lift.style.transform='translateY('+(b.offsetTop+b.offsetHeight/2-8)+'px)';
    if(focus)b.focus();
  }
  floors.forEach(function(b){b.addEventListener('click',function(){show(+b.dataset.i)})});
  if(fd)fd.addEventListener('click',function(){show(n)});
  tower.addEventListener('keydown',function(e){
    var d=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;if(!d)return;
    var j=sel+d;if(j<0||j>(hasB?n:n-1))return;e.preventDefault();show(j,true);
  });
  show(0);
  addEventListener('resize',function(){show(sel)});

  /* ---------- the crane: lifts each floor onto the foundation, bottom to top ---------- */
  var crane=document.createElement('div');crane.className='crane';crane.setAttribute('aria-hidden','true');
  crane.innerHTML='<i class="cr-mast"></i><i class="cr-jib"></i><i class="cr-cw"></i><i class="cr-cable"></i><i class="cr-hook"></i>';
  tower.appendChild(crane);
  var jib=crane.querySelector('.cr-jib'),cable=crane.querySelector('.cr-cable'),hook=crane.querySelector('.cr-hook');
  var running=false,anims=[],stop=false,ease='cubic-bezier(.3,.85,.3,1)';

  function finalState(){
    floors.forEach(function(b){b.style.opacity=''});
    tower.classList.remove('crane-on');root.classList.add('lit');setTimeout(function(){root.classList.add('done')},1800);
  }
  function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
  function run(el,frames,ms){var a=el.animate(frames,{duration:ms,easing:ease,fill:'forwards'});anims.push(a);return a.finished.catch(function(){})}
  async function play(){
    if(running)return;
    if(reduce||window.FXP||!wide.matches||!el.animate){finalState();return}
    running=true;stop=false;anims=[];
    root.classList.remove('lit','done');tower.classList.add('crane-on');
    var tr=tower.getBoundingClientRect(),fr=floorsEl.getBoundingClientRect(),hx=fr.left-tr.left+fr.width/2;
    var jy=jib.offsetTop+3,reachTo=fr.left-tr.left+fr.width/2;
    cable.style.top=jy+'px';
    cable.style.left=hook.style.left=hx+'px';hook.style.marginLeft='-9px';
    var order=floors.slice().reverse();
    order.forEach(function(b){b.style.opacity='0'});
    hook.style.opacity=cable.style.opacity='1';
    for(var i=0;i<order.length&&!stop;i++){
      var b=order[i],top=b.getBoundingClientRect().top-tr.top,hy=top-16,d=Math.max(30,top-(jy+26));
      b.style.opacity='1';
      await Promise.all([
        run(b,[{transform:'translateY('+(-d)+'px)'},{transform:'none'}],560),
        run(hook,[{transform:'translateY('+(jy+10)+'px)'},{transform:'translateY('+hy+'px)'}],560),
        run(cable,[{transform:'scaleY('+(10/100)+')'},{transform:'scaleY('+((hy-jy)/100)+')'}],560)
      ]);
      if(stop)break;
      await Promise.all([
        run(hook,[{transform:'translateY('+hy+'px)'},{transform:'translateY('+(jy+10)+'px)'}],200),
        run(cable,[{transform:'scaleY('+((hy-jy)/100)+')'},{transform:'scaleY('+(10/100)+')'}],200)
      ]);
    }
    anims.forEach(function(a){try{a.cancel()}catch(e){}});
    hook.style.opacity=cable.style.opacity='0';
    running=false;finalState();
  }
  var el=floors[0];
  function skip(){if(running){stop=true;anims.forEach(function(a){try{a.finish()}catch(e){}})}}
  document.addEventListener('fxstate',function(){if(window.FXP)skip();replay.disabled=!!window.FXP});
  tower.addEventListener('pointerdown',skip);

  function useCrane(){return !reduce&&wide.matches&&!!el.animate}
  replay.hidden=!useCrane();
  replay.addEventListener('click',function(){if(!window.FXP)play()});
  if(wide.addEventListener)wide.addEventListener('change',function(){replay.hidden=!useCrane();if(!useCrane())finalState()});

  if(!useCrane()||!('IntersectionObserver' in window)){finalState();return}
  /* play once when the building scrolls into view; before that the floors are still in the yard */
  floors.forEach(function(b){b.style.opacity='0'});
  var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){io.disconnect();play()}},{threshold:.3});
  io.observe(root);
})();
