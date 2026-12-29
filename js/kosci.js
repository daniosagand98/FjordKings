/* KOŚCI JARLA: minigra w Karczmie, prowadzi ją Floki. Dwie uczciwe kości, zakład NISKIE (2-6) albo WYSOKIE (8-12), siódemka to remis.
   Wynik jest losowany i zapisany w S.kos.p zanim ruszy animacja. Stawka znika od razu, wypłata przychodzi dokładnie raz: po animacji
   albo przy następnym otwarciu gry, jeśli ktoś ją zamknął w trakcie rzutu. */
/* E = to, czego potrzebuje z gry (index.html): S i kilka funkcji interfejsu */
window.KOSCI0=E=>{const{cap,bcap,gainL,save,modal,close,draw,sfx,arts,ico,num,toast,top_,RES}=E;
const RS_=['w','z','s'],$q=s=>document.querySelector('#box '+s);
/* uczciwa kość: bez reszty z dzielenia */
const die=()=>{const b=new Uint8Array(1);do crypto.getRandomValues(b);while(b[0]>251);return b[0]%6+1};
const wynik=(sum,z)=>sum===7?0:(sum<7)===(z==='n')?1:-1;
/* wygrana musi mieć gdzie wejść: magazyn i łódź */
const room=r=>Math.max(0,Math.floor(cap(r)-E.S[r]))+Math.max(0,Math.floor(bcap()-E.S.boat[r]));
const max=r=>Math.max(0,Math.min(Math.floor(E.S[r]),room(r)));
const check=(r,t,z)=>{if(!RS_.includes(r))return'Wybierz surowiec';if(!/^\d{1,9}$/.test(t)||+t<1)return'Wpisz stawkę: liczbę całkowitą od 1';if(+t>Math.floor(E.S[r]))return'Nie masz tyle';if(+t>room(r))return'Wygrana nie zmieści się w magazynie ani na łodzi';if(z!=='n'&&z!=='w')return'Wybierz: niskie czy wysokie';return''};
/* zaczyna rzut: zwraca zapisany wynik albo null */
const start=(r,t,z,d)=>{if(E.S.kos.p||check(r,t,z))return null;const[a,b]=d||[die(),die()],st=+t;E.S[r]-=st;E.S.kos.p={r,st,z,a,b,w:wynik(a+b,z)};save();return E.S.kos.p};
/* kończy rzut: wypłata i wpis do historii */
const settle=()=>{const p=E.S?.kos?.p;if(!p)return null;E.S.kos.p=null;let bo=null;if(p.w>=0)E.S[p.r]+=p.st;if(p.w>0)bo=gainL({[p.r]:p.st});E.S.kos.h.unshift([p.a+p.b,p.z,p.w,p.st,p.r]);E.S.kos.h.length=Math.min(10,E.S.kos.h.length);save();return{...p,bo}};

const T={hej:['Siadaj, siadaj! Kości są uczciwe. W odróżnieniu ode mnie.','O, sakiewka z nogami! Zagramy?'],rzut:['Turlaj się, malutka!','Patrz na kości, nie na moje ręce!'],win:['Co?! Przecież je dmuchałem!','Bierz i idź. Zanim policzę palce.','Dobrze, że to nie moje surowce. Teraz.'],lose:['Hik! Dziękuję za wkład w moją emeryturę.','Nie płacz. Miód od tego kwaśnieje.','Bogowie dali, Floki zabrał.'],draw:['Siódemka! Nikt nie wygrał, wszyscy piją.','Remis. Czyli stawiasz kolejkę.']};
const one=k=>T[k][Math.random()*T[k].length|0];
let sel={r:'w',z:null,t:''},rolling=0,hist=0;
const PIP={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
const face=(n,c)=>`<i class="${c}">${Array.from({length:9},(_,i)=>`<u class="${PIP[n].includes(i+1)?'on':''}"></u>`).join('')}</i>`;
/* ścianki: 1 przód, 6 tył, 2 prawo, 5 lewo, 3 góra, 4 dół */
const cube=k=>`<div class="kw"><div class="kc3" id="${k}">${face(1,'f1')}${face(6,'f6')}${face(2,'f2')}${face(5,'f5')}${face(3,'f3')}${face(4,'f4')}</div></div>`;
const ROT={1:[0,0],6:[0,180],2:[0,-90],5:[0,90],3:[-90,0],4:[90,0]};
const pose=(n,tx=0,ty=0)=>`rotateX(-16deg) rotateY(14deg) rotateX(${ROT[n][0]+tx}deg) rotateY(${ROT[n][1]+ty}deg)`;
const last=()=>E.S.kos.h[0];
const nm=z=>z==='n'?'NISKIE':'WYSOKIE',WN={1:'WYGRANA',0:'REMIS','-1':'PRZEGRANA'},cls=w=>w>0?'win':w<0?'lose':'draw';
const chips=()=>`<div class="kh">${Array.from({length:10},(_,i)=>{const h=E.S.kos.h[i];return h?`<b class="${cls(h[2])}" data-nt>${h[0]}</b>`:'<b class="no_">·</b>'}).join('')}</div>`;
const list=()=>E.S.kos.h.length?E.S.kos.h.map(h=>`<div class="kl ${cls(h[2])}"><b data-nt>${h[0]}</b><span><span>${nm(h[1])}</span><small>${WN[h[2]]}</small></span><em>${ico('i-'+h[4])}<span data-nt>${h[2]>0?'+':h[2]<0?'−':''}${num(h[3])}</span></em></div>`).join(''):'<p>Jeszcze nikt nie rzucał.</p>';

function ui(){settle();rolling=0;hist=0;if(+sel.t>max(sel.r))sel.t='';
 modal(`<div id="kos"></div><div class="ktop"><canvas data-art="floki" aria-hidden="true"></canvas><div class="grow"><h2>Kości Jarla</h2><p id="kq"></p></div><button class="plain x" id="ax" aria-label="Zamknij">✕</button></div>
 <p class="kr">Trafisz: stawka razy 2. Siódemka: remis, stawka wraca.</p>
 <div class="kt" id="kt"><s class="ks l"></s><s class="ks r"></s>${cube('k1')}${cube('k2')}<div class="kres" id="kres" role="status"></div><div class="khl" id="khl" hidden></div></div>
 <button class="plain khb" id="khb" aria-label="Ostatnie rzuty">${chips()}</button>
 <div class="kf" id="kf"><div class="kra">${RS_.map(r=>`<button class="plain" data-kr="${r}" aria-label="${RES[r]}">${ico('i-'+r)}<span data-nt></span></button>`).join('')}</div>
 <div class="kst"><input id="ki" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="9" autocomplete="off" placeholder="Stawka" aria-label="Stawka"><button class="plain" data-kx="2">½</button><button class="plain" data-kx="1">MAKS</button></div>
 <div class="kz"><button class="plain" data-kz="n"><b>NISKIE</b><span data-nt>2–6</span></button><button class="plain" data-kz="w"><b>WYSOKIE</b><span data-nt>8–12</span></button></div></div>
 <p class="ksum" id="ksum"></p><button class="go" id="kgo">RZUĆ KOŚĆMI</button>`);
 arts(document.querySelector('#box'));say('hej');const h=last();$q('#k1').style.transform=pose(h?Math.max(1,h[0]-6):3);$q('#k2').style.transform=pose(h?h[0]-Math.max(1,h[0]-6):4);
 $q('#ax').onclick=()=>{settle();close();draw()};$q('#ki').value=sel.t;
 $q('#ki').oninput=e=>{sel.t=e.target.value.trim();ref()};$q('#ki').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 document.querySelectorAll('#box [data-kr]').forEach(b=>b.onclick=()=>{if(rolling)return;sel.r=b.dataset.kr;sfx('klik');ref()});
 document.querySelectorAll('#box [data-kz]').forEach(b=>b.onclick=()=>{if(rolling)return;sel.z=b.dataset.kz;sfx('klik');ref()});
 document.querySelectorAll('#box [data-kx]').forEach(b=>b.onclick=()=>{if(rolling)return;const m=max(sel.r);sel.t=m?String(Math.max(1,Math.floor(m/ +b.dataset.kx))):'';$q('#ki').value=sel.t;ref()});
 $q('#khb').onclick=()=>{if(rolling)return;hist=!hist;const L=$q('#khl');L.innerHTML=list();L.hidden=!hist};
 $q('#kgo').onclick=roll;ref()}
const say=k=>{const e=$q('#kq');if(e)e.textContent=one(k)};
/* odświeża zaznaczenia i podsumowanie, bez przebudowy okna */
function ref(){if(!$q('#kos'))return;const m=max(sel.r),e=check(sel.r,sel.t,sel.z);
 document.querySelectorAll('#box [data-kr]').forEach(b=>{b.classList.toggle('on',b.dataset.kr===sel.r);b.querySelector('span').textContent=num(Math.floor(E.S[b.dataset.kr]))});
 document.querySelectorAll('#box [data-kz]').forEach(b=>{b.classList.toggle('on',b.dataset.kz===sel.z);b.setAttribute('aria-pressed',b.dataset.kz===sel.z)});
 $q('#ksum').innerHTML=e?`<span>${sel.t?e:'Wpisz stawkę'}</span> <span class="km"><span>Najwyżej:</span> <b data-nt>${num(m)}</b></span>`:`<span>Stawiasz:</span> <span class="cost">${ico('i-'+sel.r)}<span data-nt>${num(+sel.t)}</span></span> <span>${sel.z==='n'?'na NISKIE':'na WYSOKIE'}</span>`;
 $q('#ksum').classList.toggle('bad',!!e&&!!sel.t);$q('#kgo').disabled=!!e||!!rolling}
function roll(){if(rolling||E.S.kos.p)return;const p=start(sel.r,sel.t,sel.z);if(!p)return ref();rolling=1;hist=0;$q('#khl').hidden=true;document.activeElement?.blur?.();
 const box=document.querySelector('#kos'),kt=$q('#kt'),K=$q('#kres');kt.className='kt';K.innerHTML='';say('rzut');document.querySelectorAll('#kf button,#kf input,#khb,#kgo').forEach(b=>b.disabled=true);ref();top_();sfx('kosci');
 const D=1750;[['#k1',p.a,1],['#k2',p.b,-1]].forEach(([k,n,e],i)=>{const c=$q(k),w=c.parentNode,f=pose(n);c.style.transform=f;
  c.animate([{transform:pose(n,1080+180*i,-1440*e),easing:'cubic-bezier(.2,.55,.35,1)'},{transform:pose(n,8*e,-14*e),offset:.9,easing:'ease-out'},{transform:f}],{duration:D});
  w.animate([{transform:`translate(${-150*e}%,-90%) scale(1.25)`,easing:'ease-in'},{transform:`translate(${-70*e}%,28%) scale(1)`,offset:.2,easing:'ease-out'},{transform:`translate(${-24*e}%,-46%) scale(1.08)`,offset:.42,easing:'ease-in'},{transform:`translate(${14*e}%,16%)`,offset:.62,easing:'ease-out'},{transform:`translate(${10*e}%,-14%)`,offset:.76,easing:'ease-in'},{transform:'none',offset:.9},{transform:'none'}],{duration:D})});
 setTimeout(()=>{const o=settle();rolling=0;top_();if(!o||document.querySelector('#kos')!==box)return;
  kt.classList.add(cls(o.w));K.innerHTML=`<b data-nt>${o.a} + ${o.b} = ${o.a+o.b}</b><strong>${WN[o.w]}</strong><span class="cost">${ico('i-'+o.r)}<span data-nt>${o.w>0?'+':o.w<0?'−':''}${num(o.st)}</span></span>`;
  say(o.w>0?'win':o.w<0?'lose':'draw');sfx(window.SND?.nowe?o.w>0?'koscW':o.w<0?'koscP':'koscR':o.w>0?'dobrze':o.w<0?'zle':'klik');if(o.w>0)sfx('zbierz');if(o.bo&&Object.keys(o.bo.b).length)toast('Część wygranej czeka na łodzi');
  $q('#khb').innerHTML=chips();document.querySelectorAll('#kf button,#kf input,#khb').forEach(b=>b.disabled=false);ref()},D+60)}
return{ui,start,settle,check,wynik,die,max,get rolling(){return rolling}}};
