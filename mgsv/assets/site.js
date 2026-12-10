// Detonados CRIACOM · Vol. 07 · interface. Nada é armazenado (sem storage, cookies, URL ou rede externa).
import * as M from './modelos.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = (n, d = 0) => Number(n).toLocaleString('pt-BR', {maximumFractionDigits: d, minimumFractionDigits: 0});
const sinal = n => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n));
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const json = n => fetch(`data/${n}.json`).then(r => { if (!r.ok) throw new Error(n); return r.json(); });

export function refLink(x){
  if (/^F\d\d[b]?$/.test(x)) return `<a class="ref" href="#fonte-${x}">${x}</a>`;
  if (/^ECP-\d+/.test(x)) return `<a class="ref" href="#ecp-${x.slice(4,7)}">${x}</a>`;
  if (/^H\d\d$/.test(x)) return `<a class="ref" href="#h-${x}">${x}</a>`;
  if (/^SC-/.test(x)) return `<a class="ref" href="#lab-01">${x}</a>`;
  if (/^HD-/.test(x)) return `<a class="ref" href="#lab-03">${x}</a>`;
  return `<span class="ref corpus">${esc(x)}</span>`;
}

// ── memória volátil desta aba (o "registro" que o fecho revela e apaga) ──────
const memoria = {primeira: null, comparacoes: 0, codecs: new Set(), caixa: 0, freq: 0, labs: 0};

// ── tema papel (sem persistência) ───────────────────────────────────────────
$('#tema')?.addEventListener('click', e => {
  const on = document.documentElement.dataset.tema !== 'papel';
  if (on) document.documentElement.dataset.tema = 'papel'; else delete document.documentElement.dataset.tema;
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.textContent = on ? '◑ grafite' : '◐ papel';
});

// ── notas de pesquisa (fontes e estatutos), desligadas por padrão ─────────────
$('#notas')?.addEventListener('click', e => {
  const on = !document.documentElement.hasAttribute('data-notas');
  document.documentElement.toggleAttribute('data-notas', on);
  e.currentTarget.setAttribute('aria-pressed', on);
});
const semDado = v => v === 'ND' ? 'sem dado' : v;

// ── progresso, navegação e revelações ───────────────────────────────────────
const barra = $('#progresso');
addEventListener('scroll', () => {
  const h = document.documentElement; barra.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
}, {passive: true});
const navLinks = $$('.topo nav a');
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    e.target.classList.add('visto');
    if (e.target.matches('section[id]')) navLinks.forEach(a => { const on = a.getAttribute('href') === '#' + e.target.id; a.toggleAttribute('aria-current', on); if (on) { const n = a.parentElement; n.scrollTo({left: a.offsetLeft - n.clientWidth / 2 + a.clientWidth / 2, behavior: calmo ? 'auto' : 'smooth'}); } });
  }
}), {rootMargin: '-35% 0px -55% 0px'});
$$('section[id]').forEach(s => io.observe(s));
const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io2.unobserve(e.target); } }), {threshold: .2});
$$('.elenco, .creditos .rolo > div, .revela').forEach(x => io2.observe(x));

// ── caixa: frente e verso ───────────────────────────────────────────────────
$('#virar')?.addEventListener('click', e => {
  const c = $('#caixa'); c.classList.toggle('virada');
  e.currentTarget.setAttribute('aria-pressed', c.classList.contains('virada'));
  e.currentTarget.setAttribute('aria-label', c.classList.contains('virada') ? 'Voltar para a frente da caixa' : 'Virar a caixa e ler o verso');
});

// ── molduras de arte oficial (só carrega o que estiver declarado em img/oficial/arte.json) ──
fetch('img/oficial/arte.json').then(r => r.ok ? r.json() : null).then(cfg => {
  if (!cfg || !cfg.slots) return;
  for (const [slot, a] of Object.entries(cfg.slots)) {
    const fig = $(`[data-slot="${slot}"]`); if (!fig || !a.arquivo) continue;
    const img = new Image();
    img.onload = () => {
      img.alt = a.alt || ''; img.decoding = 'async';
      const svg = fig.querySelector('svg'); if (svg) svg.replaceWith(img); else fig.prepend(img);
      const cap = fig.querySelector('.credito'); if (cap) cap.textContent = a.credito || cfg.credito_padrao || '';
      fig.hidden = false;
    };
    img.src = 'img/oficial/' + a.arquivo;
  }
}).catch(() => {});

