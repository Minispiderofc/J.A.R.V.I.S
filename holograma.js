// J.A.R.V.I.S - módulo de Hologramas e Ilustrações (arquivo separado)
// Uso: <script src="holograma.js"></script> no index.html + 1 linha no reply():
//   const hl=window.Holo&&Holo.pedido(t); if(hl)return hl;
(()=>{
'use strict';
const TAU=Math.PI*2,WORKER='https://jarvis.lipeminecraft75.workers.dev/';
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let el,cv,cx,vid,leg,tit,bc,bp,cena,t0=0,yaw=0,drag=null,raf=0,stream=null,pir=false,dpr=1;

const css=`#holo{position:fixed;inset:0;z-index:9999;background:#010a14;display:none;touch-action:none}
#holo.on{display:block}
#holo video,#holo canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#holo video{display:none}#holo canvas{mix-blend-mode:screen}
#holo:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(94,243,255,.05) 0 1px,transparent 1px 3px)}
#holo .cab{position:absolute;top:0;left:0;right:0;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 0;color:#5ef3ff;font:600 .9rem system-ui;letter-spacing:.2em;text-shadow:0 0 8px #5ef3ff;z-index:2}
#holo .leg{position:absolute;left:0;right:0;bottom:84px;padding:0 20px;text-align:center;color:#bdf8ff;font:.95rem system-ui;z-index:2}
#holo .bt{position:absolute;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;justify-content:center;z-index:2}
#holo button{background:rgba(2,20,36,.7);color:#5ef3ff;border:1px solid #5ef3ff88;border-radius:20px;padding:10px 16px;font:inherit;font-size:.9rem}
#holo button.on{background:#5ef3ff33}`;

// ---------- desenho 3D simples ----------
function mk(S){
  const cs=Math.cos(yaw),sn=Math.sin(yaw),ct=Math.cos(.3),st=Math.sin(.3);
  const pr=(x,y,z)=>{const a=x*cs+z*sn,b=-x*sn+z*cs,y2=y*ct-b*st,z2=y*st+b*ct,s=3.2/(3.2+z2);return[a*s*S,-y2*s*S,s]};
  return{
    l(a,b,c,d,e,f){const p=pr(a,b,c),q=pr(d,e,f);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);cx.stroke()},
    p(x,y,z,r,txt){const q=pr(x,y,z);cx.beginPath();cx.arc(q[0],q[1],r*q[2]*dpr,0,TAU);cx.fill();if(txt)cx.fillText(txt,q[0],q[1]-(r+6)*dpr)},
    o(R,tx,rz,n,fn){let u=null;for(let i=0;i<=n;i++){const th=i/n*TAU,x0=R*Math.cos(th),y0=R*Math.sin(th),
      y=y0*Math.cos(tx),z=y0*Math.sin(tx),x=x0*Math.cos(rz)-y*Math.sin(rz),yy=x0*Math.sin(rz)+y*Math.cos(rz);
      if(u)this.l(u[0],u[1],u[2],x,yy,z);u=[x,yy,z]}},
    orb(R,tx,rz,th){const x0=R*Math.cos(th),y0=R*Math.sin(th),y=y0*Math.cos(tx),z=y0*Math.sin(tx);
      return[x0*Math.cos(rz)-y*Math.sin(rz),x0*Math.sin(rz)+y*Math.cos(rz),z]}
  };
}

// ---------- cenas prontas ----------
const CENAS={
  atomo:(t,b)=>{
    for(let i=0;i<6;i++)b.p(Math.cos(i*2.1)*.08,Math.sin(i*1.7)*.08,Math.sin(i*2.9)*.08,6);
    [[1.1,0],[1.1,1.05],[1.1,2.1]].forEach(([tx,rz],k)=>{b.o(.85,tx,rz,48);const e=b.orb(.85,tx,rz,t*1.6+k*2);b.p(e[0],e[1],e[2],4,k?'':'ELÉTRON')});
  },
  solar:(t,b)=>{
    b.p(0,0,0,12,'SOL');
    ['Mercúrio','Vênus','Terra','Marte','Júpiter','Saturno'].forEach((n,k)=>{const R=.25+k*.16;b.o(R,.35,0,40);
      const q=b.orb(R,.35,0,t*(1.4-k*.17)+k);b.p(q[0],q[1],q[2],k==4?6:3.5,n)});
  },
  dna:(t,b)=>{
    let u=null,w=null;
    for(let i=0;i<=28;i++){const y=-1+i*.0715,a=i*.45+t,A=[Math.cos(a)*.3,y,Math.sin(a)*.3],B=[-A[0],y,-A[2]];
      b.l(...A,...B);if(u){b.l(...u,...A);b.l(...w,...B)}u=A;w=B;b.p(...A,2.5);b.p(...B,2.5)}
  },
  terra:(t,b)=>{
    for(let la=-60;la<=60;la+=30){const y=Math.sin(la*Math.PI/180),r=Math.cos(la*Math.PI/180);b.o(r*.9,Math.PI/2,0,40);
      let u=null;for(let i=0;i<=40;i++){const th=i/40*TAU,x=r*.9*Math.cos(th),z=r*.9*Math.sin(th);if(u)b.l(u[0],y*.9,u[1],x,y*.9,z);u=[x,z]}}
    for(let m=0;m<8;m++){let u=null;for(let i=0;i<=20;i++){const f=-Math.PI/2+i/20*Math.PI,th=m*Math.PI/4,
      p=[.9*Math.cos(f)*Math.cos(th),.9*Math.sin(f),.9*Math.cos(f)*Math.sin(th)];if(u)b.l(...u,...p);u=p}}
  },
  corpo:(t,b)=>{
    const L=[[0,.62,0,0,.05,0],[-.3,.62,0,.3,.62,0],[-.15,.05,0,.15,.05,0],[-.3,.62,0,-.42,.3,0],[-.42,.3,0,-.45,0,0],
      [.3,.62,0,.42,.3,0],[.42,.3,0,.45,0,0],[-.15,.05,0,-.17,-.45,0],[-.17,-.45,0,-.18,-.9,0],[.15,.05,0,.17,-.45,0],[.17,-.45,0,.18,-.9,0],[0,.62,0,0,.75,0]];
    L.forEach(a=>b.l(...a));b.o(.13,0,0,20);
    const bt=Math.max(0,Math.sin(t*7))**4;
    b.p(0,.86,0,3,'CÉREBRO');b.p(-.05,.4,0,6+5*bt,'CORAÇÃO');
    b.p(-.17,.47,0,5);b.p(.17,.47,0,5,'PULMÕES');b.p(.07,.2,0,4,'ESTÔMAGO');
    for(let i=0;i<8;i++)b.p(0,.58-i*.065,0,1.6);
  }
};
const TEMAS=[
  ['corpo',/corpo humano|anatomia|orgaos/,'o corpo humano','O cérebro comanda tudo, o coração bombeia o sangue e os pulmões levam oxigênio ao corpo.'],
  ['solar',/sistema solar|planetas/,'o sistema solar','Seis planetas orbitam o Sol, cada um com sua velocidade, quanto mais perto, mais rápido.'],
  ['atomo',/atomo|eletron|proton/,'o átomo','No centro fica o núcleo, e os elétrons circulam em órbitas ao redor dele.'],
  ['dna',/\bdna\b|helice/,'o DNA','Duas fitas em hélice, ligadas por pares de bases que guardam o código genético.'],
  ['terra',/planeta terra|globo|a terra\b/,'o planeta Terra','Paralelos e meridianos formam a grade que usamos para localizar qualquer ponto do planeta.']
];

// ---------- cena gerada pela IA (diagrama 3D) ----------
function grafo(d){
  const N=d.nos;
  return(t,b)=>{
    const n=Math.min(N.length,Math.floor(t/.6)+1);
    (d.liga||[]).forEach(([i,j])=>{if(i<n&&j<n&&N[i]&&N[j])b.l(N[i].x,N[i].y,N[i].z,N[j].x,N[j].y,N[j].z)});
    for(let i=0;i<n;i++){const o=N[i],p=i==n-1?5+3*Math.sin(t*8):4;b.p(o.x,o.y,o.z,p,o.r)}
  };
}
async function viaIA(tema){
  const p='Responda SOMENTE com JSON puro, sem markdown e sem texto extra: {"titulo":"curto","legenda":"explicação falada, até 2 frases, em português, tratando por senhor","nos":[{"r":"rótulo curto","x":0,"y":0,"z":0}],"liga":[[0,1]]}. '+
    'Tema: '+tema+'. Use de 6 a 12 nós com x, y e z entre -1 e 1, formando um diagrama 3D didático; "liga" são pares de índices dos nós.';
  try{
    const r=await fetch(WORKER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({historico:[{role:'user',parts:[{text:p}]}],modo:'holo'})});
    const d=await r.json(),s=String(d.texto||''),j=JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1));
    if(!Array.isArray(j.nos)||j.nos.length<2)throw 0;
    j.nos=j.nos.slice(0,14).map(o=>({r:String(o.r||'').slice(0,18),x:+o.x||0,y:+o.y||0,z:+o.z||0}));
    return j;
  }catch(e){return null}
}

