const cv=document.getElementById('c'),g=cv.getContext('2d',{alpha:false}),mm=document.getElementById('mm'),mg=mm.getContext('2d');
const ROT=-1,TILT=.74,CO=Math.cos(ROT),SI=Math.sin(ROT);let S=30,cam={x:6,y:0};
function resize(){const d=Math.min(devicePixelRatio||1,1.25);cv.width=innerWidth*d;cv.height=innerHeight*d;S=window.S0=Math.max(Math.min(cv.width,cv.height)/28,cv.width/48)}
const P=(x,y,z=0)=>{const dx=x-cam.x,dy=y-cam.y;return[cv.width/2+(dx*CO-dy*SI)*S,cv.height/2+((dx*SI+dy*CO)*TILT-z)*S]};
const unrot=(sx,sy)=>[sx*CO+sy/TILT*SI,-sx*SI+sy/TILT*CO];
const ease=p=>.5-Math.cos(Math.PI*Math.max(0,Math.min(1,p)))/2;
function path(c,pts){c.beginPath();for(const p of pts)c.lineTo(p[0],p[1]);c.closePath()}
function outline(sides,r,a){if(sides=='p')return outline(5,r,a+Math.PI);if(sides=='h')return outline(6,r,a+Math.PI/6);if(sides=='v'){const b=a+Math.PI;return[0,1,2].map(i=>[Math.cos(b+i*TAU/3)*r*1.25,Math.sin(b+i*TAU/3)*r*1.25])}if(sides=='r')return[[1.35,0],[0,.8],[-1.35,0],[0,-.8]].map(([x,y])=>[(x*Math.cos(a)-y*Math.sin(a))*r,(x*Math.sin(a)+y*Math.cos(a))*r]);
 const n=sides||22,o=sides==4?Math.PI/4:0;return Array.from({length:n},(_,i)=>[Math.cos(a+o+i/n*TAU)*r,Math.sin(a+o+i/n*TAU)*r])}
// prisma 2.5D: lapisan gelap ditumpuk lalu tutup atas berwarna
function prism(x,y,sides,r,a,h,color,z=0){const o=outline(sides,r,a);for(let i=0;i<=2;i++){path(g,o.map(([dx,dy])=>P(x+dx,y+dy,z+h*i/2)));g.fillStyle=color;g.fill();if(i<2){g.fillStyle='#000a';g.fill()}}g.strokeStyle='#fffb';g.lineWidth=S*.05;g.stroke()}
function ground(){const a=S*CO,b=S*SI*TILT,c=-S*SI,d=S*CO*TILT;g.setTransform(a,b,c,d,cv.width/2-a*cam.x-c*cam.y,cv.height/2-b*cam.x-d*cam.y)}
function ring(x,y,r,color,w=.1){g.beginPath();g.arc(x,y,r,0,TAU);g.strokeStyle=color;g.lineWidth=w;g.stroke()}
function drawMap(){const lane=[];for(let x=XMIN;x<=L-XMIN;x++)lane.push([x,-halfW(x)]);for(let x=L-XMIN;x>=XMIN;x--)lane.push([x,halfW(x)]);
 path(g,lane);g.shadowColor='#6f7cff';g.shadowBlur=0;g.fillStyle='#141722';g.fill();g.shadowBlur=0;g.strokeStyle='#3b4262';g.lineWidth=.3;g.stroke();
 g.save();g.clip();g.strokeStyle='#ffffff0a';g.lineWidth=.06;g.beginPath();for(let x=0;x<=L;x+=4){g.moveTo(x,-18);g.lineTo(x,18)}for(let y=-16;y<=16;y+=4){g.moveTo(0,y);g.lineTo(L,y)}g.stroke();
 g.fillStyle='#ffffff06';g.fillRect(0,-3,L,6);for(const t of[0,1]){g.fillStyle=t?'#ff5c5c18':'#4da6ff18';g.beginPath();g.arc(baseX(t),0,9,0,TAU);g.fill();g.beginPath();g.arc(spawnX(t),0,4,0,TAU);g.fill();ring(spawnX(t),0,3+Math.sin(G.time*3)*.3,'#8dffb088',.18)}
 for(const b of BUSH){g.fillStyle='#c8ccd824';g.fillRect(b.x,b.y,b.w,b.h);g.strokeStyle='#c8ccd855';g.lineWidth=.07;g.strokeRect(b.x,b.y,b.w,b.h)}
 ring(L/2,0,6,'#f5c54244',.12);ring(L/2,0,4+Math.sin(G.time*1.5)*.5,'#f5c54222');g.restore()}
