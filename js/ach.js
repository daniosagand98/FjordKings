/* OSIĄGNIĘCIA: 30 sztuk, każde ma trzy gwiazdki. t = progi, v(s) = postęp gracza, a = obrazek.
   Progi policzone symulacją: codzienny gracz (ok. 12 bitew dziennie) zbiera komplet w ok. 3 miesiące, niedzielny (ok. 5) w ok. 6.
   Liczniki bitew są w S.ac.c. Liczą się tylko walki z następnym jarlem i z pięcioma ostatnio pokonanymi. */
(root=>{
const c=k=>s=>s.ac?.c[k]||0,B=s=>Object.values(s.b),K=s=>Object.keys(HB.CARD).map(k=>s.k[k]||1),leg=s=>Object.values(s.eq).filter(i=>i&&i.r===3).length;
const GRP={bit:'Bitwy',osa:'Osada',boh:'Bohater i karty'};
const LIST=[
 {k:'win',g:'bit',a:'berserk',n:'Postrach fiordu',d:'Wygrywaj bitwy z jarlami.',t:[1,100,400],v:c('win')},
 {k:'raid',g:'bit',a:'taran',n:'Gość bez zapowiedzi',d:'Wygrywaj bez wysyłania zwiadu.',t:[5,40,150],v:c('raid')},
 {k:'duel',g:'bit',a:'tarcze',n:'Kamień na kamieniu',d:'Wygrywaj, burząc wszystkie wrogie budynki.',t:[3,30,120],v:c('duel')},
 {k:'jarl',g:'bit',a:'jarl9',n:'Kolekcjoner jarlów',d:'Pokonuj kolejnych jarlów.',t:[3,15,35],v:s=>s.foe},
 {k:'tr',g:'bit',a:'it:helm:0:3',n:'Półka na trofea',d:'Miej jak najwięcej trofeów naraz.',t:[200,800,2000],v:c('tr')},
 {k:'fast',g:'bit',a:'wilki',n:'Zdążyć przed obiadem',d:'Wygrywaj w najwyżej 75 sekund.',t:[1,40,150],v:c('fast')},
 {k:'str',g:'bit',a:'troll',n:'Nie do zatrzymania',d:'Wygrywaj bitwy jedną po drugiej.',t:[3,8,15],v:c('best')},
 {k:'clean',g:'bit',a:'helga',n:'Zostało na toast',d:'Wygrywaj, gdy zostanie ci co najmniej 6 miodu.',t:[1,20,75],v:c('clean')},
 {k:'cry',g:'bit',a:'skald',n:'Ból gardła',d:'Wygrywaj bez Okrzyku.',t:[1,20,75],v:c('cry')},
 {k:'nosp',g:'bit',a:'owce',n:'Żadnych sztuczek',d:'Wygrywaj bez zagrania zaklęcia.',t:[1,20,75],v:c('nosp')},
 {k:'cheap',g:'bit',a:'olaf',n:'Wikingowie z przeceny',d:'Wygrywaj talią, której karty kosztują średnio najwyżej 3 miodu.',t:[1,15,60],v:c('cheap')},
 {k:'allk',g:'bit',a:'niedzwiedz',n:'Każdy się przyda',d:'Wygrywaj z różnymi kartami w talii.',t:[10,15,20],v:s=>s.ac?.w?.length||0},
 {k:'kb',g:'bit',a:'bomba',n:'Remont generalny',d:'Burz wrogie wieże i budynki.',t:[25,600,3000],v:c('kb')},
 {k:'ku',g:'bit',a:'walkiria',n:'Tłok w Walhalli',d:'Pokonuj wojowników wroga.',t:[20,300,1500],v:c('ku')},
 {k:'sp',g:'bit',a:'piorun',n:'Przepisy babci',d:'Rzucaj zaklęcia w bitwach.',t:[20,400,2000],v:c('sp')},
 {k:'lose',g:'bit',a:'szaman',n:'Nic się nie stało',d:'Przegrywaj z honorem, czyli po co najmniej minucie walki.',t:[1,25,150],v:c('lose')},
 {k:'hala',g:'osa',a:'nav:osada',n:'Dom z widokiem',d:'Rozbudowuj chatę jarla.',t:[5,13,20],v:s=>s.b.hala},
 {k:'suma',g:'osa',a:'wychodek',n:'Wieczny plac budowy',d:'Zbieraj poziomy wszystkich budynków razem.',t:[40,150,240],v:s=>B(s).reduce((a,b)=>a+b,0)},
 {k:'bub',g:'osa',a:'sledzie',n:'Szybkie palce',d:'Zbieraj dymki z surowcami nad budynkami.',t:[10,300,1000],v:c('bub')},
 {k:'tar',g:'osa',a:'ciotka',n:'Handlarz na pół etatu',d:'Wymieniaj surowce na placu targowym.',t:[1,30,150],v:c('tar')},
 {k:'goal',g:'osa',a:'giver',n:'Pupilek Helgi',d:'Spełniaj prośby Babci Helgi.',t:[3,6,9],v:s=>s.goal},
 {k:'dni',g:'osa',a:'miod',n:'Stały bywalec',d:'Zaglądaj do osady w różne dni.',t:[5,30,90],v:c('dni')},
 {k:'lv',g:'boh',a:'nav:hero',n:'Coraz mądrzejsza broda',d:'Zdobywaj poziomy bohatera.',t:[10,35,80],v:s=>s.lv},
 {k:'q',g:'boh',a:'nav:wyprawy',n:'Zawsze w drodze',d:'Kończ wyprawy sukcesem.',t:[5,150,600],v:c('q')},
 {k:'hard',g:'boh',a:'it:buty:0:2',n:'Głupi, ale skuteczny',d:'Kończ sukcesem wyprawy „Głupi pomysł”.',t:[1,60,250],v:c('hard')},
 {k:'leg',g:'boh',a:'it:amulet:0:3',n:'Nos do skarbów',d:'Znajduj legendarne przedmioty.',t:[1,10,35],v:c('leg')},
 {k:'eq',g:'boh',a:'it:topor:0:3',n:'Od stóp do głów',d:'Noś legendarne przedmioty.',t:[1,3,6],v:leg},
 {k:'melt',g:'boh',a:'it:tarcza:0:1',n:'Złom, żelazo, garnki',d:'Przetapiaj niepotrzebne przedmioty.',t:[10,100,300],v:c('melt')},
 {k:'cmax',g:'boh',a:'kruki',n:'Oczko w głowie',d:'Ulepszaj jedną wybraną kartę.',t:[5,12,21],v:s=>Math.max(...K(s))},
 {k:'cmin',g:'boh',a:'nav:talia',n:'Cała banda w formie',d:'Ulepszaj wszystkie 20 kart do tego samego poziomu.',t:[3,10,20],v:s=>Math.min(...K(s))}];
/* punkty za kolejne gwiazdki, tytuły i nagrody (część pojemności magazynów) */
const PT=[10,20,40],TIT=[[0,'Majtek od wioseł'],[100,'Pomocnik kucharza'],[300,'Wiking na okresie próbnym'],[600,'Znany w trzech wioskach'],[1000,'Pogromca jarlów'],[1500,'Bohater ballad'],[2100,'Legenda fiordu']],PAY=[.06,.12,.25];
const stars=(a,s)=>{const v=a.v(s);return a.t.filter(x=>v>=x).length};
const fresh=s=>({c:{win:s?.st?.w||0,q:s?.st?.q||0,tr:s?.tr||0},w:[],got:{},sn:{},day:''});
const pts=s=>LIST.reduce((t,a)=>{for(let i=0;i<(s.ac.got[a.k]||0);i++)t+=PT[i];return t},0),title=p=>[...TIT].reverse().find(t=>p>=t[0]);
root.OSI={LIST,GRP,PT,TIT,PAY,stars,fresh,pts,title,max:LIST.length*3};
})(typeof window==='undefined'?globalThis:window);
