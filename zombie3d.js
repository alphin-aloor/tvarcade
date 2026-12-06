(function(){
var g=A.init(), W=A.W, H=A.H;
var TUNE={bpm:124,wave:'sawtooth',vol:0.035,notes:[[45,1],[0,1],[45,1],[48,1],[0,1],[45,1],[43,1],[0,1],[45,1],[0,1],[45,1],[48,1],[52,1],[50,1],[48,1],[0,1]],bass:[[33,2],[33,2],[36,2],[31,2],[33,2],[33,2],[36,2],[38,2]]};
var AW=1500, AH=1000; // arena half-size x,y
var F=900;
var G={state:'ready',wave:1,score:0,best:A.best(),hp:5,bombs:2,pl:null,z:[],b:[],fx:[],pk:[],toSpawn:0,spT:0,msg:'',msgT:0,inv:0,fireT:0,shake:0,bombFx:null,t:0,stains:[]};
window.__G=G;
A.lvlFn=function(){ return G.wave; }; A.lvlName='wave';
var seed=11; function rnd(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
var blds=[]; // buildings ring outside arena
for(var i=-8;i<=8;i++){ blds.push({x:i*190,y:-AH-170,w:150,d:130,h:70+rnd()*130,c:i}); blds.push({x:i*190,y:AH+170,w:150,d:130,h:70+rnd()*130,c:i+3}); }
for(var j=-4;j<=4;j++){ blds.push({x:-AW-170,y:j*210,w:130,d:150,h:70+rnd()*130,c:j}); blds.push({x:AW+170,y:j*210,w:130,d:150,h:70+rnd()*130,c:j+5}); }
var props=[]; for(var i=0;i<14;i++) props.push({x:(rnd()*2-1)*(AW-150),y:(rnd()*2-1)*(AH-150),a:rnd()*6.28,c:['#7b1fa2','#0277bd','#c62828','#455a64','#ef6c00'][i%5]});
var cam={x:0,y:0,sx:0,sy:0};
var CY=640, CZ=640;
var fy=-Math.sin(0.0)-0, FY, FZ, UY, UZ;
function setCam(px,py){ px=Math.max(-AW+350,Math.min(AW-350,px)); py=Math.max(-AH+150,Math.min(AH-250,py));
  var cx=px, cy=py+CY, cz=CZ, tx=px, ty=py-80, tz=0;
  var dx=tx-cx, dy=ty-cy, dz=tz-cz, l=Math.hypot(dy,dz); FY=dy/l; FZ=dz/l; UY=FZ; UZ=-FY; cam.x=cx; cam.y=cy; cam.z=cz;
}
function P(x,y,z){ var dx=x-cam.x, dy=y-cam.y, dz=z-cam.z; var zc=dy*FY+dz*FZ; var yc=dy*UY+dz*UZ; if(zc<30) return null; var s=F/zc; return {x:W/2+dx*s+G.sxo,y:H*0.5-yc*s+G.syo,s:s,d:zc}; }
G.sxo=0; G.syo=0;
function d2(a,b){ var dx=a.x-b.x,dy=a.y-b.y; return dx*dx+dy*dy; }
function startWave(){ G.toSpawn=6+G.wave*4; G.spT=0.8; G.msg='WAVE '+G.wave; G.msgT=2.2; G.z=[]; G.b=[]; G.bombs=Math.min(4,2+Math.floor(G.wave/3)); }
function start(){ G.wave=Math.max(1,A.lvl()); G.score=0; G.hp=5; G.inv=0; G.pl={x:0,y:0,a:-1.57}; G.pk=[]; G.fx=[]; G.stains=[]; G.state='play'; A.sfx('select'); startWave(); A.music(TUNE); }
function spawn(){
  var e=Math.floor(Math.random()*4), x,y;
  if(e===0){x=A.rand(-AW,AW);y=-AH;} else if(e===1){x=AW;y=A.rand(-AH,AH);} else if(e===2){x=A.rand(-AW,AW);y=AH;} else {x=-AW;y=A.rand(-AH,AH);}
  var r=Math.random(), k='n', hp=2, sp=95+G.wave*6, rad=24, col='#6aa84f', ht=88;
  if(G.wave>=2&&r<0.22){ k='r'; hp=1; sp=190+G.wave*8; rad=20; col='#c9a227'; ht=78; }
  else if(G.wave>=4&&r<0.34){ k='t'; hp=7+G.wave; sp=62+G.wave*3; rad=38; col='#7b4a8f'; ht=140; }
  G.z.push({x:x,y:y,hp:hp,mhp:hp,sp:Math.min(sp,300)*A.rand(0.9,1.1),r:rad,k:k,col:col,ht:ht,ph:Math.random()*6.28,a:0});
}
function hurt(){ if(G.inv>0) return; G.hp--; G.inv=1.2; G.shake=0.3; A.sfx('hit'); if(G.hp<=0){ G.state='over'; G.overT=0; A.stopMusic(); A.sfx('lose'); if(G.score>G.best) G.best=G.score; A.setBest(G.score); } }
function bomb(){ if(G.bombs<=0||G.state!=='play') return; G.bombs--; var p=G.pl; G.bombFx={x:p.x,y:p.y,t:0}; G.shake=0.4; A.sfx('explode'); for(var i=G.z.length-1;i>=0;i--){ if(d2(G.z[i],p)<380*380) kill(i,true); } }
function kill(i,q){ var z=G.z[i]; G.z.splice(i,1); G.score+=z.k==='t'?50:z.k==='r'?20:10;
  for(var k=0;k<9;k++) G.fx.push({x:z.x,y:z.y,z:40,vx:A.rand(-170,170),vy:A.rand(-170,170),vz:A.rand(120,300),t:0.7});
  G.stains.push({x:z.x,y:z.y,r:12+Math.random()*20}); if(G.stains.length>60) G.stains.shift();
  if(Math.random()<0.07) G.pk.push({x:z.x,y:z.y,k:Math.random()<0.7?'h':'b',t:12}); if(!q) A.sfx('pop'); }
A.onKey(function(k,d){ if(!d) return;
  if(G.state==='ready'){ if(k==='ok') start(); else if((k==='up'||k==='down')&&A.lvl()>1){ A.clearLvl(); start(); } return; }
  if(G.state==='over'){ if(k==='ok'&&G.overT>1) G.state='ready'; return; }
  if(G.state==='play'&&k==='ok') bomb(); });
function update(dt){
  G.t+=dt; if(G.state==='over') G.overT+=dt; if(G.state!=='play') return;
  var p=G.pl,h=A.held,dx=(h.right?1:0)-(h.left?1:0),dy=(h.down?1:0)-(h.up?1:0),sp=320;
  if(dx&&dy){dx*=0.7071;dy*=0.7071;}
  p.x=Math.max(-AW+30,Math.min(AW-30,p.x+dx*sp*dt)); p.y=Math.max(-AH+30,Math.min(AH-30,p.y+dy*sp*dt)); if(dx||dy) p.a=Math.atan2(dy,dx);
  if(G.inv>0) G.inv-=dt; if(G.shake>0) G.shake-=dt; if(G.msgT>0) G.msgT-=dt; if(G.bombFx){ G.bombFx.t+=dt; if(G.bombFx.t>0.5) G.bombFx=null; }
  if(G.toSpawn>0){ G.spT-=dt; if(G.spT<=0){ spawn(); G.toSpawn--; G.spT=Math.max(0.25,1.1-G.wave*0.06); } }
  var tgt=null,bd=1e12; for(var i=0;i<G.z.length;i++){ var d=d2(G.z[i],p); if(d<bd){bd=d;tgt=G.z[i];} }
  G.tgt=tgt&&bd<800*800?tgt:null; G.fireT-=dt;
  if(G.tgt&&G.fireT<=0){ G.fireT=0.22; var a=Math.atan2(G.tgt.y-p.y,G.tgt.x-p.x); p.a=a; G.b.push({x:p.x+Math.cos(a)*30,y:p.y+Math.sin(a)*30,vx:Math.cos(a)*1000,vy:Math.sin(a)*1000,t:0.9}); A.sfx('shoot'); }
  for(var i=G.b.length-1;i>=0;i--){ var b=G.b[i]; b.x+=b.vx*dt; b.y+=b.vy*dt; b.t-=dt; var gone=b.t<=0;
    for(var j=0;j<G.z.length&&!gone;j++){ var z=G.z[j],ex=z.x-b.x,ey=z.y-b.y; if(ex*ex+ey*ey<(z.r+8)*(z.r+8)){ z.hp--; z.hit=0.08; gone=true; var l=Math.hypot(b.vx,b.vy); z.x+=b.vx/l*8; z.y+=b.vy/l*8; if(z.hp<=0) kill(j); } }
    if(gone) G.b.splice(i,1); }
  for(var i=0;i<G.z.length;i++){ var z=G.z[i],ang=Math.atan2(p.y-z.y,p.x-z.x); z.ph+=dt*7; if(z.hit>0) z.hit-=dt; var wob=Math.sin(z.ph*0.5)*0.25; z.x+=Math.cos(ang+wob)*z.sp*dt; z.y+=Math.sin(ang+wob)*z.sp*dt; z.a=ang;
    for(var j=i+1;j<G.z.length;j++){ var o=G.z[j],ex=o.x-z.x,ey=o.y-z.y,dd=Math.hypot(ex,ey),mn=z.r+o.r-8; if(dd>0&&dd<mn){ var pu=(mn-dd)/2; z.x-=ex/dd*pu; z.y-=ey/dd*pu; o.x+=ex/dd*pu; o.y+=ey/dd*pu; } }
    if(d2(z,p)<(z.r+22)*(z.r+22)) hurt(); if(G.state!=='play') return; }
  for(var i=G.pk.length-1;i>=0;i--){ var k=G.pk[i]; k.t-=dt; if(d2(k,p)<45*45){ if(k.k==='h') G.hp=Math.min(5,G.hp+1); else G.bombs=Math.min(5,G.bombs+1); A.sfx('coin'); G.pk.splice(i,1); } else if(k.t<=0) G.pk.splice(i,1); }
  for(var i=G.fx.length-1;i>=0;i--){ var f=G.fx[i]; f.x+=f.vx*dt; f.y+=f.vy*dt; f.z+=f.vz*dt; f.vz-=700*dt; f.t-=dt; if(f.t<=0||f.z<0) G.fx.splice(i,1); }
  if(G.toSpawn<=0&&G.z.length===0){ G.wave++; G.score+=G.wave*10; A.sfx('win'); startWave(); G.hp=Math.min(5,G.hp+1); }
}
function shade(hex,m){ var n=parseInt(hex.slice(1),16),r=(n>>16)&255,gg=(n>>8)&255,b=n&255; return 'rgb('+Math.min(255,r*m|0)+','+Math.min(255,gg*m|0)+','+Math.min(255,b*m|0)+')'; }
function poly(pts,col){ for(var i=0;i<pts.length;i++) if(!pts[i]) return; g.beginPath(); g.moveTo(pts[0].x,pts[0].y); for(var i=1;i<pts.length;i++) g.lineTo(pts[i].x,pts[i].y); g.closePath(); g.fillStyle=col; g.fill(); }
function box(x,y,w,d,h,col){ // x,y center
  var x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;
  var b00=P(x0,y0,0),b10=P(x1,y0,0),b11=P(x1,y1,0),b01=P(x0,y1,0),t00=P(x0,y0,h),t10=P(x1,y0,h),t11=P(x1,y1,h),t01=P(x0,y1,h);
  poly([b01,b11,t11,t01],shade(col,0.75)); // front (faces camera, +y side)
  if(x1<cam.x) poly([b10,b11,t11,t10],shade(col,0.55)); else if(x0>cam.x) poly([b00,b01,t01,t00],shade(col,0.55));
  poly([t00,t10,t11,t01],shade(col,1.05));
}
var BC=['#546e7a','#6d4c41','#455a64','#5d4037','#37474f','#78909c','#4e342e','#607d8b'];
function ground(){
  var gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#10141c'); gr.addColorStop(1,'#1d222b'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  var a=P(-AW,-AH,0),b=P(AW,-AH,0),c=P(AW,AH,0),d=P(-AW,AH,0); poly([a,b,c,d],'#2f343d');
  // road lines and grid
  g.lineWidth=2;
  for(var x=-AW;x<=AW;x+=150){ var s=P(x,-AH,0),e=P(x,AH,0); if(s&&e){ g.strokeStyle='rgba(255,255,255,0.05)'; g.beginPath(); g.moveTo(s.x,s.y); g.lineTo(e.x,e.y); g.stroke(); } }
  for(var y=-AH;y<=AH;y+=150){ var s=P(-AW,y,0),e=P(AW,y,0); if(s&&e){ g.strokeStyle='rgba(255,255,255,0.05)'; g.beginPath(); g.moveTo(s.x,s.y); g.lineTo(e.x,e.y); g.stroke(); } }
  for(var x=-AW+40;x<AW-100;x+=170){ poly([P(x,-12,0),P(x+90,-12,0),P(x+90,12,0),P(x,12,0)],'#d8c84a'); }
  for(var i=0;i<G.stains.length;i++){ var s=G.stains[i],q=P(s.x,s.y,0); if(q){ g.fillStyle='rgba(90,10,10,0.4)'; g.beginPath(); g.ellipse(q.x,q.y,s.r*q.s,s.r*q.s*0.55,0,0,6.283); g.fill(); } }
}
function shadow(x,y,r){ var q=P(x,y,0); if(!q) return; g.fillStyle='rgba(0,0,0,0.38)'; g.beginPath(); g.ellipse(q.x,q.y,r*q.s*1.1,r*q.s*0.6,0,0,6.283); g.fill(); }
function limb(x1,y1,z1,x2,y2,z2,w,col){ var a=P(x1,y1,z1),b=P(x2,y2,z2); if(!a||!b) return; g.strokeStyle=col; g.lineWidth=Math.max(2,w*a.s); g.lineCap='round'; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke(); }
function person(o,isPl){
  var r=o.r||22, ht=o.ht||90, col=isPl?'#1e88e5':o.col; if(o.hit>0) col='#ffffff';
  shadow(o.x,o.y,r);
  var sw=isPl?0:Math.sin(o.ph)*14, ca=Math.cos(o.a),sa=Math.sin(o.a), px=-sa, py=ca;
  // legs
  limb(o.x+px*r*0.4,o.y+py*r*0.4,0,o.x+px*r*0.4+ca*sw,o.y+py*r*0.4+sa*sw,ht*0.45,r*0.5,shade(isPl?'#1e88e5':o.col,0.5));
  limb(o.x-px*r*0.4,o.y-py*r*0.4,0,o.x-px*r*0.4-ca*sw,o.y-py*r*0.4-sa*sw,ht*0.45,r*0.5,shade(isPl?'#1e88e5':o.col,0.5));
  // torso
  limb(o.x,o.y,ht*0.4,o.x,o.y,ht*0.78,r*1.5,col);
  // arms
  var al=isPl?26:34;
  limb(o.x+px*r*0.75,o.y+py*r*0.75,ht*0.7,o.x+px*r*0.75+ca*al,o.y+py*r*0.75+sa*al,ht*(isPl?0.62:0.7),r*0.42,isPl?'#ffcc80':col);
  limb(o.x-px*r*0.75,o.y-py*r*0.75,ht*0.7,o.x-px*r*0.75+ca*al,o.y-py*r*0.75+sa*al,ht*(isPl?0.62:0.7),r*0.42,isPl?'#ffcc80':col);
  if(isPl){ limb(o.x+ca*10,o.y+sa*10,ht*0.62,o.x+ca*52,o.y+sa*52,ht*0.62,6,'#263238'); }
  // head
  var hd=P(o.x,o.y,ht*0.92); if(hd){ g.fillStyle=isPl?'#ffcc80':(o.hit>0?'#fff':shade(o.col,1.15)); g.beginPath(); g.arc(hd.x,hd.y,r*0.62*hd.s,0,6.283); g.fill();
    if(!isPl){ var e1=P(o.x+ca*r*0.5-px*7,o.y+sa*r*0.5-py*7,ht*0.95),e2=P(o.x+ca*r*0.5+px*7,o.y+sa*r*0.5+py*7,ht*0.95); g.fillStyle='#e53935'; if(e1){g.beginPath();g.arc(e1.x,e1.y,Math.max(1.5,3.5*e1.s),0,6.283);g.fill();} if(e2){g.beginPath();g.arc(e2.x,e2.y,Math.max(1.5,3.5*e2.s),0,6.283);g.fill();} } }
  if(o.k==='t'){ var t=P(o.x,o.y,ht+30); if(t){ g.fillStyle='#000'; g.fillRect(t.x-26,t.y,52,7); g.fillStyle='#e53935'; g.fillRect(t.x-26,t.y,52*o.hp/o.mhp,7); } }
}
function drawScene(){
  var p=G.pl||{x:0,y:0}; setCam(p.x,p.y); G.sxo=G.shake>0?A.rand(-6,6):0; G.syo=G.shake>0?A.rand(-6,6):0;
  ground();
  // targets ring
  if(G.tgt){ var q=P(G.tgt.x,G.tgt.y,0); if(q){ g.strokeStyle='rgba(255,80,80,0.9)'; g.lineWidth=3; g.beginPath(); g.ellipse(q.x,q.y,(G.tgt.r+14)*q.s,(G.tgt.r+14)*q.s*0.55,0,0,6.283); g.stroke(); } }
  if(G.bombFx){ var bf=G.bombFx,r=bf.t/0.5*380,q=P(bf.x,bf.y,0); if(q){ g.globalAlpha=1-bf.t/0.5; g.strokeStyle='#ffb74d'; g.lineWidth=12; g.beginPath(); g.ellipse(q.x,q.y,r*q.s,r*q.s*0.55,0,0,6.283); g.stroke(); g.fillStyle='rgba(255,170,60,0.25)'; g.fill(); g.globalAlpha=1; } }
  // sortable items
  var items=[];
  for(var i=0;i<blds.length;i++){ var b=blds[i]; items.push({d:-(b.y),f:(function(b){return function(){ box(b.x,b.y,b.w,b.d,b.h,BC[((b.c%8)+8)%8]); };})(b)}); }
  for(var i=0;i<props.length;i++){ var c=props[i]; items.push({d:-c.y,f:(function(c){return function(){ shadow(c.x,c.y,50); box(c.x,c.y,110,60,34,c.c); box(c.x,c.y,60,50,22,'#8fb4c8'); };})(c)}); }
  for(var i=0;i<G.pk.length;i++){ var k=G.pk[i]; if(k.t<3&&Math.floor(k.t*6)%2) continue; items.push({d:-k.y,f:(function(k){return function(){ shadow(k.x,k.y,20); var q=P(k.x,k.y,26+Math.sin(G.t*4)*6); if(q){ g.fillStyle=k.k==='h'?'#e53935':'#ffb300'; g.beginPath(); g.arc(q.x,q.y,18*q.s,0,6.283); g.fill(); A.text(g,k.k==='h'?'+':'B',q.x,q.y+7*q.s*1.4,Math.max(12,24*q.s),'#fff','center'); } };})(k)}); }
  for(var i=0;i<G.z.length;i++) items.push({d:-G.z[i].y,f:(function(z){return function(){ person(z,false); };})(G.z[i])});
  if(G.pl&&G.state!=='over') items.push({d:-G.pl.y,f:function(){ if(!(G.inv>0&&Math.floor(G.t*14)%2)) person({x:G.pl.x,y:G.pl.y,a:G.pl.a,r:22,ht:92,ph:0,k:'p'},true); }});
  items.sort(function(a,b){return b.d-a.d;});
  // draw buildings/props sorted far first by y (depth)
  items.sort(function(a,b){ return a.d-b.d; });
  for(var i=0;i<items.length;i++) items[i].f();
  for(var i=0;i<G.b.length;i++){ var b=G.b[i],q=P(b.x,b.y,60); if(q){ g.fillStyle='#ffee58'; g.beginPath(); g.arc(q.x,q.y,Math.max(2,6*q.s),0,6.283); g.fill(); } }
  for(var i=0;i<G.fx.length;i++){ var f=G.fx[i],q=P(f.x,f.y,f.z); if(q){ g.globalAlpha=Math.max(0,f.t*1.5); g.fillStyle='#8b1a1a'; g.beginPath(); g.arc(q.x,q.y,Math.max(1.5,6*q.s),0,6.283); g.fill(); g.globalAlpha=1; } }
  var gr=g.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,W*0.65); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,0.5)'); g.fillStyle=gr; g.fillRect(0,0,W,H);
}
function hud(){
  for(var i=0;i<5;i++) A.circ(g,40+i*38,40,13,i<G.hp?'#e53935':'#4a2a2a');
  A.text(g,'BOMBS '+G.bombs+'   (OK)',40,90,26,'#ffcc80');
  A.text(g,'WAVE '+G.wave,W/2,48,40,'#fff','center');
  A.text(g,'SCORE '+G.score,W-40,46,34,'#fff','right'); A.text(g,'BEST '+Math.max(G.best,G.score),W-40,84,24,'#ffe08a','right');
  if(G.msgT>0&&G.state==='play'){ g.globalAlpha=Math.min(1,G.msgT); A.text(g,G.msg,W/2,H/2-180,64,'#ffeb3b','center'); g.globalAlpha=1; }
}
function draw(){
  if(G.state==='ready'){ G.pl=G.pl||{x:0,y:0,a:0}; drawScene(); g.fillStyle='rgba(5,8,20,0.65)'; g.fillRect(0,0,W,H);
    A.text(g,'ZOMBIE STREET 3D',W/2,230,84,'#9ccc65','center');
    A.text(g,'D-pad: move.  Auto-aim and auto-fire at the nearest zombie.',W/2,320,28,'#c8d4f5','center');
    A.text(g,'OK: drop a bomb (clears everything nearby).  Pick up + and B.',W/2,362,28,'#c8d4f5','center');
    A.text(g,'Best: '+G.best,W/2,420,32,'#ffe08a','center');
    if(A.lvl()>1){ A.text(g,'OK: continue at wave '+A.lvl(),W/2,490,34,'#fff','center'); A.text(g,'Up / Down: restart from wave 1',W/2,534,28,'#ffe08a','center'); } else A.text(g,'Press OK to start',W/2,490,36,'#fff','center');
    return; }
  drawScene(); hud();
  if(G.state==='over'){ g.fillStyle='rgba(30,0,0,0.7)'; g.fillRect(0,0,W,H); A.text(g,'YOU WERE EATEN',W/2,270,76,'#ef5350','center'); A.text(g,'Wave '+G.wave+'   Score '+G.score,W/2,350,40,'#fff','center'); A.text(g,G.score>=G.best&&G.score>0?'New best!':'Best '+G.best,W/2,400,30,'#ffe08a','center'); if(G.overT>1) A.text(g,'Press OK',W/2,470,34,'#fff','center'); }
}
A.run({update:update,draw:draw});
})();