function drawUnit(u){const c=u.ice>G.time?'#e8fdff':u.navy>G.time?'#4da6ff':u.color||(u.team?'#ff5c5c':'#4da6ff'),h=u.h;
 const gone=buff(u,'omni');ground();g.fillStyle=gone?'#0000':'#0007';g.beginPath();g.arc(u.x+.25,u.y+.3,u.r,0,TAU);g.fill();if(h&&!gone){g.shadowColor=u==G.me?'#4cd964':c;g.shadowBlur=0;ring(u.x,u.y,u.r+.35,g.shadowColor,.14);g.shadowBlur=0}
 g.setTransform(1,0,0,1,0,0);let top=1.1;
 if(u.order){const base=u.kind=='base',col=exposed(u)?c:'#59607c';prism(u.x,u.y,8,u.r*1.15,0,.5,'#2b3045');prism(u.x,u.y,base?6:4,u.r*.65,G.time*(base?.4:0),base?1.6:2.6,col,.5);
  top=base?3.6:4.6;g.shadowColor=c;g.shadowBlur=0;prism(u.x,u.y,4,.6,G.time*2,.5,'#fff',top-1+Math.sin(G.time*2)*.2);g.shadowBlur=0}
 else if(u.kind=='creep'){ground();ring(u.x,u.y,u.reach,c+'44',.08);g.setTransform(1,0,0,1,0,0);prism(u.x,u.y,5,u.r,G.time*.5,1,c);prism(u.x,u.y,3,u.r*.5,-G.time,.4,'#fff',1.3);top=2.4}
 else if(u.kind=='drone'){const z=1.3+Math.sin(G.time*8)*.12,co=Math.cos(u.face),si=Math.sin(u.face),
   box=(f,s0,l,w,h,fill)=>{path(g,[[l,w],[l,-w],[-l,-w],[-l,w]].map(([a,b])=>P(u.x+co*(a+f)-si*(b+s0),u.y+si*(a+f)+co*(b+s0),h)));g.fillStyle=fill;g.fill();g.strokeStyle='#dff4ffcc';g.lineWidth=S*.04;g.stroke()};
  for(const q of[-.48,.48])box(-.08,q,.34,.11,z,'#24324f');
  box(0,0,.62,.3,z,'#1d4fb8');box(0,0,.58,.26,z+.18,'#4d8dff');box(.42,0,.09,.18,z+.22,u.team?'#ff5c5c':'#eaf7ff');box(-.18,0,.22,.07,z+.22,'#bfe4ff');top=z+1}
 else if(u.kind=='minion'){prism(u.x,u.y,0,u.r,0,.4+Math.abs(Math.sin(G.time*6+u.y))*.1,c);top=.9;if(empowered(u)){ground();g.beginPath();g.arc(u.x,u.y,u.r+.25,0,TAU);g.fillStyle='#ffd93d33';g.fill();ring(u.x,u.y,u.r+.25,'#ffd93dcc',.1);g.setTransform(1,0,0,1,0,0)}}
 else if(gone)top=3.6;
 else{const z=u.hover>G.time?.7+Math.sin(G.time*6)*.15:u.air>0?Math.sin(u.air/.8*Math.PI)*1.6:Math.sin(G.time*4+u.y)*.07+.07;g.globalAlpha=untouchable(u)?.3:inBush(u)?.55:1;
  if(u.key=='ragnar'||u.key=='balthor'||u.key=='anahilta'){const a=u.face+1-(u.swing>0?ease(1-u.swing/.2)*2:0),big=u.key=='balthor',ex=u.x+Math.cos(a)*1.7,ey=u.y+Math.sin(a)*1.7;
   g.strokeStyle='#cfd3e6';g.lineWidth=S*.18;path(g,[P(u.x,u.y,z+.5),P(ex,ey,z+.5)]);g.stroke();prism(ex,ey,u.key=='anahilta'?'r':big?6:0,big?.6:.35,a,.4,h.color,z+.3)}
  g.shadowColor=h.color;g.shadowBlur=0;const lp=u.lift>G.time&&u.stun>0?Math.sin((1-(u.lift-G.time))*Math.PI):0,lz=z+lp*2;
  if(u.key=='razon'){const a=u.face+1-(u.swing>0?ease(1-u.swing/.2)*2:0),ex=u.x+Math.cos(a)*2,ey=u.y+Math.sin(a)*2;g.lineCap='round';for(const[c2,w2]of[['#4d8dff88',.32],['#e8f6ff',.1]]){g.strokeStyle=c2;g.lineWidth=S*w2;path(g,[P(u.x+Math.cos(a)*.7,u.y+Math.sin(a)*.7,lz+.6),P(ex,ey,lz+.6)]);g.stroke()}}
  prism(u.x,u.y,h.sides,u.r*(1+lp*.35),u.face,.8,h.color,lz);g.shadowBlur=0;g.globalAlpha=1;top=2+z}
 const[x,y]=P(u.x,u.y,top),w=S*(u.order?3.6:h?2.2:u.kind=='creep'?2:.9),bh=S*(h||u.order?.24:.12),sh=u.shields.reduce((s,e)=>s+e.v,0);
 g.fillStyle='#000c';g.fillRect(x-w/2-1,y-1,w+2,bh+2);g.fillStyle=u.chill>G.time?'#9fe8ff':u==G.me?'#4cd964':c;const tot=Math.max(u.max,u.hp+sh),hpw=w*Math.max(0,u.hp)/tot;g.fillRect(x-w/2,y,hpw,bh);
 if(sh>0){g.fillStyle='#cfd3de';g.fillRect(x-w/2+hpw,y,w*sh/tot,bh)}
 const step=u.order?100:50;if(u.h||u.order)for(let v=step;v<u.max;v+=step){const big=v%(step*4)==0;g.fillStyle='#000';g.fillRect(x-w/2+w*v/tot,y,big?2.5:1,big?bh:bh*.65)}
 if(h){g.fillStyle='#000d';g.beginPath();g.arc(x-w/2-S*.35,y+bh/2,S*.38,0,TAU);g.fill();const bx=x-w/2-S*.35,by=y+bh/2,part=u.lvl>=MAX_LV?1:u.xp/XP_NEED[u.lvl-1];g.lineWidth=S*.11;for(const[to,col]of[[1,'#ffffff2e'],[part,u.team?'#ffb0b0':'#fff']]){g.beginPath();g.arc(bx,by,S*.4,-Math.PI/2,-Math.PI/2+TAU*to);g.strokeStyle=col;g.stroke()}g.fillStyle='#f5c542';g.textAlign='center';g.font=`800 ${S*.48}px Outfit,sans-serif`;g.fillText(u.lvl,x-w/2-S*.35,y+bh/2+S*.17)}
 g.textAlign='center';if(h){g.fillStyle='#fff';g.font=`600 ${S*.55}px Outfit,sans-serif`;g.fillText(u==G.me?h.name+' (kamu)':h.name,x,y-S*.25)}
 if(u.key=='chevron'||u.key=='sphinx'){const cv=u.key=='chevron',N=cv?8:4,n=cv?(u.dark>G.time?8:u.en||0):(u.we||0);for(let i=0;i<N;i++){g.fillStyle=i<n?(cv?'#b44cff':'#f3e27a'):'#ffffff22';g.fillRect(x-w/2+i*w/N+1,y+bh+3,w/N-2,S*.14)}}
 if(u.key=='shin')for(let i=0,n=stacks(u);i<7;i++){g.fillStyle=i<n?'#ff4fc0':'#ffffff22';g.fillRect(x-w/2+i*w/7+1,y+bh+3,w/7-2,S*.14)}
 if(locked(u)){g.fillStyle='#ff6b5c';g.fillText('TERKUNCI',x,y-S*1.7)}
 if(u.key=='enka'&&u==G.me){g.fillStyle='#ffd978';g.fillText((u.ammo??30)+'/30',x,y-S*.9)}
 if(u.key=='mordax'&&u==G.me){g.fillStyle='#9dff9a';g.fillText('Energi '+Math.floor((u.energy||0)/4)+'%',x,y-S*.9)}
 if(u.mark>G.time){g.fillStyle='#ff6b5c';g.fillText('SOUL',x,y-S*1.3)}
 if(buff(u,'invul')){g.fillStyle='#ff9ee0';g.fillText('KEBAL',x,y-S*.9)}
 if(u.key=='anahilta')for(let i=0,n=u.finisher?4:u.blades>0?u.blades:u.axe||0;i<4;i++){g.fillStyle=i<n?(u.blades>0||u.finisher?'#ffd166':'#ff6b7a'):'#ffffff22';g.fillRect(x-w/2+i*w/4+1,y+bh+3,w/4-2,S*.14)}
 if(u.stun>0)for(let i=0;i<3;i++){g.fillStyle='#ffe66d';g.fillRect(x+Math.cos(G.time*7+i*2.1)*S*.7,y+S*.6+Math.sin(G.time*7+i*2.1)*S*.2,S*.18,S*.18)}}
