const $=id=>document.getElementById(id);
let pick='ragnar',spell='healing',size=4;
const INFO={sphinx:['Sapuan kerucut 6m: 50 damage, dorong dan immobilize. Pasif: 4 assist/kill mengaktifkan Gather Gale','Tembok angin 2x7m: slow, lalu ledakan 65 damage dan knock up','Pusaran angin yang mengejar: 140 damage, knock up berkala, shield 50'],
 chevron:['Dash 4m, basic berikutnya jadi tombak: 50-125 damage, slow 90%. Pasif: kumpulkan 8 Energy untuk Dark Energy','Shuriken penanda 40 damage; kena hero, tekan lagi untuk blink ke belakangnya + 50 shield','Shuriken besar: 75 damage ke target, stun 1,2 dtk radius 2m'],
 aurelia:['Ikat 5 detik: 45 damage, slow 25%, anti-heal 50%, kunci skill kabur. Pasif: basic memulihkan 4 HP rekan paling sekarat (8 bila target terikat)','Ledakan bintang 3m: 70 damage, slow, Silau 2 detik','Hidupkan rekan di tanda bintang, atau beri 100 shield dan reset Ray-Link'],
 razon:['Garis laser 6m, 80 damage, slow 30%. Pasif: 4 basic beruntun memanggil Mini Laser (40 damage, stun 0,8 dtk)','Drone 6 detik memburu hero ber-HP terendah, 10 damage per 0,7 dtk','Angkat hero 1 detik, 75 + 50 damage, Mini Laser, shield dan speed'],
 ragnar:['Tusuk 5m, 80 damage, slow, shield','Tebas area 4m, slow sine 50%','Imun slow, shield, lebih cepat 6 detik'],
 kael:['3 proyektil segitiga, slow','Stun 1 detik sejauh 10m','Serangan 40 damage, lifesteal 8,4 detik'],
 nova:['Pusaran sihir yang bisa diarahkan','5 orb beruntun, slow bertumpuk','Super orb tanpa batas jarak, stun 2 detik'],
 balthor:['3 gelombang getaran, shield','Dash 5m, musuh terpental','Gempa 8m, slow dan stun'],
 zed:['Dash tembus, bisa dua kali','Menghilang lalu muncul di musuh','Mengitari target, 4 tebasan'],
 lumen:['Heal tim 50 HP dan damage sekitar','Sihir memantul, hard stun','Tim dan diri lebih cepat'],
 vesper:['Rantai lurus 7m, menarik hero','Zona kutukan, heal dan shield -50%','Dinding segi delapan yang mengurung'],
 shin:['Dash 7m, menambah Petal Stack','3 kelopak kerucut, slow','Tarian 3 detik, kebal, 2 gelombang petal'],
 hirada:['Tembakan lurus 12m yang menembus','Lompat mundur dan tinggalkan ranjau','Hujan vine radius 4m, slow bertumpuk'],
 osmium:['Hantaman radius 3,5m, slow dan shield','Batu 6,5m, memberi tanda Resonansi','Tembok penahan proyektil, bisa ditarik'],
 anahilta:['Shield, speed, dan tahan damage','Sergap, 3 tebasan kuat lalu bacokan','Lompat ke musuh, jangkauan bertambah'],
 ectis:['Rantai rekan tim lalu lontarkan','Hantam jangkar, dua musuh dibenturkan','Putar rantai 4 detik, seret musuh, dukung tim'],
 avenn:['Kerucut roh 5m, heal, speed, Soul Mark','Dash 4,5m, 3 kali, damage dan slow','10 tebasan roh radius 4m, slow 50%, kebal'],
 intania:['Sihir beku 8m, frost dan dorong','Ramuan es, Freezing Effect','Meteor es radius 6m'],
 enka:['Bola lem amber, slow 50%','Terbang: hapus slow, speed +35%','Bazooka amber 16m'],
 mordax:['Tameng hexagon penahan proyektil','Medan energi 4m, stun frost','Magnet 7m, tekan lagi untuk knockback']};
