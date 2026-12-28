/* DŹWIĘKI: wszystko powstaje w telefonie, bez plików. Każdy efekt jest liczony raz i trzymany gotowy,
   więc w bitwie odtworzenie nic nie kosztuje. SND.play(nazwa), SND.mood('osada'|'bitwa'|null), SND.set({fx,amb,mus}). */
window.SND=(()=>{let C=null,out,bus={},rev,sr=44100,vol={fx:.7,amb:.6,mus:.4},mood=null,night=0,live=true;
const TAU=Math.PI*2,rnd=Math.random,BUF=new Map(),LAST={},exp=Math.exp,sin=Math.sin;
/* --- klocki do budowania próbek --- */
const mk=(d,f)=>{const n=d*sr|0,a=new Float32Array(n);f(a,n);let m=0;for(const v of a)m=Math.max(m,Math.abs(v));const k=m?.9/m:0,fo=Math.min(n,sr*.02|0);for(let i=0;i<n;i++)a[i]*=k*(i>n-fo?(n-i)/fo:1);return a};
const add=(a,t,d,g,f)=>{const s=t*sr|0,n=Math.min(a.length-s,d*sr|0);for(let i=0;i<n;i++)a[s+i]+=g*f(i/sr,i)};
/* szum przez filtr: f0 = środek, q = ostrość; f0 może się zmieniać w czasie */
const noise=(a,t,d,g,f0,q,env)=>{let l=0,b=0;const F=typeof f0==='function'?f0:()=>f0;add(a,t,d,g,x=>{const f=Math.min(.95,2*sin(Math.PI*Math.min(F(x),sr/6)/sr)),n=rnd()*2-1;l+=f*b;const h=n-l-b/q;b+=f*h;return b*env(x)})};
const ton=(a,t,d,g,f0,env)=>{let p=rnd()*TAU;const F=typeof f0==='function'?f0:()=>f0;add(a,t,d,g,x=>{p+=TAU*F(x)/sr;return sin(p)*env(x)})};
const D=k=>x=>exp(-x*k),AD=(at,k)=>x=>Math.min(1,x/at)*exp(-Math.max(0,x-at)*k);
/* uderzenie w drewno / metal / bęben */
const wood=(a,t,f,g=1)=>{ton(a,t,.16,g*.9,f,D(38));ton(a,t,.1,g*.45,f*2.71,D(60));noise(a,t,.05,g*.7,f*5,1.5,D(110))};
const metal=(a,t,f,g=1,k=7)=>{[1,2.76,5.4,8.93].forEach((m,i)=>ton(a,t,1,g*[.6,.42,.26,.12][i],f*m,D(k*(1+i*.6))));noise(a,t,.03,g*.5,6500,1,D(160))};
const drum=(a,t,f,g=1,k=9)=>{ton(a,t,.7,g,x=>f*(1+.9*exp(-x*34)),D(k));noise(a,t,.06,g*.35,900,.8,D(80))};
/* szarpana struna (lira) */
const pluck=(f,d=1.9,br=.5)=>mk(d,(a,n)=>{const N=Math.round(sr/f),r=new Float32Array(N);let l=0;for(let i=0;i<N;i++){l+=((rnd()*2-1)-l)*br;r[i]=l}const loss=Math.pow(.001,1/(f*d*.95));for(let i=0,j=0;i<n;i++){const k=(j+1)%N,v=r[j];r[j]=(r[j]*.5+r[k]*.5)*loss;a[i]=v;j=k}});
/* ludzki głos: piła przez dwa formanty */
const voice=(a,t,d,g,f0,f1,f2,env)=>{let p=rnd(),A=[0,0],B=[0,0];const F=typeof f0==='function'?f0:()=>f0,w=[2*sin(Math.PI*f1/sr),2*sin(Math.PI*f2/sr)];add(a,t,d,g,x=>{p=(p+F(x)*(1+.012*sin(x*31))/sr)%1;const s=(p*2-1)+(rnd()-.5)*.35;let o=0;for(let i=0;i<2;i++){A[i]+=w[i]*B[i];const h=s-A[i]-B[i]/5;B[i]+=w[i]*h;o+=B[i]*(i?.6:1)}return o*env(x)})};
/* róg bojowy */
const horn=(a,t,d,f,g=1)=>{const h=[1,.75,.55,.34,.2,.1];h.forEach((m,i)=>ton(a,t,d,g*m*.5,x=>f*(i+1)*(1-.06*exp(-x*14)+.004*sin(x*33)),x=>Math.min(1,x/(.05+i*.025))*Math.min(1,(d-x)/.16)));noise(a,t,d,g*.05,f*4,2,x=>Math.min(1,x/.05)*Math.min(1,(d-x)/.16))};
const seq=(a,L,f)=>L.forEach(x=>f(a,...x));
/* --- lista efektów: [ile wariantów, głośność, najmniejszy odstęp w s, pogłos, przepis] --- */
const FX={
 klik:[3,.22,.04,0,()=>mk(.09,a=>wood(a,0,520+rnd()*90,.8))],
 zbierz:[3,.4,.05,.1,()=>mk(.4,a=>{for(let i=0;i<4;i++)metal(a,i*.045+rnd()*.012,2100+rnd()*900,.5-i*.07,18);wood(a,.02,330,.35)})],
 buduj:[1,.55,.2,.15,()=>mk(.8,a=>{wood(a,0,240);wood(a,.17,265,.9);wood(a,.34,235);noise(a,.5,.25,.35,x=>1500+x*1800,2,AD(.06,14))})],
 gotowe:[1,.55,.3,.35,()=>mk(1.7,a=>{horn(a,0,.24,196,.8);horn(a,.25,.24,262,.8);horn(a,.5,.85,294,1);drum(a,0,92,.5);drum(a,.5,92,.8)})],
 awans:[1,.5,.3,.4,()=>{const p=[294,370,440,587].map(f=>pluck(f,1.4,.7));return mk(1.9,a=>p.forEach((q,i)=>{const s=i*.1*sr|0;for(let j=0;j<q.length&&s+j<a.length;j++)a[s+j]+=q[j]*(.7+i*.12)}))}],
 zaloz:[2,.5,.08,.12,()=>mk(.5,a=>{metal(a,0,1250+rnd()*150,.7,13);noise(a,.05,.16,.5,2600,1.5,AD(.02,20));wood(a,.09,300,.5)})],
 kowadlo:[2,.55,.1,.3,()=>mk(1.1,a=>{metal(a,0,1480,.9,7);noise(a,.12,.8,.4,x=>6200-x*2600,1,AD(.05,5))})],
 karta:[2,.45,.06,.12,()=>mk(.45,a=>{noise(a,0,.17,.9,x=>1200+x*9000,1.4,AD(.05,24));metal(a,.13,1760,.35,14)})],
 droga:[1,.5,.2,.2,()=>mk(1,a=>{for(let i=0;i<6;i++)noise(a,i*.15,.1,.8-.09*i,520+(i%2)*160,1.2,AD(.012,42));metal(a,.02,2300,.2,16)})],
 dobrze:[1,.5,.3,.35,()=>mk(1.3,a=>{horn(a,0,.2,294,.8);horn(a,.21,.75,392,1)})],
 zle:[1,.45,.3,.2,()=>mk(1.2,a=>{horn(a,0,.3,220,.8);horn(a,.32,.75,165,.9)})],
 blad:[1,.3,.1,0,()=>mk(.22,a=>{wood(a,0,190,.8);wood(a,.08,160,.8)})],
 rogL:[1,.5,.3,.45,()=>mk(1,a=>horn(a,0,.95,147))],rogP:[1,.5,.3,.45,()=>mk(1,a=>horn(a,0,.95,196))],
 start:[1,.65,.5,.5,()=>mk(2.6,a=>{horn(a,0,.55,147,.9);horn(a,.6,1.7,220,1);horn(a,.62,1.65,147,.6);drum(a,0,70,.9);drum(a,.6,70,1)})],
 wygrana:[1,.65,1,.5,()=>mk(3.2,a=>{seq(a,[[0,.22,294],[.24,.22,294],[.48,.34,392],[.86,.3,440],[1.2,1.7,587]],(b,t,d,f)=>{horn(b,t,d,f,.7);horn(b,t,d,f/2,.55)});[0,.48,.86,1.2,1.36,1.52].forEach(t=>drum(a,t,82,.9));for(let i=0;i<5;i++)voice(a,1.25+rnd()*.08,1.4,.3,x=>(150+i*26)*(1+.16*Math.min(1,x*3)),720,1200,AD(.1,1.6))})],
 przegrana:[1,.55,1,.45,()=>mk(2.6,a=>{seq(a,[[0,.42,220],[.46,.42,196],[.92,1.5,147]],(b,t,d,f)=>horn(b,t,d,f,.8));drum(a,0,62,.7);drum(a,.92,55,1)})],
 desant:[3,.42,.07,.12,()=>mk(.5,a=>{noise(a,0,.2,.6,x=>500+x*2600,1.3,AD(.08,18));drum(a,.17,105+rnd()*25,.8,20);voice(a,.19,.17,.5,130+rnd()*50,600,1050,AD(.02,15))})],
 zaklecie:[2,.45,.1,.4,()=>mk(1,a=>{noise(a,0,.7,.5,x=>700+x*4200,3,AD(.25,6));[880,1175,1568].forEach((f,i)=>ton(a,.1+i*.09,.7,.25,f,AD(.01,7)))})],
 trafB:[4,.3,.075,0,()=>mk(.16,a=>{wood(a,0,170+rnd()*90);noise(a,0,.08,.5,700,1,D(50))})],
 trafW:[4,.24,.075,0,()=>mk(.2,a=>{noise(a,0,.09,.8,900+rnd()*500,1.1,D(45));metal(a,0,1500+rnd()*900,.35,26);drum(a,0,150,.45,30)})],
 strzal:[3,.2,.08,0,()=>mk(.22,a=>{ton(a,0,.12,.6,x=>210-x*500,D(28));noise(a,.015,.18,.6,x=>3400-x*7000,2,AD(.02,20))})],
 plask:[3,.45,.08,.12,()=>mk(.32,a=>{noise(a,0,.2,1,x=>1700-x*5200,1,D(24));noise(a,.012,.08,.7,3600,1.2,D(60));drum(a,0,130,.5,26)})],
 pada:[3,.3,.09,.08,()=>mk(.4,a=>{voice(a,0,.22,.7,x=>(165+rnd()*3)*(1-x*1.6),560,980,AD(.02,13));drum(a,.16,95,.8,22)})],
 runo:[2,.75,.15,.3,()=>mk(1.7,a=>{drum(a,0,52,1,5);noise(a,0,1.3,.9,x=>1100*exp(-x*2.4)+160,.8,AD(.02,3.4));for(let i=0;i<13;i++)wood(a,.05+rnd()*.95,130+rnd()*260,.7*(1-i*.045))})],
 wybuch:[2,.6,.1,.3,()=>mk(1.2,a=>{drum(a,0,58,1,6);noise(a,0,1,1,x=>1500*exp(-x*5)+110,.8,AD(.008,5.5))})],
 piorun:[2,.7,.15,.5,()=>mk(2,a=>{noise(a,0,.13,1,4200,.7,D(26));noise(a,.04,1.9,.95,x=>620*exp(-x*2)+90,.7,x=>Math.min(1,x/.03)*exp(-x*2.2)*(.75+.25*sin(x*41)));drum(a,.03,48,.8,4)})],
 mroz:[2,.42,.15,.45,()=>mk(1.1,a=>{for(let i=0;i<13;i++)ton(a,rnd()*.45,.5,.2,2300+rnd()*4200,AD(.003,12));noise(a,0,.8,.35,x=>5200-x*2200,1.5,AD(.1,5))})],
 pulapka:[1,.55,.15,.12,()=>mk(.7,a=>{ton(a,0,.32,.5,x=>950-x*1900,AD(.02,7));wood(a,.3,140);drum(a,.31,80,.9,14)})],
 strzaly:[1,.5,.15,.15,()=>mk(1.2,a=>{for(let i=0;i<12;i++){const t=.3+rnd()*.24;noise(a,t,.16,.4,x=>3600-x*9000,2,AD(.03,24));wood(a,t+.15,260+rnd()*160,.4)}})],
 ryby:[1,.55,.15,.15,()=>mk(1.5,a=>{noise(a,0,.6,.35,x=>2600-x*2800,1.5,AD(.2,6));for(let i=0;i<9;i++){const t=.44+rnd()*.24;noise(a,t,.14,.7,x=>1700-x*6000,1,D(28));drum(a,t,140,.35,30)}})],
 szal:[1,.55,.2,.3,()=>mk(1.2,a=>{for(let i=0;i<4;i++)voice(a,i*.02,.95,.5,x=>(105+i*19)*(1+.25*Math.min(1,x*2.4)),640,1080,AD(.12,2.6));drum(a,0,72,.8);drum(a,.2,72,.9)})],
 okrzyk:[1,.75,.5,.5,()=>mk(1.9,a=>{horn(a,0,.7,147,.55);for(let i=0;i<9;i++)voice(a,.28+rnd()*.07,1.3,.42,x=>(118+i*17)*(1+.22*Math.min(1,x*4)-.12*x),700+i*9,1150+i*14,AD(.07,2));[0,.28,.56].forEach(t=>drum(a,t,66,1))})],
 lecz:[2,.3,.3,.35,()=>mk(.9,a=>[523,659,784].forEach((f,i)=>ton(a,i*.07,.75,.4,f,AD(.03,6))))],
 /* kości: turlanie po drewnie, coraz rzadsze stuki */kosci:[2,.6,.3,.12,()=>mk(1.85,a=>{let t=.02,d=.045;while(t<1.62){wood(a,t,430+rnd()*330,(.55+rnd()*.35)*(1-t*.28));noise(a,t,.03,.3,3200,1.4,D(120));t+=d+rnd()*.03;d*=1.12}wood(a,.36,250,1);wood(a,1.1,270,.8)})],
 /* koń: kopyta, rżenie i okrzyki widowni */kopyto:[4,.34,.05,.04,()=>mk(.14,a=>{wood(a,0,150+rnd()*60,.9);drum(a,0,95,.6,34);noise(a,0,.05,.4,900,1.2,D(70))})],
 rzenie:[2,.4,.6,.3,()=>mk(1.1,a=>{voice(a,0,.95,.8,x=>(620-x*260)*(1+.09*sin(x*70)),1400,2600,AD(.04,3));noise(a,0,.7,.2,2600,1.4,AD(.05,5))})],
 tlum:[2,.5,.8,.4,()=>mk(2.2,a=>{for(let i=0;i<11;i++)voice(a,rnd()*.25,1.5+rnd()*.4,.26,x=>(125+i*19)*(1+.22*Math.min(1,x*3)-.1*x),660+i*22,1120+i*18,AD(.14,1.7))})],
 lont:[2,.35,.2,.1,()=>mk(1.05,a=>{noise(a,0,1,.55,5400,1.1,AD(.04,.9));noise(a,0,1,.25,2600,2,AD(.1,.9))})],
 bul:[3,.3,.1,.05,()=>mk(.2,a=>ton(a,0,.17,.8,x=>280+x*2600,AD(.015,20)))]};
const prep=k=>{let L=BUF.get(k);if(L)return L;const[n,,,,f]=FX[k];L=[];for(let i=0;i<n;i++)L.push(toB(f()));BUF.set(k,L);return L};
const toB=a=>{const b=C.createBuffer(1,a.length,sr);b.copyToChannel(a,0);return b};
const G=(v,to)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g};
function init(ctx){if(C)return;C=ctx;sr=C.sampleRate;out=C.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=5;out.attack.value=.004;out.release.value=.2;out.connect(C.destination);
 for(const k of['fx','amb','mus'])bus[k]=G(0,out);
 /* pogłos fiordu */
 rev=C.createConvolver();const n=sr*1.9|0,b=C.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){l+=((rnd()*2-1)-l)*(.5-.34*i/n);d[i]=l*Math.pow(1-i/n,3.2)}}rev.buffer=b;rev.connect(G(.55,bus.fx));bus.mr=C.createConvolver();bus.mr.buffer=b;bus.mr.connect(G(.4,bus.mus));
 apply();/* próbki liczą się po kolei, żeby gra nie stanęła */
 if(!C.startRendering){const Q=Object.keys(FX);const go=()=>{if(!Q.length)return;prep(Q.shift());setTimeout(go,45)};setTimeout(go,60)}}
