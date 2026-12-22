/* Home and case pages: menu, reveals, hero numbers, screenshot tabs, correction bars, posts. No framework. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  /* mobile menu */
  var mb=$('.menu-btn'),nav=$('.site-h nav');
  if(mb&&nav){
    mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu'});
    nav.addEventListener('click',function(e){if(e.target.closest('a')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.textContent='Menu'}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false');mb.textContent='Menu';mb.focus()}});
  }

  /* hero name: letters rise one by one */
  $$('.hero h1 .w').forEach(function(w,wi){var n=wi*5;w.innerHTML=[].map.call(w.textContent,function(ch,i){return '<i style="--i:'+(n+i)+'">'+ch+'</i>'}).join('')});

  /* reveal on scroll */
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}})},{threshold:.12});
    $$('.rv').forEach(function(el){io.observe(el)});
  }else $$('.rv').forEach(function(el){el.classList.add('seen')});

  /* hero numbers count up once (the final text is already in the page) */
  $$('.fast [data-to]').forEach(function(el){
    if(reduce)return;
    var to=parseFloat(el.dataset.to),dec=+(el.dataset.dec||0),pre=el.dataset.pre||'',fin=el.textContent,t0=0;
    el.textContent=pre+(0).toFixed(dec);
    setTimeout(function(){requestAnimationFrame(function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/900),v=to*(1-Math.pow(1-k,3));
      el.textContent=pre+(dec?v.toFixed(dec):Math.round(v).toLocaleString('en-US'));if(k<1)requestAnimationFrame(f);else el.textContent=fin})},150);
  });

  /* nav highlight */
  var links=$$('.site-h nav a[href^="#"]');
  if(links.length&&'IntersectionObserver' in window){
    var map={};links.forEach(function(a){map[a.hash.slice(1)]=a});
    var so=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(x){x.removeAttribute('aria-current')});var a=map[e.target.id];if(a)a.setAttribute('aria-current','true')})},{rootMargin:'-45% 0px -50% 0px'});
    $$('main > section[id]').forEach(function(s){so.observe(s)});
  }

  /* screenshot tabs: every image after the first loads only when asked for */
  $$('.shots').forEach(function(box){
    var img=$('.stage img',box),cap=$('.cap',box),btns=$$('.tabs button',box);
    function show(b){
      img.classList.remove('swap');
      img.onload=function(){img.classList.remove('swap');void img.offsetWidth;if(!reduce)img.classList.add('swap')};
      img.src=b.dataset.src;img.alt=b.dataset.alt;
      cap.innerHTML='<b></b> <span></span>';$('b',cap).textContent=b.dataset.t+'.';$('span',cap).textContent=b.dataset.cap;
      btns.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    }
    btns.forEach(function(b){
      b.addEventListener('click',function(){show(b)});
      b.addEventListener('pointerenter',function(){var p=new Image();p.src=b.dataset.src},{once:true});
    });
  });

  /* correction bars grow when seen */
  var bars=$$('.bar .t i');
  if(bars.length){
    var grow=function(i){i.style.width=i.dataset.w+'%'};
    if(reduce||!('IntersectionObserver' in window))bars.forEach(grow);
    else{var bo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){$$('.t i',e.target).forEach(grow);bo.unobserve(e.target)}})},{threshold:.4});$$('.bars').forEach(function(b){bo.observe(b)})}
  }

  /* posts */
  var list=$('#list');
  if(list&&window.POSTS){
    var all=window.POSTS,tag='All',tags=['All'].concat(all.map(function(p){return p.tag}).filter(function(t,i,a){return a.indexOf(t)===i}));
    var fl=$('#filters'),prev=$('#prev'),next=$('#next'),fill=$('#fill'),count=$('#count');
    var nice=function(d){return d?new Date(d+(d.length===7?'-01':'')+'T00:00').toLocaleDateString('en-GB',{month:'short',year:'numeric'}):''};
    function draw(){
      var ps=all.filter(function(p){return tag==='All'||p.tag===tag});
      list.innerHTML='';
      ps.forEach(function(p){
        var a=document.createElement('article');a.className='post';
        var m=document.createElement('div');m.className='meta';var s1=document.createElement('span'),s2=document.createElement('span');s1.textContent=p.tag;s2.textContent=nice(p.date);m.append(s1,s2);
        var t=document.createElement('p');t.textContent=p.text;a.append(m,t);
        if(p.image){var im=document.createElement('img');im.loading='lazy';im.src=p.image;im.alt=p.alt||'';a.append(im)}
        list.append(a);
      });
      list.scrollLeft=0;upd(ps.length);
    }
    function upd(n){
      var max=list.scrollWidth-list.clientWidth;fill.style.width=(max>0?Math.max(8,list.scrollLeft/max*100):100)+'%';
      prev.disabled=list.scrollLeft<4;next.disabled=list.scrollLeft>=max-4;
      count.textContent=(n!==undefined?n:list.children.length)+' post'+((n!==undefined?n:list.children.length)===1?'':'s')+(tag==='All'?'':' about '+tag.toLowerCase());
    }
    tags.forEach(function(t){var b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',t===tag);
      b.addEventListener('click',function(){tag=t;$$('button',fl).forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw()});fl.append(b)});
    var step=function(){var c=list.firstElementChild;return c?c.getBoundingClientRect().width+16:300};
    prev.addEventListener('click',function(){list.scrollBy({left:-step(),behavior:reduce?'auto':'smooth'})});
    next.addEventListener('click',function(){list.scrollBy({left:step(),behavior:reduce?'auto':'smooth'})});
    list.addEventListener('scroll',function(){upd()},{passive:true});
    list.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();next.click()}if(e.key==='ArrowLeft'){e.preventDefault();prev.click()}});
    addEventListener('resize',function(){upd()});
    draw();
  }
})();

/* nav "More" dropdown: close on link click, outside click or Escape */
(function(){var d=document.querySelector('.site-h details.more');if(!d)return;
d.addEventListener('click',function(e){if(e.target.closest('.drop a'))d.open=false});
document.addEventListener('click',function(e){if(d.open&&!d.contains(e.target))d.open=false});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.open){d.open=false;d.querySelector('summary').focus()}});})();
