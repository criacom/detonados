/* Detonados CRIACOM · Vol. 06 · Star Ocean: The Second Story R
   app.js — monta todo o volume a partir de data.js (globalThis.BGRE_SO2R), corpus único.
   Nada aqui altera data.js. O checklist do visitante fica no localStorage (criacom.bgre.so2r.v1)
   e nunca se mistura com o estado congelado da campanha do professor. Nenhum dado é enviado. */
(function () {
'use strict';

const D = globalThis.BGRE_SO2R;
if (!D) { document.getElementById('conteudo').innerHTML = '<div class="wrap noscript"><h1>Corpus ausente</h1><p>data.js não carregou.</p></div>'; return; }

/* ================= utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const safeUrl = u => /^https?:\/\//i.test(u) || /^assets\/[\w\-./]+$/.test(u) || /^\.\.\/[\w\-./]+$/.test(u);
const shortUrl = u => { try { const x = new URL(u); return x.hostname.replace(/^www\./, '') + (x.pathname.length > 1 ? '/…' : ''); } catch (e) { return u; } };
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const bus = { h: {}, on(e, f) { (this.h[e] = this.h[e] || []).push(f); }, emit(e, a) { (this.h[e] || []).forEach(f => f(a)); } };
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2600); }

/* ================= índices do corpus ================= */
const SRC = Object.fromEntries(D.sources.map(s => [s.id, s]));
const IMG = Object.fromEntries(D.images.map(i => [i.id, i]));
const IMG_BY_FILE = Object.fromEntries(D.images.map(i => [i.arquivo, i]));
const CHAPTERS = D.chapters;
const CH = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
const CHARS = D.affinityRules.characters; // ordem de desempate documentada
const BLOCKED = D.affinityRules.blockedPairs.map(p => p.slice().sort().join('+'));
const GUIDE = D.guideMarkdown;
const LAB = Object.fromEntries(D.laboratory.map(l => [l.id, l]));
const WISE = ['Gabriel', 'Lucifer', 'Michael', 'Haniel', 'Zadkiel', 'Raphael', 'Camael', 'Metatron', 'Jophiel', 'Zaphkiel'];
const CHAR_COLORS = { Claude: '#ffd166', Rena: '#7fb4ff', Celine: '#c79bff', Bowman: '#7ee0a0', Dias: '#ff8f6b', Precis: '#ff9dcb', Ashton: '#6be3d6', Leon: '#b6e36b', Opera: '#ff7ab8', Ernest: '#c9b38a', Noel: '#9fe8ff', Chisato: '#ffb36b', Welch: '#f6a8ff' };
const PROV_TXT = Object.assign({}, D.editorial.provenance, { SIM: 'simulação didática: valores hipotéticos, não dados', Q: 'não confirmado' });

/* ================= armazenamento do visitante ================= */
const NS = 'criacom.bgre.so2r.v1';
const KNOWN = new Set();           // IDs válidos de checklist (preenchido pelos módulos)
const Store = {
  st: { schema: 1, checked: {}, prefs: { spoilers: false } },
  load() {
    try {
      const raw = localStorage.getItem(NS);
      if (!raw) return;
      const o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        if (o.checked && typeof o.checked === 'object') this.st.checked = o.checked;
        if (o.prefs && typeof o.prefs === 'object') this.st.prefs = Object.assign(this.st.prefs, o.prefs);
      }
    } catch (e) { /* armazenamento indisponível: o site segue funcionando sem persistência */ }
  },
  save() { try { localStorage.setItem(NS, JSON.stringify(this.st)); } catch (e) {} },
  has(id) { return !!this.st.checked[id]; },
  set(id, v) { if (!KNOWN.has(id)) return; if (v) this.st.checked[id] = 1; else delete this.st.checked[id]; this.save(); bus.emit('check', id); },
  count(ids) { return ids.reduce((n, id) => n + (this.st.checked[id] ? 1 : 0), 0); },
  pref(k, v) { if (v === undefined) return this.st.prefs[k]; this.st.prefs[k] = v; this.save(); }
};
Store.load();

function exportProgress() {
  const ids = Object.keys(Store.st.checked).filter(id => KNOWN.has(id)).sort();
  const blob = new Blob([JSON.stringify({ app: 'criacom.bgre.so2r', schema: 1, corpus: D.meta.version, exported: new Date().toISOString(), checked: ids }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'so2r-progresso-visitante.json';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast(`Progresso exportado: ${ids.length} marcações.`);
}
function importProgress() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return;
    if (f.size > 200000) { toast('Arquivo grande demais para um progresso.'); return; }
    f.text().then(txt => {
      let o; try { o = JSON.parse(txt); } catch (e) { toast('JSON inválido.'); return; }
      if (!o || o.app !== 'criacom.bgre.so2r' || !Array.isArray(o.checked)) { toast('Este arquivo não é um progresso do Vol. 06.'); return; }
      const ok = o.checked.filter(id => typeof id === 'string' && KNOWN.has(id));
      const bad = o.checked.length - ok.length;
      Store.st.checked = {}; ok.forEach(id => { Store.st.checked[id] = 1; }); Store.save();
      bus.emit('check', '*');
      toast(`Importado: ${ok.length} marcações${bad ? `, ${bad} IDs desconhecidos ignorados` : ''}.`);
    });
  };
  inp.click();
}
/* confirmação em dois toques, dentro da página (funciona também em molduras que bloqueiam confirm) */
function clearProgress(btn) {
  if (!btn.dataset.armed) {
    btn.dataset.armed = '1'; btn.dataset.lbl = btn.textContent; btn.textContent = 'Confirmar: apagar tudo?'; btn.classList.add('pink');
    toast('Toque de novo para apagar o seu checklist. O registro do professor não muda.');
    clearTimeout(btn._t); btn._t = setTimeout(() => { delete btn.dataset.armed; btn.textContent = btn.dataset.lbl; btn.classList.remove('pink'); }, 4000);
    return;
  }
  clearTimeout(btn._t); delete btn.dataset.armed; btn.textContent = btn.dataset.lbl; btn.classList.remove('pink');
  Store.st.checked = {}; Store.save(); bus.emit('check', '*'); toast('Checklist limpo.');
}
function copyProgress() {
  const ids = Object.keys(Store.st.checked).filter(id => KNOWN.has(id)).sort();
  const txt = JSON.stringify({ app: 'criacom.bgre.so2r', schema: 1, corpus: D.meta.version, exported: new Date().toISOString(), checked: ids });
  (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('JSON do progresso copiado.'), () => toast('Não foi possível copiar neste navegador.'));
}
const saveTools = () => `<div class="save-tools"><button class="btn sm" data-act="export" type="button">Exportar progresso</button><button class="btn sm ghost" data-act="copy" type="button">Copiar JSON</button><button class="btn sm ghost" data-act="import" type="button">Importar</button><button class="btn sm ghost" data-act="clear" type="button">Limpar</button></div>`;

/* ================= componentes pequenos ================= */
/* Bastidores (proveniência, fontes, estados de verificação) aparecem só no Laboratório. */
let LABCTX = false;
const withLab = f => { const o = LABCTX; LABCTX = true; try { return f(); } finally { LABCTX = o; } };
const CAP = { 'SO2R-IMG-001': 'Leon depois do confronto em Hoffman Ruins.', 'SO2R-IMG-002': 'Hoffman Ruins, subsolo (B1).', 'SO2R-IMG-003': 'Hoffman Ruins, 1F.', 'SO2R-IMG-004': 'Nightmare na Enemy Encyclopedia.', 'SO2R-IMG-005': 'O ninho de Lasgus Mountains.', 'SO2R-IMG-006': 'O laboratório de Psynards em North City.', 'SO2R-IMG-007': 'Na casa de Noel, o quadro de uma ave de rapina.', 'SO2R-IMG-008': 'Na casa de Noel, o retrato de um primata.', 'SO2R-IMG-009': 'Claude e um peixe fisgado.', 'SO2R-IMG-010': 'Uma pesca de respeito.', 'SO2R-IMG-011': 'O cartão de visita de Chisato Madison, repórter do The Nede Times.', 'SO2R-IMG-012': 'Mapa da Cave of Crimson Crystals.', 'SO2R-IMG-013': 'Arachnovia e o Wild Psynard.', 'SO2R-IMG-014': 'Mapa do Field of Wisdom.', 'SO2R-IMG-015': 'Guard Hand diante do altar do Field of Wisdom.', 'SO2R-IMG-016': 'Equip Wizard: Mithril Mesh+ em Claude, DEF 632 +55.', 'SO2R-IMG-017': 'Mapa de Minae Cave.', 'SO2R-IMG-018': 'Phynal 6F: a grade de salas dos switches.', 'SO2R-IMG-019': 'A cena final.', 'SO2R-IMG-020': 'Fin.', 'SO2R-IMG-021': 'Clear Save e The Endings Collection: 99 epílogos.' };
const inLab = () => LABCTX || (typeof current !== 'undefined' && current === 'lab');
const prov = (c, extra) => !inLab() ? '' : `<span class="prov ${c}" title="${esc((PROV_TXT[c] || c) + (extra ? ' · ' + extra : ''))}">${c === 'Q' ? '?' : c}</span>`;
function srcChip(id) {
  if (!inLab()) return '';
  if (/^SO2R-IMG/.test(id)) return IMG[id] ? `<button class="src" type="button" data-img="${esc(id)}" title="${esc(IMG[id].legenda)}">${esc(id.replace('SO2R-', ''))}</button>` : '';
  const s = SRC[id];
  if (!s) return `<span class="src" title="Fonte do corpus">${esc(id)}</span>`;
  const u = (s.urls || []).find(x => /^https?:\/\//.test(x));
  const t = esc(s.description + (s.verification ? ' — ' + s.verification : ''));
  return u ? `<a class="src" href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="${t}">${esc(id)}</a>` : `<span class="src" title="${t}">${esc(id)}</span>`;
}
const srcs = ids => (ids || []).map(srcChip).join(' ');
const av = (name, lg) => `<span class="av${lg ? ' lg' : ''}" style="background:${CHAR_COLORS[name] || '#ccc'}" title="${esc(name)}" aria-hidden="true">${esc(name.slice(0, 2))}</span>`;
function spoilNames(html) {
  return html.replace(new RegExp('\\b(' + WISE.join('|') + ')\\b', 'g'), '<span class="sptx" tabindex="0" title="Spoiler: clique para revelar">$1</span>');
}
const SPOIL_IMGS = new Set(['SO2R-IMG-019', 'SO2R-IMG-020']);
function shot(id, o = {}) {
  const im = IMG[id]; if (!im) return '';
  const spoil = (o.spoil || SPOIL_IMGS.has(id)) && !Store.pref('spoilers');
  return `<figure class="shot${spoil ? ' spoil' : ''}" data-spoil="${o.spoil || SPOIL_IMGS.has(id) ? 1 : 0}">
    <span class="ev">${o.tag || 'Da campanha'}</span>
    <button class="zoom" type="button" data-img="${esc(id)}" aria-label="Ampliar: ${esc(im.legenda)}"><img src="${esc(im.arquivo)}" width="${esc(im.largura)}" height="${esc(im.altura)}" loading="${o.eager ? 'eager' : 'lazy'}" decoding="async" alt="${esc(im.legenda)}"></button>
    <span class="veil"><button type="button" data-reveal>Revelar spoiler</button></span>
    ${o.nocap ? '' : `<figcaption>${inLab() ? `<span class="id">${esc(id.replace('SO2R-', ''))}</span>${prov('O', 'captura')} ${esc(o.cap || im.legenda)}` : esc(o.cap || CAP[id] || im.legenda)}</figcaption>`}
  </figure>`;
}
const profSay = (txt, who = 'O Professor') => `<div class="prof"><div class="face"><img src="assets/img/professor.webp" width="240" height="254" alt="" loading="lazy"></div><div><b>${esc(who)} · canal do laboratório</b><p>${txt}</p></div></div>`;
function meter(done, total, label) {
  const p = total ? Math.round(done / total * 100) : 0;
  return `<div class="progress" data-meter><div class="lbl"><span>${label || 'Rota 100% do visitante'}</span><span><b>${done}</b> / ${total} · ${p}%</span></div><div class="bar2" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><i style="width:${p}%"></i></div></div>`;
}

/* estado do professor: rótulos que nunca convertem desconhecido em faltante */
const PST = {
  inferred_open: ['inf', 'Prof.: aberto (inferido do mapa)'],
  suspected_pending: ['pend', 'Prof.: possível pendência'],
  unconfirmed: ['', 'Prof.: sem registro'],
  confirmed: ['obs', 'Prof.: confirmado'],
  collected_inferred: ['inf', 'Prof.: coletado (inferido)'],
  deferred_inferred: ['pend', 'Prof.: deixado para trás (inferido)'],
  completed_inferred: ['inf', 'Prof.: concluído (inferido)'],
  confirmed_player_report: ['obs', 'Prof.: confirmado por relato'],
  'não auditado': ['', 'Prof.: não auditado'],
  a_confirmar: ['', 'Prof.: a confirmar']
};
const pst = s => { if (!inLab()) return ''; const p = PST[s] || ['', 'Prof.: ' + (s || 'sem registro')]; return `<span class="pst ${p[0]}" title="Estado congelado da campanha do professor (não editável)">${esc(p[1])}</span>`; };

/* checklist: itens {id, label, sub, n, mk (id do marcador), state, group} */
function checklist(items, o = {}) {
  items.forEach(it => KNOWN.add(it.id));
  const groups = {};
  items.forEach(it => { const g = it.group || ''; (groups[g] = groups[g] || []).push(it); });
  return Object.entries(groups).map(([g, list]) => {
    const ids = list.map(i => i.id);
    return `<div class="cl-group" data-group="${esc(g)}">${g ? `<h4><span>${esc(g)}</span><span class="tiny" data-gcount="${esc(ids.join(','))}">${Store.count(ids)}/${ids.length}</span></h4>` : ''}
    <ul class="cl">${list.map(it => `<li data-li="${esc(it.id)}" class="${Store.has(it.id) ? 'got' : ''}">
      ${it.n != null ? `<button type="button" class="num${it.mk ? '' : ' nomap'}" ${it.mk ? `data-focus="${esc(it.mk)}" title="Mostrar no mapa"` : 'title="Sem coordenada verificada: posição textual" tabindex="-1"'}>${esc(it.n)}</button>` : '<span></span>'}
      <label><input type="checkbox" data-ck="${esc(it.id)}" ${Store.has(it.id) ? 'checked' : ''}><span>${o.spoil ? spoilNames(esc(it.label)) : esc(it.label)}${it.sub ? `<small>${o.spoil ? spoilNames(esc(it.sub)) : esc(it.sub)}</small>` : ''}</span></label>
      ${it.state !== undefined ? pst(it.state) : '<span></span>'}
    </li>`).join('')}</ul></div>`;
  }).join('');
}
function refreshChecks(root = document) {
  $$('input[data-ck]', root).forEach(i => { const v = Store.has(i.dataset.ck); i.checked = v; const li = i.closest('li'); if (li) li.classList.toggle('got', v); });
  $$('[data-gcount]', root).forEach(el => { const ids = el.dataset.gcount.split(','); el.textContent = Store.count(ids) + '/' + ids.length; });
  $$('.mk[data-ck]', root).forEach(m => m.classList.toggle('done', Store.has(m.dataset.ck)));
  $$('[data-meterfor]', root).forEach(el => { const ids = el.dataset.meterfor.split(','); el.innerHTML = meter(Store.count(ids), ids.length, el.dataset.label); });
}
bus.on('check', () => refreshChecks());

/* ================= Markdown seguro ================= */
function inline(s) { // s já escapado
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => { const uu = u.replace(/&amp;/g, '&'); return safeUrl(uu) ? ext(uu, t) : t; });
  s = s.replace(/(^|[\s(;])(https?:\/\/[^\s<)]+[^\s<).,;:])/g, (m, p, u) => p + ext(u.replace(/&amp;/g, '&'), esc(shortUrl(u.replace(/&amp;/g, '&')))));
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<i>$2</i>');
  return s;
}
function mdTable(rows) {
  const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  const body = rows.filter(r => !/^\|[\s:|-]+\|?$/.test(r));
  const [head, ...rest] = body;
  return `<div class="tw"><table><thead><tr>${cells(head).map(c => `<th>${inline(esc(c))}</th>`).join('')}</tr></thead><tbody>${rest.map(r => `<tr>${cells(r).map(c => `<td>${inline(esc(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function mdItem(t) {
  const m = t.match(/^\[( |x)\]\s+(.*)/i);
  if (m) return `<span class="cb${m[1] !== ' ' ? ' on' : ''}" title="${m[1] !== ' ' ? 'Marcado no registro histórico da campanha' : 'Sem marcação no registro histórico'}">${m[1] !== ' ' ? '✓' : ''}</span>${inline(esc(m[2]))}`;
  return inline(esc(t));
}
function md(src, o = {}) {
  const L = String(src || '').split('\n'); const out = []; let i = 0;
  const isBlock = l => /^(#{1,4}\s|\||\s*[-*]\s|\d+\.\s|!\[)/.test(l);
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) { const lv = Math.min(6, m[1].length + (o.shift || 2)); out.push(`<h${lv}>${inline(esc(m[2]))}</h${lv}>`); i++; continue; }
    if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))) { const im = IMG_BY_FILE[m[2]]; if (im) out.push(`<div class="shots" style="margin:12px 0">${shot(im.id)}</div>`); i++; continue; }
    if (/^\|/.test(l)) { const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]); out.push(mdTable(rows)); continue; }
    if (/^\s*[-*]\s+/.test(l)) { const it = []; while (i < L.length && /^\s*[-*]\s+/.test(L[i])) it.push(L[i++].replace(/^\s*[-*]\s+/, '')); out.push('<ul>' + it.map(t => `<li>${mdItem(t)}</li>`).join('') + '</ul>'); continue; }
    if (/^\d+\.\s+/.test(l)) { const it = []; while (i < L.length && /^\d+\.\s+/.test(L[i])) it.push(L[i++].replace(/^\d+\.\s+/, '')); out.push('<ol>' + it.map(t => `<li>${mdItem(t)}</li>`).join('') + '</ol>'); continue; }
    const p = []; while (i < L.length && L[i].trim() && !isBlock(L[i])) p.push(L[i++]);
    if (p.length) out.push(`<p>${inline(esc(p.join(' ')))}</p>`); else i++;
  }
  let html = out.join('\n');
  if (o.spoil) html = spoilNames(html);
  return `<div class="md">${html}</div>`;
}
/* recorta uma seção do Markdown pelo início do título */
function mdSection(text, title, withHead) {
  const L = text.split('\n');
  const i = L.findIndex(l => /^#{1,6}\s/.test(l) && l.replace(/^#+\s*/, '').startsWith(title));
  if (i < 0) return '';
  const lv = L[i].match(/^#+/)[0].length; let j = i + 1;
  while (j < L.length && !(/^#{1,6}\s/.test(L[j]) && L[j].match(/^#+/)[0].length <= lv)) j++;
  return L.slice(withHead ? i : i + 1, j).join('\n').trim();
}
function mdTableRows(text, title, re) {
  const sec = mdSection(text, title);
  return sec.split('\n').filter(l => re.test(l)).map(l => l.replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
}
const sentences = t => String(t || '').split(/(?<=[.;])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9])/).map(s => s.trim()).filter(Boolean);

/* ================= visualizador de mapa com zoom ================= */
/* base: {img:{src,w,h}} | {svgHtml, w, h}; markers em coordenadas normalizadas (0–1) */
function MapView(host, cfg) {
  const ratio = cfg.h / cfg.w;
  host.innerHTML = `<div class="mapbox${ratio > 1.1 ? ' tall' : ''}"><div class="map-hd"><b>${esc(cfg.label || 'Mapa')}</b><span>${cfg.img ? 'captura' : 'reconstrução'}</span></div>
    <div class="map-vp" tabindex="0" role="application" aria-label="${esc(cfg.label || 'Mapa')}: use + e − para zoom, setas para mover, 0 para recentrar">
      <div class="map-stage">${cfg.img ? `<img src="${esc(cfg.img)}" width="${cfg.w}" height="${cfg.h}" alt="${esc(cfg.alt || '')}" draggable="false">` : cfg.svgHtml}
        ${cfg.overlay || ''}
        ${(cfg.markers || []).map(m => `<button type="button" class="mk t-${esc(m.type)}${m.ck && Store.has(m.ck) ? ' done' : ''}${m.pend ? ' st-pend' : ''}" style="left:${(m.x * 100).toFixed(3)}%;top:${(m.y * 100).toFixed(3)}%" data-mk="${esc(m.id)}" data-type="${esc(m.type)}" ${m.ck ? `data-ck="${esc(m.ck)}"` : ''} aria-label="${esc(m.aria || m.label)}" data-tip="${esc(m.label)}">${esc(m.n == null ? '' : m.n)}</button>`).join('')}
      </div>
      <div class="tip" aria-hidden="true"></div>
    </div>
    <div class="map-ui"><button type="button" data-z="in" aria-label="Aproximar">+</button><button type="button" data-z="out" aria-label="Afastar">−</button><button type="button" data-z="reset" aria-label="Recentrar">⟲</button></div>
    <div class="map-cap"><span>${cfg.caption || ''}</span>${cfg.layers ? `<span class="layers">${cfg.layers.map(l => `<button type="button" class="chip" aria-pressed="true" data-layer="${esc(l[0])}">${esc(l[1])}</button>`).join('')}</span>` : ''}</div>
  </div>`;
  const vp = $('.map-vp', host), stage = $('.map-stage', host), tip = $('.tip', host);
  let s = 1, tx = 0, ty = 0;
  const apply = () => {
    const W = vp.clientWidth, H = W * ratio;
    s = clamp(s, 1, cfg.maxZoom || 5);
    tx = clamp(tx, W - W * s, 0); ty = clamp(ty, H - H * s, 0);
    stage.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
    stage.style.setProperty('--inv', (1 / s).toFixed(4));
  };
  const zoomAt = (f, cx, cy) => { const ns = clamp(s * f, 1, cfg.maxZoom || 5); tx = cx - (cx - tx) * (ns / s); ty = cy - (cy - ty) * (ns / s); s = ns; apply(); };
  const center = () => [vp.clientWidth / 2, vp.clientWidth * ratio / 2];
  $('.map-ui', host).addEventListener('click', e => {
    const z = e.target.closest('button'); if (!z) return;
    if (z.dataset.z === 'in') zoomAt(1.5, ...center()); else if (z.dataset.z === 'out') zoomAt(1 / 1.5, ...center()); else { s = 1; tx = 0; ty = 0; apply(); }
  });
  vp.addEventListener('wheel', e => {
    if (!(e.ctrlKey || e.metaKey) && s === 1) { if (!vp._hinted) { toast('Ctrl + roda do mouse (ou pinça) para zoom.'); vp._hinted = 1; } return; }
    e.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  const pts = new Map(); let last = null, pinch = null, moved = false;
  vp.addEventListener('pointerdown', e => { if (e.target.closest('.mk') && e.pointerType === 'mouse') return; pts.set(e.pointerId, [e.clientX, e.clientY]); vp.setPointerCapture(e.pointerId); moved = false; if (pts.size === 1) last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  vp.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const r = vp.getBoundingClientRect(); if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d; moved = true; return; }
    if (last && s > 1) { const dx = e.clientX - last[0], dy = e.clientY - last[1]; if (Math.abs(dx) + Math.abs(dy) > 2) moved = true; tx += dx; ty += dy; last = [e.clientX, e.clientY]; vp.classList.add('dragging'); apply(); }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { last = null; vp.classList.remove('dragging'); } };
  vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
  vp.addEventListener('keydown', e => {
    const k = e.key, st = 40;
    if (k === '+' || k === '=') zoomAt(1.3, ...center()); else if (k === '-') zoomAt(1 / 1.3, ...center()); else if (k === '0') { s = 1; tx = ty = 0; apply(); }
    else if (k === 'ArrowLeft') { tx += st; apply(); } else if (k === 'ArrowRight') { tx -= st; apply(); } else if (k === 'ArrowUp') { ty += st; apply(); } else if (k === 'ArrowDown') { ty -= st; apply(); } else return;
    e.preventDefault();
  });
  const showTip = m => { const r = vp.getBoundingClientRect(), mr = m.getBoundingClientRect(); tip.textContent = m.dataset.tip; tip.style.left = clamp(mr.left - r.left + 18, 4, r.width - 200) + 'px'; tip.style.top = clamp(mr.top - r.top - 8, 4, r.height - 40) + 'px'; tip.classList.add('on'); };
  stage.addEventListener('pointerover', e => { const m = e.target.closest('.mk'); if (m) showTip(m); });
  stage.addEventListener('pointerout', e => { if (e.target.closest('.mk')) tip.classList.remove('on'); });
  stage.addEventListener('focusin', e => { const m = e.target.closest('.mk'); if (m) showTip(m); });
  stage.addEventListener('focusout', () => tip.classList.remove('on'));
  stage.addEventListener('click', e => { const m = e.target.closest('.mk'); if (!m || moved) return; cfg.onPick && cfg.onPick(m.dataset.mk, m); });
  $$('[data-layer]', host).forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on);
    $$(`.mk[data-type="${b.dataset.layer}"]`, stage).forEach(m => { m.hidden = !on; });
    $$(`[data-layerel="${b.dataset.layer}"]`, stage).forEach(m => { m.style.display = on ? '' : 'none'; });
  }));
  addEventListener('resize', apply);
  requestAnimationFrame(apply);
  return {
    host, stage,
    highlight(id) { $$('.mk.hl', stage).forEach(m => m.classList.remove('hl')); const m = $(`.mk[data-mk="${CSS.escape(id)}"]`, stage); if (m) { m.classList.add('hl'); m.hidden = false; if (s > 1) { const W = vp.clientWidth, H = W * ratio; tx = W / 2 - parseFloat(m.style.left) / 100 * W * s; ty = H / 2 - parseFloat(m.style.top) / 100 * H * s; apply(); } showTip(m); } },
    focusPoint(x, y, z) { const W = vp.clientWidth, H = W * ratio; s = z || 2; tx = W / 2 - x * W * s; ty = H / 2 - y * H * s; apply(); },
    reset() { s = 1; tx = ty = 0; apply(); }
  };
}

/* ================= cosmos: campo estelar com paralaxe e salto ================= */
const Cosmos = (() => {
  const c = $('#cosmos'); const x = c.getContext('2d');
  let W = 0, H = 0, DPR = 1, stars = [], warp = 0, mx = 0, my = 0, run = false, shoot = null, t0 = performance.now();
  function init() {
    DPR = Math.min(2, devicePixelRatio || 1); W = c.width = innerWidth * DPR; H = c.height = innerHeight * DPR;
    const n = Math.min(900, Math.round(innerWidth * innerHeight / 2300));
    stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * .9 + .1, p: Math.random() * 6.28, c: Math.random() < .14 ? (Math.random() < .5 ? '170,235,255' : '255,175,215') : (Math.random() < .2 ? '255,230,170' : '235,240,255') }));
    if (!run) draw(performance.now());
  }
  function draw(now) {
    const t = (now - t0) / 1000; x.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, sy = scrollY * DPR;
    for (const s of stars) {
      if (warp > 0.01) { s.x += (s.x - cx) * .05 * warp * s.z; s.y += (s.y - cy) * .05 * warp * s.z; if (s.x < 0 || s.x > W || s.y < 0 || s.y > H) { s.x = cx + (Math.random() - .5) * W * .3; s.y = cy + (Math.random() - .5) * H * .3; } }
      const px = (s.x + mx * s.z * 24 * DPR) % W, py = ((s.y - sy * s.z * .12 + my * s.z * 24 * DPR) % H + H) % H;
      const a = REDUCE ? .8 : .45 + .55 * Math.abs(Math.sin(s.p + t * (.6 + s.z)));
      const r = s.z * 1.5 * DPR;
      if (warp > 0.05) { x.strokeStyle = `rgba(${s.c},${a})`; x.lineWidth = r; x.beginPath(); x.moveTo(px, py); x.lineTo(px - (px - cx) * .09 * warp * s.z, py - (py - cy) * .09 * warp * s.z); x.stroke(); }
      else { x.fillStyle = `rgba(${s.c},${a})`; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill(); if (s.z > .85) { x.fillStyle = `rgba(${s.c},${a * .15})`; x.beginPath(); x.arc(px, py, r * 4, 0, 6.283); x.fill(); } }
    }
    if (!REDUCE) {
      if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W, y: Math.random() * H * .5, vx: (4 + Math.random() * 4) * DPR, vy: (1.5 + Math.random() * 2) * DPR, l: 1 };
      if (shoot) { const g = x.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 22, shoot.y - shoot.vy * 22); g.addColorStop(0, `rgba(255,255,255,${shoot.l})`); g.addColorStop(1, 'rgba(95,227,255,0)'); x.strokeStyle = g; x.lineWidth = 1.6 * DPR; x.beginPath(); x.moveTo(shoot.x, shoot.y); x.lineTo(shoot.x - shoot.vx * 22, shoot.y - shoot.vy * 22); x.stroke(); shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.l -= .012; if (shoot.l <= 0) shoot = null; }
    }
    warp *= .93;
  }
  function loop(now) { if (!run) return; draw(now); requestAnimationFrame(loop); }
  function start() { if (REDUCE || run) return; run = true; requestAnimationFrame(loop); }
  function stop() { run = false; }
  addEventListener('resize', () => { clearTimeout(init._t); init._t = setTimeout(init, 150); });
  addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5); }, { passive: true });
  addEventListener('scroll', () => { if (!run) draw(performance.now()); }, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  init(); start();
  return { jump() { if (!REDUCE) warp = 1; } };
})();

/* ================= camada visual: letras, decodificação, ornamentos, HUD ================= */
const letters = t => [...t].map((c, i) => c === ' ' ? '<span class="sp"> </span>' : `<span class="ltr" style="--i:${i}">${esc(c)}</span>`).join('');
const GLYPHS = '◇◆✦⟡ΛΣΞΦΨΩ01/<>#+';
const DECSEEN = new Set();
function decode(el) {
  if (REDUCE || el.dataset.dec) return; el.dataset.dec = '1';
  const final = el.textContent; if (DECSEEN.has(final)) return; DECSEEN.add(final); const n = final.length; let f = 0; const total = 26;
  const step = () => {
    f++; const shown = Math.floor(n * f / total);
    el.innerHTML = esc(final.slice(0, shown)) + [...final.slice(shown)].map(c => c === ' ' ? ' ' : `<span class="g">${GLYPHS[(Math.random() * GLYPHS.length) | 0]}</span>`).join('');
    if (f < total) requestAnimationFrame(() => setTimeout(step, 22)); else el.textContent = final;
  };
  step();
}
const decObs = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { decode(e.target); decObs.unobserve(e.target); } }), { threshold: .4 }) : null;
function watchDecode(root) { if (!decObs) return; $$('.sec-head h2, .axis-head h2, section > h3, .spread > h3', root).forEach(h => { if (!h.dataset.dec && !h.querySelector('*')) decObs.observe(h); }); }
const ORN = { detonado: '<img class="orn crys" src="assets/ornaments/cristal.webp" alt="" aria-hidden="true">', atlas: '<span class="orn disc" aria-hidden="true"></span>', lab: '<img class="orn ring" src="assets/ornaments/anel-altar.webp" alt="" aria-hidden="true">', finais: '<img class="orn crys" src="assets/ornaments/cristais.webp" alt="" aria-hidden="true">' };
function decorate(el, r) {
  const sh = $('.sec-head', el);
  if (sh && ORN[r]) { sh.classList.add('has-orn'); sh.insertAdjacentHTML('beforeend', ORN[r]); }
  if (sh && !sh.nextElementSibling?.classList.contains('mz-div')) sh.insertAdjacentHTML('afterend', '<div class="mz-div" aria-hidden="true"></div>');
  $$('.axis', el).forEach(a => a.insertAdjacentHTML('beforebegin', '<div class="mz-div sm" aria-hidden="true"></div>'));
  $$('.shot', el).forEach(s => { if (/IMG-016|IMG-021|IMG-018/.test(s.innerHTML) && !s.closest('.mazed')) s.classList.add('mazed'); });
  watchDecode(el);
}
function navInd() {
  const nav = $('.nav'); let ind = $('.nav-ind', nav); if (!ind) { ind = document.createElement('span'); ind.className = 'nav-ind'; nav.appendChild(ind); }
  const a = $('.nav a[aria-current="page"]', nav); if (!a) return;
  ind.style.left = a.offsetLeft + 10 + 'px'; ind.style.width = a.offsetWidth - 20 + 'px';
}
addEventListener('resize', navInd);
function hud() {
  const C = D.campaign;
  const atlasN = () => Store.count(ATLAS_IDS), endN = () => Store.count(END.map(e => e.id));
  $('#bar').insertAdjacentHTML('beforeend', `<div class="ticker" aria-hidden="true"><div class="ticker-in">${[
    `<span>✦ Star Ocean <b>The Second Story R</b> · remake 2023</span>`,
    `<span>Clear Save <b>slot ${esc(C.clearSaveSlot)}</b> · <i>${esc(C.clearSaveLocation)}</i></span>`,
    `<span>${esc(C.protagonist)} <b>Lv ${esc(C.level)}</b> · dificuldade <b>${esc(C.difficulty)}</b> · grupo de <b>${esc(C.partySize)}</b></span>`,
    `<span>The Endings Collection <b>99 epílogos</b> · <i>desbloqueada</i></span>`,
    `<span>Laboratório das Contingências <b>12 módulos</b> · <b>3 eixos</b></span>`,
    `<span>Detonados CRIACOM <b>Nº 06</b> · <i>edição final</i></span>`
  ].join('')}</div></div>`);
  document.body.insertAdjacentHTML('beforeend', `<aside class="party${(Store.pref('partyMin') ?? innerWidth < 1500) ? ' min' : ''}" aria-label="Seu progresso neste volume"><div class="win-h" role="button" tabindex="0" aria-expanded="${!(Store.pref('partyMin') ?? innerWidth < 1500)}"><b>Status</b><small>visitante</small></div><div class="pb"></div></aside>`);
  const p = $('.party');
  const draw = () => { const a = atlasN(), e = endN(); $('.pb', p).innerHTML = [['ATLAS', a, ATLAS_IDS.length, 'g1'], ['FINAIS', e, 99, 'g2'], ['META', Math.min(e, 16), 16, 'g3']].map(([l, v, t, g]) => `<div class="st"><span>${l}</span><span class="gauge ${g}"><i style="width:${t ? v / t * 100 : 0}%"></i></span><span>${v}/${t}</span></div>`).join(''); };
  const tog = () => { const m = !p.classList.contains('min'); p.classList.toggle('min', m); Store.pref('partyMin', m); $('.win-h', p).setAttribute('aria-expanded', !m); };
  $('.win-h', p).addEventListener('click', tog); $('.win-h', p).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
  bus.on('check', draw); draw();
}

/* ================= roteador ================= */
const ROUTES = ['inicio', 'detonado', 'atlas', 'lab', 'finais', 'colecao', 'fontes'];
const rendered = {};
const VIEWS = {};
let current = null;
function route() {
  const [r0, ...rest] = (location.hash.replace(/^#/, '') || 'inicio').split('/');
  const r = ROUTES.includes(r0) ? r0 : 'inicio';
  const param = rest.join('/');
  if (current !== r) {
    $$('.view').forEach(v => { v.hidden = v.dataset.view !== r; });
    $$('.nav a').forEach(a => { if (a.dataset.route === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!rendered[r]) { (r === 'lab' ? withLab : f => f())(() => VIEWS[r].render($(`#v-${r}`))); decorate($(`#v-${r}`), r); rendered[r] = true; }
    requestAnimationFrame(navInd);
    if (current) { Cosmos.jump(); scrollTo(0, 0); }
    current = r;
    const a = $(`.nav a[data-route="${r}"]`); if (a) a.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  if (VIEWS[r].param) VIEWS[r].param(param);
  document.title = `${({ inicio: 'Início', detonado: 'Detonado', atlas: 'Atlas', lab: 'Laboratório das Contingências', finais: '99 finais', colecao: 'Coleção e conquistas', fontes: 'Fontes' })[r]} · Star Ocean: The Second Story R · Detonados CRIACOM Nº 06`;
}

/* ================= INÍCIO ================= */
VIEWS.inicio = {
  render(el) {
    const C = D.campaign;
    const ART = D.officialArt;
    el.innerHTML = `
    <div class="wrap">
      <div class="hero">
        <div class="hero-grid">
          <div>
            <div class="kicker">Detonados CRIACOM · Volume 06 · ${esc(D.meta.method)}</div>
            <h1 aria-label="Star Ocean: The Second Story R, 2023"><span aria-hidden="true">${letters('Star Ocean')}</span><small aria-hidden="true">${[...'The Second Story R · 2023'].map((c, i) => `<span class="tw" style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</small></h1>
            <p class="sub">A abundância de consequências e a economia das respostas.</p>
            <div class="seals"><span class="seal done dot">Campanha concluída</span></div>
            <div class="mission panel" aria-label="Registro final da campanha">
              <div class="win-h"><b>Clear Save</b><small>Slot ${esc(C.clearSaveSlot)} · ${esc(C.clearSaveLocation)}</small></div>
              <div class="mrow"><div><span>Protagonista</span><b>${esc(C.protagonist)}</b></div>
              <div><span>Nível</span><b>${esc(C.level)}</b></div>
              <div><span>Dificuldade</span><b>${esc(C.difficulty)}</b></div>
              <div><span>Encerrada em</span><b>13/12/2026</b></div></div>
            </div>
            <p class="muted">Claude fechou a história no nível ${esc(C.level)}, na dificuldade ${esc(C.difficulty)}, com oito companheiros no grupo. O Clear Save abriu a coleção dos 99 finais.</p>
            <div class="row" style="margin-top:18px">
              <a class="btn" href="#detonado">${Store.pref('last') ? 'Continuar o detonado' : 'Começar o detonado'}</a>
              <a class="btn pink" href="#lab">Entrar no Laboratório</a>
              <a class="btn gold" href="#finais">Os 99 finais</a>
            </div>
          </div>
          <div class="cover-wrap">
            <svg class="cover-orbit" viewBox="0 0 400 400" aria-hidden="true"><ellipse class="o1" cx="200" cy="200" rx="190" ry="70" transform="rotate(-20 200 200)"/><ellipse class="o2" cx="200" cy="200" rx="170" ry="110" transform="rotate(30 200 200)"/><circle cx="380" cy="160" r="3.5"/></svg>
            <div class="mazed cover-frame"><div class="cover" id="cover"><img src="../hub/img/starocean2r-cover.webp" width="300" height="430" alt="Arte de capa de Star Ocean: The Second Story R, com Claude e Rena no espaço" fetchpriority="high"></div></div>
            <span class="cover-cred">Arte de capa · ${esc(ART.copyright.split(' Original')[0])}</span>
          </div>
        </div>
      </div>

      <div class="grid g2" style="align-items:center;margin-bottom:34px">
        ${shot('SO2R-IMG-020', { eager: true, tag: 'Tela final da campanha' })}
        <div class="stack">
          <div class="kicker">Nesta edição</div>
          <h2>Um guia para jogar e um laboratório para pensar</h2>
          <p class="lede">O remake de 2023 de <i>The Second Story</i> é um JRPG em que tudo puxa tudo: a luta rende pontos, os pontos compram habilidades, as habilidades fabricam itens, e os itens mudam a luta. Esta edição acompanha a campanha de Claude do primeiro passo em Expel ao último andar de Phynal, com mapas, tesouros e os 99 finais.</p>
          <p class="lede">Quando bater a curiosidade sobre por que o jogo prende tanto, o Laboratório das Contingências está a um clique.</p>
          ${profSay('Leia o guia direto. Quando aparecer o botão do laboratório, é ali que a gente desmonta a contingência.')}
        </div>
      </div>

      <div class="grid g4" style="margin-bottom:34px">
        <div class="panel fact"><b class="grad">29</b><span>partes do detonado, do início ao pós-jogo</span></div>
        <div class="panel fact"><b class="grad">12</b><span>módulos no Laboratório das Contingências</span></div>
        <div class="panel fact"><b class="grad">99</b><span>epílogos catalogados (13 + 74 + 11 + Gather Up)</span></div>
        <div class="panel fact"><b class="grad">${esc(D.campaign.level)}</b><span>nível final de Claude, dificuldade Earth</span></div>
      </div>

      <div class="kicker">Sumário</div>
      <div class="grid g3 three" style="margin:14px 0 34px">
        ${[
          ['01', 'detonado/H01', 'Detonado', 'Da Sacred Forest ao Clear Save, em 29 etapas curtas.', 'route'],
          ['02', 'atlas', 'Atlas e tesouros', 'Mapas com zoom, baús numerados, seu checklist e GPS para os puzzles.', 'map'],
          ['03', 'lab', 'Laboratório das Contingências', 'Doze módulos em três eixos, com grafos e simuladores.', 'lab'],
          ['04', 'finais', 'Os 99 finais', 'Matriz 13×13, catálogo, planejador e simulador de afinidades.', 'heart'],
          ['05', 'colecao', 'Coleção e conquistas', 'Conquistas, o que não dá para perder e o que fazer depois dos créditos.', 'trophy'],
          ['06', 'fontes', 'Fontes e créditos', 'Os guias consultados e todas as capturas da campanha.', 'book']
        ].map(([n, h, t, d, ic]) => `<a class="portal panel holo" href="#${h}"><span class="n">${n}</span><h3>${t}</h3><p>${d}</p>${ICON[ic]}</a>`).join('')}
      </div>

    </div>`;
    const cov = $('#cover', el);
    if (cov && !REDUCE) {
      cov.parentElement.addEventListener('pointermove', e => { const r = cov.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; cov.style.transform = `rotateY(${px * 14}deg) rotateX(${-py * 12}deg)`; cov.style.setProperty('--shine', `${px * 120}%`); });
      cov.parentElement.addEventListener('pointerleave', () => { cov.style.transform = ''; cov.style.setProperty('--shine', '-60%'); });
    }
  }
};
const ICON = {
  route: '<svg class="ic" viewBox="0 0 100 100" fill="none" stroke="#5fe3ff" stroke-width="3"><circle cx="20" cy="80" r="7"/><circle cx="50" cy="30" r="7"/><circle cx="82" cy="62" r="7"/><path d="M26 74 44 36M57 35l20 22" stroke-dasharray="4 5"/></svg>',
  map: '<svg class="ic" viewBox="0 0 100 100" fill="none" stroke="#ffd166" stroke-width="3"><path d="M12 22 38 12 62 24 88 14v64l-26 10-24-12-26 10z"/><path d="M38 12v64M62 24v64"/></svg>',
  lab: '<svg class="ic" viewBox="0 0 100 100" fill="none" stroke="#ff5ca8" stroke-width="3"><circle cx="50" cy="50" r="10"/><ellipse cx="50" cy="50" rx="40" ry="14"/><ellipse cx="50" cy="50" rx="40" ry="14" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="40" ry="14" transform="rotate(120 50 50)"/></svg>',
  heart: '<svg class="ic" viewBox="0 0 100 100" fill="none" stroke="#ff9dcb" stroke-width="3"><path d="M50 84S14 62 14 38a18 18 0 0 1 36-6 18 18 0 0 1 36 6c0 24-36 46-36 46z"/></svg>',
  trophy: '<svg class="ic" viewBox="0 0 100 100" fill="none" stroke="#ffd166" stroke-width="3"><path d="M30 14h40v22a20 20 0 0 1-40 0zM30 20H14c0 16 8 22 16 22M70 20h16c0 16-8 22-16 22M50 56v16M34 86h32l-4-14H38z"/></svg>',
  book: '<svg class="ic" viewBox="0 0 100 100" fill="none" stroke="#a58bff" stroke-width="3"><path d="M14 20c14-6 26-6 36 4 10-10 22-10 36-4v62c-14-6-26-6-36 4-10-10-22-10-36-4z"/><path d="M50 24v62"/></svg>'
};

/* ================= DETONADO H01–H29 ================= */
/* Tabelas do corpus lidas em tempo de execução (nada duplicado fora de data.js) */
const T_HIST = Object.fromEntries(mdTableRows(GUIDE, 'Eixo histórico', /^\|\s*H\d\d\s*\|/).map(r => [r[0], { area: r[1], evento: r[2], mec: r[3], fonte: r[4] }]));
const T_ABC = Object.fromEntries(mdTableRows(GUIDE, 'Contingências históricas adicionais', /^\|\s*C1\d\s*\|/).map(r => [r[0], { a: r[1], r: r[2], c: r[3], h: r[4] }]));
const T_COMBAT = mdTableRows(GUIDE, 'Atlas de contingências de combate', /^\|\s*C0\d|^\|\s*C10/).map(r => ({ id: r[0], a: r[1], r: r[2], c: r[3], t: r[4] }));
const T_INV = mdTableRows(GUIDE, 'Inventário funcional', /^\|\s*(IC|Specialty|Super)\s*\|/).map(r => ({ cls: r[0], name: r[1], out: r[2] }));
const R_LINES = Object.fromEntries(mdSection(GUIDE, 'Rotas e conexões a investigar').split('\n').filter(l => /^- R\d\d/.test(l)).map(l => { const m = l.match(/^- (R\d\d) ([^:\[]+)/); return [m[1], { title: m[2].trim(), text: l.replace(/^- R\d\d\s*/, '') }]; }));
const ET_ROWS = mdTableRows(GUIDE, 'H15 — Atlas de Eluria Tower', /^\|\s*ET\d\d/).map(r => ({ id: r[0], floor: r[1], sector: r[2], item: r[3] }));
const H15_STEPS = mdSection(GUIDE, 'Rota e eventos').split('\n').filter(l => /^\d+\.\s/.test(l)).map(l => l.replace(/^\d+\.\s*/, ''));
const H1618 = mdSection(GUIDE, 'H16–H18: rota inicial');
const pick = (txt, a, b) => { const i = txt.indexOf(a); if (i < 0) return ''; const j = b ? txt.indexOf(b, i + a.length) : -1; return txt.slice(i, j < 0 ? undefined : j).trim(); };

/* Configuração editorial por capítulo: módulos do laboratório, capturas, alertas e atlas.
   Os alertas e o texto do guia (GUIA) reescrevem em tom de revista fatos já registrados em data.js. */
const CFG = {
  H01: { lab: ['LAB02'] },
  H02: { abc: ['C11'] },
  H03: { abc: ['C12', 'C13'], lab: ['LAB03'] },
  H04: { abc: ['C14'], lab: ['LAB02'] },
  H05: { miss: ['Faça a Private Action de Philia antes da destruição de Kurik: furte o Sprite’s Bracelet. Ela abre, mais tarde, a luta contra Gabriel sem limitador.', 'O Unique Spot #8, em Kurik, também some depois dos eventos.'] },
  H06: { lab: ['LAB04'] },
  H07: { abc: ['C15'], lab: ['LAB08'], imgs: ['SO2R-IMG-004', 'SO2R-IMG-005'], labDocs: ['Registro de sessão — SO2R-M06'], miss: ['Recrutar Ashton fecha a porta para Opera e Ernest.', 'A quest do exorcismo tem prazo: faça cedo se quiser ver o caminho inteiro.'] },
  H08: {},
  H09: { abc: ['C16'], miss: ['A Deadly Edge de Gamgee só vale logo depois da final do torneio. Não deixe para depois.'] },
  H10: { lab: ['LAB08'], miss: ['Precis e Bowman não cabem na mesma campanha: escolha um.'] },
  H11: { abc: ['C17'], miss: ['Leon só entra na rota de Claude. Na de Rena, quem entra é Dias.'] },
  H12: { abc: ['C18', 'C19'], lab: ['LAB02'], imgs: ['SO2R-IMG-001', 'SO2R-IMG-002', 'SO2R-IMG-003'], atlas: 'H12' },
  H13: {},
  H14: {},
  H15: { lab: ['LAB09'], labDocs: ['BGRE — contingências H15'], atlas: 'H15', miss: ['A visita à Calnus acontece uma vez só. Furte a tripulação antes de falar com Ronyx.', 'Salve antes de entrar no 4F-B.'] },
  H16: {},
  H17: { imgs: ['SO2R-IMG-006'] },
  H18: { lab: ['LAB07', 'LAB08'], imgs: ['SO2R-IMG-011', 'SO2R-IMG-013', 'SO2R-IMG-012', 'SO2R-IMG-007', 'SO2R-IMG-008'], atlas: 'H18', miss: ['O grupo comporta oito personagens. Com sete fixos, guarde a vaga se quiser Chisato.', 'Entregar o cartão não basta: Chisato só entra se houver lugar.'] },
  H19: { lab: ['LAB07', 'LAB03'], imgs: ['SO2R-IMG-009', 'SO2R-IMG-010'], labDocs: ['Laboratório BGRE — novos casos'], atlas: 'H19' },
  H20: { lab: ['LAB06'], imgs: ['SO2R-IMG-015', 'SO2R-IMG-014'], labDocs: ['BGRE — SO2R-M20'], atlas: 'H20' },
  H21: { lab: ['LAB06'], labDocs: ['SO2R-M21'], atlas: 'H21' },
  H22: { atlas: 'H22' },
  H23: { lab: ['LAB06'], atlas: 'H23' },
  H24: { lab: ['LAB09'] },
  H25: { atlas: 'H25', miss: ['O laboratório só é visitado uma vez. Antes de seguir o objetivo, desvie ao norte: Moonlight+ e o Unique Spot #30.'] },
  H26: { lab: ['LAB10', 'LAB05'], imgs: ['SO2R-IMG-017', 'SO2R-IMG-016'], atlas: 'H26' },
  H27: { lab: ['LAB09', 'LAB11'], miss: ['Algumas Private Actions só existem nesta janela, antes de L’Aqua.'] },
  H28: { lab: ['LAB06', 'LAB05'], imgs: ['SO2R-IMG-018', 'SO2R-IMG-019', 'SO2R-IMG-020'], atlas: 'H28', miss: ['Faça um save separado antes do chefe final.'] },
  H29: { lab: ['LAB12'], imgs: ['SO2R-IMG-021'] }
};

/* Texto do guia, capítulo a capítulo */
const GUIA = {
  H01: { steps: ['Claude chega a Expel, num planeta desconhecido, e encontra Rena na floresta.', 'Siga o tutorial de combate: atacar, esquivar e trocar de personagem.', 'A escolha do protagonista muda cenas ao longo da história. Este guia segue a rota de Claude.'] },
  H02: { steps: ['Vá às Salva Mines resgatar Rena e conheça Allen Tucks.', 'Treine a divisão de papéis: um personagem ataca, o outro cura.', 'Nas minas fica o Unique Spot Quietly Gleaming Minerals.', 'Volte a Arlia para seguir a história.'] },
  H03: { steps: ['Fale com o rei e receba o Travel Permit.', 'Celine entra no grupo e, com ela, chegam Item Creation, as especialidades e a Guild.', 'Gaste SP em Determination: a skill barateia todas as próximas.', 'Passe no restaurante para conhecer os ingredientes.'] },
  H04: { steps: ['Atravesse a caverna até o Ancient Text.', 'Atenção aos baús que soltam inimigos e às lutas em sequência (Chain Battles).', 'Pegue o AA Device e a Laeticia Jewel: agora dá para usar Assault Actions, ataques de quem está na reserva.', 'Na saída, decida se Celine fica no grupo.'] },
  H05: { steps: ['Acompanhe os eventos de Ketil na vila.', 'Antes da catástrofe, cumpra a Private Action de Philia furtando o Sprite’s Bracelet.', 'Compre a Lyre e os ingredientes da loja.'] },
  H06: { steps: ['Entre na Forest of Symbols para resgatar as crianças.', 'Chefe: Snow Ogre na rota de Claude (Azam Gille na de Rena). Quebre o líder para encadear Breaks no resto do grupo.', 'Em Marze, furte uma Goodie Box. Ela é um dos caminhos para a Sword of Marvels.'], tip: 'Sword of Marvels: além da Goodie Box, ela sai na missão de 10% da Item Encyclopedia ou por Art com Magic Clay. Salve antes de abrir a caixa para tentar de novo.' },
  H07: { steps: ['Em Harley, compre a Thief’s Glove (40.000 FOL) e o Reel para começar a pescar.', 'Ouça o rumor do dragão e volte às Salva Mines: no Dragon’s Lair, Ashton pode entrar no grupo.', 'Exorcismo de Ashton (opcional): livro em Marze, permissão do rei em Krosse, Mountain Palace (Nightmare e Silver Chalice), Lasgus Mountains (Zinae e King’s Tears) e de volta ao Dragon’s Lair.'], tip: 'A Private Action de Ashton em Arlia cobra 80% do dinheiro que você tem e dá o Dragon’s Ribbon. Gaste antes, por exemplo replicando itens com Magic Film, e a mordida fica pequena.' },
  H08: { steps: ['Desembarque no continente de Lacuer.', 'Novas lojas e áreas abertas. Linga já pode ser visitada.'] },
  H09: { steps: ['Inscreva-se no torneio de armas de Lacuer. Dias está na final.', 'Os patrocinadores vendem equipamentos novos.', 'Se você chegar à final, fale com Gamgee e ganhe a Deadly Edge.', 'Welch pode entrar no grupo aqui.'], tip: 'Aeterna, a espada de Claude: Deadly Edge + Mithril vira Blade of Minos; com mais um Mithril, Aeterna (Customization). Há Mithril em Hoffman.' },
  H10: { steps: ['Bowman pede uma erva: Clarisage ou Dillwhip, depois de encontrar Visseya.', 'Keith recebe o texto antigo.', 'Precis e Bowman disputam a mesma vaga: só um entra.', 'Leve a Magic Camera (Replication) e procure os livros no Unique Spot da academia.'] },
  H11: { steps: ['No castelo, aceite a missão de Leon e prepare a viagem a Hoffman.', 'Leon entra no grupo na rota de Claude.', 'Combo Link: encadeie duas Special Arts com um botão.'] },
  H12: { steps: ['Use os explosivos e acione os interruptores de laser azul na ordem norte, sul, leste, oeste. Errar a ordem chama inimigos.', 'Nas batalhas, os carrinhos atropelam os dois lados: posicione-se.', 'Use Bunny Call para alcançar o Mithril.', 'Chefe: dois Halfynx, um deles líder. Quebre o líder e interrompa as magias.', 'Recompensa: a Energy Stone.'] },
  H13: { steps: ['Passagem pela base de Lacuer, a ponte entre Hoffman e Eluria.'] },
  H14: { steps: ['Fale com o chefe do assentamento e siga para a torre.'] },
  H16: { steps: ['Bem-vindo a Energy Nede. Veja a cena de Chisato à esquerda do City Hall.', 'Fonte da praça: Unique Spot Faded City of the Future (Amoeba Soup).', 'Além do teletransportador do topo, o Outer Garden: Otherworldly Garden (Revival Card).', 'Compre o Lezard’s Flask para Alchemy.', 'No mapa, a sudoeste: The Energy Field (Mithril Coat+).'] },
  H17: { steps: ['Ao sul de North City, numa elevação, The Bestiary ×3 (Bunny Call). Nos arredores, Slimy Gelatin.', 'Na cidade: cena de Chisato, Nedepedia e a instalação de criação de Psynards.', 'Casa de Noel: Life in Nature, 20.000 FOL e Pet Food ×3.', 'Na ilha: Robe of Deception+ (extremo leste), Death of Originality ×5 (planalto), Amulet of Freedom ×2 (sul da caverna) e Saad Blade (praia oeste).', 'Há um ponto de pesca ao norte da casa.'] },
  H18: { steps: ['Crimson Prisms, o Unique Spot da caverna: 10.000 EXP e Rainbow Diamond ×5.', 'Depois da cena no nível inferior, volte pelo caminho de cima e pegue o cartão de Chisato.', 'Chefe: duas Arachnovia. Ataque a líder para cortar o dreno de HP; golpes rápidos ou de área ajudam.', 'Depois da vitória: o Psynard e o convite de Noel.', 'Leve o cartão a Chisato no City Hall de Centropolis (3F).'] },
  H19: { steps: ['Com o Psynard, o céu é seu.', 'Nall, no 5F do City Hall, entrega o Rune Code (acesso aos quatro Fields) e a Phase Unit (Phase Gun de Claude).', 'Armlock: armas, Guild e Unique Spot.', 'Fun City: arena, Bunny Race (acerte cinco) e Cooking Master (vença Puffy e Yarma).', 'Princebridge: universidade, Faerie Elixir e o Unique Spot The Big White Neighbor.', 'L’Aqua: pesca, cura grátis e A Relaxing Aquarium. Com 15 espécies, o Reel dá a Masterwork Rod.', 'For a Few Fol More, ilha ao sul de Princebridge: a Magical Rasp. Ative Group Appraising antes de comprar.'] },
  H21: { steps: ['Aqui a regra é seguir em frente: voltar machuca o grupo. Evite os círculos de retorno, que levam à entrada.', 'Pegue o Idol of the Warrior no pedestal do meio e leve-o ao pedestal final, depois do Save Point.', 'Chefe Guardian: fraco a Dark, resistente a Fire, Water e Earth. Prefira ataques à distância.', 'Recompensas: Ring of Absorption e Orb of Courage.', 'Do lado de fora: Strength Bottle ×3 acima da entrada e Revival Card ao norte.'] },
  H22: { note: 'As barreiras abrem quando você vence os inimigos do trecho. Gritar no mirante derruba uma avalanche que vira atalho de volta.' },
  H24: { steps: ['Com os quatro Fields concluídos, volte a Nall e siga para L’Aqua.', 'Primeira visita a Phynal: aqui as armas não funcionam.', 'Recue e procure Mirage em Armlock.'] },
  H26: { steps: ['Explore a câmara inicial e os braços oeste e nordeste.', 'Na bifurcação seguinte, desça até dois baús e volte.', 'Suba à câmara superior: três baús e mais um na ponta leste.', 'Os feixes de alarme atraem inimigos. Contorne, ou aproveite a EXP extra.', 'Salve. Chefe Barchian: organize a cura e não ataque sem parar, porque ele revida com Pain Release.', 'Pegue o LEA Metal e volte a Mirage. Antes, passe no escritório de Nall: há um evento rápido.'] },
  H27: { note: 'O Void Matter faz outras armas funcionarem. Não é preciso trocar a Sword of Marvels+.' },
  H28: { note: 'O chefe final fica no 8F. O 9F é um desvio de ida e volta.' },
  H29: { steps: ['Depois dos créditos, salve o Clear Save: ele libera The Endings Collection.', 'São 99 epílogos de personagens: individuais, de duplas e o Gather Up com o grupo todo.', 'A coleção guarda cada epílogo visto, em qualquer save. Dá para colecionar.'] }
};
const DEK = {"H01": "Um tutorial, uma floresta e o encontro que começa tudo.", "H02": "O primeiro resgate e a primeira lição de equipe.", "H03": "O passe para viajar, uma maga no grupo e a porta para a produção de itens.", "H04": "Uma caverna de baús traiçoeiros e os primeiros ataques da reserva.", "H05": "Uma vila que não dura muito. Faça o que precisa antes da tragédia.", "H06": "Crianças perdidas na floresta e uma caixa que pode render a melhor espada do começo.", "H07": "O mar, a pesca e um espadachim amaldiçoado esperando nas minas.", "H08": "Um continente novo, com lojas e caminhos novos.", "H09": "O torneio de armas de Lacuer, onde se ganha a base da Aeterna.", "H10": "Uma erva para Bowman e uma escolha entre dois companheiros.", "H11": "Leon entra em cena e o grupo parte para Hoffman.", "H12": "Ruínas com explosivos, carrinhos desgovernados e a Energy Stone.", "H13": "Uma pausa na base antes da reta de Eluria.", "H14": "O último assentamento antes da torre.", "H15": "Uma torre de senhas, uma nave e um inimigo que não dá para vencer.", "H16": "Chegada a Energy Nede: uma cidade do futuro para explorar.", "H17": "Bichos, livros e a casa de um pesquisador de fauna.", "H18": "Cristais vermelhos, um cartão perdido e a criatura que vai levar o grupo ao céu.", "H19": "Com asas, Energy Nede inteira fica a um voo.", "H20": "O labirinto dos teletransportes e de duas cores.", "H21": "Uma ilha onde voltar atrás dói.", "H22": "Neve, cavernas e barreiras que só caem depois da luta.", "H23": "Uma ilha flutuante de circuitos de flores.", "H24": "A primeira visita a Phynal, e um aviso duro.", "H25": "Um laboratório que só se visita uma vez.", "H26": "Alarmes, um chefe que revida e o metal que falta.", "H27": "Treino, uma arma nova e a última noite antes do fim.", "H28": "A torre final: nove andares, um puzzle de cores e o último chefe.", "H29": "Depois dos créditos, 99 finais para colecionar."};
const clean = s => String(s).replace(/\s*\((?:[^()]*Altema[^()]*)\)/g, '').replace(/; coletas não confirmadas\.?/g, '.').trim();
function chapterRoute(id) {
  const g = GUIA[id] || {};
  const LG = D.lateGuide[id];
  if (id === 'H15') return { steps: H15_STEPS.map(s => clean(s.replace(/\s*\(cerca de 30 segundos, Altema\)/, ' (cerca de 30 segundos)'))) };
  if (id === 'H18') { const sec = mdSection(GUIDE, 'H18 — Atlas Deluxe'); const rota = (sec.split('\n').find(l => l.startsWith('Rota:')) || '').replace(/^Rota:\s*/, ''); return { trail: rota.replace(/\.$/, '').split(/\s*→\s*/), steps: g.steps }; }
  if (id === 'H20') return { html: true, steps: ['V é o painel vermelho; A, o amarelo. Só uma cor fica ativa por vez, e usar um painel troca a cor. Seis cubos ativados abrem o espelho central.', ...D.inherited['h20-field-of-wisdom'].route.map(([a, b]) => `<b>${esc(a)}</b> · ${esc(b)}`), 'Para os três baús que faltarem, recomece na entrada com Fast Travel e use as rotas do GPS no Atlas.', 'Chefe Guard Hand: destrua primeiro as caixas de apoio, fuja do corredor central do raio e use ataques aéreos.'] };
  if (id === 'H23') return { html: true, steps: [...D.inherited['h23-map'].routes.map(r => `<b>${esc(r.name)}</b>: ${r.path.map(esc).join(' → ')}. ${esc(r.note)}`), 'Chefe: Lavarre. Depois da vitória, o Orb of Love.'] };
  if (LG && !g.steps) return { steps: LG.route.map(s => s.replace(/;?\s*cena com Precis relatada/, '')).map(clean), note: g.note };
  return { steps: g.steps || [], tip: g.tip, note: g.note };
}

CHAPTERS.forEach(c => KNOWN.add('ch:' + c.id));
const PN = id => +id.slice(1);
const ALERTA = {
  H09: ['sem-volta', 'Sem volta', 'Ao se inscrever no torneio, você não sai mais de Lacuer. Compre e organize tudo antes. A Deadly Edge de Gamgee só vale logo depois da final. Welch também entra aqui: faça a Private Action dela antes de concluir o pedido de Bowman, em Linga.'],
  H15: ['cuidado', 'Atenção', 'Há uma luta aqui que não dá para vencer. O objetivo é sobreviver.'],
  H21: ['cuidado', 'Atenção', 'Nesta Field, voltar machuca o grupo. Siga em frente e evite os círculos de retorno.'],
  H24: ['cuidado', 'Atenção', 'Na primeira visita a Phynal as armas não funcionam. Recue e procure Mirage em Armlock.'],
  H25: ['janela', 'Janela única', 'O laboratório só é visitado uma vez. Pegue Moonlight+ e o Unique Spot #30, ao norte, antes de seguir o objetivo.'],
  H27: ['janela', 'Janela única', 'Algumas Private Actions só existem nesta janela, antes de L’Aqua.'],
  H28: ['salve', 'Salve antes', 'Faça um save separado antes do chefe final, no 8F.']
};
const AJUDA = [
  ['Não acho o cartão de Chisato.', 'Depois da cena no nível inferior da Cave of Crimson Crystals, volte pelo caminho de cima. Depois leve o cartão ao City Hall de Centropolis (3F).', 'H18'],
  ['O Psynard não aparece para voar.', 'Ele vem depois de vencer as duas Arachnovia na Cave of Crimson Crystals, com o convite de Noel.', 'H18'],
  ['Como ativo os lasers de Hoffman?', 'Os interruptores de laser azul seguem a ordem norte, sul, leste, oeste. Errar a ordem chama inimigos.', 'H12'],
  ['Onde consigo Mithril para a Aeterna?', 'Com Bunny Call em Hoffman, na costa. A receita: Deadly Edge + Mithril vira Blade of Minos; com mais um Mithril, Aeterna (Customization).', 'H12'],
  ['Não consigo entrar em outra cidade durante o torneio.', 'É assim mesmo: depois da inscrição em Lacuer, a cidade fica fechada até o fim do torneio.', 'H09'],
  ['A Field of Courage me derruba toda hora.', 'Voltar machuca o grupo nessa Field. Evite os círculos de retorno e vá sempre em frente. O chefe, Guardian, é fraco a Dark.', 'H21'],
  ['A Field of Love está difícil.', 'A ordem planejada é Wisdom, Courage, Might e Love. O Love é difícil cedo, e o guia sugere nível médio perto de 60.', 'H19'],
  ['Minhas armas não funcionam em Phynal.', 'É a primeira visita: recue e procure Mirage em Armlock. Depois, o Void Matter faz as outras armas funcionarem.', 'H24'],
  ['Perdi o laboratório de Armlock.', 'Ele só pode ser visitado uma vez. Se ainda não passou, vá ao norte antes do objetivo para pegar Moonlight+ e o Unique Spot #30.', 'H25'],
  ['Não consegui recrutar Welch.', 'Ela precisa de quatro no grupo, do torneio de Lacuer concluído e das Private Actions da ponte do castelo e da entrada da cidade. A janela fecha com o pedido de Bowman em Linga.', 'H09'],
  ['Noel e Chisato não cabem juntos.', 'Com oito no grupo, só um dos dois entra. Se quiser Chisato, recuse Noel quando tiver sete.', 'H18'],
  ['Opera e Ashton não aparecem juntos.', 'É assim: Ashton impede Opera e Ernest. Veja todas as exclusões em Companheiros.', 'H07'],
  ['Qual a ordem dos puzzles de Phynal?', 'Use o GPS da 6F no Atlas: são oito acionamentos e doze travessias. O chefe final fica no 8F.', 'H28']
];
const COMP = [
  ['Celine', [3, 4], 'Viaja com você até a Krosse Cave. Ao final, aceite que ela fique. Se recusar, ela volta por um trecho na Forest of Symbols (rota de Claude) e sai de vez.', 'Maga de apoio. Na rota de Claude, Leon é um caster mais forte.'],
  ['Ashton', [7], 'Em Harley, fale com o viajante da entrada sobre o dragão de duas cabeças. Volte às Salva Mines, siga pela esquerda até a Deep Lair e aceite ajudá-lo com a maldição.', 'Ao entrar, ele impede Opera e Ernest.'],
  ['Welch', [9], 'Termine o torneio de Lacuer com pelo menos quatro no grupo, volte à cidade e faça a Private Action da ponte do castelo (primeira ou segunda opção). Outra PA na entrada da cidade a recruta.', 'Dá para perder: faça antes de concluir o pedido de Bowman em Linga.'],
  ['Precis', [10], 'Veja a cena ao entrar em Linga e faça a Private Action dela (primeira rua à direita). Ela entra quando você sai da cidade.', 'Impede Bowman.'],
  ['Bowman', [10], 'Em Linga, visite a farmácia sem ver a Private Action de Precis. Abra a Sacred Grounds, pegue as ervas raras e ele pede para entrar.', 'Impede Precis.'],
  ['Opera', [7, 12], 'Veja o homem de três olhos em Krosse, faça o torneio de Lacuer, ache-a no bar de Hilton, ouça o rei sobre o Mountain Palace e siga pelo caminho mais à direita. Aceite depois do Strange Laboratory e confirme de novo depois de Hoffman.', 'Só entra se Ashton ficou de fora.'],
  ['Ernest', [12], 'Examine a nave caída na Sacred Forest. Depois de Hoffman Ruins ele se junta a Opera.', 'Exige Opera: recusar Ernest faz Opera sair.'],
  ['Leon', [11], 'Só na rota de Claude. Nesta campanha ele entrou no laboratório da ala leste do castelo de Lacuer. Se ele sair, peça que fique ao chegar em Eluria Settlement.', 'Na rota de Rena, no lugar dele entra Dias.'],
  ['Dias', [13], 'Só na rota de Rena. Ele se oferece depois do trecho de Lacuer Front Line Base.', 'A rota de Claude nunca o recruta.'],
  ['Noel', [18], 'Pede para entrar depois da luta final da Cave of Crimson Crystals.', 'Com oito no grupo, ele disputa a vaga de Chisato. Recuse se tiver sete e quiser Chisato.'],
  ['Chisato', [17, 18, 19], 'Veja os eventos dela em Centropolis e North City, pegue o cartão na Cave of Crimson Crystals e aceite a oferta no 3F do City Hall.', 'Precisa de vaga livre. Perde-se se faltar algum evento.']
];
function renderComp() {
  return `<header class="ch-head"><div class="ch-title"><span class="ch-num">★</span><div><div class="kicker">Ajuda rápida</div><h2 style="margin:6px 0 0">Companheiros</h2></div></div><p class="ch-goal">São 13 personagens e oito vagas, com Claude e Rena fixos. Algumas escolhas excluem outras, e duas entradas se perdem se você passar do ponto.</p></header>
  <div class="stack">
    <aside class="alerta"><b>Regras que contam</b><p>Ashton impede Opera e Ernest. Precis e Bowman se excluem. Ernest exige Opera. Leon é só da rota de Claude; Dias, só da de Rena. Noel e Chisato disputam a última vaga.</p></aside>
    <section class="comp-grid">${COMP.map(c => `<article class="boss comp"><header><span class="bk">${c[1].length > 1 ? 'Partes' : 'Parte'} ${c[1].join(', ')}</span><h3>${esc(c[0])}</h3></header><p>${esc(c[2])}</p><p class="cnote">${esc(c[3])}</p><a class="chip info" href="#detonado/H${String(c[1][0]).padStart(2, '0')}">Abrir a Parte ${c[1][0]}</a></article>`).join('')}</section>
    <p class="tiny">Reunido de guias de recrutamento publicados (RPG Site, Destructoid) e do detonado de SLTE. Onde os guias divergem, vale o que o jogo mostrar na hora.</p>
  </div>`;
}
function chapterDone(id) { return Store.has('ch:' + id); }
function updateProg() {
  const el = $('#det-prog'); if (!el) return;
  const n = CHAPTERS.filter(c => chapterDone(c.id)).length, last = Store.pref('last');
  const nextC = CHAPTERS.find(c => !chapterDone(c.id));
  el.innerHTML = `<div class="prog-top"><b>${n}</b> de ${CHAPTERS.length} partes concluídas</div><div class="meter" aria-hidden="true"><i style="width:${Math.round(n / CHAPTERS.length * 100)}%"></i></div>` +
    (nextC ? `<a class="btn sm gold" href="#detonado/${nextC.id}">Continuar: Parte ${PN(nextC.id)}</a>` : '<p class="tiny" style="margin:6px 0 0">Campanha completa. Os 99 finais esperam.</p>');
  $$('#v-detonado .route-line a[data-ch]').forEach(a => a.classList.toggle('done', chapterDone(a.dataset.ch)));
}
function renderAjuda() {
  return `<header class="ch-head"><div class="ch-title"><span class="ch-num">?</span><div><div class="kicker">Ajuda rápida</div><h2 style="margin:6px 0 0">Estou travado</h2></div></div><p class="ch-goal">Os tropeços mais comuns da campanha, cada um com a saída e a parte onde ele acontece.</p></header>
  <div class="stack"><section class="article faq">${AJUDA.map(a => `<details class="fold"><summary>${esc(a[0])}</summary><div class="fold-in"><p>${spoilNames(esc(a[1]))}</p><a class="chip info" href="#detonado/${a[2]}">Abrir a Parte ${PN(a[2])}</a></div></details>`).join('')}</section></div>`;
}
VIEWS.detonado = {
  render(el) {
    const regions = [];
    CHAPTERS.forEach(c => { if (!regions.length || regions[regions.length - 1].name !== c.region) regions.push({ name: c.region, items: [] }); regions[regions.length - 1].items.push(c); });
    el.innerHTML = `<div class="wrap">
      <div class="sec-head"><div class="kicker">01 // Detonado completo</div><h2>A jornada de Claude, em 29 partes</h2>
      <p class="lede">Cada etapa traz o caminho, o que não dá para perder e as capturas da campanha. Quer entender o que o jogo faz com quem joga? Abra o laboratório no fim da página.</p></div>
      <div class="det">
        <aside class="det-side panel" aria-label="Índice de capítulos">
          <div class="prog" id="det-prog"></div>
          <div class="search"><input type="search" id="det-q" placeholder="Buscar item, lugar, chefe…" aria-label="Buscar no detonado"></div>
          <p class="tiny" id="det-qinfo" aria-live="polite" style="margin:8px 0 0"></p>
          <ol class="route-line"><li class="reg">Ajuda</li><li><a href="#detonado/companheiros" data-ch="companheiros"><span class="dot"></span><span><span class="hid">★</span><span class="t">Companheiros</span></span></a></li><li><a href="#detonado/ajuda" data-ch="ajuda"><span class="dot"></span><span><span class="hid">?</span><span class="t">Estou travado</span></span></a></li>${regions.map(rg => `<li class="reg">${esc(rg.name)}</li>${rg.items.map(c => `<li><a href="#detonado/${c.id}" data-ch="${c.id}"><span class="dot"></span><span><span class="hid">${PN(c.id)}</span><span class="t">${esc(c.title)}</span></span></a></li>`).join('')}`).join('')}</ol>
        </aside>
        <article id="det-main" aria-live="polite"></article>
      </div></div>`;
    this.index = CHAPTERS.map(c => {
      const r = chapterRoute(c.id); const g = GUIA[c.id] || {};
      const loot = D.loot.filter(l => l.stage === c.id).map(l => l.item).join(' ');
      const extra = c.id === 'H15' ? ET_ROWS.map(e => e.item).join(' ') : c.id === 'H18' ? D.inherited['h18-map'].points.map(p => p.label).join(' ') : c.id === 'H20' ? D.inherited['h20-map'].points.map(p => p.label).join(' ') : c.id === 'H23' ? D.inherited['h23-map'].loot.map(p => p.name).join(' ') : c.id === 'H21' ? D.inherited['h21-field-of-courage'].records.map(p => p.label).join(' ') : c.id === 'H12' ? HOFFMAN.map(h => h[1]).join(' ') : '';
      const M = MAIS[c.id] || {};
      return { id: c.id, txt: norm([c.title, c.region, c.goal, (r.steps || []).join(' '), (r.trail || []).join(' '), r.note, g.tip, loot, extra, (M.steps || []).join(' '), (M.loot || []).join(' '), (M.boss || []).flat().join(' '), (M.pa || []).join(' '), M.shop, M.tip].join(' ')) };
    });
    const q = $('#det-q', el);
    q.addEventListener('input', () => {
      const v = norm(q.value.trim());
      const hits = v.length < 2 ? null : this.index.filter(x => x.txt.includes(v)).map(x => x.id);
      $$('.route-line a', el).forEach(a => { a.classList.toggle('match', !!hits && hits.includes(a.dataset.ch)); a.classList.toggle('nomatch', !!hits && !hits.includes(a.dataset.ch)); });
      $('#det-qinfo', el).textContent = hits ? (hits.length ? `Aparece em: ${hits.map(h => 'Parte ' + PN(h)).join(', ')}` : 'Nada por aqui. Tente o Atlas.') : '';
    });
  },
  param(p) {
    const lastP = Store.pref('last');
    if (p === 'ajuda' || p === 'companheiros') {
      $$('#v-detonado .route-line a').forEach(a => a.setAttribute('aria-current', a.dataset.ch === p ? 'true' : 'false'));
      $('#det-main').innerHTML = p === 'ajuda' ? renderAjuda() : renderComp(); watchDecode($('#det-main')); updateProg(); return;
    }
    const id = CH[p] ? p : (CH[lastP] ? lastP : 'H01');
    if (CH[p]) Store.pref('last', id);
    $$('#v-detonado .route-line a').forEach(a => a.setAttribute('aria-current', a.dataset.ch === id ? 'true' : 'false'));
    const cur = $(`#v-detonado .route-line a[data-ch="${id}"]`); if (cur && innerWidth > 1080) cur.scrollIntoView({ block: 'nearest' });
    $('#det-main').innerHTML = renderChapter(id);
    refreshChecks($('#det-main'));
    watchDecode($('#det-main'));
    const main = $('#det-main');
    $$('[data-done]', main).forEach(b => b.onclick = () => { const v = !chapterDone(id); Store.set('ch:' + id, v); b.setAttribute('aria-pressed', v); b.textContent = v ? '✓ Parte concluída' : 'Marcar parte como concluída'; updateProg(); toast(v ? 'Parte marcada como concluída.' : 'Marcação removida.'); });
    $$('[data-jump]', main).forEach(b => b.onclick = () => { const t = $('#' + b.dataset.jump, main); if (t) t.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'start' }); });
    updateProg();
  }
};

function renderChapter(id) {
  const c = CH[id], cf = CFG[id] || {}, r = chapterRoute(id);
  const i = CHAPTERS.indexOf(c), prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1];
  const iLate = CHAPTERS.findIndex(x => x.id === 'H24'), late = i >= iLate;
  const S = t => late || id === 'H15' ? spoilNames(t) : t;
  const M = MAIS[id] || {};
  const REPL = ['H11', 'H24', 'H27'];
  const base = REPL.includes(id) ? [] : (r.steps || []).filter(Boolean).map(s => S(r.html ? s : esc(s)));
  const steps = [...(M.steps || []).map(s => S(esc(s))), ...base].map(s => `<li>${s}</li>`).join('');
  const lootHtml = M.loot ? `<section class="article" id="s-tesouros"><h3>Tesouros e Unique Spots</h3><ul class="clean loot">${M.loot.map(l => `<li>${S(esc(l))}</li>`).join('')}</ul></section>` : '';
  const bossHtml = M.boss ? `<section class="bosses" id="s-chefes">${M.boss.map(b => `<article class="boss"><header><span class="bk">Chefe</span><h3>${spoilNames(esc(b[0]))}</h3></header><dl><div><dt>HP</dt><dd>${esc(b[1])}</dd></div><div><dt>Fraco a</dt><dd>${esc(b[2])}</dd></div><div><dt>Resiste</dt><dd>${esc(b[3])}</dd></div></dl><p>${spoilNames(esc(b[4]))}</p></article>`).join('')}</section>` : '';
  const paHtml = M.pa ? `<section class="pabox"><h4>Private Actions</h4><ul class="clean">${M.pa.map(p => `<li>${S(esc(p))}</li>`).join('')}</ul></section>` : '';
  const shopHtml = M.shop ? `<aside class="shopbox" id="s-compras"><b>Compras</b><p>${esc(M.shop)}</p></aside>` : '';
  const trail = r.trail ? `<div class="trail" aria-label="Trajeto">${r.trail.map((t, k) => `<i>${esc(t)}</i>${k < r.trail.length - 1 ? '<b>→</b>' : ''}`).join('')}</div>` : '';
  const lab = withLab(() => {
    const abc = (cf.abc || []).map(k => T_ABC[k] ? `<div class="abc" aria-label="Contingência ${k}"><div><span>${k} · Antecedente</span>${esc(T_ABC[k].a)}</div><div><span>Resposta</span>${esc(T_ABC[k].r)}</div><div><span>Consequência programada</span>${esc(T_ABC[k].c)}</div><div class="hyp"><span>Hipótese ${prov('H')}</span>${esc(T_ABC[k].h)}</div></div>` : '').join('');
    const labs = (cf.lab || []).map(k => LAB[k] ? `<div class="panel" style="padding:14px 16px"><div class="row" style="justify-content:space-between"><b>${k} · ${esc(LAB[k].title)}</b><a class="btn sm" href="#lab/${k}">Abrir módulo</a></div><p class="small muted" style="margin:6px 0 0">${esc(LAB[k].interpretation)}</p></div>` : '').join('');
    const labDocs = (cf.labDocs || []).map(t => md(mdSection(GUIDE, t, true), { spoil: late })).join('');
    const body = abc + labs + labDocs;
    return body ? `<details class="fold lab"><summary>🔬 Laboratório <span class="tease">${esc(TEASE[id] || 'O que esta etapa faz com o comportamento de quem joga?')}</span></summary><div class="fold-in stack">${profSay(esc(PROF[id] || 'Antecedente, resposta, consequência programada. Se é reforço, só um teste diria.'))}<p class="small muted" style="margin:0">Fontes desta etapa: ${srcs(c.sourceIds)}</p>${body}</div></details>` : '';
  });
  return `
  <header class="ch-head">
    <div class="ch-title"><span class="ch-num">${id.slice(1)}</span><div><div class="kicker">${esc(c.region)} · Parte ${PN(id)}</div><h2 style="margin:6px 0 0">${S(esc(c.title))}</h2></div></div>
    <p class="ch-goal">${S(esc(DEK[id] || c.goal))}</p>
    ${cf.atlas ? `<div class="row"><a class="chip info" href="#atlas/${cf.atlas}">◎ Mapa e tesouros no Atlas</a></div>` : ''}
  </header>
  ${ALERTA[id] ? `<aside class="alerta ${ALERTA[id][0]}" role="note"><b>${ALERTA[id][1]}</b><p>${S(esc(ALERTA[id][2]))}</p></aside>` : ''}
  ${(() => { const j = [['s-caminho', 'Caminho', steps || trail], ['s-tesouros', 'Tesouros', M.loot], ['s-chefes', 'Chefes', M.boss], ['s-compras', 'Compras', M.shop]].filter(x => x[2]); return j.length > 1 ? `<nav class="ch-jump" aria-label="Nesta parte">${j.map(x => `<button type="button" data-jump="${x[0]}">${x[1]}</button>`).join('')}</nav>` : ''; })()}
  <div class="stack">
    ${steps || trail ? `<section class="article" id="s-caminho"><h3>O caminho</h3>${trail}<ol class="steps">${steps}</ol>${r.note ? `<p class="aside-note">${S(esc(r.note))}</p>` : ''}</section>` : ''}
    ${lootHtml}
    ${bossHtml}
    ${paHtml}${shopHtml}
    ${r.tip ? `<aside class="tipbox"><b>Dica</b><p>${esc(r.tip)}</p></aside>` : ''}
    ${M.tip ? `<aside class="tipbox"><b>Dica</b><p>${S(esc(M.tip))}</p></aside>` : ''}
    ${cf.miss ? `<aside class="miss"><h4>Não perca</h4><ul>${cf.miss.map(m => `<li>${S(esc(m))}</li>`).join('')}</ul></aside>` : ''}
    ${(cf.imgs || []).length ? `<section><h4>Da campanha</h4><div class="shots">${cf.imgs.map(x => shot(x)).join('')}</div></section>` : ''}
    ${id === 'H29' ? `<a class="btn gold" href="#finais">Abrir os 99 finais →</a>` : ''}
    ${lab}
    <div class="done-row"><button type="button" class="btn gold" data-done="${id}" aria-pressed="${chapterDone(id)}">${chapterDone(id) ? '✓ Parte concluída' : 'Marcar parte como concluída'}</button></div>
  </div>
  <nav class="ch-nav" aria-label="Capítulos vizinhos">
    ${prev ? `<a href="#detonado/${prev.id}">← Parte ${PN(prev.id)}<b>${(i - 1 >= iLate) ? spoilNames(esc(prev.title)) : esc(prev.title)}</b></a>` : '<span></span>'}
    ${next ? `<a class="next" href="#detonado/${next.id}">Parte ${PN(next.id)} →<b>${(i + 1 >= iLate) ? spoilNames(esc(next.title)) : esc(next.title)}</b></a>` : '<span></span>'}
  </nav>
  <nav class="m-bar" aria-label="Navegação rápida">${prev ? `<a href="#detonado/${prev.id}">← ${PN(prev.id)}</a>` : '<span></span>'}<a href="#detonado/ajuda">Ajuda</a><button type="button" onclick="scrollTo(0,0)">Índice ↑</button>${next ? `<a href="#detonado/${next.id}">${PN(next.id)} →</a>` : '<span></span>'}</nav>`;
}
const TEASE = {
  H02: 'Por que trocar de personagem já é uma decisão sobre contingências?', H03: 'Gastar SP agora para pagar menos depois: investimento precorrente.', H04: 'Um aliado fora da equipe que ainda age na luta.',
  H07: 'Ashton custa 80% do seu dinheiro numa PA. E se você esvaziar a carteira antes?', H09: 'Uma espada que é insumo de outra espada.', H11: 'Duas artes num botão mudam o microrritmo da luta.',
  H12: 'Interruptores, carrinhos e o controle discriminativo do ambiente.', H15: 'Quando o critério deixa de ser vencer e passa a ser sobreviver.', H18: 'Resgatar uma criatura e ganhar o céu.', H19: 'O que acontece quando o mapa inteiro fica a um voo de distância?',
  H20: 'Cada passo muda os passos possíveis: o labirinto como sistema de estados.', H21: 'Voltar custa HP. A direção virou dimensão da resposta.', H23: 'Circuitos de flores e um botão de reset.', H24: 'A arma que deixa de funcionar.', H26: 'Alarmes que chamam inimigos: obstáculo ou oportunidade?',
  H27: 'Uma condição narrativa que reescreve o que o ataque produz.', H28: 'Oito acionamentos, doze travessias: o custo de navegar.', H29: 'Do final único à coleção: variar para colecionar.'
};
const PROF = {
  H07: 'Comprar Magic Film e replicar itens antes da PA reduziu a perda proporcional. A resposta terminal ficou mais barata porque o ambiente foi transformado antes.',
  H18: 'Repare: a vitória aqui não dá só EXP. Ela muda a topologia do mundo.',
  H20: 'O labirinto incomodou na campanha. Isso é avaliação verbal, não medida de esforço, mas é um bom ponto de partida para o Eixo II.',
  H26: 'Foi depois da Mithril Mesh+ de Minae que o Equip Wizard apareceu no print. Um item novo, uma pergunta, um Yes.',
  H28: 'O GPS encurta a busca. O puzzle continua pedindo as mesmas respostas, só que sem tentativa e erro.',
  H29: 'Quando o jogo guarda o epílogo, terminar vira começar de novo com outra meta.'
};
/* Tesouros de Hoffman (H12), reescritos do inventário do corpus */
const HOFFMAN = [['1F', 'Artemis Leaf ×5'], ['1F', 'Splinter+'], ['1F', 'White Clip+'], ['B1', 'Orichalcum ×2'], ['B1', 'Fine Shield'], ['B1', 'Goddess Statuette ×3'], ['B1', 'Hexagram Card ×3'], ['B1', 'Primavera (sudoeste)'], ['B1', 'Wizard’s Cap'], ['B1', 'Joia (?JEWELRY)'], ['B1', 'Holy Mist'], ['B1', 'Playful Handy Stick'], ['Exterior', 'Meat ×8'], ['Exterior', 'Goddess Statuette ×3'], ['Exterior', 'Magic Clay ×3'], ['Exterior', 'Wolfsbane ×5'], ['Exterior', 'Mithril (Bunny Call)'], ['Unique Spot', 'The Glint of Hidden Power']];

