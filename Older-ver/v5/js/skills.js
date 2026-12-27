function basic(u){const h=u.h,rage=buff(u,'rage'),range=rage?10:h.range,fourth=u.key=='zed'&&u.combo%4==3&&enemies(u,4).find(o=>o==u.last&&!untouchable(o,true)),t=fourth||enemies(u,range).find(o=>!untouchable(o,true));if(!t)return;
 u.reveal=G.time+1;u.acd=(rage?1.5:h.cd)/(1+buff(u,'aspd'));u.face=Math.atan2(t.y-u.y,t.x-u.x);u.swing=.2;
 let dmg=rage?50:h.dmg,quick=false;if(u.key=='osmium'){u.throws=(u.throws||0)%5+1;quick=u.throws==5;if(u.throws==4)u.acd=.5/(1+buff(u,'aspd'))}
 const land=o=>{hurt(o,u.key=='hirada'?dmg*far(u,o,10):dmg,h.type,u);if(u.key=='ragnar')heal(u,6);if(quick&&o.reso>G.time){hurt(o,20,'magic',u);slow(o,.2,1,false,'res');fx('ring',o.x,o.y,{r:1.6,color:'#9fa8ff'});sfx('crystal',o)}if(u.key=='balthor')slow(o,.1,1.2,false,'bb');if(u.key=='lumen')slow(o,.05,1,false,'lb');if(u.key=='shin'&&o.h)addStack(u,1);if(rage){slow(o,.2,1,false,'kr');heal(u,20)}};
 if(u.key=='zed'){u.combo=u.last==t?u.combo+1:1;u.last=t;if(u.combo%4==0)dmg=42}
 if(h.range>=7||u.key=='osmium'){shoot(u,{target:t,hit:land});sfx(u.key=='kael'?'sharp':u.key=='osmium'?'thump':'soft',u)}
 else{land(t);fx(u.key=='zed'?'whip':'slash',u.x,u.y,{ang:u.face,r:h.range,color:h.color});sfx(u.key=='balthor'?'thump':'slash',u)}}
function area(u,r,fn,x=u.x,y=u.y){for(const o of enemies(u,r,{x,y},true))fn(o)}
function dash(u,ang,d,onPass){const hit=new Set(),n=10;for(let i=0;i<n;i++){fx('dot',u.x,u.y,{r:u.r,color:u.h.color});move(u,Math.cos(ang),Math.sin(ang),d/n,u.key=='zed');for(const o of enemies(u,u.r+.4,u,true))if(!hit.has(o)){hit.add(o);onPass(o)}}
 if(u.key=='zed')move(u,0,0,0);return[...hit]}
