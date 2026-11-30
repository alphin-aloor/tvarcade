(function(){
var g=A.init(), W=A.W,H=A.H;
var TUNE={bpm:150,wave:'square',vol:0.045,notes:[[64,1],[64,1],[67,1],[64,1],[69,2],[67,2],[64,1],[64,1],[67,1],[71,1],[72,2],[71,2],[69,1],[69,1],[72,1],[69,1],[74,2],[72,2],[67,1],[67,1],[71,1],[67,1],[72,2],[71,2]],bass:[[40,1],[40,1],[47,1],[40,1],[45,1],[45,1],[52,1],[45,1],[43,1],[43,1],[50,1],[43,1],[47,1],[47,1],[54,1],[47,1]]};
var TRACKS=[
 [[220,200],[520,120],[860,130],[1120,230],[1160,420],[980,560],[700,520],[560,620],[320,600],[160,430]],
 [[160,200],[620,110],[1100,160],[1170,380],[1000,620],[680,500],[520,640],[240,620],[140,420]],
 [[160,380],[300,170],[560,240],[820,120],[1100,200],[1180,430],[1000,640],[720,540],[480,650],[250,600]]];
var LAPS=3, TW=112;
var G={state:'ready',race:1,pts:0,best:A.best(),cars:[],pl:null,cl:[],t:0,count:0,msg:'',msgT:0,place:0,fx:[],over:'',decor:[],ts:0,eng:0};
function cr(p0,p1,p2,p3,t){ var t2=t*t,t3=t2*t; return [0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]; }
function buildTrack(){
  var P=TRACKS[(G.race-1)%TRACKS.length], n=P.length, cl=[];
  for(var i=0;i<n;i++){ for(var k=0;k<24;k++) cl.push(cr(P[(i+n-1)%n],P[i],P[(i+1)%n],P[(i+2)%n],k/24)); }
  G.cl=cl; G.decor=[]; var seed=G.race*977; function rnd(){ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; }
  for(var d=0;d<70;d++){ var x=rnd()*W,y=rnd()*H; if(dist(x,y).d>TW*0.5+40) G.decor.push({x:x,y:y,r:12+rnd()*14,k:rnd()<0.8?0:1}); }
}
function dist(x,y,hint){ var best=1e9,bi=0,cl=G.cl, lo=0, hi=cl.length; if(hint!==undefined){ lo=-40; hi=40; }
  for(var j=lo;j<hi;j++){ var i=hint!==undefined?(hint+j+cl.length)%cl.length:j; var dx=cl[i][0]-x, dy=cl[i][1]-y, d2=dx*dx+dy*dy; if(d2<best){best=d2;bi=i;} }
  return {d:Math.sqrt(best),i:bi}; }
function mkCar(idx,col,isPl,skill){ var s=G.cl[0], t=G.cl[3]; var ang=Math.atan2(t[1]-s[1],t[0]-s[0]); var row=Math.floor(idx/2), side=idx%2?1:-1;
  var x=s[0]-Math.cos(ang)*(30+row*46)+Math.cos(ang+Math.PI/2)*side*22, y=s[1]-Math.sin(ang)*(30+row*46)+Math.sin(ang+Math.PI/2)*side*22;
  var d=dist(x,y); return {x:x,y:y,a:ang,s:0,col:col,pl:isPl,skill:skill,idx:d.i,lap:(d.i>G.cl.length/2?-1:0),prog:d.i/G.cl.length,fin:false,place:0,off:false,ft:0,boost:1,bt:0}; }
function startRace(){
  buildTrack(); var cols=['#e53935','#1e88e5','#fdd835','#43a047'], sk=Math.min(1.0,0.84+G.race*0.02);
  G.cars=[mkCar(3,cols[0],true,1),mkCar(0,cols[1],false,sk+0.02),mkCar(1,cols[2],false,sk),mkCar(2,cols[3],false,sk-0.03)]; G.pl=G.cars[0];
  G.count=3.4; G.t=0; G.over=''; G.fx=[]; G.finished=0; A.music(TUNE);
}
function start(){ G.race=Math.max(1,A.lvl()); G.pts=0; G.state='play'; startRace(); A.sfx('select'); if(G.race>1){ G.msg='Continuing at race '+G.race; G.msgT=2.6; } }
A.onKey(function(k,d){
  if(G.state==='ready'){ if(k==='ok'&&d) start(); else if((k==='up'||k==='down')&&d&&A.lvl()>1){ A.clearLvl(); start(); } return; }
  if(G.state==='play'&&d){ if(k==='left'||k==='right') G.steerT=0.14; if(k==='ok'&&!(G.boostT>0)&&G.nitro>=0.35){ G.boostT=Math.min(2.2,G.nitro*3); A.sfx('nitro'); } }
  if(G.over&&d&&k==='ok'&&G.t>1){ if(G.over==='done'){ G.race++; } startRace(); }
});
var MAXS=430, GRASS=0.38;
function control(c,dt,inp){
  var d=dist(c.x,c.y,c.idx); c.idx=d.i; c.off=d.d>TW/2; var cap=MAXS*c.boost*(c.off?GRASS:1)*(c.pl?1:c.skill);
  if(inp.gas){ c.s+=(c.s<cap?330:-200)*dt; } else if(inp.brake){ c.s-=(c.s>0?620:260)*dt; } else c.s-=Math.sign(c.s)*Math.min(Math.abs(c.s),110*dt);
  if(c.s>cap) c.s-=(c.s-cap)*Math.min(1,dt*3); if(c.s<-120) c.s=-120;
  var st=inp.steer*2.7*Math.max(-1,Math.min(1,c.s/140)); c.a+=st*dt;
  c.x+=Math.cos(c.a)*c.s*dt; c.y+=Math.sin(c.a)*c.s*dt;
  c.x=Math.max(10,Math.min(W-10,c.x)); c.y=Math.max(10,Math.min(H-10,c.y));
  var np=c.idx/G.cl.length; if(c.prog>0.8&&np<0.2){ c.lap++; if(c.pl&&c.lap>0&&c.lap<LAPS) { A.sfx('coin'); G.msg='Lap '+(c.lap+1)+' of '+LAPS; G.msgT=1.2; } } else if(c.prog<0.2&&np>0.8&&c.lap>0){ c.lap--; } c.prog=np;
  if(c.bt>0){ c.bt-=dt; if(c.bt<=0) c.boost=1; }
  return d;
}
function ai(c){
  var n=G.cl.length, ti=(c.idx+10+Math.floor(c.s/40))%n, tg=G.cl[ti], want=Math.atan2(tg[1]-c.y,tg[0]-c.x), da=want-c.a; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI;
  var t2=G.cl[(c.idx+30)%n], t1=G.cl[(c.idx+14)%n], a1=Math.atan2(t1[1]-c.y,t1[0]-c.x), a2=Math.atan2(t2[1]-c.y,t2[0]-c.x), curve=Math.abs(((a2-a1+Math.PI*3)%(Math.PI*2))-Math.PI);
  return {steer:Math.max(-1,Math.min(1,da*2.5)),gas:!(curve>0.5&&c.s>250)&&Math.abs(da)<1.4,brake:curve>0.7&&c.s>300};
}
G.ai=ai;
function carCollide(){
  for(var i=0;i<G.cars.length;i++) for(var j=i+1;j<G.cars.length;j++){ var a=G.cars[i],b=G.cars[j], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy); if(d<30&&d>0){ var nx=dx/d, ny=dy/d, ov=(30-d)/2; a.x-=nx*ov; a.y-=ny*ov; b.x+=nx*ov; b.y+=ny*ov; var tmp=a.s; a.s=a.s*0.85+b.s*0.15; b.s=b.s*0.85+tmp*0.15; if(Math.abs(a.s-b.s)>40&&(a.pl||b.pl)) A.sfx('hit'); } }
}
function update(dt){
  if(G.state!=='play') return; G.t+=dt; if(G.msgT>0) G.msgT-=dt;
  if(G.count>0){ var before=Math.ceil(G.count); G.count-=dt; var after=Math.ceil(G.count); if(after!==before&&after>=1&&after<=3) A.sfx('blip'); if(G.count<=0) A.sfx('win'); if(G.count>0) return; }
  for(var i=0;i<G.cars.length;i++){ var c=G.cars[i]; if(c.fin){ c.s*=0.97; c.x+=Math.cos(c.a)*c.s*dt; c.y+=Math.sin(c.a)*c.s*dt; continue; }
    var inp;
    if(c.pl){ var sd=(A.held.right?1:0)-(A.held.left?1:0); if(sd){ G.lastSd=sd; } else if(G.steerT>0){ sd=G.lastSd||0; } if(G.steerT>0) G.steerT-=dt; inp={gas:A.held.down?0:1,brake:A.held.down?1:0,steer:sd};
      if(G.boostT>0&&G.nitro>0){ G.boostT-=dt; c.boost=1.5; c.bt=0.1; G.nitro=Math.max(0,G.nitro-dt/3); inp.gas=1; inp.brake=0; } else { G.boostT=0; G.nitro=Math.min(1,(G.nitro===undefined?1:G.nitro)+dt/12); } }
    else inp=ai(c);
    if(c.pl&&G.nitro===undefined) G.nitro=1;
    control(c,dt,inp);
    if(c.lap>=LAPS&&!c.fin){ c.fin=true; c.place=++G.finished; if(c.pl){ G.place=c.place; G.over='done'; var gain=[100,60,35,15][c.place-1]; G.pts+=gain; G.gain=gain; if(G.pts>G.best){ G.best=G.pts; A.setBest(G.pts); } A.sfx(c.place===1?'win':'lose'); G.t=0; } } }
  carCollide();
  var pl=G.pl; if(!pl.fin){ G.eng-=dt; if(G.eng<=0){ G.eng=0.09; A.tone(70+Math.abs(pl.s)*0.28,0.1,'sawtooth',pl.off?0.05:0.035); if(pl.off) A.noise(0.08,0.06,900); } }
  if(G.over==='done'){ var allf=true; for(var k=0;k<G.cars.length;k++) if(!G.cars[k].fin) allf=false; if(allf&&G.t>4){} }
  // keep AI finishing after player done
  if(G.over==='done'){ for(var q=1;q<G.cars.length;q++){ var cc=G.cars[q]; if(!cc.fin&&cc.lap>=LAPS){ cc.fin=true; cc.place=++G.finished; } } }
}
G.nitro=1;
function car(g,c){ g.save(); g.translate(c.x,c.y); g.rotate(c.a); g.fillStyle='rgba(0,0,0,0.3)'; g.fillRect(-14,-6,30,16); g.fillStyle='#111'; g.fillRect(-12,-11,9,5); g.fillRect(-12,7,9,5); g.fillRect(6,-11,9,5); g.fillRect(6,7,9,5); g.fillStyle=c.col; A.rr(g,-16,-8,32,16,5); g.fill(); g.fillStyle='rgba(255,255,255,0.85)'; g.fillRect(-2,-6,8,12); g.fillStyle='rgba(0,0,0,0.35)'; g.fillRect(-14,-3,6,6); if(c.pl){ g.fillStyle='#fff'; g.beginPath(); g.moveTo(10,0); g.lineTo(4,-4); g.lineTo(4,4); g.fill(); } g.restore(); }
function draw(g){
  g.fillStyle='#3d8b3d'; g.fillRect(0,0,W,H); g.fillStyle='rgba(0,0,0,0.05)'; for(var y=0;y<H;y+=40) if((y/40)%2) g.fillRect(0,y,W,40);
  if(!G.cl.length) return;
  function strokeTrack(w,col){ g.strokeStyle=col; g.lineWidth=w; g.lineJoin='round'; g.beginPath(); for(var i=0;i<=G.cl.length;i++){ var p=G.cl[i%G.cl.length]; if(i===0) g.moveTo(p[0],p[1]); else g.lineTo(p[0],p[1]); } g.stroke(); }
  strokeTrack(TW+22,'#c62828'); g.setLineDash([26,26]); strokeTrack(TW+22,'#f5f5f5'); g.setLineDash([]); strokeTrack(TW,'#4a4a4f');
  g.setLineDash([22,26]); strokeTrack(3,'rgba(255,255,255,0.45)'); g.setLineDash([]);
  for(var d=0;d<G.decor.length;d++){ var o=G.decor[d]; if(o.k===0){ A.circ(g,o.x+3,o.y+4,o.r,'rgba(0,0,0,0.25)'); A.circ(g,o.x,o.y,o.r,'#1b5e20'); A.circ(g,o.x-3,o.y-3,o.r*0.6,'#2e7d32'); } else { g.fillStyle='#e0c050'; g.fillRect(o.x-14,o.y-8,28,16); g.strokeStyle='#8d6e17'; g.lineWidth=2; g.strokeRect(o.x-14,o.y-8,28,16); } }
  var s=G.cl[0], t=G.cl[3], a=Math.atan2(t[1]-s[1],t[0]-s[0]); g.save(); g.translate(s[0],s[1]); g.rotate(a); for(var k=0;k<8;k++){ for(var m=0;m<2;m++){ g.fillStyle=(k+m)%2?'#fff':'#111'; g.fillRect(-6+m*6,-TW/2+k*(TW/8),6,TW/8); } } g.restore();
  var order=G.cars.slice(); for(var i=0;i<order.length;i++) car(g,order[i]);
  var pl=G.pl, rank=1; for(var j=1;j<G.cars.length;j++){ var c=G.cars[j]; if(c.fin&&!pl.fin||(!c.fin&&!pl.fin&&(c.lap+c.prog>pl.lap+pl.prog))) rank++; }
  A.text(g,'Race '+G.race,40,52,32,'#fff'); A.text(g,'Lap '+Math.max(1,Math.min(LAPS,pl.lap+1))+'/'+LAPS,640,52,32,'#fff','center'); A.text(g,'Position '+(pl.fin?G.place:rank)+'/4',1240,52,32,'#ffe08a','right');
  A.text(g,'Points '+G.pts,40,92,24,'#fff59d'); g.fillStyle='rgba(0,0,0,0.4)'; g.fillRect(40,106,200,12); g.fillStyle='#ffa726'; g.fillRect(40,106,200*G.nitro,12); A.text(g,'NITRO',250,118,16,'#fff');
  A.text(g,pl.off?'Off track - slow!':'Auto gas   Left/Right: steer   Down: brake   OK: nitro boost',640,704,22,pl.off?'#ffab91':'rgba(255,255,255,0.85)','center');
  if(G.count>0) A.text(g,G.count>3?'':''+Math.ceil(G.count),640,380,150,'#fff','center'); else if(G.count>-0.8&&G.state==='play') A.text(g,'GO!',640,380,120,'#69f0ae','center');
  if(G.msgT>0) A.text(g,G.msg,640,160,44,'#fff','center');
  if(G.over==='done'){ A.panel(g,['','1ST PLACE','2ND PLACE','3RD PLACE','4TH PLACE'][G.place],['+'+G.gain+' points   Total '+G.pts+'   Best '+G.best,'Press OK for the next race']); }
  if(G.state==='ready') A.panel(g,'RURAL RACER',['Auto gas   Left/Right: steer   Down: brake   OK: nitro boost','Three laps. Stay on the tarmac, grass slows you right down.','Best '+G.best,'Press OK to start']);
}
A.run({update:update,draw:draw}); window.__G=G; A.lvlName='race'; A.lvlFn=function(){ return G.race+(G.over==='done'?1:0); }; window.__start=start;
})();
