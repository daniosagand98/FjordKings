/* DANE: karty, przedmioty, zdolności i talenty. Jedyne miejsce, w którym zmienia się balans.
   HB.mods(postać) zamienia bohatera (cechy, przedmioty, talenty) na mnożniki, których używają obie bitwy. */
(root=>{
const CARD={
 berserk:{n:'Berserk w Gaciach',c:3,u:1,g:'sil',hp:640,dmg:147,as:1,r:16,sp:46,q:'Kto mi zabrał spodnie?!',d:'Szybki i groźny. Zapomniał o zbroi, i o reszcie.'},
 helga:{n:'Babcia Helga',c:4,u:1,g:'twa',hp:1225,dmg:108,as:1.4,r:18,sp:30,spl:33,q:'Jadłeś coś dzisiaj?!',d:'Twarda jak jej pierniki. Wałkiem trafia kilku naraz.'},
 olaf:{n:'Łucznicy Prawie Trafili',c:3,u:1,g:'str',k:2,hp:175,dmg:56,as:1,r:95,sp:36,air:1,miss:.15,q:'Celowałem w drugiego!',d:'Dwóch strzelców. Co siódma strzała leci w krzaki. Trafiają latające cele.'},
 owce:{n:'Wściekłe Owce',c:2,u:1,g:'roj',k:5,hp:106,dmg:39,as:.8,r:12,sp:56,q:'BEEE!',d:'Pięć owiec, zero litości.'},
 taran:{n:'Kłoda i Dwóch Kolegów',c:4,u:1,g:'obl',hp:1025,dmg:275,as:1.5,r:18,sp:43,bld:1,q:'Trzymasz? Ja nie trzymam.',d:'Rozbija budynki i ignoruje resztę.'},
 kruki:{n:'Kruki Plotkarki',c:3,u:1,g:'lot',k:3,hp:112,dmg:44,as:.9,r:14,sp:58,fly:1,air:1,q:'Kra! Słyszałaś?',d:'Latają, więc większość piechoty może tylko krzyczeć.'},
 sledzie:{n:'Deszcz Łososi',c:4,u:1,g:'cza',spell:'dmg',rad:58,dmg:350,d:'Zaklęcie. Śmierdzący ostrzał całej okolicy. Nie rani chaty, dopóki stoi brama.'},
 miod:{n:'Beczka Miodu',c:2,u:1,g:'cza',spell:'rage',rad:62,dmg:325,d:'Zaklęcie. Leczy twoich i na 6 sekund mocno ich przyspiesza.'},
 skald:{n:'Skald Fałszujący',c:4,u:2,g:'str',hp:495,dmg:84,as:1.5,r:80,sp:32,air:1,spl:42,slow:1,q:'Teraz moja nowa ballada!',d:'Jego śpiew rani grupę wrogów i ich spowalnia.'},
 bomba:{n:'Wybuchowy Łosoś',c:2,u:2,g:'obl',hp:500,dmg:635,as:.5,r:12,sp:54,spl:48,boom:1,q:'Nie ściskaj mnie!',d:'Biegnie, wybucha i zabiera ze sobą całą okolicę. Jednorazowy.'},
 wychodek:{n:'Zasadzka w Wychodku',c:4,u:3,g:'sil',hp:1290,st:1,life:28,sp:0,r:0,dmg:0,as:9,q:'Zajęte!',d:'Budynek. Co 5 sekund wybiega z niego wojownik.'},
 tarcze:{n:'Ściana Tarcz',c:3,u:3,g:'twa',k:3,hp:350,dmg:37,as:1.1,r:14,sp:34,arm:.45,q:'Kto zabrał środkową?!',d:'Trzech tarczowników. Strzały i pociski robią im o połowę mniej krzywdy.'},
 piorun:{n:'Piorun na Zamówienie',c:4,u:3,g:'cza',spell:'bolt',rad:70,dmg:715,d:'Zaklęcie. Trafia trzy najtwardsze cele w okolicy i na chwilę je ogłusza. Nie rani chaty, dopóki stoi brama.'},
 walkiria:{n:'Walkiria na Pół Etatu',c:5,u:4,g:'lot',hp:585,dmg:94,as:1.3,r:42,sp:38,fly:1,air:1,spl:28,q:'Do szesnastej i ani minuty dłużej!',d:'Lata i tnie obszarowo. W piątki kończy wcześniej.'},
 szaman:{n:'Szaman od Rosołu',c:4,u:4,g:'str',hp:565,dmg:66,as:1.6,r:70,sp:32,air:1,heal:66,hr:70,q:'Rosołku?',d:'Leczy wszystkich swoich w pobliżu. Rosół podaje także wrogom, ale wrzący.'},
 troll:{n:'Troll na Diecie',c:6,u:5,g:'obl',hp:2695,dmg:193,as:1.6,r:20,sp:24,bld:1,q:'Ja tylko sałatkę...',d:'Olbrzym, który idzie zjeść najbliższy budynek. Sałatka była mała.'},
 wilki:{n:'Wilki na Diecie Pudełkowej',c:3,u:5,g:'roj',k:2,hp:265,dmg:81,as:.8,r:13,sp:66,hunt:1,q:'Gdzie jest pudełko?!',d:'Najszybsze w fiordzie. Najpierw rzucają się na strzelców i szamanów.'},
 zamiec:{n:'Zamieć z Kominka',c:3,u:6,g:'cza',spell:'ice',rad:66,dmg:164,d:'Zaklęcie. Zamraża wrogów i wieże na 3 sekundy. Nie rani chaty, dopóki stoi brama.'},
 ciotka:{n:'Lodowata Ciotka',c:4,u:7,g:'str',hp:675,dmg:133,as:1.9,r:85,sp:31,air:1,frz:.9,frb:1.6,q:'A ty kiedy ślub?',d:'Jednym spojrzeniem zamraża wrogów i wieże. Pytaniem też.'},
 niedzwiedz:{n:'Niedźwiedź Księgowy',c:5,u:8,g:'sil',hp:1205,dmg:78,as:1,r:18,sp:34,ramp:.4,q:'Tu się nie zgadza!',d:'Każdy kolejny cios w ten sam cel boli bardziej. Tłum go rozprasza.'},
 /* karty z wyższych poziomów chaty. Nowe cechy: szar = szarża, ogl = co który cios ogłusza, zar = podpala, tempo = bije coraz szybciej, kop = idzie pod ziemią,
    prow = wieże strzelają najpierw w niego, odp = odporny na mróz, miód i ogłuszenie, unik = szansa, że cios chybi, dobij = kończy cel poniżej tej części życia,
    lan = na ile celów przeskakuje, napiw = miód za zburzony budynek, jajo = wybucha po śmierci, rozp = w co się rozpada [kto, ilu], aur + ar = działanie na okolicę */
 myszy:{n:'Myszy ze Spichlerza',c:1,u:5,g:'roj',k:4,hp:96,dmg:33,as:.8,r:12,sp:58,q:'Pip!',d:'Kosztują jeden miód. Tyle samo, ile zjadły w drodze.'},
 procarz:{n:'Dziadek z Procą',c:2,u:6,g:'str',hp:135,dmg:39,as:1.25,r:98,sp:30,air:1,dal:1,q:'Dawniej mury były grubsze!',d:'Strzela najdalej z całej piechoty. Bliżej nie podejdzie, bo kolana.'},
 dzik:{n:'Dzik w Kapuście',c:3,u:7,g:'sil',hp:705,dmg:108,as:1.1,r:15,sp:44,szar:3,q:'Chrum!',d:'Gdy się rozpędzi, pierwsze uderzenie jest trzy razy mocniejsze.'},
 kozy:{n:'Kozy Rozbiórkowe',c:3,u:8,g:'obl',k:3,hp:330,dmg:90,as:1,r:13,sp:48,bld:1,q:'Meee!',d:'Interesują je tylko budynki. Zaczynają od drzwi.'},
 rosol:{n:'Rosół z Nieba',c:2,u:8,g:'cza',spell:'heal',rad:75,dmg:275,d:'Zaklęcie. Mocno leczy załogę i na 5 sekund osłania ją przed jedną czwartą obrażeń.'},
 kury:{n:'Kury na Wolnym Wybiegu',c:3,u:9,g:'roj',k:6,hp:110,dmg:41,as:.8,r:12,sp:60,jajo:1,q:'Ko ko ko!',d:'Sześć sztuk. Pokonana kura zostawia jajko, a jajko wybucha.'},
 kucharz:{n:'Kucharz z Patelnią',c:3,u:9,g:'sil',hp:740,dmg:120,as:1.15,r:16,sp:42,ogl:3,q:'Kto dziś zmywa?!',d:'Co trzeci cios ogłusza. Na wieże też działa.'},
 piromanka:{n:'Piromanka od Zapałek',c:4,u:10,g:'str',hp:455,dmg:99,as:1.4,r:78,sp:33,air:1,zar:.3,q:'Tylko jedno pudełko!',d:'Podpala wszystko, w co trafi. Budynki palą się równie dobrze.'},
 mgla:{n:'Mgła jak Mleko',c:3,u:10,g:'cza',spell:'fog',rad:95,dmg:270,d:'Zaklęcie. Przez 5 sekund wieże nie widzą nikogo z twoich w okolicy. Do tego trochę leczy.'},
 morsy:{n:'Morsy po Kąpieli',c:4,u:11,g:'twa',k:2,hp:635,dmg:73,as:1.1,r:15,sp:36,odp:1,q:'Woda była ciepła!',d:'Dwóch. Nie da się ich zamrozić, spowolnić ani ogłuszyć.'},
 mewy:{n:'Mewy od Frytek',c:2,u:11,g:'lot',k:2,hp:97,dmg:37,as:.95,r:14,sp:60,fly:1,air:1,napiw:1,q:'Dajesz tę frytkę?',d:'Latają. Za każdy budynek, który same zburzą, przynoszą dodatkowy miód.'},
 drwal:{n:'Drwal na Akord',c:4,u:12,g:'sil',hp:1070,dmg:118,as:1.2,r:16,sp:40,tempo:1,q:'Płacą od sztuki!',d:'Z każdym ciosem macha szybciej. Stań z boku.'},
 kiszonka:{n:'Kiszonka Wujka',c:3,u:12,g:'cza',spell:'smrod',rad:70,dmg:160,d:'Zaklęcie. Przez 6 sekund rani okolicę, a wieże strzelają o połowę wolniej, bo zatykają nosy. Nie rani chaty, dopóki stoi brama.'},
 ul:{n:'Ul na Patyku',c:4,u:12,g:'roj',hp:730,st:1,life:28,scd:5,co:'pszczola',il:2,sp:0,r:0,dmg:0,as:9,q:'Bzzz.',d:'Budynek. Co 5 sekund wylatują z niego dwie pszczoły.'},
 kret:{n:'Kret Podkopnik',c:3,u:13,g:'obl',hp:755,dmg:240,as:1.3,r:14,sp:38,bld:1,kop:1,q:'Gdzie ja jestem?',d:'Idzie pod ziemią i wieże go nie widzą. Wychodzi dopiero pod budynkiem.'},
 krasnale:{n:'Trzej Krasnale w Płaszczu',c:4,u:13,g:'sil',hp:810,dmg:124,as:1.2,r:16,sp:40,rozp:['krasnal',3],q:'Jestem jeden. Duży.',d:'Udają jednego wikinga. Gdy padnie, z płaszcza wybiega trzech.'},
 renifer:{n:'Renifer Celebryta',c:4,u:14,g:'twa',hp:1590,dmg:83,as:1.3,r:18,sp:38,prow:1,q:'Proszę bez zdjęć!',d:'Ma lampki na porożu, więc wieże strzelają najpierw do niego.'},
 balon:{n:'Balon z Worka na Ziemniaki',c:5,u:14,g:'lot',hp:745,dmg:295,as:2.6,r:16,sp:27,fly:1,bld:1,spl:40,q:'Kto trzyma sznurek?',d:'Leci powoli nad budynki i zrzuca na nie, co mu spadnie.'},
 kowal:{n:'Kowal po Godzinach',c:5,u:15,g:'twa',hp:1475,dmg:117,as:1.4,r:17,sp:33,aur:'osl',ar:80,q:'Na jutro będzie. Albo nie.',d:'Kto idzie obok niego, dostaje o 20% mniej obrażeń. Blachy starczy dla wszystkich.'},
 wiatr:{n:'Wiatr w Gaciach',c:2,u:15,g:'cza',spell:'wind',rad:100,dmg:295,d:'Zaklęcie. Na 5 sekund rozpędza załogę prawie dwukrotnie i zdejmuje z niej mróz i miód. Do tego trochę leczy.'},
 sowa:{n:'Sowa po Nocce',c:4,u:16,g:'lot',hp:188,dmg:70,as:2,r:105,sp:30,fly:1,air:1,dal:1,q:'Ciszej, ja śpię.',d:'Lata i strzela z tak daleka, że większość wież jej nie dosięga.'},
 katapulta:{n:'Katapulta na Kółkach',c:5,u:16,g:'obl',hp:470,dmg:195,as:2.9,r:104,sp:25,bld:1,spl:38,dal:1,q:'Kółko odpadło!',d:'Z daleka rzuca w budynki tym, co leży obok. Zwykle kółkiem.'},
 elektryk:{n:'Elektryk od Thora',c:5,u:17,g:'str',hp:425,dmg:136,as:1.7,r:78,sp:32,air:1,lan:3,q:'Kto ruszał bezpieczniki?',d:'Prąd przeskakuje z celu na cel, do trzech naraz.'},
 duchy:{n:'Duchy Przodków',c:4,u:17,g:'sil',k:4,hp:177,dmg:45,as:1,r:14,sp:44,unik:.45,q:'Za moich czasów...',d:'Cztery sztuki. Prawie połowa ciosów przelatuje przez nie na wylot.'},
 tesciowa:{n:'Teściowa Jarla',c:5,u:18,g:'twa',hp:970,dmg:106,as:1.4,r:17,sp:32,aur:'strach',ar:115,q:'A ręce umyte?',d:'Wieże w jej pobliżu strzelają o 30% wolniej. Ze strachu.'},
 mlot:{n:'Młot z Wypożyczalni',c:4,u:18,g:'cza',spell:'mlot',rad:34,dmg:450,d:'Zaklęcie. Jeden potężny cios w jeden budynek. Kaucja przepadła. Nie rani chaty, dopóki stoi brama.'},
 piernik:{n:'Piernikowy Olbrzym',c:6,u:19,g:'twa',hp:1480,dmg:129,as:1.5,r:20,sp:27,rozp:['ludzik',4],q:'Kto mnie ugryzł?!',d:'Gdy się pokruszy, zostają po nim cztery mniejsze pierniki. Też złe.'},
 kraken:{n:'Kraken z Wanny',c:5,u:19,g:'cza',spell:'krak',rad:78,dmg:670,d:'Zaklęcie. Macki przez 5 sekund okładają okolicę, a trafione wieże na chwilę zastygają. Nie rani chaty, dopóki stoi brama.'},
 norna:{n:'Norna z Nożyczkami',c:5,u:20,g:'str',hp:505,dmg:161,as:1.6,r:85,sp:31,air:1,dobij:.2,q:'Ciach!',d:'Przecina nić losu. Cel, któremu została jedna piąta życia, pada od razu.'},
 smok:{n:'Smok z Katarem',c:7,u:20,g:'lot',hp:1180,dmg:99,as:2,r:56,sp:27,fly:1,air:1,spl:40,zar:.2,q:'A... a... APSIK!',d:'Kicha ogniem na całą grupę. Chusteczki spłonęły.'},
 /* POSTACIE, KTÓRE COŚ ZOSTAWIAJĄ. zost: [co, siła]: beczka = wybuch po chwili, ziola = pole leczące załogę, smola = płonące pole raniące wieże i wrogów */
 prochownik:{n:'Prochownik z Fajką',c:3,u:6,g:'sil',hp:740,dmg:128,as:1.2,r:16,sp:40,zost:['beczka',430],q:'Kto tu iskrzy?',d:'Nosi beczkę prochu na plecach. Gdy padnie, beczka wybucha.'},
 zielarka:{n:'Zielarka z Ogródkiem',c:3,u:9,g:'str',hp:440,dmg:86,as:1.3,r:72,sp:34,air:1,zost:['ziola',62],q:'Nie deptać mięty!',d:'Gdy padnie, wyrasta po niej ogródek, który leczy załogę.'},
 lustro:{n:'Zwierciadło Lokiego',c:2,u:10,g:'cza',spell:'klon',rad:62,dmg:0,d:'Zaklęcie. Klonuje twoich wojowników w okolicy. Każdy klon ma tylko 1 punkt życia.'},
 smolarz:{n:'Smolarz bez Rękawic',c:4,u:12,g:'sil',hp:980,dmg:132,as:1.3,r:16,sp:36,zost:['smola',58],q:'Gorące! Gorące!',d:'Gdy padnie, rozlewa płonącą smołę. Rani wieże i wrogów.'}};
/* małe stworki, które wychodzą z kart powyżej (rod = z której karty biorą premie) */
const MAL={pszczola:{rod:'ul',g:'roj',hp:52,dmg:21,as:.8,r:12,sp:56,fly:1,air:1},krasnal:{rod:'krasnale',g:'sil',hp:170,dmg:44,as:.95,r:13,sp:52},ludzik:{rod:'piernik',g:'twa',hp:230,dmg:40,as:1.1,r:14,sp:40}};
/* zaklęcia dla własnej załogi: liczba na karcie to leczenie */
/* siła klonów z lustra: część obrażeń oryginału, 70% na 1 poziomie karty i 3 punkty więcej z każdym kolejnym; m = mnożnik poziomu 1,1^(poziom-1) */
const klonS=m=>Math.round((.7+.3*Math.log(m)/Math.log(1.1)/10)*1e6)/1e6;
/* WYGLĄD: S.sk = kolor skóry + 10, gdy bohaterem jest kobieta (jedno pole, więc widzą to też inni gracze). Dla kobiety S.beard to fryzura: długa, warkocze, krótka */
const SKORA=['#ecb089','#c98a5e','#8a5a3c','#f6cbb0','#5f3b29','#3e271c'],WLOSY=['#dd6a20','#e2b648','#5a3a24','#d8dde2','#2f8f9c','#241c1b'],/* 0 = jasna skóra, 1 = bardzo ciemna: rumieniec, nos i usta mają pasować do odcienia, a nie świecić na czerwono */ciemn=h=>{const v=parseInt(h.slice(1),16),l=(.3*(v>>16)+.59*(v>>8&255)+.11*(v&255))/255;return Math.max(0,Math.min(1,(.52-l)/.28))},skOk=v=>{v=Math.floor(+v)||0;return v>=0&&v<20&&v%10<SKORA.length?v:0};
const LECZY=['rage','heal','fog','wind'];
const SHORT={berserk:'Berserk',helga:'Helga',olaf:'Łucznicy',owce:'Owce',taran:'Kłoda',kruki:'Kruki',sledzie:'Łososie',miod:'Beczka',skald:'Skald',wychodek:'Wychodek',walkiria:'Walkiria',troll:'Troll',bomba:'Bomba',tarcze:'Tarcze',piorun:'Piorun',szaman:'Szaman',wilki:'Wilki',zamiec:'Zamieć',ciotka:'Ciotka',niedzwiedz:'Niedźwiedź',myszy:'Myszy',procarz:'Dziadek',dzik:'Dzik',kozy:'Kozy',rosol:'Rosół',kury:'Kury',kucharz:'Kucharz',piromanka:'Piromanka',mgla:'Mgła',morsy:'Morsy',mewy:'Mewy',drwal:'Drwal',kiszonka:'Kiszonka',ul:'Ul',kret:'Kret',krasnale:'Krasnale',renifer:'Renifer',balon:'Balon',kowal:'Kowal',wiatr:'Wiatr',sowa:'Sowa',katapulta:'Katapulta',elektryk:'Elektryk',duchy:'Duchy',tesciowa:'Teściowa',mlot:'Młot',piernik:'Piernik',kraken:'Kraken',norna:'Norna',smok:'Smok',prochownik:'Prochownik',zielarka:'Zielarka',lustro:'Lustro',smolarz:'Smolarz'};
const RARE={owce:0,berserk:0,olaf:0,taran:0,miod:0,bomba:0,helga:1,kruki:1,sledzie:1,skald:1,tarcze:1,wilki:1,zamiec:1,wychodek:2,walkiria:2,piorun:2,szaman:2,ciotka:2,troll:3,niedzwiedz:3,myszy:0,procarz:0,dzik:0,kozy:0,kury:0,rosol:1,kucharz:1,morsy:1,mewy:1,kiszonka:1,duchy:1,wiatr:1,piromanka:2,mgla:2,drwal:2,ul:2,kret:2,krasnale:2,balon:2,kowal:2,sowa:2,katapulta:2,mlot:2,renifer:3,elektryk:3,tesciowa:3,piernik:3,kraken:3,norna:3,smok:3,prochownik:0,zielarka:1,lustro:2,smolarz:2};
/* rodziny kart: na nich opierają się zdolności i talenty */
const GR={roj:'Stado',sil:'Siłacze',twa:'Twardziele',str:'Strzelcy',lot:'Skrzydła',obl:'Burzyciele',cza:'Zaklęcia'};
const WOJ={n:'Woj',g:'sil',hp:270,dmg:62,as:1,r:15,sp:42};

/* ---- mnożniki jednej strony ---- */
const M0=()=>({dm:1,hm:1,sm:1,sp:1,rof:1,rng:1,ls:0,thorn:0,bld:1,unit:1,air:1,spl:1,arrow:1,aoe:1,start:0,rate:1,ctrl:1,tough:1,exec:1,open:1,low:1,guard:1,last:0,free:0,cry:0,loot:0,quest:0,spc:0,g:{},c:{},cost:{}});
const G=(m,g,v)=>m.g[g]=(m.g[g]||0)+v,C=(m,k,v)=>m.c[k]=(m.c[k]||0)+v;
/* cena karty po talentach */
const price=(m,k)=>Math.max(1,CARD[k].c-(CARD[k].spell?m.spc:0));
const pow=(m,k)=>{const M=MAL[k];return 1+(m.c[M?M.rod:k]||0)+(m.g[(M||CARD[k])?.g]||0)};

/* ---- przedmioty ---- */
/* broda z ekwipunku na postaci: kolory według rzadkości, długość, kształt */const BRODY=[[['#8a5a34','#c9702a','#e6e9ee','#f2b632'],.75],[['#6b4a30','#3a3030','#b0532a','#ffe9a8'],.6],[['#8a5a34','#c9702a','#d9dde2','#f2b632'],.42,{braidB:1}],[['#5a7a4a','#3f8a4a','#3a8a8a','#8ab83a'],.95,{point:1}],[['#c8ccd0','#dfe3e6','#f4f8ff','#ffe9a8'],.2,{curl:1}]];
const SLOT={helm:['Hełm','Garnek','Kask po dziadku','Durszlak','Czapka z bobra'],broda:['Broda','Doczepiana broda','Warkocz brodowy','Broda z wodorostów','Siwe wąsiska'],topor:['Topór','Tasak','Siekierka','Mrożony łosoś','Kotwica po wuju'],tarcza:['Tarcza','Pokrywka','Drzwi od szopy','Deska do krojenia','Koło od wozu'],buty:['Buty','Kalosze','Kapcie','Narty','Sandały ze skarpetą'],amulet:['Amulet','Ząb trolla','Kapsel szczęścia','Dzwonek krowy','Królicza łapka']};
const SUF=['z drugiej ręki','lekkiego smrodu','niedzielnego berserka','po szwagrze','wątpliwej jakości','wielkiego apetytu','mokrego łosia','północnego przeciągu','niezapłaconych rachunków','cichego bąka','spod łóżka','ostatniej szansy','podejrzanego wujka','trzeciego śniadania'];
/* v: [rzadki, legendarny]; f(m,v) zmienia mnożniki; d(v) opis (v już w procentach, chyba że raw) */
const ABL={
 owczy:{n:'Owczy pęd',s:['buty','amulet'],v:[.13,.22],d:v=>`Stado silniejsze o ${v}%`,f:(m,v)=>G(m,'roj',v)},
 gacie:{n:'Bez spodni, bez strachu',s:['topor','buty'],v:[.08,.13],d:v=>`Siłacze silniejsi o ${v}%`,f:(m,v)=>G(m,'sil',v)},
 wnuczek:{n:'Ulubiony wnuczek',s:['broda','amulet'],v:[.13,.21],d:v=>`Twardziele silniejsi o ${v}%`,f:(m,v)=>G(m,'twa',v)},
 oko:{n:'Prawie sokole oko',s:['helm','topor'],v:[.08,.14],d:v=>`Strzelcy silniejsi o ${v}%`,f:(m,v)=>G(m,'str',v)},
 piora:{n:'Pożyczone skrzydła',s:['helm','amulet'],v:[.18,.3],d:v=>`Skrzydła silniejsze o ${v}%`,f:(m,v)=>G(m,'lot',v)},
 rozbiorka:{n:'Ekipa rozbiórkowa',s:['topor','tarcza'],v:[.17,.28],d:v=>`Burzyciele silniejsi o ${v}%`,f:(m,v)=>G(m,'obl',v)},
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
 gardlo:{n:'Donośne gardło',s:['broda','helm'],v:[.6,1],d:v=>`Okrzyk dowódcy silniejszy o ${v}%`,f:(m,v)=>m.cry+=v}};
const abV=i=>i&&i.r>1&&ABL[i.a]?ABL[i.a].v[i.r-2]:0,abD=i=>{const A=ABL[i.a],v=abV(i);return A.d(A.raw?v:Math.round(v*100))};

/* ---- DRZEWKO TALENTÓW: trzy drogi po 12 talentów. Punkt za każdy poziom bohatera od drugiego.
   r = rząd (0-5), c = kolumna (0-2), x = ile razy można ulepszyć, o = od których talentów prowadzi ścieżka (wystarczy jeden),
   v = wartość jednego ulepszenia, f(m,v) = wpływ na bitwę, e = klucz premii dla osady (HB.eco), raw = v nie jest procentem.
   Rząd otwiera się po wydaniu TRR[r] punktów na tej samej drodze. */
const TRR=[0,3,7,12,18,25],TREE={
 w:{n:'Droga Topora',k:'Atak',t:{
  lapa:{n:'Ciężka łapa',r:0,c:1,x:5,a:'berserk',v:.01,d:v=>`obrażenia załogi +${v}%`,f:(m,v)=>m.dm+=v},
  tlum:{n:'W kupie siła',r:1,c:0,x:3,o:['lapa'],a:'owce',v:.02,d:v=>`grupy wojowników silniejsze o ${v}%`,f:(m,v)=>{for(const k in CARD)if(CARD[k].k)C(m,k,v)}},
  beben:{n:'Bębniarz na gapę',r:1,c:1,x:3,o:['lapa'],a:'skald',v:.01,d:v=>`załoga bije szybciej o ${v}%`,f:(m,v)=>m.rof+=v},
  olbrzym:{n:'Duży może więcej',r:1,c:2,x:3,o:['lapa'],a:'troll',v:.02,d:v=>`wojownicy za 4 i więcej miodu silniejsi o ${v}%`,f:(m,v)=>{for(const k in CARD)if(!CARD[k].spell&&CARD[k].c>3)C(m,k,v)}},
  szarza:{n:'Szarża',r:2,c:0,x:3,o:['tlum'],a:'wilki',v:.02,d:v=>`załoga biega szybciej o ${v}%`,f:(m,v)=>m.sm+=v},
  lowca:{n:'Łowca',r:2,c:1,x:3,o:['beben'],a:'olaf',v:.02,d:v=>`+${v}% obrażeń wojownikom`,f:(m,v)=>m.unit+=v},
  mlot:{n:'Młot',r:2,c:2,x:3,o:['olbrzym'],a:'taran',v:.03,d:v=>`+${v}% obrażeń budynkom`,f:(m,v)=>m.bld+=v},
  ptasznik:{n:'Ptasznik',r:3,c:0,x:3,o:['szarza','lowca'],a:'kruki',v:.12,d:v=>`+${v}% obrażeń latającym`,f:(m,v)=>m.air+=v},
  ostatnie:{n:'Ostatnie słowo',r:3,c:2,x:3,o:['lowca','mlot'],a:'bomba',v:.07,d:v=>`+${v}% obrażeń celom poniżej połowy życia`,f:(m,v)=>m.exec+=v},
  szal:{n:'Szał',r:4,c:0,x:3,o:['ptasznik'],a:'it:topor:0:2',v:.1,d:v=>`ranni wojownicy zadają o ${v}% więcej obrażeń`,f:(m,v)=>m.low+=v},
  dzwon:{n:'Głos jak dzwon',r:4,c:2,x:3,o:['ostatnie'],a:'piorun',v:.15,d:v=>`okrzyk dowódcy silniejszy o ${v}%`,f:(m,v)=>m.cry+=v},
  ragnarok:{n:'Ragnarok w gaciach',r:5,c:1,x:1,top:1,o:['szal','dzwon'],a:'it:topor:0:3',v:1,d:()=>'obrażenia załogi +8%, ciosy szybsze o 5%',m:'życie załogi −4%',f:m=>{m.dm+=.08;m.rof+=.05;m.hm-=.04}}}},
 t:{n:'Droga Tarczy',k:'Obrona',t:{
  skorupa:{n:'Gruba skóra',r:0,c:1,x:5,a:'helga',v:.01,d:v=>`życie załogi +${v}%`,f:(m,v)=>m.hm+=v},
  krew:{n:'Drugie śniadanie',r:1,c:0,x:3,o:['skorupa'],a:'szaman',v:.01,d:v=>`załoga leczy się o ${v}% zadanych obrażeń`,f:(m,v)=>m.ls+=v},
  geny:{n:'Geny po babci',r:1,c:1,x:3,o:['skorupa'],a:'niedzwiedz',v:.02,d:v=>`Siłacze i Twardziele silniejsi o ${v}%`,f:(m,v)=>{G(m,'sil',v);G(m,'twa',v)}},
  kolczuga:{n:'Kolczuga z puszek',r:1,c:2,x:3,o:['skorupa'],a:'tarcze',v:.03,d:v=>`strzały i pociski wież słabsze o ${v}%`,f:(m,v)=>m.arrow*=1-v},
  mur:{n:'Mur na wejściu',r:2,c:0,x:3,o:['krew'],a:'it:tarcza:0:1',v:.07,d:v=>`przez 4 sekundy po wejściu o ${v}% mniej obrażeń`,f:(m,v)=>m.guard*=1-v},
  prysznic:{n:'Zimny prysznic',r:2,c:1,x:3,o:['geny'],a:'ciotka',v:.12,d:v=>`twoi krócej leżą i marzną, o ${v}%`,f:(m,v)=>m.tough*=1-v},
  runy:{n:'Runy na gaciach',r:2,c:2,x:3,o:['kolczuga'],a:'it:amulet:0:2',v:.04,d:v=>`obrażenia obszarowe i zaklęcia słabsze o ${v}%`,f:(m,v)=>m.aoe*=1-v},
  jez:{n:'Jeż w kieszeni',r:3,c:0,x:3,o:['mur','prysznic'],a:'it:tarcza:0:2',v:.02,d:v=>`kto uderzy twoich z bliska, sam obrywa ${v}%`,f:(m,v)=>m.thorn+=v},
  testament:{n:'Testament',r:3,c:2,x:3,o:['prysznic','runy'],a:'sledzie',v:.01,d:v=>`pokonany wojownik wybucha za ${v}% swojego życia`,f:(m,v)=>m.last+=v},
  rosol:{n:'Rosół na drogę',r:4,c:0,x:3,o:['jez'],a:'miod',v:.02,d:v=>`życie załogi +${v}%`,f:(m,v)=>m.hm+=v},
  wieze:{n:'Wieże po dziadku',r:4,c:2,x:3,o:['testament'],a:'nav:osada',v:.04,e:'wie',d:v=>`obrona twojej osady +${v}%`},
  wujek:{n:'Niezniszczalny wujek',r:5,c:1,x:1,top:1,o:['rosol','wieze'],a:'it:tarcza:0:3',v:1,d:()=>'życie załogi +10%, leczenie +2% zadanych obrażeń',m:'załoga wolniejsza o 4%',f:m=>{m.hm+=.1;m.ls+=.02;m.sm-=.04}}}},
 s:{n:'Droga Rogu',k:'Spryt',t:{
  zyla:{n:'Żyłka do interesów',r:0,c:1,x:5,a:'nav:talia',v:.02,e:'pro',d:v=>`produkcja surowców +${v}%`},
  lakomczuch:{n:'Łakomczuch',r:1,c:0,x:3,o:['zyla'],a:'miod',v:1,raw:1,d:v=>`+${v} miodu na początku bitwy`,f:(m,v)=>m.start+=v},
  przepis:{n:'Przepis babci',r:1,c:1,x:3,o:['zyla'],a:'helga',v:.03,d:v=>`zaklęcia silniejsze o ${v}%`,f:(m,v)=>m.sp+=v},
  szwagier:{n:'Szwagier pomaga',r:1,c:2,x:3,o:['zyla'],a:'taran',v:.03,e:'bud',d:v=>`budowa krótsza o ${v}%`},
  kieszenie:{n:'Głębokie kieszenie',r:2,c:0,x:3,o:['lakomczuch'],a:'it:amulet:0:3',v:.04,e:'lup',d:v=>`łup z najazdów większy o ${v}%`},
  mroz:{n:'Zimna krew',r:2,c:1,x:3,o:['przepis'],a:'ciotka',v:.12,d:v=>`zamrożenie i spowolnienie wrogów dłuższe o ${v}%`,f:(m,v)=>m.ctrl+=v},
  przewoznik:{n:'Znajomy przewoźnik',r:2,c:2,x:3,o:['szwagier'],a:'nav:wyprawy',v:.04,e:'dro',d:v=>`wyprawy krótsze o ${v}%`},
  klient:{n:'Stały klient',r:3,c:0,x:3,o:['kieszenie','mroz'],a:'niedzwiedz',v:.05,e:'mio',d:v=>`miód na wyprawy wraca szybciej o ${v}%`},
  uczen:{n:'Pilny uczeń',r:3,c:2,x:3,o:['mroz','przewoznik'],a:'nav:hero',v:.03,e:'xp',d:v=>`doświadczenie +${v}%`},
  ladownosc:{n:'Ładowność na oko',r:4,c:0,x:3,o:['klient'],a:'sledzie',v:.1,e:'lod',d:v=>`miejsce na łodzi +${v}%`},
  nos:{n:'Nos do skarbów',r:4,c:2,x:3,o:['uczen'],a:'kruki',v:.08,e:'nos',d:v=>`szansa na przedmiot z wyprawy większa o ${v}%`},
  odyn:{n:'Oko Odyna',r:5,c:1,x:1,top:1,o:['ladownosc','nos'],a:'it:amulet:0:0',v:1,d:()=>'zaklęcia tańsze o 1 miodu, co dziesiąta zagrana karta jest za darmo',m:'obrażenia załogi −6%',f:m=>{m.spc=1;m.free=10;m.dm-=.06}}}}};
const TN={};for(const g in TREE)for(const k in TREE[g].t)TN[k]={...TREE[g].t[k],g,k};
const trSum=(T,g)=>Object.keys(TREE[g].t).reduce((s,k)=>s+(T[k]||0),0),trAll=T=>Object.keys(TREE).reduce((s,g)=>s+trSum(T,g),0);
/* czy talent jest otwarty: dość punktów wydanych na tej drodze w niższych rzędach i ścieżka od jednego z poprzedników */
const trOpen=(T,k)=>{const n=TN[k],low=Object.keys(TREE[n.g].t).reduce((s,j)=>s+(TN[j].r<n.r?T[j]||0:0),0);return low>=TRR[n.r]&&(!n.o||n.o.some(j=>T[j]>0))};
const trOk=T=>Object.keys(T).every(k=>TN[k]&&(!T[k]||trOpen(T,k)));
/* z niepewnego zapisu zostaje tylko to, co da się kupić za tyle punktów */
const trFix=(T,pts)=>{const o={};if(!T||typeof T!=='object'||Array.isArray(T))return o;for(const k in TN){const v=Math.min(TN[k].x,Math.max(0,T[k]|0));if(v)o[k]=v}return trAll(o)<=pts&&trOk(o)?o:{}};
const eco=T=>{const o={};for(const k in T)if(TN[k]?.e)o[TN[k].e]=TN[k].v*T[k];return o};
/* DROGA TARCZY wzmacnia też osadę: każdy punkt +0,5% obrony, a „Wieże po dziadku” dodatkowo swoje 4% (balans: obr/tal.js) */
const TRO=.005,trOb=(t,w)=>TRO*t+TN.wieze.v*w;
const trD=(k,l)=>{const n=TN[k],v=n.v*Math.max(1,l);return n.d(n.raw?v:Math.round(v*100))};
/* cechy: punkt siły = obrażenia, wytrzymałości = życie, sprytu = zaklęcia i miód */
const AT={sila:.0035,wytrz:.0035,spryt:.0055,sprytM:17};
/* PRZEDMIOTY: l = wymagany poziom bohatera, r = klasa. Wartość rośnie z poziomem i klasą, x = drobny los 0..1.
   IDR: szanse na klasę i zakres poziomu względem bohatera; 0-2 wyprawy od łatwej, 3 = pierwsza wygrana z jarlem */
const itV=(l,r,x=.5)=>Math.max(1,Math.round((4+1.6*l)*[1,1.45,1.95,2.5][r]*(.9+.2*x))),IDR=[{p:[.72,.24,.04,0],o:[-3,0]},{p:[.56,.32,.10,.02],o:[-3,1]},{p:[.42,.35,.18,.05],o:[-3,2]},{p:[.34,.38,.22,.06],o:[-3,3]}];
const itRoll=(q,lv,R=Math.random)=>{const D=IDR[q];let x=R(),r=0;while(r<3&&(x-=D.p[r])>=0)r++;while(!D.p[r])r--;return{r,l:Math.max(1,lv+D.o[0]+Math.floor(R()*(D.o[1]-D.o[0]+1))+Math.max(0,r-1))}};
/* ulepszanie w kuźni: do 5 przedmiotów jednej klasy, każdy dodaje szansę na jeden lepszej klasy */
const FG={n:5,p:.15};
/* miejsca w plecaku: 3 na początku, 8 od 25 poziomu */
const BGL=[1,1,1,5,10,15,20,25],bagN=lv=>BGL.filter(l=>lv>=l).length;
/* wyprawy: szansa podstawowa i premia za spryt, która maleje, im więcej go masz; na wyższym poziomie potrzeba go więcej */
/* t: czas w sekundach. Wysłany bohater wraca po takim czasie, jaki zajmuje zwykle ta sama wyprawa w grze (2, 5 i 10 minut), więc na karcie jest jeden czas */const DIFF=[{n:'Spacerek',t:120,m:8,k:.8,x:1.1,ch:82,mx:94,it:.16},{n:'Porządna wyprawa',t:300,m:14,k:1.8,x:2.6,ch:60,mx:84,it:.28},{n:'Głupi pomysł',t:600,m:22,k:3.6,x:5.5,ch:38,mx:68,it:.45}],qCh=(d,sp,lv)=>Math.min(DIFF[d].mx,Math.round(DIFF[d].ch+30*sp/(sp+12+4*lv)));
/* h: {lv, a:{sila,wytrz,spryt} razem z przedmiotami, eq:[przedmioty], tal:{klucz:poziom}} */
const mods=h=>{const m=M0(),a=h.a||{},e=k=>Math.max(0,(a[k]||0)-5);m.dm+=.012*((h.lv||1)-1)+AT.sila*e('sila');m.hm+=.012*((h.lv||1)-1)+AT.wytrz*e('wytrz');m.sp+=.012*((h.lv||1)-1)+AT.spryt*e('spryt');m.start+=e('spryt')/AT.sprytM;for(const t in h.tal||{}){const n=TN[t];if(n?.f&&h.tal[t])n.f(m,n.v*h.tal[t])}for(const i of h.eq||[]){const v=abV(i);if(v)ABL[i.a].f(m,v)}return m};

/* ---- wspólne liczenie ciosu dla obu bitew ---- */
const hitCalc=(u,t,d,kind,A,B)=>{if(u&&!u.tower){d*=t.st?A.bld:A.unit;if(t.fly)d*=A.air;if(!t.st&&t.hp<t.mx*.5)d*=A.exec;if(u.age<6)d*=A.open;if(u.hp<u.mx*.6&&!u.st)d*=A.low}if(!t.st){if(kind==='arrow')d*=B.arrow*(t.arm||1);else if(kind==='aoe')d*=B.aoe;if(t.age<4)d*=B.guard}return d};
/* pojemność magazynu i spichlerza: na pierwszych poziomach większa, żeby produkcja nie przepadała po godzinie. Te same liczby są w bazie (los_pojemnosc w baza/ataki.sql) */const CAPX=[3,2.7,2.35,2,1.7,1.45,1.25,1.1],capL=l=>Math.round(600*1.6**(l-1)*(CAPX[l-1]||1)/10)*10;
root.HB={capL,MAL,LECZY,klonS,SKORA,WLOSY,ciemn,skOk,itV,IDR,itRoll,BGL,bagN,DIFF,qCh,CARD,SHORT,RARE,GR,WOJ,M0,BRODY,SLOT,SUF,ABL,abV,abD,TREE,TN,TRR,trSum,trAll,trOpen,trOk,trFix,trD,TRO,trOb,eco,AT,mods,pow,price,hitCalc,FG};
})(typeof window==='undefined'?globalThis:window);
