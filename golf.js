(function(){
var g=A.init(), W=A.W,H=A.H, BR=11, L=110,R=1170,T=120,B=660, CUP=16;
var TUNE={bpm:88,wave:'sine',vol:0.08,notes:[[64,2],[67,2],[71,2],[67,2],[66,2],[69,2],[73,2],[69,2],[67,2],[71,2],[74,2],[71,2],[64,4],[0,4]],bass:[[40,4],[45,4],[43,4],[40,4]]};
var PCOL=['#f5f5f5','#ffca28'], PNAME=['P1','P2'];
var HOLES=[
 {name:'Straight Away',par:2,tee:[240,390],cup:[1040,390],walls:[],sand:[]},
 {name:'The Wall',par:3,tee:[240,300],cup:[1040,300],walls:[[620,120,26,340]],sand:[]},
 {name:'Dogleg',par:3,tee:[220,540],cup:[1060,190],walls:[[360,330,560,26]],sand:[]},
 {name:'Bunker',par:3,tee:[240,390],cup:[1040,390],walls:[],sand:[[470,250,340,280]]},
 {name:'Slalom',par:4,tee:[230,560],cup:[1060,180],walls:[[430,120,26,320],[800,340,26,320]],sand:[]},
 {name:'Corridor',par:3,tee:[190,360],cup:[1080,360],walls:[[300,280,680,24],[300,416,680,24]],sand:[[560,304,120,112]]}
];
var G={state:'ready',hole:0,player:0,ball:null,aim:0,power:0,charging:false,pdir:1,phase:'aim',stroke:0,scores:null,msg:'',msgT:0,winner:-1};
function holeDef(){ return HOLES[G.hole]; }
function resetBall(){ var h=holeDef(); G.ball={x:h.tee[0],y:h.tee[1],vx:0,vy:0}; G.aim=Math.atan2(h.cup[1]-h.tee[1],h.cup[0]-h.tee[0]); G.stroke=0; G.power=0; G.charging=false; G.phase='aim'; }
function start(){ G.hole=0; G.player=0; G.scores=[[0,0,0,0,0,0],[0,0,0,0,0,0]]; G.winner=-1; G.state='play'; resetBall(); G.msg='Hole 1: '+holeDef().name+', par '+holeDef().par+'. P1 putts first'; G.msgT=3; A.music(TUNE); A.sfx('select'); }
function total(p){ var t=0; for(var i=0;i<6;i++) t+=G.scores[p][i]; return t; }
function holed(){
  G.scores[G.player][G.hole]=G.stroke; A.sfx('coin'); A.stopMusic();
  if(G.player===0){ G.player=1; resetBall(); G.msg='P1 finished in '+G.scores[0][G.hole]+'. Pass the remote to P2'; G.msgT=3; A.music(TUNE); }
  else if(G.hole<5){ G.state='card'; }
  else { G.state='over'; var t0=total(0), t1=total(1); G.winner=t0===t1?-1:(t0<t1?0:1); A.sfx(G.winner<0?'lose':'win'); }
}
function inSand(x,y){ var s=holeDef().sand; for(var i=0;i<s.length;i++){ if(x>=s[i][0]&&x<=s[i][0]+s[i][2]&&y>=s[i][1]&&y<=s[i][1]+s[i][3]) return true; } return false; }
function phys(dt){
  var b=G.ball, hdef=holeDef(), n=Math.max(1,Math.ceil(dt/0.004)), h=dt/n;
  for(var st=0;st<n;st++){
    b.x+=b.vx*h; b.y+=b.vy*h;
    var f=Math.exp(-(inSand(b.x,b.y)?6.0:0.9)*h); b.vx*=f; b.vy*=f;
    var sp=Math.hypot(b.vx,b.vy); if(sp<14){ b.vx=0; b.vy=0; }
    if(b.x<L+BR){ b.x=L+BR; if(b.vx<0){ if(b.vx<-80) A.sfx('thud'); b.vx=-b.vx*0.72; } }
    if(b.x>R-BR){ b.x=R-BR; if(b.vx>0){ if(b.vx>80) A.sfx('thud'); b.vx=-b.vx*0.72; } }
    if(b.y<T+BR){ b.y=T+BR; if(b.vy<0){ if(b.vy<-80) A.sfx('thud'); b.vy=-b.vy*0.72; } }
    if(b.y>B-BR){ b.y=B-BR; if(b.vy>0){ if(b.vy>80) A.sfx('thud'); b.vy=-b.vy*0.72; } }
    var wl=hdef.walls;
    for(var wi=0;wi<wl.length;wi++){ var rc=wl[wi];
      var cx=Math.max(rc[0],Math.min(b.x,rc[0]+rc[2])), cy=Math.max(rc[1],Math.min(b.y,rc[1]+rc[3]));
      var dx=b.x-cx, dy=b.y-cy, d=Math.hypot(dx,dy);
      if(d<BR){ var nx,ny;
        if(d>0.001){ nx=dx/d; ny=dy/d; }
        else { var l=b.x-rc[0], r2=rc[0]+rc[2]-b.x, t2=b.y-rc[1], b2=rc[1]+rc[3]-b.y, m=Math.min(l,r2,t2,b2);
          nx=m===l?-1:m===r2?1:0; ny=m===t2?-1:m===b2?1:0; if(nx) ny=0; }
        b.x=cx+nx*BR; b.y=cy+ny*BR;
        var vn=b.vx*nx+b.vy*ny; if(vn<0){ if(vn<-80) A.sfx('thud'); b.vx-=1.72*vn*nx; b.vy-=1.72*vn*ny; } } }
    var cd=Math.hypot(b.x-hdef.cup[0],b.y-hdef.cup[1]);
    if(cd<14&&Math.hypot(b.vx,b.vy)<300){ b.vx=0; b.vy=0; b.x=hdef.cup[0]; b.y=hdef.cup[1]; return true; }
  }
  return false;
}
A.onKey(function(k,d){
  if(!d) return;
  if(G.state==='ready'||G.state==='over'){ if(k==='ok') start(); return; }
  if(G.state==='card'){ if(k==='ok'){ G.hole++; G.player=0; resetBall(); G.state='play'; G.msg='Hole '+(G.hole+1)+': '+holeDef().name+', par '+holeDef().par; G.msgT=3; A.music(TUNE); A.sfx('select'); } return; }
  if(G.state!=='play'||G.phase!=='aim') return;
  if(k==='ok'){
    if(!G.charging){ G.charging=true; G.power=0.05; G.pdir=1; A.sfx('select'); }
    else { G.charging=false; var sp=200+G.power*1180, b=G.ball;
      b.vx=Math.cos(G.aim)*sp; b.vy=Math.sin(G.aim)*sp; G.stroke++; G.phase='roll'; G.power=0; A.sfx('hit'); } }
});
function update(dt){
  if(G.msgT>0) G.msgT-=dt;
  if(G.state!=='play') return;
  if(G.charging){ G.power+=G.pdir*0.85*dt; if(G.power>=1){ G.power=1; G.pdir=-1; } if(G.power<=0.05){ G.power=0.05; G.pdir=1; } }
  var dir=(A.held.right?1:0)-(A.held.left?1:0);
  if(G.phase==='aim'&&!G.charging&&dir) G.aim+=dir*1.7*dt;
  if(G.phase==='roll'){ if(phys(dt)){ holed(); return; }
    if(!G.ball.vx&&!G.ball.vy){ G.phase='aim';
      if(G.stroke>=10){ G.msg='Max 10 putts - picked up'; G.msgT=2; holed(); } } }
}
function drawAim(g,b){
  var ax=Math.cos(G.aim), ay=Math.sin(G.aim);
  g.strokeStyle='rgba(255,255,255,0.85)'; g.lineWidth=4;
  g.beginPath(); g.moveTo(b.x+ax*16,b.y+ay*16); g.lineTo(b.x+ax*86,b.y+ay*86); g.stroke();
  g.fillStyle='rgba(255,255,255,0.85)';
  g.beginPath(); g.moveTo(b.x+ax*98,b.y+ay*98); g.lineTo(b.x+ax*80-ay*8,b.y+ay*80+ax*8); g.lineTo(b.x+ax*80+ay*8,b.y+ay*80-ax*8); g.closePath(); g.fill();
  g.fillStyle='rgba(255,255,255,0.35)';
  for(var i=1;i<=3;i++) A.circ(g,b.x+ax*(120+i*34),b.y+ay*(120+i*34),4,'rgba(255,255,255,0.35)');
}
function card(g){
  g.fillStyle='#0f2a12'; g.fillRect(0,0,W,H);
  A.text(g,'SCORECARD',W/2,110,46,'#fff','center');
  var cw=104, x0=W/2-cw*4, y0=180, rh=52;
  var heads=['','1','2','3','4','5','6','TOT'];
  var rows=[['PAR'],[PNAME[0]],[PNAME[1]]];
  for(var h=0;h<6;h++){ rows[0].push(String(HOLES[h].par)); rows[1].push(G.scores[0][h]||'-'); rows[2].push(G.scores[1][h]||'-'); }
  rows[0].push('18'); rows[1].push(String(total(0))); rows[2].push(String(total(1)));
  for(var rr=0;rr<3;rr++){ for(var cc=0;cc<8;cc++){
    var x=x0+cc*cw, y=y0+rr*rh;
    g.fillStyle=rr===0?'rgba(255,255,255,0.10)':(cc===0?'rgba(255,255,255,0.05)':(cc===G.hole+1&&G.state==='card'?'rgba(255,224,138,0.12)':'rgba(255,255,255,0.02)'));
    g.fillRect(x,y,cw,rh); g.strokeStyle='rgba(255,255,255,0.25)'; g.lineWidth=1; g.strokeRect(x,y,cw,rh);
    var col=rr===0?'#ffe08a':(rr===1?'#f5f5f5':'#ffca28');
    A.text(g,String(rows[rr][cc]),cc===0?x+14:x+cw/2,y+35,26,col,cc===0?'left':'center'); } }
  A.text(g,'Lower total wins. Press OK for hole '+(G.hole+2),W/2,y0+3*rh+70,30,'#69f0ae','center');
}
function draw(g){
  if(G.state==='card'){ card(g); return; }
  g.fillStyle='#0f2a12'; g.fillRect(0,0,W,H);
  var hdef=G.state==='ready'?HOLES[0]:holeDef();
  A.rr(g,L-14,T-14,(R-L)+28,(B-T)+28,18); g.fillStyle='#2e7d32'; g.fill();
  // sand
  for(var s=0;s<hdef.sand.length;s++){ var sd=hdef.sand[s]; A.rr(g,sd[0],sd[1],sd[2],sd[3],26); g.fillStyle='#e8d18a'; g.fill(); g.strokeStyle='#c9b26b'; g.lineWidth=3; g.stroke(); }
  // walls
  for(var w=0;w<hdef.walls.length;w++){ var wl=hdef.walls[w]; g.fillStyle='#795548'; g.fillRect(wl[0],wl[1],wl[2],wl[3]); g.strokeStyle='#4e342e'; g.lineWidth=3; g.strokeRect(wl[0],wl[1],wl[2],wl[3]); }
  // cup + flag
  A.circ(g,hdef.cup[0],hdef.cup[1],CUP+3,'rgba(255,255,255,0.5)'); A.circ(g,hdef.cup[0],hdef.cup[1],CUP,'#111');
  g.strokeStyle='#eee'; g.lineWidth=3; g.beginPath(); g.moveTo(hdef.cup[0],hdef.cup[1]); g.lineTo(hdef.cup[0],hdef.cup[1]-54); g.stroke();
  g.fillStyle='#e53935'; g.beginPath(); g.moveTo(hdef.cup[0],hdef.cup[1]-54); g.lineTo(hdef.cup[0]+30,hdef.cup[1]-46); g.lineTo(hdef.cup[0],hdef.cup[1]-38); g.closePath(); g.fill();
  // tee
  if(G.state==='play'){ g.strokeStyle='rgba(255,255,255,0.4)'; g.lineWidth=2; g.beginPath(); g.arc(hdef.tee[0],hdef.tee[1],16,0,6.283); g.stroke(); }
  // header
  A.text(g,'MINI GOLF',90,54,34,'#fff');
  if(G.state!=='ready'){
    A.text(g,'Hole '+(G.hole+1)+' of 6 - '+hdef.name+' (par '+hdef.par+')',W/2,54,28,'#ffe08a','center');
    A.text(g,PNAME[G.player]+' to putt - pass the remote',90,92,24,PCOL[G.player]);
    A.text(g,'Putt '+G.stroke+'   P1 '+total(0)+' - P2 '+total(1),R-30,92,24,'#c8d4f5','right');
  }
  // ball
  if(G.state==='play'&&G.ball){ var b=G.ball;
    A.circ(g,b.x+2,b.y+3,BR,'rgba(0,0,0,0.3)'); A.circ(g,b.x,b.y,BR,PCOL[G.player]);
    g.strokeStyle='rgba(0,0,0,0.4)'; g.lineWidth=2; g.beginPath(); g.arc(b.x,b.y,BR,0,6.283); g.stroke();
    if(G.phase==='aim') drawAim(g,b); }
  // power bar
  if(G.state==='play'&&G.phase==='aim'){
    g.fillStyle='rgba(255,255,255,0.15)'; A.rr(g,W/2-220,H-76,440,20,10); g.fill();
    if(G.charging){ g.fillStyle=G.power>0.75?'#ff5252':'#69f0ae'; A.rr(g,W/2-220,H-76,440*G.power,20,10); g.fill(); }
    A.text(g,G.charging?'OK: putt!':'Left/Right: aim    OK: power, OK again: putt',W/2,H-90,22,'#c8d4f5','center'); }
  if(G.msgT>0&&G.msg) A.text(g,G.msg,W/2,H-128,28,'#fff','center');
  if(G.state==='ready') A.panel(g,'MINI GOLF',['2 players, one remote. 6 holes, lowest total wins.','Each player finishes the hole, then pass the remote.','Left/Right: aim   OK: start power, OK again: putt','Sand slows the ball. Max 10 putts a hole.','Press OK to play']);
  if(G.state==='over'){ card(g); g.fillStyle='rgba(5,8,20,0.72)'; g.fillRect(0,0,W,H);
    var t0=total(0), t1=total(1);
    A.text(g,G.winner<0?'TIED MATCH':PNAME[G.winner]+' WINS',W/2,300,64,'#fff','center');
    A.text(g,'P1 '+t0+' putts - P2 '+t1+' putts  (par 18)',W/2,368,32,'#c8d4f5','center');
    A.text(g,'Press OK for a rematch',W/2,430,30,'#ffe08a','center'); }
}
A.run({update:update,draw:draw}); window.__G=G; window.__start=start;
})();
