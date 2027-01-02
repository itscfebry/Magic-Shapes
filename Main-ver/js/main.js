const keys={},mouse={x:0,y:0,used:false};let running=false,joy=null,last=0;
const baseHurt=hurt;
hurt=function(t,amt,type,src,ult){if(t.dead||G.over||t.ice>G.time)return;const before=t.hp+t.shields.reduce((s,e)=>s+e.v,0);baseHurt(t,amt,type,src,ult);
 const done=before-t.hp-t.shields.reduce((s,e)=>s+e.v,0);if(done>0&&(t==G.me||src==G.me))fx('num',t.x,t.y,{text:Math.round(done),color:t==G.me?'#ff7b7b':'#ffe08a',dur:.8});
 if(t.h&&src?.h&&done>0)t.hitBy.set(src,G.time);
 let multi='';if(t.dead&&t.h){score(t,src);t.mk=null}if(t.dead&&t.kind=='drone')droneBoom(t);
 if(t.dead&&src?.h){if(t.h)multi=killReward(src,t);const xp=t.kind=='minion'?XP_MINION*(t.big?1.25:1):t.kind=='creep'?XP_CREEP:t.order?XP_TURRET:0;if(xp)for(const m of G.units.filter(o=>o.h&&o.team==src.team))gainXP(m,m==src?xp:xp*(SUPPORTS.includes(m.key)?XP_SUPPORT:m.h.role.split('/')[0]=='Mage'?XP_MAGE:XP_SHARE));
  if(t.kind=='creep'){if(claimCamp(src.team))banner('Minion Overdrive Dimulai',src.team?'#ff5c5c':'#ffd93d');if(t.buffType=='red')heal(src,50);else shield(src,75,6)}}
 if(t.dead&&t.kind=='creep')t.respawn=45;
 if(t.dead){fx('burst',t.x,t.y,{color:t.team?'#ff5c5c':'#4da6ff',dur:1});if(t.h)banner(`${multi?multi.toUpperCase()+'! ':''}${src?.h?src.h.name:src?.order?'Turret':'Minion'} mengalahkan ${t.h.name}`,multi?'#f5c542':t.team?'#4da6ff':'#ff5c5c');
  if(multi){fx('num',src.x,src.y,{text:multi,color:'#f5c542',dur:1.6});sfx('boom')}
  if(t.order){G.shake=.6;banner(t.kind=='base'?'Base hancur':t.team?'Turret musuh hancur':'Turret timmu hancur','#f5c542')}}};
function banner(text,color){const b=$('ban');b.textContent=text;b.style.color=color;b.className='';void b.offsetWidth;b.className='go'}
// Fisher-Yates: tiap hero punya peluang yang sama
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function team(first){const pool=shuffle(Object.keys(HEROES).filter(k=>k!=first));return first?[first,...pool.slice(0,size-1)]:pool.slice(0,size)}
$('play').onclick=()=>{initAudio();if(pickOn)openPick();else matchmake(team(pick),team())};
function matchmake(mine,theirs){const lists=document.querySelectorAll('#vs ul');$('lobby').hidden=true;$('match').hidden=false;$('mt').textContent='Mencari pemain';for(const l of lists)l.textContent='';let n=0;
 const t=setInterval(()=>{if(n<size*2){const side=n%2,k=(side?theirs:mine)[n>>1],li=document.createElement('li');li.textContent=HEROES[k].name+(n?'':' (kamu)');li.style.borderColor=HEROES[k].color;lists[side].append(li);sfx('soft')}
  else if(n<size*2+3){$('mt').textContent=`Mulai dalam ${size*2+3-n}`;sfx('thump')}else{clearInterval(t);start(mine,theirs)}n++},450)};
function start(mine,theirs){makeBuildings();makeCamps();const sp=()=>Object.keys(SPELLS)[1+Math.random()*3|0];
 mine.forEach((k,i)=>{const u=makeHero(k,0,i?sp():spell);if(!i)G.me=u});theirs.forEach(k=>makeHero(k,1,sp()));
 cam={x:G.me.x,y:0};$('match').hidden=true;$('hud').hidden=false;running=true;banner('Pertandingan dimulai','#f5c542');sfx('boom');
 initControls()}
