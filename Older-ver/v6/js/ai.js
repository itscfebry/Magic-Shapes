function walk(u,x,y,dt){const d=Math.hypot(x-u.x,y-u.y);if(d>.3){const a=Math.atan2(y-u.y,x-u.x);u.face=a;move(u,Math.cos(a),Math.sin(a),speed(u)*dt)}}
function heroAI(u,dt){const dir=u.team?-1:1,foe=enemies(u,11).find(o=>o.h),mins=G.units.filter(o=>!o.dead&&o.kind=='minion'&&o.team==u.team);
 const tower=enemies(u,TURRET_R+2).find(o=>o.order),safe=!tower||mins.some(m=>dist(m,tower)<TURRET_R);
 if(u.hp<u.max*.3)u.back=true;if(u.hp>u.max*.8)u.back=false;
 if(foe){const a=Math.atan2(foe.y-u.y,foe.x-u.x),d=dist(u,foe);if(u.think<=0){u.think=.8;cast(u,Math.random()*3|0,a,d);if(u.hp<u.max*.45)useSpell(u)}}
 if(u.back)return walk(u,spawnX(u.team),0,dt);
 if(!safe)return walk(u,tower.x-dir*(TURRET_R+3),u.y,dt);
 const t=foe||tower;
 if(t){const want=u.h.range*.85+t.r;if(dist(u,t)>want)walk(u,t.x,t.y,dt);else if(u.h.range>=7&&dist(u,t)<want-3)walk(u,u.x-dir*3,u.y,dt);return}
 const camp=u.lvl<4&&u.hp>u.max*.6&&G.units.find(o=>o.kind=='creep'&&!o.dead&&dist(u,o)<14);if(camp){if(dist(u,camp)>u.h.range*.85+camp.r)walk(u,camp.x,camp.y,dt);return}
 const lead=mins.sort((a,b)=>(b.x-a.x)*dir)[0];walk(u,lead?lead.x-dir*2:baseX(u.team)+dir*30,(u.lane??=(Math.random()-.5)*9),dt)}
function minionAI(u,dt){const t=enemies(u,6).find(o=>o.kind!='creep');
 if(t&&dist(u,t)-t.r<1.5){if(u.acd<=0){u.acd=1;hurt(t,t.order?22*u.power:(t.h?3:8)*u.might,0,u)}}else if(t)walk(u,t.x,t.y,dt);else walk(u,u.x+(u.team?-5:5),u.y*.98,dt)}
// turret mendahulukan minion, baru hero
function turretAI(u){if(u.acd>0)return;const list=enemies(u,TURRET_R),t=list.find(o=>o.kind=='minion')||list.find(o=>!untouchable(o,true));u.aim=t;if(!t)return;
 u.acd=1.2;shoot(u,{target:t,spd:14,r:.4,color:u.team?'#ff6b6b':'#6bb6ff',hit:o=>hurt(o,o.kind=='minion'?40:55,0,u)});sfx('thump',u)}
// creature jungle: diam di tempat, menyerang hero terdekat dalam jangkauan
function creepAI(u){u.x+=(u.home.x-u.x)*.02;u.y+=(u.home.y-u.y)*.02;if(u.acd>0)return;const t=enemies(u,u.reach).find(o=>o.h);if(!t)return;u.acd=1;shoot(u,{target:t,spd:12,r:.3,color:u.color,hit:o=>hurt(o,u.atk,0,u)})}
