/* ==========================================================================
   J.A.R.V.I.S. · HOLOGRAMA E SCAN MODE  (holo.js)
   Arquivo separado, carregado pelo index.html. Se ele não existir, o app funciona igual.
   Para juntar ao index: cole este conteúdo no fim do <script> principal e apague a linha
   <script src="holo.js" defer></script>.

   Usa variáveis do index (cfg, x, nivel, busy, fala, listening, ultron, PB, PU, scanFx,
   scanAlvo, $, h, add, falar, normal, aplicar). Tudo aqui é local ao aparelho:
   câmera, sensores e detecção. Posições e distâncias são ESTIMATIVAS.
   ========================================================================== */

// ---------- estilos ----------
(()=>{const st=document.createElement('style');st.textContent=".sec{margin-top:18px;border-top:1px solid var(--line);padding-top:12px;letter-spacing:.15em;color:var(--accent)}\n.acoes{display:flex;gap:8px;flex-wrap:wrap}\n.acoes button{padding:6px 14px;font-size:.85rem}\n.perigo{background:#b3261e!important;border-color:#ff5a5a!important;color:#fff!important}\n#scanAv{position:fixed;left:0;right:0;bottom:0;z-index:41;max-width:480px;margin:0 auto;padding:18px 18px calc(24px + env(safe-area-inset-bottom,0px));background:var(--panel);border:1px solid var(--accent);border-bottom:0;border-radius:18px 18px 0 0;box-shadow:0 -8px 30px color-mix(in srgb,var(--accent) 30%,transparent);font-size:.9rem;line-height:1.5;transition:transform .35s,opacity .35s,visibility .35s}\n#scanAv.out{transform:translateY(105%);opacity:0;visibility:hidden}\n#scanAv p{margin:10px 0}\n#scan,#holo{position:fixed;inset:0;background:#000;transition:opacity .4s,visibility .4s}\n#scan{z-index:42}#holo{z-index:43;background:radial-gradient(circle at 50% 45%,var(--bg2) 0,var(--bg) 70%)}\n#scan.out,#holo.out{opacity:0;visibility:hidden}\n#scanVid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\n#scanHud,#holoCv{position:absolute;inset:0;width:100%;height:100%;touch-action:none}\n#scanTop{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:12px;right:12px;display:flex;justify-content:space-between;gap:8px;font-size:.78rem;text-shadow:0 0 6px #000}\n.rec{color:#ff5a5a;font-weight:600;letter-spacing:.1em;animation:blink 1.2s steps(2) infinite alternate}\n#scanDica{position:absolute;left:12px;right:12px;bottom:calc(86px + env(safe-area-inset-bottom,0px));text-align:center;font-size:.85rem;text-shadow:0 0 6px #000,0 0 10px #000}\n#scanBtns{position:absolute;left:12px;right:12px;bottom:calc(18px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;justify-content:center}\n#scanBtns button{padding:10px 16px;font-size:.85rem}\n#scanNome{position:absolute;left:12px;right:12px;top:42%;display:flex;gap:8px}\n#scanNome[hidden]{display:none}\n#scanNome input{flex:1}\n#holoTop{position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);left:14px;right:14px;display:flex;flex-direction:column;gap:2px;letter-spacing:.15em;pointer-events:none}\n#holoTop span{font-size:.7rem;color:var(--soft);letter-spacing:0}\n#holoInfo{position:absolute;left:14px;right:14px;bottom:calc(120px + env(safe-area-inset-bottom,0px));padding:10px 14px;border:1px solid var(--accent);border-radius:12px;background:color-mix(in srgb,var(--panel) 85%,transparent);font-size:.85rem}\n#holoInfo:empty{display:none}\n#holoBtns{position:absolute;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:10px;align-items:center}\n#holoModo button{padding:6px 12px;font-size:.8rem}\n#holoModo button.on{background:var(--accent);color:var(--bg);border-color:var(--accent);font-weight:600}\n";document.head.appendChild(st)})();

