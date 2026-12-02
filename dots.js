(function(){
var g=A.init(), W=A.W,H=A.H, N=5, NB=N-1, SP=118, BW=NB*SP, BX=(W-BW)/2, BY=(H-BW)/2+34;
var TUNE={bpm:92,wave:'sine',vol:0.08,notes:[[69,2],[72,2],[76,2],[72,2],[71,2],[74,2],[77,2],[74,2],[72,2],[76,2],[79,2],[76,2],[69,4],[0,4]],bass:[[45,4],[50,4],[48,4],[45,4]]};
var PCOL=['#ef5350','#42a5f5'], PFILL=['rgba(239,83,80,0.32)','rgba(66,165,245,0.32)'], PNAME=['P1 RED','P2 BLUE'];
var G={state:'ready',h:null,v:null,own:null,r:0,c:0,armed:false,turn:0,score:[0,0],winner:-1};
function reset(){ var r,c; G.h=[]; G.v=[]; G.own=[];
  for(r=0;r<N;r++){ var hr=[]; for(c=0;c<NB;c++) hr.push(0); G.h.push(hr); }
  for(r=0;r<NB;r++){ var vr=[]; for(c=0;c<N;c++) vr.push(0); G.v.push(vr); }
  for(r=0;r<NB;r++){ var br=[]; for(c=0;c<NB;c++) br.push(0); G.own.push(br); }
  G.r=0; G.c=0; G.armed=false; G.turn=0; G.score=[0,0]; G.winner=-1; }
function start(){ reset(); G.state='play'; A.music(TUNE); A.sfx('select'); }
function dotX(c){ return BX+c*SP; }
function dotY(r){ return BY+r*SP; }
function boxDone(r,c){ return G.h[r][c]&&G.h[r+1][c]&&G.v[r][c]&&G.v[r][c+1]; }
function claim(o,r,c){
  if(o==='h'?G.h[r][c]:G.v[r][c]){ A.sfx('wrong'); return false; }
  var p=G.turn+1, made=0;
  if(o==='h'){ G.h[r][c]=p;
    if(r>0&&boxDone(r-1,c)){ G.own[r-1][c]=p; made++; }
    if(r<NB&&boxDone(r,c)){ G.own[r][c]=p; made++; } }
  else { G.v[r][c]=p;
    if(c>0&&boxDone(r,c-1)){ G.own[r][c-1]=p; made++; }
    if(c<NB&&boxDone(r,c)){ G.own[r][c]=p; made++; } }
  if(made){ G.score[G.turn]+=made; A.sfx('coin'); }
  else { G.turn=1-G.turn; A.sfx('select'); }
  if(G.score[0]+G.score[1]===NB*NB){ G.state='over'; G.winner=G.score[0]===G.score[1]?-1:(G.score[0]>G.score[1]?0:1); A.stopMusic(); A.sfx(G.winner<0?'lose':'win'); }
  return true;
}
A.onKey(function(k,d){
  if(!d) return;
  if(G.state==='ready'||G.state==='over'){ if(k==='ok') start(); return; }
  if(G.state!=='play') return;
  if(k==='ok'){ G.armed=!G.armed; A.sfx(G.armed?'select':'blip'); return; }
  var dr=k==='up'?-1:k==='down'?1:0, dc=k==='left'?-1:k==='right'?1:0;
  if(G.armed){
    var o=null, er=0, ec=0;
    if(dc===1&&G.c<NB){ o='h'; er=G.r; ec=G.c; }
    else if(dc===-1&&G.c>0){ o='h'; er=G.r; ec=G.c-1; }
    else if(dr===1&&G.r<NB){ o='v'; er=G.r; ec=G.c; }
    else if(dr===-1&&G.r>0){ o='v'; er=G.r-1; ec=G.c; }
    if(!o){ A.sfx('wrong'); return; }
    if(claim(o,er,ec)){ G.r+=dr; G.c+=dc; G.armed=false; }
  } else {
    G.r=Math.max(0,Math.min(NB,G.r+dr)); G.c=Math.max(0,Math.min(NB,G.c+dc)); A.sfx('blip');
  }
});
function edge(g,x1,y1,x2,y2,col,w){
  g.strokeStyle=col; g.lineWidth=w; g.lineCap='round';
  g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); g.lineCap='butt';
}
function update(dt){}
function draw(g){
  g.fillStyle='#101826'; g.fillRect(0,0,W,H);
  A.text(g,'DOTS & BOXES',W/2,64,42,'#fff','center');
  if(G.state==='play') A.text(g,PNAME[G.turn]+"'S TURN - pass the remote",W/2,112,30,PCOL[G.turn],'center');
  // boxes
  for(var r=0;r<NB;r++) for(var c=0;c<NB;c++){ var o=G.own?G.own[r][c]:0;
    if(o){ g.fillStyle=PFILL[o-1]; g.fillRect(dotX(c)+5,dotY(r)+5,SP-10,SP-10);
      A.text(g,o===1?'1':'2',dotX(c)+SP/2,dotY(r)+SP/2+13,38,PCOL[o-1],'center'); } }
  // unclaimed edges
  for(var r2=0;r2<N;r2++) for(var c2=0;c2<NB;c2++){ if(G.h&&!G.h[r2][c2]) edge(g,dotX(c2)+12,dotY(r2),dotX(c2+1)-12,dotY(r2),'rgba(255,255,255,0.10)',7); }
  for(var r3=0;r3<NB;r3++) for(var c3=0;c3<N;c3++){ if(G.v&&!G.v[r3][c3]) edge(g,dotX(c3),dotY(r3)+12,dotX(c3),dotY(r3+1)-12,'rgba(255,255,255,0.10)',7); }
  // claimed edges
  for(var r4=0;r4<N;r4++) for(var c4=0;c4<NB;c4++){ var hp=G.h?G.h[r4][c4]:0; if(hp) edge(g,dotX(c4)+4,dotY(r4),dotX(c4+1)-4,dotY(r4),PCOL[hp-1],11); }
  for(var r5=0;r5<NB;r5++) for(var c5=0;c5<N;c5++){ var vp=G.v?G.v[r5][c5]:0; if(vp) edge(g,dotX(c5),dotY(r5)+4,dotX(c5),dotY(r5+1)-4,PCOL[vp-1],11); }
  // dots
  for(var r6=0;r6<N;r6++) for(var c6=0;c6<N;c6++) A.circ(g,dotX(c6),dotY(r6),8,'#dfe6f3');
  // cursor + armed candidates
  if(G.state==='play'){
    var col=PCOL[G.turn], cx=dotX(G.c), cy=dotY(G.r);
    if(G.armed){
      var cand=[];
      if(G.c<NB) cand.push([cx,cy,dotX(G.c+1),cy,G.h[G.r][G.c]]);
      if(G.c>0) cand.push([cx,cy,dotX(G.c-1),cy,G.h[G.r][G.c-1]]);
      if(G.r<NB) cand.push([cx,cy,cx,dotY(G.r+1),G.v[G.r][G.c]]);
      if(G.r>0) cand.push([cx,cy,cx,dotY(G.r-1),G.v[G.r-1][G.c]]);
      g.setLineDash([12,9]);
      for(var i=0;i<cand.length;i++) edge(g,cand[i][0],cand[i][1],cand[i][2],cand[i][3],cand[i][4]?'rgba(255,60,60,0.35)':col,9);
      g.setLineDash([]);
      var pu=10+3*Math.sin(A.t*7);
      g.strokeStyle=col; g.lineWidth=5; g.beginPath(); g.arc(cx,cy,13+pu*0.4,0,6.283); g.stroke();
      A.circ(g,cx,cy,6,col);
    } else {
      g.strokeStyle=col; g.lineWidth=4; g.beginPath(); g.arc(cx,cy,14,0,6.283); g.stroke();
    }
  }
  // scores
  A.text(g,'P1 RED: '+(G.score?G.score[0]:0),170,200,34,G.turn===0&&G.state==='play'?'#ef5350':'#8a93a8','center');
  A.text(g,'P2 BLUE: '+(G.score?G.score[1]:0),1110,200,34,G.turn===1&&G.state==='play'?'#42a5f5':'#8a93a8','center');
  A.text(g,'of '+NB*NB+' boxes',170,236,22,'#8a93a8','center');
  A.text(g,'of '+NB*NB+' boxes',1110,236,22,'#8a93a8','center');
  if(G.state==='play') A.text(g,G.armed?'Press a direction to draw that line    OK: cancel':'D-pad: move to a dot    OK: arm it, then a direction draws the line',W/2,H-36,24,'#9aa7c7','center');
  if(G.state==='ready') A.panel(g,'DOTS & BOXES',['2 players, one remote. Pass it over each turn.','Move to a dot, press OK, then a direction to draw','a line. Complete the 4th side of a box to claim it','- and go again. Most boxes wins.','Press OK to play']);
  if(G.state==='over') A.panel(g,G.winner<0?'DRAW GAME':PNAME[G.winner]+' WINS',[G.score[0]+' boxes to '+G.score[1],'Press OK for a rematch']);
}
A.run({update:update,draw:draw}); window.__G=G; window.__start=start;
})();