function update(dt){G.time+=dt;G.wave-=dt;if(G.wave<=0){G.wave=15;makeWave()}
 for(const s of G.stones)if(s.pull)stepPull(s,dt);
 G.stones=G.stones.filter(s=>(s.t-=dt)>0);
 {const due=G.timers;G.timers=[];for(const t of due)(t.t-=dt)>0?G.timers.push(t):t.fn()}
 G.zones=G.zones.filter(z=>{z.tick-=dt;if(z.tick<=0){z.tick+=z.every;z.fn(z)}return(z.t-=dt)>0});
 for(const u of G.units){
  if(u.chainT&&G.time>u.chainT){u.chainT=0;u.charges=3;u.cd[1]=cdOf(u,1)}
  if(u.energy>0){if(G.time-(u.war||0)>6){u.energy=Math.max(0,u.energy-10*dt);const s=u.shields.find(x=>x.mp);if(s)s.v=Math.min(s.v,15*Math.floor(u.energy/20))}
   if(u.dead)u.lost=1;else if(u.lost){u.lost=0;const v=15*Math.floor(u.energy/20);if(v)u.shields.push({v,t:1e9,mp:1})}}
  if(u.dead&&u.h){u.scd-=dt;u.cd=u.cd.map(c=>Math.max(0,c-dt))}
  if(u.dead){u.born=false;if((u.h||u.kind=='creep')&&(u.respawn-=dt)<=0)Object.assign(u,{dead:false,hp:u.max,...(u.h&&{x:spawnX(u.team),y:0}),slows:[],buffs:[],shields:[],stun:0,air:0,ice:0,chill:0,ammo:30,guard:0,hex:0,force:null,combo:0,amp:0,hover:0,navy:0,stack:0,dash:null,blades:0,finisher:false,axe:0,leap:null,tether:null,spin:0,fly:null});continue}
  if(!u.born){u.born=true;if(!u.order)fx('spawn',u.x,u.y,{color:u.team?'#ff5c5c':'#4da6ff',dur:u.h?1.2:.6})}
  u.acd-=dt;u.scd-=dt;u.think-=dt;u.swing-=dt;u.air-=dt;u.stun=Math.max(0,u.stun-dt);u.cd=u.cd.map(c=>Math.max(0,c-dt));
  for(const list of['slows','shields','buffs'])u[list]=u[list].filter(e=>(e.t-=dt)>0&&e.v!==0);
  if(u.chill&&G.time>=u.chillAt){if(u.chillAt>u.chill+.01)u.chill=0;else{u.chillAt+=.8;hurt(u,6,'magic',u.chillBy);if(u==G.me)G.shake=Math.max(G.shake||0,.2);if(u.dead)continue}}
  if(u.kind=='drone'){if(!u.dead)stepDrone(u,dt);continue}
  if(u.order){turretAI(u);continue}
  if(u.kind=='creep'){creepAI(u);continue}
  if(u.h&&Math.hypot(u.x-spawnX(u.team),u.y)<6){u.hp=Math.min(u.max,u.hp+60*dt);u.buffs=u.buffs.filter(b=>!b.home);addBuff(u,{speed:.2,sine:1,home:1},5)}
  const o=u.buffs.find(b=>b.orbit);if(o){if(o.omni&&!omniAim(u,o))continue;const a=G.time*13,q=o.omni?0:2;u.x=o.orbit.x+Math.cos(a)*q;u.y=o.orbit.y+Math.sin(a)*q;move(u,0,0,0);continue}
  if(u.tether&&(u.tether.t<=G.time||u.tether.m.dead||dist(u,u.tether.m)>8)){u.tether=null;u.cd[0]=u.h.cds[0]}
  if(u.fly){stepFly(u,dt);continue}
  if(u.key=='ectis'&&!u.charged&&!(u.momentumCd>G.time)){const s=Math.hypot(u.x-u.ox,u.y-u.oy);if(s<2)u.moved=(u.moved||0)+s;if(u.moved>=6)u.charged=true}u.ox=u.x;u.oy=u.y;
  if(u.leap){stepLeap(u,dt);continue}
  if(u.dash){dashStep(u,dt);continue}
  if(u.stun>0||u.key=='enka'&&u.channel>G.time)continue;
  if(u.kind=='minion'){minionAI(u,dt);continue}
  if(u!=G.me){heroAI(u,dt);if(u.acd<=0&&!untouchable(u)&&!buff(u,'dance'))basic(u)}else playerStep(u,dt)}
 G.units=G.units.filter(u=>!u.dead||u.kind!='minion'&&u.kind!='drone');stepShots(dt);G.fx=G.fx.filter(f=>(f.t-=dt)>0)}

// pembunuh: hero pemukul terakhir (atau yang terakhir melukai bila mati oleh turret/minion); assist: 10 detik terakhir
function score(t,src){const recent=[...t.hitBy].filter(([h,at])=>G.time-at<10).sort((a,b)=>b[1]-a[1]).map(e=>e[0]),killer=src?.h?src:recent[0];
 t.d++;if(killer)killer.k++;for(const h of new Set([killer,...recent]))if(h?.key=='sphinx')gale(h);for(const h of recent)if(h!=killer)h.a++;t.hitBy.clear()}