// ═════════════ LAB-04 + LAB-06 · dispositivo (abertura e releitura) ═════════════
const PERGUNTAS = {
  evento: 'Qual obstáculo é removido ou preservado?',
  missao: 'Que bônus continuam disponíveis?',
  janela: 'Que registros podem pesar no título?',
  campanha: 'Que recursos ou contadores podem mudar?',
  narrativa: 'Que história de interação pode ficar relevante?'
};
const CARIMBO = {evitar: 'CONTORNADO', eliminar: 'NÃO<br>RECRUTÁVEL', neutralizar: 'NEUTRALIZADO', extrair: 'EXTRAÇÃO'};
const dispositivos = [];
function Dispositivo(root){
  const modo = root.dataset.modo;
  const st = {a: null, b: null, cmp: !!$('.comparar', root)?.checked, bonusElegivel: true, avaliada: true, ext: null};
  $$('input[type=radio]', root).forEach(r => r.name = 'ext-' + modo);
  const ficha = $('.ficha', root);
  const mk = (grupo, lado) => {
    grupo.innerHTML = Object.entries(M.RESPOSTAS).map(([k, v]) => `<button class="op ${lado}" type="button" data-r="${k}" aria-pressed="false">${v}</button>`).join('');
    grupo.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      st[lado] = st[lado] === b.dataset.r && lado === 'b' ? null : b.dataset.r;
      if (lado === 'a' && modo === 'abertura' && !memoria.primeira) memoria.primeira = b.dataset.r;
      if (st.cmp && st.a && st.b) memoria.comparacoes++;
      render(true);
    });
  };
  mk($('.resp-a', root), 'a'); mk($('.resp-b', root), 'b');
  $('.comparar', root)?.addEventListener('change', e => { st.cmp = e.target.checked; if (!st.cmp) st.b = null; render(); });
  $('.c-ja', root)?.addEventListener('change', e => { st.bonusElegivel = !e.target.checked; render(); });
  $('.c-semaval', root)?.addEventListener('change', e => { st.avaliada = !e.target.checked; render(); });
  $$('.c-ext input', root).forEach(r => r.addEventListener('change', e => { st.ext = {nd: null, ok: true, falha: false}[e.target.value]; render(); }));

  function cels(lista, outra){
    return lista.map((c, i) => {
      const o = outra?.[i]; const mud = o && o.estado !== c.estado; const igual = o && !mud && o.texto === c.texto;
      const E = M.ESTADOS[c.estado];
      return `<details class="cel ${c.estado}${c.hip ? ' hip' : ''}${mud ? ' mudou' : igual ? ' igual' : ''}"><summary><span class="s" aria-hidden="true">${E.sym}</span><span class="sis">${esc(c.sis)}</span><em>${E.rot}</em></summary><p class="t">${esc(c.texto)} <span class="pesq">${c.refs.map(refLink).join('')}</span></p></details>`;
    }).join('');
  }
  function render(animar){
    const cond = {bonusElegivel: st.bonusElegivel, avaliada: st.avaliada, extracaoSucesso: st.ext};
    $$('.resp-a .op', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.r === st.a));
    $$('.resp-b .op', root).forEach(b => { b.setAttribute('aria-pressed', b.dataset.r === st.b); b.disabled = b.dataset.r === st.a; });
    $('.resp-b', root).hidden = !st.cmp;
    $('.c-ext', root).hidden = !(st.a === 'extrair' || st.b === 'extrair');
    const mz = $('.matriz', root), rs = $('.resumo', root);
    if (ficha) {
      ficha.dataset.r = st.a || '';
      $('.carimbo', ficha).innerHTML = st.a ? CARIMBO[st.a] : '';
      $('.f-estado', ficha).textContent = {evitar: 'ativo, contornado', eliminar: 'fora de ação', neutralizar: 'inconsciente (temporário)', extrair: 'em extração'}[st.a] || 'ativo';
      $('.f-rec', ficha).textContent = {eliminar: 'não'}[st.a] || (st.a === 'extrair' && st.ext === true ? 'extraído, ingresso não garantido' : 'potencialmente');
      ficha.classList.remove('sobe'); if (st.a === 'extrair' && animar) requestAnimationFrame(() => requestAnimationFrame(() => ficha.classList.add('sobe')));
      else if (st.a === 'extrair') ficha.classList.add('sobe');
    }
    if (!st.a) {
      mz.innerHTML = `<p class="nota" style="padding:14px;margin:0">${modo === 'releitura' ? 'Escolha duas respostas para comparar.' : 'A matriz aparece quando você escolher uma resposta.'} Nenhuma escolha é obrigatória para seguir lendo.</p>`;
      rs.hidden = true; return;
    }
    const A = M.matriz(st.a, cond), B = st.cmp && st.b ? M.matriz(st.b, cond) : null;
    mz.classList.toggle('cmp', !!B);
    mz.innerHTML = (B ? `<div class="matriz-lin"><div class="escala"></div><div class="colunas"><div class="col-cab a">A · ${M.RESPOSTAS[st.a]}</div><div class="col-cab b">B · ${M.RESPOSTAS[st.b]}</div></div></div>` : '') +
      M.ESCALAS.map(e => `<div class="matriz-lin" data-esc="${e.id}"><div class="escala"><b>${e.rot}</b><span>${e.sub}</span>${modo === 'releitura' ? `<span class="q">${PERGUNTAS[e.id]}</span>` : ''}</div><div class="colunas"><div class="coluna">${cels(A.escalas[e.id], B?.escalas[e.id])}</div>${B ? `<div class="coluna">${cels(B.escalas[e.id], A.escalas[e.id])}</div>` : ''}</div></div>`).join('');
    if (B) {
      const mud = M.comparar(st.a, st.b, cond);
      const porEsc = M.ESCALAS.map(e => ({e, l: mud.filter(m => m.escala === e.id)})).filter(x => x.l.length);
      const est = porEsc.map(({e, l}) => ({e, l: l.filter(m => m.de !== m.para)})).filter(x => x.l.length);
      rs.innerHTML = `<b>De ${M.RESPOSTAS[st.a]} para ${M.RESPOSTAS[st.b]}:</b><ul>` + est.map(({e, l}) => `<li><b>${e.rot}</b>: ${l.map(m => `${m.sis.toLowerCase()} passa de “${M.ESTADOS[m.de].rot}” para “${M.ESTADOS[m.para].rot}”`).join('; ')}</li>`).join('') + `</ul>` + (() => { const so = mud.filter(m => m.de === m.para).map(m => m.sis); return so.length ? `<p style="margin:6px 0">Mesmo estado, conteúdo diferente (abra a linha): ${so.join(', ')}.</p>` : ''; })() + `<span class="muted">Linhas contornadas mudam de estado; linhas apagadas são idênticas. Nada é somado.</span>`;
      rs.hidden = false;
    } else rs.hidden = true;
  }
  root._dispositivo = {st, render};
  render();
  return root._dispositivo;
}
$$('[data-modo]').forEach(r => { if (r.classList.contains('demo')) dispositivos.push(Dispositivo(r)); });
// releitura: recupera a primeira escolha só da memória volátil
const rel = $('#dispositivo-releitura');
new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const d = rel._dispositivo;
  if (memoria.primeira && !d.st.a) {
    d.st.a = memoria.primeira; d.st.b = memoria.primeira === 'extrair' ? 'eliminar' : 'extrair'; d.render();
    $('.lembranca', rel).textContent = `Na abertura, você olhou primeiro para “${M.RESPOSTAS[memoria.primeira]}”. Isso ficou só na memória desta aba. Compare com outra resposta, agora com a pergunta de cada escala ao lado.`;
  }
}), {threshold: .15}).observe(rel);