function drawFx(f){const k=Math.max(0,f.t/f.dur),p=ease(1-k);g.globalAlpha=Math.min(1,k*1.6);
 if(f.type=='hex'){const t=Math.max(0,Math.min(1,1-f.t/f.dur));g.setTransform(1,0,0,1,0,0);g.globalAlpha=1-t;path(g,Array.from({length:6},(_,i)=>P(f.x+Math.cos(i*TAU/6)*f.r*ease(t),f.y+Math.sin(i*TAU/6)*f.r*ease(t))));g.strokeStyle='#9dff9a';g.lineWidth=S*.3*(1-t);g.stroke();g.fillStyle='#2ee64d22';g.fill();g.globalAlpha=1;return}
 if(f.type=='lob'){const t=Math.max(0,Math.min(1,1-f.t/f.dur));g.setTransform(1,0,0,1,0,0);const[x,y]=P(f.x+((f.follow?.x??f.tx)-f.x)*t,f.y+((f.follow?.y??f.ty)-f.y)*t,.6+Math.sin(t*Math.PI)*f.h);g.globalAlpha=1;g.fillStyle=f.color;g.strokeStyle='#fff';g.lineWidth=S*.08;g.beginPath();g.arc(x,y,S*.45,0,TAU);g.fill();g.stroke();return}
 if(f.type=='astar'||f.type=='arise'||f.type=='amark')return auraFx(f);
  if(f.type[0]=='g'&&(f.type=='gsweep'||f.type=='grect'||f.type=='gburst'||f.type=='gstorm'))return galeFx(f);
  if(f.type=='cvfly')return cvShape(f.kind,f.x,f.y,f.ang,.5*f.k,f.k);
  if(f.type=='rline'){const d=6*Math.min(1,(f.dur-f.t)/.28),c=Math.cos(f.ang),sn=Math.sin(f.ang),tip=Math.min(1,d),at=(x,w)=>P(f.x+c*x-sn*w,f.y+sn*x+c*w,0);
   g.setTransform(1,0,0,1,0,0);g.globalAlpha=Math.min(1,f.t/.15);
   // garis laser berujung lancip, tebal tetap
   for(const[col,h]of[['#4d8dff66',.38],['#4d8dffee',.22],['#eaf7ff',.08]]){path(g,[at(0,h),at(d-tip,h),at(d,0),at(d-tip,-h),at(0,-h)]);g.fillStyle=col;g.fill()}return}
  if(f.type=='rsky'||f.type=='rmark'){const k=f.t/f.dur;if(f.type=='rmark'){ground();ring(f.x,f.y,1,'#8fd0ff',.1);ring(f.x,f.y,k,'#4d8dffaa',.08);return}
   g.setTransform(1,0,0,1,0,0);const d=6*Math.min(1,(1-k)*1.7),from=f.type=='rsky'?P(f.x,f.y,9):P(f.x,f.y,0),to=f.type=='rsky'?P(f.x,f.y,0):P(f.x+Math.cos(f.ang)*d,f.y+Math.sin(f.ang)*d,0);
   for(const[c2,w2]of[['#4d8dff99',.6],['#eaf7ff',.18]]){g.strokeStyle=c2;g.lineWidth=S*w2*(.3+k);path(g,[from,to]);g.stroke()}return}
  if(f.type=='laser'){const t=1-f.t/f.dur,d=16*Math.min(1,t*2.5);g.setTransform(1,0,0,1,0,0);
  for(let i=13;i>=0;i--){const q=d-i*1.1;if(q<0)continue;const[x,y]=P(f.x+Math.cos(f.ang)*q,f.y+Math.sin(f.ang)*q,1);for(const[w,col]of[[2.5,'#ffb020'],[1.25,'#fff3c4']]){g.globalAlpha=(1-t)*(1-i/15);g.fillStyle=col;g.beginPath();g.arc(x,y,S*w*(1-i*.06),0,TAU);g.fill()}}g.globalAlpha=1;return}
 if(f.type=='frost'||f.type=='orb'||f.type=='husk'||f.type=='shock'){const t=Math.max(0,Math.min(1,1-f.t/f.dur));g.setTransform(1,0,0,1,0,0);g.strokeStyle=f.color=='#ffd978'?f.color:'#e8fdff';g.lineWidth=S*.05;
  const circle=(r,z)=>Array.from({length:24},(_,i)=>P(f.x+Math.cos(i*TAU/24)*r,f.y+Math.sin(i*TAU/24)*r,z));
  if(f.type=='shock'){g.globalAlpha=1-t;for(const k of[1,.65]){path(g,circle(f.r*ease(t)*k,0));g.lineWidth=S*.3*(1-t);g.stroke()}}
  else if(f.type=='orb'||f.type=='husk'){const R=3,sunk=f.type=='husk',z=sunk?R*(1-t*1.2):R+14*(1-t*t);g.globalAlpha=sunk?.85*(1-t):.75;for(const v of[-.8,-.4,0,.4,.8]){path(g,circle(R*Math.sqrt(1-v*v),Math.max(0,z+R*v)));g.fillStyle='#9fe8ff22';g.fill();g.stroke()}
   for(let i=0;i<6;i++){const q=i*TAU/6+t*3;g.beginPath();for(let j=0;j<=8;j++){const v=j/4-1,c=R*Math.sqrt(1-v*v);g.lineTo(...P(f.x+Math.cos(q)*c,f.y+Math.sin(q)*c,Math.max(0,z+R*v)))}g.stroke()}}
  else{const grow=Math.min(1,t*3),W=TAU/12,at=(q,d,z)=>P(f.x+Math.cos(q)*d,f.y+Math.sin(q)*d,z);g.globalAlpha=Math.min(1,(1-t)*2.5);
   path(g,[at(0,0),...Array.from({length:9},(_,i)=>at(f.ang-W+i*W/4,f.r*grow))]);g.fillStyle='#9fe8ff33';g.fill();
   for(let i=1;i<=28;i++){const d=f.r*Math.sqrt(i/28),q=f.ang+((i*.618)%1-.5)*1.8*W;if(d>f.r*grow)break;const x=f.x+Math.cos(q)*d,y=f.y+Math.sin(q)*d,h=.6+(i%4)*.35;path(g,[P(x-.3,y),P(x,y,h),P(x+.3,y)]);g.fillStyle=i%2?'#bff4ff':'#7fd8f5';g.fill();g.stroke()}}
  g.globalAlpha=1;return}
 if(f.type=='petal'){ground();g.translate(f.x,f.y);g.rotate(f.ang);g.fillStyle=f.color;const d=.8+p*(f.r-1.4);g.beginPath();g.moveTo(d-.9,0);g.quadraticCurveTo(d,-.8,d+.9,0);g.quadraticCurveTo(d,.8,d-.9,0);g.fill();ring(0,0,f.r,'#ff4fc055',.08);return}
 if(f.type=='num'){g.setTransform(1,0,0,1,0,0);const[x,y]=P(f.x,f.y,2+p*1.6);g.fillStyle=f.color;g.textAlign='center';g.font=`800 ${S*.7}px Outfit,sans-serif`;g.fillText(f.text,x,y);return}
 if(f.type=='spawn'||f.type=='burst'){g.setTransform(1,0,0,1,0,0);const[x,y]=P(f.x,f.y);g.fillStyle=f.color;
  if(f.type=='spawn'){g.globalAlpha=k*.6;g.fillRect(x-S*k,y-S*9,S*2*k,S*9);ground();g.globalAlpha=k;ring(f.x,f.y,.5+p*3,f.color,.25);ring(f.x,f.y,3*k,'#fff')}
  else for(let i=0;i<14;i++){const a=i*2.4,d=p*(1.5+i%4*.6),[px,py]=P(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,Math.sin(p*Math.PI)*(1+i%3*.6));g.fillRect(px,py,S*.25*k+2,S*.25*k+2)}return}
 ground();g.translate(f.x,f.y);g.rotate(f.ang||0);g.strokeStyle=g.fillStyle=f.color;g.shadowColor=f.color;g.shadowBlur=0;g.lineWidth=.2;g.beginPath();
 if(f.type=='ring'){g.arc(0,0,f.r*(.25+.75*p),0,TAU);g.stroke();g.globalAlpha=k*.15;g.fill()}
 else if(f.type=='dot'){g.globalAlpha=k*.4;g.arc(0,0,f.r*k,0,TAU);g.fill()}
 else if(f.type=='cone'){g.moveTo(0,0);g.arc(0,0,f.r*ease(p*3),-(f.w||TAU/16),f.w||TAU/16);g.closePath();g.lineWidth=.08;g.stroke();g.globalAlpha=k*.3;g.fill()}
 else if(f.type=='warn'){if(f.follow)g.translate(f.follow.x-f.x,f.follow.y-f.y);g.globalAlpha=.9;g.lineWidth=.1;g.arc(0,0,f.r,0,TAU);g.stroke();g.beginPath();g.arc(0,0,f.r*Math.max(0,Math.min(1,1-f.t/f.dur)),0,TAU);g.globalAlpha=.2;g.fill()}
 else if(f.type=='beam'){g.lineWidth=.1;g.globalAlpha=.9;g.rect(0,-2.5,16,5);g.stroke();g.globalAlpha=.25;g.fillRect(0,-2.5,16*Math.max(0,Math.min(1,1-f.t/f.dur)),5)}
 else if(f.type=='trail'){g.lineWidth=.09;for(const s of[-.7,0,.7]){g.moveTo(-1.1+Math.abs(s)*.4,s*f.r);g.lineTo(0,s*f.r)}g.stroke()}
 else if(f.type=='cut'){const e=-f.r+2*f.r*ease(Math.min(1,p*2.5)),m=(e-f.r)/2;for(const[w,c]of[[.42,f.color],[.12,'#fff']]){g.fillStyle=c;g.beginPath();g.moveTo(-f.r,0);g.lineTo(m,-w*k);g.lineTo(e,0);g.lineTo(m,w*k);g.fill()}}
 else if(f.type=='slash'){g.lineWidth=.8*k;g.arc(0,0,f.r,-1.4,-1.4+2.8*ease(p*1.8));g.stroke()}
 else if(f.type=='stab'){g.moveTo(0,-.4);g.lineTo(f.r*ease(p*2),0);g.lineTo(0,.4);g.fill()}
 else if(f.type=='whip'){for(let i=0;i<=16;i++){const q=i/16;g.lineTo(q*f.r*1.2,Math.sin(q*7+p*9)*q*k*1.3)}g.stroke()}
 else{for(let i=0;i<10;i++){g.moveTo(0,0);for(let j=1;j<5;j++){const a=i*.63+(j%2)*.2;g.lineTo(Math.cos(a)*f.r*j/4*ease(p*3),Math.sin(a)*f.r*j/4*ease(p*3))}}g.stroke()}
 g.shadowBlur=0}
