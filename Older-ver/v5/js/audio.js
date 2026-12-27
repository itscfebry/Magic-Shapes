let AC,muted=false;
function initAudio(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume()}
function tone(f,end,dur,type,vol){const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(AC.destination);o.start(t);o.stop(t+dur)}
function noise(dur,freq,vol){const n=AC.sampleRate*dur|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),v=AC.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;v.gain.value=vol;s.connect(f).connect(v).connect(AC.destination);s.start()}
const SFX={
 crystal:v=>{[880,1320,1760,2640].forEach((f,i)=>setTimeout(()=>tone(f,f*.98,.5,'triangle',v*.4),i*35));tone(120,40,.35,'sine',v*1.5)},
 raise:v=>{tone(70,520,1.5,'sawtooth',v*.3);tone(105,780,1.5,'triangle',v*.3)},
 wall:v=>{tone(75,22,1,'sine',v*2.5);noise(.8,120,v*2.5);noise(.3,900,v)},
 drag:v=>{noise(.45,350,v*2);tone(240,60,.4,'square',v*.4)},
 thump:v=>tone(150,45,.18,'sine',v), boom:v=>{tone(90,28,.7,'sine',v*2);noise(.6,180,v*2)},
 slash:v=>noise(.14,2600,v*1.5), sharp:v=>tone(1500,700,.12,'square',v*.35), soft:v=>tone(520,880,.22,'triangle',v*.7)};
function sfx(name,at){if(!AC||muted)return;let v=.18;if(at&&G.me)v*=Math.max(0,1-Math.hypot(at.x-G.me.x,at.y-G.me.y)/28);if(v>.01)SFX[name](v)}
function chime(f,at){if(!AC||muted)return;const v=G.me?Math.max(0,1-Math.hypot(at.x-G.me.x,at.y-G.me.y)/28):1;if(v>.02){tone(f,f,1.8,'sine',.09*v);tone(f*2,f*2,.5,'triangle',.015*v)}}
