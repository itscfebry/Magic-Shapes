const L=124, TAU=Math.PI*2;
const XMIN=-10,TURRET_R=7.75;
const WALLS=[L/2-9.5,L/2+7].flatMap(x=>[{x,y:-11.85,w:2.5,h:2.2},{x,y:9.65,w:2.5,h:2.2}]);
const BUSH=[{x:L/2-7,y:-12.5,w:14,h:3.5},{x:L/2-7,y:9,w:14,h:3.5},...[30.5,L-38.5].flatMap(x=>[{x,y:-9.5,w:8,h:3},{x,y:6.5,w:8,h:3}])];
// jalur 16m di area turret, area base melingkar + cekungan spawn, tengah melebar untuk jungle
function halfW(x){const e=Math.min(x,L-x),d=Math.abs(x-L/2),circle=(c,r)=>Math.sqrt(Math.max(0,r*r-(e-c)*(e-c)));
 const lane=e>=0?8+3*Math.max(0,Math.min(1,(e-(L/2-13))/4)):0,hw=Math.max(lane,circle(8,13),circle(-5,5),9.5-Math.max(0,Math.abs(e-34.5)-4));
 return d<14?hw+(17-hw)*Math.min(1,(14-d)/3):hw}
// kecepatan menurut peran utama (Ragnar/Fighter sebagai dasar)
const ROLE_SPD={Fighter:1,Mage:.95,Ranged:.95,Support:.95,Assasin:1.05,Tank:1.05};
// level 1-4
const XP_MINION=40,XP_CREEP=100,XP_TURRET=100,XP_SHARE=.1;
const XP_NEED=[150,180,220,280,350],MAX_LV=6,ULT_LV=3,LV_HP=[0,.05,.1,.15,.2,.25],LV_DMG=[0,.02,.04,.06,.08,.1],LV_SPD=[-.04,0,.04,.08,.1,.12];
// XP tim untuk tank/support, dan XP membunuh hero
const XP_SUPPORT=.4,SUPPORTS=['lumen','ectis','balthor','osmium'],XP_KILL=100,XP_KILL_STEP=12.5;
// bonus khusus hero per level 1-6
const A=[0,.03,.06,.09,.12,.15],B=[0,.02,.04,.06,.08,.1],C=[0,0,0,.1,.15,.2],D=[0,0,0,.05,.1,.15],F=[0,.05,.1,.15,.15,.2];
const PERK={intania:{cdr:[0,.05,.1,.15,.18,.2],ult:[0,0,0,.04,.08,.12]},enka:{cdr:[0,.05,.1,.15,.25,.3],ult:[0,0,0,.04,.08,.12]},avenn:{ls:[0,.02,.04,.08,.16,.2],cdr:[0,.05,.1,.15,.18,.2]},ragnar:{ls:[0,.02,.04,.08,.16,.2],sh:[0,0,0,.1,.2,.3]},kael:{as:A,heal:C},nova:{cdr:B,ult:C},balthor:{sh:[0,0,0,.1,.15,.25],cdr:B},zed:{cdr:A,s2:C},
 lumen:{heal:[0,.05,.1,.2,.3,.35],cdr:D},vesper:{cdr:A,s2:D},shin:{as:A,cdr:D},hirada:{as:B,skill:[0,0,0,.05,.08,.12]},osmium:{sh:[0,.05,.1,.15,.2,.3],cdr:F},
 anahilta:{sh:[0,.04,.08,.12,.16,.2],heal:[0,0,0,.1,.2,.3]},ectis:{rng:[0,.05,.1,.2,.25,.25],cdr:F}};
const up=(u,k)=>1+(PERK[u.key]?.[k]?.[u.lvl-1]||0),cdOf=(u,i)=>u.h.cds[i]*(u.key=='enka'&&i==0?1:2-up(u,'cdr'));
const HEROES={
 ragnar:{name:'Ragnar',role:'Fighter',sides:4,color:'#4cd964',hp:300,range:2,cd:1,dmg:20,type:'phys',cds:[10,12,45],skills:['Tusuk','Tebas','Imun']},
 kael:{name:'Kael',role:'Ranged',sides:3,color:'#ffd93d',hp:200,range:8,cd:.8,dmg:15,cds:[8,8,45],skills:['Triplets','Stunner','Rage']},
 nova:{name:'Nova',role:'Mage',sides:0,color:'#4da6ff',hp:250,range:8,cd:1,dmg:12,type:'magic',cds:[10,8,30],skills:['Pusaran','5 Orb','Super Orb']},
 balthor:{name:'Balthor',role:'Tank',sides:6,color:'#ff7043',hp:550,range:3,cd:1.2,dmg:16,cds:[10,12,40],skills:['Getaran','Dash','Gempa']},
 zed:{name:'Zed',role:'Assasin',sides:'r',color:'#b06cff',hp:265,range:3,cd:.9,dmg:22,type:'phys',cds:[7,12,35],skills:['Bayangan','Kabut','Kunci']},
 lumen:{name:'Lumen',role:'Support',sides:5,color:'#ff9ee5',hp:250,range:8,cd:1,dmg:5,type:'magic',cds:[10,12,34],skills:['Purnama','Pantul','Tim']},
 vesper:{name:'Vesper',role:'Mage/Support',sides:0,color:'#2ed8c3',hp:275,range:7,cd:1.1,dmg:14,type:'magic',cds:[12,14,40],skills:['Rantai','Kutukan','Penjara']},
 shin:{name:'Shin',role:'Assasin/Fighter',sides:'r',color:'#e0229e',hp:280,range:2.5,cd:1.35,dmg:35,type:'phys',cds:[8,10,36],skills:['Serbu','Kelopak','Tarian']},
 hirada:{name:'Hirada',role:'Ranged',sides:'v',color:'#8ccc3c',hp:230,range:10,cd:1.1,dmg:15,type:'phys',cds:[8,12,38],skills:['Tembus','Spore','Meteor']},
 osmium:{name:'Osmium',role:'Tank/Mage',sides:'h',color:'#5b5ff0',hp:515,range:5,cd:1,dmg:10,type:'magic',cds:[12,7,34],skills:['Kristal','Lontar','Tembok']},
 anahilta:{name:'Anahilta',role:'Fighter/Tank',sides:4,color:'#ff3b4e',hp:380,range:2,cd:1,dmg:18,type:'phys',cds:[13,11,30],skills:['Perkuat','Sergap','Lampias']},
 ectis:{name:'Ectis',role:'Support/Fighter',sides:'p',color:'#19e68c',hp:320,range:3.5,cd:1.1,dmg:20,type:'phys',cds:[12,12,36],skills:['Ketapel','Benturan','Pusaran']},
 avenn:{name:'Avenn',role:'Assasin',sides:'r',color:'#e8503a',hp:245,range:2.5,cd:.76,dmg:18,type:'phys',cds:[12,10,45],skills:['Hisap','Dash Roh','Omnislash']},
 intania:{name:'Intania',role:'Mage',sides:0,color:'#c4f6ff',hp:290,range:7,cd:1,dmg:12,type:'magic',cds:[12,12,36],skills:['Frosting','Freezing','Ice Blast']},
 enka:{name:'Enka',role:'Ranged/Mage',sides:3,color:'#ffb020',hp:215,range:6.75,cd:.3,dmg:6,type:'magic',cds:[10,18,40],skills:['Lem Amber','Terbang','Bazooka']}};
const SPELLS={teleport:'Teleport',healing:'Healing',inspire:'Inspire',petrify:'Petrify'};