function render(){const me=G.me||{x:30,y:0};const far=G.aim&&G.aim.i<3&&SHAPE[me.key][G.aim.i][1]>=12;G.zm=(G.zm||0)+((far?(me.key=='razon'?.35:1):0)-(G.zm||0))*.1;if(window.S0)S=S0*(1-.12*Math.sin(G.zm*Math.PI/2));
 if(!me.dead)G.pan=null;cam.x+=(me.x+(G.pan?.x||0)-cam.x)*.12;cam.y+=(me.y*.6+(G.pan?.y||0)-cam.y)*.12;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#050608';g.fillRect(0,0,cv.width,cv.height);
 if(G.shake>0){G.shake-=.016;cam.x+=(Math.random()-.5)*.3}
 ground();drawMap();for(const w of WALLS)prismWall(w);ground();
 for(const u of G.units)if(u.order&&!u.dead&&exposed(u)){const d=G.me?dist(u,G.me):99,danger=u.team&&d<TURRET_R+4,col=u.team?'255,92,92':'77,166,255';
  ground();g.fillStyle=`rgba(${col},${danger?.1+.05*Math.sin(G.time*8):.04})`;g.beginPath();g.arc(u.x,u.y,TURRET_R,0,TAU);g.fill();g.setLineDash([.7,.5]);g.lineDashOffset=-G.time*2;ring(u.x,u.y,TURRET_R,`rgba(${col},${danger?.9:.4})`,.14);g.setLineDash([]);
  const t=u.aim;if(t&&!t.dead&&dist(u,t)<=TURRET_R+1){g.setTransform(1,0,0,1,0,0);g.strokeStyle=`rgb(${col})`;g.lineWidth=S*(t==G.me?.14:.05);path(g,[P(u.x,u.y,3.5),P(t.x,t.y,.6)]);g.stroke();ground();ring(t.x,t.y,t.r+.7+Math.sin(G.time*10)*.15,`rgb(${col})`,.12)}}
 const m=G.me;if(m&&!m.dead){ground();g.setLineDash([.4,.6]);ring(m.x,m.y,buff(m,'rage')?10:m.h.range,'#ffffff30',.08);g.setLineDash([]);
  const t=enemies(m,12).find(o=>o.h);if(t){ground();for(let i=0;i<4;i++){g.beginPath();g.arc(t.x,t.y,1.5+Math.sin(G.time*5)*.12,G.time*2+i*1.57,G.time*2+i*1.57+.7);g.strokeStyle='#f5c542';g.lineWidth=.18;g.stroke()}}}
 drawAim();
 for(const z of G.zones){if(z.curse){drawCurse(z);continue}if(z.whirl){ground();ring(z.x,z.y,5,'#19e68caa',.12);for(let i=0;i<6;i++){const q=G.time*5*z.src.dir+i*TAU/6;g.beginPath();g.arc(z.x,z.y,1.5+i*.55,q,q+1.4);g.strokeStyle='#7dffc866';g.lineWidth=.14;g.stroke()}continue}if(z.mine||z.meteor){drawVine(z);continue}ground();g.fillStyle=z.color+'33';g.beginPath();g.arc(z.x,z.y,z.r,0,TAU);g.fill();ring(z.x,z.y,z.r,z.color,.15);if(!z.cage)for(let i=0;i<7;i++){const a=G.time*5+i*.9;ring(z.x+Math.cos(a)*z.r*i/8,z.y+Math.sin(a)*z.r*i/8,.18,'#cfe6ff')}}
 g.setTransform(1,0,0,1,0,0);G.fx.forEach(f=>f.type=='rline'&&drawFx(f));g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);for(const u of G.units.filter(u=>!u.dead&&!(me.blind>G.time&&u.team!=me.team&&dist(me,u)>5)&&seen(u)&&!(G.me&&hidden(u,G.me.team))).sort((a,b)=>P(a.x,a.y)[1]-P(b.x,b.y)[1]))drawUnit(u);
 for(const u of G.units)if(u.key=='ectis'&&!u.dead&&!(G.me&&hidden(u,G.me.team))){rope(u);if(u.tether?.t>G.time&&!u.tether.m.dead)chain(u,u.tether.m)}
 G.chains=G.chains.filter(c=>(c.t-=.016)>0);for(const c of G.chains)chain(c.a,c.b);
 for(const w of G.stones)drawWall(w);
 for(const u of G.units)if(!u.dead&&u.channel>G.time){g.setTransform(1,0,0,1,0,0);for(let i=0;i<5;i++){const q=G.time*4+i*1.26;prism(u.x+Math.cos(q)*1.1,u.y+Math.sin(q)*1.1,6,.4,q,.5,'#6d78e8',3+Math.sin(q*2)*.3)}}
 for(const z of G.zones)if(z.cage){g.setTransform(1,0,0,1,0,0);const p=h=>Array.from({length:8},(_,i)=>P(z.x+Math.cos(i*TAU/8)*z.r,z.y+Math.sin(i*TAU/8)*z.r,h)),lo=p(0),hi=p(1.6);g.strokeStyle=z.color;g.lineWidth=S*.1;path(g,lo);g.stroke();path(g,hi);g.stroke();for(let i=0;i<8;i++){path(g,[lo[i],hi[i]]);g.stroke()}g.fillStyle=z.color+'22';for(let i=0;i<8;i++){path(g,[lo[i],lo[(i+1)%8],hi[(i+1)%8],hi[i]]);g.fill()}}
 g.setTransform(1,0,0,1,0,0);for(const u of G.units)if(!u.dead&&u.key=='mordax'&&seen(u))mordaxFx(u);
 for(const u of G.units)if(!u.dead&&(u.ice>G.time||u.chill>G.time)&&seen(u))iceMark(u);
 for(const s of G.shots){if(s.src.key=='chevron'){cvShape('star',s.x,s.y,0,s.big?.8*s.big:.38);continue}if(s.src.key=='shin'){ground();g.translate(s.x,s.y);g.rotate(s.ang||0);g.fillStyle=s.color;g.beginPath();g.moveTo(-1.1,0);g.quadraticCurveTo(0,-.5,.8,0);g.quadraticCurveTo(0,.5,-1.1,0);g.fill();g.setTransform(1,0,0,1,0,0);continue}g.shadowColor=s.color;g.shadowBlur=0;for(let i=1;i>=0;i--){g.globalAlpha=1-i*.25;prism(s.x-Math.cos(s.ang||0)*i*.35,s.y-Math.sin(s.ang||0)*i*.35,s.src.key=='kael'||s.src.key=='hirada'?3:s.src.key=='osmium'?6:0,s.r*(1.2-i*.2),s.ang||0,.1,s.color,.8)}g.globalAlpha=1;g.shadowBlur=0}
 auraLinks();darkAura();G.fx.forEach(f=>f.type!='rline'&&drawFx(f));auraFog(me);g.globalAlpha=1;g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);
 if(!(frame++%6))minimap()}
