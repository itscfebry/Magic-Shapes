const keys={},mouse={x:0,y:0,used:false};let running=false,joy=null,last=0;
const baseHurt=hurt;
hurt=function(t,amt,type,src){if(t.dead||G.over)return;const before=t.hp+t.shields.reduce((s,e)=>s+e.v,0);baseHurt(t,amt,type,src);
 const done=before-t.hp-t.shields.reduce((s,e)=>s+e.v,0);if(done>0&&(t==G.me||src==G.me))fx('num',t.x,t.y,{text:Math.round(done),color:t==G.me?'#ff7b7b':'#ffe08a',dur:.8});
 if(t.dead){fx('burst',t.x,t.y,{color:t.team?'#ff5c5c':'#4da6ff',dur:1});if(t.h)banner(`${src?.h?src.h.name:src?.order?'Turret':'Minion'} mengalahkan ${t.h.name}`,t.team?'#4da6ff':'#ff5c5c');
  if(t.order){G.shake=.6;banner(t.kind=='base'?'Base hancur':t.team?'Turret musuh hancur':'Turret timmu hancur','#f5c542')}}};
function banner(text,color){const b=$('ban');b.textContent=text;b.style.color=color;b.className='';void b.offsetWidth;b.className='go'}
function team(first){const pool=Object.keys(HEROES).filter(k=>k!=first).sort(()=>Math.random()-.5);return first?[first,...pool.slice(0,3)]:pool.slice(0,4)}
$('play').onclick=()=>{initAudio();const mine=team(pick),theirs=team(),lists=document.querySelectorAll('ul');$('lobby').hidden=true;$('match').hidden=false;$('mt').textContent='Mencari pemain';let n=0;
 const t=setInterval(()=>{if(n<8){const side=n%2,k=(side?theirs:mine)[n>>1],li=document.createElement('li');li.textContent=HEROES[k].name+(n?'':' (kamu)');li.style.borderColor=HEROES[k].color;lists[side].append(li);sfx('soft')}
  else if(n<11){$('mt').textContent=`Mulai dalam ${11-n}`;sfx('thump')}else{clearInterval(t);start(mine,theirs)}n++},450)};
function start(mine,theirs){makeBuildings();const sp=()=>Object.keys(SPELLS)[1+Math.random()*3|0];
 mine.forEach((k,i)=>{const u=makeHero(k,0,i?sp():spell);if(!i)G.me=u});theirs.forEach(k=>makeHero(k,1,sp()));
 cam={x:G.me.x,y:0};$('match').hidden=true;$('hud').hidden=false;running=true;banner('Pertandingan dimulai','#f5c542');sfx('boom');
 for(let i=0;i<4;i++){const b=document.createElement('button');b.onpointerdown=()=>press(i,false);$('btns').append(b)}}
function press(i,useMouse){const u=G.me;if(!running||!u||u.dead)return;if(i==3)return useSpell(u);
 let ang=u.face,d=6;const t=enemies(u,12).find(o=>o.h)||enemies(u,9)[0];
 if(useMouse&&mouse.used){const k=cv.width/innerWidth,v=unrot((mouse.x*k-P(u.x,u.y)[0])/S,(mouse.y*k-P(u.x,u.y)[1])/S);ang=Math.atan2(v[1],v[0]);d=Math.hypot(...v)}
 else if(t){ang=Math.atan2(t.y-u.y,t.x-u.x);d=dist(u,t)}
 cast(u,i,ang,d)}