// ---------- tela ----------
function montar(){
  if(el)return;
  const s=document.createElement('style');s.textContent=css;document.head.append(s);
  el=document.createElement('div');el.id='holo';
  el.innerHTML='<video playsinline muted></video><canvas></canvas><div class="cab"></div><div class="leg"></div><div class="bt"><button type="button" id="hc">Câmera</button><button type="button" id="hp">Pirâmide</button><button type="button" id="hx">Fechar</button></div>';
  document.body.append(el);
  vid=el.querySelector('video');cv=el.querySelector('canvas');cx=cv.getContext('2d');
  tit=el.querySelector('.cab');leg=el.querySelector('.leg');bc=el.querySelector('#hc');bp=el.querySelector('#hp');
  bc.onclick=camera;bp.onclick=()=>{pir=!pir;bp.classList.toggle('on',pir)};el.querySelector('#hx').onclick=fechar;
  cv.onpointerdown=e=>{drag=e.clientX};cv.onpointermove=e=>{if(drag!=null){yaw+=(e.clientX-drag)*.01;drag=e.clientX}};
  cv.onpointerup=cv.onpointercancel=()=>{drag=null};
  addEventListener('resize',tam);
}
function tam(){dpr=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr}
async function camera(){
  if(stream){parar();return}
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});vid.srcObject=stream;await vid.play();vid.style.display='block';bc.classList.add('on')}
  catch(e){stream=null;leg.textContent='Não consegui acessar a câmera, senhor.'}
}
function parar(){if(stream)stream.getTracks().forEach(k=>k.stop());stream=null;if(vid)vid.style.display='none';if(bc)bc.classList.remove('on')}
function loop(){
  raf=requestAnimationFrame(loop);
  const w=cv.width,h=cv.height,t=(performance.now()-t0)/1000,base=Math.min(w,h);
  cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,w,h);
  if(drag==null)yaw+=.006;
  cx.globalCompositeOperation='lighter';cx.strokeStyle=cx.fillStyle='#5ef3ff';cx.lineWidth=dpr*1.2;
  cx.font=(11*dpr)+'px monospace';cx.textAlign='center';
  for(let k=0;k<(pir?4:1);k++){
    cx.save();cx.translate(w/2,pir?h/2:h*.45);
    if(pir){cx.rotate(k*TAU/4);cx.translate(0,-base*.2)}
    cx.globalAlpha=.8+.2*Math.random();cena(t,mk(base*(pir?.14:.34)));cx.restore();
  }
}
function abrir(nome,fn,legenda){
  montar();tit.textContent='HOLOGRAMA · '+nome.toUpperCase();leg.textContent=legenda;
  cena=fn;t0=performance.now();yaw=0;el.classList.add('on');tam();cancelAnimationFrame(raf);loop();
}
function fechar(){if(!el)return;el.classList.remove('on');cancelAnimationFrame(raf);parar()}

