let atkHeld=false,atkKey=false,dest=null,chips=[],btns=[],ended=false,ticks=0;
const KEYS=['J','K','L','F'],touches=matchMedia('(hover:none)').matches;
function playerStep(u,dt){let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 if(joy){x=(joy.cx-joy.x)/50;y=(joy.cy-joy.y)/50}
 const atk=atkHeld||atkKey,range=buff(u,'rage')?10:u.h.range,t=atk&&enemies(u,12).sort((a,b)=>!!b.h-!!a.h||dist(u,a)-dist(u,b))[0];
 if(Math.hypot(x,y)>.2){const v=unrot(x,y);dest=null;u.face=u.heading=Math.atan2(v[1],v[0]);move(u,Math.cos(u.face),Math.sin(u.face),speed(u)*dt)}
 else if(t&&dist(u,t)-t.r>range)walk(u,t.x,t.y,dt);
 else if(dest){walk(u,dest.x,dest.y,dt);u.heading=u.face;if(dist(u,dest)<.4)dest=null}
 // serang otomatis (bisa dimatikan di Setelan), atau saat tombol serang ditahan
 if(u.acd<=0&&!untouchable(u)&&!buff(u,'dance')&&(atk||opt.atk))basic(u)}
function toWorld(cx,cy){const u=G.me,k=cv.width/innerWidth,p=P(u.x,u.y);return unrot((cx*k-p[0])/S,(cy*k-p[1])/S)}
function setAim(i,v,drag){const u=G.me,wall=u.key=='osmium'&&i==2;if(v&&(drag||!opt.aim||wall)){G.aim={i,ang:Math.atan2(v[1],v[0]),d:wall?10:Math.hypot(...v),manual:true};return}
 if(wall){G.aim={i,ang:u.heading??(u.team?Math.PI:0),d:10};return}
 const t=enemies(u,12).find(o=>o.h)||enemies(u,9)[0];G.aim={i,ang:t&&!(i==3&&u.spell=='teleport')?Math.atan2(t.y-u.y,t.x-u.x):u.face,d:t?dist(u,t):6}}
function fire(){const a=G.aim,u=G.me;G.aim=null;if(!a||u.dead)return;G.manual=a.manual;
 if(a.i==3)useSpell(Object.assign(u,{face:a.ang}));else cast(u,a.i,a.ang,a.d);G.manual=false}
function initControls(){const box=$('btns'),stick=$('stick');
 ['atk','s1','s2','s3','sp'].forEach((cls,n)=>{const b=document.createElement('button'),i=n-1;b.className=cls;b.dataset.k=n?KEYS[i]:'Spasi';b.textContent=n?'':'Serang';box.append(b);if(n)btns.push(b);
  let start=null;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(!n){atkHeld=true;return}start=[e.clientX,e.clientY];setAim(i);const q=b.getBoundingClientRect();stick.style.cssText=`display:block;left:${q.x+q.width/2}px;top:${q.y+q.height/2}px`;stick.firstChild.style.transform='';$('cancel').style.display='block'};
  b.onpointermove=e=>{if(!start||!G.aim)return;const x=e.clientX-start[0],y=e.clientY-start[1];const len=Math.hypot(x,y),m=Math.max(1,len/55);stick.firstChild.style.transform=`translate(${x/m}px,${y/m}px)`;
   if(len>10){const v=unrot(x,y),r=(i<3&&AIM[G.me.key][i]||6)*Math.min(1,len/55)/(Math.hypot(...v)||1);setAim(i,[v[0]*r,v[1]*r],true)}};
  b.onpointerup=b.onpointercancel=e=>{if(!n){atkHeld=false;return}if(!start)return;start=null;stick.style.display='none';const c=$('cancel'),q=c.getBoundingClientRect();
   if(e.type=='pointercancel'||e.clientX>q.left&&e.clientX<q.right&&e.clientY>q.top&&e.clientY<q.bottom)G.aim=null;else fire();c.style.display='none'}});
 G.units.filter(u=>u.h).forEach(u=>{const d=document.createElement('div'),c=document.createElement('canvas'),hp=document.createElement('i'),t=document.createElement('span');c.width=c.height=48;icon(c,u.key,17);d.className=u==G.me?'chip self':'chip';d.append(c,hp,t);$('top').children[u.team?2:0].append(d);chips.push({u,d,hp,t})})}