function prismWall(w){g.setTransform(1,0,0,1,0,0);const cx=w.x+w.w/2,cy=w.y+w.h/2,mx=cx<L/2?1:-1,my=cy<0?1:-1,o=[[-.5,-.2],[-.2,-.5],[.35,-.42],[.5,.08],[.18,.5],[-.4,.38]];
 for(let i=0;i<=2;i++){path(g,o.map(([a,b])=>P(cx+a*mx*w.w,cy+b*my*w.h,.4*i)));g.fillStyle='#4a5274';g.fill();if(i<2){g.fillStyle='#000a';g.fill()}}
 g.strokeStyle='#fffb';g.lineWidth=S*.05;g.stroke()}
function minimap(){const k=2.35,M=(x,y)=>[130+((x-L/2)*CO-y*SI)*k,170+((x-L/2)*SI+y*CO)*k];mg.clearRect(0,0,260,340);
 const lane=[];for(let x=XMIN;x<=L-XMIN;x+=2)lane.push(M(x,-halfW(x)));for(let x=L-XMIN;x>=XMIN;x-=2)lane.push(M(x,halfW(x)));path(mg,lane);mg.fillStyle='#262b3d';mg.fill();
 for(const u of G.units){if(u.dead||G.me&&hidden(u,G.me.team))continue;const[x,y]=M(u.x,u.y),r=u.order?7:u.h?6:2.5;mg.fillStyle=u==G.me?'#4cd964':u.color?u.color:u.team?'#ff5c5c':'#4da6ff';if(u.order)mg.fillRect(x-r,y-r,r*2,r*2);else{mg.beginPath();mg.arc(x,y,r,0,TAU);mg.fill()}
  if(u==G.me){mg.strokeStyle='#fff';mg.lineWidth=2;mg.beginPath();mg.arc(x,y,9+Math.sin(G.time*5)*2,0,TAU);mg.stroke()}}}

let frame=0;
const seen=u=>{const[x,y]=P(u.x,u.y),m=S*9;return x>-m&&y>-m&&x<cv.width+m&&y<cv.height+m};
// jangkauan tiap skill untuk indikator bidik (0 = efek ke diri sendiri)
const AIM={sphinx:[6,10,10],chevron:[4,7,7],aurelia:[7,7.5,7],razon:[6,12,5],ragnar:[5,4,0],kael:[8,10,0],nova:[8,6,30],balthor:[4,5,8],zed:[5,5,4],lumen:[6,6,6],vesper:[7,7,6],shin:[7,5.5,6],hirada:[12,3,12],osmium:[3.5,6.5,10],anahilta:[0,4,7],ectis:[6,5,5],avenn:[5,4.5,6],intania:[8,7,12],enka:[6.75,1.5,16],mordax:[2.5,3,7]};
// indikator per skill, ukurannya sama dengan hitbox: C kerucut, L garis, F 3 garis, A lingkaran diri, G area jatuh, T target
const PI=Math.PI,SHAPE={sphinx:[['C',6],['R',10],['G',10,3]],chevron:[['L',4,.5],['L',7,.5],['T',7]],aurelia:[['L',7,.5],['G',7.5,3],['A',7]],razon:[['L',6,.7],['T',12],['T',5]],ragnar:[['T',5],['C',4,PI/2],['A',1.5]],kael:[['F',8,.18,.45],['T',10],['A',10]],nova:[['G',8,2],['T',6],['T',14]],
 balthor:[['A',4],['L',5,1],['A',8]],zed:[['L',5,1],['T',5],['T',4]],lumen:[['A',6],['T',6],['A',1.5]],vesper:[['L',7,.5],['G',7,2],['G',6,3]],
 shin:[['L',7,1],['F',5.5,.24,.4],['A',6]],hirada:[['L',12,.5],['B',3,2.5],['G',12,4]],osmium:[['A',3.5],['L',6.5,.55],['W',10]],
 anahilta:[['A',1.5],['T',4],['T',7]],ectis:[['T',6],['L',5,.8],['A',5]],mordax:[['C',2.5,Math.PI/3],['H',3],['H',7]],enka:[['T',6.75],['A',1.5],['L',16,2.5]],avenn:[['C',5,TAU/16],['L',4.5,1],['T',6]],intania:[['C',8,TAU/12,6],['G',7,1],['G',12,6]]};