// ═════════════ E-02 · circuito + Fulton ═════════════
const CIRC = {
  captura: ['Captura', 'Neutralizar sem matar: sono ou imobilização. A interrupção é temporária, e o alvo pode acordar.', ['ECP-002', 'ECP-003', 'F02']],
  extracao: ['Extração', 'Uma tentativa que consome recurso. O sucesso depende do estado do alvo, do clima e da Unidade de Apoio. Tentativa não é contratação.', ['ECP-005', 'ECP-019', 'F02', 'F24']],
  ingresso: ['Ingresso', 'Possível, não garantido: o recruta pode aguardar, ir para a enfermaria ou substituir alguém num departamento lotado.', ['ECP-020', 'ECP-022', 'F24']],
  desenvolvimento: ['Desenvolvimento', 'Pessoal e recursos destravam projetos. Um especialista pode importar mais que uma nota global alta.', ['ECP-010', 'ECP-021', 'F03', 'F24']],
  campo: ['Campo', 'Novos equipamentos mudam o que é possível fazer na missão seguinte. As consequências de uma missão viram condições das próximas.', ['ECP-010', 'ECP-017', 'F03']]
};
function circInfo(k){
  const [t, d, r] = CIRC[k];
  $$('#circuito .no').forEach(n => n.classList.toggle('ativo', n.dataset.no === k));
  $('#circ-info').innerHTML = `<h4>${t}</h4><p>${d}</p><p class="refs"><span>Fontes</span>${r.map(refLink).join('')}</p>`;
}
$$('#circuito .no').forEach(n => {
  n.addEventListener('click', () => circInfo(n.dataset.no));
  n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); circInfo(n.dataset.no); } });
});
$('#btn-fulton')?.addEventListener('click', e => {
  const ordem = Object.keys(CIRC), dot = $('#fulton-dot'), btn = e.currentTarget;
  btn.disabled = true; let i = 0;
  const pos = k => { const r = $(`#circuito .no[data-no="${k}"] rect`); return [+r.getAttribute('x') + 74, +r.getAttribute('y') - 6]; };
  const passo = () => {
    if (i >= ordem.length) { dot.setAttribute('opacity', 0); btn.disabled = false; return; }
    const [x, y] = pos(ordem[i]); dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('opacity', 1);
    circInfo(ordem[i]); i++; setTimeout(passo, calmo ? 0 : 1300);
  };
  dot.style.transition = calmo ? 'none' : 'cx 1s ease, cy 1s ease'; passo();
});

// ═════════════ dados (labs que dependem de JSON) ═════════════
Promise.all(['scores', 'hero_demon', 'recruitment'].map(json)).then(([scores, hd, rec]) => {
  lab07(rec); primeiraMorte(); casos(scores); lab01(scores); lab03(hd);
}).catch(() => {
  $$('#lab01, #lab03, #lab07, #primeira-morte .so-js').forEach(x => x.insertAdjacentHTML('afterbegin', '<p class="nota"><b>Os dados não carregaram.</b> Abra a página por um servidor HTTP (veja LEIA.md) ou use as tabelas estáticas abaixo.</p>'));
});

// ═════════════ LAB-07 · recrutamento ═════════════
function lab07(rec){
  const ex = rec.example;
  const cen = {A: {...ex}, B: {...ex, p: .5, q: null}};
  const CAMPOS = [['n', 'Tentativas (n)', 1, 0], ['p', 'Prob. de sucesso p (0–1)', .05, 0], ['q', 'Prob. de ingresso q (vazio = ND)', .05, 0], ['cost', 'GMP por tentativa', 10, 0], ['seconds', 'Segundos por tentativa', 1, 0]];
  for (const k of ['A', 'B']) {
    const box = $(`#lab07 [data-cen="${k}"]`);
    $('.campos', box).innerHTML = CAMPOS.map(([c, r, s, min]) => `<label class="campo">${r}<input type="number" data-c="${c}" step="${s}" min="${min}" value="${cen[k][c] ?? ''}"></label>`).join('') +
      `<label class="chk"><input type="checkbox" data-c="eligible" ${cen[k].eligible ? 'checked' : ''}> alvo elegível</label>`;
    box.addEventListener('input', e => {
      const c = e.target.dataset.c; if (!c) return;
      cen[k][c] = c === 'eligible' ? e.target.checked : e.target.value === '' ? (c === 'q' ? null : NaN) : Number(e.target.value);
      if (c === 'n' && e.target.value !== '') cen[k].n = Number(e.target.value);
      draw(k);
    });
    draw(k);
  }
  function draw(k){
    const box = $(`#lab07 [data-cen="${k}"]`), r = M.recruit(cen[k]);
    const f = $('.funil', box), s = $('.saidas', box);
    if (r === null) { f.innerHTML = '<p class="nota">Entrada inválida: probabilidades entre 0 e 1, valores não negativos, n inteiro.</p>'; s.innerHTML = ''; return; }
    if (!r.available) { f.innerHTML = '<p class="nota"><b>Alvo inelegível:</b> tentativa indisponível. Nada é cobrado nem simulado.</p>'; s.innerHTML = ''; return; }
    const n = cen[k].n || 0, w = v => n > 0 && v !== null ? Math.min(100, v / n * 100) : 0;
    const bar = (rot, v, txt) => `<div class="barra"><span>${rot}</span><span class="trilho"><span class="enche${v === null ? ' nd' : ''}" style="width:${w(v)}%"></span></span><span class="v">${txt}</span></div>`;
    f.innerHTML = bar('Tentativas', n, num(n)) + bar('Sucessos esp.', r.expectedSuccess, num(r.expectedSuccess, 2)) + bar('Ingressos esp.', r.expectedActive, r.expectedActive === null ? 'sem dado' : num(r.expectedActive, 2));
    const u = v => v === null ? 'indefinido' : num(v, 2) + ' GMP';
    s.innerHTML = `<dt>Custo total</dt><dd>${num(r.totalCost)} GMP</dd><dt>Tempo das tentativas</dt><dd>${num(r.totalTime)} s</dd><dt>Custo por sucesso</dt><dd>${u(r.costPerSuccess)}</dd><dt>Custo por ingresso</dt><dd>${r.expectedActive === null ? 'sem dado' : u(r.costPerActive)}</dd>`;
  }
  const ctx = {capacidade: 'desconhecida', atributos: 'nd', relevancia: 'nd', contrato: false};
  const notas = () => { $('#lab07-notas').innerHTML = M.contextoRecruta(ctx).map(t => `<li>${t}</li>`).join(''); };
  $('#lab07-ctx').addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; ctx[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; notas(); });
  notas();
}

