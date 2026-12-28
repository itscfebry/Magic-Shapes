// v8: mode pick dan simulasi match (dev)
const G0=JSON.stringify(G),nm=k=>HEROES[k].name;
const el=(tag,text,parent,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;parent?.append(e);return e};
function panel(title){const d=el('dialog',null,document.body,'wide'),nav=el('nav',null,d);el('h3',title,nav);const x=el('button','Tutup',nav),body=el('div',null,d);x.onclick=()=>d.close();return{d,body}}

// ---- mode pick
let pickOn=false;const PK=panel('Pilih hero');
function openPick(){const sides=[[pick],[]];let side=0,slot=Math.min(1,size-1);if(size==1)side=1;
 const draw=()=>{const b=PK.body;b.textContent='';
  ['Timmu','Musuh'].forEach((label,s)=>{const row=el('div',null,b,'row');el('b',label,row);for(let i=0;i<size;i++){const k=sides[s][i],c=el('button',k?nm(k):'Acak',row,s==side&&i==slot?'on':'');if(k)c.style.color=HEROES[k].color;c.onclick=()=>{side=s;slot=i;draw()}}});
  const grid=el('div',null,b,'row');for(const k in HEROES){const c=el('button',nm(k),grid);c.style.borderColor=HEROES[k].color;c.disabled=sides[side].some((h,i)=>h==k&&i!=slot);
   c.onclick=()=>{sides[side][slot]=k;if(slot<size-1)slot++;else if(!side){side=1;slot=0}draw()}}
  el('button','Mulai bertanding',el('div',null,b,'row'),'on').onclick=()=>{PK.d.close();const fill=a=>{const pool=shuffle(Object.keys(HEROES).filter(k=>!a.includes(k)));return Array.from({length:size},(_,i)=>a[i]||pool.pop())};matchmake(fill(sides[0]),fill(sides[1]))}};
 draw();PK.d.showModal()}
const pickBtn=el('button','Mode pick: mati',$('modes'));pickBtn.onclick=e=>{e.stopPropagation();pickOn=!pickOn;pickBtn.textContent='Mode pick: '+(pickOn?'aktif':'mati');pickBtn.className=pickOn?'on':''};
// tombol ukuran tim tidak boleh mematikan sorotan mode pick
for(const b of $('modes').children)if(b!=pickBtn)b.addEventListener('click',()=>pickBtn.className=pickOn?'on':'');

// ---- simulasi (dev)
const SM=panel('Simulasi match (dev)');let simRun=0;
const form=el('div',null,SM.body,'row'),simSize=el('select',null,form),simN=el('input',null,form),go=el('button','Jalankan',form),stat=el('b','',SM.body),sum=el('div',null,SM.body),log=el('div',null,SM.body);
for(const n of[4,3,1])el('option',n+'v'+n,simSize).value=n;simN.type='number';simN.min=1;simN.max=200;simN.value=5;
const table=(parent,rows)=>{const t=el('table',null,parent);rows.forEach((r,i)=>{const tr=el('tr',null,t);for(const v of r)el(i?'td':'th',v,tr)})};
async function simulate(){const id=++simRun,n=Math.max(1,Math.min(200,simN.value|0)),per=+simSize.value,total={},wasMuted=muted;muted=true;go.textContent='Hentikan';sum.textContent=log.textContent='';let done=0;
 for(let m=1;m<=n&&id==simRun&&SM.d.open;m++){Object.assign(G,JSON.parse(G0));G.me={team:0,x:0,y:0,dead:true};makeBuildings();makeCamps();
  for(const team of[0,1])for(const k of shuffle(Object.keys(HEROES)).slice(0,per))makeHero(k,team,Object.keys(SPELLS)[1+Math.random()*3|0]);
  while(!G.over&&G.time<1500&&id==simRun&&SM.d.open){const t=performance.now();while(!G.over&&G.time<1500&&performance.now()-t<40)update(1/30);stat.textContent=`Match ${m}/${n} · menit ${G.time/60|0}`;await new Promise(r=>setTimeout(r))}
  if(id!=simRun||!SM.d.open)break;
  const hp=s=>G.units.filter(u=>u.order&&u.team==s&&!u.dead).reduce((a,u)=>a+u.hp,0),win=G.over?(G.winner?1:0):hp(0)==hp(1)?-1:hp(0)>hp(1)?0:1,heroes=G.units.filter(u=>u.h);done++;
  const d=el('details',null,log);el('summary',`Match ${m}: ${win<0?'seri':'tim '+(win?'merah':'biru')+' menang'} · ${G.kills[0]}-${G.kills[1]} · ${G.time/60|0} mnt${G.over?'':' (batas waktu)'}`,d);
  table(d,[['Hero','Tim','Lv','K','D','A'],...heroes.map(u=>[u.h.name,u.team?'merah':'biru',u.lvl,u.k,u.d,u.a])]);
  for(const u of heroes){const s=total[u.key]??={n:0,w:0,k:0,d:0,a:0};s.n++;s.w+=win==u.team;s.k+=u.k;s.d+=u.d;s.a+=u.a}
  sum.textContent='';table(sum,[['Hero','Main','Win %','K','D','A'],...Object.entries(total).sort((a,b)=>b[1].w/b[1].n-a[1].w/a[1].n).map(([k,s])=>[nm(k),s.n,Math.round(100*s.w/s.n),...[s.k,s.d,s.a].map(v=>(v/s.n).toFixed(1))])])}
 if(id==simRun){stat.textContent=`Selesai: ${done}/${n} match`;go.textContent='Jalankan'}
 Object.assign(G,JSON.parse(G0));G.me=null;muted=wasMuted}
go.onclick=()=>{if(go.textContent=='Hentikan'){simRun++;go.textContent='Jalankan';stat.textContent='Dihentikan';return}simulate()};
el('button','Simulasi (dev)',$('modes')).onclick=()=>SM.d.showModal();