// ---------- ponto de entrada (chamado pelo reply do Jarvis) ----------
function pedido(t){
  const n=norm(t);
  if(/(fechar|fecha|desligar|encerrar).*(holograma|projecao)/.test(n)){fechar();return 'Holograma encerrado, senhor.'}
  const explicito=/holograma|ilustr|animac|projet|como funciona/.test(n);
  const tema=TEMAS.find(x=>x[1].test(n));
  if(tema&&(explicito||/mostr|explic/.test(n))){abrir(tema[2],CENAS[tema[0]],tema[3]);return 'Projetando '+tema[2]+', senhor. '+tema[3]}
  if(!explicito)return null;
  const assunto=t.replace(/^\W*(jarvis\W+)?(me\s+)?(mostre|mostra|faca|faça|crie|projete|ilustre|explique)?\s*(um |uma )?(holograma|ilustra[cç][aã]o|anima[cç][aã]o)?\s*(de|do|da|sobre)?\s*/i,'').replace(/[?.!]+$/,'').trim()||t;
  return viaIA(assunto).then(j=>{
    if(!j)return null;
    abrir(j.titulo||assunto,grafo(j),j.legenda||'');
    return 'Projetando, senhor. '+(j.legenda||'');
  });
}
window.Holo={pedido,fechar};
})();
