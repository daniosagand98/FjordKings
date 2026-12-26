/* KIT: materiały (tekstury rysowane proceduralnie) i narzędzia do budowania modeli.
   Kit zbiera kawałki geometrii i scala je w jedną siatkę na materiał, żeby telefon miał mało do rysowania. */
window.VK=(()=>{
const T=THREE;let seed=11;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const canvas=(n,f,m=n)=>{const c=document.createElement('canvas');c.width=n;c.height=m;f(c.getContext('2d'),n,m);return c};
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
const tex=(c,srgb=1)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const blot=(c,n,k,r0,r1,f)=>{for(let i=0;i<k;i++){const x=rnd()*n,y=rnd()*n,r=rr(r0,r1);c.fillStyle=f();for(const ox of[0,-n,n])for(const oy of[0,-n,n])if(x+ox>-r&&x+ox<n+r&&y+oy>-r&&y+oy<n+r){c.beginPath();c.ellipse(x+ox,y+oy,r,r*rr(.5,1),rnd()*3,0,7);c.fill()}}};
const grain=(c,n,y0,y1,k,dark)=>{for(let i=0;i<k;i++){const y=rr(y0,y1),a=rr(.5,2.5),f=1+(rnd()*3|0),p=rnd()*6;c.strokeStyle=rnd()<.6?`rgba(20,10,4,${rr(.08,dark)})`:`rgba(255,225,180,${rr(.03,.13)})`;c.lineWidth=rr(.5,1.8);c.beginPath();for(let x=0;x<=n;x+=16)c.lineTo(x,y+Math.sin(x/n*6.283*f+p)*a);c.stroke()}};
const N=512;
const boards=(h,s,l,k,seam)=>canvas(N,c=>{const b=N/k;for(let i=0;i<k;i++){c.fillStyle=hsl(h+rr(-4,4),s+rr(-6,6),l+rr(-5,5));c.fillRect(0,i*b,N,b);c.save();c.beginPath();c.rect(0,i*b,N,b);c.clip();grain(c,N,i*b,i*b+b,44,.34);
 for(let j=0;j<2;j++){const x=rnd()*N,y=i*b+rr(.25,.75)*b;for(let r=9;r>1;r-=2){c.strokeStyle=`rgba(25,12,5,${.55-r*.04})`;c.beginPath();c.ellipse(x,y,r*1.7,r*.7,0,0,7);c.stroke()}}
 c.restore();if(seam){c.fillStyle='rgba(8,4,2,.85)';c.fillRect(0,i*b,N,3.5);c.fillStyle='rgba(255,220,170,.14)';c.fillRect(0,i*b+3.5,N,2);const x=rnd()*N;c.fillStyle='rgba(8,4,2,.7)';c.fillRect(x,i*b,3,b)}}blot(c,N,30,20,70,()=>`rgba(15,14,8,${rr(.03,.1)})`)});
const stone=(h,s,l)=>canvas(N,c=>{c.fillStyle=hsl(h,s,l*.42);c.fillRect(0,0,N,N);const R=7,b=N/R;for(let i=0;i<R;i++){let x=-rr(0,60);const x0=x;while(x<N+x0-12){let w=rr(50,125);if(N+x0-x-w<45)w=N+x0-x;for(const ox of[0,N]){const L=l+rr(-9,9);c.fillStyle=hsl(h+rr(-9,9),s+rr(-4,5),L);const X=x+ox+3,Y=i*b+3,W=w-6,H=b-6;c.beginPath();c.roundRect(X,Y,W,H,11);c.fill();c.fillStyle='rgba(255,250,235,.16)';c.beginPath();c.roundRect(X+3,Y+2,W-8,7,5);c.fill();c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.roundRect(X+3,Y+H-10,W-6,9,5);c.fill()}x+=w}}
 for(let i=0;i<5200;i++){c.fillStyle=rnd()<.5?`rgba(0,0,0,${rr(.04,.2)})`:`rgba(255,250,230,${rr(.03,.14)})`;c.fillRect(rnd()*N,rnd()*N,rr(1,3.5),rr(1,3))}blot(c,N,26,8,34,()=>`rgba(82,98,48,${rr(.05,.17)})`)});
const shingles=(h,s,l,rows,cols,round)=>canvas(N,c=>{c.fillStyle=hsl(h,s,l*.35);c.fillRect(0,0,N,N);const b=N/rows,w=N/cols;for(let i=rows;i>=-1;i--)for(let j=-1;j<=cols;j++){const x=j*w+(i&1?w/2:0),y=i*b,q=(j+cols)%cols*7+i%rows*13,v=(Math.sin(q*12.9)*43758.5)%1;c.fillStyle=hsl(h+v*7,s+v*7,l+v*8);c.beginPath();c.roundRect(x+1.5,y-8,w-3,b+7+v*4,round?[0,0,w*.45,w*.45]:2);c.fill();c.fillStyle='rgba(0,0,0,.34)';c.fillRect(x+1,y-3,w-2,8);c.fillStyle='rgba(255,240,215,.12)';c.fillRect(x+3,y+b-9,w-7,3);for(let k=0;k<4;k++){c.fillStyle=`rgba(0,0,0,${rr(.05,.18)})`;c.fillRect(x+rr(3,w-3),y+5,1.2,b-8)}}blot(c,N,40,10,50,()=>`rgba(75,92,42,${rr(.04,.16)})`)});
const thatch=()=>canvas(N,c=>{c.fillStyle='#7d6335';c.fillRect(0,0,N,N);for(let i=0;i<9000;i++){const x=rnd()*N,y=rnd()*N,L=rr(14,50);c.strokeStyle=hsl(rr(34,44),rr(25,48),rr(20,56),rr(.25,.7));c.lineWidth=rr(.7,2);c.beginPath();c.moveTo(x,y);c.lineTo(x+rr(-5,5),y+L);c.stroke()}for(let i=0;i<4;i++){const g=c.createLinearGradient(0,i*128,0,i*128+128);g.addColorStop(0,'rgba(20,12,4,.55)');g.addColorStop(.2,'rgba(20,12,4,0)');g.addColorStop(1,'rgba(255,230,160,.1)');c.fillStyle=g;c.fillRect(0,i*128,N,128)}blot(c,N,24,14,55,()=>`rgba(70,82,36,${rr(.05,.17)})`)});
const speck=(base,k,f)=>canvas(N,c=>{c.fillStyle=base;c.fillRect(0,0,N,N);blot(c,N,k,3,46,f)});
const stripes=canvas(128,c=>{for(let i=0;i<4;i++){c.fillStyle=i&1?'#efe3c4':'#a83a2b';c.fillRect(i*32,0,32,128)}for(let i=0;i<900;i++){c.fillStyle=`rgba(0,0,0,${rnd()*.13})`;c.fillRect(rnd()*128,rnd()*128,2,1)}});
const M={};
const def=(n,c,scale,o={})=>{const map=c?tex(c):null;M[n]=new T.MeshStandardMaterial({map,bumpMap:c&&!o.nob?map:null,bumpScale:o.bump??2.2,roughness:o.r??.92,metalness:o.m??0,color:o.c??0xffffff,vertexColors:true,side:o.side??T.FrontSide,emissive:0,envMapIntensity:.3});M[n].userData={scale,wood:o.wood}};
def('plank',boards(28,38,41,6,1),2.1,{wood:1});def('timber',boards(25,40,27,3,0),1.5,{wood:1});def('pale',boards(33,42,50,5,1),1.7,{wood:1});
def('azure',shingles(196,36,37,9,8,1),2.4,{bump:3});def('moss',canvas(N,c=>{c.drawImage(shingles(40,26,33,9,8),0,0);blot(c,N,170,10,46,()=>hsl(rr(70,100),rr(35,52),rr(24,40),rr(.12,.4)))}),2.5,{bump:3});def('amber',shingles(37,62,45,9,9,1),2.3,{bump:3});
/* dachy najwyższych stopni: królewska czerwień i złoto */def('royal',shingles(346,52,34,9,8,1),2.3,{bump:3});def('gild',canvas(N,c=>{c.drawImage(shingles(37,96,43,9,9,1),0,0);/* jasny grzbiet i ciepły spód każdej dachówki */for(let i=0;i<9;i++){const b=N/9,g=c.createLinearGradient(0,i*b,0,i*b+b);g.addColorStop(0,'rgba(120,62,0,.28)');g.addColorStop(.45,'rgba(255,190,40,.10)');g.addColorStop(.78,'rgba(255,205,60,.42)');g.addColorStop(1,'rgba(255,190,40,.08)');c.fillStyle=g;c.fillRect(0,i*b,N,b)}}),2.2,{bump:3.4,r:.34,m:.1});def('lsni',null,1,{c:0xd98f12,r:.28,m:.1});
def('stone',stone(40,12,60),2.5,{bump:3});def('dstone',stone(34,9,45),2.3,{bump:3});
def('shingle',shingles(24,24,27,9,8),2.5,{bump:3});def('tile',shingles(13,48,42,9,9,1),2.3,{bump:3});def('slate',shingles(208,12,33,9,8),2.4,{bump:3,r:.7});def('thatch',thatch(),2.6,{bump:3});
def('plaster',speck('#e0d0ac',420,()=>rnd()<.5?`rgba(70,50,25,${rr(.02,.08)})`:`rgba(255,245,220,${rr(.03,.1)})`),3,{bump:1});
def('rock',speck('#8d8a80',900,()=>rnd()<.55?`rgba(20,20,22,${rr(.04,.2)})`:`rgba(215,205,180,${rr(.03,.14)})`),3.4,{bump:4});
def('brick',shingles(14,42,38,10,5),1.2);def('dirt',speck('#4a3826',700,()=>rnd()<.5?`rgba(15,8,3,${rr(.05,.2)})`:`rgba(190,160,115,${rr(.03,.12)})`),2.5);
def('hay',thatch(),1.2,{c:0xffe2a0});def('cloth',stripes,1.3,{nob:1,side:T.DoubleSide});def('cloth2',canvas(128,c=>{for(let i=0;i<4;i++){c.fillStyle=i&1?'#efe3c4':'#2f6f8f';c.fillRect(i*32,0,32,128)}for(let i=0;i<900;i++){c.fillStyle=`rgba(0,0,0,${rnd()*.1})`;c.fillRect(rnd()*128,rnd()*128,2,1)}}),1.3,{nob:1,side:T.DoubleSide});
for(const[n,c,o]of[['iron',0x3a3d42,{r:.45,m:.75}],['gold',0xc7983e,{r:.35,m:.8}],['skin',0xffffff,{r:.72}],['gloss',0xffffff,{r:.18}],['steel',0xb9c4cf,{r:.32,m:.55}],['brass',0xe0ac4a,{r:.3,m:.6}],['coal',0x15120f,{}],['fish',0xd9785a,{r:.35,m:.4}],['red',0x8a2a1e,{}],['blue',0x2d5060,{}],['ore',0x8a5a3c,{r:.6,m:.35}]])def(n,null,1,{c,...o});
def('glow',null,1,{c:0x2a1a0c});M.glow.emissive.set(0xff9a3c);def('fire',null,1,{c:0x401405});M.fire.emissive.set(0xff4a08);M.fire.emissiveIntensity=1.7;

const V=()=>new T.Vector3(),a=V(),b=V(),c=V(),n=V(),u=V(),v=V(),l=V(),UP=new T.Vector3(0,1,0),nm=new T.Matrix3();
class Kit{
 constructor(){this.k={};this.m=[new T.Matrix4()];this.smoke=[];this.torch=[];this.flags=[];this.post=[]}
 push(x=0,y=0,z=0,ry=0,s=1,rx=0,rz=0){this.m.push(this.m.at(-1).clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s))));return this}
 pop(){this.m.pop();return this}
 at(x,y,z){return new T.Vector3(x,y,z).applyMatrix4(this.m.at(-1))}
 geo(mat,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,o={}){if(g.index)g=g.toNonIndexed();const P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv,sc=M[mat].userData.scale,wd=M[mat].userData.wood,B=this.k[mat]??={p:[],n:[],u:[],c:[]};
  const L=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1)),W=this.m.at(-1).clone().multiply(L);nm.getNormalMatrix(W);const t=(o.t??1)*(o.ex?1:rr(.86,1.1)),ou=rnd()*3,ov=wd?rnd()*3:0,col=o.c?new T.Color(o.c):null;
  if(o.l)l.set(...o.l).transformDirection(W);
  for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i).applyMatrix4(W);b.fromBufferAttribute(P,i+1).applyMatrix4(W);c.fromBufferAttribute(P,i+2).applyMatrix4(W);n.crossVectors(u.subVectors(b,a),v.subVectors(c,a));if(n.lengthSq()<1e-12)continue;n.normalize();
   if(Math.abs(n.y)>.98)u.set(1,0,0);else u.crossVectors(UP,n).normalize();v.crossVectors(n,u);const sw=o.l&&Math.abs(l.dot(v))>Math.abs(l.dot(u)),q=[a,b,c];
   for(let j=0;j<3;j++){const p=q[j];B.p.push(p.x,p.y,p.z);if(o.sm){l.fromBufferAttribute(Q,i+j).applyMatrix3(nm).normalize();B.n.push(l.x,l.y,l.z)}else B.n.push(n.x,n.y,n.z);
    let s=p.dot(u)/sc+ou,r=p.dot(v)/sc+(mat==='stone'||mat==='dstone'||/shing|tile|slate|thatch|azure|moss|amber|royal|gild/.test(mat)?0:ov);if(o.g){s=U.getX(i+j)*o.g[0]/sc+ou;r=U.getY(i+j)*o.g[1]/sc;if(o.g[2])[s,r]=[r,s]}else if(sw)[s,r]=[r,s];B.u.push(s,r);
    const h=o.ao===0?1:.52+.48*ss(-.1,1.5,p.y);const k=t*h;B.c.push(k*(col?col.r:1),k*(col?col.g:1),k*(col?col.b:1))}
   if(o.l&&o.sm)l.set(...o.l).transformDirection(W)}return this}
 /* klocek: x,z środek, y dół */
 box(mat,w,h,d,x=0,y=0,z=0,ry=0,rx=0,rz=0,o={}){const m=Math.max(w,h,d);return this.geo(mat,new T.BoxGeometry(w,h,d),x,y+h/2,z,rx,ry,rz,{l:o.vert?[0,1,0]:m===w?[1,0,0]:m===h?[0,1,0]:[0,0,1],...o})}
 cyl(mat,r1,r2,h,x=0,y=0,z=0,rx=0,rz=0,o={}){return this.geo(mat,new T.CylinderGeometry(r1,r2,h,o.s??9),x,y+h/2,z,rx,o.ry||0,rz,{sm:(o.s??9)>5,g:[Math.PI*2*Math.max(r1,r2),h,M[mat].userData.wood?1:0],...o})}
 ball(mat,r,x,y,z,o={}){const g=new T.IcosahedronGeometry(r,o.d??2);if(o.sq)g.scale(...o.sq);return this.geo(mat,g,x,y,z,0,0,0,{sm:1,...o})}
 rock(r,x,y,z,sy=.7,mat='rock',o={}){const g=new T.IcosahedronGeometry(r,o.d??1),P=g.attributes.position,f=rnd()*50;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),k=1+.2*Math.sin(X*3.1/r+f)*Math.cos(Z*2.7/r+f)+.13*Math.sin(Y*5/r+X*4/r+f);P.setXYZ(i,X*k,Y*k*sy,Z*k)}return this.geo(mat,g,x,y,z,0,0,0,o)}
 /* dach dwuspadowy, kalenica wzdłuż X, z ugięciem i grubością */
 roof(mat,w,d,h,x=0,y=0,z=0,o={}){const nu=8,nv=5,t=o.t??.16,cu=o.curve??1.25,sag=o.sag??.12,fl=o.flare??0,tri=[],pt=(i,j,s,in_)=>{const U=i/nu*2-1,q=j/nv;return[U*(w/2+fl*(1-q)),h*(1-q)**cu+sag*(U*U-1)*(1-q*.6)+(1-q)*(1-q)*fl*.5*U*U-(in_?t:0),s*q*d/2*(in_?.98:1)]};
  const Q=(A,B_,C,D,f)=>f?tri.push(A,C,B_,A,D,C):tri.push(A,B_,C,A,C,D);
  for(const s of[1,-1])for(let j=0;j<nv;j++){for(let i=0;i<nu;i++){Q(pt(i,j,s),pt(i,j+1,s),pt(i+1,j+1,s),pt(i+1,j,s),s<0);Q(pt(i,j,s,1),pt(i,j+1,s,1),pt(i+1,j+1,s,1),pt(i+1,j,s,1),s>0);if(j===nv-1)Q(pt(i,nv,s),pt(i,nv,s,1),pt(i+1,nv,s,1),pt(i+1,nv,s),s<0)}Q(pt(0,j,s),pt(0,j,s,1),pt(0,j+1,s,1),pt(0,j+1,s),s<0);Q(pt(nu,j,s),pt(nu,j,s,1),pt(nu,j+1,s,1),pt(nu,j+1,s),s>0)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri.flat(),3));this.geo(mat,g,x,y,z,0,0,0,{ao:0});
  if(o.ridge!==0)this.box('timber',w+fl*2,.13,.2,x,y+h-.05,z);
  if(o.verge!==0)for(const e of[-1,1])for(const s of[-1,1]){const L=Math.hypot(d/2,h)*1.03,an=Math.atan2(h,d/2);this.box('timber',.12,.2,L,x+e*(w/2+.03),y+h/2-.12-(cu-1)*h*.18,z+s*d/4,0,s*an)}
  return this}
 gable(mat,w,h,t,x,y,z,ry=0){const p=[[-w/2,0,t],[w/2,0,t],[0,h,t],[w/2,0,-t],[-w/2,0,-t],[0,h,-t]].flat(),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return this.geo(mat,g,x,y,z,0,ry,0,{l:[0,1,0]})}
 hip(mat,w,h,x,y,z,o={}){return this.geo(mat,new T.ConeGeometry(w*.7071,h,4,3).rotateY(Math.PI/4),x,y+h/2,z,0,o.ry||0,0,{ao:0})}
 /* szkielet z belek na ścianach w×h×d */
 frame(w,h,d,x,y,z,o={}){const s=o.s??.16,nx=o.nx??Math.round(w/1.5),nz=o.nz??Math.round(d/1.5);for(const e of[-1,1]){for(let i=0;i<=nx;i++)this.box('timber',s,h,s*.8,x+(i/nx-.5)*w,y,z+e*d/2);for(let i=1;i<nz;i++)this.box('timber',s*.8,h,s,x+e*w/2,y,z+(i/nz-.5)*d);for(const Y of[0,h-s])this.box('timber',w+s,s,s,x,y+Y,z+e*d/2).box('timber',s,s,d+s,x+e*w/2,y+Y,z);
   if(o.br!==0){const c=w/nx,L=Math.hypot(c,h)*.93,an=Math.atan2(h,c);this.box('timber',L,s*.7,s*.7,x-w/2+c/2,y+h/2,z+e*d/2,0,0,an).box('timber',L,s*.7,s*.7,x+w/2-c/2,y+h/2,z+e*d/2,0,0,-an)}}return this}
 win(x,y,z,ry=0,w=.42,h=.55){this.push(x,y,z,ry);this.box('glow',w,h,.06,0,0,0).box('timber',w+.2,.09,.14,0,-.09,.02).box('timber',w+.2,.09,.14,0,h,.02);for(const e of[-1,1])this.box('timber',.08,h+.1,.13,e*w/2,-.04,.02).box('plank',w*.55,h,.05,e*w*.84,0,.05,0,0,0,{vert:1});return this.box('timber',.04,h,.09,0,0,.01).pop()}
 door(x,y,z,ry=0,w=.8,h=1.35){this.push(x,y,z,ry);this.box('plank',w,h,.1,0,0,0,0,0,0,{vert:1,t:.7});for(const e of[-1,1])this.box('timber',.14,h+.1,.2,e*(w/2+.05),0,.02);this.box('timber',w+.4,.16,.22,0,h,.02).box('iron',w*.8,.06,.03,0,h*.25,.06).box('iron',w*.8,.06,.03,0,h*.72,.06).box('stone',w+.4,.12,.5,0,-.02,.25);return this.pop()}
 barrel(x,y,z,s=1){return this.cyl('pale',.2*s,.2*s,.25*s,x,y+.25*s,z,0,0,{t:.7}).cyl('pale',.2*s,.16*s,.13*s,x,y+.45*s,z,0,0,{t:.7}).cyl('pale',.25*s,.2*s,.26*s,x,y,z,0,0,{t:.7}).cyl('iron',.255*s,.255*s,.05*s,x,y+.24*s,z).cyl('iron',.22*s,.22*s,.04*s,x,y+.06*s,z)}
 crate(x,y,z,s=.5,ry=0){this.push(x,y,z,ry);this.box('pale',s,s,s,0,0,0,0,0,0,{t:.75});for(const e of[-1,1])for(const f of[-1,1])this.box('timber',s*.13,s*1.03,s*.13,e*s*.47,0,f*s*.47).box('timber',s,s*.12,s*.05,0,f>0?s*.88:0,e*s*.5);return this.pop()}
 sack(x,y,z,s=1){return this.ball('plaster',.2*s,x,y+.17*s,z,{sq:[1,1.1,.85],t:.72,d:1}).ball('plaster',.07*s,x,y+.39*s,z,{t:.65,d:0})}
 logs(x,y,z,L,r,rows,ry=0){this.push(x,y,z,ry);for(let j=0;j<rows;j++)for(let i=0;i<rows-j;i++)this.cyl('timber',r,r*rr(.9,1.08),L*rr(.94,1.04),0,j*r*1.7+r-L/2,(i-(rows-j-1)/2)*r*2.05,0,Math.PI/2,{t:1.35,s:8}).cyl('pale',r*.86,r*.86,.02,-L*.525,j*r*1.7+r-.01,(i-(rows-j-1)/2)*r*2.05,0,Math.PI/2,{s:8}).cyl('pale',r*.86,r*.86,.02,L*.525,j*r*1.7+r-.01,(i-(rows-j-1)/2)*r*2.05,0,Math.PI/2,{s:8});return this.pop()}
 fence(p,h=.65){for(let i=0;i<p.length-1;i++){const[x,z]=p[i],[X,Z]=p[i+1],L=Math.hypot(X-x,Z-z),k=Math.max(1,Math.round(L/1.1)),an=Math.atan2(-(Z-z),X-x);for(let j=0;j<=k;j++)this.cyl('timber',.05,.07,h+rr(0,.15),x+(X-x)*j/k,-.1,z+(Z-z)*j/k,rr(-.06,.06),0,{s:5,t:1.3});for(const y of[.25,.5])this.box('timber',L,.06,.06,(x+X)/2,y,(z+Z)/2,an,0,rr(-.02,.02),{t:1.3})}return this}
 /* zwężany, zakrzywiony pasek: broda, włosy, rogi, pióra */
 lock(mat,a,b,c,r0,r1,o={}){const n=o.n??7,m=o.m??6,p=[],q=new T.QuadraticBezierCurve3(new T.Vector3(...a),new T.Vector3(...b),new T.Vector3(...c)),R=[],x=new T.Vector3(),y=new T.Vector3(),d=new T.Vector3(),f=o.flat??1;for(let i=0;i<=n;i++){const t=i/n,C=q.getPoint(t);q.getTangent(t,d);x.crossVectors(d,Math.abs(d.y)>.95?new T.Vector3(0,0,1):UP).normalize();y.crossVectors(d,x);const r=(r0+(r1-r0)*t)*(o.bulge?1+o.bulge*Math.sin(t*3.14):1),g=[];for(let j=0;j<m;j++){const A=j/m*6.2832;g.push(C.clone().addScaledVector(x,Math.cos(A)*r).addScaledVector(y,Math.sin(A)*r*f))}R.push(g)}
  const v=[],ix=[];for(const g of R)for(const e of g)v.push(e.x,e.y,e.z);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const k=(j+1)%m,A=i*m+j,B=i*m+k,C=A+m,D=B+m;ix.push(A,B,C,B,D,C)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return this.geo(mat,g,0,0,0,0,0,0,{sm:1,ao:0,...o})}
 fireAt(x,y,z,s=1){this.torch.push({p:this.at(x,y,z),s});return this}
 pole(x,z,h=1.5){return this.cyl('timber',.045,.06,h,x,0,z,0,0,{s:5}).cyl('iron',.1,.05,.16,x,h-.05,z,0,0,{s:6}).ball('fire',.07,x,h+.13,z,{d:0,ao:0}).fireAt(x,h+.2,z)}
 smokeAt(x,y,z,s=1,k='smoke'){this.smoke.push({p:this.at(x,y,z),s,k});return this}
 flag(x,y,z,s=1,hang=0){const m=this.m.at(-1).clone().multiply(new T.Matrix4().makeTranslation(x,y,z));this.flags.push({m,s,hang});return this}
 build(own){const g=new T.Group();g.userData.mats=[];for(const k in this.k){const B=this.k[k],q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(B.p,3));q.setAttribute('normal',new T.Float32BufferAttribute(B.n,3));q.setAttribute('uv',new T.Float32BufferAttribute(B.u,2));q.setAttribute('color',new T.Float32BufferAttribute(B.c,3));let m=M[k];if(own&&k!=='glow'&&k!=='fire'){m=m.clone();m.userData=M[k].userData;if(Object.hasOwn(M[k],'onBeforeCompile')){m.onBeforeCompile=M[k].onBeforeCompile;m.customProgramCacheKey=M[k].customProgramCacheKey}g.userData.mats.push(m)}const e=new T.Mesh(q,m);e.userData.bm=M[k];e.castShadow=e.receiveShadow=k!=='glow'&&k!=='fire';g.add(e)}return g}
}
/* LŚNIĄCE ZŁOTO: dach odbija jasne niebo i słońce, a co kilka sekund przebiega po nim błysk. Światło sceny rządzi siłą, więc w nocy przygasa. */
const GT={u:{value:0}};const shine=(m,k)=>{m.onBeforeCompile=s=>{s.uniforms.gt=GT.u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGw;').replace('#include <project_vertex>','#include <project_vertex>\nvGw=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float gt;varying vec3 vGw;').replace('#include <opaque_fragment>',`{float au=smoothstep(.06,.28,diffuseColor.r-diffuseColor.b);vec3 nw=normalize((vec4(normalize(normal),0.)*viewMatrix).xyz),vw=normalize(cameraPosition-vGw),r=reflect(-vw,nw);
 float lv=clamp(dot(outgoingLight,vec3(.45))/(dot(diffuseColor.rgb,vec3(.45))+.04),.12,1.25);
 float sky=.16+.95*smoothstep(-.2,.45,r.y)*(1.-.5*smoothstep(.55,1.,r.y)),su=pow(max(dot(r,normalize(vec3(-.45,.72,.52))),0.),30.),fr=pow(1.-max(dot(nw,vw),0.),3.);
 float w=vGw.x*.55+vGw.y*.9+vGw.z*.3-gt*3.2,gl=pow(.5+.5*sin(w*.30),70.);
 outgoingLight+=au*${k.toFixed(2)}*(vec3(.06,.028,0.)+vec3(1.,.50,.03)*(sky*.20+fr*.22)*lv+vec3(1.,.66,.14)*su*.85*lv+vec3(1.,.74,.24)*gl*(.12+.75*lv));}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'zloto'+k;return m};shine(M.gild,1);shine(M.lsni,.9);
return{GT,shine,T,M,Kit,rnd,rr,cl,ss,canvas,tex,blot,hsl,setSeed:s=>seed=s}
})();
