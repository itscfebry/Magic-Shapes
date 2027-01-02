function walk(u,x,y,dt){const d=Math.hypot(x-u.x,y-u.y);if(d>.3){const a=Math.atan2(y-u.y,x-u.x);u.face=a;move(u,Math.cos(a),Math.sin(a),speed(u)*dt)}}
// kapan tiap skill layak dipakai. d=jarak musuh, r=rasio HP musuh, me=HP sendiri, n(x)=jumlah musuh dalam x m, hurtMate=kawan terluka
const USE={
 sphinx:[c=>c.d<=5,c=>c.d<=9,c=>c.d<=9],
 chevron:[c=>false,c=>c.d<=7,c=>c.d<=7],
 aurelia:[c=>c.d<=7,c=>c.d<=7.5,c=>c.d<=8],
 razon:[c=>c.d<=6,c=>c.d<=11,c=>c.d<=5&&(c.r<.65||c.n(8)>1)],
 ragnar:[c=>c.d<=5,c=>c.d<=3.8,c=>c.d<6&&c.me<.65],
 kael:[c=>c.d<=8,c=>c.d<=10,c=>c.d<=8&&(c.r<.6||c.n(9)>1)],
 nova:[c=>c.d<=8,c=>c.d<=6,c=>c.d>4&&(c.f.stun>0||c.r<.45||c.n(11)>1)],
 balthor:[c=>c.d<=4,c=>c.d<=5.5,c=>c.n(7)>1||c.d<=4&&(c.r<.5||c.me<.45)],
 zed:[c=>c.d<=5,c=>c.d<=5,c=>c.d<=4&&c.r<.6],
 lumen:[c=>c.me<.75||c.hurtMate||c.d<=6&&c.r<.4,c=>c.d<=6,c=>c.d<10&&(c.me<.5||c.hurtMate)],
 vesper:[c=>c.d<=7,c=>c.d<=7,c=>c.d<=6&&(c.n(8)>1||c.r<.4)],
 shin:[c=>c.d<=7,c=>c.d<=5.5,c=>c.n(6)>1||c.d<=5&&c.r<.6],
 hirada:[c=>c.d>3&&c.d<=12,c=>c.d<4,c=>c.d<=12&&(c.f.stun>0||c.r<.5||c.n(12)>1)],
 osmium:[c=>c.n(3.5)>0,c=>c.d<=6.5,c=>c.u.stone?c.u.stone.t<1.5||c.u.stone.pts.some(p=>dist(p,c.f)>dist(p,c.u)):c.orb||c.d>=8&&c.d<=11],
 anahilta:[c=>c.d<=6,c=>c.d<=4,c=>c.d<=7&&(c.r<.6||c.n(7)>1)],
 intania:[c=>c.d<=6,c=>c.d<=7,c=>c.d<=12&&(c.n(12)>1||c.r<.5||c.f.stun>0)],
 enka:[c=>c.d<=6.75,c=>c.d<=5||c.me<.5,c=>c.d<=11&&(c.r<.55||c.n(11)>1||c.f.stun>0)],
 mordax:[c=>c.d<=9&&c.d>2,c=>c.d<=3,c=>c.u.force?c.n(6)>0&&c.u.force.t-G.time<1:c.n(6)>1||c.d<=5&&c.r<.5],
 ectis:[c=>c.u.tether?.t>G.time?c.u.tether.m.hp<c.u.tether.m.max*.4:c.hurtMate||c.d<8,c=>c.d<=5,c=>c.n(5)>1||c.d<4&&c.me<.5],
 avenn:[c=>c.d<=5,c=>c.d>2.5&&c.d<7,c=>c.d<=6&&(c.r<.55||c.n(6)>1)]};