// ═════════════ E-03 · primeira morte ═════════════
function primeiraMorte(){
  const box = $('#primeira-morte'); let d = 0, perf = true;
  const ctrl = $('.ctrl', box);
  ctrl.insertAdjacentHTML('beforeend', [0, 1, 2].map(i => `<button class="op" type="button" data-d="${i}" aria-pressed="${i === 0}">${i}</button>`).join(''));
  ctrl.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; d = +b.dataset.d; draw(); });
  $('.pm-perf', box).addEventListener('change', e => { perf = !e.target.checked; draw(); });
  function draw(){
    $$('[data-d]', ctrl).forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === d));
    const t = M.trilhaMortes(600, perf);
    $('.mortes', box).innerHTML = t.map(x => `<div class="morte${x.mortes === d ? ' atual' : ''}"><span>${x.mortes} morte${x.mortes === 1 ? '' : 's'}</span><b>${num(x.possiveis)}</b><span>bônus possíveis</span><span class="delta">${x.mortes === 0 ? 'referência' : x.marginal ? sinal(x.marginal) + ' possíveis' : '0 adicional'}</span></div>`).join('');
  }
  draw();
}

// ═════════════ E-03 · casos F04/F16 ═════════════
function barrasSVG(doc, cf){
  const X = v => 90 + v / 200000 * 490;
  return `<svg viewBox="0 0 600 150" role="img" aria-label="Caso: ${num(doc)} pontos; sem os dois bônus sem mortes: ${num(cf)}. Limiar de S: 130.000."><line class="eixo" x1="90" y1="120" x2="580" y2="120"/>${[0, 50000, 100000, 150000, 200000].map(v => `<text x="${X(v)}" y="138" text-anchor="middle">${v / 1000}k</text>`).join('')}
<rect class="b-doc" x="90" y="22" height="32" width="${X(doc) - 90}"/><text x="84" y="43" text-anchor="end">caso</text><text x="${X(doc) + 6}" y="43">${num(doc)}</text>
<rect class="b-cf" x="90" y="70" height="32" width="${X(cf) - 90}"/><text x="84" y="91" text-anchor="end">sem 2 bônus</text><text x="${X(cf) + 6}" y="91">${num(cf)}</text>
<line class="limiar" x1="${X(130000)}" y1="8" x2="${X(130000)}" y2="120"/><text x="${X(130000) + 4}" y="14" style="fill:var(--verm-2)">S ≥ 130k</text></svg>`;
}
function casos(scores){
  const ctrl = $('#caso-f04 .ctrl');
  ctrl.addEventListener('click', e => {
    const b = e.target.closest('[data-caso]'); if (!b) return;
    $$('[data-caso]', ctrl).forEach(x => x.setAttribute('aria-pressed', x === b));
    const p = scores.presets.find(x => x.id === b.dataset.caso);
    const all = {referenceSeconds: p.referenceSeconds, base: p.base, noKills: true, noCombatAlert: true, noReflex: true, noRetries: true, rated: true, capA: false};
    const doc = M.score(all), cf = M.score({...all, noKills: false});
    $('#barras').innerHTML = barrasSVG(doc.total, cf.total);
    $('#rank-caso').innerHTML = `${doc.rank}<small>${cf.rank === 'S' ? 'os dois valores superam 130.000' : 'contrafactual: ' + cf.rank}</small>`;
    $('#nota-caso').innerHTML = `${p.id}: ${num(doc.total)} pontos (duração ${p.duration}, tempo de referência ${p.referenceSeconds} s, k = 1; Codename na tela: ${p.codename}). Sem No Kills (5.000) e Perfect Stealth, No Kills (20.000), mantendo artificialmente o resto: ${num(cf.total)}. <b>É um contrafactual aritmético, não uma segunda execução.</b> ${refLink(p.id)}`;
  });
}

// ═════════════ LAB-01 · simulador de notas ═════════════
function lab01(scores){
  const box = $('#lab01');
  const PRE = Object.fromEntries(scores.presets.map(p => [p.id, {base: p.base, referenceSeconds: p.referenceSeconds}]));
  PRE.zero = {base: 0, referenceSeconds: 1200};
  const st = {...PRE.F04, noKills: true, noCombatAlert: true, noReflex: true, noRetries: true, rated: true, capA: false, clamp: false};
  const NOMES = Object.fromEntries(scores.bonuses.map(b => [b.id, b]));
  const sync = () => $$('[data-k]', box).forEach(i => { if (i.type === 'checkbox') i.checked = !!st[i.dataset.k]; else i.value = Number.isFinite(st[i.dataset.k]) ? st[i.dataset.k] : ''; });
  box.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; st[k] = e.target.type === 'checkbox' ? e.target.checked : (e.target.value === '' ? NaN : Number(e.target.value)); draw(); });
  $('.ctrl', box).addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; Object.assign(st, PRE[b.dataset.p]); sync(); draw(); });
  function draw(){
    const r = M.score(st), rk = $('.rank-grande', box);
    if (!r) {
      $('.bonus-lista', box).innerHTML = '<li><span>—</span><span>Entrada inválida: T<sub>S</sub> deve ser positivo e a base, finita.</span><span class="v">ND</span></li>';
      $('.soma', box).innerHTML = ''; rk.className = 'rank-grande na'; rk.innerHTML = 'indeterminado<small>entrada inválida</small>'; return;
    }
    $('.bonus-lista', box).innerHTML = Object.entries(r.bonuses).map(([id, v]) => `<li class="${v ? '' : 'off'}"><span class="mono">${id}</span><span>${NOMES[id].name}${NOMES[id].scaled ? ` <span class="muted">(${num(NOMES[id].base)} × ${num(r.k, 2)})</span>` : ''}</span><span class="v">${v ? '+' + num(v) : 'não elegível'}</span></li>`).join('');
    $('.soma', box).innerHTML = `<span>k = <b>${num(r.k, 2)}</b></span><span>total do modelo = <b>${num(r.total)}</b></span>`;
    if (r.rank === null) { rk.className = 'rank-grande na'; rk.innerHTML = 'não aplicável<small>missão sem avaliação</small>'; }
    else { rk.className = 'rank-grande'; rk.innerHTML = `${r.rank}<small>${st.capA && r.total >= 130000 ? 'limitado a A' : 'modelo parcial'}</small>`; }
  }
  sync(); draw();
}

