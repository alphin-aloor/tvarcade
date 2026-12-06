(function(){
var g=A.init(), W=A.W, H=A.H;
var TUNE={bpm:128,wave:'sawtooth',vol:0.035,notes:[[45,1],[0,1],[45,1],[48,1],[0,1],[45,1],[43,1],[0,1],[45,1],[0,1],[45,1],[48,1],[52,1],[50,1],[48,1],[0,1]],bass:[[33,2],[33,2],[36,2],[31,2],[33,2],[33,2],[36,2],[38,2]]};
var G={state:'ready',wave:1,score:0,best:A.best(),hp:5,bombs:2,pl:null,z:[],b:[],fx:[],pk:[],toSpawn:0,spT:0,msg:'',msgT:0,inv:0,fireT:0,shake:0,bombFx:null,t:0};
window.__G=G;
A.lvlFn=function(){ return G.wave; }; A.lvlName='wave';
// street decor (fixed)
var seed=7; function rnd(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
var cars=[]; for(var i=0;i<9;i++) cars.push({x:80+rnd()*1120,y:70+rnd()*580,a:rnd()*6.28,c:['#7b1fa2','#0277bd','#c62828','#455a64','#ef6c00'][i%5]});
var stains=[]; for(var i=0;i<26;i++) stains.push({x:rnd()*W,y:rnd()*H,r:10+rnd()*26});
function dist2(a,b){ var dx=a.x-b.x,dy=a.y-b.y; return dx*dx+dy*dy; }
function startWave(){
  G.toSpawn=6+G.wave*4; G.spT=0.8; G.msg='WAVE '+G.wave; G.msgT=2.2; G.z=[]; G.b=[]; G.bombs=Math.min(4,2+Math.floor(G.wave/3));
}
function start(){
  G.wave=Math.max(1,A.lvl()); G.score=0; G.hp=5; G.inv=0; G.pl={x:W/2,y:H/2,a:0,vx:0,vy:0}; G.pk=[]; G.fx=[];
  G.state='play'; A.sfx('select'); startWave(); A.music(TUNE);
}
function spawn(){
  var e=Math.floor(Math.random()*4), x,y, m=40;
  if(e===0){x=A.rand(0,W);y=-m;} else if(e===1){x=W+m;y=A.rand(0,H);} else if(e===2){x=A.rand(0,W);y=H+m;} else {x=-m;y=A.rand(0,H);}
  var r=Math.random(), k='n', hp=2, sp=70+G.wave*5, rad=17, col='#6aa84f';
  if(G.wave>=2&&r<0.22){ k='r'; hp=1; sp=140+G.wave*6; rad=14; col='#c9a227'; }
  else if(G.wave>=4&&r<0.34){ k='t'; hp=7+G.wave; sp=48+G.wave*2; rad=27; col='#7b4a8f'; }
  G.z.push({x:x,y:y,hp:hp,mhp:hp,sp:Math.min(sp,220)*A.rand(0.9,1.1),r:rad,k:k,col:col,ph:Math.random()*6.28});
}
function hurt(){
  if(G.inv>0) return; G.hp--; G.inv=1.2; G.shake=0.3; A.sfx('hit');
  if(G.hp<=0){ G.state='over'; G.overT=0; A.stopMusic(); A.sfx('lose'); if(G.score>G.best){ G.best=G.score; } A.setBest(G.score); }
}
function bomb(){
  if(G.bombs<=0||G.state!=='play') return; G.bombs--; var p=G.pl; G.bombFx={x:p.x,y:p.y,t:0}; G.shake=0.4; A.sfx('explode');
  for(var i=G.z.length-1;i>=0;i--){ var z=G.z[i]; if(dist2(z,p)<260*260){ kill(i,true); } }
}
function kill(i,quiet){
  var z=G.z[i]; G.z.splice(i,1); G.score+=z.k==='t'?50:z.k==='r'?20:10;
  for(var k=0;k<7;k++) G.fx.push({x:z.x,y:z.y,vx:A.rand(-120,120),vy:A.rand(-120,120),t:0.5,c:'#7a1111'});
  stains.push({x:z.x,y:z.y,r:8+Math.random()*14}); if(stains.length>70) stains.shift();
  if(Math.random()<0.07) G.pk.push({x:z.x,y:z.y,k:Math.random()<0.7?'h':'b',t:12});
  if(!quiet) A.sfx('pop');
}
A.onKey(function(k,d){
  if(!d) return;
  if(G.state==='ready'){ if(k==='ok') start(); else if((k==='up'||k==='down')&&A.lvl()>1){ A.clearLvl(); start(); } return; }
  if(G.state==='over'){ if(k==='ok'&&G.overT>1) { G.state='ready'; } return; }
  if(G.state==='play'&&k==='ok') bomb();
});
function update(dt){
  G.t+=dt; if(G.state==='over') G.overT+=dt;
  if(G.state!=='play') return;
  var p=G.pl, h=A.held, dx=(h.right?1:0)-(h.left?1:0), dy=(h.down?1:0)-(h.up?1:0), sp=230;
  if(dx&&dy){ dx*=0.7071; dy*=0.7071; }
  p.x=Math.max(20,Math.min(W-20,p.x+dx*sp*dt)); p.y=Math.max(20,Math.min(H-20,p.y+dy*sp*dt));
  if(dx||dy) p.a=Math.atan2(dy,dx);
  if(G.inv>0) G.inv-=dt; if(G.shake>0) G.shake-=dt; if(G.msgT>0) G.msgT-=dt;
  if(G.bombFx){ G.bombFx.t+=dt; if(G.bombFx.t>0.5) G.bombFx=null; }
  // spawn
  if(G.toSpawn>0){ G.spT-=dt; if(G.spT<=0){ spawn(); G.toSpawn--; G.spT=Math.max(0.25,1.1-G.wave*0.06); } }
  // auto aim + fire
  var tgt=null,bd=1e12; for(var i=0;i<G.z.length;i++){ var d=dist2(G.z[i],p); if(d<bd){bd=d;tgt=G.z[i];} }
  G.tgt=tgt&&bd<620*620?tgt:null;
  G.fireT-=dt;
  if(G.tgt&&G.fireT<=0){ G.fireT=0.22; var a=Math.atan2(G.tgt.y-p.y,G.tgt.x-p.x); p.a=a; G.b.push({x:p.x+Math.cos(a)*22,y:p.y+Math.sin(a)*22,vx:Math.cos(a)*760,vy:Math.sin(a)*760,t:0.9}); A.sfx('shoot'); }
  // bullets
  for(var i=G.b.length-1;i>=0;i--){ var b=G.b[i]; b.x+=b.vx*dt; b.y+=b.vy*dt; b.t-=dt; var gone=b.t<=0;
    for(var j=0;j<G.z.length&&!gone;j++){ var z=G.z[j], ddx=z.x-b.x, ddy=z.y-b.y; if(ddx*ddx+ddy*ddy<(z.r+4)*(z.r+4)){ z.hp--; z.hit=0.08; gone=true; var l=Math.hypot(b.vx,b.vy); z.x+=b.vx/l*6; z.y+=b.vy/l*6; if(z.hp<=0) kill(j); } }
    if(gone) G.b.splice(i,1); }
  // zombies
  for(var i=0;i<G.z.length;i++){ var z=G.z[i], ang=Math.atan2(p.y-z.y,p.x-z.x); z.ph+=dt*6; if(z.hit>0) z.hit-=dt;
    var wob=Math.sin(z.ph)*0.25; z.x+=Math.cos(ang+wob)*z.sp*dt; z.y+=Math.sin(ang+wob)*z.sp*dt; z.a=ang;
    for(var j=i+1;j<G.z.length;j++){ var o=G.z[j], ex=o.x-z.x, ey=o.y-z.y, dd=Math.hypot(ex,ey), mn=z.r+o.r-6; if(dd>0&&dd<mn){ var pu=(mn-dd)/2; z.x-=ex/dd*pu; z.y-=ey/dd*pu; o.x+=ex/dd*pu; o.y+=ey/dd*pu; } }
    if(dist2(z,p)<(z.r+15)*(z.r+15)) hurt(); if(G.state!=='play') return; }
  // pickups
  for(var i=G.pk.length-1;i>=0;i--){ var k=G.pk[i]; k.t-=dt; if(dist2(k,p)<30*30){ if(k.k==='h'){ G.hp=Math.min(5,G.hp+1); } else G.bombs=Math.min(5,G.bombs+1); A.sfx('coin'); G.pk.splice(i,1); } else if(k.t<=0) G.pk.splice(i,1); }
  for(var i=G.fx.length-1;i>=0;i--){ var f=G.fx[i]; f.x+=f.vx*dt; f.y+=f.vy*dt; f.t-=dt; if(f.t<=0) G.fx.splice(i,1); }
  // wave clear
  if(G.toSpawn<=0&&G.z.length===0){ G.wave++; G.score+=G.wave*10; A.sfx('win'); startWave(); G.msg='WAVE '+G.wave; G.hp=Math.min(5,G.hp+1); }
}
function sprite(x,y,r,col,flash,a,legs){ // pseudo-3D: shadow, body with highlight
  g.fillStyle='rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(x+4,y+r*0.8,r*1.0,r*0.55,0,0,6.283); g.fill();
  A.circ(g,x,y,r,flash?'#fff':col);
  g.fillStyle='rgba(255,255,255,0.18)'; g.beginPath(); g.arc(x-r*0.3,y-r*0.35,r*0.5,0,6.283); g.fill();
}
function drawWorld(){
  g.fillStyle='#2b2f36'; g.fillRect(0,0,W,H);
  g.fillStyle='#363b44'; for(var y=0;y<H;y+=120) g.fillRect(0,y,W,60);
  g.fillStyle='#d8c84a'; for(var x=0;x<W;x+=90) g.fillRect(x,H/2-3,50,6);
  g.fillStyle='#454b55'; g.fillRect(0,0,W,16); g.fillRect(0,H-16,W,16); g.fillRect(0,0,16,H); g.fillRect(W-16,0,16,H);
  for(var i=0;i<stains.length;i++){ var s=stains[i]; g.fillStyle='rgba(90,10,10,0.35)'; g.beginPath(); g.ellipse(s.x,s.y,s.r,s.r*0.7,0,0,6.283); g.fill(); }
  for(var i=0;i<cars.length;i++){ var c=cars[i]; g.save(); g.translate(c.x,c.y); g.rotate(c.a); g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(-30,-12,64,34); g.fillStyle=c.c; A.rr(g,-32,-18,64,36,8); g.fill(); g.fillStyle='rgba(180,220,255,0.55)'; g.fillRect(-10,-14,22,28); g.fillStyle='rgba(255,255,255,0.15)'; g.fillRect(-30,-16,60,8); g.restore(); }
}
function drawGame(){
  var sx=G.shake>0?A.rand(-5,5):0, sy=G.shake>0?A.rand(-5,5):0; g.save(); g.translate(sx,sy);
  drawWorld();
  for(var i=0;i<G.pk.length;i++){ var k=G.pk[i]; if(k.t<3&&Math.floor(k.t*6)%2) continue; A.circ(g,k.x,k.y,15,k.k==='h'?'#e53935':'#ffb300'); A.text(g,k.k==='h'?'+':'B',k.x,k.y+8,22,'#fff','center'); }
  var zs=G.z.slice().sort(function(a,b){return a.y-b.y;});
  for(var i=0;i<zs.length;i++){ var z=zs[i]; sprite(z.x,z.y,z.r,z.col,z.hit>0,z.a);
    var ex=Math.cos(z.a)*z.r*0.5, ey=Math.sin(z.a)*z.r*0.5; A.circ(g,z.x+ex-3,z.y+ey-4,3.5,'#c62828'); A.circ(g,z.x+ex+4,z.y+ey+3,3.5,'#c62828');
    var ax=Math.cos(z.a)*(z.r+9), ay=Math.sin(z.a)*(z.r+9); g.strokeStyle=z.col; g.lineWidth=6; g.lineCap='round'; g.beginPath(); g.moveTo(z.x+Math.cos(z.a+1.2)*z.r*0.8,z.y+Math.sin(z.a+1.2)*z.r*0.8); g.lineTo(z.x+ax+Math.cos(z.a+1.2)*8,z.y+ay+Math.sin(z.a+1.2)*8); g.moveTo(z.x+Math.cos(z.a-1.2)*z.r*0.8,z.y+Math.sin(z.a-1.2)*z.r*0.8); g.lineTo(z.x+ax+Math.cos(z.a-1.2)*8,z.y+ay+Math.sin(z.a-1.2)*8); g.stroke();
    if(z.k==='t'){ g.fillStyle='#000'; g.fillRect(z.x-22,z.y-z.r-14,44,6); g.fillStyle='#e53935'; g.fillRect(z.x-22,z.y-z.r-14,44*z.hp/z.mhp,6); } }
  if(G.pl){ var p=G.pl; if(G.tgt){ g.strokeStyle='rgba(255,80,80,0.8)'; g.lineWidth=3; g.beginPath(); g.arc(G.tgt.x,G.tgt.y,G.tgt.r+8,0,6.283); g.stroke(); }
    if(!(G.inv>0&&Math.floor(G.t*14)%2)){ sprite(p.x,p.y,16,'#1e88e5',false,p.a); g.strokeStyle='#263238'; g.lineWidth=7; g.lineCap='round'; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(p.x+Math.cos(p.a)*30,p.y+Math.sin(p.a)*30); g.stroke(); A.circ(g,p.x,p.y-3,9,'#ffcc80'); } }
  for(var i=0;i<G.b.length;i++){ var b=G.b[i]; A.circ(g,b.x,b.y,4,'#ffee58'); }
  for(var i=0;i<G.fx.length;i++){ var f=G.fx[i]; g.globalAlpha=Math.max(0,f.t*2); A.circ(g,f.x,f.y,4,f.c); g.globalAlpha=1; }
  if(G.bombFx){ var bf=G.bombFx, r=bf.t/0.5*260; g.globalAlpha=1-bf.t/0.5; g.strokeStyle='#ffb74d'; g.lineWidth=14; g.beginPath(); g.arc(bf.x,bf.y,r,0,6.283); g.stroke(); g.fillStyle='rgba(255,170,60,0.25)'; g.fill(); g.globalAlpha=1; }
  g.restore();
  // vignette for depth
  var gr=g.createRadialGradient(W/2,H/2,H*0.4,W/2,H/2,W*0.62); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,0.45)'); g.fillStyle=gr; g.fillRect(0,0,W,H);
}
function hud(){
  for(var i=0;i<5;i++) A.circ(g,40+i*38,40,13,i<G.hp?'#e53935':'#4a2a2a');
  A.text(g,'BOMBS '+G.bombs+'   (OK)',40,90,26,'#ffcc80');
  A.text(g,'WAVE '+G.wave,W/2,48,40,'#fff','center');
  A.text(g,'SCORE '+G.score,W-40,46,34,'#fff','right'); A.text(g,'BEST '+Math.max(G.best,G.score),W-40,84,24,'#ffe08a','right');
  if(G.msgT>0&&G.state==='play'){ g.globalAlpha=Math.min(1,G.msgT); A.text(g,G.msg,W/2,H/2-120,64,'#ffeb3b','center'); g.globalAlpha=1; }
}
function draw(){
  if(G.state==='ready'){ drawWorld(); g.fillStyle='rgba(5,8,20,0.7)'; g.fillRect(0,0,W,H);
    A.text(g,'ZOMBIE STREET',W/2,230,88,'#9ccc65','center');
    A.text(g,'D-pad: move.  Auto-aim and auto-fire at the nearest zombie.',W/2,320,28,'#c8d4f5','center');
    A.text(g,'OK: drop a bomb (clears everything nearby).  Pick up + and B.',W/2,362,28,'#c8d4f5','center');
    A.text(g,'Best: '+G.best,W/2,420,32,'#ffe08a','center');
    if(A.lvl()>1){ A.text(g,'OK: continue at wave '+A.lvl(),W/2,490,34,'#fff','center'); A.text(g,'Up / Down: restart from wave 1',W/2,534,28,'#ffe08a','center'); }
    else A.text(g,'Press OK to start',W/2,490,36,'#fff','center');
    return; }
  drawGame(); hud();
  if(G.state==='over'){ g.fillStyle='rgba(30,0,0,0.7)'; g.fillRect(0,0,W,H); A.text(g,'YOU WERE EATEN',W/2,270,76,'#ef5350','center'); A.text(g,'Wave '+G.wave+'   Score '+G.score,W/2,350,40,'#fff','center'); A.text(g,G.score>=G.best&&G.score>0?'New best!':'Best '+G.best,W/2,400,30,'#ffe08a','center'); if(G.overT>1) A.text(g,'Press OK',W/2,470,34,'#fff','center'); }
}
A.run({update:update,draw:draw});
})();