function think(u,foe,back){const d=foe?dist(u,foe):99,home=u.team?0:Math.PI,orb=G.shots.find(s=>s.ult&&s.team!=u.team);
 const c={u,f:foe||{},d,r:foe?foe.hp/foe.max:1,me:u.hp/u.max,orb,n:x=>enemies(u,x).filter(o=>o.h).length,hurtMate:allies(u).some(m=>m!=u&&dist(u,m)<8&&m.hp<m.max*.55)};
 if(u.spell=='healing'&&c.me<.45||u.spell=='petrify'&&c.n(4)||u.spell=='inspire'&&!back&&d<=u.h.range+1||u.spell=='teleport'&&back&&c.me<.3&&d<8)useSpell(u);
 const escape={shin:0,balthor:1,zed:0,avenn:1}[u.key],noChase={anahilta:[1,2],zed:[1,2],avenn:[1]}[u.key]||[];
 for(const i of[2,0,1]){const again=i==2&&(u.stone?.t>0||u.force)||i==0&&u.tether?.t>G.time;if(!again&&(u.cd[i]>0||i==2&&u.lvl<ULT_LV))continue;
  const run=back&&i===escape&&d<8;if(!run&&(back&&noChase.includes(i)||!foe&&u.key!='lumen'&&u.key!='ectis'&&!(u.key=='osmium'&&i==2&&(orb||u.stone))||!USE[u.key][i](c)))continue;
  const aim=orb&&u.key=='osmium'&&i==2?orb.src:foe;cast(u,i,run?home:aim?Math.atan2(aim.y-u.y,aim.x-u.x):u.face,aim?dist(u,aim):0);return}}
// area berbahaya yang sudah ditandai: at = kena pertama, end = berakhir
function danger(u,x,y,r,at,end,dmg,line){G.dangers=(G.dangers||[]).filter(d=>d.end>G.time&&d.end<G.time+5);G.dangers.push({...line,x,y,r,team:u.team,at:G.time+at,end:G.time+end+.05,dmg:dmg*(1+LV_DMG[u.lvl-1])})}
// hanya menghindar kalau akan mati. Urutan: jalan bila sempat, lalu dash, lalu teleport
function dodge(u,dt){const hp=u.hp+u.shields.reduce((s,e)=>s+e.v,0);
 const near=d=>{if(!d.len)return d;const t=Math.max(0,Math.min(d.len,(u.x-d.x)*Math.cos(d.ang)+(u.y-d.y)*Math.sin(d.ang)));return{...d,x:d.x+Math.cos(d.ang)*t,y:d.y+Math.sin(d.ang)*t}};
 let z=G.dangers?.find(d=>d.team!=u.team&&d.end>G.time&&d.end<G.time+5&&hp<=d.dmg&&dist(u,near(d))<d.r+u.r+1);if(!z)return false;z=near(z);
 const need=z.r+u.r+.3-dist(u,z);if(need<=0)return true; // sudah aman: tunggu di luar
 const a=Math.atan2(u.y-z.y,u.x-z.x),left=(z.at>G.time?z.at:z.end)-G.time;
 if(need/speed(u)>=left){const[i,len]={shin:[0,7],balthor:[1,5],zed:[0,5],avenn:[1,4.5],hirada:[1,3]}[u.key]||[];
  if(i!=null&&u.cd[i]<=0&&len>=need){cast(u,i,u.key=='hirada'?a+Math.PI:a,len);return true}
  if(u.spell=='teleport'&&u.scd<=0&&dist({x:u.x+(u.team?6:-6),y:u.y},z)>=z.r+u.r){useSpell(u);return true}}
 walk(u,u.x+Math.cos(a)*3,u.y+Math.sin(a)*3,dt);return true}