// ═════════════ E-04 · janela móvel ═════════════
(function janela(){
  const reg = (oct, bear) => ({counts: [0, bear, oct, ...Array(17).fill(0)], headshots: 0, perfect: false, simple: false});
  const INI = [reg(8, 0), reg(2, 0), reg(0, 5)], NOVO = reg(0, 4);
  let w = INI.slice(), avancou = false;
  const box = $('#janela-demo');
  function draw(novo){
    const cards = $$('.registro', box);
    w.forEach((r, i) => {
      const c = cards[i];
      c.querySelector('h5').textContent = `REGISTRO ${i + 1}${i === 0 ? ' · mais antigo' : i === 2 ? ' · mais recente' : ''}`;
      const v = c.querySelectorAll('.c b'); v[0].textContent = r.counts[2]; v[1].textContent = r.counts[1]; v[2].textContent = r.counts[0];
      c.classList.toggle('novo', !!novo && i === 2);
    });
    const res = M.codename({progressed: true, assistance: false, window: w});
    const possui = $('#j-possui').checked, peca = M.newPiece(possui, true);
    $('#emb-nome').textContent = res.name;
    $('#emb-txt').textContent = res.name.slice(0, 3);
    $('#emb-peca').textContent = `OCTOPUS ${res.totals[2]} × BEAR ${res.totals[1]} × PUMA ${res.totals[0]}`;
    $$('#pecas .peca-arc').forEach((p, i) => p.setAttribute('fill-opacity', i % 2 === 0 ? .55 : (peca ? .9 : .18)));
    $('#j-saida').innerHTML = `<b>Título:</b> ${res.name} (máximo único na janela). <b>Aquisição inédita:</b> ${peca ? 'possível, se os critérios de aquisição forem satisfeitos' : 'não; o título pode reaparecer sem acrescentar a peça'}. <span class="muted">Duas saídas distintas: repetir o repertório mantém o nome; colecionar pode favorecer outro.</span>`;
    $('#j-avanca').disabled = avancou;
  }
  $('#j-avanca')?.addEventListener('click', () => { w = M.advance(w, NOVO, true); avancou = true; draw(true); });
  $('#j-reset')?.addEventListener('click', () => { w = INI.slice(); avancou = false; draw(); });
  $('#j-possui')?.addEventListener('change', () => draw());
  draw();
})();

// ═════════════ LAB-02 · classificador completo ═════════════
(function lab02(){
  const box = $('#lab02'); if (!box) return;
  const vazio = () => ({counts: Array(20).fill(0), headshots: 0, perfect: false, simple: false});
  const ct10 = () => { const r = o => { const x = vazio(); Object.assign(x.counts, o); return x; }; return [r({2: 8}), r({2: 2}), r({1: 5})]; };
  let w = ct10(); const ctx = {progressed: true, assistance: false};
  const grid = $('.contagens', box);
  function build(){
    let h = `<span class="cab">classe</span><span class="cab">reg. 1</span><span class="cab">reg. 2</span><span class="cab">reg. 3</span><span class="cab" style="text-align:right">total</span>`;
    M.names.forEach((n, i) => { const x = i > 2 ? ' class="extra"' : ''; h += `<label for="c-${i}-0"${x}>${n}</label>` + [0, 1, 2].map(j => `<input${x} id="c-${i}-${j}" type="number" min="0" max="255" step="1" data-r="${j}" data-i="${i}" value="${w[j].counts[i] ?? ''}" aria-label="${n}, registro ${j + 1}">`).join('') + `<span class="tot${i > 2 ? ' extra' : ''}" data-t="${i}"></span>`; });
    h += `<label>headshots</label>` + [0, 1, 2].map(j => `<input type="number" min="0" step="1" data-r="${j}" data-h="1" value="${w[j].headshots ?? ''}" aria-label="headshots, registro ${j + 1}">`).join('') + '<span></span>';
    for (const f of ['perfect', 'simple']) h += `<label>flag ${f === 'perfect' ? 'perfeito' : 'simples'}</label>` + [0, 1, 2].map(j => `<input type="checkbox" data-r="${j}" data-f="${f}" ${w[j][f] ? 'checked' : ''} aria-label="flag ${f === 'perfect' ? 'perfeito' : 'simples'}, registro ${j + 1}" style="width:18px;height:18px">`).join('') + '<span></span>';
    grid.innerHTML = h; draw();
  }
  grid.addEventListener('input', e => {
    const t = e.target, j = +t.dataset.r; if (Number.isNaN(j)) return;
    const v = t.value === '' ? null : Number(t.value);
    if (t.dataset.f) w[j][t.dataset.f] = t.checked; else if (t.dataset.h) w[j].headshots = v; else w[j].counts[+t.dataset.i] = v;
    draw();
  });
  $$('input[data-k]', box).forEach(i => i.addEventListener('change', () => { ctx[i.dataset.k] = i.checked; draw(); }));
  $('#l2-todas').addEventListener('change', e => $('.rolagem', box).classList.toggle('simples', !e.target.checked));
  $('#l2-avanca').addEventListener('click', () => { w = M.advance(w, vazio(), true); build(); });
  $('#l2-oct').addEventListener('click', () => { w = ct10(); build(); });
  $('#l2-zero').addEventListener('click', () => { w = [vazio(), vazio(), vazio()]; build(); });
  function draw(){
    const {res, passos} = M.trilhaCodename({...ctx, window: w});
    $('.trilha', box).innerHTML = passos.map(p => `<li class="${p.st}" title="${p.q}">${p.id === 'MAX' ? 'máximo único' : p.id}${p.st === 'sim' ? ' ✓' : ''}</li>`).join('');
    const tot = M.names.map((_, i) => w.reduce((a, r) => a + (Number.isInteger(r.counts[i]) ? r.counts[i] : NaN), 0));
    const mx = Math.max(...tot.filter(Number.isFinite));
    $$('.tot', grid).forEach(s => { const v = tot[+s.dataset.t]; s.textContent = Number.isFinite(v) ? v : '–'; s.classList.toggle('max', v === mx && mx > 0); });
    const out = $('.resumo', box);
    if (!res) { out.innerHTML = '<b>Não dá para classificar.</b> Falta um valor necessário, ou há valor fora de 0–255. O modelo não completa lacunas com zero.'; return; }
    let t = `<b>Nome: ${res.name}</b>`;
    if (res.ratio !== undefined) t += `<br>Headshots ÷ neutralizações = ${num(res.ratio, 3)} ${res.ratio >= .9 ? '≥' : '<'} 0,9.`;
    if (res.winners && res.winners.length > 1) t += `<br>Empate no máximo (${mx}) entre ${res.winners.join(', ')}.`;
    out.innerHTML = t;
  }
  build();
})();

