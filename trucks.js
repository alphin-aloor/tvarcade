(function(){
var g=A.init(), W=A.W,H=A.H, DX=10, GRAV=900;
var TUNE={bpm:140,wave:'sawtooth',vol:0.04,notes:[[52,1],[52,1],[0,1],[55,1],[52,1],[0,1],[57,1],[55,1],[52,1],[52,1],[0,1],[59,1],[57,1],[55,1],[52,2],[50,1],[50,1],[0,1],[53,1],[50,1],[0,1],[55,1],[53,1],[50,1],[50,1],[0,1],[57,1],[55,1],[53,1],[50,2]],bass:[[28,1],[28,1],[35,1],[28,1],[28,1],[35,1],[28,1],[35,1],[26,1],[26,1],[33,1],[26,1],[26,1],[33,1],[26,1],[33,1]]};
var G={state:'ready',level:1,score:0,best:A.best(),hm:[],len:0,coins:[],tr:null,cam:0,camY:0,t:0,time:0,limit:0,nitro:1,collected:0,msg:'',msgT:0,over:'',fx:[],wait:0};
var seed=5; function rnd(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
function gen(){
  seed=211*G.level+3; var n=Math.floor((5200+G.level*900)/DX), base=520, h=[], amp=Math.min(2,1+0.22*G.level), x=0;
  for(var i=0;i<60;i++) h.push(base); var cur=base;
  while(h.length<n){
    var r=rnd(), type=r<0.45?'hill':r<0.7?'bumps':r<0.88?'ramp':'valley', hh;
    if(type==='hill'){ var len=Math.floor((300+rnd()*300)/DX), ht=(40+rnd()*90)*amp*(rnd()<0.5?1:-1); if(cur+ht<380) ht=Math.abs(ht)*0.5; if(cur+ht>560) ht=-Math.abs(ht); for(var k=1;k<=len;k++) h.push(cur+ht*(1-Math.cos(Math.PI*k/len))/2); cur+=ht; }
    else if(type==='bumps'){ var nb=3+Math.floor(rnd()*4), bl=Math.floor(90/DX); for(var b=0;b<nb;b++) for(var k2=1;k2<=bl;k2++) h.push(cur-Math.sin(Math.PI*k2/bl)*(14+8*amp)); }
    else if(type==='ramp'){ var ht2=Math.min(85*amp,cur-340), up=Math.floor(ht2*3.2/DX); if(ht2<40){ for(var q=0;q<20;q++) h.push(cur); continue; } for(var k3=1;k3<=up;k3++) h.push(cur-ht2*(k3/up)); for(var f=0;f<3;f++) h.push(cur-ht2); var down=Math.floor(260/DX); for(var k4=1;k4<=down;k4++) h.push(cur-ht2+ht2*(1-Math.cos(Math.PI*k4/down))/2); }
    else { for(var k5=0;k5<30;k5++) h.push(cur); }
  }
  for(var e=0;e<80;e++) h.push(h[h.length-1]);
  G.hm=h; G.len=(n)*DX; G.coins=[];
  for(var cx=700;cx<G.len-300;cx+=130){ if(rnd()<0.6){ G.coins.push({x:cx,y:gy(cx)-70-rnd()*50,got:false}); } }
}
function gy(x){ var i=x/DX, a=Math.floor(i); if(a<0) return G.hm[0]; if(a>=G.hm.length-1) return G.hm[G.hm.length-1]; var f=i-a; return G.hm[a]*(1-f)+G.hm[a+1]*f; }
function slope(x){ return (gy(x+4)-gy(x-4))/8; }
function reset(){
  gen(); var x=200; G.tr={x:x,y:gy(x)-60,a:0,vx:0,vy:0,w:0,wr:[0,0],crash:false,air:0,grounded:[0,0],flame:0}; G.cam=0; G.camY=0; G.time=0; G.limit=Math.floor(G.len/230); G.nitro=1; G.collected=0; G.over=''; G.fx=[]; G.wait=0; G.finish=G.len-250;
}
function start(){ G.level=Math.max(1,A.lvl()); G.score=0; G.state='play'; reset(); A.music(TUNE); A.sfx('select'); if(G.level>1){ G.msg='Continuing at level '+G.level; G.msgT=2.6; } }
A.onKey(function(k,d){
  if(G.state==='ready'){ if(k==='ok'&&d) start(); else if((k==='up'||k==='down')&&d&&A.lvl()>1){ A.clearLvl(); start(); } return; }
  if(G.state==='play'&&G.over&&d&&k==='ok'&&G.wait<=0){ if(G.over==='win'){ G.level++; } reset(); A.music(TUNE); }
});
var WL=52, WD=30, WR=27, KS=60, CD=7.5, I=9000;
function physics(h){
  var t=G.tr, th=A.held.right?1:0, br=A.held.left?1:0, nit=A.held.ok&&G.nitro>0&&th;
  var c=Math.cos(t.a), s=Math.sin(t.a), fx=0, fy=GRAV, torque=0, grounded=0;
  if(nit){ G.nitro=Math.max(0,G.nitro-h/2.4); } else if(!A.held.ok) G.nitro=Math.min(1,G.nitro+h/9);
  t.flame=nit?1:0;
  for(var i=0;i<2;i++){
    var lx=i===0?-WL:WL, ly=WD, wx=t.x+lx*c-ly*s, wy=t.y+lx*s+ly*c, g0=gy(wx), pen=(wy+WR)-g0;
    t.grounded[i]=0; if(pen<=0) continue;
    var sl=slope(wx), nl=Math.sqrt(sl*sl+1), nx=sl/nl, ny=-1/nl, tx=1/nl, ty=sl/nl;
    var rx=wx-t.x, ry=wy-t.y, vwx=t.vx-t.w*ry, vwy=t.vy+t.w*rx, vn=vwx*nx+vwy*ny, vt=vwx*tx+vwy*ty;
    var fn=KS*pen-CD*vn; if(fn<0) fn=0; if(fn>2400) fn=2400; t.grounded[i]=1; grounded++;
    var ft=0; if(th){ var lim=(nit?900:560); ft=(nit?420:300)*Math.max(0,Math.min(1,(lim-vt)/160)); } else if(br){ ft=vt>20?-300:-160; } else ft=-vt*0.35;
    ft=Math.max(-380,Math.min(520,ft)); if(!th&&!br){ ft=Math.max(-90,Math.min(90,ft)); }
    var Fx=nx*fn+tx*ft, Fy=ny*fn+ty*ft; fx+=Fx; fy+=Fy; torque+=rx*Fy-ry*Fx;
    t.wr[i]+=vt*h/WR;
  }
  var air=grounded===0;
  if(air){ var lean=(A.held.down-A.held.up); torque+=lean*7500; t.w*=(1-0.05*h*60/60); t.air+=h; } else { t.air=0; }
  t.vx+=fx*h; t.vy+=fy*h; t.w+=torque/I*h; t.x+=t.vx*h; t.y+=t.vy*h; t.a+=t.w*h;
  if(!air) t.w*=(1-3.2*h);
  if(t.a>Math.PI) t.a-=2*Math.PI; if(t.a<-Math.PI) t.a+=2*Math.PI;
  // roof contact = crash
  var rx2=t.x+(0)*c-(-46)*s, ry2=t.y+(0)*s+(-46)*c; if(ry2>gy(rx2)-2){ t.crash=true; G.why="roof"; } else { var fx2=t.x+34*c-(-30)*s, fy2=t.y+34*s+(-30)*c, bx2=t.x-34*c-(-30)*s, by2=t.y-34*s+(-30)*c; if(fy2>gy(fx2)||by2>gy(bx2)){ t.crash=true; G.why="nose/tail "+Math.round(fy2)+" "+Math.round(gy(fx2))+" "+Math.round(by2)+" "+Math.round(gy(bx2))+" a="+t.a.toFixed(2); } }
  if(t.x<60){ t.x=60; if(t.vx<0) t.vx=0; }
}
function update(dt){
  if(G.state!=='play') return; G.t+=dt; if(G.msgT>0) G.msgT-=dt; if(G.wait>0) G.wait-=dt;
  var t=G.tr;
  if(!G.over){
    G.time+=dt; var n=Math.ceil(dt/0.004), h=dt/n; for(var i=0;i<n;i++){ physics(h); if(t.crash) break; }
    for(var c=0;c<G.coins.length;c++){ var co=G.coins[c]; if(!co.got&&Math.hypot(co.x-t.x,co.y-t.y)<60){ co.got=true; G.collected++; A.sfx('coin'); G.nitro=Math.min(1,G.nitro+0.12); } }
    if(t.crash){ G.over='crash'; G.wait=0.9; A.sfx('explode'); A.stopMusic(); for(var k=0;k<24;k++) G.fx.push({x:t.x,y:t.y,vx:A.rand(-300,300),vy:A.rand(-400,0),t:0.9,c:k%2?'#ffb300':'#555'}); }
    else if(t.x>=G.finish){ var bonus=Math.max(0,G.limit-Math.floor(G.time))*5; var gain=G.collected*10+bonus+100; G.score+=gain; if(G.score>G.best){ G.best=G.score; A.setBest(G.score); } G.over='win'; G.wait=0.9; G.gain=gain; G.bonus=bonus; A.sfx('win'); A.stopMusic(); }
    else if(G.time>G.limit){ G.over='time'; G.wait=0.9; A.sfx('lose'); A.stopMusic(); }
    else if(t.flame&&Math.random()<0.6) G.fx.push({x:t.x-70*Math.cos(t.a),y:t.y-70*Math.sin(t.a),vx:-t.vx*0.2-120,vy:A.rand(-40,40),t:0.3,c:'#ff9800'});
  }
  for(var j=G.fx.length-1;j>=0;j--){ var f=G.fx[j]; f.t-=dt; f.vy+=600*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; if(f.t<=0) G.fx.splice(j,1); }
  var tx=t.x-420+Math.max(0,t.vx)*0.25, ty=t.y-420; G.cam+=(tx-G.cam)*Math.min(1,dt*5); G.camY+=(ty-G.camY)*Math.min(1,dt*3);
}
function wheel(g,x,y,r,rot){ A.circ(g,x,y,r,'#1c1c1c'); A.circ(g,x,y,r*0.62,'#9e9e9e'); A.circ(g,x,y,r*0.3,'#424242'); g.strokeStyle='#111'; g.lineWidth=5; for(var i=0;i<8;i++){ var a=rot+i*Math.PI/4; g.beginPath(); g.moveTo(x+Math.cos(a)*r*0.8,y+Math.sin(a)*r*0.8); g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); g.stroke(); } g.strokeStyle='#bdbdbd'; g.lineWidth=3; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(rot)*r*0.6,y+Math.sin(rot)*r*0.6); g.stroke(); }
function draw(g){
  var gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#1e88e5'); gr.addColorStop(1,'#bbdefb'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,0.8)'; for(var i=0;i<5;i++){ var cx=((i*330-G.cam*0.1)%1600+1600)%1600-150; g.beginPath(); g.ellipse(cx,110+(i%2)*50,90,28,0,0,6.283); g.ellipse(cx+55,98+(i%2)*50,55,24,0,0,6.283); g.fill(); }
  g.fillStyle='#78909c'; g.beginPath(); g.moveTo(0,H); for(var x=0;x<=W+40;x+=40){ var wx=x+G.cam*0.3; g.lineTo(x,380+Math.sin(wx*0.004)*70+Math.sin(wx*0.011)*30-G.camY*0.2); } g.lineTo(W,H); g.fill();
  g.save(); g.translate(-G.cam,-G.camY);
  g.fillStyle='#6d4c41'; g.beginPath(); g.moveTo(G.cam,G.camY+H+200); for(var x2=Math.floor(G.cam/DX)*DX;x2<=G.cam+W+DX;x2+=DX) g.lineTo(x2,gy(x2)); g.lineTo(G.cam+W+DX,G.camY+H+200); g.fill();
  g.strokeStyle='#558b2f'; g.lineWidth=14; g.beginPath(); for(var x3=Math.floor(G.cam/DX)*DX;x3<=G.cam+W+DX;x3+=DX){ if(x3===Math.floor(G.cam/DX)*DX) g.moveTo(x3,gy(x3)); else g.lineTo(x3,gy(x3)); } g.stroke();
  // finish
  var fx=G.finish; for(var k=0;k<8;k++){ g.fillStyle=k%2?'#fff':'#111'; g.fillRect(fx-6+(k%2)*14,gy(fx)-200+Math.floor(k/2)*28,14,14); } g.fillStyle='#fff'; g.fillRect(fx-8,gy(fx)-210,6,210); g.fillRect(fx+60,gy(fx+60)-210,6,210); g.fillStyle='#e53935'; g.fillRect(fx-8,gy(fx)-210,74,24); A.text(g,'FINISH',fx+29,gy(fx)-191,18,'#fff','center');
  for(var c=0;c<G.coins.length;c++){ var co=G.coins[c]; if(co.got) continue; var sq=Math.abs(Math.cos(G.t*4+c)); g.fillStyle='#ffd54f'; g.beginPath(); g.ellipse(co.x,co.y,16*sq+3,16,0,0,6.283); g.fill(); g.strokeStyle='#f9a825'; g.lineWidth=3; g.stroke(); }
  var t=G.tr; g.save(); g.translate(t.x,t.y); g.rotate(t.a);
  if(!(G.over==='crash'&&G.wait<=0)){
    wheel(g,-WL,WD,WR,t.wr[0]); wheel(g,WL,WD,WR,t.wr[1]);
    g.fillStyle='#b71c1c'; A.rr(g,-70,-22,140,40,8); g.fill(); g.fillStyle='#d32f2f'; A.rr(g,-70,-30,150,22,8); g.fill();
    g.fillStyle='#e53935'; g.beginPath(); g.moveTo(-26,-30); g.lineTo(-10,-58); g.lineTo(34,-58); g.lineTo(52,-30); g.fill(); g.fillStyle='#bbdefb'; g.beginPath(); g.moveTo(-14,-33); g.lineTo(-2,-53); g.lineTo(30,-53); g.lineTo(44,-33); g.fill();
    g.fillStyle='#ffeb3b'; g.fillRect(72,-18,8,10); g.fillStyle='#37474f'; g.fillRect(-74,-6,10,14);
    if(t.flame){ g.fillStyle='#ff9800'; g.beginPath(); g.moveTo(-74,-4); g.lineTo(-130-Math.random()*30,4); g.lineTo(-74,12); g.fill(); g.fillStyle='#ffee58'; g.beginPath(); g.moveTo(-74,0); g.lineTo(-100-Math.random()*16,4); g.lineTo(-74,8); g.fill(); }
  }
  g.restore();
  for(var j=0;j<G.fx.length;j++){ var f=G.fx[j]; g.globalAlpha=Math.max(0,f.t*2); A.circ(g,f.x,f.y,6,f.c); g.globalAlpha=1; }
  g.restore();
  A.text(g,'Level '+G.level,40,52,32,'#fff'); A.text(g,'Score '+G.score,640,52,32,'#ffe08a','center'); A.text(g,'Coins '+G.collected,1240,52,30,'#fff59d','right');
  A.text(g,'Time '+Math.max(0,Math.ceil(G.limit-G.time)),40,96,26,G.limit-G.time<10?'#ff8a80':'#fff');
  g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(40,110,220,14); g.fillStyle='#ffa726'; g.fillRect(40,110,220*G.nitro,14); A.text(g,'NITRO',270,124,16,'#fff');
  var prog=Math.min(1,G.tr.x/G.finish); g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(440,70,400,10); g.fillStyle='#69f0ae'; g.fillRect(440,70,400*prog,10);
  A.text(g,'Right: gas  Left: brake  Up/Down: tilt in the air  OK: nitro',640,704,20,'rgba(255,255,255,0.85)','center');
  if(G.over==='crash'||G.over==='time'||G.over==='win'){ var tt=G.over==='win'?'LEVEL '+G.level+' COMPLETE':G.over==='crash'?'CRASHED':'OUT OF TIME'; A.panel(g,tt,G.over==='win'?['Coins '+G.collected+'   Time bonus '+G.bonus,'Score '+G.score+'   Best '+G.best,'Press OK for the next level']:['Score '+G.score+'   Best '+G.best,'Press OK to try again']); }
  if(G.state==='ready') A.panel(g,'MONSTER RUN',['Right: gas   Left: brake   Up/Down: tilt in the air   OK: nitro','Reach the finish line before time runs out. Do not land on your roof.','Best '+G.best,'Press OK to start']);
}
reset(); A.run({update:update,draw:draw}); window.__G=G; A.lvlName='level'; A.lvlFn=function(){ return G.level+(G.over==='win'?1:0); }; window.__start=start; window.__reset=reset;
})();
