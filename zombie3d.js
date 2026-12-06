(function(){
var g=A.init(), W=A.W, H=A.H;
var TUNE={bpm:124,wave:'sawtooth',vol:0.035,notes:[[45,1],[0,1],[45,1],[48,1],[0,1],[45,1],[43,1],[0,1],[45,1],[0,1],[45,1],[48,1],[52,1],[50,1],[48,1],[0,1]],bass:[[33,2],[33,2],[36,2],[31,2],[33,2],[33,2],[36,2],[38,2]]};
var AW=1500, AH=1000; // arena half-size x,y
var F=900;
var G={state:'ready',wave:1,score:0,best:A.best(),hp:5,bombs:2,pl:null,z:[],b:[],fx:[],pk:[],toSpawn:0,spT:0,msg:'',msgT:0,inv:0,fireT:0,shake:0,bombFx:null,t:0,stains:[],corpses:[],hurtT:0,muzzle:0,sparks:[]};
window.__G=G;
A.lvlFn=function(){ return G.wave; }; A.lvlName='wave';
var seed=11; function rnd(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
var blds=[]; // buildings ring outside arena
for(var i=-8;i<=8;i++){ blds.push({x:i*190,y:-AH-170,w:150,d:130,h:70+rnd()*130,c:i}); blds.push({x:i*190,y:AH+170,w:150,d:130,h:70+rnd()*130,c:i+3}); }
for(var j=-4;j<=4;j++){ blds.push({x:-AW-170,y:j*210,w:130,d:150,h:70+rnd()*130,c:j}); blds.push({x:AW+170,y:j*210,w:130,d:150,h:70+rnd()*130,c:j+5}); }
var props=[]; for(var i=0;i<14;i++) props.push({x:(rnd()*2-1)*(AW-150),y:(rnd()*2-1)*(AH-150),a:rnd()*6.28,c:['#7b1fa2','#0277bd','#c62828','#455a64','#ef6c00'][i%5]});
var cam={x:0,y:0,sx:0,sy:0};
var CY=820, CZ=560;
var fy=-Math.sin(0.0)-0, FY, FZ, UY, UZ;
function setCam(px,py){ px=Math.max(-AW+350,Math.min(AW-350,px)); py=Math.max(-AH+150,Math.min(AH-250,py));
  var cx=px, cy=py+CY, cz=CZ, tx=px, ty=py-80, tz=0;
  var dx=tx-cx, dy=ty-cy, dz=tz-cz, l=Math.hypot(dy,dz); FY=dy/l; FZ=dz/l; UY=FZ; UZ=-FY; cam.x=cx; cam.y=cy; cam.z=cz;
}
function P(x,y,z){ var dx=x-cam.x, dy=y-cam.y, dz=z-cam.z; var zc=dy*FY+dz*FZ; var yc=dy*UY+dz*UZ; if(zc<30) return null; var s=F/zc; return {x:W/2+dx*s+G.sxo,y:H*0.5-yc*s+G.syo,s:s,d:zc}; }
G.sxo=0; G.syo=0;
function d2(a,b){ var dx=a.x-b.x,dy=a.y-b.y; return dx*dx+dy*dy; }
function startWave(){ G.toSpawn=6+G.wave*4; G.spT=0.8; G.msg='WAVE '+G.wave; G.msgT=2.2; G.z=[]; G.b=[]; G.bombs=Math.min(4,2+Math.floor(G.wave/3)); }
function start(){ G.wave=Math.max(1,A.lvl()); G.score=0; G.hp=5; G.inv=0; G.pl={x:0,y:0,a:-1.57}; G.pk=[]; G.fx=[]; G.stains=[]; G.corpses=[]; G.sparks=[]; G.state='play'; A.sfx('select'); startWave(); A.music(TUNE); }
function spawn(){
  var e=Math.floor(Math.random()*4), x,y;
  if(e===0){x=A.rand(-AW,AW);y=-AH;} else if(e===1){x=AW;y=A.rand(-AH,AH);} else if(e===2){x=A.rand(-AW,AW);y=AH;} else {x=-AW;y=A.rand(-AH,AH);}
  var r=Math.random(), k='n', hp=2, sp=95+G.wave*6, rad=24, col='#6aa84f', ht=88;
  if(G.wave>=2&&r<0.22){ k='r'; hp=1; sp=190+G.wave*8; rad=20; col='#c9a227'; ht=78; }
  else if(G.wave>=4&&r<0.34){ k='t'; hp=7+G.wave; sp=62+G.wave*3; rad=38; col='#7b4a8f'; ht=140; }
  G.z.push({x:x,y:y,hp:hp,mhp:hp,sp:Math.min(sp,300)*A.rand(0.9,1.1),r:rad,k:k,col:col,ht:ht,ph:Math.random()*6.28,a:0,sh:['#6aa84f','#5b8f45','#7cb061'][Math.floor(Math.random()*3)],pn:['#37474f','#4e342e','#263238','#3e2723'][Math.floor(Math.random()*4)]});
}
function hurt(){ if(G.inv>0) return; G.hurtT=0.45; G.hp--; G.inv=1.2; G.shake=0.3; A.sfx('hit'); if(G.hp<=0){ G.state='over'; G.overT=0; A.stopMusic(); A.sfx('lose'); if(G.score>G.best) G.best=G.score; A.setBest(G.score); } }
function bomb(){ if(G.bombs<=0||G.state!=='play') return; G.bombs--; var p=G.pl; G.bombFx={x:p.x,y:p.y,t:0}; G.shake=0.4; A.sfx('explode'); for(var i=G.z.length-1;i>=0;i--){ if(d2(G.z[i],p)<380*380) kill(i,true); } }
function kill(i,q){ var z=G.z[i]; G.z.splice(i,1); G.corpses.push({x:z.x,y:z.y,a:z.a,r:z.r,ht:z.ht,col:z.col,sh:z.sh,pn:z.pn,k:z.k,t:1.1,ph:0,hit:0}); if(G.corpses.length>14) G.corpses.shift(); G.score+=z.k==='t'?50:z.k==='r'?20:10;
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
  if(G.hurtT>0) G.hurtT-=dt; if(G.muzzle>0) G.muzzle-=dt; for(var ci=G.corpses.length-1;ci>=0;ci--){ G.corpses[ci].t-=dt; if(G.corpses[ci].t<=-1.5) G.corpses.splice(ci,1); } for(var si=G.sparks.length-1;si>=0;si--){ var sp2=G.sparks[si]; sp2.x+=sp2.vx*dt; sp2.y+=sp2.vy*dt; sp2.z+=sp2.vz*dt; sp2.vz-=500*dt; sp2.t-=dt; if(sp2.t<=0) G.sparks.splice(si,1); } if(G.inv>0) G.inv-=dt; if(G.shake>0) G.shake-=dt; if(G.msgT>0) G.msgT-=dt; if(G.bombFx){ G.bombFx.t+=dt; if(G.bombFx.t>0.5) G.bombFx=null; }
  if(G.toSpawn>0){ G.spT-=dt; if(G.spT<=0){ spawn(); G.toSpawn--; G.spT=Math.max(0.25,1.1-G.wave*0.06); } }
  var tgt=null,bd=1e12; for(var i=0;i<G.z.length;i++){ var d=d2(G.z[i],p); if(d<bd){bd=d;tgt=G.z[i];} }
  G.tgt=tgt&&bd<800*800?tgt:null; G.fireT-=dt;
  if(G.tgt&&G.fireT<=0){ G.fireT=0.22; G.muzzle=0.07; var a=Math.atan2(G.tgt.y-p.y,G.tgt.x-p.x); p.a=a; G.b.push({x:p.x+Math.cos(a)*30,y:p.y+Math.sin(a)*30,vx:Math.cos(a)*1000,vy:Math.sin(a)*1000,t:0.9}); A.sfx('shoot'); }
  for(var i=G.b.length-1;i>=0;i--){ var b=G.b[i]; b.x+=b.vx*dt; b.y+=b.vy*dt; b.t-=dt; var gone=b.t<=0;
    for(var j=0;j<G.z.length&&!gone;j++){ var z=G.z[j],ex=z.x-b.x,ey=z.y-b.y; if(ex*ex+ey*ey<(z.r+8)*(z.r+8)){ z.hp--; z.hit=0.08; gone=true; for(var q2=0;q2<4;q2++) G.sparks.push({x:b.x,y:b.y,z:55,vx:A.rand(-120,120),vy:A.rand(-120,120),vz:A.rand(60,200),t:0.3,c:'#ffd54f'}); var l=Math.hypot(b.vx,b.vy); z.x+=b.vx/l*8; z.y+=b.vy/l*8; if(z.hp<=0) kill(j); } }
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
function hash(a,b){ var h=(a*374761393+b*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967296; }
// windows per building (precomputed)
for(var bi=0;bi<blds.length;bi++){ var bb=blds[bi]; bb.win=[]; var cols=Math.max(2,Math.floor(bb.w/32)), rows=Math.max(2,Math.floor(bb.h/34)); for(var r=0;r<rows;r++) for(var c2=0;c2<cols;c2++) bb.win.push({u:(c2+0.5)/cols,v:(r+0.5)/rows,on:rnd()<0.45,col:rnd()<0.7?'#ffd98a':'#9fd8ff'}); bb.cols=cols; bb.rows=rows; }
function box(x,y,w,d,h,col,wins){
  var x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;
  var b00=P(x0,y0,0),b10=P(x1,y0,0),b11=P(x1,y1,0),b01=P(x0,y1,0),t00=P(x0,y0,h),t10=P(x1,y0,h),t11=P(x1,y1,h),t01=P(x0,y1,h);
  poly([b01,b11,t11,t01],shade(col,0.7));
  if(wins&&b01&&t11&&b11&&t01){ var cw=w/wins.cols*0.55, ch=h/wins.rows*0.5; for(var i=0;i<wins.win.length;i++){ var wd=wins.win[i]; var wx=x0+wd.u*w, wz=wd.v*h; var q1=P(wx-cw/2,y1,wz-ch/2),q2=P(wx+cw/2,y1,wz-ch/2),q3=P(wx+cw/2,y1,wz+ch/2),q4=P(wx-cw/2,y1,wz+ch/2); poly([q1,q2,q3,q4],wd.on?wd.col:'rgba(8,12,20,0.85)'); } }
  if(x1<cam.x) poly([b10,b11,t11,t10],shade(col,0.5)); else if(x0>cam.x) poly([b00,b01,t01,t00],shade(col,0.5));
  poly([t00,t10,t11,t01],shade(col,1.0));
}
var BC=['#546e7a','#6d4c41','#455a64','#5d4037','#37474f','#78909c','#4e342e','#607d8b'];
var sky=[]; for(var i=0;i<70;i++) sky.push({x:rnd()*W,y:rnd(),s:rnd()*1.6+0.4});
var skyline=[]; for(var i=0;i<46;i++) skyline.push({x:i*34+rnd()*10,w:20+rnd()*26,h:30+rnd()*95,c:rnd()});
var lamps=[]; for(var lx=-AW+250;lx<AW;lx+=500){ lamps.push({x:lx,y:-AH+55}); lamps.push({x:lx,y:AH-55}); }
function horizonY(){ var q=P(cam.x,cam.y-1e6,0); return q?q.y:H*0.2; }
function drawSky(hy){
  var gr=g.createLinearGradient(0,0,0,Math.max(40,hy)); gr.addColorStop(0,'#05081a'); gr.addColorStop(0.6,'#1b2447'); gr.addColorStop(1,'#4a3a5e'); g.fillStyle=gr; g.fillRect(0,0,W,Math.max(40,hy)+2);
  for(var i=0;i<sky.length;i++){ var st=sky[i]; if(st.y*hy>hy-30) continue; g.globalAlpha=0.4+0.4*Math.sin(G.t*2+i); g.fillStyle='#fff'; g.fillRect(st.x,st.y*hy*0.9,st.s,st.s); } g.globalAlpha=1;
  var mx=W*0.8-cam.x*0.03, my=Math.max(40,hy*0.35); var mg=g.createRadialGradient(mx,my,10,mx,my,110); mg.addColorStop(0,'rgba(255,250,220,0.55)'); mg.addColorStop(1,'rgba(255,250,220,0)'); g.fillStyle=mg; g.fillRect(mx-120,my-120,240,240); g.fillStyle='#f4efd0'; g.beginPath(); g.arc(mx,my,30,0,6.283); g.fill(); g.fillStyle='rgba(180,170,140,0.5)'; g.beginPath(); g.arc(mx-8,my-5,7,0,6.283); g.arc(mx+9,my+8,5,0,6.283); g.fill();
  var off=-cam.x*0.04; for(var i=0;i<skyline.length;i++){ var b=skyline[i]; var bx=((b.x+off)%(46*34)+46*34)%(46*34)-60; g.fillStyle=b.c<0.5?'#0c1226':'#10172e'; g.fillRect(bx,hy-b.h,b.w,b.h+2); if(b.c>0.55){ g.fillStyle='rgba(255,210,120,0.6)'; for(var k=0;k<3;k++) g.fillRect(bx+4+k*8,hy-b.h+10+((i*7+k*13)%40),3,4); } }
  var fg=g.createLinearGradient(0,hy-60,0,hy+30); fg.addColorStop(0,'rgba(70,60,95,0)'); fg.addColorStop(0.7,'rgba(70,60,95,0.45)'); fg.addColorStop(1,'rgba(70,60,95,0)'); g.fillStyle=fg; g.fillRect(0,hy-60,W,90);
}
function ground(hy){
  g.fillStyle='#14171e'; g.fillRect(0,Math.max(0,hy),W,H);
  // sidewalk ring
  poly([P(-AW-60,-AH-60,0),P(AW+60,-AH-60,0),P(AW+60,AH+60,0),P(-AW-60,AH+60,0)],'#3a3f49');
  // asphalt tiles with variation
  var T=150, i0=0;
  for(var x=-AW;x<AW;x+=T){ for(var y=-AH;y<AH;y+=T){ var h=hash(x/T+20,y/T+20); var q=[P(x,y,0),P(x+T,y,0),P(x+T,y+T,0),P(x,y+T,0)]; var v=34+h*14|0; poly(q,'rgb('+v+','+(v+3)+','+(v+9)+')'); if(h>0.82&&q[0]&&q[2]){ g.strokeStyle='rgba(0,0,0,0.35)'; g.lineWidth=1.5; g.beginPath(); g.moveTo(q[0].x+(q[1].x-q[0].x)*0.2,q[0].y+(q[3].y-q[0].y)*0.3); g.lineTo(q[0].x+(q[1].x-q[0].x)*0.55,q[0].y+(q[3].y-q[0].y)*0.6); g.lineTo(q[0].x+(q[1].x-q[0].x)*0.8,q[0].y+(q[3].y-q[0].y)*0.55); g.stroke(); } } }
  // lane dashes + edge lines
  for(var x=-AW+40;x<AW-100;x+=170) poly([P(x,-10,0),P(x+90,-10,0),P(x+90,10,0),P(x,10,0)],'rgba(222,205,90,0.85)');
  poly([P(-AW,-AH+6,0),P(AW,-AH+6,0),P(AW,-AH+16,0),P(-AW,-AH+16,0)],'rgba(255,255,255,0.35)');
  poly([P(-AW,AH-16,0),P(AW,AH-16,0),P(AW,AH-6,0),P(-AW,AH-6,0)],'rgba(255,255,255,0.35)');
  for(var i=0;i<G.stains.length;i++){ var s=G.stains[i],q=P(s.x,s.y,0); if(q){ g.fillStyle='rgba(95,8,8,0.5)'; g.beginPath(); g.ellipse(q.x,q.y,s.r*q.s,s.r*q.s*0.55,0,0,6.283); g.fill(); g.fillStyle='rgba(130,12,12,0.35)'; g.beginPath(); g.ellipse(q.x-s.r*0.2*q.s,q.y,s.r*0.5*q.s,s.r*0.28*q.s,0,0,6.283); g.fill(); } }
}
function shadow(x,y,r){ var q=P(x,y,0); if(!q) return; g.fillStyle='rgba(0,0,0,0.42)'; g.beginPath(); g.ellipse(q.x+r*q.s*0.3,q.y,r*q.s*1.15,r*q.s*0.6,0,0,6.283); g.fill(); }
function limb(x1,y1,z1,x2,y2,z2,w,col){ var a=P(x1,y1,z1),b=P(x2,y2,z2); if(!a||!b) return; g.strokeStyle=col; g.lineWidth=Math.max(2,w*a.s); g.lineCap='round'; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke(); }
function person(o,isPl){
  var r=o.r||22, ht=o.ht||90; var flash=o.hit>0;
  var shirt=flash?'#ffffff':(isPl?'#1e88e5':(o.sh||o.col)), pants=flash?'#ffffff':(isPl?'#263a5e':(o.pn||'#37474f')), skin=flash?'#ffffff':(isPl?'#ffcc80':shade(o.sh||o.col,1.2));
  shadow(o.x,o.y,r);
  var ca=Math.cos(o.a),sa=Math.sin(o.a),px=-sa,py=ca, sw=isPl?(o.mv?Math.sin(G.t*14)*16:0):Math.sin(o.ph)*16, bob=isPl?(o.mv?Math.abs(Math.sin(G.t*14))*4:0):Math.abs(Math.sin(o.ph))*5, lean=isPl?0:10;
  var hx=o.x+ca*lean*0.5, hy2=o.y+sa*lean*0.5;
  // legs: hip -> knee -> foot, alternate
  for(var sd=-1;sd<=1;sd+=2){ var ph=sd*sw, hxp=o.x+px*sd*r*0.38, hyp=o.y+py*sd*r*0.38; var kx=hxp+ca*ph*0.5, ky=hyp+sa*ph*0.5, lift=Math.max(0,ph)*0.5; limb(hxp,hyp,ht*0.5+bob,kx,ky,ht*0.26+lift,r*0.5,pants); limb(kx,ky,ht*0.26+lift,hxp+ca*ph,hyp+sa*ph,lift*0.6,r*0.46,pants); limb(hxp+ca*ph,hyp+sa*ph,2,hxp+ca*(ph+10),hyp+sa*(ph+10),2,r*0.5,'#111'); }
  // torso (tapered via two strokes)
  limb(o.x,o.y,ht*0.46+bob,hx,hy2,ht*0.8+bob,r*1.55,shirt); limb(o.x,o.y,ht*0.46+bob,o.x,o.y,ht*0.56+bob,r*1.6,shade(isPl?'#1e88e5':(o.sh||o.col),0.7));
  if(!isPl&&!flash){ limb(hx+px*r*0.3,hy2+py*r*0.3,ht*0.7+bob,hx+px*r*0.3,hy2+py*r*0.3,ht*0.74+bob,r*0.5,'#7a1111'); }
  if(isPl&&!flash){ limb(o.x,o.y,ht*0.62+bob,o.x,o.y,ht*0.66+bob,r*1.6,'#0d47a1'); }
  // arms: zombies reach out, swing; player holds gun
  for(var sd=-1;sd<=1;sd+=2){ var shx=hx+px*sd*r*0.8, shy=hy2+py*sd*r*0.8, shz=ht*0.76+bob; var reach=isPl?30:(36+Math.sin(o.ph+sd)*6);
    var ex2=shx+ca*reach*0.55, ey2=shy+sa*reach*0.55, ez=shz-(isPl?10:2); var hx2=shx+ca*reach, hy3=shy+sa*reach, hz=shz-(isPl?20:(6+Math.sin(o.ph+sd)*6));
    limb(shx,shy,shz,ex2,ey2,ez,r*0.42,shirt); limb(ex2,ey2,ez,hx2,hy3,hz,r*0.36,skin); }
  if(isPl){ var gx=hx+ca*18,gy=hy2+sa*18; limb(gx,gy,ht*0.6+bob,gx+ca*40,gy+sa*40,ht*0.6+bob,8,'#1c1f24'); limb(gx+ca*30,gy+sa*30,ht*0.63+bob,gx+ca*44,gy+sa*44,ht*0.63+bob,4,'#4a4f57'); }
  // head
  var hd=P(hx,hy2,ht*0.93+bob); if(hd){ var hr=r*0.62*hd.s; g.fillStyle=skin; g.beginPath(); g.arc(hd.x,hd.y,hr,0,6.283); g.fill();
    if(isPl&&!flash){ g.fillStyle='#4e342e'; g.beginPath(); g.arc(hd.x,hd.y-hr*0.2,hr*1.02,3.4,6.0); g.fill(); g.fillStyle='#1565c0'; g.fillRect(hd.x-hr,hd.y-hr*0.55,hr*2,hr*0.35); }
    if(!isPl&&!flash){ g.fillStyle='rgba(20,30,10,0.55)'; g.beginPath(); g.arc(hd.x,hd.y-hr*0.15,hr,3.5,5.9); g.fill(); g.fillStyle='#2a0505'; g.beginPath(); g.ellipse(hd.x+ca*hr*0.3,hd.y+hr*0.35,hr*0.38,hr*0.22,0,0,6.283); g.fill();
      var e1=P(hx+ca*r*0.5-px*8,hy2+sa*r*0.5-py*8,ht*0.96+bob),e2=P(hx+ca*r*0.5+px*8,hy2+sa*r*0.5+py*8,ht*0.96+bob); g.fillStyle='#ff3b30'; if(e1){g.beginPath();g.arc(e1.x,e1.y,Math.max(1.8,4*e1.s),0,6.283);g.fill();} if(e2){g.beginPath();g.arc(e2.x,e2.y,Math.max(1.8,4*e2.s),0,6.283);g.fill();} } }
  if(o.k==='t'&&!flash){ for(var sp=-1;sp<=1;sp++){ limb(hx+px*sp*r*0.5,hy2+py*sp*r*0.5,ht*0.82,hx+px*sp*r*0.5,hy2+py*sp*r*0.5,ht*1.02,5,'#c9c0a0'); } var t=P(o.x,o.y,ht+38); if(t){ g.fillStyle='#000'; g.fillRect(t.x-28,t.y,56,8); g.fillStyle='#e53935'; g.fillRect(t.x-28,t.y,56*o.hp/o.mhp,8); } }
}
function corpse(c){ var fade=Math.min(1,(c.t+1.5)/1.5); g.globalAlpha=fade; shadow(c.x,c.y,c.r*1.3); var d=c.a+1.57, dx=Math.cos(d),dy=Math.sin(d); var fall=Math.min(1,(1.1-Math.max(0,c.t))/0.25);
  var bz=Math.max(8,(1-fall)*c.ht*0.5+8); limb(c.x-dx*c.ht*0.35*fall,c.y-dy*c.ht*0.35*fall,bz,c.x+dx*c.ht*0.35*fall,c.y+dy*c.ht*0.35*fall,bz,c.r*1.4,c.sh||c.col); limb(c.x-dx*c.ht*0.5*fall,c.y-dy*c.ht*0.5*fall,bz,c.x-dx*c.ht*0.9*fall,c.y-dy*c.ht*0.9*fall,bz,c.r*0.5,c.pn||'#333'); var hd=P(c.x+dx*c.ht*0.5*fall,c.y+dy*c.ht*0.5*fall,bz+2); if(hd){ g.fillStyle=shade(c.sh||c.col,1.2); g.beginPath(); g.arc(hd.x,hd.y,c.r*0.6*hd.s,0,6.283); g.fill(); } g.globalAlpha=1; }
function drawScene(){
  var p=G.pl||{x:0,y:0}; p.mv=!!(A.held.up||A.held.down||A.held.left||A.held.right); setCam(p.x,p.y); G.sxo=G.shake>0?A.rand(-6,6):0; G.syo=G.shake>0?A.rand(-6,6):0;
  var hy=horizonY(); drawSky(hy); ground(hy);
  if(G.tgt){ var q=P(G.tgt.x,G.tgt.y,0); if(q){ g.strokeStyle='rgba(255,70,60,0.95)'; g.lineWidth=3; g.beginPath(); g.ellipse(q.x,q.y,(G.tgt.r+14)*q.s,(G.tgt.r+14)*q.s*0.55,0,0,6.283); g.stroke(); } }
  var items=[];
  for(var i=0;i<blds.length;i++){ var b=blds[i]; if(b.y>AH-50||b.y>p.y+300) continue; items.push({d:-(b.y),f:(function(b){return function(){ box(b.x,b.y,b.w,b.d,b.h,BC[((b.c%8)+8)%8],b); };})(b)}); }
  for(var i=0;i<props.length;i++){ var c=props[i]; items.push({d:-c.y,f:(function(c){return function(){ shadow(c.x,c.y,55); box(c.x,c.y,110,58,26,c.c); box(c.x-6,c.y,58,50,20,'#9cc2d8'); var w1=P(c.x+48,c.y-18,12),w2=P(c.x+48,c.y+18,12); g.fillStyle='#ffe9a8'; if(w1){g.beginPath();g.arc(w1.x,w1.y,4*w1.s,0,6.283);g.fill();} if(w2){g.beginPath();g.arc(w2.x,w2.y,4*w2.s,0,6.283);g.fill();} };})(c)}); }
  for(var i=0;i<lamps.length;i++){ var l=lamps[i]; items.push({d:-l.y,f:(function(l){return function(){ limb(l.x,l.y,0,l.x,l.y,230,8,'#2b2f36'); limb(l.x,l.y,230,l.x,l.y+36,236,6,'#2b2f36'); var q=P(l.x,l.y+36,232); if(q){ g.fillStyle='#fff6c8'; g.beginPath(); g.arc(q.x,q.y,5*q.s,0,6.283); g.fill(); } };})(l)}); }
  for(var i=0;i<G.corpses.length;i++) items.push({d:-G.corpses[i].y+0.5,f:(function(c){return function(){ corpse(c); };})(G.corpses[i])});
  for(var i=0;i<G.pk.length;i++){ var k=G.pk[i]; if(k.t<3&&Math.floor(k.t*6)%2) continue; items.push({d:-k.y,f:(function(k){return function(){ shadow(k.x,k.y,20); var q=P(k.x,k.y,28+Math.sin(G.t*4)*6); if(q){ var gl=g.createRadialGradient(q.x,q.y,2,q.x,q.y,34*q.s); gl.addColorStop(0,k.k==='h'?'rgba(255,80,80,0.6)':'rgba(255,190,40,0.6)'); gl.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gl; g.fillRect(q.x-40*q.s,q.y-40*q.s,80*q.s,80*q.s); g.fillStyle=k.k==='h'?'#e53935':'#ffb300'; g.beginPath(); g.arc(q.x,q.y,18*q.s,0,6.283); g.fill(); A.text(g,k.k==='h'?'+':'B',q.x,q.y+10*q.s,Math.max(12,24*q.s),'#fff','center'); } };})(k)}); }
  for(var i=0;i<G.z.length;i++) items.push({d:-G.z[i].y,f:(function(z){return function(){ person(z,false); };})(G.z[i])});
  if(G.pl&&G.state!=='over') items.push({d:-G.pl.y,f:function(){ if(!(G.inv>0&&Math.floor(G.t*14)%2)) person({x:G.pl.x,y:G.pl.y,a:G.pl.a,r:22,ht:92,ph:0,k:'p',mv:G.pl.mv},true); }});
  items.sort(function(a,b){ return a.d-b.d; });
  for(var i=0;i<items.length;i++) items[i].f();
  // bullets with trails
  for(var i=0;i<G.b.length;i++){ var b=G.b[i],q=P(b.x,b.y,60),q2=P(b.x-b.vx*0.03,b.y-b.vy*0.03,60); if(q&&q2){ g.strokeStyle='rgba(255,230,120,0.8)'; g.lineWidth=Math.max(2,5*q.s); g.lineCap='round'; g.beginPath(); g.moveTo(q2.x,q2.y); g.lineTo(q.x,q.y); g.stroke(); g.fillStyle='#fff'; g.beginPath(); g.arc(q.x,q.y,Math.max(2,4*q.s),0,6.283); g.fill(); } }
  for(var i=0;i<G.fx.length;i++){ var f=G.fx[i],q=P(f.x,f.y,f.z); if(q){ g.globalAlpha=Math.max(0,f.t*1.5); g.fillStyle='#a01515'; g.beginPath(); g.arc(q.x,q.y,Math.max(1.5,7*q.s),0,6.283); g.fill(); g.globalAlpha=1; } }
  // light pass (additive glows)
  g.globalCompositeOperation='lighter';
  for(var i=0;i<lamps.length;i++){ var l=lamps[i],q=P(l.x,l.y+36,0),qt=P(l.x,l.y+36,232); if(q){ var rr=260*q.s; var gl=g.createRadialGradient(q.x,q.y,5,q.x,q.y,rr); gl.addColorStop(0,'rgba(255,225,150,0.30)'); gl.addColorStop(1,'rgba(255,225,150,0)'); g.fillStyle=gl; g.save(); g.translate(q.x,q.y); g.scale(1,0.5); g.translate(-q.x,-q.y); g.fillRect(q.x-rr,q.y-rr,rr*2,rr*2); g.restore(); } if(qt){ var gl2=g.createRadialGradient(qt.x,qt.y,1,qt.x,qt.y,40*qt.s); gl2.addColorStop(0,'rgba(255,240,190,0.7)'); gl2.addColorStop(1,'rgba(255,240,190,0)'); g.fillStyle=gl2; g.fillRect(qt.x-40*qt.s,qt.y-40*qt.s,80*qt.s,80*qt.s); } }
  if(G.pl){ var pq=P(G.pl.x,G.pl.y,0); if(pq){ var fr=420*pq.s; var fl=g.createRadialGradient(pq.x,pq.y,10,pq.x,pq.y,fr); fl.addColorStop(0,'rgba(140,170,255,0.20)'); fl.addColorStop(1,'rgba(140,170,255,0)'); g.fillStyle=fl; g.save(); g.translate(pq.x,pq.y); g.scale(1,0.55); g.translate(-pq.x,-pq.y); g.fillRect(pq.x-fr,pq.y-fr,fr*2,fr*2); g.restore();
    if(G.muzzle>0){ var mq=P(G.pl.x+Math.cos(G.pl.a)*95,G.pl.y+Math.sin(G.pl.a)*95,60); if(mq){ var mr=70*mq.s; var mg=g.createRadialGradient(mq.x,mq.y,2,mq.x,mq.y,mr); mg.addColorStop(0,'rgba(255,240,160,0.95)'); mg.addColorStop(1,'rgba(255,140,40,0)'); g.fillStyle=mg; g.fillRect(mq.x-mr,mq.y-mr,mr*2,mr*2); } } } }
  for(var i=0;i<G.sparks.length;i++){ var sp=G.sparks[i],q=P(sp.x,sp.y,sp.z); if(q){ g.fillStyle=sp.c; g.globalAlpha=sp.t*3; g.beginPath(); g.arc(q.x,q.y,Math.max(1.5,3*q.s),0,6.283); g.fill(); g.globalAlpha=1; } }
  if(G.bombFx){ var bf=G.bombFx,r=bf.t/0.5*380,q=P(bf.x,bf.y,0); if(q){ var al=1-bf.t/0.5; g.globalAlpha=al; g.strokeStyle='#ffb74d'; g.lineWidth=14; g.beginPath(); g.ellipse(q.x,q.y,r*q.s,r*q.s*0.55,0,0,6.283); g.stroke(); var bg=g.createRadialGradient(q.x,q.y,5,q.x,q.y,Math.max(10,r*q.s)); bg.addColorStop(0,'rgba(255,200,90,0.5)'); bg.addColorStop(1,'rgba(255,120,30,0)'); g.fillStyle=bg; g.save(); g.translate(q.x,q.y); g.scale(1,0.55); g.translate(-q.x,-q.y); g.fillRect(q.x-r*q.s,q.y-r*q.s,r*q.s*2,r*q.s*2); g.restore(); g.globalAlpha=1; } }
  g.globalCompositeOperation='source-over';
  // fog + vignette, centered on screen, plus hurt flash
  var vg=g.createRadialGradient(W/2,H*0.55,H*0.4,W/2,H*0.55,W*0.68); vg.addColorStop(0,'rgba(0,0,10,0)'); vg.addColorStop(1,'rgba(0,0,12,0.62)'); g.fillStyle=vg; g.fillRect(0,0,W,H);
  if(G.hurtT>0){ var hv=g.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,W*0.6); hv.addColorStop(0,'rgba(200,0,0,0)'); hv.addColorStop(1,'rgba(200,0,0,'+Math.min(0.7,G.hurtT*1.8)+')'); g.fillStyle=hv; g.fillRect(0,0,W,H); }
  if(G.hp<=1&&G.state==='play'){ g.fillStyle='rgba(160,0,0,'+(0.12+0.08*Math.sin(G.t*6))+')'; g.fillRect(0,0,W,H); }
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