// ═════════════ E-05 · dois eixos ═════════════
(function doisEixos(){
  const ctrl = $('#dois-eixos .ctrl'); if (!ctrl) return;
  const vis = {A: true, B: true};
  ctrl.addEventListener('click', e => {
    const b = e.target.closest('[data-cen]'); if (!b) return;
    vis[b.dataset.cen] = !vis[b.dataset.cen]; b.setAttribute('aria-pressed', vis[b.dataset.cen]);
    const g = $('#eixos-dados'); const els = [...g.children];
    // ordem: traj A, traj B, ponto A, rótulo A, ponto B, rótulo B
    [0, 2, 3].forEach(i => els[i].style.display = vis.A ? '' : 'none');
    [1, 4, 5].forEach(i => els[i].style.display = vis.B ? '' : 'none');
  });
})();

// ═════════════ LAB-03 · acumulador H/D ═════════════
function lab03(hd){
  const box = $('#lab03'); let hist = [];
  const evs = hd.events, RANK = hd.rank_heroism;
  const PRE = {A: [{id: 'Rank S', heroism: RANK.S, demon: 0}, evs.find(e => e.id === 'HD-01')], B: [{id: 'Rank A', heroism: RANK.A, demon: 0}, evs.find(e => e.id === 'HD-04')]};
  const f = v => v === null ? 'sem dado' : sinal(v);
  $('[data-tipo=rank]', box).innerHTML = Object.entries(RANK).map(([k, v]) => `<button class="op" type="button" data-rank="${k}">Rank ${k}<small>H +${num(v)}</small></button>`).join('');
  function eventos(){
    const inc = $('#hd02').checked;
    $('[data-tipo=hd]', box).innerHTML = evs.filter(e => e.id !== 'HD-02' || inc).map(e => `<button class="op" type="button" data-ev="${e.id}" title="${esc(e.source)}">${e.id} · ${esc(e.event)}<small>H ${f(e.heroism)} · D ${f(e.demon)}${e.status !== 'codigo_comunitario' ? ' · provisório' : ''}</small></button>`).join('');
  }
  $('#hd02').addEventListener('change', eventos);
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rank) hist.push({id: 'Rank ' + b.dataset.rank, heroism: RANK[b.dataset.rank], demon: 0});
    else if (b.dataset.ev) hist.push(evs.find(x => x.id === b.dataset.ev));
    else if (b.dataset.preset) hist = PRE[b.dataset.preset].slice();
    else if (b.id === 'l3-desfaz') hist.pop();
    else if (b.id === 'l3-reset') hist = [];
    else return;
    draw();
  });
  function draw(){
    const a = M.accumulate(hist);
    $('.soma', box).innerHTML = `<span class="h">Heroism (soma conhecida)<br><b>${sinal(a.heroism)}</b>${a.heroismUnknown ? ` <span class="muted">· parcial: ${a.heroismUnknown} sem dado</span>` : ''}</span><span class="d">Demon Points (soma conhecida)<br><b>${sinal(a.demon)}</b>${a.demonUnknown ? ` <span class="muted">· parcial: ${a.demonUnknown} sem dado</span>` : ''}</span>`;
    $('.historico', box).innerHTML = hist.length ? hist.map((e, i) => `<li><span>${i + 1}. ${esc(e.id)}${e.event ? ' · ' + esc(e.event) : ''}</span><span>H ${f(e.heroism)} · D ${f(e.demon)}</span></li>`).join('') : '<li><span class="muted">Nenhum evento. A origem (0,0) é uma referência arbitrária.</span></li>';
    // trajetória
    let h = 0, d = 0; const pts = [[0, 0]];
    for (const e of hist) { if (Number.isFinite(e.heroism)) h += e.heroism; if (Number.isFinite(e.demon)) d += e.demon; pts.push([h, d]); }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(-200, ...xs), x1 = Math.max(400, ...xs), yM = Math.max(100, ...ys.map(Math.abs));
    const X = v => 50 + (v - x0) / (x1 - x0) * 420, Y = v => 150 - v / yM * 120;
    const parcial = a.heroismUnknown || a.demonUnknown, [lx, ly] = pts[pts.length - 1];
    $('#l3-eixos').innerHTML = `<svg viewBox="0 0 500 300" role="img" aria-label="Trajetória acumulada: Heroism ${sinal(a.heroism)}, Demon Points ${sinal(a.demon)}${parcial ? ', soma parcial com eventos ND' : ''}.">
<line class="ax" x1="40" y1="${Y(0)}" x2="480" y2="${Y(0)}"/><line class="ax" x1="${X(0)}" y1="20" x2="${X(0)}" y2="280"/>
<text x="480" y="${Y(0) - 6}" text-anchor="end">Heroism →</text><text x="${X(0) + 5}" y="16">↑ Demon</text>
<polyline class="traj" points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}"/>
${pts.slice(1).map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="2.5" class="pc"/>`).join('')}
<circle cx="${X(lx)}" cy="${Y(ly)}" r="7" ${parcial ? 'fill="none" stroke="var(--ambar)" stroke-width="2"' : 'class="pa"'}/>
<text x="${X(lx)}" y="${Y(ly) - 12}" text-anchor="middle">(${sinal(lx)}, ${sinal(ly)})${parcial ? ' incompleto' : ''}</text></svg>`;
  }
  eventos(); draw();
}

// ═════════════ LAB-08 · dois percursos ═════════════
(function lab08(){
  const box = $('#lab08-ctrl'); if (!box) return;
  const st = {alternativas: 'nd', alteracao: 'nd', avaliacao: 'nd', numeros: false};
  const FICT = {A: 12, B: 3};
  const tira = t => t.replace(/^(Alternativas|Relação instrumental com recursos|Identificação individual|Avaliação formal):\s*/, '').replace(/^ND\.$/, 'sem dado.');
  box.addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; st[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; draw(); });
  $('#revela-dims').addEventListener('click', e => { const d = $('#dims'); d.hidden = !d.hidden; e.currentTarget.setAttribute('aria-expanded', !d.hidden); });
  function draw(){
    const R = {};
    for (const t of ['A', 'B']) {
      const r = R[t] = M.narrativa({trajetoria: t, alternativas: st.alternativas, alteracao: st.alteracao, avaliacao: st.avaliacao, recrutas: st.numeros ? FICT[t] : null});
      $(`.saida-${t}`).innerHTML = `<dl class="arc"><dt>recrutas</dt><dd>${esc(semDado(r.recrutas))}</dd></dl>
