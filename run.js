(function(){
var g=A.init(), W=A.W,H=A.H, N=8, CX=640, CY=330, RS=700, NEAR=2.2;
var TUNE={bpm:164,wave:'sawtooth',vol:0.035,notes:[[57,1],[0,1],[57,1],[60,1],[0,1],[57,1],[64,1],[0,1],[62,1],[0,1],[60,1],[0,1],[59,2],[57,1],[0,1],[57,1],[60,1],[0,1],[57,1],[69,1],[0,1],[67,1],[0,1],[64,1],[0,1],[62,2]],bass:[[33,1],[33,1],[33,1],[33,1],[36,1],[36,1],[36,1],[36,1],[31,1],[31,1],[31,1],[31,1],[38,1],[38,1],[38,1],[38,1]]};
var G={state:'ready',D:0,face:0,ang:0,h:0,vh:0,rows:[],safe:[],v:5,fall:0,cd:0,best:A.best(),score:0,stars:[],shake:0};
for(var i=0;i<80;i++) G.stars.push({a:Math.random()*6.283,r:Math.random(),z:Math.random()});
function genRow(k){
  if(k<10){ G.rows[k]=[1,1,1,1,1,1,1,1]; G.safe[k]=0; return; }
  var s=G.safe[k-1];
  if(k>=1&&(k-G.lastShift)>=3&&Math.random()<0.25){ s=(s+(Math.random()<0.5?1:-1)+N)%N; G.lastShift=k; }
  G.safe[k]=s;
  var diff=Math.min(1,k/400), row=[1,1,1,1,1,1,1,1];
  if(Math.random()<0.35+0.4*diff){ var cnt=1+Math.floor(Math.random()*(2+diff*3)); for(var j=0;j<cnt;j++){ var f=Math.floor(Math.random()*N); if(f!==s) row[f]=0; } }
  if(Math.random()<0.08){ for(var q=0;q<N;q++) if(q!==s&&Math.random()<0.7) row[q]=0; }
  G.rows[k]=row;
}
G.lastShift=0;
function row(k){ if(k<0) return [1,1,1,1,1,1,1,1]; while(G.rows.length<=k) genRow(G.rows.length); return G.rows[k]; }
function start(){ G.state='play'; G.D=0; G.face=0; G.ang=0; G.h=0; G.vh=0; G.rows=[]; G.safe=[]; G.lastShift=0; G.fall=0; G.v=5; G.score=0; G.checked=0; A.music(TUNE); A.sfx('select'); }
A.onKey(function(k,d){
  if(G.state==='ready'||G.state==='over'){ if(k==='ok'&&d&&(G.state==='ready'||G.fall>=1)) start(); return; }
  if(G.state!=='play'||!d) return;
  if(k==='ok'&&G.h<=0.001&&G.fall===0){ G.vh=4.6; A.sfx('jump'); }
  else if((k==='left'||k==='right')&&G.fall===0){ G.face=(G.face+(k==='right'?-1:1)+N)%N; A.sfx('click'); }
});
function update(dt){
  if(G.state==='over'){ G.fall+=dt; return; }
  if(G.state!=='play') return;
  var target=G.face; var cur=G.ang/(Math.PI*2/N); var d=target-cur; d=((d%N)+N+N/2)%N-N/2; G.ang+=d*Math.min(1,dt*16)*(Math.PI*2/N);
  if(G.fall>0){ G.fall+=dt; G.h-=6*dt; G.shake=0.2; if(G.fall>1.0){ G.state='over'; G.fall=1.01; A.stopMusic(); var sc=Math.floor(G.D); if(sc>G.best){G.best=sc;A.setBest(sc);} } return; }
  G.v=Math.min(12,5+G.D*0.012); G.D+=G.v*dt; G.score=Math.floor(G.D);
  if(G.h>0||G.vh>0){ G.vh-=15*dt; G.h+=G.vh*dt; if(G.h<=0){ G.h=0; G.vh=0; } }
  while(G.checked<=Math.floor(G.D)){
    var r=row(G.checked); if(!r[G.face]&&G.h<0.3){ G.fall=0.001; G.h=0; A.sfx('fall'); break; } G.checked++;
  }
  if(G.shake>0) G.shake-=dt;
}
function proj(a,dz){ var R=RS/dz; return [CX+R*Math.cos(a),CY+R*Math.sin(a)]; }
function draw(g){
  g.fillStyle='#05060f'; g.fillRect(0,0,W,H);
  for(var s=0;s<G.stars.length;s++){ var st=G.stars[s]; var rr=20+st.r*500, zz=(st.z+A.t*0.1)%1; g.fillStyle='rgba(255,255,255,'+(0.2+0.5*st.r)+')'; g.fillRect(CX+Math.cos(st.a)*rr*zz,CY+Math.sin(st.a)*rr*zz,2,2); }
  var sh=G.shake>0?(Math.random()-0.5)*14:0; g.save(); g.translate(sh,sh);
  var ang=G.ang, step=Math.PI*2/N, D=G.D, k0=Math.floor(D)-1;
  for(var k=k0+30;k>=k0;k--){
    var r=row(k), dz1=(k-D)+NEAR; if(dz1<0.45) continue; var dz2=dz1+1;
    for(var f=0;f<N;f++){
      if(!r[f]) continue;
      var ac=Math.PI/2+(f*step-ang), a1=ac-step/2, a2=ac+step/2;
      var p1=proj(a1,dz1),p2=proj(a2,dz1),p3=proj(a2,dz2),p4=proj(a1,dz2);
      var hue=(200+k*2+f*8)%360, lit=((k+f)%2?44:36)*Math.min(1,1.6-dz1/40);
      g.fillStyle='hsl('+hue+',70%,'+Math.max(8,lit)+'%)'; g.beginPath(); g.moveTo(p1[0],p1[1]); g.lineTo(p2[0],p2[1]); g.lineTo(p3[0],p3[1]); g.lineTo(p4[0],p4[1]); g.closePath(); g.fill();
      g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=Math.max(1,6/dz1); g.stroke();
    }
  }
  // runner
  var R=RS/NEAR, apo=R*Math.cos(Math.PI/N), fl=CY+apo, hp=G.h*150, y=fl-hp, rx=CX;
  if(G.fall>0){ y+=G.fall*G.fall*500; }
  g.save(); g.translate(rx,y); var sc=G.fall>0?Math.max(0.3,1-G.fall*0.6):1; g.scale(sc,sc);
  g.fillStyle='rgba(0,0,0,0.35)'; if(G.fall===0){ g.beginPath(); g.ellipse(0,hp,40,10,0,0,6.283); g.fill(); }
  var run=Math.sin(A.t*14)*10; g.fillStyle='#cfd8dc'; g.fillRect(-20,-30+(G.h>0?0:Math.abs(run)*0.2),12,28); g.fillRect(8,-30,12,28);
  g.fillStyle='#90a4ae'; g.fillRect(-20+run*0.5,-6,14,6); g.fillRect(8-run*0.5,-6,14,6);
  g.fillStyle='#eceff1'; A.rr(g,-24,-80,48,56,14); g.fill();
  g.fillStyle='#b0bec5'; g.beginPath(); g.ellipse(0,-96,26,28,0,0,6.283); g.fill();
  g.fillStyle='#000'; g.beginPath(); g.ellipse(-9,-98,6,9,0.3,0,6.283); g.ellipse(9,-98,6,9,-0.3,0,6.283); g.fill();
  g.restore(); g.restore();
  A.text(g,'Distance '+G.score,40,56,34); A.text(g,'Best '+Math.max(G.best,G.score),1240,56,30,'#ffe08a','right');
  A.text(g,'Left/Right: run around the tunnel   OK: jump',640,700,22,'rgba(255,255,255,0.6)','center');
  if(G.state==='ready') A.panel(g,'TUNNEL DASH',['Run along the tunnel, jump the gaps','Left / Right: move to the next wall   OK: jump','Best '+G.best,'Press OK to start']);
  if(G.state==='over') A.panel(g,'YOU FELL',['Distance '+G.score,'Best '+G.best,'Press OK to run again']);
}
A.run({update:update,draw:draw}); window.__G=G; window.__start=start; window.__row=row;
})();
