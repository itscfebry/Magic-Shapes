// bonus damage ulti dijumlahkan dengan bonus damage level (hurt mengalikan LV_DMG)
const addDmg=(u,k)=>1+(up(u,k)-1)/(1+LV_DMG[u.lvl-1]),ultDmg=u=>addDmg(u,'ult');
const locked=u=>G.units.some(a=>a.buffs.some(b=>b.omni&&b.orbit==u));
// Mordax: energi dari proyektil (maks 200). Tiap 10 energi = +10 shield permanen
function charge(u,v){const a=u.energy||0,b=Math.min(400,a+v),n=Math.floor(b/20)-Math.floor(a/20);u.energy=b;if(!n)return;let s=u.shields.find(x=>x.mp);if(!s)u.shields.push(s={v:0,t:1e9,mp:1});s.v+=15*n}
const asProj=fn=>{G.proj=true;fn();G.proj=false};
// Tameng Prisma: 3 sisi segi enam, lebar 4m, menghadap arah saat dipasang
const front=(m,p)=>Math.abs(Math.atan2(Math.sin(Math.atan2(p.y-m.y,p.x-m.x)-m.gang),Math.cos(Math.atan2(p.y-m.y,p.x-m.x)-m.gang)))<=Math.PI/3;
const guardAt=s=>G.units.find(m=>m.guard>G.time&&!m.dead&&m.team!=s.team&&dist(m,s)<=2.9&&dist(m,s)>=1.2&&front(m,s));
const screened=(src,t)=>G.units.find(m=>m.guard>G.time&&!m.dead&&m.team==t.team&&front(m,src)&&(m==t||dist(m,t)<3.5&&!front(m,t)));
function parry(m,pt){const s=m.shields.find(x=>x.tm)||(m.shields.push({v:0,t:2,tm:1}),m.shields.at(-1));s.v=Math.min(100,s.v+10);s.t=2;m.war=G.time;charge(m,pt??10);fx('ring',m.x+Math.cos(m.gang)*2.5,m.y+Math.sin(m.gang)*2.5,{r:.8,color:'#9dff9a'});sfx('crystal',m)}
// ledakan Hex Force: ditekan lagi = knockback, habis waktu = hantaman gada
const inHex=(c,o,R)=>{const d=dist(c,o),a=Math.atan2(o.y-c.y,o.x-c.x);return d*Math.cos(((a%(TAU/6))+TAU/6)%(TAU/6)-TAU/12)<=R*.866+o.r};
function burst(u,slam){const f=u.force;u.force=null;fx('hex',f.x,f.y,{r:8,dur:.7});G.shake=.7;sfx('boom',u);
 area(u,7,o=>{if(o.order||untouchable(o)||!inHex(f,o,7))return;hurt(o,slam?80:40,'phys',u);stun(o,slam?2.5:1,'hard');if(!slam){const d=dist(f,o),a=Math.atan2(o.y-f.y,o.x-f.x),n=6+2*Math.max(0,1-d/7);o.fly={t:.35,x:o.x+Math.cos(a)*n,y:o.y+Math.sin(a)*n}}},f.x,f.y)}
function basic(u){if(locked(u)||u.chan>G.time)return;if(u.spear>G.time&&cvSpear(u))return;if(u.key=='mordax'){const big=u.combo%4==3,t=enemies(u,big?3.5:3).find(o=>!untouchable(o,true));if(!t)return;u.combo++;u.reveal=G.time+1;u.acd=1.2/(1+buff(u,'aspd'));u.face=Math.atan2(t.y-u.y,t.x-u.x);u.swing=.2;
  if(big){u.dash={ang:u.face,left:Math.max(0,dist(u,t)-1.5),hit:new Set(),plain:true};u.air=.3;stun(t,.5,'hard')}G.basic=true;hurt(t,big?30:20,'phys',u);G.basic=false;fx(big?'quake':'slash',big?t.x:u.x,big?t.y:u.y,{ang:u.face,r:big?1.8:3,dur:.4,color:u.h.color});sfx('thump',u);return}if(u.key=='anahilta')return axe(u);const h=u.h,rage=buff(u,'rage'),range=rage?10:u.amp>G.time?8.5:h.range,fourth=u.key=='zed'&&u.combo%4==3&&enemies(u,4).find(o=>o==u.last&&!untouchable(o,true)),p=u.prey,t=fourth||p&&!p.dead&&dist(u,p)-p.r<=range&&p||enemies(u,range).find(o=>!untouchable(o,true));if(!t)return;
 u.reveal=G.time+1;u.acd=(rage?1.2:u.amp>G.time?.6:h.cd)/(buff(u,'aspd')+up(u,'as'));
 if(u.key=='enka'){const big=u.amp>G.time;shoot(u,{pt:big?1:.5,target:t,r:big?.3:.27,hit:o=>{G.basic=true;hurt(o,(big?16:h.dmg)*addDmg(u,'bas'),h.type,u);o.ambN=o.ambT>G.time?Math.min(30,o.ambN+1):1;o.ambT=G.time+3;slow(o,.05+.1*(o.ambN-1)/29,1,false,'enka')}});sfx('amber',u);u.ammo=(u.ammo??30)-(big?3:1);if(u.ammo<=0){u.ammo=30;u.acd=1.25}return}u.face=Math.atan2(t.y-u.y,t.x-u.x);u.swing=.2;
 let dmg=rage?40*ultDmg(u):u.dark>G.time?22:h.dmg,quick=false;if(u.key=='osmium'){u.throws=(u.throws||0)%5+1;quick=u.throws==5;if(u.throws==4)u.acd=.5/(1+buff(u,'aspd'))}
 const land=o=>{if(u.key=='intania'){u.ic=u.icT==o?u.ic+1:1;u.icT=o;if(u.ic==4){slow(o,.1,2);u.ic=0}}G.basic=true;hurt(o,u.key=='hirada'?dmg*far(u,o,10):dmg,h.type,u);if(u.key=='razon')razonHit(u,o);if(u.key=='chevron')heal(u,4*up(u,'ls'));if(u.key=='aurelia')auraBasic(u,o);if(u.key=='ragnar')heal(u,4*up(u,'ls'));if(u.key=='avenn')heal(u,4*up(u,'ls'));if(u.key=='ectis'&&u.charged)momentum(u,o);if(quick&&o.reso>G.time){hurt(o,20,'magic',u);slow(o,.2,1,false,'res');fx('ring',o.x,o.y,{r:1.6,color:'#9fa8ff'});sfx('crystal',o)}if(u.key=='balthor')slow(o,.1,1,false,'bb');if(u.key=='lumen')slow(o,.05,1,false,'lb');if(u.key=='shin'&&o.h)addStack(u,1);if(rage){slow(o,.2,1,false,'kr');heal(u,15*up(u,'heal'));shield(u,10,4)}G.basic=false};
 if(u.key=='zed'){u.combo=u.last==t?u.combo+1:1;u.last=t;if(u.combo%4==0)dmg=42}
 if(h.range>=7||u.key=='osmium'){shoot(u,{target:t,hit:land});sfx(u.key=='kael'?'sharp':u.key=='osmium'?'thump':'soft',u)}
 else{land(t);fx(u.key=='zed'?'whip':'slash',u.x,u.y,{ang:u.face,r:h.range,color:h.color});sfx(u.key=='balthor'?'thump':'slash',u)}}
