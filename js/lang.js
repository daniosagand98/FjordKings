/* JĘZYKI: gra jest napisana po polsku, a teksty na ekranie są podmieniane ze słownika (js/words.js).
   # w kluczu oznacza liczbę, {a} i {b} dowolny fragment, który też zostanie przetłumaczony. */
window.LT=(()=>{const IX={en:1,no:2,lt:3},miss=new Set();let cur='pl',D=new Map(),PT=[],cache=new Map();
const NUM=/[+−-]?\d(?:[\d.,:\s]*\d)?/g;
const load=l=>{D=new Map();PT=[];cache=new Map();const i=IX[l];if(!i)return;for(const w of window.WORDS||[]){const v=w[i];if(v==null)continue;if(w[0].includes('{')){const nm=[],rx=w[0].replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/#/g,'([+−-]?\\d(?:[\\d.,:\\s]*\\d)?)').replace(/\{(\w)\}/g,(m,a)=>{nm.push(a);return'(.+?)'});const seq=[...w[0].matchAll(/#|\{(\w)\}/g)].map(m=>m[1]||'#');PT.push([new RegExp('^'+rx+'$','s'),seq,v])}else D.set(w[0],v)}};
const fill=(v,nums)=>{let i=0;return v.replace(/#/g,()=>nums[i++]??'')};
const core=s=>{const e=D.get(s);if(e!=null)return e;const nums=s.match(NUM);if(nums){const k=s.replace(NUM,'#'),v=D.get(k);if(v!=null)return fill(v,nums);if(/^[#\s%.,:;/×x()→·+−-]*$/.test(k))return s}
 for(const[rx,seq,v]of PT){const m=rx.exec(s);if(!m)continue;const g={},n=[];seq.forEach((q,i)=>q==='#'?n.push(m[i+1]):g[q]=core(m[i+1])??m[i+1]);return fill(v,n).replace(/\{(\w)\}/g,(x,a)=>g[a])}
 for(const b of Object.values(window.HB?.SLOT||{}).flat())if(s.startsWith(b+' ')){const q=s.slice(b.length+1);if(HB.SUF.includes(q))return(D.get(b)??b)+' '+(D.get(q)??q)}
 {const i=s.indexOf(' '),q=s.slice(i+1);if(i>0&&window.NBL?.includes(q)&&D.has(q))return s.slice(0,i)+' '+D.get(q)}
 return null};
const t=s=>{if(cur==='pl'||!s)return s;const c=cache.get(s);if(c!=null)return c;const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),b=m[2];if(!b||!/[a-ząćęłńóśźż]/i.test(b))return s;const v=core(b.replace(/\s+/g,' '));if(v==null)miss.add(b);const o=v==null?s:m[1]+v+m[3];if(cache.size>5000)cache.clear();cache.set(s,o);return o};
const skip=n=>{const p=n.nodeType===1?n:n.parentElement;return!p||p.closest('script,style,textarea,[data-nt],.gfx')};
const doT=n=>{if(n._o===n.data&&n._l===cur)return;if(n._o!==n.data)n._s=n.data;if(skip(n))return;const o=t(n._s);n._l=cur;n._o=o;if(o!==n.data)n.data=o},AT=['aria-label','placeholder','title'];
const doA=e=>{for(const a of AT){const v=e.getAttribute?.(a);if(v==null)continue;const S=e._a??={};if(S[a+'o']!==v)S[a]=v;const o=t(S[a]);S[a+'o']=o;if(o!==v)e.setAttribute(a,o)}};
const walk=r=>{if(r.nodeType===3)return doT(r);if(r.nodeType!==1)return;doA(r);const w=document.createTreeWalker(r,5);let n;while(n=w.nextNode())n.nodeType===3?doT(n):doA(n)};
const ob=new MutationObserver(L=>{if(cur==='pl')return;for(const m of L){if(m.type==='characterData')doT(m.target);else if(m.type==='attributes')doA(m.target);else m.addedNodes.forEach(walk)}});
const set=l=>{cur=IX[l]?l:'pl';load(cur);document.documentElement.lang=cur==='no'?'nb':cur;walk(document.body)};
const go=()=>ob.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:AT});document.body?go():addEventListener('DOMContentLoaded',go);
return{t,set,miss,get cur(){return cur},loc:()=>({pl:'pl-PL',en:'en-GB',no:'nb-NO',lt:'lt-LT'})[cur]}})();