const apply=()=>{if(!C)return;const t=C.currentTime;bus.fx.gain.setTargetAtTime(vol.fx,t,.03);bus.amb.gain.setTargetAtTime(live&&mood==='osada'?vol.amb*.8:0,t,.5);bus.mus.gain.setTargetAtTime(live&&mood?vol.mus*(mood==='bitwa'?.55:.7):0,t,.6)};
function play(k,v=1,rate=0){if(!C||!FX[k]||!vol.fx||C.state!=='running'&&!C.startRendering)return;const t=C.currentTime,[,g,gap,rv]=FX[k];if(t-(LAST[k]??-9)<gap)return;LAST[k]=t;const L=prep(k),s=C.createBufferSource();s.buffer=L[rnd()*L.length|0];s.playbackRate.value=rate||.95+rnd()*.1;const q=G(g*v,bus.fx);s.connect(q);if(rv)q.connect(G(rv,rev));s.start()}
/* --- otoczenie: fale, wiatr, ptaki, noc --- */
let sea=null;function ambient(){if(sea)return;const n=sr*12|0,b=C.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0,m=0;for(let i=0;i<n;i++){const x=i/n*TAU,w=rnd()*2-1;l+=(w-l)*.045;m+=(w-m)*.28;const f1=Math.pow(.5+.5*sin(x*2+c*.5),3),f2=Math.pow(.5+.5*sin(x*3+2+c*.4),4);d[i]=l*(.5+f1*1.1)+m*(f1*.1+f2*.075)}/* zszycie pętli */const z=sr*.5|0;for(let i=0;i<z;i++)d[i]=d[i]*(i/z)+d[n-z+i]*(1-i/z)}sea=C.createBufferSource();sea.buffer=b;sea.loop=true;sea.loopEnd=11.5;sea.connect(G(0.209,bus.amb));sea.start()}
const bt=(f,t,l,v,f2=f,ty='sine')=>{const o=C.createOscillator(),g=C.createGain(),a=C.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(f2,a+l);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.03,l/3));g.gain.linearRampToValueAtTime(0,a+l);o.connect(g).connect(bus.amb);o.start(a);o.stop(a+l+.02)};
function beat(n){if(!C||mood!=='osada'||!vol.amb||!live)return;night=n;const r=rnd();if(n>.6){if(r<.35)for(let i=0;i<4;i++)bt(4150,i*.075,.05,.012);else if(r<.39){bt(390,0,.35,.07,350);bt(390,.55,.8,.08,330)}}else if(r<.2){const f=2500+rnd()*1500,k=2+rnd()*4|0;for(let i=0;i<k;i++)bt(f+rnd()*400,i*.13,.1,.025,f*1.22)}else if(r<.25){const k=2+rnd()*3|0;for(let i=0;i<k;i++)bt(1250,i*.34,.27,.035,820,'triangle')}}
const clang=()=>{if(C&&mood==='osada'&&vol.amb&&live){const b=prep('kowadlo'),s=C.createBufferSource();s.buffer=b[0];s.playbackRate.value=1.2+rnd()*.1;s.connect(G(.045,bus.amb));s.start(0,0,.35)}};
/* --- muzyka: własna melodia w skali doryckiej D. Lira gra akordy, flet melodię; w bitwie bębny i burdon --- */
const N=k=>146.83*Math.pow(2,k/12),PL=new Map(),pl=k=>{let b=PL.get(k);if(!b)PL.set(k,b=toB(pluck(N(k),2.1,.42)));return b};
/* akordy [bas, trzy dźwięki], po jednym na takt 6/8 */
const CH={d:[-12,0,7,15],C:[-14,-2,5,14],F:[-9,3,7,12],G:[-7,5,9,14],a:[-5,2,7,10]};
const FORM='d d C d F C G d d F C a d C d d'.split(' '),MEL=[/* ósemki: wysokość albo null */
 [12,,14,15,,14],[12,,10,7,,],[10,,9,10,,14],[12,,,,,],[15,,17,19,,17],[14,,12,10,,],[9,,10,12,,14],[12,,,,,],
 [19,,17,15,,14],[15,,14,12,,],[10,,12,14,,10],[7,,9,10,,],[12,,14,15,,17],[14,,10,9,,10],[12,,,,,],[,,,,,]];
