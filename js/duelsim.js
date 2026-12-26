/* POTYCZKA: dwa mosty, talia z czterema kartami na ręce. Zasady bez grafiki.
   Obie strony mają te same reguły (karty, talenty, przedmioty). Klasa Duel tłumaczy je na język planszy 3D z raid.js. */
(root=>{const R0=Math.random,FALL=.55,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,W=360,H=500,MID=250,BR=[90,270],CARD=HB.CARD,WOJ=HB.WOJ;
class Battle{
 constructor(me,foe,R=R0){this.R=R;this.s=[me,foe].map(o=>({rate:1,lv:()=>1,bhp:1,bdm:1,...o,m:o.m||HB.M0(),pl:0}));this.s.forEach(o=>{o.mead=Math.min(10,5+o.m.start+(o.m.cry?2:0));const d=[...o.deck];for(let i=d.length-1;i>0;i--){const j=R()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}o.hand=d.slice(0,4);o.q=d.slice(4)});this.e=[];this.p=[];this.fx=[];this.t=120;this.z=[];this.over=null;this.ot=0;this.id=0;
  for(const s of[0,1]){const m=this.s[s].bhp,y=v=>s?H-v:v;for(const x of BR)this.add({k:'wieza',s,x,y:y(404),hp:1350*m,dmg:62*this.s[s].bdm,as:.9,r:98,air:1,st:1,base:1,rad:19});this.add({k:'chata',s,x:180,y:y(446),hp:2300*m,dmg:75*this.s[s].bdm,as:1,r:98,air:1,st:1,base:1,rad:26})}}
 add(o){Object.assign(o,{id:++this.id,mx:o.hp,cd:.5,ph:this.R()*6,at:0,slow:0,rage:0,frzT:0,stun:0,imm:0,age:0});o.rad??=8;this.e.push(o);return o}
 price(s,k){const o=this.s[s],f=o.m.free;return f&&o.pl%f===f-1?0:HB.price(o.m,k)}
 okPos(s,k,x,y){if(x<8||x>W-8||y<8||y>H-8)return false;if(CARD[k].spell)return true;const v=s?H-y:y;if(v>=MID+20)return true;const dead=!this.e.some(e=>e.s!==s&&e.k==='wieza'&&Math.abs(e.x-x)<90);return dead&&v>150&&v<MID-20}
 play(s,i,x,y){const o=this.s[s],k=o.hand[i],C=CARD[k];if(this.over||!k)return false;const pr=this.price(s,k);if(o.mead<pr||!this.okPos(s,k,x,y))return false;o.mead-=pr;o.pl++;o.q.push(k);o.hand[i]=o.q.shift();const m=o.lv(k),A=o.m,B=this.s[1-s].m;
  if(C.spell){const D=C.dmg*m*A.sp;this.fx.push({k:'spell',s:C.spell,x,y,t:0,l:.8,r:C.rad});const go_=()=>{let L=this.e.filter(e=>hyp(e.x-x,e.y-y)<=C.rad+e.rad*.5);if(C.spell==='rage')for(const e of L)if(e.s===s&&!e.base){e.hp=Math.min(e.mx,e.hp+D);e.rage=6}
   if(C.spell!=='rage'){L=L.filter(e=>e.s!==s);if(C.spell==='bolt'){L=L.sort((a,b)=>b.hp-a.hp).slice(0,3);for(const e of L)this.fx.push({k:'bolt',x:e.x,y:e.y,t:0,l:.4})}for(const e of L){this.hit(e,D*(e.st?(C.spell==='bolt'?.4:.35):B.aoe));if(C.spell==='bolt')e.stun=Math.max(e.stun,.8*A.ctrl*(e.st?1:B.tough));if(C.spell==='ice')e.frzT=Math.max(e.frzT,3*A.ctrl*(.5+.5*A.sp)*(e.st?1:B.tough))}}};if(C.spell==='dmg')this.z.push({t:FALL,f:()=>{this.fx.push({k:'land',x,y,t:0,l:.3,r:C.rad});go_()}});else go_()}
  else this.spawn(s,k,C,x,y,m,C.k||1);
  if(C.q)this.fx.push({k:'say',x:cl(x,70,W-70),y:y-46,t:0,l:1.500,txt:C.q});return k}
 spawn(s,k,C,x,y,m,n){const A=this.s[s].m,w=CARD[k]?HB.pow(A,k):1+(A.g.sil||0),O=this.s[s];for(let j=0;j<n;j++){const a=j/n*6.28,d=n>1?15:0,far=C.r>50;this.add({k,s,x:cl(x+Math.cos(a)*d,8,W-8),y:y+Math.sin(a)*d*.7,hp:C.hp*m*w*A.hm*(O.hm||1),dmg:C.dmg*m*w*A.dm,as:C.as/A.rof,r:far?C.r*A.rng:C.r,far:far?1:0,sp:C.sp*A.sm*(O.sm||1),air:C.air,fly:C.fly,bld:C.bld,spl:(C.spl||0)*A.spl,miss:C.miss,slw:C.slow?1.500:0,frz:C.frz||0,arm:C.arm,boom:C.boom,ramp:C.ramp,hunt:C.hunt,heal:(C.heal||0)*m*w,hr:C.hr,hc:.8,st:C.st,life:C.life,sm:m,rad:{troll:15,taran:14,wychodek:15,niedzwiedz:12,owce:6,kruki:6,wilki:7,tarcze:7}[k]||8})}}
 hit(e,d){if(e.hp<=0)return;e.hp-=d;e.hurt=.12;if(e.hp<=0){this.fx.push({k:'puff',x:e.x,y:e.y-8,t:0,l:.5,r:e.rad*1.700});if(e.base){this.fx.push({k:'word',x:e.x,y:e.y-30,t:0,l:1.300,txt:'ŁUBUDU!'});return}const q=this.s[e.s].m.last;if(!e.st&&q&&!e.boom){const R=30;this.fx.push({k:'boom',x:e.x,y:e.y,t:0,l:.4,r:R});for(const o of[...this.e])if(o.s!==e.s&&o.hp>0&&hyp(o.x-e.x,o.y-e.y)<R+o.rad)this.hit(o,e.mx*q*(o.st?.5:this.s[o.s].m.aoe))}}}
 strike(u,t){if(u.miss&&this.R()<u.miss){this.fx.push({k:'word',x:t.x,y:t.y-20,t:0,l:.7,txt:'pudło',sm:1});return}
  const A=this.s[u.s].m,kd=u.base?'arrow':u.spl?'aoe':u.far?'arrow':'melee',f=(e,q)=>{const B=this.s[e.s].m,d=HB.hitCalc(u.base?null:u,e,q,kd,A,B);this.hit(e,d);if(!u.st&&A.ls&&u.hp>0)u.hp=Math.min(u.mx,u.hp+d*A.ls);if(!u.st&&!u.far&&!e.st&&B.thorn)this.hit(u,d*B.thorn);if(e.st)return;const k=A.ctrl*B.tough;if(u.slw)e.slow=Math.max(e.slow,u.slw*k);if(u.frz&&!(e.imm>0)){e.frzT=Math.max(e.frzT,u.frz*k);e.imm=u.frz*k+1.400}};
  if(u.ramp){u.rn=u.rt===t.id?Math.min(6,(u.rn||0)+1):0;u.rt=t.id;f(t,u.dmg*(1+u.ramp*u.rn));return}
  if(u.boom){this.fx.push({k:'boom',x:u.x,y:u.y,t:0,l:.5,r:u.spl});for(const e of[...this.e])if(e.s!==u.s&&!e.fly&&hyp(e.x-u.x,e.y-u.y)<u.spl+e.rad)f(e,u.dmg*(e.st?.9:1));this.hit(u,1e9);return}
  if(u.spl){for(const e of[...this.e])if(e.s!==u.s&&(!e.fly||u.air)&&hyp(e.x-t.x,e.y-t.y)<u.spl+(e.base?e.rad*.5:0))f(e,u.dmg)}else f(t,u.dmg)}
 down(s){return 3-this.e.filter(e=>e.base&&e.s===s).length}
 step(dt){if(this.over)return;this.t-=dt;for(const q of this.z)if((q.t-=dt)<=0)q.f();this.z=this.z.filter(q=>q.t>0);const dbl=this.ot||this.t<30?2:1;for(const o of this.s)o.mead=Math.min(10,o.mead+dt/2.500*dbl*o.rate*o.m.rate);const E=this.e;
  for(const u of E){if(u.hp<=0)continue;u.age+=dt;u.w=0;if(u.imm>0)u.imm-=dt;u.at=Math.max(0,u.at-dt*4);u.hurt=Math.max(0,(u.hurt||0)-dt);u.slow=Math.max(0,u.slow-dt);u.rage=Math.max(0,u.rage-dt);if(u.frzT>0||u.stun>0){u.frzT=Math.max(0,u.frzT-dt);u.stun=Math.max(0,u.stun-dt);u.mv=0;continue}const f=(u.slow?.6:1)*(u.rage?1.450:1);u.cd-=dt*f;
   if(u.life){u.hp-=u.mx/u.life*dt;u.sc=(u.sc??2)-dt;if(u.sc<=0){u.sc=5;this.spawn(u.s,'woj',WOJ,u.x,u.y+(u.s?22:-22),u.sm,1)}if(u.hp<=0)this.fx.push({k:'puff',x:u.x,y:u.y-10,t:0,l:.5,r:20});continue}
   if(u.heal&&(u.hc-=dt)<=0){u.hc=1.600;let n=0;for(const e of E)if(e.s===u.s&&!e.st&&e.hp<e.mx&&hyp(e.x-u.x,e.y-u.y)<u.hr){e.hp=Math.min(e.mx,e.hp+u.heal);n=1}if(n)this.fx.push({k:'heal',x:u.x,y:u.y,t:0,l:.5,r:u.hr})}
   let T=null,D=1e9,Dw=1e9;for(const e of E){if(e.s===u.s||e.hp<=0||(e.fly&&!u.air))continue;if(u.bld&&!e.st)continue;const d=hyp(e.x-u.x,e.y-u.y)-e.rad-(u.base?0:u.rad*.5);if(!e.st&&!u.st&&d>(u.hunt?(e.far?130:85):Math.max(78,u.far?u.r:0)))continue;const w=d-(u.hunt&&e.far?80:0);if(w<Dw){Dw=w;D=d;T=e}}
   if(!T)continue;
   if(D<=u.r){u.tx=T.x;u.ty=T.y;u.mv=0;if(u.r<=50&&u.cd>0)u.w=Math.max(0,1-u.cd/.3);if(u.cd<=0){u.cd=u.as;u.at=1;if(u.r>50){this.p.push({x:u.x,y:u.y-(u.base?34:18),T,u,sp:300,k:{skald:'nuta',ciotka:'lod',szaman:'hon'}[u.k]||'strz'})}else this.strike(u,T)}}
   else if(!u.st){u.mv=1;let tx=T.x,ty=T.y;if(!u.fly&&(u.y-MID)*(ty-MID)<0){const b=Math.abs(u.x-90)<Math.abs(u.x-270)?90:270,sg=u.y>MID?1:-1;if(Math.abs(u.y-MID)>26&&Math.abs(u.x-b)>12){tx=b;ty=MID+sg*27}else{tx=b;ty=MID-sg*30}}
    const a=Math.atan2(ty-u.y,tx-u.x),v=u.sp*f*dt;u.x+=Math.cos(a)*v;u.y+=Math.sin(a)*v;u.ph+=v*.32}}
  for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const a=E[i],b=E[j];if(!!a.fly!==!!b.fly||(a.st&&b.st))continue;const m=(a.rad+b.rad)*.85,dx=b.x-a.x;if(dx>m||dx<-m)continue;const dy=b.y-a.y;if(dy>m||dy<-m)continue;const d=hyp(dx,dy)||.1;if(d<m){const p=(m-d)/d*.5;if(!a.st){a.x-=dx*p*(b.st?2:1);a.y-=dy*p}if(!b.st){b.x+=dx*p*(a.st?2:1);b.y+=dy*p}}}
  for(const u of E)if(!u.st){u.x=cl(u.x,8,W-8);u.y=cl(u.y,12,H-6);if(!u.fly&&Math.abs(u.y-MID)<17&&!BR.some(b=>Math.abs(u.x-b)<17)){const b=Math.abs(u.x-90)<Math.abs(u.x-270)?90:270;u.x=cl(u.x,b-17,b+17)}}
  for(const p of this.p){const dx=p.T.x-p.x,dy=p.T.y-12-p.y,d=hyp(dx,dy);if(d<p.sp*dt+4){p.dead=1;if(p.T.hp>0)this.strike(p.u,p.T)}else{p.x+=dx/d*p.sp*dt;p.y+=dy/d*p.sp*dt}}
  this.p=this.p.filter(p=>!p.dead);for(const f of this.fx)f.t+=dt;this.fx=this.fx.filter(f=>f.t<f.l);this.e=this.e.filter(e=>e.hp>0);
  const h=s=>this.e.some(e=>e.k==='chata'&&e.s===s),a=this.down(0),b=this.down(1),h0=h(0),h1=h(1);
  if(!h1&&!h0)this.over=this.R()<.5?'win':'lose';else if(!h1)this.over='win';else if(!h0)this.over='lose';else if(this.ot&&a!==b)this.over=b>a?'win':'lose';
  else if(this.t<=0){if(a!==b)this.over=b>a?'win':'lose';else if(!this.ot){this.ot=1;this.t=40;this.fx.push({k:'word',x:180,y:220,t:0,l:2,txt:'DOGRYWKA!'})}else{const z=s=>this.e.filter(e=>e.base&&e.s===s).reduce((t,e)=>t+e.hp/e.mx,0),p=z(0),q=z(1);this.over=p===q?(this.R()<.5?'win':'lose'):p>q?'win':'lose'}}}
}
/* przeciwnik: ocenia każdą kartę na ręce względem tego, co dzieje się na planszy */
class Bot{constructor(b,s,slow,noise=.35){this.b=b;this.s=s;this.w=slow*1.500;this.slow=slow;this.nz=noise;this.R=b.R;this.keep=6+this.R()*3;this.lane=BR[this.R()*2|0]}
 step(dt){this.w-=dt;if(this.w>0)return;const R=this.R,b=this.b,s=this.s,o=b.s[s];this.w=this.slow*(.6+R()*.8);const Y=v=>s?H-v:v,E=b.e,foe=E.filter(e=>e.s!==s&&!e.st),own=E.filter(e=>e.s===s&&!e.st),n=v=>v*(1+(R()-.5)*2*this.nz);
  const thr=foe.filter(e=>Y(e.y)>MID-18).sort((p,q)=>Y(q.y)-Y(p.y)),can=o.hand.map((k,i)=>({k,i,C:CARD[k]})).filter(x=>b.price(s,x.k)<=o.mead);if(!can.length)return;
  const clump=(L,r,f)=>{let best=null,v=0;for(const e of L){const q=L.filter(g=>hyp(g.x-e.x,g.y-e.y)<r),w=f(q);if(w>v){v=w;best=e}}return[best,v]};let B=null,S=0;const put=(sc,i,x,y)=>{sc=n(sc);if(sc>S){S=sc;B=[i,x,y]}};
  const T=thr[0],hpT=thr.reduce((t,e)=>t+e.hp,0),nT=thr.length,big=thr.filter(e=>e.mx>1100).length,flyT=thr.filter(e=>e.fly).length,farT=thr.filter(e=>e.far).length;
  for(const{k,i,C}of can){const lv=o.lv(k)*o.m.sp,pr=Math.max(1,C.c);
   if(C.spell==='dmg'){const D=C.dmg*lv,[e,v]=clump(foe,50,q=>q.reduce((t,g)=>t+Math.min(g.hp,D),0));if(v>D*1.700)put(v/D*.62,i,e.x,e.y);continue}
   if(C.spell==='bolt'){const D=C.dmg*lv,[e,v]=clump(foe,60,q=>q.map(g=>Math.min(g.hp,D)).sort((a,b)=>b-a).slice(0,3).reduce((t,g)=>t+g,0));if(v>D*1.300)put(v/D*.72,i,e.x,e.y);else{const w=E.find(e=>e.s!==s&&e.k==='wieza'&&e.hp<D*.5);if(w)put(1.500,i,w.x,w.y)}continue}
   if(C.spell==='ice'){const[e,v]=clump(foe.filter(f=>own.some(g=>hyp(f.x-g.x,f.y-g.y)<70)||Y(f.y)>MID+40),56,q=>q.reduce((t,g)=>t+Math.min(g.hp,700),0));if(v>900)put(v/900*.8,i,e.x,e.y);const f=own.filter(e=>Y(e.y)<MID-80),w=f.length>1&&E.find(e=>e.s!==s&&e.base&&f.some(g=>hyp(g.x-e.x,g.y-e.y)<100));if(w)put(1.100+f.length*.12,i,w.x,w.y);continue}
   if(C.spell==='rage'){const A=own.filter(e=>foe.some(f=>hyp(f.x-e.x,f.y-e.y)<95)||Y(e.y)<MID-60),[e,v]=clump(A,54,q=>q.reduce((t,g)=>t+Math.min(500,g.mx),0));if(v>800)put(v/800*.7,i,e.x,e.y);continue}
   if(T){let v=1;if(C.bld)v=.12;if(T.fly&&!C.air)v=.08;else if(flyT&&!C.air)v*=.7;if(nT>2&&(C.spl||C.k>2))v*=C.spl?1.500:1.150;if(nT>2&&C.ramp)v*=.55;if(big&&(C.ramp||C.g==='roj'||k==='berserk'||C.frz))v*=1.450;if(big&&C.k>3)v*=1.150;if(farT&&C.hunt)v*=1.600;if(farT&&C.arm)v*=1.300;if(foe.some(e=>e.spl)&&C.k>2)v*=.75;if(C.boom)v*=nT>2?1.400:.9;if(C.heal)v*=own.length>1?1:.4;const need=hpT/900;v*=1-Math.min(.45,Math.abs(need-pr/3)*.14);put(v+.35,i,cl(T.x+(R()-.5)*24,20,340),Y(cl(Y(T.y)+(C.r>50?70:34),MID+26,H-60)))}
   else if(o.mead>=this.keep||b.t<14||own.some(e=>Y(e.y)<MID+40&&e.mx>900)&&o.mead>4){const fr=own.filter(e=>Math.abs(e.x-this.lane)<60&&Y(e.y)<MID+90),tank=fr.some(e=>e.mx>900);let v=.55;if(C.hp>=900||C.arm)v+=tank?.05:.3;if(C.r>50||C.k>2||C.heal)v+=tank?.35:-.05;if(C.bld)v+=.2;if(C.boom)v+=tank?.25:0;if(C.life)v+=.1;put(v,i,this.lane+(R()-.5)*30,Y(C.r>50||C.heal?MID+75:MID+30))}}
  if(B&&S>.42&&b.play(s,...B)){if(!T){this.keep=5.500+R()*4;if(R()<.35)this.lane=BR[R()*2|0]}}}}
/* dziesięciu jarlów: każdy gra inaczej, więc jedna talia nie wystarczy na wszystkich */
const STYL=[
 {deck:['berserk','olaf','owce','helga','taran','kruki','sledzie','berserk'],tal:[]},
 {deck:['olaf','skald','olaf','helga','kruki','berserk','miod','sledzie'],tal:['skorupa']},
 {deck:['owce','kruki','olaf','owce','taran','bomba','miod','berserk'],tal:['szarza','tlum']},
 {deck:['helga','tarcze','olaf','berserk','taran','sledzie','skald','bomba'],tal:['skorupa','olbrzym','krew']},
 {deck:['taran','wychodek','helga','olaf','sledzie','miod','bomba','berserk'],tal:['zapasy','olbrzym','krew','mlot']},
 {deck:['kruki','walkiria','olaf','skald','owce','piorun','miod','berserk'],tal:['szarza','tlum','runy','ptasznik']},
 {deck:['wilki','owce','berserk','tarcze','szaman','bomba','miod','kruki'],tal:['szarza','tlum','krew','lowca','szal']},
 {deck:['ciotka','skald','olaf','tarcze','helga','zamiec','piorun','szaman'],tal:['skorupa','magia','runy','lowca','mur']},
 {deck:['troll','taran','bomba','szaman','helga','miod','zamiec','wychodek'],tal:['zapasy','olbrzym','kolczuga','mlot','mur']},
 {deck:['niedzwiedz','walkiria','troll','ciotka','wilki','piorun','sledzie','tarcze'],tal:['skorupa','olbrzym','kolczuga','lowca','szal']}];
const styl=i=>STYL[i%10],foe=i=>({mul:.86*1.115**i*([1.14,1.14,1.1,1.07,1.06,1,.9,.95,.93,.93][i]||1),rate:Math.min(1.1,.8+i*.03),slow:Math.max(.5,1.700-i*.14),deck:styl(i).deck,m:HB.mods({tal:styl(i).tal})});
const U=1/20,X=x=>(x-180)*U,Z=y=>(y-250)*U;
class Duel{
 constructor(me,i){const f=foe(i);this.b=new Battle(me,{deck:f.deck,rate:f.rate,m:f.m,lv:()=>f.mul,bdm:Math.max(.7,f.mul*.95),bhp:f.mul});this.bot=new Bot(this.b,1,f.slow,Math.max(.15,.7-i*.06));this.m=new Map();this.pm=new Map();this.e=[];this.p=[];this.ev=[];this.seen=new Set();this.duel=1;this.sync(0)}
 get t(){return this.b.t}get over(){return this.b.over}set over(v){this.b.over=v==='end'?'lose':v}get mead(){return this.b.s[0].mead}get hand(){return this.b.s[0].hand}get next(){return this.b.s[0].q[0]}
 price(k){return this.b.price(0,k)}
 can(k){return!this.b.over&&this.hand.includes(k)&&this.mead>=this.price(k)}
 okAt(k,x,z){return this.b.okPos(0,k,x/U+180,z/U+250)}
 play(k,x,z){return!!this.b.play(0,this.hand.indexOf(k),x/U+180,z/U+250)}
 pct(){return this.b.over==='win'?100:Math.round(this.b.down(1)/3*100)}
 sync(dt){const b=this.b,on=new Set();for(const e of b.e){on.add(e.id);let q=this.m.get(e.id);if(!q){q={id:e.id,k:e.base?'d'+e.k:e.k,s:e.s,st:e.st,base:e.base,tower:e.k==='wieza',rad:e.rad*U*(e.base?1:1.250),fly:e.fly,life:e.life,r:e.r*U,far:e.far,frzT:0,burnT:0,stun:0,x:X(e.x),z:Z(e.y),dir:e.s?0:Math.PI};this.m.set(e.id,q)}const x=X(e.x),z=Z(e.y);if(e.mv&&dt){const dx=x-q.x,dz=z-q.z;if(hyp(dx,dz)>.002)q.dir=Math.atan2(dx,dz)}else if(e.tx!=null)q.dir=Math.atan2(X(e.tx)-x,Z(e.ty)-z);Object.assign(q,{x,z,hp:e.hp,mx:e.mx,at:e.at,w:e.w||0,ph:e.ph,mv:e.mv,hurt:e.hurt,slow:e.slow,rage:e.rage,frzT:e.frzT,stun:e.stun})}
  for(const[id,q]of this.m)if(!on.has(id)){this.m.delete(id);q.hp=0;if(q.s===1)q.st?this.kb=(this.kb||0)+1:this.ku=(this.ku||0)+1;this.ev.push({k:'die',e:q})}this.e=[...this.m.values()];
  const pn=new Set(b.p);for(const p of b.p){let q=this.pm.get(p);if(!q){const T=this.m.get(p.T.id);if(!T)continue;const d=hyp(p.T.x-p.x,p.T.y-p.y);q={u:{},T,k:p.k,x:X(p.x),z:Z(p.y),y:p.u.base?3:1.400,t:0,l:1,go:0};this.pm.set(p,q)}/* pocisk goni cel, więc liczymy prawdziwą drogę: trafia na ekranie wtedy, gdy zadaje obrażenia */q.go+=p.sp*dt;q.t=q.go/(q.go+Math.max(0,hyp(p.T.x-p.x,p.T.y-12-p.y)-6)||1)}for(const p of this.pm.keys())if(!pn.has(p))this.pm.delete(p);this.p=[...this.pm.values()];
  for(const f of b.fx){if(this.seen.has(f))continue;this.seen.add(f);const x=X(f.x),z=Z(f.y);if(f.k==='say')this.ev.push({k:'say',x,z:z+2.300,txt:f.txt});if(f.k==='word'&&f.txt!=='ŁUBUDU!')this.ev.push({k:'word',x,z,txt:f.txt});if(f.k==='spell')this.ev.push({k:'spell',s:f.s,x,z,r:f.r*U});if(f.k==='land')this.ev.push({k:'land',s:'dmg',x,z,r:f.r*U});if(f.k==='bolt')this.ev.push({k:'bolt',x,z});if(f.k==='boom')this.ev.push({k:'boom',x,z,r:f.r*U,sm:1});if(f.k==='heal')this.ev.push({k:'heal',x,z,r:f.r*U})}for(const f of this.seen)if(!b.fx.includes(f))this.seen.delete(f)}
 step(dt){this.b.step(dt);if(!this.b.over)this.bot.step(dt);this.sync(dt)}
}
root.DS=()=>({Duel,foe,Battle,Bot,STYL});root.DSC={Battle,Bot,STYL,foe,Duel};
})(typeof window==='undefined'?globalThis:window);
