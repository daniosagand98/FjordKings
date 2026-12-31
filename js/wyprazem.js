/* WYPRAWA W GRUPIE (od 2 do 6 osób): grę prowadzi telefon gospodarza (WYS.Gra, numer 0), a telefony gości (RAZEM.Gosc) budują z tego samego ziarna
   tę samą mapę, same ruszają swoim bohaterem i rysują to, co przyśle gospodarz: kilka razy na sekundę stan bohaterów i wrogów oraz lista zdarzeń.
   RAZEM.Lacze pilnuje rozmowy: powitanie, start, stan, ruch, pożegnanie. Kanały: główny (gospodarz -> wszyscy) i osobny dla każdego gościa (gość -> gospodarz),
   dzięki temu wiadomości jest kilka razy mniej. Test bez ekranu: node analiza/wyp2.js */
(root=>{
const{Gra,WR,nocT,plyn}=root.WYS,/* co ile ms leci stan (gospodarz) i ruch (gość). Im więcej osób, tym rzadziej: serwer przyjmuje ograniczoną liczbę wiadomości na sekundę, a postaci i tak idą płynnie (WYS.plyn) */CO=n=>n>4?190:n>2?150:100,/* gość w dużej grupie pisze jeszcze trochę rzadziej, bo razem jest ich pięciu */CG=n=>n>4?235:CO(n),KN=Object.keys(WR),r2=v=>Math.round(v*100)/100,hyp=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const zaok=o=>{const q={};for(const k in o){const v=o[k];if(k==='e'||k==='o'||k==='i'||v===undefined||typeof v==='object')continue;q[k]=typeof v==='number'?r2(v):v}return q};
/* wszystko, co leży na polanie: gość dostaje to przy wejściu, bo mogła się zmienić, gdy go tam nie było */
const migawka=p=>({O:p.O.map(o=>({...zaok(o),s:Math.min(.99,r2(o.s||0))})),I:p.I.map(zaok),c:p.cz?1:0,k:p.krag?1:0});
/* zdarzenie z gry -> to, co leci do gości; g: numer polany, na której się stało */
const pakZ=(e,g)=>{const q=pak1(e,g);if(q)q.g=e.g??g.h.p.nr;return q},pak1=(e,g)=>{switch(e.k){case'polana':return{k:e.k,p:e.p,od:e.od,w:e.w,n:e.n?1:0,s:migawka(g.M[e.p])};case'zona':return{k:e.k,q:zaok(e.q)};case'strz':return{k:e.k,p:zaok(e.p)};case'rzecz':return{k:e.k,i:zaok(e.i)};case'mam':return{k:e.k,id:e.i.id,w:e.w};case'jest':case'pada':return{k:e.k,id:e.e.id,r:KN.indexOf(e.e.k),x:r2(e.e.x),z:r2(e.e.z),m:r2(e.e.mx)};case'traf':return{k:e.k,id:e.e.id,n:e.n,x:r2(e.x),z:r2(e.z)};case'rab':case'kuj':case'drzewo':case'ruda':case'skrzynka':case'zgaslo':return{k:e.k,id:e.o.id,w:e.w};case'ognisko':return{k:e.k,o:zaok(e.o)};default:return zaok(e)}};
/* stan: wspólne rzeczy, wszyscy bohaterowie (z numerem polany) i każda polana, na której jest jakiś gość */
const stanG=(g,ev)=>({t:r2(g.t),f:r2(g.poch),H:g.H.map(h=>h.brak?0:[r2(h.x),r2(h.z),r2(h.dir),h.mv?1:0,r2(h.hp),h.lezy,r2(h.rat),r2(h.mx),h.p.nr,Math.round(h.pkt||0)]),l:[r2(g.lup.w),r2(g.lup.z),r2(g.lup.s),g.item,r2(g.xp)],
 G:[...new Set(g.H.filter((h,i)=>i&&!h.brak).map(h=>h.p))].map(p=>{const q=p===g.p?g:p;return[p.nr,q.open?1:0,r2(q.krt||0),q.E.filter(e=>e.hp>0).map(e=>[e.id,KN.indexOf(e.k),r2(e.x),r2(e.z),r2(e.dir),r2(e.hp/e.mx),r2(Math.max(0,e.wt)),r2(Math.max(0,e.st)),e.co||0,r2(e.ce||0),e.mv,r2(e.at)])]}),e:ev});
/* ruch gościa numer i dociera do gospodarza */
const odGosc=(g,m,i=1)=>{const h=g.H[i];if(!h||h.brak||g.over)return;/* gość jest gdzie indziej, niż myśli: zgubiła się wiadomość o przejściu, więc leci jeszcze raz */if(m.p!==h.p.nr){if((h.zle=(h.zle||0)+1)>4){h.zle=0;g.ev.push({k:'polana',w:i,od:-2,n:0,p:h.p.nr,g:h.p.nr})}return}h.zle=0;if(!h.lezy){if(h.nx==null){h.x=m.x;h.z=m.z}h.nx=cl(+m.x||0,-g.A-2,g.A+2);h.nz=cl(+m.z||0,-g.B-2,g.B+2);h.ndir=+m.d||0;h.nmv=m.v?1:0}if(m.a?.length){g.w(h.p,()=>{for(const a of m.a)if(a==='u'){if(g.unik(0,0,h))h.ut=.22}else if(a==='o')g.umiej(h)});g.na(g.h.p)}};
/* gość */
class Gosc extends Gra{
 step(dt,jx=0,jz=0){if(this.over)return;this.t+=dt;this.noc=this.T.ar?0:nocT(this.t);this.K=this.H.filter(h=>h.p===this.p&&!h.brak);for(const h of this.K)this.idzie(h,dt,h===this.h?jx:0,h===this.h?jz:0);
  for(const e of this.E){e.hurt=Math.max(0,e.hurt-dt);e.at=Math.max(0,e.at-dt*3);e.wt=Math.max(0,e.wt-dt);if(e.sx!=null)plyn(e,e.sx,e.sz,dt,e.mv||e.st>0)}
  for(const p of this.P){p.t+=dt;p.x+=p.dx*p.v*dt;p.z+=p.dz*p.v*dt;if(p.t>p.l||Math.abs(p.x)>this.A+.3||Math.abs(p.z)>this.B+.3||this.O.some(o=>o.k==='skala'&&hyp(p.x-o.x,p.z-o.z)<o.r+.08)||(p.moj?this.E.some(e=>hyp(p.x-e.x,p.z-e.z)<e.r+p.r):this.K.some(h=>!h.lezy&&hyp(p.x-h.x,p.z-h.z)<h.r+p.r)))p.x9=1}this.P=this.P.filter(p=>!p.x9);
  for(const q of this.Z)q.t+=dt;this.Z=this.Z.filter(q=>q.t<q.l);for(const o of this.O)if(o.k==='ogien')o.t+=dt;
  for(const i of this.I){i.t+=dt;if(i.k==='jagody')continue;if(i.vx){i.x=cl(i.x+i.vx*dt,-this.A+.3,this.A-.3);i.z=cl(i.z+i.vz*dt,-this.B+.3,this.B-.3);i.vx*=1-4*dt;i.vz*=1-4*dt;if(i.t>.4)i.vx=0}const h=this.bliski(i.x,i.z),d=hyp(i.x-h.x,i.z-h.z);if(i.t>.35&&d>.4&&d<(this.open?14:2)){const v=Math.min(d,(7+i.t*13)*dt);i.x+=(h.x-i.x)/d*v;i.z+=(h.z-i.z)/d*v}}}
 unik(jx,jz){const r=super.unik(jx,jz);if(r)this.akc.push('u');return r}
 ognisko(){if(!this.mozeOgn()||this.h.lezy)return 0;this.akc.push('o');return 1}
 umiej(){const h=this.h,u=root.WYS.UM[h.um];if(!u||h.um==='ogn')return this.ognisko();if(this.over||h.lezy||h.uk>0)return 0;h.uk=u.c;this.akc.push('o');return 1}
 get akc(){return this._a??=[]}
 ruchDo(){const h=this.h,a=this.akc;this._a=[];return{p:this.p.nr,x:r2(h.x),z:r2(h.z),d:r2(h.dir),v:h.mv?1:0,a}}
 wrog9(id,r,x,z,m){const k=KN[r]||'owca',W=WR[k],e={k,W,x,z,sx:x,sz:z,hp:m||1,mx:m||1,r:W.r,dir:0,cd:0,st:0,wt:0,hurt:0,mv:0,ph:id,at:0,id,nr:0};this.E.push(e);return e}
 /* wchodzę na polanę p; s: jej migawka od gospodarza */
 wejde(p,od,n,s){const h=this.h,A=this.A,B=this.B;h.p=p;p.odw=1;p.cz=s.c;p.O=s.O;p.N=s.O.filter(o=>['drzewo','ruda','skrzynka','skrzynia'].includes(o.k));p.I=s.I;p.krag=s.k?{x:0,z:B*.35}:null;p.E=[];p.P=[];p.Z=[];p.fale=[];p.open=s.c;p.krt=0;this.pn++;h.x=od===1?-A+.7:od===3?A-.7:0;h.z=od===0?B-.7:od===2?-B+.7:0;h.ut=0;h.inv=.5;if(od<-1)this.rs=1;this.p=null;this.na(p);this.ev.push({k:'polana',w:h.i,od,n,p:p.nr,g:p.nr})}
 /* stan od gospodarza */
 od(m){const ja=this.o.ja,ob=id=>this.O.find(o=>o.id===id),wr=id=>this.E.find(e=>e.id===id),H=this.H;
  for(const e of m.e||[]){const k=e.k;
   if(k==='polana'){const p=this.M[e.p];if(!p||e.w<0)continue;const h=H[e.w];if(e.w===ja){if(this.p!==p||e.od<-1)this.wejde(p,e.od,e.n,e.s)}else{p.odw=1;if(h){h.p=p;h.nx=null}this.ev.push({k,w:e.w,p:e.p,od:e.od,n:e.n,g:e.g})}for(let i=0;i<4;i++){const q=this.sas(p,i);if(q)q.wid=1}continue}
   /* inna polana: liczy się tylko to, co widać na mapie, i kto padł */if(e.g!==this.p.nr&&k!=='wygrana'&&k!=='padl'&&k!=='czas'){const p=this.M[e.g];if(k==='czysto'&&p){p.cz=1;if(p.typ==='szef')p.krag={x:0,z:this.B*.35};this.ev.push({k:'mapa'})}else if(k==='lezy'||k==='wstal')this.ev.push(e);continue}
   else if(k==='zona')this.Z.push({...e.q,t:0});else if(k==='strz')this.P.push({...e.p,t:0});else if(k==='rzecz')this.I.push({...e.i,t:0});
   else if(k==='mam'){const i=this.I.find(i=>i.id===e.id);if(i){this.I=this.p.I=this.I.filter(q=>q!==i);this.ev.push({k,i,w:e.w})}}
   else if(k==='jest')this.ev.push({k,e:wr(e.id)||this.wrog9(e.id,e.r,e.x,e.z,e.m)});
   else if(k==='pada'){const q=wr(e.id)||{W:WR[KN[e.r]],x:e.x,z:e.z};q.hp=0;this.E=this.E.filter(a=>a!==q);this.ev.push({k,e:q})}
   else if(k==='traf'){const q=wr(e.id);if(q)q.hurt=.12;this.ev.push({...e,e:q})}
   else if(k==='rab'||k==='kuj'){const o=ob(e.id);if(H[e.w])H[e.w].at=1;if(o){o.hp--;o.tr=.3;this.ev.push({k,x:o.x,z:o.z,o})}}
   else if(k==='drzewo'||k==='ruda'||k==='skrzynka'){const o=ob(e.id);if(o){this.usun(o);this.ev.push({k,o})}}
   else if(k==='ognisko'){this.O.push(e.o);this.ev.push(e)}else if(k==='zgaslo'){const o=ob(e.id);if(o){this.O=this.p.O=this.O.filter(q=>q!==o);this.ev.push({k,o})}}
   else if(k==='czysto'){if(!this.p.cz)this.czysto()}
   /* swój unik gość już zrobił u siebie */else if(k==='unik'&&e.w===ja);
   else{const h=H[e.w];if(k==='rzut'&&h)h.at=1;if(k==='au'&&h)h.inv=.55;if(k==='unik'&&h)h.ut=.19;if(k==='zimno'&&h)h.zim=e.l;if(k==='miod')for(const q of this.K)if(!q.lezy&&hyp(q.x-e.x,q.z-e.z)<2.4){q.sza=root.WYS.UM.mio.l;q.zim=0}if(k==='tarcza')for(const q of this.K)if(!q.lezy&&hyp(q.x-e.x,q.z-e.z)<2.4)q.ta=root.WYS.UM.tar.l;if(k==='okrzyk')this.P=this.P.filter(p=>p.moj||hyp(p.x-e.x,p.z-e.z)>4.8);if(k==='wygrana')this.over='wygrana';if(k==='czas')this.over='czas';if(k==='padl')this.over='koniec';this.ev.push(e)}}
  const G_=(m.G||[]).find(q=>q[0]===this.p.nr);if(G_&&G_[1]&&!this.open&&!this.p.cz)this.czysto();
  this.t=Math.abs(this.t-m.t)>.6?m.t:this.t+(m.t-this.t)*.1;this.poch=m.f;if(G_)this.krt=G_[2];[this.lup.w,this.lup.z,this.lup.s,this.item,this.xp]=m.l;
  (m.H||[]).forEach((q,i)=>{const h=H[i];if(!h)return;if(!q){if(!h.brak){h.brak=1;h.lezy=1;this.ev.push({k:'brak',w:i})}return}const[x,z,d,v,hp,le,ra,mx,pn,pk]=q;h.pkt=pk||0;if(i===ja){/* gdzie widzi mnie gospodarz: gdy to nie to samo co u mnie, Lacze.takt od razu to naprawia */this.wi=[x,z,pn];if(this.p.nr===pn&&(this.rs||le&&!h.lezy)){this.rs=0;h.x=x;h.z=z}}else{if(this.M[pn]&&h.p!==this.M[pn]){h.p=this.M[pn];h.nx=null}if(h.nx==null){h.x=x;h.z=z}h.nx=x;h.nz=z;h.ndir=d;h.nmv=v}h.hp=hp;h.lezy=le;h.rat=ra;h.mx=mx});
  this.K=H.filter(h=>h.p===this.p&&!h.brak);if(!G_)return;const S=new Set();for(const[id,r,ex,ez,di,hf,wt,st,co,ce,mv,at]of G_[3]){S.add(id);const e=wr(id)||this.wrog9(id,r,ex,ez,1);e.sx=ex;e.sz=ez;e.dir=di;e.hp=hf*e.mx;e.wt=wt;e.st=st;e.co=co;e.ce=ce;e.mv=mv;if(at>e.at)e.at=at}this.E=this.E.filter(e=>S.has(e.id))}
}
/* rozmowa telefonów. o: ja (0 gospodarz), ile osób, dane (premie i wygląd), kanal(końcówka, odbiór) -> {wyslij(typ,dane),zamknij()}, umowa(lista danych), start(umowa, lista danych), wyszedl(numer), padl(czemu) */
const nowsza=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++)if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0);return false};
class Lacze{
 constructor(o){this.o=o;this.ja=o.ja;this.on=1;this.z=[];this.g=null;this.byl=new Set();this.t0=Date.now();this.D=Array(o.ile).fill(null);this.D[o.ja]=o.dane;this.ost=Array(o.ile).fill(0);
  this.kg=o.kanal('',(t,d)=>this.odb(t,d,0));this.kk=[];if(this.ja===0)for(let i=1;i<o.ile;i++)this.kk[i]=o.kanal(':'+i,(t,d)=>this.odb(t,d,i));else this.kk[this.ja]=o.kanal(':'+this.ja,()=>{});
  this.wit=setInterval(()=>this.czesc(),600);this.czesc()}
 /* powitanie: goście wołają na swoich kanałach, gospodarz zbiera wszystkich, a po 12 sekundach rusza z tymi, którzy są */
 czesc(){if(!this.on)return;const t=Date.now()-this.t0;
  if(this.ja){if(this.st)return clearInterval(this.wit);if(t>3e4)return this.padl('brak');this.kk[this.ja].wyslij('czesc',this.o.dane);return}
  if(!this.st){const sa=this.D.filter(Boolean).length;if(sa<this.o.ile&&(t<12e3||sa<2))return t>3e4?this.padl('brak'):0;const L=this.D.map(d=>d||0);this.st={...this.o.umowa(L.filter(Boolean)),L,wer:this.o.wer};this.kg.wyslij('start',this.st);this.o.start(this.st,L);this.ts=Date.now()}
  /* dopóki ktoś nie potwierdził ruchem, start leci jeszcze raz */else if(Date.now()-this.ts>15e3||this.D.every((d,i)=>!i||!d||this.ost[i]>this.ts))clearInterval(this.wit);else this.kg.wyslij('start',this.st)}
 odb(t,d,i){if(!this.on)return;/* ruch gościa kanałem głównym: jego własny kanał właśnie milczy */if(!this.ja&&!i&&t==='ruch'){i=d?.i|0;if(i<1||i>=this.o.ile)return}this.ost[i]=Date.now();
  if(this.ja===0){if(t==='czesc'){/* inna wersja gry zbudowałaby inną mapę, więc taki telefon nie rusza z nami */if(d?.v!==this.o.wer){this.kg.wyslij('wersja',{i,v:this.o.wer});if(!this.zl?.has(i)){(this.zl??=new Set()).add(i);this.o.stara?.(i)}return}if(!this.st)this.D[i]=d;else if(this.D[i])this.kg.wyslij('start',this.st)}else if(t==='pa')this.odszedl(i);else if(t==='ruch'&&this.g){this.byl.add(i);odGosc(this.g,d,i)}}
  else if(t==='wersja'){if(d.i===this.ja&&!this.st)this.padl(nowsza(this.o.wer,d.v)?'gosp':'stara')}
  else if(t==='start'){if(!this.st){if(d.wer!==this.o.wer)return this.padl('gosp');if(!d.L?.[this.ja])return;this.st=d;this.D=d.L;this.o.start(d,d.L)}}
  else if(t==='pa')this.padl('wyszedl');else if(t==='stan'&&this.g){this.zyje=1;if(d.n>(this.nr||0)){this.nr=d.n;this.g.od(d)}}}
 odszedl(i){if(!this.D[i])return;this.D[i]=null;if(this.g){this.g.usun_(i);this.o.wyszedl?.(i,this.D.filter(Boolean).length)}}
 /* co klatkę; ev: zdarzenia, które widok zaraz wyczyści. W większej grupie stan leci rzadziej, a ruch tylko wtedy, gdy coś się zmieniło */
 takt(g,ms){if(!this.on)return;const T=Date.now();if(!this.g){this.g=g;this.ost=this.ost.map(()=>T);if(!this.ja)this.D.forEach((d,i)=>d||g.usun_(i))}
  this.ac=(this.ac||0)+ms;
  if(this.ja===0){if(!this.zyje)this.zyje=this.D.every((d,i)=>!i||!d||this.byl.has(i));for(const e of g.ev){const p=pakZ(e,g);if(p)this.z.push(p)}
   if(this.ac>=CO(this.o.ile)||g.over&&this.z.length){this.ac=0;this.nr=(this.nr||0)+1;const s=stanG(g,this.z);s.n=this.nr;this.z=[];this.kg.wyslij('stan',s)}
   for(let i=1;i<this.D.length;i++)if(this.D[i]&&T-this.ost[i]>9e3)this.odszedl(i)}
  else{/* gospodarz ma mnie w innym miejscu niż ja sam (zgubiona wiadomość, zerwany kanał): piszę częściej, potem także kanałem głównym, a na koniec łączę swój kanał od nowa. Bez tego ktoś stał w portalu tylko u siebie */
   const h=g.h,w=g.wi,zle=w&&!g.over&&!h.lezy&&(w[2]!==g.p.nr||!h.mv&&hyp(w[0]-h.x,w[1]-h.z)>.5);if(!zle)this.zo=0;else if(!this.zo)this.zo=T;const zt=zle?T-this.zo:0,ja=this.ja;
   if(this.ac>=CG(this.o.ile)){this.ac=0;const r=g.ruchDo(),q=[r.p,r.x,r.z,r.v].join();if(q!==this.pq||r.a.length||T-(this.pt||0)>(zt>300?0:700)){this.pq=q;this.pt=T;this.kk[ja].wyslij('ruch',r);if(zt>1100)this.kg.wyslij('ruch',{...r,i:ja})}}
   if(zt>3500&&T-(this.zr||0)>7e3){this.zr=T;const k=this.kk[ja];this.kk[ja]={wyslij(){},zamknij(){}};try{k.zamknij()}catch{}setTimeout(()=>{if(this.on)this.kk[ja]=this.o.kanal(':'+ja,()=>{})},400)}
   if(T-this.ost[0]>9e3)this.padl('cisza')}}
 padl(cz){if(!this.on)return;this.zamknij(0);this.o.padl?.(cz)}
 zamknij(pa=1){if(!this.on)return;this.on=0;clearInterval(this.wit);if(pa)try{(this.ja?this.kk[this.ja]:this.kg).wyslij('pa',{})}catch{}setTimeout(()=>{for(const k of[this.kg,...this.kk])try{k?.zamknij()}catch{}},400)}
}
root.RAZEM={Gosc,Lacze,pakZ,stanG,odGosc};
})(typeof window==='undefined'?globalThis:window);
