const L=110, TAU=Math.PI*2;
const XMIN=-10,TURRET_R=7.75;
const WALLS=[46,61].flatMap(x=>[{x,y:-12,w:3,h:1.5},{x,y:10.5,w:3,h:1.5}]);
const BUSH=[{x:51,y:-12.5,w:8,h:3.5},{x:51,y:9,w:8,h:3.5}];
// jalur 16m di area turret, area base melingkar + cekungan spawn, tengah melebar untuk jungle
function halfW(x){const e=Math.min(x,L-x),d=Math.abs(x-L/2),circle=(c,r)=>Math.sqrt(Math.max(0,r*r-(e-c)*(e-c)));
 const lane=e>=0?8+3*Math.max(0,Math.min(1,(e-44)/5)):0,hw=Math.max(lane,circle(8,13),circle(-5,5));
 return d<13?hw+(18-hw)*Math.min(1,(13-d)/4):hw}
// level 1-4
const XP_MINION=40,XP_CREEP=100,XP_TURRET=100,XP_SHARE=.1;
const XP_NEED=[150,180,220],ULT_LV=3,LV_HP=[0,.05,.1,.15],LV_DMG=[0,.02,.04,.08],LV_SPD=[-.04,0,.02,.04];
const HEROES={
 ragnar:{name:'Ragnar',role:'Fighter',sides:4,color:'#4cd964',hp:300,range:2,cd:1,dmg:20,type:'phys',cds:[10,12,45],skills:['Tusuk','Tebas','Imun']},
 kael:{name:'Kael',role:'Ranged',sides:3,color:'#ffd93d',hp:200,range:8,cd:.8,dmg:15,cds:[8,8,45],skills:['Triplets','Stunner','Rage']},
 nova:{name:'Nova',role:'Mage',sides:0,color:'#4da6ff',hp:250,range:8,cd:1,dmg:12,type:'magic',cds:[10,8,30],skills:['Pusaran','5 Orb','Super Orb']},
 balthor:{name:'Balthor',role:'Tank',sides:6,color:'#ff7043',hp:550,range:3,cd:1.2,dmg:16,cds:[10,12,40],skills:['Getaran','Dash','Gempa']},
 zed:{name:'Zed',role:'Assasin',sides:'r',color:'#b06cff',hp:265,range:3,cd:.9,dmg:22,type:'phys',cds:[7,12,35],skills:['Bayangan','Kabut','Kunci']},
 lumen:{name:'Lumen',role:'Support',sides:5,color:'#ff9ee5',hp:250,range:8,cd:1,dmg:5,type:'magic',cds:[10,12,34],skills:['Purnama','Pantul','Tim']},
 vesper:{name:'Vesper',role:'Mage/Support',sides:0,color:'#2ed8c3',hp:275,range:7,cd:1.1,dmg:14,type:'magic',cds:[12,14,40],skills:['Rantai','Kutukan','Penjara']},
 shin:{name:'Shin',role:'Assasin/Fighter',sides:'r',color:'#e0229e',hp:300,range:2.5,cd:1.35,dmg:35,type:'phys',cds:[7,10,36],skills:['Serbu','Kelopak','Tarian']},
 hirada:{name:'Hirada',role:'Ranged',sides:'v',color:'#8ccc3c',hp:210,range:10,cd:1.1,dmg:15,type:'phys',cds:[8,12,38],skills:['Tembus','Spore','Meteor']},
 osmium:{name:'Osmium',role:'Tank/Mage',sides:'h',color:'#5b5ff0',hp:525,range:5,cd:1,dmg:10,type:'magic',cds:[12,6,40],skills:['Kristal','Lontar','Tembok']}};
const SPELLS={teleport:'Teleport',healing:'Healing',inspire:'Inspire',petrify:'Petrify'};
