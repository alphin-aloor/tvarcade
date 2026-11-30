(function(){
var g=A.init(), W=A.W,H=A.H, BR=14, L=190,R=1090,T=190,B=640;
var POCK=[[L-8,T-8,40],[R+8,T-8,40],[L-8,B+8,40],[R+8,B+8,40],[640,T-14,34],[640,B+14,34]];
var COLS=['#fff','#fdd835','#1e88e5','#e53935','#7e57c2','#fb8c00','#43a047','#8d2b2b','#111','#fdd835','#1e88e5','#e53935','#7e57c2','#fb8c00','#43a047','#8d2b2b'];
var TUNE={bpm:96,wave:'sine',vol:0.09,notes:[[64,2],[67,2],[71,2],[67,2],[69,2],[72,2],[76,2],[72,2],[67,2],[71,2],[74,2],[71,2],[64,4],[0,4]],bass:[[40,4],[45,4],[43,4],[40,4]]};
var G={state:'ready',balls:[],turn:0,group:[null,null],aim:Math.PI,power:0,charging:false,pdir:1,moving:false,shot:null,msg:'',msgT:0,winner:-1,shots:0,place:false,cpuT:0,wins:0,best:A.best(),fouled:false};
function ball(id,x,y){ return {id:id,x:x,y:y,vx:0,vy:0,out:false}; }
function rack(){
  G.balls=[ball(0,420,415)]; var order=[1,9,2,10,8,3,11,4,12,5,13,6,14,7,15]; var k=0, x0=810;
  for(var c=0;c<5;c++) for(var r=0;r<=c;r++){ G.balls.push(ball(order[k++],x0+c*(BR*2*0.87+0.6),415+(r-c/2)*(BR*2+0.6))); }
}
function typ(id){ return id===0?'cue':id===8?'eight':id<8?'solid':'stripe'; }
function start(){ rack(); G.turn=Math.random()<0.5?0:1; G.group=[null,null]; G.state='play'; G.winner=-1; G.shots=0; G.aim=Math.PI; G.moving=false; G.place=false; G.msg=G.turn===0?'You break':'CPU breaks'; G.msgT=2; A.music(TUNE); A.sfx('select'); if(G.turn===1) G.cpuT=1.2; }
function cue(){ return G.balls[0]; }
function stepPhys(dt){
  var n=Math.ceil(dt/0.002), h=dt/n, col=0;
  for(var s=0;s<n;s++){
    for(var i=0;i<G.balls.length;i++){ var b=G.balls[i]; if(b.out) continue;
      b.x+=b.vx*h; b.y+=b.vy*h;
      if(b.x<L+BR){ b.x=L+BR; if(b.vx<0){ if(Math.abs(b.vx)>60) A.sfx('thud'); b.vx=-b.vx*0.82; } } if(b.x>R-BR){ b.x=R-BR; if(b.vx>0){ if(Math.abs(b.vx)>60) A.sfx('thud'); b.vx=-b.vx*0.82; } }
      if(b.y<T+BR){ b.y=T+BR; if(b.vy<0){ if(Math.abs(b.vy)>60) A.sfx('thud'); b.vy=-b.vy*0.82; } } if(b.y>B-BR){ b.y=B-BR; if(b.vy>0){ if(Math.abs(b.vy)>60) A.sfx('thud'); b.vy=-b.vy*0.82; } }
      var sp=Math.hypot(b.vx,b.vy); if(sp>0){ var ns=Math.max(0,sp-(70+sp*0.18)*h); if(ns<8) ns=0; b.vx*=ns/sp; b.vy*=ns/sp; }
      for(var p=0;p<POCK.length;p++){ var q=POCK[p]; if((b.x-q[0])*(b.x-q[0])+(b.y-q[1])*(b.y-q[1])<q[2]*q[2]){ b.out=true; b.vx=b.vy=0; b.px=q[0]; b.py=q[1]; if(G.shot) G.shot.pocketed.push(b.id); A.sfx('pop'); break; } }
    }
    for(var i2=0;i2<G.balls.length;i2++){ var a=G.balls[i2]; if(a.out) continue;
      for(var j=i2+1;j<G.balls.length;j++){ var c=G.balls[j]; if(c.out) continue;
        var dx=c.x-a.x, dy=c.y-a.y, d2=dx*dx+dy*dy; if(d2<4*BR*BR&&d2>0){ var d=Math.sqrt(d2), nx=dx/d, ny=dy/d, ov=2*BR-d; a.x-=nx*ov/2; a.y-=ny*ov/2; c.x+=nx*ov/2; c.y+=ny*ov/2;
          var rv=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny; if(rv>0){ a.vx-=rv*nx; a.vy-=rv*ny; c.vx+=rv*nx; c.vy+=rv*ny; if(G.shot&&G.shot.first<0){ if(a.id===0) G.shot.first=c.id; else if(c.id===0) G.shot.first=a.id; } if(rv>40) A.sfx('click'); } } }
    }
  }
}
function anyMoving(){ for(var i=0;i<G.balls.length;i++){ var b=G.balls[i]; if(!b.out&&(b.vx||b.vy)) return true; } return false; }
function ownLeft(p){ var gp=G.group[p], n=0; if(!gp) return 99; for(var i=0;i<G.balls.length;i++){ var b=G.balls[i]; if(!b.out&&b.id!==0&&b.id!==8&&typ(b.id)===gp) n++; } return n; }
function fire(ang,pw){ var c=cue(); var sp=120+pw*1500; c.vx=Math.cos(ang)*sp; c.vy=Math.sin(ang)*sp; G.shot={pocketed:[],first:-1,player:G.turn}; G.moving=true; G.shots++; A.sfx('click'); }
function ended(){
  G.moving=false; var s=G.shot, p=G.turn, o=1-p, foul=false, why='';
  var cuep=s.pocketed.indexOf(0)>=0; if(cuep){ foul=true; why='Scratch'; }
  var eight=s.pocketed.indexOf(8)>=0;
  if(s.first<0){ foul=true; why=why||'No ball hit'; }
  else if(G.group[p]&&s.first!==8&&typ(s.first)!==G.group[p]){ foul=true; why=why||'Wrong ball first'; }
  else if(G.group[p]&&s.first===8&&ownLeft(p)>0&&!eight){ foul=true; why=why||'Wrong ball first'; }
  var mine=false;
  for(var i=0;i<s.pocketed.length;i++){ var id=s.pocketed[i]; if(id===0||id===8) continue;
    if(!G.group[p]&&!foul){ G.group[p]=typ(id); G.group[o]=G.group[p]==='solid'?'stripe':'solid'; G.msg=(p===0?'You':'CPU')+' are '+G.group[p]+'s'; G.msgT=2; }
    if(typ(id)===G.group[p]) mine=true; }
  if(eight){
    var wonShot=!foul&&G.group[p]&&ownLeft(p)===0; G.winner=wonShot?p:o; var who=p===0?'You':'CPU'; G.overWhy=wonShot?(who+' potted the 8-ball legally'):(cuep?(who+' potted the 8-ball and scratched the cue ball'):(foul&&why?(who+' potted the 8-ball on a foul ('+why+')'):(who+' potted the 8-ball too early'))); G.state='over'; A.stopMusic(); A.sfx(G.winner===0?'win':'lose');
    if(G.winner===0){ G.wins++; A.setBest(A.best()+1); G.best=A.best(); } return; }
  if(cuep){ var c=cue(); c.out=false; c.x=420; c.y=415; c.vx=c.vy=0; for(var k=0;k<40;k++){ var bad=false; for(var m=1;m<G.balls.length;m++){ var bb=G.balls[m]; if(!bb.out&&Math.hypot(bb.x-c.x,bb.y-c.y)<2*BR+2) bad=true; } if(!bad) break; c.x+=30; } }
  if(foul){ G.msg=why+(p===0?' - CPU gets the table':' - your turn, place the cue ball'); G.msgT=2.4; G.turn=o; G.place=(o===0); }
  else if(mine){ G.msg='Shoot again'; G.msgT=1; }
  else { G.turn=o; }
  if(G.turn===1) G.cpuT=1.0+(G.msgT>0?0.8:0);
  G.shot=null; G.power=0; G.charging=false;
  var cc=cue(), tgt=nearestTarget(); if(G.turn===0&&tgt) G.aim=Math.atan2(tgt.y-cc.y,tgt.x-cc.x);
}
function nearestTarget(){ var c=cue(),best=null,bd=1e9; for(var i=1;i<G.balls.length;i++){ var b=G.balls[i]; if(b.out) continue; var d=Math.hypot(b.x-c.x,b.y-c.y); if(d<bd){bd=d;best=b;} } return best; }
function legalTarget(p,b){ if(b.id===0||b.out) return false; var gp=G.group[p]; if(!gp) return b.id!==8; if(ownLeft(p)===0) return b.id===8; return b.id!==8&&typ(b.id)===gp; }
function clearSeg(x1,y1,x2,y2,ign1,ign2){ var dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy; for(var i=0;i<G.balls.length;i++){ var b=G.balls[i]; if(b.out||b.id===ign1||b.id===ign2) continue; var t=l2?((b.x-x1)*dx+(b.y-y1)*dy)/l2:0; t=Math.max(0,Math.min(1,t)); var px=x1+t*dx,py=y1+t*dy; if(Math.hypot(b.x-px,b.y-py)<2*BR-1) return false; } return true; }
function cpuPlan(p,err){
  var c=cue(), best=null, bs=-1e9;
  for(var i=1;i<G.balls.length;i++){ var t=G.balls[i]; if(!legalTarget(p,t)) continue;
    for(var k=0;k<POCK.length;k++){ var q=POCK[k]; var dx=q[0]-t.x, dy=q[1]-t.y, d=Math.hypot(dx,dy), ux=dx/d, uy=dy/d;
      var gx=t.x-ux*2*BR, gy=t.y-uy*2*BR; if(gx<L+BR||gx>R-BR||gy<T+BR||gy>B-BR) continue;
      if(!clearSeg(c.x,c.y,gx,gy,0,t.id)||!clearSeg(t.x,t.y,q[0],q[1],t.id,t.id)) continue;
      var cx=gx-c.x, cy=gy-c.y, cd=Math.hypot(cx,cy), cosc=(cx*ux+cy*uy)/cd; if(cosc<0.35) continue;
      var sc=cosc*300-cd*0.15-d*0.15; if(sc>bs){ bs=sc; best={ang:Math.atan2(cy,cx),pw:Math.min(1,0.45+(cd+d)/1400)}; } } }
  G.geo=!!best; if(!best){ var tg=null,bd=1e9; for(var j=1;j<G.balls.length;j++){ var tb=G.balls[j]; if(!legalTarget(p,tb)) continue; var dd=Math.hypot(tb.x-c.x,tb.y-c.y); if(dd<bd){bd=dd;tg=tb;} } if(!tg) tg=nearestTarget(); best={ang:Math.atan2(tg.y-c.y,tg.x-c.x),pw:0.45}; }
  best.ang+=(Math.random()-0.5)*2*err; best.pw=Math.max(0.2,Math.min(1,best.pw+(Math.random()-0.5)*0.1)); return best;
}
G.cpuShoot=function(p){ var pl=cpuPlan(p,0.008); fire(pl.ang,pl.pw); };
A.onKey(function(k,d){
  if(G.state==='ready'||G.state==='over'){ if(k==='ok'&&d) start(); return; }
  if(G.state!=='play'||G.turn!==0||G.moving) return;
  if(G.place){ if(k==='ok'&&d){ var c=cue(), ok=true; for(var i=1;i<G.balls.length;i++){ var b=G.balls[i]; if(!b.out&&Math.hypot(b.x-c.x,b.y-c.y)<2*BR+1) ok=false; } if(ok){ G.place=false; A.sfx('select'); var t=nearestTarget(); if(t) G.aim=Math.atan2(t.y-c.y,t.x-c.x); } else A.sfx('wrong'); } return; }
  if(k==='ok'){ if(d){ G.charging=true; G.power=0.05; G.pdir=1; } else if(G.charging){ G.charging=false; if(G.power>0.08){ fire(G.aim,G.power); } G.power=0; } }
});
function update(dt){
  if(G.state!=='play') return; if(G.msgT>0) G.msgT-=dt;
  if(G.moving){ stepPhys(dt); if(!anyMoving()) ended(); return; }
  if(G.turn===1){ G.cpuT-=dt; if(G.cpuT<=0){ var pl=cpuPlan(1,0.03); var c=cue(); G.aim=pl.ang; if(G.place2){} G.cpuShootPl=pl; fire(pl.ang,pl.pw); } return; }
  if(G.place){ var c2=cue(); var sx=(A.held.right-A.held.left)*260*dt, sy=(A.held.down-A.held.up)*260*dt; c2.x=Math.max(L+BR,Math.min(R-BR,c2.x+sx)); c2.y=Math.max(T+BR,Math.min(B-BR,c2.y+sy)); return; }
  if(G.charging){ G.power+=G.pdir*0.9*dt; if(G.power>=1){ G.power=1; G.pdir=-1; } if(G.power<=0.05){ G.power=0.05; G.pdir=1; } return; }
  var coarse=(A.held.right-A.held.left)*1.3*dt, fine=(A.held.down-A.held.up)*0.12*dt; G.aim+=coarse+fine;
}
function ghost(){ var c=cue(), dx=Math.cos(G.aim), dy=Math.sin(G.aim), x=c.x, y=c.y, hit=null; for(var s=0;s<1400;s++){ x+=dx*2; y+=dy*2; if(x<L+BR||x>R-BR||y<T+BR||y>B-BR) break; for(var i=1;i<G.balls.length;i++){ var b=G.balls[i]; if(!b.out&&Math.hypot(b.x-x,b.y-y)<2*BR){ hit=b; break; } } if(hit) break; } return {x:x,y:y,hit:hit}; }
function drawBall(g,b,x,y){ var id=b.id, r=BR; A.circ(g,x+2,y+3,r,'rgba(0,0,0,0.3)'); A.circ(g,x,y,r,id>8?'#f5f5f5':COLS[id]);
  if(id>8){ g.save(); g.beginPath(); g.arc(x,y,r,0,6.283); g.clip(); g.fillStyle=COLS[id]; g.fillRect(x-r,y-r*0.55,2*r,r*1.1); g.restore(); }
  if(id>0){ A.circ(g,x,y,r*0.5,'#fff'); A.text(g,''+id,x,y+4,id>9?10:11,'#111','center'); }
  A.circ(g,x-r*0.3,y-r*0.35,r*0.25,'rgba(255,255,255,0.55)'); }
function draw(g){
  g.fillStyle='#1b1410'; g.fillRect(0,0,W,H);
  g.fillStyle='#5d3a1a'; A.rr(g,L-60,T-60,R-L+120,B-T+120,30); g.fill(); g.fillStyle='#3e2610'; A.rr(g,L-44,T-44,R-L+88,B-T+88,22); g.fill();
  g.fillStyle='#157a3c'; g.fillRect(L,T,R-L,B-T); g.fillStyle='rgba(0,0,0,0.12)'; g.fillRect(L,T,R-L,6); g.fillRect(L,B-6,R-L,6);
  g.strokeStyle='rgba(255,255,255,0.15)'; g.lineWidth=2; g.beginPath(); g.moveTo(520,T); g.lineTo(520,B); g.stroke();
  for(var p=0;p<POCK.length;p++) A.circ(g,POCK[p][0],POCK[p][1],POCK[p][2]-4,'#050505');
  for(var i=0;i<G.balls.length;i++){ var b=G.balls[i]; if(!b.out) drawBall(g,b,b.x,b.y); }
  if(G.state==='play'&&!G.moving&&G.turn===0){
    var c=cue(); if(G.place){ g.strokeStyle='#fff'; g.lineWidth=3; g.beginPath(); g.arc(c.x,c.y,BR+5,0,6.283); g.stroke(); }
    else { var gh=ghost(); g.strokeStyle='rgba(255,255,255,0.7)'; g.lineWidth=2; g.setLineDash([8,8]); g.beginPath(); g.moveTo(c.x,c.y); g.lineTo(gh.x,gh.y); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(gh.x,gh.y,BR,0,6.283); g.stroke();
      if(gh.hit){ var ax=gh.hit.x-gh.x, ay=gh.hit.y-gh.y, al=Math.hypot(ax,ay); g.strokeStyle='rgba(255,230,120,0.8)'; g.beginPath(); g.moveTo(gh.hit.x,gh.hit.y); g.lineTo(gh.hit.x+ax/al*60,gh.hit.y+ay/al*60); g.stroke(); }
      var pb=G.charging?G.power*40:0, cx=Math.cos(G.aim), cy=Math.sin(G.aim); g.strokeStyle='#d7b27a'; g.lineWidth=8; g.beginPath(); g.moveTo(c.x-cx*(BR+8+pb),c.y-cy*(BR+8+pb)); g.lineTo(c.x-cx*(BR+260+pb),c.y-cy*(BR+260+pb)); g.stroke(); g.strokeStyle='#2b1b0e'; g.lineWidth=8; g.beginPath(); g.moveTo(c.x-cx*(BR+8+pb),c.y-cy*(BR+8+pb)); g.lineTo(c.x-cx*(BR+22+pb),c.y-cy*(BR+22+pb)); g.stroke(); }
  }
  A.text(g,'YOU'+(G.group[0]?' ('+G.group[0]+'s)':''),L-40,100,30,G.turn===0?'#ffe08a':'#9aa7c7'); A.text(g,'CPU'+(G.group[1]?' ('+G.group[1]+'s)':''),R+40,100,30,G.turn===1?'#ffe08a':'#9aa7c7','right');
  for(var pl=0;pl<2;pl++){ var gp=G.group[pl]; if(!gp) continue; var x=pl===0?L-30:R+30, n=0; for(var k=1;k<16;k++){ if(k===8||typ(k)!==gp) continue; var bb=G.balls[0]&&G.balls.filter(function(q){return q.id===k;})[0]; if(bb&&bb.out){ } else { } }
    var xs=pl===0?L-30:R-30-6*30; var idx=0; for(var m=1;m<16;m++){ if(m===8||typ(m)!==gp) continue; var bo=G.balls.filter(function(q){return q.id===m;})[0]; if(bo&&!bo.out) { drawBall(g,{id:m},xs+idx*30+(pl===0?0:0),135); } else { A.circ(g,xs+idx*30,135,6,'rgba(255,255,255,0.15)'); } idx++; } }
  if(G.charging||(G.turn===0&&!G.moving&&G.state==='play')){ g.fillStyle='rgba(255,255,255,0.15)'; g.fillRect(L,680,R-L,14); g.fillStyle=G.power>0.75?'#ff5252':'#69f0ae'; g.fillRect(L,680,(R-L)*G.power,14); A.text(g,G.place?'Move the cue ball with the D-pad, OK to place':'Left/Right aim   Up/Down fine aim   Hold OK for power, release to shoot',640,676,20,'rgba(255,255,255,0.7)','center'); }
  if(G.msgT>0) A.text(g,G.msg,640,160,34,'#fff','center');
  A.text(g,'Wins '+G.best,640,100,26,'#ffe08a','center');
  if(G.state==='ready') A.panel(g,'POOL SHARK',['8-ball against the CPU. Pot your group, then the 8.','Left/Right: aim   Hold OK: power, release to shoot','Wins '+G.best,'Press OK to break']);
  if(G.state==='over') A.panel(g,G.winner===0?'YOU WIN':'CPU WINS',[G.overWhy||'','Total wins '+G.best,'Press OK for a new game']);
}
A.run({update:update,draw:draw}); window.__G=G; window.__start=start;
})();
