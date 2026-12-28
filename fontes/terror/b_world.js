const $=id=>document.getElementById(id),clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=Math.random,lerp=(a,b,t)=>a+(b-a)*t;
const isTouch=matchMedia('(pointer:coarse)').matches||location.search.includes('touch'),LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
document.body.classList.toggle('touch',isTouch);
const cfg={d:0,ch:0,vo:80,se:100,lt:0,nm:''};
try{const o=JSON.parse(localStorage.getItem('arena-rush-cfg')||'{}');if(o.name)cfg.nm=String(o.name).slice(0,14);Object.assign(cfg,JSON.parse(localStorage.getItem('arena-terror-cfg')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('arena-terror-cfg',JSON.stringify(cfg))}catch(e){}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- o lugar: tudo sai de uma conta com a semente, então é infinito e igual para todos ----------
const C=4,N=24,K=8; // tamanho da célula em metros, células por região, células por pedaço
let SEED=1;const EP=new Map(); // EP: pedaços do labirinto que já mudaram
function H(a,b,c=0,d=0){let h=SEED^Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177)^Math.imul(d|0,1911520717);h=Math.imul(h^h>>>15,2246822519);h=Math.imul(h^h>>>13,3266489917);return((h^h>>>16)>>>0)/4294967296}
const fl=Math.floor,mod=(a,n)=>((a%n)+n)%n,ck=(i,j)=>i+','+j;
// 0 corredores, 1 hotel, 2 estacionamento, 3 galpão, 4 reservatório, 5 piscina, 6 escritório
const TY=[
 {n:'Corredores',h:3,S:8,lh:3,I:1.15,k:.13,c:[1,.93,.6],fog:[.42,.37,.2],fd:.062,sz:[.6,1.1],rev:.12},
 {n:'Hotel',h:2.9,S:8,lh:2.9,I:.95,k:.16,c:[1,.7,.42],fog:[.2,.1,.06],fd:.065,sz:[.3,.3],rev:.1},
 {n:'Estacionamento',h:3.3,S:16,lh:3.3,I:1.25,k:.045,c:[.75,.95,.85],fog:[.07,.1,.09],fd:.03,sz:[.15,1.4],rev:.5},
 {n:'Galpão',h:78,S:48,lh:24,I:1.5,k:.0022,c:[1,.86,.6],fog:[.035,.032,.028],fd:.017,sz:[1.2,1.2],rev:.95},
 {n:'Reservatório',h:11,S:24,lh:10.6,I:1.2,k:.012,c:[.5,.85,.9],fog:[.03,.07,.08],fd:.026,sz:[.5,.5],rev:1},
 {n:'Piscina',h:10,S:16,lh:9.8,I:.75,k:.012,c:[.8,.96,1],fog:[.07,.11,.12],fd:.028,sz:[.4,1.6],rev:.8},
 {n:'Escritório',h:3.1,S:8,lh:3.1,I:1,k:.12,c:[.9,1,.9],fog:[.2,.22,.19],fd:.045,sz:[.6,1.1],rev:.2},
 {n:'Hospital',h:3,S:8,lh:3,I:1,k:.12,c:[.82,1,.95],fog:[.13,.18,.16],fd:.05,sz:[.3,1.2],rev:.35},
 {n:'Prisão',h:3.2,S:8,lh:3.2,I:.85,k:.13,c:[1,.85,.6],fog:[.09,.085,.075],fd:.05,sz:[.2,.2],rev:.55},
 {n:'Mercado',h:5,S:12,lh:5,I:1.1,k:.045,c:[.85,.97,1],fog:[.08,.1,.1],fd:.032,sz:[.2,1.8],rev:.45},
 {n:'Cinema',h:9,S:16,lh:9,I:.8,k:.02,c:[1,.62,.4],fog:[.055,.025,.02],fd:.03,sz:[.4,.4],rev:.4},
 {n:'Pátio de trens',h:8,S:16,lh:8,I:1.15,k:.018,c:[1,.82,.52],fog:[.055,.05,.04],fd:.027,sz:[.3,1.4],rev:.85}];
const BIG=[2,3,4,5,9,10,11];
const DK=.74; // tudo fechado e escuro: só as lâmpadas de dentro iluminam
const ORD=()=>{const o=[2,3,4,5],w=[9,10,11],pk=(l,s)=>l.splice(fl(H(s,98,7)*l.length),1)[0],a=[pk(o,1),pk(o,2),pk(w,3),pk(w,4)];for(let i=3;i>0;i--){const j=fl(H(i,99,7)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};let ord=[3,2,4,5];
function regT(rx,rz){if(!((rx+rz)&1)){if(!rx&&!rz)return 0;const h=H(rx,rz,1);return h<.2?1:h<.36?6:h<.58?7:h<.8?8:0}
 if(Math.abs(rx)+Math.abs(rz)===1)return ord[rx===1?0:rx===-1?1:rz===1?2:3];return BIG[fl(H(rx,rz,2)*6.999)]}
const cellT=(i,j)=>regT(fl(i/N),fl(j/N)),typeAt=(x,z)=>cellT(fl(x/C),fl(z/C)),maze=t=>t<2||t>5&&t<9;
// vagões parados: ocupam células inteiras
const wag=(li,lj)=>li%3===1&&li>2&&li<22&&lj>2&&lj<21&&lj%6!==2;
const epo=(i,j)=>EP.get(ck(fl(i/K),fl(j/K)))||0;
const doorAt=(a,b,l,s)=>{const p=3+fl(H(a,b,s,1)*8),q=13+fl(H(a,b,s,2)*8);return l===p||l===q};
// parede ao norte (d=0) ou a oeste (d=1) da célula: 0 aberta, 1 parede, 2 vão de porta, 3 divisória baixa, 4 grade, 5 prateleira, 6 fileira de poltronas
function wall(i,j,d){const li=mod(i,N),lj=mod(j,N),rx=fl(i/N),rz=fl(j/N);
 if(d?li===0:lj===0)return doorAt(rx,rz,d?lj:li,d?21:20)?2:1;
 const t=regT(rx,rz);if(t===9)return d&&li>1&&li<23&&!(li%2)&&lj>2&&lj<21&&lj!==8&&lj!==15?5:0;if(t===10)return !d&&lj>4&&lj<20&&li>2&&li<21&&li!==8&&li!==15?6:0;if(!maze(t))return 0;const e=epo(i,j),h=H(i,j,3,e),lo=t===6?3:t===8&&H(i,j,16+d,e)<.62?4:1;
 if(d?(lj===0||(li>0&&h>=.5)):(li===0||(lj>0&&h<.5)))return t!==6&&H(i,j,8+d,e)<.13?2:0;
 const room=H(fl(i/3),fl(j/3),4,e)<.3;if(H(i,j,5+d,e)<(room?(t>6?.7:.92):t===0?.42:t===1?.24:t===7?.15:t===8?.14:.5))return 0;return t!==6&&H(i,j,10+d,e)<.16?2:lo}
// caixas sólidas de uma célula (paredes ao norte e a oeste, colunas e objetos)
const BX=new Map();
function boxes(i,j){const k=ck(i,j),e=epo(i,j);let b=BX.get(k);if(b&&b.e===e)return b;b=[];b.e=e;const x=i*C,z=j*C,t=cellT(i,j),li=mod(i,N),lj=mod(j,N);
 for(let d=0;d<2;d++){const w=wall(i,j,d);if(!w)continue;if(w>4){const r=w===5?.45:.33,h=w===5?2.3:1.05;b.push(d?{x0:x-r,x1:x+r,z0:z,z1:z+4,y0:0,h,t,t2:t,d,k:'b'}:{x0:x,x1:x+4,z0:z-r,z1:z+r,y0:0,h,t,t2:t,d,k:'b'});continue}const t2=d?cellT(i-1,j):cellT(i,j-1),h=w===3?1.5:Math.max(TY[t].h,TY[t2].h);
  const add=(a,c,y0,y1,s)=>b.push(d?{x0:x-.1,x1:x+.1,z0:z+a,z1:z+c,y0,h:y1,t,t2,d,s,k:'w'}:{x0:x+a,x1:x+c,z0:z-.1,z1:z+.1,y0,h:y1,t,t2,d,s,k:'w'});
  const q=d?lj:li,A=q===0?.1:-.1,Z=q===N-1?3.9:4.1;if(w===2){add(A,1.2,0,h);add(2.8,Z,0,h);add(1.2,2.8,2.35,h,1)}else{add(A,Z,0,h);if(w===4)b[b.length-1].g=1}}
 const col=(r,h,q=t)=>b.push({x0:x-r,x1:x+r,z0:z-r,z1:z+r,y0:0,h,t:q,t2:q,d:0,k:'c'});
 if(li&&lj){if(t===2&&!(li%2)&&!(lj%2))col(.35,3.3);else if(t===4&&!(li%2)&&!(lj%2))col(.75,11);else if(t===3&&!(li%6)&&!(lj%6))col(1,78);else if(t===5&&!(li%6)&&(lj===3||lj===21))col(.4,10);else if(t===0&&H(i,j,12,e)<.1)col(.35,3)}
 if(li>1&&lj>1&&li<22&&lj<22){if(t===3&&crate(i,j)){const s=1.25,n=1+fl(H(i,j,14)*3);b.push({x0:x+2-s,x1:x+2+s,z0:z+2-s,z1:z+2+s,y0:0,h:n*2.4,t,t2:t,d:0,k:'b'})}
  if(t===2&&li===12&&lj===12)b.push({x0:x+1,x1:x+3,z0:z-.2,z1:z+4.2,y0:0,h:1.45,t,t2:t,d:0,k:'car'})}
 if(t===11&&wag(li,lj))b.push({x0:x+.6,x1:x+3.4,z0:z,z1:z+4,y0:0,h:3.5,t,t2:t,d:0,k:'b'});
 if((t===7||t===8)&&[1,4].includes(wall(i,j,0))&&H(i,j,15,e)<.5){b.push({x0:x+.75,x1:x+2.75,z0:z+.14,z1:z+1.05,y0:0,h:.6,t,t2:t,d:0,k:'b'});b.push({x0:x+.8,x1:x+1.2,z0:z+.22,z1:z+.97,y0:.6,h:.72,t,t2:t,d:0,k:'b'})}
 if(t===6&&wall(i,j,0)===3&&H(i,j,15,e)<.6)b.push({x0:x+.9,x1:x+2.7,z0:z+.12,z1:z+.85,y0:0,h:.74,t,t2:t,d:0,k:'b'});
 BX.set(k,b);if(BX.size>9000)BX.delete(BX.keys().next().value);return b}
const crate=(i,j)=>H(i,j,13)<.1;
const blocked=(i,j)=>{const t=cellT(i,j),li=mod(i,N),lj=mod(j,N);return li>1&&lj>1&&li<22&&lj<22&&(t===3&&crate(i,j)||t===2&&li===12&&(lj===12||lj===13))||t===11&&wag(li,lj)||t===2&&li===12&&lj===11};
const pass=(i,j,d)=>{const w=d===0?wall(i,j,0):d===1?wall(i+1,j,1):d===2?wall(i,j+1,0):wall(i,j,1);return w===0||w===2};
function floorY(x,z){const i=fl(x/C),j=fl(z/C);if(cellT(i,j)!==5)return 0;const lx=mod(x,N*C),lz=mod(z,N*C),q=Math.min(lx,lz,N*C-lx,N*C-lz);return -2.4*clamp((q-20)/4,0,1)}
function collide(p,r){for(let n=0;n<2;n++){const i=fl(p.x/C),j=fl(p.z/C);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of boxes(i+a,j+b)){if(q.y0>0)continue;
 const cx=clamp(p.x,q.x0,q.x1),cz=clamp(p.z,q.z0,q.z1),dx=p.x-cx,dz=p.z-cz,l=dx*dx+dz*dz;if(l>=r*r)continue;
 if(l>1e-9){const s=r/Math.sqrt(l);p.x=cx+dx*s;p.z=cz+dz*s}else{const m=[p.x-q.x0,q.x1-p.x,p.z-q.z0,q.z1-p.z],k=m.indexOf(Math.min(...m));if(k===0)p.x=q.x0-r;else if(k===1)p.x=q.x1+r;else if(k===2)p.z=q.z0-r;else p.z=q.z1+r}}}}
// dá para ver em linha reta de A até B?
function see(ax,az,bx,bz,eye=1.55){const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/2)+1,dn=new Set(),dx=bx-ax,dz=bz-az;
 for(let s=0;s<=n;s++){const i=fl((ax+dx*s/n)/C),j=fl((az+dz*s/n)/C);for(let a=0;a<2;a++)for(let b=0;b<2;b++){const k=ck(i+a,j+b);if(dn.has(k))continue;dn.add(k);
  for(const q of boxes(i+a,j+b)){if(q.y0>0||q.h<eye||q.g&&eye>.9)continue;let t0=0,t1=1;if(Math.abs(dx)<1e-6){if(ax<q.x0||ax>q.x1)continue}else{let u=(q.x0-ax)/dx,v=(q.x1-ax)/dx;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}
   if(Math.abs(dz)<1e-6){if(az<q.z0||az>q.z1)continue}else{let u=(q.z0-az)/dz,v=(q.z1-az)/dz;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}if(t0<=t1)return false}}}return true}
// caminho entre dois pontos pelas células (busca em largura numa janela em volta de quem anda)
const PR=34,PW=2*PR+1,pv=new Int32Array(PW*PW),pq=new Int32Array(PW*PW);
function path(ax,az,bx,bz){const oi=fl(ax/C)-PR,oj=fl(az/C)-PR,gi=clamp(fl(bx/C)-oi,1,PW-2),gj=clamp(fl(bz/C)-oj,1,PW-2),goal=gj*PW+gi;pv.fill(-1);const st=PR*PW+PR;pv[st]=st;let a=0,b=0,best=st,bd=1e9;pq[b++]=st;
 while(a<b){const c=pq[a++],i=c%PW,j=(c/PW)|0,d=Math.abs(i-gi)+Math.abs(j-gj);if(d<bd){bd=d;best=c}if(c===goal)break;for(let k=0;k<4;k++){const ni=i+(k===1)-(k===3),nj=j+(k===2)-(k===0);if(ni<0||nj<0||ni>=PW||nj>=PW)continue;const n=nj*PW+ni;if(pv[n]>=0||!pass(i+oi,j+oj,k)||blocked(ni+oi,nj+oj))continue;pv[n]=c;pq[b++]=n}}
 const r=[];let c=best;while(c!==st){r.push([((c%PW)+oi+.5)*C,(((c/PW)|0)+oj+.5)*C]);c=pv[c]}r.reverse();r.ok=best===goal;return r}
function freeSpot(x,z,wn){let i=fl(x/C),j=fl(z/C);for(let r=0;r<14;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r||blocked(i+a,j+b))continue;const w=wall(i+a,j+b,0);if(wn&&w!==1)continue;const lj=mod(j+b,N),li=mod(i+a,N);if(cellT(i+a,j+b)===5&&li>4&&li<19&&lj>4&&lj<19&&wn)continue;return[(i+a+.5)*C,(j+b+.5)*C]}return[x,z]}