/* ================= GUIA EXPANDIDO =================
   Complemento do detonado com o walkthrough de SLTE (ArrPeeGeeZ), consultado em 13/12/2026,
   reescrito em português. Tesouros, chefes, Private Actions de Claude e compras por etapa. */
const EXTRA_SRC = [
  ['Recrutamento: RPG Site', 'https://www.rpgsite.net/feature/14999-star-ocean-the-second-story-r-character-recruitment-guide-and-best-party'],
  ['Recrutamento: Destructoid', 'https://www.destructoid.com/how-to-recruit-every-star-ocean-second-story-party-member/'],
  ['Parte 1: Sacred Forest', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_2.html'],
  ['Parte 2: Arlia', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_65.html'],
  ['Parte 3: Salva Mines', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_17.html'],
  ['Parte 4: Salva', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-salva.html'],
  ['Parte 8: Marze', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_3.html'],
  ['Parte 12: Lacuer City', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_78.html'],
  ['Parte 17: Lacuer Front Line Base', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_21.html'],
  ['Parte 20: North City', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_74.html'],
  ['Parte 27: L’Aqua', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_84.html'],
  ['Parte 28: Armlock', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_54.html'],
  ['Parte 30: Os Ten Wise Men', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_28.html'],
  ['Pós-game: Maze of Tribulations', 'https://www.arrpeegeez.com/2023/11/star-ocean-second-story-r-walkthrough_14.html']
];
/* boss: [nome, HP, fraquezas, resistências, tática] */
const MAIS = {
  H01: {
    steps: ['O jogo começa na nave Calnus, a caminho de Milokeenia. Abra a porta do domo pelo painel à direita e aproxime-se da cápsula que solta faíscas ao norte.', 'Na Sacred Forest, Claude espanta o monstro com a Phase Gun, segue Rena para oeste e os dois partem para Arlia.'],
    loot: ['Fruit Syrup: siga para leste rumo à clareira maior e pegue o desvio ao norte.', '300 FOL: lado leste da clareira grande, numa área lateral.'],
    tip: 'Fuja dos Gerel vermelhos: são fortes demais para o começo e se multiplicam. Ataque inimigos pelas costas no mapa para começar a luta em vantagem, e conte-ataque no flash vermelho.'
  },
  H02: {
    steps: ['Em Arlia, visite a casa de Rena e depois a do prefeito Regis, a leste: no andar de baixo ele dá uma Longsword.', 'Siga para Salva, ao norte, e fale com o mordomo da mansão do nordeste.', 'Na rota de Claude, a Phase Gun abre caminho na mansão e fica sem energia por um tempo. Saia pela estátua suspeita do escritório leste, que revela uma passagem para as minas.'],
    loot: ['Arlia: Magic Canvas no alto da igreja de telhado azul; Blueberries e Blackberries no quarto do casal recém-casado; 250 FOL, Resurrection Elixir e Leather Armor ao lado da Arlia Goods; Strawberry Jam na casa em forma de barril.', 'Unique Spot Rustic Waterwheel (oeste de Arlia, subindo o riacho): 2 Resurrection Elixirs.', 'Mansão de Allen: Talisman no quarto oeste do 2F e Fried Egg na sala de jantar.', 'Salva Mines: Blueberries e Anklet a oeste da entrada; Blackberries à direita do cruzamento; Buckler a nordeste; Resurrection Elixir a noroeste; Blueberries e Spectacles na clareira do Save Point.', 'Unique Spot Quietly Gleaming Minerals, a leste do monte central: Rubies e Silver.', 'Caminho Arlia–Salva: 5 Blueberries a sudoeste de Arlia e Talisman na praia ao sul.'],
    boss: [['Allen Tucks', '1.800', 'Light', 'Shadow', 'Lute com Claude usando golpes e Air Slash, contra-ataque no flash e mantenha Allen longe de Rena, que fica atrás curando.']],
    pa: ['Ashton, fora da loja de itens de Arlia: compre o capacete antigo. Custa 80% do seu FOL (mínimo de 1.000) e dá o Dragon’s Ribbon.', 'Rena, no 2F da casa dela, antes de dormir na estalagem de Krosse: pergunte sobre o passado.', 'Celine, fora da loja: aceite o presente (uma joia que vira Talisman).', 'Em Salva, na joalheria: compre algo de 200 FOL para Rena e ganhe o Leaf Pendant.'],
    shop: 'Arlia Goods: Blackberries, Blueberries e algumas Aquaberries. Em Salva, equipamento básico para Claude e Rena.'
  },
  H03: {
    steps: ['Chegue à noite e durma na estalagem (a primeira noite é grátis).', 'No castelo, marque audiência na recepção e pergunte ao rei sobre os três assuntos: 600 FOL e o Travel Permit.', 'Na saída da cidade, Celine convida o grupo para a caverna e entrega um Treasure Map.'],
    loot: ['Castelo: Leather Helmet e Wooden Shield no arsenal oeste; 400 FOL no quarto do príncipe.', 'Unique Spot Portrait of Prince Clauzer (escada da esquerda): 100 FOL e Unique Portrait A.', 'Mapa: 3 Blackberries a oeste de Salva; Gold Cross na entrada das Lasgus Mountains; 5 Eggs and Dairy no penhasco a oeste; Lunar Talisman na floresta a sudeste; 4 Artemis Leafs na porta da Krosse Cave.', 'Com Bunny Call, mais tarde: 4 Magic Canvases e Unique Spot A Coral Paradise (Blue Talisman+) na praia ao sul da caverna; 2 The Bestiary na serra ao lado.'],
    pa: ['Rena, na catedral, depois da primeira noite.', 'Celine (cadeia de três partes com Clyde, só na rota de Rena) abre o final especial de Celine.'],
    shop: 'Broadsword para Claude e armaduras na loja oeste; ingredientes com o cozinheiro do restaurante.',
    tip: 'Invista os primeiros SP em Determination. As Lasgus Mountains, a sudoeste, ainda são fortes demais: pegue só o baú da entrada.'
  },
  H04: {
    loot: ['Entrada: 4 Artemis Leafs. Logo dentro há um Save Point.', '1.000 FOL na rotatória do ramo noroeste; Blackberries mais ao norte.', 'Blueberries, Leather Boots e Resurrection Mist nos cruzamentos do norte; 5 Eggs and Dairy no caminho da esquerda.', 'Dois baús roxos com Blackberries e Silver: abri-los chama inimigos.', 'Sala das gárgulas: 3 Green Beryls no Unique Spot Jade Columns, Walls of the Soul, Sweet Potion, 500 FOL, Wood Shield+, Ancient Text, AA Device e Laeticia Jewel.'],
    tip: 'As gárgulas voam rápido: espere uma magia derrubá-las e então ataque com Arts. Pular o baú mais perto da porta evita a luta. A Laeticia Jewel invoca a heroína de The Divine Force como ataque de reserva.'
  },
  H05: {
    steps: ['O caminho até Kurik é longo, mas os inimigos são fracos.', 'Na praça, veja o aviso de Philia. A cena só acontece uma vez.', 'Ketil rouba um tripulante: fale com as duas crianças perto das docas, encontre Ketil no bar e leve-o até elas.', 'Resolva tudo em Kurik antes de falar com o capitão (casaco bordô, no fim do cais).'],
    loot: ['Caminho: 10 Lavender na ponte a oeste da Krosse Cave; 8 Athelas na praia a leste; Safety Shoes à beira do lago perto do Mountain Palace; 4 Potions of Merlin no banco de areia ao norte.', 'Unique Spot Dawn-Lit Cascades (colinas a sudeste): Benefaction Card.', 'Kurik: Lyre no depósito da mansão da colina; Seafood, Grains e Vegetables no restaurante.', 'Unique Spot Old Lighthouse (mirante ao lado da Guild): Lunar Talisman +1.', 'Com Bunny Call: 2 Faerie Mists, Plate Helmet e Princess Ring+ nos platôs.'],
    shop: 'Sinclair para Claude e Hard Knuckles para Rena na loja de armas; Harmonica no antiquário.',
    tip: 'Para furtar o Sprite’s Bracelet de Philia é preciso Pickpocketing e a Thief’s Glove, vendida em Harley por 40.000 FOL. Missões da Guild ajudam a juntar o dinheiro.'
  },
  H06: {
    steps: ['Kurik ficou submersa: siga para Marze, a leste do cruzamento depois da ponte de Krosse.', 'Conheça Dias Flac na casa a noroeste do Save Point. O grupo se divide: Claude segue com Celine.', 'Na manhã seguinte você recebe as Mud Shoes, necessárias para atravessar a lama da floresta.', 'Na Forest of Symbols, derrote primeiro o Enemy Leader de cada bando para quebrar o escudo de todos.'],
    loot: ['Marze: Unique Spot Monument of Truth (3 Witch Powders); Silk Robe na casa de Celine; Purple Amulet, Silence Card e Sour Syrup na casa do ancião.', 'Floresta: 3 Smelling Salts e Amber Robe na rota nordeste; Knight’s Shield+ na rota noroeste; 1.000 FOL a oeste da segunda clareira; 5 Crystals num beco sem saída; 3 Resurrection Elixirs perto do Save Point.'],
    boss: [['Snow Ogre', '25.250', 'Fire e Light', 'Dark', 'Brigão corpo a corpo e difícil de atordoar. Fique perto, espere o flash vermelho, esquive e contra-ataque enquanto Celine conjura.']],
    pa: ['Rena, num vendedor ao norte de Marze: responda “You’re right”.'],
    shop: 'Flame Sword para Claude e Ruby Wand para Celine na primeira loja a leste.',
    tip: 'Celine não cura: leve muitos itens de recuperação. Gaste SP e BP antes de entrar.'
  },
  H07: {
    loot: ['Caminho de Marze: 5 Magic Canvases num desvio ao sul.', 'Harley: Ring of Sadness na casa de Eleanor; Leather Boots, Ring Mail (sala escondida), 1.200 FOL e Sinclair na mansão de Zandor.', 'Unique Spot The Emperor of Fish (escada norte): 5 Fishy Fragrances.', 'Reel, nas docas, troca peixes por prêmios e libera a Fish Encyclopedia.'],
    pa: ['Bowman: siga-o até a casa de Eleanor; depois, na biblioteca de Linga, ele descobre a erva Metorx, que fica nas Lasgus Mountains. Volte a Harley e decida se usa a erva.'],
    shop: 'Thief’s Glove no antiquário (40.000 FOL). Sashimi no restaurante recupera SP. O barco para Lacuer custa 120 FOL.'
  },
  H08: {
    loot: ['Unique Spot Hilton’s Open-Air Market, no meio do mercado leste: 3 Cinderella Glasses.', 'Há pesca na escada mais perto do navio.'],
    shop: 'Relax Perfume (ajuda no Pickpocketing) e materiais de Item Creation na última loja; Cemballo na banca de música.',
    pa: ['Na estalagem, Rena percebe o comportamento suspeito de Claude à noite.', 'Furte o Locket do menino ao sul da Guild.']
  },
  H09: {
    steps: ['A caminho de Lacuer: 2 Orichalcum no cabo ao norte de Hilton e 7 Shrimp na estrada da esquerda.', 'Em Lacuer, inscreva-se no torneio na recepção do castelo. Daqui em diante não dá para sair da cidade.', 'Escolha um patrocinador: Edda, à esquerda, tem a Walloon Sword, a arma mais forte disponível.', 'Durma na estalagem e, no dia do torneio, fale com o soldado da arena, sob a sala do trono.', 'Adversários: Amon Rau (fácil), Dorr Adan (contra-ataque) e Woses Durahan (use Air Slash à distância). A final contra Dias é derrota certa.', 'Volte ao patrocinador para o prêmio de segundo lugar: o equipamento e 6.500 FOL.'],
    loot: ['Unique Spot Statue of the 3 Warriors, na entrada: 3 Scrolls of Power.', 'Castelo: 3 Sour Syrups no depósito; Star Earring no 2F oeste.'],
    pa: ['Uma senhora na rua oeste pede compras: leve o Errand Gold e ganhe Star Ruby e Rainbow Diamond.', 'Welch cai do céu na ponte do castelo depois do torneio, se o grupo tiver pelo menos quatro.', 'Welch discute com um vendedor de armas: separar melhora a relação; assistir rende 50.000 FOL.'],
    shop: 'Luxury Grape Juice na barraca de comida fica mais caro com o tempo: compre cedo.'
  },
  H10: {
    steps: ['Na chegada, Precis aparece. Recrutá-la impede Bowman.', 'Na casa de Keith, o assistente manda falar com Bowman, dono da farmácia.', 'No Sacred Grounds, só servem ervas com nome dourado: Clarisage, no caminho, ou Dillwhip, que cai dos Visseya no fundo da caverna.', 'Entregue a erva, vá com Bowman até Keith (que fica com o Ancient Text) e descanse na casa de Bowman.'],
    loot: ['Caminho: Fuzzy Handy Stick na estrada oeste de Lacuer.', 'Crateras ao norte de Linga: 5 Goddess Statuettes, Star Necklace e o Unique Spot Gift from the Sky (Meteor Ring).', 'Unique Spot da Lacuer Academy: dois exemplares de Life in Nature, Secrets of the Earth, Pocket Encyclopedia e All About Herbs.', 'Sacred Grounds: Mechanic’s Toolbox, Magic Clay, 7.000 FOL, Chain of Might, Mixed Syrup, Medicine Bottle, Rainbow Diamond e Twin Splicers; no covil, Rune Buckler (avaliar) e Cinderella Glass.', 'Unique Spot A Grand Burial Ground (esqueleto ao norte): 5 Goddess Statuettes.', 'Com Bunny Call: Aphrodisiac no cabo a oeste de Linga.'],
    boss: [['Visseya (três)', '40.000 cada', 'Light', '—', 'Mordem com veneno e engolem personagens: se os quatro forem engolidos, é game over. Mantenha-os longe com Special Arts e ataque o líder para atordoar o grupo. Recompensas: Orichalcum, Damascus e Dillwhip.']],
    pa: ['Rena, na biblioteca, depois da missão de Bowman: ajude-a a estudar.'],
    shop: 'Magic Camera na cooperativa da academia, indispensável para Replication. Paralysis e Stone Cures na farmácia.'
  },
  H11: {
    steps: ['Antes de voltar a Lacuer, termine o que estiver pendente fora da cidade: ao entrar, a missão trava o grupo.', 'Um guarda avisa do ataque ao norte. Registre-se na recepção do castelo.', 'No laboratório da ala leste, Leon entra no grupo e entrega o Combo Link.', 'No porto de Hilton, fale com o soldado ao lado do navio para ir a Hoffman.'],
    loot: ['Castelo: Plate Armor com o ferreiro Gamgee; 5.000 FOL atrás da cama do rei (só dá para pegar uma vez).']
  },
  H12: {
    loot: ['Costa: 8 Meat, 3 Goddess Statuettes, 3 Magic Clay, 5 Wolfsbane e Mithril (Bunny Call).', '1F: Artemis Leaf ×5, Splinter+ e White Clip+.', 'B1: Orichalcum ×2 e Fine Shield; 3 Goddess Statuettes; 3 Hexagram Cards; Primavera; Wizard’s Cap; Light Cross+ (joia avaliada); Holy Mist e Playful Handy Stick.', 'Unique Spot The Glint of Hidden Power, na câmara sul do B1.'],
    boss: [['Halfynx (dois, um líder)', '77.000', 'Light e Dark', 'Fire e Water', 'A magia Thunder Storm demora a carregar e acerta várias vezes. Use lutadores físicos, deixe um personagem distraindo o menor e concentre no líder, que atordoa com menos golpes. Recompensas: Star Ruby e a Energy Stone.']],
    tip: 'Os Protectors anulam Fire, Water e Wind: use armas neutras. Os Salamanders prendem um personagem e queimam: cerque-os.'
  },
  H13: {
    steps: ['Siga a estrada ao norte de Hilton até a base. Arsenal e loja no térreo, enfermaria em cima (dá para descansar).', 'Nas muralhas, examine a Lacuer Hope e fale com o comandante e com Dias.', 'Subir para as muralhas não tem volta: o Fast Travel fica bloqueado. Resolva tudo antes.', 'Na defesa, Cynne recua e Leon termina a Lacuer Hope, que varre os monstros.'],
    loot: ['Starry Night numa colina ao norte da base; 5 Scrolls of Power num platô ao sul (Bunny Call).', 'Unique Spot The Lacuer Hope: X Clip.'],
    boss: [['Cynne', '180.000', '—', 'todos os elementos', 'Voa. Cerque e ataque com golpes verticais ou de área até ele recuar.']],
    shop: 'Na loja da base: Walloon Sword e Guthgwine para Claude, Taloned Knuckles, Heavy Whip e Chameleon Rod.'
  },
  H14: {
    steps: ['Em Ell, três Stone Statues e um novo confronto com Cynne. O Fohn Wind derruba o grupo, e a derrota faz parte da história.', 'Claude acorda só com Leon e encontra Rena no assentamento, a leste.', 'O chefe, na casa do nordeste, aponta o próximo objetivo: o Sorcery Globe.', 'Pegue o ID Card com o atendente da loja: sem ele não se entra na torre.'],
    loot: ['Arsenal do assentamento (grátis): Veil Piercer, Metal Fang, Shield Swords, Fists of the Giant, 2 Plate Armors, 2 Silver Greaves, Fine Shield, 2 Silver Robes e Rune Cap.', 'Mapa de Ell: Searing Sword na cratera e Gale Earring+ no alto da cachoeira (Bunny Call); 4 Meat na praia nordeste.', 'Unique Spot The Claw Marks of Calamity, a leste: Moonlight.'],
    boss: [['Stone Statues (três)', '50.000 cada', 'Light', 'Dark', 'Use ataques antiaéreos e mantenha-as longe dos magos.']]
  },
  H15: {
    boss: [['Cynne + 2 Stone Statues', '216.000 (estátuas: 50.000)', 'estátuas: Light', 'Cynne: todos os elementos', 'Um personagem segura Cynne longe enquanto os outros derrubam as estátuas. Ataques antiaéreos ajudam muito. Recompensa: Emerald Ring.'], ['Metatron', '500.000', '—', 'quase tudo', 'Luta de sobrevivência: cerque para distraí-lo, mantenha Rena curando e, se o grupo cair, corra até o tempo acabar.']],
    tip: 'Fogo é a grande fraqueza da torre: um personagem com ataque de Fire facilita tudo. Os inimigos reaparecem a cada troca de andar. Equipe o Pixie’s Bracelet assim que pegar: ele cria itens no inventário.'
  },
  H16: {
    pa: ['Leon e Chisato, no 3F do City Hall, depois do Psynard: intervenha.', 'Noel, no 2F da estalagem, depois da primeira visita a Phynal: escolha a primeira opção.'],
    shop: 'Lezard’s Flask e Beret na loja de itens (Alchemy avançada); a loja de armas tem melhorias para quase todo o grupo. Guarde FOL.',
    tip: 'Veja a cena da mulher misteriosa ao norte da entrada do City Hall antes de sair: é ela quem deixa cair o cartão na caverna. A fonte da cidade serve para pescar.'
  },
  H17: {
    steps: ['Andar por Energy Nede não é prático: o objetivo é conseguir um Psynard em North City.', 'Na biblioteca, examine os computadores (Unique Spot Nedepedia). Depois vá ao Home, o prédio grande do norte.', 'A diretora Artis tenta ligar o grupo a um Psynard, e a tentativa vira luta.', 'Depois da vitória, o teletransportador da sala dos fundos leva à casa de Noel.'],
    loot: ['Nedepedia: três exemplares de Hermetic Philosophy, The Bestiary, Engineer’s Handbook e Operation Manual.'],
    boss: [['Psynard', '255.000', '—', '—', 'Saia da frente quando ele começar a cuspir fogo. Ataque pelos dois lados com Special Arts: ataques normais alcançam mesmo com ele no ar. Recompensa: Mind Ring.']],
    pa: ['Celine, na estalagem, lendo a sorte: pergunte sobre a compatibilidade com Claude. Some depois dos quatro Fields.', 'Rena, nos computadores da biblioteca.']
  },
  H18: {
    loot: ['Casa de Noel: Life in Nature, 20.000 FOL e 3 Pet Foods.', 'Ilha: Robe of Deception+, Saad Blade, 5 Death of Originality (Bunny Call) e 2 Amulets of Freedom.', 'Caverna: Cinderella Glass, Dream Bracelet, Moonstone ×7, Meteorite ×6, Amulet of Flexibility, Theory of Symbology, 15.000 FOL, 8 Spectacles, 3 Fruit Syrups (emboscada) e Eagle’s Shawl.'],
    boss: [['Arachnovia (duas)', '84.000', '—', '—', 'Defesa alta, teleporte e um líder que drena o HP do grupo. Derrube primeiro a maior: o dreno para e as duas ficam atordoadas. Use Arts rápidas ou de área, como a Rock Explosion de Claude.']],
    tip: 'Monstros surgem de repente pela caverna: olhe as costas. O Raid além das montanhas ao sul ainda é forte demais.'
  },
  H19: {
    loot: ['Armlock: 3 Star Rubies a leste, 6 Artemis Leafs no platô noroeste, Unique Spot The City of Weaponsmiths (2 Meteorites e 2 Mithril) e A Serene Garden in the Sky na praia ao norte (Aphrodisiac).', '10 Rune Metal atrás das montanhas a leste de Fun City (cuidado com o Raid).', 'L’Aqua: 3 Resurrection Mists no bosque ao sul e Unique Spot A Relaxing Aquarium (Aqua Ring+).', 'Mapa: Vera Idol ×2, Strength Bottle ×3, Potion of Might ×4, Goddess Statuette ×5 e 3 Experience Cards numa ilhota a oeste do Field of Might.'],
    pa: ['Ashton e Welch, no mercado de North City: frutas e relação.', 'Precis, na casa de Mirage em Armlock (depois do laboratório): explique a máquina.'],
    shop: 'Armlock tem as melhores armas desta fase. For a Few Fol More, escondida no bosque da ilhota entre o Field of Might e Princebridge, vende a Magical Rasp.',
    tip: 'Chisato é a última recrutável: a mesa dela fica no 3F do City Hall, a oeste. Ordem planejada dos Fields: Wisdom, Courage, Might e Love. O Love é bem difícil cedo; o guia sugere nível médio perto de 60.'
  },
  H20: {
    loot: ['Unique Spot An Out-of-Place Artifact, do lado de fora: 3 Potions of Merlin e 3 Holy Mists.'],
    boss: [['Guard Hand', '300.000 (caixas: 105.000)', 'Guard Box: Fire', 'Fire, Water e Earth', 'Destrua as caixas uma a uma: elas abastecem o chefe. Fique nas bordas, fora do corredor do raio. Depois ataque a mão, que voa: Arts antiaéreas, ou fique embaixo dela e bata para cima.']],
    tip: 'Controllers tomam o controle de um aliado: mantenha-os longe. Wizards resistem a quase tudo e petrificam; prenda-os entre dois personagens. Perdeu-se? Fast Travel para a entrada.'
  },
  H21: {
    boss: [['Guardian', '555.000', 'Dark', 'Fire, Water e Earth', 'Três fases: socos na primeira, ataques à distância e em área na segunda e, no último quarto, uma forma parada que dispara o laser Exterminate. Bata e recue antes dos golpes em área; magias e invocações rendem muito na fase final.']],
    tip: 'Fenrir Beasts petrificam com o bafo: cerque-as. Os Rikka paralisam por muito tempo; não deixe que se juntem.'
  },
  H22: {
    loot: ['Unique Spot Sunlight on the Snow, no ponto mais ao norte do Summit: 5 Hot Syrups.'],
    boss: [['Guardian', '555.000', 'Dark', 'Fire, Water e Earth', 'O mesmo Guardian de Courage, com as mesmas três fases. Magias, Arts à distância e invocações para a forma final.']],
    tip: 'Rota rápida: noroeste da entrada, norte no Mountainside e leste até o Summit. Ela pula vários baús. Athul Athuls, Insane Lords e Dark Crusaders em bando são perigosos: atordoe com golpes em área.'
  },
  H23: {
    boss: [['Lavarre + 2 Sunbreakers', '600.000 (Sunbreakers: 100.000)', 'Lavarre: Light', '—', 'Derrube os Sunbreakers primeiro: Lavarre fica atrás deixando o grupo lento, e eles lançam Star Flare. Depois, os três em cima dela.']],
    tip: 'Os Master Wizards são os mais perigosos daqui: petrificam, curam os outros e lançam Shadow Flare. Interrompa-os primeiro.'
  },
  H24: {
    steps: ['Em L’Aqua, a base militar do nordeste, Reel troca peixes por prêmios e a enfermaria da ala leste deixa dormir de graça.', 'As cenas levam a um Herush que passa por baixo da barreira de Phynal.', 'No píer há Save Point. Três lutas seguidas: a terceira é contra Zaphkiel, que nenhuma arma consegue arranhar. A derrota faz parte da história.', 'De volta a Centropolis, o próximo passo é Armlock.'],
    boss: [['Zaphkiel (primeiro encontro)', '512.000', '—', 'Fire, Earth e Dark', 'Invencível nesta visita, sem limite de tempo. Sobreviva até a cena.']]
  },
  H25: {
    steps: ['Ao chegar a Armlock pela história, a cidade trava até você encontrar Nall diante da Sealed Door, ao norte.', 'O teletransportador leva ao Symbological Weapons Laboratory, um trajeto quase linear.', 'Depois do laboratório, a Dra. Mirage (casa mais a leste, ao lado da estalagem) promete armas novas, mas precisa de LEA Metal. Nall entrega o cartão de Minae Cave.']
  },
  H26: {
    tip: 'Vencer o Barchian chefe desliga os outros Barchians e acaba com os encontros aleatórios: dá para catar o resto dos baús em paz. Dark Waters petrificam (ataque de longe) e Orange Balloons líderes drenam HP.'
  },
  H27: {
    steps: ['Mirage começa as armas anti-Wise Men e entrega o N.P.I.D., que dá entrada grátis em Fun City.', 'Na arena, treine contra monstros virtuais. Mirage aparece com a Godslayer (Claude), as Knuckles of Hope (Rena) e o Void Matter.', 'Salve e escolha visitar Nall. Zaphkiel invade a arena; Jophiel ataca do lado de fora.', 'Em Armlock, depois da casa de Mirage, Metatron espera na entrada da cidade.', 'Em L’Aqua, diga a Nall que está pronto: ele entrega o Symbol of Divinity. Siga para o píer de Phynal.'],
    boss: [['Zaphkiel', '512.500', '—', 'Fire, Earth e Dark', 'Agora ele sente os golpes. Cerque e atordoe, e mantenha-o longe do curandeiro, seu alvo preferido. Recompensa: Faerie Elixir.'], ['Jophiel', '450.000', '—', '—', 'Rápido, atira esferas e agarra personagens. Bunny Shoes ajudam a acompanhar; Arts à distância e magias funcionam bem. Recompensa: Velvet Tear.'], ['Metatron', '600.000', '—', 'Fire, Water, Wind, Earth e Light', 'O mais resistente dos três. Ataque até surgir o escudo; enquanto ele estiver invulnerável, troque de personagem e fuja até o escudo cair. Recompensa: Potion of Merlin.']],
    pa: ['Leon, na casa de Mirage depois da primeira visita a Phynal: não escolha “Well, a lot has happened”.', 'Leon e Opera, na estalagem de Centropolis, antes do treino em Fun City.'],
    tip: 'A cena de “par provável” antes de Phynal não trava nada: dá para mudar relações até a luta final.'
  },
  H28: {
    steps: ['Antes de entrar: nível 70 ou mais, armas dos Duel Battles da arena de Fun City e compras na For a Few Fol More.', 'Atrás de Phynal, só com Bunny Call: o baú com a Reflecting Plate e um Raid.'],
    boss: [['Zadkiel, Raphael e Camael', '358.700 / 427.800 / 288.250', 'Fire e Earth (Camael: Dark)', '—', 'Comece por Camael, o de menos HP, ou por Raphael, para cortar o Thunder Cloud. Interrompa o Noah de Camael. Recompensa: Sacrificial Dolls.'], ['Michael e Haniel', '720.000 / 675.000', 'Michael: Water', 'Michael absorve Fire', 'Michael é a ameaça maior (Spicule, Explode, Eruption). Proteja-se de Fire, ataque com Water e pegue os dois em fogo cruzado. Recompensa: Faerie Tear.'], ['Lucifer', '850.000', '—', 'Earth e Dark; imune a Water, Wind e Light', 'Equipe proteção forte contra Wind (os Thunder Rings do 7F ajudam). Cuidado com o Word of Death, que mata na hora. Cerque e quebre a guarda.'], ['Gabriel', '1.000.000', '—', '—', 'Quase só magias, e o Time of Truth acelera tudo. Máxima resistência elemental, grupo em volta dele, Arts neutras e invocações, e o curandeiro sempre de pé.']],
    tip: 'Quidonyas e River Slugs engolem personagens: ataque de longe. Mate os Niquia LM cedo, porque eles fortalecem os outros. Phantom Phoenixes são quase chefes: Arts antiaéreas. Vencer o jogo dá a conquista Hero of Light.'
  },
  H29: {
    steps: ['Abra o Clear Save (marcado com estrela dourada) e procure o velho no noroeste da arquibancada da arena de Fun City: ele leva a VR Expel.', 'Saia de Arlia e voe para o continente arenoso do sudoeste: o Maze of Tribulations fica na ponta sul. O Unique Spot Pyramid Amidst the Sands dá 100 SP e 100 BP.', 'O labirinto tem 13 andares, sem salvamento automático nem Fast Travel, com puzzles e chefes em quase todos.', 'No B13, Gabriel Celeste (1.800.000 HP, absorve Light). Nível alto, proteção contra Light, Water e Wind e invocações sem parar.', 'Iseria Queen, a chefe secreta, surge ao tocar The Devil’s Aria com Music no nível 10 e a Silver Trumpet, recompensa do labirinto.']
  }
};

const MAIS_X = {
  H08: { tip: 'Na estrada para Lacuer, Black Balloon (5.100 HP) é fraco a Light; Cockatrice, Flyray e Kobold King são fracos a Fire. A Sorceress (2.400 HP) resiste a Fire e Wind.' },
  H09: {
    loot: ['Statue of the 3 Warriors, Unique Spot na entrada da cidade: 3 Scroll of Power.', 'Castelo: 3 Sour Syrup no depósito ao lado da escada central; Star Ruby no quarto da princesa (ala leste, 2F); Star Earring na sala solitária (ala oeste, 2F).'],
    pa: ['Tarefa da vovó: compre Errand Gold na loja de itens e entregue. Rende Star Ruby e Rainbow Diamond. Vale só até o pedido de Bowman, em Linga.', 'Welch aparece depois do torneio, com quatro no grupo. Nessa Private Action, ver a discussão rende 50.000 FOL. Também termina com o pedido de Bowman.'],
    shop: 'As lojas de armas só vendem depois do torneio. O Luxury Grape Juice fica mais caro quanto mais você espera, então compre cedo se quiser.'
  },
  H25: {
    loot: ['Antes da cidade: 3 Star Ruby na colina a leste (Bunny Call ou Psynard); 6 Artemis Leaf no planalto a noroeste; A Serene Garden in the Sky, Unique Spot no sul da praia ao norte: Aphrodisiac.', 'A City of Weaponsmiths, Unique Spot na praça central: 2 Meteorite e 2 Mithril.', 'Laboratório: Space-Time Travel Relics, Unique Spot ao norte (5 Re-Creation Gem e 5 Factor Energy), e um baú com Moonlight+.', 'Atrás das montanhas a leste de Fun City: 10 Rune Metal, mas há um Raid ali. Evite.'],
    pa: ['Precis, na casa de Mirage, depois do laboratório e antes do treino em Fun City.', 'Leon (só na rota de Claude), na casa de Mirage, depois da primeira visita a Phynal.'],
    shop: 'A loja de armas, a noroeste, vende armas muito fortes: aproveite se as Fields estiverem difíceis. Mirage precisa de LEA Metal, que só se consegue na Minae Cave.'
  }
};
Object.keys(MAIS_X).forEach(k => { const m = MAIS[k] = MAIS[k] || {}; for (const f in MAIS_X[k]) m[f] = Array.isArray(m[f]) ? [...m[f], ...MAIS_X[k][f]] : (m[f] ? m[f] + ' ' + MAIS_X[k][f] : MAIS_X[k][f]); });

/* ================= ATLAS E ROTA 100% ================= */
const I = D.inherited;
const H18M = I['h18-map'], H20M = I['h20-map'], H20W = I['h20-field-of-wisdom'], H20P = I['h20-campaign-progress'], H21 = I['h21-field-of-courage'], H23M = I['h23-map'], H19 = I['h19-exploracao'];
const P6 = D.maps['H28-6F'], MIN = D.maps.H26;
const lootOf = st => D.loot.filter(l => l.stage === st);
const TYPE_PT = { chest: 'Baús', unique_spot: 'Unique Spot', save: 'Save Point', boss: 'Chefe', event: 'Eventos', key_item: 'Item-chave', overworld_chest: 'Baús externos', switch: 'Interruptores', progression: 'Progressão' };
const ALTEMA = mdSection(GUIDE, 'Mapas de referência (Altema').split('\n').filter(l => /^- /.test(l)).map(l => { const m = l.match(/^- ([^:]+):\s*(\S+)/); return m ? [m[1], m[2]] : null; }).filter(Boolean);
const FLOOR_TXT = (() => { const o = {}; D.lateGuide.H28.route.forEach(l => { const m = l.match(/^(\dF)( final)?:/); if (m) o[m[1] + (m[2] ? '+' : '')] = l; else if (/^Entrada/.test(l)) o.ENT = l; else if (/^Créditos/.test(l)) o.END = l; }); return o; })();
const P6_LOOT_ROOM = { 'H28-C19': 'A1', 'H28-C20': 'A1', 'H28-C21': 'A2', 'H28-C22': 'C2' }; // conforme puzzleGuideMarkdown (Rota 100%)
const SW_CLASS = { Vermelho: 'c-red', Azul: 'c-blue', Verde: 'c-green', Amarelo: 'c-yellow' };

const ATLAS = [
  { id: 'H12', title: 'Hoffman Ruins', sub: 'mapas e tesouros', items: () => [] },
  { id: 'H15', title: 'Eluria Tower', sub: '16 baús + 1 extra', spoil: true, items: () => ET_ROWS.map(e => ({ id: e.id, n: e.id.slice(2) * 1, label: e.item, sub: `${e.floor} · ${e.sector}`, group: /pós-game/.test(e.floor) ? 'Depois dos créditos' : `Andar ${e.floor}`, state: 'não auditado' })) },
  { id: 'H18', title: 'Crimson Crystals', sub: 'mapa · 10 baús', items: () => [
    ...H18M.points.filter(p => p.type === 'chest').sort((a, b) => a.number - b.number).map(p => ({ id: p.id, n: p.number, mk: p.id, label: p.label, group: 'Baús (numeração Altema)', state: p.state })),
    ...H18M.points.filter(p => p.type === 'unique_spot' || p.type === 'boss').map(p => ({ id: p.id, n: p.type === 'boss' ? '!' : 'US', mk: p.id, label: p.label, group: 'Unique Spot, chefe e eventos', state: p.state })),
    { id: 'CC-E02', n: null, label: 'Chisato’s Card (cartão de visita)', sub: 'Após a cena no nível inferior, volte pelo caminho superior.', group: 'Unique Spot, chefe e eventos', state: 'confirmed' }
  ] },
  { id: 'H19', title: 'Energy Nede', sub: 'roteiro · 46 tarefas', items: () => H19.tasks.map(t => ({ id: t.id, label: t.task.replace(/^Conferir /, 'Pegar ').replace(/, caso ainda não tenha/, ''), group: t.region, state: t.status })) },
  { id: 'H20', title: 'Field of Wisdom', sub: 'mapa · GPS', items: () => H20W.records.map(r => ({ id: r.id, n: r.map_number != null ? r.map_number : (r.type === 'switch' ? r.label.match(/\d/)[0] : null), mk: r.type === 'chest' ? r.id : null, label: r.label, group: r.type === 'chest' ? 'Baús (numeração Altema)' : r.type === 'switch' ? 'Interruptores (ordem RPG Site)' : 'Exterior, chefe e eventos', state: H20P.record_status[r.id] || r.status })) },
  { id: 'H21', title: 'Field of Courage', sub: '8 baús', items: () => H21.records.map((r, k) => ({ id: r.id, n: r.type === 'chest' ? r.id.slice(-1) * 1 : null, label: r.label, sub: r.location, group: TYPE_PT[r.type] || 'Eventos e chefe', state: r.status })) },
  { id: 'H22', title: 'Field of Might', sub: '7 baús', items: () => lootOf('H22').map((l, k) => ({ id: l.id, n: k + 1, label: l.item, sub: l.zone, group: 'Baús', state: l.status })) },
  { id: 'H23', title: 'Field of Love', sub: 'mapa · GPS', items: () => [
    ...H23M.loot.map(l => ({ id: l.id, n: l.number, mk: l.id, label: l.name, sub: 'Plataforma ' + l.node, group: 'Baús (numeração Altema)', state: 'a_confirmar' })),
    ...H23M.events.filter(e => ['west', 'east', 'north', 'boss', 'orb'].includes(e.id)).map(e => ({ id: 'H23-E-' + e.id, label: e.name, sub: 'Plataforma ' + e.node, group: 'Circuitos e chefe', state: 'a_confirmar' }))
  ] },
  { id: 'H25', title: 'Lab. de Armlock', sub: 'visita única', items: () => [] },
  { id: 'H26', title: 'Minae Cave', sub: 'mapa · 9 tesouros', items: () => lootOf('H26').map(l => ({ id: l.id, label: l.item, group: 'Tesouros (9)', state: l.status })) },
  { id: 'H28', title: 'Phynal', sub: '33 baús · GPS 6F', spoil: true, items: () => lootOf('H28').map(l => ({ id: l.id, n: l.id.slice(-2) * 1, label: l.item, sub: l.zone + (P6_LOOT_ROOM[l.id] ? ' · sala ' + P6_LOOT_ROOM[l.id] : ''), group: l.zone, state: l.status })) }
];
ATLAS.forEach(a => { a.list = a.items(); a.ids = a.list.map(i => i.id); a.ids.forEach(id => KNOWN.add(id)); });
const ATLAS_IDS = ATLAS.flatMap(a => a.ids);

VIEWS.atlas = {
  render(el) {
    el.innerHTML = `<div class="wrap">
      <div class="sec-head"><div class="kicker">02 // Atlas interativo</div><h2>Mapas e tesouros, região por região</h2>
      <p class="lede">Escolha uma região, toque num número e veja onde fica cada baú. Vá marcando o que pegou: o progresso fica salvo neste navegador.</p></div>
      <div class="panel holo" style="margin-bottom:16px"><div class="grid g2" style="align-items:center"><div data-meterfor="${ATLAS_IDS.join(',')}" data-label="Todas as regiões do atlas">${meter(Store.count(ATLAS_IDS), ATLAS_IDS.length, 'Todas as regiões do atlas')}</div>${saveTools()}</div>
      <div class="legend" style="margin-top:12px"><span><span class="mk t-chest" style="position:static;transform:none">1</span> baú</span><span><span class="mk t-unique_spot" style="position:static;transform:none">US</span> Unique Spot</span><span><span class="mk t-boss" style="position:static;transform:none">!</span> chefe</span><span><span class="mk t-switch" style="position:static;transform:none">S</span> interruptor</span><span><span class="mk t-save" style="position:static;transform:none">✚</span> save</span><span><span class="mk t-icon" style="position:static;transform:none"></span> baú no mapa da campanha</span></div></div>
      <div class="atlas-tabs" role="tablist" aria-label="Regiões">${ATLAS.map(a => `<button role="tab" type="button" data-reg="${a.id}" aria-selected="false"><b>${a.id} · ${esc(a.title)}</b><span>${esc(a.sub)}</span>${a.ids.length ? `<span class="meter"><i data-rm="${a.id}" style="width:${Math.round(Store.count(a.ids) / a.ids.length * 100)}%"></i></span>` : ''}</button>`).join('')}</div>
      <div id="atlas-body"></div></div>`;
    $$('.atlas-tabs button', el).forEach(b => b.addEventListener('click', () => { location.hash = 'atlas/' + b.dataset.reg; }));
    bus.on('check', () => ATLAS.forEach(a => { const m = $(`[data-rm="${a.id}"]`); if (m && a.ids.length) m.style.width = Math.round(Store.count(a.ids) / a.ids.length * 100) + '%'; }));
  },
  param(p) {
    const a = ATLAS.find(x => x.id === p) || ATLAS.find(x => x.id === 'H18');
    $$('#v-atlas .atlas-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.reg === a.id));
    const tab = $(`#v-atlas .atlas-tabs button[data-reg="${a.id}"]`); if (tab) tab.scrollIntoView({ block: 'nearest', inline: 'center' });
    const body = $('#atlas-body');
    body.innerHTML = '';
    (REGION[a.id] || (() => {}))(body, a);
    refreshChecks(body);
  }
};

/* painel lateral padrão: progresso + checklist */
const side = (a, extra = '') => `<aside class="panel stack">${a.ids.length ? `<div data-meterfor="${a.ids.join(',')}" data-label="Rota 100% · ${esc(a.title)}">${meter(Store.count(a.ids), a.ids.length, 'Rota 100% · ' + a.title)}</div>` : ''}${extra}${a.list.length ? checklist(a.list, { spoil: a.spoil }) : ''}</aside>`;
function wireList(body, mv) {
  body.addEventListener('click', e => { const b = e.target.closest('[data-focus]'); if (b && mv) { mv.highlight(b.dataset.focus); $$('.cl li.hl', body).forEach(x => x.classList.remove('hl')); b.closest('li').classList.add('hl'); b.closest('.mapbox, #atlas-body').querySelector('.mapbox').scrollIntoView({ block: 'nearest', behavior: REDUCE ? 'auto' : 'smooth' }); } });
}
const pickToList = body => id => { const li = $(`.cl li[data-li="${CSS.escape(id)}"]`, body) || $$('.cl li', body).find(l => $('[data-focus]', l) && $('[data-focus]', l).dataset.focus === id); $$('.cl li.hl', body).forEach(x => x.classList.remove('hl')); if (li) { li.classList.add('hl'); li.scrollIntoView({ block: 'nearest', behavior: REDUCE ? 'auto' : 'smooth' }); } };
const head = (a, txt) => `<div class="reg-head"><h3>${a.id} · ${esc(a.title)}</h3><p>${txt}</p></div>`;

const REGION = {
  H12(body, a) {
    const grp = [...new Set(HOFFMAN.map(h => h[0]))];
    body.innerHTML = `${head(a, 'Os mapas do 1F e do subsolo, e a lista do que há em cada parte das ruínas.')}
    <div class="shots big">${shot('SO2R-IMG-002')}${shot('SO2R-IMG-003')}</div>
    <div class="grid g4" style="margin-top:16px">${grp.map(g => `<div class="panel"><h3>${esc(g)}</h3><ul class="clean">${HOFFMAN.filter(h => h[0] === g).map(h => `<li>${esc(h[1])}</li>`).join('')}</ul></div>`).join('')}</div>`;
  },
  H15(body, a) {
    body.innerHTML = `${head(a, 'Dezesseis baús na subida, andar por andar, e um extra para quem voltar depois dos créditos.')}
    <div class="atlas-body"><div class="stack"><div class="panel"><h4>Rota pelos andares</h4><ol class="steps">${H15_STEPS.map(s => `<li>${spoilNames(esc(s))}</li>`).join('')}</ol></div>
    <div class="panel"><h4>Mapas da torre em outros sites</h4><div class="row">${ALTEMA.map(([f, u]) => `<a class="chip info" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(f)} ↗</a>`).join('')}</div></div></div>
    ${side(a)}</div>`;
  },
  H18(body, a) {
    body.innerHTML = `${head(a, 'O mapa da campanha com os dez baús numerados, o Unique Spot, o Save Point e o chefe.')}
    <div class="atlas-body"><div class="stack"><div id="mv"></div>
      <details class="fold"><summary>Ver o esquema desenhado da caverna</summary><div class="fold-in"><img src="assets/maps/h18-crimson-crystals.svg" width="1020" height="700" alt="Esquema da Cave of Crimson Crystals com dez baús numerados" loading="lazy" style="border-radius:12px;width:100%"></div></details>
    </div>${side(a)}</div>`;
    const mv = MapView($('#mv', body), {
      img: H18M.image, w: H18M.width, h: H18M.height, label: 'Mapa da Cave of Crimson Crystals', alt: IMG['SO2R-IMG-012'].legenda,
      markers: [...H18M.points.map(p => ({ id: p.id, x: p.x, y: p.y, type: p.type, n: p.type === 'chest' ? p.number : p.type === 'unique_spot' ? 'US' : p.type === 'save' ? '✚' : '!', label: `${p.number ? '#' + p.number + ' · ' : ''}${p.label}`, ck: KNOWN.has(p.id) ? p.id : null })), { id: 'player', x: H18M.player.x, y: H18M.player.y, type: 'player', label: 'Posição de Claude na captura' }],
      layers: [['chest', 'Baús'], ['unique_spot', 'Unique Spot'], ['boss', 'Chefe'], ['save', 'Save']],
      caption: 'Toque num número para ver o tesouro.',
      onPick: pickToList(body)
    });
    wireList(body, mv);
  },
  H19(body, a) {
    const FIELDS = [['Field of Wisdom', 'norte de Centropolis', '7 baús', 'teletransportes e seis cubos'], ['Field of Courage', 'sudeste, na borda sul', '8 baús', 'piso que fere quem volta'], ['Field of Might', 'noroeste, na neve', '7 baús', 'barreiras que caem com as lutas'], ['Field of Love', 'nordeste, ilha flutuante', '7 baús', 'circuitos de flores']];
    const EXT = [['Atrás do Field of Wisdom', 'Vera Idol ×2'], ['Sul de L’Aqua', 'Resurrection Mist ×3'], ['Nordeste de Fun City', 'Rune Metal ×10'], ['Leste de Armlock', 'Star Ruby ×3'], ['Norte de Armlock', 'Mixed Syrup ×3'], ['Mais ao norte, na elevação', 'Artemis Leaf ×6'], ['Acima do Field of Courage', 'Strength Bottle ×3'], ['Norte do Field of Might', 'Potion of Might ×4'], ['Extremo sul de Princebridge', 'Goddess Statuette ×5'], ['Nordeste de Phynal', 'Reflecting Plate']];
    body.innerHTML = `${head(a, 'Com o Psynard, Energy Nede inteira fica a um voo. Um roteiro de cidade em cidade, os quatro Fields e os baús espalhados pelo mapa.')}
    <div class="atlas-body"><div class="stack">
      <div class="panel"><h3>Os quatro Fields</h3><div class="grid g2">${FIELDS.map(f => `<div class="field"><b>${f[0]}</b><span>${f[1]} · ${f[2]}</span><small>${f[3]}</small></div>`).join('')}</div><p class="small muted" style="margin:10px 0 0">Ordem sugerida: Wisdom, Courage, Might, Love. Qualquer ordem funciona.</p></div>
      <div class="panel"><h3>Baús no mapa-múndi</h3><ul class="clean two">${EXT.map(e => `<li><b>${esc(e[1])}</b><span>${esc(e[0])}</span></li>`).join('')}</ul></div>
    </div>${side(a)}</div>`;
  },
  H20(body, a) {
    const vb = H20M.viewBox, W = vb[2], H = vb[3];
    const nx = x => (x - vb[0]) / W, ny = y => (y - vb[1]) / H;
    const pairs = H20M.portal_pairs;
    const overlay = `<svg class="ov" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g id="w-gps"></g></svg>`;
    body.innerHTML = `${head(a, 'O labirinto dos teletransportes, com baús, interruptores e espelhos. O GPS mostra quais portais atravessar em cada trecho.')}
    <div class="atlas-body"><div class="stack"><div id="mv"></div>
      <div class="panel gps" id="wgps"></div>
      <div class="shots">${shot('SO2R-IMG-014')}${shot('SO2R-IMG-015')}</div>
    </div>${side(a, `<p class="tiny">Os interruptores do mapa (S1–S6) seguem o GPS de portais; os da lista seguem a rota por cores.</p>`)}</div>`;
    const mv = MapView($('#mv', body), {
      svgHtml: `<img src="assets/maps/h20-field-of-wisdom.svg" width="${W}" height="${H}" alt="Mapa vetorial do Field of Wisdom com portais pareados A–K" draggable="false">`, w: W, h: H, label: 'Mapa do Field of Wisdom', overlay,
      markers: H20M.points.map(p => ({ id: p.id, x: nx(p.x), y: ny(p.y), type: p.type, n: p.type === 'switch' ? 'S' + p.n : p.n, label: p.label, ck: p.type === 'chest' ? p.id : null })),
      layers: [['chest', 'Baús'], ['switch', 'Interruptores'], ['mirror', 'Espelhos']], maxZoom: 6,
      caption: 'Mapa redesenhado do Field of Wisdom.', onPick: pickToList(body)
    });
    wireList(body, mv);
    // GPS: dois roteiros documentados
    const G = $('#wgps', body); let mode = 'right', k = 0;
    const gl = $('#w-gps', body);
    const draw = () => {
      const segs = mode === 'right' ? H20M.routes_right : H20M.routes_left;
      k = clamp(k, 0, segs.length - 1);
      const seg = segs[k];
      let svg = '';
      if (mode === 'right') {
        const letters = seg[1].split(/\s+/);
        letters.forEach((L, j) => { const pr = pairs[L]; if (!pr) return; svg += `<line x1="${pr[0][0]}" y1="${pr[0][1]}" x2="${pr[1][0]}" y2="${pr[1][1]}" stroke="#5fe3ff" stroke-width="2" stroke-dasharray="3 3"/>${pr.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="9" fill="none" stroke="#5fe3ff" stroke-width="2.2"><animate attributeName="r" values="7;12;7" dur="1.6s" repeatCount="indefinite"/></circle>`).join('')}<text x="${pr[0][0]}" y="${pr[0][1] - 13}" text-anchor="middle" font-size="10" font-weight="800" fill="#ffd166">${j + 1}·${esc(L)}</text>`; });
        const tgt = H20M.points.find(p => p.type === 'switch' && p.n === seg[2][0]);
        if (tgt) svg += `<circle cx="${tgt.x}" cy="${tgt.y}" r="15" fill="none" stroke="#ff5ca8" stroke-width="3"><animate attributeName="stroke-opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle>`;
      }
      gl.innerHTML = svg;
      G.innerHTML = `<div class="spread"><h3 style="margin:0">GPS do Field of Wisdom</h3><div class="row"><button class="chip" type="button" data-wm="right" aria-pressed="${mode === 'right'}">Por portais</button><button class="chip" type="button" data-wm="left" aria-pressed="${mode === 'left'}">Por cores (V/A)</button></div></div>
        <div class="gps-step"><div class="sw ${mode === 'right' ? 'c-blue' : 'c-v'}" style="background:${mode === 'right' ? '#5fe3ff' : 'linear-gradient(135deg,#ff5a6e 50%,#ffd84d 50%)'}">${k + 1}</div><div><b>${esc(seg[0])}</b><div class="muted">${mode === 'right' ? 'Atravesse os pares na ordem: ' + esc(seg[1]) + ' → interruptor S' + seg[2].join(', S') : esc(seg[1])}</div></div></div>
        <div class="gps-dots">${segs.map((s, j) => `<button type="button" data-wk="${j}" ${j === k ? 'aria-current="true"' : ''} class="${j < k ? 'past' : ''}" aria-label="Etapa ${j + 1}">${j + 1}</button>`).join('')}</div>
        <div class="row"><button class="btn sm ghost" type="button" data-wstep="-1" ${k === 0 ? 'disabled' : ''}>← Anterior</button><button class="btn sm" type="button" data-wstep="1" ${k === segs.length - 1 ? 'disabled' : ''}>Próxima etapa →</button></div>
        <p class="tiny" style="margin:0">${mode === 'right' ? 'Começa pelo espelho direito. Os pares de portais do trecho piscam no mapa.' : 'V = vermelho, A = amarelo. Para os baús 2, 3 e 6, recomece na entrada com Fast Travel.'}</p>`;
    };
    G.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.wm) { mode = t.dataset.wm; k = 0; } if (t.dataset.wk) k = +t.dataset.wk; if (t.dataset.wstep) k += +t.dataset.wstep; draw(); });
    draw();
  },
  H21(body, a) {
    body.innerHTML = `${head(a, 'A ilha ao sul de Energy Nede. Oito baús na ordem em que aparecem pelo caminho.')}
    <div class="atlas-body"><div class="panel article"><h3>O caminho</h3><ol class="steps">${GUIA.H21.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>${side(a)}</div>`;
  },
  H22(body, a) {
    const G = D.lateGuide.H22;
    body.innerHTML = `${head(a, 'Neve, cavernas e barreiras que só caem depois das lutas. Sete baús pelo caminho.')}
    <div class="atlas-body"><div class="panel"><h4>Rota</h4><ol class="steps">${G.route.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="aside-note">${esc(GUIA.H22.note)}</p></div>${side(a)}</div>`;
  },
  H23(body, a) {
    const N = H23M.nodes, pad = 28, xs = Object.values(N).map(v => v[0]), ys = Object.values(N).map(v => v[1]);
    const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, W = Math.max(...xs) - x0 + pad, H = Math.max(...ys) - y0 + pad;
    const nx = x => (x - x0) / W, ny = y => (y - y0) / H;
    const base = `<svg class="base" viewBox="${x0} ${y0} ${W} ${H}" role="img" aria-label="Topologia reconstruída do Field of Love: plataformas A–Z ligadas por caminhos">
      <defs><radialGradient id="lv" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#3a1f4d"/><stop offset="1" stop-color="#0b0e26"/></radialGradient></defs>
      <rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="url(#lv)"/>
      <g stroke="#7d86b3" stroke-width="5" stroke-linecap="round" opacity=".7">${H23M.edges.map(([p, q]) => `<line x1="${N[p][0]}" y1="${N[p][1]}" x2="${N[q][0]}" y2="${N[q][1]}"/>`).join('')}</g>
      <g id="lv-route"></g>
      <g>${Object.entries(N).map(([k, v]) => `<g><circle cx="${v[0]}" cy="${v[1]}" r="9" fill="#141a3d" stroke="#ff9dcb" stroke-width="1.6"/><text x="${v[0]}" y="${v[1] + 3.5}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffd0e6" font-family="Archivo,sans-serif">${k}</text></g>`).join('')}</g></svg>`;
    const byNode = {}; H23M.loot.forEach(l => { (byNode[l.node] = byNode[l.node] || []).push(l); });
    const markers = [];
    Object.entries(byNode).forEach(([node, list]) => list.forEach((l, j) => markers.push({ id: l.id, x: nx(N[node][0] + 15 + j * 15), y: ny(N[node][1] - 14), type: 'chest', n: l.number, label: `Baú ${l.number}: ${l.name} (plataforma ${node})`, ck: l.id })));
    H23M.events.forEach(e => { if (e.id === 'reset') markers.push({ id: 'ev-reset', x: nx(N[e.node][0] - 17), y: ny(N[e.node][1]), type: 'switch', n: '↺', label: e.name }); if (e.id === 'save') markers.push({ id: 'ev-save', x: nx(N[e.node][0] - 17), y: ny(N[e.node][1] + 12), type: 'save', n: '✚', label: e.name }); if (e.id === 'boss') markers.push({ id: 'ev-boss', x: nx(N[e.node][0] + 18), y: ny(N[e.node][1]), type: 'boss', n: '!', label: 'Lavarre (chefe)' }); });
    body.innerHTML = `${head(a, 'As plataformas da ilha flutuante, de A a Z. O GPS percorre os circuitos de flores na ordem certa.')}
    <div class="atlas-body"><div class="stack"><div id="mv"></div><div class="panel gps" id="lgps"></div></div>${side(a)}</div>`;
    const mv = MapView($('#mv', body), { svgHtml: base, w: W, h: H, label: 'Topologia do Field of Love', markers, layers: [['chest', 'Baús'], ['boss', 'Chefe'], ['save', 'Save']], maxZoom: 4, caption: 'Mapa redesenhado das plataformas.', onPick: pickToList(body) });
    wireList(body, mv);
    let k = 0; const G = $('#lgps', body), rg = $('#lv-route', body);
    const draw = () => {
      const r = H23M.routes[k];
      const pts = r.path.map(n => N[n].join(',')).join(' ');
      rg.innerHTML = `<polyline points="${pts}" fill="none" stroke="#ff5ca8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9" class="${REDUCE ? '' : 'draw'}" style="filter:drop-shadow(0 0 5px #ff5ca8)"/><circle cx="${N[r.path[0]][0]}" cy="${N[r.path[0]][1]}" r="13" fill="none" stroke="#5fe3ff" stroke-width="2.5"/><circle cx="${N[r.path[r.path.length - 1]][0]}" cy="${N[r.path[r.path.length - 1]][1]}" r="13" fill="none" stroke="#ffd166" stroke-width="2.5"><animate attributeName="r" values="11;16;11" dur="1.4s" repeatCount="indefinite"/></circle>`;
      G.innerHTML = `<h3 style="margin:0">GPS do Field of Love</h3>
        <div class="gps-step"><div class="sw" style="background:#ff5ca8;color:#fff">${k + 1}</div><div><b>${esc(r.name)}</b><div class="muted">${r.path.map(esc).join(' → ')}</div><div class="small">${esc(r.note)}</div></div></div>
        <div class="gps-dots">${H23M.routes.map((s, j) => `<button type="button" data-lk="${j}" ${j === k ? 'aria-current="true"' : ''} class="${j < k ? 'past' : ''}" aria-label="${esc(s.name)}">${j + 1}</button>`).join('')}</div>
        <div class="row"><button class="btn sm ghost" type="button" data-lstep="-1" ${k === 0 ? 'disabled' : ''}>← Anterior</button><button class="btn sm" type="button" data-lstep="1" ${k === H23M.routes.length - 1 ? 'disabled' : ''}>Próximo circuito →</button></div>
        <p class="tiny" style="margin:0">A esfera perto da entrada reinicia o puzzle. Ciano = início, dourado = fim do trecho.</p>`;
    };
    G.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.lk) k = +t.dataset.lk; if (t.dataset.lstep) k = clamp(k + +t.dataset.lstep, 0, H23M.routes.length - 1); draw(); });
    draw();
  },
  H25(body, a) {
    const G = D.lateGuide.H25; const sec = mdSection(GUIDE, 'H24–H26: reta final');
    body.innerHTML = `${head(a, 'Uma visita só. Vale o desvio antes de seguir a história.')}
    <div class="grid g2"><div class="panel"><h4>Antes de seguir o objetivo</h4><ol class="steps">${G.route.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
    <aside class="miss"><h4>Não perca</h4><p>No ramo norte: Moonlight+ e o Unique Spot #30, Space-Time Travel Relics (Re-Creation Gem ×5 e Factor Energy ×5).</p></aside></div>`;
  },
  H26(body, a) {
    body.innerHTML = `${head(a, 'O mapa da caverna na campanha, com os baús marcados, e a lista dos nove tesouros.')}
    <div class="atlas-body"><div class="stack"><div id="mv"></div><div class="panel"><h4>Rota</h4><ol class="steps">${GUIA.H26.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div></div>${side(a)}</div>`;
    MapView($('#mv', body), { img: MIN.image, w: +IMG['SO2R-IMG-017'].largura, h: +IMG['SO2R-IMG-017'].altura, label: 'Mapa de Minae Cave', alt: IMG['SO2R-IMG-017'].legenda, markers: [...MIN.points.map((p, j) => ({ id: p.id, x: p.x, y: p.y, type: 'icon', n: '', label: 'Baú' })), { id: 'player', x: MIN.player.x, y: MIN.player.y, type: 'player', label: 'Posição de Claude na captura' }], caption: 'Mapa da campanha.' });
  },
  H28(body, a) {
    const floors = ['1F', '2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F'];
    const byF = f => a.list.filter(i => i.group === f);
    const bosses = { ENT: 'Raphael, Camael e Zadkiel', '5F': 'Michael e Haniel', '7F': 'Lucifer', '8F': 'Gabriel' };
    let cur = '6F';
    body.innerHTML = `${head(a, 'A torre final: 33 baús em nove andares. Escolha um andar; no 6F, o GPS resolve o puzzle dos switches.')}
    <div class="atlas-body"><div class="stack" id="p-main"></div>
      <aside class="panel stack"><div data-meterfor="${a.ids.join(',')}" data-label="Rota 100% · Phynal (33)">${meter(Store.count(a.ids), a.ids.length, 'Rota 100% · Phynal (33)')}</div>
      <h4>Torre</h4><div class="tower" role="tablist" aria-label="Andares de Phynal">${floors.map(f => `<button type="button" role="tab" data-fl="${f}" class="${bosses[f] ? 'boss' : ''}" aria-selected="${f === cur}"><b>${f}</b><span>${byF(f).length} baú(s)${bosses[f] ? ' · chefe' : ''}</span><span class="pips">${byF(f).map(i => `<i data-pip="${i.id}" class="${Store.has(i.id) ? 'on' : ''}"></i>`).join('')}</span></button>`).join('')}</div>
      <p class="tiny">Há chefes na entrada, antes do 1F. O chefe final fica no 8F; o 9F é um desvio de ida e volta.</p>
      </aside></div>`;
    const main = $('#p-main', body);
    const drawFloor = () => {
      $$('.tower button', body).forEach(b => b.setAttribute('aria-selected', b.dataset.fl === cur));
      const txt = (FLOOR_TXT[cur] || '') + (cur === '8F' && FLOOR_TXT['8F+'] ? ' ' + FLOOR_TXT['8F+'] : '') + (cur === '9F' ? (D.lateGuide.H28.route.find(l => /9F:/.test(l)) || '').replace(/^.*?(9F:)/, '$1') : '');
      main.innerHTML = `<div class="panel"><div class="spread"><h3 style="margin:0">Phynal ${cur}</h3>${bosses[cur] ? `<span class="chip pend">Chefe: ${spoilNames(esc(bosses[cur]))}</span>` : ''}</div>
        ${cur === '1F' && FLOOR_TXT.ENT ? `<p class="note">${spoilNames(esc(FLOOR_TXT.ENT))}</p>` : ''}
        <p>${spoilNames(esc(txt)) || '<span class="muted">Sem roteiro específico no corpus.</span>'}</p>
        ${byF(cur).length ? checklist(byF(cur), { spoil: true }) : '<p class="muted">Nenhum baú neste andar.</p>'}
        ${cur === '8F' && FLOOR_TXT.END ? `<p class="note">${esc(FLOOR_TXT.END)}</p>` : ''}</div>
        ${cur === '6F' ? '<div id="gps6"></div>' : ''}`;
      if (cur === '6F') gps6($('#gps6', main));
      refreshChecks(main);
    };
    body.addEventListener('click', e => { const b = e.target.closest('[data-fl]'); if (b) { cur = b.dataset.fl; drawFloor(); } });
    bus.on('check', () => $$('[data-pip]', body).forEach(p => p.classList.toggle('on', Store.has(p.dataset.pip))));
    drawFloor();
  }
};

/* GPS de Phynal 6F sobre a captura da campanha */
function gps6(host) {
  const R = P6.rooms, im = IMG['SO2R-IMG-018'];
  const markers = Object.entries(R).map(([k, v]) => ({ id: 'room-' + k, x: v.x, y: v.y, type: 'room', n: k, label: `Sala ${k}${k === P6.playerRoom ? ' · Claude na captura' : ''}${k === P6.exitRoom ? ' · saída norte' : ''}` }));
  P6.chestIcons.forEach(c => markers.push({ id: 'chest-' + c.room, x: R[c.room].x + .02, y: R[c.room].y - .035, type: 'icon', n: c.count, label: `Sala ${c.room}: ${c.count} ícone(s) de baú na captura` }));
  host.innerHTML = `<div class="panel gps"><div class="spread"><div><div class="kicker">GPS sequencial</div><h3 style="margin:4px 0 0">Switches coloridos do 6F</h3></div></div>
    <p class="small muted" style="margin:0">Comece em ${P6.playerRoom}, com os quatro pilares abaixados. Em cada sala, acione só a cor indicada e não toque nos outros switches pelo caminho. Linhas A–D de norte a sul, colunas 1–4 de oeste a leste.</p>
    <div id="mv6"></div><div id="g6"></div></div>`;
  const ov = `<svg class="ov" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><g id="p6path"></g></svg>`;
  const mv = MapView($('#mv6', host), { img: im.arquivo, w: +im.largura, h: +im.altura, label: 'Mapa de Phynal 6F', alt: im.legenda, overlay: ov, markers, caption: 'Mapa do 6F na campanha.', maxZoom: 6 });
  mv.focusPoint(.53, .35, 2.2);
  const G = $('#g6', host), path = $('#p6path', host);
  let k = 0; // 0 = início em D2; 1..8 = após o passo k
  const draw = () => {
    const steps = P6.steps; const st = steps[k - 1];
    let trav = 0; for (let j = 0; j < k; j++) trav += steps[j].path.filter(p => p !== 'SAÍDA').length - 1;
    const exit = k === 8;
    const room = k === 0 ? P6.playerRoom : (st.path.filter(p => p !== 'SAÍDA').slice(-1)[0]);
    $$('.mk[data-type="room"]', host).forEach(m => { m.classList.toggle('hl', m.dataset.mk === 'room-' + (k === 0 ? P6.playerRoom : st.room)); });
    const seg = st ? st.path.filter(p => p !== 'SAÍDA').map(p => `${R[p].x},${R[p].y}`).join(' ') : '';
    const past = steps.slice(0, Math.max(0, k - 1)).map(s => s.path.filter(p => p !== 'SAÍDA').map(p => `${R[p].x},${R[p].y}`).join(' '));
    path.innerHTML = past.map(p => `<polyline points="${p}" fill="none" stroke="#5fe3ff" stroke-opacity=".35" stroke-width="3" vector-effect="non-scaling-stroke"/>`).join('') + (seg ? `<polyline points="${seg}" fill="none" stroke="${({ Vermelho: '#ff5a6e', Azul: '#5ea4ff', Verde: '#4fe39a', Amarelo: '#ffd84d' })[st.color]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" ${REDUCE ? '' : 'class="draw" pathLength="1000"'}/>` : '');
    G.innerHTML = `<div class="gps-step"><div class="sw ${st ? SW_CLASS[st.color] : ''}" style="${st ? '' : 'background:#1b2350;color:#fff'}">${k}</div><div>${st ? `<b>Passo ${k}: na sala ${st.room}, acione <span style="color:${({ Vermelho: '#ff8a96', Azul: '#8fc0ff', Verde: '#7ff0b8', Amarelo: '#ffe27a' })[st.color]}">${st.color}</span></b><div class="muted">Depois siga: ${st.path.join(' → ')}${exit ? ' (teletransportador para o 7F)' : ''}</div>` : `<b>Início: Claude em ${P6.playerRoom}</b><div class="muted">Quatro pilares abaixados. Avance para o primeiro acionamento.</div>`}</div></div>
      <div class="gps-ctr"><span>Acionamentos <b>${k}</b>/8</span><span>Travessias entre salas <b>${trav}</b>/12</span><span>Saída <b>${exit ? 1 : 0}</b>/1</span><span>Sala atual <b>${room}</b></span></div>
      <div class="gps-dots">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(j => `<button type="button" data-k6="${j}" ${j === k ? 'aria-current="true"' : ''} class="${j < k ? 'past' : ''}" aria-label="${j ? 'Passo ' + j : 'Início'}">${j}</button>`).join('')}</div>
      <div class="row"><button class="btn sm ghost" type="button" data-s6="-1" ${k === 0 ? 'disabled' : ''}>← Passo anterior</button><button class="btn sm" type="button" data-s6="1" ${k === 8 ? 'disabled' : ''}>Próximo acionamento →</button></div>
      <p class="aside-note">Tesouros do 6F: Refreshing Syrup ×3 e Gigawatt Stunner em A1, Bouro em A2, Shield of Athena no centro. Se as portas já estiverem abertas, tente o caminho direto ${P6.playerRoom} → D3 → C3 → B3 → A3.</p>`;
  };
  G.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.k6) k = +t.dataset.k6; if (t.dataset.s6) k = clamp(k + +t.dataset.s6, 0, 8); draw(); });
  draw();
}

/* ================= LABORATÓRIO DAS CONTINGÊNCIAS ================= */
const AXES = [
  { k: 'abundância', n: 'I', t: 'A abundância de consequências', d: 'Combate, exploração, especialidades, Item Creation e culinária formam uma rede: o produto de uma atividade vira insumo de outra.' },
  { k: 'economia', n: 'II', t: 'A economia das respostas instrumentais', d: 'Interfaces que encurtam cadeias de respostas (Equip Wizard) diante de puzzles que as alongam (Phynal 6F).' },
  { k: 'narrativa', n: 'III', t: 'A transformação narrativa das contingências', d: 'Eventos da história mudam o que uma resposta produz: voo, recrutamento, armas que passam a funcionar, alarmes, relações.' }
];
/* Antecedente/condição e limites de cada módulo: resumos editoriais do próprio corpus (widgetSpec, limits, guia). */
const ANTE = {
  LAB01: 'Mundo com símbolos inimigos, especialidades e Item Creation desbloqueados (a partir de Krosse, H03).',
  LAB02: 'Inimigo com escudos ativos, ataque inimigo iminente ou gauge de reserva carregado (C03–C06).',
  LAB03: 'Especialidades e IC desbloqueadas; ingredientes, minerais e ferramentas no inventário (R05–R07).',
  LAB04: 'Acesso a Marze (Goodie Box via furto), à Item Encyclopedia ou a Art com Magic Clay (R01).',
  LAB05: 'Equipamento novo com atributo superior ao instalado; a interface exibe a comparação (DEF 632 +55).',
  LAB06: 'Dungeons com estados de navegação: cor ativa (Wisdom), direção (Courage), flores (Love), pilares (Phynal).',
  LAB07: 'Vitória sobre Arachnovia e resgate do Wild Psynard (H18).',
  LAB08: 'Convite de recrutamento com o grupo perto do limite de oito e pares exclusivos.',
  LAB09: 'Inimigo roteirizado como invulnerável antes do Void Matter (Eluria H15, Phynal H24).',
  LAB10: 'Feixes de alarme na caverna; chefe Barchian com contra-ataque Pain Release (H26).',
  LAB11: 'Private Actions nas cidades, com opções de diálogo; lutas com pares no grupo ativo.',
  LAB12: 'Créditos concluídos; The Endings Collection registra epílogos de forma persistente (H29).'
};
const LIMS = {
  LAB01: 'Arestas documentadas, sem pesos. Contar consequências não demonstra função reforçadora.',
  LAB02: 'Diagrama de estados sem dados de dano: nada de DPS simulado.',
  LAB03: 'Rendimentos só quando documentados; receitas a conferir no menu do jogo.',
  LAB04: 'O método de obtenção da campanha não foi relatado; a rota documental não é evidência de execução.',
  LAB05: 'Nenhuma contagem empírica de comandos ou tempo. 10 vs 3 etapas é ilustrativo; o simulador não prediz preferência.',
  LAB06: 'Contagens prescritas (8 + 12 + 1), não duração observada. O desagrado relatado é avaliação verbal.',
  LAB07: 'Topologia esquemática, sem coordenadas; a mudança no ritmo da exploração não foi medida.',
  LAB08: 'O cartão de Chisato não é recrutamento; o elenco nominal dos oito é presumido.',
  LAB09: 'Esquema de dois estados; não reproduz valores de batalha.',
  LAB10: 'Diagrama condicional com hipóteses rotuladas; bestiário não auditado.',
  LAB11: 'As frações de coração do guia não se convertem para 0–40; nenhuma PA isolada explica o desfecho.',
  LAB12: 'Algoritmo comunitário simplificado, não código do jogo; nenhum epílogo marcado como obtido.'
};

VIEWS.lab = {
  render(el) {
    el.innerHTML = `<div class="wrap">
      <div class="sec-head"><div class="kicker">03 // Laboratório das Contingências</div><h2>Entre na rede das contingências</h2>
      <p class="lede">Doze módulos em três eixos. Cada um mostra condição, resposta, consequência programada, interpretação, fonte e limites, com um modelo interativo. Os simuladores são didáticos: valores hipotéticos nunca aparecem como dados.</p></div>
      <div class="grid g2" style="margin-bottom:10px">
        ${profSay('Uma consequência programada é o que o jogo entrega. Se ela funciona como reforçador, só um teste diria. Aqui a gente separa as duas coisas o tempo todo.')}
        <div class="panel"><div class="def"><div class="re"><b>Potencial S+</b><span class="small muted">Item, EXP ou afinidade que o jogo programa após uma resposta. Candidato a reforçador.</span></div><div class="rc"><b>Função demonstrada</b><span class="small muted">Aumento da resposta observado sob controle experimental. Nenhum módulo deste volume tem essa medida.</span></div></div></div>
      </div>
      ${AXES.map(ax => `<section class="axis" id="axis-${ax.n}"><div class="axis-head"><span class="roman">${ax.n}</span><div><h2>${ax.t}</h2><p>${ax.d}</p></div></div>
        <div class="mods">${D.laboratory.filter(l => l.axis === ax.k).map(modCard).join('')}</div></section>`).join('')}
      ${bastidores()}
    </div>`;
    el.addEventListener('click', e => {
      const h = e.target.closest('.mod-head'); if (!h) return;
      const m = h.closest('.mod'); const open = m.dataset.open !== 'true'; m.dataset.open = open; h.setAttribute('aria-expanded', open);
      if (open) mountWidget(m.dataset.mod);
    });
    ['LAB01', 'LAB05'].forEach(id => this.open(id, false));
  },
  open(id, scroll) {
    const m = $(`.mod[data-mod="${id}"]`); if (!m) return;
    m.dataset.open = 'true'; $('.mod-head', m).setAttribute('aria-expanded', 'true'); mountWidget(id);
    if (scroll) setTimeout(() => m.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'start' }), 60);
  },
  param(p) { if (LAB[p]) this.open(p, true); }
};
function bastidores() {
  return `<section class="axis" id="bastidores"><div class="axis-head"><span class="roman">✦</span><div><h2>Bastidores do método</h2><p>BGRE Compact: como a campanha virou dados, de onde vem cada afirmação e até onde ela vai.</p></div></div>
    <div class="grid g3" style="margin-bottom:18px">${[['O', 'Observado', 'Visto nas capturas ou relatado pelo professor durante a campanha.'], ['D', 'Documentado', 'Vem de guias e fontes externas, com link e data de consulta.'], ['I', 'Inferido', 'Deduzido de um avanço posterior, sem observação direta.'], ['H', 'Hipótese', 'Interpretação analítico-comportamental, sem estatuto de resultado.'], ['SIM', 'Simulação', 'Modelo didático com valores hipotéticos editáveis.'], ['Q', 'Não confirmado', 'Desconhecido continua desconhecido: não vira faltante nem coletado.']].map(([c, t, d]) => `<div class="panel"><div class="row">${prov(c)}<b>${t}</b></div><p class="small muted" style="margin:6px 0 0">${d}</p></div>`).join('')}</div>
    <div class="grid g2">
      <div class="panel holo"><h3>Protocolo compacto</h3>${md(mdSection(GUIDE, 'Protocolo compacto'))}<p class="small"><b>Regras de estado:</b> ${esc(D.editorial.statusRules)}</p><p class="small muted">${esc(D.editorial.notes)}</p><a class="btn sm" href="../metodologia/index.html">Metodologia BGRE da série ↗</a></div>
      <div class="panel holo"><h3>Estado da campanha e limites</h3><ul class="small"><li>Campanha principal concluída em 13/12/2026: Claude, nível ${esc(D.campaign.level)}, Earth, Clear Save no slot ${esc(D.campaign.clearSaveSlot)} ${srcChip('SO2R-IMG-021')}.</li><li>Platina: ${esc(D.campaign.platinum)}.</li><li>${esc(D.campaign.partyNote)}</li>${D.limits.map(l => `<li>${esc(l)}</li>`).join('')}</ul><p class="small muted">${esc(D.meta.retroAchievements)}</p></div>
    </div>
    <details class="fold" style="margin-top:14px"><summary>Manifesto das capturas (proveniência e SHA-256)</summary><div class="fold-in tw"><table class="tbl"><thead><tr><th>ID</th><th>Etapa</th><th>Legenda de evidência</th><th>Original</th><th>SHA-256</th></tr></thead><tbody>${D.images.map(i => `<tr><td><code>${esc(i.id)}</code></td><td>${esc(i.etapa)}</td><td class="small">${esc(i.legenda)}</td><td class="tiny">${esc(i.origem)}</td><td class="tiny" title="${esc(i.sha256)}"><code>${esc(i.sha256.slice(0, 12))}…</code></td></tr>`).join('')}</tbody></table></div></details>
    <details class="fold" style="margin-top:10px"><summary>Artes oficiais: curadoria e direitos</summary><div class="fold-in"><p class="small">${esc(ART.status)}. ${ART.publicationNotes.map(esc).join(' ')}</p><p class="small">Para ativar uma arte: obter de fonte autorizada, guardar a evidência de permissão e preencher <code>localPath</code> e <code>sha256</code> no manifesto <code>officialArt</code>. ${ext(ART.policy, 'Diretrizes')} · ${ext(ART.pressTerms, 'Termos do Press Hub')}</p><p class="small muted">Ornamentos do site (labirinto, anel do altar, cristais, céu do Fin, faixa de menu) são recortes decorativos das capturas SO2R-IMG-015, 011, 020 e 016; não são evidência.</p></div></details>
    <details class="fold" style="margin-top:10px"><summary>Todas as fontes com estado de verificação</summary><div class="fold-in srcs">${D.sources.map(s => `<div><code>${esc(s.id)}</code><span>${esc(s.description)}<span class="v">${esc(s.verification)}</span></span></div>`).join('')}</div></details>
  </section>`;
}
function modCard(l) {
  return `<article class="mod panel holo" data-mod="${l.id}" data-open="false" id="${l.id}">
    <button class="mod-head" type="button" aria-expanded="false" aria-controls="${l.id}-b"><span class="id">${l.id}</span><span><h3>${esc(l.title)}</h3><p class="mod-sum">${esc(l.response)} → ${esc(l.programmedConsequence)}</p></span><span class="arr" aria-hidden="true">›</span></button>
    <div class="mod-body" id="${l.id}-b">
      <div class="mod-fields">
        <div><span>Antecedente / condição</span>${esc(ANTE[l.id])}</div>
        <div><span>Resposta</span>${esc(l.response)}</div>
        <div><span>Consequência programada</span>${esc(l.programmedConsequence)}</div>
        <div class="int"><span>Interpretação ${prov('H')}</span>${esc(l.interpretation)}</div>
        <div class="lim"><span>Limites</span>${esc(LIMS[l.id])}</div>
        <div><span>Fonte e evidência</span>${srcs(l.sourceIds)}<br><small class="muted">${esc(l.evidence)}</small></div>
      </div>
      <div class="w-host" data-w="${l.id}"></div>
    </div></article>`;
}
const mounted = {};
function mountWidget(id) { if (mounted[id]) return; const host = $(`.w-host[data-w="${id}"]`); if (!host || !W[id]) return; mounted[id] = true; withLab(() => W[id](host)); refreshChecks(host); }
const wbox = (tag, inner, sim) => `<div class="widget"><span class="wtag${sim ? ' sim' : ''}">${tag}</span>${inner}</div>`;

