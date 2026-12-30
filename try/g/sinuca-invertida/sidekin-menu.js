/*SK-IDADE-INICIO*/
/* Seleção de faixa etária desenhada no estilo do jogo. Só mostra as opções e devolve o toque ao
   código nativo (Audience.java), que decide e aplica as proteções. Não grava nem envia a resposta. */
(() => {
  'use strict';
  if (window!==top || window.SidekinAge) return;
  const bridge=window.SidekinAndroid, T={"veu": "#020807c9", "peso": 700, "pesoTexto": 700, "tituloPeso": "700", "tituloTam": "23px", "tituloSombra": "none", "vao": "10px", "desce": "1px", "foco": "#f0c878", "fonte": "Barlow,Arial,sans-serif", "titulo": "Mont,sans-serif", "texto": "#f6efdf", "tituloCor": "#fff", "suave": "#b9c9c1", "marca": "#d9b56a", "painel": "linear-gradient(170deg,#0f2b25,#071411)", "borda": "1px solid #c79a4a", "raio": "16px", "sombra": "0 24px 70px #000000c0", "botao": "linear-gradient(180deg,#1a4037,#112c26)", "botaoTexto": "#f6efdf", "botaoBorda": "1px solid #6f8f7f", "botaoRaio": "11px", "botaoSombra": "none"};
  const L={pt:{t:'Qual é a sua faixa etária?',s:'Serve só para ajustar os anúncios e as compras. A resposta não fica salva.',
      o:['Até 12 anos','13 a 17 anos','18 anos ou mais','Prefiro não informar']},
    en:{t:'What is your age group?',s:'Only used to adjust ads and purchases. Your answer is not saved.',
      o:['12 or younger','13 to 17','18 or older','Prefer not to say']},
    es:{t:'¿Cuál es tu rango de edad?',s:'Solo sirve para ajustar los anuncios y las compras. La respuesta no se guarda.',
      o:['Hasta 12 años','13 a 17 años','18 años o más','Prefiero no decirlo']}};
  const lingua=()=>{const c=window.SidekinIdioma?.codigo||(navigator.language||'en').slice(0,2).toLowerCase();return L[c]?c:'en'};
  const host=document.createElement('aside'), root=host.attachShadow({mode:'open'});
  host.id='sidekin-age';
  host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483630!important;display:none!important';
  root.innerHTML=`<style>
  *{box-sizing:border-box;margin:0}
  #v{position:absolute;inset:0;display:grid;place-items:center;padding:max(16px,env(safe-area-inset-top)) 18px max(16px,env(safe-area-inset-bottom));background:${T.veu};-webkit-tap-highlight-color:transparent;touch-action:pan-y;overscroll-behavior:contain;font:${T.peso} 17px/1.25 ${T.fonte};color:${T.texto}}
  section{width:min(100%,372px);max-height:100%;overflow:auto;background:${T.painel};border:${T.borda};border-radius:${T.raio};box-shadow:${T.sombra};padding:24px 20px 22px;animation:sobe .26s cubic-bezier(.2,.9,.3,1.15)}
  .m{display:flex;align-items:center;justify-content:center;gap:10px;color:${T.marca};font-size:11px;letter-spacing:.24em;padding-left:.24em;margin-bottom:12px}
  .m::before,.m::after{content:'';width:26px;height:1px;background:currentColor;opacity:.55}
  h2{font:${T.tituloPeso} ${T.tituloTam}/1.12 ${T.titulo};text-align:center;text-wrap:balance;color:${T.tituloCor};text-shadow:${T.tituloSombra}}
  p{text-align:center;font-size:14px;line-height:1.4;text-wrap:balance;color:${T.suave};margin:10px 0 18px;font-weight:${T.pesoTexto}}
  .o{display:grid;gap:${T.vao}}
  button{all:unset;box-sizing:border-box;width:100%;min-height:54px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px 14px;cursor:pointer;touch-action:manipulation;color:${T.botaoTexto};background:${T.botao};border:${T.botaoBorda};border-radius:${T.botaoRaio};box-shadow:${T.botaoSombra};transition:transform .08s,filter .12s}
  button:active{transform:translateY(${T.desce});filter:brightness(1.12)}
  button:focus-visible{outline:3px solid ${T.foco};outline-offset:2px}
  @keyframes sobe{from{opacity:0;transform:translateY(18px) scale(.97)}}
  @media(orientation:landscape) and (max-height:520px){section{width:min(100%,560px);padding:16px 20px}.o{grid-template-columns:1fr 1fr}h2{font-size:22px}p{margin:6px 0 12px}.m{margin-bottom:8px}button{min-height:48px}}
  @media(prefers-reduced-motion:reduce){section{animation:none}}
  </style><div id="v"><section role="dialog" aria-modal="true" aria-labelledby="h" aria-describedby="d">
  <div class="m" aria-hidden="true">SIDEKIN LABS</div><h2 id="h" tabindex="-1" style="outline:none"></h2><p id="d"></p><div class="o"></div></section></div>`;
  let shown=false;
  const answer=i=>{ if(!shown)return; shown=false; host.style.setProperty('display','none','important'); bridge?.age(i); };
  L.en.o.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.onclick=()=>answer(i);root.querySelector('.o').append(b)});
  function escrever(){
    const c=lingua(), t=L[c];
    host.lang=c; root.getElementById('h').textContent=t.t; root.getElementById('d').textContent=t.s;
    root.querySelectorAll('.o button').forEach((b,i)=>{b.textContent=t.o[i]});
  }
  escrever(); window.addEventListener('sidekin:idioma',escrever);
  // O jogo por trás não recebe toques nem teclas enquanto a tela estiver aberta.
  for (const n of ['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','mousedown','mouseup','mousemove','click','dblclick','contextmenu','wheel','keydown','keyup'])
    host.addEventListener(n,e=>e.stopPropagation());
  window.SidekinAge=Object.freeze({
    open(){
      if(!bridge||typeof bridge.age!=='function'||!document.documentElement) return false;
      if(!host.isConnected) document.documentElement.appendChild(host);
      host.style.setProperty('display','block','important');
      if(!shown){shown=true;root.getElementById('h').focus({preventScroll:true})}
      return true;
    },
    // Voltar sem escolher vale como "Prefiro não informar": a proteção máxima.
    close(){ if(!shown) return false; answer(3); return true; },
    hide(){ shown=false; host.style.setProperty('display','none','important'); }
  });
})();
/*SK-IDADE-FIM*/
(() => {
  'use strict';
  if (window!==top || window.SidekinGame) return;
  const bridge=window.SidekinAndroid, demo=!bridge||!!bridge.demo();
  let home=false, open=false, mounted=false, brandDone=false, enabled=false;
  let info={removed:false,price:'',ready:false,privacy:false,message:'',pending:false,showing:false};
  const panel=document.createElement('aside'), root=panel.attachShadow({mode:'open'});
  panel.id='sidekin-access';
  panel.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483610!important;pointer-events:none!important';
  root.innerHTML=`<style>
  *{box-sizing:border-box;font:inherit} [hidden]{display:none!important}
  .sk{font:500 15px/1.38 system-ui,sans-serif;color:#f9fbff;-webkit-tap-highlight-color:transparent}
  button{color:inherit;background:#263451;border:1px solid #52668a;border-radius:14px;padding:12px 14px;min-height:44px;pointer-events:auto;cursor:pointer;font-weight:750;touch-action:manipulation}
  button:active{transform:scale(.97)}button:focus-visible{outline:3px solid #f5c566}button:disabled{opacity:.58;cursor:default}
  #pills{position:absolute;top:max(10px,env(safe-area-inset-top));left:50%;translate:-50% 0;display:flex;gap:7px;white-space:nowrap;} #launch,#more{font-size:12px;font-weight:800;min-height:35px;border-radius:40px;padding:6px 13px;box-shadow:0 3px 10px #07162b47;color:#fff3cd;background:#10223ce8;border:1px solid #ffdf96aa}
  #veil{position:absolute;inset:0;background:#050d1dcc;display:grid;place-items:center;pointer-events:auto;padding:14px;overscroll-behavior:contain;touch-action:pan-y}
  section{background:linear-gradient(146deg,#1f3152,#0b1527 85%);width:min(100%,370px);max-height:100%;min-height:0;border:1px solid #9fcfff4a;box-shadow:0 16px 80px #020716aa;overflow:auto;overscroll-behavior:contain;border-radius:24px;padding:20px 21px}
  header{display:flex;align-items:center;justify-content:space-between;color:#89e6cb;font-weight:800;letter-spacing:2px;font-size:11px} #close{background:none;border:none;font-size:26px;line-height:1;padding:4px;min-width:40px}
  h2{font-weight:800;font-size:24px;line-height:1.1;margin:7px 0 11px}
  p{color:#dbe6f7;margin:8px 0 15px}small{display:block;color:#b0c6e1;font-size:12px;margin-top:11px}
  #buy,#restore,#privacy,#sk-policy{width:100%;margin:4px 0} #buy{background:#ffe2a4;color:#1c1925;border-color:#ffe7b1}
  #note{color:#90e5d3;font-size:13px;margin:10px 0 0} #notice{color:#ffdf99;font-weight:700;font-size:13px}
  @media(max-height:445px){section{padding:10px 16px;width:min(100%,540px)}h2{margin:0;font-size:21px}p,small{margin:7px 0}button{min-height:38px;padding:8px}#buy,#restore{width:49%;font-size:13px} #launch,#more{font-size:11px;min-height:31px;padding:5px 10px}}
  </style><div class="sk">
  <div id="pills"><button id="more" hidden></button><button id="launch" hidden>Sem anúncios</button></div>
  <div id="veil" hidden><section role="dialog" aria-modal="true" aria-labelledby="title">
  <header>SIDEKIN LABS<button id="close" aria-label="Voltar ao jogo">×</button></header>
  <h2 id="title">Jogue sem anúncios</h2>
  <p id="desc"></p><p id="notice" hidden>Versão de teste • Compras desativadas. Apenas anúncios de demonstração.</p>
  <button id="buy" disabled>Remover anúncios</button>
  <button id="restore">Restaurar compra</button>
  <button id="privacy" hidden>Opções de privacidade</button>
  <button id="sk-policy">Política de privacidade</button>
  <div id="note" role="status" aria-live="polite"></div>
  <small>O Google Play processa as compras. O AdMob pode usar identificadores, dados de uso, diagnósticos e localização aproximada para anúncios e medição. Contato · hello@sidekinpets.com</small>
  </section></div></div>`;
  const el=id=>root.getElementById(id);
  // Os textos ficam em português no código e são traduzidos ao escrever (sidekin-idioma.js).
  const L=text=>window.SidekinIdioma?window.SidekinIdioma.t(text):text;
  const fixos=[...root.querySelectorAll('#notice,#restore,#privacy,#sk-policy,small')].map(e=>[e,e.textContent]);
  function render(){
    for(const [e,text] of fixos)e.textContent=L(text);
    el('close').setAttribute('aria-label',L('Voltar ao jogo'));
    const active=mounted&&brandDone&&home&&!document.hidden;
    if(!active) open=false;
    el('launch').hidden=!active||open||info.showing;
    el('more').hidden=el('launch').hidden||!window.SidekinPromo;
    el('more').textContent={pt:'Mais jogos',es:'Más juegos'}[window.SidekinIdioma?window.SidekinIdioma.codigo:(navigator.language||'en').slice(0,2)]||'More games';
    el('launch').textContent=L(info.removed?'Sem anúncios ✓':'Sem anúncios');
    el('veil').hidden=!open;
    el('notice').hidden=!demo;
    el('buy').hidden=!!info.removed;
    el('buy').disabled=demo||!info.ready||info.pending||info.showing;
    el('buy').textContent=L(info.pending?'Compra pendente':info.price&&!demo?'Remover • '+info.price:'Remover anúncios');
    el('title').textContent=L(info.removed?'Anúncios removidos':'Jogue sem anúncios');
    el('desc').textContent=L(info.removed?'A compra está ativa neste jogo. Você pode restaurá-la em outro aparelho com a mesma conta do Google Play.':'Este jogo é grátis. Uma compra única remove os anúncios deste jogo para sempre. Sem assinatura. Para restaurar, use a mesma conta do Google Play.');
    el('restore').disabled=demo||info.showing;
    el('privacy').hidden=!info.privacy;el('privacy').disabled=info.showing;
    el('note').textContent=demo?'':L(info.message||(!info.ready&&!info.removed&&!info.pending?'Loja indisponível no momento. Você pode continuar jogando.':''));
    if (enabled!==active) { enabled=active;bridge?.menu(active); }
  }
  function close(){if(window.SidekinPromo?.closeGames?.())return true;if(window.SidekinAge?.close())return true;if(!open)return false;open=false;render();el('launch').focus({preventScroll:true});return true}
  el('launch').onclick=()=>{info.message='';open=true;render();el('close').focus({preventScroll:true});bridge?.status()};
  el('more').onclick=()=>window.SidekinPromo&&window.SidekinPromo.moreGames();
  el('close').onclick=close;
  el('veil').onclick=e=>{if(e.target===el('veil'))close()};
  el('buy').onclick=()=>{if(!el('buy').disabled&&!demo)bridge?.buy()};
  el('restore').onclick=()=>{if(!demo)bridge?.restore()};
  el('sk-policy').onclick=()=>bridge?.policy();
  el('privacy').onclick=()=>bridge?.privacy();
  for (const name of ['pointerdown','pointerup','pointermove','touchstart','touchmove','touchend','mousedown','mouseup','mousemove','click','dblclick','contextmenu','wheel','keydown','keyup']) panel.addEventListener(name,e=>{if(e.key==='Escape')close();e.stopPropagation()});
  window.SidekinGame=Object.freeze({
    breakPoint(name){if(brandDone&&!open&&!document.hidden&&!info.showing&&name==='result')bridge?.result()},
    menu(value){home=!!value;render()},
    update(state){info={...info,...state};render()},
    close
  });
  function mount(){
    document.documentElement.appendChild(panel);mounted=true;
    brandDone=!document.querySelector('[data-sidekin-splash]');render();bridge?.status()
  }
  window.addEventListener('sidekin:done',()=>{brandDone=true;render()});
  document.addEventListener('visibilitychange',render);
  window.addEventListener('pageshow',render);
  window.addEventListener('sidekin:idioma',render);
  window.addEventListener('pagehide',()=>{enabled=false;bridge?.menu(false)});
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
