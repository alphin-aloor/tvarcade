(function(){
var g=A.init(), W=A.W, H=A.H;
var P=320, RW=100, NEAR=12, F=640, CZ=46, CD=135, HY=292, DRAW=1150;
var SKY=[150,192,228];
var TUNE={bpm:138,wave:'square',vol:0.03,notes:[[57,1],[0,1],[60,1],[57,1],[64,2],[62,1],[60,1],[57,1],[0,1],[60,1],[57,1],[55,2],[57,1],[0,1]],bass:[[33,1],[33,1],[40,1],[33,1],[36,1],[36,1],[43,1],[36,1]]};
var G={state:'ready',t:0,level:1,cp:0,score:0,best:A.best(),time:45,msg:'',msgT:0,shake:0,nitro:100,hitT:0,overT:0,pl:null,cpt:null,traffic:[],eT:0,honkT:0,camA:0,cpDist:0};
window.__G=G;
A.lvlFn=function(){ return G.level; }; A.lvlName='level';
function hs(i,j,k){ var n=(i*374761393+j*668265263+k*1274126177)|0; n=(n^(n>>>13))*1274126177|0; n=n^(n>>>16); return ((n>>>0)%100000)/100000; }
var PAL=[[176,120,98],[120,140,170],[196,184,150],[150,150,160],[110,130,120],[190,140,120],[140,110,150],[200,200,205]];
var blocks={};
function block(i,j){
  var k=i+','+j; if(blocks[k]) return blocks[k];
  var x0=i*P+RW/2, y0=j*P+RW/2, S=P-RW, ins=10, b={x0:x0,y0:y0,park:false,bl:[],trees:[]}, ty=hs(i,j,1);
  var col=PAL[Math.floor(hs(i,j,2)*PAL.length)];
  function add(ax,ay,bx,by,hh,c){ b.bl.push({x0:ax,y0:ay,x1:bx,y1:by,h:hh,col:c}); }
  if(i===0&&j===0) ty=0.9;
  if(ty<0.12){ b.park=true; for(var t=0;t<6;t++) b.trees.push({x:x0+25+hs(i,j,10+t)*(S-50),y:y0+25+hs(i,j,20+t)*(S-50)}); }
  else if(ty<0.4){ add(x0+ins,y0+ins,x0+S-ins,y0+S-ins,50+hs(i,j,3)*190,col); }
  else if(ty<0.7){ var m=x0+S/2; add(x0+ins,y0+ins,m-6,y0+S-ins,35+hs(i,j,3)*160,col); add(m+6,y0+ins,x0+S-ins,y0+S-ins,35+hs(i,j,4)*160,PAL[Math.floor(hs(i,j,5)*PAL.length)]); }
  else if(ty<0.95){ var mx=x0+S/2,my=y0+S/2; var q=[[x0+ins,y0+ins,mx-6,my-6],[mx+6,y0+ins,x0+S-ins,my-6],[x0+ins,my+6,mx-6,y0+S-ins],[mx+6,my+6,x0+S-ins,y0+S-ins]];
    for(var n=0;n<4;n++) add(q[n][0],q[n][1],q[n][2],q[n][3],25+hs(i,j,6+n)*120,PAL[Math.floor(hs(i,j,30+n)*PAL.length)]); }
  else { b.park=true; }
  blocks[k]=b; return b;
}
// ---------- projection ----------
var cam={x:0,y:0,a:0,fx:1,fy:0,rx:0,ry:-1,cz:CZ,hy:HY};
function setCam(){ cam.fx=Math.cos(cam.a); cam.fy=Math.sin(cam.a); cam.rx=cam.fy; cam.ry=-cam.fx; }
function fogc(c,f,sh){ var t=(f-250)/1000; t=t<0?0:t>1?1:t; t=t*t; var u=1-t; return 'rgb('+((c[0]*sh*u+SKY[0]*t)|0)+','+((c[1]*sh*u+SKY[1]*t)|0)+','+((c[2]*sh*u+SKY[2]*t)|0)+')'; }
var tmp=[];
// pts: array of [x,y,z]; fill style
function poly(pts,fs){
  var n=pts.length, cp=[], i, p, q, a, b;
  for(i=0;i<n;i++){ p=pts[i]; var dx=p[0]-cam.x, dy=p[1]-cam.y; cp.push([dx*cam.rx+dy*cam.ry, dx*cam.fx+dy*cam.fy, p[2]-cam.cz]); }
  var out=[];
  for(i=0;i<n;i++){ a=cp[i]; b=cp[(i+1)%n]; var ain=a[1]>=NEAR, bin=b[1]>=NEAR;
    if(ain) out.push(a);
    if(ain!==bin){ var t=(NEAR-a[1])/(b[1]-a[1]); out.push([a[0]+(b[0]-a[0])*t,NEAR,a[2]+(b[2]-a[2])*t]); } }
  if(out.length<3) return;
  var minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9, sc=[];
  for(i=0;i<out.length;i++){ p=out[i]; var s=F/p[1], sx=W/2+p[0]*s, sy=cam.hy-p[2]*s; sc.push(sx,sy); if(sx<minx)minx=sx; if(sx>maxx)maxx=sx; if(sy<miny)miny=sy; if(sy>maxy)maxy=sy; }
  if(maxx<0||minx>W||maxy<0||miny>H) return;
  if((maxx-minx)<0.6&&(maxy-miny)<0.6) return;
  g.fillStyle=fs; g.beginPath(); g.moveTo(sc[0],sc[1]); for(i=2;i<sc.length;i+=2) g.lineTo(sc[i],sc[i+1]); g.closePath(); g.fill();
}
function depth(x,y){ var dx=x-cam.x, dy=y-cam.y; return dx*cam.fx+dy*cam.fy; }
// prism from corners (ccw) z0..z1
function prism(cs,z0,z1,col,o){
  o=o||{}; var n=cs.length, mx=0,my=0,i;
  for(i=0;i<n;i++){ mx+=cs[i][0]; my+=cs[i][1]; } mx/=n; my/=n;
  var f=depth(mx,my); if(f<-40) { var far=false; }
  for(i=0;i<n;i++){ var a=cs[i], b=cs[(i+1)%n], ex=b[0]-a[0], ey=b[1]-a[1], l=Math.sqrt(ex*ex+ey*ey)||1, nx=ey/l, ny=-ex/l;
    var cx=(a[0]+b[0])/2, cy=(a[1]+b[1])/2;
    if(nx*(cam.x-cx)+ny*(cam.y-cy)<=0) continue;
    var sh=0.55+0.45*(nx*0.6+ny*0.35+0.4); if(sh>1.05) sh=1.05; if(sh<0.45) sh=0.45;
    var wc=o.sideCol&&o.sideCol[i]?o.sideCol[i]:col, fd=depth(cx,cy);
    poly([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],fogc(wc,fd,sh));
    if(o.win&&fd<480&&fd>-20&&(z1-z0)>50){
      var segs=Math.max(1,Math.floor(l/22)), fl=Math.floor((z1-z0)/16);
      for(var fi=1;fi<fl;fi++){ var zz=z0+fi*16; for(var s=0;s<segs;s++){
        var u0=(s+0.22)/segs,u1=(s+0.78)/segs; var lit=hs(Math.floor(a[0])+s,Math.floor(a[1])+fi,i)>0.45;
        var wcol=lit?[255,236,150]:[70,95,125];
        poly([[a[0]+ex*u0,a[1]+ey*u0,zz+3],[a[0]+ex*u1,a[1]+ey*u1,zz+3],[a[0]+ex*u1,a[1]+ey*u1,zz+11],[a[0]+ex*u0,a[1]+ey*u0,zz+11]],fogc(wcol,fd,lit?1:sh)); } }
    }
  }
  if(cam.cz>z1){ poly(cs.map(function(c){ return [c[0],c[1],z1]; }),fogc(o.roof||col,f,1.1)); }
}
function box(x0,y0,x1,y1,z0,z1,col,o){ prism([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z1,col,o); }
function obox(x,y,a,hl,hw,z0,z1,col,o){ var c=Math.cos(a), s=Math.sin(a);
  function pt(l,w){ return [x+c*l-s*w, y+s*l+c*w]; }
  prism([pt(hl,-hw),pt(hl,hw),pt(-hl,hw),pt(-hl,-hw)],z0,z1,col,o); }
// ---------- cars ----------
function drawCar(x,y,a,col,player,brk){
  obox(x,y,a,12,6.5,1,6.5,col,{roof:col});
  var c=Math.cos(a),s=Math.sin(a);
  obox(x-c*1.5,y-s*1.5,a,6.5,5.4,6.5,11.5,[40,52,70],{roof:col});
  if(brk) obox(x-c*11.5,y-s*11.5,a,0.8,5.5,2,4.5,[255,40,30],{});
  else obox(x-c*11.5,y-s*11.5,a,0.8,5.5,2,4.5,[150,20,20],{});
  obox(x+c*11.6,y+s*11.6,a,0.6,5.2,2,4,[255,244,190],{});
}
var CARCOL=[[200,40,40],[40,110,200],[235,200,40],[240,240,240],[60,160,90],[230,120,30],[110,60,160],[30,30,36]];
function laneT(dir){ return dir===0?-RW/4:dir===1?RW/4:dir===2?RW/4:-RW/4; }
function spawnTraffic(c,near){
  var p=G.pl, ang=Math.random()*6.28, d=near?A.rand(350,800):A.rand(600,1000);
  var x=p.x+Math.cos(ang)*d, y=p.y+Math.sin(ang)*d, dir=Math.floor(Math.random()*4);
  if(dir%2===0){ c.rl=Math.round(y/P)*P; c.x=x; c.lat=laneT(dir); c.y=c.rl+c.lat; }
  else { c.rl=Math.round(x/P)*P; c.y=y; c.lat=laneT(dir); c.x=c.rl+c.lat; }
  c.dir=dir; c.ang=dir*Math.PI/2; c.vmax=A.rand(70,125)+G.level*4; c.sp=c.vmax; c.col=CARCOL[Math.floor(Math.random()*CARCOL.length)]; c.stun=0; c.blk=0; c.ghost=0; c.brk=false;
}
function updTraffic(dt){
  var p=G.pl, T=G.traffic, i, j, c;
  for(i=0;i<T.length;i++){ c=T[i];
    var dxp=c.x-p.x, dyp=c.y-p.y; if(dxp*dxp+dyp*dyp>1250*1250){ spawnTraffic(c,false); continue; }
    var fx=Math.cos(c.dir*Math.PI/2), fy=Math.sin(c.dir*Math.PI/2), blocked=false;
    if(c.ghost>0) c.ghost-=dt;
    else { for(j=-1;j<T.length;j++){ var o=j<0?{x:p.x,y:p.y}:T[j]; if(o===c) continue; var ox=o.x-c.x, oy=o.y-c.y, f=ox*fx+oy*fy; if(f>0&&f<48){ var l=ox*-fy+oy*fx; if(l<14&&l>-14){ blocked=true; break; } } } }
    if(c.stun>0){ c.stun-=dt; c.sp=Math.max(0,c.sp-300*dt); }
    else if(blocked){ c.sp=Math.max(0,c.sp-260*dt); c.blk+=dt; if(c.blk>1.8){ c.ghost=1.2; c.blk=0; } }
    else { c.blk=0; c.sp=Math.min(c.vmax,c.sp+90*dt); }
    c.brk=blocked||c.stun>0;
    var along=c.dir%2===0?c.x:c.y, sgn=(c.dir===0||c.dir===1)?1:-1, na=along+sgn*c.sp*dt;
    var k0=Math.floor(along/P), k1=Math.floor(na/P);
    c.lat+=(laneT(c.dir)-c.lat)*Math.min(1,dt*3);
    if(c.dir%2===0){ c.x=na; c.y=c.rl+c.lat; } else { c.y=na; c.x=c.rl+c.lat; }
    if(k0!==k1){ var node=(sgn>0?k1:k0+0)*P; if(sgn<0) node=k0*P; node=sgn>0?k1*P:k0*P;
      if(Math.random()<0.45){ var nd=(c.dir+(Math.random()<0.5?1:3))%4;
        if(c.dir%2===0){ c.rl=node; c.lat=c.x-node; c.dir=nd; } else { c.rl=node; c.lat=c.y-node; c.dir=nd; } } }
    var td=c.dir*Math.PI/2, df=((td-c.ang+Math.PI*3)%(Math.PI*2))-Math.PI; c.ang+=df*Math.min(1,dt*7);
  }
}
// ---------- checkpoint ----------
function newCp(){
  var p=G.pl, tries=0, i, j, x, y, d;
  do { var ang=Math.random()*6.28, r=A.rand(550,1000); i=Math.round((p.x+Math.cos(ang)*r)/P); j=Math.round((p.y+Math.sin(ang)*r)/P); x=i*P; y=j*P; d=Math.hypot(x-p.x,y-p.y); tries++; } while((d<450||d>1150)&&tries<60);
  G.cpt={x:x,y:y,d0:d};
}
// ---------- start ----------
function start(){
  G.level=Math.max(1,A.lvl()); G.cp=(G.level-1)*4; G.score=0; G.time=45; G.nitro=100; G.msg='GO!'; G.msgT=1.5; G.hitT=0;
  G.pl={x:-60,y:-RW/4,a:0,v:0}; G.camA=0; cam.x=G.pl.x-CD; cam.y=G.pl.y; cam.a=0;
  G.traffic=[]; for(var i=0;i<16;i++){ var c={}; spawnTraffic(c,true); G.traffic.push(c); }
  newCp(); G.state='play'; A.sfx('select'); A.music(TUNE);
}
A.onKey(function(k,d){
  if(!d) return;
  if(G.state==='ready'){ if(k==='ok') start(); else if((k==='up'||k==='down')&&A.lvl()>1){ A.clearLvl(); start(); } return; }
  if(G.state==='over'){ if(k==='ok'&&G.overT>1) G.state='ready'; return; }
  if(G.state==='play'&&k==='ok'&&G.honkT<=0){ G.honkT=0.5; A.tone(350,0.25,'square',0.18); A.tone(440,0.25,'square',0.14); }
});
function crash(sp,big){
  if(G.hitT>0) return; G.hitT=0.6; G.shake=Math.min(0.5,sp/300); A.sfx(sp>140?'explode':'hit');
  if(sp>150){ G.time=Math.max(0,G.time-(big?2:1.5)); G.msg='CRASH  -'+(big?2:1.5)+'s'; G.msgT=1.0; }
}
function update(dt){
  G.t+=dt; if(G.state==='over') G.overT+=dt;
  if(G.state==='ready') { cam.x=Math.cos(G.t*0.15)*420; cam.y=Math.sin(G.t*0.15)*420; cam.a=G.t*0.15+Math.PI/2+0.4; return; }
  if(G.state!=='play') return;
  var p=G.pl, h=A.held, i;
  G.time-=dt; if(G.honkT>0) G.honkT-=dt; if(G.hitT>0) G.hitT-=dt; if(G.shake>0) G.shake-=dt; if(G.msgT>0) G.msgT-=dt;
  var vmax=230, nit=false;
  if(h.up&&G.nitro>2){ nit=true; G.nitro-=38*dt; vmax=350; } else G.nitro=Math.min(100,G.nitro+10*dt);
  if(h.down){ if(p.v>0) p.v=Math.max(0,p.v-480*dt); else p.v=Math.max(-70,p.v-200*dt); }
  else if(p.v<vmax) p.v=Math.min(vmax,p.v+(nit?320:165)*dt); else p.v=Math.max(vmax,p.v-200*dt);
  var st=(h.left?1:0)-(h.right?1:0);
  p.a+=st*2.3*Math.min(1,Math.max(0.2,Math.abs(p.v)/90))/(1+Math.abs(p.v)/420)*dt*(p.v<0?-1:1);
  var nx=p.x+Math.cos(p.a)*p.v*dt, ny=p.y+Math.sin(p.a)*p.v*dt;
  // sidewalk drag
  var mx=((nx%P)+P)%P, my=((ny%P)+P)%P, onRoad=(mx<RW/2||mx>P-RW/2||my<RW/2||my>P-RW/2);
  if(!onRoad&&!h.down&&p.v>120) p.v-=140*dt;
  // buildings
  var bi=Math.floor((nx-RW/2)/P), bj=Math.floor((ny-RW/2)/P), R=9;
  for(var a=0;a<2;a++) for(var b=0;b<2;b++){ var bk=block(bi+a,bj+b); for(var k=0;k<bk.bl.length;k++){ var q=bk.bl[k];
    var cx=Math.max(q.x0,Math.min(nx,q.x1)), cy=Math.max(q.y0,Math.min(ny,q.y1)), dx=nx-cx, dy=ny-cy, d2=dx*dx+dy*dy;
    if(d2<R*R){ var d=Math.sqrt(d2); if(d<0.001){ dx=1; dy=0; d=0.001; } nx=cx+dx/d*R; ny=cy+dy/d*R; var sp=Math.abs(p.v); crash(sp,false); p.v*=0.4; if(sp>60){ p.a+= (Math.random()-0.5)*0.15; } } }
    for(k=0;k<bk.trees.length;k++){ var tr=bk.trees[k], tx=nx-tr.x, ty=ny-tr.y; if(tx*tx+ty*ty<14*14){ var dd=Math.sqrt(tx*tx+ty*ty)||1; nx=tr.x+tx/dd*14; ny=tr.y+ty/dd*14; p.v*=0.5; crash(Math.abs(p.v)*2,false); } } }
  p.x=nx; p.y=ny;
  updTraffic(dt);
  for(i=0;i<G.traffic.length;i++){ var c=G.traffic[i], dx2=p.x-c.x, dy2=p.y-c.y, dd2=dx2*dx2+dy2*dy2;
    if(dd2<21*21){ var d3=Math.sqrt(dd2)||1, sp2=Math.abs(p.v); p.x=c.x+dx2/d3*21; p.y=c.y+dy2/d3*21; crash(sp2,sp2>230); p.v=Math.min(p.v,85)*0.55; c.stun=1.2; c.sp=0; c.ghost=0; } }
  // checkpoint
  var ct=G.cpt; G.cpDist=Math.hypot(ct.x-p.x,ct.y-p.y);
  if(G.cpDist<48){ G.cp++; var bonus=ct.d0/(190+G.level*10)+Math.max(3,8-G.level); G.time+=bonus; G.score=G.cp*100;
    var nl=1+Math.floor(G.cp/4); if(nl>G.level){ G.level=nl; G.msg='LEVEL '+nl+'  +'+bonus.toFixed(0)+'s'; } else G.msg='CHECKPOINT  +'+bonus.toFixed(0)+'s'; G.msgT=1.6; A.sfx('coin'); newCp(); }
  if(G.time<=0){ G.time=0; G.state='over'; G.overT=0; A.stopMusic(); A.sfx('lose'); G.score=G.cp*100; if(G.score>G.best) G.best=G.score; A.setBest(G.score); }
  // engine sound
  G.eT-=dt; if(G.eT<=0){ G.eT=0.09; A.tone(55+Math.abs(p.v)*0.35,0.1,'sawtooth',0.05); }
  // camera
  var df=((p.a-G.camA+Math.PI*3)%(Math.PI*2))-Math.PI; G.camA+=df*Math.min(1,dt*4.5);
  var cd=CD+Math.max(0,p.v)*0.1; cam.a=G.camA; cam.x=p.x-Math.cos(G.camA)*cd; cam.y=p.y-Math.sin(G.camA)*cd;
}
// ---------- drawing ----------
function drawWorld(){
  var sh=G.shake>0?(Math.random()-0.5)*G.shake*14:0; cam.hy=HY+sh; setCam();
  var gr=g.createLinearGradient(0,0,0,cam.hy); gr.addColorStop(0,'#3f7fd0'); gr.addColorStop(1,'rgb(150,192,228)'); g.fillStyle=gr; g.fillRect(0,0,W,Math.ceil(cam.hy)+1);
  g.fillStyle='rgb(140,140,134)'; g.fillRect(0,cam.hy,W,H-cam.hy);
  var R=1250, cx=cam.x, cy=cam.y, i, j;
  var i0=Math.floor((cx-R)/P), i1=Math.ceil((cx+R)/P), j0=Math.floor((cy-R)/P), j1=Math.ceil((cy+R)/P);
  // parks
  for(i=i0;i<=i1;i++) for(j=j0;j<=j1;j++){ var bk=block(i,j); if(bk.park){ var S=P-RW; poly([[bk.x0,bk.y0,0],[bk.x0+S,bk.y0,0],[bk.x0+S,bk.y0+S,0],[bk.x0,bk.y0+S,0]],fogc([84,140,70],depth(bk.x0+S/2,bk.y0+S/2),1)); } }
  // roads
  var road='rgb(58,61,68)';
  for(j=j0;j<=j1;j++){ var y=j*P; poly([[cx-R,y-RW/2,0],[cx+R,y-RW/2,0],[cx+R,y+RW/2,0],[cx-R,y+RW/2,0]],road); }
  for(i=i0;i<=i1;i++){ var x=i*P; poly([[x-RW/2,cy-R,0],[x+RW/2,cy-R,0],[x+RW/2,cy+R,0],[x-RW/2,cy+R,0]],road); }
  // dashes
  var dc='rgb(235,200,70)';
  for(j=j0;j<=j1;j++){ var yy=j*P; for(var x2=Math.floor((cx-R)/50)*50;x2<cx+R;x2+=50){ var m=((x2%P)+P)%P; if(m<RW/2+6||m>P-RW/2-6) continue; var f=depth(x2,yy); if(f<-30||f>1100) continue; poly([[x2,yy-1.2,0],[x2+26,yy-1.2,0],[x2+26,yy+1.2,0],[x2,yy+1.2,0]],fogc([235,200,70],f,1)); } }
  for(i=i0;i<=i1;i++){ var xx=i*P; for(var y2=Math.floor((cy-R)/50)*50;y2<cy+R;y2+=50){ var m2=((y2%P)+P)%P; if(m2<RW/2+6||m2>P-RW/2-6) continue; var f2=depth(xx,y2); if(f2<-30||f2>1100) continue; poly([[xx-1.2,y2,0],[xx+1.2,y2,0],[xx+1.2,y2+26,0],[xx-1.2,y2+26,0]],fogc([235,200,70],f2,1)); } }
  // crosswalk stripes at intersections near
  // horizon haze
  var hz=g.createLinearGradient(0,cam.hy-6,0,cam.hy+130); hz.addColorStop(0,'rgba(150,192,228,1)'); hz.addColorStop(1,'rgba(150,192,228,0)'); g.fillStyle=hz; g.fillRect(0,cam.hy-6,W,136);
  // objects
  var items=[], p=G.pl, k;
  for(i=i0;i<=i1;i++) for(j=j0;j<=j1;j++){ var b=block(i,j);
    for(k=0;k<b.bl.length;k++){ var q=b.bl[k], mx=(q.x0+q.x1)/2, my=(q.y0+q.y1)/2, d=depth(mx,my); if(d<-200||d>DRAW+150) continue; items.push({d:d,t:0,q:q}); }
    for(k=0;k<b.trees.length;k++){ var tr=b.trees[k], dt2=depth(tr.x,tr.y); if(dt2<-30||dt2>DRAW) continue; items.push({d:dt2,t:1,x:tr.x,y:tr.y}); } }
  if(G.pl) { items.push({d:depth(p.x,p.y),t:2,x:p.x,y:p.y,a:p.a,col:[225,35,45],pl:1,brk:A.held.down&&p.v>0});
    for(k=0;k<G.traffic.length;k++){ var c=G.traffic[k], dc2=depth(c.x,c.y); if(dc2<-30||dc2>DRAW) continue; items.push({d:dc2,t:2,x:c.x,y:c.y,a:c.ang,col:c.col,brk:c.brk}); } }
  items.sort(function(a,b){ return b.d-a.d; });
  for(k=0;k<items.length;k++){ var it=items[k];
    if(it.t===0){ var q2=it.q; box(q2.x0,q2.y0,q2.x1,q2.y1,0,q2.h,q2.col,{win:1,roof:[90,90,95]}); }
    else if(it.t===1){ box(it.x-1.5,it.y-1.5,it.x+1.5,it.y+1.5,0,10,[100,70,40],{}); box(it.x-9,it.y-9,it.x+9,it.y+9,10,30,[50,130,60],{roof:[70,160,80]}); }
    else drawCar(it.x,it.y,it.a,it.col,it.pl,it.brk);
  }
  // checkpoint beam
  if(G.cpt&&G.state==='play'){ var ct=G.cpt, pu=0.6+0.4*Math.sin(G.t*6);
    var seg=18; var ring=[]; for(k=0;k<seg;k++){ var an=k/seg*6.283+G.t*1.5; ring.push([ct.x+Math.cos(an)*48,ct.y+Math.sin(an)*48,0.5]); }
    for(k=0;k<seg;k+=2){ var r1=ring[k], r2=ring[(k+1)%seg]; poly([[r1[0],r1[1],0.5],[r2[0],r2[1],0.5],[r2[0],r2[1],6],[r1[0],r1[1],6]],'rgba(80,255,255,'+(0.55+0.3*pu)+')'); }
    var ff=depth(ct.x,ct.y); if(ff>0){ var sc=F/ff, bx=W/2+((ct.x-cam.x)*cam.rx+(ct.y-cam.y)*cam.ry)*sc, top=cam.hy-(150-cam.cz)*sc, bot=cam.hy+cam.cz*sc, bw=Math.max(3,26*sc);
      var gl=g.createLinearGradient(0,top,0,bot); gl.addColorStop(0,'rgba(80,255,255,0)'); gl.addColorStop(1,'rgba(80,255,255,'+(0.45*pu+0.2)+')'); g.fillStyle=gl; g.fillRect(bx-bw/2,top,bw,bot-top); } }
}
function hud(){
  var p=G.pl, tcol=G.time<10?'#ff5252':'#fff';
  A.text(g,'TIME '+Math.ceil(G.time),W/2,56,52,tcol,'center');
  A.text(g,'CHECKPOINTS '+G.cp,40,50,32,'#fff'); A.text(g,'LEVEL '+G.level,40,88,26,'#ffe08a');
  A.text(g,'SCORE '+G.cp*100,W-40,46,32,'#fff','right'); A.text(g,'BEST '+Math.max(G.best,G.cp*100),W-40,82,24,'#ffe08a','right');
  A.text(g,Math.round(Math.abs(p.v)*0.55)+' km/h',W-40,H-48,44,'#fff','right');
  g.fillStyle='rgba(0,0,0,0.5)'; g.fillRect(40,H-62,240,22); g.fillStyle=G.nitro>25?'#40c4ff':'#ff8a65'; g.fillRect(42,H-60,236*G.nitro/100,18); A.text(g,'NITRO (UP)',40,H-70,20,'#cfe8ff');
  // arrow to checkpoint
  var ct=G.cpt, ang=Math.atan2(ct.y-p.y,ct.x-p.x)-p.a, ax=W/2, ay=118;
  g.save(); g.translate(ax,ay); g.rotate(-ang+0*Math.PI); // forward is up; world angle ccw -> screen: rotate by -ang from up
  g.rotate(0); g.fillStyle='#40ffff'; g.beginPath(); g.moveTo(0,-26); g.lineTo(22,18); g.lineTo(0,8); g.lineTo(-22,18); g.closePath(); g.fill(); g.restore();
  A.text(g,Math.round(G.cpDist/10)+' m',W/2,168,26,'#40ffff','center');
  if(G.msgT>0){ g.globalAlpha=Math.min(1,G.msgT); A.text(g,G.msg,W/2,300,60,'#ffeb3b','center'); g.globalAlpha=1; }
}
function draw(){
  drawWorld();
  if(G.state==='ready'){ g.fillStyle='rgba(5,8,20,0.55)'; g.fillRect(0,0,W,H);
    A.text(g,'CITY RUSH',W/2,200,96,'#ffd54f','center');
    A.text(g,'Gas is automatic.  Left / Right: steer.  Down: brake and reverse.',W/2,290,28,'#e3ecff','center');
    A.text(g,'Up: nitro.  OK: horn.  Drive through the cyan rings before time runs out.',W/2,332,28,'#e3ecff','center');
    A.text(g,'Traffic and walls cost you time.  Best: '+G.best,W/2,384,28,'#ffe08a','center');
    if(A.lvl()>1){ A.text(g,'OK: continue at level '+A.lvl(),W/2,470,34,'#fff','center'); A.text(g,'Up / Down: restart from level 1',W/2,512,28,'#ffe08a','center'); }
    else A.text(g,'Press OK to start',W/2,470,38,'#fff','center');
    return; }
  hud();
  if(G.state==='over'){ g.fillStyle='rgba(10,10,30,0.7)'; g.fillRect(0,0,W,H); A.text(g,"TIME'S UP",W/2,260,80,'#ff8a65','center'); A.text(g,G.cp+' checkpoints   Level '+G.level,W/2,340,38,'#fff','center'); A.text(g,G.score>=G.best&&G.score>0?'New best!':'Best '+G.best,W/2,392,30,'#ffe08a','center'); if(G.overT>1) A.text(g,'Press OK',W/2,460,34,'#fff','center'); }
}
A.run({update:update,draw:draw});
})();
