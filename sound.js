/* Site sound: looping background music and a typing tick, one switch, one volume bar.
   Nothing plays until the visitor chooses it in the notice or with the switch (browsers require a click anyway). */
(function(){
  var CHOICE='dj-sound',VOL='dj-sound-vol',POS='dj-sound-pos';
  function get(s,k){try{return s.getItem(k)}catch(e){return null}}
  function set(s,k,v){try{s.setItem(k,v)}catch(e){}}
  var choice=get(localStorage,CHOICE),on=choice==='on';
  var vol=parseFloat(get(localStorage,VOL));if(!(vol>=0&&vol<=1))vol=.6;

  var music=new Audio();music.preload='none';music.loop=true;music.src='assets/sound/calm-chords.wav';
  music.addEventListener('loadedmetadata',function(){var p=parseFloat(get(sessionStorage,POS));if(p>0&&p<music.duration)music.currentTime=p});

  /* typing tick */
  var AC=window.AudioContext||window.webkitAudioContext,ctx=null,noise=null,last=0;
  function audio(){
    if(!AC)return null;
    if(!ctx){
      ctx=new AC();
      var n=Math.floor(ctx.sampleRate*.035);noise=ctx.createBuffer(1,n,ctx.sampleRate);
      var d=noise.getChannelData(0),y=0;
      for(var i=0;i<n;i++){y+=(Math.random()*2-1-y)*.65;d[i]=y*Math.exp(-i/(ctx.sampleRate*.004))}
    }
    if(ctx.state==='suspended')ctx.resume();
    return ctx;
  }
  function tick(){
    if(!on||!vol)return;
    var now=performance.now();if(now-last<55)return;last=now;
    var c=audio();if(!c||c.state!=='running')return;
    var t=c.currentTime,s=c.createBufferSource(),g=c.createGain();
    s.buffer=noise;g.gain.value=1.1*vol;s.connect(g);g.connect(c.destination);s.start(t);
    var o=c.createOscillator(),og=c.createGain();
    o.frequency.value=1400+Math.random()*700;og.gain.setValueAtTime(.2*vol,t);og.gain.exponentialRampToValueAtTime(.001,t+.025);
    o.connect(og);og.connect(c.destination);o.start(t);o.stop(t+.03);
  }
  document.addEventListener('keydown',function(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(!(e.key.length===1||e.key==='Backspace'||e.key==='Enter'))return;
    if(e.target&&e.target.matches&&e.target.matches('textarea,input:not([type=range]):not([type=file]):not([type=checkbox]):not([type=radio])'))tick();
  },true);
  document.addEventListener('input',function(e){if(!e.isTrusted&&e.target&&e.target.id==='lab-sql'&&document.querySelector('.lab-ed.typing'))tick()},true);

  /* play now, or on the first click or key if the browser is still holding sound back */
  var armed=false;
  function start(){
    if(!on||document.hidden)return;
    music.volume=vol;audio();
    var p=music.play();if(p&&p.catch)p.catch(arm);
  }
  function arm(){
    if(armed)return;armed=true;
    var go=function(){armed=false;removeEventListener('pointerdown',go,true);removeEventListener('keydown',go,true);start()};
    addEventListener('pointerdown',go,true);addEventListener('keydown',go,true);
  }

  /* controls */
  var box=document.createElement('div');box.className='snd';
  var btn=document.createElement('button');btn.type='button';
  var bar=document.createElement('input');bar.type='range';bar.min=0;bar.max=100;bar.value=Math.round(vol*100);bar.setAttribute('aria-label','Sound volume');
  box.append(btn,bar);
  function paint(){btn.setAttribute('aria-pressed',on);btn.textContent=on?'Sound on':'Sound off'}
  var note=null;
  function choose(yes){
    on=yes;set(localStorage,CHOICE,yes?'on':'off');paint();
    if(note){note.remove();note=null}
    if(yes){start();setTimeout(tick,80)}else music.pause();
  }
  btn.addEventListener('click',function(){choose(!on)});
  bar.addEventListener('input',function(){
    vol=bar.value/100;music.volume=vol;set(localStorage,VOL,vol);
    if(!on&&vol>0)choose(true);
  });
  var header=document.querySelector('.site-h'),tools=document.querySelector('.site-h .tools'),small=matchMedia('(max-width:700px)');
  function place(){if(!header)return;if(small.matches||!tools)header.appendChild(box);else tools.insertBefore(box,tools.firstChild)}
  place();if(small.addEventListener)small.addEventListener('change',place);
  paint();

  if(choice===null){
    note=document.createElement('div');note.className='snd-note';note.setAttribute('role','region');note.setAttribute('aria-label','Sound notice');
    note.innerHTML='<p>This site has calm background music and typing sounds. Set the volume or switch them off at any time from the top of the page.</p><div><button type="button">Play with sound</button><button type="button">Keep it quiet</button></div>';
    var b=note.querySelectorAll('button');
    b[0].addEventListener('click',function(){choose(true)});b[1].addEventListener('click',function(){choose(false)});
    document.body.appendChild(note);
  }else start();

  addEventListener('pagehide',function(){if(music.currentTime)set(sessionStorage,POS,music.currentTime)});
  document.addEventListener('visibilitychange',function(){if(document.hidden)music.pause();else start()});
  window.__snd=music;
})();
