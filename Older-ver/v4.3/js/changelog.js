// Isi changelog: tambahkan penyesuaian dan hero baru di bagian atas PATCH
const PATCH=[
 ['4.3',['Hero baru: Hirada (Ranged)','Shin: basic 1,35 dtk, stack bertahan 5 dtk','Shin: ultimate 2,6 dtk, kebal damage, 2 gelombang, pengurangan 2 per petal bonus','Perbaikan: daftar musuh hilang di matchmaking setelah membuka changelog']],
 ['4.2.2',['Shin: basic attack 1,5 → 1,4 detik','Shin: stack dari skill 2 hanya jika 3 kelopak kena hero yang sama','Shin: ultimate cooldown 40 → 36 detik, durasi 4 → 3 detik','Shin: pengurangan damage per petal bonus 2 → 1']],
 ['4.2.1',['Shin: tiap petal bonus mengurangi damage semua petal 2']],
 ['4.2',['Hero baru: Shin (Assasin/Fighter)']],
 ['4.1',['Mode baru: Squad 4v4, Trio 3v3, Solo 1v1','Vesper: diameter Penjara Dimensi 5m → 6m','Vesper: Kutukan berwarna teal dengan efek segel baru']],
 ['4.0',['Hero baru: Vesper (Mage/Support)','Ragnar: heal basic attack 4 → 6 HP','Ragnar: durasi ultimate (imun, speed, shield) 5 → 6 detik','Menu changelog dan info']],
 ['3.1',['Damage minion ke hero diturunkan','Perbaikan bar atas','Setelan bidik otomatis dan serang otomatis']],
 ['3.0',['Kontrol ala MOBA, indikator hero, garis HP, teleport menjadi blink, optimasi']]];
// tiap hero: basic, lalu skill 1, 2, 3 (cooldown diambil dari config)
const DETAIL={
 ragnar:['2m, tiap 1 dtk. 20 physical, heal 6.','Tusuk 5m: 100 physical, slow 30% 1,5 dtk. Shield 100 (1,5 dtk), lalu 60 (3 dtk).','Tebas depan 4m: 60 physical, slow sine 50% 3 dtk.','Hapus slow, shield 100, +30% speed, +40% attack speed, imun soft CC 6 dtk.'],
 kael:['8m, tiap 0,8 dtk. 15 damage.','3 proyektil 8m: 40 damage dan slow 20% 2 dtk per proyektil. +30% speed sine 3 dtk.','10m: 100 damage, stun 1 dtk.','8 dtk: basic 10m, 50 damage, tiap 1,5 dtk, slow 20% 1 dtk, heal 20 per hit.'],
 nova:['8m, tiap 1 dtk. 12 magic.','Pusaran diameter 4m, jarak 8m, 3 dtk: 8 magic per 0,2 dtk, slow 30%. Tim yang lewat +10% speed 2 dtk.','5 orb dalam 2 dtk, 6m: 15 magic, slow 10% bertumpuk 2 dtk.','Charge 1,5 dtk (slow 75%, shield 75). Orb 6 m/dtk tanpa batas jarak, hancur kena tembok: 100 magic, stun 2 dtk.'],
 balthor:['3m, tiap 1,5 dtk. 16 damage, slow 10% 1,5 dtk.','Shield 100, tahan 50% soft CC. 3 gelombang 4m: 20 damage, slow 10% bertumpuk.','Dash 5m, musuh terpental 0,8 dtk.','Gempa 8m: 60 damage, slow sine 50% 4 dtk. Radius 4m terpental 0,8 dtk. Shield 100, imun hard CC 2 dtk.'],
 zed:['3m, tiap 0,9 dtk. 22 physical, hit ke-4 ke target sama 40.','Dash 5m tembus tembok: 55 physical. Kena hero: bisa dash lagi dalam 2,5 dtk.','Tak bisa ditarget 0,7 dtk, muncul di musuh (5m). +30% speed, +15% attack speed, shield 50, 3 dtk.','Kitari hero (4m) 1,5 dtk, 4 tebasan @35 physical. Imun slow dan proyektil single-target.'],
 lumen:['8m, tiap 1 dtk. 5 magic, slow 5% 1 dtk.','Heal tim 50, 50 magic radius 6m. Saat ultimate: heal tambahan 20.','6m: 50 magic, memantul 4m: 70 magic dan stun 1,2 dtk.','5 dtk: diri +35% speed, tim +20% speed yang memudar.'],
 shin:['2,5m, tiap 1,35 dtk. 35 physical. Pasif: basic kena hero +1 Petal Stack (maks 7, bertahan 5 dtk).','Dash 6m: 50 physical ke semua yang dilewati, +1 stack per hero.','3 kelopak kerucut 5,5m: 25 physical dan slow 20% per kelopak. Tiga kena hero sama: +1 stack, +25% speed 2 dtk.','2,6 dtk menari, kebal damage dan semua stun, slow 50%. 2 gelombang berisi 4 + stack petal, radius 6m: 40 damage, dikurangi 2 per petal bonus.'],
 hirada:['9m, tiap 1,1 dtk. 18 physical. Pasif: makin jauh makin sakit, maks +25%.','Bidik 0,5 dtk, tembus 12m: 65 physical, turun 15% tiap musuh berikutnya.','Lompat mundur 4m, ranjau 4 dtk radius 2,5m: 50 physical, slow sine 40% 2 dtk.','Jarak 12m, lempar 1,5 dtk, radius 5m: 5 gelombang @40 physical selama 2,5 dtk, slow 15% bertumpuk.'],
 vesper:['7m, tiap 1,1 dtk. 14 magic.','Rantai lurus 7m, kena hero pertama: 45 magic, tarik 3m, slow 25% 1,5 dtk.','Zona diameter 4m, jarak 7m, 3,5 dtk: 10 magic per 0,5 dtk (total 70). Heal dan shield -30%.','Dinding segi delapan diameter 6m, jarak 6m, 3,5 dtk. Sentuh dinding: 60 magic, slow sine 40% 2 dtk. Bisa ditembus Teleport dan Bayangan Zed.']};