function area(u,r,fn,x=u.x,y=u.y){for(const o of enemies(u,r,{x,y},true))fn(o)}
function dash(u,ang,d,onPass){const hit=new Set(),n=10;for(let i=0;i<n;i++){fx('dot',u.x,u.y,{r:u.r,color:u.h.color});move(u,Math.cos(ang),Math.sin(ang),d/n,u.key=='zed');for(const o of enemies(u,u.r+.4,u,true))if(!hit.has(o)){hit.add(o);onPass(o)}}
 if(u.key=='zed')move(u,0,0,0);return[...hit]}
// cast mengembalikan false bila tidak ada target (cooldown tidak terpakai)
const SKILLS={
 ragnar:[(u,a)=>{const t=aimed(u,5,a,o=>1);if(!t)return false;u.face=Math.atan2(t.y-u.y,t.x-u.x);hurt(t,80,'phys',u);slow(t,.3,1.5);shield(u,60,4);fx('stab',u.x,u.y,{ang:u.face,r:5,color:'#fff'});sfx('slash',u)},
  (u,a)=>{area(u,4,o=>{if(Math.cos(Math.atan2(o.y-u.y,o.x-u.x)-a)>0){hurt(o,60,'phys',u);slow(o,.5,3,true)}});fx('cone',u.x,u.y,{ang:a,r:4,w:TAU/4,color:'#b9ffc5',dur:.4});sfx('slash',u)},
  u=>{u.slows=[];shield(u,80,6);addBuff(u,{speed:.3+up(u,'msp')-1,aspd:.4,unsoft:1},6);sfx('boom',u)}],
 kael:[(u,a)=>{for(const k of[-.18,0,.18])shoot(u,{ang:a+k,r:.45,range:8,hit:o=>{hurt(o,30,'phys',u);slow(o,.2,2)}});addBuff(u,{speed:.3,sine:1},3);sfx('sharp',u)},
  (u,a)=>{const t=aimed(u,10,a,o=>1);if(!t)return false;shoot(u,{target:t,r:.5,color:'#fff6a0',hit:o=>{hurt(o,60,'phys',u);stun(o,1,'soft')}});sfx('sharp',u)},
  u=>{addBuff(u,{rage:1},8.4);sfx('boom',u)}],
 nova:[(u,a,d)=>{const r=Math.min(8,d),z={x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r,r:2,t:3,tick:0,every:.2,color:'#4da6ff',fn:z=>{area(u,z.r,o=>{hurt(o,8,'magic',u);slow(o,.3,.3,false,'nz')},z.x,z.y);for(const m of allies(u))if(m!=u&&dist(m,z)<z.r&&!m.buffs.some(b=>b.wind))addBuff(m,{speed:.1,wind:1},2)}};G.zones.push(z);sfx('soft',u)},
  (u,a)=>{const t=aimed(u,6,a,o=>1);if(!t)return false;for(let i=0;i<5;i++)later(i*.4,()=>{if(!u.dead&&!u.stun){shoot(u,{target:t,r:.3,hit:o=>{hurt(o,15,'magic',u);slow(o,.1,2)}});sfx('soft',u)}})},
  (u,a)=>{const t=aimed(u,99,a,o=>o.h);if(!t)return false;slow(u,.75,1.5);shield(u,75*up(u,'ush'),1.5);fx('ring',u.x,u.y,{r:2,dur:1.5,color:'#9fd0ff'});later(1.5,()=>{if(!u.dead&&!u.stun){shoot(u,{target:t,spd:6,r:.9,range:200,wall:true,ult:true,hit:o=>{o.navy=G.time+2;hurt(o,100*ultDmg(u),'magic',u,true);stun(o,2,'hard')}});sfx('boom',u)}})}],
 balthor:[u=>{shield(u,100,2);addBuff(u,{resist:.5},2);for(let i=0;i<3;i++)later(i*.66,()=>{if(u.dead)return;area(u,4,o=>{hurt(o,20,0,u);slow(o,.1,2)});fx('ring',u.x,u.y,{r:4,color:'#ffab91'});sfx('thump',u)})},
  (u,a)=>{dash(u,a,5,o=>{stun(o,.8,'air')});sfx('boom',u)},
  u=>{area(u,8,o=>{hurt(o,60,0,u,true);slow(o,.5,4,true);if(dist(u,o)<=4+o.r)stun(o,.8,'air')});shield(u,100,4);addBuff(u,{unhard:1},4);fx('quake',u.x,u.y,{r:8,dur:1,color:'#ff7043'});sfx('boom',u)}],
 zed:[(u,a)=>{const re=u.redash>G.time,hit=dash(u,a,5,o=>{if(!re)hurt(o,50,'phys',u)});sfx('slash',u);if(!re&&hit.some(o=>o.h)){u.redash=G.time+2.5;return 'keep'}u.redash=0},
  (u,a)=>{const t=aimed(u,5,a,o=>1);if(!t)return false;addBuff(u,{ghost:1},.7);later(.7,()=>{if(u.dead)return;u.x=t.x-Math.cos(u.face);u.y=t.y;move(u,0,0,0);shield(u,75*up(u,'s2'),3);addBuff(u,{speed:.3,aspd:.15},3);sfx('slash',u)})},
  (u,a)=>{const t=aimed(u,4,a,o=>o.h);if(!t)return false;addBuff(u,{dodge:1,unslow:1,orbit:t},1.5);u.slows=[];for(let i=1;i<=4;i++)later(i*.36,()=>{if(!u.dead){hurt(t,35*ultDmg(u),'phys',u);fx('whip',t.x,t.y,{ang:i*2,r:2.5,color:'#d9b3ff'});sfx('slash',u)}})}],
 lumen:[u=>{for(const m of allies(u)){heal(m,50*up(u,'heal'));if(buff(u,'moon'))heal(m,25*up(u,'heal'))}area(u,6,o=>hurt(o,50,'magic',u));fx('ring',u.x,u.y,{r:6,dur:.6,color:'#ffd6f5'});sfx('soft',u)},
  (u,a)=>{const t=aimed(u,6,a,o=>1);if(!t)return false;shoot(u,{target:t,r:.45,hit:o=>{hurt(o,50,'magic',u);const n=enemies(u,4,o).find(e=>e!=o);if(n)shoot(u,{x:o.x,y:o.y,target:n,r:.45,hit:e=>{hurt(e,70,'magic',u);stun(e,1.5,'hard')}})}});sfx('soft',u)},
  u=>{for(const m of allies(u))addBuff(m,m==u?{speed:.35,moon:1}:{speed:.2,sine:1},5);sfx('soft',u)}],
 vesper:[(u,a)=>{if(u!=G.me&&!enemies(u,7).some(o=>o.h))return false;shoot(u,{ang:a,range:7,r:.5,spd:18,heroOnly:true,hit:t=>{hurt(t,45,'magic',u);slow(t,.25,1.5);
   if(!buff(t,'unsoft')&&!buff(t,'unstun')&&!untouchable(t)){const b=Math.atan2(u.y-t.y,u.x-t.x),n=Math.max(0,Math.min(3,dist(u,t)-1.5));fx('stab',u.x,u.y,{ang:b+Math.PI,r:dist(u,t),color:u.h.color});for(let i=0;i<6;i++)move(t,Math.cos(b),Math.sin(b),n/6)}sfx('thump',t)}});sfx('sharp',u)},
  (u,a,d)=>{const r=Math.min(7,d);let n=7;G.zones.push({x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r,r:2,t:3.5,tick:0,every:.5,color:'#2ed8c3',curse:true,fn:z=>{if(n-->0)area(u,z.r,o=>{o.cursed=G.time+.55;hurt(o,10*up(u,'s2'),'magic',u)},z.x,z.y)}});sfx('soft',u)},
  (u,a,d)=>{const r=Math.min(6,d);G.zones.push({x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r,r:2.5,t:3.5,tick:9,every:9,color:'#2ed8c3',cage:true,team:u.team,src:u,touched:new Set(),fn(){}});sfx('boom',u)}],
 shin:[(u,a)=>{u.dash={ang:a,left:7,hit:new Set()};sfx('slash',u)},
  (u,a)=>{const count=new Map();for(const k of[-.24,0,.24])shoot(u,{ang:a+k,range:5.5,r:.4,spd:18,hit:o=>{hurt(o,25,'phys',u);slow(o,.2,1.5);if(!o.h)return;const n=(count.get(o)||0)+1;count.set(o,n);if(n==3){addStack(u,1);addBuff(u,{speed:.25},2)}}});sfx('sharp',u)},
  u=>{if(u!=G.me&&!enemies(u,6).some(o=>o.h))return false;const bonus=stacks(u),n=4+bonus;addBuff(u,{unstun:1,invul:1,dance:1},3);slow(u,.2,3);u.stun=0;u.air=0;u.dash=null;
   // nada: harmonik 4 sampai 14 dari 110 Hz. Tiap petal bonus mengurangi damage semua petal 1,5 (2 gelombang)
   for(let i=0;i<n*2;i++){const t=i*1.5/n,ang=i*TAU/n,dmg=32-1.5*bonus,hit=new Set();let x,y;
    later(t,()=>{if(u.dead)return;x=u.x;y=u.y;u.face=ang;fx('petal',x,y,{ang,r:6,dur:.55,color:u.h.color});chime(110*(4+i%n),u)});
    for(let j=1;j<=8;j++)later(t+j*.55/8,()=>{if(x==null)return;const d=.8+ease(j/8)*4.6;area(u,.9,o=>{if(!hit.has(o)){hit.add(o);asProj(()=>hurt(o,dmg,'phys',u,true))}},x+Math.cos(ang)*d,y+Math.sin(ang)*d)})}
   later(3,()=>{u.stack=0})}],
 hirada:[(u,a)=>{if(u!=G.me&&!enemies(u,11).some(o=>o.h))return false;addBuff(u,{speed:-1},.7);fx('ring',u.x,u.y,{r:1.6,dur:.7,color:u.h.color});
   later(.7,()=>{if(u.dead||u.stun>0)return;const dx=Math.cos(a),dy=Math.sin(a),along=o=>(o.x-u.x)*dx+(o.y-u.y)*dy;
    let len=0;while(len<12&&!blocked(u.x+dx*len,u.y+dy*len,u.team))len+=.4;
    enemies(u,13,u,true).filter(o=>along(o)>0&&along(o)<=len+o.r&&Math.abs((o.x-u.x)*dy-(o.y-u.y)*dx)<o.r+.5).sort((p,q)=>along(p)-along(q)).forEach((o,i)=>{const m=screened(u,o);if(m)return parry(m);asProj(()=>hurt(o,60*up(u,'skill')*.85**i*far(u,o,12),'phys',u))});
    fx('stab',u.x,u.y,{ang:a,r:len,color:u.h.color});sfx('slash',u)})},
  (u,a)=>{const x=u.x,y=u.y;for(let i=0;i<5;i++)move(u,-Math.cos(a),-Math.sin(a),.6);u.air=.4;sfx('soft',u);
   G.zones.push({x,y,r:2.5,t:4,tick:.1,every:.1,team:u.team,mine:true,fn:z=>{const hit=enemies(u,z.r,z,true).filter(o=>!o.order);if(!hit.length)return;for(const o of hit){hurt(o,50*up(u,'skill')*far(u,o,10),'phys',u);slow(o,.4,2,true)}fx('burst',x,y,{color:u.h.color,dur:.8});sfx('boom',z);z.t=0}})},
  (u,a,d)=>{if(u!=G.me&&!enemies(u,12).some(o=>o.h))return false;const r=Math.min(12,d),x=u.x+Math.cos(a)*r,y=u.y+Math.sin(a)*r;fx('warn',x,y,{r:4,dur:1.2,color:u.h.color});danger(u,x,y,4,1.2,3.6,140);sfx('sharp',u);
   later(1.2,()=>{let n=5;G.zones.push({x,y,r:4,t:3,tick:0,every:.6,meteor:true,fn:z=>{if(n-->0){area(u,z.r,o=>{hurt(o,28*far(u,o,12),'phys',u,true);slow(o,.15,1)},x,y);sfx('thump',z)}}})})}]};
