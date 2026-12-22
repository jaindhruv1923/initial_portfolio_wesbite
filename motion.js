/* Project motion: one small canvas animation per project. Runs only while on screen, draws a still frame for reduced motion. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G='#40c463';
  function rnd(a,b){return a+Math.random()*(b-a)}
  function seeded(n){var s=n*9301+49297;return function(){s=(s*9301+49297)%233280;return s/233280}}

  var FX={
    /* Profitara: rupees fall like rain */
    money:function(){
      var drops=[];
      return {
        init:function(w,h){drops=[];var n=Math.max(10,Math.round(w/26));for(var i=0;i<n;i++)drops.push({x:rnd(0,w),y:rnd(-h,h),v:rnd(40,120),s:rnd(14,34),g:Math.random()<.12,c:'₹'})},
        draw:function(c,w,h,dt,ink){
          drops.forEach(function(d){
            d.y+=d.v*dt;if(d.y>h+40){d.y=-40;d.x=rnd(0,w)}
            c.font='800 '+d.s+'px Archivo,Arial,sans-serif';
            c.fillStyle=d.g?G:ink;c.globalAlpha=d.g?1:Math.min(.85,.25+d.s/50);
            c.fillText(d.c,d.x,d.y);
          });c.globalAlpha=1;
        }
      };
    },
    /* Naukri Saaf: a scanner sweeps job listings; about a third turn into ghosts */
    scan:function(){
      var rows=[],y=0,rand;
      return {
        init:function(w,h){rand=seeded(7);rows=[];var gap=Math.max(14,Math.min(26,h/9));
          for(var yy=gap;yy<h-6;yy+=gap)rows.push({y:yy,w:.35+rand()*.5,x:.06+rand()*.1,f:rand()<.31,seen:false});y=0},
        draw:function(c,w,h,dt,ink){
          y+=dt*h*.45;if(y>h+20){y=-10;rows.forEach(function(r){r.seen=false})}
          rows.forEach(function(r){
            if(y>r.y)r.seen=true;
            var bx=r.x*w,bw=r.w*w*.8,bh=7;
            if(r.seen&&r.f){c.setLineDash([5,4]);c.strokeStyle=ink;c.globalAlpha=.7;c.lineWidth=2;c.strokeRect(bx,r.y,bw,bh);c.setLineDash([]);
              c.fillStyle=G;c.globalAlpha=1;c.fillRect(bx+bw+8,r.y-1,9,9)}
            else{c.fillStyle=ink;c.globalAlpha=r.seen?.9:.35;c.fillRect(bx,r.y,bw,bh)}
          });c.globalAlpha=1;
          c.fillStyle=G;c.fillRect(0,y,w,2);
          var g=c.createLinearGradient(0,y-40,0,y);g.addColorStop(0,'rgba(64,196,99,0)');g.addColorStop(1,'rgba(64,196,99,.25)');c.fillStyle=g;c.fillRect(0,y-40,w,40);
        }
      };
    },
    /* KAVACH: requests fly at a shield; the bad ones burst on it */
    shield:function(){
      var req=[],parts=[],pulse=0,tt=0;
      return {
        init:function(w,h){req=[];parts=[];for(var i=0;i<9;i++)req.push({x:rnd(-w*.5,0),y:rnd(h*.12,h*.88),v:rnd(60,130),bad:Math.random()<.45})},
        draw:function(c,w,h,dt,ink){
          var sx=w*.55,sh=Math.min(h*.8,w*.5),sw=sh*.72,cy=h/2;tt+=dt;pulse=Math.max(0,pulse-dt*2.5);
          req.forEach(function(r){
            r.x+=r.v*dt;
            if(r.bad&&r.x>sx-sw*.5-6){pulse=1;for(var k=0;k<7;k++)parts.push({x:r.x,y:r.y,vx:rnd(-90,-10),vy:rnd(-70,70),a:1});r.x=rnd(-w*.5,-10);r.y=rnd(h*.12,h*.88);r.bad=Math.random()<.45;return}
            if(r.x>w+10){r.x=rnd(-w*.5,-10);r.y=rnd(h*.12,h*.88);r.bad=Math.random()<.45}
            c.fillStyle=r.bad?G:ink;c.globalAlpha=r.bad?1:.8;c.fillRect(r.x-5,r.y-5,10,10);
          });
          parts.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt*1.6;c.fillStyle=G;c.globalAlpha=Math.max(0,p.a);c.fillRect(p.x,p.y,3,3)});
          parts=parts.filter(function(p){return p.a>0});c.globalAlpha=1;
          c.beginPath();c.moveTo(sx,cy-sh/2);c.lineTo(sx+sw/2,cy-sh/2+sh*.14);c.lineTo(sx+sw/2,cy+sh*.05);c.quadraticCurveTo(sx+sw/2,cy+sh*.38,sx,cy+sh/2);c.quadraticCurveTo(sx-sw/2,cy+sh*.38,sx-sw/2,cy+sh*.05);c.lineTo(sx-sw/2,cy-sh/2+sh*.14);c.closePath();
          c.lineWidth=2;c.strokeStyle=pulse>0?G:ink;c.globalAlpha=1;c.fillStyle=pulse>0?'rgba(64,196,99,'+(pulse*.25)+')':'transparent';c.fill();c.stroke();
        }
      };
    },
    /* Archon: a lens sweeps documentation and lights the lines that answer the question */
    search:function(){
      var lines=[],t=0,rand;
      return {
        init:function(w,h){rand=seeded(3);lines=[];var gap=Math.max(13,Math.min(22,h/10));for(var y=gap;y<h-8;y+=gap)lines.push({y:y,w:.4+rand()*.5})},
        draw:function(c,w,h,dt,ink){
          t+=dt*.55;var r=Math.min(h*.26,60),lx=w*.5+Math.sin(t)*w*.32,ly=h*.5+Math.sin(t*1.7+1)*h*.2;
          lines.forEach(function(l){
            var lw=l.w*w*.8,x=w*.08,hit=Math.abs(l.y-ly)<r*.9&&lx>x-r&&lx<x+lw+r;
            c.fillStyle=hit?G:ink;c.globalAlpha=hit?1:.3;c.fillRect(x,l.y,lw,hit?8:6);
          });c.globalAlpha=1;
          c.lineWidth=2;c.strokeStyle=ink;c.beginPath();c.arc(lx,ly,r,0,7);c.stroke();
          c.beginPath();c.moveTo(lx+r*.72,ly+r*.72);c.lineTo(lx+r*1.35,ly+r*1.35);c.lineWidth=3;c.lineCap='round';c.stroke();c.lineCap='butt';
        }
      };
    },
    /* Grilli: plates land on tables; a plate aimed at a taken table bounces off (no double booking) */
    plates:function(){
      var slots=[],pl=[],next=0,cool=0;
      return {
        init:function(w,h){slots=[];var n=4;for(var i=0;i<n;i++)slots.push({x:w*(.14+.72*i/(n-1)),taken:0});pl=[];next=0;cool=0},
        draw:function(c,w,h,dt,ink){
          var gy=h*.72,r=Math.min(h*.16,w*.07);cool-=dt;
          if(cool<=0){var k=Math.random()<.4?(slots.filter(function(s){return s.taken>0}).length?slots.indexOf(slots.filter(function(s){return s.taken>0})[0]):0):Math.floor(Math.random()*slots.length);
            pl.push({x:slots[k].x,y:-r,k:k,v:0,state:'fall',life:0});cool=rnd(.9,1.5)}
          c.lineWidth=2;c.strokeStyle=ink;
          slots.forEach(function(s){s.taken=Math.max(0,s.taken-dt*.35);c.globalAlpha=.5;c.beginPath();c.ellipse(s.x,gy+r*.6,r*1.25,r*.32,0,0,7);c.stroke()});
          c.globalAlpha=1;c.beginPath();c.moveTo(0,gy+r*.9);c.lineTo(w,gy+r*.9);c.stroke();
          pl.forEach(function(p){
            p.life+=dt;
            if(p.state==='fall'){p.v+=900*dt;p.y+=p.v*dt;if(p.y>=gy){if(slots[p.k].taken>0){p.state='bounce';p.v=-260;p.vx=(p.k%2?1:-1)*rnd(90,150)}else{p.state='rest';p.y=gy;slots[p.k].taken=1}}}
            else if(p.state==='bounce'){p.v+=900*dt;p.y+=p.v*dt;p.x+=p.vx*dt;if(p.y>gy+r){p.dead=1}}
            c.globalAlpha=p.state==='bounce'?Math.max(0,1-p.life*.5):1;
            var ok=p.state==='rest';c.fillStyle=ok?ink:'transparent';c.strokeStyle=p.state==='bounce'?G:ink;c.lineWidth=2;
            c.beginPath();c.arc(p.x,p.y,r,0,7);if(ok)c.fill();c.stroke();
            if(ok){c.strokeStyle=G;c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,r*.62,0,7);c.stroke()}
          });
          pl=pl.filter(function(p){return !p.dead&&!(p.state==='rest'&&slots[p.k].taken<=0)});c.globalAlpha=1;
        }
      };
    }
  };

  function boot(cv){
    var kind=cv.dataset.fx,make=FX[kind];if(!make)return;
    var fx=make(),c=cv.getContext('2d'),ink=cv.dataset.theme==='light'?'#0a0a0a':'#ffffff',w=0,h=0,dpr=Math.min(2,window.devicePixelRatio||1),raf=0,last=0,on=false;
    function size(){var r=cv.getBoundingClientRect();w=Math.max(40,r.width);h=Math.max(40,r.height);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0);fx.init(w,h);frame(0.016)}
    function frame(dt){c.clearRect(0,0,w,h);fx.draw(c,w,h,dt,ink)}
    function loop(t){if(!on)return;var dt=Math.min(.05,(t-last)/1000||.016);last=t;frame(dt);raf=requestAnimationFrame(loop)}
    new ResizeObserver(size).observe(cv);size();
    if(reduce){for(var i=0;i<40;i++)frame(.05);return}
    var inView=false;
    function sync(){var want=inView&&!document.hidden&&!window.FXP;if(want&&!on){on=true;last=performance.now();raf=requestAnimationFrame(loop)}else if(!want&&on){on=false;cancelAnimationFrame(raf)}}
    new IntersectionObserver(function(es){inView=es[0].isIntersecting;sync()}).observe(cv);
    document.addEventListener('visibilitychange',sync);document.addEventListener('fxstate',sync);
  }
  document.querySelectorAll('canvas[data-fx]').forEach(boot);
})();
