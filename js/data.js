/* DANE: karty, przedmioty, zdolności i talenty. Jedyne miejsce, w którym zmienia się balans.
   HB.mods(postać) zamienia bohatera (cechy, przedmioty, talenty) na mnożniki, których używają obie bitwy. */
(root=>{
const CARD={
 berserk:{n:'Berserk w Gaciach',c:3,u:1,g:'sil',hp:545,dmg:125,as:1,r:16,sp:46,q:'Kto mi zabrał spodnie?!',d:'Szybki i groźny. Zapomniał o zbroi, i o reszcie.'},
 helga:{n:'Babcia Helga',c:4,u:1,g:'twa',hp:960,dmg:85,as:1.4,r:18,sp:30,spl:33,q:'Jadłeś coś dzisiaj?!',d:'Twarda jak jej pierniki. Wałkiem trafia kilku naraz.'},
 olaf:{n:'Łucznicy Prawie Trafili',c:3,u:1,g:'str',k:2,hp:175,dmg:56,as:1,r:95,sp:36,air:1,miss:.15,q:'Celowałem w drugiego!',d:'Dwóch strzelców. Co siódma strzała leci w krzaki. Trafiają latające cele.'},
 owce:{n:'Wściekłe Owce',c:2,u:1,g:'roj',k:5,hp:70,dmg:26,as:.8,r:12,sp:56,q:'BEEE!',d:'Pięć owiec, zero litości.'},
 taran:{n:'Kłoda i Dwóch Kolegów',c:4,u:1,g:'obl',hp:990,dmg:265,as:1.5,r:18,sp:43,bld:1,q:'Trzymasz? Ja nie trzymam.',d:'Rozbija budynki i ignoruje resztę.'},
 kruki:{n:'Kruki Plotkarki',c:3,u:1,g:'lot',k:3,hp:110,dmg:43,as:.9,r:14,sp:58,fly:1,air:1,q:'Kra! Słyszałaś?',d:'Latają, więc większość piechoty może tylko krzyczeć.'},
 sledzie:{n:'Deszcz Łososi',c:4,u:1,g:'cza',spell:'dmg',rad:58,dmg:495,d:'Zaklęcie. Śmierdzący ostrzał całej okolicy.'},
 miod:{n:'Beczka Miodu',c:2,u:1,g:'cza',spell:'rage',rad:62,dmg:290,d:'Zaklęcie. Leczy twoich i na 6 sekund mocno ich przyspiesza.'},
 skald:{n:'Skald Fałszujący',c:4,u:2,g:'str',hp:425,dmg:72,as:1.5,r:80,sp:32,air:1,spl:42,slow:1,q:'Teraz moja nowa ballada!',d:'Jego śpiew rani grupę wrogów i ich spowalnia.'},
 bomba:{n:'Wybuchowy Łosoś',c:2,u:2,g:'obl',hp:430,dmg:545,as:.5,r:12,sp:54,spl:48,boom:1,q:'Nie ściskaj mnie!',d:'Biegnie, wybucha i zabiera ze sobą całą okolicę. Jednorazowy.'},
 wychodek:{n:'Zasadzka w Wychodku',c:4,u:3,g:'sil',hp:1350,st:1,life:28,sp:0,r:0,dmg:0,as:9,q:'Zajęte!',d:'Budynek. Co 5 sekund wybiega z niego wojownik.'},
 tarcze:{n:'Ściana Tarcz',c:3,u:3,g:'twa',k:3,hp:310,dmg:33,as:1.1,r:14,sp:34,arm:.45,q:'Kto zabrał środkową?!',d:'Trzech tarczowników. Strzały i pociski robią im o połowę mniej krzywdy.'},
 piorun:{n:'Piorun na Zamówienie',c:4,u:3,g:'cza',spell:'bolt',rad:70,dmg:860,d:'Zaklęcie. Trafia trzy najtwardsze cele w okolicy i na chwilę je ogłusza.'},
 walkiria:{n:'Walkiria na Pół Etatu',c:5,u:4,g:'lot',hp:590,dmg:95,as:1.3,r:42,sp:38,fly:1,air:1,spl:28,q:'Do szesnastej i ani minuty dłużej!',d:'Lata i tnie obszarowo. W piątki kończy wcześniej.'},
 szaman:{n:'Szaman od Rosołu',c:4,u:4,g:'str',hp:640,dmg:75,as:1.6,r:70,sp:32,air:1,heal:75,hr:70,q:'Rosołku?',d:'Leczy wszystkich swoich w pobliżu. Rosół podaje także wrogom, ale wrzący.'},
 troll:{n:'Troll na Diecie',c:6,u:5,g:'obl',hp:2650,dmg:190,as:1.6,r:20,sp:24,bld:1,q:'Ja tylko sałatkę...',d:'Olbrzym, który idzie zjeść najbliższy budynek. Sałatka była mała.'},
 wilki:{n:'Wilki na Diecie Pudełkowej',c:3,u:5,g:'roj',k:2,hp:230,dmg:70,as:.8,r:13,sp:66,hunt:1,q:'Gdzie jest pudełko?!',d:'Najszybsze w fiordzie. Najpierw rzucają się na strzelców i szamanów.'},
 zamiec:{n:'Zamieć z Kominka',c:3,u:6,g:'cza',spell:'ice',rad:66,dmg:155,d:'Zaklęcie. Zamraża wrogów i wieże na 3 sekundy.'},
 ciotka:{n:'Lodowata Ciotka',c:4,u:6,g:'str',hp:635,dmg:125,as:1.9,r:85,sp:31,air:1,frz:.9,q:'A ty kiedy ślub?',d:'Jednym spojrzeniem zamraża cel. Pytaniem też.'},
 niedzwiedz:{n:'Niedźwiedź Księgowy',c:5,u:7,g:'sil',hp:1155,dmg:75,as:1,r:18,sp:34,ramp:.4,q:'Tu się nie zgadza!',d:'Każdy kolejny cios w ten sam cel boli bardziej. Tłum go rozprasza.'}};
const SHORT={berserk:'Berserk',helga:'Helga',olaf:'Łucznicy',owce:'Owce',taran:'Kłoda',kruki:'Kruki',sledzie:'Łososie',miod:'Beczka',skald:'Skald',wychodek:'Wychodek',walkiria:'Walkiria',troll:'Troll',bomba:'Bomba',tarcze:'Tarcze',piorun:'Piorun',szaman:'Szaman',wilki:'Wilki',zamiec:'Zamieć',ciotka:'Ciotka',niedzwiedz:'Niedźwiedź'};
const RARE={owce:0,berserk:0,olaf:0,taran:0,miod:0,bomba:0,helga:1,kruki:1,sledzie:1,skald:1,tarcze:1,wilki:1,zamiec:1,wychodek:2,walkiria:2,piorun:2,szaman:2,ciotka:2,troll:3,niedzwiedz:3};
/* rodziny kart: na nich opierają się zdolności i talenty */
const GR={roj:'Stado',sil:'Siłacze',twa:'Twardziele',str:'Strzelcy',lot:'Skrzydła',obl:'Burzyciele',cza:'Zaklęcia'};
const WOJ={n:'Woj',g:'sil',hp:270,dmg:62,as:1,r:15,sp:42};

/* ---- mnożniki jednej strony ---- */
const M0=()=>({dm:1,hm:1,sm:1,sp:1,rof:1,rng:1,ls:0,thorn:0,bld:1,unit:1,air:1,spl:1,arrow:1,aoe:1,start:0,rate:1,ctrl:1,tough:1,exec:1,open:1,low:1,guard:1,last:0,free:0,cry:0,loot:0,quest:0,spc:0,g:{},c:{},cost:{}});
const G=(m,g,v)=>m.g[g]=(m.g[g]||0)+v,C=(m,k,v)=>m.c[k]=(m.c[k]||0)+v;
/* cena karty po talentach */
const price=(m,k)=>Math.max(1,CARD[k].c-(CARD[k].spell?m.spc:0));
const pow=(m,k)=>1+(m.c[k]||0)+(m.g[CARD[k]?.g]||0);

/* ---- przedmioty ---- */
/* broda z ekwipunku na postaci: kolory według rzadkości, długość, kształt */const BRODY=[[['#8a5a34','#c9702a','#e6e9ee','#f2b632'],.75],[['#6b4a30','#3a3030','#b0532a','#ffe9a8'],.6],[['#8a5a34','#c9702a','#d9dde2','#f2b632'],.42,{braidB:1}],[['#5a7a4a','#3f8a4a','#3a8a8a','#8ab83a'],.95,{point:1}],[['#c8ccd0','#dfe3e6','#f4f8ff','#ffe9a8'],.2,{curl:1}]];
const SLOT={helm:['Hełm','Garnek','Kask po dziadku','Durszlak','Czapka z bobra'],broda:['Broda','Doczepiana broda','Warkocz brodowy','Broda z wodorostów','Siwe wąsiska'],topor:['Topór','Tasak','Siekierka','Mrożony łosoś','Kotwica po wuju'],tarcza:['Tarcza','Pokrywka','Drzwi od szopy','Deska do krojenia','Koło od wozu'],buty:['Buty','Kalosze','Kapcie','Narty','Sandały ze skarpetą'],amulet:['Amulet','Ząb trolla','Kapsel szczęścia','Dzwonek krowy','Królicza łapka']};
const SUF=['z drugiej ręki','lekkiego smrodu','niedzielnego berserka','po szwagrze','wątpliwej jakości','wielkiego apetytu','mokrego łosia','północnego przeciągu','niezapłaconych rachunków','cichego bąka','spod łóżka','ostatniej szansy','podejrzanego wujka','trzeciego śniadania'];
/* v: [rzadki, legendarny]; f(m,v) zmienia mnożniki; d(v) opis (v już w procentach, chyba że raw) */
const ABL={
 owczy:{n:'Owczy pęd',s:['buty','amulet'],v:[.13,.22],d:v=>`Stado silniejsze o ${v}% (Owce, Wilki)`,f:(m,v)=>G(m,'roj',v)},
 gacie:{n:'Bez spodni, bez strachu',s:['topor','buty'],v:[.08,.13],d:v=>`Siłacze silniejsi o ${v}% (Berserk, Wychodek, Niedźwiedź)`,f:(m,v)=>G(m,'sil',v)},
 wnuczek:{n:'Ulubiony wnuczek',s:['broda','amulet'],v:[.13,.21],d:v=>`Twardziele silniejsi o ${v}% (Helga, Tarcze)`,f:(m,v)=>G(m,'twa',v)},
 oko:{n:'Prawie sokole oko',s:['helm','topor'],v:[.08,.14],d:v=>`Strzelcy silniejsi o ${v}% (Łucznicy, Skald, Szaman, Ciotka)`,f:(m,v)=>G(m,'str',v)},
 piora:{n:'Pożyczone skrzydła',s:['helm','amulet'],v:[.18,.3],d:v=>`Skrzydła silniejsze o ${v}% (Kruki, Walkiria)`,f:(m,v)=>G(m,'lot',v)},
 rozbiorka:{n:'Ekipa rozbiórkowa',s:['topor','tarcza'],v:[.17,.28],d:v=>`Burzyciele silniejsi o ${v}% (Kłoda, Troll, Bomba)`,f:(m,v)=>G(m,'obl',v)},
 kucharz:{n:'Szef kuchni',s:['helm','broda'],v:[.3,.5],d:v=>`Zaklęcia silniejsze o ${v}%`,f:(m,v)=>m.sp+=v},
 zapas:{n:'Ukryta beczułka',s:['tarcza','broda'],v:[1,2],raw:1,d:v=>`+${v} miodu na początku bitwy`,f:(m,v)=>m.start+=v},
 nogi:{n:'Wiatr w kaloszach',s:['buty'],v:[.06,.1],d:v=>`Załoga biega i bije szybciej o ${v}%`,f:(m,v)=>{m.sm+=v;m.rof+=v*.5}},
 wampir:{n:'Barszcz ze wszystkiego',s:['topor','amulet'],v:[.04,.065],d:v=>`Załoga leczy się o ${v}% zadanych obrażeń`,f:(m,v)=>m.ls+=v},
 kolce:{n:'Jeż pod tarczą',s:['tarcza','helm'],v:[.07,.12],d:v=>`Kto uderzy twoich z bliska, sam obrywa ${v}%`,f:(m,v)=>m.thorn+=v},
 wejscie:{n:'Wejście smoka',s:['buty','broda'],v:[.08,.13],d:v=>`Przez 6 sekund po wejściu +${v}% obrażeń`,f:(m,v)=>m.open+=v},
 dobitka:{n:'Dobijanie z grzeczności',s:['topor','amulet'],v:[.25,.4],d:v=>`+${v}% obrażeń celom poniżej połowy życia`,f:(m,v)=>m.exec+=v},
 parasol:{n:'Parasol z dębu',s:['tarcza','helm'],v:[.1,.16],d:v=>`Strzały i pociski wież słabsze o ${v}%`,f:(m,v)=>m.arrow*=1-v},
 zatyczki:{n:'Zatyczki od Skalda',s:['helm','tarcza'],v:[.12,.2],d:v=>`Obrażenia obszarowe i zaklęcia słabsze o ${v}%`,f:(m,v)=>m.aoe*=1-v},
 proca:{n:'Proca na wrony',s:['topor','helm'],v:[.55,.9],d:v=>`+${v}% obrażeń latającym`,f:(m,v)=>m.air+=v},
 gest:{n:'Szeroki gest',s:['topor','broda'],v:[.4,.65],d:v=>`Ciosy obszarowe sięgają o ${v}% dalej`,f:(m,v)=>m.spl+=v},
 dran:{n:'Zimny drań',s:['amulet','broda'],v:[.6,1],d:v=>`Zamrożenie i spowolnienie wrogów dłuższe o ${v}%`,f:(m,v)=>m.ctrl+=v},
 kac:{n:'Odporność na kaca',s:['broda','buty'],v:[.4,.65],d:v=>`Twoi krócej leżą i marzną, o ${v}%`,f:(m,v)=>m.tough*=1-v},
 rytm:{n:'Równy rytm',s:['topor','buty'],v:[.05,.08],d:v=>`Załoga bije szybciej o ${v}%`,f:(m,v)=>m.rof+=v},
 reka:{n:'Dłuższa ręka',s:['amulet','topor'],v:[.25,.4],d:v=>`Zasięg strzelców większy o ${v}%`,f:(m,v)=>m.rng+=v},
 testament:{n:'Ostatni prezent',s:['tarcza','amulet'],v:[.025,.045],d:v=>`Pokonany wojownik wybucha za ${v}% swojego życia`,f:(m,v)=>m.last+=v},
 mlot:{n:'Młotek na niedzielę',s:['topor','tarcza'],v:[.13,.22],d:v=>`+${v}% obrażeń budynkom`,f:(m,v)=>m.bld+=v},
 lupy:{n:'Lepkie palce',s:['amulet','tarcza'],v:[.15,.3],eco:1,d:v=>`Łup z najazdów większy o ${v}%`,f:(m,v)=>m.loot+=v},
 skrot:{n:'Zna skróty',s:['helm','buty'],v:[.2,.35],eco:1,d:v=>`Wyprawy krótsze o ${v}%`,f:(m,v)=>m.quest+=v},
 gardlo:{n:'Donośne gardło',s:['broda','helm'],v:[.6,1],d:v=>`Okrzyk dowódcy silniejszy o ${v}%, w Potyczce +2 miodu na start`,f:(m,v)=>m.cry+=v}};
const abV=i=>i&&i.r>1&&ABL[i.a]?ABL[i.a].v[i.r-2]:0,abD=i=>{const A=ABL[i.a],v=abV(i);return A.d(A.raw?v:Math.round(v*100))};

/* ---- talenty: na poziomach 2, 4, 6, 8 i 10 wybierasz jeden z trzech; każdy coś daje i coś zabiera ---- */
const TAL=[
 {lv:2,t:[{k:'szarza',n:'Szarża',p:'załoga szybsza o 12%, ciosy o 6%',m:'życie załogi −4%',f:m=>{m.sm+=.12;m.rof+=.06;m.hm-=.04}},
  {k:'skorupa',n:'Gruba skóra',p:'życie załogi +8%',m:'załoga wolniejsza o 6%',f:m=>{m.hm+=.08;m.sm-=.06}},
  {k:'zapasy',n:'Łakomczuch',p:'+3 miodu na początku bitwy',m:'obrażenia załogi −6%',f:m=>{m.start+=3;m.dm-=.06}}]},
 {lv:4,t:[{k:'tlum',n:'W kupie siła',p:'grupy (Owce, Łucznicy, Kruki, Tarcze, Wilki) silniejsze o 12%',m:'pojedynczy wojownicy słabsi o 3%',f:m=>{for(const k in CARD)if(!CARD[k].spell)C(m,k,CARD[k].k?.12:-.03)}},
  {k:'olbrzym',n:'Duży może więcej',p:'wojownicy za 4 i więcej miodu silniejsi o 12%',m:'tańsi słabsi o 6%',f:m=>{for(const k in CARD)if(!CARD[k].spell)C(m,k,CARD[k].c>3?.12:-.06)}},
  {k:'magia',n:'Przepis babci',p:'zaklęcia tańsze o 1 miodu i silniejsze o 10%',m:'życie załogi −5%',f:m=>{m.sp+=.1;m.spc=1;m.hm-=.05}}]},
 {lv:6,t:[{k:'krew',n:'Drugie śniadanie',p:'załoga leczy się o 8% zadanych obrażeń',m:'zaklęcia słabsze o 10%',f:m=>{m.ls+=.08;m.sp-=.1}},
  {k:'kolczuga',n:'Kolczuga z puszek',p:'strzały i pociski wież słabsze o 16%',m:'obrażenia obszarowe +6%',f:m=>{m.arrow*=.84;m.aoe*=1.06}},
  {k:'runy',n:'Runy na gaciach',p:'obrażenia obszarowe i zaklęcia słabsze o 18%',m:'strzały i pociski +6%',f:m=>{m.aoe*=.82;m.arrow*=1.06}}]},
 {lv:8,t:[{k:'mlot',n:'Młot',p:'+15% obrażeń budynkom',m:'wojownikom −3%',f:m=>{m.bld+=.15;m.unit-=.03}},
  {k:'lowca',n:'Łowca',p:'+7% obrażeń wojownikom',m:'budynkom −6%',f:m=>{m.unit+=.07;m.bld-=.06}},
  {k:'ptasznik',n:'Ptasznik',p:'+50% obrażeń latającym, zasięg strzelców +10%',m:'wolniejsze ciosy o 3%',f:m=>{m.air+=.5;m.rng+=.1;m.rof-=.03}}]},
 {lv:10,t:[{k:'szal',n:'Szał',p:'poniżej 60% życia +55% obrażeń',m:'powyżej 60% −3%',f:m=>{m.low+=.55;m.dm-=.03}},
  {k:'mur',n:'Mur na wejściu',p:'przez 4 sekundy po wejściu o 40% mniej obrażeń',m:'załoga wolniejsza o 3%',f:m=>{m.guard*=.6;m.sm-=.03}},
  {k:'dyrygent',n:'Dyrygent',p:'co ósma zagrana karta jest za darmo',m:'obrażenia załogi −3%',f:m=>{m.free=8;m.dm-=.03}}]}];
const TK={};TAL.forEach((T,i)=>T.t.forEach(t=>TK[t.k]={...t,i}));
/* cechy: punkt siły = obrażenia, wytrzymałości = życie, sprytu = zaklęcia i miód */
const AT={sila:.0035,wytrz:.0035,spryt:.0055,sprytM:17};
/* PRZEDMIOTY: l = wymagany poziom bohatera, r = klasa. Wartość rośnie z poziomem i klasą, x = drobny los 0..1.
   IDR: szanse na klasę i zakres poziomu względem bohatera; 0-2 wyprawy od łatwej, 3 = pierwsza wygrana z jarlem */
const itV=(l,r,x=.5)=>Math.max(1,Math.round((4+1.6*l)*[1,1.45,1.95,2.5][r]*(.9+.2*x))),IDR=[{p:[.72,.24,.04,0],o:[-3,0]},{p:[.56,.32,.10,.02],o:[-3,1]},{p:[.42,.35,.18,.05],o:[-3,2]},{p:[.34,.38,.22,.06],o:[-3,3]}];
const itRoll=(q,lv,R=Math.random)=>{const D=IDR[q];let x=R(),r=0;while(r<3&&(x-=D.p[r])>=0)r++;while(!D.p[r])r--;return{r,l:Math.max(1,lv+D.o[0]+Math.floor(R()*(D.o[1]-D.o[0]+1))+Math.max(0,r-1))}};
/* miejsca w plecaku: 3 na początku, 8 od 25 poziomu */
const BGL=[1,1,1,5,10,15,20,25],bagN=lv=>BGL.filter(l=>lv>=l).length;
/* wyprawy: szansa podstawowa i premia za spryt, która maleje, im więcej go masz; na wyższym poziomie potrzeba go więcej */
const DIFF=[{n:'Spacerek',t:60,m:8,k:.8,x:.9,ch:82,mx:94,it:.08},{n:'Porządna wyprawa',t:180,m:14,k:1.8,x:2.1,ch:60,mx:84,it:.16},{n:'Głupi pomysł',t:480,m:22,k:3.6,x:4.4,ch:38,mx:68,it:.28}],qCh=(d,sp,lv)=>Math.min(DIFF[d].mx,Math.round(DIFF[d].ch+30*sp/(sp+12+4*lv)));
/* h: {lv, a:{sila,wytrz,spryt} razem z przedmiotami, eq:[przedmioty], tal:[klucze]} */
const mods=h=>{const m=M0(),a=h.a||{},e=k=>Math.max(0,(a[k]||0)-5);m.dm+=.012*((h.lv||1)-1)+AT.sila*e('sila');m.hm+=.012*((h.lv||1)-1)+AT.wytrz*e('wytrz');m.sp+=.012*((h.lv||1)-1)+AT.spryt*e('spryt');m.start+=e('spryt')/AT.sprytM;for(const t of h.tal||[])TK[t]?.f(m);for(const i of h.eq||[]){const v=abV(i);if(v)ABL[i.a].f(m,v)}return m};

/* ---- wspólne liczenie ciosu dla obu bitew ---- */
const hitCalc=(u,t,d,kind,A,B)=>{if(u&&!u.tower){d*=t.st?A.bld:A.unit;if(t.fly)d*=A.air;if(!t.st&&t.hp<t.mx*.5)d*=A.exec;if(u.age<6)d*=A.open;if(u.hp<u.mx*.6&&!u.st)d*=A.low}if(!t.st){if(kind==='arrow')d*=B.arrow*(t.arm||1);else if(kind==='aoe')d*=B.aoe;if(t.age<4)d*=B.guard}return d};
root.HB={itV,IDR,itRoll,BGL,bagN,DIFF,qCh,CARD,SHORT,RARE,GR,WOJ,M0,BRODY,SLOT,SUF,ABL,abV,abD,TAL,TK,AT,mods,pow,price,hitCalc};
})(typeof window==='undefined'?globalThis:window);
