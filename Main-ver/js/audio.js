let AC,muted=false;
function initAudio(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}
function tone(f,end,dur,type,vol){const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(AC.destination);o.start(t);o.stop(t+dur)}
function noise(dur,freq,vol){const n=AC.sampleRate*dur|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),v=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;v.gain.value=vol;s.connect(f).connect(v).connect(AC.destination);s.start()}
const SFX={
 gust:v=>{noise(.7,420,v*1.3);noise(.45,900,v*.6)},
 dark:v=>{tone(700,180,.22,'sawtooth',v*.35);noise(.15,2400,v)},
 star:v=>{tone(1568,1568,.5,'sine',v*.5);tone(2093,2100,.7,'sine',v*.35);tone(2637,2660,.9,'triangle',v*.2)},
 zap:v=>{tone(2400,300,.16,'sawtooth',v*.5);noise(.12,3800,v*1.6)},hum:v=>{tone(110,130,.6,'square',v*.3);tone(220,260,.6,'sawtooth',v*.2)},
 sky:v=>{noise(.25,4200,v*2);tone(1900,420,.3,'sawtooth',v*.5);tone(95,80,.5,'square',v*.4)},
 amber:v=>tone(620,240,.09,'triangle',v*.6),glue:v=>{tone(240,70,.3,'sine',v);noise(.15,500,v)},fly:v=>tone(260,980,.4,'sine',v*.6),
 charge:v=>tone(70,760,1.25,'sawtooth',v*.35),laser:v=>{tone(1500,55,.8,'sawtooth',v*.7);tone(220,40,.8,'square',v*.4);noise(.6,1800,v*2)},
 rush:v=>{noise(.28,1300,v*1.8);tone(620,130,.24,'sawtooth',v*.25)},
 chain:v=>{[0,45,80,130,165].forEach((t,i)=>setTimeout(()=>tone(2100-i*170,900,.07,'square',v*.25),t));noise(.2,4200,v)},
 anchor:v=>{tone(330,310,.45,'triangle',v);tone(467,440,.35,'square',v*.25);tone(80,35,.3,'sine',v*1.8)},
 whirl:v=>{noise(.6,600,v*1.6);tone(180,460,.4,'sine',v*.6);setTimeout(()=>tone(1500,1100,.1,'square',v*.2),200)},
 crystal:v=>{[880,1320,1760,2640].forEach((f,i)=>setTimeout(()=>tone(f,f*.98,.5,'triangle',v*.4),i*35));tone(120,40,.35,'sine',v*1.5)},
 raise:v=>{tone(70,520,1.5,'sawtooth',v*.3);tone(105,780,1.5,'triangle',v*.3)},
 wall:v=>{tone(75,22,1,'sine',v*2.5);noise(.8,120,v*2.5);noise(.3,900,v)},
 drag:v=>{noise(.45,350,v*2);tone(240,60,.4,'square',v*.4)},
 thump:v=>tone(150,45,.18,'sine',v), boom:v=>{tone(90,28,.7,'sine',v*2);noise(.6,180,v*2)},
 slash:v=>noise(.14,2600,v*1.5), sharp:v=>tone(1500,700,.12,'square',v*.35), soft:v=>tone(520,880,.22,'triangle',v*.7)};
function sfx(name,at){if(!AC||muted)return;let v=.18;if(at&&G.me)v*=Math.max(0,1-Math.hypot(at.x-G.me.x,at.y-G.me.y)/28);if(v>.01)SFX[name](v)}
function chime(f,at){if(!AC||muted)return;const v=G.me?Math.max(0,1-Math.hypot(at.x-G.me.x,at.y-G.me.y)/28):1;if(v>.02){tone(f,f,1.8,'sine',.09*v);tone(f*2,f*2,.5,'triangle',.015*v)}}
