// STRONY Z KARTAMI I PRZEDMIOTAMI: node strony.js (uruchamia je wgraj.sh). Dane idą prosto z gry, więc strony są zawsze aktualne.
const fs=require('fs'),G='/home/claude/gra/',I=fs.readFileSync(G+'index.html','utf8'),V=fs.readFileSync(G+'wersja.txt','utf8').trim();
const cut=(a,b)=>{const i=I.indexOf(a);if(i<0)throw Error('brak '+a);const j=I.indexOf(b,i);return I.slice(i+a.length,j)};
const ev=s=>new Function('return '+s)();
const O={BLD:ev('{'+cut('const BLD={','};')+'}'),CZAS:ev('['+cut('CZAS=[',']')+']'),RAR:ev('['+cut('const RAR=[',']')+']'),RN:ev('['+cut('const RN=[',']')+']'),SLN:ev('{'+cut('const SLN={','}')+'}'),ST:ev('{'+cut('ST={','}')+'}')};
const gs=['i-w','i-z','i-s'].map(k=>'<g id="'+k+'"'+cut('<g id="'+k+'"','</g>')+'</g>').join('');
fs.writeFileSync(G+'js/osada.js','/* plik tworzy strony.js z danych w index.html, nie zmieniaj ręcznie */\nwindow.OSADA='+JSON.stringify(O)+';\n');
const P={cards:['Karty','Wszystkie karty z gry FjordKings: siła, koszt i opis.',['data','cards']],items:['Przedmioty','Przedmioty i ich zdolności w grze FjordKings.',['data','cards']],talents:['Talenty','Drzewko talentów w grze FjordKings.',['data','cards']],buildings:['Budynki','Koszt i czas rozbudowy budynków w grze FjordKings.',['data']],defence:['Obrona','Wieże, perki, umiejętności i pułapki w grze FjordKings.',['data','buildings','raidsim','raid','cards']],achievements:['Osiągnięcia','Osiągnięcia i tytuły w grze FjordKings.',['data','ach','cards']]};
for(const k in P){const[n,d,J]=P[k],three=J.includes('cards');fs.mkdirSync(G+k,{recursive:true});
fs.writeFileSync(G+k+'/index.html',`<!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><title>${n} · FjordKings</title><meta name="description" content="${d}"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#21150c">
<link rel="icon" type="image/png" sizes="32x32" href="../img/karta-32.png"><link rel="apple-touch-icon" href="../img/ikona-180.png"><meta property="og:title" content="${n} · FjordKings"><meta property="og:description" content="${d}"><meta property="og:image" content="https://fjordkings.com/img/link.jpg">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@500;700;800&family=Grenze:wght@600;700&display=swap"><link rel="stylesheet" href="../wiki.css?v=${V}"></head>
<body data-p="${k}"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${gs}</defs></svg><main id="w"><p class="cz">Rozpalamy ogniska...</p></main><footer data-nt>FjordKings · ${V}</footer>
${three?'<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script><script src="../js/kit.js?v='+V+'"></script>':''}${['words','lang','osada',...J,'wiki'].map(j=>`<script src="../js/${j}.js?v=${V}"></script>`).join('')}
</body></html>
`)}
console.log('strony:',Object.keys(P).join(', '));
