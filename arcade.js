/* TV Arcade shared helper: canvas, D-pad input, sound, music, scores. */
(function(){
  var W=1280,H=720;
  var A={W:W,H:H,held:{up:0,down:0,left:0,right:0,ok:0},handlers:[],t:0};
  var KEYMAP={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'ok',' ':'ok'};
  var bridge=window.Arcade||null;
  A.best=function(){ try{ if(bridge&&bridge.best) return bridge.best()|0; return +(localStorage.getItem('best_'+location.pathname)||0); }catch(e){ return 0; } };
  A.setBest=function(n){ n=n|0; try{ if(bridge&&bridge.setBest) bridge.setBest(n); else if(n>A.best()) localStorage.setItem('best_'+location.pathname,n); }catch(e){} };
  A.soundOn=function(){ try{ return bridge&&bridge.sound? !!bridge.sound() : true; }catch(e){ return true; } };
  var _lv=null; A.lvl=function(){ if(_lv===null){ try{ _lv=+(localStorage.getItem('lvl_'+location.pathname)||0)|0; }catch(e){ _lv=0; } } return _lv; };
  A.setLvl=function(n){ n=n|0; if(n<=A.lvl()) return; _lv=n; try{ localStorage.setItem('lvl_'+location.pathname,String(n)); }catch(e){} };
  A.clearLvl=function(){ _lv=0; try{ localStorage.removeItem('lvl_'+location.pathname); }catch(e){} };
  A.exit=function(){ if(bridge&&bridge.exit) bridge.exit(); };
  A.onKey=function(fn){ A.handlers.push(fn); };
  function key(e,down){
    var k=KEYMAP[e.key]; if(!k){ if(e.key==='Escape'&&down) A.exit(); return; }
    e.preventDefault(); if(down&&e.repeat) return;
    A.held[k]=down?1:0; for(var i=0;i<A.handlers.length;i++) A.handlers[i](k,!!down);
  }
  document.addEventListener('keydown',function(e){ key(e,true); });
  document.addEventListener('keyup',function(e){ key(e,false); });
  A.press=function(k,down){ A.held[k]=down?1:0; for(var i=0;i<A.handlers.length;i++) A.handlers[i](k,!!down); };
  /* ---------- canvas ---------- */
  A.init=function(){
    var de=document.documentElement;
    de.style.cssText='margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#000';
    document.body.style.cssText='margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#000;position:fixed;left:0;top:0';
    var m=document.querySelector('meta[name=viewport]'); if(m) m.setAttribute('content','width=device-width,height=device-height,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no');
    var c=document.createElement('canvas'); c.width=W; c.height=H; document.body.appendChild(c);
    var lw=0,lh=0;
    function vw(){ var a=[innerWidth,de.clientWidth,window.visualViewport&&visualViewport.width,document.body.clientWidth].filter(function(x){return x>0;}); return a.length?Math.min.apply(null,a):W; }
    function vh(){ var a=[innerHeight,de.clientHeight,window.visualViewport&&visualViewport.height,document.body.clientHeight].filter(function(x){return x>0;}); return a.length?Math.min.apply(null,a):H; }
    function fit(){ var w=vw(),h=vh(); if(w===lw&&h===lh) return; lw=w; lh=h; var s=Math.min(w/W,h/H);
      c.style.cssText='position:fixed;display:block;left:'+Math.floor((w-W*s)/2)+'px;top:'+Math.floor((h-H*s)/2)+'px;width:'+Math.floor(W*s)+'px;height:'+Math.floor(H*s)+'px;margin:0;padding:0;border:0'; scrollTo(0,0); }
    fit(); addEventListener('resize',fit); addEventListener('orientationchange',fit); addEventListener('load',fit); if(window.visualViewport) visualViewport.addEventListener('resize',fit);
    setInterval(fit,300); A.fit=fit; A.c=c; A.g=c.getContext('2d'); return A.g;
  };
  A.run=function(game){
    A.game=game; var last=0; window.__game=game;
    function frame(ts){ var dt=Math.min(0.05,(ts-last)/1000||0.016); last=ts; A.t+=dt; if(!A.paused){ game.update(dt); } if(A.lvlFn){ try{ A.setLvl(A.lvlFn()); }catch(e){} } game.draw(A.g); requestAnimationFrame(frame); }
    requestAnimationFrame(frame);
    A.step=function(dt){ A.t+=dt; game.update(dt); }; // for tests
  };
  A.rr=function(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
  A.text=function(g,s,x,y,size,col,al){ g.font='bold '+size+'px sans-serif'; var mw=g.measureText(s).width; if(mw>W-60){ size=Math.floor(size*(W-60)/mw); g.font='bold '+size+'px sans-serif'; } g.textAlign=al||'left'; g.fillStyle=col||'#fff'; g.fillText(s,x,y); };
  A.circ=function(g,x,y,r,col){ g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fillStyle=col; g.fill(); };
  A.rand=function(a,b){ return a+Math.random()*(b-a); };
  /* ---------- sound ---------- */
  var ctx=null,master=null;
  function ac(){ if(!ctx){ try{ var C=window.AudioContext||window.webkitAudioContext; ctx=new C(); master=ctx.createGain(); master.gain.value=0.5; master.connect(ctx.destination); }catch(e){ ctx=false; } } if(ctx&&ctx.state==='suspended') ctx.resume(); return ctx; }
  A.sfxLog=[];
  A.tone=function(f,d,type,vol,slide,delay){
    A.sfxLog.push(f); if(A.sfxLog.length>50) A.sfxLog.shift();
    if(!A.soundOn()) return; var c=ac(); if(!c) return;
    var t=c.currentTime+(delay||0), o=c.createOscillator(), g=c.createGain();
    o.type=type||'square'; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+d);
    g.gain.setValueAtTime(vol==null?0.25:vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t+d+0.02);
  };
  A.noise=function(d,vol,fc,delay){
    A.sfxLog.push(-1); if(A.sfxLog.length>50) A.sfxLog.shift();
    if(!A.soundOn()) return; var c=ac(); if(!c) return;
    var n=Math.floor(c.sampleRate*d), b=c.createBuffer(1,n,c.sampleRate), data=b.getChannelData(0); for(var i=0;i<n;i++) data[i]=(Math.random()*2-1)*(1-i/n);
    var s=c.createBufferSource(); s.buffer=b; var f=c.createBiquadFilter(); f.type='lowpass'; f.frequency.value=fc||3000; var g=c.createGain(); g.gain.value=vol==null?0.3:vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(c.currentTime+(delay||0));
  };
  var S={
    blip:function(){ A.tone(660,0.06,'square',0.18); },
    select:function(){ A.tone(520,0.08,'square',0.2); A.tone(780,0.1,'square',0.2,0,0.07); },
    pop:function(){ A.tone(900,0.09,'triangle',0.3,200); A.noise(0.06,0.15,6000); },
    shoot:function(){ A.tone(900,0.15,'sawtooth',0.15,200); },
    hit:function(){ A.tone(220,0.12,'square',0.25,90); A.noise(0.1,0.2,1500); },
    thud:function(){ A.tone(110,0.12,'sine',0.4,50); },
    click:function(){ A.tone(1400,0.03,'square',0.15); A.tone(900,0.03,'square',0.1,0,0.02); },
    coin:function(){ A.tone(988,0.07,'square',0.2); A.tone(1319,0.14,'square',0.2,0,0.07); },
    jump:function(){ A.tone(300,0.18,'square',0.2,700); },
    lose:function(){ A.tone(400,0.2,'sawtooth',0.25,300); A.tone(300,0.2,'sawtooth',0.25,200,0.2); A.tone(200,0.4,'sawtooth',0.25,80,0.4); },
    win:function(){ [523,659,784,1047].forEach(function(f,i){ A.tone(f,0.16,'square',0.22,0,i*0.12); }); },
    explode:function(){ A.noise(0.5,0.5,900); A.tone(120,0.4,'sawtooth',0.3,40); },
    splash:function(){ A.noise(0.35,0.3,2500); A.tone(300,0.2,'sine',0.15,100); },
    whoosh:function(){ A.noise(0.25,0.15,4000); },
    fall:function(){ A.tone(600,0.6,'sine',0.3,60); },
    nitro:function(){ A.noise(0.3,0.25,5000); A.tone(200,0.3,'sawtooth',0.15,500); },
    wrong:function(){ A.tone(150,0.3,'sawtooth',0.3,100); }
  };
  A.sfx=function(n){ try{ S[n]&&S[n](); }catch(e){} };
  /* music: spec {bpm, wave, vol, notes:[[midi|0,beats]...], bass:[[midi|0,beats]...]} looped */
  var mus=null,mt=null;
  function mf(m){ return 440*Math.pow(2,(m-69)/12); }
  A.music=function(spec){
    A.stopMusic(); if(!spec) return; mus={spec:spec,idx:[0,0],next:[0,0]}; var c=ac(); if(!c) return;
    var t0=c.currentTime+0.1; mus.next=[t0,t0];
    function sched(){
      if(!mus||!A.soundOn()) return; var c=ac(); if(!c) return;
      var spb=60/mus.spec.bpm;
      [['notes',mus.spec.wave,mus.spec.vol],['bass','triangle',(mus.spec.vol||0.1)*1.4]].forEach(function(tr,ti){
        var arr=mus.spec[tr[0]]; if(!arr) return;
        while(mus.next[ti]<c.currentTime+0.4){
          var n=arr[mus.idx[ti]%arr.length]; mus.idx[ti]++; var d=n[1]*spb;
          if(n[0]>0){ var o=c.createOscillator(), g=c.createGain(); o.type=tr[1]||'square'; o.frequency.value=mf(n[0]);
            g.gain.setValueAtTime(tr[2]||0.08,mus.next[ti]); g.gain.exponentialRampToValueAtTime(0.001,mus.next[ti]+d*0.95); o.connect(g); g.connect(master); o.start(mus.next[ti]); o.stop(mus.next[ti]+d); }
          mus.next[ti]+=d;
        }
      });
    }
    mt=setInterval(sched,100); sched();
  };
  A.stopMusic=function(){ if(mt){ clearInterval(mt); mt=null; } mus=null; };
  /* simple on-screen title / over helper */
  A.panel=function(g,title,lines){
    g.fillStyle='rgba(5,8,20,0.78)'; g.fillRect(0,0,W,H);
    A.text(g,title,W/2,250,68,'#fff','center');
    for(var i=0;i<lines.length;i++) A.text(g,lines[i],W/2,330+i*44,28,i==lines.length-1?'#ffe08a':'#c8d4f5','center');
    if(A.lvlFn&&A.lvl()>1&&window.__G&&(__G.state==='ready'||__G.state==='over')){ var nm=A.lvlName||'level'; A.text(g,'OK: continue at '+nm+' '+A.lvl(),W/2,H-110,30,'#69f0ae','center'); A.text(g,'Up or Down: restart from '+nm+' 1',W/2,H-68,26,'#ffcc80','center'); }
  };
  window.A=A;
})();