<p class="ctrl-rot" style="margin:6px 0 0">No contexto X</p><ul class="opcoes">${r.opcoes.map(o => `<li class="${o.disponivel || o.rotulo === 'ND' ? '' : 'off'}"><span>${esc(o.r)}</span><span class="mono">${esc(semDado(o.rotulo))}</span></li>`).join('')}</ul>
<dl class="arc"><dt>recursos</dt><dd>${esc(semDado(r.recursos))}</dd><dt>rank</dt><dd>${esc(semDado(r.rank))}</dd></dl>`;
    }
    $('#dims').innerHTML = R.A.dimensoes.map((d, i) => `<li><b>${{alternativas: 'Alternativas', instrumental: 'Relação instrumental', identificacao: 'Identificação individual', avaliacao: 'Avaliação formal'}[d.id]}</b><br>${d.t !== R.B.dimensoes[i].t ? `A: ${esc(tira(d.t))}<br>B: ${esc(tira(R.B.dimensoes[i].t))}` : esc(tira(d.t))}</li>`).join('') + `<li style="grid-column:1/-1;border-color:var(--verm)">${esc(R.A.limites)}</li>`;
  }
  draw();
})();

// ═════════════ Atlas · cinco relógios + filtros ═════════════
(function atlas(){
  const svg = $('#relogios-svg'); if (!svg) return;
  const cards = $$('#cards .card'), cont = $('#contagem-cards'), painel = $('#no-painel');
  const filtro = {classe: '', ev: '', tempo: '', ids: null}; let todos = false;
  $('#ver-todos').addEventListener('click', e => { todos = !todos; e.currentTarget.textContent = todos ? 'Mostrar menos ▴' : 'Ver todas as contingências ▾'; aplica(); });
  function aplica(){
    let n = 0;
    cards.forEach(c => {
      const ok = (!filtro.classe || c.dataset.classe === filtro.classe) && (!filtro.ev || c.dataset.ev.split(' ').includes(filtro.ev)) && (!filtro.tempo || c.dataset.tempo === filtro.tempo) && (!filtro.ids || filtro.ids.includes(c.dataset.id));
      const filtrado = filtro.classe || filtro.ev || filtro.tempo || filtro.ids;
      const ver = ok && (todos || filtrado || n < 6);
      c.classList.toggle('oculto', !ver); if (ok) n++;
    });
    const filtrado = filtro.classe || filtro.ev || filtro.tempo || filtro.ids;
    $('#ver-todos').hidden = !!filtrado;
    cont.textContent = filtrado ? `${n} de ${cards.length} contingências.` : `${cards.length} contingências${todos ? '' : '; mostrando 6'}.`;
  }
  $('#filtros').addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    filtro[b.dataset.f] = b.dataset.v;
    $$(`[data-f="${b.dataset.f}"]`).forEach(x => x.setAttribute('aria-pressed', x === b));
    aplica();
  });
  const nos = $$('.no', svg), arestas = $$('.aresta', svg);
  function escolhe(no){
    const k = no.dataset.no, ativo = no.classList.contains('ativo');
    nos.forEach(n => n.classList.remove('ativo'));
    if (ativo) { filtro.ids = null; arestas.forEach(a => a.classList.remove('esmaece', 'real')); nos.forEach(n => n.classList.remove('esmaece')); painel.hidden = true; aplica(); return; }
    no.classList.add('ativo');
    const viz = new Set([k]);
    arestas.forEach(a => { const lig = a.dataset.de === k || a.dataset.para === k; a.classList.toggle('esmaece', !lig); a.classList.toggle('real', lig); if (lig) { viz.add(a.dataset.de); viz.add(a.dataset.para); } });
    nos.forEach(n => n.classList.toggle('esmaece', !viz.has(n.dataset.no)));
    const ids = no.dataset.ids.split(' ');
    filtro.ids = ids.filter(i => i.startsWith('ECP-')).length ? ids.filter(i => i.startsWith('ECP-')) : null;
    painel.hidden = false;
    painel.innerHTML = `<b>${esc(no.textContent)}</b>: registros relacionados ${ids.map(refLink).join(' ')}. ${filtro.ids ? `A matriz abaixo mostra só ${filtro.ids.length} ECP.` : 'Sem ECP direto; veja as referências.'} <button class="op" type="button" id="limpa-no" style="min-height:30px;padding:4px 10px;margin-left:6px">mostrar tudo</button>`;
    $('#limpa-no').onclick = () => escolhe(no);
    aplica();
  }
  nos.forEach(n => {
    n.addEventListener('click', () => escolhe(n));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolhe(n); } });
  });
  const MODOS = {acao: ['evento'], missao: ['missao', 'janela_movel'], historia: ['campanha', 'narrativa'], '': []};
  $('#rel-modos').addEventListener('click', e => {
    const b = e.target.closest('[data-modo]'); if (!b) return;
    $$('#rel-modos [data-modo]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.col-fundo', svg).forEach(c => c.classList.toggle('foco', MODOS[b.dataset.modo].includes(c.dataset.col)));
  });
  aplica();
})();

// ═════════════ codec: chamadas abertas, sintonia e modal ═════════════
$$('details.codec').forEach(d => d.addEventListener('toggle', () => { if (d.open) { memoria.codecs.add(d.id); memoria.labs = memoria.codecs.size; } }));
const CHAMADAS = {
  '141.07': [
    ['PROFESSOR', 'Você achou a frequência no verso da caixa. Num jogo de 1998 isso era um enigma. Aqui é só um lembrete: ler as instruções também é comportamento sob controle de estímulos.'],
    ['GATO', 'Miau. Ele quer dizer que o verso da caixa funcionou como estímulo discriminativo.'],
    ['PROFESSOR', 'Talvez. Para afirmar isso eu precisaria de uma linha de base. Por enquanto, é só uma consequência programada: alguém escondeu, você encontrou.'],
    ['PROFESSOR', 'Uma última coisa. O jogo lembra cada soldado que você poupou ou matou. Esta página não lembra nada. Quando você fechar a aba, tudo some.'],
    ['GATO', 'Inclusive as ovelhas que subiram de balão.']
  ],
  '140.85': [['GATO', 'Essa frequência é de outro jogo, de outra base. Tente a que está impressa no verso da caixa deste volume.']],
  '140.15': [['GATO', 'Clássica. Mas não é esta. O número que você procura está no verso da caixa.']]
};
const modal = $('#codec-modal');
function chamar(freq){
  const c = CHAMADAS[freq];
  $('#cm-tit').textContent = freq;
  $('#cm-corpo').innerHTML = (c || [['…', 'Só estática. Ninguém nesta frequência.']]).map(([q, t]) => `<p><span class="quem">${q}</span>${t}</p>`).join('');
  modal.showModal?.();
}
$('#cm-fecha')?.addEventListener('click', () => modal.close());
$('#sintonia')?.addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#freq-in').value.replace(',', '.').trim(), f = Number(v).toFixed(2);
  memoria.freq++;
  if (!/^\d{3}([.,]\d{1,2})?$/.test(v)) { $('#freq-out').textContent = 'Formato: 000.00'; return; }
  $('#freq-out').textContent = CHAMADAS[f] ? 'Chamada recebida.' : 'Sem sinal.';
  if (CHAMADAS[f]) chamar(f);
});

// ═════════════ caixa de papelão ═════════════
(function papelao(){
  const cx = $('#papelao'), av = $('#aviso-caixa'); if (!cx) return;
  let t;
  if (!calmo) addEventListener('scroll', () => {
    clearTimeout(t); cx.style.opacity = '.35';
    t = setTimeout(() => { cx.style.opacity = '1'; cx.style.left = Math.round(14 + Math.random() * Math.max(0, innerWidth - 90)) + 'px'; }, 700);
  }, {passive: true});
  cx.addEventListener('click', () => {
    memoria.caixa++; cx.classList.add('visto');
    av.innerHTML = `<b>! Encontrado</b>Na Mother Base, até um esconderijo de papelão sai de um projeto de P&amp;D, e P&amp;D depende de pessoal recrutado. Seu esconderijo também tem história de reforçamento. ${refLink('ECP-010')} ${refLink('ECP-017')}<br><button type="button">voltar a se esconder</button>`;
    av.hidden = false; $('button', av).focus();
    $('button', av).onclick = () => { av.hidden = true; cx.classList.remove('visto'); cx.focus(); };
  });
})();

// ═════════════ registro volátil (fecho) ═════════════
$('#mostra-registro')?.addEventListener('click', e => {
  const c = $('#registro-conteudo'), btn = e.currentTarget;
  const linhas = [
    memoria.primeira ? `Na abertura, você olhou primeiro para: ${M.RESPOSTAS[memoria.primeira]}.` : 'Você não escolheu nada na abertura. Também é uma resposta, e a página não a trata como dado.',
    `Comparações de pares de respostas: ${memoria.comparacoes}.`,
    `Chamadas do Professor atendidas: ${memoria.labs}${memoria.labs === 0 ? ' (ele entende)' : ''}.`,
    `Caixa de papelão encontrada: ${memoria.caixa ? 'sim' : 'ainda não'}.`,
    `Tentativas de sintonizar o codec: ${memoria.freq}.`
  ];
  c.innerHTML = `<p style="margin:12px 0 0">Deixe-me ver…</p><ul>${linhas.map(l => `<li>${l}</li>`).join('')}</ul><p class="nota">Isto é tudo. Não é dado científico: não há linha de base, delineamento nem consentimento. Não é enviado a lugar nenhum, não fica em cookie nem em armazenamento do navegador, e desaparece quando a aba fecha. Descrever o que alguém fez não diz qual função isso teve para ele.</p><button class="op" type="button" id="apaga-registro">Apagar agora</button>`;
  c.hidden = false; btn.setAttribute('aria-expanded', 'true');
  $('#apaga-registro').onclick = () => {
    Object.assign(memoria, {primeira: null, comparacoes: 0, caixa: 0, freq: 0, labs: 0}); memoria.codecs.clear();
    c.innerHTML = '<p class="nota" style="margin-top:12px">Apagado. A página voltou a não saber nada sobre você.</p>';
  };
});

// links para fontes e contingências abrem o acordeão ou o cartão escondido
function abreAlvo(){
  const el = location.hash && document.getElementById(location.hash.slice(1)); if (!el) return;
  const d = el.closest('details'); if (d && !d.open) d.open = true;
  if (el.classList.contains('card') && el.classList.contains('oculto')) el.classList.remove('oculto');
  el.scrollIntoView({block: 'center'});
}
addEventListener('hashchange', abreAlvo);
