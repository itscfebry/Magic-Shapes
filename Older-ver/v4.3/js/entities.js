const G={units:[],shots:[],zones:[],timers:[],fx:[],kills:[0,0],time:0,wave:2,me:null,over:false};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const baseX=t=>t?L-6:6;
const later=(t,fn)=>G.timers.push({t,fn});
const fx=(type,x,y,o={})=>G.fx.push({type,x,y,t:o.dur||.3,dur:.3,...o});
function unit(o){const u={slows:[],shields:[],buffs:[],stun:0,air:0,acd:0,cd:[0,0,0],scd:0,face:o.team?Math.PI:0,dead:false,combo:0,think:0,swing:0,...o};u.max=u.hp;G.units.push(u);return u}
function makeHero(key,team,spell){const h=HEROES[key];return unit({kind:'hero',key,h,team,spell,hp:h.hp,r:.8,x:baseX(team),y:(Math.random()-.5)*8})}
function makeBuildings(){for(const team of[0,1])[[40,'turret',700,1],[22,'turret',700,2],[6,'base',1000,3]].forEach(([x,kind,hp,order])=>unit({kind,team,order,hp,r:kind=='base'?2.4:1.6,x:team?L-x:x,y:0}))}
function makeWave(){for(const team of[0,1])for(let i=0;i<4;i++)unit({kind:'minion',team,hp:110+Math.min(60,G.time/6),power:Math.min(2,1+G.time/400),r:.4,x:baseX(team)+(team?-3:3),y:(i-1.5)*1.6})}
// bangunan hanya bisa diserang berurutan: turret luar, turret dalam, base
const exposed=u=>!u.order||!G.units.some(o=>o.team==u.team&&o.order&&o.order<u.order&&!o.dead);
const buff=(u,k)=>u.buffs.reduce((s,b)=>s+(b[k]||0),0);
const enemies=(u,r,from=u)=>G.units.filter(o=>!o.dead&&o.team!=u.team&&exposed(o)&&dist(from,o)-o.r<=r).sort((a,b)=>dist(from,a)-dist(from,b));
const allies=u=>G.units.filter(o=>!o.dead&&o.team==u.team&&o.kind=='hero');
const untouchable=(u,single)=>u.buffs.some(b=>b.ghost||(single&&b.dodge));
function hurt(t,amt,type,src){
 if(t.dead||G.over||untouchable(t)||buff(t,'invul'))return;
 if(t.h){const r=t.h.role;if(type=='phys'&&/Fighter|Tank|Assasin/.test(r))amt*=1.1;if(type=='magic'&&!/Mage|Support/.test(r))amt*=1.1}
 for(const s of t.shields){const a=Math.min(s.v,amt);s.v-=a;amt-=a}
 t.hp-=amt;
 if(t.hp<=0){t.dead=true;if(t.kind=='hero'){G.kills[1-t.team]++;t.respawn=Math.min(30,6+G.time/15);sfx('boom',t)}else if(t.order){sfx('boom',t);if(t.kind=='base'){G.over=true;G.winner=1-t.team}}}}
function slow(t,amt,dur,sine,key){if(!t.h&&t.kind!='minion'||buff(t,'unslow')||buff(t,'unsoft'))return;if(key)t.slows=t.slows.filter(s=>s.key!=key);t.slows.push({amt,t:dur,dur,sine,key})}
function stun(t,dur,type){if(t.order||untouchable(t)||buff(t,'unstun'))return;if(type=='soft'){if(buff(t,'unsoft'))return;dur*=1-buff(t,'resist')}else if(buff(t,'unhard'))return;t.stun=Math.max(t.stun,dur);if(type=='air')t.air=dur}
const cut=(u,v)=>u.cursed>G.time?v*.7:v;
const shield=(u,v,t)=>u.shields.push({v:cut(u,v),t});
const addBuff=(u,o,t)=>u.buffs.push({...o,t,dur:t});
const heal=(u,v)=>{u.hp=Math.min(u.max,u.hp+cut(u,v));fx('ring',u.x,u.y,{r:1.4,color:'#8dffb0'})};
function speed(u){const sl=u.slows.reduce((s,e)=>s+e.amt*(e.sine?Math.sin(Math.PI/2*e.t/e.dur):1),0);
 const up=u.buffs.reduce((s,b)=>s+(b.speed||0)*(b.sine?b.t/b.dur:1),0);return(u.kind=='minion'?3:5)*(1-Math.min(.8,sl))*(1+up)}
function move(u,dx,dy,d,ghost){const px=u.x,py=u.y;const hw=halfW(u.x)-u.r;u.x=Math.max(u.r,Math.min(L-u.r,u.x+dx*d));u.y=Math.max(-hw,Math.min(hw,u.y+dy*d));
 if(!ghost)for(const w of WALLS)if(u.x>w.x-u.r&&u.x<w.x+w.w+u.r&&u.y>w.y-u.r&&u.y<w.y+w.h+u.r)u.y=w.y<0?w.y+w.h+u.r:w.y-u.r;
 if(!ghost&&!u.order)for(const z of G.zones)if(z.cage&&z.team!=u.team)fence(u,z,px,py)}
// dinding Vesper: yang di dalam tertahan, yang menyentuh terluka sekali
function fence(u,z,px,py){const inside=Math.hypot(px-z.x,py-z.y)<z.r,d=Math.hypot(u.x-z.x,u.y-z.y),edge=z.r-.4;if(inside?d<edge:d>=z.r)return;
 if(inside){u.x=z.x+(u.x-z.x)/d*edge;u.y=z.y+(u.y-z.y)/d*edge}
 if(!z.touched.has(u)){z.touched.add(u);hurt(u,60,'magic',z.src);slow(u,.4,2,true)}}
// proyektil: target = mengejar satu musuh, ang = lurus
function shoot(src,o){const s={x:src.x,y:src.y,team:src.team,src,spd:16,r:.25,range:30,color:src.h?src.h.color:'#fff',...o};G.shots.push(s);return s}
function stepShots(dt){G.shots=G.shots.filter(s=>{const t=s.target;
 if(t){if(t.dead||untouchable(t,true))return false;s.ang=Math.atan2(t.y-s.y,t.x-s.x)}
 const d=s.spd*dt;s.x+=Math.cos(s.ang)*d;s.y+=Math.sin(s.ang)*d;s.range-=d;
 if(s.wall&&(Math.abs(s.y)>halfW(s.x)||WALLS.some(w=>s.x>w.x&&s.x<w.x+w.w&&s.y>w.y&&s.y<w.y+w.h)))return false;
 const hit=t?(dist(s,t)<t.r+s.r?t:null):G.units.find(o=>!o.dead&&o.team!=s.team&&(!s.heroOnly||o.h)&&exposed(o)&&!untouchable(o)&&dist(s,o)<o.r+s.r);
 if(hit){s.hit(hit);fx('ring',s.x,s.y,{r:s.r*3,color:s.color});return false}
 return s.range>0})}
