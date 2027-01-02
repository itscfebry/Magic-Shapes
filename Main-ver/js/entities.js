const G={chains:[],stones:[],units:[],shots:[],zones:[],timers:[],fx:[],kills:[0,0],time:0,wave:2,me:null,over:false,camp:{},sup:[0,0]};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const baseX=t=>t?L-6:6,spawnX=t=>t?L+5:-5;
const inBush=o=>BUSH.find(b=>o.x>b.x&&o.x<b.x+b.w&&o.y>b.y&&o.y<b.y+b.h);
function hidden(o,team){const b=o.h&&o.team!=team&&inBush(o);return!!b&&!(o.reveal>G.time)&&!G.units.some(a=>!a.dead&&a.team==team&&(dist(a,o)<2.5||inBush(a)==b))}
function setLevel(u,lv){u.lvl=lv;const max=Math.round(u.h.hp*((u.h.role.includes('Tank')?LV_HP_TANK:LV_HP)[lv-1]+up(u,'hp')));u.hp+=max-u.max;u.max=max}
function gainXP(u,v){if(u.lvl>=MAX_LV)return;u.xp+=v;while(u.lvl<MAX_LV&&u.xp>=XP_NEED[u.lvl-1]){u.xp-=XP_NEED[u.lvl-1];setLevel(u,u.lvl+1);fx('spawn',u.x,u.y,{color:'#f5c542',dur:.9});sfx('soft',u)}}
// XP kill hero + bonus multi kill, mengembalikan nama multi kill (kosong bila kill biasa)
function killReward(u,t){const base=Math.max(XP_KILL_MIN,XP_KILL+(t.lvl-u.lvl)*XP_KILL_STEP),n=u.mk&&G.time-u.mk.t<=MULTI_TIME?u.mk.n+1:1;
 u.mk={n,t:G.time};const i=Math.min(n,MULTI_BONUS.length-1);gainXP(u,base*(1+MULTI_BONUS[i]));return MULTI_NAME[i]}
function makeCamps(){for(const[x,y,buffType]of[[L/2-9,-15,'red'],[L/2-9,15,'blue'],[L/2+9,15,'red'],[L/2+9,-15,'blue']]){const red=buffType=='red';unit({kind:'creep',team:2,buffType,x,y,home:{x,y},r:1.1,hp:red?200:160,atk:red?20:18,reach:red?2.5:5,color:red?'#ff7a3d':'#46c8ff'})}}
const later=(t,fn)=>G.timers.push({t,fn});
const fx=(type,x,y,o={})=>G.fx.push({type,x,y,t:o.dur||.3,dur:.3,...o});
function unit(o){const u={slows:[],shields:[],buffs:[],stun:0,air:0,acd:0,cd:[0,0,0],scd:0,face:o.team?Math.PI:0,dead:false,combo:0,think:0,swing:0,...o};u.max=u.hp;G.units.push(u);return u}
function makeHero(key,team,spell){const h=HEROES[key];const u=unit({kind:'hero',key,h,team,spell,hp:h.hp,r:.8,x:spawnX(team),y:(Math.random()-.5)*6,lvl:1,xp:0,k:0,a:0,d:0,hitBy:new Map()});setLevel(u,1);return u}
function makeBuildings(){for(const team of[0,1])[[44,'turret',700,1],[25,'turret',700,2],[6,'base',1000,3]].forEach(([x,kind,hp,order])=>unit({kind,team,order,hp,r:kind=='base'?2.4:1.6,x:team?L-x:x,y:0}))}
function makeWave(){const t=G.time,sup=t<240?0:t>=900?4:1+Math.floor((t-240)/220),n=t<240?3:4;
 for(const team of[0,1]){const dir=team?-1:1,emp=G.sup[team]>0;if(emp)G.sup[team]--;for(let i=0;i<n;i++){const big=i<sup;unit({kind:'minion',team,big,emp,hp:(110+t/5)*(big?2:1)*(emp?1+EMPOWER_HP_LATE*lateFrac():1),power:(1+t/400)*(big?1.2:1),might:(1+t/600)*(big?1.2:1),r:big?.55:.4,x:baseX(team)+dir*(3-i*1.4),y:0})}}}