const W = {};
/* LAB01 — grafo da ecologia de consequências */
W.LAB01 = host => {
  const N = { EXP: [90, 200, 'Exploração'], CMB: [240, 78, 'Combate'], RES: [430, 52, 'EXP · SP · BP · FOL'], SKL: [620, 96, 'Skills'], SPE: [700, 228, 'Especialidades'], IC: [600, 346, 'Item Creation'], ITM: [410, 362, 'Itens e fatores'], EQP: [222, 312, 'Equipamento'], SIDE: [420, 206, 'Atividades laterais'] };
  const E = [['EXP', 'CMB', 'símbolos inimigos no mapa', 'F01'], ['CMB', 'RES', 'vitórias rendem EXP, SP, BP e FOL', 'F03'], ['RES', 'SKL', 'SP e BP compram skills', 'F05'], ['SKL', 'SPE', 'skills liberam especialidades', 'F06'], ['SPE', 'IC', 'especialidades habilitam IC', 'F05'], ['IC', 'ITM', 'IC produz itens e fatores', 'F05'], ['ITM', 'EQP', 'fatores e itens alteram equipamento', 'F11'], ['EQP', 'CMB', 'equipamento muda o combate', 'F03'], ['ITM', 'EXP', 'itens alteram a exploração (ciclo macro)', 'F06'], ['SPE', 'EXP', 'Scouting e Survival modulam encontros e recursos no campo', 'F05'], ['EXP', 'SIDE', 'Unique Spots, pesca, Guild', 'F03'], ['SIDE', 'RES', 'atividades laterais rendem SP, BP, FOL', 'F05'], ['SIDE', 'EQP', 'trocas e recompensas de coleção', 'F12']];
  const off = new Set(); let sel = null;
  host.innerHTML = wbox('Grafo interativo · arestas documentadas', `<div class="graph"><svg viewBox="0 0 790 410" role="img" aria-label="Grafo dirigido entre sistemas do jogo">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8aa0d8"/></marker></defs>
    <g id="g1e"></g><g id="g1p"></g><g id="g1n"></g></svg></div>
    <div class="spread"><div class="row"><button class="chip" type="button" data-g1="reach" aria-pressed="true">Clique: o que isso alimenta?</button><button class="chip" type="button" data-g1="cut" aria-pressed="false">Clique: desligar sistema</button><button class="chip" type="button" data-g1="reset">Religar tudo</button></div><span class="small" id="g1info" aria-live="polite"></span></div>
    <p class="note">Passe o mouse ou foque uma aresta para ver a relação e a fonte. Nenhum peso é atribuído: o grafo mostra existência de ligação, não intensidade.</p>`);
  let mode = 'reach';
  const eg = $('#g1e', host), ng = $('#g1n', host), pg = $('#g1p', host), info = $('#g1info', host);
  const path = (a, b) => { const [x1, y1] = N[a], [x2, y2] = N[b]; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; const dx = x2 - x1, dy = y2 - y1; const cx = mx - dy * .14, cy = my + dx * .14; const L = Math.hypot(x2 - cx, y2 - cy); const ex = x2 - (x2 - cx) / L * 46, ey = y2 - (y2 - cy) / L * 26; return `M${x1} ${y1} Q${cx} ${cy} ${ex} ${ey}`; };
  eg.innerHTML = E.map((e, i) => `<path class="edge" id="e1-${i}" d="${path(e[0], e[1])}" marker-end="url(#ah)" tabindex="0"><title>${esc(N[e[0]][2])} → ${esc(N[e[1]][2])}: ${esc(e[2])} (${e[3]})</title></path>`).join('');
  ng.innerHTML = Object.entries(N).map(([k, [x, y, t]]) => `<g class="node" data-n="${k}" tabindex="0" role="button" aria-label="${esc(t)}"><rect x="${x - 62}" y="${y - 19}" width="124" height="38" rx="19" fill="${k === 'SIDE' ? '#2a1640' : '#101a44'}" stroke="${k === 'SIDE' ? '#ff5ca8' : '#5fe3ff'}" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle">${esc(t)}</text></g>`).join('');
  const reach = (from, block) => { const seen = new Set([from]); const q = [from]; while (q.length) { const c = q.shift(); E.forEach(e => { if (e[0] === c && !block.has(e[1]) && !seen.has(e[1])) { seen.add(e[1]); q.push(e[1]); } }); } return seen; };
  let parts = [];
  const update = () => {
    let on;
    if (mode === 'cut') { on = off.has('EXP') ? new Set() : reach('EXP', off); info.textContent = `Alcançáveis a partir da Exploração: ${on.size} de 9 sistemas`; }
    else if (sel) { on = reach(sel, new Set()); info.textContent = `${N[sel][2]} alimenta ${on.size - 1} sistema(s) a jusante`; }
    else { on = new Set(Object.keys(N)); info.textContent = 'Selecione um sistema'; }
    $$('.node', ng).forEach(n => { n.classList.toggle('off', !on.has(n.dataset.n)); n.classList.toggle('sel', n.dataset.n === sel); });
    E.forEach((e, i) => { const p = $('#e1-' + i, host); const act = on.has(e[0]) && on.has(e[1]) && !off.has(e[0]) && !off.has(e[1]); p.classList.toggle('on', act && (mode === 'cut' || !!sel)); p.classList.toggle('off', !act); });
    parts = E.map((e, i) => ({ p: $('#e1-' + i, host), on: on.has(e[0]) && on.has(e[1]) && !off.has(e[0]) && !off.has(e[1]) && (mode === 'cut' || !!sel), t: Math.random() })).filter(x => x.on);
    pg.innerHTML = parts.map((x, i) => `<circle class="flow" r="3.2" id="pt1-${i}"/>`).join('');
  };
  ng.addEventListener('click', e => { const n = e.target.closest('.node'); if (!n) return; const k = n.dataset.n; if (mode === 'cut') { off.has(k) ? off.delete(k) : off.add(k); } else sel = sel === k ? null : k; update(); });
  ng.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.closest('.node') && e.target.closest('.node').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  host.addEventListener('click', e => { const b = e.target.closest('[data-g1]'); if (!b) return; if (b.dataset.g1 === 'reset') { off.clear(); sel = null; } else { mode = b.dataset.g1; $$('[data-g1="reach"],[data-g1="cut"]', host).forEach(x => x.setAttribute('aria-pressed', x.dataset.g1 === mode)); } update(); });
  sel = 'EXP'; update();
  if (!REDUCE) { const tick = () => { if (!host.isConnected) return; parts.forEach((x, i) => { x.t = (x.t + .006) % 1; const L = x.p.getTotalLength(); const pt = x.p.getPointAtLength(x.t * L); const c = $('#pt1-' + i, host); if (c) { c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); } }); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
};

/* LAB02 — Break como diagrama de estados */
W.LAB02 = host => {
  let seg = 3, state = 0;
  host.innerHTML = wbox('Diagrama de estados · esquemático', `<div class="statebox" id="b2s"></div>
    <div style="margin:14px auto;max-width:420px"><div class="small muted" style="text-align:center">Escudo do inimigo (segmentos ilustrativos)</div><div id="b2bar" style="display:flex;gap:6px;justify-content:center;margin-top:6px"></div></div>
    <div class="row" style="justify-content:center"><button class="btn sm" type="button" data-b2="art">Arte de Break</button><button class="btn sm pink" type="button" data-b2="counter">Backstep no timing (Just Counter)</button><button class="btn sm ghost" type="button" data-b2="wait">Deixar o tempo passar</button></div>
    <p class="note sim">Esquema didático ${prov('SIM')}: o número de segmentos e a duração não vêm de dados do jogo.</p>`, true) +
    `<h4 style="margin-top:16px">Atlas de contingências de combate ${prov('D')}</h4><div class="tw"><table class="tbl"><thead><tr><th>ID</th><th>Antecedente</th><th>Resposta</th><th>Consequência programada</th></tr></thead><tbody>${T_COMBAT.map(c => `<tr><td><code>${esc(c.id)}</code></td><td>${esc(c.a)}</td><td>${esc(c.r)}</td><td>${esc(c.c)}</td></tr>`).join('')}</tbody></table></div><p class="tiny">Fontes: ${srcs(['F01', 'F02', 'F03'])}</p>`;
  const S = [['Escudos ativos', 'dano reduzido'], ['Break', 'atordoado · críticos'], ['Recuperação', 'escudos voltam']];
  const draw = (msg) => {
    $('#b2s', host).innerHTML = S.map((s, i) => `<div class="state${i === state ? ' on' : ''}"><b>${s[0]}</b><small>${s[1]}</small></div>${i < 2 ? '<span class="arrow">→</span>' : ''}`).join('');
    $('#b2bar', host).innerHTML = [0, 1, 2].map(i => `<span style="width:60px;height:14px;border-radius:4px;background:${i < seg ? 'linear-gradient(90deg,#5fe3ff,#a58bff)' : 'rgba(138,176,255,.12)'};box-shadow:${i < seg ? '0 0 10px rgba(95,227,255,.5)' : 'none'};transition:all .3s"></span>`).join('');
  };
  host.addEventListener('click', e => { const b = e.target.closest('[data-b2]'); if (!b) return; const a = b.dataset.b2;
    if (a === 'wait') { if (state === 1) state = 2; else if (state === 2) { state = 0; seg = 3; } }
    else if (state === 0) { seg = Math.max(0, seg - 1); if (!seg) state = 1; }
    draw(); });
  draw();
};

/* LAB03 — produzir as condições de produção */
W.LAB03 = host => {
  const COMBO = [
    { a: 'Cooking', b: 'Compounding', sup: 'Master Chef', req: '2 personagens com Cooking 4; 1 com Compounding 1', r: 'R05' },
    { a: 'Scouting', b: 'Train', sup: 'Bodyguard', req: '2 personagens com Scouting 4; 1 com Train 1', r: 'R06' },
    { a: 'Replication', b: 'Customization', sup: 'Remaking', req: '2 personagens com Replication 4; 1 com Customization 1', r: 'R07' }
  ];
  const pool = ['Cooking', 'Compounding', 'Scouting', 'Train', 'Replication', 'Customization', 'Fishing', 'Alchemy', 'Writing', 'Pickpocketing'];
  let pickA = []; let cls = 'all';
  const outOf = n => (T_INV.find(x => x.name === n) || {}).out || '';
  const RECIPES = [['Seafood ×2', 'Sashimi', '+2 SP'], ['Vegetables ×2', 'Vegetable Stir-Fry', '+2 BP'], ['Eggs and Dairy ×2', 'Plain Omelet', 'favorece fatores raros em Remaking']];
  host.innerHTML = wbox('Combinador de especialidades · rotas R05–R07', `<p class="small muted" style="margin-top:0">Escolha duas atividades. Se o corpus documenta uma super especialidade para o par, ela aparece com os requisitos.</p>
    <div class="row" id="c3p">${pool.map(p => `<button class="chip" type="button" data-c3="${p}" aria-pressed="false">${p}</button>`).join('')}</div>
    <div id="c3o" style="margin-top:14px" aria-live="polite"></div>`) +
    wbox('Receitas de Master Chef documentadas', `<div class="grid g3">${RECIPES.map(r => `<div class="panel" style="padding:12px"><b>${esc(r[0])}</b> → <b style="color:var(--gold)">${esc(r[1])}</b><div class="small muted">${esc(r[2])}</div></div>`).join('')}</div><p class="tiny" style="margin:8px 0 0">${prov('D')} ${srcs(['F05', 'F11'])} Conferir no menu. Peixe não é ingrediente direto de Cooking, mas pode ser trocado por Seafood (R08).</p>`) +
    `<h4 style="margin-top:16px">Inventário funcional ${prov('D')}</h4><div class="row" style="margin-bottom:10px">${['all', 'IC', 'Specialty', 'Super'].map(c => `<button class="chip" type="button" data-c3c="${c}" aria-pressed="${c === 'all'}">${c === 'all' ? 'Tudo' : c}</button>`).join('')}</div><div class="grid g4" id="c3i"></div>`;
  const drawO = () => {
    $$('[data-c3]', host).forEach(b => b.setAttribute('aria-pressed', pickA.includes(b.dataset.c3)));
    const o = $('#c3o', host);
    if (pickA.length < 2) { o.innerHTML = `<p class="muted small">${pickA.length ? 'Escolha mais uma.' : ''}</p>`; return; }
    const c = COMBO.find(x => pickA.includes(x.a) && pickA.includes(x.b));
    o.innerHTML = c ? `<div class="vs"><div><h4>${esc(c.a)} + ${esc(c.b)}</h4><p class="small muted" style="margin:0">${esc(outOf(c.a))} · ${esc(outOf(c.b))}</p></div><div style="border-color:var(--gold);box-shadow:0 0 22px rgba(255,209,102,.2)"><h4 style="color:var(--gold)">Super: ${esc(c.sup)}</h4><p style="margin:0">${esc(outOf(c.sup))}</p><p class="small muted" style="margin:6px 0 0">Requisito: ${esc(c.req)} ${srcChip(c.r === 'R05' ? 'F05' : c.r === 'R06' ? 'F06' : 'F11')}</p></div></div><p class="note">${prov('H')} Ciclo de segunda ordem: a produção modifica as condições das próximas produções e lutas.</p>`
      : `<p class="muted">Esta combinação não tem super especialidade documentada neste corpus.</p>`;
  };
  const drawI = () => { $('#c3i', host).innerHTML = T_INV.filter(x => cls === 'all' || x.cls === cls).map(x => `<div class="panel" style="padding:10px 12px"><span class="tiny">${esc(x.cls)}</span><div><b>${esc(x.name)}</b></div><div class="small muted">${esc(x.out)}</div></div>`).join(''); $$('[data-c3c]', host).forEach(b => b.setAttribute('aria-pressed', b.dataset.c3c === cls)); };
  host.addEventListener('click', e => { const b = e.target.closest('[data-c3]'); if (b) { const v = b.dataset.c3; pickA = pickA.includes(v) ? pickA.filter(x => x !== v) : [...pickA.slice(-1), v]; drawO(); } const c = e.target.closest('[data-c3c]'); if (c) { cls = c.dataset.c3c; drawI(); } });
  drawO(); drawI();
};

/* LAB04 — Sword of Marvels */
W.LAB04 = host => {
  const P = [['Goodie Box via furto em Marze', 'Pickpocketing em Marze (H06). Salvar antes de abrir permite repetir o sorteio.', 'F07'], ['Missão de 10% da Item Encyclopedia', 'Recompensa de missão vinculada à enciclopédia de itens.', 'F08'], ['Art com Magic Clay', 'Produção via Item Creation (Art).', 'F08']];
  host.innerHTML = wbox('Comparador de caminhos documentados', `<div class="grid g3">${P.map((p, i) => `<div class="panel" style="padding:14px"><div class="kicker" style="font-size:11px">Caminho ${i + 1}</div><b>${esc(p[0])}</b><p class="small muted" style="margin:6px 0">${esc(p[1])}</p>${srcChip(p[2])}</div>`).join('')}</div>
    <p class="note">${prov('O')} A campanha usou a Sword of Marvels cedo; ${prov('Q')} o método não foi relatado. ATK +1100 segundo RPG Site ${srcChip('F08')}.</p>`) +
    wbox('Cadeia R02 · uma arma como insumo de outra', `<div class="chain" style="justify-content:center">${['Deadly Edge (Gamgee, após o torneio)', '+ Mithril', 'Blade of Minos', '+ Mithril', 'Aeterna'].map((s, i) => `<i style="animation-delay:${i * .25}s" class="${i === 4 ? 'go' : ''}">${esc(s)}</i>${i < 4 ? '<b>→</b>' : ''}`).join('')}</div><p class="tiny" style="text-align:center;margin:8px 0 0">${prov('D')} Customization ${srcChip('F09')} · há Mithril no mapa de Hoffman ${srcChip('F04')}</p>`);
};

/* LAB05 — Equip Wizard */
W.LAB05 = host => {
  const im = IMG['SO2R-IMG-016'];
  const HS = [[.61, .326, '1', 'Comparação explícita na tela: DEF 632 +55.', 'O'], [.28, .392, '2', 'Item novo destacado: Mithril Mesh+ (Rally).', 'O'], [.5, .758, '3', 'Yes vem destacado: aceitar é a opção padrão, de menor esforço.', 'O'], [.5, .814, '4', 'No continua disponível.', 'O'], [.5, .87, '5', 'Equip to no one: alternativa preservada.', 'O']];
  const MAN = ['Abrir menu', 'Equipamento', 'Escolher personagem', 'Escolher slot', 'Percorrer a lista', 'Comparar atributos', 'Selecionar item', 'Confirmar', 'Voltar', 'Fechar menu'];
  const WIZ = ['Obter item', 'Aviso do Equip Wizard', 'Yes'];
  host.innerHTML = `
    <div class="grid g2" style="align-items:start">
      <div class="widget"><span class="wtag">Evidência · captura da campanha</span>
        <div class="mapbox" style="border:0"><div style="position:relative">${shot('SO2R-IMG-016', { nocap: true, tag: 'SO2R-IMG-016' })}${HS.map(h => `<button type="button" class="mk t-unique_spot" style="left:${h[0] * 100}%;top:${h[1] * 100}%;transform:translate(-50%,-50%)" data-hs="${h[2]}" aria-label="${esc(h[3])}">${h[2]}</button>`).join('')}</div></div>
        <div id="hs-txt" class="note" aria-live="polite">Toque nos números sobre a captura.</div>
        <p class="tiny" style="margin:0">${prov('O')} ${esc(im.legenda)}</p>
      </div>
      <div class="widget"><span class="wtag sim">Cadeias comparadas · ilustrativas</span>
        <div class="vs"><div><h4>Manual tradicional</h4><div class="chain" id="ch-m"></div><button class="btn sm ghost" type="button" data-play="m">▶ Executar</button></div><div><h4 style="color:var(--green)">Equip Wizard</h4><div class="chain" id="ch-w"></div><button class="btn sm" type="button" data-play="w">▶ Executar</button></div></div>
        <p class="note sim">${prov('SIM')} 10 vs 3 etapas ilustrativas, não contagem de botões. Redução de ${Math.round((1 - 3 / 10) * 100)}% <b>neste exemplo</b>, não observação.</p>
      </div>
    </div>
    <div class="widget"><span class="wtag sim">Simulador de economia de respostas · valores editáveis e hipotéticos</span>
      <div class="ctrls">
        ${[['n', 'Atualizações de equipamento (n)', 1, 300, 80, 1], ['man', 'Comandos por troca manual', 1, 40, 12, 1], ['wiz', 'Comandos com o Wizard', 1, 10, 1, 1], ['sec', 'Segundos poupados por troca', 0, 90, 15, 1], ['lm', 'Elos da cadeia manual', 1, 20, 10, 1], ['lw', 'Elos com o Wizard', 1, 10, 3, 1]].map(([k, l, a, b, v, s]) => `<div class="ctrl"><label for="ew-${k}">${l}<output id="ew-${k}-o">${v}</output></label><input type="range" id="ew-${k}" data-ew="${k}" min="${a}" max="${b}" value="${v}" step="${s}"></div>`).join('')}
      </div>
      <div class="kpis" id="ew-k"></div>
      <div class="graph" id="ew-g"></div>
      <p class="note sim">Fórmulas: economia = n × (manual − wizard); percentual = 1 − wizard/manual; tempo = n × segundos / 60. Padrões do corpus (n = 80, 12 vs 1 comandos, 15 s) são hipotéticos. O resultado não prediz preferência: No e Equip to no one continuam disponíveis.</p>
    </div>
    <div class="widget"><span class="wtag">Response effort ≠ response cost</span>
      <div class="def"><div class="re"><b>Response effort</b>Exigência física ou temporal da resposta: força, número de elos, duração da cadeia. O Equip Wizard reduz o esforço de chegar ao mesmo resultado. ${srcChip('S15')} ${srcChip('S16')}</div>
      <div class="rc"><b>Response cost</b>Termo técnico para um procedimento de punição negativa: retirada de reforçadores contingente à resposta. Encurtar um menu não é retirar nada. Exemplo para discussão ${prov('H')}: a PA de Ashton cobra 80% do saldo de FOL (H07), um arranjo de perda contingente; sua função não foi demonstrada.</div></div>
    </div>
    <div class="widget"><span class="wtag">Contraponto · Equip Wizard × Phynal 6F</span>
      <div class="vs">
        <div><h4 style="color:var(--green)">Equip Wizard</h4><ul class="small"><li>Comparação de atributos visível no momento da escolha (controle de estímulos explícito).</li><li>Opção de menor esforço destacada como padrão.</li><li>A cadeia instrumental encolhe; a consequência programada (equipamento instalado) chega antes.</li></ul><div class="kpi c"><span>Comandos no exemplo</span><b>1</b><small class="muted">${prov('SIM')} hipotético</small></div></div>
        <div><h4 style="color:var(--magenta)">Phynal 6F</h4><ul class="small"><li>O estado global dos pilares não fica visível a partir da posição do avatar.</li><li>Uma cor pode desativar outras do mesmo painel: dependência entre operações.</li><li>A solução textual externaliza a informação e reduz respostas exploratórias.</li></ul><div class="kpi m"><span>Operações prescritas</span><b>8 + 12 + 1</b><small class="muted">${prov('D')} acionamentos, travessias, saída (S01)</small></div></div>
      </div>
      <p class="note">${prov('H')} Os dois sistemas mexem no mesmo eixo, a exigência de resposta para obter uma consequência, em direções opostas. O relato de que o 6F é chato documenta avaliação do jogador, não função aversiva. <a href="#atlas/H28">Abrir o GPS do 6F →</a></p>
    </div>`;
  host.addEventListener('click', e => {
    const h = e.target.closest('[data-hs]'); if (h) { const x = HS.find(q => q[2] === h.dataset.hs); $('#hs-txt', host).innerHTML = `${prov(x[4])} ${esc(x[3])}`; $$('[data-hs]', host).forEach(b => b.classList.toggle('hl', b === h)); }
    const p = e.target.closest('[data-play]'); if (p) { const list = p.dataset.play === 'm' ? MAN : WIZ; const box = $(p.dataset.play === 'm' ? '#ch-m' : '#ch-w', host); box.innerHTML = list.map((s, i) => `<i class="${i === list.length - 1 ? 'go' : ''}" style="animation-delay:${REDUCE ? 0 : i * .22}s">${i + 1}. ${esc(s)}</i>`).join(''); }
  });
  const calc = () => {
    const v = k => +$('#ew-' + k, host).value;
    ['n', 'man', 'wiz', 'sec', 'lm', 'lw'].forEach(k => { $('#ew-' + k + '-o', host).textContent = v(k); });
    const n = v('n'), m = v('man'), w = v('wiz'), s = v('sec');
    const eco = n * (m - w), pct = m > 0 ? (1 - w / m) * 100 : 0, tmin = n * s / 60, links = n * (v('lm') - v('lw'));
    $('#ew-k', host).innerHTML = `<div class="kpi c"><span>Comandos economizados</span><b>${fmt(eco)}</b></div><div class="kpi v"><span>Redução por troca</span><b>${fmt(pct)}%</b></div><div class="kpi g"><span>Tempo hipotético</span><b>${fmt(tmin)} min</b></div><div class="kpi m"><span>Elos poupados</span><b>${fmt(links)}</b></div>`;
    const Wd = 640, Hd = 220, pad = 34, maxY = Math.max(1, n * m);
    const X = i => pad + i / n * (Wd - pad - 10), Y = c => Hd - pad - c / maxY * (Hd - pad - 12);
    $('#ew-g', host).innerHTML = `<svg viewBox="0 0 ${Wd} ${Hd}" role="img" aria-label="Comandos acumulados: manual contra Equip Wizard">
      <defs><linearGradient id="ewa" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#5fe3ff" stop-opacity=".35"/><stop offset="1" stop-color="#5fe3ff" stop-opacity="0"/></linearGradient></defs>
      <line x1="${pad}" y1="${Hd - pad}" x2="${Wd - 10}" y2="${Hd - pad}" stroke="#3a4672"/><line x1="${pad}" y1="12" x2="${pad}" y2="${Hd - pad}" stroke="#3a4672"/>
      <path d="M${X(0)} ${Y(0)} L${X(n)} ${Y(n * m)} L${X(n)} ${Y(n * w)} Z" fill="url(#ewa)"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(n)}" y2="${Y(n * m)}" stroke="#ff5ca8" stroke-width="2.5"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(n)}" y2="${Y(n * w)}" stroke="#62e8a4" stroke-width="2.5"/>
      <text x="${X(n) - 4}" y="${Y(n * m) - 6}" text-anchor="end" fill="#ff9dcb" font-size="12" font-family="Archivo">manual: ${fmt(n * m)}</text>
      <text x="${X(n) - 4}" y="${Y(n * w) - 6}" text-anchor="end" fill="#9ff3c8" font-size="12" font-family="Archivo">Wizard: ${fmt(n * w)}</text>
      <text x="${(X(0) + X(n)) / 2}" y="${Hd - 10}" text-anchor="middle" fill="#8494bd" font-size="11">atualizações de equipamento (0 → ${n})</text>
      <text x="12" y="${Hd / 2}" transform="rotate(-90 12 ${Hd / 2})" text-anchor="middle" fill="#8494bd" font-size="11">comandos acumulados</text></svg>`;
  };
  host.addEventListener('input', e => { if (e.target.dataset.ew) calc(); });
  calc();
  $('[data-play="m"]', host).click(); $('[data-play="w"]', host).click();
};

/* LAB06 — mapa, teletransporte e esforço de navegação */
W.LAB06 = host => {
  let col = 'V', hp = 100, pos = 0;
  host.innerHTML = `<div class="grid g2">
    ${wbox('Wisdom · uma cor ativa por vez', `<p class="small muted" style="margin-top:0">Usar um painel alterna a cor ativa. Só os teletransportes da cor ativa funcionam.</p><div id="w6" style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:10px 0"></div><button class="btn sm" type="button" data-w6>Usar painel (alternar cor)</button><p class="note sim">${prov('SIM')} Esquema de 6 painéis, não o mapa real. ${srcChip('W1')}</p>`, true)}
    ${wbox('Courage · voltar custa HP', `<p class="small muted" style="margin-top:0">A dungeon favorece o avanço; retornar causa dano ao grupo.</p><div class="hpbar"><i id="c6hp" style="width:100%"></i></div><div id="c6p" class="row" style="margin:10px 0;gap:4px"></div><div class="row"><button class="btn sm ghost" type="button" data-c6="-1">← Voltar</button><button class="btn sm" type="button" data-c6="1">Avançar →</button></div><p class="note sim">${prov('SIM')} Dano ilustrativo; HP real varia entre fontes. ${srcChip('C1')} Dano é consequência programada, não evidência isolada de punição funcional.</p>`, true)}
  </div>
  <div class="tw"><table class="tbl"><thead><tr><th>Dungeon</th><th>Estado que importa</th><th>Ferramenta neste volume</th></tr></thead><tbody>
    <tr><td>Field of Wisdom</td><td>posição + cor ativa + interruptores ativados</td><td><a href="#atlas/H20">GPS por pares de portais</a></td></tr>
    <tr><td>Field of Courage</td><td>direção do deslocamento (retorno com dano)</td><td><a href="#atlas/H21">rota textual</a></td></tr>
    <tr><td>Field of Love</td><td>circuitos de flores, barreiras e esfera de reset</td><td><a href="#atlas/H23">GPS por circuitos</a></td></tr>
    <tr><td>Phynal 6F</td><td>estado global de quatro pilares, invisível da posição</td><td><a href="#atlas/H28">GPS de 8 acionamentos</a></td></tr></tbody></table></div>
  <p class="note">${prov('O')} O jogador relatou desagrado com os labirintos e questionou o valor de um baú para a platina (H20). ${prov('H')} Aumento do custo de navegação diminui o valor relativo de uma consequência opcional: hipótese, sem medida de esforço.</p>`;
  const draw = () => {
    $('#w6', host).innerHTML = ['V', 'A', 'V', 'A', 'A', 'V'].map((c, i) => `<span style="aspect-ratio:1;border-radius:10px;display:grid;place-items:center;font:800 13px Archivo;color:#061021;background:${c === 'V' ? '#ff5a6e' : '#ffd84d'};opacity:${c === col ? 1 : .2};box-shadow:${c === col ? '0 0 16px ' + (c === 'V' ? '#ff5a6e' : '#ffd84d') : 'none'};transition:all .3s">${c}</span>`).join('');
    $('#c6hp', host).style.width = hp + '%';
    $('#c6p', host).innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => `<span style="flex:1;height:10px;border-radius:5px;background:${i === pos ? '#5fe3ff' : i < pos ? 'rgba(95,227,255,.35)' : 'rgba(138,176,255,.12)'}"></span>`).join('');
  };
  host.addEventListener('click', e => { if (e.target.closest('[data-w6]')) col = col === 'V' ? 'A' : 'V'; const c = e.target.closest('[data-c6]'); if (c) { const d = +c.dataset.c6; if (d < 0 && pos > 0) { pos--; hp = Math.max(0, hp - 12); } if (d > 0 && pos < 6) pos++; if (pos === 6) hp = Math.min(100, hp); } draw(); });
  draw();
};

/* LAB07 — o voo como transformação de contingências */
W.LAB07 = host => {
  const before = ['Centropolis', 'North City', 'Noel’s Home', 'Crimson Crystals', 'The Energy Field'];
  const after = ['Armlock', 'Fun City', 'Princebridge', 'L’Aqua', 'For a Few Fol More', 'Four Fields'];
  let fly = false;
  host.innerHTML = wbox('Alcance antes e depois do Psynard · topologia esquemática', `<div class="row" style="justify-content:center;margin-bottom:8px"><button class="chip" type="button" data-f7="0" aria-pressed="true">Antes do voo (H16–H18)</button><button class="chip" type="button" data-f7="1" aria-pressed="false">Depois do voo (H19)</button></div><div class="graph" id="f7"></div>
    <p class="note">Locais citados no corpus para cada fase; disposição circular sem relação geográfica. Os Fields também exigem o Rune Code de Nall. ${srcs(['F38', 'F39', 'F43'])}</p>`);
  const draw = () => {
    const all = [...before, ...after], cx = 380, cy = 185;
    const pos = all.map((n, i) => { const a = i / all.length * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * 280, cy + Math.sin(a) * 140]; });
    const on = i => i < before.length || fly;
    const ground = before.map((_, i) => i).flatMap(i => before.map((_, j) => j).filter(j => j > i && (j === i + 1)).map(j => [i, j]));
    $('#f7', host).innerHTML = `<svg viewBox="0 0 760 370" role="img" aria-label="${fly ? 'Depois do voo: ' + all.length : 'Antes do voo: ' + before.length} destinos">
      ${ground.map(([i, j]) => `<line x1="${pos[i][0]}" y1="${pos[i][1]}" x2="${pos[j][0]}" y2="${pos[j][1]}" stroke="#8aa0d8" stroke-width="2" stroke-dasharray="4 5"/>`).join('')}
      ${fly ? all.map((_, i) => `<path d="M${cx} ${cy} L${pos[i][0]} ${pos[i][1]}" stroke="#5fe3ff" stroke-opacity=".55" stroke-width="1.6" class="${REDUCE ? '' : 'draw'}"/>`).join('') : ''}
      <g><circle cx="${cx}" cy="${cy}" r="${fly ? 34 : 22}" fill="${fly ? '#123a52' : '#141a3d'}" stroke="${fly ? '#5fe3ff' : '#3a4672'}" stroke-width="2"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#eaf0ff" font-family="Archivo">${fly ? 'Psynard' : 'a pé'}</text></g>
      ${all.map((n, i) => `<g opacity="${on(i) ? 1 : .18}" style="transition:opacity .4s"><circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="7" fill="${i < before.length ? '#ffd166' : '#ff5ca8'}"/><text x="${pos[i][0]}" y="${pos[i][1] + (pos[i][1] > cy ? 22 : -12)}" text-anchor="middle" font-size="12.5" fill="#eaf0ff" font-family="Archivo">${esc(n)}</text></g>`).join('')}
      <text x="20" y="352" font-size="13" fill="#b0bddf" font-family="Archivo">Destinos citados: ${fly ? all.length : before.length}</text></svg>`;
    $$('[data-f7]', host).forEach(b => b.setAttribute('aria-pressed', (b.dataset.f7 === '1') === fly));
  };
  host.addEventListener('click', e => { const b = e.target.closest('[data-f7]'); if (b) { fly = b.dataset.f7 === '1'; draw(); } });
  draw();
};

/* LAB08 — planejador de recrutamento (mesmo componente da seção 99 finais) */
W.LAB08 = host => { host.innerHTML = wbox('Planejador de equipe', '<div class="pl-host"></div>'); planner($('.pl-host', host)); };

/* LAB09 — Metatron e Void Matter */
W.LAB09 = host => {
  let st = 0, hp = 100;
  const S = [['Antes do Void Matter', 'Ataques sem efeito. Critério de progressão: sobreviver (Eluria, cerca de 30 s segundo Altema) ou recuar (Phynal, H24).'], ['Depois do Void Matter (H27)', 'Os ataques passam a causar dano. Critério: vencer.']];
  host.innerHTML = wbox('Dois estados de batalha · esquemático', `<div class="statebox"><div class="state" data-s9="0"></div><span class="arrow">→</span><div class="state" data-s9="1"></div></div>
    <div style="max-width:440px;margin:16px auto"><div class="spread small"><span>Inimigo roteirizado (<span class="sptx" tabindex="0">Metatron</span>)</span><span id="s9t"></span></div><div class="hpbar"><i id="s9hp"></i></div></div>
    <div class="row" style="justify-content:center"><button class="btn sm pink" type="button" data-a9>Atacar</button><button class="btn sm ghost" type="button" data-r9>Restaurar</button></div>
    <p class="note sim">${prov('SIM')} Barra ilustrativa. ${prov('H')} O roteiro transforma a relação resposta–consequência: não se trata apenas de nível maior. ${srcs(['F32', 'S10'])}</p>`, true);
  const draw = (msg) => { $$('[data-s9]', host).forEach(d => { const i = +d.dataset.s9; d.classList.toggle('on', i === st); d.innerHTML = `<b>${S[i][0]}</b><small>${S[i][1]}</small>`; }); $('#s9hp', host).style.width = hp + '%'; $('#s9t', host).textContent = msg || ''; };
  host.addEventListener('click', e => { const s = e.target.closest('[data-s9]'); if (s) { st = +s.dataset.s9; hp = 100; draw(); } if (e.target.closest('[data-a9]')) { if (st === 0) draw('sem efeito'); else { hp = Math.max(0, hp - 17); draw(hp ? 'dano efetivo' : 'derrotado'); } } if (e.target.closest('[data-r9]')) { hp = 100; draw(); } });
  draw();
};

/* LAB10 — Minae: alarmes e chefe */
W.LAB10 = host => {
  let post = false;
  host.innerHTML = wbox('Diagrama condicional', `<div class="row" style="justify-content:center;margin-bottom:10px"><button class="chip" type="button" data-p10="0" aria-pressed="true">Antes do chefe</button><button class="chip" type="button" data-p10="1" aria-pressed="false">Depois do chefe</button></div><div id="m10"></div>`) + `<div class="shots">${shot('SO2R-IMG-017')}</div>`;
  const draw = () => {
    $('#m10', host).innerHTML = post
      ? `<div class="statebox"><div class="state on"><b>Barchian derrotado</b><small>LEA Metal obtido</small></div><span class="arrow">→</span><div class="state"><b>Encontros alterados</b><small>${prov('D')} relatado por guias</small></div><span class="arrow">→</span><div class="state"><b>Exploração</b><small>novas condições ${prov('H')}</small></div></div>`
      : `<div class="statebox"><div class="state on"><b>Cruzar o feixe</b><small>alarme dispara</small></div><span class="arrow">→</span><div class="state"><b>Encontros atraídos</b><small>${prov('D')} ${srcChip('S19')}</small></div></div><div class="statebox" style="margin-top:10px"><div class="state"><b>Atacar Barchian</b><small>resposta</small></div><span class="arrow">→</span><div class="state"><b>Pain Release</b><small>contra-ataque</small></div></div>
         <p class="note">${prov('H')} Para quem quer avançar, o alarme é obstáculo; para quem quer EXP, oportunidade. A mesma consequência programada pode ter funções diferentes conforme o repertório e o objetivo.</p>`;
    $$('[data-p10]', host).forEach(b => b.setAttribute('aria-pressed', (b.dataset.p10 === '1') === post));
  };
  host.addEventListener('click', e => { const b = e.target.closest('[data-p10]'); if (b) { post = b.dataset.p10 === '1'; draw(); } });
  draw();
};

/* LAB11 — Private Actions e afinidade */
W.LAB11 = host => {
  const pa = D.privateActions[0];
  const eff = [2, 4, 0];
  host.innerHTML = wbox(`${pa.id} · ${esc(pa.place)} · ${esc(pa.person)}`, `<p class="small muted" style="margin-top:0">Escolha uma resposta e veja o efeito segundo o guia (fração de coração).</p>
    <div class="grid" style="gap:8px">${pa.options.map((o, i) => `<button class="btn ghost" style="justify-content:flex-start" type="button" data-o11="${i}">“${esc(o)}”${i + 1 === pa.recommendation ? ' <span class="chip ok" style="margin-left:auto">recomendada</span>' : ''}</button>`).join('')}</div>
    <div id="h11" style="margin-top:12px;display:flex;gap:16px;align-items:center"></div>
    <p class="note">${esc(pa.effect)} ${srcs(pa.sourceIds)}</p>`) +
    wbox('Consequência atrasada e cumulativa', `<div id="t11"></div><p class="note">${prov('O')} A cena com Precis em L’Aqua foi relatada; ${prov('Q')} o epílogo não foi confirmado. ${prov('H')} O desfecho depende de dezenas de interações distribuídas ao longo da campanha; nenhuma PA isolada explica o resultado.</p>`) +
    `<h4>Private Actions selecionadas ${prov('D')}</h4><div class="grid g3">${D.privateActions.map(p => `<div class="panel" style="padding:12px"><div class="spread"><b>${esc(p.id)} · ${esc(p.person)}</b><span class="tiny">${esc(p.place)}</span></div><p class="small" style="margin:6px 0">${esc(typeof p.recommendation === 'number' ? 'Opção ' + p.recommendation : p.recommendation)}</p><p class="small muted" style="margin:0">${esc(p.effect)}</p><p class="tiny" style="margin:6px 0 0">${esc(p.campaign)} ${srcs(p.sourceIds)}</p></div>`).join('')}</div>`;
  const heart = f => `<svg width="64" height="58" viewBox="0 0 32 29" aria-hidden="true"><defs><clipPath id="hc"><rect x="0" y="${29 - 29 * f}" width="32" height="29"/></clipPath></defs><path d="M16 28S1 19 1 9a7.5 7.5 0 0 1 15-2 7.5 7.5 0 0 1 15 2c0 10-15 19-15 19z" fill="none" stroke="#ff9dcb" stroke-width="1.6"/><path clip-path="url(#hc)" d="M16 28S1 19 1 9a7.5 7.5 0 0 1 15-2 7.5 7.5 0 0 1 15 2c0 10-15 19-15 19z" fill="#ff5ca8"/></svg>`;
  host.addEventListener('click', e => { const b = e.target.closest('[data-o11]'); if (!b) return; const v = eff[+b.dataset.o11]; $('#h11', host).innerHTML = `${heart(v / 6)}<div><b style="font:800 26px Archivo">${v ? '+' + v + '/6' : 'sem alteração'}</b><div class="small muted">de coração, na notação do guia</div></div>`; });
  const pts = [['H03', 'PA'], ['H07', 'PA Ashton'], ['H12', 'luta'], ['H15', 'PA'], ['H19', 'PAs'], ['H22', 'luta'], ['H27', 'PAs'], ['H28', 'luta final']];
  $('#t11', host).innerHTML = `<svg viewBox="0 0 700 120" role="img" aria-label="Linha do tempo esquemática de interações até o epílogo"><line x1="20" y1="60" x2="640" y2="60" stroke="#3a4672" stroke-width="2"/>${pts.map((p, i) => { const x = 30 + i * 78; return `<circle cx="${x}" cy="60" r="${5 + i * .9}" fill="#ff9dcb" opacity="${.45 + i * .07}"><animate attributeName="r" values="${5 + i * .9};${8 + i * .9};${5 + i * .9}" dur="${2 + i * .2}s" repeatCount="indefinite"/></circle><text x="${x}" y="40" text-anchor="middle" font-size="11" fill="#b0bddf" font-family="Archivo">${p[0]}</text><text x="${x}" y="88" text-anchor="middle" font-size="10.5" fill="#8494bd">${p[1]}</text>`; }).join('')}<path d="M640 60 l18 -12 v24z" fill="#ffd166"/><text x="672" y="64" font-size="12" fill="#ffd166" font-family="Archivo">epílogo</text></svg><p class="note sim">${prov('SIM')} Pontos ilustrativos da distribuição temporal, não registro das PAs feitas.</p>`;
};

/* LAB12 — variar para colecionar */
W.LAB12 = host => {
  const L = ['Vencer o chefe final', 'Epílogo selecionado', 'Registro na coleção', 'Nova lacuna visível', 'Alterar relações'];
  host.innerHTML = wbox('Ciclo da coleção', `<div class="graph"><svg viewBox="0 0 600 300" role="img" aria-label="Ciclo: vencer, epílogo, registro, lacuna, alterar relações">${L.map((t, i) => { const a = i / L.length * Math.PI * 2 - Math.PI / 2, x = 300 + Math.cos(a) * 200, y = 150 + Math.sin(a) * 108; const a2 = (i + 1) / L.length * Math.PI * 2 - Math.PI / 2, x2 = 300 + Math.cos(a2) * 200, y2 = 150 + Math.sin(a2) * 108; return `<path d="M${x} ${y} Q300 150 ${x2} ${y2}" fill="none" stroke="#5fe3ff" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="5 6"><animate attributeName="stroke-dashoffset" from="22" to="0" dur="1.2s" repeatCount="indefinite"/></path><g><rect x="${x - 78}" y="${y - 17}" width="156" height="34" rx="17" fill="#101a44" stroke="${i === 4 ? '#ff5ca8' : '#5fe3ff'}"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#eaf0ff" font-family="Archivo">${t}</text></g>`; }).join('')}</svg></div>
    <p class="note">${prov('H')} A vitória deixa de encerrar e passa a ser condição para produzir novas entradas. A regra de novidade favorece variar combinações, inclusive diminuir afinidades. Variabilidade possibilitada pelo sistema não é variabilidade reforçada: isso pediria um teste.</p><a class="btn gold sm" href="#finais">Abrir os 99 finais →</a>`);
};

/* ================= 99 FINAIS ================= */
const END = D.endings;
END.forEach(e => KNOWN.add(e.id));
const pairKey = (a, b) => [a, b].sort((x, y) => CHARS.indexOf(x) - CHARS.indexOf(y)).join('+');
const PAIRS = {}; const SOLO = {};
END.forEach(e => { if (e.tipo === 'dupla') (PAIRS[pairKey(e.personagem_a, e.personagem_b)] = PAIRS[pairKey(e.personagem_a, e.personagem_b)] || []).push(e); else if (e.personagem_a) (SOLO[e.personagem_a] = SOLO[e.personagem_a] || []).push(e); });
const GATHER = END.find(e => e.tipo === 'coletivo');
const COND = {
  'Rota Rena; pareamento (divergência entre guias quanto a 40 pontos).': 'Rota de Rena, com afinidade alta entre os dois.',
  'Rota Claude; 28–39.': 'Rota de Claude, afinidade entre 28 e 39.',
  '40 pontos; confirmado pelos guias na rota Claude.': 'Rota de Claude, afinidade máxima (40).',
  'Pareamento elegível; sem competição superior.': 'Afinidade de 28 ou mais entre os dois, sem um par mais forte disputando.',
  '28–39 pontos.': 'Afinidade entre 28 e 39.',
  '40 pontos.': 'Afinidade máxima (40).',
  'Sem pareamento.': 'Termina sem par.',
  'Sem pareamento; sem concluir cadeia especial.': 'Termina sem par.',
  'Concluir cadeia de Clyde em Krosse.': 'Complete a sequência de Clyde em Krosse.',
  'Concluir cadeia de Eleanor em Harley.': 'Complete a sequência de Eleanor em Harley.',
  'Sem pareamento; Ernest recrutado.': 'Termina sem par, com Ernest no grupo.',
  'Opera recrutada sem Ernest.': 'Opera no grupo, sem Ernest.',
  '8 membros; todas as 28 relações em 28 pontos (receita conservadora).': 'Grupo de oito, com todas as 28 relações em 28 ou mais.'
};
const isBlocked = (a, b) => BLOCKED.includes([a, b].sort().join('+'));
const ROUTE_ONLY = { Leon: 'Claude', Dias: 'Rena' }; // documentado: Leon na rota de Claude, Dias na de Rena

/* estado compartilhado do planejador (não persiste: é uma ferramenta de simulação) */
const PLAN = { route: 'Claude', members: new Set(D.campaign.partyPresumed), vals: {}, selV: null, selE: null };
(() => { const m = CHARS.filter(c => PLAN.members.has(c)); m.forEach((a, i) => m.slice(i + 1).forEach(b => { PLAN.vals[pairKey(a, b)] = 16; })); [['Claude', 'Precis'], ['Rena', 'Celine'], ['Ashton', 'Leon'], ['Noel', 'Welch']].forEach(([a, b]) => { PLAN.vals[pairKey(a, b)] = 28; }); })();
function planWhy(name) {
  if (name === 'Claude' || name === 'Rena') return 'protagonistas fixos';
  if (ROUTE_ONLY[name] && ROUTE_ONLY[name] !== PLAN.route) return `só na rota de ${ROUTE_ONLY[name]}`;
  const clash = [...PLAN.members].find(m => isBlocked(m, name));
  if (clash) return `incompatível com ${clash}`;
  if (!PLAN.members.has(name) && PLAN.members.size >= 8) return 'grupo cheio (8)';
  return '';
}
function planner(host) {
  const draw = () => {
    const m = PLAN.members;
    const warns = [];
    if (m.has('Opera') && !m.has('Ernest')) warns.push('Opera sem Ernest: o catálogo prevê a variante Opera 2.');
    if (m.has('Celine')) warns.push('Celine 2 e Ashton 2 exigem cadeias de PAs na rota de Rena (Clyde, Eleanor).');
    if (m.has('Chisato')) warns.push('Chisato: o cartão de visita não é recrutamento; confira a vaga.');
    host.innerHTML = `<div class="planner">
      <div class="spread"><div class="row"><span class="small muted">Protagonista:</span>${['Claude', 'Rena'].map(r => `<button class="chip" type="button" data-pr="${r}" aria-pressed="${PLAN.route === r}">Rota ${r}</button>`).join('')}</div>
      <div class="row"><button class="btn sm ghost" type="button" data-pp="camp" >Grupo da campanha</button><button class="btn sm ghost" type="button" data-pp="clear">Só Claude e Rena</button></div></div>
      <div class="roster">${CHARS.map(c => { const why = planWhy(c); const on = m.has(c); const fixed = c === 'Claude' || c === 'Rena'; return `<button type="button" data-pm="${c}" aria-pressed="${on}" class="${fixed ? 'fixed' : ''}${!on && why ? ' lock' : ''}" ${!on && why ? `aria-disabled="true" title="${esc(why)}"` : ''}>${av(c)}<span>${esc(c)}<small>${on ? (fixed ? 'fixo' : 'no grupo') : esc(why || 'disponível')}</small></span></button>`; }).join('')}</div>
      <div class="warns"><div class="${m.size === 8 ? 'ok' : ''}">Grupo: <b>${m.size}</b>/8 · ${m.size * (m.size - 1) / 2} relações possíveis${m.size === 8 ? ' · Gather Up exige exatamente este tamanho' : ''}</div>${warns.map(w => `<div>${esc(w)}</div>`).join('')}</div>
      <p class="tiny" style="margin:0">Até oito no grupo. ${D.affinityRules.blockedPairs.map(p => p.join(' e ')).join('; ')} não convivem. Leon só entra na rota de Claude; Dias, na de Rena.</p></div>`;
  };
  host.addEventListener('click', e => {
    const r = e.target.closest('[data-pr]'); if (r) { PLAN.route = r.dataset.pr; Object.entries(ROUTE_ONLY).forEach(([c, rt]) => { if (rt !== PLAN.route) PLAN.members.delete(c); }); bus.emit('plan'); }
    const p = e.target.closest('[data-pm]'); if (p) { const c = p.dataset.pm; if (c === 'Claude' || c === 'Rena') return; if (PLAN.members.has(c)) PLAN.members.delete(c); else if (!planWhy(c)) PLAN.members.add(c); else { toast(planWhy(c)); return; } bus.emit('plan'); }
    const pp = e.target.closest('[data-pp]'); if (pp) { PLAN.members = new Set(pp.dataset.pp === 'camp' ? D.campaign.partyPresumed : ['Claude', 'Rena']); PLAN.route = 'Claude'; bus.emit('plan'); if (pp.dataset.pp === 'camp') toast('Grupo da campanha de Claude carregado.'); }
  });
  bus.on('plan', draw);
  draw();
}

/* modelo simplificado de pareamento (comunitário; não é o código do jogo) */
function predict() {
  const mem = CHARS.filter(c => PLAN.members.has(c));
  const v = (a, b) => PLAN.vals[pairKey(a, b)] || 0;
  const edges = []; for (let i = 0; i < mem.length; i++) for (let j = i + 1; j < mem.length; j++) edges.push([mem[i], mem[j], v(mem[i], mem[j]), i, j]);
  const allHigh = mem.length === 8 && edges.every(e => e[2] >= D.affinityRules.pairThreshold);
  if (allHigh) return { gather: true, pairs: [], solo: [] };
  const elig = edges.filter(e => e[2] >= D.affinityRules.pairThreshold).sort((a, b) => b[2] - a[2] || a[3] - b[3] || a[4] - b[4]);
  const used = new Set(), pairs = [];
  elig.forEach(e => { if (!used.has(e[0]) && !used.has(e[1])) { used.add(e[0]); used.add(e[1]); pairs.push(e); } });
  const pickPair = (a, b, val) => {
    const list = PAIRS[pairKey(a, b)] || []; if (list.length <= 1) return list[0];
    if (pairKey(a, b) === 'Claude+Rena') return PLAN.route === 'Rena' ? list.find(x => x.rota === 'Rena') : (val >= 40 ? list.find(x => x.variante === '3') : list.find(x => x.variante === '2'));
    return list.find(x => val >= 40 ? /40/.test(x.condicao) : /28–39/.test(x.condicao)) || list[0];
  };
  const pickSolo = c => { const l = SOLO[c] || []; if (l.length <= 1) return l[0]; if (c === 'Opera') return PLAN.members.has('Ernest') ? l.find(x => x.variante === '1') : l.find(x => x.variante === '2'); return l.find(x => x.tipo === 'individual') || l[0]; };
  return { gather: false, pairs: pairs.map(e => ({ a: e[0], b: e[1], v: e[2], e: pickPair(e[0], e[1], e[2]) })), solo: mem.filter(c => !used.has(c)).map(c => ({ c, e: pickSolo(c) })) };
}

VIEWS.finais = {
  render(el) {
    this.f = { char: '', tipo: '', rota: '', var: '', st: '', q: '', pair: '' }; this.lim = 24;
    const maxPair = Math.max(...Object.values(PAIRS).map(l => l.length));
    el.innerHTML = `<div class="wrap">
      <div class="sec-head"><div class="kicker">04 // The Endings Collection</div><h2>Os 99 finais</h2></div>
      <div class="end-hero">
        <div class="stack"><p class="lede">São 99 epílogos: 13 individuais, 74 de duplas, 11 variantes e o Gather Up, com o grupo inteiro. Não são 99 finais da história, e sim 99 cenas de despedida dos personagens. Depois dos créditos, a coleção guarda cada uma que você viu, e terminar o jogo vira o começo de uma nova meta.</p>
          <div class="grid g2"><div class="panel" data-meterfor="${END.map(e => e.id).join(',')}" data-label="Seu checklist de epílogos">${meter(Store.count(END.map(e => e.id)), 99, 'Seu checklist de epílogos')}</div><div class="panel" id="if16"></div></div>
</div>
        ${shot('SO2R-IMG-021')}
      </div>

      <section style="margin-top:34px"><div class="spread"><h3>Matriz de relações 13 × 13</h3><span class="small muted">Clique numa célula para filtrar o catálogo</span></div>
        <div class="panel holo"><div class="matrix" id="mx"></div>
        <div class="legend" style="margin-top:12px;justify-content:center"><span><span class="av" style="background:rgba(255,209,102,.4);border-radius:6px"></span>diagonal: epílogo individual</span><span><span class="av" style="background:rgba(95,227,255,.3);border-radius:6px"></span>1 epílogo de dupla</span><span><span class="av" style="background:rgba(165,139,255,.5);border-radius:6px"></span>2 variantes</span>${maxPair > 2 ? `<span><span class="av" style="background:rgba(255,92,168,.6);border-radius:6px"></span>3 variantes</span>` : ''}<span><span class="av" style="background:repeating-linear-gradient(45deg,rgba(255,122,122,.4) 0 4px,transparent 4px 8px);border-radius:6px"></span>combinação incompatível</span><span>barra verde: seu progresso</span></div>
        <p class="tiny" style="text-align:center;margin:8px 0 0" id="mxc"></p></div></section>

      <section style="margin-top:34px" class="grid g2">
        <div class="panel holo"><div class="kicker">Planejador de recrutamentos</div><h3 style="margin-top:8px">Monte o grupo</h3><div id="pl"></div></div>
        <div class="panel holo"><div class="kicker" style="color:var(--magenta)">Simulador didático de afinidades</div><h3 style="margin-top:8px">Constelação de relações</h3><p class="small muted" style="margin:0 0 6px">Começa com o grupo da campanha e uma configuração de exemplo. Mexa à vontade e veja quem termina com quem.</p><div id="cs"></div></div>
      </section>

      <section style="margin-top:34px"><h3>Catálogo</h3>
        <div class="panel"><div class="filters">
          <div class="ctrl"><label for="f-q">Buscar</label><input type="search" id="f-q" placeholder="nome, condição…"></div>
          <div class="ctrl"><label for="f-char">Personagem</label><select id="f-char"><option value="">Todos</option>${CHARS.map(c => `<option>${c}</option>`).join('')}</select></div>
          <div class="ctrl"><label for="f-tipo">Tipo</label><select id="f-tipo"><option value="">Todos</option>${[...new Set(END.map(e => e.tipo))].map(t => `<option>${t}</option>`).join('')}</select></div>
          <div class="ctrl"><label for="f-rota">Rota</label><select id="f-rota"><option value="">Qualquer</option><option value="Claude">Claude</option><option value="Rena">Rena</option><option value="-">sem restrição</option></select></div>
          <div class="ctrl"><label for="f-var">Variante</label><select id="f-var"><option value="">Todas</option><option value="v">com variante</option><option value="-">sem variante</option></select></div>
          <div class="ctrl"><label for="f-st">Seu status</label><select id="f-st"><option value="">Todos</option><option value="got">marcados</option><option value="miss">não marcados</option></select></div>
          <button class="btn sm ghost" type="button" id="f-x">Limpar filtros</button>
        </div><p class="small muted" id="f-n" aria-live="polite" style="margin:10px 0 0"></p></div>
        <div class="endcards" id="ecs" style="margin-top:12px"></div></section>

      <section style="margin-top:34px" class="grid g2">
        <div class="panel holo"><h3>Como funcionam as afinidades</h3><ul class="clean">
          <li>Cada dupla tem uma afinidade de 0 a 40, mostrada em corações no Status.</li>
          <li>A partir de 28, a dupla pode ganhar um epílogo juntos. Algumas duplas têm uma versão especial em 40.</li>
          <li>Cada personagem aparece num só epílogo. Se dois pares disputam a mesma pessoa, vence o mais forte; no empate, vale a ordem ${CHARS.join(', ')}.</li>
          <li>Quem fica sem par ganha o próprio epílogo.</li>
        </ul><p class="small muted">O simulador segue essas regras, mapeadas pelos fãs. Antes da luta final, confira os corações no jogo.</p></div>
        <div class="panel holo"><h3>Como mexer nas relações</h3><ul class="clean">
          <li>Livros de Publication: nível 5 põe a relação com o autor em 16; nível 10, em 28.</li>
          <li>Potion of Trust põe todas as relações de quem bebe em 16; Aphrodisiac, em 28. Elas trocam o valor, não somam.</li>
          <li>Para chegar a 40: Private Actions e vitórias contra chefes com os dois no grupo ativo.</li>
          <li>A Potion of Trust sai de Compounding (Rose Hip + Artemis Leaf) e pode ser replicada.</li>
          <li>Livros podem ser vendidos e recomprados nas lojas de Publication, como a de Lacuer.</li>
          <li>Pickpocketing e Contraband também baixam afinidade, com menos controle.</li>
        </ul></div>
      </section>

      <section style="margin-top:34px" class="grid g2">
        <div class="panel holo"><h3>Rumo a Intertwined Futures</h3>
          <p>A conquista pede mais de 15 finais diferentes. Uma meta segura é 16, e dá para chegar lá sem jogar tudo de novo.</p>
          <ol class="steps">
            <li>Guarde o Clear Save e jogue num save cópia. A coleção vale para todos os saves.</li>
            <li><b>Configuração A</b>: todas as relações em 16. Rende até oito finais individuais.</li>
            <li><b>Configuração B</b>: tudo em 16, com Claude e Precis, Rena e Celine, Ashton e Leon, Noel e Welch em 28.</li>
            <li><b>Configuração C</b>: tudo em 16, com Claude e Rena, Celine e Ashton, Precis e Welch, Leon e Noel em 28.</li>
            <li>Em cada configuração: ajuste, vença o chefe final, veja os finais e recarregue.</li>
          </ol>
          <p class="aside-note">As três configurações, com o grupo Claude, Rena, Celine, Precis, Ashton, Leon, Noel e Welch, somam 16 finais diferentes. Use os botões Roteiro B e C no simulador para ver cada uma.</p></div>
        <div class="panel holo"><h3>Gather Up</h3><p>O epílogo de grupo. Precisa de oito personagens e de todas as 28 relações em 28 ou mais.</p><p>Um Aphrodisiac em sete personagens resolve as 28 relações de uma vez. Faça isso num save cópia, nunca no original.</p></div>
      </section>

      <section style="margin-top:34px"><details class="fold lab" open><summary>🔬 Laboratório <span class="tease">Do encerramento à coleção: maximizar e depois manipular relações</span></summary><div class="fold-in stack">${profSay('Primeiro a gente sobe tudo para ver um par feliz. Depois descobre que, para colecionar, precisa baixar de propósito. A meta mudou a resposta.')}${md(mdSection(D.endingsGuideMarkdown, 'Laboratório das Contingências'))}<a class="btn sm" href="#lab/LAB12">Módulo LAB12 →</a></div></details></section>
    </div>`;
    this.matrix(); this.cards(); planner($('#pl', el)); this.constel();
    const F = this.f;
    const on = (id, k) => $(id, el).addEventListener('input', e => { F[k] = e.target.value; if (k !== 'pair') F.pair = ''; this.cards(); this.matrix(); });
    on('#f-q', 'q'); on('#f-char', 'char'); on('#f-tipo', 'tipo'); on('#f-rota', 'rota'); on('#f-var', 'var'); on('#f-st', 'st');
    $('#f-x', el).addEventListener('click', () => { Object.keys(F).forEach(k => { F[k] = ''; }); $$('.filters input,.filters select', el).forEach(i => { i.value = ''; }); this.cards(); this.matrix(); });
    $('#mx', el).addEventListener('click', e => { const b = e.target.closest('[data-cell]'); if (!b || b.classList.contains('blk')) { if (b) toast(b.title); return; } F.pair = F.pair === b.dataset.cell ? '' : b.dataset.cell; this.lim = 999; this.cards(); this.matrix(); $('#ecs', el).scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'start' }); });
    const if16 = () => { const n = Store.count(END.map(e => e.id)); $('#if16', el).innerHTML = meter(Math.min(n, 16), 16, 'Intertwined Futures: mais de 15 (meta 16)'); };
    if16(); bus.on('check', () => { if16(); this.matrix(); if (F.st) this.cards(); });
  },
  matrix() {
    const F = this.f; let cells = 0, blk = 0, pairCells = 0;
    const html = `<table><thead><tr><th></th>${CHARS.map(c => `<th class="c" scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${CHARS.map((r, i) => `<tr><th class="r" scope="row">${esc(r)}</th>${CHARS.map((c, j) => {
      if (j > i) return '<td></td>';
      cells++;
      if (i === j) { const l = SOLO[r] || []; const g = Store.count(l.map(e => e.id)); return `<td><button type="button" class="diag${F.pair === 'solo:' + r ? ' sel' : ''}" data-cell="solo:${r}" title="${esc(r)}: ${l.length} epílogo(s) individual(is)">${l.length}<i style="width:${l.length ? g / l.length * 100 : 0}%"></i></button></td>`; }
      if (isBlocked(r, c)) { blk++; return `<td><button type="button" class="blk" data-cell="x" title="${esc(r)} e ${esc(c)} não podem estar no mesmo grupo">×</button></td>`; }
      const k = pairKey(r, c), l = PAIRS[k] || []; if (l.length) pairCells++; const g = Store.count(l.map(e => e.id));
      return `<td><button type="button" class="v${l.length}${F.pair === k ? ' sel' : ''}" data-cell="${k}" title="${esc(k.replace('+', ' + '))}: ${l.length} epílogo(s)">${l.length}<i style="width:${l.length ? g / l.length * 100 : 0}%"></i></button></td>`;
    }).join('')}</tr>`).join('')}</tbody></table>`;
    $('#mx').innerHTML = html;
    const variants = END.filter(e => e.variante && e.variante !== '1' && e.tipo !== 'coletivo').length;
    const soloBase = Object.keys(SOLO).length;
    $('#mxc').textContent = `${soloBase} individuais, ${pairCells} duplas, ${variants} variantes e o Gather Up. As ${blk} casas riscadas são duplas que nunca dividem o mesmo grupo.`;
  },
  cards() {
    const F = this.f, q = norm(F.q);
    const list = END.filter(e => {
      if (F.pair) { if (F.pair.startsWith('solo:')) { if (!(e.personagem_a === F.pair.slice(5) && !e.personagem_b && e.tipo !== 'coletivo')) return false; } else if (e.tipo !== 'dupla' || pairKey(e.personagem_a, e.personagem_b) !== F.pair) return false; }
      if (F.char && e.personagem_a !== F.char && e.personagem_b !== F.char) return false;
      if (F.tipo && e.tipo !== F.tipo) return false;
      if (F.rota && (F.rota === '-' ? e.rota : e.rota !== F.rota)) return false;
      if (F.var && (F.var === 'v' ? !e.variante : !!e.variante)) return false;
      if (F.st && (F.st === 'got') !== Store.has(e.id)) return false;
      if (q && !norm([e.nome, e.condicao, e.tipo, e.rota, e.id].join(' ')).includes(q)) return false;
      return true;
    });
    $('#f-n').textContent = `${list.length} de ${END.length} epílogos${F.pair ? ' · filtro da matriz: ' + F.pair.replace('solo:', '').replace('+', ' + ') : ''}`;
    const shown = list.slice(0, this.lim);
    $('#ecs').innerHTML = shown.map(e => `<label class="ec${Store.has(e.id) ? ' got' : ''}" data-li="${e.id}"><input type="checkbox" data-ck="${e.id}" ${Store.has(e.id) ? 'checked' : ''} aria-label="Marcar ${esc(e.nome)}">
      <div class="top"><span class="avs">${e.personagem_a ? av(e.personagem_a) : ''}${e.personagem_b ? av(e.personagem_b) : ''}${e.tipo === 'coletivo' ? '<span class="av" style="background:linear-gradient(135deg,#ffd166,#ff5ca8)">8</span>' : ''}</span><b>${esc(e.nome)}</b></div>
      <span class="cond">${esc(COND[e.condicao] || e.condicao)}</span>
      <span class="meta"><span>${esc(e.tipo)}</span>${e.rota ? `<span>rota ${esc(e.rota)}</span>` : ''}${e.variante ? `<span>variante ${esc(e.variante)}</span>` : ''}</span></label>`).join('') + (list.length > shown.length ? `<button class="btn ghost" type="button" id="ec-more" style="grid-column:1/-1">Mostrar todos os ${list.length}</button>` : '') || '<p class="muted">Nenhum epílogo com estes filtros.</p>';
    const mb = $('#ec-more'); if (mb) mb.onclick = () => { this.lim = 999; this.cards(); };
  },
  constel() {
    const host = $('#cs');
    const PRESET = { B: [['Claude', 'Precis'], ['Rena', 'Celine'], ['Ashton', 'Leon'], ['Noel', 'Welch']], C: [['Claude', 'Rena'], ['Celine', 'Ashton'], ['Precis', 'Welch'], ['Leon', 'Noel']] };
    const draw = () => {
      const mem = CHARS.filter(c => PLAN.members.has(c));
      const n = mem.length, cx = 210, cy = 190, R = 140;
      const P = Object.fromEntries(mem.map((c, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return [c, [cx + Math.cos(a) * R, cy + Math.sin(a) * R]]; }));
      const col = v => v >= 40 ? '#ff5ca8' : v >= 28 ? '#ffd166' : v >= 16 ? '#5fe3ff' : 'rgba(138,176,255,.25)';
      const edges = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push([mem[i], mem[j]]);
      const pr = predict();
      const sv = PLAN.selV, se = PLAN.selE;
      const val = se ? (PLAN.vals[se] || 0) : 0;
      host.innerHTML = `<div class="constel"><svg viewBox="0 0 420 380" role="img" aria-label="Relações do grupo">
        ${edges.map(([a, b]) => { const k = pairKey(a, b), v = PLAN.vals[k] || 0; return `<line class="edge${se === k ? ' sel' : ''}" data-e="${k}" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${col(v)}" stroke-width="${2 + v / 10}" tabindex="0"><title>${a} + ${b}: ${v}</title></line>`; }).join('')}
        ${pr.pairs.map(p => `<line x1="${P[p.a][0]}" y1="${P[p.a][1]}" x2="${P[p.b][0]}" y2="${P[p.b][1]}" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 4" pointer-events="none"/>`).join('')}
        ${mem.map(c => `<g class="vtx${sv === c ? ' sel' : ''}" data-v="${c}" tabindex="0" role="button" aria-label="${c}"><circle class="c" cx="${P[c][0]}" cy="${P[c][1]}" r="19" fill="${CHAR_COLORS[c]}" stroke="#050816" stroke-width="2"/><text x="${P[c][0]}" y="${P[c][1] + 4}" text-anchor="middle">${c.slice(0, 2)}</text><text class="lab" x="${P[c][0]}" y="${P[c][1] + (P[c][1] > cy ? 36 : -26)}" text-anchor="middle">${c}</text></g>`).join('')}
        ${n < 2 ? '<text x="210" y="190" text-anchor="middle" fill="#b0bddf">Monte um grupo no planejador</text>' : ''}</svg></div>
        <div class="legend small" style="justify-content:center"><span><i style="width:18px;height:3px;background:rgba(138,176,255,.4);display:inline-block"></i>&lt;16</span><span><i style="width:18px;height:3px;background:#5fe3ff;display:inline-block"></i>16–27</span><span><i style="width:18px;height:4px;background:#ffd166;display:inline-block"></i>28–39</span><span><i style="width:18px;height:5px;background:#ff5ca8;display:inline-block"></i>40</span></div>
        <div class="stack" style="margin-top:10px">
          <div class="row"><span class="small muted">Predefinições:</span><button class="chip" type="button" data-cp="0">Todas 0</button><button class="chip" type="button" data-cp="16">Todas 16</button><button class="chip" type="button" data-cp="28">Todas 28</button><button class="chip" type="button" data-cp="B" title="Configuração B do roteiro de 16 finais">Roteiro B</button><button class="chip" type="button" data-cp="C" title="Configuração C do roteiro de 16 finais">Roteiro C</button></div>
          ${sv ? `<div class="row"><b>${sv}</b><button class="btn sm" type="button" data-ci="16">Potion of Trust → 16</button><button class="btn sm pink" type="button" data-ci="28">Aphrodisiac → 28</button></div>` : ''}
          ${se ? `<div class="ctrl"><label for="cs-r">${se.replace('+', ' + ')} <output>${val}</output></label><input type="range" id="cs-r" min="0" max="40" value="${val}" data-cr></div><div class="row"><button class="btn sm ghost" type="button" data-cb="16">Livro Lv5 → 16</button><button class="btn sm ghost" type="button" data-cb="28">Livro Lv10 → 28</button><button class="btn sm ghost" type="button" data-cb="40">PAs e lutas → 40</button></div>` : ''}
          ${!sv && !se && n >= 2 ? '<p class="small muted" style="margin:0">Toque num personagem (poções) ou numa linha (livros e ajuste fino).</p>' : ''}
          <h4 style="margin:6px 0 0">Quem termina com quem</h4>
          <div class="pred">${pr.gather ? `<div class="gu">${av('Claude')}<b>${GATHER.id} · Gather Up</b><span class="small muted">todas as relações em 28 ou mais</span></div>` : [...pr.pairs.map(p => `<div>${av(p.a)}${av(p.b)}<span><b>${p.e ? esc(p.e.nome) : esc(p.a + ' + ' + p.b)}</b><span class="small muted"> · ${p.v} · ${p.e ? p.e.id : ''}</span></span>${p.e && !Store.has(p.e.id) ? '<span class="chip pend" style="margin-left:auto">novo na sua lista</span>' : ''}</div>`), ...pr.solo.map(s => `<div>${av(s.c)}<span><b>${s.e ? esc(s.e.nome) : esc(s.c)}</b><span class="small muted"> · individual · ${s.e ? s.e.id : ''}</span></span>${s.e && !Store.has(s.e.id) ? '<span class="chip pend" style="margin-left:auto">novo na sua lista</span>' : ''}</div>`)].join('') || '<p class="muted small">—</p>'}</div>
        </div>`;
    };
    host.addEventListener('click', e => {
      const v = e.target.closest('[data-v]'); if (v) { PLAN.selV = PLAN.selV === v.dataset.v ? null : v.dataset.v; PLAN.selE = null; draw(); return; }
      const ed = e.target.closest('[data-e]'); if (ed) { PLAN.selE = PLAN.selE === ed.dataset.e ? null : ed.dataset.e; PLAN.selV = null; draw(); return; }
      const mem = CHARS.filter(c => PLAN.members.has(c));
      const p = e.target.closest('[data-cp]'); if (p) { const k = p.dataset.cp; mem.forEach((a, i) => mem.slice(i + 1).forEach(b => { PLAN.vals[pairKey(a, b)] = /^\d+$/.test(k) ? +k : 16; })); if (PRESET[k]) PRESET[k].forEach(([a, b]) => { if (PLAN.members.has(a) && PLAN.members.has(b)) PLAN.vals[pairKey(a, b)] = 28; }); draw(); return; }
      const ci = e.target.closest('[data-ci]'); if (ci && PLAN.selV) { mem.filter(c => c !== PLAN.selV).forEach(c => { PLAN.vals[pairKey(PLAN.selV, c)] = +ci.dataset.ci; }); draw(); return; }
      const cb = e.target.closest('[data-cb]'); if (cb && PLAN.selE) { PLAN.vals[PLAN.selE] = +cb.dataset.cb; draw(); }
    });
    host.addEventListener('input', e => {
      if (e.target.dataset.cr === undefined || !PLAN.selE) return;
      const v = +e.target.value; PLAN.vals[PLAN.selE] = v;
      const o = e.target.parentElement.querySelector('output'); if (o) o.textContent = v;
      const ln = $(`line[data-e="${CSS.escape(PLAN.selE)}"]`, host); if (ln) { ln.setAttribute('stroke-width', 2 + v / 10); }
    });
    host.addEventListener('change', e => { if (e.target.dataset.cr !== undefined) { draw(); const r = $('#cs-r', host); if (r) r.focus(); } });
    host.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-v],[data-e]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    bus.on('plan', () => { PLAN.selV = PLAN.selE = null; draw(); });
    bus.on('check', draw);
    draw();
  }
};

/* ================= COLEÇÃO, CONQUISTAS E CONTEÚDO OPCIONAL ================= */
const ART = D.officialArt;
/* Uma arte oficial só vira <img> se o arquivo local existir no manifesto e a publicação estiver liberada.
   Com localPath = null nada é requisitado: o cartão mostra um emblema autoral e o link oficial. */
const artOk = a => !!(a && a.localPath && (ART.publishDefault === true || a.publish === true));
const glyph = (name, color) => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="gg-${esc(name)}"><stop offset="0" stop-color="${color}" stop-opacity=".55"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#gg-${esc(name)})"/><ellipse cx="50" cy="50" rx="44" ry="15" fill="none" stroke="${color}" stroke-opacity=".6" transform="rotate(-24 50 50)"/><path d="M50 22l5 18 18 5-18 5-5 18-5-18-18-5 18-5z" fill="${color}"/><text x="50" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#eaf0ff" font-family="Archivo">${esc(name.slice(0, 2).toUpperCase())}</text></svg>`;

VIEWS.colecao = {
  render(el) {
    const missAll = Object.entries(CFG).filter(([, c]) => c.miss).map(([id, c]) => ({ id, list: c.miss }));
    const PG = [
      ['Clear Save e coleção', 'Guarde o Clear Save num slot próprio e jogue as revanches num save cópia. A coleção dos 99 finais é consultada pelo Database.'],
      ['VR Expel e Maze of Tribulations', 'Pelo Clear Save, procure o acesso na arena de Fun City. O Maze of Tribulations tem 13 andares.'],
      ['Gabriel Celeste e Iseria Queen', 'Os chefes secretos do fim do jogo. Iseria Queen exige a Devil’s Aria, com Music no nível 10.'],
      ['Gabriel sem limitador', 'Pede a Private Action de Philia em Kurik e outra em Centropolis, depois dos créditos.'],
      ['Arena, Cooking Master, pesca e Bunny Race', 'Desafios que contam para conquistas. Não confunda as Challenge Missions do jogo com as conquistas oficiais.'],
      ['Nova campanha com Rena', 'A rota de Rena traz Dias, Bowman, Opera, Ernest e Chisato, que ficaram fora da campanha de Claude.']
    ];
    el.innerHTML = `<div class="wrap">
      <div class="sec-head"><div class="kicker">05 // Coleção e conquistas</div><h2>Para quem quer ir além dos créditos</h2>
      <p class="lede">Conquistas, o que não dá para perder ao longo da campanha, os passatempos do caminho e o que fazer depois do Clear Save.</p></div>

      <section class="grid g2">
        <div class="panel holo"><h3>Conquistas</h3>
          <ul class="clean">
            <li>São necessárias duas campanhas, uma com Claude e outra com Rena, para ver todo o elenco.</li>
            <li>Recrutamentos que se excluem: Ashton fecha Opera e Ernest; Precis fecha Bowman; Leon é da rota de Claude e Dias, da de Rena. O grupo tem no máximo oito.</li>
            <li>Intertwined Futures pede mais de 15 finais diferentes. <a href="#finais">Planeje nos 99 finais →</a></li>
            <li>A Private Action de Philia em Kurik abre a luta contra ${spoilNames('Gabriel')} sem limitador.</li>
            <li>Os Unique Spots #8 (Kurik) e #30 (laboratório de Armlock) somem se você passar direto.</li>
            <li>Pegar 100% dos baús não é exigido por nenhuma conquista.</li>
          </ul>
          <p class="small muted">A lista oficial está na ${ext(SRC.S06.urls[0], 'página de conquistas da Steam')}.</p>
        </div>
        <aside class="miss"><h3 style="color:var(--orange);margin-bottom:10px">Não perca</h3>
          <ul>${missAll.map(m => m.list.map(t => `<li><a href="#detonado/${m.id}"><b>${m.id}</b></a> ${spoilNames(esc(t))}</li>`).join('')).join('')}</ul>
        </aside>
      </section>

      <section style="margin-top:30px"><h3>Pelo caminho</h3>
        <div class="grid g3">
          <div class="panel"><h3>Pesca</h3><div class="shots" style="grid-template-columns:1fr 1fr">${shot('SO2R-IMG-009', { nocap: true })}${shot('SO2R-IMG-010', { nocap: true })}</div><p class="small" style="margin-top:10px">Cada espécie nova conta para o Reel. Com 15 espécies, você ganha a Masterwork Rod, que pega os peixes raros. Simples e viciante.</p></div>
          <div class="panel"><h3>Fun City</h3><p class="small">No Cooking Master, use sempre o mesmo cozinheiro, com Cooking alto e Taste, cozinhe em lotes de 10, controle a pressão e vença Puffy e Yarma. Na Bunny Race, acerte cinco apostas. A arena guarda desafios para depois dos créditos.</p></div>
          <div class="panel"><h3>Private Actions</h3><p class="small">Cenas curtas nas cidades em que suas respostas mudam as afinidades. Elas somam aos poucos e aparecem no fim, nos epílogos.</p><a class="btn sm" href="#lab/LAB11">Ver no Laboratório</a></div>
        </div>
      </section>

      <section style="margin-top:30px"><h3>Depois dos créditos</h3>
        <div class="grid g3">${PG.map(p => `<div class="panel"><h3>${spoilNames(esc(p[0]))}</h3><p class="small muted" style="margin:0">${spoilNames(esc(p[1]))}</p></div>`).join('')}</div>
      </section>

      <section style="margin-top:30px"><h3>Galeria oficial dos personagens</h3>
        <p class="small muted">Personagens ilustrados por Yukihiro Kajimoto para o remake. As ilustrações estão no site oficial do jogo.</p>
        <div class="grid g4" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${ART.characters.map(c => { const first = c.name.split(' ')[0]; return `<div class="artcard"><div class="ph">${artOk(c) ? `<img src="${esc(c.localPath)}" alt="Arte oficial de ${esc(c.name)}" loading="lazy">` : glyph(first, CHAR_COLORS[first] || '#5fe3ff')}</div><b>${esc(c.name)}</b>${ext(c.sourcePage, 'Ver no site oficial ↗')}</div>`; }).join('')}</div>
      </section>
    </div>`;
  }
};

/* ================= FONTES E CRÉDITOS ================= */
VIEWS.fontes = {
  render(el) {
    const groups = [['F', 'Detonado: de Expel a Energy Nede'], ['W', 'Field of Wisdom'], ['C', 'Field of Courage'], ['S', 'Reta final, finais e conquistas']];
    const label = s => s.description.replace(/:\s*https?:\/\/\S+$/, '').replace(/\s*\((?:index\/snippet|snippet)\)/, '');
    el.innerHTML = `<div class="wrap">
      <div class="sec-head"><div class="kicker">06 // Fontes e créditos</div><h2>De onde vem este guia</h2>
      <p class="lede">O guia junta a campanha do professor, jogada até o fim em dezembro de 2026, com os detonados e mapas da comunidade listados abaixo. Os bastidores do método ficam no <a href="#lab">Laboratório</a>.</p></div>

      <section><div class="spread"><h3>Guias e mapas consultados</h3><div class="search" style="min-width:260px"><input type="search" id="src-q" placeholder="Filtrar fontes…" aria-label="Filtrar fontes"></div></div>
        ${groups.map(([p, t]) => `<details class="fold" ${p === 'S' ? 'open' : ''} style="margin-top:10px" data-sg="${p}"><summary>${t}</summary><div class="fold-in"><ul class="clean srclist">${D.sources.filter(s => s.id[0] === p).map(s => { const u = (s.urls || []).find(x => /^https?:/.test(x)); return `<li data-s="${esc(norm(s.description))}">${u ? ext(u, esc(label(s))) : esc(label(s))}</li>`; }).join('')}</ul></div></details>`).join('')}
      </section>

      <section style="margin-top:20px"><details class="fold" open><summary>Detonado de SLTE (ArrPeeGeeZ), base do guia expandido</summary><div class="fold-in"><ul class="clean srclist">${EXTRA_SRC.map(([t, u]) => `<li>${ext(u, esc(t))}</li>`).join('')}</ul><p class="small muted" style="margin:10px 0 0">Consultado em 13/12/2026 e reescrito em português. As partes que já estavam no corpus aparecem nos grupos acima.</p></div></details></section>

      <section style="margin-top:30px"><h3>Álbum da campanha</h3>
        <p class="small muted">Todas as capturas da jornada de Claude. Toque para ampliar.</p>
        <div class="shots">${D.images.map(i => shot(i.id)).join('')}</div>
      </section>

      <section style="margin-top:30px" class="panel"><h3>Créditos</h3><p class="small">${esc(ART.copyright)}. Star Ocean: The Second Story R é marca da Square Enix. Personagens ilustrados por Yukihiro Kajimoto. Detonados CRIACOM é uma série acadêmica independente do CRIACOM: CRIAtividade &amp; COMportamento, da Universidade Estadual de Londrina, sem afiliação com a Square Enix. Fontes tipográficas: Archivo e Atkinson Hyperlegible.</p></section>
    </div>`;
    $('#src-q', el).addEventListener('input', e => { const q = norm(e.target.value); $$('[data-s]', el).forEach(d => { d.hidden = !!q && !d.dataset.s.includes(q); }); if (q) $$('[data-sg]', el).forEach(d => { d.open = true; }); });
  }
};

/* ================= arranque e delegação global ================= */
function applySpoilers() {
  const on = !!Store.pref('spoilers');
  document.body.classList.toggle('spoilers-on', on);
  const b = $('#spoil-toggle'); b.setAttribute('aria-pressed', on); $('.lbl', b).textContent = on ? 'Spoilers visíveis' : 'Spoilers ocultos';
  $$('.shot[data-spoil="1"]').forEach(s => s.classList.toggle('spoil', !on));
}
$('#spoil-toggle').addEventListener('click', () => { Store.pref('spoilers', !Store.pref('spoilers')); applySpoilers(); toast(Store.pref('spoilers') ? 'Spoilers visíveis.' : 'Spoilers ocultos.'); });
document.addEventListener('change', e => { const i = e.target.closest('input[data-ck]'); if (i) Store.set(i.dataset.ck, i.checked); });
document.addEventListener('click', e => {
  const z = e.target.closest('[data-img]');
  if (z && !z.closest('.shot.spoil')) { const im = IMG[z.dataset.img]; if (im) { const lb = $('#lightbox'); $('#lb-img').src = im.arquivo; $('#lb-img').alt = im.legenda; $('#lb-cap').textContent = inLab() ? `${im.id} · ${im.etapa} · ${im.legenda}` : (CAP[im.id] || im.legenda); lb.showModal(); } return; }
  const rv = e.target.closest('[data-reveal]'); if (rv) { rv.closest('.shot').classList.remove('spoil'); return; }
  const sp = e.target.closest('.sptx'); if (sp) { sp.classList.add('rev'); return; }
  const a = e.target.closest('[data-act]'); if (a) { ({ export: exportProgress, import: importProgress, clear: clearProgress, copy: copyProgress })[a.dataset.act](a); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('sptx')) { e.preventDefault(); e.target.classList.add('rev'); } });
$('#lightbox').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
addEventListener('hashchange', route);
hud();
applySpoilers();
route();
})();
