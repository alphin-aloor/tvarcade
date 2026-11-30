(function(){
var g=A.init(), W=A.W,H=A.H, FLOOR=650, CEIL=90, L=40, R=1240;
var RAD=[16,26,38,54], HMAX=[210,300,400,490], GR=1000;
var TUNE={bpm:150,wave:'square',vol:0.05,notes:[[72,1],[76,1],[79,1],[76,1],[72,1],[76,1],[79,2],[74,1],[77,1],[81,1],[77,1],[74,1],[77,1],[81,2],[71,1],[74,1],[79,1],[74,1],[71,1],[74,1],[79,2],[72,1],[0,1],[76,1],[0,1],[79,2],[0,2]],bass:[[48,2],[55,2],[48,2],[55,2],[53,2],[60,2],[53,2],[60,2],[55,2],[62,2],[55,2],[62,2],[48,2],[55,2],[48,2],[55,2]]};
var G={state:'ready',level:1,lives:3,score:0,balls:[],px:640,pv:0,harp:null,time:60,inv:0,fx:[],msg:'',msgT:0,best:A.best(),dir:0};
function mk(x,y,s,vx,vy){ return {x:x,y:y,s:s,vx:vx,vy:vy}; }
function setup(){
  G.balls=[]; var lv=G.level, cfgs=[[2],[2,2],[3],[3,2],[3,3],[3,2,2],[3,3,2]]; var c=cfgs[(lv-1)%cfgs.length]; if(lv>cfgs.length) c=c.concat([lv%3?1:2]);
  for(var i=0;i<c.length;i++){ var dir=i%2?-1:1; G.balls.push(mk(250+i*300+(lv%2)*80,200+i*20,c[i],dir*(150+Math.min(lv,8)*8),0)); }
  G.px=640; G.harp=null; G.time=50+Math.min(lv,5)*5; G.inv=1.2;
}
function start(){ G.level=Math.max(1,A.lvl());G.lives=3;G.score=0;G.state='play'; setup(); A.music(TUNE); A.sfx('select'); if(G.level>1){ G.msg='Continuing at level '+G.level; G.msgT=2.6; } }
function lose(){ G.lives--; A.sfx('lose'); if(G.lives<=0){ G.state='over'; A.stopMusic(); if(G.score>G.best){G.best=G.score;A.setBest(G.score);} } else { setup(); G.msg='Life lost'; G.msgT=1.2; } }
A.onKey(function(k,d){
  if(G.state==='ready'||G.state==='over'){ if(k==='ok'&&d) start(); else if((k==='up'||k==='down')&&d&&A.lvl()>1){ A.clearLvl(); start(); } return; }
  if(k==='ok'&&d&&!G.harp){ G.harp={x:G.px,top:FLOOR,hold:0}; A.sfx('shoot'); }
});
function update(dt){
  if(G.state!=='play') return;
  var mv=(A.held.right?1:0)-(A.held.left?1:0); G.px=Math.max(L+22,Math.min(R-22,G.px+mv*380*dt)); G.dir=mv;
  if(G.inv>0) G.inv-=dt; if(G.msgT>0) G.msgT-=dt;
  G.time-=dt; if(G.time<=0){ G.time=0; lose(); return; }
  if(G.harp){ var h=G.harp; if(h.top>CEIL){ h.top-=1000*dt; if(h.top<=CEIL){ h.top=CEIL; } } else { h.hold+=dt; if(h.hold>0.35) G.harp=null; } }
  var nb=[];
  for(var i=0;i<G.balls.length;i++){
    var b=G.balls[i], r=RAD[b.s];
    b.vy+=GR*dt; b.x+=b.vx*dt; b.y+=b.vy*dt;
    if(b.x<L+r){ b.x=L+r; b.vx=Math.abs(b.vx); } if(b.x>R-r){ b.x=R-r; b.vx=-Math.abs(b.vx); }
    if(b.y>FLOOR-r){ b.y=FLOOR-r; b.vy=-Math.sqrt(2*GR*HMAX[b.s]); A.sfx('thud'); }
    if(b.y<CEIL+r){ b.y=CEIL+r; b.vy=Math.abs(b.vy)*0.5; }
    var hit=false;
    if(G.harp){ var h2=G.harp; if(Math.abs(b.x-h2.x)<r+2 && b.y+r>h2.top && b.y-r<FLOOR){ hit=true; } }
    if(hit){
      G.harp=null; G.score+=(b.s+1)*10; A.sfx('pop');
      for(var k=0;k<8;k++) G.fx.push({x:b.x,y:b.y,vx:A.rand(-200,200),vy:A.rand(-300,50),t:0.5,c:b.s});
      if(b.s>0){ nb.push(mk(b.x-4,b.y,b.s-1,-170,-300)); nb.push(mk(b.x+4,b.y,b.s-1,170,-300)); }
    } else {
      nb.push(b);
      if(G.inv<=0){ var dx=Math.max(Math.abs(b.x-G.px)-18,0), dy=Math.max(b.y-(FLOOR-60) ,0); // player rect x:px+-18, y:FLOOR-60..FLOOR
        var cx=Math.max(G.px-18,Math.min(b.x,G.px+18)), cy=Math.max(FLOOR-60,Math.min(b.y,FLOOR));
        if((b.x-cx)*(b.x-cx)+(b.y-cy)*(b.y-cy)<r*r){ G.balls=nb.concat(G.balls.slice(i+1)); lose(); return; } }
    }
  }
  G.balls=nb;
  for(var j=G.fx.length-1;j>=0;j--){ var f=G.fx[j]; f.t-=dt; f.vy+=900*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; if(f.t<=0) G.fx.splice(j,1); }
  if(G.balls.length===0){ G.score+=Math.round(G.time)*2; G.level++; A.sfx('win'); setup(); G.msg='Level '+G.level; G.msgT=1.4; }
}
var COLS=['#ff8a80','#ffd54f','#69f0ae','#82b1ff'], DARK=['#c62828','#f9a825','#2e7d32','#1565c0'];
function draw(g){
  var gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#3a1c71'); gr.addColorStop(0.6,'#d76d77'); gr.addColorStop(1,'#ffaf7b'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,0.12)'; for(var i=0;i<6;i++){ g.beginPath(); g.arc(150+i*230,FLOOR-20,90+(i%3)*30,Math.PI,0); g.fill(); }
  g.fillStyle='#3b2a4a'; g.fillRect(0,FLOOR,W,H-FLOOR); g.fillStyle='#5d4778'; g.fillRect(0,FLOOR,W,8);
  g.fillStyle='#241636'; g.fillRect(0,0,W,CEIL-8); g.fillRect(0,0,L-6,H); g.fillRect(R+6,0,W-R,H);
  if(G.harp){ var h=G.harp; g.strokeStyle='#fff'; g.lineWidth=4; g.beginPath(); g.moveTo(h.x,FLOOR); g.lineTo(h.x,h.top); g.stroke(); g.fillStyle='#ffeb3b'; g.beginPath(); g.moveTo(h.x,h.top-12); g.lineTo(h.x-8,h.top+4); g.lineTo(h.x+8,h.top+4); g.fill(); }
  for(var i2=0;i2<G.balls.length;i2++){ var b=G.balls[i2], r=RAD[b.s]; A.circ(g,b.x,b.y,r,DARK[b.s]); A.circ(g,b.x-r*0.06,b.y-r*0.06,r*0.9,COLS[b.s]); A.circ(g,b.x-r*0.3,b.y-r*0.35,r*0.28,'rgba(255,255,255,0.6)'); }
  for(var j=0;j<G.fx.length;j++){ var f=G.fx[j]; g.globalAlpha=Math.max(0,f.t*2); A.circ(g,f.x,f.y,5,COLS[f.c]); g.globalAlpha=1; }
  if(G.inv<=0||Math.floor(G.inv*10)%2===0){ var px=G.px; g.fillStyle='#1976d2'; A.rr(g,px-16,FLOOR-48,32,40,8); g.fill(); A.circ(g,px,FLOOR-56,13,'#ffcc80'); g.fillStyle='#d32f2f'; g.fillRect(px-14,FLOOR-70,28,8); g.fillRect(px-2,FLOOR-76,22,6); g.fillStyle='#000'; g.fillRect(px-6,FLOOR-58,3,5); g.fillRect(px+3,FLOOR-58,3,5); g.fillStyle='#37474f'; g.fillRect(px-14,FLOOR-10,12,10); g.fillRect(px+2,FLOOR-10,12,10); }
  A.text(g,'Level '+G.level,60,56,32); A.text(g,'Score '+G.score,640,56,32,'#ffe08a','center');
  A.text(g,'Lives',1010,56,26,'#fff','right'); for(var l=0;l<G.lives;l++) A.circ(g,1035+l*34,46,11,'#ff5252');
  g.fillStyle='rgba(0,0,0,0.4)'; g.fillRect(L,CEIL-22,R-L,10); g.fillStyle=G.time<10?'#ff5252':'#69f0ae'; g.fillRect(L,CEIL-22,(R-L)*G.time/60,10);
  if(G.msgT>0) A.text(g,G.msg,640,300,56,'#fff','center');
  if(G.state==='ready') A.panel(g,'BUBBLE POP',['Left / Right: move   OK: fire the harpoon','Pop every bubble before the timer runs out','Best '+G.best,'Press OK to start']);
  if(G.state==='over') A.panel(g,'GAME OVER',['Score '+G.score+'   Level '+G.level,'Best '+G.best,'Press OK to play again']);
}
A.run({update:update,draw:draw}); window.__G=G; A.lvlName='level'; A.lvlFn=function(){ return G.level; }; window.__start=start;
})();
