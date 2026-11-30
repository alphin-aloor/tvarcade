(function(){
var g=A.init(), W=A.W,H=A.H, WATER=560, GR=620;
var TUNE={bpm:112,wave:'square',vol:0.05,notes:[[62,1],[0,1],[62,1],[65,1],[69,2],[67,1],[65,1],[62,2],[0,2],[60,1],[0,1],[60,1],[64,1],[67,2],[65,1],[64,1],[60,2],[0,2]],bass:[[38,2],[45,2],[38,2],[45,2],[36,2],[43,2],[36,2],[43,2]]};
var G={state:'ready',wave:1,hp:3,score:0,enemies:[],crates:[],ang:0.9,power:0,charging:false,pdir:1,proj:null,wind:0,phase:'aim',et:0,ei:0,fx:[],msg:'',msgT:0,best:A.best(),t:0,pl:{x:220,y:WATER-26},wait:0,next:''};
var seed=3; function rnd(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
function raftTop(){ return WATER-8; }
function build(){
  seed=101*G.wave+7; G.enemies=[]; G.crates=[]; G.proj=null; G.phase='aim'; G.charging=false; G.power=0; G.hp=Math.min(3,G.hp+(G.wave>1?1:0));
  var n=Math.min(4,1+Math.floor((G.wave+1)/2)); var xs=[640,780,920,1060,1180];
  for(var i=0;i<n;i++){ var x=xs[(i*2+Math.floor(rnd()*2))%xs.length]+Math.floor(rnd()*20); G.enemies.push({x:x,y:WATER-26,alive:true,raft:x}); }
  var used={}; G.enemies=G.enemies.filter(function(e){ var k=Math.round(e.x/110); if(used[k]) return false; used[k]=1; return true; });
  for(var j=0;j<G.enemies.length;j++){ var e=G.enemies[j]; if(G.wave>=2&&rnd()<0.6){ G.crates.push({x:e.x-60,y:WATER-62,w:40,h:54,hp:2}); if(G.wave>=4) G.crates.push({x:e.x-60,y:WATER-116,w:40,h:54,hp:2}); } }
  newWind();
}
function newWind(){ G.wind=Math.round((rnd()*2-1)*Math.min(150,30+G.wave*15)); }
function start(){ G.wave=Math.max(1,A.lvl());G.hp=3;G.score=0;G.state='play'; build(); A.music(TUNE); A.sfx('select'); if(G.wave>1){ G.msg='Continuing at wave '+G.wave; G.msgT=2.6; } }
G.speed=function(pw){ return 150+pw*650; };
function launch(owner,x,y,ang,pw,dirx){ return {x:x,y:y,vx:Math.cos(ang)*G.speed(pw)*dirx,vy:-Math.sin(ang)*G.speed(pw),owner:owner,t:0,trail:[]}; }
function targets(p){ return p.owner==='p'; }
// pure flight sim, returns {x,y,kind}
G.fly=function(owner,ang,pw,wind){
  var o=owner==='p'?{x:G.pl.x+30,y:G.pl.y-34}:null; return o;
};
function flight(p,wind){ // step projectile by h; returns impact or null
  return null;
}
function stepProj(p,h,wind){
  p.vy+=GR*h; p.vx+=wind*h; p.x+=p.vx*h; p.y+=p.vy*h;
  for(var c=0;c<G.crates.length;c++){ var cr=G.crates[c]; if(cr.hp>0&&p.x>cr.x&&p.x<cr.x+cr.w&&p.y>cr.y&&p.y<cr.y+cr.h) return 'crate'; }
  if(p.owner==='p'){ for(var i=0;i<G.enemies.length;i++){ var e=G.enemies[i]; if(e.alive&&Math.hypot(e.x-p.x,e.y-14-p.y)<30) return 'hit'; }
    if(p.vy>0){ for(var k=0;k<G.enemies.length;k++){ var e2=G.enemies[k]; if(Math.abs(p.x-e2.raft)<90&&p.y>raftTop()&&p.y<WATER+10) return 'deck'; } } }
  else { if(Math.hypot(G.pl.x-p.x,G.pl.y-14-p.y)<30) return 'hit'; if(p.vy>0&&Math.abs(p.x-G.pl.x)<90&&p.y>raftTop()&&p.y<WATER+10) return 'deck'; }
  if(p.y>WATER+6) return 'water';
  if(p.x<-100||p.x>W+100) return 'out';
  return null;
}
G.simulate=function(owner,ang,pw,wind,from){
  var p=launch(owner,from.x,from.y,ang,pw,owner==='p'?1:-1), kind=null;
  for(var i=0;i<4000&&!kind;i++) kind=stepProj(p,1/240,wind);
  return {x:p.x,y:p.y,kind:kind};
};
function throwPlayer(){ if(G.proj||G.phase!=='aim') return; G.proj=launch('p',G.pl.x+30,G.pl.y-34,G.ang,G.power,1); G.phase='fly'; A.sfx('whoosh'); }
A.onKey(function(k,d){
  if(G.state==='ready'||G.state==='over'){ if(k==='ok'&&d) start(); else if((k==='up'||k==='down')&&d&&A.lvl()>1){ A.clearLvl(); start(); } return; }
  if(G.state!=='play'||G.phase!=='aim') return;
  if(k==='ok'){ if(d){ G.charging=true; G.power=0.05; G.pdir=1; } else if(G.charging){ G.charging=false; if(G.power>0.06) throwPlayer(); } }
});
function explode(p,kind){
  var x=p.x,y=p.y; if(kind==='water'){ A.sfx('splash'); for(var i=0;i<14;i++) G.fx.push({x:x,y:WATER,vx:A.rand(-120,120),vy:A.rand(-420,-120),t:0.7,c:'#e1f5fe',r:4}); return; }
  A.sfx('explode'); G.fx.push({x:x,y:y,ring:1,t:0.4,r:10});
  for(var j=0;j<18;j++) G.fx.push({x:x,y:y,vx:A.rand(-260,260),vy:A.rand(-320,80),t:0.6,c:j%2?'#ffb300':'#8d6e63',r:5});
  for(var c=0;c<G.crates.length;c++){ var cr=G.crates[c]; if(cr.hp>0&&Math.hypot(cr.x+cr.w/2-x,cr.y+cr.h/2-y)<60){ cr.hp--; } }
  if(p.owner==='p'){ for(var e=0;e<G.enemies.length;e++){ var en=G.enemies[e]; if(en.alive&&Math.hypot(en.x-x,en.y-14-y)<62){ en.alive=false; G.score+=100; A.sfx('hit'); for(var q=0;q<10;q++) G.fx.push({x:en.x,y:en.y,vx:A.rand(-160,160),vy:A.rand(-360,-100),t:0.8,c:'#ef5350',r:5}); } } }
  else if(Math.hypot(G.pl.x-x,G.pl.y-14-y)<62){ G.hp--; A.sfx('hit'); G.msg='Hit!'; G.msgT=1; }
}
function update(dt){
  if(G.state!=='play') return; G.t+=dt; if(G.msgT>0) G.msgT-=dt;
  if(G.phase==='aim'){ G.ang=Math.max(0.15,Math.min(1.4,G.ang+(A.held.up-A.held.down)*0.9*dt)); if(G.charging){ G.power+=G.pdir*0.85*dt; if(G.power>=1){ G.power=1; G.pdir=-1; } if(G.power<=0.05){ G.power=0.05; G.pdir=1; } } }
  if(G.phase==='fly'&&G.proj){ var p=G.proj; for(var s=0;s<4;s++){ var kind=stepProj(p,dt/4,G.wind); p.trail.push([p.x,p.y]); if(p.trail.length>30) p.trail.shift(); if(kind){ explode(p,kind); G.proj=null; afterShot(); break; } } }
  if(G.phase==='enemy'){ G.et-=dt; if(G.et<=0){ enemyTurn(); } }
  if(G.wait>0){ G.wait-=dt; if(G.wait<=0){ if(G.next==='wave'){ G.wave++; build(); } else if(G.next==='over'){ G.state='over'; A.stopMusic(); if(G.score>G.best){ G.best=G.score; A.setBest(G.score); } } } }
  for(var j=G.fx.length-1;j>=0;j--){ var f=G.fx[j]; f.t-=dt; if(f.ring){ f.r+=dt*220; } else { f.vy+=700*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; } if(f.t<=0) G.fx.splice(j,1); }
}
function aliveCount(){ var n=0; for(var i=0;i<G.enemies.length;i++) if(G.enemies[i].alive) n++; return n; }
function afterShot(){
  if(G.wait>0) return;
  if(G.phase==='fly'){ // player shot finished
    if(aliveCount()===0){ var b=G.hp*50; G.score+=b; A.sfx('win'); G.msg='Wave clear! +'+b; G.msgT=2; G.wait=2; G.next='wave'; G.phase='done'; return; }
    G.phase='enemy'; G.ei=-1; G.et=0.9; return; }
  if(G.phase==='eshot'){ if(G.hp<=0){ A.sfx('lose'); G.msg='Your raft sank'; G.msgT=2; G.wait=1.8; G.next='over'; G.phase='done'; return; } G.phase='enemy'; G.et=0.7; }
}
function enemyTurn(){
  G.ei++; while(G.ei<G.enemies.length&&!G.enemies[G.ei].alive) G.ei++;
  if(G.ei>=G.enemies.length){ G.phase='aim'; G.charging=false; G.power=0; newWind(); G.msg='Your turn'; G.msgT=0.9; return; }
  var e=G.enemies[G.ei], best=null, bd=1e9, err=Math.max(0.03,0.2-G.wave*0.012);
  for(var a=0.2;a<=1.4;a+=0.04) for(var pw=0.2;pw<=1;pw+=0.05){ var r=G.simulate('e',a,pw,G.wind,{x:e.x-30,y:e.y-34}); var d=Math.abs(r.x-G.pl.x)+(r.y<WATER-100?500:0); if(d<bd){bd=d;best=[a,pw];} }
  var ang=best[0]+(rnd()-0.5)*err*2, pw2=Math.max(0.15,Math.min(1,best[1]+(rnd()-0.5)*err*1.6));
  G.proj=launch('e',e.x-30,e.y-34,ang,pw2,-1); G.phase='eshot'; A.sfx('whoosh');
}
// make 'eshot' flight go through the same stepping
var _upd=update; update=function(dt){ if(G.phase==='eshot'&&G.proj){ var p=G.proj; for(var s=0;s<4;s++){ var kind=stepProj(p,dt/4,G.wind); p.trail.push([p.x,p.y]); if(p.trail.length>30) p.trail.shift(); if(kind){ explode(p,kind); G.proj=null; afterShot(); break; } } if(G.state==='play'){ G.t+=dt; } for(var j=G.fx.length-1;j>=0;j--){ var f=G.fx[j]; f.t-=dt; if(f.ring){ f.r+=dt*220; } else { f.vy+=700*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; } if(f.t<=0) G.fx.splice(j,1); } if(G.msgT>0) G.msgT-=dt; return; } _upd(dt); };
function man(g,x,y,col,hp){ g.fillStyle='#37474f'; g.fillRect(x-9,y-4,8,12); g.fillRect(x+1,y-4,8,12); g.fillStyle=col; A.rr(g,x-12,y-26,24,26,6); g.fill(); A.circ(g,x,y-34,10,'#f1c27d'); g.fillStyle=col==='#1e88e5'?'#0d47a1':'#b71c1c'; g.fillRect(x-11,y-42,22,6); g.fillRect(x+8,y-40,8,4); g.fillStyle='#000'; g.fillRect(x-5,y-36,2,3); g.fillRect(x+3,y-36,2,3); }
function raft(g,x,y,w){ var bob=Math.sin(G.t*2+x)*2; g.fillStyle='#8d6e63'; g.beginPath(); g.moveTo(x-w,y+bob); g.lineTo(x+w,y+bob); g.lineTo(x+w-14,y+22+bob); g.lineTo(x-w+14,y+22+bob); g.fill(); g.fillStyle='#6d4c41'; g.fillRect(x-w+4,y+bob+8,2*w-8,4); g.fillStyle='#a1887f'; g.fillRect(x-w,y+bob-4,2*w,6); }
function draw(g){
  var gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#ffab76'); gr.addColorStop(0.55,'#ffd9a8'); gr.addColorStop(1,'#fff3e0'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  A.circ(g,980,200,70,'#fff59d'); g.fillStyle='rgba(120,90,70,0.35)'; g.beginPath(); g.moveTo(0,WATER-40); g.lineTo(150,WATER-150); g.lineTo(300,WATER-60); g.lineTo(480,WATER-190); g.lineTo(660,WATER-60); g.lineTo(820,WATER-130); g.lineTo(1000,WATER-40); g.lineTo(1280,WATER-110); g.lineTo(1280,WATER); g.lineTo(0,WATER); g.fill();
  raft(g,G.pl.x,WATER-4,90); man(g,G.pl.x,G.pl.y,'#1e88e5');
  // cannon-less thrower: arm showing aim
  var ca=Math.cos(G.ang), sa=Math.sin(G.ang); g.strokeStyle='#f1c27d'; g.lineWidth=8; g.lineCap='round'; g.beginPath(); g.moveTo(G.pl.x+8,G.pl.y-20); g.lineTo(G.pl.x+8+ca*26,G.pl.y-20-sa*26); g.stroke(); g.lineCap='butt';
  for(var i=0;i<G.enemies.length;i++){ var e=G.enemies[i]; raft(g,e.raft,WATER-4,80); if(e.alive) man(g,e.x,e.y,'#e53935'); else { g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(e.x-14,WATER-8,28,4); } }
  for(var c=0;c<G.crates.length;c++){ var cr=G.crates[c]; if(cr.hp<=0) continue; g.fillStyle=cr.hp>1?'#a1887f':'#8d6e63'; g.fillRect(cr.x,cr.y,cr.w,cr.h); g.strokeStyle='#4e342e'; g.lineWidth=3; g.strokeRect(cr.x,cr.y,cr.w,cr.h); g.beginPath(); g.moveTo(cr.x,cr.y); g.lineTo(cr.x+cr.w,cr.y+cr.h); g.moveTo(cr.x+cr.w,cr.y); g.lineTo(cr.x,cr.y+cr.h); g.stroke(); if(cr.hp<2){ g.strokeStyle='#212121'; g.beginPath(); g.moveTo(cr.x+6,cr.y+10); g.lineTo(cr.x+20,cr.y+24); g.stroke(); } }
  // water
  for(var layer=0;layer<3;layer++){ g.fillStyle=['rgba(33,150,243,0.85)','rgba(21,101,192,0.9)','rgba(13,71,161,1)'][layer]; g.beginPath(); g.moveTo(0,H); for(var x=0;x<=W;x+=20) g.lineTo(x,WATER+layer*40+Math.sin(x*0.02+G.t*(1.5+layer*0.4)+layer)*(5-layer)); g.lineTo(W,H); g.fill(); }
  if(G.proj){ var p=G.proj; g.strokeStyle='rgba(255,255,255,0.5)'; g.lineWidth=3; g.beginPath(); for(var t=0;t<p.trail.length;t++){ if(t===0) g.moveTo(p.trail[t][0],p.trail[t][1]); else g.lineTo(p.trail[t][0],p.trail[t][1]); } g.stroke(); A.circ(g,p.x,p.y,9,'#212121'); A.circ(g,p.x-3,p.y-3,3,'#757575'); g.strokeStyle='#ffca28'; g.lineWidth=2; g.beginPath(); g.moveTo(p.x,p.y-9); g.lineTo(p.x+4,p.y-15); g.stroke(); }
  if(G.phase==='aim'&&G.state==='play'){ var pw=G.charging?G.power:0.5, pt={x:G.pl.x+30,y:G.pl.y-34}, vx=ca*G.speed(pw), vy=-sa*G.speed(pw), x=pt.x, y=pt.y; g.fillStyle=G.charging?'rgba(255,255,255,0.95)':'rgba(255,255,255,0.35)'; for(var s=0;s<80;s++){ for(var k=0;k<4;k++){ vy+=GR*0.0125/4*1; vx+=G.wind*0.0125/4; x+=vx*0.0125/4; y+=vy*0.0125/4; } if(s%3===1&&y<WATER){ g.beginPath(); g.arc(x,y,3,0,6.283); g.fill(); } } }
  for(var j=0;j<G.fx.length;j++){ var f=G.fx[j]; if(f.ring){ g.strokeStyle='rgba(255,200,60,'+Math.max(0,f.t*2.5)+')'; g.lineWidth=8; g.beginPath(); g.arc(f.x,f.y,f.r,0,6.283); g.stroke(); } else { g.globalAlpha=Math.max(0,f.t*1.6); A.circ(g,f.x,f.y,f.r,f.c); g.globalAlpha=1; } }
  A.text(g,'Wave '+G.wave,40,52,32,'#4e342e'); A.text(g,'Score '+G.score,640,52,32,'#4e342e','center');
  for(var h=0;h<3;h++){ g.fillStyle=h<G.hp?'#e53935':'rgba(0,0,0,0.2)'; g.beginPath(); g.arc(1160+h*34,44,12,0,6.283); g.fill(); }
  A.text(g,'Wind',40,96,24,'#4e342e'); var wl=G.wind/150*80; g.fillStyle='#1565c0'; g.fillRect(120,84,wl,10); g.beginPath(); g.moveTo(120+wl+(wl>=0?14:-14),89); g.lineTo(120+wl,78); g.lineTo(120+wl,100); g.fill();
  if(G.phase==='aim'&&G.state==='play'){ g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(40,690,400,14); g.fillStyle=G.power>0.8?'#ff5252':'#69f0ae'; g.fillRect(40,690,400*(G.charging?G.power:0),14); A.text(g,'Up/Down: aim   Hold OK: power, release to throw',460,703,20,'#fff'); }
  if(G.msgT>0) A.text(g,G.msg,640,300,56,'#4e342e','center');
  if(G.state==='ready') A.panel(g,'RAFT BATTLE',['Up / Down: aim   Hold OK: power, release to throw a bomb','Sink the pirates on the other rafts. Watch the wind.','Best '+G.best,'Press OK to start']);
  if(G.state==='over') A.panel(g,'RAFT SUNK',['Score '+G.score+'   Wave '+G.wave,'Best '+G.best,'Press OK to play again']);
}
A.run({update:function(dt){ update(dt); },draw:draw}); window.__G=G; A.lvlName='wave'; A.lvlFn=function(){ return G.wave; }; window.__start=start; window.__build=build;
})();