SKILLS.osmium=[
 u=>{let n=0;area(u,3.5,o=>{hurt(o,35,'magic',u);slow(o,.25,1.5);if(o.h)n++});if(n)shield(u,35*Math.min(3,n),3);fx('ring',u.x,u.y,{r:3.5,dur:.7,color:'#8f9bff'});fx('quake',u.x,u.y,{r:3.5,dur:.6,color:'#8f9bff'});sfx('crystal',u)},
 (u,a)=>{if(u!=G.me&&!enemies(u,6.5).some(o=>o.h))return false;shoot(u,{ang:a,range:6.5,r:.55,spd:15,hit:o=>{hurt(o,35,'magic',u);o.reso=G.time+3}});sfx('thump',u)},
 (u,a)=>{if(u!=G.me&&!enemies(u,10).some(o=>o.h))return false;const r=10,cx=u.x+Math.cos(a)*r,cy=u.y+Math.sin(a)*r,start=G.time;addBuff(u,{unsoft:1},1.25);shield(u,75,1.25);u.channel=G.time+1.25;fx('warn',cx,cy,{r:3,dur:1.25,color:'#8f9bff'});danger(u,cx,cy,3,1.25,1.25,80*ultDmg(u));sfx('raise',u);
  later(1.25,()=>{if(u.dead||u.hardAt>start){u.channel=0;return}
   // lengkungan cekung menghadap Osmium, lebar 5.5m
   const pts=Array.from({length:11},(_,i)=>{const s=(i-5)*.6,back=.11*s*s;return{x:cx-Math.cos(a)*back-Math.sin(a)*s,y:cy-Math.sin(a)*back+Math.cos(a)*s}});
   for(const o of touching(u,pts,1.1)){const side=(o.x-cx)*Math.cos(a)+(o.y-cy)*Math.sin(a)<0?-1:1;move(o,Math.cos(a)*side,Math.sin(a)*side,1,true);move(o,0,0,0,true);hurt(o,80*ultDmg(u),'magic',u,true);slow(o,.3,3,true)}
   u.stone={pts,t:5,team:u.team,src:u};G.stones.push(u.stone);for(const o of G.units)if(!o.dead&&!o.order)move(o,0,0,0);G.shake=.5;fx('quake',cx,cy,{r:3.5,dur:.8,color:'#8f9bff'});sfx('wall',{x:cx,y:cy})})}];
const touching=(u,pts,reach)=>enemies(u,99,u,true).filter(o=>!o.order&&pts.some(p=>dist(o,p)<reach+o.r));
// tembok meluncur sampai ke Osmium dalam 0,45 dtk: makin jauh, makin cepat
function pullWall(u){const w=u.stone;w.pull={left:.45,hit:new Set(),drag:1.5+3.5*Math.min(1,dist(u,w.pts[5])/10)};w.t=1;u.stone=null;sfx('drag',u)}
function stepPull(w,dt){const u=w.src,p=w.pull,m=w.pts[5],f=Math.min(1,dt/p.left),dx=(u.x-m.x)*f,dy=(u.y-m.y)*f;for(const q of w.pts){q.x+=dx;q.y+=dy}
 for(const o of touching(u,w.pts,.7))if(!p.hit.has(o)){p.hit.add(o);const a=Math.atan2(u.y-o.y,u.x-o.x);move(o,Math.cos(a),Math.sin(a),Math.min(p.drag,dist(u,o)),true);stun(o,1,'soft');fx('ring',o.x,o.y,{r:1.2,color:'#8f9bff'})}
 if((p.left-=dt)<=0)w.t=0}