function drawAim(){const a=G.aim,u=G.me;if(!a||!u||u.dead)return;let[type,n,m,w]=a.i==3?(u.spell=='teleport'?['L',6,.5]:['A',u.spell=='petrify'?4:1.5]):SHAPE[u.key][a.i];
 if(u.key=='sphinx'&&u.gale>G.time&&u.boost[a.i]){if(a.i==0)n=8;if(a.i==2)m=3.5}
 ground();g.fillStyle='#4da6ff30';g.strokeStyle='#cfe4ff';g.lineWidth=.09;
 const shape=()=>{g.fill();g.stroke()},circ=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);shape()};
 const line=(ang,len,hw)=>{g.save();g.translate(u.x,u.y);g.rotate(ang);g.beginPath();g.rect(0,-hw,len,hw*2);shape();g.restore()};
 const d=Math.min(a.d,n),x=u.x+Math.cos(a.ang)*d,y=u.y+Math.sin(a.ang)*d;
 if(type=='H'){g.beginPath();for(let i=0;i<6;i++)g.lineTo(u.x+Math.cos(i*TAU/6)*n,u.y+Math.sin(i*TAU/6)*n);g.closePath();shape()}
 else if(type=='A')circ(u.x,u.y,n);
 else if(type=='L')line(a.ang,n,m);else if(type=='C'){g.beginPath();g.moveTo(u.x,u.y);g.arc(u.x,u.y,n,a.ang-Math.PI/6,a.ang+Math.PI/6);g.closePath();shape()}else if(type=='R'){g.save();g.translate(x,y);g.rotate(a.ang);g.beginPath();g.rect(-1,-3.5,2,7);shape();g.restore();g.setLineDash([.3,.3]);g.beginPath();g.arc(u.x,u.y,n,0,TAU);g.stroke();g.setLineDash([])}
 else if(type=='F')for(const q of[-m,0,m])line(a.ang+q,n,w);
 else if(type=='B'){line(a.ang+PI,n,.3);circ(u.x,u.y,m)}
 else if(type=='C'){for(const r of[n,w]){if(!r)continue;g.beginPath();g.moveTo(u.x,u.y);g.arc(u.x,u.y,r,a.ang-m,a.ang+m);g.closePath();shape()}}
 else{ring(u.x,u.y,n,'#8fc4ff66',.08);g.strokeStyle='#cfe4ff';g.lineWidth=.09;
  if(type=='G')circ(x,y,m);
  else if(type=='T'){line(a.ang,d,.08);circ(x,y,.9)}
  else{g.lineWidth=1.1;g.strokeStyle='#8f9bff99';g.beginPath();for(let i=0;i<11;i++){const s=(i-5)*.6,b=n-.11*s*s;g.lineTo(u.x+Math.cos(a.ang)*b-Math.sin(a.ang)*s,u.y+Math.sin(a.ang)*b+Math.cos(a.ang)*s)}g.stroke()}}}
function mordaxFx(u){g.setTransform(1,0,0,1,0,0);const hex=(x,y,R,from=0,n=6,z=0)=>Array.from({length:n+1},(_,i)=>P(x+Math.cos(from+i*TAU/6)*R,y+Math.sin(from+i*TAU/6)*R,z));
 const line=(pts,col,w)=>{g.strokeStyle=col;g.lineWidth=S*w;g.beginPath();for(const p of pts)g.lineTo(...p);g.stroke()};
 if(u.guard>G.time){ // sisi depan segi enam penuh + setengah sisi kiri dan kanan
  const at=z=>[[.433,-.75],[.866,-.5],[.866,.5],[.433,.75]].map(([x,y])=>P(u.x+(x*Math.cos(u.gang)-y*Math.sin(u.gang))*2.67,u.y+(x*Math.sin(u.gang)+y*Math.cos(u.gang))*2.67,z)),lo=at(0),hi=at(1.4);
  for(let i=0;i<3;i++){path(g,[lo[i],lo[i+1],hi[i+1],hi[i]]);g.fillStyle='#9dff9a30';g.fill();g.strokeStyle='#9dff9a';g.lineWidth=S*.08;g.stroke()}}
 const fill=(pts,col)=>{path(g,pts);g.fillStyle=col;g.fill()};
 if(u.hex>G.time){ // bayangan berlapis yang ikut Mordax, plus gelombang arus tipis
  for(const R of[3,2.3,1.6])fill(hex(u.x,u.y,R),'#2ee64d1c');line(hex(u.x,u.y,3),'#2ee64d88',.06);
  for(const k of[0,.5]){const q=(G.time*.9+k)%1;line(hex(u.x,u.y,1+q*2),'#9dff9a'+Math.round((1-q)*90+16).toString(16),.05)}}
 if(u.force){const{x,y,t}=u.force,left=Math.max(0,(t-G.time)/2.5);fill(hex(x,y,7),'#2ee64d18');for(const k of[0,.33,.66])line(hex(x,y,7*((left+k)%1)),'#9dff9aaa',.1);line(hex(x,y,7),'#2ee64d',.14)}}
// kristal es di unit yang beku (besar) atau Freezing (kecil)
function iceMark(u){const hard=u.ice>G.time,n=hard?7:3;g.setTransform(1,0,0,1,0,0);g.fillStyle='#bff4ffcc';g.strokeStyle='#fff';g.lineWidth=S*.04;
 for(let i=0;i<n;i++){const q=i*TAU/n+(hard?0:G.time*3),x=u.x+Math.cos(q)*(u.r+.25),y=u.y+Math.sin(q)*(u.r+.25),z=hard?0:.6,h=hard?1.1+(i%3)*.4:.4;path(g,[P(x-.18,y,z),P(x,y,z+h),P(x+.18,y,z),P(x,y,z-(hard?0:.25))]);g.fill();g.stroke()}}
