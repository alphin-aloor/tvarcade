(function(){
var g=A.init(), W=A.W,H=A.H, COLS=7, ROWS=6, CS=76, BW=COLS*CS, BH=ROWS*CS, BX=(W-BW)/2, BY=176;
var TUNE={bpm:100,wave:'triangle',vol:0.08,notes:[[67,2],[71,2],[74,2],[71,2],[69,2],[72,2],[76,2],[72,2],[71,2],[74,2],[77,2],[74,2],[67,4],[0,4]],bass:[[43,4],[48,4],[46,4],[43,4]]};
var PCOL=['#ef5350','#ffd54f'], PDARK=['#b71c1c','#f9a825'], PNAME=['RED','YELLOW'];
var G={state:'ready',board:null,cur:3,turn:0,drop:null,winCells:null,winner:-1,moves:0};
function reset(){ G.board=[]; for(var r=0;r<ROWS;r++){ var row=[]; for(var c=0;c<COLS;c++) row.push(0); G.board.push(row); }
  G.cur=3; G.turn=0; G.drop=null; G.winCells=null; G.winner=-1; G.moves=0; }
function start(){ reset(); G.state='play'; A.music(TUNE); A.sfx('select'); }
function cellX(c){ return BX+c*CS+CS/2; }
function cellY(r){ return BY+r*CS+CS/2; }
function dropRow(c){ for(var r=ROWS-1;r>=0;r--) if(!G.board[r][c]) return r; return -1; }
function place(){ var r=dropRow(G.cur); if(r<0){ A.sfx('wrong'); return; }
  G.drop={c:G.cur,r:r,p:G.turn+1,y:BY-CS,vy:0}; A.sfx('whoosh'); }
function findWin(r,c,p){
  var dirs=[[1,0],[0,1],[1,1],[1,-1]];
  for(var d=0;d<4;d++){ var dx=dirs[d][0], dy=dirs[d][1], cells=[[r,c]];
    for(var s=1;s<4;s++){ var rr=r+dy*s, cc=c+dx*s; if(rr<0||rr>=ROWS||cc<0||cc>=COLS||G.board[rr][cc]!==p) break; cells.push([rr,cc]); }
    for(var s2=1;s2<4;s2++){ var r2=r-dy*s2, c2=c-dx*s2; if(r2<0||r2>=ROWS||c2<0||c2>=COLS||G.board[r2][c2]!==p) break; cells.push([r2,c2]); }
    if(cells.length>=4) return cells.slice(0,4); }
  return null;
}
A.onKey(function(k,d){
  if(!d) return;
  if(G.state==='ready'||G.state==='over'){ if(k==='ok') start(); return; }
  if(G.state!=='play'||G.drop) return;
  if(k==='left'){ G.cur=(G.cur+COLS-1)%COLS; A.sfx('blip'); }
  else if(k==='right'){ G.cur=(G.cur+1)%COLS; A.sfx('blip'); }
  else if(k==='ok') place();
});
function update(dt){
  if(G.state!=='play'||!G.drop) return;
  var dr=G.drop; dr.vy+=2600*dt; dr.y+=dr.vy*dt;
  var ty=cellY(dr.r);
  if(dr.y>=ty){ dr.y=ty; G.board[dr.r][dr.c]=dr.p; var cells=findWin(dr.r,dr.c,dr.p); G.drop=null; G.moves++; A.sfx('pop');
    if(cells){ G.winCells=cells; G.winner=dr.p-1; G.state='over'; A.stopMusic(); A.sfx('win'); }
    else if(G.moves>=COLS*ROWS){ G.winner=-1; G.state='over'; A.stopMusic(); A.sfx('lose'); }
    else G.turn=1-G.turn; }
}
function disc(x,y,p,r){
  A.circ(g,x+1.5,y+2.5,r,'rgba(0,0,0,0.3)');
  A.circ(g,x,y,r,PCOL[p-1]);
  g.strokeStyle=PDARK[p-1]; g.lineWidth=3; g.beginPath(); g.arc(x,y,r*0.62,0,6.283); g.stroke();
}
function draw(g){
  g.fillStyle='#0d1440'; g.fillRect(0,0,W,H);
  A.text(g,'CONNECT FOUR',W/2,64,42,'#fff','center');
  if(G.state==='play'){
    var tc=PCOL[G.turn];
    A.text(g,PNAME[G.turn]+"'S TURN - pass the remote",W/2,116,30,tc,'center');
  }
  // board
  A.rr(g,BX-16,BY-16,BW+32,BH+32,18); g.fillStyle='#1565c0'; g.fill();
  for(var r=0;r<ROWS;r++) for(var c=0;c<COLS;c++){
    var x=cellX(c), y=cellY(r), p=G.board?G.board[r][c]:0;
    if(p) disc(x,y,p,CS/2-7);
    else A.circ(g,x,y,CS/2-7,'#0d1440');
  }
  // falling disc
  if(G.drop) disc(cellX(G.drop.c),G.drop.y,G.drop.p,CS/2-7);
  // column cursor + ghost
  if(G.state==='play'&&!G.drop){
    var cx=cellX(G.cur), lr=dropRow(G.cur);
    g.fillStyle=PCOL[G.turn];
    g.beginPath(); g.moveTo(cx-16,BY-52); g.lineTo(cx+16,BY-52); g.lineTo(cx,BY-30); g.closePath(); g.fill();
    if(lr>=0){ g.globalAlpha=0.35; disc(cx,cellY(lr),G.turn+1,CS/2-7); g.globalAlpha=1; }
  }
  // winning cells pulse
  if(G.winCells){ var s=3+2*Math.sin(A.t*6); g.strokeStyle='#fff'; g.lineWidth=4;
    for(var i=0;i<G.winCells.length;i++){ var wc=G.winCells[i]; g.beginPath(); g.arc(cellX(wc[1]),cellY(wc[0]),CS/2-4-s,0,6.283); g.stroke(); } }
  if(G.state==='play') A.text(g,'Left/Right: choose column    OK: drop',W/2,H-36,24,'#9aa7c7','center');
  if(G.state==='ready') A.panel(g,'CONNECT FOUR',['2 players, one remote. Pass it over each turn.','Drop discs to line up 4: across, down or diagonal.','Left/Right: choose column   OK: drop','RED starts. Press OK to play']);
  if(G.state==='over') A.panel(g,G.winner<0?'DRAW GAME':PNAME[G.winner]+' WINS',[G.winner<0?'The board is full.':'Four in a row!','Press OK for a rematch']);
}
A.run({update:update,draw:draw}); window.__G=G; window.__start=start;
})();
