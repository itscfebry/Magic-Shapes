// ===== Practice Mode (1v1) =====
const PR={on:false,enemy:null,off:false,ai:false,nocd:false,god:false};
const heroes=t=>G.units.filter(u=>u.h&&u.team==t);
const drop=u=>{u.dead=true;G.units=G.units.filter(o=>o!=u)};
const anySpell=()=>Object.keys(SPELLS)[Math.random()*4|0];
function newHero(key,team,spell,lv){const u=makeHero(key,team,spell);setLevel(u,lv);u.hp=u.max;return u}
function swapHero(old,key){const u=newHero(key,old.team,old.spell,old.lvl);u.x=old.x;u.y=old.y;u.dummy=old.dummy;u.xp=old.xp;drop(old);
 if(G.me==old)G.me=u;if(PR.enemy==old){PR.enemy=u;if(PR.off)drop(u)}}
function resetMatch(){const mine=G.me,foe=PR.enemy,manual=G.manual;Object.assign(G,JSON.parse(G0));G.manual=manual;makeBuildings();makeCamps();
 G.me=newHero(mine.key,0,mine.spell,1);PR.enemy=newHero(foe.key,1,foe.spell,1);if(PR.off)drop(PR.enemy);cam={x:G.me.x,y:0}}

// bungkus fungsi inti: hanya berpengaruh saat PR.on
const prStart=start;start=function(a,b){prStart(a,b);if(PR.on){PR.enemy=heroes(1)[0];PR.off=PR.ai=PR.nocd=PR.god=false;prUI()}};
const prHurt=hurt;hurt=function(t,...a){if(PR.on&&(PR.god&&t==G.me||t.kind=='base'&&t.hp<t.max*.2))return;return prHurt(t,...a)};
const prAI=heroAI;heroAI=function(u,...a){if(u.dummy&&!PR.ai)return;return prAI(u,...a)};
// cooldown singkat: 15% dari asli, minimal 1,5 dtk (ultimate 4 dtk), spell 8 dtk
const shortCd=(u,i)=>Math.min(u.h.cds[i],Math.max(i==2?4:1.5,u.h.cds[i]*.15));
const prUpdate=update;update=function(dt){prUpdate(dt);if(PR.on&&PR.nocd)for(const u of heroes(0)){u.cd=u.cd.map((c,i)=>Math.min(c,shortCd(u,i)));u.scd=Math.min(u.scd,8)}};

function prUI(){const box=document.createElement('div'),open=document.createElement('button'),mm=document.getElementById('mm').getBoundingClientRect(),top=(mm.bottom||200)+6;
 open.textContent='Pengaturan';open.style.cssText=`position:fixed;left:8px;top:${top}px;z-index:20`;
 box.style.cssText=`position:fixed;left:8px;top:${top+40}px;z-index:20;width:240px;max-height:calc(100vh - ${top+48}px);overflow:auto;background:var(--pn);border:1px solid var(--ln);border-radius:10px;padding:8px;display:none;font-size:12px`;
 open.onclick=()=>box.style.display=box.style.display=='none'?'block':'none';
 const add=(tag,parent,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.append(e);return e};
 const group=name=>{add('b',box,name).style.cssText='display:block;margin:6px 0 2px';return add('div',box)};
 const btn=(row,text,fn)=>{const b=add('button',row,text);b.style.margin='2px';b.onclick=()=>fn(b);return b};
 const toggle=(row,text,get,set)=>btn(row,`${text}: ${get()?'ON':'OFF'}`,b=>{set(!get());b.textContent=`${text}: ${get()?'ON':'OFF'}`});
 const levels=(row,team)=>{btn(row,'Level +1',()=>heroes(team).forEach(u=>{if(u.lvl<MAX_LV){u.xp=0;setLevel(u,u.lvl+1)}}));btn(row,'Reset level',()=>heroes(team).forEach(u=>{u.xp=0;setLevel(u,1)}))};
 const pickHero=(row,text,get)=>{const s=add('select',row);s.style.margin='2px';add('option',s,text).value='';for(const k in HEROES)add('option',s,HEROES[k].name).value=k;s.onchange=()=>{if(s.value)swapHero(get(),s.value);s.value=''}};
 let r=group('Musuh');
 toggle(r,'Musuh',()=>!PR.off,on=>{const u=PR.enemy;PR.off=!on;if(!on)drop(u);else{u.dead=false;u.hp=u.max;u.stun=0;u.x=spawnX(1);u.y=0;G.units.push(u)}});levels(r,1);
 r=group('Tim');levels(r,0);toggle(r,'Cooldown singkat',()=>PR.nocd,v=>PR.nocd=v);toggle(r,'God',()=>PR.god,v=>PR.god=v);
 r=group('Bot');
 btn(r,'Spawn bot',()=>{const keys=Object.keys(HEROES),u=newHero(keys[Math.random()*keys.length|0],1,anySpell(),G.me.lvl);u.dummy=true;u.x=Math.min(L-4,G.me.x+5);u.y=G.me.y});
 toggle(r,'AI bot',()=>PR.ai,v=>PR.ai=v);btn(r,'Bunuh semua',()=>G.units.filter(u=>u.dummy).forEach(drop));
 r=group('Lain');pickHero(r,'Ganti hero tim',()=>G.me);pickHero(r,'Ganti hero musuh',()=>PR.enemy);
 btn(r,'Percepat +3 menit',()=>{G.time+=180;G.wave=0});btn(r,'Overdrive tim',()=>{G.sup[0]=EMPOWER_WAVES;G.wave=0});btn(r,'Reset match',resetMatch);
 document.body.append(open,box)}

// tombol mode di lobby
{const modes=document.getElementById('modes'),b=document.createElement('button');b.textContent='Practice 1v1';
 for(const c of [...modes.children||[]])if(c!=pickBtn)c.addEventListener('click',()=>{PR.on=false;b.className=''});
 b.onclick=()=>{PR.on=true;size=1;for(const c of modes.children)c.className='';b.className='on'};modes.append(b)}