function axe(u){const m=buff(u,'reach')?1.5:1,live=u.bladeT>G.time,power=live&&u.blades>0,last=live&&u.finisher,cleave=power||!last&&u.axe==3;
 const t=enemies(u,(cleave?4:2)*m).find(o=>!untouchable(o,true));if(!t)return;u.reveal=G.time+1;u.acd=1/(1+buff(u,'aspd'));u.face=Math.atan2(t.y-u.y,t.x-u.x);u.swing=.2;G.basic=true;
 if(last){hurt(t,75,'phys',u);slow(t,.15,2);u.finisher=false;u.acd+=.3;fx('quake',t.x,t.y,{r:2,dur:.5,color:u.h.color});sfx('boom',u)}
 else if(cleave){let hit=false;for(const o of enemies(u,4*m,u,true))if(Math.cos(Math.atan2(o.y-u.y,o.x-u.x)-u.face)>=0){hurt(o,power?38.4:32,'phys',u);slow(o,.15,3,true);if(!o.order)hit=true}
  fx('slash',u.x,u.y,{ang:u.face,r:4*m,color:u.h.color});sfx('slash',u);if(!power){u.axe=0;u.acd+=.3}else if(hit){heal(u,10*up(u,'heal'));shield(u,15,2);if(--u.blades==0)u.finisher=true}}
 else{hurt(t,18,'phys',u);u.axe=(u.axe||0)+1;fx('slash',u.x,u.y,{ang:u.face,r:2*m,color:'#ff9aa5'});sfx('slash',u)}
 G.basic=false}
const solid=o=>!o.order;
SKILLS.anahilta=[
 u=>{addBuff(u,{unsoft:1,cancel:1},1);addBuff(u,{speed:.15,dr:.15,cancel:1},6);u.shields.push({v:50*up(u,'sh'),t:6,ax:1});fx('ring',u.x,u.y,{r:2,dur:.5,color:u.h.color});sfx('raise',u)},
 (u,a)=>{const t=aimed(u,4,a,solid);if(!t)return false;u.face=Math.atan2(t.y-u.y,t.x-u.x);u.dash={ang:u.face,left:Math.max(0,dist(u,t)-1.5),hit:new Set(),plain:true};u.blades=3;u.finisher=false;u.bladeT=G.time+8;u.acd=.25;sfx('slash',u)},
 (u,a)=>{const t=aimed(u,7,a,o=>o.h)||aimed(u,7,a,solid);if(!t)return false;u.leap={t:.8,target:t};fx('warn',t.x,t.y,{r:1.8,dur:.8,color:u.h.color,follow:t});u.air=.8;sfx('raise',u)}];
function stepLeap(u,dt){const p=u.leap,o=p.target,f=Math.min(1,dt/p.t),dx=o.x-u.x,dy=o.y-u.y,d=Math.hypot(dx,dy);if(d>1.4)move(u,dx/d,dy/d,(d-1.4)*f,true);
 if((p.t-=dt)>0)return;u.leap=null;move(u,0,0,0);if(!o.dead&&dist(u,o)<3)slow(o,.3,1.5,true);addBuff(u,{reach:1,unsoft:1,speed:.1,dr:.08},5);shield(u,50,5);G.shake=.3;fx('quake',u.x,u.y,{r:3,dur:.7,color:u.h.color});sfx('wall',u)}
function momentum(u,o){u.charged=false;u.moved=0;u.momentumCd=G.time+10;hurt(o,20,'phys',u);if(!o.order){const b=Math.atan2(u.y-o.y,u.x-o.x);move(o,Math.cos(b),Math.sin(b),Math.max(0,Math.min(1,dist(u,o)-1.5)));slow(o,.9,.8,false,'momentum')}fx('ring',o.x,o.y,{r:1.8,color:u.h.color});sfx('anchor',o)}
SKILLS.ectis=[
 (u,a)=>{const off=m=>Math.abs(Math.atan2(Math.sin(Math.atan2(m.y-u.y,m.x-u.x)-a),Math.cos(Math.atan2(m.y-u.y,m.x-u.x)-a))),list=allies(u).filter(m=>m!=u&&dist(u,m)<=6*up(u,'rng')).sort((p,q)=>u==G.me&&G.manual?off(p)-off(q):dist(u,p)-dist(u,q)),m=list[0];if(!m)return false;
  u.tether={m,t:G.time+3};addBuff(u,{speed:.2},3);addBuff(m,{speed:.2},3);sfx('chain',u);return 'keep'},
 (u,a)=>{if(u!=G.me&&!enemies(u,5).some(o=>o.h))return false;const dx=Math.cos(a),dy=Math.sin(a),along=o=>(o.x-u.x)*dx+(o.y-u.y)*dy;
  const hit=enemies(u,6,u,true).filter(o=>along(o)>0&&along(o)<=5+o.r&&Math.abs((o.x-u.x)*dy-(o.y-u.y)*dx)<o.r+.8);
  for(const o of hit){hurt(o,45,'phys',u);slow(o,.25,1.5)}const body=hit.filter(o=>!o.order);
  if(body.length>1){const cx=body.reduce((s,o)=>s+o.x,0)/body.length,cy=body.reduce((s,o)=>s+o.y,0)/body.length;for(const o of body){const d=Math.hypot(cx-o.x,cy-o.y);if(d>.6)move(o,(cx-o.x)/d,(cy-o.y)/d,d-.5);stun(o,.8,'hard')}fx('burst',cx,cy,{color:u.h.color,dur:.7})}
  G.chains.push({a:u,b:{x:u.x+dx*5,y:u.y+dy*5},t:.35});fx('quake',u.x+dx*4,u.y+dy*4,{r:2,dur:.5,color:u.h.color});sfx('anchor',u)},
 u=>{if(u!=G.me&&!enemies(u,5).some(o=>o.h))return false;u.dir=-(u.dir||-1);u.slows=[];u.spin=G.time+4;addBuff(u,{dr:.25,unslow:1,dance:1},4);let n=0;
  G.zones.push({x:u.x,y:u.y,r:5,t:4,tick:0,every:.05,color:u.h.color,whirl:true,src:u,fn:z=>{if(u.dead){z.t=0;return}z.x=u.x;z.y=u.y;const hit=n%16==0&&n<80;n++;
   area(u,5,o=>{if(hit)hurt(o,20*ultDmg(u),'phys',u,true);if(!o.order){const b=Math.atan2(o.y-u.y,o.x-u.x)+Math.PI/2*u.dir;move(o,Math.cos(b),Math.sin(b),.07)}});
   for(const m of allies(u))if(m!=u&&dist(m,u)<=5){m.slows=[];m.stun=0;m.ice=0;m.buffs=m.buffs.filter(b=>!b.whirl);addBuff(m,{aspd:.25,whirl:1},.3)}
   if(hit)sfx('whirl',u)}})}];