// cast mengembalikan false bila tidak ada target (cooldown tidak terpakai)
const SKILLS={
 ragnar:[(u,a)=>{const t=aimed(u,5,a,o=>1);if(!t)return false;u.face=Math.atan2(t.y-u.y,t.x-u.x);hurt(t,100,'phys',u);slow(t,.3,1.5);shield(u,100,1.5);later(1.5,()=>shield(u,60,3));fx('stab',u.x,u.y,{ang:u.face,r:5,color:'#fff'});sfx('slash',u)},
  (u,a)=>{area(u,4,o=>{if(Math.cos(Math.atan2(o.y-u.y,o.x-u.x)-a)>0){hurt(o,60,'phys',u);slow(o,.5,3,true)}});fx('slash',u.x,u.y,{ang:a,r:4,color:'#b9ffc5'});sfx('slash',u)},
  u=>{u.slows=[];shield(u,100,6);addBuff(u,{speed:.3,aspd:.4,unsoft:1},6);sfx('boom',u)}],
 kael:[(u,a)=>{for(const k of[-.18,0,.18])shoot(u,{ang:a+k,r:.45,range:8,hit:o=>{hurt(o,40,0,u);slow(o,.2,2)}});addBuff(u,{speed:.3,sine:1},3);sfx('sharp',u)},
  (u,a)=>{const t=aimed(u,10,a,o=>1);if(!t)return false;shoot(u,{target:t,r:.5,color:'#fff6a0',hit:o=>{hurt(o,100,0,u);stun(o,1,'soft')}});sfx('sharp',u)},
  u=>{addBuff(u,{rage:1},8);sfx('boom',u)}],
 nova:[(u,a,d)=>{const r=Math.min(8,d),z={x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r,r:2,t:3,tick:0,every:.2,color:'#4da6ff',fn:z=>{area(u,z.r,o=>{hurt(o,8,'magic',u);slow(o,.3,.3,false,'nz')},z.x,z.y);for(const m of allies(u))if(m!=u&&dist(m,z)<z.r&&!m.buffs.some(b=>b.wind))addBuff(m,{speed:.1,wind:1},2)}};G.zones.push(z);sfx('soft',u)},
  (u,a)=>{const t=aimed(u,6,a,o=>1);if(!t)return false;for(let i=0;i<5;i++)later(i*.4,()=>{if(!u.dead&&!u.stun){shoot(u,{target:t,r:.3,hit:o=>{hurt(o,15,'magic',u);slow(o,.1,2)}});sfx('soft',u)}})},
  (u,a)=>{const t=aimed(u,99,a,o=>o.h);if(!t)return false;slow(u,.75,1.5);shield(u,75,1.5);fx('ring',u.x,u.y,{r:2,dur:1.5,color:'#9fd0ff'});later(1.5,()=>{if(!u.dead&&!u.stun){shoot(u,{target:t,spd:6,r:.9,range:200,wall:true,ult:true,hit:o=>{hurt(o,100,'magic',u);stun(o,2,'hard')}});sfx('boom',u)}})}],
 balthor:[u=>{shield(u,100,2);addBuff(u,{resist:.5},2);for(let i=0;i<3;i++)later(i*.66,()=>{if(u.dead)return;area(u,4,o=>{hurt(o,20,0,u);slow(o,.1,2)});fx('ring',u.x,u.y,{r:4,color:'#ffab91'});sfx('thump',u)})},
  (u,a)=>{dash(u,a,5,o=>{stun(o,.8,'air')});sfx('boom',u)},
  u=>{area(u,8,o=>{hurt(o,60,0,u,true);slow(o,.5,4,true);if(dist(u,o)<=4+o.r)stun(o,.8,'air')});shield(u,100,4);addBuff(u,{unhard:1},4);fx('quake',u.x,u.y,{r:8,dur:1,color:'#ff7043'});sfx('boom',u)}],
 zed:[(u,a)=>{const re=u.redash>G.time,hit=dash(u,a,5,o=>{if(!re)hurt(o,55,'phys',u)});sfx('slash',u);if(!re&&hit.some(o=>o.h)){u.redash=G.time+2.5;return 'keep'}u.redash=0},
  (u,a)=>{const t=aimed(u,5,a,o=>1);if(!t)return false;addBuff(u,{ghost:1},.7);later(.7,()=>{if(u.dead)return;u.x=t.x-Math.cos(u.face);u.y=t.y;move(u,0,0,0);shield(u,75,3);addBuff(u,{speed:.3,aspd:.15},3);sfx('slash',u)})},
  (u,a)=>{const t=aimed(u,4,a,o=>o.h);if(!t)return false;addBuff(u,{dodge:1,unslow:1,orbit:t},1.5);u.slows=[];for(let i=1;i<=4;i++)later(i*.36,()=>{if(!u.dead){hurt(t,35,'phys',u);fx('whip',t.x,t.y,{ang:i*2,r:2.5,color:'#d9b3ff'});sfx('slash',u)}})}],
 lumen:[u=>{for(const m of allies(u)){heal(m,50);if(buff(u,'moon'))heal(m,20)}area(u,6,o=>hurt(o,50,'magic',u));fx('ring',u.x,u.y,{r:6,dur:.6,color:'#ffd6f5'});sfx('soft',u)},
  (u,a)=>{const t=aimed(u,6,a,o=>1);if(!t)return false;shoot(u,{target:t,r:.45,hit:o=>{hurt(o,50,'magic',u);const n=enemies(u,4,o).find(e=>e!=o);if(n)shoot(u,{x:o.x,y:o.y,target:n,r:.45,hit:e=>{hurt(e,70,'magic',u);stun(e,1.2,'hard')}})}});sfx('soft',u)},
  u=>{for(const m of allies(u))addBuff(m,m==u?{speed:.35,moon:1}:{speed:.2,sine:1},5);sfx('soft',u)}],
 vesper:[(u,a)=>{if(u!=G.me&&!enemies(u,7).some(o=>o.h))return false;shoot(u,{ang:a,range:7,r:.5,spd:18,heroOnly:true,hit:t=>{hurt(t,45,'magic',u);slow(t,.25,1.5);
   if(!buff(t,'unsoft')&&!buff(t,'unstun')&&!untouchable(t)){const b=Math.atan2(u.y-t.y,u.x-t.x),n=Math.max(0,Math.min(3,dist(u,t)-1.5));fx('stab',u.x,u.y,{ang:b+Math.PI,r:dist(u,t),color:u.h.color});for(let i=0;i<6;i++)move(t,Math.cos(b),Math.sin(b),n/6)}sfx('thump',t)}});sfx('sharp',u)},
  (u,a,d)=>{const r=Math.min(7,d);let n=7;G.zones.push({x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r,r:2,t:3.5,tick:0,every:.5,color:'#2ed8c3',curse:true,fn:z=>{if(n-->0)area(u,z.r,o=>{o.cursed=G.time+.55;hurt(o,10,'magic',u)},z.x,z.y)}});sfx('soft',u)},
  (u,a,d)=>{const r=Math.min(6,d);G.zones.push({x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r,r:3,t:3.5,tick:9,every:9,color:'#2ed8c3',cage:true,team:u.team,src:u,touched:new Set(),fn(){}});sfx('boom',u)}],
 shin:[(u,a)=>{u.dash={ang:a,left:6,hit:new Set()};sfx('slash',u)},
  (u,a)=>{const count=new Map();for(const k of[-.24,0,.24])shoot(u,{ang:a+k,range:5.5,r:.4,spd:18,hit:o=>{hurt(o,25,'phys',u);slow(o,.2,1.5);if(!o.h)return;const n=(count.get(o)||0)+1;count.set(o,n);if(n==3){addStack(u,1);addBuff(u,{speed:.25},2)}}});sfx('sharp',u)},
  u=>{if(u!=G.me&&!enemies(u,6).some(o=>o.h))return false;const bonus=stacks(u),n=4+bonus;addBuff(u,{unstun:1,invul:1,dance:1},2.6);slow(u,.5,2.6);u.stun=0;u.air=0;u.dash=null;
   // nada: harmonik 4 sampai 14 dari 110 Hz. Tiap petal bonus mengurangi damage semua petal 2 (2 gelombang)
   for(let i=0;i<n*2;i++)later(i*1.3/n,()=>{if(u.dead)return;const ang=u.face=i*TAU/n*1,dmg=36-2*bonus;area(u,6,o=>hurt(o,dmg,'phys',u,true));fx('petal',u.x,u.y,{ang,r:6,dur:.55,color:u.h.color});chime(110*(4+i%n),u)});
   later(2.6,()=>{u.stack=0})}],
 hirada:[(u,a)=>{if(u!=G.me&&!enemies(u,11).some(o=>o.h))return false;addBuff(u,{speed:-1},.7);fx('ring',u.x,u.y,{r:1.6,dur:.7,color:u.h.color});
   later(.7,()=>{if(u.dead||u.stun>0)return;const dx=Math.cos(a),dy=Math.sin(a),along=o=>(o.x-u.x)*dx+(o.y-u.y)*dy;
    let len=0;while(len<12&&!blocked(u.x+dx*len,u.y+dy*len,u.team))len+=.4;
    enemies(u,13,u,true).filter(o=>along(o)>0&&along(o)<=len+o.r&&Math.abs((o.x-u.x)*dy-(o.y-u.y)*dx)<o.r+.5).sort((p,q)=>along(p)-along(q)).forEach((o,i)=>hurt(o,60*.85**i*far(u,o,12),'phys',u));
    fx('stab',u.x,u.y,{ang:a,r:len,color:u.h.color});sfx('slash',u)})},
  (u,a)=>{const x=u.x,y=u.y;for(let i=0;i<6;i++)move(u,-Math.cos(a),-Math.sin(a),.5);u.air=.4;sfx('soft',u);
   G.zones.push({x,y,r:2.5,t:4,tick:.1,every:.1,team:u.team,mine:true,fn:z=>{const hit=enemies(u,z.r,z,true).filter(o=>!o.order);if(!hit.length)return;for(const o of hit){hurt(o,50*far(u,o,10),'phys',u);slow(o,.4,2,true)}fx('burst',x,y,{color:u.h.color,dur:.8});sfx('boom',z);z.t=0}})},
  (u,a,d)=>{if(u!=G.me&&!enemies(u,12).some(o=>o.h))return false;const r=Math.min(12,d),x=u.x+Math.cos(a)*r,y=u.y+Math.sin(a)*r;fx('ring',x,y,{r:4,dur:1.2,color:u.h.color});sfx('sharp',u);
   later(1.2,()=>{let n=5;G.zones.push({x,y,r:4,t:3,tick:0,every:.6,meteor:true,fn:z=>{if(n-->0){area(u,z.r,o=>{hurt(o,28*far(u,o,12),'phys',u,true);slow(o,.15,1)},x,y);sfx('thump',z)}}})})}]};
