(function(){
var g=A.init(), W=A.W,H=A.H, GROUND=640, MX=140, MY=560, GR=720;
var TUNE={bpm:128,wave:'triangle',vol:0.1,notes:[[67,1],[71,1],[74,1],[71,1],[76,2],[74,2],[72,1],[69,1],[67,1],[69,1],[72,2],[71,2],[67,1],[71,1],[74,1],[79,1],[78,2],[76,2],[74,1],[71,1],[69,1],[71,1],[67,4]],bass:[[43,2],[50,2],[48,2],[52,2],[43,2],[50,2],[47,2],[43,2]]};
var CLR={red:['#ff5252','#b71c1c'],blue:['#40c4ff','#0277bd'],green:['#69f0ae','#1b5e20'],yellow:['#ffee58','#f9a825'],bomb:['#424242','#000']};
var G={state:'ready',level:1,lives:3,score:0,balls:[],walls:[],darts:0,ang:0.8,power:0,charging:false,pdir:1,dart:null,fx:[],msg:'',msgT:0,best:A.best(),stuck:[],t:0,wait:0};
var seed=1; function rnd(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
function build(){
  seed=lvSeed(G.level); G.balls=[]; G.walls=[]; G.stuck=[]; G.dart=null; G.fx=[]; G.ang=0.8; G.power=0; G.charging=false;
  var n=Math.min(22,6+G.level*2), tries=0;
  if(G.level>=3){ var wx=600+rnd()*300; G.walls.push({x:wx,y:GROUND-170-rnd()*60,w:22,h:170+60}); }
  if(G.level>=5){ G.walls.push({x:900+rnd()*150,y:GROUND-200,w:22,h:200}); }
  while(G.balls.length<n&&tries++<4000){
    var x=560+rnd()*640, y=110+rnd()*470, ok=true;
    for(var i=0;i<G.balls.length;i++) if(Math.hypot(G.balls[i].x-x,G.balls[i].y-y)<62) ok=false;
    for(var j=0;j<G.walls.length;j++){ var w=G.walls[j]; if(x>w.x-40&&x<w.x+w.w+40&&y>w.y-40&&y<w.y+w.h+40) ok=false; }
    if(!ok) continue;
    var k=G.balls.length, type=k%4===0?'blue':k%4===1?'red':k%4===2?'green':'yellow'; if(G.level>=3&&k===2) type='bomb';
    G.balls.push({x:x,y:y,y0:y,r:28,type:type,mv:(G.level>=2&&k%3===1)?1:0,ph:rnd()*6.28,alive:true,pt:0});
  }
  G.darts=Math.ceil(G.balls.length*0.75)+2; G.total=G.balls.length;
}
function lvSeed(l){ return 7919*l+13; }
function start(){ G.level=Math.max(1,A.lvl()); G.lives=3; G.score=0; G.state='play'; build(); A.music(TUNE); A.sfx('select'); if(G.level>1){ G.msg='Continuing at level '+G.level; G.msgT=2.6; } }
function throwDart(){
  if(G.dart||G.darts<=0) return; var sp=260+G.power*900; G.dart={x:MX+Math.cos(G.ang)*50,y:MY-30-Math.sin(G.ang)*50,vx:Math.cos(G.ang)*sp,vy:-Math.sin(G.ang)*sp,pops:0,t:0}; G.darts--; A.sfx('whoosh');
}
A.onKey(function(k,d){
  if(G.state==='ready'||G.state==='over'){ if(k==='ok'&&d) start(); else if((k==='up'||k==='down')&&d&&A.lvl()>1){ A.clearLvl(); start(); } return; }
  if(G.state!=='play'||G.wait>0) return;
  if(k==='ok'){ if(d&&!G.dart){ G.charging=true; G.power=0.05; G.pdir=1; } else if(!d&&G.charging){ G.charging=false; if(G.power>0.06) throwDart(); G.power=0; } }
});
function popBall(b,chain){
  if(!b.alive) return 0; b.alive=false; var n=1; A.sfx(b.type==='bomb'?'explode':'pop'); G.score+=chain?15:10;
  for(var i=0;i<(b.type==='bomb'?30:12);i++) G.fx.push({x:b.x,y:b.y,vx:A.rand(-260,260),vy:A.rand(-300,120),t:0.6,c:CLR[b.type][0]});
  if(b.type==='bomb'){ for(var j=0;j<G.balls.length;j++){ var o=G.balls[j]; if(o.alive&&Math.hypot(o.x-b.x,o.y-b.y)<150) n+=popBall(o,true); } }
  return n;
}
function pathOK(){ return true; }
function update(dt){
  if(G.state!=='play') return; G.t+=dt; if(G.msgT>0) G.msgT-=dt;
  for(var i=0;i<G.balls.length;i++){ var b=G.balls[i]; if(b.alive&&b.mv) b.y=b.y0+Math.sin(G.t*1.4+b.ph)*55; }
  if(G.wait>0){ G.wait-=dt; if(G.wait<=0){ if(G.next==='level'){ G.level++; build(); } else if(G.next==='retry'){ build(); } else if(G.next==='over'){ G.state='over'; A.stopMusic(); if(G.score>G.best){ G.best=G.score; A.setBest(G.score); } } } }
  else if(!G.dart){
    var d=(A.held.up-A.held.down)*0.9*dt; G.ang=Math.max(0.1,Math.min(1.45,G.ang+d));
    if(G.charging){ G.power+=G.pdir*0.85*dt; if(G.power>=1){ G.power=1; G.pdir=-1; } if(G.power<=0.05){ G.power=0.05; G.pdir=1; } }
  }
  if(G.dart){ var dt2=dt/4; for(var s=0;s<4&&G.dart;s++){ var d2=G.dart; d2.t+=dt2; d2.vy+=GR*dt2; d2.x+=d2.vx*dt2; d2.y+=d2.vy*dt2;
      for(var k=0;k<G.balls.length;k++){ var bb=G.balls[k]; if(bb.alive&&Math.hypot(bb.x-d2.x,bb.y-d2.y)<bb.r+2){ d2.pops+=popBall(bb,false); } }
      for(var w=0;w<G.walls.length;w++){ var wl=G.walls[w]; if(d2.x>wl.x&&d2.x<wl.x+wl.w&&d2.y>wl.y&&d2.y<wl.y+wl.h){ G.stuck.push({x:d2.x,y:d2.y,a:Math.atan2(d2.vy,d2.vx)}); A.sfx('thud'); G.dart=null; break; } }
      if(G.dart&&(d2.y>GROUND||d2.x>W+60||d2.x<-60)){ if(d2.y>GROUND){ G.stuck.push({x:d2.x,y:GROUND,a:Math.atan2(d2.vy,d2.vx)}); A.sfx('thud'); } G.dart=null; } }
    if(!G.dart) afterThrow();
  }
  for(var j=G.fx.length-1;j>=0;j--){ var f=G.fx[j]; f.t-=dt; f.vy+=700*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; if(f.t<=0) G.fx.splice(j,1); }
}
function alive(){ var n=0; for(var i=0;i<G.balls.length;i++) if(G.balls[i].alive) n++; return n; }
function afterThrow(){
  if(G.wait>0) return;
  if(alive()===0){ var bonus=G.darts*50; G.score+=bonus; A.sfx('win'); G.msg='Level clear! +'+bonus; G.msgT=2; G.wait=2; G.next='level'; }
  else if(G.darts<=0){ G.lives--; A.sfx('lose'); if(G.lives<=0){ G.msg='Out of darts'; G.msgT=2; G.wait=1.6; G.next='over'; } else { G.msg='Out of darts - try again'; G.msgT=2; G.wait=1.6; G.next='retry'; } }
}
function traj(ang,pw){ var sp=260+pw*900, x=MX+Math.cos(ang)*50, y=MY-30-Math.sin(ang)*50, vx=Math.cos(ang)*sp, vy=-Math.sin(ang)*sp, pts=[]; for(var i=0;i<90;i++){ pts.push([x,y]); for(var k=0;k<4;k++){ vy+=GR*0.0125/4*4/4; x+=vx*0.0125/4; y+=vy*0.0125/4; } } return pts; }
G.simulate=function(ang,pw){ // returns number of balloons that would pop (without mutating)
  var sp=260+pw*900, x=MX+Math.cos(ang)*50, y=MY-30-Math.sin(ang)*50, vx=Math.cos(ang)*sp, vy=-Math.sin(ang)*sp, t=0, popped={};
  for(var i=0;i<4000;i++){ var h=1/240; t+=h; vy+=GR*h; x+=vx*h; y+=vy*h;
    for(var k=0;k<G.balls.length;k++){ var b=G.balls[k]; if(b.alive&&!popped[k]){ var by=b.mv?b.y0+Math.sin((G.t+t)*1.4+b.ph)*55:b.y; if(Math.hypot(b.x-x,by-y)<b.r+2){ popped[k]=1; if(b.type==='bomb'){ for(var j=0;j<G.balls.length;j++){ var o=G.balls[j]; if(o.alive&&Math.hypot(o.x-b.x,o.y-by)<150) popped[j]=1; } } } } }
    for(var w=0;w<G.walls.length;w++){ var wl=G.walls[w]; if(x>wl.x&&x<wl.x+wl.w&&y>wl.y&&y<wl.y+wl.h) return Object.keys(popped).length; }
    if(y>GROUND||x>W+60) break; }
  return Object.keys(popped).length;
};
function draw(g){
  var gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#4fc3f7'); gr.addColorStop(1,'#e1f5fe'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,0.85)'; [[200,120],[640,80],[1050,150]].forEach(function(c){ g.beginPath(); g.ellipse(c[0],c[1],90,30,0,0,6.283); g.ellipse(c[0]+50,c[1]-14,60,26,0,0,6.283); g.ellipse(c[0]-50,c[1]-8,55,22,0,0,6.283); g.fill(); });
  g.fillStyle='#66bb6a'; g.fillRect(0,GROUND,W,H-GROUND); g.fillStyle='#43a047'; g.fillRect(0,GROUND,W,10);
  for(var w=0;w<G.walls.length;w++){ var wl=G.walls[w]; g.fillStyle='#8d6e63'; g.fillRect(wl.x,wl.y,wl.w,wl.h); g.fillStyle='#6d4c41'; for(var y=wl.y;y<wl.y+wl.h;y+=28) g.fillRect(wl.x,y,wl.w,3); }
  // tree stump + monkey
  g.fillStyle='#795548'; g.fillRect(MX-50,MY+10,100,GROUND-MY-10); g.fillStyle='#8d6e63'; g.beginPath(); g.ellipse(MX,MY+10,56,14,0,0,6.283); g.fill();
  A.circ(g,MX,MY-34,34,'#8d5524'); A.circ(g,MX-30,MY-44,13,'#8d5524'); A.circ(g,MX+30,MY-44,13,'#8d5524'); A.circ(g,MX,MY-26,22,'#f1c27d'); A.circ(g,MX-10,MY-40,5,'#000'); A.circ(g,MX+10,MY-40,5,'#000'); g.fillStyle='#5d3a1a'; g.fillRect(MX-8,MY-24,16,5);
  var ca=Math.cos(G.ang), sa=Math.sin(G.ang); g.strokeStyle='#8d5524'; g.lineWidth=12; g.lineCap='round'; g.beginPath(); g.moveTo(MX+10,MY-20); g.lineTo(MX+ca*40,MY-30-sa*40); g.stroke(); g.lineCap='butt';
  if(!G.dart&&G.darts>0&&G.wait<=0) drawDart(g,MX+ca*50,MY-30-sa*50,-G.ang);
  if(G.charging||(!G.dart&&G.wait<=0&&G.state==='play')){ var pw=G.charging?G.power:0.55; var pts=traj(G.ang,pw); g.fillStyle=G.charging?'rgba(255,255,255,0.9)':'rgba(255,255,255,0.35)'; for(var i=2;i<pts.length;i+=3){ if(pts[i][1]>GROUND) break; g.beginPath(); g.arc(pts[i][0],pts[i][1],3,0,6.283); g.fill(); } }
  for(var i2=0;i2<G.balls.length;i2++){ var b=G.balls[i2]; if(!b.alive) continue; var c=CLR[b.type];
    g.strokeStyle='rgba(60,60,60,0.5)'; g.lineWidth=1.5; g.beginPath(); g.moveTo(b.x,b.y+b.r); g.quadraticCurveTo(b.x+8,b.y+b.r+18,b.x,b.y+b.r+36); g.stroke();
    A.circ(g,b.x,b.y,b.r,c[1]); g.fillStyle=c[0]; g.beginPath(); g.ellipse(b.x-2,b.y-3,b.r-3,b.r+1,0,0,6.283); g.fill(); A.circ(g,b.x-9,b.y-12,6,'rgba(255,255,255,0.65)');
    g.fillStyle=c[1]; g.beginPath(); g.moveTo(b.x,b.y+b.r); g.lineTo(b.x-5,b.y+b.r+7); g.lineTo(b.x+5,b.y+b.r+7); g.fill();
    if(b.type==='bomb'){ g.strokeStyle='#ffca28'; g.lineWidth=3; g.beginPath(); g.moveTo(b.x,b.y-b.r); g.quadraticCurveTo(b.x+10,b.y-b.r-12,b.x+18,b.y-b.r-8); g.stroke(); A.circ(g,b.x+18,b.y-b.r-8,4,'#ff5252'); } }
  for(var s=0;s<G.stuck.length;s++){ var st=G.stuck[s]; drawDart(g,st.x,st.y,st.a); }
  if(G.dart) drawDart(g,G.dart.x,G.dart.y,Math.atan2(G.dart.vy,G.dart.vx));
  for(var j=0;j<G.fx.length;j++){ var f=G.fx[j]; g.globalAlpha=Math.max(0,f.t*1.6); A.circ(g,f.x,f.y,5,f.c); g.globalAlpha=1; }
  A.text(g,'Level '+G.level,40,52,32,'#0d47a1'); A.text(g,'Score '+G.score,640,52,32,'#0d47a1','center');
  A.text(g,'Lives '+G.lives,1240,52,28,'#0d47a1','right');
  for(var d=0;d<G.darts;d++){ g.fillStyle='#37474f'; g.fillRect(40+d*18,70,6,28); g.fillStyle='#ef5350'; g.fillRect(36+d*18,96,14,8); }
  if(G.state==='play'&&!G.dart&&G.wait<=0){ g.fillStyle='rgba(0,0,0,0.2)'; g.fillRect(40,690,400,14); g.fillStyle=G.power>0.8?'#ff5252':'#69f0ae'; g.fillRect(40,690,400*G.power,14); A.text(g,'Up/Down: aim   Hold OK: power, release to throw',460,703,20,'#0d47a1'); }
  if(G.msgT>0) A.text(g,G.msg,640,300,56,'#0d47a1','center');
  if(G.state==='ready') A.panel(g,'POP THE BALLOONS',['Up / Down: aim   Hold OK: power, release to throw','Pop every balloon before you run out of darts. Black bombs blow up their neighbours.','Best '+G.best,'Press OK to start']);
  if(G.state==='over') A.panel(g,'GAME OVER',['Score '+G.score+'   Reached level '+G.level,'Best '+G.best,'Press OK to play again']);
}
function drawDart(g,x,y,a){ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle='#ef5350'; g.fillRect(-26,-3,26,6); g.fillStyle='#eceff1'; g.fillRect(-4,-1.5,14,3); g.beginPath(); g.moveTo(10,-4); g.lineTo(22,0); g.lineTo(10,4); g.fill(); g.restore(); }
A.run({update:update,draw:draw}); window.__G=G; A.lvlName='level'; A.lvlFn=function(){ return G.level; }; window.__start=start; window.__build=build;
})();
