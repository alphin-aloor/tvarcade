(function(){
var g=A.init(), W=A.W, H=A.H;
var TUNE={bpm:140,wave:'triangle',vol:0.04,notes:[[60,1],[64,1],[67,1],[64,1],[60,1],[64,1],[69,1],[67,1],[62,1],[65,1],[69,1],[65,1],[62,1],[67,1],[71,1],[67,1]],bass:[[36,4],[36,4],[38,4],[31,4]]};
var X0=90,X1=1190,Y0=110,Y1=670,CY=390,GH=80,PR=17,BR=9;
var G={state:'ready',hs:0,cs:0,time:90,gold:false,level:1,best:A.best(),msg:'',msgT:0,t:0,stT:0,res:'',ctrl:null,okDown:false,okOwn:false,okT:0,kickTeam:0,margin:0};
window.__G=G;
A.lvlFn=function(){ return G.level; }; A.lvlName='level';
var P=[], ball={x:640,y:CY,vx:0,vy:0,owner:null,cd:0,tgt:null};
var HOME=[[45,0],[250,-130],[250,130],[560,-120],[560,120]];
function mk(team,i){
  var h=HOME[i], hx=team===0?X0+h[0]:W-(X0+h[0]), hy=CY+h[1];
  return {team:team,i:i,gk:i===0,x:hx,y:hy,vx:0,vy:0,fx:team===0?1:-1,fy:0,hx:hx,hy:hy,imm:0,lunge:0,lcd:0,kcd:0,tmr:0,gcd:0};
}
function dir(t){ return t===0?1:-1; }
function d2(a,b){ var dx=a.x-b.x,dy=a.y-b.y; return Math.sqrt(dx*dx+dy*dy); }
function cl(v,a,b){ return v<a?a:v>b?b:v; }
function lvl(){ return Math.min(G.level,12); }
function newMatch(){
  G.hs=0; G.cs=0; G.time=90; G.gold=false; G.res=''; G.okDown=false; G.okOwn=false;
  P=[]; for(var t=0;t<2;t++) for(var i=0;i<5;i++) P.push(mk(t,i));
  kickoff(0); G.state='kick'; G.stT=1.6; G.msg='KICK OFF'; G.msgT=1.6; A.music(TUNE);
}
function kickoff(team){
  for(var k=0;k<P.length;k++){ var p=P[k]; p.x=p.hx; p.y=p.hy; p.vx=p.vy=0; p.fx=dir(p.team); p.fy=0; p.imm=0; p.lunge=0; p.kcd=0; }
  ball.x=640; ball.y=CY; ball.vx=ball.vy=0; ball.tgt=null; ball.cd=0; G.okDown=false; G.okOwn=false;
  var f=P[team*5+3]; f.x=640-dir(team)*28; f.y=CY; ball.owner=f; f.imm=0.5; f.tmr=-0.6;
  G.ctrl=team===0?f:P[3];
  if(team===1) G.ctrl=P[3];
}
function kick(p,dx,dy,sp){
  var l=Math.sqrt(dx*dx+dy*dy)||1; dx/=l; dy/=l;
  ball.owner=null; ball.x=p.x+dx*(PR+BR+3); ball.y=p.y+dy*(PR+BR+3); ball.vx=dx*sp; ball.vy=dy*sp; p.kcd=0.4; p.tmr=0; ball.cd=0; p.fx=dx; p.fy=dy;
}
function bestMate(p,fx,fy,human){
  var best=null,bs=-1e9,dr=dir(p.team);
  for(var i=0;i<P.length;i++){ var m=P[i]; if(m.team!==p.team||m===p) continue; if(m.gk&&!human&&Math.abs(p.x-(p.team===0?X0:X1))>300) continue;
    var dx=m.x-p.x, dy=m.y-p.y, dd=Math.sqrt(dx*dx+dy*dy); if(dd<90||dd>650) continue;
    var cos=(dx*fx+dy*fy)/dd; if(human&&cos<0.55) continue;
    var op=1e9; for(var j=0;j<P.length;j++){ if(P[j].team!==p.team){ var o=d2(P[j],m); if(o<op) op=o; } }
    var s=(human?cos*400:0)+dx*dr*0.6+Math.min(op,200)*1.2-dd*0.15; if(m.gk) s-=200;
    if(s>bs){ bs=s; best=m; } }
  return best;
}
function doPass(p,human){
  var fx=p.fx,fy=p.fy; var m=bestMate(p,fx,fy,human);
  if(!m){ kick(p,fx,fy,420); A.sfx('pop'); return; }
  var dd=d2(p,m), lead=0.25; var tx=m.x+m.vx*lead, ty=m.y+m.vy*lead;
  kick(p,tx-p.x,ty-p.y,Math.min(760,260+dd*1.15)); ball.tgt=m; A.sfx('coin');
  if(p.team===0) G.ctrl=m;
}
function doShoot(p,charge,aimY,human){
  var gx=p.team===0?X1+30:X0-30; var ay=CY+cl(aimY,-1,1)*(GH-18);
  var err=human?(1-charge)*55:(70-lvl()*4);
  ay+=A.rand(-err,err);
  kick(p,gx-p.x,ay-p.y,560+charge*520); A.sfx('shoot');
}
A.onKey(function(k,d){
  if(k!=='ok') return;
  if(G.state==='ready'){ if(d) { if(A.lvl()>1&&false){} G.level=Math.max(1,A.lvl()); newMatch(); } return; }
  if(G.state==='over'){ if(d&&G.stT>1.2) G.state='ready'; return; }
  if(G.state!=='play'&&G.state!=='kick'){ return; }
  var c=G.ctrl; if(!c) return;
  if(d){
    G.okDown=true; G.okT=0; G.okOwn=(ball.owner===c);
    if(!G.okOwn&&G.state==='play'&&c.lcd<=0){ c.lunge=0.3; c.lcd=0.9; }
  } else {
    if(G.okDown&&G.okOwn&&ball.owner===c){
      if(G.okT<0.22) doPass(c,true);
      else doShoot(c,Math.min(1,G.okT/0.8),(A.held.down?1:0)-(A.held.up?1:0),true);
    }
    G.okDown=false; G.okOwn=false;
  }
});
function stepTo(p,tx,ty,sp,dt){
  var dx=tx-p.x,dy=ty-p.y,l=Math.sqrt(dx*dx+dy*dy);
  var s=l<30?sp*l/30:sp; var vx=0,vy=0; if(l>2){ vx=dx/l*s; vy=dy/l*s; p.fx=dx/l; p.fy=dy/l; }
  p.vx+=(vx-p.vx)*Math.min(1,dt*10); p.vy+=(vy-p.vy)*Math.min(1,dt*10);
}
function nearestOpp(p){ var b=1e9,o=null; for(var i=0;i<P.length;i++){ var q=P[i]; if(q.team!==p.team){ var d=d2(p,q); if(d<b){ b=d; o=q; } } } return {o:o,d:b}; }
function aiPlayer(p,dt){
  var T=p.team, dr=dir(T), own=ball.owner===p, L=lvl();
  var sp=T===0?205:Math.min(172+L*8,250);
  var ownGoalX=T===0?X0:X1, oppGoalX=T===0?X1:X0;
  if(p.gk){
    if(own){ p.tmr+=dt; stepTo(p,p.hx,CY,120,dt); if(p.tmr>0.6){ var m=bestMate(p,dr,0,false); if(m){ kick(p,m.x-p.x,m.y-p.y,520); ball.tgt=m; if(T===0) G.ctrl=m; } else kick(p,dr,A.rand(-0.5,0.5),600); A.sfx('pop'); } return; }
    var gx=p.hx, gy=cl(ball.y,CY-GH+10,CY+GH-10);
    var bd=d2(p,ball); var comingIn=ball.owner===null&&((T===0&&ball.vx<-200)||(T===1&&ball.vx>200));
    var close=Math.abs(ball.x-ownGoalX)<190&&!(ball.owner&&ball.owner.team===T);
    if(close&&ball.owner===null&&bd<170){ stepTo(p,ball.x,ball.y,300,dt); }
    else if(comingIn){ var tt=Math.abs((p.hx-ball.x)/ball.vx); gy=cl(ball.y+ball.vy*tt,CY-GH+6,CY+GH-6); stepTo(p,gx,gy,330,dt); }
    else stepTo(p,gx,gy,230,dt);
    return;
  }
  if(own){
    p.tmr+=dt; var o=nearestOpp(p); var tx=oppGoalX, ty=CY;
    var rx=0,ry=0; for(var i=0;i<P.length;i++){ var q=P[i]; if(q.team!==T){ var dd=d2(p,q); if(dd<110&&dd>0){ rx+=(p.x-q.x)/dd*(110-dd); ry+=(p.y-q.y)/dd*(110-dd); } } }
    tx=p.x+dr*200+rx*1.5; ty=cl(p.y+(CY-p.y)*0.25+ry*1.5,Y0+30,Y1-30);
    stepTo(p,tx,ty,sp*0.93,dt);
    var dg=Math.abs(oppGoalX-p.x);
    if(p.tmr>0.3&&dg<330&&(dg<230||Math.random()<dt*2)){ doShoot(p,0.5+Math.random()*0.5,A.rand(-1,1),false); }
    else if(p.tmr>0.4&&o.d<55&&Math.random()<dt*2.5){ doPass(p,false); }
    else if(p.tmr>2.2&&Math.random()<dt*0.8){ doPass(p,false); }
    return;
  }
  var hx=p.hx+(ball.x-640)*0.45, hy=p.hy+(ball.y-CY)*0.3;
  hx=cl(hx,X0+60,X1-60); hy=cl(hy,Y0+40,Y1-40);
  if(ball.tgt===p){ stepTo(p,ball.x+ball.vx*0.25,ball.y+ball.vy*0.25,sp*1.1,dt); return; }
  if(ball.owner&&ball.owner.team===T){
    var fwd=p.i>=3?dr*110:p.i>=1?dr*40:0; stepTo(p,cl(hx+fwd,X0+60,X1-60),hy,sp,dt); return; }
  if(T===1){
    var best=null,bd=1e9,sec=null,sd=1e9;
    for(var k=0;k<P.length;k++){ var q=P[k]; if(q.team===1&&!q.gk){ var dq=d2(q,ball); if(dq<bd){ sec=best; sd=bd; bd=dq; best=q; } else if(dq<sd){ sd=dq; sec=q; } } }
    if(p===best||(p===sec&&L>=4&&sd<350)){ var tx2=ball.owner?ball.owner.x:ball.x+ball.vx*0.2, ty2=ball.owner?ball.owner.y:ball.y+ball.vy*0.2; stepTo(p,tx2,ty2,sp*1.02,dt); return; }
  } else {
    if(d2(p,ball)<120&&p!==G.ctrl){ stepTo(p,ball.x,ball.y,sp,dt); return; }
  }
  stepTo(p,hx,hy,sp*0.9,dt);
}
function selectCtrl(){
  var o=ball.owner;
  if(o&&o.team===0&&!o.gk){ G.ctrl=o; return; }
  if(o&&o.team===0&&o.gk) return;
  if(ball.tgt&&ball.tgt.team===0&&!ball.tgt.gk){ G.ctrl=ball.tgt; return; }
  var c=G.ctrl, bestP=null, bd=1e9;
  for(var i=0;i<5;i++){ var p=P[i]; if(p.gk) continue; var d=d2(p,ball); if(d<bd){ bd=d; bestP=p; } }
  if(!c||c.gk||bd<d2(c,ball)-35) G.ctrl=bestP;
}
function goal(team){
  if(team===0) G.hs++; else G.cs++; A.sfx(team===0?'win':'lose'); A.sfx('explode');
  G.state='goal'; G.stT=2; G.msg=team===0?'GOAL! Blue scores':'GOAL! Red scores'; G.msgT=2; G.kickTeam=1-team; ball.owner=null;
  if(G.gold) finish();
}
function finish(){
  G.state=G.state==='goal'?'goalover':'over'; if(G.state==='goalover'){ G.stT=0; return; }
  endMatch();
}
function endMatch(){
  G.state='over'; G.stT=0; A.stopMusic();
  var m=G.hs-G.cs; G.margin=m;
  if(m>0){ G.res='YOU WIN!'; G.level++; A.sfx('win'); if(m>G.best) G.best=m; A.setBest(m); } else if(m<0){ G.res='YOU LOSE'; A.sfx('lose'); } else { G.res='DRAW'; }
}
function update(dt){
  G.t+=dt; if(G.msgT>0) G.msgT-=dt;
  if(G.state==='over'||G.state==='goalover'){ G.stT+=dt; if(G.state==='goalover'&&G.stT>1.8) endMatch(); return; }
  if(G.state==='ready') return;
  if(G.state==='goal'){ G.stT-=dt; if(G.stT<=0){ kickoff(G.kickTeam); G.state='kick'; G.stT=1.2; G.msg='KICK OFF'; G.msgT=1.2; } return; }
  if(G.state==='kick'){ G.stT-=dt; if(G.stT<=0) G.state='play'; }
  var playing=G.state==='play';
  if(playing||G.state==='kick'){
    if(playing){
      G.time-=dt;
      if(G.time<=0){ if(!G.gold&&G.hs===G.cs){ G.gold=true; G.time=30; G.msg='GOLDEN GOAL'; G.msgT=2; } else { endMatch(); return; } }
    }
    if(G.okDown) G.okT+=dt;
    selectCtrl();
    var c=G.ctrl, h=A.held;
    for(var i=0;i<P.length;i++){ var p=P[i];
      if(p.imm>0) p.imm-=dt; if(p.kcd>0) p.kcd-=dt; if(p.lcd>0) p.lcd-=dt; if(p.lunge>0) p.lunge-=dt;
      if(!playing){ stepTo(p,p.x,p.y,0,dt); continue; }
      if(p===c){
        var dx=(h.right?1:0)-(h.left?1:0), dy=(h.down?1:0)-(h.up?1:0);
        if(dx&&dy){ dx*=0.7071; dy*=0.7071; }
        var sp=250*(ball.owner===p?0.94:1);
        if(p.lunge>0){ dx=p.fx; dy=p.fy; sp=450; }
        else if(dx||dy){ p.fx=dx/Math.sqrt(dx*dx+dy*dy); p.fy=dy/Math.sqrt(dx*dx+dy*dy); }
        p.vx+=(dx*sp-p.vx)*Math.min(1,dt*(p.lunge>0?30:12)); p.vy+=(dy*sp-p.vy)*Math.min(1,dt*(p.lunge>0?30:12));
      } else aiPlayer(p,dt);
    }
    for(var i=0;i<P.length;i++){ var p=P[i]; p.x=cl(p.x+p.vx*dt,X0+PR,X1-PR); p.y=cl(p.y+p.vy*dt,Y0+PR,Y1-PR);
      if(p.gk){ var gxm=p.team===0?X0+PR:X1-PR; if(p.team===0) p.x=Math.min(p.x,X0+170); else p.x=Math.max(p.x,X1-170); } }
    for(var i=0;i<P.length;i++) for(var j=i+1;j<P.length;j++){ var a=P[i],b=P[j],dx=b.x-a.x,dy=b.y-a.y,dd=Math.sqrt(dx*dx+dy*dy); if(dd<PR*2&&dd>0.01){ var push=(PR*2-dd)/2; a.x-=dx/dd*push; a.y-=dy/dd*push; b.x+=dx/dd*push; b.y+=dy/dd*push; } }
    ballStep(dt,playing);
  }
}
function ballStep(dt,playing){
  if(ball.cd>0) ball.cd-=dt;
  var o=ball.owner;
  if(o){ var tx=o.x+o.fx*(PR+BR+1), ty=o.y+o.fy*(PR+BR+1); ball.x+=(tx-ball.x)*Math.min(1,dt*18); ball.y+=(ty-ball.y)*Math.min(1,dt*18); ball.vx=o.vx; ball.vy=o.vy; }
  else {
    ball.x+=ball.vx*dt; ball.y+=ball.vy*dt; var f=Math.max(0,1-1.15*dt); ball.vx*=f; ball.vy*=f;
    var sp=Math.sqrt(ball.vx*ball.vx+ball.vy*ball.vy); if(sp<12){ ball.vx=ball.vy=0; }
    if(ball.tgt&&sp<80) ball.tgt=null;
    if(ball.y<Y0+BR){ ball.y=Y0+BR; ball.vy=Math.abs(ball.vy)*0.7; }
    if(ball.y>Y1-BR){ ball.y=Y1-BR; ball.vy=-Math.abs(ball.vy)*0.7; }
    var inMouth=Math.abs(ball.y-CY)<GH-3;
    if(ball.x<X0+BR&&!inMouth){ ball.x=X0+BR; ball.vx=Math.abs(ball.vx)*0.7; }
    if(ball.x>X1-BR&&!inMouth){ ball.x=X1-BR; ball.vx=-Math.abs(ball.vx)*0.7; }
    if(playing){ if(ball.x<X0-BR){ goal(1); return; } if(ball.x>X1+BR){ goal(0); return; } }
    if(ball.x<X0-38){ ball.x=X0-38; ball.vx=0; } if(ball.x>X1+38){ ball.x=X1+38; ball.vx=0; }
  }
  if(!playing) return;
  for(var i=0;i<P.length;i++){ var p=P[i]; var R=p.gk?PR+8:PR; var dd=d2(p,ball);
    if(dd>R+BR+3) continue;
    if(ball.owner===null){
      if(ball.cd>0||p.kcd>0) continue;
      var sp=Math.sqrt(ball.vx*ball.vx+ball.vy*ball.vy);
      if(p.gk&&sp>380){
        var L=lvl(), gkc=p.team===1?Math.min(0.42+L*0.035,0.78):0.62;
        ball.cd=0.25;
        if(Math.random()<gkc){ ball.owner=p; p.tmr=0; ball.tgt=null; A.sfx('hit'); }
        else { ball.vx=-ball.vx*0.45+A.rand(-60,60); ball.vy=ball.vy*0.5+A.rand(-200,200); A.sfx('hit'); }
        continue; }
      ball.owner=p; p.imm=0.35; p.tmr=0; ball.tgt=null; if(p.team===0&&!p.gk) G.ctrl=p; break;
    } else if(ball.owner.team!==p.team&&ball.owner!==p){
      var ow=ball.owner; if(ow.imm>0||p.kcd>0) continue;
      var rate=p.team===1?Math.min(1.0+lvl()*0.12,2.4):0.9;
      if(p.lunge>0||Math.random()<rate*(1/60)){ ball.owner=p; p.imm=0.45; p.tmr=0; ow.kcd=0.5; ball.tgt=null; A.sfx('hit'); if(p.team===0&&!p.gk) G.ctrl=p; break; }
    }
  }
}
// ---------- drawing ----------
function pitch(){
  g.fillStyle='#0d2412'; g.fillRect(0,0,W,H);
  for(var i=0;i<11;i++){ g.fillStyle=i%2?'#2f8a38':'#3a9a43'; g.fillRect(X0+i*100,Y0,100,Y1-Y0); }
  g.strokeStyle='rgba(255,255,255,0.9)'; g.lineWidth=4; g.strokeRect(X0,Y0,X1-X0,Y1-Y0);
  g.beginPath(); g.moveTo(640,Y0); g.lineTo(640,Y1); g.stroke();
  g.beginPath(); g.arc(640,CY,80,0,6.283); g.stroke(); A.circ(g,640,CY,5,'#fff');
  g.strokeRect(X0,CY-140,160,280); g.strokeRect(X1-160,CY-140,160,280);
  g.strokeRect(X0,CY-GH-30,60,(GH+30)*2); g.strokeRect(X1-60,CY-GH-30,60,(GH+30)*2);
  // goals
  for(var s=0;s<2;s++){ var gx=s===0?X0-38:X1; g.fillStyle='rgba(255,255,255,0.18)'; g.fillRect(gx,CY-GH,38,GH*2);
    g.strokeStyle='rgba(255,255,255,0.45)'; g.lineWidth=1; for(var k=0;k<=GH*2;k+=16){ g.beginPath(); g.moveTo(gx,CY-GH+k); g.lineTo(gx+38,CY-GH+k); g.stroke(); } for(var k=0;k<=38;k+=12){ g.beginPath(); g.moveTo(gx+k,CY-GH); g.lineTo(gx+k,CY+GH); g.stroke(); }
    g.lineWidth=5; g.strokeStyle='#fff'; g.strokeRect(gx,CY-GH,38,GH*2); }
  g.lineWidth=1;
}
function ell(x,y,rx,ry,col){ g.beginPath(); g.ellipse(x,y,rx,ry,0,0,6.283); g.fillStyle=col; g.fill(); }
function drawPlayers(){
  var arr=P.slice().sort(function(a,b){ return a.y-b.y; });
  for(var i=0;i<arr.length;i++){ var p=arr[i];
    ell(p.x+3,p.y+PR-3,PR,7,'rgba(0,0,0,0.3)');
    var col=p.team===0?(p.gk?'#fdd835':'#1e88e5'):(p.gk?'#ff9800':'#e53935');
    A.circ(g,p.x,p.y,PR,'#111'); A.circ(g,p.x,p.y,PR-2,col);
    A.circ(g,p.x-4,p.y-5,6,'rgba(255,255,255,0.28)');
    A.circ(g,p.x+p.fx*9,p.y+p.fy*9,5,'#f1c9a0');
    if(p===G.ctrl){ g.strokeStyle='#fff176'; g.lineWidth=4; g.beginPath(); g.arc(p.x,p.y,PR+6,0,6.283); g.stroke(); g.lineWidth=1;
      g.fillStyle='#fff176'; g.beginPath(); g.moveTo(p.x,p.y-PR-12); g.lineTo(p.x-9,p.y-PR-28); g.lineTo(p.x+9,p.y-PR-28); g.closePath(); g.fill();
      if(G.okDown&&G.okOwn&&G.okT>0.22){ var c=Math.min(1,G.okT/0.8); g.fillStyle='rgba(0,0,0,0.6)'; g.fillRect(p.x-30,p.y+PR+8,60,10); g.fillStyle=c>0.9?'#ff5252':'#ffd740'; g.fillRect(p.x-29,p.y+PR+9,58*c,8); } }
  }
}
function drawBall(){
  ell(ball.x+3,ball.y+6,BR,4,'rgba(0,0,0,0.35)'); A.circ(g,ball.x,ball.y,BR+1,'#222'); A.circ(g,ball.x,ball.y,BR-1,'#fafafa'); A.circ(g,ball.x+2,ball.y-1,3,'#333'); A.circ(g,ball.x-3,ball.y+3,2,'#333');
}
function mmss(t){ t=Math.max(0,Math.ceil(t)); var m=Math.floor(t/60),s=t%60; return m+':'+(s<10?'0':'')+s; }
function hud(){
  g.fillStyle='rgba(0,0,0,0.55)'; A.rr(g,W/2-250,10,500,70,14); g.fill();
  A.text(g,'BLUE',W/2-140,58,32,'#64b5f6','center'); A.text(g,G.hs+' - '+G.cs,W/2,60,48,'#fff','center'); A.text(g,'RED',W/2+140,58,32,'#ef5350','center');
  A.text(g,G.gold?'GOLDEN '+mmss(G.time):mmss(G.time),W/2,26,20,'#ffe08a','center');
  A.text(g,'LEVEL '+G.level,40,48,32,'#fff'); A.text(g,'BEST WIN +'+Math.max(G.best,0),W-40,48,24,'#ffe08a','right');
  A.text(g,'OK tap: pass   Hold + release: shoot   OK without ball: tackle',W/2,H-18,22,'rgba(255,255,255,0.8)','center');
  if(G.msgT>0){ g.globalAlpha=Math.min(1,G.msgT); A.text(g,G.msg,W/2,CY-60,72,'#ffeb3b','center'); g.globalAlpha=1; }
}
function draw(){
  pitch();
  if(G.state==='ready'){
    g.fillStyle='rgba(5,8,20,0.72)'; g.fillRect(0,0,W,H);
    A.text(g,'5-A-SIDE FOOTBALL',W/2,220,84,'#fff','center');
    A.text(g,'D-pad: move the highlighted player (it switches to the one nearest the ball).',W/2,300,28,'#c8d4f5','center');
    A.text(g,'OK tap: pass.  Hold OK then release: shoot (Up/Down aims).  OK without ball: tackle.',W/2,342,28,'#c8d4f5','center');
    A.text(g,'90 second match vs CPU. Win to move up a level.',W/2,384,28,'#c8d4f5','center');
    A.text(g,'Best win margin: '+G.best,W/2,436,30,'#ffe08a','center');
    if(A.lvl()>1){ A.text(g,'OK: continue at level '+A.lvl(),W/2,510,36,'#fff','center'); A.text(g,'Up / Down: restart from level 1',W/2,552,28,'#ffe08a','center'); }
    else A.text(g,'Press OK to kick off',W/2,510,38,'#fff','center');
    return; }
  drawPlayers(); drawBall(); hud();
  if(G.state==='over'){ g.fillStyle='rgba(0,0,20,0.72)'; g.fillRect(0,0,W,H);
    A.text(g,'FULL TIME',W/2,230,56,'#fff','center');
    A.text(g,'BLUE '+G.hs+' - '+G.cs+' RED',W/2,320,70,'#fff','center');
    A.text(g,G.res,W/2,400,64,G.margin>0?'#9ccc65':G.margin<0?'#ef5350':'#ffe08a','center');
    if(G.margin>0) A.text(g,'Next: level '+G.level,W/2,450,32,'#ffe08a','center');
    if(G.stT>1.2) A.text(g,'Press OK',W/2,520,36,'#fff','center'); }
}
// ready screen: Up/Down restarts from level 1
A.onKey(function(k,d){ if(d&&G.state==='ready'&&(k==='up'||k==='down')&&A.lvl()>1){ A.clearLvl(); G.level=1; newMatch(); } });
A.run({update:update,draw:draw});
})();
