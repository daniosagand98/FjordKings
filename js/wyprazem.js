/* WYPRAWA WE DWÓCH: grę prowadzi telefon gospodarza (WYS.Gra), a telefon gościa (RAZEM.Gosc) buduje z tego samego ziarna tę samą mapę,
   sam rusza swoim bohaterem i rysuje to, co przyśle gospodarz: dziesięć razy na sekundę stan wrogów i lista zdarzeń.
   RAZEM.Lacze pilnuje rozmowy: powitanie, start, stan, ruch, pożegnanie. Test bez ekranu: node analiza/wyp2.js */
(root=>{
const{Gra,WR}=root.WYS,KN=Object.keys(WR),r2=v=>Math.round(v*100)/100,hyp=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const zaok=o=>{const q={};for(const k in o){const v=o[k];if(k==='e'||k==='o'||k==='i'||v===undefined||typeof v==='object')continue;q[k]=typeof v==='number'?r2(v):v}return q};
/* zdarzenie z gry -> to, co leci do gościa (0: nie wysyłamy) */
const pakZ=e=>{switch(e.k){case'polana':return{k:e.k,p:e.p,od:e.od};case'zona':return{k:e.k,q:zaok(e.q)};case'strz':return{k:e.k,p:zaok(e.p)};case'rzecz':return{k:e.k,i:zaok(e.i)};case'mam':return{k:e.k,id:e.i.id,w:e.w};case'jest':case'pada':return{k:e.k,id:e.e.id,r:KN.indexOf(e.e.k),x:r2(e.e.x),z:r2(e.e.z),m:r2(e.e.mx)};case'traf':return{k:e.k,id:e.e.id,n:e.n,x:r2(e.x),z:r2(e.z)};case'rab':case'kuj':case'drzewo':case'ruda':case'skrzynka':case'zgaslo':return{k:e.k,id:e.o.id,w:e.w};case'ognisko':return{k:e.k,o:zaok(e.o)};case'unik':return e.w===1?0:zaok(e);default:return zaok(e)}};
const stanG=(g,ev)=>{const h=g.H[0],q=g.H[1];return{t:r2(g.t),p:g.p.nr,o:g.open?1:0,f:r2(g.poch),c:r2(g.krt||0),h:[r2(h.x),r2(h.z),r2(h.dir),h.mv,r2(h.hp),h.lezy,r2(h.rat),r2(h.mx)],q:q?[r2(q.hp),q.lezy,r2(q.rat),r2(q.mx)]:0,l:[r2(g.lup.w),r2(g.lup.z),r2(g.lup.s),g.item,r2(g.xp)],E:g.E.filter(e=>e.hp>0).map(e=>[e.id,KN.indexOf(e.k),r2(e.x),r2(e.z),r2(e.dir),r2(e.hp/e.mx),r2(Math.max(0,e.wt)),r2(Math.max(0,e.st)),e.co||0,r2(e.ce||0),e.mv,r2(e.at)]),e:ev}};
/* ruch gościa dociera do gospodarza */
const odGosc=(g,m)=>{const h=g.H[1];if(!h||g.over)return;if(m.p===g.p.nr&&!h.lezy){if(h.nx==null){h.x=m.x;h.z=m.z}h.nx=cl(+m.x||0,-g.A-2,g.A+2);h.nz=cl(+m.z||0,-g.B-2,g.B+2);h.ndir=+m.d||0;h.nmv=m.v?1:0}for(const a of m.a||[])if(a==='u'){if(g.unik(0,0,h))h.ut=.22}else if(a==='o')g.ognisko(h)};
/* gość */
class Gosc extends Gra{
 step(dt,jx=0,jz=0){if(this.over)return;this.t+=dt;this.noc=cl((this.t-14)/40,0,1);for(const h of this.H)this.idzie(h,dt,h===this.h?jx:0,h===this.h?jz:0);
  for(const e of this.E){e.hurt=Math.max(0,e.hurt-dt);e.at=Math.max(0,e.at-dt*3);e.wt=Math.max(0,e.wt-dt);if(e.sx!=null){const k=Math.min(1,dt*(e.st>0?20:13));e.x+=(e.sx-e.x)*k;e.z+=(e.sz-e.z)*k}}
  for(const p of this.P){p.t+=dt;p.x+=p.dx*p.v*dt;p.z+=p.dz*p.v*dt;if(p.t>p.l||Math.abs(p.x)>this.A+.3||Math.abs(p.z)>this.B+.3||this.O.some(o=>o.k==='skala'&&hyp(p.x-o.x,p.z-o.z)<o.r+.08)||(p.moj?this.E.some(e=>hyp(p.x-e.x,p.z-e.z)<e.r+p.r):this.H.some(h=>!h.lezy&&hyp(p.x-h.x,p.z-h.z)<h.r+p.r)))p.x9=1}this.P=this.P.filter(p=>!p.x9);
  for(const q of this.Z)q.t+=dt;this.Z=this.Z.filter(q=>q.t<q.l);for(const o of this.O)if(o.k==='ogien')o.t+=dt;
  for(const i of this.I){i.t+=dt;if(i.k==='jagody')continue;if(i.vx){i.x=cl(i.x+i.vx*dt,-this.A+.3,this.A-.3);i.z=cl(i.z+i.vz*dt,-this.B+.3,this.B-.3);i.vx*=1-4*dt;i.vz*=1-4*dt;if(i.t>.4)i.vx=0}const h=this.bliski(i.x,i.z),d=hyp(i.x-h.x,i.z-h.z);if(i.t>.35&&d>.4&&d<(this.open?14:2)){const v=Math.min(d,(7+i.t*13)*dt);i.x+=(h.x-i.x)/d*v;i.z+=(h.z-i.z)/d*v}}}
 unik(jx,jz){const r=super.unik(jx,jz);if(r)this.akc.push('u');return r}
 ognisko(){if(!this.mozeOgn()||this.h.lezy)return 0;this.akc.push('o');return 1}
 get akc(){return this._a??=[]}
 ruchDo(){const h=this.h,a=this.akc;this._a=[];return{p:this.p.nr,x:r2(h.x),z:r2(h.z),d:r2(h.dir),v:h.mv,a}}
 wrog9(id,r,x,z,m){const k=KN[r]||'owca',W=WR[k],e={k,W,x,z,sx:x,sz:z,hp:m||1,mx:m||1,r:W.r,dir:0,cd:0,st:0,wt:0,hurt:0,mv:0,ph:id,at:0,id,nr:0};this.E.push(e);return e}
 /* stan od gospodarza */
 od(m){const ob=id=>this.O.find(o=>o.id===id),wr=id=>this.E.find(e=>e.id===id),H=this.H;
  for(const e of m.e||[]){const k=e.k;
   if(k==='polana'){const p=this.M[e.p];if(p)this.wejdz(p,e.od)}
   else if(k==='zona')this.Z.push({...e.q,t:0});else if(k==='strz')this.P.push({...e.p,t:0});else if(k==='rzecz')this.I.push({...e.i,t:0});
   else if(k==='mam'){const i=this.I.find(i=>i.id===e.id);if(i){this.I=this.p.I=this.I.filter(q=>q!==i);this.ev.push({k,i,w:e.w})}}
   else if(k==='jest')this.ev.push({k,e:wr(e.id)||this.wrog9(e.id,e.r,e.x,e.z,e.m)});
   else if(k==='pada'){const q=wr(e.id)||{W:WR[KN[e.r]],x:e.x,z:e.z};q.hp=0;this.E=this.E.filter(a=>a!==q);this.ev.push({k,e:q})}
   else if(k==='traf'){const q=wr(e.id);if(q)q.hurt=.12;this.ev.push({...e,e:q})}
   else if(k==='rab'||k==='kuj'){const o=ob(e.id);if(H[e.w])H[e.w].at=1;if(o){o.hp--;o.tr=.3;this.ev.push({k,x:o.x,z:o.z,o})}}
   else if(k==='drzewo'||k==='ruda'||k==='skrzynka'){const o=ob(e.id);if(o){this.usun(o);this.ev.push({k,o})}}
   else if(k==='ognisko'){this.O.push(e.o);this.ev.push(e)}else if(k==='zgaslo'){const o=ob(e.id);if(o){this.O=this.p.O=this.O.filter(q=>q!==o);this.ev.push({k,o})}}
   else if(k==='czysto'){if(!this.p.cz)this.czysto()}
   else{const h=H[e.w];if(k==='rzut'&&h)h.at=1;if(k==='au'&&h)h.inv=.55;if(k==='unik'&&h)h.ut=.19;if(k==='wygrana')this.over='wygrana';if(k==='padl')this.over='koniec';this.ev.push(e)}}
  /* zgubiona wiadomość o przejściu: dogania gospodarza */if(m.p!==this.p.nr&&this.M[m.p])this.wejdz(this.M[m.p],-2);if(m.o&&!this.open&&!this.p.cz)this.czysto();
  this.t=Math.abs(this.t-m.t)>.6?m.t:this.t+(m.t-this.t)*.1;this.poch=m.f;this.krt=m.c;[this.lup.w,this.lup.z,this.lup.s,this.item,this.xp]=m.l;const[x,z,d,v,hp,le,ra,mx]=m.h,h=H[0];if(h.nx==null){h.x=x;h.z=z}h.nx=x;h.nz=z;h.ndir=d;h.nmv=v;h.hp=hp;h.lezy=le;h.rat=ra;h.mx=mx;if(m.q)[H[1].hp,H[1].lezy,H[1].rat,H[1].mx]=m.q;
  const S=new Set();for(const[id,r,ex,ez,di,hf,wt,st,co,ce,mv,at]of m.E){S.add(id);const e=wr(id)||this.wrog9(id,r,ex,ez,1);e.sx=ex;e.sz=ez;e.dir=di;e.hp=hf*e.mx;e.wt=wt;e.st=st;e.co=co;e.ce=ce;e.mv=mv;if(at>e.at)e.at=at}this.E=this.E.filter(e=>S.has(e.id))}
}
/* rozmowa telefonów. k: kanał {wyslij(typ,dane),zamknij()} tworzony przez E.kanal(id,odbiór); ja: 0 gospodarz, 1 gość */
class Lacze{
 constructor(o){this.o=o;this.ja=o.ja;this.z=[];this.on=1;this.ost=0;this.g=null;this.kol=[];this.k=o.kanal((t,d)=>this.odb(t,d));this.wit=setInterval(()=>this.czesc(),600);this.czesc();this.t0=Date.now()}
 czesc(){if(!this.on||this.st)return;if(Date.now()-this.t0>3e4){this.padl('brak');return}this.k.wyslij('czesc',{...this.o.dane,mam:this.inny?1:0})}
 odb(t,d){if(!this.on)return;this.ost=Date.now();
  if(t==='czesc'){const byl=this.inny;this.inny=d;if(this.ja===0){if(!this.st)this.st={...this.o.umowa(d),od:this.o.dane};this.k.wyslij('start',this.st);if(!byl)this.o.start(this.st,d)}}
  else if(t==='start'){if(this.ja===1&&!this.st){this.st=d;this.inny=d.od||this.inny||{};this.o.start(d,this.inny)}}
  else if(t==='pa')this.padl('wyszedl',d);else if(this.g){if(t==='ruch'&&this.ja===0){this.zyje=1;odGosc(this.g,d)}else if(t==='stan'&&this.ja===1){this.zyje=1;if(d.n>(this.nr||0)){this.nr=d.n;this.g.od(d)}}}else if(t==='stan')this.kol.length=0}
 /* co klatkę; ev: zdarzenia, które widok zaraz wyczyści */
 takt(g,ms){if(!this.on)return;if(!this.g){this.g=g;this.ost=Date.now()}if(this.ja===0)for(const e of g.ev){const p=pakZ(e);if(p)this.z.push(p)}this.ac=(this.ac||0)+ms;if(this.ac>=100||g.over&&this.z.length){this.ac=0;if(this.ja===0){this.nr=(this.nr||0)+1;const s=stanG(g,this.z);s.n=this.nr;this.z=[];this.k.wyslij('stan',s)}else this.k.wyslij('ruch',g.ruchDo())}
  if(Date.now()-this.ost>9e3)this.padl('cisza')}
 padl(cz){if(!this.on)return;this.zamknij(0);this.o.padl?.(cz)}
 zamknij(pa=1){if(!this.on)return;this.on=0;clearInterval(this.wit);if(pa)try{this.k.wyslij('pa',{})}catch{}setTimeout(()=>{try{this.k.zamknij()}catch{}},400)}
}
root.RAZEM={Gosc,Lacze,pakZ,stanG,odGosc};
})(typeof window==='undefined'?globalThis:window);
