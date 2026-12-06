/* Detonados CRIACOM · metodologia BGRE: componentes interativos (hub e metodologia/index.html)
   - Figura A (ciclo), Figura B (demonstração em três modos), Figura C (arquitetura × trajetória), Figura D (ritmos)
   - links metodológicos com ?lang=en (mecanismo próprio; não usa psgHref)
   - na página metodologia/, também a troca de idioma, o sumário e a trilha das fases
   Privacidade: nada sai desta página. Sem rede, sem cookies, sem armazenamento. O registro de exemplo vive só na memória. */
(function(){
'use strict';
var doc = document, raiz = doc.documentElement;
var $ = function(s, r){ return (r || doc).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
var reduz = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var pagina = doc.body.classList.contains('bgrem-page');
var lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'pt';
var T = function(o){ return o == null ? '' : (typeof o === 'string' ? o : (o[lang] || o.pt)); };
raiz.classList.add('bgrem-js');

/* ------------------------------------------------------------ links metodológicos */
function linkMetodo(v){
  try {
    var u = new URL(v, location.href);
    if(lang === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
    return u.href;
  } catch(e){ return v; }
}
function atualizaLinks(){ $$('[data-metodo-link]').forEach(function(a){ a.href = linkMetodo(a.getAttribute('data-metodo-link')); }); }

/* ------------------------------------------------------------ Figura A · ciclo */
var NOS = {
  fontes:{pt:'FAQs, mapas e guias escritos por jogadores. Cada fonte entra com crédito ao autor (inclusive pseudônimo), versão, seção e data de consulta.', en:'FAQs, maps and guides written by players. Each source is credited to its author (pseudonyms included), with version, section and access date.'},
  jogo:{pt:'O videogame comercial, com edição, plataforma e versão identificadas. É o ambiente que programa as contingências.', en:'The commercial video game, with edition, platform and version identified. It is the environment that programs the contingencies.'},
  ia:{pt:'A IA ajuda a extrair, organizar e comparar a documentação. Ela processa as fontes: não é fonte de fatos sobre o jogo nem valida resultados.', en:'AI helps extract, organize and compare the documentation. It processes the sources: it is not a source of facts about the game, nor does it validate results.'},
  corpus:{pt:'Corpus preliminar de contingências (A–R–C, dependências, ritmos) e o detonado navegável construído a partir dele, com fontes e versão.', en:'Preliminary contingency corpus (A–R–C, dependencies, rhythms) and the navigable walkthrough built from it, sourced and versioned.'},
  guia:{pt:'O detonado interativo: mapas, rotas, checklists, alertas e laboratório. Sua versão de referência é preservada antes da coleta.', en:'The interactive walkthrough: maps, routes, checklists, alerts and lab. Its reference version is preserved before data collection.'},
  jogar:{pt:'A campanha real: o jogador percorre o jogo, com ou sem o guia, e registra escolhas, resultados e consultas ao guia.', en:'The actual playthrough: the player explores the game, with or without the guide, and records choices, outcomes and guide use.'},
  auditoria:{pt:'Revisão humana: os registros são confrontados com as previsões do guia; divergências são investigadas e as correções, justificadas e versionadas.', en:'Human review: records are compared with the guide\'s predictions; discrepancies are investigated and corrections are justified and versioned.'},
  versionado:{pt:'Corpus versionado: cada release preserva o histórico das anteriores e mantém os identificadores.', en:'Versioned corpus: each release preserves the history of earlier ones and keeps identifiers stable.'},
  acervo:{pt:'Etapa futura: com autorização, registros revisados formarão um acervo colaborativo. A submissão ainda não está aberta.', en:'Future stage: with authorization, reviewed records will form a collaborative repository. Submissions are not open yet.'},
  laco:{pt:'A auditoria volta ao corpus e ao guia. A versão seguinte melhora, sem reescrever o que o jogador consultou na versão anterior.', en:'Auditing feeds back into the corpus and the guide. The next version improves, without rewriting what the player consulted in the previous one.'}
};
var ciclos = [];
$$('[data-ciclo]').forEach(function(fig){
  var info = $('[data-ciclo-info]', fig), btn = $('[data-percorrer]', fig);
  var ordem = (fig.getAttribute('data-ordem') || 'fontes jogo ia corpus jogar auditoria laco corpus acervo').split(' ');
  var c = {fig:fig, info:info, btn:btn, ordem:ordem, i:-1, timer:0, atual:null};
  function marca(no){
    c.atual = no;
    $$('[data-no]', fig).forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-no') === no); b.setAttribute('aria-pressed', String(b.getAttribute('data-no') === no)); });
    info.textContent = no ? T(NOS[no]) : '';
  }
  function rotulo(){ btn.textContent = c.timer ? (lang === 'en' ? '■ Stop' : '■ Parar') : (lang === 'en' ? '▶ Walk the cycle' : '▶ Percorrer o ciclo'); }
  function para(){ clearInterval(c.timer); c.timer = 0; rotulo(); }
  function passo(){ c.i = (c.i + 1) % c.ordem.length; marca(c.ordem[c.i]); if(c.i === c.ordem.length - 1 && c.timer) para(); }
  $$('[data-no]', fig).forEach(function(b){
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function(){ para(); c.i = c.ordem.indexOf(b.getAttribute('data-no')); marca(b.getAttribute('data-no')); });
  });
  if(btn) btn.addEventListener('click', function(){
    if(c.timer){ para(); return; }
    if(reduz){ passo(); return; }          // sem animação automática: cada clique avança uma etapa
    c.i = -1; passo(); c.timer = setInterval(passo, 1700); rotulo();
  });
  c.marca = marca; c.rotulo = rotulo;
  ciclos.push(c);
});

/* ------------------------------------------------------------ Figura B · demonstração */
var demo = $('#bgrem-demo');
var D = {
  res:{
    sem:{ant:{pt:'Barreira presente; machado indisponível', en:'Barrier present; axe unavailable'}, resp:{pt:'Tentar golpear a barreira sem o machado', en:'Try to strike the barrier without the axe'}, out:{pt:'Passagem permaneceu bloqueada', en:'Path remained blocked'},
         cena:{pt:'Sem o machado, o golpe não abre a barreira.', en:'Without the axe, the blow does not open the barrier.'},
         ler:{pt:'O registro descreve uma tentativa e o seu resultado. Ele mostra a relação programada (sem machado, a barreira fica), mas uma tentativa isolada não mostra função comportamental.', en:'The record describes one attempt and its outcome. It shows the programmed relation (no axe, the barrier stays), but a single attempt does not show a behavioral function.'}},
    com:{ant:{pt:'Barreira presente; machado disponível', en:'Barrier present; axe available'}, resp:{pt:'Golpear a barreira com o machado', en:'Strike the barrier with the axe'}, out:{pt:'Passagem liberada', en:'Path opened'},
         cena:{pt:'Com o machado, a passagem se abre.', en:'With the axe, the passage opens.'},
         ler:{pt:'A passagem liberada é a consequência programada. Para falar em reforço, seria preciso observar mudança no responder em situações semelhantes, ao longo da campanha.', en:'The opened passage is the programmed consequence. To speak of reinforcement, we would need to observe a change in responding in similar situations across the playthrough.'}},
    nao:{ant:{pt:'Barreira presente; interação não testada', en:'Barrier present; interaction not tested'}, resp:null, out:null,
         cena:{pt:'Nada foi testado: não há episódio a descrever.', en:'Nothing was tested: there is no episode to describe.'},
         ler:{pt:'“Não testado” não é o mesmo que “não ocorreu”. Resposta e resultado ficam nulos; não se preenchem por suposição.', en:'“Not tested” is not the same as “did not occur”. Response and outcome stay null; they are not filled in by guesswork.'}}
  },
  ass:{none:{pt:'Não consultei', en:'Did not consult'}, map:{pt:'Mapa', en:'Map'}, hint:{pt:'Pista', en:'Hint'}, solution:{pt:'Solução', en:'Solution'}, adaptive_ai:{pt:'IA adaptativa', en:'Adaptive AI'}, unknown:{pt:'Indeterminado', en:'Unknown'}},
  st:{not_reported:{pt:'não informada', en:'not reported'}, none_reported:{pt:'nenhuma, informada', en:'none, as reported'}, unknown:{pt:'indeterminada', en:'unknown'}, reported:{pt:'informada', en:'reported'}},
  inicio:{pt:'Estado inicial: a barreira está no caminho. O machado aparece no inventário.', en:'Initial state: the barrier is in the way. The axe shows in the inventory.'}
};
var R = {res:null, ass:[]};
function objRegistro(){
  if(!R.res) return null;
  var d = D.res[R.res], so = R.ass.filter(function(a){ return a !== 'none' && a !== 'unknown'; });
  var st = !R.ass.length ? 'not_reported' : (R.ass[0] === 'none' ? 'none_reported' : (R.ass[0] === 'unknown' ? 'unknown' : 'reported'));
  return {
    schema_version:'bgre-demo-1.0', is_demo:true, game_version_id:'DEMO-ARPG', guide_version:'demo-1.0',
    episode_id:'DEMO-EP-001', contingency_ids:['DEMO-UCT-001'], provenance:'illustrative_simulation',
    observation_status: R.res === 'nao' ? 'not_tested' : 'observed',
    antecedent:T(d.ant), response: d.resp ? T(d.resp) : null, actor: R.res === 'nao' ? null : 'player_controlled_avatar',
    outcome: d.out ? T(d.out) : null, duration_seconds:null, response_count:null,
    assistance:so, assistance_status:st, validation_status:'not_applicable_demo', evidence_ids:[], research_use:false
  };
}
function el(tag, cls, txt){ var e = doc.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; }
function renderDemo(){
  if(!demo) return;
  var svg = $('#bgrem-cena-svg', demo), leg = $('[data-bgrem-cena-leg]', demo), box = $('[data-bgrem-registro]', demo), ler = $('[data-bgrem-leitura]', demo);
  svg.setAttribute('data-estado', R.res || 'inicio');
  leg.textContent = R.res ? T(D.res[R.res].cena) : T(D.inicio);
  // ordem das assistências marcadas
  $$('input[name="bgrem-ass"]', demo).forEach(function(i){
    var k = R.ass.indexOf(i.value); i.checked = k > -1;
    i.nextElementSibling.setAttribute('data-ordem', k > -1 ? String(k + 1) : '');
  });
  $$('input[name="bgrem-res"]', demo).forEach(function(i){ i.checked = i.value === R.res; });
  var o = objRegistro();
  box.textContent = '';
  if(!o){
    box.appendChild(el('p', 'bgrem-vazio', lang === 'en' ? 'Choose what you did to see an example record.' : 'Escolha o que você fez para ver um registro de exemplo.'));
  } else {
    var L = lang === 'en' ? ['Situation','Action','Outcome','Assistance source','Resolution'] : ['Situação','Ação','Resultado','Fonte de assistência','Resolução'];
    var dl = el('dl', 'bgrem-reg-dl');
    var nulo = lang === 'en' ? 'null (not tested)' : 'nulo (não testado)';
    var assTxt = o.assistance_status === 'reported' ? R.ass.map(function(a){ return T(D.ass[a]); }).join(' → ') : T(D.st[o.assistance_status]);
    [[L[0], o.antecedent],[L[1], o.response],[L[2], o.outcome],[L[3], assTxt],[L[4], o.observation_status === 'not_tested' ? (lang === 'en' ? 'not tested' : 'não testado') : (lang === 'en' ? 'observed (fictitious example)' : 'observado (exemplo fictício)')]].forEach(function(p){
      dl.appendChild(el('dt', null, p[0])); var dd = el('dd', p[1] == null ? 'nulo' : null, p[1] == null ? nulo : p[1]); dl.appendChild(dd);
    });
    box.appendChild(dl);
    var pre = el('pre', 'bgrem-reg-json', JSON.stringify(o, null, 2)); pre.setAttribute('tabindex', '0');
    pre.setAttribute('aria-label', lang === 'en' ? 'Example record in JSON' : 'Registro de exemplo em JSON');
    box.appendChild(pre);
    if(o.assistance_status === 'not_reported') box.appendChild(el('p', 'bgrem-reg-nota', lang === 'en' ? 'No assistance was marked, so the list stays empty and the status is “not reported”: an empty list only means “no assistance” when that is stated.' : 'Nenhuma assistência foi marcada: a lista fica vazia e o status é “não informada”. Lista vazia só significa “sem assistência” quando isso é informado.'));
  }
  ler.textContent = R.res ? T(D.res[R.res].ler) : '';
  $$('[data-bgrem-json],[data-bgrem-copia]', demo).forEach(function(b){ b.disabled = !o; });
}
if(demo){
  // abas acessíveis (WAI-ARIA): só escondem os painéis depois que o script iniciou
  var tabs = $$('[role=tab]', demo), pans = tabs.map(function(t){ return doc.getElementById(t.getAttribute('aria-controls')); });
  function abre(i, foco){
    tabs.forEach(function(t, k){ var s = k === i; t.setAttribute('aria-selected', String(s)); t.tabIndex = s ? 0 : -1; pans[k].hidden = !s; });
    if(foco) tabs[i].focus();
    demo.setAttribute('data-aba', String(i));
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ abre(i); });
    t.addEventListener('keydown', function(e){
      var n = tabs.length, k = null;
      if(e.key === 'ArrowRight') k = (i + 1) % n; else if(e.key === 'ArrowLeft') k = (i - 1 + n) % n; else if(e.key === 'Home') k = 0; else if(e.key === 'End') k = n - 1;
      if(k !== null){ e.preventDefault(); abre(k, true); }
    });
  });
  abre(0);
  $$('input[name="bgrem-res"]', demo).forEach(function(i){ i.addEventListener('change', function(){ R.res = i.value; renderDemo(); }); });
  $$('input[name="bgrem-ass"]', demo).forEach(function(i){
    i.addEventListener('change', function(){
      var v = i.value;
      if(i.checked){
        if(v === 'none' || v === 'unknown') R.ass = [v];                       // exclusivas
        else { R.ass = R.ass.filter(function(a){ return a !== 'none' && a !== 'unknown'; }); R.ass.push(v); }
      } else R.ass = R.ass.filter(function(a){ return a !== v; });
      renderDemo();
    });
  });
  $('[data-bgrem-reset]', demo).addEventListener('click', function(){ R.res = null; R.ass = []; renderDemo(); });
  $('[data-bgrem-json]', demo).addEventListener('click', function(){
    var o = objRegistro(); if(!o) return;
    try {
      var url = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], {type:'application/json'}));
      var a = el('a'); a.href = url; a.download = 'bgre-registro-exemplo.json'; doc.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); }, 2000);
    } catch(e){}
  });
  $('[data-bgrem-copia]', demo).addEventListener('click', function(){
    var o = objRegistro(), b = this; if(!o) return;
    var ok = function(){ var t = b.textContent; b.textContent = lang === 'en' ? 'Copied ✓' : 'Copiado ✓'; setTimeout(function(){ b.textContent = t; }, 1600); };
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(JSON.stringify(o, null, 2)).then(ok, function(){});
  });
  renderDemo();
}
function rotulosArc(){ // rótulos das células para a tabela empilhada no celular
  $$('.bgrem-arc').forEach(function(t){
    var cab = $$('[role=columnheader]', t).map(function(h){ return h.textContent; });
    $$('[role=row]', t).forEach(function(r){ $$('[role=cell]', r).forEach(function(c, i){ c.setAttribute('data-r', cab[i] || ''); }); });
  });
}