function update(dt){G.time+=dt;G.wave-=dt;if(G.wave<=0){G.wave=15;makeWave()}
 G.timers=G.timers.filter(t=>(t.t-=dt)>0||(t.fn(),false));
 G.zones=G.zones.filter(z=>{z.tick-=dt;if(z.tick<=0){z.tick+=z.every;z.fn(z)}return(z.t-=dt)>0});
 for(const u of G.units){
  if(u.dead){u.born=false;if(u.h&&(u.respawn-=dt)<=0)Object.assign(u,{dead:false,hp:u.max,x:baseX(u.team),y:0,slows:[],buffs:[],shields:[],stun:0,air:0});continue}
  if(!u.born){u.born=true;if(!u.order)fx('spawn',u.x,u.y,{color:u.team?'#ff5c5c':'#4da6ff',dur:u.h?1.2:.6})}
  u.acd-=dt;u.scd-=dt;u.think-=dt;u.swing-=dt;u.air-=dt;u.stun=Math.max(0,u.stun-dt);u.cd=u.cd.map(c=>Math.max(0,c-dt));
  for(const list of['slows','shields','buffs'])u[list]=u[list].filter(e=>(e.t-=dt)>0&&e.v!==0);
  if(u.order){turretAI(u);continue}
  if(u.h&&Math.abs(u.x-baseX(u.team))<5)u.hp=Math.min(u.max,u.hp+60*dt);
  const o=u.buffs.find(b=>b.orbit);if(o){const a=G.time*13;u.x=o.orbit.x+Math.cos(a)*2;u.y=o.orbit.y+Math.sin(a)*2;move(u,0,0,0);continue}
  if(u.stun>0)continue;
  if(u.kind=='minion'){minionAI(u,dt);continue}
  if(u!=G.me)heroAI(u,dt);else{let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
   if(joy){x=(joy.cx-joy.x)/40;y=(joy.cy-joy.y)/40}if(Math.hypot(x,y)>.2){const v=unrot(x,y);u.face=Math.atan2(v[1],v[0]);move(u,Math.cos(u.face),Math.sin(u.face),speed(u)*dt)}}
  if(u.acd<=0&&!untouchable(u))basic(u)}
 G.units=G.units.filter(u=>!u.dead||u.kind!='minion');stepShots(dt);G.fx=G.fx.filter(f=>(f.t-=dt)>0)}
let ended=false;
function hud(){const u=G.me;if(!u)return;const s=G.time|0;$('score').innerHTML=`<span style="color:#4da6ff">${G.kills[0]}</span> &nbsp;${s/60|0}:${String(s%60).padStart(2,'0')}&nbsp; <span style="color:#ff5c5c">${G.kills[1]}</span>`;
 $('nm').textContent=`${u.h.name} ${Math.max(0,u.hp|0)} / ${u.max}`;$('hp').style.width=Math.max(0,u.hp/u.max*100)+'%';
 [...$('btns').children].forEach((b,i)=>{const cd=i<3?u.cd[i]:u.scd,max=i<3?u.h.cds[i]:80;b.textContent=cd>0?Math.ceil(cd):i<3?u.h.skills[i]:SPELLS[u.spell];b.style.setProperty('--p',(cd>0?1-cd/max:1)*100+'%')});
 if(G.over){if(!ended){ended=true;$('dead').innerHTML=`${G.winner?'Kalah':'Menang!'}<button onclick="location.reload()">Kembali ke lobby</button>`}}
 else $('dead').textContent=u.dead?`Hidup lagi dalam ${Math.ceil(u.respawn)}`:''}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(running){if(!G.over)update(dt);render();hud()}else preview(t);requestAnimationFrame(loop)}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;const i='jklf'.indexOf(k);if(i>=0&&!e.repeat)press(i,true)});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('pointermove',e=>{if(e.pointerType=='mouse')Object.assign(mouse,{x:e.clientX,y:e.clientY,used:true});if(joy&&e.pointerId==joy.id){joy.cx=e.clientX;joy.cy=e.clientY}});
cv.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth/2)joy={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY}});
for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{if(joy&&e.pointerId==joy.id)joy=null});
$('mute').onclick=()=>{muted=!muted;$('mute').textContent='Suara: '+(muted?'mati':'hidup')};
addEventListener('resize',resize);resize();requestAnimationFrame(loop);