function fling(u){const m=u.tether.m;u.tether=null;u.cd[0]=cdOf(u,0);if(m.dead||dist(u,m)>8*up(u,'rng'))return;
 const d=dist(u,m)||1,dx=(u.x-m.x)/d,dy=(u.y-m.y)/d;m.fly={t:.35,x:u.x+dx*4*up(u,'rng'),y:u.y+dy*4*up(u,'rng')};m.air=.45;shield(m,50*up(u,'esh'),3*up(u,'esh'));sfx('chain',u);G.chains.push({a:u,b:m,t:.35})}
function stepFly(m,dt){const p=m.fly,f=Math.min(1,dt/p.t);move(m,(p.x-m.x)*f,(p.y-m.y)*f,1,true);if((p.t-=dt)<=0){m.fly=null;move(m,0,0,0)}}
const far=(u,o,max)=>.5+.75*Math.min(1,dist(u,o)/max);
const stacks=u=>u.stackT>G.time?u.stack:0;
function addStack(u,n){u.stack=Math.min(7,stacks(u)+n);u.stackT=G.time+5}
// dash Shin: melesat (bukan blink), tertahan tembok
function dashStep(u,dt){const d=u.dash,step=Math.min(d.left,(d.spd||24)*dt);if(u.stun>0||u.root>G.time){u.dash=null;return}move(u,Math.cos(d.ang),Math.sin(d.ang),step,d.thru);d.left-=step;fx(d.trail?'trail':'dot',u.x,u.y,{ang:d.ang,r:u.r,color:u.h.color});
 if(!d.plain)for(const o of enemies(u,u.r+.4,u,true))if(!d.hit.has(o)){d.hit.add(o);if(d.on)d.on(o);else{hurt(o,45,'phys',u);if(o.h)addStack(u,1)}}if(d.left<=0){u.dash=null;move(u,0,0,0)}}
// Soul Mark: skill dash/blink dan spell terkunci
const DASH={zed:[0,1],balthor:[1],shin:[0],anahilta:[1,2],hirada:[1],avenn:[1],razon:[2],chevron:[0]};
// 0 untuk HP dasar terkecil, 1 untuk terbesar
const bulk=o=>Math.max(0,Math.min(1,(o.h.hp-200)/350));
SKILLS.avenn=[
 (u,a)=>{let got=false;for(const o of enemies(u,5,u,true)){const q=Math.atan2(o.y-u.y,o.x-u.x)-a;if(o.order||Math.abs(Math.atan2(Math.sin(q),Math.cos(q)))>TAU/16)continue;hurt(o,50,'phys',u);got=true;o.mark=G.time+3;heal(u,o.h?25+25*bulk(o):10)}
  if(got)addBuff(u,{speed:.1},3);fx('cone',u.x,u.y,{ang:a,r:5,color:u.h.color,dur:.45});sfx('slash',u)},
 (u,a)=>{u.dash={ang:a,left:4.5,spd:16,thru:2,trail:1,hit:new Set(),on:o=>{if(!o.order){hurt(o,22,'phys',u);slow(o,.15,1,true)}}};sfx('rush',u);u.charges=(u.charges??3)-1;if(u.charges>0){u.chainT=G.time+4.5/16+1.5;return 4.5/16}u.charges=3;u.chainT=0},
 (u,a)=>{let t=aimed(u,6,a,o=>o.h)||aimed(u,6,a,o=>o.kind=='creep');if(!t)return false;const T=2.2,b={ghost:1,omni:1,unstun:1,unslow:1,unsoft:1,unhard:1,dance:1,orbit:t};u.dash=null;u.stun=0;u.slows=[];addBuff(u,b,T);slow(t,.5,T,false,'omni');sfx('boom',u);
  for(let i=1;i<=10;i++)later(T*(i/10)**.6,()=>{const b=u.buffs.find(x=>x.omni);if(u.dead||!b)return;const t=omniAim(u,b);if(!t)return;
   const q=(Math.random()*8|0)*TAU/8,h=(t.h?3+3*bulk(t):3)*(t.mark>G.time?2:1),left=T-T*(i/10)**.6;hurt(t,18*ultDmg(u),'phys',u);heal(u,h);slow(t,.5,left,false,'omni');
   for(const o of enemies(u,4,t,true))if(o!=t&&!o.order&&!untouchable(o))hurt(o,18*.2*ultDmg(u),'phys',u);
   fx('cut',t.x,t.y,{ang:q,r:4,color:u.h.color,dur:.35});sfx('slash',t);if(i==10)omniEnd(u,b);else omniAim(u,b)})}];
// target mati: pindah ke hero/creature terdekat, kalau tidak ada ulti langsung selesai
function omniAim(u,b){let t=b.orbit;if(!t.dead)return t;t=enemies(u,4,t,true).find(o=>(o.h||o.kind=='creep')&&!untouchable(o));if(t)return b.orbit=t;omniEnd(u,b)}
// selesai ulti: +25% speed 3 dtk dan 1 dash gratis bila dash sedang cooldown
function omniEnd(u,b){if(!u.buffs.includes(b))return;u.buffs=u.buffs.filter(x=>x!=b);addBuff(u,{speed:.25},3);if(u.cd[1]>0){u.cd[1]=0;u.charges=1;u.chainT=0}move(u,0,0,0)}
// Freezing: 6 damage tiap 0,8 dtk + slow 5%, tidak menumpuk
const amp=u=>{u.amp=G.time+4.2;u.buffs=u.buffs.filter(b=>!b.amp);addBuff(u,{speed:.1,amp:1},4.2)};
function chill(src,t,dur){if(t.order||untouchable(t))return;t.chill=Math.max(t.chill||0,G.time+dur);t.chillBy=src;if(!(t.chillAt>G.time))t.chillAt=G.time+.8;slow(t,.05,dur,false,'chill')}
const spot=(u,a,d,max)=>[u.x+Math.cos(a)*Math.min(max,d),u.y+Math.sin(a)*Math.min(max,d)];
SKILLS.intania=[
 (u,a)=>{if(u!=G.me&&!enemies(u,7).some(o=>o.h))return false;const x=u.x,y=u.y,hit=new Set();fx('frost',x,y,{ang:a,r:8,dur:1});sfx('crystal',u);
  for(let j=1;j<=8;j++)later(j*.04,()=>area(u,j,o=>{const q=Math.atan2(o.y-y,o.x-x)-a,d=dist({x,y},o);if(o.order||hit.has(o)||Math.abs(Math.atan2(Math.sin(q),Math.cos(q)))>TAU/12)return;hit.add(o);hurt(o,48,'magic',u);
   if(d<=6){slow(o,.1,2);if(!untouchable(o)&&!buff(o,'unstun')&&!buff(o,'unhard')){move(o,(o.x-x)/(d||1),(o.y-y)/(d||1),2*Math.max(0,1-d/6));stun(o,1,'hard');o.ice=G.time+1}}},x,y))},
 (u,a,d)=>{if(u!=G.me&&!enemies(u,7).some(o=>o.h))return false;const[x,y]=spot(u,a,d,7);fx('warn',x,y,{r:1,dur:.8,color:u.h.color});fx('lob',u.x,u.y,{tx:x,ty:y,h:2.5,color:'#9fe8ff',dur:.8});sfx('soft',u);
  later(.8,()=>{area(u,1,o=>{if(o.order)return;asProj(()=>hurt(o,20,'magic',u));chill(u,o,3+3*Math.max(0,1-dist({x,y},o)/1))},x,y);fx('burst',x,y,{color:u.h.color,dur:.6});sfx('crystal',u)})},
 (u,a,d)=>{if(u!=G.me&&!enemies(u,12).some(o=>o.h))return false;const[x,y]=spot(u,a,d,12);fx('warn',x,y,{r:6,dur:1.2,color:u.h.color});fx('orb',x,y,{dur:1.2});danger(u,x,y,6,1.2,1.2,160*ultDmg(u));sfx('raise',u);
  later(1.2,()=>{area(u,6,o=>{if(o.order)return;hurt(o,160*ultDmg(u),'magic',u);slow(o,.25,2.5,true);chill(u,o,3)},x,y);fx('husk',x,y,{dur:1.1});fx('shock',x,y,{r:7.5,dur:.8});fx('shock',x,y,{r:10,dur:1.4});fx('burst',x,y,{color:'#fff',dur:.8});G.shake=.9;sfx('boom',u)})}];