function icon(c,k,size){const x=c.getContext('2d'),h=HEROES[k],o=h.sides=='r'?[[1.3,0],[0,.8],[-1.3,0],[0,-.8]]:Array.from({length:h.sides||24},(_,i)=>{const a=i/(h.sides||24)*TAU+(h.sides==4?Math.PI/4:-Math.PI/2);return[Math.cos(a),Math.sin(a)]});
 if(h.sides=='v')o.splice(0,o.length,...[0,1,2].map(i=>[Math.cos(Math.PI/2+i*TAU/3)*1.25,Math.sin(Math.PI/2+i*TAU/3)*1.25]));if(h.sides=='h')o.splice(0,o.length,...[0,1,2,3,4,5].map(i=>[Math.cos(i*TAU/6),Math.sin(i*TAU/6)]));if(h.sides=='p')o.splice(0,o.length,...[0,1,2,3,4].map(i=>[Math.cos(Math.PI/2+i*TAU/5),Math.sin(Math.PI/2+i*TAU/5)]));const ys=o.map(p=>p[1]),mid=(Math.min(...ys)+Math.max(...ys))/2;x.fillStyle=h.color;x.beginPath();for(const[a,b]of o)x.lineTo(c.width/2+a*size,c.height/2+(b-mid)*size);x.fill()}
function choose(k){pick=k;const h=HEROES[k];[...$('heroes').children].forEach(b=>b.className=b.dataset.k==k?'on':'');$('hn').textContent=h.name;$('hn').style.color=h.color;$('hr').textContent=h.role;
 $('stats').innerHTML=[['HP',h=>h.hp],['Damage',h=>h.dmg],['Jangkauan',h=>h.range],['Kecepatan',h=>1/h.cd]].map(([n,f])=>[n,f(h)/Math.max(...Object.values(HEROES).map(f))]).map(([n,v])=>`<div class="st"><span>${n}</span><span class="bar"><i style="width:${v*100}%"></i></span></div>`).join('');
 $('skills').innerHTML=h.skills.map((n,i)=>`<p><b>${n}</b> (${h.cds[i]} detik)<br>${INFO[k][i]}</p>`).join('')}
for(const k in HEROES){const b=document.createElement('button'),c=document.createElement('canvas');c.width=c.height=60;icon(c,k,22);b.dataset.k=k;b.append(c,HEROES[k].name);b.onclick=()=>{initAudio();sfx('soft');choose(k)};$('heroes').append(b)}
for(const k in SPELLS){const b=document.createElement('button');b.textContent=SPELLS[k];b.className=k==spell?'on':'';b.onclick=()=>{spell=k;for(const c of $('spells').children)c.className='';b.className='on'};$('spells').append(b)}
choose(pick);
// model hero berputar di panggung lobby
function preview(t){const c=$('prev'),x=c.getContext('2d'),h=HEROES[pick],a=t/1400,bob=Math.sin(t/500)*10;x.clearRect(0,0,520,420);
 for(let i=0;i<3;i++){x.beginPath();x.ellipse(260,330,130+i*42+Math.sin(t/600+i)*6,38+i*13,0,0,TAU);x.strokeStyle=h.color+['aa','55','22'][i];x.lineWidth=3;x.stroke()}
 const n=h.sides=='p'?5:h.sides=='h'?6:h.sides=='v'?3:h.sides=='r'?4:h.sides||30,pts=z=>Array.from({length:n},(_,i)=>{const q=a+i/n*TAU,r=h.sides=='r'&&i%2?65:115;return[260+Math.cos(q)*r,z+Math.sin(q)*r*.5]});
 x.shadowColor=h.color;for(let d=0;d<=60;d+=4){x.beginPath();for(const p of pts(260-d+bob))x.lineTo(...p);x.closePath();x.shadowBlur=d==60?40:0;x.fillStyle=h.color;x.fill();if(d<60){x.fillStyle='#0009';x.fill()}}
 x.strokeStyle='#fff';x.lineWidth=3;x.stroke();x.shadowBlur=0;
 for(let i=0;i<8;i++){const q=-a*1.7+i*.8;x.fillStyle=h.color;x.fillRect(260+Math.cos(q)*190,200+Math.sin(q)*55+Math.sin(t/300+i)*14,7,7)}}
// mode: jumlah hero per tim
for(const[n,label]of[[4,'Squad 4v4'],[3,'Trio 3v3'],[1,'Solo 1v1']]){const b=document.createElement('button');b.textContent=label;b.className=n==size?'on':'';b.onclick=()=>{size=n;for(const c of $('modes').children)c.className='';b.className='on'};$('modes').append(b)}