function heroAI(u,dt){if(u.key=='aurelia'){if(u.chan>G.time)return;if(u.lvl>=ULT_LV&&u.cd[2]<=0&&u.stun<=0&&G.units.some(o=>o.h&&o!=u&&o.team==u.team&&o.dead&&dist(u,o)<=7))cast(u,2,0,0)}if(u.cvm&&G.time<u.cvm.end&&u.hp>u.max*.4)shadowBlink(u);const storm=G.fx.find(f=>f.type=='gstorm'&&f.t>0&&f.team!=u.team&&dist(u,f)<f.R+1.8);
 if(storm){const d=dist(u,storm)||1;walk(u,u.x+(u.x-storm.x)/d*3,u.y+(u.y-storm.y)/d*3,dt);return}
 if(u.key=='chevron'&&u.cd[0]<=0&&u.stun<=0){const e=enemies(u,10).find(o=>o.h);if(e){const q=Math.atan2(e.y-u.y,e.x-u.x),side=Math.random()<.5?1:-1;
  cast(u,0,Math.random()<.8?q+side*(dist(u,e)<7?2:1.5):q,4)}}
 if(dodge(u,dt))return;const dir=u.team?-1:1,foe=enemies(u,11).find(o=>o.h),mins=G.units.filter(o=>!o.dead&&o.kind=='minion'&&o.team==u.team);
 const tower=enemies(u,TURRET_R+2).find(o=>o.order),safe=!tower||mins.some(m=>dist(m,tower)<TURRET_R);
 if(u.hp<u.max*.3)u.back=true;if(u.hp>u.max*.8)u.back=false;
 const back=u.back||u.hp<u.max*.5&&enemies(u,9).filter(o=>o.h).length>allies(u).filter(m=>dist(u,m)<9).length;
 if(u.think<=0){u.think=.35;think(u,foe,back)}
 if(back)return walk(u,spawnX(u.team),0,dt);
 if(!safe)return walk(u,tower.x-dir*(TURRET_R+3),u.y,dt);
 // R-Drone yang mengincar bot ini: 50% peluang dilawan
 const drone=G.units.find(o=>o.kind=='drone'&&!o.dead&&o.target==u);u.prey=drone&&(drone.hunted??=Math.random()<.5)?drone:null;
 if(u.prey){if(dist(u,drone)>u.h.range*.85)walk(u,drone.x,drone.y,dt);return}
 const t=foe||tower;
 if(t){const want=u.h.range*.85+t.r;if(dist(u,t)>want)walk(u,t.x,t.y,dt);else if(u.h.range>=7&&dist(u,t)<want-3)walk(u,u.x-dir*3,u.y,dt);return}
 const camp=u.lvl<MAX_LV&&u.hp>u.max*.6&&G.units.find(o=>o.kind=='creep'&&!o.dead&&dist(u,o)<14);if(camp){if(dist(u,camp)>u.h.range*.85+camp.r)walk(u,camp.x,camp.y,dt);return}
 const lead=mins.sort((a,b)=>(b.x-a.x)*dir)[0];walk(u,lead?lead.x-dir*2:baseX(u.team)+dir*30,(u.lane??=(Math.random()-.5)*9),dt)}
function minionAI(u,dt){const t=enemies(u,6).find(o=>o.kind!='creep'&&o.kind!='drone');
 if(t&&dist(u,t)-t.r<1.5){if(u.acd<=0){u.acd=1;hurt(t,(t.order?22*u.power:(t.h?3:8)*u.might)*(empowered(u)?empDmg():1),0,u)}}else if(t)walk(u,t.x,t.y,dt);else walk(u,u.x+(u.team?-5:5),u.y*.98,dt)}
// turret mendahulukan minion, baru hero
function turretAI(u){if(u.acd>0)return;const list=enemies(u,TURRET_R),t=list.find(o=>o.kind=='minion')||list.find(o=>!untouchable(o,true));u.aim=t;if(!t)return;
 u.acd=1.2;shoot(u,{target:t,spd:14,r:.4,color:u.team?'#ff6b6b':'#6bb6ff',hit:o=>hurt(o,o.kind=='minion'?40:55,0,u)});sfx('thump',u)}
// creature jungle: diam di tempat, menyerang hero terdekat dalam jangkauan
function creepAI(u){u.x+=(u.home.x-u.x)*.02;u.y+=(u.home.y-u.y)*.02;if(u.acd>0||locked(u))return;const t=enemies(u,u.reach).find(o=>o.h);if(!t)return;u.acd=1;shoot(u,{target:t,spd:12,r:.3,color:u.color,hit:o=>hurt(o,u.atk,0,u)})}
