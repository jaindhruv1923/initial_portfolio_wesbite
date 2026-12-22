/* Slideshow for dashboard pages and a full-size viewer for every framed picture. No framework. */
(function(){
  var box;
  function open(img,text){
    if(!box){box=document.createElement('dialog');box.className='lb';box.innerHTML='<form method="dialog"><button>Close</button></form><img alt=""><p></p>';
      box.addEventListener('click',function(e){if(e.target===box)box.close()});document.body.appendChild(box)}
    var big=box.querySelector('img');big.src=img.currentSrc||img.src;big.alt=img.alt;box.querySelector('p').textContent=text||'';box.showModal();
  }
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n}

  [].forEach.call(document.querySelectorAll('[data-deck]'),function(deck){
    var slides=[].slice.call(deck.querySelector('.deck-slides').children),fig=deck.querySelector('.frame'),i=0;
    var bar=el('div','deck-bar'),prev=el('button','','‹'),count=el('span','deck-count'),next=el('button','','›'),full=el('button','full','Full size'),cap=el('figcaption'),thumbs=el('div','deck-thumbs');
    var side=el('aside','info');side.setAttribute('aria-live','polite');prev.type=next.type=full.type='button';prev.setAttribute('aria-label','Previous page');next.setAttribute('aria-label','Next page');
    count.setAttribute('aria-live','polite');cap.setAttribute('aria-live','polite');bar.append(prev,count,next,full);fig.append(bar,cap);var main=fig.parentNode;main.append(thumbs);deck.append(side);
    slides.forEach(function(li,n){
      var img=li.querySelector('img'),b=el('button'),t=el('img');b.type='button';b.setAttribute('aria-label','Page '+(n+1));
      t.src=img.getAttribute('src');t.alt='';t.loading='lazy';t.width=160;t.height=100;b.append(t);b.addEventListener('click',function(){go(n)});thumbs.append(b);
    });
    function go(n){
      i=(n+slides.length)%slides.length;
      slides.forEach(function(li,k){li.classList.toggle('is',k===i);if(k===i)li.querySelector('img').loading='eager'});
      [].forEach.call(thumbs.children,function(b,k){if(k===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
      count.textContent=(i+1)+' / '+slides.length;cap.innerHTML=slides[i].querySelector('.cap').innerHTML;var src=slides[i].querySelector('.info-src');side.innerHTML=src?src.innerHTML:'';
    }
    prev.addEventListener('click',function(){go(i-1)});next.addEventListener('click',function(){go(i+1)});
    full.addEventListener('click',function(){open(slides[i].querySelector('img'),cap.textContent)});
    deck.tabIndex=0;deck.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(i+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(i-1)}});
    var x=null;fig.addEventListener('touchstart',function(e){x=e.touches[0].clientX},{passive:true});
    fig.addEventListener('touchend',function(e){if(x===null)return;var d=e.changedTouches[0].clientX-x;x=null;if(Math.abs(d)>45)go(i+(d<0?1:-1))},{passive:true});
    deck.classList.add('on');go(0);
  });

  [].forEach.call(document.querySelectorAll('.frame img'),function(img){
    var fig=img.closest('figure'),text=function(){var c=img.closest('li')?fig.querySelector(':scope > figcaption'):fig.querySelector('figcaption');return c?c.textContent:img.alt};
    img.tabIndex=0;img.setAttribute('role','button');
    img.addEventListener('click',function(){open(img,text())});
    img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(img,text())}});
  });
})();
