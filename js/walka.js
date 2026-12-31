/* WALKA: siła atakującego i obrony policzona z zapisu gracza. Używa tego gra (index.html) i serwer (baza/walka.ts), więc oba liczą tak samo.
   Tu zmieniasz premie z budynków, bohatera i hartowania. Bez dostępu do ekranu i pamięci telefonu. */
(root=>{const HB=root.HB,RS=root.RS,MAXL=20,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),own_=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k),li=(v,a,b)=>cl(Math.floor(+v)||a,a,b);
/* HARTOWANIE: poziom 0-10 siedzi w przedmiocie (i.h) i przepada razem z nim, ale przetop oddaje połowę wydanych surowców (hrR). Zahartowanego nie da się wymienić ze znajomym.
   Każdy poziom to +4% wartości przedmiotu i +0,1% siły obrony osady (balans: obr/hart2.js, obr/hart3.js) */
const HRT={zw:.5,max:10,p:.04,o:.001,w:400,z:150,m:1.5},hrV=(v,l)=>Math.round(v*(1+HRT.p*l)*10)/10,hrS=S=>Object.keys(HB.SLOT).reduce((t,k)=>t+(S.eq[k]?.h||0),0);
const stat=(S,k)=>S.a[k]+Math.round(Object.values(S.eq).reduce((t,i)=>t+(i&&i.s===k?hrV(i.v,i.h||0):0),0)*10)/10;
/* od 10. poziomu o 15,5% za poziom: tyle samo zyskuje atak z talentów i przedmiotów (symulacje obr/baza2.js) */const palM=l=>l<5?1+.06*(l-1):l<10?1.18*1.11**(l-4):1.988*1.155**(l-9);
/* karty w obronie: miejsca odblokowuje chata */const KRP=[4,6,9,12],krN=h=>KRP.filter(x=>h>=x).length,krM=(l,kos,wy)=>1.1**(l-1)*(1+.03*(kos-1))*(1+.0025*wy);
const heroM=S=>HB.mods({lv:S.lv,a:{sila:stat(S,'sila'),wytrz:stat(S,'wytrz'),spryt:stat(S,'spryt')},eq:Object.values(S.eq).filter(Boolean),tal:S.tal}),honeyB=S=>24+Math.min(8,S.lv-1>>1);
/* deck: karty, które płyną; lvK: mnożnik karty */const att=(S,deck=S.deck)=>({deck,lvK:Object.fromEntries(deck.map(k=>[k,1.1**(S.k[k]-1)])),m:heroM(S),hm:1+.03*(S.b.koszary-1),sm:1+.02*(S.b.stajnia-1),honey:honeyB(S)});
/* dane osady przychodzą od innego gracza, więc bierzemy tylko znane wieże, perki i liczby w granicach; kr: czy karty w obronie działają */
/* obrona osad graczy: OBR wzmacnia każdą (31.12.2026 prawie nikt nie odpierał napadów), a umo to opłacone umocnienie na dobę {l: 1-3, k: koniec w ms}. Porównujemy je z zegarem serwera w chwili szukania (ts, sekundy) */
const OBR=1.2,UMO=[.05,.1,.15],umM=(u,ts)=>{const l=li(u?.l,0,3),k=+u?.k||0;return l&&ts>0&&k>ts*1e3&&k<=(ts+86700)*1e3?1+UMO[l-1]:1};
const zDef=(o,kr)=>{const CARD=HB.CARD,b=k=>li(o.b?.[k],1,MAXL),H=k=>own_(HB.SLOT,k)&&o.eq?.[k]?li(o.eq[k].h,0,Math.min(HRT.max,b('kuznia'))):0,ho=1+HRT.o*Object.keys(HB.SLOT).reduce((t,k)=>t+H(k),0),wy=li(o.a?.wytrz,5,900)+Object.keys(HB.SLOT).reduce((t,k)=>{const i=o.eq?.[k];return t+(i?.s==='wytrz'?hrV(li(i.v,0,600),H(k)):0)},0);
 const tm=(1+HB.trOb(li(o.def?.tal?.t,0,45),li(o.def?.tal?.w,0,HB.TN.wieze.x)))*OBR*umM(o.def?.umo,+o.ts);
 return{lv:{hala:b('hala'),brama:b('palisada'),wieza:b('palisada'),magazyn:b('magazyn'),wedzarnia:b('wedzarnia')},hala:b('hala'),def:{tw:[0,1,2,3].map(i=>{const w=o.def?.tw?.[i];return w&&own_(RS.TOWER,w.t)?{t:w.t,p:own_(RS.PERK,w.p)?w.p:null,s:own_(RS.SKILL,w.s)?w.s:null}:null}),tr:(Array.isArray(o.def?.tr)?o.def.tr:[]).filter(q=>q&&own_(RS.TRAP,q.t)&&RS.SPOTS.includes(q.n)).slice(0,3).map(q=>({t:q.t,n:q.n})),kr:kr&&Array.isArray(o.def?.kr)?o.def.kr.filter((q,i,L)=>q&&own_(CARD,q.k)&&!CARD[q.k].spell&&CARD[q.k].u<=b('hala')&&L.findIndex(x=>x?.k===q.k)===i).slice(0,krN(b('hala'))).map(q=>({k:q.k,m:krM(li(q.l,1,b('kuznia')+1),b('koszary'),wy)*ho*tm})):[],mul:(palM(b('palisada'))+.0025*wy)*ho*tm,guards:Math.min(5,1+(b('koszary')>>1))}}};