SKILLS.osmium=[
 u=>{let n=0;area(u,3.5,o=>{hurt(o,35,'magic',u);slow(o,.25,1.5);if(o.h)n++});if(n)shield(u,35*Math.min(3,n),3);fx('ring',u.x,u.y,{r:3.5,dur:.7,color:'#8f9bff'});fx('quake',u.x,u.y,{r:3.5,dur:.6,color:'#8f9bff'});sfx('crystal',u)},
 (u,a)=>{if(u!=G.me&&!enemies(u,6.5).some(o=>o.h))return false;shoot(u,{ang:a,range:6.5,r:.55,spd:15,hit:o=>{hurt(o,35,'magic',u);o.reso=G.time+3}});sfx('thump',u)},
 (u,a)=>{if(u!=G.me&&!enemies(u,10).some(o=>o.h))return false;const r=10,cx=u.x+Math.cos(a)*r,cy=u.y+Math.sin(a)*r,start=G.time;addBuff(u,{unsoft:1},1.5);shield(u,75,1.5);u.channel=G.time+1.5;fx('ring',cx,cy,{r:3,dur:1.5,color:'#8f9bff'});sfx('raise',u);
  later(1.5,()=>{if(u.dead||u.hardAt>start){u.channel=0;return}
   // lengkungan cekung menghadap Osmium, lebar 5.5m
   const pts=Array.from({length:11},(_,i)=>{const s=(i-5)*.6,back=.11*s*s;return{x:cx-Math.cos(a)*back-Math.sin(a)*s,y:cy-Math.sin(a)*back+Math.cos(a)*s}});
   for(const o of touching(u,pts,1.1)){const side=(o.x-cx)*Math.cos(a)+(o.y-cy)*Math.sin(a)<0?-1:1;move(o,Math.cos(a)*side,Math.sin(a)*side,1,true);move(o,0,0,0,true);hurt(o,80,'magic',u,true);slow(o,.3,3,true)}
   u.stone={pts,t:5,team:u.team,src:u};G.stones.push(u.stone);for(const o of G.units)if(!o.dead&&!o.order)move(o,0,0,0);G.shake=.5;fx('quake',cx,cy,{r:3.5,dur:.8,color:'#8f9bff'});sfx('wall',{x:cx,y:cy})})}];
