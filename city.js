(function(){
var g=A.init(), W=A.W, H=A.H;
var P=320, RW=100, NEAR=12, F=640, CZ=46, CD=135, HY=292, DRAW=1150, Q=1, FOGD=900;
var SKY=[176,202,232];
var DRAWQ=[850,1150,1500];
var TUNE={bpm:138,wave:'square',vol:0.03,notes:[[57,1],[0,1],[60,1],[57,1],[64,2],[62,1],[60,1],[57,1],[0,1],[60,1],[57,1],[55,2],[57,1],[0,1]],bass:[[33,1],[33,1],[40,1],[33,1],[36,1],[36,1],[43,1],[36,1]]};
var G={state:'ready',t:0,level:1,cp:0,score:0,best:A.best(),time:45,msg:'',msgT:0,shake:0,nitro:100,hitT:0,overT:0,pl:null,cpt:null,traffic:[],eT:0,honkT:0,camA:0,cpDist:0};
window.__G=G; window.__Q=function(n){ Q=n; DRAW=DRAWQ[n]; FOGD=DRAW-380; };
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
function fogc(c,f,sh){ var t=(f-250)/FOGD; t=t<0?0:t>1?1:t; t=t*t; var u=1-t; return 'rgb('+((c[0]*sh*u+SKY[0]*t)|0)+','+((c[1]*sh*u+SKY[1]*t)|0)+','+((c[2]*sh*u+SKY[2]*t)|0)+')'; }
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
function polyA(pts){ poly(pts.map(function(p){ return [p[0],p[1],0.2]; }),g.fillStyle); }
function depth(x,y){ var dx=x-cam.x, dy=y-cam.y; return dx*cam.fx+dy*cam.fy; }
// prism from corners (ccw) z0..z1
var AW=[[200,50,50],[40,120,190],[230,170,40],[60,150,90],[150,70,150],[230,230,230]];
function prism(cs,z0,z1,col,o){
  o=o||{}; var n=cs.length, mx=0,my=0,i;
  for(i=0;i<n;i++){ mx+=cs[i][0]; my+=cs[i][1]; } mx/=n; my/=n;
  var f=depth(mx,my);
  for(i=0;i<n;i++){ var a=cs[i], b=cs[(i+1)%n], ex=b[0]-a[0], ey=b[1]-a[1], l=Math.sqrt(ex*ex+ey*ey)||1, nx=ey/l, ny=-ex/l;
    var cx=(a[0]+b[0])/2, cy=(a[1]+b[1])/2;
    if(nx*(cam.x-cx)+ny*(cam.y-cy)<=0) continue;
    var sh=0.5+0.5*(nx*0.6+ny*0.35+0.45); if(sh>1.06) sh=1.06; if(sh<0.42) sh=0.42;
    var wc=col, fd=depth(cx,cy);
    poly([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],fogc(wc,fd,sh));
    var hh=z1-z0;
    if(o.win&&hh>50){
      if(Q>=1&&fd<760){ // shopfront
        poly([[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z0+13],[a[0],a[1],z0+13]],fogc([48,58,74],fd,sh));
        var sg=Math.max(1,Math.floor(l/34)); for(var s2=0;s2<sg;s2++){ var v0=(s2+0.12)/sg, v1=(s2+0.88)/sg; poly([[a[0]+ex*v0,a[1]+ey*v0,z0+1],[a[0]+ex*v1,a[1]+ey*v1,z0+1],[a[0]+ex*v1,a[1]+ey*v1,z0+11],[a[0]+ex*v0,a[1]+ey*v0,z0+11]],fogc([hs(s2,Math.floor(a[0]),3)>0.5?[255,226,150]:[110,150,190]][0],fd,1)); }
        poly([[a[0],a[1],z0+13],[b[0],b[1],z0+13],[b[0],b[1],z0+17],[a[0],a[1],z0+17]],fogc(AW[o.aw|0],fd,sh));
      }
      var wr=Q>=2?680:Q>=1?470:260;
      if(fd<wr&&fd>-20){
        var segs=Math.max(1,Math.floor(l/22)), fl=Math.floor(hh/16);
        for(var fi=1;fi<fl;fi++){ var zz=z0+fi*16+2; for(var s=0;s<segs;s++){
          var u0=(s+0.2)/segs,u1=(s+0.8)/segs; var r0=hs(Math.floor(a[0])+s,Math.floor(a[1])+fi,i);
          var wcol=r0>0.55?[255,232,150]:r0>0.4?[255,205,120]:[64,92,128];
          poly([[a[0]+ex*u0,a[1]+ey*u0,zz+2],[a[0]+ex*u1,a[1]+ey*u1,zz+2],[a[0]+ex*u1,a[1]+ey*u1,zz+11],[a[0]+ex*u0,a[1]+ey*u0,zz+11]],fogc(wcol,fd,r0>0.4?1:sh)); } }
      }
      if(Q>=1&&fd<1000){ var lc=[Math.min(255,col[0]*1.25),Math.min(255,col[1]*1.25),Math.min(255,col[2]*1.25)];
        poly([[a[0],a[1],z1-3],[b[0],b[1],z1-3],[b[0],b[1],z1],[a[0],a[1],z1]],fogc(lc,fd,sh)); }
    }
  }
  if(cam.cz>z1){ poly(cs.map(function(c){ return [c[0],c[1],z1]; }),fogc(o.roof||col,f,1.1)); }
}
function box(x0,y0,x1,y1,z0,z1,col,o){ prism([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z1,col,o); }
function obox(x,y,a,hl,hw,z0,z1,col,o){ var c=Math.cos(a), s=Math.sin(a);
  function pt(l,w){ return [x+c*l-s*w, y+s*l+c*w]; }
  prism([pt(hl,-hw),pt(hl,hw),pt(-hl,hw),pt(-hl,-hw)],z0,z1,col,o); }
// ---------- cars ----------
function obox2(x,y,a,lo,wo,hl,hw,z0,z1,col,o){ var c=Math.cos(a), s=Math.sin(a); obox(x+c*lo-s*wo,y+s*lo+c*wo,a,hl,hw,z0,z1,col,o); }
function drawCar(x,y,a,col,player,brk,hornT){
  var c=Math.cos(a),s=Math.sin(a), dk=[28,28,32];
  var wd=depth(x,y);
  // wheels
  obox2(x,y,a,7.6,6.2,2.4,1.1,0,3.4,dk,{}); obox2(x,y,a,7.6,-6.2,2.4,1.1,0,3.4,dk,{});
  obox2(x,y,a,-7.6,6.2,2.4,1.1,0,3.4,dk,{}); obox2(x,y,a,-7.6,-6.2,2.4,1.1,0,3.4,dk,{});
  // lower body + bumpers
  obox(x,y,a,12.5,6.6,1.6,5.2,col,{roof:col});
  obox(x,y,a,13.2,6.0,1.4,3.4,dk,{}); obox(x,y,a,-13.2,6.0,1.4,3.4,dk,{});
  // hood/trunk top plate (body color, slightly lighter)
  obox(x,y,a,12.3,6.2,5.2,6.6,[Math.min(255,col[0]*1.1),Math.min(255,col[1]*1.1),Math.min(255,col[2]*1.1)],{roof:col});
  if(player){ obox(x,y,a,12.3,1.1,6.6,6.75,[245,245,245],{}); }
  // cabin: glass belt then roof
  obox(x,y,a,6.2,5.3,6.6,10,[34,48,70],{roof:[34,48,70]});
  obox(x-c*0.4,y-s*0.4,a,4.6,4.9,10,11.4,col,{roof:col});
  if(player){ obox(x-c*0.4,y-s*0.4,a,4.6,1.1,11.4,11.55,[245,245,245],{}); }
  // lights
  var tl=brk?[255,50,40]:[170,24,24];
  obox2(x,y,a,-13.4,3.6,0.6,1.4,2.4,4.8,tl,{}); obox2(x,y,a,-13.4,-3.6,0.6,1.4,2.4,4.8,tl,{});
  obox2(x,y,a,13.5,3.8,0.6,1.5,2.6,4.6,[255,246,200],{}); obox2(x,y,a,13.5,-3.8,0.6,1.5,2.6,4.6,[255,246,200],{});
  if(brk&&Q>=1){ var bf=depth(x-c*14,y-s*14); if(bf>20){ var sc=F/bf, sx=W/2+((x-c*14-cam.x)*cam.rx+(y-s*14-cam.y)*cam.ry)*sc, sy=cam.hy+(cam.cz-4)*sc; var gg=g.createRadialGradient(sx,sy,0,sx,sy,22*sc+4); gg.addColorStop(0,'rgba(255,60,40,0.7)'); gg.addColorStop(1,'rgba(255,60,40,0)'); g.fillStyle=gg; g.fillRect(sx-30*sc-4,sy-30*sc-4,60*sc+8,60*sc+8); } }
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
var CARS=[
 {id:'patrol',name:'NISSAN PATROL Y61 SAFARI',sub:'4.8L straight-six, black. Heavy, tough, hard to stop.',col:[20,20,24],vmax:212,acc:150,steer:0.82,nit:330,tough:0.5,st:[0.6,0.5,0.55,1.0],horn:[130,165]},
 {id:'mx5',name:'MAZDA MX-5 2024',sub:'Soul Red roadster. Sharp steering, quick off the line.',col:[168,12,30],vmax:236,acc:182,steer:1.18,nit:345,tough:1.15,st:[0.8,1.0,0.9,0.35],horn:[520,660]},
 {id:'86',name:'TOYOTA 86',sub:'Orange coupe. Highest top speed, balanced.',col:[238,104,18],vmax:250,acc:166,steer:1.0,nit:360,tough:1.0,st:[1.0,0.8,0.75,0.5],horn:[380,480]}
];
function lite(c,k){ return [Math.min(255,c[0]*k|0),Math.min(255,c[1]*k|0),Math.min(255,c[2]*k|0)]; }
var LD=(function(){ var v=[0.5,0.35,0.8], l=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2]); return [v[0]/l,v[1]/l,v[2]/l]; })();
var SKYC=[140,180,225];
function fpoly(P,col,ctr,amb,gloss){
  var a=P[0],b=P[1],c2=P[2], ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2], vx=c2[0]-a[0],vy=c2[1]-a[1],vz=c2[2]-a[2];
  var nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx, ln=Math.sqrt(nx*nx+ny*ny+nz*nz); if(ln<1e-6) return;
  nx/=ln; ny/=ln; nz/=ln; var cx=0,cy=0,cz=0,i; for(i=0;i<P.length;i++){ cx+=P[i][0]; cy+=P[i][1]; cz+=P[i][2]; } cx/=P.length; cy/=P.length; cz/=P.length;
  if(nx*(cx-ctr[0])+ny*(cy-ctr[1])+nz*(cz-ctr[2])<0){ nx=-nx; ny=-ny; nz=-nz; }
  var vx2=cam.x-cx, vy2=cam.y-cy, vz2=cam.cz-cz, vl=Math.sqrt(vx2*vx2+vy2*vy2+vz2*vz2)||1; vx2/=vl; vy2/=vl; vz2/=vl;
  var ndv=nx*vx2+ny*vy2+nz*vz2; if(ndv<=0) return;
  var d=nx*LD[0]+ny*LD[1]+nz*LD[2], dd=d>0?d:0, fd=depth(cx,cy), r,g2,b2;
  if(gloss&&Q>=1){
    var fres=Math.pow(1-ndv,2.6), hx=LD[0]+vx2, hy=LD[1]+vy2, hz=LD[2]+vz2, hl=Math.sqrt(hx*hx+hy*hy+hz*hz)||1, nh=(nx*hx+ny*hy+nz*hz)/hl; if(nh<0) nh=0;
    var spec=Math.pow(nh,col===GLASS?60:30);
    if(col===GLASS){ var k=0.10+0.65*fres+0.25*(nz>0.2?nz:0); r=16+(SKYC[0]-16)*k+spec*230; g2=20+(SKYC[1]-20)*k+spec*230; b2=30+(SKYC[2]-30)*k+spec*230; }
    else { var sh0=0.38+0.7*dd+0.12*(nz>0.5?nz:0), env=0.16*(nz>0?nz:0)+0.4*fres; r=col[0]*sh0*(1-env)+SKYC[0]*env+spec*280*(0.5+0.5*fres); g2=col[1]*sh0*(1-env)+SKYC[1]*env+spec*280*(0.5+0.5*fres); b2=col[2]*sh0*(1-env)+SKYC[2]*env+spec*280*(0.5+0.5*fres); }
    r=r>255?255:r; g2=g2>255?255:g2; b2=b2>255?255:b2;
    poly(P,fogc([r,g2,b2],fd,1)); return;
  }
  var sh=(amb||0.42)+0.66*dd+0.1*(nz>0.5?nz:0); if(sh>1.12) sh=1.12;
  poly(P,fogc(col,fd,sh));
}
function subdiv(st){ var out=[],n=st.length,i,k,f=['l','z0','z1','w0','w1'];
  for(i=0;i<n-1;i++){ var p0=st[Math.max(0,i-1)],p1=st[i],p2=st[i+1],p3=st[Math.min(n-1,i+2)]; out.push(p1);
    for(k=1;k<4;k++){ var t=k/4,t2=t*t,t3=t2*t,o={}; for(var q=0;q<5;q++){ var a0=p0[f[q]],a1=p1[f[q]],a2=p2[f[q]],a3=p3[f[q]]; o[f[q]]=0.5*((2*a1)+(-a0+a2)*t+(2*a0-5*a1+4*a2-a3)*t2+(-a0+3*a1-3*a2+a3)*t3); } out.push(o); } }
  out.push(st[n-1]); return out; }
function loft(x,y,a,st0,sideCol,topCols,ctr,bev){
  var c=Math.cos(a), s=Math.sin(a), i, j, F2=[], st=[], tc=[];
  var sub=subdiv(st0); for(i=0;i<sub.length;i++) st.push(sub[i]); for(i=0;i<st0.length-1;i++){ for(j=0;j<4;j++) tc.push(topCols[i]); }
  var n=st.length;
  function Wp(l,w,z){ return [x+c*l-s*w, y+s*l+c*w, z]; }
  function prof(p){ if(!bev) return [[p.w0,p.z0],[p.w1,p.z1]]; var b=Math.min(1.3,(p.z1-p.z0)*0.3); return [[p.w0,p.z0],[p.w1*1.0,p.z1-b*1.6],[p.w1*0.95,p.z1-b*0.7],[p.w1*0.82,p.z1]]; }
  for(i=0;i<n-1;i++){ var p=st[i], q=st[i+1], pp=prof(p), qq=prof(q), m=pp.length;
    for(j=0;j<m-1;j++){
      F2.push({P:[Wp(p.l,pp[j][0],pp[j][1]),Wp(q.l,qq[j][0],qq[j][1]),Wp(q.l,qq[j+1][0],qq[j+1][1]),Wp(p.l,pp[j+1][0],pp[j+1][1])],c:sideCol});
      F2.push({P:[Wp(p.l,-pp[j][0],pp[j][1]),Wp(p.l,-pp[j+1][0],pp[j+1][1]),Wp(q.l,-qq[j+1][0],qq[j+1][1]),Wp(q.l,-qq[j][0],qq[j][1])],c:sideCol}); }
    F2.push({P:[Wp(p.l,-pp[m-1][0],pp[m-1][1]),Wp(p.l,pp[m-1][0],pp[m-1][1]),Wp(q.l,qq[m-1][0],qq[m-1][1]),Wp(q.l,-qq[m-1][0],qq[m-1][1])],c:tc[i]||sideCol}); }
  var f0=st[0], f1=st[n-1];
  F2.push({P:[Wp(f0.l,-f0.w0,f0.z0),Wp(f0.l,f0.w0,f0.z0),Wp(f0.l,f0.w1*0.82,f0.z1),Wp(f0.l,-f0.w1*0.82,f0.z1)],c:sideCol});
  F2.push({P:[Wp(f1.l,-f1.w0,f1.z0),Wp(f1.l,-f1.w1*0.82,f1.z1),Wp(f1.l,f1.w1*0.82,f1.z1),Wp(f1.l,f1.w0,f1.z0)],c:sideCol});
  var cc=[x+c*ctr,y+s*ctr,0];
  for(i=0;i<F2.length;i++){ var P=F2[i].P; F2[i].d=depth((P[0][0]+P[2][0])/2,(P[0][1]+P[2][1])/2); }
  F2.sort(function(u,v2){ return v2.d-u.d; });
  for(i=0;i<F2.length;i++) fpoly(F2[i].P,F2[i].c,cc,0.4,1);
}
function wheel3(x,y,a,lo,wo,r,wd,rot,detail){
  var c=Math.cos(a), s=Math.sin(a), N=detail?12:8, k, side=wo>0?1:-1;
  function Wp(l,w,z){ return [x+c*(lo+l)-s*w, y+s*(lo+l)+c*w, z]; }
  var ctr=[x+c*lo-s*wo,y+s*lo+c*wo,r], ow=wo+side*wd/2, iw=wo-side*wd/2, ring=[];
  for(k=0;k<N;k++){ var th=k/N*6.2832+rot; ring.push([r*Math.cos(th),r+r*Math.sin(th)]); }
  var tire=[28,28,32];
  for(k=0;k<N;k++){ var p=ring[k], q=ring[(k+1)%N]; fpoly([Wp(p[0],iw,p[1]),Wp(q[0],iw,q[1]),Wp(q[0],ow,q[1]),Wp(p[0],ow,p[1])],tire,ctr,0.5); }
  var outer=[]; for(k=0;k<N;k++) outer.push(Wp(ring[k][0],ow,ring[k][1])); fpoly(side>0?outer:outer.slice().reverse(),[36,36,40],ctr,0.55);
  if(detail){ var rr=0.66, ow2=ow+side*0.06, rim=[], hub=[]; for(k=0;k<N;k++){ var th2=k/N*6.2832+rot; rim.push(Wp(r*rr*Math.cos(th2),ow2,r+r*rr*Math.sin(th2))); }
    fpoly(side>0?rim:rim.slice().reverse(),[190,193,200],ctr,0.7);
    for(k=0;k<5;k++){ var t0=rot+k*1.2566+0.28, t1=rot+(k+1)*1.2566-0.28, rin=0.2, w3=ow2+side*0.04;
      var tri=[Wp(r*rin*Math.cos(t0),w3,r+r*rin*Math.sin(t0)),Wp(r*rr*0.92*Math.cos(t0),w3,r+r*rr*0.92*Math.sin(t0)),Wp(r*rr*0.92*Math.cos(t1),w3,r+r*rr*0.92*Math.sin(t1)),Wp(r*rin*Math.cos(t1),w3,r+r*rin*Math.sin(t1))];
      fpoly(side>0?tri:tri.slice().reverse(),[48,50,56],ctr,0.6); } }
}
var PROF={
 patrol:{L:15,wr:4.7,wlo:[8.8,-9.0],ww:7.1,
  body:[{l:-14.6,z0:4.0,z1:12.4,w0:6.9,w1:6.9},{l:0,z0:3.6,z1:12.6,w0:7.0,w1:7.0},{l:6,z0:3.6,z1:12.4,w0:7.0,w1:6.9},{l:12.2,z0:3.6,z1:13.0,w0:6.8,w1:6.7},{l:14.6,z0:4.0,z1:11.2,w0:6.6,w1:6.5}],
  cab:[{l:-13.8,z0:12.4,z1:19.0,w0:6.9,w1:6.5},{l:3.2,z0:12.4,z1:19.2,w0:6.9,w1:6.5},{l:6.6,z0:12.6,z1:13.2,w0:6.9,w1:6.6}],cabTop:['body','glass']},
 mx5:{L:13.4,wr:3.3,wlo:[8.2,-8.0],ww:6.3,
  body:[{l:-12.8,z0:2.8,z1:6.0,w0:5.2,w1:4.8},{l:-10.4,z0:2.5,z1:7.4,w0:6.3,w1:5.7},{l:-4.5,z0:2.4,z1:7.6,w0:6.6,w1:6.1},{l:0,z0:2.4,z1:6.7,w0:6.6,w1:6.1},{l:4.6,z0:2.4,z1:7.5,w0:6.6,w1:5.9},{l:9,z0:2.4,z1:7.0,w0:6.5,w1:5.3},{l:12.8,z0:2.9,z1:5.3,w0:5.7,w1:4.7},{l:13.5,z0:3.1,z1:4.3,w0:4.9,w1:4.1}],
  cab:[{l:2.0,z0:7.4,z1:10.9,w0:5.7,w1:5.2},{l:4.6,z0:7.5,z1:7.7,w0:5.9,w1:5.6}],cabTop:['glass']},
 '86':{L:13.6,wr:3.5,wlo:[8.4,-8.4],ww:6.3,
  body:[{l:-13.3,z0:3.0,z1:7.6,w0:5.8,w1:5.4},{l:-11,z0:2.6,z1:8.7,w0:6.5,w1:5.9},{l:-6,z0:2.4,z1:8.3,w0:6.7,w1:6.3},{l:0,z0:2.4,z1:7.6,w0:6.8,w1:6.5},{l:5,z0:2.4,z1:7.3,w0:6.8,w1:6.5},{l:9.2,z0:2.4,z1:6.6,w0:6.6,w1:6.0},{l:12.6,z0:2.9,z1:5.2,w0:6.0,w1:5.2},{l:13.7,z0:3.1,z1:4.2,w0:5.2,w1:4.6}],
  cab:[{l:-9.4,z0:8.2,z1:8.6,w0:5.6,w1:5.2},{l:-5.8,z0:8.2,z1:11.8,w0:5.9,w1:4.6},{l:0.4,z0:7.8,z1:12.5,w0:6.0,w1:4.7},{l:2.4,z0:7.5,z1:12.4,w0:6.0,w1:4.7},{l:6.4,z0:7.3,z1:7.6,w0:6.0,w1:5.5}],cabTop:['glass','body','body','glass']},
 sedan:{L:13,wr:3.3,wlo:[8,-8],ww:6.3,
  body:[{l:-13,z0:2.8,z1:6.6,w0:5.9,w1:5.6},{l:-10,z0:2.4,z1:7.8,w0:6.6,w1:6.2},{l:5,z0:2.4,z1:7.4,w0:6.6,w1:6.2},{l:11,z0:2.6,z1:6.2,w0:6.3,w1:5.6},{l:13,z0:3,z1:5,w0:5.6,w1:5}],
  cab:[{l:-8,z0:7.6,z1:9.6,w0:5.7,w1:4.8},{l:-5,z0:7.6,z1:11.8,w0:5.8,w1:4.9},{l:1.5,z0:7.4,z1:11.8,w0:5.8,w1:4.9},{l:6,z0:7.2,z1:7.8,w0:5.8,w1:5.3}],cabTop:['glass','body','glass']}
};
var GLASS=[22,30,44];

// ---- photoreal pre-rendered car sprites (36 angles player, 12 traffic). Models credited in CREDITS.txt ----
var SPI={}, SPN={patrol:36,mx5:36,'86':36,t0:12,t1:12,t2:12};
var SPD=window.__CRSPD=window.__CRSPD||{};
var SPBASE='https://alphin-aloor.github.io/tvarcade/';
try{ var cs=document.currentScript; if(cs&&cs.src) SPBASE=cs.src.replace(/[^\/]*$/,''); }catch(e){}
['city_spr_patrol.js','city_spr_mx5.js','city_spr_86.js','city_spr_traffic.js'].forEach(function(f){ var sc=document.createElement('script'); sc.async=true; sc.src=SPBASE+f+'?v=1'; (document.head||document.body).appendChild(sc); });
var SPL={patrol:{L:35,z:6.3},mx5:{L:28.5,z:3.6},'86':{L:30,z:4.3},t0:{L:30,z:4.3},t1:{L:30,z:4.3},t2:{L:28.5,z:3.6}};
function wrapA2(x){ return ((x+Math.PI*3)%(Math.PI*2))-Math.PI; }
function spr(key,x,y,a,brk,shad){
  var im=SPI[key]; if(!im){ if(!SPD[key]) return false; im=SPI[key]=new Image(); im.src=SPD[key]; return false; } if(!im.complete||!im.naturalWidth) return false;
  var dx=x-cam.x, dy=y-cam.y, d=dx*cam.fx+dy*cam.fy; if(d<NEAR+6) return true;
  var lat=dx*cam.rx+dy*cam.ry, sc=F/d, Lc=SPL[key], N=SPN[key];
  var sx=W/2+lat*sc, sy=cam.hy-(Lc.z-cam.cz)*sc;
  var dd=wrapA2(a-cam.a), fr=Math.round(dd/(Math.PI*2)*N); fr=((fr%N)+N)%N;
  var CW=im.naturalWidth/6, rows=Math.ceil(N/6), CH=im.naturalHeight/rows;
  var dw=1.364*Lc.L*sc, dh=dw*CH/CW;
  if(sx+dw/2<0||sx-dw/2>W) return true;
  // soft contact shadow
  var gy=cam.hy+cam.cz*sc;
  g.save(); g.globalAlpha=0.38; g.fillStyle='#0a0c14'; g.beginPath(); g.ellipse(sx,gy,dw*0.34,dw*0.075,0,0,6.2832); g.fill(); g.restore();
  g.drawImage(im,(fr%6)*CW,Math.floor(fr/6)*CH,CW,CH,sx-dw/2,sy-dh/2,dw,dh);
  if(brk&&Math.cos(dd)>0.25){ var rl=Lc.L*0.5, c=Math.cos(a), s=Math.sin(a);
    for(var q=-1;q<=1;q+=2){ var px=x-c*rl*0.96-s*q*Lc.L*0.17, py=y-s*rl*0.96+c*q*Lc.L*0.17, ddp=(px-cam.x)*cam.fx+(py-cam.y)*cam.fy; if(ddp<NEAR) continue;
      var lx=W/2+((px-cam.x)*cam.rx+(py-cam.y)*cam.ry)*F/ddp, ly=cam.hy-(Lc.z*1.08-cam.cz)*F/ddp, rr=Lc.L*0.16*F/ddp+2;
      var rg=g.createRadialGradient(lx,ly,0,lx,ly,rr*2.2); rg.addColorStop(0,'rgba(255,60,40,0.85)'); rg.addColorStop(1,'rgba(255,40,30,0)'); g.fillStyle=rg; g.fillRect(lx-rr*2.2,ly-rr*2.2,rr*4.4,rr*4.4); } }
  return true;
}
function drawPlayer(it){
  var x=it.x,y=it.y,a=it.a,brk=it.brk,t=G.car.id,col=G.car.col,c=Math.cos(a),s=Math.sin(a), P=PROF[t];
  var B=function(lo,wo,hl,hw,z0,z1,cl,o){ obox2(x,y,a,lo,wo,hl,hw,z0,z1,cl,o||{roof:cl}); };
  var dk=[24,24,28], gy=[120,122,128], tl=brk?[255,56,44]:[170,22,24], hd=[255,248,214];
  var camW=(cam.x-x)*(-s)+(cam.y-y)*c, ns=camW>0?1:-1, rot=G.wr||0, i;
  function wh(sg){ for(var k=0;k<2;k++) wheel3(x,y,a,P.wlo[k],P.ww*sg,P.wr,t==='patrol'?3.0:2.6,rot,1); }
  // under-car shadow
  var sx0=[x+c*13-s*7.4,y+s*13+c*7.4], sx1=[x+c*13+s*7.4,y+s*13-c*7.4], sx2=[x-c*13+s*7.4,y-s*13-c*7.4], sx3=[x-c*13-s*7.4,y-s*13+c*7.4];
  g.fillStyle='rgba(0,0,0,0.5)'; polyA([sx0,sx1,sx2,sx3]);
  wh(-ns);
  var gl=G.car.id==='mx5'?[Math.min(255,col[0]*1.0|0),0,0]:0;
  loft(x,y,a,P.body,col,[],0,1);
  var tops=P.cabTop.map(function(k){ return k==='body'?col:GLASS; });
  loft(x,y,a,P.cab,t==='mx5'?col:GLASS,tops,0,0);
  // wheel arches + door lines on camera-side
  (function(){ var wsd=ns*(t==='patrol'?7.02:t==='mx5'?6.6:6.82), rr=P.wr+0.9, z0=P.wr, k2, ar;
    function Wq(l,w,z){ return [x+c*l-s*w, y+s*l+c*w, z]; }
    for(var q=0;q<2;q++){ var lo=P.wlo[q]; ar=[]; for(k2=0;k2<=8;k2++){ var th=k2/8*Math.PI; ar.push(Wq(lo+rr*Math.cos(th),wsd,z0+rr*Math.sin(th)*0.95)); } ar.push(Wq(lo-rr,wsd,z0)); ar.push(Wq(lo+rr,wsd,z0)); 
      var pts=ar.slice(0,9); pts.push(Wq(lo-rr,wsd,z0-1)); pts.push(Wq(lo+rr,wsd,z0-1)); poly(pts,fogc([8,8,10],depth(x,y),1)); }
    var dl=t==='patrol'?[2,-6.5]:t==='mx5'?[1.6,-4.0]:[1.8,-5.0], zt=t==='patrol'?12.0:t==='mx5'?6.4:7.2, zb=t==='patrol'?4.6:3.4;
    for(var d2=0;d2<2;d2++){ var l1=dl[d2]; poly([Wq(l1-0.12,wsd*1.0,zb),Wq(l1+0.12,wsd*1.0,zb),Wq(l1+0.12,wsd*1.0,zt),Wq(l1-0.12,wsd*1.0,zt)],fogc([10,10,12],depth(x,y),1)); }
  })();
  wh(ns);
  if(t==='patrol'){
    B(-3.6,0,6.4,0.5,19.2,20.4,gy,{}); B(-3.6,3.7,6.4,0.5,19.2,20.4,gy,{}); B(-3.6,-3.7,6.4,0.5,19.2,20.4,gy,{}); B(-0.5,0,0.5,4.6,19.2,20.4,gy,{}); B(-7,0,0.5,4.6,19.2,20.4,gy,{});
    B(14.9,0,0.8,6.3,3.6,8.4,[70,72,78],{}); B(14.6,0,0.6,5.0,8.4,9.6,[70,72,78],{});
    B(14.7,0,0.3,4.6,5.2,8.6,[8,8,10],{}); for(i=-2;i<=2;i++) B(14.95,i*1.7,0.1,0.35,5.4,8.4,[90,92,98],{});
    B(14.3,5.4,0.5,1.5,8.0,11.4,hd,{}); B(14.3,-5.4,0.5,1.5,8.0,11.4,hd,{});
    B(14.4,6.7,0.4,0.6,5.2,6.8,[255,170,40],{}); B(14.4,-6.7,0.4,0.6,5.2,6.8,[255,170,40],{});
    B(-14.8,5.8,0.5,0.9,6,13,tl,{}); B(-14.8,-5.8,0.5,0.9,6,13,tl,{});
    B(-15.5,0,1.3,3.2,6,14,dk,{}); B(-16.8,0,0.2,2.1,8,12,[150,152,158],{});
    B(15.0,0,0.2,2.6,3.8,4.8,[235,235,235],{});
    B(8.8,7.5,0.6,0.3,12,21,gy,{}); B(8.8,7.5,0.6,0.3,20,21.4,dk,{});
    B(0,7.7,8.2,0.7,3.4,4.4,gy,{}); B(0,-7.7,8.2,0.7,3.4,4.4,gy,{});
    B(7.4,7.3,0.9,0.5,13.6,15.6,col,{}); B(7.4,-7.3,0.9,0.5,13.6,15.6,col,{});
    B(7.5,0,3.5,2.0,13.0,13.2,[8,8,10],{}); // hood scoop
  } else if(t==='mx5'){
    B(-0.8,0,4.0,4.6,5.2,7.0,[16,16,18],{roof:[28,24,24]});
    B(-2.0,2.4,0.9,1.5,7.0,10.6,[36,34,40],{}); B(-2.0,-2.4,0.9,1.5,7.0,10.6,[36,34,40],{});
    B(-3.0,2.4,0.4,1.1,10.6,11.2,[36,34,40],{}); B(-3.0,-2.4,0.4,1.1,10.6,11.2,[36,34,40],{});
    B(-4.8,3.0,0.6,0.7,7.7,11.8,col,{}); B(-4.8,-3.0,0.6,0.7,7.7,11.8,col,{});
    B(2.9,0,0.2,5.6,7.4,10.9,dk,{}); // windscreen frame (behind glass)
    B(4.0,6.4,0.7,0.45,6.8,8.2,col,{}); B(4.0,-6.4,0.7,0.45,6.8,8.2,col,{});
    B(13.7,0,0.3,3.6,3.0,5.0,[8,8,10],{}); for(i=-2;i<=2;i++) B(13.9,i*1.3,0.1,0.25,3.2,4.8,[90,92,98],{});
    B(11.6,4.7,1.2,1.4,6.3,8.1,hd,{}); B(11.6,-4.7,1.2,1.4,6.3,8.1,hd,{});
    B(13.3,5.6,0.5,1.2,3.4,4.8,[255,190,60],{}); B(13.3,-5.6,0.5,1.2,3.4,4.8,[255,190,60],{});
    B(-13.1,4.6,0.5,1.9,4.4,6.6,tl,{}); B(-13.1,-4.6,0.5,1.9,4.4,6.6,tl,{});
    B(-13.3,2.2,0.6,0.8,2.6,3.8,[170,172,178],{}); B(-13.3,-2.2,0.6,0.8,2.6,3.8,[170,172,178],{});
    B(-13.2,0,0.2,2.0,3.8,5.0,[235,235,235],{}); B(14.0,0,0.2,2.4,2.8,3.8,[235,235,235],{});
  } else {
    B(-9.0,0,0.5,5.0,8.2,8.5,col,{});
    B(-11.6,5.0,0.4,0.5,7.4,8.8,dk,{}); B(-11.6,-5.0,0.4,0.5,7.4,8.8,dk,{});
    B(-12.3,0,1.6,6.0,8.7,9.5,col,{}); B(-13.7,0,0.15,5.6,8.7,9.5,[8,8,10],{});
    B(13.8,0,0.3,4.6,3.0,5.0,[8,8,10],{}); for(i=-2;i<=2;i++) B(14.0,i*1.5,0.1,0.25,3.2,4.8,[80,82,88],{});
    B(13.7,0,0.9,6.4,2.3,3.0,dk,{});
    B(12.0,4.7,1.0,1.5,5.2,6.9,hd,{}); B(12.0,-4.7,1.0,1.5,5.2,6.9,hd,{});
    B(13.4,5.9,0.5,1.0,3.2,4.6,[255,190,60],{}); B(13.4,-5.9,0.5,1.0,3.2,4.6,[255,190,60],{});
    B(-13.5,4.8,0.5,1.7,5.4,7.0,tl,{}); B(-13.5,-4.8,0.5,1.7,5.4,7.0,tl,{});
    B(-13.7,2.2,0.7,0.8,2.6,3.8,[170,172,178],{}); B(-13.7,-2.2,0.7,0.8,2.6,3.8,[170,172,178],{});
    B(4.4,6.9,1.0,0.3,5.0,6.4,dk,{}); B(4.4,-6.9,1.0,0.3,5.0,6.4,dk,{});
    B(5.6,6.3,0.7,0.45,7.8,9.2,col,{}); B(5.6,-6.3,0.7,0.45,7.8,9.2,col,{});
    B(14.0,0,0.2,2.4,3.6,4.6,[235,235,235],{}); B(-13.8,0,0.2,2.4,5.4,6.4,[235,235,235],{});
  }
  if(brk&&Q>=1){ var bf=depth(x-c*14,y-s*14); if(bf>20){ var sc=F/bf, sx=W/2+((x-c*14-cam.x)*cam.rx+(y-s*14-cam.y)*cam.ry)*sc, sy=cam.hy+(cam.cz-5)*sc; var gg=g.createRadialGradient(sx,sy,0,sx,sy,22*sc+4); gg.addColorStop(0,'rgba(255,60,40,0.7)'); gg.addColorStop(1,'rgba(255,60,40,0)'); g.fillStyle=gg; g.fillRect(sx-30*sc-4,sy-30*sc-4,60*sc+8,60*sc+8); } }
}
var drawCarOld=drawCar;
drawCar=function(x,y,a,col,player,brk){
  var d=depth(x,y); if(d>420||Q<1){ return drawCarOld(x,y,a,col,player,brk); }
  var c=Math.cos(a), s=Math.sin(a), P=PROF.sedan;
  wheel3(x,y,a,8,(c*0+1)*-6.3,3.3,2.4,0,0); loft(x,y,a,P.body,col,[],0,1); loft(x,y,a,P.cab,GLASS,[GLASS,col,GLASS],0,0);
  wheel3(x,y,a,8,6.3,3.3,2.4,0,0); wheel3(x,y,a,-8,6.3,3.3,2.4,0,0); wheel3(x,y,a,-8,-6.3,3.3,2.4,0,0);
  obox2(x,y,a,-13.4,3.6,0.6,1.4,3,5,brk?[255,50,40]:[150,20,20],{}); obox2(x,y,a,-13.4,-3.6,0.6,1.4,3,5,brk?[255,50,40]:[150,20,20],{});
  obox2(x,y,a,13.2,3.8,0.6,1.4,3,5,[255,244,190],{}); obox2(x,y,a,13.2,-3.8,0.6,1.4,3,5,[255,244,190],{});
};
var selSaved=0; try{ selSaved=+(localStorage.getItem('cr_car')||0)|0; }catch(e){} G.sel=(selSaved>=0&&selSaved<3)?selSaved:0; G.car=CARS[G.sel]; G.selT=0;
function enterSelect(){ G.state='select'; G.selT=0; G.pl={x:-480,y:-RW/4,a:0,v:0}; G.traffic=[]; G.cpt=null; A.sfx('blip'); }
// ---------- start ----------
function start(){
  G.level=Math.max(1,A.lvl()); G.cp=(G.level-1)*4; G.score=0; G.time=45; G.nitro=100; G.msg='GO!'; G.msgT=1.5; G.hitT=0;
  G.pl={x:-60,y:-RW/4,a:0,v:0}; G.camA=0; cam.x=G.pl.x-CD; cam.y=G.pl.y; cam.a=0;
  G.traffic=[]; for(var i=0;i<16;i++){ var c={}; spawnTraffic(c,true); G.traffic.push(c); }
  newCp(); G.state='play'; A.sfx('select'); A.music(TUNE);
}
A.onKey(function(k,d){
  if(!d) return;
  if(G.state==='ready'){ if(k==='ok') enterSelect(); else if((k==='up'||k==='down')&&A.lvl()>1){ A.clearLvl(); enterSelect(); } return; }
  if(G.state==='select'){ if(k==='left') { G.sel=(G.sel+2)%3; G.selT=0; A.sfx('blip'); } else if(k==='right'){ G.sel=(G.sel+1)%3; G.selT=0; A.sfx('blip'); } else if(k==='ok'){ G.car=CARS[G.sel]; try{ localStorage.setItem('cr_car',String(G.sel)); }catch(e){} start(); } else if(k==='up'){ G.state='ready'; G.pl=null; } return; }
  if(G.state==='over'){ if(k==='ok'&&G.overT>1) G.state='ready'; return; }
  if(G.state==='play'&&k==='ok'&&G.honkT<=0){ G.honkT=0.5; var hh=G.car.horn; A.tone(hh[0],0.25,'square',0.18); A.tone(hh[1],0.25,'square',0.14); }
});
function crash(sp,big){
  if(G.hitT>0) return; G.hitT=0.6; G.shake=Math.min(0.5,sp/300); A.sfx(sp>140?'explode':'hit');
  if(sp>150){ var pen=(big?2:1.5)*G.car.tough; pen=Math.round(pen*10)/10; G.time=Math.max(0,G.time-pen); G.msg='CRASH  -'+pen+'s'; G.msgT=1.0; }
}
var qAvg=0.0167,qT=0,qLast=0;
function update(dt){
  G.t+=dt; if(G.state==='play'){ qAvg=qAvg*0.96+dt*0.04; qT+=dt; qLast+=dt; if(qT>1.5){ qT=0; if(qAvg>0.023&&Q>0){ Q--; qLast=0; } else if(qAvg<0.0185&&Q<2&&qLast>8){ Q++; qLast=0; } DRAW=DRAWQ[Q]; FOGD=DRAW-380; } } if(G.state==='over') G.overT+=dt;
  if(G.state==='select'){ G.wr=(G.wr||0)+dt*2.5; G.selT+=dt; G.car=CARS[G.sel]; var oa=G.t*0.55, pp=G.pl; cam.cz=21; cam.a=oa; cam.x=pp.x-Math.cos(oa)*52; cam.y=pp.y-Math.sin(oa)*52; return; }
  cam.cz=CZ;
  if(G.state==='play') G.wr=(G.wr||0)+G.pl.v*dt/4;
  if(G.state==='ready') { cam.x=Math.cos(G.t*0.15)*420; cam.y=Math.sin(G.t*0.15)*420; cam.a=G.t*0.15+Math.PI/2+0.4; return; }
  if(G.state!=='play') return;
  var p=G.pl, h=A.held, i;
  G.time-=dt; if(G.honkT>0) G.honkT-=dt; if(G.hitT>0) G.hitT-=dt; if(G.shake>0) G.shake-=dt; if(G.msgT>0) G.msgT-=dt;
  var vmax=G.car.vmax, nit=false;
  if(h.up&&G.nitro>2){ nit=true; G.nitro-=38*dt; vmax=G.car.nit; } else G.nitro=Math.min(100,G.nitro+10*dt);
  if(h.down){ if(p.v>0) p.v=Math.max(0,p.v-480*dt); else p.v=Math.max(-70,p.v-200*dt); }
  else if(p.v<vmax) p.v=Math.min(vmax,p.v+(nit?G.car.acc*1.9:G.car.acc)*dt); else p.v=Math.max(vmax,p.v-200*dt);
  var st=(h.left?1:0)-(h.right?1:0);
  p.a+=st*2.3*G.car.steer*Math.min(1,Math.max(0.2,Math.abs(p.v)/90))/(1+Math.abs(p.v)/420)*dt*(p.v<0?-1:1);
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
function hull(pts){ pts.sort(function(a,b){ return a[0]-b[0]||a[1]-b[1]; }); function cr(o,a,b){ return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); }
  var lo=[],up=[],i; for(i=0;i<pts.length;i++){ while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],pts[i])<=0) lo.pop(); lo.push(pts[i]); }
  for(i=pts.length-1;i>=0;i--){ while(up.length>=2&&cr(up[up.length-2],up[up.length-1],pts[i])<=0) up.pop(); up.push(pts[i]); }
  up.pop(); lo.pop(); return lo.concat(up); }