// ---------- desenho ----------
const canvas=$('c'),renderer=new THREE.WebGLRenderer({canvas,antialias:!isTouch,powerPreference:'high-performance'}),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(74,1,.06,260);camera.rotation.order='YXZ';renderer.setClearColor(0);scene.add(camera);
let resK=1,rT=0,rN=0;function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.25:1.5)*resK);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);if(isTouch)addEventListener('orientationchange',()=>{for(const t of [120,400,900])setTimeout(resize,t)});resize();
function adapt(ms){if(ms>250)return;rT+=ms;rN++;if(rT<1200)return;const a=rT/rN;rT=rN=0;if(a>21&&resK>.55){resK=Math.max(.55,resK*(a>30?.8:.9));resize()}}
const TEX=[];
function tex(s,f,rep=true){const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d',{willReadFrequently:true});f(g,s);const t=new THREE.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());TEX.push(t);return t}
canvas.addEventListener('webglcontextrestored',()=>TEX.forEach(t=>t.needsUpdate=true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&isTouch)TEX.forEach(t=>t.needsUpdate=true)});
const grain=(g,s,a)=>{const m=g.getImageData(0,0,s,s),d=m.data;for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*a;d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(m,0,0)};
const fill=(g,s,c)=>{g.fillStyle=c;g.fillRect(0,0,s,s)};
const blots=(g,s,n,c,a,b)=>{g.fillStyle=c;for(let i=0;i<n;i++){const x=rnd()*s,y=rnd()*s,r=a+rnd()*(b-a);for(const ox of [-s,0,s])for(const oy of [-s,0,s]){g.beginPath();g.ellipse(x+ox,y+oy,r,r*.7,0,0,7);g.fill()}}};
const grid=(g,s,n,c,w)=>{g.strokeStyle=c;g.lineWidth=w;for(let i=0;i<=n;i++){g.beginPath();g.moveTo(i*s/n,0);g.lineTo(i*s/n,s);g.moveTo(0,i*s/n);g.lineTo(s,i*s/n);g.stroke()}};
const T={
 papel:tex(256,(g,s)=>{fill(g,s,'#d3bd66');for(let x=0;x<s;x+=32){g.fillStyle='rgba(120,96,30,.2)';g.fillRect(x,0,3,s);g.fillStyle='rgba(255,240,170,.16)';g.fillRect(x+14,0,8,s)}g.strokeStyle='rgba(120,92,26,.38)';g.lineWidth=2;for(let x=16;x<s;x+=32)for(let y=0;y<s;y+=32){g.beginPath();g.moveTo(x-7,y+16);g.lineTo(x,y+7);g.lineTo(x+7,y+16);g.moveTo(x,y+12);g.lineTo(x,y+26);g.stroke()}grain(g,s,16)}),
 carpete:tex(256,(g,s)=>{fill(g,s,'#8b7a45');blots(g,s,26,'rgba(60,48,20,.13)',10,40);grain(g,s,58)}),
 forro:tex(256,(g,s)=>{fill(g,s,'#d8d0ad');g.fillStyle='rgba(90,80,50,.3)';for(let i=0;i<700;i++)g.fillRect(rnd()*s,rnd()*s,2,2);grid(g,s,2,'#9c9474',7);grain(g,s,12)}),
 hpar:tex(256,(g,s)=>{fill(g,s,'#7d3a34');g.fillStyle='rgba(230,180,110,.22)';for(let y=0;y<4;y++)for(let x=0;x<4;x++){const a=x*64+32+(y%2?32:0),b=y*64+32;for(const o of [0,-s]){g.beginPath();g.moveTo(a+o,b-22);g.quadraticCurveTo(a+o+20,b,a+o,b+22);g.quadraticCurveTo(a+o-20,b,a+o,b-22);g.fill()}}grain(g,s,14)}),
 hchao:tex(256,(g,s)=>{fill(g,s,'#5a1f24');g.strokeStyle='#b58a4a';g.lineWidth=7;for(let i=0;i<2;i++)for(let j=0;j<2;j++){g.beginPath();g.arc(i*128+64,j*128+64,40,0,7);g.stroke();g.strokeRect(i*128+44,j*128+44,40,40)}grain(g,s,40)}),
 conc:tex(256,(g,s)=>{fill(g,s,'#8f908b');blots(g,s,40,'rgba(40,40,38,.09)',8,44);g.strokeStyle='rgba(30,30,30,.35)';g.lineWidth=3;g.strokeRect(0,0,s,s);grain(g,s,26)}),
 vaga:tex(256,(g,s)=>{fill(g,s,'#56585a');blots(g,s,24,'rgba(10,10,10,.16)',6,36);grain(g,s,34);g.fillStyle='rgba(225,225,205,.75)';g.fillRect(0,0,5,150);g.fillRect(128,0,5,150)}),
 chapa:tex(256,(g,s)=>{fill(g,s,'#6d7276');for(let x=0;x<s;x+=16){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,0,5,s);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+9,0,3,s)}blots(g,s,14,'rgba(110,60,25,.2)',4,22);grain(g,s,14)}),
 azul:tex(256,(g,s)=>{fill(g,s,'#cfe3e4');for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=`rgba(60,120,130,${rnd()*.14})`;g.fillRect(i*32,j*32,32,32)}grid(g,s,8,'#8fa9aa',3);grain(g,s,8)}),
 pedra:tex(256,(g,s)=>{fill(g,s,'#6f746c');for(let r=0;r<4;r++)for(let c=-1;c<3;c++){g.fillStyle=`rgba(${rnd()<.5?20:150},${rnd()<.5?30:150},30,.1)`;g.fillRect(c*128+(r%2?64:0),r*64,128,64);g.strokeStyle='rgba(20,24,20,.55)';g.lineWidth=4;g.strokeRect(c*128+(r%2?64:0),r*64,128,64)}blots(g,s,20,'rgba(30,60,30,.14)',8,30);grain(g,s,26)}),
 tecido:tex(256,(g,s)=>{fill(g,s,'#7f8d86');grain(g,s,44);g.fillStyle='rgba(30,30,30,.5)';g.fillRect(0,0,s,6);g.fillRect(0,0,6,s)}),
 madeira:tex(256,(g,s)=>{fill(g,s,'#7a5b36');for(let y=0;y<s;y+=42){g.fillStyle=`rgba(30,16,4,${.1+rnd()*.2})`;g.fillRect(0,y,s,40);g.fillStyle='rgba(15,8,2,.7)';g.fillRect(0,y+39,s,4)}g.strokeStyle='#4b361d';g.lineWidth=22;g.strokeRect(0,0,s,s);grain(g,s,24)}),
 hosp:tex(256,(g,s)=>{fill(g,s,'#c9cdbd');g.fillStyle='#5f8274';g.fillRect(0,s*.6,s,s*.4);g.fillStyle='#39564b';g.fillRect(0,s*.6,s,5);blots(g,s,12,'rgba(90,70,30,.12)',8,34);g.fillStyle='rgba(90,85,70,.35)';for(let i=0;i<9;i++)g.fillRect(rnd()*s,rnd()*s,3+rnd()*9,2+rnd()*14);grain(g,s,14)}),
 lino:tex(256,(g,s)=>{fill(g,s,'#b9b8a4');g.fillStyle='#6f8079';g.fillRect(0,0,s/2,s/2);g.fillRect(s/2,s/2,s/2,s/2);grid(g,s,2,'rgba(30,30,25,.4)',3);blots(g,s,12,'rgba(50,35,15,.15)',8,40);grain(g,s,22)}),
 cela:tex(256,(g,s)=>{fill(g,s,'#8d8a7e');g.fillStyle='#4c5a62';g.fillRect(0,s*.55,s,s*.45);blots(g,s,18,'rgba(30,25,18,.16)',8,40);g.strokeStyle='rgba(225,220,200,.5)';g.lineWidth=2;for(let r=0;r<3;r++)for(let i=0;i<5;i++){const x=40+r*66+i*8,y=84+r%2*16;g.beginPath();if(i<4){g.moveTo(x,y);g.lineTo(x+1,y+24)}else{g.moveTo(x-34,y+20);g.lineTo(x-4,y+4)}g.stroke()}grain(g,s,24)}),
 grade:tex(256,(g,s)=>{g.clearRect(0,0,s,s);for(let x=12;x<s;x+=32){g.fillStyle='#4b4e50';g.fillRect(x,0,9,s);g.fillStyle='#8a8d8c';g.fillRect(x+2,0,2,s)}g.fillStyle='#55504a';g.fillRect(0,118,s,13)}),
 prat:tex(256,(g,s)=>{fill(g,s,'#15171a');for(let r=0;r<4;r++){const y=r*64+56;for(let x=2;x<s-8;){const w=8+rnd()*17,h=16+rnd()*30;if(rnd()<.72){g.fillStyle=['#8a3b2c','#b89a3e','#4d6f86','#6a7f4a','#a8a390','#74466a'][fl(rnd()*6)];g.fillRect(x,y-h,w,h);g.fillStyle='rgba(240,235,215,.45)';g.fillRect(x+2,y-h*.62,w-4,h*.28)}x+=w+2+(rnd()<.2?16:0)}g.fillStyle='#8f9494';g.fillRect(0,y,s,8)}grain(g,s,16)}),
 polt:tex(256,(g,s)=>{fill(g,s,'#120708');for(let i=0;i<2;i++){const x=i*128;g.fillStyle='#6e1b1d';g.beginPath();g.moveTo(x+12,s);g.lineTo(x+12,92);g.quadraticCurveTo(x+64,48,x+116,92);g.lineTo(x+116,s);g.fill();g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+12,176,104,7);g.fillStyle='#2a1a12';g.fillRect(x,150,10,s);g.fillRect(x+118,150,10,s)}grain(g,s,26)}),
 cort:tex(256,(g,s)=>{for(let x=0;x<s;x++){const v=.5+.5*Math.sin(x/s*6.2832*8);g.fillStyle=`rgb(${40+v*78|0},${8+v*16|0},${10+v*15|0})`;g.fillRect(x,0,1,s)}grain(g,s,16)}),
 vagao:tex(256,(g,s)=>{const Y=y=>s*(1-y/4);fill(g,s,'#7d8480');g.fillStyle='#8c2f22';g.fillRect(0,Y(1.25),s,22);g.fillStyle='#1b1d1e';g.fillRect(0,Y(.55),s,s);g.fillStyle='#3c403e';g.fillRect(0,Y(3.5),s,10);for(const x of [20,148]){g.fillStyle='#2c2f2e';g.fillRect(x-5,Y(2.6)-5,98,82);g.fillStyle='#0a0f10';g.fillRect(x,Y(2.6),88,72);g.fillStyle='rgba(190,210,200,.13)';g.beginPath();g.moveTo(x+12,Y(2.6)+72);g.lineTo(x+44,Y(2.6));g.lineTo(x+62,Y(2.6));g.lineTo(x+30,Y(2.6)+72);g.fill()}blots(g,s,16,'rgba(90,50,20,.2)',5,26);grain(g,s,18)}),
 cama:tex(128,(g,s)=>{fill(g,s,'#a9a998');blots(g,s,7,'rgba(110,60,25,.3)',5,18);g.strokeStyle='rgba(60,60,50,.4)';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(0,rnd()*s);g.lineTo(s,rnd()*s);g.stroke()}grain(g,s,20)}),
 branco:tex(16,(g,s)=>fill(g,s,'#fff')),
 suja:tex(512,(g,s)=>{fill(g,s,'#000');const d=g;for(let i=0;i<70;i++){const x=rnd()*s,y=rnd()*s,r=20+rnd()*80,q=d.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,0,0,.5)');q.addColorStop(1,'rgba(255,0,0,0)');d.fillStyle=q;d.fillRect(0,0,s,s)}
  for(let i=0;i<9;i++){const x=40+rnd()*430,w=3+rnd()*7;d.fillStyle='rgba(255,0,0,.55)';d.fillRect(x,rnd()*300,w,120+rnd()*200)}
  }),
 // marcas do Frank, quatro desenhos: mão, mão arrastada, pés descalços e unhas
 marca:tex(512,(g,s)=>{fill(g,s,'#000');const A=(x,y,a,b,r,o)=>{g.fillStyle=`rgba(255,0,0,${o})`;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()},
  gota=(x,y,l,w,o)=>{let X=x;for(let k=0;k<l;k+=2){X+=(rnd()-.5)*.9;A(X,y+k,w*(1-k/l*.75),2.4,0,o*(1-k/l*.8))}},
  // dedo comprido e torto, mais grosso nas juntas, acabando em unha
  dedo=(x,y,a,n,c,o,w=1)=>{let X=x,Y=y;for(let k=0;k<=n;k+=1.2){const u=k/n,j=Math.pow(Math.abs(Math.sin(u*Math.PI*2.9+.5)),2),b=a+c*u*u;X+=Math.sin(b)*1.2;Y-=Math.cos(b)*1.2;const r=u>.9?(1-u)*42*w:(3+j*2.3-u*.7)*w;A(X,Y,Math.max(.7,r),2.2,b,o*(.5+j*.5))}return[X,Y]},
  mao=(l,o)=>{g.fillStyle=`rgba(255,0,0,${o})`;g.beginPath();g.moveTo(-20,-6);g.bezierCurveTo(-10,-15,10,-15,20,-5);g.bezierCurveTo(25,8,18,24,14,40);g.bezierCurveTo(8,56,-7,55,-11,42);g.bezierCurveTo(-15,24,-26,10,-20,-6);g.fill();g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(3,16,7,15,.25,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1.6;for(const q of [[-17,4,0,12,15,2],[-15,14,-2,20,2,40]]){g.beginPath();g.moveTo(q[0],q[1]);g.quadraticCurveTo(q[2],q[3],q[4],q[5]);g.stroke()}g.restore();
   for(const [x,y,a,n,c] of [[-17,-4,-.42,88,.35],[-7,-9,-.12,112,-.22],[5,-9,.1,118,.28],[16,-3,.36,92,-.3],[17,22,1.05,70,-.75]]){const p=dedo(x,y,a,n,c,o);if(l)for(let k=0;k<l;k+=2)A(p[0]+Math.sin(k*.05+x)*3,p[1]+6+k,3.4*(1-k/l*.7),2.4,0,o*.5*(1-k/l))}},
  pe=o=>{g.fillStyle=`rgba(255,0,0,${o})`;g.beginPath();g.moveTo(-15,-26);g.bezierCurveTo(-6,-38,16,-36,19,-20);g.bezierCurveTo(21,0,13,24,13,44);g.bezierCurveTo(12,64,-11,64,-11,46);g.bezierCurveTo(-10,30,3,18,-2,2);g.bezierCurveTo(-6,-8,-20,-12,-15,-26);g.fill();[[-13,-33,-.22,27,6],[-4,-37,-.08,31,4.4],[4,-37,.05,29,4],[11,-34,.17,25,3.6],[17,-28,.32,20,3.3]].forEach(([x,y,a,n,w])=>{for(let k=0;k<n;k++){const u=k/n;A(x+Math.sin(a)*k+u*u*2,y+3-Math.cos(a)*k,u>.82?w*(1-u)*4.6:w*(.62+.42*u),1.8,a,o*(u<.3?.45:.95))}})},
  em=(i,j,x,y,a,k,f)=>{g.save();g.beginPath();g.rect(i*256+6,j*256+6,244,244);g.clip();g.translate(i*256+x,j*256+y);g.rotate(a);g.scale(k,k);f();g.restore()};
  em(0,0,122,164,-.16,1.02,()=>{mao(0,.95);for(let n=0;n<6;n++)gota(-20+n*8+rnd()*4,30+rnd()*14,18+rnd()*46,2.2,.8)});
  em(1,0,128,116,.1,.8,()=>{for(let n=0;n<26;n++)gota(-24+n*2,8+rnd()*22,70+rnd()*88,2.6,.3);mao(96,.85)});
  em(0,1,82,176,-.08,.92,()=>pe(.92));em(0,1,176,84,.1,.92,()=>{g.scale(-1,1);pe(.7)});
  em(1,1,128,96,-.06,.72,()=>{mao(0,.6);for(const [x,l] of [[-44,205],[-17,232],[13,226],[42,196]]){let X=x;for(let k=0;k<l;k+=1.5){X+=(rnd()-.5)*1.5;A(X,-70+k,3.6*(1-k/l*.7)+rnd()*.8,2,0,.85*(1-k/l*.45))}}});
  // sangue falhado: um ruído come as beiradas e abre buracos
  {const Z=64,R=Array.from({length:Z*Z},rnd),n1=(x,y)=>{const a=fl(x),b=fl(y),u=x-a,v=y-b,q=(i,j)=>R[mod(b+j,Z)*Z+mod(a+i,Z)];return lerp(lerp(q(0,0),q(1,0),u),lerp(q(0,1),q(1,1),u),v)},d=g.getImageData(0,0,s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const p=(y*s+x)*4,v=d.data[p]/255;if(!v)continue;const m=n1(x*.045,y*.045)*.42+n1(x*.17+9,y*.13)*.33+n1(x*.5,y*.5+5)*.25,f=clamp((v*1.35-m*1.18)*2.6,0,1);d.data[p]=255*f*(.62+.38*n1(x*.09+30,y*.09))}g.putImageData(d,0,0)}
  g.strokeStyle='#000';g.lineWidth=8;g.strokeRect(0,0,s,s);g.strokeRect(0,0,s/2,s);g.strokeRect(0,0,s,s/2)}),
 risco:tex(256,(g,s)=>{g.clearRect(0,0,s,s);g.lineCap='round';const L=(x,y,X,Y,n)=>{for(let k=0;k<n;k++){const o=()=>(rnd()-.5)*17,p=[];const a=x+o(),b=y+o(),c=X+o(),d=Y+o();for(let q=0;q<=9;q++)p.push([a+(c-a)*q/9+(rnd()-.5)*4,b+(d-b)*q/9+(rnd()-.5)*4]);for(const [w,cl,e] of [[8,'#e2d6bd',1.6],[4.5,'#1c0806',0]]){g.strokeStyle=cl;g.lineWidth=w*(.7+k%3*.2);g.beginPath();p.forEach((v,q)=>q?g.lineTo(v[0]+e,v[1]+e):g.moveTo(v[0]+e,v[1]+e));g.stroke()}}};L(24,132,226,126,5);L(232,126,158,58,4);L(232,128,160,200,4)})};