/* ------------------------------------------------------------ Figura C · arquitetura × trajetória */
$$('[data-rede]').forEach(function(fig){
  var alvo = $('.bgrem-rede', fig);
  $$('[data-rede-modo]', fig).forEach(function(b){
    b.addEventListener('click', function(){
      alvo.setAttribute('data-modo', b.getAttribute('data-rede-modo'));
      $$('[data-rede-modo]', fig).forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
    });
  });
});

/* ------------------------------------------------------------ Figura D · ritmos */
$$('.bgrem-ritmo').forEach(function(fig){
  $$('[data-classe]', fig).forEach(function(b){
    b.addEventListener('click', function(){
      var on = b.getAttribute('aria-pressed') !== 'true';
      $$('[data-classe]', fig).forEach(function(x){ x.setAttribute('aria-pressed', 'false'); });
      if(on){ b.setAttribute('aria-pressed', 'true'); fig.setAttribute('data-foco', b.getAttribute('data-classe')); } else fig.removeAttribute('data-foco');
    });
  });
});

/* ------------------------------------------------------------ página metodologia/: idioma, sumário e trilha de fases */
function trocaTextos(){
  $$('[data-en]').forEach(function(e){
    if(e.dataset.pt === undefined) e.dataset.pt = e.innerHTML;
    e.innerHTML = lang === 'en' ? e.dataset.en : e.dataset.pt;
  });
  $$('[data-en-aria]').forEach(function(e){
    if(e.dataset.ptAria === undefined) e.dataset.ptAria = e.getAttribute('aria-label') || '';
    e.setAttribute('aria-label', lang === 'en' ? e.dataset.enAria : e.dataset.ptAria);
  });
  $$('[data-en-alt]').forEach(function(e){
    if(e.dataset.ptAlt === undefined) e.dataset.ptAlt = e.alt;
    e.alt = lang === 'en' ? e.dataset.enAlt : e.dataset.ptAlt;
  });
  $$('[data-en-aqui]').forEach(function(e){
    if(e.dataset.ptAqui === undefined) e.dataset.ptAqui = e.getAttribute('data-aqui') || '';
    e.setAttribute('data-aqui', lang === 'en' ? e.dataset.enAqui : e.dataset.ptAqui);
  });
  raiz.lang = lang === 'en' ? 'en' : 'pt-BR';
  var t = $('meta[name="titulo-en"]');
  if(t){ if(!raiz.dataset.tituloPt) raiz.dataset.tituloPt = doc.title; doc.title = lang === 'en' ? t.content : raiz.dataset.tituloPt; }
  $$('[data-lang]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
}
if(pagina){
  $$('[data-lang]').forEach(function(b){
    b.addEventListener('click', function(){
      if(lang === b.getAttribute('data-lang')) return;
      var u = new URL(location.href);
      if(b.getAttribute('data-lang') === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
      try { history.replaceState(null, '', u.pathname + u.search + u.hash); } catch(e){}
      window.bgremSetLanguage(b.getAttribute('data-lang'));
    });
  });
  // marca no sumário e na trilha a seção/fase que está na tela
  if('IntersectionObserver' in window){
    var links = $$('.bgrem-sum a[href^="#"], .bgrem-trilha-fases a[href^="#"]');
    var obsSec = new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(!en.isIntersecting) return;
        var id = en.target.id;
        links.forEach(function(a){
          var alvo = a.getAttribute('href').slice(1), grupo = a.closest('.bgrem-trilha-fases') ? 'f' : 's';
          var deste = (grupo === 'f') === /^fase-/.test(id);
          if(deste) a.classList.toggle('on', alvo === id);
          if(deste && alvo === id) a.setAttribute('aria-current', 'true'); else if(deste) a.removeAttribute('aria-current');
        });
      });
    }, {rootMargin:'-30% 0px -60% 0px'});
    $$('main section[id], .bgrem-fase[id]').forEach(function(s){ obsSec.observe(s); });
  }
}

