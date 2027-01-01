// // ===== Aurelia (Support) =====
// SFX.star=v=>{tone(1568,1568,.5,'sine',v*.5);tone(2093,2100,.7,'sine',v*.35);tone(2637,2660,.9,'triangle',v*.2)};
// const auraBasic=(u,o)=>{if(!o.h&&o.kind!='minion')return;const m=allies(u).filter(a=>a!=u&&a.hp<a.max&&dist(u,a)<=6).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
//  if(m)heal(m,(o.ray>G.time&&o.rayBy==u?8:4)*up(u,'hs'))};
// function rayLink(u,t){const end=G.time+5;t.ray=t.anti=t.nodash=end;t.rayBy=u;
//  const tick=()=>{if(t.ray!=end)return;const off=()=>t.ray=t.anti=t.nodash=0;if(u.dead||t.dead||G.time>=end)return off();
//   if(dist(u,t)>9){off();t.slows=t.slows.filter(s=>s.key!='ray');stun(t,.5,'hard');sfx('star',t)}};
//  // dijadwalkan sekaligus: later() dari dalam later() hilang di game loop
//  for(let i=1;i<=51;i++)later(i*.1,tick)}
// function revive(u,t){Object.assign(t,{dead:false,hp:t.max*.45,respawn:0,stun:0,air:0,ice:0,slows:[],buffs:[],shields:[],dash:null,born:false});
//  addBuff(t,{invul:1,unsoft:1,unhard:1},.8);for(let i=1;i<=4;i++)addBuff(t,{speed:.05},i*.5);fx('arise',t.x,t.y,{dur:1.6});sfx('star',t)}
// SKILLS.aurelia=[
//  (u,a)=>{const t=aimed(u,7,a,o=>o.h)||aimed(u,7,a,o=>!o.order);if(!t)return false;hurt(t,45,'magic',u);slow(t,.25,5,false,'ray');rayLink(u,t);sfx('star',u)},
//  (u,a)=>{const t=aimed(u,7.5,a,o=>o.h)||aimed(u,7.5,a,o=>!o.order),x=t?t.x:u.x+Math.cos(a)*5,y=t?t.y:u.y+Math.sin(a)*5;fx('amark',x,y,{dur:.5});danger(u,x,y,3,.5,.6,70);
//   later(.5,()=>{fx('astar',x,y,{dur:.6});sfx('star',{x,y});area(u,3,o=>{if(o.order)return;hurt(o,70,'magic',u);slow(o,.25,1.5);o.blind=G.time+2},x,y)})},
//  (u,a)=>{const dead=G.units.filter(o=>o.h&&o!=u&&o.team==u.team&&o.dead&&dist(u,o)<=7).sort((p,q)=>dist(u,p)-dist(u,q))[0];
//   if(!dead){const m=allies(u).filter(o=>o!=u&&dist(u,o)<=7).sort((p,q)=>dist(u,p)-dist(u,q))[0];if(!m)return false;shield(m,100*up(u,'hs'),3);u.cd[0]=0;fx('arise',m.x,m.y,{dur:1});sfx('star',m);return}
//   const from=G.time;u.chan=from+1.5;shield(u,50,1.5);slow(u,.3,1.5);fx('amark',dead.x,dead.y,{dur:1.5});sfx('star',u);
//   let ok=true;for(let i=1;i<=15;i++)later(i*.1,()=>{if(u.dead||u.hardAt>=from||!dead.dead){if(ok)u.chan=0;ok=false}if(i==15&&ok){u.chan=0;revive(u,dead)}})}];
// USE.aurelia=[c=>c.d<=7,c=>c.d<=7.5,c=>c.d<=8];
// const auraAI=heroAI;heroAI=function(u,...a){if(u.key=='aurelia'){if(u.chan>G.time)return;
//  if(u.lvl>=ULT_LV&&u.cd[2]<=0&&u.stun<=0&&G.units.some(o=>o.h&&o!=u&&o.team==u.team&&o.dead&&dist(u,o)<=7))cast(u,2,0,0)}return auraAI(u,...a)};
// // ---- visual ----
// function star(x,y,r,col,rot=0){g.beginPath();for(let i=0;i<10;i++){const q=rot+i*TAU/10,d=i%2?r*.42:r;g.lineTo(x+Math.cos(q)*d,y+Math.sin(q)*d)}g.closePath();g.fillStyle=col;g.fill()}
// function auraFx(f){const k=Math.max(0,f.t/f.dur),p=1-k;g.setTransform(1,0,0,1,0,0);g.globalAlpha=Math.min(1,k*2);const[x,y]=P(f.x,f.y,0);
//  if(f.type=='astar'){star(x,y,S*3*Math.min(1,p*3),'#fff3a055',p);star(x,y,S*1.6*Math.min(1,p*3),'#fffbe0',-p);
//   for(let i=0;i<14;i++){const q=i*2.4,d=S*(1+p*3)*(.6+i%3*.25);star(x+Math.cos(q)*d,y+Math.sin(q)*d*.6,S*.22*k,'#fff3a0',q)}}
//  else if(f.type=='arise'){for(let i=0;i<16;i++){const q=i*2.4,h=(p*2+i%5*.2)*S;star(x+Math.cos(q)*S*.9,y+Math.sin(q)*S*.4-h,S*.14,'#fff3a0',q+p*4)}star(x,y-S*(1+p*1.6),S*.7,'#fffbe0',p*3)}
//  else star(x,y,S*(.5+.25*Math.sin(G.time*10)),'#fff3a0cc',G.time*2)}
// function auraLinks(){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
//  for(const d of G.units)if(d.h&&d.dead&&allies(d).some(a=>a.key=='aurelia')){const[x,y]=P(d.x,d.y,0);star(x,y,S*.55,'#fff3a099',G.time)}
//  for(const t of G.units){if(t.dead||!(t.ray>G.time))continue;const u=t.rayBy,pts=[];for(let i=0;i<=16;i++){const k=i/16,[x,y]=P(u.x+(t.x-u.x)*k,u.y+(t.y-u.y)*k,.8);pts.push([x,y+Math.sin(k*9-G.time*9)*S*.14*Math.sin(k*Math.PI)])}
//   for(const[c,w]of[['#fff3a055',.3],['#fffdf0',.06]]){g.strokeStyle=c;g.lineWidth=S*w;path(g,pts);g.stroke()}
//   for(let i=1;i<4;i++){const[x,y]=pts[(i*4+(G.time*12|0))%17];star(x,y,S*.18,'#fff3a0',G.time*3)}}}
// function auraFog(me){if(!(me.blind>G.time))return;g.setTransform(1,0,0,1,0,0);const[x,y]=P(me.x,me.y,0),r=g.createRadialGradient(x,y,S*4,x,y,S*7);r.addColorStop(0,'#fff3a000');r.addColorStop(1,'#fff3a066');g.fillStyle=r;g.fillRect(0,0,cv.width,cv.height)}