// ---------- interface (injetada no index) ----------
document.body.insertAdjacentHTML('beforeend',"<div id=\"scanAv\" class=\"out\" role=\"dialog\" aria-label=\"Autorizar c\u00e2mera\">\n  <b>SCAN MODE</b>\n  <p>O Scan Mode usa a <b>c\u00e2mera traseira</b> e os sensores de movimento. As imagens ficam <b>s\u00f3 neste aparelho</b>: nada \u00e9 enviado nem salvo.</p>\n  <p>Para reconhecer objetos, o app baixa um modelo de detec\u00e7\u00e3o (alguns MB) de servidores externos (jsDelivr e Google). <b>Nenhuma imagem sai do aparelho.</b> Posi\u00e7\u00f5es e dist\u00e2ncias s\u00e3o <b>estimativas</b>, pois o celular n\u00e3o tem LiDAR.</p>\n  <div class=\"acoes\"><button type=\"button\" id=\"avOk\">Autorizar c\u00e2mera</button><button type=\"button\" id=\"avNo\">Cancelar</button></div>\n</div>");
$('eng').insertAdjacentHTML('beforebegin',"<button type=\"button\" class=\"hex\" id=\"bScan\" aria-label=\"Scan Mode\"><svg class=\"fr\" viewBox=\"0 0 48 48\" aria-hidden=\"true\"><polygon points=\"24,2 43,13 43,35 24,46 5,35 5,13\"/><circle class=\"an\" cx=\"24\" cy=\"24\" r=\"17\"/></svg><svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/></svg></button>");
[...document.querySelectorAll('#cfg .lin')].find(l=>l.textContent.includes('Mostrar FPS')).insertAdjacentHTML('beforebegin',"<div class=\"lin sec\"><b>HOLOGRAMA E SCAN</b></div>\n  <div class=\"lin\"><span>J.A.R.V.I.S. Hologram</span><div class=\"seg\" data-k=\"holo\"><button type=\"button\" data-v=\"1\">Ligado</button><button type=\"button\" data-v=\"0\">Desligado</button></div></div>\n  <div class=\"lin\"><span>Campo de vis\u00e3o da c\u00e2mera</span><input type=\"range\" id=\"fov\" min=\"55\" max=\"85\" step=\"1\" aria-label=\"Campo de vis\u00e3o da c\u00e2mera\"></div>\n  <div class=\"lin\"><span>Scan Mode</span><div class=\"acoes\"><button type=\"button\" id=\"btnScan\">Iniciar scan</button><button type=\"button\" id=\"btnMapa\">Ver mapa</button></div></div>\n  <div class=\"lin\"><span>Dados do scan</span><div class=\"acoes\"><button type=\"button\" id=\"btnLimpaScan\">Excluir tudo</button></div></div>"+'\n  <div class="lin sec"><b>GERAL</b></div>');

// ---------- núcleo: estruturas holográficas e varredura ----------
// Estruturas holográficas: anéis orbitais com nós e partículas que saem do núcleo (reagem aos estados)
function holoEstr(cx,cy,R,P,ms,dt){
  const modo=busy?3:fala?2:listening?1:0;
  const vel=[1,1.5,2.6,1.8][modo],ex=1+nivel*.25+(modo===1?.08*Math.sin(ms/200):0);
  x.lineWidth=1;
  for(let k=0;k<3;k++){
    const rk=R*(1.02+.11*k)*ex,N=10;
    const inc=.5+k*.55+(busy?.35*Math.sin(ms/260+k*2):0),giro=ms*.0003*vel*(k%2?-1:1)+k*2.1,rot=ms*.00012*vel*(k+1);
    x.strokeStyle='rgba('+P.ring+','+(.14+.22*(modo>0))+')';x.beginPath();
    const px=[],py=[];
    for(let j=0;j<=N*4;j++){
      const t=j/(N*4)*6.2832+giro,X0=Math.cos(t),Y0=Math.sin(t)*Math.cos(inc),Z0=Math.sin(t)*Math.sin(inc);
      const X=X0*Math.cos(rot)-Z0*Math.sin(rot),Z=X0*Math.sin(rot)+Z0*Math.cos(rot);
      const sx=cx+X*rk,sy=cy+Y0*rk;
      j?x.lineTo(sx,sy):x.moveTo(sx,sy);
      if(j%4===0&&j<N*4){px.push(sx);py.push(sy)}
    }
    x.stroke();
    x.fillStyle='rgba('+P.g[1]+',.9)';x.beginPath();
    for(let j=0;j<px.length;j++){const q=2+(modo===2?nivel*2.5:0)+(j===((ms/300|0)%N)?1.5:0);x.rect(px[j]-q/2,py[j]-q/2,q,q)}
    x.fill();
  }
  // partículas saindo do núcleo (ao ouvir, voltam para ele)
  const n=36,fluxo=modo===1?-1:1;
  x.fillStyle='rgba('+P.g[0]+',.85)';x.beginPath();
  for(let i=0;i<n;i++){
    let u=((ms*.00035*vel*(1+nivel)+i/n)*fluxo)%1;if(u<0)u+=1;
    const a=i*2.399+ms*.0002*vel,rr=R*1.3*Math.pow(u,.8),sp=Math.sin(a*1.7)*.35;
    const sx=cx+Math.cos(a+u*2)*rr,sy=cy+(Math.sin(a+u*2)*Math.cos(.5+sp))*rr;
    const q=Math.max(.6,(1-u)*2.2);x.rect(sx-q/2,sy-q/2,q,q);
  }
  x.fill();
}
// Varredura do Scan Mode: feixe de radar e ondas saindo do núcleo
function fxScan(cx,cy,R,P,ms){
  if(scanFx<.02)return;
  const a=ms/650;
  x.save();x.globalAlpha=scanFx;
  x.fillStyle='rgba('+P.ring+',.16)';x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R*1.32,a,a+.55);x.closePath();x.fill();
  x.strokeStyle='rgba('+P.g[1]+',.7)';x.lineWidth=1.5;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a+.55)*R*1.32,cy+Math.sin(a+.55)*R*1.32);x.stroke();
  for(let i=0;i<3;i++){const f=(ms/1600+i/3)%1;x.strokeStyle='rgba('+P.ring+','+(1-f)*.45+')';x.beginPath();x.arc(cx,cy,R*(.4+f*1.0),0,7);x.stroke()}
  x.restore();
}