/* ------------------------------------------------------------ kit "Tente fazer seu guia!" (página) */
var MD = {pt:'../hub/docs/tente-fazer-seu-guia.md', en:'../hub/docs/try-making-your-guide.md'};
function avisaBotao(b, txt){ var t = b.textContent; b.textContent = txt; setTimeout(function(){ b.textContent = t; }, 1600); }
function copia(txt, b){
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ avisaBotao(b, lang === 'en' ? 'Copied ✓' : 'Copiado ✓'); }, function(){});
}
$$('[data-kit-copia]').forEach(function(b){
  b.addEventListener('click', function(){ copia(b.parentNode.querySelector('pre').textContent, b); });
});
var tudo = $('[data-kit-copia-tudo]');
if(tudo) tudo.addEventListener('click', function(){
  var b = this;
  fetch(MD[lang]).then(function(r){ return r.text(); }).then(function(t){ copia(t, b); })
    .catch(function(){ avisaBotao(b, lang === 'en' ? 'Use the download' : 'Use o download'); });
});
function atualizaKit(){
  $$('[data-kit]').forEach(function(d){ d.hidden = d.getAttribute('data-kit') !== lang; });
  $$('[data-kit-md]').forEach(function(a){
    var principal = a.getAttribute('data-kit-md') === 'principal', l = principal ? lang : (lang === 'en' ? 'pt' : 'en');
    a.href = MD[l]; a.setAttribute('download', MD[l].split('/').pop());
  });
  var ir = $('[data-kit-ir]'); if(ir) ir.setAttribute('href', '#kit-' + lang + '-0');
}
// índice do kit: abre o passo ao clicar e ao chegar por link direto
function abrePasso(id){ var d = doc.getElementById(id); if(d && d.tagName === 'DETAILS'){ d.open = true; } }
$$('.kit-nav a, [data-kit-ir]').forEach(function(a){ a.addEventListener('click', function(){ abrePasso(a.getAttribute('href').slice(1)); }); });
if(/^#kit-/.test(location.hash)) abrePasso(location.hash.slice(1));
window.addEventListener('hashchange', function(){ if(/^#kit-/.test(location.hash)) abrePasso(location.hash.slice(1)); });

/* ------------------------------------------------------------ troca de idioma (chamada pelo hub e pela página) */
window.bgremSetLanguage = function(l){
  lang = l === 'en' ? 'en' : 'pt';
  if(pagina) trocaTextos();
  atualizaKit();
  atualizaLinks(); rotulosArc();
  ciclos.forEach(function(c){ c.rotulo(); if(c.atual) c.marca(c.atual); });
  renderDemo();                                       // preserva escolhas e aba atuais
};
window.bgremSetLanguage(lang);
})();