const SF=[[T.papel,2,T.carpete,2,T.forro,2.4],[T.hpar,1.6,T.hchao,2.4,T.forro,2.4],[T.conc,4,T.vaga,8,T.conc,4],[T.chapa,4,T.conc,4,T.conc,8],[T.pedra,3,T.pedra,4,T.conc,4],[T.azul,2,T.azul,2,T.conc,4],[T.tecido,1.5,T.carpete,2,T.forro,2.4],[T.hosp,3,T.lino,2,T.forro,2.4],[T.cela,3.2,T.conc,4,T.conc,4],[T.conc,4,T.lino,2.6,T.forro,2.4],[T.cort,4,T.hchao,2.4,T.conc,8],[T.conc,4,T.conc,4,T.chapa,4]];
const BT={7:['cama',1],8:['cama',1,0x8a8f98],9:['prat',2.3],10:['polt',1.4],11:['vagao',4]};
// a tela do cinema: quase apagada, com alguém olhando de volta
let telaT=null;const tela=()=>telaT||(telaT=tex(512,(g,s)=>{fill(g,s,'#4d4f4c');const f=document.createElement('canvas');f.width=256;f.height=320;face(f.getContext('2d'),256,320,1,false);g.globalAlpha=.42;g.drawImage(f,s*.36,s*.06,s*.28,s*.88);g.globalAlpha=1;for(let y=0;y<s;y+=6){g.fillStyle=`rgba(0,0,0,${rnd()*.25})`;g.fillRect(0,y,s,3)}grain(g,s,34)}));
const NF=5,U={time:{value:0},pow:{value:1},blk:{value:1},dec:{value:0},red:{value:0},fp:{value:Array.from({length:NF},()=>new THREE.Vector3)},fd:{value:Array.from({length:NF},()=>new THREE.Vector3(0,0,-1))},fo:{value:new Float32Array(NF)},grime:{value:T.suja},mk:{value:T.marca}};
const VS='varying vec3 vP,vN;varying vec2 vU;void main(){vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=mat3(modelMatrix)*normal;vU=uv;gl_Position=projectionMatrix*viewMatrix*p;}';
const FS=`precision highp float;varying vec3 vP,vN;varying vec2 vU;uniform sampler2D map,grime,mk;uniform vec3 tint,lc,fog;uniform float uS,S,lh,I,k,fgd,surf,time,pow_,blk,dec,red,glow;uniform vec2 sz;uniform vec3 fp[${NF}],fd[${NF}];uniform float fo[${NF}];
float h2(vec2 p){p=mod(p,97.);vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float lamp(vec2 n){float h=h2(n+3.),o=step(h,pow_);float b=smoothstep(pow_-.28,pow_-.02,h)*o*step(pow_,.985);float f=step(.42,h2(vec2(floor(time*11.+h*40.),h*90.)));return o*mix(1.,f,b);}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing&&surf>3.5)n=-n;vec4 tx=texture2D(map,vU/uS);if(tx.a<.35)discard;vec3 col=tx.rgb*tint;
 if(surf<2.5){vec2 g=texture2D(grime,vU*.13+vec2(.0,.02)).rg;float st=smoothstep(1.05-dec,1.4-dec,g.r+.25*h2(floor(vU*.13)));col*=mix(vec3(1.),vec3(.2,.15,.1),st);if(surf<1.5){vec2 mc=vU*.5,id=floor(mc);float hh=h2(id+9.),hv=h2(id+13.);vec2 m=(fract(mc)*2.-vec2(.2+.7*h2(id+3.),.22+.6*h2(id+5.)))/.92;vec2 at=vec2(step(.4,hv),step(hv,.7));if(surf>.5){at=vec2(0.);if(hv>.5)m=1.-m;if(hh>.92)m=m.yx;}
  float ins=step(0.,m.x)*step(m.x,1.)*step(0.,m.y)*step(m.y,1.);float mk_=texture2D(mk,(clamp(m,0.,1.)*.96+.02+at)*.5).r*ins*step(.83,hh)*smoothstep(0.,.12,dec-.12-.55*h2(id+21.));col=mix(col,vec3(.085,.007,.004),min(1.,mk_*1.15)*.94);}if(surf<.5&&vP.y<.13)col*=.4;}
 vec3 L=lc*.05*(.25+pow_);float em=0.;vec2 b=floor((vP.xz-2.)/S-.5);
 for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 id=b+vec2(float(i),float(j));vec2 c=(id+.5)*S+2.;vec3 d=vec3(c.x,lh-.08,c.y)-vP;float r=dot(d,d);float o=lamp(id);vec3 q=mix(lc,vec3(1.,.09,.05),red);float a=mix(o,step(h2(id+17.),.6)*.75,red)*blk;
  L+=q*a*I*(.22+.78*max(dot(n,normalize(d)),0.))/(1.+r*k);if(surf>1.5&&surf<3.5){vec2 e=abs(vP.xz-c);if(e.x<sz.x&&e.y<sz.y){em=1.;col=mix(vec3(.03)*blk,q*1.25,a);}}}
 if(surf>2.5&&surf<3.5&&em<.5)discard;
 for(int i=0;i<${NF};i++){if(fo[i]<=0.)continue;vec3 d=vP-fp[i];float l=length(d);d/=max(l,.001);float s=dot(d,fd[i]);float c=smoothstep(.8,.97,s)*.85+smoothstep(.55,.9,s)*.12;L+=vec3(1.,.95,.82)*fo[i]*c*(.3+.7*max(dot(n,-d),0.))*2.1/(1.+l*l*.014);}
 float D=distance(cameraPosition,vP),f=1.-exp(-D*fgd*(em>.5?.35:1.));vec3 fc=fog*mix(vec3((.12+.88*pow_)),vec3(.5,.05,.04),red)*blk;
 vec3 o=em>.5?col:col*L;if(em<.5)o=o*1.12/(1.+o*.42);o=mix(o,fc,f)+tx.rgb*glow;gl_FragColor=vec4(o,1.);}`.replace(/pow_/g,'pw').replace(/mk_/g,'mkv');
