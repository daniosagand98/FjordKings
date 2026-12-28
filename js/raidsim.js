/* DESANT: zasady bitwy bez grafiki. Tu zmieniasz mapę, wieże, perki, skille, pułapki i balans. */
(root=>{
/* MAPY NAJAZDU. Plaże są na dole (z>0), chata jarla na górze; brama i chata stoją zawsze tak samo.
   N: punkty drogi [x,z], NEXT: dokąd dalej (przy rozwidleniu [lewo, prawo]), slots: miejsca na wieże (lewa, prawa, środkowa, przy bramie),
   store: magazyn i wędzarnia, f: przeszkody ['woda'|'skala', x, z, promień], mul: wyrównanie trudności, look: wygląd (js/raid.js).
   Punkty mają na każdej mapie te same nazwy, dlatego pułapki działają wszędzie. */
const BASE={L:[-6.800,12.600],C:[0,13],R:[6.800,12.600],g:[0,-7.900],H:[0,-13]},EN={L:['n1'],C:['n2'],R:['n3'],g:['H']};
const MAPS=[
 {n:'Rozstaje',d:'Trzy ścieżki, które ciągle się krzyżują.',mul:1,look:'laka',N:{n1:[-6.200,8.200],n2:[.2,8.800],n3:[6.200,8.200],m1:[-7,1.700],m2:[-.4,2.900],m3:[6.900,1.600],u1:[-4.300,-4.300],u2:[4.300,-4.300]},NEXT:{n1:['m1','m2'],n2:['m2','m3'],n3:['m2','m3'],m1:['u1'],m2:['u1','u2'],m3:['u2'],u1:['g'],u2:['g']},slots:[[-3.500,5],[3.800,4.900],[0,-1.300],[4.200,-8]],store:[[-7.900,-3.200],[7.900,-3.400]]},
 {n:'Serpentyna',d:'Długa droga zakosami albo skrót pod samymi wieżami.',mul:1.28,look:'wrzos',N:{n1:[-6.400,6.600],n2:[-.4,8.600],n3:[6.600,8.400],m1:[-6.800,1.400],m2:[.2,1.200],m3:[6.800,.4],u1:[-3.800,-4.600],u2:[5.600,-4.600]},NEXT:{n1:['m1'],n2:['n1','m2'],n3:['n2'],m1:['m2'],m2:['u1','m3'],m3:['u2'],u1:['g'],u2:['g']},slots:[[-2.800,4.600],[3.600,4.600],[.4,-2.200],[4.200,-8]],store:[[-8,-3.600],[2.200,-4.300]]},
 {n:'Jezioro',d:'Woda dzieli wyspę na pół. Wybierz brzeg i trzymaj się go.',mul:.95,look:'jezioro',f:[['woda',0,2.200,3.100]],N:{n1:[-6.400,8.400],n2:[0,9],n3:[6.400,8.400],m1:[-7.200,2],m2:[0,-4.200],m3:[7.200,2],u1:[-5.800,-5],u2:[5.800,-5]},NEXT:{n1:['m1'],n2:['m1','m3'],n3:['m3'],m1:['u1','m2'],m2:['g'],m3:['m2','u2'],u1:['g'],u2:['g']},slots:[[-4.400,-2.600],[4.400,-2.600],[0,-2],[3.800,-7.900]],store:[[-8.300,-2],[8.300,-2]]},
 {n:'Kleszcze',d:'Wszyscy wchodzą jedną drogą, a potem okrążają skałę.',mul:1.17,look:'las',f:[['skala',0,1.200,1.700]],N:{n1:[-4.600,8.800],n2:[0,8.400],n3:[4.600,8.800],m1:[-7,1],m2:[0,5.200],m3:[7,1],u1:[-6,-4.600],u2:[6,-4.600]},NEXT:{n1:['m2'],n2:['m2'],n3:['m2'],m1:['u1'],m2:['m1','m3'],m3:['u2'],u1:['g'],u2:['g']},slots:[[-4.600,5.400],[4.600,5.400],[0,-3.400],[4.200,-8]],store:[[-3.600,-1],[3.600,-1]]},
 {n:'Grzbiet',d:'Główna droga biegnie na ukos przez całą wyspę.',mul:1.12,look:'skaly',f:[['skala',-3.200,4.600,1.400]],N:{n1:[-6.600,8.200],n2:[-.6,7.600],n3:[6.600,8.600],m1:[-7,.8],m2:[1.800,3],m3:[7,2.400],u1:[-5,-4.800],u2:[4.400,-3.400]},NEXT:{n1:['m1','n2'],n2:['m2'],n3:['m2','m3'],m1:['u1'],m2:['m1','u2'],m3:['u2'],u1:['g'],u2:['g']},slots:[[-4,-1.500],[4.500,5.400],[.8,-.6],[-4.400,-8]],store:[[-8.300,-4],[7.900,-2.800]]},
 {n:'Wąwóz',d:'Prosto przez środek jest szybko i ciasno. Bokiem dalej, ale spokojniej.',mul:.93,look:'jesien',f:[['skala',-4,5,1.500],['skala',4,5,1.500]],N:{n1:[-7,8.400],n2:[0,8.800],n3:[7,8.400],m1:[-7.600,.6],m2:[0,2.400],m3:[7.600,.6],u1:[-5.600,-5.200],u2:[5.600,-5.200]},NEXT:{n1:['m1','n2'],n2:['m2'],n3:['n2','m3'],m1:['u1'],m2:['g'],m3:['u2'],u1:['g'],u2:['g']},slots:[[-3,1],[3,1],[-2.400,-3.400],[4.200,-8]],store:[[4.400,-3],[-8.300,-3]]}];
for(const m of MAPS){m.N={...BASE,...m.N};m.NEXT={...EN,...m.NEXT};m.f??=[]}
/* starsze miejsca w kodzie i edytor obrony używają pierwszej mapy */
const{N,NEXT,slots:SLOTS,store:STORE}=MAPS[0];
const GATE=[0,-9.100],HALL=[0,-14],SPOTS=['n1','n2','n3','m1','m2','m3','u1','u2'],BEACH={x:8.400,z0:10.600,z1:14.200};
const land=(x,z)=>[Math.max(-BEACH.x,Math.min(BEACH.x,x)),Math.max(BEACH.z0,Math.min(BEACH.z1,z))],first=x=>x<-3.200?'n1':x>3.200?'n3':'n2';
const TOWER={
 luk:{n:'Łucznicza',c:2,d:'Szybkie strzały w jeden cel. Trafia też latających.',hp:1250,dmg:64,as:.85,r:5.900,air:1},
 kat:{n:'Katapulta z łososiami',c:3,d:'Rzadko, daleko i w całą grupę. Nie trafia latających.',hp:1350,dmg:125,as:2.700,r:7.400,spl:1.800},
 lod:{n:'Lodowa',c:3,d:'Co trafi, to na chwilę zamarza.',hp:1350,dmg:82,as:2.100,r:5.700,air:1,frz:1.600},
 mio:{n:'Miodowa',c:2,d:'Oblewa grupę miodem i mocno ją spowalnia. Obrażenia małe.',hp:1350,dmg:62,as:1.600,r:5.500,spl:1.900,slow:2.200},
 kru:{n:'Gniazdo kruków',c:4,d:'Trzy kruki naraz, każdy na inny cel. Bardzo daleki zasięg.',hp:1050,dmg:44,as:2,r:8.200,air:1,n3:3}};
const PERK={
 zasieg:{n:'Sokole oko',c:2,plus:'zasięg +30%',minus:'strzela o 20% wolniej'},
 ogien:{n:'Podpalenie',c:2,plus:'cel płonie przez 3 sekundy',minus:'trafienie słabsze o 15%'},
 odlamki:{n:'Odłamki',c:2,plus:'rani też wrogów obok celu',minus:'trafienie słabsze o 25%'},
 mur:{n:'Gruby mur',c:2,plus:'wytrzymałość +60%',minus:'zasięg mniejszy o 7%'},
 niebo:{n:'Pogromca ptactwa',c:1,plus:'trafia latających z siłą +60%',minus:'naziemnych rani o 15% słabiej'},
 zlodziej:{n:'Złodziej miodu',c:2,plus:'każdy pokonany wróg kradnie atakującemu miód',minus:'wytrzymałość −20%'}};
const SKILL={
 strzaly:{n:'Deszcz strzał',c:2,d:'Gdy w zasięgu jest czterech wrogów, spada na nich grad strzał.'},
 mroz:{n:'Zamrożenie',c:2,d:'Przy połowie wytrzymałości zamraża wszystkich w zasięgu na 3 sekundy.'},
 helga:{n:'Wezwanie Babci Helgi',c:3,d:'Przy 60% wytrzymałości wybiega Babcia Helga z wałkiem.'},
 wybuch:{n:'Ostatnie słowo',c:2,d:'Zburzona wieża wybucha i rani wszystkich obok.'}};
const TRAP={los:{n:'Śliskie łososie',c:2,d:'Grupa przewraca się i leży 3 sekundy.'},dol:{n:'Wilczy dół',c:3,d:'Bardzo mocno rani do trzech naziemnych wrogów.'},chata:{n:'Fałszywa chata',c:2,d:'Udaje cel. Wrogowie tracą na nią czas, a łupu nie ma.'}};
const cost=d=>(d.tw||[]).reduce((s,w)=>s+(w?TOWER[w.t].c+(w.p?PERK[w.p].c:0)+(w.s?SKILL[w.s].c:0):0),0)+(d.tr||[]).reduce((s,q)=>s+(q?TRAP[q.t].c:0),0);
/* tyle spadają łososie i strzały; obrażenia wchodzą dopiero przy uderzeniu w ziemię */
const FALL=.55;
const K=1/17,SP=1/31,DH=1.9,DD=1.75,hyp=Math.hypot;
/* cechy kart przepisywane wprost na wojownika */
const XT=['szar','ogl','zar','tempo','kop','prow','odp','unik','dobij','lan','napiw','jajo','rozp','aur','scd','co','il','dal'];
/* czy wieża albo strażnik widzi tego wojownika */
const wid=e=>!(e.kop&&!e.wy)&&!(e.mgl>0);
class Raid{
 constructor({cards,woj,att,def,rnd,map=0}){this.map=map;const MP=this.M=MAPS[map]||MAPS[0];this.R=rnd||Math.random;this.C=cards;this.W=woj;this.a=att;this.d=def;this.m=[att.m||HB.M0(),def.m||HB.M0()];this.pl=0;this.e=[];this.p=[];this.ev=[];this.t=180;this.id=0;this.honey=(att.honey||24)+Math.round(this.m[0].start);this.horn=0;this.left={};for(const k of att.deck)this.left[k]=2;this.cry=1;this.loot=0;this.over=null;this.boat=0;this.used=0;this.z=[];this.zo=[];
  const m=(def.mul||1)*MP.mul,b=(k,[x,z],hp,r,o)=>this.add({k,s:1,st:1,x,z,hp:hp*m*DH*(def.bhp||1),rad:r,...o});
  b('hala',HALL,3400,2.500,{r:6.200,dmg:62*m*DD,as:1.100,air:1,loot:.35});b('brama',GATE,1700,1.300,{loot:.05});MP.store.forEach((p,i)=>b('sklad',p,950,1.450,{i,loot:.2}));
  (def.tw||[]).forEach((w,i)=>{if(!w)return;const T=TOWER[w.t],q=w.p,o={i,t:w.t,pk:q,sk:w.s,tower:1,r:T.r,dmg:T.dmg*m*DD,as:T.as,air:T.air,spl:T.spl||0,frz:T.frz,slw:T.slow,n3:T.n3,loot:.05,ga:1,aa:1};let hp=T.hp;if(q==='zasieg'){o.r*=1.300;o.as*=1.250}if(q==='ogien'){o.burn=1;o.dmg*=.85}if(q==='odlamki'){o.spl=Math.max(o.spl+.7,1.800);o.dmg*=.75}if(q==='mur'){hp*=1.600;o.r*=.93}if(q==='niebo'){o.air=1;o.aa=1.600;o.ga=.85}if(q==='zlodziej'){o.steal=1;hp*=.8}b('wieza',MP.slots[i],hp,1.150,o)});
  this.tr=(def.tr||[]).filter(Boolean).map(q=>({...q,x:MP.N[q.n][0],z:MP.N[q.n][1],on:1}));for(const q of this.tr)if(q.t==='chata')b('atrapa',[q.x+(q.x>0?1.300:-1.300),q.z-.5],1100,1.500,{loot:0,tq:q});
  for(let i=0;i<(def.guards||0);i++)this.unit(1,'woj',woj,(i%2?1:-1)*(1.500+(i>>1)*1.200),-6.700+(i%3)*.6,m*1.100)}
 add(o){Object.assign(o,{id:++this.id,mx:o.hp,cd:.4+this.R()*.5,ph:this.R()*6,at:0,slow:0,frzT:0,burnT:0,rage:0,stun:0,age:0,dir:o.s?0:Math.PI});this.e.push(o);return o}
 unit(s,k,c,x,z,m,o={}){const A=this.m[s],w=HB.CARD[k]||HB.MAL[k]?HB.pow(A,k):1+(A.g.sil||0),B=(s?1:this.a.hm||1)*(c.k>1?1.100:1);return this.add({k,s,x,z,hp:c.hp*m*w*A.hm*B,dmg:(c.dmg||0)*m*w*A.dm,as:c.as/A.rof,r:c.r>50?c.r*K*1.050*A.rng:c.r*K+.25,far:c.r>50?1:0,sp:(c.sp||0)*SP*A.sm*(s?1:this.a.sm||1),arm:c.arm,boom:c.boom,ramp:c.ramp,hunt:c.hunt,frz:c.frz||0,frb:c.frb,heal:(c.heal||0)*m*w*.45,hr:(c.hr||0)*K,hc:.8,air:c.air,fly:c.fly,bld:c.bld,spl:(c.spl||0)*K*A.spl,miss:c.miss,slw:c.slow?1.500:0,rad:{troll:1.100,taran:1,niedzwiedz:.9,owce:.58,kruki:.58,wilki:.6,tarcze:.6,myszy:.4,kury:.42,pszczola:.35,krasnal:.46,ludzik:.52,mewy:.52,sowa:.55,kozy:.58,dzik:.78,renifer:.85,morsy:.7,kowal:.72,tesciowa:.7,krasnale:.72,katapulta:.95,balon:.95,piernik:1.1,smok:1.15}[k]||.64,m,...Object.fromEntries(XT.filter(q=>c[q]!=null).map(q=>[q,c[q]])),aR:(c.ar||0)*K,...o})}
 price(k){const f=this.m[0].free;return f&&this.pl%f===f-1?0:HB.price(this.m[0],k)}
 can(k){return!this.over&&this.left[k]>0&&this.honey>=this.price(k)}
 /* okrzyk dowódcy z łodzi: raz na najazd leczy i rozpędza całą załogę */
 shout(){const L=this.e.filter(e=>!e.s&&!e.st);if(!this.cry||this.over||!L.length)return false;this.cry--;for(const e of L){e.hp=Math.min(e.mx,e.hp+e.mx*.3*(1+this.m[0].cry));e.rage=7*(1+this.m[0].cry*.5)}this.ev.push({k:'cry'});return true}

 play(k,x,z){if(!this.can(k))return false;const c=this.C[k];if(x==null)return false;const[bx,bz]=land(x,z),go=first(bx);this.honey-=this.price(k);this.left[k]--;this.used++;this.pl++;
  
  const m=this.a.lv(k);if(c.spell){const r=c.rad*K,A=this.m[0],D=c.dmg*m*A.sp;this.ev.push({k:'spell',s:c.spell,x,z,r});const go_=()=>{let L=this.e.filter(e=>hyp(e.x-x,e.z-z)<=r+e.rad*.5);const S=c.spell,B=this.m[1];
   if(HB.LECZY.includes(S)){for(const e of L)if(!e.s&&!(e.life&&S!=='heal')){e.hp=Math.min(e.mx,e.hp+D);if(S==='rage')e.rage=6;if(S==='heal')e.osT=5;if(S==='fog')e.mgl=5*(.5+.5*A.sp);if(S==='wind'){e.wia=5;e.slow=e.frzT=e.stun=0}}return}
   L=L.filter(e=>e.s);
   if(S==='smrod'||S==='krak'){this.zo.push({k:S,x,z,r,l:S==='krak'?5:6,n:0,D});return}
   if(S==='mlot'){const e=L.filter(e=>e.st).sort((a,b)=>b.hp-a.hp)[0];for(const q of L)if(q!==e)this.hit(q,D*.35*(q.st?1:B.aoe));if(e)this.hit(e,D*3.1);return}
   if(S==='bolt'){L=L.sort((a,b)=>b.hp-a.hp).slice(0,3);for(const e of L)this.ev.push({k:'bolt',x:e.x,z:e.z})}for(const e of L){this.hit(e,D*(e.st?(S==='bolt'?1.200:S==='dmg'?2.400:3.200):1)*(e.st?1:B.aoe));if(S==='bolt')e.stun=Math.max(e.stun,.8*A.ctrl);if(S==='ice')e.frzT=Math.max(e.frzT,(e.st?6:3)*A.ctrl*(.5+.5*A.sp))}};if(c.spell==='dmg'||c.spell==='mlot')this.z.push({t:FALL,f:()=>{this.ev.push({k:'land',s:c.spell,x,z,r});go_()}});else go_();return true}
  const n=c.k||1;for(let i=0;i<n;i++){const a=i/n*6.283,d=n>1?.8:0;this.unit(0,k,c,bx+Math.cos(a)*d+(this.R()-.5)*.5,bz+Math.sin(a)*d*.6,m,{to:go,...(c.st?{st:1,life:c.life,sc:1.500,x:bx,sp:0}:{})})}
  if(c.q)this.ev.push({k:'say',x:bx,z:bz,txt:c.q});return true}
 hit(e,d,by){if(e.hp<=0)return;if(!e.s){if(e.osT>0)d*=.75;if(e.osA>0)d*=.8}e.hp-=d;e.hurt=.14;if(e.hp<=0){this.ev.push({k:'die',e});if(e.s)e.st?this.kb=(this.kb||0)+1:this.ku=(this.ku||0)+1;if(!e.st&&this.m[e.s].last&&!e.boom){const R=1.700,q=e.mx*this.m[e.s].last;this.ev.push({k:'boom',x:e.x,z:e.z,r:R,sm:1});for(const o of[...this.e])if(o.s!==e.s&&o.hp>0&&hyp(o.x-e.x,o.z-e.z)<R+o.rad)this.hit(o,q*(o.st?.5:this.m[o.s].aoe))}if(!e.s&&e.jajo){const X=e.x,Z=e.z,q=e.dmg*3.2;this.ev.push({k:'jajo',x:X,z:Z});this.z.push({t:.7,f:()=>{this.ev.push({k:'boom',x:X,z:Z,r:1.5,sm:1});for(const o of[...this.e])if(o.s&&o.hp>0&&!o.fly&&hyp(o.x-X,o.z-Z)<1.5+o.rad)this.hit(o,q)}})}
  if(!e.s&&e.rozp){const[k,n]=e.rozp;for(let i=0;i<n;i++){const a=i/n*6.283;this.unit(0,k,HB.MAL[k],e.x+Math.cos(a)*.6,e.z+Math.sin(a)*.6,e.m,{to:e.to,off:1})}}
  if(e.s&&e.st&&by&&by.napiw){this.honey++;this.ev.push({k:'word',x:by.x,z:by.z,txt:'+miód'})}
  if(e.s){if(e.loot){this.loot+=e.loot;this.honey+=e.tower?2:3;this.ev.push({k:'honey',x:e.x,z:e.z,n:e.tower?2:3})}if(e.sk==='wybuch'){this.ev.push({k:'boom',x:e.x,z:e.z,r:2.800});for(const q of[...this.e])if(!q.s&&hyp(q.x-e.x,q.z-e.z)<2.800)this.hit(q,300*(this.d.mul||1))}}else if(by&&by.steal&&this.honey>0){this.honey=Math.max(0,this.honey-1);this.ev.push({k:'word',x:by.x,z:by.z,txt:'−miód'})}}
  else if(e.tower&&!e.skd){if(e.sk==='mroz'&&e.hp<e.mx*.5){e.skd=1;this.ev.push({k:'frost',x:e.x,z:e.z,r:e.r});for(const q of this.e)if(!q.s&&hyp(q.x-e.x,q.z-e.z)<e.r)q.frzT=3}if(e.sk==='helga'&&e.hp<e.mx*.6){e.skd=1;const h=this.unit(1,'helga',this.C.helga,e.x,e.z+1.800,(this.d.mul||1)*1.050);this.ev.push({k:'say',x:h.x,z:h.z,txt:'Kto depcze mi grządki?!'})}}}
 strike(u,t,x=t.x,z=t.z){if(u.miss&&this.R()<u.miss){this.ev.push({k:'word',x,z,txt:'pudło'});return}const A=this.m[u.s],kd=u.tower?(u.spl&&u.t!=='luk'&&u.t!=='kru'?'aoe':'arrow'):u.k==='hala'?'arrow':u.spl?'aoe':u.far?'arrow':'melee';
  const f=(e,q)=>{if(e.unik&&this.R()<e.unik){if(this.R()<.35)this.ev.push({k:'word',x:e.x,z:e.z,txt:'pudło'});return}const B=this.m[e.s],d=HB.hitCalc(u,e,q*(u.tower?(e.fly?u.aa:u.ga):u.bld?.82:u.k==='skald'&&e.st?1.250:1),kd,A,B);this.hit(e,d,u);if(u.dobij&&e.hp>0&&e.hp<e.mx*(e.k==='hala'?u.dobij*.3:u.dobij)){this.ev.push({k:'word',x:e.x,z:e.z,txt:'Ciach!'});this.hit(e,e.hp+1,u)}if(u.zar&&e.hp>0){e.burnT=3;e.burnD=u.dmg*u.zar*(e.st?1:B.aoe)}if(!u.st&&A.ls&&u.hp>0)u.hp=Math.min(u.mx,u.hp+d*A.ls);if(!u.st&&!u.far&&!e.st&&B.thorn)this.hit(u,d*B.thorn);if(e.st){/* zamrażający wojownik (Ciotka) zatrzymuje też wieże i chatę; po odmrożeniu budynek ma chwilę odporności */if(u.frz&&!u.s&&(e.tower||e.k==='hala')&&!(e.imm>0)){const q=u.frz*(u.frb||1)*A.ctrl;e.frzT=Math.max(e.frzT,q);e.imm=q+1.2}return}const k=A.ctrl*B.tough;if(u.frz&&!(e.imm>0)){e.frzT=Math.max(e.frzT,u.frz*k);e.imm=u.frz*k+(u.tower?0:1.400)}if(u.slw)e.slow=Math.max(e.slow,u.slw*k);if(u.burn){e.burnT=3;e.burnD=u.dmg*.22}};
  if(u.szar&&u.bieg>1.6){u.bieg=0;this.ev.push({k:'szarza',x:t.x,z:t.z});f(t,u.dmg*u.szar);return}u.bieg=0;
  if(u.tempo)u.tm=Math.min(9,(u.tm||0)+1);
  if(u.ogl&&(u.on=(u.on||0)+1)%u.ogl===0&&t.hp>0){t.stun=Math.max(t.stun,1.2*A.ctrl*(t.s?1:this.m[0].tough));this.ev.push({k:'word',x:t.x,z:t.z,txt:'BONG!'})}
  if(u.lan){let o=t,q=u.dmg;const D=new Set([t]),P=[[u.x,u.z],[t.x,t.z]];f(t,q);for(let i=1;i<u.lan;i++){let b=null,m=5.2;for(const e of this.e)if(e.s!==u.s&&e.hp>0&&!D.has(e)){const d=hyp(e.x-o.x,e.z-o.z)-e.rad-o.rad;if(d<m){m=d;b=e}}if(!b)break;D.add(b);P.push([b.x,b.z]);q*=.7;f(b,q);o=b}this.ev.push({k:'iskra',P});return}
  if(u.ramp){u.rn=u.rt===t.id?Math.min(6,(u.rn||0)+1):0;u.rt=t.id;f(t,u.dmg*(1+u.ramp*u.rn));return}
  if(u.boom){const R=u.spl;this.ev.push({k:'boom',x:u.x,z:u.z,r:R});for(const e of[...this.e])if(e.s!==u.s&&!e.fly&&hyp(e.x-u.x,e.z-u.z)<R+e.rad)f(e,u.dmg*(e.st?1.700:1));this.hit(u,1e9);return}
  if(u.spl){for(const e of[...this.e])if(e.s!==u.s&&(!e.fly||u.air)&&!(e.kop&&!e.wy)&&!(u.bld&&!e.st)&&hyp(e.x-x,e.z-z)<u.spl+(e.st?e.rad:0))f(e,e===t?u.dmg:u.dmg*.7)}else if(t.hp>0)f(t,u.dmg)}
 /* droga: punkt, który wojownik już minął (po walce albo w tłoku), jest pomijany, więc nikt się nie cofa; przed zakrętem ścina róg łukiem */
 way(u,brama){const N=this.M.N;let n=N[u.to],q=null;for(let g=0;g<6;g++){n=N[u.to];const o=this.M.NEXT[u.to];if(!o||u.to==='g'&&brama){q=null;break}const nx=o[o.length>1&&this.horn>0?1:0];q=N[nx];const dx=u.x-n[0],dz=u.z-n[1],d=hyp(dx-u.ox,dz),ex=q[0]-n[0],ez=q[1]-n[1],el=hyp(ex,ez)||1,past=(dx*ex+dz*ez)/el,near=d<.7;if(!near&&!(past>.15&&(u.off||d<1.700)&&this.clear(u.x,u.z,q[0],q[1])))break;u.to=nx}u.off=0;const d=hyp(n[0]+u.ox-u.x,n[1]-u.z),k=q&&d<2.200?(1-d/2.200)*.45:0;return[n[0]+u.ox+(q?(q[0]-n[0])*k*.5:0),n[1]+(q?(q[1]-n[1])*k*.5:0)]}
 /* czy na prostej do celu nie ma wody ani skały */
 clear(x,z,X,Z){const dx=X-x,dz=Z-z,l=dx*dx+dz*dz||1;for(const f of this.M.f){const t=Math.max(0,Math.min(1,((f[1]-x)*dx+(f[2]-z)*dz)/l));if(hyp(x+dx*t-f[1],z+dz*t-f[2])<f[3]+.5)return false}return true}
 pct(){return Math.round(Math.min(1,this.loot+.0001)*100)}
 step(dt){if(this.over)return;this.t-=dt;for(const q of this.z)if((q.t-=dt)<=0)q.f();this.z=this.z.filter(q=>q.t>0);
  for(const q of this.zo){q.l-=dt;if((q.n-=dt)>0)continue;const L=this.e.filter(e=>e.s&&e.hp>0&&hyp(e.x-q.x,e.z-q.z)<=q.r+e.rad*.5),c=this.m[0].ctrl;if(q.k==='smrod'){q.n=.5;for(const e of L){this.hit(e,q.D/12*(e.st?2.300:this.m[1].aoe));e.slow=Math.max(e.slow,.8*c)}}else{q.n=.8;for(const e of L.sort((a,b)=>b.st-a.st||b.hp-a.hp).slice(0,3)){this.hit(e,q.D/12*(e.st?2.200:1));e.stun=Math.max(e.stun,.55*c);this.ev.push({k:'macka',x:e.x,z:e.z})}}}this.zo=this.zo.filter(q=>q.l>0);
  const E=this.e;for(const a of E)if(a.aur&&a.hp>0){const o=a.aur==='osl';for(const e of E)if(o?!e.s&&!e.st&&e!==a:e.s&&(e.tower||e.k==='hala'))if(hyp(e.x-a.x,e.z-a.z)<a.aR+e.rad)e[o?'osA':'str']=.25}
  const hala=E.find(e=>e.k==='hala'),brama=E.find(e=>e.k==='brama');
  for(const u of[...E]){if(u.hp<=0)continue;u.age+=dt;u.w=0;if(u.imm>0)u.imm-=dt;u.at=Math.max(0,u.at-dt*3.500);u.hurt=Math.max(0,(u.hurt||0)-dt);u.slow=Math.max(0,u.slow-dt);u.rage=Math.max(0,u.rage-dt);if(u.odp)u.slow=u.frzT=u.stun=0;for(const q of['mgl','osT','osA','wia','str'])if(u[q]>0)u[q]-=dt;if(u.burnT>0){u.burnT-=dt;this.hit(u,u.burnD*dt);if(u.hp<=0)continue}if(u.frzT>0||u.stun>0){u.frzT-=dt;u.stun-=dt;u.mv=0;continue}
   const f=(u.slow>0?.5:1)*(u.rage>0?1.450:1)*(u.str>0?.7:1);u.cd-=dt*f;u.mv=0;if(u.heal&&(u.hc-=dt)<=0){u.hc=1.600;let n=0;for(const e of E)if(e.s===u.s&&!e.st&&e.hp<e.mx&&hyp(e.x-u.x,e.z-u.z)<u.hr){e.hp=Math.min(e.mx,e.hp+u.heal);n=1}if(n)this.ev.push({k:'heal',x:u.x,z:u.z,r:u.hr})}
   if(u.life){u.hp-=u.mx/u.life*dt;u.sc-=dt;if(u.sc<=0){u.sc=u.scd||5;for(let i=0;i<(u.il||1);i++)this.unit(0,u.co||'woj',u.co?HB.MAL[u.co]:this.W,u.x+(u.il?i-.5:0),u.z-1,u.m,{to:first(u.x)})}if(u.hp<=0)this.ev.push({k:'die',e:u});continue}
   if(u.tower||u.k==='hala'){const L=E.filter(e=>!e.s&&e.hp>0&&wid(e)&&(!e.fly||u.air)&&hyp(e.x-u.x,e.z-u.z)<u.r+e.rad*.5).sort((a,b)=>(b.prow||0)-(a.prow||0)||a.z-b.z);if(u.sk==='strzaly'&&!u.skd&&L.length>3){u.skd=1;const c=L[0];/* łucznicy celują tam, gdzie grupa dobiegnie */const ld=c.mv&&!(c.frzT>0)?c.sp*(c.slow>0?.5:1)*(c.rage>0?1.450:1)*FALL:0,x=c.x+Math.sin(c.dir)*ld,z=c.z+Math.cos(c.dir)*ld;this.ev.push({k:'arrows',x,z,r:2.500});this.z.push({t:FALL,f:()=>{this.ev.push({k:'land',s:'arrows',x,z,r:2.500});for(const e of[...this.e])if(!e.s&&hyp(e.x-x,e.z-z)<2.500)this.hit(e,160*(this.d.mul||1),u)}})}if(L.length&&u.cd<=0){u.cd=u.as;u.at=1;for(let i=0;i<(u.n3||1);i++)if(L[i])this.p.push({u,T:L[i],k:u.k==='hala'?'luk':u.t,x:u.x,z:u.z,y:u.k==='hala'?4:3.400,t:0,l:(u.t==='kat'?.95:u.t==='kru'?.75:.35)*(.5+hyp(L[i].x-u.x,L[i].z-u.z)/12)})}continue}
   if(u.st)continue;
   let T=null,D=1e9;for(const e of E){if(e.s===u.s||e.hp<=0||(e.fly&&!u.air)||(u.bld&&!e.st)||(u.s&&(e.life||!wid(e))))continue;const d=hyp(e.x-u.x,e.z-u.z)-e.rad-u.rad*.5;if(d>(u.s?4.700:u.hunt?(e.far?7:4):e.st?(u.dal?u.r:u.fly?4.500:3.100):u.far?u.r:3)&&!(e===hala&&(!brama||u.fly)&&d<7))continue;if(!u.fly&&!u.s&&e===hala&&brama)continue;const w=d+(e.st?1.200:0)-(u.hunt&&e.far?5:0);if(w<D){D=w;T=e}}
   let tx,tz;if(T){u.off=1;const d=hyp(T.x-u.x,T.z-u.z)-T.rad-u.rad*.5;if(d<=u.r){u.dir=Math.atan2(T.x-u.x,T.z-u.z);/* zamach przed ciosem, tylko do rysowania */if(!u.far)u.w=Math.max(0,1-u.cd/.3);if(u.cd<=0){u.w=0}if(u.kop&&!u.wy){u.wy=1;u.cd=.35;this.ev.push({k:'kopiec',x:u.x,z:u.z})}if(u.cd<=0){u.cd=u.as*(u.tempo?.93**(u.tm||0):1);u.at=1;if(u.far)this.p.push({u,T,k:{skald:'nuta',ciotka:'lod',szaman:'hon',procarz:'kam',piromanka:'ogn',smok:'ogn',sowa:'pio',katapulta:'kol',elektryk:'isk',norna:'noz'}[u.k]||'strz',x:u.x,z:u.z,y:1,t:0,l:u.k==='katapulta'?.7:u.k==='elektryk'?.05:.12+d/16});else this.strike(u,T)}continue}tx=T.x;tz=T.z}
   else if(u.s){if(u.hx==null){u.hx=u.x;u.hz=u.z}if(hyp(u.hx-u.x,u.hz-u.z)<.3)continue;tx=u.hx;tz=u.hz}
   else if(u.fly){tx=HALL[0];tz=HALL[1];let m=1e9;for(const e of E)if(e.tower){const d=hyp(e.x-u.x,e.z-u.z);if(d<m){m=d;tx=e.x;tz=e.z}}}
   else{u.ox??=(this.R()-.5)*1.100;[tx,tz]=this.way(u,brama)}
   const dx=tx-u.x,dz=tz-u.z,d=hyp(dx,dz)||1,v=Math.min(d,u.sp*f*(u.wia>0?1.900:1)*(u.szar&&u.bieg>.6?1.400:1)*dt);if(u.szar)u.bieg=(u.bieg||0)+dt;u.x+=dx/d*v;u.z+=dz/d*v;u.ph+=v*3.400;u.mv=1;/* obrót jest płynny, bez szarpnięć na zakrętach */const w=Math.atan2(dx,dz),q=Math.atan2(Math.sin(w-u.dir),Math.cos(w-u.dir)),k=dt*7;u.dir+=Math.max(-k,Math.min(k,q))}
  for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j];if(a.st&&b.st||!!a.fly!==!!b.fly)continue;if((a.st&&a.life)||(b.st&&b.life))continue;const dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz)||.05,m=(a.rad+b.rad)*.85;if(d<m){const q=(m-d)/d*.5;if(!a.st){a.x-=dx*q;a.z-=dz*q}if(!b.st){b.x+=dx*q;b.z+=dz*q}}}
  for(const q of this.tr){if(!q.on||q.t==='chata')continue;const L=E.filter(e=>!e.s&&!e.fly&&!e.st&&e.hp>0&&!(e.kop&&!e.wy)&&hyp(e.x-q.x,e.z-q.z)<1.600);if(!L.length)continue;q.on=0;this.ev.push({k:'trap',t:q.t,x:q.x,z:q.z});if(q.t==='los')for(const e of E)if(!e.s&&!e.fly&&!e.st&&!e.odp&&!(e.kop&&!e.wy)&&hyp(e.x-q.x,e.z-q.z)<2.500)e.stun=3;if(q.t==='dol')for(const e of L.sort((a,b)=>b.hp-a.hp).slice(0,3))this.hit(e,760*(this.d.mul||1))}
  for(const p of this.p){p.t+=dt;if(p.t>=p.l){p.dead=1;if(p.T.hp>0||p.u.spl)this.strike(p.u,p.T);if(p.k==='kat'||p.k==='mio')this.ev.push({k:'splash',t:p.k,x:p.T.x,z:p.T.z,r:p.u.spl})}}this.p=this.p.filter(p=>!p.dead);this.e=E.filter(e=>e.hp>0);
  if(!this.e.some(e=>e.k==='hala')){this.loot=1;this.over='win'}else if(this.t<=0)this.over='end';else if(this.used&&!this.e.some(e=>!e.s)&&!this.p.length&&!this.z.length&&!this.zo.length&&!this.a.deck.some(k=>this.can(k)&&!this.C[k].spell))this.over='end'}
}
/* losowa, ale zawsze ta sama obrona przeciwnika numer i */
const foeDef=(i,name)=>{let s=(i===6?36:i)*7919+13;const r=()=>(s=s*16807%2147483647)/2147483647,pk=o=>Object.keys(o)[r()*Object.keys(o).length|0],n=Math.min(4,2+(i>0)+(i>2)),tw=[null,null,null,null],ord=[2,0,1,3];for(let j=0;j<n;j++)tw[ord[j]]={t:i<1?'luk':pk(TOWER),p:i>1&&r()<.2+i*.07?pk(PERK):null,s:i>2&&r()<.05+i*.065?pk(SKILL):null};const tr=[];if(i>1)tr.push({t:pk(TRAP),n:SPOTS[r()*8|0]});if(i>6)tr.push({t:'dol',n:['u1','u2'][r()*2|0]});return{tw,tr,mul:.74*1.125**i*(i>9?1.0133**(i-9):1)*(i>26?1+.02*(i-25):1)*([1.05,1,1,1,1,.97,.89,1.02,1.03,1][i]||1),guards:Math.min(5,i/2.500|0)}};
/* wyścig na żywo: z tego samego ziarna obaj gracze dostają tę samą mapę, obronę i los. Siły są wyrównane: karty obu mają poziom RLV, bez premii bohatera */
const RLV=6,rng=s=>{let a=s>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const raceDef=seed=>{const r=rng(seed*7919+11),pk=o=>{const K=Object.keys(o);return K[r()*K.length|0]},tw=[null,null,null,null];tw[2]={t:pk(TOWER),p:pk(PERK),s:null};tw[0]={t:pk(TOWER),p:null,s:pk(SKILL)};tw[r()<.5?1:3]={t:pk(TOWER),p:null,s:null};return{map:r()*MAPS.length|0,def:{tw,tr:[{t:pk(TRAP),n:SPOTS[r()*8|0]}],mul:RMUL,guards:1}}},RMUL=1.1;
root.RS={RLV,rng,raceDef,MAPS,BEACH,land,N,NEXT,SLOTS,STORE,GATE,HALL,SPOTS,TOWER,PERK,SKILL,TRAP,cost,Raid,foeDef};
})(typeof window==='undefined'?globalThis:window);