const touching=(u,pts,reach)=>enemies(u,99,u,true).filter(o=>!o.order&&pts.some(p=>dist(o,p)<reach+o.r));
// tembok meluncur sampai ke Osmium dalam 0,45 dtk: makin jauh, makin cepat
function pullWall(u){const w=u.stone;w.pull={left:.45,hit:new Set(),drag:1.5+3.5*Math.min(1,dist(u,w.pts[5])/10)};w.t=1;u.stone=null;sfx('drag',u)}
function stepPull(w,dt){const u=w.src,p=w.pull,m=w.pts[5],f=Math.min(1,dt/p.left),dx=(u.x-m.x)*f,dy=(u.y-m.y)*f;for(const q of w.pts){q.x+=dx;q.y+=dy}
 for(const o of touching(u,w.pts,.7))if(!p.hit.has(o)){p.hit.add(o);const a=Math.atan2(u.y-o.y,u.x-o.x);move(o,Math.cos(a),Math.sin(a),Math.min(p.drag,dist(u,o)),true);stun(o,1,'soft');fx('ring',o.x,o.y,{r:1.2,color:'#8f9bff'})}
 if((p.left-=dt)<=0)w.t=0}
const far=(u,o,max)=>1+.25*Math.min(1,dist(u,o)/max);
const stacks=u=>u.stackT>G.time?u.stack:0;
function addStack(u,n){u.stack=Math.min(7,stacks(u)+n);u.stackT=G.time+5}
// dash Shin: melesat (bukan blink), tertahan tembok
function dashStep(u,dt){const d=u.dash,step=Math.min(d.left,24*dt);if(u.stun>0){u.dash=null;return}move(u,Math.cos(d.ang),Math.sin(d.ang),step);d.left-=step;fx('dot',u.x,u.y,{r:u.r,color:u.h.color});
 for(const o of enemies(u,u.r+.4,u,true))if(!d.hit.has(o)){d.hit.add(o);hurt(o,50,'phys',u);if(o.h)addStack(u,1)}if(d.left<=0)u.dash=null}