// segel kutukan: dua segitiga berlawanan putar, denyut, dan duri yang naik dari tanah
function drawCurse(z){ground();g.fillStyle='#2ed8c322';g.beginPath();g.arc(z.x,z.y,z.r,0,TAU);g.fill();ring(z.x,z.y,z.r,'#2ed8c3',.16);
 const beat=G.time*2%1;ring(z.x,z.y,z.r*(1-beat),`rgba(46,216,195,${beat})`,.12);
 for(const d of[1,-1]){path(g,[0,1,2].map(i=>{const a=G.time*d+i*TAU/3+(d<0?Math.PI:0);return[z.x+Math.cos(a)*z.r*.85,z.y+Math.sin(a)*z.r*.85]}));g.strokeStyle='#8ffff0';g.lineWidth=.08;g.stroke()}
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#2ed8c3';for(let i=0;i<8;i++){const a=i*2.4,q=z.r*(.3+i%3*.25),x=z.x+Math.cos(a)*q,y=z.y+Math.sin(a)*q,h=Math.abs(Math.sin(G.time*4+i))*1.1;path(g,[P(x-.14,y),P(x,y,h),P(x+.14,y)]);g.fill()}}
// ranjau spore berkelopak dan hujan vine berduri
function drawVine(z){ground();if(z.mine){g.globalAlpha=z.team?.45:1;ring(z.x,z.y,z.r,'#8ccc3c66',.08);g.fillStyle='#8ccc3c';for(let i=0;i<6;i++){const a=i*TAU/6+G.time;g.beginPath();g.arc(z.x+Math.cos(a)*.45,z.y+Math.sin(a)*.45,.28+Math.sin(G.time*4)*.04,0,TAU);g.fill()}g.globalAlpha=1;return}
 g.fillStyle='#8ccc3c22';g.beginPath();g.arc(z.x,z.y,z.r,0,TAU);g.fill();ring(z.x,z.y,z.r,'#8ccc3c',.16);g.setTransform(1,0,0,1,0,0);g.strokeStyle='#b4f066';g.lineWidth=S*.12;
 for(let i=0;i<14;i++){const a=i*2.4,q=z.r*Math.sqrt((i+.5)/14),x=z.x+Math.cos(a)*q,y=z.y+Math.sin(a)*q,h=(1-(G.time*2+i*.37)%1)*5;path(g,[P(x,y,h),P(x,y,h+1.2)]);g.stroke()}}
// tembok geometris: rangka garis 3D dengan bidang transparan
function drawWall(w){g.setTransform(1,0,0,1,0,0);const pts=w.pts.filter((_,i)=>i%2==0),rise=2,lo=pts.map(p=>P(p.x,p.y)),mid=pts.map(p=>P(p.x,p.y,rise/2)),hi=pts.map(p=>P(p.x,p.y,rise)),line=list=>{g.beginPath();for(const q of list)g.lineTo(...q);g.stroke()};
 g.fillStyle='#5b5ff033';for(let i=0;i<pts.length-1;i++){path(g,[lo[i],lo[i+1],hi[i+1],hi[i]]);g.fill()}
 g.strokeStyle='#8f9bff';g.lineWidth=S*.05;line(mid);for(let i=0;i<pts.length-1;i++){line([lo[i],hi[i+1]]);line([hi[i],lo[i+1]])}
 g.strokeStyle='#c3caff';g.lineWidth=S*.11;line(lo);line(hi);for(let i=0;i<pts.length;i++)line([lo[i],hi[i]])}
// rantai: mata rantai selang-seling; jangkar dengan fisika tali sederhana
function links(pts){g.setTransform(1,0,0,1,0,0);g.strokeStyle='#d7fff0';g.lineWidth=S*.06;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],ang=Math.atan2(b[1]-a[1],b[0]-a[0]),len=Math.hypot(b[0]-a[0],b[1]-a[1]);g.beginPath();g.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,len*.62,i%2?S*.14:S*.04,ang,0,TAU);g.stroke()}}
function chain(a,b){links(Array.from({length:15},(_,i)=>{const q=i/14,w=Math.sin(q*Math.PI);return P(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q,.8-w*.35+Math.sin(G.time*14+i)*w*.15)}))}
function rope(u){const r=u.rope||=Array.from({length:9},()=>({x:u.x,y:u.y,px:u.x,py:u.y})),spin=u.spin>G.time,seg=spin?.62:.34,tip=r[8];
 r[0].x=u.x;r[0].y=u.y;for(const p of r.slice(1)){const vx=(p.x-p.px)*.86,vy=(p.y-p.py)*.86;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy}
 const goal=spin?[u.x+Math.cos(G.time*9*u.dir)*5,u.y+Math.sin(G.time*9*u.dir)*5,1]:u.swing>0?[u.x+Math.cos(u.face)*3.2,u.y+Math.sin(u.face)*3.2,.6]:null;
 if(goal){tip.x+=(goal[0]-tip.x)*goal[2];tip.y+=(goal[1]-tip.y)*goal[2]}
 for(let n=0;n<4;n++)for(let i=1;i<9;i++){const a=r[i-1],b=r[i],d=Math.hypot(b.x-a.x,b.y-a.y);if(d>seg){b.x=a.x+(b.x-a.x)/d*seg;b.y=a.y+(b.y-a.y)/d*seg}}
 links(r.map((p,i)=>P(p.x,p.y,.7-i*.05)));const[x,y]=P(tip.x,tip.y,.3),k=S*(u.charged?.62:.5);g.strokeStyle=u.charged?'#fff':'#19e68c';g.lineWidth=S*.14;g.beginPath();g.moveTo(x,y-k);g.lineTo(x,y+k*.6);g.moveTo(x-k*.5,y-k*.5);g.lineTo(x+k*.5,y-k*.5);g.moveTo(x-k*.8,y);g.quadraticCurveTo(x,y+k*1.4,x+k*.8,y);g.stroke()}

// ---- Aurelia ----
function star(x,y,r,rot=0){g.beginPath();for(let i=0;i<10;i++){const q=rot+i*TAU/10,d=i%2?r*.45:r;g.lineTo(x+Math.cos(q)*d,y+Math.sin(q)*d)}g.closePath()}
function auraFx(f){const k=Math.max(0,f.t/f.dur),p=1-k;g.globalAlpha=Math.min(1,k*2);
 if(f.type=='amark'){ground();ring(f.x,f.y,f.r,'#fff3a0aa',.08);ring(f.x,f.y,f.r*p,'#fff3a066',.08);return}
 // riak bintang di permukaan tanah, membesar lalu memudar
 if(f.type=='astar'){ground();g.strokeStyle='#fff3a0';g.lineWidth=.12;for(const j of[0,.2]){const q=Math.min(1,p*1.6-j);if(q>0){star(f.x,f.y,3.3*ease(q),-Math.PI/2);g.stroke()}}}
 g.setTransform(1,0,0,1,0,0);const[x,y]=P(f.x,f.y,0);g.fillStyle='#fff3a0';
 for(let i=0;i<14;i++){const q=i*2.4;if(f.type=='astar'){const d=S*(1+p*3)*(.6+i%3*.25);star(x+Math.cos(q)*d,y+Math.sin(q)*d*.6,S*.22*k,q)}
  else star(x+Math.cos(q)*S*.9,y+Math.sin(q)*S*.4-(p*2+i%5*.2)*S,S*.14,q+p*4);g.fill()}
 if(f.type=='arise'){star(x,y-S*(1+p*1.6),S*.7,p*3);g.fill()}}
function auraLinks(){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#fff3a0';
 for(const d of G.units)if(d.h&&d.dead&&allies(d).some(a=>a.key=='aurelia')){star(...P(d.x,d.y,0),S*.55,G.time);g.fill()}
 for(const t of G.units){if(t.dead||!(t.ray>G.time))continue;const u=t.rayBy,pts=[];for(let i=0;i<=16;i++){const k=i/16,[x,y]=P(u.x+(t.x-u.x)*k,u.y+(t.y-u.y)*k,.8);pts.push([x,y+Math.sin(k*9-G.time*9)*S*.14*Math.sin(k*Math.PI)])}
  for(const[c,w]of[['#fff3a055',.3],['#fffdf0',.06]]){g.strokeStyle=c;g.lineWidth=S*w;path(g,pts);g.stroke()}
  for(let i=1;i<4;i++){star(...pts[(i*4+(G.time*12|0))%17],S*.18,G.time*3);g.fill()}}}
