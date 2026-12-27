const $=id=>document.getElementById(id),keys={},mouse={x:0,y:0,used:false};
let pick='ragnar',spell='healing',running=false,joy=null,last=0;
function options(box,list,cur,set){for(const[k,label]of list){const b=document.createElement('button');b.textContent=label;b.className=k==cur?'on':'';b.onclick=()=>{for(const c of box.children)c.className='';b.className='on';set(k)};box.appendChild(b)}}
options($('heroes'),Object.entries(HEROES).map(([k,h])=>[k,`${h.name} (${h.role}, ${h.hp} HP)`]),pick,k=>pick=k);
options($('spells'),Object.entries(SPELLS),spell,k=>spell=k);
function team(first){const pool=Object.keys(HEROES).filter(k=>k!=first).sort(()=>Math.random()-.5);return first?[first,...pool.slice(0,3)]:pool.slice(0,4)}
$('play').onclick=()=>{initAudio();const mine=team(pick),theirs=team(),btn=$('play');btn.disabled=true;let n=1;
 const t=setInterval(()=>{n++;btn.textContent=`Mencari pemain ${Math.min(n,8)}/8`;sfx('soft');if(n>=9){clearInterval(t);start(mine,theirs)}},350)};
function start(mine,theirs){makeBuildings();const sp=()=>Object.keys(SPELLS)[1+Math.random()*3|0];
 mine.forEach((k,i)=>{const u=makeHero(k,0,i?sp():spell);if(!i)G.me=u});theirs.forEach(k=>makeHero(k,1,sp()));
 $('menu').style.display='none';running=true;
 [0,1,2,3].forEach(i=>{const b=document.createElement('button');b.onpointerdown=()=>press(i,false);$('btns').appendChild(b)})}
function press(i,useMouse){const u=G.me;if(!running||!u)return;if(i==3)return useSpell(u);
 let ang=u.face,d=6;const t=enemies(u,12).find(o=>o.h)||enemies(u,9)[0];
 if(useMouse&&mouse.used){const k=cv.width/innerWidth,x=(mouse.x*k-cv.width/2)/S+cam.x,y=(mouse.y*k-cv.height/2)/S+cam.y;ang=Math.atan2(y-u.y,x-u.x);d=Math.hypot(x-u.x,y-u.y)}
 else if(t){ang=Math.atan2(t.y-u.y,t.x-u.x);d=dist(u,t)}
 cast(u,i,ang,d)}
function update(dt){G.time+=dt;G.wave-=dt;if(G.wave<=0){G.wave=15;makeWave()}
 G.timers=G.timers.filter(t=>(t.t-=dt)>0||(t.fn(),false));
 G.zones=G.zones.filter(z=>{z.tick-=dt;if(z.tick<=0){z.tick+=z.every;z.fn(z)}return(z.t-=dt)>0});
 for(const u of G.units){
  if(u.dead){if(u.h&&(u.respawn-=dt)<=0)Object.assign(u,{dead:false,hp:u.max,x:baseX(u.team),y:0,slows:[],buffs:[],shields:[],stun:0,air:0});continue}
  u.acd-=dt;u.scd-=dt;u.think-=dt;u.swing-=dt;u.air-=dt;u.stun=Math.max(0,u.stun-dt);u.cd=u.cd.map(c=>Math.max(0,c-dt));u.think??=0;
  for(const list of['slows','shields','buffs'])u[list]=u[list].filter(e=>(e.t-=dt)>0&&e.v!==0);
  if(u.order){turretAI(u);continue}
  if(u.h&&Math.abs(u.x-baseX(u.team))<5)u.hp=Math.min(u.max,u.hp+60*dt);
  const o=u.buffs.find(b=>b.orbit);if(o){const a=G.time*13;u.x=o.orbit.x+Math.cos(a)*2;u.y=o.orbit.y+Math.sin(a)*2;move(u,0,0,0);continue}
  if(u.stun>0)continue;
  if(u.kind=='minion'){minionAI(u,dt);continue}
  if(u!=G.me)heroAI(u,dt);else{let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
   if(joy){x=(joy.cx-joy.x)/40;y=(joy.cy-joy.y)/40}const m=Math.hypot(x,y);if(m>.2){u.face=Math.atan2(y,x);move(u,x/m,y/m,speed(u)*dt)}}
  if(u.acd<=0&&!untouchable(u))basic(u)}
 G.units=G.units.filter(u=>!u.dead||u.kind!='minion');stepShots(dt);G.fx=G.fx.filter(f=>(f.t-=dt)>0);
 if(G.fx.some(f=>f.type=='quake'&&f.t>.9))G.shake=.5}
function hud(){const u=G.me;if(!u)return;$('top').textContent=G.over?(G.winner==0?'Menang!':'Kalah!')+' Muat ulang untuk main lagi':`Tim biru ${G.kills[0]} : ${G.kills[1]} Tim merah`+(u.dead?`, hidup lagi ${Math.ceil(u.respawn)}s`:'');
 [...$('btns').children].forEach((b,i)=>{const cd=i<3?u.cd[i]:u.scd;b.textContent=cd>0?Math.ceil(cd):i<3?u.h.skills[i]:SPELLS[u.spell];b.style.opacity=cd>0?.5:1})}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(running&&!G.over)update(dt);render();hud();requestAnimationFrame(loop)}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;const i='jklf'.indexOf(k);if(i>=0&&!e.repeat)press(i,true)});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('pointermove',e=>{if(e.pointerType=='mouse')Object.assign(mouse,{x:e.clientX,y:e.clientY,used:true});if(joy&&e.pointerId==joy.id){joy.cx=e.clientX;joy.cy=e.clientY}});
cv.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth/2)joy={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY}});
for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{if(joy&&e.pointerId==joy.id)joy=null});
$('mute').onclick=()=>{muted=!muted;$('mute').textContent='Suara: '+(muted?'mati':'hidup')};
addEventListener('resize',resize);resize();requestAnimationFrame(loop);
