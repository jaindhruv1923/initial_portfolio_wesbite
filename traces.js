/* Dot charts in the gaps between sections: loose points settle into a chart, then a live point walks along it.
   Runs only while on screen; stops with "Pause animations"; reduced motion shows the finished chart. */
(function(){
  var els=[].slice.call(document.querySelectorAll('[data-trace]'));if(!els.length)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var DPR=Math.min(2,window.devicePixelRatio||1),ptr={x:-1e4,y:-1e4};
  addEventListener('pointermove',function(e){if(e.pointerType!=='touch'){ptr.x=e.clientX;ptr.y=e.clientY}},{passive:true});
  function seeded(s){return function(){s=(s*16807)%2147483647;return (s-1)/2147483646}}

  els.forEach(function(el,k){
    var cv=document.createElement('canvas'),c=cv.getContext&&cv.getContext('2d');if(!c)return;el.appendChild(cv);
    var kind=el.dataset.trace,W=0,H=0,pts=[],path=[],t0=0,vis=false,raf=0;

    function build(){
      W=el.clientWidth;H=el.clientHeight;if(!W||!H)return;cv.width=W*DPR;cv.height=H*DPR;
      var r=seeded(911+k*137),pad=14,i,n,u,v;pts=[];path=[];
      function at(x,v){var p={x:pad+x*(W-2*pad),y:H-pad-Math.max(0,Math.min(1,v))*(H-2*pad)};p.sx=r()*W;p.sy=r()*H;p.d=r()*.45;pts.push(p);return p}
      if(kind==='bars'){
        var cols=Math.max(8,Math.round(W/44));
        for(i=0;i<cols;i++){u=i/(cols-1);n=2+Math.round(r()*3+u*6);var top;for(var j=0;j<n;j++)top=at(u,j/11);path.push(top)}
      }else if(kind==='groups'){
        [[.14,.30],[.50,.68],[.84,.42]].forEach(function(g){
          n=Math.max(12,Math.round(W/34));
          for(i=0;i<n;i++)at(g[0]+(r()+r()-1)*.13,g[1]+(r()+r()-1)*.42);
          path.push({x:pad+g[0]*(W-2*pad),y:H-pad-g[1]*(H-2*pad)});
        });
      }else{
        n=Math.max(28,Math.round(W/17));
        for(i=0;i<n;i++){u=i/(n-1);
          v=kind==='wave'?.5+(.16+.24*u)*Math.sin(u*Math.PI*7)+(r()-.5)*.08:.1+.72*u+.12*Math.sin(u*15)+(r()-.5)*.14;
          path.push(at(u,v));}
      }
    }

    function along(u){ /* point a fraction u of the way along the path */
      var f=u*(path.length-1),i=Math.min(path.length-2,Math.floor(f)),a=path[i],b=path[i+1],m=f-i;
      return {x:a.x+(b.x-a.x)*m,y:a.y+(b.y-a.y)*m};
    }
    function draw(t){
      if(!pts.length)return;
      c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,H);
      var box=cv.getBoundingClientRect(),cx=fine?ptr.x-box.left:-1e4,cy=fine?ptr.y-box.top:-1e4,done=t>1.5,i,p,q,x,y,d;
      var join=Math.max(0,Math.min(1,(t-1)/.8));
      if(join>0){c.strokeStyle='rgba(10,10,10,'+(.28*join)+')';c.lineWidth=1.5;c.beginPath();path.forEach(function(a,i){i?c.lineTo(a.x,a.y):c.moveTo(a.x,a.y)});c.stroke()}
      c.fillStyle='#0a0a0a';c.beginPath();
      for(i=0;i<pts.length;i++){
        p=pts[i];q=Math.max(0,Math.min(1,(t-p.d)/.9));q=1-Math.pow(1-q,3);
        x=p.sx+(p.x-p.sx)*q;y=p.sy+(p.y-p.sy)*q;
        if(done){d=Math.hypot(x-cx,y-cy);if(d<70&&d>0){var f=(1-d/70)*16;x+=(x-cx)/d*f;y+=(y-cy)/d*f}}
        c.moveTo(x+2.3,y);c.arc(x,y,2.3,0,6.2832);
      }
      c.fill();
      if(join>0){var live=along((Math.max(0,t-1.6)*.11)%1);
        c.fillStyle='#40c463';c.beginPath();c.arc(live.x,live.y,5.5,0,6.2832);c.fill();
        c.strokeStyle='rgba(64,196,99,'+(.6-.6*((t*1.2)%1))+')';c.lineWidth=2;c.beginPath();c.arc(live.x,live.y,6+12*((t*1.2)%1),0,6.2832);c.stroke()}
    }
    function loop(){if(!vis||document.hidden||window.FXP){raf=0;return}draw((performance.now()-t0)/1000);raf=requestAnimationFrame(loop)}
    function sync(){
      if(vis&&!t0){t0=performance.now();if(!reduce)setTimeout(function(){if(!raf)draw(9)},1800)}
      if(reduce){draw(9);return}
      if(vis&&!raf&&!document.hidden&&!window.FXP)raf=requestAnimationFrame(loop);
    }
    build();
    if(!('IntersectionObserver' in window)){draw(9);return}
    new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync()},{threshold:.2}).observe(el);
    document.addEventListener('visibilitychange',sync);document.addEventListener('fxstate',sync);
    var rt=0;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){build();draw(t0?9:0)},200)});
  });
})();