/* SPRAWDZENIE WALKI: ziarno losu bierze się z numeru najazdu, a gra odsyła kroki i ruchy. Odtworzenie daje dokładnie tę samą bitwę */
const ziarno=id=>parseInt(String(id).slice(0,8),16)>>>0;
const start=(id,at,def,map=0)=>new RS.Raid({cards:HB.CARD,woj:HB.WOJ,att:{...at,lv:k=>at.lvK[k]},def,map,rnd:RS.rng(ziarno(id))});
/* pierwsza różnica między dwoma opisami siły; ułamki porównujemy z tolerancją, bo telefony różnie zaokrąglają potęgi */
const rozn=(a,b,p='')=>{if(typeof a==='number'&&typeof b==='number')return Math.abs(a-b)<=1e-6*Math.max(1,Math.abs(a))?'':p||'liczba';if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const r=rozn(a[k],b[k],(p?p+'.':'')+k);if(r)return r}return''}return(a??null)===(b??null)?'':p||'wartosc'};
const odtworz=(id,at,def,log,map=0)=>{const B=start(id,at,def,map),D=log.d,A=log.a;let j=0;const ruch=i=>{while(j<A.length&&A[j][0]<=i){const q=A[j++];if(q[1]==='p'){if(!own_(HB.CARD,q[2])||!at.deck.includes(q[2])||!B.play(q[2],+q[3],+q[4]))return'ruch '+q[2]}else if(q[1]==='h')B.horn=q[2]<0?-1:1;else if(q[1]==='o'){if(!B.shout())return'okrzyk'}else if(q[1]==='q')B.over='end'}return''};
 let e='';for(let i=0;i<D.length&&!B.over;i++){if(e=ruch(i))break;const n=D[i];if(!(n>=0&&n<=34)){e='krok';break}if(!B.over)B.step(n/1000)}if(!e&&!B.over)e=ruch(D.length);return{w:B.over==='win',pr:B.pct(),t:+(180-B.t).toFixed(3),koniec:B.over,e}};
/* talenty na obronę: gra zapisuje je w S.def.tal, bo innym graczom wysyła się samą obronę */const talD=T=>({t:HB.trSum(T||{},'t'),w:T?.wieze||0}),talM=S=>{const q=talD(S.tal);return 1+HB.trOb(q.t,q.w)};
root.WK={OBR,UMO,umM,talD,talM,HRT,hrV,hrS,stat,palM,KRP,krN,krM,heroM,honeyB,att,zDef,li,own_,ziarno,start,rozn,odtworz};
})(typeof window==='undefined'?globalThis:window);