SKILLS.enka=[
 (u,a)=>{const t=aimed(u,6.75,a,o=>o.h)||aimed(u,6.75,a,o=>!o.order);if(!t)return false;fx('lob',u.x,u.y,{follow:t,tx:t.x,ty:t.y,h:.6,color:'#ffb020',dur:.3});sfx('glue',u);
  later(.3,()=>{amp(u);if(t.dead||untouchable(t))return;if(screened(u,t))return parry(screened(u,t));asProj(()=>hurt(t,50,'magic',u));slow(t,.5,2);fx('shock',t.x,t.y,{r:1.8,dur:.45,color:'#ffd978'})})},
 u=>{u.slows=[];u.hover=G.time+6;addBuff(u,{speed:.35,sine:1},8);sfx('fly',u)},
 (u,a)=>{if(u!=G.me&&!enemies(u,16).some(o=>o.h))return false;const x=u.x,y=u.y,hit=new Set(),m=ultDmg(u);let ok=false;u.channel=G.time+1.25;u.face=a;sfx('charge',u);
  fx('beam',x,y,{ang:a,dur:1.25,color:u.h.color});danger(u,x,y,2.5,1.25,1.65,145*m,{ang:a,len:16});
  later(1.25,()=>{ok=!u.dead&&!(u.stun>0);if(!ok)return;fx('laser',x,y,{ang:a,dur:1});sfx('laser',u);G.shake=.5;amp(u)});
  for(let j=1;j<=10;j++)later(1.25+j*.04,()=>{if(ok)area(u,2.5,o=>{if(o.order||hit.has(o))return;hit.add(o);hurt(o,145*m,'magic',u);slow(o,.1,3)},x+Math.cos(a)*j*1.6,y+Math.sin(a)*j*1.6)})}];
SKILLS.mordax=[
 (u,a)=>{u.guard=G.time+3;u.gang=a;sfx('raise',u)},
 u=>{u.hex=G.time+4;addBuff(u,{speed:.2,aspd:.1,dr:.1},4);shield(u,50,4);sfx('boom',u);const inside=new Map();
  for(let j=1;j<=20;j++)later(j*.2,()=>{if(u.dead)return;area(u,3.5,o=>{if(o.order||!inHex(u,o,3))return;hurt(o,5,'phys',u);slow(o,.1,.3,false,'mx');const n=(inside.get(o)||0)+1;inside.set(o,n);if(n==8&&!untouchable(o)){stun(o,1,'hard');o.ice=G.time+1}})})},
 (u,a)=>{if(u!=G.me&&!enemies(u,7).some(o=>o.h))return false;const f=u.force={x:u.x,y:u.y,t:G.time+2.5};danger(u,f.x,f.y,7,2.5,2.5,80);sfx('raise',u);
  for(let j=1;j<25;j++)later(j*.1,()=>{if(u.force!==f)return;area(u,7,o=>{if(o.order||untouchable(o)||!inHex(f,o,7))return;const d=dist(f,o);if(d>.6)move(o,(f.x-o.x)/d,(f.y-o.y)/d,Math.min(.2,d-.5))},f.x,f.y)});
  later(2.5,()=>{if(u.force===f){if(u.dead)u.force=null;else burst(u,true)}})}];
function cast(u,i,ang,d){if(i==1&&u.cvm&&G.time<u.cvm.end)return shadowBlink(u);if(i==2&&u.force&&!u.dead&&u.stun<=0)return burst(u);if(locked(u)||u.chan>G.time||(u.nodash>G.time||u.root>G.time)&&DASH[u.key]?.includes(i)||u.key=='enka'&&u.channel>G.time)return;if(buff(u,'omni')||u.mark>G.time&&DASH[u.key]?.includes(i))return;if(i==0&&u.tether?.t>G.time&&!u.dead&&u.stun<=0)return fling(u);if(i==2&&u.stone?.t>0&&!u.dead&&u.stun<=0)return pullWall(u);if(u.dead||u.stun>0||u.cd[i]>0||G.over||i==2&&u.lvl<ULT_LV)return;u.reveal=G.time+1;u.face=ang;const res=SKILLS[u.key][i](u,ang,d);if(res===false)return;u.cd[i]=res=='keep'?.3:typeof res=='number'?res:cdOf(u,i)}
function useSpell(u){if(locked(u)||u.key=='enka'&&u.channel>G.time)return;if(u.dead||u.scd>0||u.stun>0||u.mark>G.time||u.root>G.time||buff(u,'omni'))return;u.scd=80;sfx('soft',u);const s=u.spell;
 if(s=='healing')heal(u,100);if(s=='inspire')addBuff(u,{aspd:.5},5);
 if(s=='petrify'){area(u,4,o=>stun(o,1,'hard'));fx('ring',u.x,u.y,{r:4,color:'#ccc'})}
 if(s=='teleport'){if(u!=G.me)u.face=u.team?0:Math.PI;fx('burst',u.x,u.y,{color:'#8ff',dur:.5});move(u,Math.cos(u.face),Math.sin(u.face),6,true);move(u,0,0,0);fx('spawn',u.x,u.y,{color:'#8ff',dur:.4})}}
// bidikan manual memilih musuh yang paling searah
function aimed(u,r,a,f){const l=enemies(u,r).filter(f);if(u!=G.me||!G.manual)return l[0];const off=o=>Math.abs(Math.atan2(Math.sin(Math.atan2(o.y-u.y,o.x-u.x)-a),Math.cos(Math.atan2(o.y-u.y,o.x-u.x)-a)));return l.sort((p,q)=>off(p)-off(q))[0]}

// ===== Razon =====
// R-Drone hancur atau despawn: ledakan 4m, 40 physical dan knockback kecil
function droneBoom(d){const basic=G.basic;G.basic=false;fx('ring',d.x,d.y,{r:4,color:'#8fd0ff',dur:.45});fx('burst',d.x,d.y,{color:'#4d8dff',dur:.5});sfx('boom',d);
 for(const o of enemies(d,4,d,true)){if(o.order||untouchable(o))continue;const q=Math.atan2(o.y-d.y,o.x-d.x);hurt(o,40,'phys',d.src);move(o,Math.cos(q),Math.sin(q),1)}G.basic=basic}
// Mini Laser: menyambar posisi target saat ini, 0,5 dtk kemudian
function miniLaser(u,t){const x=t.x,y=t.y;fx('rmark',x,y,{dur:.5});danger(u,x,y,1,.5,.6,40);
 later(.5,()=>{fx('rsky',x,y,{dur:.35});sfx('zap',{x,y});area(u,1,o=>{if(o.order)return;hurt(o,40,'phys',u);stun(o,.8,'hard')},x,y)})}
