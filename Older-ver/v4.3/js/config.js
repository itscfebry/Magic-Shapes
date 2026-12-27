const L=110, TAU=Math.PI*2;
const WALLS=[{x:52,y:-11,w:6,h:3},{x:52,y:8,w:6,h:3}];
const TURRET_R=7.75;
// setengah lebar jalur: 8m (16m) di area turret/base, 11m (22m) di tengah
function halfW(x){const d=Math.min(x,L-x);return 8+3*Math.max(0,Math.min(1,(d-44)/5))}
const HEROES={
 ragnar:{name:'Ragnar',role:'Fighter',sides:4,color:'#4cd964',hp:300,range:2,cd:1,dmg:20,type:'phys',cds:[10,12,45],skills:['Tusuk','Tebas','Imun']},
 kael:{name:'Kael',role:'Ranged',sides:3,color:'#ffd93d',hp:200,range:8,cd:.8,dmg:15,cds:[8,8,45],skills:['Triplets','Stunner','Rage']},
 nova:{name:'Nova',role:'Mage',sides:0,color:'#4da6ff',hp:250,range:8,cd:1,dmg:12,type:'magic',cds:[10,8,30],skills:['Pusaran','5 Orb','Super Orb']},
 balthor:{name:'Balthor',role:'Tank',sides:6,color:'#ff7043',hp:500,range:3,cd:1.5,dmg:16,cds:[10,12,40],skills:['Getaran','Dash','Gempa']},
 zed:{name:'Zed',role:'Assasin',sides:'r',color:'#b06cff',hp:250,range:3,cd:.9,dmg:22,type:'phys',cds:[7,12,35],skills:['Bayangan','Kabut','Kunci']},
 lumen:{name:'Lumen',role:'Support',sides:5,color:'#ff9ee5',hp:250,range:8,cd:1,dmg:5,type:'magic',cds:[10,16,34],skills:['Purnama','Pantul','Tim']},
 vesper:{name:'Vesper',role:'Mage/Support',sides:0,color:'#2ed8c3',hp:275,range:7,cd:1.1,dmg:14,type:'magic',cds:[12,14,40],skills:['Rantai','Kutukan','Penjara']},
 shin:{name:'Shin',role:'Assasin/Fighter',sides:'r',color:'#e0229e',hp:300,range:2.5,cd:1.35,dmg:35,type:'phys',cds:[7,10,36],skills:['Serbu','Kelopak','Tarian']},
 hirada:{name:'Hirada',role:'Ranged',sides:'v',color:'#8ccc3c',hp:225,range:9,cd:1.1,dmg:18,type:'phys',cds:[9,13,42],skills:['Tembus','Spore','Meteor']}};
const SPELLS={teleport:'Teleport',healing:'Healing',inspire:'Inspire',petrify:'Petrify'};
