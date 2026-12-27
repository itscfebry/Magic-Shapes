const cv=document.getElementById('c'),g=cv.getContext('2d');let S=20,cam={x:6,y:0};
function resize(){const d=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*d;cv.height=innerHeight*d;S=Math.max(cv.width/34,cv.height/26)}
function circle(x,y,r,fill,stroke){g.beginPath();g.arc(x,y,r,0,TAU);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.stroke()}}
function shape(sides,r){g.beginPath();if(sides=='r'){g.moveTo(r*1.25,0);g.lineTo(0,r*.75);g.lineTo(-r*1.25,0);g.lineTo(0,-r*.75)}else if(!sides)g.arc(0,0,r,0,TAU);else for(let i=0;i<sides;i++){const a=i/sides*TAU+(sides==4?Math.PI/4:0);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.stroke()}
function drawMap(){g.beginPath();for(let x=0;x<=L;x++)g.lineTo(x,-halfW(x));for(let x=L;x>=0;x--)g.lineTo(x,halfW(x));g.closePath();g.fillStyle='#3a3168';g.fill();g.lineWidth=.4;g.strokeStyle='#8a78d6';g.stroke();
 g.lineWidth=.08;for(const x of[30,55,80])circle(x,0,5,null,'#ffffff18');
 g.fillStyle='#8a78d6';for(const w of WALLS)g.fillRect(w.x,w.y,w.w,w.h)}
function drawUnit(u){const c=u.team?'#ff5c5c':'#4da6ff';g.save();g.translate(u.x,u.y);g.lineWidth=.12;g.strokeStyle='#fff';
 if(u.order){circle(0,0,TURRET_R,null,c+'55');g.fillStyle=exposed(u)?c:'#6d6694';shape(u.kind=='base'?8:4,u.r);circle(0,0,u.r*.4,'#fff')}
 else if(u.kind=='minion')circle(0,0,u.r,c,'#fff');
 else{const h=u.h,lift=u.air>0?-Math.sin(u.air*4)*1.2:0;if(u.buffs.some(b=>b.unsoft||b.rage||b.unhard||b.moon))circle(0,0,1.35+Math.sin(G.time*12)*.1,'#ffffff22',h.color);
  g.translate(0,lift);g.globalAlpha=untouchable(u)?.25:1;g.save();g.rotate(u.face);g.fillStyle=h.color;
  if(u.key=='ragnar'||u.key=='balthor'){g.save();g.rotate(.9-(u.swing>0?(.2-u.swing)*9:0));const big=u.key=='balthor';g.fillRect(.4,-.12,1.1,.24);shape(big?6:4,0);g.translate(1.6,0);shape(big?6:0,big?.6:.35);g.restore()}
  shape(h.sides,u.r);g.restore();if(u.stun>0){g.fillStyle='#ffe66d';for(let i=0;i<3;i++)circle(Math.cos(G.time*7+i*2.1)*.7,-1.1,.14,'#ffe66d')}g.globalAlpha=1}
 const w=u.order?3.4:u.h?2:.9,y=-u.r-(u.h?.8:.5),sh=u.shields.reduce((s,e)=>s+e.v,0);
 g.fillStyle='#0008';g.fillRect(-w/2,y,w,.28);g.fillStyle=u==G.me?'#4cd964':c;g.fillRect(-w/2,y,w*Math.max(0,u.hp/u.max),.28);
 if(sh){g.fillStyle='#fff';g.fillRect(-w/2,y-.14,w*Math.min(1,sh/u.max),.12)}
 if(u.h){g.fillStyle='#fff';g.font='600 .7px system-ui';g.textAlign='center';g.fillText(u.h.name,0,y-.3)}g.restore()}
function drawFx(f){const k=Math.max(0,f.t/f.dur);g.save();g.translate(f.x,f.y);g.rotate(f.ang||0);g.globalAlpha=k;g.strokeStyle=g.fillStyle=f.color;g.lineWidth=.3;g.beginPath();
 if(f.type=='ring')circle(0,0,f.r*(1.1-k*.5),null,f.color);
 else if(f.type=='dot')circle(0,0,f.r*k,f.color);
 else if(f.type=='slash'){g.lineWidth=.7*k;g.arc(0,0,f.r*.9,-1.3+(1-k),1.3);g.stroke()}
 else if(f.type=='stab'){g.moveTo(0,-.3);g.lineTo(f.r,0);g.lineTo(0,.3);g.fill()}
 else if(f.type=='whip'){g.lineWidth=.18;for(let i=0;i<=12;i++){const p=i/12;g.lineTo(p*f.r,Math.sin(p*7+(1-k)*9)*p*k*1.2)}g.stroke()}
 else for(let i=0;i<9;i++){g.beginPath();g.moveTo(0,0);for(let j=1;j<5;j++){const a=i*.7+(j%2)*.18;g.lineTo(Math.cos(a)*f.r*j/4,Math.sin(a)*f.r*j/4)}g.stroke()}
 g.restore()}
function render(){const m=G.me||{x:6,y:0};cam.x=m.x;cam.y=m.y*.5;g.setTransform(1,0,0,1,0,0);g.fillStyle='#17132e';g.fillRect(0,0,cv.width,cv.height);
 if(G.shake>0){G.shake-=.016;g.translate((Math.random()-.5)*S*.4,(Math.random()-.5)*S*.4)}
 g.translate(cv.width/2,cv.height/2);g.scale(S,S);g.translate(-cam.x,-cam.y);drawMap();
 for(const z of G.zones){g.lineWidth=.2;circle(z.x,z.y,z.r,z.color+'44',z.color);for(let i=0;i<5;i++)circle(z.x+Math.cos(G.time*6+i*1.26)*z.r*.6,z.y+Math.sin(G.time*6+i*1.26)*z.r*.6,.25,'#cfe6ff')}
 for(const u of G.units)if(!u.dead)drawUnit(u);
 for(const s of G.shots){g.save();g.translate(s.x,s.y);g.rotate(s.ang||0);g.fillStyle=s.color;g.strokeStyle='#fff';g.lineWidth=.07;shape(s.src.key=='kael'?3:0,s.r*1.3);g.restore()}
 G.fx.forEach(drawFx)}