const mats=[];
function mat(t,map,uS,surf,tint=0xffffff,own){const y=TY[t],u={time:U.time,pw:U.pow,blk:U.blk,dec:U.dec,red:U.red,fp:U.fp,fd:U.fd,fo:U.fo,grime:U.grime,mk:U.mk,map:{value:map},uS:{value:uS},surf:{value:surf},tint:{value:new THREE.Color(tint)},glow:{value:0},S:{value:y.S},lh:{value:y.lh},I:{value:y.I*DK},k:{value:y.k},lc:{value:new THREE.Vector3(...y.c)},fog:{value:new THREE.Vector3(...y.fog)},fgd:{value:y.fd},sz:{value:new THREE.Vector2(...y.sz)}};
 return new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide})}
function setT(m,t){const y=TY[t],u=m.uniforms;if(m.t===t)return;m.t=t;u.S.value=y.S;u.lh.value=y.lh;u.I.value=y.I*DK;u.k.value=y.k;u.lc.value.set(...y.c);u.fog.value.set(...y.fog);u.fgd.value=y.fd}
const telaM=t=>{const m=mat(t,tela(),1,5);m.uniforms.glow.value=.3;return m};
const mk={};function M(t,s){const k=t+s;if(mk[k])return mk[k];const f=SF[t];return mk[k]=s==='w'?mat(t,f[0],f[1],0):s==='f'?mat(t,f[2],f[3],1):s==='t'?mat(t,f[4],f[5],2):s==='l'?mat(t,T.branco,1,3):s==='b'?(BT[t]?mat(t,T[BT[t][0]],BT[t][1],5,BT[t][2]||0xffffff):mat(t,T.madeira,1.25,5)):s==='g'?mat(t,T.grade,1.6,5):s==='s'?telaM(t):s==='p'?mat(t,T.branco,1,5,t===1?0x4a2a18:0x5a4a2c):s==='car'?mat(t,T.branco,1,5,0x6b1f1c):mat(t,T.branco,1,5,0x15181a)}
const water=new THREE.MeshBasicMaterial({color:0x0c2a2e,transparent:true,opacity:.55,depthWrite:false});
const chunks=new Map();
function buildChunk(ci,cj){const G=new Map(),grp=new THREE.Group(),i0=ci*K,j0=cj*K,cx=i0*C,cz=j0*C;
 const q=(t,s,p,n,uv)=>{const k=t+s;let g=G.get(k);if(!g)G.set(k,g={t,s,p:[],n:[],u:[],i:[]});const b=g.p.length/3;for(const v of p)g.p.push(v[0]-cx,v[1],v[2]-cz);for(let a=0;a<4;a++)g.n.push(...n);for(const v of uv)g.u.push(...v);g.i.push(b,b+1,b+2,b,b+2,b+3)};
 const side=(o,t,s,f)=>{const {x0,x1,z0,z1,y0,h}=o;if(f===0)q(t,s,[[x0,y0,z0],[x1,y0,z0],[x1,h,z0],[x0,h,z0]],[0,0,-1],[[x0,y0],[x1,y0],[x1,h],[x0,h]]);else if(f===1)q(t,s,[[x0,y0,z1],[x1,y0,z1],[x1,h,z1],[x0,h,z1]],[0,0,1],[[x0,y0],[x1,y0],[x1,h],[x0,h]]);else if(f===2)q(t,s,[[x0,y0,z0],[x0,y0,z1],[x0,h,z1],[x0,h,z0]],[-1,0,0],[[z0,y0],[z1,y0],[z1,h],[z0,h]]);else if(f===3)q(t,s,[[x1,y0,z0],[x1,y0,z1],[x1,h,z1],[x1,h,z0]],[1,0,0],[[z0,y0],[z1,y0],[z1,h],[z0,h]]);else{const y=f===4?h:y0;q(t,s,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,f===4?1:-1,0],[[x0,z0],[x1,z0],[x1,z1],[x0,z1]])}};
 const bx=(t,s,x0,y0,z0,x1,h,z1)=>{for(let f=0;f<6;f++)side({x0,x1,z0,z1,y0,h},t,s,f)};let wet=false;
 for(let i=i0;i<i0+K;i++)for(let j=j0;j<j0+K;j++){const t=cellT(i,j),x=i*C,z=j*C,y=TY[t],li=mod(i,N),lj=mod(j,N),F=(a,b)=>t===5?-2.4*clamp((Math.min(a,b,N-a,N-b)*C-20)/4,0,1):0;
  q(t,'f',[[x,F(li,lj),z],[x+C,F(li+1,lj),z],[x+C,F(li+1,lj+1),z+C],[x,F(li,lj+1),z+C]],[0,1,0],[[x,z],[x+C,z],[x+C,z+C],[x,z+C]]);
  if(t!==3)q(t,'t',[[x,y.h,z],[x+C,y.h,z],[x+C,y.h,z+C],[x,y.h,z+C]],[0,-1,0],[[x,z],[x+C,z],[x+C,z+C],[x,z+C]]);
  else if(mod((i+.5)*C-2-24,48)===0&&mod((j+.5)*C-2-24,48)===0){const a=x+2,b=z+2;q(t,'l',[[a-1.2,24,b-1.2],[a+1.2,24,b-1.2],[a+1.2,24,b+1.2],[a-1.2,24,b+1.2]],[0,-1,0],[[0,0],[1,0],[1,1],[0,1]])}
  if(t===4)wet=true;
  if(t===10&&!lj&&li===9){const a=x+2,b=z+.16;q(t,'s',[[a,2.9,b],[a+20,2.9,b],[a+20,8.7,b],[a,8.7,b]],[0,0,1],[[0,0],[1,0],[1,1],[0,1]])}
  for(const o of boxes(i,j)){if(o.k==='car'){const a=o.x0,b=o.z0;bx(t,'car',a,.35,b,o.x1,.95,o.z1);bx(t,'dk',a+.15,.95,b+1,o.x1-.15,1.45,o.z1-.9);for(const [u,v] of [[a-.02,b+.5],[o.x1-.23,b+.5],[a-.02,o.z1-1.1],[o.x1-.23,o.z1-1.1]])bx(t,'dk',u,0,v,u+.25,.62,v+.62);continue}
   if(o.k==='b'){for(let f=0;f<5;f++)side(o,t,'b',f);continue}
   if(o.g){const c={...o};if(o.d)c.x0=c.x1=x;else c.z0=c.z1=z;side(c,t,'g',o.d?3:1);continue}
   if(o.d||o.k==='c'){side(o,o.t2,'w',2);side(o,o.t,'w',3)}else{side(o,o.t2,'w',0);side(o,o.t,'w',1)}
   if(o.k==='c'){side(o,o.t,'w',0);side(o,o.t,'w',1)}else if(o.h<2){for(const f of [0,1,2,3,4])side(o,o.t,'w',f)}
   else if(o.y0===0){if(o.d){side(o,o.t,'w',0);side(o,o.t,'w',1)}else{side(o,o.t,'w',2);side(o,o.t,'w',3)}}
   if(o.s){const e=.16,tt=o.t===3||o.t===2?o.t2:o.t;side(o,o.t,'w',5);if(o.d){bx(tt,'p',x-e,0,z+1.12,x+e,2.43,z+1.2);bx(tt,'p',x-e,0,z+2.8,x+e,2.43,z+2.88);bx(tt,'p',x-e,2.35,z+1.12,x+e,2.43,z+2.88)}else{bx(tt,'p',x+1.12,0,z-e,x+1.2,2.43,z+e);bx(tt,'p',x+2.8,0,z-e,x+2.88,2.43,z+e);bx(tt,'p',x+1.12,2.35,z-e,x+2.88,2.43,z+e)}}
   else if(t===1&&o.k==='w'&&o.x1-o.x0+o.z1-o.z0>4&&H(i,j,30+o.d)<.6){const e=.125;if(o.d)bx(1,'p',x-e,0,z+1.45,x+e,2.1,z+2.4);else bx(1,'p',x+1.45,0,z-e,x+2.4,2.1,z+e)}}}
 for(const g of G.values()){const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));e.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));e.setIndex(g.i);grp.add(new THREE.Mesh(e,M(g.t,g.s)))}
 if(wet){const w=new THREE.Mesh(new THREE.PlaneGeometry(K*C,K*C),water);w.rotation.x=-Math.PI/2;w.position.set(K*C/2,.17,K*C/2);grp.add(w)}
 grp.position.set(cx,0,cz);grp.traverse(m=>{m.updateMatrixWorld();m.matrixAutoUpdate=false});scene.add(grp);return grp}
const dropChunk=k=>{const g=chunks.get(k);if(!g)return;scene.remove(g);g.traverse(m=>m.geometry&&m.geometry.dispose());chunks.delete(k)};
function stream(x,z,all){const ci=fl(x/(C*K)),cj=fl(z/(C*K)),R=BIG.some(t=>[[0,0],[20,0],[-20,0],[0,20],[0,-20]].some(o=>typeAt(x+o[0],z+o[1])===t))?3:1;let best=null,bd=1e9;
 for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const k=ck(ci+a,cj+b);if(chunks.has(k))continue;const d=Math.hypot((ci+a+.5)*C*K-x,(cj+b+.5)*C*K-z);if(d>R*C*K+24)continue;if(all)chunks.set(k,buildChunk(ci+a,cj+b));else if(d<bd){bd=d;best=[ci+a,cj+b,k]}}
 if(best)chunks.set(best[2],buildChunk(best[0],best[1]));
 for(const k of [...chunks.keys()]){const [a,b]=k.split(',').map(Number);if(Math.max(Math.abs(a-ci),Math.abs(b-cj))>4)dropChunk(k)}}
function clearWorld(){for(const k of [...chunks.keys()])dropChunk(k);EP.clear();BX.clear();ord=ORD()}