// bangunan hanya bisa diserang berurutan: turret luar, turret dalam, base
const exposed=u=>!u.order||!G.units.some(o=>o.team==u.team&&o.order&&o.order<u.order&&!o.dead);
const buff=(u,k)=>u.buffs.reduce((s,b)=>s+(b[k]||0),0);
const enemies=(u,r,from=u,all)=>G.units.filter(o=>!o.dead&&o.team!=u.team&&exposed(o)&&(all||!hidden(o,u.team))&&dist(from,o)-o.r<=(from==u&&u.blind>G.time?Math.min(r,5):r)).sort((a,b)=>dist(from,a)-dist(from,b));
const allies=u=>G.units.filter(o=>!o.dead&&o.team==u.team&&o.kind=='hero');
const untouchable=(u,single)=>u.buffs.some(b=>b.ghost||(single&&b.dodge));
const guarded=t=>G.units.some(m=>m.kind=='minion'&&!m.dead&&m.team!=t.team&&dist(m,t)<=TURRET_R);
const empowered=m=>m.kind=='minion'&&!!m.emp;
const lateFrac=()=>Math.min(1,G.time/MINION_LATE_TIME/MINION_LATE_MAX),empDmg=()=>EMPOWER_DMG+EMPOWER_DMG_LATE*lateFrac();
function vsMinion(t,src){let k=empowered(t)?1:1+Math.min(MINION_LATE_MAX,G.time/MINION_LATE_TIME);
 if(G.basic){if(!(G.time-src.lockT<=LOCK_TIME))src.lock=0;if(src.lockT!==G.time){src.lock=(src.lock||0)+1;src.lockT=G.time}}
 if(src.lock>LOCK_HITS&&G.time-src.lockT<=LOCK_TIME)k*=1+LOCK_BONUS;return k}
// semua creature dianggap sama: hitungan beruntun, kill creature oleh lawan memulai hitungan lawan dari 1
function claimCamp(team){if(G.time<EMPOWER_START)return false;G.camp={team,n:G.camp.team===team?G.camp.n+1:1};if(G.camp.n<EMPOWER_KILLS)return false;G.camp={};G.sup[team]=EMPOWER_WAVES;return true}
function hurt(t,amt,type,src,ult){
 if(t.upT>G.time&&!G.pj&&src!=t.upBy)return;
 if(src?.key=='chevron'&&t.h&&!(src.dark>G.time))darkEnergy(src,G.basic?1:2);
 if(G.basic&&src?.blind>G.time&&Math.random()<.5){fx('num',t.x,t.y,{text:'Meleset',color:'#fff3a0',dur:.7});return}
 if(t.dead||G.over||untouchable(t)||buff(t,'invul')||ult&&t.order)return;
 if(src?.h)amt*=1+LV_DMG[src.lvl-1];
 if(src?.h&&t.h){t.war=G.time;src.war=G.time}
 if(src?.h){if(t.kind=='minion')amt*=vsMinion(t,src);else if(G.basic)src.lock=0}
 if(G.proj&&t.key=='mordax'){charge(t,G.pt??amt);amt*=.9}
 if(t.order&&!guarded(t))amt*=.1;amt*=1-Math.min(.6,buff(t,'dr'));
 if(!ult&&!G.basic&&src?.h&&/Mage|Support|Ranged/.test(src.h.role)&&buff(t,'cancel')){t.buffs=t.buffs.filter(b=>!b.cancel);t.shields=t.shields.filter(s=>!s.ax);fx('burst',t.x,t.y,{color:'#fff',dur:.4})}
 if(t.h){const r=t.h.role;if(type=='phys'&&/Fighter|Tank|Assasin/.test(r))amt*=1.1;if(type=='magic'&&!/Mage|Support/.test(r))amt*=1.1}
 for(const s of t.shields){const a=Math.min(s.v,amt);s.v-=a;amt-=a}
 t.hp-=amt;
 if(t.hp<=0){t.dead=true;if(t.kind=='hero'){G.kills[1-t.team]++;t.respawn=Math.min(30,6+G.time/15);sfx('boom',t)}else if(t.order){sfx('boom',t);if(t.kind=='base'){G.over=true;G.winner=1-t.team}}}}
function slow(t,amt,dur,sine,key){if(t.hover>G.time)amt*=.75;if(t.ice>G.time||!t.h&&t.kind!='minion'||buff(t,'unslow')||buff(t,'unsoft'))return;if(t.cvr>G.time)amt*=1-.5*(t.cvr-G.time)/4;if(key)t.slows=t.slows.filter(s=>s.key!=key);t.slows.push({amt,t:dur,dur,sine,key})}
function stun(t,dur,type){if(t.order||untouchable(t)||buff(t,'unstun'))return;if(type=='soft'){if(buff(t,'unsoft'))return;dur*=1-buff(t,'resist')}else if(buff(t,'unhard'))return;t.stun=Math.max(t.stun,dur);if(type=='air'){t.air=dur;t.upT=G.time+dur;t.upBy=null}if(type!='soft')t.hardAt=G.time}
const cut=(u,v)=>u.cursed>G.time?v*.5:v;
const shield=(u,v,t)=>u.shields.push({v:cut(u,v*up(u,'sh'))*(u.anti>G.time?.5:1),t});
const addBuff=(u,o,t)=>u.buffs.push({...o,t,dur:t});
const heal=(u,v)=>{u.hp=Math.min(u.max,u.hp+cut(u,v)*(u.anti>G.time?.5:1));fx('ring',u.x,u.y,{r:1.4,color:'#8dffb0'})};
function root(t,dur){if(t.order||untouchable(t)||buff(t,'unstun')||buff(t,'unhard'))return;if(!t.h)return stun(t,dur,'hard');t.root=Math.max(t.root||0,G.time+dur);t.dash=null}
function speed(u){if(u.root>G.time)return 0;const m=u.tether?.t>G.time?u.tether.m:u;const sl=u.slows.reduce((s,e)=>s+e.amt*(e.sine?Math.sin(Math.PI/2*e.t/e.dur):1),0);
 const up=m.buffs.reduce((s,b)=>s+(b.speed||0)*(b.sine?b.t/b.dur:1),0);return(1+.02*(u.we||0))*(u.kind=='minion'?3:5)*(m.h?(1+LV_SPD[m.lvl-1])*ROLE_SPD[m.h.role.split('/')[0]]:1)*(1-(u.slows.some(s=>s.key=='momentum')?.9:Math.min(.8,sl)))*(1+up)*(1-.005*Math.floor((u.energy||0)/20))}