function hud(){const u=G.me;if(!u||ticks++%6)return;const s=G.time|0;
 $('od').textContent=G.camp.n?`${G.camp.team?'Musuh':'Tim'} · Minion Overdrive ${G.camp.n}/${EMPOWER_KILLS}`:'';$('od').style.color=G.camp.team?'#ff5c5c':'#ffd93d';
 $('score').textContent=`${G.kills[0]}  ${s/60|0}:${String(s%60).padStart(2,'0')}  ${G.kills[1]}`;
  $('kda').textContent=`⚔️ ${u.k}   🤝 ${u.a}   💀 ${u.d}`;
 for(const c of chips){c.d.classList.toggle('mati',c.u.dead);c.hp.style.width=(c.u.dead?0:c.u.hp/c.u.max*100)+'%';c.t.textContent=c.u.dead?Math.ceil(c.u.respawn):''}
 $('nm').textContent=`Lv ${u.lvl} ${u.h.name} ${Math.max(0,u.hp|0)}/${u.max} · ${u.lvl<MAX_LV?Math.floor(u.xp)+'/'+XP_NEED[u.lvl-1]+' XP':'MAKS'}`;const bar=$('hp'),sh=u.shields.reduce((s,e)=>s+e.v,0),hp=Math.max(0,u.hp),tot=Math.max(u.max,hp+sh),cut=hp/(hp+sh||1)*100+'%';bar.style.width=(hp+sh)/tot*100+'%';bar.style.background=`linear-gradient(90deg,#4cd964 ${cut},#cfd3de ${cut})`;bar.parentNode.style.setProperty('--t',5000/tot+'%');if(sh>0)$('nm').textContent+=` (+${sh|0})`;
 btns.forEach((b,i)=>{const cd=i<3?u.cd[i]:u.scd,max=i<3?u.h.cds[i]:80;b.textContent=i==2&&u.lvl<ULT_LV?'Lv '+ULT_LV:cd>0?Math.ceil(cd):i<3?u.h.skills[i]:SPELLS[u.spell];b.style.setProperty('--p',(i==1&&u.chainT>G.time&&cd<=0?(u.chainT-G.time)/1.5:cd>0?1-cd/max:1)*100+'%');b.classList.toggle('off',locked(u)||u.dead||u.stun>0||i==2&&u.lvl<ULT_LV);if(i==0&&u.tether?.t>G.time){b.textContent='Lontar';b.style.setProperty('--p','100%')}if(i==2&&u.stone?.t>0){b.textContent='Tarik';b.style.setProperty('--p','100%')}});
 $('btns').firstElementChild?.classList.toggle('off',locked(u)||u.dead||u.stun>0);
 if(G.over){if(!ended){ended=true;$('dead').innerHTML=`${G.winner?'Kalah':'Menang!'}<button onclick="location.reload()">Kembali ke lobby</button>`}}
 else $('dead').textContent=u.dead?`Hidup lagi dalam ${Math.ceil(u.respawn)}`:''}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(running){if(!G.over)update(dt);if(G.aim&&!G.aim.manual)setAim(G.aim.i);render();hud()}else preview(t);requestAnimationFrame(loop)}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(!running)return;if(k==' '){e.preventDefault();atkKey=true}
 const i='jklf'.indexOf(k);if(k.length==1&&i>=0&&!e.repeat)setAim(i,mouse.used?toWorld(mouse.x,mouse.y):null)});
// tahan tombol untuk melihat indikator, lepas untuk mengeluarkan skill
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k==' ')atkKey=false;if(G.aim&&'jklf'[G.aim.i]==k){if(mouse.used)setAim(G.aim.i,toWorld(mouse.x,mouse.y));fire()}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;atkKey=atkHeld=false;joy=null;G.aim=null;$('stick').style.display='none'});
function knob(){const j=$('joy'),n=j.firstChild;if(!joy){j.style.cssText='';n.style.transform='';return}let x=joy.cx-joy.x,y=joy.cy-joy.y;const m=Math.max(1,Math.hypot(x,y)/45);j.style.cssText=`left:${joy.x-60}px;top:${joy.y-60}px;bottom:auto`;n.style.transform=`translate(${x/m}px,${y/m}px)`}
cv.addEventListener('pointerdown',e=>{if(!running)return;
 if(e.pointerType=='mouse'){if(e.button==2){const v=toWorld(e.clientX,e.clientY);dest={x:G.me.x+v[0],y:G.me.y+v[1]};fx('ring',dest.x,dest.y,{r:1,color:'#4cd964'})}else atkHeld=true}
 else if(e.clientX<innerWidth/2&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY};knob()}});
addEventListener('pointermove',e=>{if(e.pointerType=='mouse')Object.assign(mouse,{x:e.clientX,y:e.clientY,used:true});if(joy&&e.pointerId==joy.id){joy.cx=e.clientX;joy.cy=e.clientY;knob()}});
for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{if(e.pointerType=='mouse')atkHeld=false;if(joy&&e.pointerId==joy.id){joy=null;knob()}});
addEventListener('contextmenu',e=>e.preventDefault());
$('mute').onclick=()=>{muted=!muted;$('mute').textContent='Suara: '+(muted?'mati':'hidup')};
addEventListener('resize',resize);resize();requestAnimationFrame(loop);
// setelan disimpan di browser
const opt={aim:true,atk:true};
try{Object.assign(opt,JSON.parse(localStorage.getItem('ms-opt')))}catch(e){}
for(const[id,k]of[['oaim','aim'],['oatk','atk']]){const c=$(id);c.checked=opt[k];c.onchange=()=>{opt[k]=c.checked;c.blur();try{localStorage.setItem('ms-opt',JSON.stringify(opt))}catch(e){}}}
$('gear').onclick=()=>{$('opts').hidden=!$('opts').hidden;$('gear').blur()};

// saat mati: geser layar untuk melihat map, dibatasi 20m memanjang dan 10m melintang
{let last=null;cv.addEventListener('pointerdown',e=>last=[e.clientX,e.clientY]);for(const t of['pointerup','pointercancel'])addEventListener(t,()=>last=null);
cv.addEventListener('pointermove',e=>{if(!last||!G.me?.dead)return;const v=unrot(last[0]-e.clientX,last[1]-e.clientY),p=G.pan??={x:0,y:0},lim=(a,m)=>Math.max(-m,Math.min(m,a));p.x=lim(p.x+v[0]/S,20);p.y=lim(p.y+v[1]/S,10);last=[e.clientX,e.clientY]})}