function cast(u,i,ang,d){if(i==2&&u.stone?.t>0&&!u.dead&&u.stun<=0)return pullWall(u);if(u.dead||u.stun>0||u.cd[i]>0||G.over||i==2&&u.lvl<ULT_LV)return;u.reveal=G.time+1;u.face=ang;const res=SKILLS[u.key][i](u,ang,d);if(res===false)return;u.cd[i]=res=='keep'?.3:u.h.cds[i]}
function useSpell(u){if(u.dead||u.scd>0||u.stun>0)return;u.scd=80;sfx('soft',u);const s=u.spell;
 if(s=='healing')heal(u,100);if(s=='inspire')addBuff(u,{aspd:.5},5);
 if(s=='petrify'){area(u,4,o=>stun(o,1,'hard'));fx('ring',u.x,u.y,{r:4,color:'#ccc'})}
 if(s=='teleport'){if(u!=G.me)u.face=u.team?0:Math.PI;fx('burst',u.x,u.y,{color:'#8ff',dur:.5});move(u,Math.cos(u.face),Math.sin(u.face),6,true);move(u,0,0,0);fx('spawn',u.x,u.y,{color:'#8ff',dur:.4})}}
// bidikan manual memilih musuh yang paling searah
function aimed(u,r,a,f){const l=enemies(u,r).filter(f);if(u!=G.me||!G.manual)return l[0];const off=o=>Math.abs(Math.atan2(Math.sin(Math.atan2(o.y-u.y,o.x-u.x)-a),Math.cos(Math.atan2(o.y-u.y,o.x-u.x)-a)));return l.sort((p,q)=>off(p)-off(q))[0]}