function move(u,dx,dy,d,ghost){const px=u.x,py=u.y;u.x=Math.max(XMIN+u.r,Math.min(L-XMIN-u.r,u.x+dx*d));const hw=Math.max(0,halfW(u.x)-u.r);u.y=Math.max(-hw,Math.min(hw,u.y+dy*d));
 if(!ghost)for(const w of WALLS){const l=u.x-(w.x-u.r),r=w.x+w.w+u.r-u.x,t=u.y-(w.y-u.r),b=w.y+w.h+u.r-u.y,m=Math.min(l,r,t,b);if(m<=0)continue;
  if(m==l)u.x-=l;else if(m==r)u.x+=r;else if(m==t)u.y-=t;else u.y+=b}
 if(!ghost&&!u.order)for(const s of G.stones)if(!s.pull)for(const p of s.pts){const q=Math.hypot(u.x-p.x,u.y-p.y),min=u.r+.35;if(q<min&&q>0){u.x=p.x+(u.x-p.x)/q*min;u.y=p.y+(u.y-p.y)/q*min}}
 if(ghost!==true&&!u.order)for(const z of G.zones)if(z.cage&&z.team!=u.team)fence(u,z,px,py)}
const blocked=(x,y,team,ult)=>G.stones.some(s=>!(ult&&s.team==team)&&s.pts.some(p=>Math.hypot(x-p.x,y-p.y)<.6));
// dinding Vesper: yang di dalam tertahan, yang menyentuh terluka sekali
function fence(u,z,px,py){const inside=Math.hypot(px-z.x,py-z.y)<z.r,d=Math.hypot(u.x-z.x,u.y-z.y),edge=z.r-.4;if(inside?d<edge:d>=z.r)return;
 if(inside){u.x=z.x+(u.x-z.x)/d*edge;u.y=z.y+(u.y-z.y)/d*edge}
 if(!z.touched.has(u)){z.touched.add(u);hurt(u,80,'magic',z.src,true);slow(u,.4,2,true)}}
// proyektil: target = mengejar satu musuh, ang = lurus
function shoot(src,o){const s={x:src.x,y:src.y,team:src.team,src,spd:16,r:.25,range:30,color:src.h?src.h.color:'#fff',...o};G.shots.push(s);return s}
function stepShots(dt){G.shots=G.shots.filter(s=>{const t=s.target;
 if(t){if(t.dead||untouchable(t,true))return false;s.ang=Math.atan2(t.y-s.y,t.x-s.x)}
 const d=s.spd*dt;s.x+=Math.cos(s.ang)*d;s.y+=Math.sin(s.ang)*d;s.range-=d;
 if(!s.ult){const m=guardAt(s);if(m){parry(m,s.pt);return false}}
 if(blocked(s.x,s.y,s.team,s.ult)){fx('ring',s.x,s.y,{r:.8,color:'#9fa8ff'});return false}
 if(s.wall&&(Math.abs(s.y)>halfW(s.x)||WALLS.some(w=>s.x>w.x&&s.x<w.x+w.w&&s.y>w.y&&s.y<w.y+w.h)))return false;
 const hit=t?(dist(s,t)<t.r+s.r?t:null):G.units.find(o=>!o.dead&&o.team!=s.team&&(!s.heroOnly||o.h)&&exposed(o)&&!untouchable(o)&&dist(s,o)<o.r+s.r);
 if(hit){G.proj=!s.ult;G.pj=true;G.pt=s.pt;s.hit(hit);G.pj=false;G.proj=false;G.pt=undefined;fx('ring',s.x,s.y,{r:s.r*3,color:s.color});return false}
 return s.range>0})}