// ---------- comandos de voz/texto (o index chama holoComando) ----------
function holoComando(n){
  if(/(iniciar|comecar|ativar|abrir|fazer|ligar).*(scan|escaneamento|escanear)|escanear (o )?(ambiente|quarto|comodo|sala)|modo scan/.test(n)){iniciarScan();return 'Preparando o Scan Mode, senhor.'}
  if(/(parar|desligar|fechar|encerrar).*(camera|scan|escaneamento)/.test(n)&&scan.st!=='idle'){pararCamera(false);return 'Câmera desligada, senhor.'}
  if(/(mostrar|abrir|ver|exibir).*(mapa|holograma|ambiente)/.test(n)){abrirMapa();return ''}
  if(objetos.length&&/(quais|liste|lista).*(objetos|coisas)|o que (voce )?(viu|achou|encontrou|registrou)/.test(n))return resumoObjetos();
  return procurar(n);
}
// ===== SCAN MODE e MAPA HOLOGRÁFICO =====
// Tudo é local: câmera, sensores e detecção ficam no aparelho. Posições e distâncias são ESTIMATIVAS.
const CLS_PT={person:'pessoa',chair:'cadeira',couch:'sofá',bed:'cama',tv:'TV',laptop:'notebook','dining table':'mesa',bottle:'garrafa',cup:'copo',book:'livro','cell phone':'celular','potted plant':'planta',refrigerator:'geladeira',microwave:'micro-ondas',oven:'forno',sink:'pia',toilet:'vaso sanitário',clock:'relógio',vase:'vaso',keyboard:'teclado',mouse:'mouse',remote:'controle',cat:'gato',dog:'cachorro',backpack:'mochila',handbag:'bolsa',suitcase:'mala',bench:'banco',bowl:'tigela',scissors:'tesoura','teddy bear':'ursinho',umbrella:'guarda-chuva',bicycle:'bicicleta'};
// tamanhos típicos (metros). ref = dimensão usada na estimativa de distância
const DIM={person:{h:1.7,w:.5,d:.3,ref:'h'},chair:{h:.9,w:.5,d:.5,ref:'h'},couch:{h:.85,w:2,d:.9,ref:'w'},bed:{h:.55,w:1.5,d:2,ref:'w'},tv:{h:.6,w:1,d:.1,ref:'w'},laptop:{h:.25,w:.34,d:.24,ref:'w'},'dining table':{h:.75,w:1.4,d:.8,ref:'w'},bottle:{h:.25,w:.07,d:.07,ref:'h'},cup:{h:.1,w:.08,d:.08,ref:'h'},book:{h:.23,w:.16,d:.03,ref:'h'},'cell phone':{h:.15,w:.07,d:.01,ref:'h'},'potted plant':{h:.5,w:.3,d:.3,ref:'h'},refrigerator:{h:1.7,w:.7,d:.7,ref:'h'},microwave:{h:.28,w:.5,d:.4,ref:'w'},oven:{h:.9,w:.6,d:.6,ref:'h'},sink:{h:.3,w:.6,d:.5,ref:'w'},toilet:{h:.4,w:.4,d:.65,ref:'h'},clock:{h:.3,w:.3,d:.05,ref:'h'},vase:{h:.3,w:.15,d:.15,ref:'h'},keyboard:{h:.03,w:.44,d:.14,ref:'w'},mouse:{h:.04,w:.06,d:.1,ref:'w'},remote:{h:.18,w:.05,d:.02,ref:'h'},cat:{h:.25,w:.2,d:.45,ref:'h'},dog:{h:.5,w:.25,d:.6,ref:'h'},backpack:{h:.45,w:.3,d:.2,ref:'h'},handbag:{h:.3,w:.35,d:.15,ref:'h'},suitcase:{h:.6,w:.4,d:.25,ref:'h'},bench:{h:.5,w:1.5,d:.45,ref:'w'},bowl:{h:.08,w:.18,d:.18,ref:'w'}};
const rotulo=o=>o.nome||CLS_PT[o.cls]||o.cls;
let objetos=[],scan={st:'idle',stream:null,modelo:null,ori:null,az0:null,cob:new Set(),dets:[],tapPos:null,consentido:false,t:0};
let vYaw=.5,vPitch=.65,vDist=7,vModo='holo',vSel=-1,vAberto=false;
const rad=d=>d*Math.PI/180,deg=r2=>r2*180/Math.PI;
const norm3=v=>{const m=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/m,v[1]/m,v[2]/m]};
// Eixos do celular no mundo (x=leste, y=norte, z=cima) a partir de alpha/beta/gamma (R = Rz·Rx·Ry)
function eixos(a,b,g){
  const cA=Math.cos(a),sA=Math.sin(a),cB=Math.cos(b),sB=Math.sin(b),cG=Math.cos(g),sG=Math.sin(g);
  const R=[[cA*cG-sA*sB*sG,-sA*cB,cA*sG+sA*sB*cG],[sA*cG+cA*sB*sG,cA*cB,sA*sG-cA*sB*cG],[-cB*sG,sB,cB*cG]];
  return{x:[R[0][0],R[1][0],R[2][0]],y:[R[0][1],R[1][1],R[2][1]],f:[-R[0][2],-R[1][2],-R[2][2]]};
}
const azimute=f=>(deg(Math.atan2(f[0],f[1]))+360)%360;
const elevacao=f=>deg(Math.asin(Math.max(-1,Math.min(1,f[2]))));
// raio que passa pelo ponto (u,v) da imagem, com u,v em [-1,1] (v>0 = parte de cima)
function raio(ori,u,v,vw,vh){
  const e=eixos(rad(ori.a),rad(ori.b),rad(ori.g)),vF=rad(cfg.fov||68),tv=Math.tan(vF/2),th=tv*vw/vh;
  return norm3([0,1,2].map(i=>e.f[i]+u*th*e.x[i]+v*tv*e.y[i]));
}
// distância estimada pelo tamanho aparente e pelo tamanho típico do objeto (pode errar bastante)
function estDist(cls,bw,bh,vw,vh){
  const d=DIM[cls];if(!d)return null;
  const tv=Math.tan(rad(cfg.fov||68)/2),th=tv*vw/vh;
  const ang=d.ref==='h'?2*Math.atan(bh/vh*tv):2*Math.atan(bw/vw*th);
  const dist=(d.ref==='h'?d.h:d.w)/(2*Math.tan(ang/2));
  return Math.max(.4,Math.min(8,dist));
}
function addObjeto(o){
  for(const p of objetos){
    if(p.cls!==o.cls||p.nome!==o.nome)continue;
    const ang=deg(Math.acos(Math.max(-1,Math.min(1,p.dir[0]*o.dir[0]+p.dir[1]*o.dir[1]+p.dir[2]*o.dir[2]))));
    if(ang>18||(p.dist&&o.dist&&Math.abs(p.dist-o.dist)>1.2))continue;
    const k=p.n/(p.n+1);
    p.dir=norm3(p.dir.map((v,i)=>v*k+o.dir[i]*(1-k)));
    if(o.dist)p.dist=p.dist?p.dist*k+o.dist*(1-k):o.dist;
    p.conf=Math.max(p.conf,o.conf);p.n++;return;
  }
  if(objetos.length<60)objetos.push({...o,n:1});
}
// ---------- sensores ----------
// Escuta os dois tipos de evento: o absoluto (bússola) tem prioridade quando existe
function aoOrientar(e){
  if(e.alpha==null||e.beta==null)return;
  const agora=performance.now();
  if(e.type==='deviceorientationabsolute')scan.absT=agora;
  else if(scan.absT&&agora-scan.absT<1000)return;
  scan.ori={a:e.alpha,b:e.beta,g:e.gamma||0};scan.t=agora;
}
function ligaSensores(){addEventListener('deviceorientationabsolute',aoOrientar);addEventListener('deviceorientation',aoOrientar)}
function desligaSensores(){removeEventListener('deviceorientationabsolute',aoOrientar);removeEventListener('deviceorientation',aoOrientar);scan.absT=0}
// ---------- modelo de detecção (baixado sob demanda) ----------
function carregaScript(url){return new Promise((ok,no)=>{const e=document.createElement('script');e.src=url;e.onload=ok;e.onerror=()=>no(new Error('falha ao baixar'));document.head.appendChild(e);setTimeout(()=>no(new Error('tempo esgotado')),45000)})}
async function carregaModelo(){
  if(scan.modelo)return scan.modelo;
  try{
    if(!window.tf)await carregaScript('https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js');
    if(!window.cocoSsd)await carregaScript('https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js');
    scan.modelo=await window.cocoSsd.load({base:'lite_mobilenet_v2'});
  }catch(e){scan.modelo=null}
  return scan.modelo;
}
// ---------- fluxo do scan ----------
const exibe=(id,on)=>$(id).classList.toggle('out',!on);
function iniciarScan(){
  if(scan.st!=='idle')return;
  $('cfg').classList.add('out');
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){add('Receio que este navegador não ofereça acesso à câmera, senhor.','bot');return}
  scanAlvo=1;
  if(scan.consentido){abrirCamera()}else{scan.st='consent';exibe('scanAv',true)}
}
$('avNo').onclick=()=>{exibe('scanAv',false);scan.st='idle';scanAlvo=0};
$('avOk').onclick=()=>{scan.consentido=true;exibe('scanAv',false);abrirCamera()};
async function abrirCamera(){
  scan.st='abrindo';
  try{
    scan.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
  }catch(e){scan.st='idle';scanAlvo=0;add('Receio não ter acesso à câmera, senhor. Verifique a permissão do site no Chrome.','bot');return}
  const v=$('scanVid');v.srcObject=scan.stream;try{await v.play()}catch(e){}
  scan.st='ativo';scan.ori=null;scan.az0=null;scan.dets=[];scan.t=0;
  if(!objetos.length)scan.cob=new Set();
  ligaSensores();exibe('scan',true);$('scPausa').textContent='Pausar';
  $('scanInfo').textContent='Baixando modelo de detecção…';
  falar('Scan Mode ativo, senhor. Gire lentamente no próprio eixo.');
  if(!scan.rodando){scan.rodando=true;ciclo()}
  carregaModelo().then(m=>{
    if(scan.st==='idle')return;
    $('scanInfo').textContent=m?'Detecção local ativa':'Sem detecção automática: toque na tela para marcar objetos';
    loopDet();
  });
}
function paraStream(){
  if(scan.stream){scan.stream.getTracks().forEach(t=>t.stop());scan.stream=null}
  $('scanVid').srcObject=null;
}
function pararCamera(msg){
  paraStream();desligaSensores();scan.st='idle';scanAlvo=0;
  exibe('scan',false);exibe('scanAv',false);$('scanNome').hidden=true;
  if(msg)add('Câmera desligada, senhor.','bot');
}
$('scX').onclick=()=>pararCamera(true);
$('scPausa').onclick=async()=>{
  if(scan.st==='ativo'){paraStream();scan.st='pausado';$('scPausa').textContent='Retomar';$('scanInfo').textContent='Pausado: câmera desligada'; document.querySelector('.rec').textContent='○ CÂMERA DESLIGADA'}
  else if(scan.st==='pausado'){document.querySelector('.rec').textContent='● CÂMERA ATIVA';await abrirCamera()}
};
function finalizarScan(){
  paraStream();desligaSensores();scan.st='idle';
  exibe('scan',false);$('scanNome').hidden=true;
  const cob=Math.round(scan.cob.size/24*100);
  const r0=objetos.length?'Escaneamento concluído, senhor. Registrei '+objetos.length+' objeto(s) com cobertura de '+cob+'%. Tudo isso são estimativas.':'Escaneamento concluído, senhor, mas não registrei nenhum objeto.';
  add(r0,'bot');falar(r0);
  abrirMapa();
}
$('scFim').onclick=finalizarScan;
// ---------- laço de detecção ----------
async function loopDet(){
  if(scan.st!=='ativo'||!scan.modelo)return;
  const v=$('scanVid');
  if(v.readyState>=2&&scan.ori&&performance.now()-scan.t<1500){
    try{const d=await scan.modelo.detect(v,10,.5);if(scan.st==='ativo'){scan.dets=d;registra(d,v)}}catch(e){}
  }
  setTimeout(loopDet,350);
}
function registra(dets,v){
  const vw=v.videoWidth,vh=v.videoHeight;if(!vw||!vh)return;
  const o=scan.ori;
  if(scan.az0==null)scan.az0=azimute(eixos(rad(o.a),rad(o.b),rad(o.g)).f);
  for(const d of dets){
    if(d.score<.55)continue;
    const[bx,by,bw,bh]=d.bbox,u=((bx+bw/2)/vw-.5)*2,vv=(.5-(by+bh/2)/vh)*2;
    const borda=bx<4||by<4||bx+bw>vw-4||by+bh>vh-4;
    const dist=borda?null:estDist(d.class,bw,bh,vw,vh);
    addObjeto({cls:d.class,nome:null,dir:raio(o,u,vv,vw,vh),dist,conf:d.score});
  }
}
// ---------- HUD sobre a câmera ----------
function ciclo(){
  if(scan.st!=='ativo'&&scan.st!=='pausado'){scan.rodando=false;return}
  const cv=$('scanHud'),w=innerWidth,h=innerHeight;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const g=cv.getContext('2d');g.clearRect(0,0,w,h);
  const v=$('scanVid'),vw=v.videoWidth||1,vh=v.videoHeight||1,k=Math.max(w/vw,h/vh),ox=(w-vw*k)/2,oy=(h-vh*k)/2;
  const cor='#35c8ff';g.strokeStyle=cor;g.fillStyle=cor;g.font='12px ui-monospace,monospace';g.lineWidth=2;
  if(scan.st==='ativo')for(const d of scan.dets){
    if(d.score<.55)continue;
    const[bx,by,bw,bh]=d.bbox,X=ox+bx*k,Y=oy+by*k,W=bw*k,H=bh*k,L=Math.min(18,W/3,H/3);
    g.beginPath();
    g.moveTo(X,Y+L);g.lineTo(X,Y);g.lineTo(X+L,Y);g.moveTo(X+W-L,Y);g.lineTo(X+W,Y);g.lineTo(X+W,Y+L);
    g.moveTo(X+W,Y+H-L);g.lineTo(X+W,Y+H);g.lineTo(X+W-L,Y+H);g.moveTo(X+L,Y+H);g.lineTo(X,Y+H);g.lineTo(X,Y+H-L);g.stroke();
    g.fillText((CLS_PT[d.class]||d.class)+' '+Math.round(d.score*100)+'%',X+4,Math.max(12,Y-6));
  }
  // retículo central
  g.globalAlpha=.7;g.beginPath();g.arc(w/2,h/2,14,0,7);g.moveTo(w/2-22,h/2);g.lineTo(w/2-8,h/2);g.moveTo(w/2+8,h/2);g.lineTo(w/2+22,h/2);g.stroke();g.globalAlpha=1;
  // cobertura: anel de 24 setores de 15° (setores já apontados pela câmera)
  let dica='Aguardando os sensores de movimento…';
  if(scan.ori&&performance.now()-scan.t<1500){
    const f=eixos(rad(scan.ori.a),rad(scan.ori.b),rad(scan.ori.g)).f,az=azimute(f);
    if(scan.st==='ativo'&&Math.abs(elevacao(f))<60)scan.cob.add(Math.floor(az/15)%24);
    const cx=w-48,cy=96,R=28;
    g.lineWidth=5;
    for(let i=0;i<24;i++){
      const a0=rad(i*15-90)+.03,a1=rad((i+1)*15-90)-.03;
      g.strokeStyle=scan.cob.has(i)?cor:'rgba(255,255,255,.25)';g.beginPath();g.arc(cx,cy,R,a0,a1);g.stroke();
    }
    g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.sin(rad(az))*(R-6)*0+Math.cos(rad(az-90))*(R-6),cy+Math.sin(rad(az-90))*(R-6));g.stroke();
    const p=Math.round(scan.cob.size/24*100);
    g.fillStyle='#fff';g.textAlign='center';g.fillText(p+'%',cx,cy+4);g.textAlign='start';
    dica=scan.st==='pausado'?'Captura pausada.':p>=95?'Cobertura completa. Toque em Finalizar.':'Gire devagar no próprio eixo · cobertura '+p+'% · '+objetos.length+' objeto(s)';
  }else if(scan.st==='ativo'&&scan.t===0&&performance.now()-(scan.ini||(scan.ini=performance.now()))>3500){dica='Não recebo os sensores de movimento. Só dá para marcar objetos sem direção.'}
  $('scanDica').textContent=dica;
  requestAnimationFrame(ciclo);
}
// toque na câmera = marcar objeto manualmente (útil se a detecção automática não estiver disponível)
$('scanHud').addEventListener('click',e=>{
  if(scan.st!=='ativo'||!scan.ori)return;
  const v=$('scanVid'),w=innerWidth,h=innerHeight,vw=v.videoWidth,vh=v.videoHeight;if(!vw)return;
  const k=Math.max(w/vw,h/vh),ox=(w-vw*k)/2,oy=(h-vh*k)/2;
  scan.tap={u:((e.clientX-ox)/k/vw-.5)*2,v:(.5-(e.clientY-oy)/k/vh)*2,vw,vh,ori:{...scan.ori}};
  $('scanNome').hidden=false;$('scanNomeIn').value='';$('scanNomeIn').focus();
});
$('scanNome').onsubmit=e=>{
  e.preventDefault();const nome=$('scanNomeIn').value.trim(),t=scan.tap;$('scanNome').hidden=true;
  if(!nome||!t)return;
  if(scan.az0==null)scan.az0=azimute(eixos(rad(t.ori.a),rad(t.ori.b),rad(t.ori.g)).f);
  addObjeto({cls:'manual',nome,dir:raio(t.ori,t.u,t.v,t.vw,t.vh),dist:null,conf:1});
  const ult2=objetos[objetos.length-1];if(ult2)ult2.manual=true;
};
// ---------- descrição em linguagem natural ----------
function posicao(o){
  const az=azimute(o.dir),rel=((az-(scan.az0==null?0:scan.az0)+540)%360)-180,el=elevacao(o.dir);
  let dirTxt=Math.abs(rel)<12?'à frente':Math.abs(rel)>150?'atrás':Math.abs(rel)+'° à '+(rel>0?'direita':'esquerda');
  if(el>25)dirTxt+=', acima';else if(el<-25)dirTxt+=', abaixo';
  const dist=o.dist?'a cerca de '+o.dist.toFixed(1).replace('.',',')+' m':'a distância é desconhecida';
  return dist+', '+dirTxt+' da direção inicial';
}
function resumoObjetos(){
  if(!objetos.length)return 'Ainda não há objetos registrados, senhor. Diga "iniciar escaneamento".';
  const c={};objetos.forEach(o=>{const n=rotulo(o);c[n]=(c[n]||0)+1});
  return 'Registrei: '+Object.entries(c).map(([n,q])=>q>1?q+' '+n+'(s)':n).join(', ')+'. São estimativas, senhor.';
}
function procurar(n){
  if(!objetos.length)return null;
  const m=n.match(/(?:onde (?:esta|estao|fica|ficam)|cade|encontre|ache|procure)\s+(?:o|a|os|as|um|uma|meu|minha)?\s*(.+?)[?.!]*$/);
  if(!m)return null;const q=m[1].trim();
  const alvo=objetos.filter(o=>{const p=normal(rotulo(o)),en=o.cls;return p.includes(q)||q.includes(p)||(CLS_PT[en]&&normal(CLS_PT[en])===q)});
  if(!alvo.length)return null;
  vSel=objetos.indexOf(alvo[0]);
  const o=alvo[0],extra=alvo.length>1?' Há mais '+(alvo.length-1)+' parecido(s) no mapa.':'';
  setTimeout(abrirMapa,400);
  return 'Vi '+(CLS_PT[o.cls]?'o(a) ':'')+rotulo(o)+' '+posicao(o)+' (estimativa), senhor.'+extra+' Vou destacá-lo no mapa.';
}
// ---------- mapa holográfico 3D (canvas próprio, sem bibliotecas) ----------
function projeta(p,w,h){
  const cy=Math.cos(vYaw),sy=Math.sin(vYaw),cp=Math.cos(vPitch),sp=Math.sin(vPitch);
  const x1=p[0]*cy-p[1]*sy,y1=p[0]*sy+p[1]*cy,dep=vDist+y1*cp-p[2]*sp,up=y1*sp+p[2]*cp;
  const F=Math.min(w,h)*.95,e=Math.max(.2,dep);
  return[w/2+x1*F/e,h*.46-up*F/e,dep];
}
function caixa(o){
  const d=DIM[o.cls]||{h:.3,w:.3,d:.3},dist=o.dist||2.5,pos=o.dir.map(v=>v*dist);
  const hn=Math.hypot(o.dir[0],o.dir[1])||1,n=[o.dir[0]/hn,o.dir[1]/hn],t=[n[1],-n[0]];
  const C=[];
  for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])
    C.push([pos[0]+t[0]*a*d.w/2+n[0]*b*d.d/2,pos[1]+t[1]*a*d.w/2+n[1]*b*d.d/2,pos[2]+c*d.h/2]);
  return{C,pos};
}
const ARESTAS=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
const FACES=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
function desenhaMapa(ms){
  if(!vAberto)return;
  const cv=$('holoCv'),w=innerWidth,h=innerHeight;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const g=cv.getContext('2d');g.clearRect(0,0,w,h);
  const cor=getComputedStyle(document.body).getPropertyValue('--accent').trim()||'#35c8ff';
  const pisoZ=-1.3,P=ultron?PU:PB;
  g.lineWidth=1;g.strokeStyle='rgba('+P.ring+',.16)';g.beginPath();
  for(let i=-6;i<=6;i++){
    let a=projeta([i,-6,pisoZ],w,h),b=projeta([i,6,pisoZ],w,h);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);
    a=projeta([-6,i,pisoZ],w,h);b=projeta([6,i,pisoZ],w,h);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);
  }
  g.stroke();
  for(let rr=1;rr<=5;rr++){
    g.strokeStyle='rgba('+P.ring+','+(rr%2?.22:.14)+')';g.beginPath();
    for(let j=0;j<=64;j++){const t=j/64*6.2832,p=projeta([Math.sin(t)*rr,Math.cos(t)*rr,pisoZ],w,h);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}
    g.stroke();
    const l=projeta([0,rr,pisoZ],w,h);g.fillStyle='rgba('+P.ring+',.6)';g.font='10px ui-monospace,monospace';g.fillText(rr+' m',l[0]+4,l[1]-2);
  }
  // setores já varridos pela câmera (dado real do scan)
  g.strokeStyle=cor;g.lineWidth=3;
  scan.cob.forEach(i=>{g.beginPath();for(let j=0;j<=6;j++){const t=rad((i+j/6)*15),p=projeta([Math.sin(t)*5.4,Math.cos(t)*5.4,pisoZ],w,h);j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.stroke()});
  // lista de objetos ordenada por profundidade
  const itens=objetos.map((o,i)=>({o,i,...caixa(o)}));
  itens.forEach(it=>it.dep=projeta(it.pos,w,h)[2]);
  itens.sort((a,b)=>b.dep-a.dep);
  g.lineJoin='round';
  for(const it of itens){
    const sel=it.i===vSel,pts=it.C.map(c=>projeta(c,w,h)),tr=it.o.dist?[]:[5,4];
    g.setLineDash(tr);
    if(vModo==='solido'){
      const fs=FACES.map(f=>({f,d:f.reduce((s,k)=>s+pts[k][2],0)/4})).sort((a,b)=>b.d-a.d);
      fs.forEach(({f},idx)=>{g.fillStyle='rgba('+P.ring+','+(sel?.7:.32+.05*((idx+1)%3))+')';g.beginPath();f.forEach((k,q)=>q?g.lineTo(pts[k][0],pts[k][1]):g.moveTo(pts[k][0],pts[k][1]));g.closePath();g.fill()});
    }
    g.strokeStyle=sel?'#fff':vModo==='wire'?'rgba('+P.g[1]+',.85)':cor;g.lineWidth=sel?2.2:1.2;
    if(vModo==='holo'){g.shadowColor=cor;g.shadowBlur=sel?14:7}
    g.beginPath();ARESTAS.forEach(([a,b])=>{g.moveTo(pts[a][0],pts[a][1]);g.lineTo(pts[b][0],pts[b][1])});g.stroke();
    g.shadowBlur=0;g.setLineDash([]);
    if(vModo==='holo'){g.fillStyle='rgba('+P.ring+','+(sel?.28:.08)+')';g.beginPath();[FACES[1],FACES[0]].forEach(f=>{f.forEach((k,q)=>q?g.lineTo(pts[k][0],pts[k][1]):g.moveTo(pts[k][0],pts[k][1]));g.closePath()});g.fill()}
    const base=projeta([it.pos[0],it.pos[1],pisoZ],w,h),topo=pts[4];
    g.strokeStyle='rgba('+P.ring+',.25)';g.beginPath();g.moveTo(base[0],base[1]);g.lineTo(topo[0],topo[1]);g.stroke();
    g.fillStyle=sel?'#fff':'rgba('+P.g[1]+',.95)';g.font=(sel?'bold 13px':'11px')+' ui-monospace,monospace';g.textAlign='center';
    g.fillText(rotulo(it.o)+(it.o.dist?'':' ?'),topo[0],topo[1]-8);g.textAlign='start';
    it.sx=topo[0];it.sy=topo[1];
  }
  mapaPontos=itens;
  // o J.A.R.V.I.S. no centro: esfera holográfica com partículas em órbita
  const c0=projeta([0,0,0],w,h),R=Math.min(w,h)*.05;
  const gr=g.createRadialGradient(c0[0],c0[1],0,c0[0],c0[1],R*2.2);gr.addColorStop(0,'rgba('+P.g[0]+',.95)');gr.addColorStop(.3,'rgba('+P.g[2]+',.45)');gr.addColorStop(1,'rgba('+P.g[3]+',0)');
  g.fillStyle=gr;g.fillRect(c0[0]-R*2.2,c0[1]-R*2.2,R*4.4,R*4.4);
  g.fillStyle='rgba('+P.g[0]+',.9)';
  for(let i=0;i<14;i++){const a=ms*.0008+i*.45,q=R*(1.3+.4*Math.sin(i*2+ms*.001));g.fillRect(c0[0]+Math.cos(a)*q,c0[1]+Math.sin(a)*q*.45,2,2)}
  requestAnimationFrame(desenhaMapa);
}
let mapaPontos=[];
function infoSelecao(){
  const o=objetos[vSel];
  $('holoInfo').textContent=o?rotulo(o)+' · visto '+o.n+'x · '+posicao(o)+' (estimativa)'+(o.dist?'':'; posição desenhada a 2,5 m só para visualização'):'';
}
function abrirMapa(){
  if(!objetos.length&&!carregarScan()){scanAlvo=0;add('Ainda não há nada para mostrar, senhor. Diga "iniciar escaneamento".','bot');return}
  $('cfg').classList.add('out');vAberto=true;exibe('holo',true);scanAlvo=1;infoSelecao();
  [...$('holoModo').children].forEach(b=>b.classList.toggle('on',b.dataset.m===vModo));
  requestAnimationFrame(desenhaMapa);
}
function fecharMapa(){vAberto=false;exibe('holo',false);scanAlvo=0}
$('hFechar').onclick=fecharMapa;
$('holoModo').onclick=e=>{const b=e.target.closest('button');if(!b)return;vModo=b.dataset.m;[...$('holoModo').children].forEach(x2=>x2.classList.toggle('on',x2===b))};
$('hLimpar').onclick=()=>{objetos=[];scan.cob=new Set();scan.az0=null;vSel=-1;infoSelecao();add('Reconstrução limpa, senhor.','bot')};
$('hSalvar').onclick=()=>{
  try{localStorage.setItem('scanmapa',JSON.stringify({objetos,az0:scan.az0,cob:[...scan.cob],t:Date.now()}));add('Mapa salvo neste aparelho, senhor. Você pode excluí-lo em ⚙ → Dados do scan.','bot')}
  catch(e){add('Receio não ter conseguido salvar o mapa, senhor.','bot')}
};
function carregarScan(){
  try{const d=JSON.parse(localStorage.getItem('scanmapa')||'null');if(!d||!d.objetos)return false;objetos=d.objetos;scan.az0=d.az0;scan.cob=new Set(d.cob||[]);return true}catch(e){return false}
}
function excluirScan(){objetos=[];scan.cob=new Set();scan.az0=null;vSel=-1;try{localStorage.removeItem('scanmapa')}catch(e){}add('Dados do scan excluídos deste aparelho, senhor.','bot')}
// gestos no mapa: arrastar gira, pinça aproxima, toque seleciona
{const pt=new Map();let d0=0,moveu=false;const cv=$('holoCv');
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}pt.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});moveu=false;if(pt.size===2){const[a,b]=[...pt.values()];d0=Math.hypot(a.x-b.x,a.y-b.y)}});
cv.addEventListener('pointermove',e=>{const q=pt.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;
  if(Math.hypot(q.x-q.x0,q.y-q.y0)>8)moveu=true;
  if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d0)vDist=Math.min(16,Math.max(2.5,vDist*d0/d));d0=d;return}
  if(moveu){vYaw+=dx*.008;vPitch=Math.min(1.5,Math.max(.05,vPitch+dy*.006))}});
cv.addEventListener('pointerup',e=>{const q=pt.get(e.pointerId);pt.delete(e.pointerId);if(!q||moveu||pt.size)return;
  let melhor=-1,dm=44;for(const it of mapaPontos){const d=Math.hypot(it.sx-e.clientX,it.sy-e.clientY);if(d<dm){dm=d;melhor=it.i}}
  vSel=melhor;infoSelecao()});
cv.addEventListener('pointercancel',e=>pt.delete(e.pointerId));}
// ---------- botões e configurações ----------
$('bScan').onclick=e=>{e.stopPropagation();iniciarScan()};
$('btnScan').onclick=()=>iniciarScan();
$('btnMapa').onclick=()=>abrirMapa();
$('btnLimpaScan').onclick=()=>excluirScan();
$('fov').oninput=()=>{cfg.fov=+$('fov').value;aplicar(false)};

// sincroniza os botões da configuração que acabaram de ser criados
aplicar(false);