function razonHit(u,o){if(o.order)return;u.rz=u.rzT==o&&G.time-u.rzAt<=3?u.rz+1:1;u.rzT=o;u.rzAt=G.time;if(u.rz>=4){u.rz=0;miniLaser(u,o)}}
function stepDrone(d,dt){const u=d.src,t=d.target;if((d.life-=dt)<=0||t.dead){d.dead=true;droneBoom(d);return}
 if(d.stun>0||untouchable(t))return;const r=dist(d,t);d.face=Math.atan2(t.y-d.y,t.x-d.x);
 if(r>3)move(d,(t.x-d.x)/r,(t.y-d.y)/r,Math.min(r-3,speed(t)*1.25*up(u,'dspd')*dt),true);
 if(r<=4&&d.acd<=0){d.acd=.7;shoot(d,{src:u,target:t,spd:20,r:.18,color:'#8fd0ff',hit:o=>hurt(o,10,'phys',u)});sfx('soft',d)}}
SKILLS.razon=[
 (u,a)=>{const x=u.x,y=u.y,hit=new Set();fx('rline',x,y,{ang:a,dur:.6});sfx('zap',u);
  for(let j=1;j<=8;j++)later(j*.035,()=>area(u,.7,o=>{if(o.order||hit.has(o))return;hit.add(o);hurt(o,80,'phys',u);slow(o,.3,1)},x+Math.cos(a)*j*.75,y+Math.sin(a)*j*.75))},
 (u,a)=>{let t;if(u==G.me&&G.manual)t=aimed(u,12,a,o=>o.h)||aimed(u,12,a,o=>!o.order);
  else{const l=enemies(u,12).filter(o=>!o.order);t=l.filter(o=>o.h).sort((p,q)=>p.hp-q.hp)[0]||l[0]}
  if(!t)return false;const hp=100*up(u,'drone');unit({kind:'drone',team:u.team,src:u,target:t,hp,r:.45,x:u.x,y:u.y,life:6,born:true});sfx('hum',u)},
 (u,a)=>{const t=aimed(u,5,a,o=>o.h);if(!t)return false;const ang=Math.atan2(t.y-u.y,t.x-u.x);u.face=ang;
  u.dash={ang,left:Math.max(0,dist(u,t)-1.3),spd:24,thru:true,trail:1,plain:true,hit:new Set()};sfx('hum',u);
  later(.18,()=>{if(u.dead||u.stun>0||t.dead||untouchable(t))return;stun(t,1,'hard');if(t.stun>0){t.lift=G.time+1;t.dash=null;t.leap=null}
   hurt(t,75*ultDmg(u),'phys',u);fx('cut',t.x,t.y,{ang:ang+.8,r:3,color:'#8fd0ff',dur:.35});sfx('sky',t);
   later(1,()=>{if(u.dead)return;if(!t.dead){hurt(t,50*ultDmg(u),'phys',u);for(const q of[-.8,1.6])fx('cut',t.x,t.y,{ang:ang+q,r:4,color:'#4d8dff',dur:.4});sfx('sky',t);G.shake=.4;miniLaser(u,t)}
    shield(u,50*up(u,'ult'),4);addBuff(u,{speed:.1,aspd:.1},4)})})}];

// ===== Aurelia =====
const auraBasic=(u,o)=>{if(!o.h&&o.kind!='minion')return;const m=allies(u).filter(a=>a!=u&&a.hp<a.max&&dist(u,a)<=6).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
 if(m)heal(m,(o.ray>G.time&&o.rayBy==u?8:4)*up(u,'hs'))};
const nearest=(u,list)=>list.sort((a,b)=>dist(u,a)-dist(u,b))[0];
function rayLink(u,t){const end=G.time+5;t.ray=t.anti=t.nodash=end;t.rayBy=u;
 const tick=()=>{if(t.ray!=end)return;const broke=dist(u,t)>9;if(!broke&&!u.dead&&!t.dead&&G.time<end)return later(.1,tick);
  t.ray=t.anti=t.nodash=0;if(broke){t.slows=t.slows.filter(s=>s.key!='ray');stun(t,.5,'hard');sfx('star',t)}};tick()}
function rebirth(u,t,from,n=0){if(u.dead||u.hardAt>=from||!t.dead){u.chan=0;return}if(n<15)return later(.1,()=>rebirth(u,t,from,n+1));
 Object.assign(t,{dead:false,hp:t.max*.45,respawn:0,stun:0,air:0,ice:0,slows:[],buffs:[],shields:[],dash:null});addBuff(t,{invul:1,unsoft:1,unhard:1},.8);
 for(let i=1;i<=4;i++)addBuff(t,{speed:.05},i*.5);u.chan=0;fx('arise',t.x,t.y,{dur:1.6});sfx('star',t)}
SKILLS.aurelia=[
 // garis lurus: kena musuh pertama di jalur
 (u,a)=>{const c=Math.cos(a),s=Math.sin(a),along=o=>(o.x-u.x)*c+(o.y-u.y)*s;
  const t=enemies(u,8).filter(o=>!o.order&&along(o)>0&&along(o)<=7+o.r&&Math.abs((o.y-u.y)*c-(o.x-u.x)*s)<=.5+o.r).sort((p,q)=>along(p)-along(q))[0];
  if(!t)return false;hurt(t,45,'magic',u);slow(t,.25,5,false,'ray');rayLink(u,t);sfx('star',u)},
 // lingkaran yang diarahkan
 (u,a,d=5)=>{const r=Math.min(d,7.5),x=u.x+Math.cos(a)*r,y=u.y+Math.sin(a)*r;fx('amark',x,y,{r:3,dur:.5});danger(u,x,y,3,.5,.6,70);
  later(.5,()=>{fx('astar',x,y,{dur:.7});sfx('star',{x,y});area(u,3,o=>{if(o.order)return;hurt(o,70,'magic',u);slow(o,.25,1.5);if(!(o.blind>G.time))o.blindAt=G.time;o.blind=G.time+2},x,y)})},
 u=>{const mates=G.units.filter(o=>o.h&&o!=u&&o.team==u.team&&dist(u,o)<=7),dead=nearest(u,mates.filter(o=>o.dead)),m=nearest(u,mates.filter(o=>!o.dead));
  if(dead){u.chan=G.time+1.5;shield(u,50,1.5);slow(u,.3,1.5);fx('amark',dead.x,dead.y,{r:1,dur:1.5});sfx('star',u);rebirth(u,dead,G.time)}
  else if(m){shield(m,100*up(u,'hs'),3);u.cd[0]=0;fx('arise',m.x,m.y,{dur:1});sfx('star',m)}else return false}];

// ===== Chevron =====
const cvBold=u=>u.dark>G.time?1.5:1;
function darkEnergy(u,n){u.en=(u.en||0)+n;if(u.en<8)return;u.en=0;u.dark=G.time+8;addBuff(u,{aspd:.2},8);fx('ring',u.x,u.y,{r:2,color:'#9b30d9',dur:.5});sfx('dark',u)}
const cvRing=o=>fx('ring',o.x,o.y,{r:1.2,color:'#b44cff',dur:.45});
// tombak: melambat 0,7 dtk lalu dilempar; makin jauh makin sakit (50-125)
function cvSpear(u){const l=enemies(u,12).filter(o=>!o.order&&!untouchable(o)),t=l.find(o=>o.h)||l.find(o=>o.kind=='creep')||l[0];
 // tanpa target: pemain yang menekan Serang melempar ke arah hadap
 if(!t&&!(u==G.me&&(atkHeld||atkKey)))return false;
 u.spear=0;u.acd=1.1;if(t)u.face=Math.atan2(t.y-u.y,t.x-u.x);slow(u,.5,.7);sfx('soft',u);
 later(.7,()=>{if(u.dead||u.stun>0)return;const from={x:u.x,y:u.y},a=!t||t.dead?u.face:Math.atan2(t.y-u.y,t.x-u.x);u.face=a;sfx('dark',u);
  cvThrow(u,a,'spear',12,12,o=>{hurt(o,50+75*Math.min(1,dist(from,o)/12),'phys',u);slow(o,.9,2,true);cvRing(o);u.cvr=G.time+4;for(let i=1;i<=4;i++)addBuff(u,{speed:.0625},i)})});return true}