function wrapA(x){ return ((x+Math.PI*3)%(Math.PI*2))-Math.PI; }
var SUNA=0.53, CLOUDS=[]; for(var ci=0;ci<9;ci++) CLOUDS.push({az:ci*0.7+hs(ci,1,1),y:40+hs(ci,2,2)*130,s:0.7+hs(ci,3,3)*0.9});
function drawSky(){
  var hy=cam.hy, gr=g.createLinearGradient(0,0,0,hy); gr.addColorStop(0,'#2a63bd'); gr.addColorStop(0.6,'#7fb0e4'); gr.addColorStop(1,'rgb('+SKY[0]+','+SKY[1]+','+SKY[2]+')'); g.fillStyle=gr; g.fillRect(0,0,W,Math.ceil(hy)+1);
  var sd=wrapA(SUNA-cam.a), sx=W/2-sd*F;
  if(Math.abs(sd)<1.3){ var sy=hy-120; var sg=g.createRadialGradient(sx,sy,0,sx,sy,260); sg.addColorStop(0,'rgba(255,248,214,0.95)'); sg.addColorStop(0.12,'rgba(255,240,190,0.6)'); sg.addColorStop(1,'rgba(255,230,170,0)'); g.fillStyle=sg; g.fillRect(sx-260,sy-260,520,520); }
  if(Q>=1){
    g.fillStyle='rgba(255,255,255,0.75)';
    for(var k=0;k<CLOUDS.length;k++){ var cl=CLOUDS[k], d=wrapA(cl.az-cam.a-G.t*0.01), cx=W/2-d*F; if(cx<-200||cx>W+200) continue; var r=34*cl.s;
      g.beginPath(); g.arc(cx,cl.y,r,0,6.3); g.arc(cx+r*1.1,cl.y+r*0.15,r*0.8,0,6.3); g.arc(cx-r*1.1,cl.y+r*0.2,r*0.75,0,6.3); g.arc(cx+r*0.3,cl.y-r*0.5,r*0.7,0,6.3); g.fill(); }
    for(var s=0;s<48;s++){ var az=s*0.131, d2=wrapA(az-cam.a), x2=W/2-d2*F; if(x2<-60||x2>W+60) continue; var hh=22+hs(s,7,7)*58; g.fillStyle='rgb('+(SKY[0]-28)+','+(SKY[1]-22)+','+(SKY[2]-12)+')'; g.fillRect(x2-34,hy-hh,68,hh+1); }
  }
}
function drawWorld(){
  var sh=G.shake>0?(Math.random()-0.5)*G.shake*14:0; cam.hy=(G.state==='select'?150:HY)+sh; setCam();
  var R=DRAW+120, cx=cam.x, cy=cam.y, i, j, k, p=G.pl;
  var i0=Math.floor((cx-R)/P), i1=Math.ceil((cx+R)/P), j0=Math.floor((cy-R)/P), j1=Math.ceil((cy+R)/P);
  drawSky();
  g.fillStyle='rgb(132,132,128)'; g.fillRect(0,cam.hy,W,H-cam.hy);
  var S=P-RW;
  // collect objects
  var items=[];
  for(i=i0;i<=i1;i++) for(j=j0;j<=j1;j++){ var b=block(i,j), bd=depth(b.x0+S/2,b.y0+S/2); if(bd<-260||bd>DRAW+260) continue;
    var bl=((b.x0+S/2-cam.x)*cam.rx+(b.y0+S/2-cam.y)*cam.ry); if(Math.abs(bl)>bd+S) continue;
    if(Q>=1){ poly([[b.x0,b.y0,0],[b.x0+S,b.y0,0],[b.x0+S,b.y0+S,0],[b.x0,b.y0+S,0]],b.park?fogc([84,140,70],bd,1):fogc([168,166,158],bd,1));
      if(b.park&&Q>=2) poly([[b.x0+22,b.y0+22,0],[b.x0+S-22,b.y0+22,0],[b.x0+S-22,b.y0+S-22,0],[b.x0+22,b.y0+S-22,0]],fogc([92,152,76],bd,1)); }
    else if(b.park) poly([[b.x0,b.y0,0],[b.x0+S,b.y0,0],[b.x0+S,b.y0+S,0],[b.x0,b.y0+S,0]],fogc([84,140,70],bd,1));
    for(k=0;k<b.bl.length;k++){ var q=b.bl[k], mx=(q.x0+q.x1)/2, my=(q.y0+q.y1)/2, d=depth(mx,my); if(d<-200||d>DRAW+150) continue; var lat=(mx-cam.x)*cam.rx+(my-cam.y)*cam.ry; if(Math.abs(lat)>d+170) continue; items.push({d:d,t:0,q:q}); }
    for(k=0;k<b.trees.length;k++){ var tr=b.trees[k], dt2=depth(tr.x,tr.y); if(dt2<-30||dt2>DRAW) continue; items.push({d:dt2,t:1,x:tr.x,y:tr.y}); }
    if(Q>=1&&bd<560&&G.state!=='select'){ var lp=[[b.x0+3,b.y0+3],[b.x0+S-3,b.y0+3],[b.x0+3,b.y0+S-3],[b.x0+S-3,b.y0+S-3]]; for(k=0;k<4;k++){ var ld=depth(lp[k][0],lp[k][1]); if(ld>-20) items.push({d:ld,t:3,x:lp[k][0],y:lp[k][1]}); } } }
  if(p){ items.push({d:depth(p.x,p.y),t:2,x:p.x,y:p.y,a:p.a,col:[225,35,45],pl:1,brk:A.held.down&&p.v>0});
    for(k=0;k<G.traffic.length;k++){ var c=G.traffic[k], dc2=depth(c.x,c.y); if(dc2<-30||dc2>DRAW) continue; items.push({d:dc2,t:2,x:c.x,y:c.y,a:c.ang,col:c.col,brk:c.brk}); } }
  // roads
  var road='rgb(54,57,64)', y, x;
  for(j=j0;j<=j1;j++){ y=j*P; poly([[cx-R,y-RW/2,0],[cx+R,y-RW/2,0],[cx+R,y+RW/2,0],[cx-R,y+RW/2,0]],road); }
  for(i=i0;i<=i1;i++){ x=i*P; poly([[x-RW/2,cy-R,0],[x+RW/2,cy-R,0],[x+RW/2,cy+R,0],[x-RW/2,cy+R,0]],road); }
  // intersections slightly different asphalt
  if(Q>=1){ for(i=i0;i<=i1;i++) for(j=j0;j<=j1;j++){ var id=depth(i*P,j*P); if(id<-120||id>DRAW) continue; poly([[i*P-RW/2,j*P-RW/2,0],[i*P+RW/2,j*P-RW/2,0],[i*P+RW/2,j*P+RW/2,0],[i*P-RW/2,j*P+RW/2,0]],fogc([62,65,72],id,1)); } }
  // edge lines + dashes
  var DL=DRAW-80;
  if(Q>=1){ var ec='rgb(210,210,205)';
    for(j=j0;j<=j1;j++){ y=j*P; for(i=i0;i<=i1;i++){ var xa=i*P+RW/2, xb=(i+1)*P-RW/2, ed=depth((xa+xb)/2,y); if(ed<-200||ed>DL) continue; var ef=fogc([210,210,205],ed,1);
      poly([[xa,y-RW/2+3,0],[xb,y-RW/2+3,0],[xb,y-RW/2+4.4,0],[xa,y-RW/2+4.4,0]],ef); poly([[xa,y+RW/2-4.4,0],[xb,y+RW/2-4.4,0],[xb,y+RW/2-3,0],[xa,y+RW/2-3,0]],ef); } }
    for(i=i0;i<=i1;i++){ x=i*P; for(j=j0;j<=j1;j++){ var ya=j*P+RW/2, yb=(j+1)*P-RW/2, ed2=depth(x,(ya+yb)/2); if(ed2<-200||ed2>DL) continue; var ef2=fogc([210,210,205],ed2,1);
      poly([[x-RW/2+3,ya,0],[x-RW/2+4.4,ya,0],[x-RW/2+4.4,yb,0],[x-RW/2+3,yb,0]],ef2); poly([[x+RW/2-4.4,ya,0],[x+RW/2-3,ya,0],[x+RW/2-3,yb,0],[x+RW/2-4.4,yb,0]],ef2); } } }
  for(j=j0;j<=j1;j++){ var yy=j*P; for(var x2=Math.floor((cx-R)/50)*50;x2<cx+R;x2+=50){ var m=((x2%P)+P)%P; if(m<RW/2+8||m>P-RW/2-8) continue; var f=depth(x2,yy); if(f<-30||f>DL) continue; poly([[x2,yy-1.2,0],[x2+26,yy-1.2,0],[x2+26,yy+1.2,0],[x2,yy+1.2,0]],fogc([240,205,70],f,1)); } }
  for(i=i0;i<=i1;i++){ var xx=i*P; for(var y2=Math.floor((cy-R)/50)*50;y2<cy+R;y2+=50){ var m2=((y2%P)+P)%P; if(m2<RW/2+8||m2>P-RW/2-8) continue; var f2=depth(xx,y2); if(f2<-30||f2>DL) continue; poly([[xx-1.2,y2,0],[xx+1.2,y2,0],[xx+1.2,y2+26,0],[xx-1.2,y2+26,0]],fogc([240,205,70],f2,1)); } }
  // crosswalks
  if(Q>=1){ for(i=i0;i<=i1;i++) for(j=j0;j<=j1;j++){ var cd=depth(i*P,j*P); if(cd<-60||cd>520) continue; var X=i*P, Y=j*P, cc=fogc([225,225,220],cd,1), st;
      for(st=-40;st<=40;st+=10){ poly([[X+RW/2+4,Y+st-2.2,0],[X+RW/2+14,Y+st-2.2,0],[X+RW/2+14,Y+st+2.2,0],[X+RW/2+4,Y+st+2.2,0]],cc); poly([[X-RW/2-14,Y+st-2.2,0],[X-RW/2-4,Y+st-2.2,0],[X-RW/2-4,Y+st+2.2,0],[X-RW/2-14,Y+st+2.2,0]],cc);
        poly([[X+st-2.2,Y+RW/2+4,0],[X+st+2.2,Y+RW/2+4,0],[X+st+2.2,Y+RW/2+14,0],[X+st-2.2,Y+RW/2+14,0]],cc); poly([[X+st-2.2,Y-RW/2-14,0],[X+st+2.2,Y-RW/2-14,0],[X+st+2.2,Y-RW/2-4,0],[X+st-2.2,Y-RW/2-4,0]],cc); } } }
  // shadows (sun from +x,+y so shadows fall toward -x,-y)
  if(Q>=1){ g.fillStyle='rgba(10,12,24,0.30)';
    for(k=0;k<items.length;k++){ var it0=items[k];
      if(it0.t===0&&it0.d<(Q>=2?760:520)){ var q0=it0.q, ox=-0.62*q0.h*0.75, oy=-0.36*q0.h*0.75, pts=[[q0.x0,q0.y0],[q0.x1,q0.y0],[q0.x1,q0.y1],[q0.x0,q0.y1],[q0.x0+ox,q0.y0+oy],[q0.x1+ox,q0.y0+oy],[q0.x1+ox,q0.y1+oy],[q0.x0+ox,q0.y1+oy]];
        polyA(hull(pts)); }
      else if(it0.t===2&&it0.d<520){ var ca=it0.a, cc2=Math.cos(ca), ss2=Math.sin(ca), sx2=it0.x-3, sy2=it0.y-2; polyA([[sx2+cc2*14-ss2*7.5,sy2+ss2*14+cc2*7.5],[sx2+cc2*14+ss2*7.5,sy2+ss2*14-cc2*7.5],[sx2-cc2*14+ss2*7.5,sy2-ss2*14-cc2*7.5],[sx2-cc2*14-ss2*7.5,sy2-ss2*14+cc2*7.5]]); }
      else if(it0.t===1&&it0.d<420){ polyA([[it0.x-9,it0.y-9],[it0.x+9,it0.y-9],[it0.x+9,it0.y+9],[it0.x-9,it0.y+9]].map(function(v){ return [v[0]-8,v[1]-5]; })); } } }
  // haze
  var hz=g.createLinearGradient(0,cam.hy-6,0,cam.hy+140); hz.addColorStop(0,'rgba('+SKY[0]+','+SKY[1]+','+SKY[2]+',1)'); hz.addColorStop(1,'rgba('+SKY[0]+','+SKY[1]+','+SKY[2]+',0)'); g.fillStyle=hz; g.fillRect(0,cam.hy-6,W,146);
  items.sort(function(a,b){ return b.d-a.d; });
  for(k=0;k<items.length;k++){ var it=items[k];
    if(it.t===0){ var q2=it.q, aw=Math.floor(hs(Math.floor(q2.x0),Math.floor(q2.y0),9)*6), top=q2.h;
      box(q2.x0,q2.y0,q2.x1,q2.y1,0,q2.h,q2.col,{win:1,aw:aw,roof:[96,96,102]});
      if(Q>=1&&q2.h>110){ var ins=16, lc=[Math.min(255,q2.col[0]*1.12),Math.min(255,q2.col[1]*1.12),Math.min(255,q2.col[2]*1.12)]; top=q2.h*1.2; box(q2.x0+ins,q2.y0+ins,q2.x1-ins,q2.y1-ins,q2.h,top,lc,{roof:[110,110,116]}); }
      if(Q>=1&&q2.h>150){ var mx2=(q2.x0+q2.x1)/2,my2=(q2.y0+q2.y1)/2; box(mx2-1,my2-1,mx2+1,my2+1,top,top+36,[96,96,100],{}); box(mx2-1.4,my2-1.4,mx2+1.4,my2+1.4,top+36,top+40,[255,60,50],{}); } }
    else if(it.t===1){ box(it.x-1.5,it.y-1.5,it.x+1.5,it.y+1.5,0,10,[100,70,40],{}); box(it.x-9,it.y-9,it.x+9,it.y+9,10,26,[44,122,56],{roof:[70,160,80]}); if(Q>=1) box(it.x-6,it.y-6,it.x+6,it.y+6,26,38,[56,142,66],{roof:[84,176,92]}); }
    else if(it.t===3){ box(it.x-0.9,it.y-0.9,it.x+0.9,it.y+0.9,0,30,[80,82,88],{}); box(it.x-2.4,it.y-2.4,it.x+2.4,it.y+2.4,30,32,[255,240,190],{});
      if(Q>=1&&it.d>20&&it.d<420){ var sc3=F/it.d, lx=W/2+((it.x-cam.x)*cam.rx+(it.y-cam.y)*cam.ry)*sc3, ly=cam.hy-(31-cam.cz)*sc3; var lg=g.createRadialGradient(lx,ly,0,lx,ly,16*sc3+3); lg.addColorStop(0,'rgba(255,240,180,0.55)'); lg.addColorStop(1,'rgba(255,240,180,0)'); g.fillStyle=lg; g.fillRect(lx-18*sc3-3,ly-18*sc3-3,36*sc3+6,36*sc3+6); } }
    else if(it.pl){ if(!spr(G.car.id,it.x,it.y,it.a,it.brk)) drawPlayer(it); } else { var ti='t'+(((it.col[0]+it.col[2])|0)%3); if(!spr(ti,it.x,it.y,it.a,it.brk)) drawCar(it.x,it.y,it.a,it.col,0,it.brk); }
  }
  // checkpoint beam
  if(G.cpt&&G.state==='play'){ var ct=G.cpt, pu=0.6+0.4*Math.sin(G.t*6);
    var seg=18; var ring=[]; for(k=0;k<seg;k++){ var an=k/seg*6.283+G.t*1.5; ring.push([ct.x+Math.cos(an)*48,ct.y+Math.sin(an)*48]); }
    for(k=0;k<seg;k+=2){ var r1=ring[k], r2=ring[(k+1)%seg]; poly([[r1[0],r1[1],0.5],[r2[0],r2[1],0.5],[r2[0],r2[1],7],[r1[0],r1[1],7]],'rgba(80,255,255,'+(0.55+0.3*pu)+')'); }
    var ff=depth(ct.x,ct.y); if(ff>0){ var sc=F/ff, bx=W/2+((ct.x-cam.x)*cam.rx+(ct.y-cam.y)*cam.ry)*sc, top2=cam.hy-(170-cam.cz)*sc, bot=cam.hy+cam.cz*sc, bw=Math.max(3,26*sc);
      var gl=g.createLinearGradient(0,top2,0,bot); gl.addColorStop(0,'rgba(80,255,255,0)'); gl.addColorStop(1,'rgba(80,255,255,'+(0.5*pu+0.2)+')'); g.fillStyle=gl; g.fillRect(bx-bw/2,top2,bw,bot-top2);
      if(Q>=1){ var rg=g.createRadialGradient(bx,bot,0,bx,bot,60*sc+4); rg.addColorStop(0,'rgba(120,255,255,0.45)'); rg.addColorStop(1,'rgba(120,255,255,0)'); g.fillStyle=rg; g.fillRect(bx-70*sc-4,bot-70*sc-4,140*sc+8,140*sc+8); } } }
  // speed lines
  if(G.pl&&G.state==='play'&&G.pl.v>230&&Q>=1){ var amt=Math.min(1,(G.pl.v-230)/120); g.strokeStyle='rgba(255,255,255,'+(0.18*amt)+')'; g.lineWidth=2; g.beginPath(); for(k=0;k<14;k++){ var an2=Math.random()*6.283, r0=330+Math.random()*120, r1=r0+80+Math.random()*120*amt; g.moveTo(W/2+Math.cos(an2)*r0*1.5,H/2+Math.sin(an2)*r0*0.9); g.lineTo(W/2+Math.cos(an2)*r1*1.5,H/2+Math.sin(an2)*r1*0.9); } g.stroke(); }
  // vignette
  var vg=g.createRadialGradient(W/2,H/2,H*0.55,W/2,H/2,H*1.05); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(10,10,30,0.38)'); g.fillStyle=vg; g.fillRect(0,0,W,H);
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
function drawSelect(){
  var C=CARS[G.sel], i;
  g.fillStyle='rgba(6,8,20,0.55)'; g.fillRect(0,0,W,96); g.fillRect(0,470,W,H-470);
  A.text(g,'CHOOSE YOUR CAR',W/2,62,50,'#ffd54f','center'); A.text(g,'Models via Sketchfab, CC BY 4.0: Nieve5677 (86), Res1n (MX-5), DR1KING100K (Patrol). Recoloured, rendered to images.',W/2,86,14,'#8c9bc4','center');
  A.text(g,C.name,W/2,520,40,'#fff','center'); A.text(g,C.sub,W/2,556,24,'#c8d4f5','center');
  var lab=['TOP SPEED','HANDLING','ACCELERATION','TOUGHNESS'];
  for(i=0;i<4;i++){ var bx=i<2?210:690, by=592+(i%2)*44; A.text(g,lab[i],bx,by+16,20,'#9fb4e8','left'); g.fillStyle='rgba(255,255,255,0.15)'; g.fillRect(bx+200,by,230,18); g.fillStyle='#69f0ae'; g.fillRect(bx+200,by,230*C.st[[0,1,2,3][i]],18); }
  var pulse=0.5+0.5*Math.sin(G.t*5);
  g.globalAlpha=0.5+0.5*pulse; A.text(g,'<',90,300,110,'#fff','center'); A.text(g,'>',W-90,300,110,'#fff','center'); g.globalAlpha=1;
  for(i=0;i<3;i++){ A.circ(g,W/2-30+i*30,128,i===G.sel?9:5,i===G.sel?'#ffd54f':'#6b7690'); }
  A.text(g,'Left / Right: change car     OK: drive     Up: back',W/2,H-14,22,'#ffe08a','center');
}
function draw(){
  drawWorld();
  if(G.state==='select'){ drawSelect(); return; }
  if(G.state==='ready'){ g.fillStyle='rgba(5,8,20,0.55)'; g.fillRect(0,0,W,H);
    A.text(g,'CITY RUSH',W/2,200,96,'#ffd54f','center');
    A.text(g,'Pick your car next: Patrol, MX-5 or 86.',W/2,246,26,'#69f0ae','center');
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
