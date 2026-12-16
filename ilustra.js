/* ==========================================================================
   J.A.R.V.I.S. · ANIMAÇÕES ILUSTRATIVAS  (ilustra.js)
   Arquivo separado, carregado pelo index.html. Se ele não existir, o app funciona igual.
   Você pede "mostre como funciona o ciclo da água" e a IA desenha uma ilustração animada
   (SVG/HTML com CSS, sem JavaScript) que aparece no chat dentro de uma moldura isolada.
   Precisa do worker.js atualizado (modo 'ilustracao').
   ========================================================================== */
(()=>{const st=document.createElement('style');st.textContent=`
.ilus{display:flex;flex-direction:column;gap:8px;width:100%}
.ilus iframe{width:100%;height:270px;border:1px solid var(--accent);border-radius:12px;background:#020b18}
.ilus .acoes{display:flex;gap:8px}
body.ilusfull .ilus.cheia{position:fixed;inset:0;z-index:44;background:var(--bg);padding:12px;border-radius:0;max-width:none}
body.ilusfull .ilus.cheia iframe{flex:1;height:auto}
`;document.head.appendChild(st)})();
[...document.querySelectorAll('#cfg .lin')].find(l=>l.textContent.includes('Mostrar FPS')).insertAdjacentHTML('beforebegin',
 '<div class="lin"><span>Animações ilustrativas</span><div class="seg" data-k="ilus"><button type="button" data-v="1">Ligadas</button><button type="button" data-v="0">Desligadas</button></div></div>');
if(cfg.ilus===undefined)cfg.ilus=1;
aplicar(false);

// A moldura roda sem JavaScript, sem rede e isolada do app (sandbox + CSP).
function moldura(codigo){
  const limpo=codigo.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi,'');
  const base='<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#020b18;color:#dff5ff;font-family:system-ui,sans-serif}body{display:flex;align-items:center;justify-content:center}svg{max-width:100%;max-height:100%}</style></head><body>';
  return /<html[\s>]/i.test(limpo)?limpo.replace(/<head[^>]*>/i,m=>m+'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:">'):base+limpo+'</body></html>';
}
function mostraIlustracao(codigo,titulo){
  const doc=moldura(codigo),box=h('div','msg bot ilus'),f=document.createElement('iframe');
  f.setAttribute('sandbox','');f.setAttribute('referrerpolicy','no-referrer');f.srcdoc=doc;f.title=titulo;
  const ac=h('div','acoes'),full=h('button',null,'Tela cheia'),bx=h('a','abrir','Baixar .html');
  full.type='button';full.onclick=()=>{box.classList.toggle('cheia');document.body.classList.toggle('ilusfull',box.classList.contains('cheia'));full.textContent=box.classList.contains('cheia')?'Fechar':'Tela cheia'};
  bx.href=URL.createObjectURL(new Blob([doc],{type:'text/html;charset=utf-8'}));bx.download=(typeof slug==='function'?slug(titulo):'ilustracao')+'.html';
  ac.append(full,bx);box.append(f,ac);$('log').appendChild(box);$('log').scrollTop=1e9;
}
async function pedirIlustracao(t){
  try{
    const r=await fetch(WK,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({historico:[{role:'user',parts:[{text:t}]}],modo:'ilustracao',provedor:cfg.ia})});
    const d=await r.json();if(!r.ok||!d.texto)throw new Error(d.erro||r.status);
    const c=d.texto.replace(/^\s*```[a-z]*\n?/i,'').replace(/```\s*$/,'').trim();
    if(!/<svg|<div|<body|<html/i.test(c))throw new Error('resposta sem ilustração');
    mostraIlustracao(c,t.slice(0,40));
    return 'Aqui está, senhor.';
  }catch(e){return 'Receio não ter conseguido criar a ilustração, senhor. Código: '+e.message+'.'}
}
// o index chama esta função; devolve null se o pedido não for de ilustração
function ilustraComando(n,t){
  if(!cfg.ilus)return null;
  if(!/\b(mostre|mostra|ilustre|ilustra|anime|animacao|animar|desenhe|desenha|diagrama|visualize|visualmente|simule|simulacao)\b/.test(n))return null;
  if(/\b(pdf|csv|ics|html|arquivo)\b/.test(n)||(typeof procurar==='function'&&/(mapa|ambiente|objeto)/.test(n)))return null;
  if(n.split(/\s+/).length<4)return null;
  return pedirIlustracao(t);
}