// proyektil lurus: berhenti di unit pertama yang dilewati
function cvThrow(u,a,kind,spd,range,hit){const f={type:'cvfly',kind,x:u.x,y:u.y,ang:a,t:9,dur:9,k:cvBold(u)};G.fx.push(f);let left=range,last=G.time;
 const step=()=>{const d=Math.min(left,spd*(G.time-last));last=G.time;f.x+=Math.cos(a)*d;f.y+=Math.sin(a)*d;left-=d;
  const o=enemies(u,.6,f).find(o=>!o.order&&!untouchable(o));if(o||left<=0){f.t=0;if(o)hit(o)}else later(.001,step)};later(.001,step)}
function shadowBlink(u){const m=u.cvm,t=m.t;if(locked(u)||u.nodash>G.time||u.root>G.time||u.mark>G.time||t.dead||untouchable(t))return;u.cvm=null;u.cd[1]=m.cd;
 fx('burst',u.x,u.y,{color:'#c052e8',dur:.3});u.x=t.x-Math.cos(t.face||0)*1.3;u.y=t.y-Math.sin(t.face||0)*1.3;u.dash=null;u.face=Math.atan2(t.y-u.y,t.x-u.x);
 shield(u,50,3);addBuff(u,{speed:.1},3);fx('burst',u.x,u.y,{color:'#c052e8',dur:.4});if(cvBold(u)>1)fx('ring',u.x,u.y,{r:1.8,color:'#9b30d9',dur:.45});sfx('dark',u)}
SKILLS.chevron=[
 // dash; basic berikutnya (dalam 5 dtk) jadi tombak
 (u,a)=>{u.dash={ang:a,left:4,spd:24,plain:true,hit:new Set()};u.spear=G.time+5;u.acd=.2;sfx('soft',u)},
 (u,a)=>{sfx('soft',u);cvThrow(u,a,'star',18,7,o=>{hurt(o,40,'phys',u);if(!o.h||u.dead)return;const m=u.cvm={t:o,end:G.time+2.5,cd:u.cd[1]};u.cd[1]=0;
   later(2.5,()=>{if(u.cvm===m){u.cvm=null;u.cd[1]=Math.max(0,m.cd-2.5)}})})},
 (u,a)=>{const t=aimed(u,7,a,o=>o.h)||aimed(u,7,a,o=>!o.order);if(!t)return false;sfx('dark',u);
  shoot(u,{target:t,spd:18,r:.5,big:cvBold(u),hit:o=>{fx('ring',o.x,o.y,{r:2,color:'#c052e8',dur:.4});if(cvBold(u)>1)fx('burst',o.x,o.y,{color:'#9b30d9',dur:.55});cvRing(o);area(u,2,q=>{if(q!=o&&!q.order)stun(q,1.2,'hard')},o.x,o.y);stun(o,1.2,'hard');hurt(o,75,'phys',u)}})}];

// ===== Sphinx =====
// Gather Gale: 4 Wind Energy = 16 dtk, tiap skill diperkuat 1x, cooldown ultimate -25%, stack reset
function gale(u){u.we=(u.we||0)+1;if(u.we<4)return;u.we=0;u.gale=G.time+16;u.boost=[1,1,1];u.cd[2]*=.75;fx('ring',u.x,u.y,{r:3,color:'#fff0a0',dur:.7});sfx('gust',u)}
const gustEase=t=>1-(1-Math.min(1,t))**1.75;
const empowered3=(u,i)=>u.gale>G.time&&u.boost[i]?(u.boost[i]=0,true):false,sd=u=>addDmg(u,'sdmg');
const knockUp=(o,dur,u)=>{stun(o,dur,'air');if(o.upT>G.time)o.upBy=u};
const inRect=(o,x,y,a,hl,hw)=>{const dx=o.x-x,dy=o.y-y;return Math.abs(dx*Math.cos(a)+dy*Math.sin(a))<=hl+o.r&&Math.abs(dy*Math.cos(a)-dx*Math.sin(a))<=hw+o.r};
SKILLS.sphinx=[
 // sapuan kerucut 60°: gelombang 0,8 dtk mendorong semua yang terkena sampai ujung
 (u,a)=>{const len=empowered3(u,0)?8:6,x=u.x,y=u.y,hit=new Set();fx('gsweep',x,y,{ang:a,len,dur:1});sfx('gust',u);
  for(let i=1;i<=16;i++)later(i*.05,()=>{const front=len*gustEase(i/16);for(const o of enemies(u,len+2,{x,y},true)){if(o.order||untouchable(o))continue;const d=Math.hypot(o.x-x,o.y-y),q=Math.atan2(o.y-y,o.x-x);
   if(!hit.has(o)){if(d>front+o.r||Math.abs(Math.atan2(Math.sin(q-a),Math.cos(q-a)))>Math.PI/6+Math.asin(Math.min(1,o.r/(d||1))))continue;hit.add(o);hurt(o,50*sd(u),'magic',u);root(o,.85-i*.05)}
   if(d<front)move(o,Math.cos(q),Math.sin(q),front-d)}})},
 (u,a,d=7)=>{const e=empowered3(u,1),r=Math.min(d,10),x=u.x+Math.cos(a)*r,y=u.y+Math.sin(a)*r,list=()=>enemies(u,14,{x,y},true).filter(o=>!o.order&&inRect(o,x,y,a,1,3.5));
  fx('grect',x,y,{ang:a,dur:1});danger(u,x,y,2.5,1,.6,65);sfx('gust',u);
  for(let i=1;i<10;i++)later(i*.1,()=>list().forEach(o=>slow(o,.25,.2,true)));
  later(1,()=>{fx('gburst',x,y,{ang:a,dur:.6,big:e});sfx('gust',{x,y});for(const o of list()){hurt(o,(e?100:65)*sd(u),'magic',u);knockUp(o,e?1.25:1,u)}})},
 (u,a,d=7)=>{const e=empowered3(u,2),r=Math.min(d,10),R=e?3.5:3,f={type:'gstorm',team:u.team,x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r,R,t:5.6,dur:5.6};G.fx.push(f);
  shield(u,50*up(u,'usd'),3*up(u,'usd'));sfx('gust',u);
  const targets=()=>enemies(u,30,f,true).filter(o=>!o.order);let last=G.time;
  // pusaran bergerak tiap frame agar halus; damage tetap tiap 0,2 dtk
  const drift=()=>{const dt=G.time-last;last=G.time;const near=targets(),t=near.find(o=>o.h)||near[0];if(t){const q=dist(f,t),m=Math.min(q,(e?1.8:1.2)*dt);if(q>.1){f.x+=(t.x-f.x)/q*m;f.y+=(t.y-f.y)/q*m}}if(f.t>0)later(.001,drift)};later(.001,drift);
  for(let i=0;i<28;i++)later(i*.2+.01,()=>{const near=targets();
   for(const o of near){if(dist(f,o)-o.r>R)continue;if(i%8==0)knockUp(o,.8,u);hurt(o,(e?7:5)*sd(u),'magic',u)}if(i%4==0)sfx('gust',f)})}];
