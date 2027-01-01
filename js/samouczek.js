/* SAMOUCZEK: Babcia Helga pokazuje grę w krótkich lekcjach. Dla wszystkich graczy.
   Kiedy: 1) pierwsza lekcja przy wejściu do gry, 2) kroki danego miejsca, gdy gracz pierwszy raz tam zajrzy, 3) raz na parę minut w wiosce Helga pyta, czy pokazać kolejną.
   KAŻDA NOWA FUNKCJA W GRZE DOSTAJE TU KROK. Wystarczy dopisać wiersz do R: gracz, który resztę już widział, zobaczy tylko ten nowy.
   Lekcja: [nazwa, zaproszenie Helgi, [kroki]]. Krok: [stały identyfikator, tytuł, tekst, co podświetlić (pierwszy widoczny selektor), dokąd przejść]. Identyfikatorów nie zmieniamy.
   Dokąd: 'osada' | 'hero' | 'talia' | 'wyprawy' | 'atk' | 'def' | 'znajomi' | 'b:budynek' | 'kron'. Kroki z miejscem 'osada' i 'kron' pokazują się tylko z zaproszenia. Test: sam.py */
window.SAM0=E=>{const R=[
['Pierwsze kroki','',[
 ['wit','Witaj w osadzie!','Jestem Helga. Pokażę ci najpierw kilka najważniejszych rzeczy. Zajmie to minutę.','','osada'],
 ['bud','Budynki','Dotknij budynku albo jego tarczki, żeby go otworzyć. Liczba to poziom, a zielona tarczka znaczy, że stać cię na rozbudowę.','.tag[data-b=hala] i','osada'],
 ['dym','Dymki nad budynkami','Tartak, kopalnia i wędzarnia pracują same. Gdy pojawi się dymek, dotknij go i zabierz surowce. Czerwony dymek znaczy, że nie masz na nie miejsca.','.tag[data-b=tartak].bub .bb2|.tag[data-b=tartak] i','osada'],
 ['roz','Rozbudowa','Tym przyciskiem rozbudujesz budynek. Pilnuj chaty jarla, bo inne budynki mogą wyprzedzić ją tylko o jeden poziom.','#panel [data-go]','b:hala'],
 ['hel','Moje prośby','Tu czekam z zadaniami i płacę surowcami. Na początek wystarczy! Złota kropka pokaże ci, gdzie mam jeszcze coś do pokazania.','#goal','osada']]],
['Wyprawy','Bohater się nudzi. Wyślemy go na wyprawę?',[
 ['wyp','Wyprawy','Wyślij bohatera na wyprawę. Kosztuje to miód, który sam się uzupełnia. Bohater wraca z doświadczeniem, a czasem z przedmiotem.','#v-wyprawy .card:has([data-q])|#v-wyprawy .card:has(#qe)','wyprawy'],
 ['wyg','Zagraj w wyprawę','Możesz też pójść sam w dziki las. Szukaj drogi do szefa, zbieraj drewno, rudę i skrzynie. Gdy zapadnie noc, pilnuj pochodni i rozpalaj ogniska.','#v-wyprawy [data-qg]|#v-wyprawy .card:has(#qe)','wyprawy'],
 ['joy','Joystick i guziki','Palcem prowadzisz bohatera, a guzikami robisz unik i rozpalasz ognisko. Jeśli wolisz odwrotnie, w Ustawieniach, w dziale Wyprawy, przełożysz joystick na prawą stronę.','#v-wyprawy [data-qg]|#v-wyprawy .card:has(#qe)','wyprawy'],
 ['umj','Umiejętność na wyprawę','Przed drogą wybierasz, co robi guzik obok uniku. Zaczynasz z ogniskiem, a kolejne umiejętności odblokowuje poziom wyprawy.','#v-wyprawy .umk|#v-wyprawy .card:has(#qe)','wyprawy'],
 ['bos','Wspólny boss','W zatoce przy osadzie stoi boss, a jego życie jest wspólne dla wszystkich graczy. Każdy ma trzy ataki dziennie, sam albo ze znajomymi. Gdy boss padnie, każdy, kto pomógł, dostaje łup.','#v-wyprawy .bsu|#v-wyprawy .card:has(#qe)','wyprawy'],
 ['raz','Wspólna wyprawa','Zaproś znajomych, którzy są teraz w grze: krótką wyprawę przejdziecie we dwoje, średnią w cztery osoby, a długą nawet w sześć. Każdy może iść na inną polanę, a niebieskie kropki na mapie pokazują, gdzie są inni. Im więcej was na polanie, tym silniejsi wrogowie. Kto padnie, tego podniesie osoba stojąca obok.','#v-wyprawy [data-qz]|#v-wyprawy .card:has(#qe)','wyprawy']]],
['Talia','Chcesz zobaczyć, kto popłynie z tobą na najazd?',[
 ['kar','Twoja talia','Na najazd płynie osiem kart. Dotknij karty, żeby przeczytać, co robi, ulepszyć ją albo wymienić na inną.','#v-talia .deck','talia'],
 ['odb','Nowe karty','Kolejne karty odblokujesz, gdy rozbudujesz chatę jarla. Kuźnia pozwala ulepszać karty na wyższe poziomy.','#v-talia .deck ~ .deck','talia'],
 ['srt','Sortowanie kart','Ułóż karty według kosztu, nazwy, rzadkości, poziomu albo rodziny. Drugie dotknięcie odwraca kolejność, a trzecie wyłącza sortowanie.','#ksr','talia']]],
['Najazdy','Jarlowie sami się nie złupią. Pokazać ci, jak to się robi?',[
 ['jar','Jarlowie','Jarlowie stoją w kolejce do lania. Za pierwszą wygraną z każdym dostajesz trofea, łup i przedmiot.','#v-najazd .foe.nx','atk'],
 ['bit','Jak wygląda bitwa','Przeciągasz karty na plażę, a załoga rusza sama. Miód na kolejne karty dostajesz za zburzone budynki. Zaklęcia zranią chatę dopiero, gdy padnie brama.','#v-najazd .foe.nx [data-f]','atk'],
 ['los','Losowy gracz','Tu napadniesz na osadę prawdziwego gracza i zabierzesz część jego surowców. Im silniejszy rywal, tym więcej trofeów. Nowe napady dostajesz o północy i w południe. Przeciwnika możesz kilka razy zmienić.','#los','atk'],
 ['rew','Rewanże','Pokonanego jarla możesz złupić jeszcze raz. Każdy kolejny rewanż tego dnia daje trochę mniej łupu, a o północy łup znowu jest cały.','#rwz','atk']]],
['Bohater','Masz chwilę? Pokażę ci, jak wzmocnić bohatera.',[
 ['ekw','Ekwipunek','Masz sześć miejsc na przedmioty. Dotknij miejsca, żeby zobaczyć, co nosisz i na co możesz to wymienić.','#v-hero .hw','hero'],
 ['obh','Obróć bohatera','Przesuń palcem po bohaterze, żeby obejrzeć go z każdej strony. Każdy przedmiot, który założysz, zmienia jego wygląd.','#v-hero .mdw','hero'],
 ['ple','Plecak','Tu trafiają znaleziska. Dotknij przedmiotu, żeby porównać go z noszonym, założyć albo przetopić na surowce.','#bag','hero'],
 ['prz','Porównywanie przedmiotów','Przytrzymaj palcem dowolny przedmiot: w plecaku, na rynku, w kuźni albo przy znalezisku. Zobaczysz obok to, co teraz nosisz, i co się zmieni.','#bag','hero'],
 ['kpo','Karty pomocy','Na wygranych wyprawach i u bossa bardzo rzadko trafisz kartę pomocy. Jedne skracają budowę, inne od razu dolewają miodu. Leżą w plecaku razem z przedmiotami. Użyjesz ich tutaj, w kolejce budowy albo przy beczce z miodem.','#bag','hero'],
 ['sta','Punkty bohatera','Za każdy poziom bohatera rozdajesz punkty. Siła i wytrzymałość wzmacniają załogę, a spryt wzmacnia zaklęcia i pomaga na wyprawach.','#staty','hero'],
 ['tal','Drzewko talentów','Za kolejne poziomy wybierasz też talenty. Jedne wzmacniają atak, inne obronę, a jeszcze inne osadę.','#talc','hero']]],
['Kuźnia','Wiesz, że przedmioty można ulepszać?',[
 ['ule','Ulepszanie przedmiotów','W kuźni zamienisz kilka słabszych przedmiotów na jeden lepszej klasy. Nie wyrzucaj staroci!','#panel [data-fg]','b:kuznia'],
 ['har','Hartowanie ekwipunku','Tu wzmocnisz to, co nosisz. Każdy poziom hartowania dodaje siły przedmiotowi i trochę obrony osadzie. Poziom widać na obrazku przedmiotu.','#panel [data-hr]','b:kuznia']]],
['Karczma','Floki siedzi w karczmie i szuka kogoś do gry w kości.',[
 ['kos','Kości Jarla','W karczmie zagrasz z Flokim w kości o surowce. Floki przysięga, że gra uczciwie.','#panel [data-ks]','b:karczma']]],
['Stajnia','Konie w stajni aż rwą się do wyścigu. Zajrzysz?',[
 ['kon','Wyścigi konne','W stajni postawisz na konia albo pojedziesz własnym. Wygrywaj w lidze, żeby awansować, albo ścigaj się na żywo ze znajomymi.','#panel [data-kw]','b:stajnia']]],
['Plac targowy','Brakuje ci żelaza albo drewna? Pokażę ci targ.',[
 ['tar','Plac targowy','Tu wymienisz jedne surowce na drugie. Ilość wybierz suwakiem. Im wyższy poziom placu, tym lepsza wymiana.','#panel .tgt','b:targ'],
 ['ryn','Rynek graczy','Na rynku kupisz przedmioty i surowce od innych graczy. Możesz też wystawić swoje.','#panel [data-ry]','b:targ']]],
['Obrona','Ktoś w końcu nas napadnie. Przygotujemy osadę?',[
 ['obr','Obrona osady','Ustaw wieże, ich ulepszenia i pułapki. Punkty na obronę daje strażnica, więc ją też rozbudowuj.','#v-najazd .twr','def'],
 ['kob','Karty w obronie','Wybrane karty pilnują osady i same biją napastników, ale nie płyną wtedy na najazdy. Miejsca odblokowuje chata jarla.','#v-najazd .card:has(.kr4)','def'],
 ['umo','Umocnij osadę','Masz za dużo surowców? Za drewno, żelazo i łososie wzmocnisz całą obronę na dobę. Są trzy stopnie, a każdy następny jest mocniejszy i droższy.','#v-najazd [data-um]','def']]],
['Znajomi','We dwóch łupi się raźniej. Pokazać ci znajomych?',[
 ['zna','Znajomi','Dodaj znajomego po nazwie. Możecie na siebie napadać, wymieniać się rzeczami i ścigać.','#v-znajomi input','znajomi'],
 ['wym','Wymiany i wspólne najazdy','Przy znajomym znajdziesz najazd na jego osadę i wyścig, kto szybciej złupi jarla. W zakładce Wymiany dasz mu przedmioty i surowce, a w jego profilu odwiedzisz osadę.','#v-znajomi .seg','znajomi'],
 ['mlt','Podaj młotek','Gdy u znajomego trwa budowa, odwiedź jego osadę i podaj mu młotek. Skrócisz mu budowę o pięć minut, a sam dostaniesz łyk miodu. Każdemu pomożesz raz dziennie.','#v-znajomi .seg','znajomi']]],
['Nagrody','Chcesz zobaczyć, gdzie czekają nagrody?',[
 ['osi','Osiągnięcia','Za swoje wyczyny zbierasz gwiazdki i nagrody. Czerwona kropka znaczy, że coś na ciebie czeka.','#s-ach','osada'],
 ['ran','Trofea i ranking','Za wygrane najazdy dostajesz trofea. Dotknij pucharu, żeby zobaczyć, kto rządzi na fiordzie.','#trb','osada'],
 ['kro','Kronika osady','W ustawieniach znajdziesz kronikę. Obejrzysz w niej powtórki napadów na ciebie i swoich ataków.','#box','kron']]],
['Dobrze wiedzieć','Mam jeszcze parę drobnych rad. Posłuchasz?',[
 ['sur','Surowce','Drewno, żelazo i łososie. Dotknij któregoś, a zobaczysz, ile jeszcze zmieścisz i kiedy będzie pełno.','#top .rs','osada'],
 ['cam','Rozejrzyj się','Przesuwaj wioskę jednym palcem. Dwoma palcami ją przybliżysz, obrócisz i przechylisz. Na komputerze użyj myszki i kółka.','','osada'],
 ['lod','Łódź z łupem','Łup, który nie mieści się w magazynie, czeka na łodzi. Rozładujesz go, gdy zrobisz miejsce.','#panel .eff','b:lodz'],
 ['zor','Zorza','Czasem nad fiordem pojawia się zorza. Załoga bije wtedy jarlów mocniej, więc warto wtedy płynąć na najazd.','','osada'],
 ['ust','Ustawienia','Tu zmienisz język, grafikę, dźwięk i powiadomienia. Tu też możesz włączyć samouczek jeszcze raz.','#sn','osada'],
 ['wgl','Trzy wyglądy gry','W Ustawieniach, w dziale Grafika, wybierzesz wygląd: Stary, Bajkowy albo Realistyczny. Gra uruchomi się wtedy ponownie, a twój postęp zostanie.','#sn','osada'],
 ['por','Pora dnia','Tym guzikiem przełączasz świt, dzień, zmierzch i noc. Ostatnie dotknięcie przywraca zwykły cykl.','#s-time','osada']]]];
const $=s=>document.querySelector(s),ALL=R.flatMap(([n,,L],r)=>L.map((k,i)=>({id:k[0],t:k[1],d:k[2],e:k[3],w:k[4],r,i,n,z:L.length}))),/* wybór wyglądu gry i guzik pory dnia ma tylko konto testowe */AL=()=>ALL.filter(k=>E.test()||!['wgl','por','umj','bos','kpo','umo','mlt'].includes(k.id)).filter(k=>k.id!=='obh'||window.MD?.da(E.S)),st=()=>{const S=E.S;if(S.sam?.v!==2||!Array.isArray(S.sam.o))S.sam={v:2,o:[]};return S.sam},ma=id=>st().o.includes(id);
/* od: kiedy ostatnio coś pokazywaliśmy, byl: ostatnie miejsce gracza, sk: odłożone na później (do końca tej gry) */let od=Date.now()-6e4,byl='osada',sk=new Set(),zap=null;let Q=null,at=0,el=null,raf=0,tg=null,ost='';
const wid=e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'};
const cel=k=>{for(const s of k.e.split('|')){if(!s)continue;for(const e of document.querySelectorAll(s))if(wid(e))return e}return null};
/* gdzie teraz jest gracz */
const gdzie=()=>$('#modal').classList.contains('on')?'':$('#panel').classList.contains('on')?'b:'+E.sel:E.tab==='najazd'?E.ntab:E.tab;
/* przejście na właściwy ekran */
function idz(w){if(gdzie()===w)return;const m=$('#modal').classList.contains('on');if(w==='kron')return E.kron();if(m)E.close();if(w[1]===':'){if(E.tab!=='osada')E.go('osada');E.openB(w.slice(2));return}if($('#panel').classList.contains('on'))E.shut();if(w==='atk'||w==='def'){E.ntab=w;return E.go('najazd')}if(E.tab!==w||w!=='osada')E.go(w)}
/* dziura w ciemnej zasłonie idzie za podświetlonym elementem, a dymek Helgi staje tam, gdzie jest więcej miejsca */
function uklad(){raf=requestAnimationFrame(uklad);if(!el)return;const A=$('#app').getBoundingClientRect(),h=el.firstChild,b=el.lastChild;if(tg&&!tg.isConnected)tg=cel(Q[at]);const q=tg&&wid(tg)?tg.getBoundingClientRect():null;let x=0,y=0,w=0,z=0;if(q){const p=6,t=Math.max(q.top-p,A.top+2),l=Math.max(q.left-p,A.left+2),v=tg.closest('.view')?.getBoundingClientRect(),B=Math.min(q.bottom+p,A.bottom-2,v?v.bottom-2:1e9),P=Math.min(q.right+p,A.right-2);x=l-A.left;y=t-A.top;w=P-l;z=B-t}
 const bw=b.offsetWidth,bh=b.offsetHeight;let bx,by;const wolne={d:A.height-(y+z),g:y,p:A.width-(x+w),l:x};if(!q||w<4||z<4){bx=(A.width-bw)/2;by=(A.height-bh)/2;w=z=0}else if(wolne.d>=bh+16){bx=x+w/2-bw/2;by=y+z+12}else if(wolne.g>=bh+16){bx=x+w/2-bw/2;by=y-bh-12}else if(wolne.p>=bw+16){bx=x+w+12;by=y+z/2-bh/2}else if(wolne.l>=bw+16){bx=x-bw-12;by=y+z/2-bh/2}else{/* element zajmuje prawie cały ekran: dymek na dole */bx=A.width>A.height?A.width-bw-8:(A.width-bw)/2;by=y+z/2>A.height/2?8:A.height-bh-8}
 bx=Math.max(8,Math.min(A.width-bw-8,bx));by=Math.max(8,Math.min(A.height-bh-8,by));const k=[x,y,w,z,bx,by].map(Math.round).join();if(k===ost)return;ost=k;h.style.cssText=w?`left:${x}px;top:${y}px;width:${w}px;height:${z}px`:'left:50%;top:50%;width:0;height:0;border-color:#0000';b.style.left=bx+'px';b.style.top=by+'px'}
function rys(){const k=Q[at],b=el.lastChild,osti=at===Q.length-1;b.innerHTML=`<div class="smh"><canvas width="264" height="264" aria-hidden="true"></canvas><div class="grow"><small><span>${k.n}</span> <b data-nt>${at+1}/${Q.length}</b></small><h3>${k.t}</h3></div><button class="plain x" data-sx aria-label="Przerwij samouczek">✕</button></div><p>${k.d}</p><div class="smp"><i style="width:${(at+1)/Q.length*100}%"></i></div><div class="row">${Q.length>1?`<button class="plain" data-sw ${at?'':'disabled'}>Wstecz</button>`:''}<button class="go" data-sd>${osti?'Gotowe':'Dalej'}</button></div>`;
 const c=b.querySelector('canvas');window.VC&&window.THREE&&VC.get('giver',im=>{if(!c.isConnected)return;const x=c.getContext('2d'),z=im.width/384;x.drawImage(im,60*z,10*z,264*z,264*z,0,0,264,264)});b.querySelector('[data-sd]').onclick=()=>dalej();if(Q.length>1)b.querySelector('[data-sw]').onclick=()=>{if(at){at--;krok()}};b.querySelector('[data-sx]').onclick=pyt;ost=''}
let nrK=0;function krok(){const k=Q[at],n=++nrK;tg=null;ost='';idz(k.w);rys();E.sfx('karta');/* ekran potrzebuje chwili: panel wjeżdża, a listy się rysują */let i=0;const f=()=>{if(!el||n!==nrK)return;tg=cel(k);if(tg&&k.w!=='osada'&&!k.w.startsWith('b:')){const v=tg.closest('.view,#ryl');if(v){const q=tg.getBoundingClientRect(),a=v.getBoundingClientRect();v.scrollTop+=q.top-a.top-Math.max(12,Math.min(70,(a.height-q.height)/4))}}if(!tg&&k.e&&++i<12)setTimeout(f,120);ost=''};setTimeout(f,60)}
function dalej(){const o=st().o,k=Q[at];if(!o.includes(k.id))o.push(k.id);E.save();if(at<Q.length-1){at++;krok()}else kon(1)}
function kon(ok){cancelAnimationFrame(raf);raf=0;if(!ok)Q?.forEach(k=>sk.add(k.id));el?.remove();el=null;Q=null;tg=null;nrK++;/* gracz zostaje tam, gdzie skończyła się lekcja, i może od razu spróbować */if($('#modal').classList.contains('on'))E.close();byl=gdzie();od=Date.now();E.save();if(ok)E.sfx('awans')}
/* krzyżyk: później albo wyłącz na dobre */
function pyt(){const b=el.lastChild;b.innerHTML=`<div class="smh"><div class="grow"><h3>Przerwać samouczek?</h3></div></div><p>Możesz wrócić do niego później. Włączysz go w ustawieniach.</p><div class="row wrap"><button class="plain" data-p>Dokończę później</button><button class="red" data-n>Wyłącz samouczek</button><button class="go" data-t>Zostaję</button></div>`;ost='';b.querySelector('[data-p]').onclick=()=>kon();b.querySelector('[data-n]').onclick=()=>{E.S.cfg.sam=0;kon()};b.querySelector('[data-t]').onclick=()=>{rys()}}
function start(L){if(el||!L.length)return 0;zapOff();Q=L;at=0;el=document.createElement('div');el.id='sam';el.innerHTML='<div class="smd"></div><div class="smb" role="dialog" aria-label="Samouczek"></div>';/* zasłona łapie dotyk, więc niczego nie kupisz przypadkiem; dotknięcie podświetlonego miejsca znaczy „Dalej” *//* przycisk podmienia treść dymka, więc klik nie może iść dalej do zasłony: przeskoczyłby dwa kroki */el.lastChild.onclick=e=>e.stopPropagation();el.onclick=e=>{const d=el.firstChild.getBoundingClientRect();if(d.width&&e.clientX>=d.left&&e.clientX<=d.right&&e.clientY>=d.top&&e.clientY<=d.bottom&&el.querySelector('[data-sd]'))dalej()};$('#app').appendChild(el);krok();uklad();return 1}
/* zaproszenie: mała kartka nad dolnym paskiem, nie blokuje wioski */
const zapOff=()=>{zap?.remove();zap=null},zostalo=r=>AL().filter(k=>k.r===r&&!ma(k.id)&&!sk.has(k.id));
function zapros(){const r=R.findIndex((x,i)=>i&&zostalo(i).length);if(r<0)return;zap=document.createElement('div');zap.id='smi';zap.innerHTML=`<canvas width="264" height="264" aria-hidden="true"></canvas><div class="grow"><p>${R[r][1]}</p><div class="row"><button class="plain" data-zn>Później</button><button class="go" data-zt>Pokaż</button></div></div>`;zap.style.bottom=$('#app').getBoundingClientRect().bottom-$('#nav').getBoundingClientRect().top+8+'px';$('#app').appendChild(zap);const c=zap.querySelector('canvas');window.VC&&window.THREE&&VC.get('giver',im=>{const x=c.getContext('2d'),z=im.width/384;x.drawImage(im,60*z,10*z,264*z,264*z,0,0,264,264)});E.sfx('karta');zap.querySelector('[data-zt]').onclick=()=>start(zostalo(r));zap.querySelector('[data-zn]').onclick=()=>{zapOff();od=Date.now()+6e5}}
/* co chwilę: nowe miejsce to jego lekcja, a spokojna wioska po paru minutach to zaproszenie */
/* złota kropka tam, gdzie czeka lekcja (czerwona znaczy nagrodę). Atrybut, a nie klasa, bo gra sama przepisuje klasy */
const ZN={wyprawy:'#nav [data-t=wyprawy]',hero:'#nav [data-t=hero]',talia:'#nav [data-t=talia]',atk:'#nav [data-t=najazd],#v-najazd [data-n=atk]',def:'#nav [data-t=najazd],#v-najazd [data-n=def]',znajomi:'#s-zna'};
function znaki(){const M=new Set();if(E.S.cfg.sam!==0&&!zostalo(0).length)for(const k of AL())if(k.r&&!ma(k.id)&&!sk.has(k.id)){const q=k.w[1]===':'?`.tag[data-b=${k.w.slice(2)}]`:ZN[k.w];if(q)document.querySelectorAll(q).forEach(e=>M.add(e))}document.querySelectorAll('[data-smk]').forEach(e=>M.has(e)||e.removeAttribute('data-smk'));M.forEach(e=>e.dataset.smk||(e.dataset.smk=1))}
let kand='';function tik(){if(el||!E.S||!E.samOn())return;znaki();if(!E.wolny()||E.S.cfg.sam===0||zostalo(0).length){zapOff();return}const g=gdzie();if(g!=='osada')zapOff();if(g!==byl){if(g!==kand){kand=g;return}byl=g;if(g&&g!=='osada')start(AL().filter(k=>k.r&&k.w===g&&!ma(k.id)&&!sk.has(k.id)));return}kand='';if(g==='osada'&&!zap&&Date.now()-od>18e4)zapros()}
setInterval(()=>{try{tik()}catch(e){console.warn('samouczek',e)}},350);
return{get on(){return!!el},R,get ALL(){return AL()},gdzie,cicho:t=>od=Date.now()-t,/* przy wejściu do gry tylko pierwsza lekcja */auto:()=>E.S.cfg.sam===0?0:start(zostalo(0)),rozdzial:r=>start(AL().filter(k=>k.r===r)),wszystko:()=>{st().o=[];sk.clear();byl='osada';E.S.cfg.sam=1;return start(zostalo(0))},ile:r=>{const L=AL().filter(k=>k.r===r);return[L.filter(k=>ma(k.id)).length,L.length]},stop:()=>{zapOff();el&&kon()}}};
