/* Detonados CRIACOM · Vol. 04 · Death Duel — interface.
   Lê o banco canônico window.BGRE (data.js) e não altera dados.
   Armazenamento local apenas nas chaves já existentes: dd-bgre-ra-v1, dd-bgre-log-v1, dd-bgre-audit-v1. */
(function(){
'use strict';
var D = window.BGRE;
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
var money = function(n){ return Number(n).toLocaleString('pt-BR'); };
var get = function(k, f){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch(e){ return f; } };
var save = function(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } };
var table = function(heads, rows){ return '<thead><tr>' + heads.map(function(h){ return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function(r){ return '<tr>' + r.map(function(v){ return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>'; };
var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var V = {}; D.evidence.forEach(function(e){ V[e.id] = e; });
var porCaminho = function(p){ return D.evidence.filter(function(e){ return e.path === p; })[0]; };
var GAL = {}; D.releaseAnalysis.gallery.forEach(function(g){ GAL[g.duel] = g; });
var ANAT = {}; D.releaseAnalysis.anatomy.forEach(function(a){ ANAT[a.duel] = a; });
var RA = {}; D.achievements.forEach(function(a){ RA[a.id] = a; });

/* ------------------------------------------------ caixa de luz */
var cl = $('#caixa-luz'), clLista = [], clPos = 0;
function clMostra(){
  var e = clLista[clPos]; if(!e) return;
  $('#cl-img').src = e.path; $('#cl-img').alt = e.description;
  $('#cl-id').textContent = e.id; $('#cl-txt').textContent = e.description;
}
function abreLuz(lista, i){
  clLista = lista; clPos = i; clMostra();
  if(cl.showModal && !cl.open) cl.showModal(); else cl.setAttribute('open', '');
}
$('#cl-fecha').onclick = function(){ cl.close ? cl.close() : cl.removeAttribute('open'); };
$('#cl-ant').onclick = function(){ clPos = (clPos - 1 + clLista.length) % clLista.length; clMostra(); };
$('#cl-prox').onclick = function(){ clPos = (clPos + 1) % clLista.length; clMostra(); };
cl.addEventListener('click', function(e){ if(e.target === cl) $('#cl-fecha').click(); });
cl.addEventListener('keydown', function(e){ if(e.key === 'ArrowLeft') $('#cl-ant').click(); if(e.key === 'ArrowRight') $('#cl-prox').click(); });

/* ------------------------------------------------ hero */
var conta = function(el){
  var alvo = Number(el.dataset.n), suf = el.dataset.s || '';
  if(reduz){ el.textContent = alvo + suf; return; }
  var t0 = null;
  (function passo(t){ if(!t0) t0 = t; var p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))) + suf; if(p < 1) requestAnimationFrame(passo); })(performance.now());
};
$('#stats').innerHTML = [[D.duels.length, '', 'Duelos'], [D.weapons.length, '', 'Armas'], [D.architecture.length, '', 'Tipos de contingência'], [D.achievements.length, '', 'Achievements'], [D.evidence.length, '', 'Evidências']].map(function(x){ return '<div><b data-n="' + x[0] + '" data-s="' + x[1] + '">' + x[0] + x[1] + '</b><span>' + esc(x[2]) + '</span></div>'; }).join('');
$$('#stats b').forEach(conta);

var hero = $('.hero'), mira = $('.mira'), miraTxt = $('#mira-txt');
if(hero && !reduz){
  hero.addEventListener('pointermove', function(e){
    var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    mira.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    miraTxt.textContent = String(Math.round(x)).padStart(3, '0') + ':' + String(Math.round(y)).padStart(3, '0');
  });
  hero.addEventListener('pointerdown', function(e){
    if(e.target.closest('a,button')) return;
    var r = hero.getBoundingClientRect(), t = document.createElement('span');
    t.className = 'tiro'; t.style.left = (e.clientX - r.left) + 'px'; t.style.top = (e.clientY - r.top) + 'px';
    hero.appendChild(t); setTimeout(function(){ t.remove(); }, 520);
  });
  var capa = $('.capa'), caixa = $('.capa .caixa');
  capa.addEventListener('pointermove', function(e){
    var r = capa.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    caixa.style.setProperty('--ry', (dx * 26).toFixed(1) + 'deg'); caixa.style.setProperty('--rx', (-dy * 18).toFixed(1) + 'deg'); caixa.style.setProperty('--bx', (dx * 140).toFixed(0) + '%');
  });
  capa.addEventListener('pointerleave', function(){ caixa.style.setProperty('--ry', '-14deg'); caixa.style.setProperty('--rx', '4deg'); caixa.style.setProperty('--bx', '-60%'); });
}

/* navegação ativa e revelação */
if('IntersectionObserver' in window){
  var links = $$('.topo nav a');
  var io = new IntersectionObserver(function(ents){
    ents.forEach(function(en){ if(en.isIntersecting){ links.forEach(function(a){ a.classList.toggle('ativo', a.getAttribute('href') === '#' + en.target.id); }); } });
  }, {rootMargin: '-45% 0px -50% 0px'});
  $$('main > section[id]').forEach(function(s){ io.observe(s); });
  var rv = new IntersectionObserver(function(ents){ ents.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('vis'); rv.unobserve(en.target); } }); }, {rootMargin: '0px 0px -8% 0px'});
  $$('.revela').forEach(function(el){ rv.observe(el); });
} else { $$('.revela').forEach(function(el){ el.classList.add('vis'); }); }

/* links que apontam para dentro de <details> fechados */
document.addEventListener('click', function(e){
  var a = e.target.closest('a[href^="#"]'); if(!a) return;
  var alvo = document.getElementById(a.getAttribute('href').slice(1)); if(!alvo) return;
  var d = alvo.closest('details'); while(d){ d.open = true; d = d.parentElement.closest('details'); }
  if(alvo.tagName === 'DETAILS') alvo.open = true;
});

/* ------------------------------------------------ 01 circuito */
var ETAPAS = [
  {n:'Duelo', t:'Combate', ev:'images/duelos/dd-d01-combate.webp', d:'Controle de mira, locomoção, disparo, munição, dano localizado, relógio e transformação do adversário. O guia F03 relata relógio inicial de 90 s.'},
  {n:'Resultado / créditos', t:'Produto', ev:'images/duelos/dd-d01-resultado.webp', d:'A tela de resultado soma bônus de tempo e de acertos em Pheelae (DD-V008). Vitória, unlock e avanço são eventos distintos.'},
  {n:'Qualificação*', t:'Galeria de alvos', ev:'images/qualificacoes/dd-q01-galeria.webp', d:'Discriminação entre alvos que acrescentam ou retiram pontos. Metas observadas: 1250 → 1500 → 2000; critério cumulativo de pontos, não razão fixa de respostas.'},
  {n:'Loja', t:'Troca', ev:'images/armamentos/dd-shop-entre-d01-d02.webp', d:'Troca de Pheelae por equipamento ou reparos. Até três estoques por slot, três slots (F02). Produtos de um combate alteram as oportunidades no seguinte.'},
  {n:'Confirmação', t:'Saída', ev:null, d:'DD-E45: duas respostas para sair, segundo relato. FR 2 candidato versus encadeamento: se a primeira resposta muda a interface, verificar a oportunidade de confirmação.'},
  {n:'Reparos', t:'Custo', ev:'images/reparos/dd-repair-entre-d01-d02.webp', d:'DD-E46: tela própria de reparos. Pagar e recuperar é a regra descrita, não pagamento ou cura documentados. Custo de resposta e saliência audiovisual são dimensões comparativas candidatas.'},
  {n:'Próximo duelo ↻', t:'Recomeço', ev:'images/duelos/dd-d02-abertura-regra.webp', d:'O saldo e o equipamento levados à arena mudam o próximo duelo. O nono duelo encerra a campanha segundo as fontes documentais.'}
];
var anel = $('#anel'), info = $('#anel-info'), etapaAtual = 0, autoAnel = !reduz, angPulso = -90;
ETAPAS.forEach(function(et, i){
  var a = (-90 + i * 360 / ETAPAS.length) * Math.PI / 180, x = 50 + 38 * Math.cos(a), y = 50 + 38 * Math.sin(a);
  var b = document.createElement('button'); b.type = 'button'; b.className = 'anel-no'; b.style.left = x + '%'; b.style.top = y + '%';
  b.setAttribute('aria-pressed', 'false'); b.innerHTML = '<small>' + String(i + 1).padStart(2, '0') + '</small>' + esc(et.n);
  b.onclick = function(){ autoAnel = false; mostraEtapa(i); };
  anel.appendChild(b);
});
function mostraEtapa(i){
  etapaAtual = i; var et = ETAPAS[i], ev = et.ev ? porCaminho(et.ev) : null;
  $$('.anel-no', anel).forEach(function(b, j){ b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
  info.innerHTML = '<span class="eti">Etapa ' + String(i + 1).padStart(2, '0') + ' · ' + esc(et.t) + '</span><h3>' + esc(et.n.replace('*', '')) + '</h3><p>' + esc(et.d) + '</p>' +
    (ev ? '<div class="capturas"><button type="button" data-ev="' + ev.id + '" aria-label="Ampliar ' + esc(ev.id) + '"><img src="' + esc(ev.path) + '" alt="" loading="lazy"></button><span class="mono muted" style="font-size:12px;align-self:end">' + esc(ev.id) + '</span></div>' : '<p class="mono muted" style="font-size:12px">Sem captura própria desta etapa.</p>');
  var bt = $('[data-ev]', info); if(bt) bt.onclick = function(){ abreLuz([ev], 0); };
}
mostraEtapa(0);
var pulso = $('#pulso'), ultimo = 0;
function giraPulso(t){
  if(!ultimo) ultimo = t; var dt = t - ultimo; ultimo = t;
  angPulso += dt * 0.03;
  var a = angPulso * Math.PI / 180; pulso.setAttribute('cx', 50 + 38 * Math.cos(a)); pulso.setAttribute('cy', 50 + 38 * Math.sin(a));
  if(autoAnel){ var i = Math.floor((((angPulso + 90) % 360) + 360) % 360 / (360 / ETAPAS.length) + 0.5) % ETAPAS.length; if(i !== etapaAtual) mostraEtapa(i); }
  requestAnimationFrame(giraPulso);
}
if(!reduz) requestAnimationFrame(giraPulso);
$('#screen-table').innerHTML = table(['ID', 'Tela funcional', 'Descrição'], D.screens);

/* ------------------------------------------------ 02 duelos */
var duelo = 0, labAberto = false;
// sem retrato isolado (D01): recorte de exibição do quadro da ficha, sem alterar o arquivo
var retratoDe = function(d){ var g = GAL[d.id]; return V[(g && g.portrait) || (g && g.profile)]; };
var semRetrato = function(d){ var g = GAL[d.id]; return !(g && g.portrait); };
$('#roster').innerHTML = D.duels.map(function(d, i){
  var r = retratoDe(d);
  return '<button type="button" class="lutador" role="tab" id="tab-' + d.id + '" aria-controls="versus" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-i="' + i + '" aria-label="' + esc(String(d.n).padStart(2, '0') + ' · ' + d.name) + '"><img src="' + esc(r.path) + '" alt="" loading="lazy"' + (semRetrato(d) ? ' class="recorte"' : '') + '><b>' + String(d.n).padStart(2, '0') + '</b></button>';
}).join('');
var raCard = function(id){
  var a = RA[id]; if(!a) return '';
  var img = a.badgeComplete ? '<img src="' + esc(a.badge) + '" alt="" loading="lazy">' : '<span class="ph">badge no site RA</span>';
  return '<a class="ra-mini" href="' + esc(a.url) + '" target="_blank" rel="noopener">' + img + '<span>' + esc(a.title) + '<small>' + esc(a.requirement) + ' · ' + a.points + ' pts · ' + esc(a.type) + '</small></span></a>';
};
function desenhaDuelo(i, animar){
  duelo = i; var d = D.duels[i], g = GAL[d.id] || {combat: []}, r = retratoDe(d), p = d.profile || {}, an = ANAT[d.id];
  $$('.lutador').forEach(function(b, j){ b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
  $('#versus').setAttribute('aria-labelledby', 'tab-' + d.id);
  var caps = [g.profile].concat(g.combat || []).filter(function(id){ return V[id]; });
  var attr = function(nome, v, max){ return '<div><span>' + nome + '</span><i style="--v:' + Math.min(100, v / max * 100) + '%"></i><b>' + v + '</b></div>'; };
  var rel = document.getElementById('auditoria-' + d.id.slice(3).toLowerCase());
  $('#versus').innerHTML =
    '<div class="fight" aria-hidden="true">Fight!</div>' +
    '<div class="vs-topo">' +
      '<div class="vs-lado esq"><div class="vs-retrato"><img src="images/menu/titulo-02.webp" alt="" style="object-position:50% 12%;transform:scale(1.6)"></div><div><div class="vs-sub">Piloto · robô de combate</div><div class="vs-nome" style="color:var(--steel)">Você</div><div class="vs-sub">Slots A · B · C</div></div></div>' +
      '<div class="vs-x" aria-hidden="true">VS</div>' +
      '<div class="vs-lado dir"><div class="vs-retrato"><img src="' + esc(r.path) + '" alt="' + esc(r.description) + '"' + (semRetrato(d) ? ' class="recorte"' : '') + '></div><div><div class="vs-sub">Duelo ' + String(d.n).padStart(2, '0') + ' / 09 · ' + esc(p.race || '') + '</div><h3 class="vs-nome">' + esc(d.name) + '</h3>' +
        '<div class="atrib">' + attr('Strength', p.strength || 0, 100) + attr('Agility', p.agility || 0, 100) + attr('Victories', p.victories || 0, 125) + '<div><span>Idade</span><i style="--v:0%"></i><b>' + esc(p.age) + '</b></div></div></div></div>' +
    '</div>' +
    '<div class="vs-corpo">' +
      '<div>' +
        '<div class="bloco"><h4>Mecânica</h4><p>' + esc(d.mechanic) + '</p></div>' +
        '<div class="bloco rota"><h4>Rota</h4><p>' + esc(d.guide) + '</p></div>' +
        '<div class="bloco"><h4>Equipamento candidato</h4><p>' + esc(d.loadout) + '</p></div>' +
        '<div class="bloco"><h4>Plano RA</h4><p>' + esc(d.raPlan) + '</p></div>' +
      '</div>' +
      '<div>' +
        '<div class="bloco"><h4>Desafio RA adicional</h4><p style="margin-bottom:10px">' + esc(d.challenge) + '</p>' + d.ra.map(raCard).join('') + '<p style="margin-top:6px;font-size:.88rem"><a href="#ra">Ver checklist RA →</a></p></div>' +
        '<div class="bloco"><h4>Capturas</h4><div class="capturas">' + caps.map(function(id, k){ return '<button type="button" data-cap="' + k + '" aria-label="Ampliar ' + esc(id) + '"><img src="' + esc(V[id].path) + '" alt="" loading="lazy"></button>'; }).join('') + '</div></div>' +
      '</div>' +
    '</div>' +
    '<button type="button" class="labbtn" aria-expanded="' + labAberto + '" aria-controls="lab-duelo"><img src="images/professor/professor-jogando.webp" alt="" width="72" height="58"><span>Laboratório do duelo ' + String(d.n).padStart(2, '0') + ': o que o jogo exige aqui?<small>Partes do adversário, alternativas, relações DD-E e o que ainda falta auditar.</small></span><i aria-hidden="true">+</i></button>' +
    '<div class="labcorpo" id="lab-duelo"' + (labAberto ? '' : ' hidden') + '>' +
      (an ? '<h4 class="sec-num" style="margin:18px 0 8px">Anatomia funcional candidata</h4>' + an.parts.map(function(pt){ return '<p><b>' + esc(pt.name) + '.</b> ' + esc(pt.note) + ' <span class="mono muted" style="font-size:12px">' + esc(pt.support) + ' · ' + esc(pt.architecture.join(', ')) + '</span></p>'; }).join('') : '') +
      '<dl>' +
        '<dt>Alternativa documentada</dt><dd>' + esc(d.alternative) + '</dd>' +
        '<dt>Auditar</dt><dd>' + esc(d.audit) + '</dd>' +
        '<dt>Episódios</dt><dd>' + d.episodes.map(function(e){ return '<a class="chip" href="#atlas-analitico" data-no="' + esc(e) + '">' + esc(e) + '</a>'; }).join('') + '</dd>' +
        '<dt>Fontes</dt><dd class="mono">' + esc(d.sources.join(', ')) + '</dd>' +
        '<dt>Estado</dt><dd>' + esc(d.status) + '</dd>' +
        (rel ? '<dt>Relatório de campo</dt><dd><a href="#' + rel.id + '">Abrir o relatório deste duelo →</a></dd>' : '') +
        '<dt>ID</dt><dd class="mono">' + esc(d.id) + '</dd>' +
      '</dl>' +
      '<p class="nota">Vínculos candidatos, não causalidade demonstrada. A existência de uma consequência não basta para classificá-la como reforço ou punição.</p>' +
    '</div>' +
    '<div class="nav-duelo" style="padding:0 24px 18px"><button type="button" class="btn-sec" data-mv="-1">◂ Anterior</button><button type="button" class="btn-sec" data-mv="1">Próximo ▸</button></div>';
  var lista = caps.map(function(id){ return V[id]; });
  $$('[data-cap]', $('#versus')).forEach(function(b){ b.onclick = function(){ abreLuz(lista, Number(b.dataset.cap)); }; });
  $('.labbtn').onclick = function(){ labAberto = !labAberto; this.setAttribute('aria-expanded', labAberto); $('#lab-duelo').hidden = !labAberto; };
  $$('[data-mv]', $('#versus')).forEach(function(b){ b.onclick = function(){ desenhaDuelo((duelo + Number(b.dataset.mv) + 9) % 9, true); }; });
  $$('[data-no]', $('#versus')).forEach(function(a){ a.addEventListener('click', function(){ var s = $('#atlas-node'); s.value = a.dataset.no; s.dispatchEvent(new Event('change')); }); });
  if(animar && !reduz){ var vs = $('#versus'); vs.classList.remove('luta'); void vs.offsetWidth; vs.classList.add('luta'); }
}
$('#roster').addEventListener('click', function(e){ var b = e.target.closest('.lutador'); if(b) desenhaDuelo(Number(b.dataset.i), true); });
$('#roster').addEventListener('keydown', function(e){
  var m = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if(!m && e.key !== 'Home' && e.key !== 'End') return;
  e.preventDefault(); var n = e.key === 'Home' ? 0 : e.key === 'End' ? 8 : (duelo + m + 9) % 9;
  desenhaDuelo(n, true); $$('.lutador')[n].focus();
});
desenhaDuelo(0, false);

/* ------------------------------------------------ 03 arsenal */
var TRAJ = {
  'retilínea': 'M10 44 L230 44',
  'arco ascendente': 'M10 50 Q120 -14 230 30',
  'arco descendente': 'M10 30 Q110 -6 230 50',
  'solo': 'M10 50 L230 50',
  'arco ascendente / teleguiada': 'M10 50 C70 -10 120 70 170 20 S220 30 230 40'
};
var ordem = 'cost';
function desenhaArsenal(){
  var lista = D.weapons.slice().sort(function(a, b){ return a[ordem] - b[ordem]; });
  var maxL = Math.log10(15000);
  $('#arsenal').innerHTML = lista.map(function(w){
    var path = TRAJ[w.trajectory] || TRAJ['retilínea'], fim = path.match(/(\d+) (\d+)$/);
    return '<article class="arma"><span class="cod">' + esc(w.id) + ' · ' + esc(w.trajectory) + '</span><h3>' + esc(w.name) + '</h3>' +
      '<svg viewBox="0 0 240 64" aria-hidden="true"><path class="traj" d="' + path + '"/><circle class="alvo" cx="' + fim[1] + '" cy="' + fim[2] + '" r="7"/><circle class="proj" r="4">' + (reduz ? '' : '<animateMotion dur="' + (1.2 + w.costPerShot / 9000).toFixed(2) + 's" repeatCount="indefinite" path="' + path + '"/>') + '</circle></svg>' +
      '<dl><dt>Preço</dt><dd>' + money(w.cost) + ' Ph</dd><dt>Munição</dt><dd>' + w.ammo + ' / estoque</dd><dt>Por disparo</dt><dd>' + money(Math.round(w.costPerShot)) + ' Ph</dd></dl>' +
      '<div class="custo" title="Custo nominal por disparo (escala logarítmica)"><span style="width:' + (Math.log10(w.costPerShot) / maxL * 100).toFixed(1) + '%"></span></div>' +
      '<p class="efeito">' + esc(w.effect) + '</p></article>';
  }).join('');
}
$$('[data-ord]').forEach(function(b){ b.onclick = function(){ ordem = b.dataset.ord; $$('[data-ord]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); desenhaArsenal(); }; });
desenhaArsenal();
$('#weapon-table').innerHTML = table(['Arma', 'Pheelae', 'Munição/estoque', 'Custo unitário nominal', 'Trajetória', 'Efeito programado'], D.weapons.map(function(w){ return [w.name, money(w.cost), w.ammo, w.costPerShot.toFixed(2), w.trajectory, w.effect]; }));

var choices = D.weapons.map(function(w){ return '<option value="' + w.id + '">' + esc(w.name) + '</option>'; }).join('');
$('#budget-inputs').innerHTML = ['A', 'B', 'C'].map(function(t, k){ var i = k + 1; return '<div class="slot"><span class="tecla" aria-hidden="true">' + t + '</span><label>Slot ' + i + ' (' + t + ')<select id="bw' + i + '">' + choices + '</select></label><label>Estoques<select id="bn' + i + '">' + [0, 1, 2, 3].map(function(n){ return '<option' + (n === 1 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>'; }).join('') +
  '<div class="slot"><label>Oferta (50%)<select id="sale"><option value="">Nenhuma</option>' + choices + '</select></label><label>Saldo disponível<input id="balance" type="number" min="0" placeholder="Opcional"></label></div>';
['bw2', 'bw3'].forEach(function(id, k){ $('#' + id).selectedIndex = k + 1; });
function budget(){
  var total = 0, ammo = [];
  for(var i = 1; i <= 3; i++){ var wid = $('#bw' + i).value, w = D.weapons.filter(function(x){ return x.id === wid; })[0], n = Number($('#bn' + i).value); total += w.cost * n * ($('#sale').value === w.id ? 0.5 : 1); ammo.push(w.ammo * n); }
  var b = $('#balance').value, resto = b !== '' ? Number(b) - total : null;
  $('#budget-total').innerHTML = '<span style="display:flex;flex-wrap:wrap;gap:10px 28px;align-items:baseline"><span><span class="muted">Total </span><b style="font:900 40px/1 var(--f-disp);color:var(--acid)">' + money(total) + '</b> Pheelae</span><span>Munição por slot: <b>' + ammo.join(' / ') + '</b></span>' +
    (resto !== null ? '<span>Saldo restante: <b style="color:' + (resto < 0 ? 'var(--laser)' : 'var(--acid)') + '">' + money(resto) + '</b>' + (resto < 0 ? ' · saldo insuficiente' : '') + '</span>' : '') + '</span>';
}
$('#budget-inputs').addEventListener('input', budget); budget();

/* ------------------------------------------------ 04 evidências */
var CAT = {menu: 'Menus', duelos: 'Duelos', inimigos: 'Adversários', qualificacoes: 'Qualificações', armamentos: 'Loja', reparos: 'Reparos', ending: 'Final', retroachievements: 'RA'};
var filtro = '', catDe = function(e){ return e.path.split('/')[1]; };
$('#filtros').innerHTML = '<button type="button" data-f="" aria-pressed="true">Todas<b>' + D.evidence.length + '</b></button>' + Object.keys(CAT).map(function(k){ var n = D.evidence.filter(function(e){ return catDe(e) === k; }).length; return n ? '<button type="button" data-f="' + k + '" aria-pressed="false">' + CAT[k] + '<b>' + n + '</b></button>' : ''; }).join('');
function desenhaGaleria(){
  var lista = D.evidence.filter(function(e){ return !filtro || catDe(e) === filtro; });
  $('#evidence-grid').innerHTML = lista.map(function(e, i){ return '<button type="button" data-g="' + i + '" aria-label="' + esc(e.id + ': ' + e.description) + '"><img loading="lazy" src="' + esc(e.path) + '" alt=""><span>' + esc(e.id) + '</span></button>'; }).join('');
  $$('[data-g]').forEach(function(b){ b.onclick = function(){ abreLuz(lista, Number(b.dataset.g)); }; });
}
$('#filtros').addEventListener('click', function(e){ var b = e.target.closest('[data-f]'); if(!b) return; filtro = b.dataset.f; $$('[data-f]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); desenhaGaleria(); });
desenhaGaleria();

/* ------------------------------------------------ 06 laboratório */
$('#hypotheses').innerHTML = D.hypotheses.map(function(h){ return '<article><span class="eti">' + esc(h[0]) + ' / hipótese</span><h3>' + esc(h[1]) + '</h3><p>' + esc(h[2]) + '</p></article>'; }).join('');
function episodes(){ var f = $('#level').value; $('#episode-table').innerHTML = table(['ID / episódio', 'Nível', 'Antecedente', 'Resposta', 'Consequência / produto', 'Fontes'], D.architecture.filter(function(e){ return !f || e.level === f; }).map(function(e){ return [e.id + ' ' + e.name, e.level, e.antecedent, e.response, e.consequence, e.sources.join(', ')]; })); }
$('#level').addEventListener('change', episodes); episodes();
$('#relation-table').innerHTML = table(['Origem', 'Destino', 'Relação candidata'], D.links.map(function(r){ return [r.origin, r.target, r.kind + ' · ' + r.classification + ' · ' + r.legacyDescription]; }));

/* ------------------------------------------------ 07 RA */
var checked = get('dd-bgre-ra-v1', []); if(!Array.isArray(checked)) checked = [];
function progress(){
  var feitas = D.achievements.filter(function(a){ return checked.indexOf(a.id) > -1; }), pts = feitas.reduce(function(s, a){ return s + a.points; }, 0);
  $('#ra-progress').textContent = feitas.length + ' / 18 · ' + pts + ' / 185 pontos';
  $('#bar').style.width = (feitas.length / 18 * 100) + '%';
  $('#ra-num').textContent = feitas.length;
  $('#ra-anel').setAttribute('stroke-dashoffset', (326.7 * (1 - feitas.length / 18)).toFixed(1));
  $$('.ra-card').forEach(function(c){ c.classList.toggle('ok', checked.indexOf(Number(c.dataset.id)) > -1); });
}
$('#ra-list').innerHTML = D.duels.map(function(d){
  return '<div class="ra-duelo"><h3>' + esc(d.name) + ' <small>' + esc(d.id) + '</small></h3><div class="ra-cards">' + D.achievements.filter(function(a){ return a.duel === d.id; }).map(function(a){
    var img = a.badgeComplete ? '<img src="' + esc(a.badge) + '" alt="Badge ' + esc(a.title) + '" loading="lazy">' : '<span class="ph" role="img" aria-label="Badge completo indisponível">RA<br>' + a.id + '</span>';
    return '<div class="ra-card" data-id="' + a.id + '">' + img + '<div><div class="t"><a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.title) + '</a></div><small>' + esc(a.requirement) + ' · ' + esc(a.type) + ' <span class="mono">(' + a.id + ')</span></small><small class="muted">Campanha documentada: ' + esc(a.unlockTimeDisplayed) + ' · 05/12/2026' + (a.badgeComplete ? '' : ' · badge parcialmente coberto na captura') + '</small></div><div class="pts">' + a.points + '<input type="checkbox" data-ra="' + a.id + '" aria-label="Marcar ' + esc(a.title) + ' no checklist pessoal"' + (checked.indexOf(a.id) > -1 ? ' checked' : '') + '></div></div>';
  }).join('') + '</div></div>';
}).join('');
$('#ra-list').addEventListener('click', function(e){
  var c = e.target.closest('.ra-card'); if(!c || e.target.closest('a') || e.target.matches('input')) return;
  var cb = $('input', c); cb.checked = !cb.checked; cb.dispatchEvent(new Event('change', {bubbles: true}));
});
$('#ra-list').addEventListener('change', function(e){
  var id = Number(e.target.dataset.ra); if(!id) return;
  checked = e.target.checked ? checked.filter(function(v){ return v !== id; }).concat([id]) : checked.filter(function(v){ return v !== id; });
  save('dd-bgre-ra-v1', checked); progress();
});
$('#reset').onclick = function(){ if(confirm('Limpar as marcações locais?')){ checked = []; save('dd-bgre-ra-v1', checked); $$('[data-ra]').forEach(function(x){ x.checked = false; }); progress(); } };
progress();

/* ------------------------------------------------ 08 auditoria */
var aud = get('dd-bgre-audit-v1', D.auditEvidence); if(!aud || typeof aud !== 'object' || Array.isArray(aud)) aud = {};
function auditProgress(){ var n = D.audit.filter(function(a){ return aud[a[0]] && aud[a[0]].state && aud[a[0]].state !== 'pendente'; }).length; $('#audit-progress').textContent = n + ' / ' + D.audit.length + ' itens classificados (parcial, confirmado, divergente ou não observável)'; }
$('#audit-list').innerHTML = D.audit.map(function(x){ var id = x[0], st = (aud[id] && aud[id].state) || 'pendente'; return '<details><summary>' + esc(id) + ' — ' + esc(x[1]) + '</summary><p>' + esc(x[2]) + '</p><label>Status<select data-aid="' + id + '" data-field="state">' + ['pendente', 'parcial', 'confirmado', 'divergente', 'não observável'].map(function(s){ return '<option' + (s === st ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label><label>Evidência / correção<textarea rows="2" data-aid="' + id + '" data-field="evidence">' + esc((aud[id] && aud[id].evidence) || '') + '</textarea></label></details>'; }).join('');
$('#audit-list').addEventListener('input', function(e){ var id = e.target.dataset.aid; if(!id) return; aud[id] = aud[id] || {state: 'pendente', evidence: ''}; aud[id][e.target.dataset.field] = e.target.value; save('dd-bgre-audit-v1', aud); auditProgress(); });
auditProgress();
$('#issue-table').innerHTML = table(['ID', 'Questão', 'Limite / evidência'], D.issues);
$('#metric-table').innerHTML = table(['ID', 'Medida', 'Operacionalização'], D.metrics);

/* ------------------------------------------------ 09 diário */
$('#phase').innerHTML = D.duels.map(function(d){ return [d.id, d.name]; }).concat([['Q', 'Qualificação (indicar número no relato)'], ['SHOP', 'Loja / reparo'], ['END', 'Encerramento / menu']]).map(function(x){ return '<option value="' + x[0] + '">' + esc(x[1]) + '</option>'; }).join('');
$('#ep-select').innerHTML = '<option value="">Não classificado</option>' + D.architecture.map(function(e){ return '<option value="' + e.id + '">' + e.id + ' — ' + esc(e.name) + '</option>'; }).join('');
var logs = get('dd-bgre-log-v1', []); if(!Array.isArray(logs)) logs = [];
function renderLogs(){ $('#log').innerHTML = '<p class="mono muted">' + logs.length + ' registro(s) local(is).</p>' + logs.slice().reverse().map(function(l){ return '<details><summary>' + esc(l.id) + ' · ' + esc(l.phase) + ' · tentativa ' + esc(l.attempt) + ' · ' + esc(l.result) + '</summary><p>' + esc(l.behavior) + '</p><p class="muted">' + esc(l.interpretation) + ' · ' + esc(l.evidence) + '</p></details>'; }).join(''); }
renderLogs();
$('#form').onsubmit = function(e){
  e.preventDefault(); var l = Object.fromEntries(new FormData(e.target));
  l.id = 'DD-OBS-' + String(Date.now()); l.recordedAt = new Date().toISOString(); l.sourceType = 'self-report'; l.instrumentVersion = D.meta.methodVersion; l.reviewState = 'proposto'; l.guideVersionAtEntry = D.meta.version;
  logs.push(l); var ok = save('dd-bgre-log-v1', logs);
  $('#feedback').textContent = ok ? 'Registro salvo neste navegador.' : 'Armazenamento indisponível: exporte o JSON antes de sair.';
  renderLogs(); e.target.elements.behavior.value = ''; e.target.elements.interpretation.value = '';
};
$('#export').onclick = function(){
  var blob = new Blob([JSON.stringify({corpus: D.meta, localDiary: logs, manualRAChecklist: checked, audit: aud, participantResearch: false}, null, 2)], {type: 'application/json'}), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = 'death-duel-registros.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
};

/* ------------------------------------------------ 10 método */
$('#method-stats').innerHTML = [[D.architecture.length, 'Relações programadas'], [D.campaignEpisodes.length, 'Registros históricos'], [D.paradata.length, 'Decisões de codificação'], [D.exposures.length, 'Consultas documentadas'], [D.reports.length, 'Respostas E/S aplicadas']].map(function(x){ return '<div><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('');
$('#campaign-table').innerHTML = table(['Registro / relação', 'Situação', 'Agente / ação', 'Produto', 'Fonte / resolução'], D.campaignEpisodes.map(function(e){ return [e.id + ' / ' + e.architectureIds.join(', '), e.situation, e.agent + ' · ' + e.action, e.result, e.source + ' · ' + e.evidenceIds.join(', ') + ' · ' + e.resolution]; }));
$('#order-table').innerHTML = table(['Origem', 'Destino', 'Estatuto', 'Fonte'], D.observedOrder.map(function(e){ return [e.origin, e.target, e.kind, e.source]; }));
$('#guide-method').innerHTML = D.guide.map(function(g){ return '<details><summary>' + esc(g.id) + ' · ' + esc(g.duel) + ' · solução (v' + esc(g.version) + ')</summary><p>' + esc(g.text) + '</p><small>' + esc(g.sources.join(', ')) + ' · disponibilidade documental, consulta desconhecida</small></details>'; }).join('');
$('#paradata-method').innerHTML = D.paradata.map(function(p){ return '<details><summary>' + esc(p.id) + ' · ' + esc(p.revisedDecision) + '</summary><p><b>Anterior:</b> ' + esc(p.originalDecision) + '<br><b>Alternativa rejeitada:</b> ' + esc(p.rejectedAlternative) + '<br><b>Justificativa:</b> ' + esc(p.rationale) + '<br><b>Efeito:</b> ' + esc(p.effect) + '</p><small>' + esc(p.source) + ' · ' + esc(p.evidenceIds.join(', ')) + ' · ' + esc(p.reviewState) + '</small></details>'; }).join('');
$('#interpret-method').innerHTML = D.interpretations.map(function(h){ return '<details><summary>' + esc(h.id) + ' · ' + esc(h.title) + '</summary><p>' + esc(h.hypothesis) + '</p><p><b>Classe:</b> ' + esc(h.responseClass) + '<br><b>Medida:</b> ' + esc(h.measure) + '<br><b>Explicação concorrente:</b> ' + esc(h.alternativeExplanation) + '<br><b>Contraste:</b> ' + esc(h.contrast) + '</p><small>' + esc(h.architectureIds.join(', ')) + ' · ' + esc(h.limit) + '</small></details>'; }).join('');
$('#profile-table').innerHTML = table(['Atividade candidata', 'Topografia', 'Relação', 'Estado'], D.activityProfile);
$('#sampling-method').textContent = D.methodNotes.sampling;
$('#review-plan').innerHTML = table(['ID / prioridade', 'Tarefa', 'Entregável', 'Aceite', 'Estado'], D.revisionPlan.map(function(r){ return [r.id + ' / ' + r.priority, r.task, r.deliverable, r.acceptance, r.status]; }));
$('#demo-open').onclick = function(){
  $('#demo').hidden = false;
  $('#demo-questions').innerHTML = [['Episódio', D.instruments.episode], ['Sessão', D.instruments.session]].map(function(x){ return '<h3 style="margin-top:16px">' + x[0] + '</h3>' + x[1].map(function(q){ return '<details open><summary>' + esc(q.id) + ' · ' + esc(q.question) + '</summary><label>Resposta fictícia<textarea autocomplete="off" rows="2"></textarea></label><label>Estatuto<select><option>Não preenchido</option><option>Resposta de demonstração</option><option>Prefiro não responder</option><option>Não sei/não lembro</option><option>Não se aplica</option><option>Não exibido por ramificação</option><option>Interrupção</option></select></label><small>' + esc(q.coding) + '</small></details>'; }).join(''); }).join('');
  $('#demo-open').disabled = true;
};
$('#demo-clear').onclick = function(){ $('#demo-questions').replaceChildren(); $('#demo').hidden = true; $('#demo-open').disabled = false; $('#demo-open').focus(); };
$('#sources').innerHTML = D.sources.map(function(s){ return '<p><b>' + esc(s.id) + ' — ' + esc(s.author) + '</b>. <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a><br><small>' + esc(s.scope) + '</small></p>'; }).join('');

/* ------------------------------------------------ 05 atlas analítico */
(function(){
  var T = D.atlasAnalysis, F = T.facts;
  var tab = function(h, rows){ return '<div class="rolagem" style="margin:10px 0"><table>' + table(h, rows) + '</table></div>'; };
  var sel = $('#atlas-node');
  sel.innerHTML = D.architecture.map(function(x){ return '<option value="' + esc(x.id) + '">' + esc(x.id + ' · ' + x.name) + '</option>'; }).join('');
  sel.value = 'DD-E03';
  function node(){
    var x = D.architecture.filter(function(a){ return a.id === sel.value; })[0];
    var ls = D.links.concat(T.supplementalLinks).filter(function(l){ return l.origin === x.id || l.target === x.id; });
    $('#atlas-node-detail').innerHTML = tab(['Campo', 'Registro'], [['Antecedente', x.antecedent], ['Resposta', x.response], ['Produto', x.consequence], ['Atividade / produto primário', T.activityCoding[x.id] + ' / ' + T.productCoding[x.id]], ['Fontes', x.sources.join(', ')], ['Revisão', x.reviewState]]) + tab(['Vínculo', 'Origem', 'Destino', 'Estatuto'], ls.map(function(l){ return [l.id, l.origin, l.target, l.classification]; }));
  }
  sel.onchange = node; node();
  var bars = function(title, obj, total){ return '<h3>' + esc(title) + '</h3>' + Object.keys(obj).map(function(k){ var v = obj[k]; return '<div class="med"><span>' + esc(k) + '</span><i><span style="width:' + (v / total * 100) + '%"></span></i><b>' + v + '/' + total + '</b></div>'; }).join(''); };
  $('#atlas-measures').innerHTML = bars('Escalas do catálogo', F.levels, 48) + bars('Atividade focal (classificação proposta)', F.activity, 48) + bars('Produto primário (classificação proposta)', F.products, 48) + bars('Grupos de registros históricos', F.historicalGroups, 40) +
    '<div class="duas" style="margin-top:18px"><div>' + tab(['Origem → destino (ordem parcial)', 'Pares'], Object.keys(F.orderPairs).map(function(k){ return [k, F.orderPairs[k]]; })) + tab(['Qualificação', 'Meta'], F.qualification.map(function(v, i){ return ['Após D0' + (i + 1), v]; })) + '</div><div>' +
    tab(['Loja antes de', 'Saldo', 'Custo exibido'], F.shops.map(function(x){ return [x.duel, x.saldo, x.reparo]; })) + tab(['Nó', 'Entradas no catálogo'], Object.keys(F.indegree).slice(0, 8).map(function(k){ return [k, F.indegree[k]]; })) + '</div></div>' +
    '<p class="nota">Denominadores: 48 tipos, 40 registros, 35 vínculos de ordem. Não são probabilidades, frequência de resposta ou duração. A rede tem ' + F.components.length + ' componentes fracos; ' + F.isolated.length + ' nós isolados no catálogo legado, o que indica lacunas de modelagem, não independência no jogo.</p>';
  $('#atlas-ra-time').innerHTML = tab(['Horário', 'Duelo', 'Tipo', 'Pontos'], F.raTimes.map(function(x){ return [x.time, x.duel, x.type, x.points]; }));
  $('#atlas-insights').innerHTML = T.insights.map(function(x){ return '<details><summary>' + esc(x.id + ' · ' + x.title) + '</summary><p>' + esc(x.claim) + '</p><p><b>Seletores:</b> ' + esc(x.selectors) + '</p><p><b>Teste:</b> ' + esc(x.test) + '</p></details>'; }).join('');
  var cats = F.orderMatrix.categories, t = document.createElement('table'), max = 0;
  F.orderMatrix.values.forEach(function(r){ r.forEach(function(v){ max = Math.max(max, Number(v)); }); });
  var row = function(cells, head){ var r = t.insertRow(); cells.forEach(function(v, i){ var c = document.createElement(head || i === 0 ? 'th' : 'td'); c.textContent = v; if(!head && i > 0){ c.style.backgroundColor = 'rgba(200,255,58,' + (Number(v) / 12 * 0.75) + ')'; c.style.color = Number(v) / 12 > .45 ? '#0b1000' : ''; } r.appendChild(c); }); };
  row(['Origem → destino'].concat(cats), true); F.orderMatrix.values.forEach(function(v, i){ row([cats[i]].concat(v), false); });
  $('#atlas-matrix').appendChild(t);
  var a = F.raCumulative, w = 760, h = 260, x = function(i){ return 44 + i * (w - 80) / (a.length - 1); }, y = function(v){ return h - 55 - v * (h - 90) / 185; };
  var p = 'M ' + x(0) + ' ' + y(a[0].points); for(var i = 1; i < a.length; i++) p += ' H ' + x(i) + ' V ' + y(a[i].points);
  $('#atlas-ra-chart').innerHTML = '<p><b>16/18</b> e <b>170/185 pontos</b> no horário final; 2 desafios tardios de preservação.</p><div class="rolagem" style="max-height:none;padding:10px"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Pontos cumulativos por horário exibido" style="width:100%;min-width:420px;display:block"><path d="M44 24 V' + (h - 55) + ' H' + (w - 25) + '" stroke="#5b3a70" fill="none"/><path d="' + p + '" stroke="#c8ff3a" stroke-width="3" fill="none" style="filter:drop-shadow(0 0 4px rgba(200,255,58,.6))"/>' + a.map(function(v, i){ return '<circle cx="' + x(i) + '" cy="' + y(v.points) + '" r="4.5" fill="#ff2b4a"/><text x="' + x(i) + '" y="' + (h - 28) + '" font-size="11" fill="#b9a9c6" font-family="Share Tech Mono, monospace" text-anchor="middle" transform="rotate(-35 ' + x(i) + ' ' + (h - 28) + ')">' + v.time + '</text><text x="' + x(i) + '" y="' + (y(v.points) - 10) + '" font-size="11" text-anchor="middle" fill="#f4edf7" font-family="Share Tech Mono, monospace">' + v.points + '</text>'; }).join('') + '</svg></div><p class="muted" style="margin-top:8px">Posições igualmente espaçadas por grupo de desbloqueio; não é eixo temporal proporcional. Intervalo exibido final → última conquista: 14 min; tempo ativo desconhecido.</p>';
})();

})();