const MECH=[
 ['Minion',['4 per tim tiap 15 detik, menyerang tiap 1 detik.','HP 110, naik bertahap sampai 170.','Damage: 8 ke minion, 3 ke hero, 22 ke turret/base (naik sampai 2x).']],
 ['Turret dan base',['Harus dihancurkan berurutan: turret luar, turret dalam, base.','HP turret 700, base 1000. Jangkauan diameter 15,5m, menyerang tiap 1,2 detik.','Damage 55 ke hero, 40 ke minion. Minion diserang lebih dulu.']],
 ['Battle spell (cooldown 80 detik)',['Teleport: blink 6m seketika, bisa menembus tembok.','Healing: pulihkan 100 HP.','Inspire: +50% attack speed 5 detik.','Petrify: stun 1 detik radius 4m.']],
 ['Aturan umum',['Physical +10% ke Fighter, Tank, Assasin.','Magic +10% ke selain Mage dan Support.','Respawn 6 detik, bertambah seiring waktu (maks 30). Area base memulihkan HP.']]];
const ul=a=>'<ul>'+a.map(t=>`<p>${t}</p>`).join('')+'</ul>';
const TABS={
 'Changelog':()=>PATCH.map(([v,a])=>`<h3>Versi ${v}</h3>`+ul(a)).join(''),
 'Hero':()=>Object.entries(HEROES).map(([k,h])=>`<details><summary style="color:${h.color}">${h.name} (${h.role}, ${h.hp} HP)</summary>`+ul(DETAIL[k].map((t,i)=>`<b>${i?`${h.skills[i-1]}, ${h.cds[i-1]} dtk`:'Basic attack'}</b><br>${t}`))+'</details>').join(''),
 'Mekanik':()=>MECH.map(([n,a])=>`<h3>${n}</h3>`+ul(a)).join('')};
{const d=$('dlg'),nav=d.firstElementChild;
 for(const n in TABS){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{for(const c of nav.children)c.className='';b.className='on';$('body').innerHTML=TABS[n]()};nav.append(b)}
 const x=document.createElement('button');x.textContent='Tutup';x.onclick=()=>d.close();nav.append(x);
 $('log').onclick=()=>{d.showModal();nav.firstElementChild.click()}}
