(function(){
var g=A.init(), W=A.W,H=A.H, CX=640, CY=360, S=290, RC=14, RS=19, PR=30, BASE=220, BX=185;
var TUNE={bpm:104,wave:'triangle',vol:0.08,notes:[[69,2],[72,2],[76,2],[72,2],[74,2],[77,2],[81,2],[77,2],[72,2],[76,2],[79,2],[76,2],[69,4],[0,4]],bass:[[45,4],[50,4],[43,4],[45,4]]};
var POCK=[[-S,-S],[S,-S],[-S,S],[S,S]];
var G={state:'ready',balls:[],turn:0,phase:'place',sx:0,aim:-Math.PI/2,power:0,pdir:1,charging:false,msg:'',msgT:0,winner:-1,best:A.best(),cpuT:0,cpuPlan:null,pocketed:[[],[]],pendingQ:[false,false],qDone:-1,shot:null,wins:0};
function B(t,x,y){ return {t:t,x:x,y:y,vx:0,vy:0,out:false,r:t==='s'?RS:RC,m:t==='s'?1.8:1}; }
function rack(){
  G.balls=[B('s',0,0)]; var c=[]; c.push(B('q',CX,CY));
  var d=RC*2+0.5;
  for(var i=0;i<6;i++){ var a=i*Math.PI/3; c.push(B(i%2?'b':'w',CX+Math.cos(a)*d,CY+Math.sin(a)*d)); }
  for(var j=0;j<12;j++){ var a2=j*Math.PI/6+Math.PI/12, rr=d*1.95; c.push(B((j%2)?'w':'b',CX+Math.cos(a2)*rr,CY+Math.sin(a2)*rr)); }
  // outer ring: fix parity so counts are 9/9 (6 inner: 3w/3b, outer 12: 6w/6b)
  G.balls=G.balls.concat(c);
}
function owner(t){ return t==='w'?0:t==='b'?1:-1; }
function striker(){ return G.balls[0]; }
function baseY(){ return G.turn===0?CY+BASE:CY-BASE; }
function placeStriker(){ var s=striker(); s.out=false; s.vx=s.vy=0; s.x=CX+G.sx; s.y=baseY(); }
function start(){ rack(); G.turn=0; G.pocketed=[[],[]]; G.pendingQ=[false,false]; G.qDone=-1; G.winner=-1; G.state='play'; newTurn(0,'Your turn: place the striker'); A.music(TUNE); A.sfx('select'); }
function newTurn(t,msg){ G.fine=false; G.turn=t; G.phase='place'; G.sx=0; G.aim=t===0?-Math.PI/2:Math.PI/2; G.power=0; G.charging=false; G.pdir=1; placeStriker(); G.msg=msg||''; G.msgT=2.2; if(t===1){ G.cpuT=0.9; G.cpuPlan=null; } }
function free(x,y,r){ for(var i=1;i<G.balls.length;i++){ var b=G.balls[i]; if(!b.out&&Math.hypot(b.x-x,b.y-y)<r+b.r+1) return false; } return true; }
function fire(a,p){ var s=striker(); var v=200+1350*p; s.vx=Math.cos(a)*v; s.vy=Math.sin(a)*v; G.phase='moving'; G.shot={own:0,opp:0,queen:false,striker:false,hits:0}; A.sfx('hit'); }
function anyMoving(){ for(var i=0;i<G.balls.length;i++){ var b=G.balls[i]; if(!b.out&&(Math.abs(b.vx)+Math.abs(b.vy)>6)) return true; } return false; }
function phys(dt){
  var n=Math.ceil(dt/0.002), h=dt/n;
  for(var st=0;st<n;st++){
    for(var i=0;i<G.balls.length;i++){ var b=G.balls[i]; if(b.out) continue;
      b.x+=b.vx*h; b.y+=b.vy*h; var f=Math.exp(-1.25*h); b.vx*=f; b.vy*=f; if(Math.abs(b.vx)+Math.abs(b.vy)<6){ b.vx=0; b.vy=0; }
      var lx=CX-S+b.r, hx=CX+S-b.r, ly=CY-S+b.r, hy=CY+S-b.r;
      if(b.x<lx){ b.x=lx; if(b.vx<0){ if(Math.abs(b.vx)>80) A.sfx('thud'); b.vx=-b.vx*0.78; } } if(b.x>hx){ b.x=hx; if(b.vx>0){ if(Math.abs(b.vx)>80) A.sfx('thud'); b.vx=-b.vx*0.78; } }
      if(b.y<ly){ b.y=ly; if(b.vy<0){ if(Math.abs(b.vy)>80) A.sfx('thud'); b.vy=-b.vy*0.78; } } if(b.y>hy){ b.y=hy; if(b.vy>0){ if(Math.abs(b.vy)>80) A.sfx('thud'); b.vy=-b.vy*0.78; } }
      for(var p=0;p<4;p++){ var q=POCK[p]; if(Math.hypot(b.x-(CX+q[0]),b.y-(CY+q[1]))<PR){ b.out=true; b.vx=b.vy=0; potted(b); break; } }
    }
    for(var a=0;a<G.balls.length;a++){ var A1=G.balls[a]; if(A1.out) continue; for(var c=a+1;c<G.balls.length;c++){ var C1=G.balls[c]; if(C1.out) continue;
      var dx=C1.x-A1.x, dy=C1.y-A1.y, rr=A1.r+C1.r; if(dx*dx+dy*dy>=rr*rr) continue; var d=Math.hypot(dx,dy)||0.01, nx=dx/d, ny=dy/d, ov=rr-d, tm=A1.m+C1.m;
      A1.x-=nx*ov*C1.m/tm; A1.y-=ny*ov*C1.m/tm; C1.x+=nx*ov*A1.m/tm; C1.y+=ny*ov*A1.m/tm;
      var rv=(A1.vx-C1.vx)*nx+(A1.vy-C1.vy)*ny; if(rv>0){ var j=(1.9*rv)/(1/A1.m+1/C1.m); A1.vx-=j*nx/A1.m; A1.vy-=j*ny/A1.m; C1.vx+=j*nx/C1.m; C1.vy+=j*ny/C1.m; if(rv>60) A.sfx('click'); }
    } }
  }
}
function potted(b){
  A.sfx(b.t==='s'?'wrong':'pop'); var sh=G.shot; if(!sh) return;
  if(b.t==='s'){ sh.striker=true; return; }
  if(b.t==='q'){ sh.queen=true; return; }
  var o=owner(b.t); G.pocketed[o].push(b.t); if(o===G.turn) sh.own++; else sh.opp++;
}
function remaining(o){ var n=0; for(var i=1;i<G.balls.length;i++){ var b=G.balls[i]; if(!b.out&&owner(b.t)===o) n++; } return n; }
function centreQueen(){ for(var i=1;i<G.balls.length;i++){ var b=G.balls[i]; if(b.t==='q'){ b.out=false; b.vx=b.vy=0; var ps=[[0,0],[40,0],[-40,0],[0,40],[0,-40]]; for(var k=0;k<ps.length;k++){ if(free(CX+ps[k][0],CY+ps[k][1],RC)){ b.x=CX+ps[k][0]; b.y=CY+ps[k][1]; break; } } } } }
function returnCoin(o){ var t=o===0?'w':'b'; for(var i=1;i<G.balls.length;i++){ var b=G.balls[i]; if(b.out&&b.t===t){ var ps=[[0,0],[44,0],[-44,0],[0,44],[0,-44],[44,44],[-44,-44]]; for(var k=0;k<ps.length;k++){ if(free(CX+ps[k][0],CY+ps[k][1],RC)){ b.out=false; b.x=CX+ps[k][0]; b.y=CY+ps[k][1]; b.vx=b.vy=0; var ix=G.pocketed[o].indexOf(t); if(ix>=0) G.pocketed[o].splice(ix,1); return true; } } } } return false; }
function ended(){
  var sh=G.shot, t=G.turn, msg='', cont=false; G.shot=null;
  if(sh.striker){ var ret=returnCoin(t); msg=(t===0?'Foul: striker pocketed':'CPU fouled')+(ret?', a coin goes back':''); if(G.pendingQ[t]){ centreQueen(); G.pendingQ[t]=false; } cont=false; }
  else {
    if(sh.queen){ if(sh.own>0){ G.qDone=t; msg=(t===0?'You':'CPU')+' covered the queen!'; A.sfx('coin'); cont=true; } else { G.pendingQ[t]=true; msg='Queen down. Pocket a coin to cover it'; cont=true; } }
    else if(G.pendingQ[t]){ if(sh.own>0){ G.qDone=t; G.pendingQ[t]=false; msg='Queen covered!'; A.sfx('coin'); cont=true; } else { centreQueen(); G.pendingQ[t]=false; msg='Queen not covered, back to centre'; cont=false; } }
    else if(sh.own>0){ cont=true; msg=sh.own>1?'Great shot!':'Nice, shoot again'; }
    else if(sh.opp>0) msg=(t===0?'You pocketed a CPU coin':'CPU pocketed your coin');
  }
  var r0=remaining(0), r1=remaining(1);
  if(r0===0||r1===0){ G.state='over'; G.winner=r0===0?0:1; if(G.winner===0){ G.wins++; A.setBest(A.best()+1); G.best=A.best(); A.sfx('win'); } else A.sfx('lose'); A.stopMusic(); return; }
  newTurn(cont?t:1-t, msg||(t===0?'CPU turn':'Your turn: place the striker')); if(cont&&t===0&&!msg) G.msg='Shoot again';
}
/* ---------- CPU ---------- */
function clearSeg(x1,y1,x2,y2,rad,ign1,ign2){ var dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy; for(var i=1;i<G.balls.length;i++){ var b=G.balls[i]; if(b.out||b===ign1||b===ign2) continue; var t=L>0?((b.x-x1)*dx+(b.y-y1)*dy)/L:0; t=Math.max(0,Math.min(1,t)); if(Math.hypot(b.x-(x1+dx*t),b.y-(y1+dy*t))<rad+b.r-1) return false; } return true; }
function planCpu(){
  var best=null, y=CY-BASE;
  for(var i=1;i<G.balls.length;i++){ var c=G.balls[i]; if(c.out||(owner(c.t)!==1&&!(c.t==='q'&&!G.pendingQ[1]&&G.qDone<0&&Math.random()<0.5))) continue;
    for(var p=0;p<4;p++){ var px=CX+POCK[p][0], py=CY+POCK[p][1]; var dx=px-c.x, dy=py-c.y, dl=Math.hypot(dx,dy); dx/=dl; dy/=dl; var gx=c.x-dx*(RC+RS), gy=c.y-dy*(RC+RS);
      if(gx<CX-S+RS||gx>CX+S-RS||gy<CY-S+RS||gy>CY+S-RS) continue; if(!clearSeg(c.x,c.y,px,py,RC,c,null)) continue;
      for(var sx=-BX;sx<=BX;sx+=15){ var x=CX+sx; if(!free(x,y,RS)) continue; var vx=gx-x, vy=gy-y, vl=Math.hypot(vx,vy); if(vy<=5) continue; var ang=Math.atan2(vy,vx); if(Math.abs(ang-Math.PI/2)>1.25) continue;
        var cut=(vx/vl)*dx+(vy/vl)*dy; if(cut<0.35) continue; if(!clearSeg(x,y,gx,gy,RS,c,null)) continue;
        var tot=vl+dl, sc=cut*2-tot/700; if(!best||sc>best.sc) best={sc:sc,sx:sx,ang:ang,tot:tot,cut:cut}; } } }
  if(!best){ var tgt=null, bd=1e9; for(var k=1;k<G.balls.length;k++){ var q=G.balls[k]; if(q.out||owner(q.t)!==1) continue; var d=Math.hypot(q.x-CX,q.y-y); if(d<bd){ bd=d; tgt=q; } }
    var sx2=Math.max(-BX,Math.min(BX,tgt?tgt.x-CX:0)); if(!free(CX+sx2,y,RS)) sx2=0; best={sx:sx2,ang:tgt?Math.atan2(tgt.y-y,tgt.x-(CX+sx2)):Math.PI/2,tot:500,cut:0.3}; }
  var noise=(Math.random()-0.5)*0.09; best.ang+=noise; best.pw=Math.max(0.25,Math.min(1,(best.tot*1.25*0.9+260-200)/1350)); return best;
}
/* ---------- input ---------- */
A.onKey(function(k,d){
  if(G.state==='ready'||G.state==='over'){ if(k==='ok'&&d) start(); return; }
  if(G.state!=='play'||G.turn!==0||G.phase==='moving') return;
  if(G.phase==='place'){ if(k==='ok'&&d){ if(free(striker().x,striker().y,RS)){ G.phase='aim'; G.aim=-Math.PI/2; A.sfx('select'); G.msg=''; } else A.sfx('wrong'); } return; }
  if(G.turn===0&&k==='down'&&d&&(G.phase==='aim'||G.phase==='place')){ G.fine=!G.fine; A.sfx('select'); return; }
  if(G.phase==='aim'){
    if(k==='up'&&d){ G.phase='place'; G.charging=false; G.power=0; return; }
    if(k==='ok'){ if(d){ G.charging=true; G.power=0.05; G.pdir=1; } else if(G.charging){ G.charging=false; if(G.power>0.08){ fire(G.aim,G.power); } G.power=0; } }
  }
});
function update(dt){
  if(G.state!=='play') return; if(G.msgT>0) G.msgT-=dt;
  if(G.phase==='moving'){ phys(dt); if(!anyMoving()) ended(); return; }
  if(G.turn===0){
    var dir=(A.held.right?1:0)-(A.held.left?1:0);
    if(G.phase==='place'){ G.sx=Math.max(-BX,Math.min(BX,G.sx+dir*(G.fine?70:260)*dt)); placeStriker(); }
    else { G.aim+=dir*(G.fine?(G.charging?0.06:0.14):(G.charging?0.35:1.1))*dt; G.aim=Math.max(-Math.PI/2-1.25,Math.min(-Math.PI/2+1.25,G.aim)); if(G.charging){ G.power+=G.pdir*0.95*dt; if(G.power>=1){ G.power=1; G.pdir=-1; } if(G.power<=0.05){ G.power=0.05; G.pdir=1; } } }
  } else {
    G.cpuT-=dt; if(G.cpuT>0) return;
    if(!G.cpuPlan){ G.cpuPlan=planCpu(); G.sx=G.cpuPlan.sx; placeStriker(); G.aim=G.cpuPlan.ang; G.phase='aim'; G.cpuT=0.9; return; }
    var pl=G.cpuPlan; G.cpuPlan=null; fire(pl.ang,pl.pw);
  }
}
/* ---------- draw ---------- */
function ghost(){ var s=striker(), dx=Math.cos(G.aim), dy=Math.sin(G.aim), x=s.x, y=s.y, hit=null; for(var i=0;i<900;i++){ x+=dx*2; y+=dy*2; if(x<CX-S+RS||x>CX+S-RS||y<CY-S+RS||y>CY+S-RS) break; for(var k=1;k<G.balls.length;k++){ var b=G.balls[k]; if(!b.out&&Math.hypot(b.x-x,b.y-y)<RS+b.r){ hit=b; break; } } if(hit) break; } return {x:x,y:y,hit:hit}; }
function coin(g,b){ var col=b.t==='w'?'#f4efe0':b.t==='b'?'#2a2a2e':b.t==='q'?'#d32f2f':'#3f8cff'; A.circ(g,b.x+1.5,b.y+2,b.r,'rgba(0,0,0,0.25)'); A.circ(g,b.x,b.y,b.r,col); g.strokeStyle=b.t==='b'?'#666':'rgba(0,0,0,0.35)'; g.lineWidth=2; g.beginPath(); g.arc(b.x,b.y,b.r*0.62,0,6.283); g.stroke(); if(b.t==='s'){ g.strokeStyle='#fff'; g.beginPath(); g.arc(b.x,b.y,b.r*0.3,0,6.283); g.stroke(); } }
function draw(g){
  g.fillStyle='#10131f'; g.fillRect(0,0,W,H);
  A.rr(g,CX-S-34,CY-S-34,(S+34)*2,(S+34)*2,22); g.fillStyle='#5b3a1e'; g.fill();
  g.fillStyle='#e8c98a'; g.fillRect(CX-S,CY-S,S*2,S*2);
  g.strokeStyle='#7a4a22'; g.lineWidth=3; g.strokeRect(CX-S+2,CY-S+2,S*2-4,S*2-4);
  g.strokeStyle='#8a5a2a'; g.lineWidth=2; g.beginPath(); g.arc(CX,CY,70,0,6.283); g.stroke(); g.beginPath(); g.arc(CX,CY,20,0,6.283); g.stroke();
  for(var s=-1;s<=1;s+=2){ var yy=CY+s*BASE; g.beginPath(); g.moveTo(CX-BX-RS,yy-RS-4); g.lineTo(CX+BX+RS,yy-RS-4); g.moveTo(CX-BX-RS,yy+RS+4); g.lineTo(CX+BX+RS,yy+RS+4); g.stroke(); g.beginPath(); g.arc(CX-BX-RS,yy,RS+4,Math.PI/2,Math.PI*1.5); g.stroke(); g.beginPath(); g.arc(CX+BX+RS,yy,RS+4,-Math.PI/2,Math.PI/2); g.stroke(); }
  for(var p=0;p<4;p++) A.circ(g,CX+POCK[p][0]*1.0,CY+POCK[p][1]*1.0,PR,'#111');
  for(var i=1;i<G.balls.length;i++){ if(!G.balls[i].out) coin(g,G.balls[i]); }
  var st=striker();
  if(G.state==='play'&&!st.out){
    if(G.phase!=='moving'){ var ok=free(st.x,st.y,RS); coin(g,st); if(!ok&&G.phase==='place'){ g.strokeStyle='#ff5252'; g.lineWidth=4; g.beginPath(); g.arc(st.x,st.y,RS+5,0,6.283); g.stroke(); } }
    else coin(g,st);
    if(G.turn===0&&G.phase==='aim'){ var gh=ghost(); g.strokeStyle='rgba(60,40,20,0.8)'; g.lineWidth=2; g.setLineDash([8,8]); g.beginPath(); g.moveTo(st.x,st.y); g.lineTo(gh.x,gh.y); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(gh.x,gh.y,RS,0,6.283); g.stroke();
      if(gh.hit){ var ax=gh.hit.x-gh.x, ay=gh.hit.y-gh.y, al=Math.hypot(ax,ay)||1; g.strokeStyle='rgba(211,47,47,0.9)'; g.beginPath(); g.moveTo(gh.hit.x,gh.hit.y); g.lineTo(gh.hit.x+ax/al*70,gh.hit.y+ay/al*70); g.stroke(); } }
  }
  // side panels
  A.text(g,'CARROM',150,70,40,'#fff','center'); A.text(g,'Wins '+G.best,150,108,24,'#ffe08a','center');
  A.text(g,'YOU (white)',150,170,28,G.turn===0&&G.state==='play'?'#ffe08a':'#9aa7c7','center'); A.text(g,G.pocketed[0].length+' / 9 pocketed',150,204,24,'#c8d4f5','center');
  A.text(g,'CPU (black)',1130,170,28,G.turn===1&&G.state==='play'?'#ffe08a':'#9aa7c7','center'); A.text(g,G.pocketed[1].length+' / 9 pocketed',1130,204,24,'#c8d4f5','center');
  if(G.qDone>=0) A.text(g,'Queen: '+(G.qDone===0?'you':'CPU'),G.qDone===0?150:1130,238,24,'#ff8a80','center');
  else if(G.pendingQ[0]||G.pendingQ[1]) A.text(g,'Queen: cover it!',G.pendingQ[0]?150:1130,238,24,'#ff8a80','center');
  if(G.state==='play'&&G.turn===0&&G.phase!=='moving'){
    g.fillStyle='rgba(255,255,255,0.15)'; g.fillRect(30,520,240,16); g.fillStyle=G.power>0.75?'#ff5252':'#69f0ae'; g.fillRect(30,520,240*G.power,16);
    var hint=G.phase==='place'?['Left/Right: slide striker','Down: fine slide '+(G.fine?'ON':'off'),'OK: lock position']:['Left/Right: aim','Down: fine aim '+(G.fine?'ON':'off'),'Hold OK: power, release','to strike','Up: move striker']; for(var h=0;h<hint.length;h++) A.text(g,hint[h],150,570+h*30,21,'#c8d4f5','center'); }
  if(G.msgT>0&&G.msg) A.text(g,G.msg,640,32,28,'#fff','center');
  if(G.state==='ready') A.panel(g,'CARROM',['Pocket your 9 white coins before the CPU gets its 9 black.','Pocket the red queen, then a coin, to cover it.','Left/Right: slide and aim   Down: fine/coarse   Hold OK: power, release','Best wins '+G.best,'Press OK to play']);
  if(G.state==='over') A.panel(g,G.winner===0?'YOU WIN':'CPU WINS',['Total wins '+G.best,'Press OK for a new game']);
}
A.run({update:update,draw:draw}); window.__G=G; window.__start=start;
})();