// kabut Silau: masuk dan keluar halus
function auraFog(me){const a=Math.min(1,(G.time-me.blindAt)/.4,(me.blind-G.time)/.4);if(!(a>0))return;g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;const[x,y]=P(me.x,me.y,0),r=g.createRadialGradient(x,y,S*4,x,y,S*7);r.addColorStop(0,'#fff3a000');r.addColorStop(1,'#fff3a066');g.fillStyle=r;g.fillRect(0,0,cv.width,cv.height)}

// ---- Chevron ----
function cvShape(kind,x,y,a,r,k=1){const c=Math.cos(a),s=Math.sin(a),at=(f,w)=>P(x+c*f-s*w,y+s*f+c*w,.6);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.lineCap='round';
 if(kind=='spear'){for(const[col,w]of[['#7b1fa255',.5],['#d9a6ffaa',.1]]){g.strokeStyle=col;g.lineWidth=S*w*k*k;path(g,[at(-3,0),at(-.4,0)]);g.stroke()}
  g.strokeStyle='#e9d0ff';g.lineWidth=S*.12*k;path(g,[at(-1.4,0),at(.3,0)]);g.stroke();path(g,[at(1,0),at(.2,.28),at(.35,0),at(.2,-.28)]);g.fillStyle='#f6eaff';g.fill();return}
 const spin=G.time*18,pts=[];for(let i=0;i<8;i++){const q=spin+i*TAU/8,d=i%2?r*.3:r;pts.push(P(x+Math.cos(q)*d,y+Math.sin(q)*d,.6))}
 g.strokeStyle='#9b30d966';g.lineWidth=S*r*.35;g.beginPath();const[px,py]=P(x,y,.6);g.arc(px,py,S*r*1.2,spin,spin+3.5);g.stroke();
 path(g,pts);g.fillStyle='#e9d0ff';g.fill();g.strokeStyle='#7b1fa2';g.lineWidth=S*.06;g.stroke()}
function darkAura(){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;for(const u of G.units){if(u.dead||!(u.dark>G.time)||!seen(u))continue;
 const[x,y]=P(u.x,u.y,.4),gl=g.createRadialGradient(x,y,0,x,y,S*1.7);gl.addColorStop(0,'#6a0dad88');gl.addColorStop(1,'#6a0dad00');g.fillStyle=gl;g.fillRect(x-S*2,y-S*2,S*4,S*4);
 g.fillStyle='#c77dff';for(let i=0;i<8;i++){const k=(G.time+i/8)%1,q=i*2.4;g.globalAlpha=1-k;g.fillRect(x+Math.cos(q)*S,y+Math.sin(q)*S*.4-k*S*1.8,S*.12,S*.12)}g.globalAlpha=1}}

// ---- Sphinx ----
function galeFx(f){const k=Math.max(0,f.t/f.dur),p=1-k,c=Math.cos(f.ang||0),s=Math.sin(f.ang||0),at=(a,b,z=0)=>P(f.x+c*a-s*b,f.y+s*a+c*b,z);g.setTransform(1,0,0,1,0,0);g.lineCap='round';g.strokeStyle='#fff3b0';
 const line=(pts,w,al)=>{g.globalAlpha=al;g.lineWidth=S*w;path(g,pts);g.stroke()};
 if(f.type=='gsweep'){const front=f.len*gustEase((f.dur-f.t)/.8),al=Math.min(1,f.t/.2),arc=(d,z)=>{const pts=[];for(let q=-1;q<=1.01;q+=.125){const t=f.ang+q*Math.PI/6,w=d+Math.sin(q*9+G.time*14)*.12;pts.push(P(f.x+Math.cos(t)*w,f.y+Math.sin(t)*w,z))}return pts};
  for(let j=0;j<5;j++){const d=front-j*.75;if(d>.3){line(arc(d,.2),.3-j*.04,al*(.8-j*.14));line(arc(d,.7),.07,al*(.9-j*.16))}}}
 else if(f.type=='grect'){const q=Math.min(1,p*1.08),quad=w=>[[-1,-w],[1,-w],[1,w],[-1,w]].map(([a,b])=>at(a,b));
  path(g,quad(3.5*q));g.globalAlpha=.12+.45*q;g.fillStyle='#f3e27a';g.fill();line(quad(3.5),.06,.25+.65*q)}
 else if(f.type=='gburst'){const burst=f.type=='gburst',al=burst?k:p,w=burst?3.5:3.5*(.35+.65*p),h=burst?(f.big?3.6:2.8)*Math.min(1,p*3):.2+1.1*p,
   c4=[[-1,-w],[1,-w],[1,w],[-1,w]],face=(pts,a)=>{path(g,pts);g.closePath();g.globalAlpha=a;g.fillStyle='#f3e27a';g.fill()};
  // telegraph makin pekat dan terbentuk, lalu meledak ke atas
  face(c4.map(([a,b])=>at(a,b)),al*(burst?.5:.45));
  c4.forEach(([a,b],n)=>{const[d,e]=c4[(n+1)%4];face([at(a,b),at(d,e),at(d,e,h),at(a,b,h)],al*(burst?.28:.16))});
  face(c4.map(([a,b])=>at(a,b,h)),al*.12);line([...c4,c4[0]].map(([a,b])=>at(a,b)),.07,.35+.65*al);line([...c4,c4[0]].map(([a,b])=>at(a,b,h)),.04,al*.7);
  if(burst)for(let j=0;j<14;j++){const b=-3.3+j*.5,z=p*(f.big?4:3);line([at(Math.sin(j*2+p*9)*.7,b,z),at(Math.cos(j*2+p*9)*.7,b+.3,z+.7)],.09,k)}}
 else{const al=Math.min(1,k*8,p*10+.2);ground();g.globalAlpha=al*.5;g.beginPath();g.arc(f.x,f.y,f.R,0,TAU);g.fillStyle='#f3e27a';g.globalAlpha=al*.14;g.fill();g.globalAlpha=al*.5;g.lineWidth=.08;g.stroke();g.setTransform(1,0,0,1,0,0);
  // corong pusaran: makin ke atas makin lebar dan berputar
  for(let j=0;j<11;j++){const z=j*.42,r=.35+j*f.R*.085,spin=G.time*(9-j*.35)+j,ox=Math.sin(G.time*3+j*.6)*.15;
   path(g,Array.from({length:17},(_,n)=>P(f.x+ox+Math.cos(n*TAU/16)*r,f.y+Math.sin(n*TAU/16)*r,z)));g.globalAlpha=al*.09;g.fillStyle='#f3e27a';g.fill();
   for(const o of[0,Math.PI]){const pts=[];for(let q=0;q<=2.3;q+=.25)pts.push(P(f.x+ox+Math.cos(spin+o+q)*r,f.y+Math.sin(spin+o+q)*r,z));line(pts,.08+j*.006,al*(.9-j*.05))}}}
 g.globalAlpha=1}