let nx=0,st=0,tm=null;
const pk=(k,t,v)=>{const s=C.createBufferSource();s.buffer=pl(k);const g=G(v,bus.mus);s.connect(g);g.connect(G(.5,bus.mr));s.start(t)};
const flute=(k,t,d,v)=>{const f=N(k+12),o=C.createOscillator(),o2=C.createOscillator(),g=C.createGain(),l=C.createOscillator(),lg=C.createGain();o.frequency.setValueAtTime(f*.985,t);o.frequency.linearRampToValueAtTime(f,t+.06);o2.type='triangle';o2.frequency.value=f;l.frequency.value=5.1;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.006,t+Math.min(d,.5));l.connect(lg);lg.connect(o.frequency);lg.connect(o2.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.07);g.gain.setValueAtTime(v,t+d*.75);g.gain.linearRampToValueAtTime(0,t+d);const h=G(.3,g);o.connect(g);o2.connect(h);g.connect(bus.mus);g.connect(G(.9,bus.mr));for(const x of[o,o2,l]){x.start(t);x.stop(t+d+.05)}};
const drone=(k,t,d,v)=>{const g=C.createGain(),f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=420;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.linearRampToValueAtTime(0,t+d);for(const[m,q]of[[1,1],[1.004,.8],[1.498,.5]]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=N(k)*m;o.connect(G(q,f));o.start(t);o.stop(t+d+.05)}f.connect(g);g.connect(bus.mus)};
const DR={};const dr=(k,t,v)=>{DR[k]??=toB(mk(.8,a=>k==='B'?drum(a,0,62,1,7):k==='S'?drum(a,0,124,1,17):noise(a,0,.07,1,5200,1,D(60))));const s=C.createBufferSource();s.buffer=DR[k];s.connect(G(v,bus.mus));s.start(t)};
/* jeden takt; pas = numer taktu od startu */
function bar(m,i,t){if(m==='osada'){const e=.27,L=6*e,cyc=i%40;/* 32 takty grania, 8 ciszy */if(cyc>=32)return L;const j=cyc%16,ch=CH[FORM[j]],two=cyc>=16;pk(ch[0],t,.5);[1,2,3,2,1].forEach((q,x)=>{if(!two&&x%2&&rnd()<.3)return;pk(ch[q],t+(x+1)*e+rnd()*.012,.26+rnd()*.07)});if(j%2===0)drone(ch[0]<-9?-12:ch[0],t,L*2,.035);if(two||j>=8){const M=MEL[j];for(let x=0;x<6;x++){const k=M[x];if(k==null)continue;let d=1;while(x+d<6&&M[x+d]==null)d++;flute(k,t+x*e,d*e*.97,.085)}}return L}
 const e=.155,L=16*e,v=i%8;'B..s.sB.B..s.ss.'.split('').forEach((c,x)=>{if(c==='B')dr('B',t+x*e,.8);if(c==='s')dr('S',t+x*e,.34+rnd()*.08);if(x%2===0&&v>1)dr('h',t+x*e,.05)});if(i%2===0)drone(v<4?-12:v<6?-14:-7,t,L*2,.09);if(v>3){const R=[[0,3,7,10],[0,3,7,12],[-2,2,5,10],[2,5,9,14]][v-4];for(let x=0;x<16;x+=2)pk(R[(x/2*3)%4],t+x*e,.3)}return L}
function sched(){if(!C||!mood||!live||!vol.mus)return;if(nx<C.currentTime){nx=C.currentTime+.15}while(nx<C.currentTime+1.6)nx+=bar(mood,st++,nx)}
function setMood(m){if(m===mood)return;mood=m;st=0;apply();if(!C)return;ambient();nx=C.currentTime+(m==='osada'?1.2:.9);tm??=setInterval(sched,400)}
return{init,play,beat,clang,mood:setMood,set(v){Object.assign(vol,v);apply()},live(v){live=v;apply();if(!C||C.startRendering)return;clearTimeout(this._s);if(v)C.resume?.();else this._s=setTimeout(()=>{if(!live)C.suspend?.()},900)},FX,bar,_:()=>({C,bus}),get ctx(){return C},get cur(){return mood},prep,ambient}})();
