/* Laboratório BGRE · Detonados CRIACOM · Vol. 01 PSG1
   "Entre na rede das contingências!"
   Arquitetura dirigida a dados: UI → assets/lab/current.json → releases/<id>/ (manifest, api, modulos).
   Nenhum total, capítulo revisado ou versão fica escrito no código: tudo é lido do release ativo.
   Fonte editável: ferramentas/lab_src/*.js (concatenados em assets/js/lab.js por ferramentas/montar_lab.py). */
(() => {
'use strict';
const BASE = 'assets/lab/';
const SCHEMA_MAJOR = '1';
let C = null;                                   // contexto do site (idioma, helpers, rota)
const S = {
  pronto: null, curId: null, relId: null, releases: [], base: '',
  man: null, met: null, cont: [], eps: [], byId: new Map(), ref: [], porPos: [], edges: [], out: new Map(), inn: new Map(),
  cache: new Map(), cap: null, capEscolhido: false, sub: null, feito: {}, ctrl: null, erro: null
};
const LAB = {};
const en = () => !!C && C.lang === 'en';
const T = (pt, e) => en() ? e : pt;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const num = (n, d = 0) => (n == null || n === '' || Number.isNaN(Number(n))) ? '—' : Number(n).toLocaleString(en() ? 'en-US' : 'pt-BR', {maximumFractionDigits: d, minimumFractionDigits: d});
const pct = (a, b, d = 1) => b ? num(100 * a / b, d) + '%' : '—';
const norm = s => String(s ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const nv = v => v === '' || v == null ? null : Number(v);   // conversão explícita: vazio continua nulo, nunca zero
const RE_ECP = /\bC\d\d-(?:[A-Z]+-)?\d{2,3}\b/g;
const pz = n => String(n).padStart(2, '0');

/* ---------- paleta e vocabulário (namespaces separados: histórico ≠ A–R–C) ---------- */
const COR = {A: '#6EA8FF', R: '#B48CFF', C: '#4FD8F0', H: '#F3B14A', pend: '#F3B14A'};
const KIND = {
  N:    {cor: '#FF6B8B', dash: [],          curto: {pt: 'necessidade', en: 'necessity'}, pt: 'N · necessidade local candidata', en: 'N · candidate local necessity'},
  F:    {cor: '#5FD38A', dash: [7, 4],      curto: {pt: 'facilitação', en: 'facilitation'}, pt: 'F · facilitação candidata', en: 'F · candidate facilitation'},
  U:    {cor: '#C9D6E0', dash: [2, 4],      curto: {pt: 'indeterminada', en: 'undetermined'}, pt: 'U · indeterminada', en: 'U · undetermined'},
  AUTO: {cor: '#F3C94A', dash: [9, 3, 2, 3], curto: {pt: 'automático', en: 'automatic'}, pt: 'AUTO · evento automático', en: 'AUTO · automatic event'},
  FORA: {cor: '#A99CFF', dash: [12, 5],     curto: {pt: 'outra', en: 'other'}, pt: 'FORA · outras relações', en: 'FORA · other relations'},
  ORD:  {cor: '#46698A', dash: [],          curto: {pt: 'ordem', en: 'order'}, pt: 'ORD · ordem editorial (não causal)', en: 'ORD · editorial order (not causal)'}
};
const KINDS = ['N', 'F', 'U', 'AUTO', 'FORA', 'ORD'];
const COD = {   // códigos históricos v0.25: propriedades candidatas, não frequências de reforçamento
  X: {cor: '#8FA4B4', pt: 'transição', en: 'transition', c: {pt: 'transição', en: 'transition'}},
  R: {cor: '#4FD8F0', pt: 'produção de estímulo/resultado', en: 'stimulus/result production'},
  G: {cor: '#5FD38A', pt: 'alteração de condição posterior', en: 'change in a later condition'},
  I: {cor: '#6EA8FF', pt: 'informação', en: 'information'},
  C: {cor: '#F3C94A', pt: 'consumo/troca', en: 'consumption/exchange'},
  V: {cor: '#B48CFF', pt: 'remoção/proteção', en: 'removal/protection'},
  B: {cor: '#FF9A5A', pt: 'bloqueio', en: 'block'},
  P: {cor: '#FF6B8B', pt: 'perda/dano', en: 'loss/damage'},
  E: {cor: '#E0458C', pt: 'suspensão', en: 'suspension'}
};
const CODS = ['X', 'R', 'G', 'I', 'C', 'V', 'B', 'P', 'E'];
const VOC = {   // vocabulário A–R–C (campos *_v11; o vocabulário vale até a leitura integral v0.27; definições no protocolo do release)
  A: {LOC: 'localização/acesso espacial', IF: 'informação disponível', INV: 'inventário', Q: 'estado de quest/flag', VER: 'estímulo verbal', EST: 'estado de atributos/recursos', TEM: 'condição temporal', ND: 'não determinado', NA: 'não se aplica'},
  R: {MOV: 'deslocamento', DIA: 'interação dialógica', OPC: 'escolha de opção', BAU: 'abrir baú', TRO: 'troca/compra', EQP: 'equipar', VER: 'resposta verbal/ouvinte', MAG: 'magia', SAL: 'salvar', CNS: 'consumir item', EXA: 'examinar', VEI: 'veículo', DES: 'desarmar', ENT: 'entrar', ITE: 'usar item', CON: 'Consult', COM: 'combate', REP: 'repetição', ND: 'não determinado', NA: 'não se aplica'},
  C: {AP: 'apresentação/disponibilização', RE: 'remoção', IN: 'informação', DE: 'débito', AL: 'alteração de estado', PR: 'prevenção', NP: 'não produção', TX: 'transição', ND: 'não determinado', NA: 'não se aplica'},
  // definições do protocolo v0.11 (mantidas na v0.27): D não é contagem de comandos; H é hipotética, não histórica
  res: {D: 'ação individualizada', S: 'sequência composta', U: 'unidade incerta', A: 'evento automático', T: 'evento temporal', H: 'ação hipotética ou alternativa'},
  dep: {D: 'associação descrita no corpus', A: 'automática', M: 'mista', U: 'incerta', H: 'hipótese não confirmada'}
};
const vocTxt = (ns, k) => (VOC[ns] && VOC[ns][k]) || k;

/* ---------- carregamento versionado ---------- */
async function getJSON(url, opts = {}){
  const r = await fetch(url, opts);
  if(!r.ok) throw new Error(`${r.status} · ${url}`);
  return r.json();
}
function carrega(path){   // caminho relativo ao release ativo; cache por release
  const url = S.base + path;
  if(!S.cache.has(url)) S.cache.set(url, getJSON(url).catch(e => { S.cache.delete(url); throw e; }));
  return S.cache.get(url);
}
const tab = (mod, nome) => carrega(`modulos/${mod}/${nome}.tsv.json`);
const catalogo = () => carrega('api/catalog.json').catch(() => []);
const temModulo = async mod => (await catalogo()).some(c => c.module === mod);
// Fonte da leitura A–R–C do release ativo: o módulo que traz a base integral (arc27 na r03, arc11 antes).
async function arcFonte(){
  const cat = await catalogo(), it = cat.filter(c => /\/ARC_integral_v\d+\.tsv$/.test(c.path)).sort((a, b) => b.module.localeCompare(a.module))[0];
  const mod = it ? it.module : 'arc11', v = (it && it.path.match(/_v(\d+)\.tsv$/) || [])[1];
  const doMod = cat.filter(c => c.module === mod).map(c => c.path);
  return {mod, versao: v ? '0.' + v : '0.11', protocolo: doMod.find(p => /Protocolo_recodificacao/.test(p) && /\.md$/.test(p)) || 'modulos/arc11/Protocolo_recodificacao_v11.md', arquivos: doMod};
}
const resumo = (mod, nome) => carrega(`modulos/${mod}/${nome}`);
async function texto(path){
  const url = S.base + path;
  if(!S.cache.has(url)) S.cache.set(url, fetch(url).then(r => { if(!r.ok) throw new Error(r.status + ' · ' + url); return r.text(); }));
  return S.cache.get(url);
}
async function inicia(){
  const q = C.rota.q;
  const cur = await getJSON(BASE + 'current.json', {cache: 'no-cache'});
  let idx;
  try { idx = await getJSON(BASE + 'releases.json', {cache: 'no-cache'}); } catch(e){ idx = {releases: [{release: cur.release, schema_version: cur.schema_version}]}; }
  S.curId = cur.release;
  S.releases = idx.releases && idx.releases.length ? idx.releases : [{release: cur.release}];
  const pedido = q.get('release');
  S.relId = pedido && S.releases.some(r => r.release === pedido) ? pedido : cur.release;
  S.base = BASE + 'releases/' + S.relId + '/';
  S.cache = new Map(); S.feito = {};
  const [man, met, eps, edges, cont] = await Promise.all([carrega('manifest.json'), carrega('api/metrics.json'), carrega('api/episodes.json'), carrega('api/edges.json'), carrega('conteudo.json').catch(() => [])]);
  if(String(man.schema_version || '').split('.')[0] !== SCHEMA_MAJOR) throw new Error(T(`Esquema ${man.schema_version} incompatível com esta interface (esperado ${SCHEMA_MAJOR}.x). É preciso um adaptador.`, `Schema ${man.schema_version} is not compatible with this interface (expected ${SCHEMA_MAJOR}.x). An adapter is required.`));
  S.man = man; S.met = met; S.eps = eps; S.edges = edges; S.cont = Array.isArray(cont) ? cont : [];
  S.byId = new Map(eps.map(e => [e.id, e]));
  S.ref = eps.filter(e => e.active && e.layer === 'ref' && e.position != null).sort((a, b) => a.position - b.position);
  S.porPos = []; S.ref.forEach(e => { S.porPos[e.position] = e; });
  S.out = new Map(); S.inn = new Map();
  for(const e of edges){
    if(!S.out.has(e.source)) S.out.set(e.source, []); S.out.get(e.source).push(e);
    if(!S.inn.has(e.target)) S.inn.set(e.target, []); S.inn.get(e.target).push(e);
  }
  S.capMax = Math.max(...eps.map(e => e.chapter));
  const ate = Number(q.get('ate'));
  if(ate >= 1 && ate <= S.capMax){ S.cap = ate; S.capEscolhido = true; }
  else if(S.cap == null) S.cap = Math.max(1, S.capMax - 2);   // antes da escolha, os dois últimos capítulos ficam ocultos
}

/* ---------- links estáveis ---------- */
function lk(sub, arg, params){
  const p = new URLSearchParams(params || {});
  if(S.relId && S.relId !== S.curId) p.set('release', S.relId);
  if(S.capEscolhido && S.cap !== S.capMax) p.set('ate', S.cap);
  const qs = p.toString();
  return `#laboratorio/${sub}${arg ? '/' + encodeURIComponent(arg) : ''}${qs ? '?' + qs : ''}`;
}
function trocaURL(sub, arg, params){   // atualiza o endereço sem disparar o roteador (filtros persistem na URL)
  history.replaceState(null, '', location.pathname + location.search + lk(sub, arg, params));
}
const ecpHref = id => lk('episodio', id);
function ecp(id, comTexto){
  const e = S.byId.get(id);
  if(!e) return `<span class="lab-id lab-id-x" title="${T('ID não encontrado neste release', 'ID not found in this release')}">${esc(id)}</span>`;
  return `<a class="lab-id lab-l${e.layer}${e.active ? '' : ' lab-inativo'}" href="${ecpHref(id)}" data-ecp="${esc(id)}">${esc(id)}</a>${comTexto ? ' <span class="lab-ctx">' + oculta(e, e.context) + '</span>' : ''}`;
}
const linkaIDs = s => esc(s).replace(RE_ECP, m => S.byId.has(m) ? ecp(m) : m);

/* ---------- spoilers ---------- */
function oculta(e, txt){
  if(!e || e.chapter <= S.cap) return esc(txt);
  return `<span class="lab-spo" title="${T('Conteúdo do capítulo ' + e.chapter + ' oculto pelo aviso de spoilers', 'Chapter ' + e.chapter + ' content hidden by the spoiler setting')}">${T('oculto · cap. ', 'hidden · ch. ')}${pz(e.chapter)}</span>`;
}
const ocultaCap = (ch, txt) => (ch && ch > S.cap) ? `<span class="lab-spo">${T('oculto · cap. ', 'hidden · ch. ')}${pz(ch)}</span>` : esc(txt);

/* ---------- componentes ---------- */
const capNome = n => { try { const c = C.CAP(n); return c ? C.L(c.title) : ''; } catch(e){ return ''; } };
const capTag = n => n == null ? '' : (en() ? 'Ch. ' : 'Cap. ') + n;
function kpi(valor, rotulo, sub, cls = ''){
  return `<div class="lab-kpi ${cls}"><span class="lab-kpi-r">${rotulo}</span><b class="lab-kpi-n">${valor}</b>${sub ? `<span class="lab-kpi-s">${sub}</span>` : ''}</div>`;
}
function cab(titulo, lead, kicker, guiaItens){
  return `<header class="lab-cab">${kicker ? `<p class="lab-kicker">${kicker}</p>` : ''}<h2>${titulo}</h2>${lead ? `<p class="lab-lead">${lead}</p>` : ''}${guiaItens ? guia(guiaItens) : ''}<p class="lab-glos-bt"><button type="button" class="lab-bt sm" data-glos-abre>📖 ${T('Glossário: o que quer dizer cada sigla', 'Glossary: what each acronym means')}</button></p>${en() ? `<p class="lab-nota-en">Scientific texts, codes and data labels are in Portuguese in this release.</p>` : ''}</header>`;
}
function estatuto(tipo){   // observação documental · hipótese · simulação · pendente: nunca misturados
  const M = {doc: [T('dado documental', 'documentary data'), 'doc'], hip: [T('hipótese candidata', 'candidate hypothesis'), 'hip'], sim: [T('simulação didática · parâmetros hipotéticos', 'teaching simulation · hypothetical parameters'), 'sim'], pend: [T('pendente', 'pending'), 'pend'], fig: [T('figura original do release', 'original release figure'), 'fig']};
  const m = M[tipo]; return `<span class="lab-est lab-est-${m[1]}">${m[0]}</span>`;
}
function fontes(paths){
  return `<span class="lab-fontes">${T('Fonte', 'Source')}: ${paths.map(p => `<a href="${S.base + p}" target="_blank" rel="noopener">${esc(p.replace(/^modulos\//, ''))}</a>`).join(' · ')} · release ${esc(S.relId)}</span>`;
}
// Ficha que acompanha todo gráfico: N/denominador, recorte, versão, fonte e limites
function sobre({n, recorte, fonte, limite, tabelaHTML}){
  return `<details class="lab-sobre"><summary>${T('Dados, denominador e limites', 'Data, denominator and limits')}</summary>
    <dl>${n != null ? `<dt>N</dt><dd>${n}</dd>` : ''}${recorte ? `<dt>${T('Recorte', 'Scope')}</dt><dd>${recorte}</dd>` : ''}
    <dt>${T('Versão', 'Version')}</dt><dd>release ${esc(S.relId)} · ${esc(fontesVersao())}</dd>
    ${fonte ? `<dt>${T('Fonte', 'Source')}</dt><dd>${fontes([].concat(fonte))}</dd>` : ''}
    ${limite ? `<dt>${T('Limites', 'Limits')}</dt><dd>${limite}</dd>` : ''}</dl>
    ${tabelaHTML ? `<div class="lab-sobre-tab">${tabelaHTML}</div>` : ''}</details>`;
}
const fontesVersao = () => { const v = S.man && S.man.source_versions || {}; return Object.entries(v).map(([k, x]) => `${k} ${x}`).join(' · '); };
function tabela(rows, cols, {lim = 200, cls = '', vazio} = {}){
  if(!rows.length) return `<p class="lab-vazio">${vazio || T('Nenhum registro neste recorte.', 'No records in this selection.')}</p>`;
  const cel = (r, c) => {
    if(c.f) return c.f(r);
    const v = r[c.k];
    if(v == null || v === '') return '<span class="lab-nulo">—</span>';
    const sv = String(v);
    if(/^-?\d+\.\d{4,}$/.test(sv)) return num(Number(sv), 3);
    return sv.length < 60 && /^C\d\d-/.test(sv) && sv.split(/[;,]\s*/).every(x => S.byId.has(x)) ? sv.split(/[;,]\s*/).map(x => ecp(x)).join(' ') : linkaIDs(sv);
  };
  return `<div class="lab-tabw ${cls}"><table class="lab-tab"><thead><tr>${cols.map(c => `<th scope="col">${esc(c.t || c.k)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, lim).map(r => `<tr>${cols.map(c => `<td>${cel(r, c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${rows.length > lim ? `<p class="lab-mais">${T(`Mostrando ${lim} de ${rows.length}. A tabela completa está em Dados abertos.`, `Showing ${lim} of ${rows.length}. The full table is in Open data.`)}</p>` : ''}</div>`;
}
const colsDe = (rows, so) => (so || Object.keys(rows[0] || {})).map(k => ({k}));
function baixa(nome, conteudo, tipo){
  const b = new Blob([conteudo], {type: tipo + ';charset=utf-8'}), a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = nome; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
}
function exporta(rows, nome, formato, meta){
  if(!rows.length) return;
  const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
  const val = v => v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  if(formato === 'json') return baixa(nome + '.json', JSON.stringify({release: S.relId, schema_version: S.man.schema_version, filtro: meta || '', gerado_por: 'Laboratório BGRE · Detonados CRIACOM', registros: rows.length, dados: rows}, null, 1), 'application/json');
  const sep = formato === 'tsv' ? '\t' : ',';
  const q = v => { const s = val(v); return formato === 'tsv' ? s.replace(/[\t\n\r]+/g, ' ') : (/[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s); };
  baixa(`${nome}.${formato}`, '﻿' + [cols.join(sep), ...rows.map(r => cols.map(c => q(r[c])).join(sep))].join('\r\n'), formato === 'tsv' ? 'text/tab-separated-values' : 'text/csv');
}
const botoesExporta = (alvo) => `<span class="lab-exp" data-exp="${alvo}">${T('Exportar', 'Export')}: <button type="button" data-fmt="csv">CSV</button><button type="button" data-fmt="tsv">TSV</button><button type="button" data-fmt="json">JSON</button></span>`;

/* mini-markdown para protocolos e LEIA_ME (cabeçalhos, listas, tabelas, ênfase, código) */
function md(src){
  const linhas = String(src).replace(/\r/g, '').split('\n'); let h = '', lista = null, tabelaL = [];
  const inl = s => linkaIDs(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const fechaLista = () => { if(lista){ h += `</${lista}>`; lista = null; } };
  const fechaTab = () => { if(tabelaL.length){ const rs = tabelaL.filter(l => !/^\|?\s*:?-{2,}/.test(l)).map(l => l.replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
    h += `<div class="lab-tabw"><table class="lab-tab"><thead><tr>${rs[0].map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${rs.slice(1).map(r => `<tr>${r.map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; tabelaL = []; } };
  for(const l of linhas){
    if(/^\s*\|/.test(l)){ fechaLista(); tabelaL.push(l.trim()); continue; } else fechaTab();
    let m;
    if((m = l.match(/^(#{1,4})\s+(.*)/))){ fechaLista(); const n = Math.min(6, m[1].length + 2); h += `<h${n}>${inl(m[2])}</h${n}>`; }
    else if((m = l.match(/^\s*[-*]\s+(.*)/))){ if(lista !== 'ul'){ fechaLista(); h += '<ul>'; lista = 'ul'; } h += `<li>${inl(m[1])}</li>`; }
    else if((m = l.match(/^\s*\d+[.)]\s+(.*)/))){ if(lista !== 'ol'){ fechaLista(); h += '<ol>'; lista = 'ol'; } h += `<li>${inl(m[1])}</li>`; }
    else if(!l.trim()){ fechaLista(); }
    else { fechaLista(); h += `<p>${inl(l)}</p>`; }
  }
  fechaLista(); fechaTab();
  return h;
}

/* ---------- SVG: eixos e gráficos de linhas reutilizáveis ---------- */
function grafLinhas({series, xMax, yMax, xMin = 0, w = 720, h = 300, xRot = '', yRot = '', faixas = [], marcasX = [], fmtY = v => num(v), id = ''}){
  const m = {l: 54, r: 14, t: 12, b: 34}, W = w - m.l - m.r, H = h - m.t - m.b;
  const X = x => m.l + (x - xMin) / ((xMax - xMin) || 1) * W, Y = y => m.t + H - (y / (yMax || 1)) * H;
  const ticksY = [0, .25, .5, .75, 1].map(f => f * yMax);
  let s = `<svg class="lab-svg" viewBox="0 0 ${w} ${h}" role="img" ${id ? `id="${id}"` : ''} preserveAspectRatio="xMidYMid meet">`;
  for(const f of faixas) s += `<rect x="${X(f.a)}" y="${m.t}" width="${Math.max(1, X(f.b) - X(f.a))}" height="${H}" fill="${f.cor || 'rgba(79,216,240,.06)'}"/>${f.rot ? `<text x="${(X(f.a) + X(f.b)) / 2}" y="${m.t + 11}" class="lab-svg-cap" text-anchor="middle">${esc(f.rot)}</text>` : ''}`;
  for(const t of ticksY) s += `<line x1="${m.l}" x2="${m.l + W}" y1="${Y(t)}" y2="${Y(t)}" class="lab-svg-grade"/><text x="${m.l - 6}" y="${Y(t) + 4}" text-anchor="end" class="lab-svg-eixo">${fmtY(t)}</text>`;
  for(const mx of marcasX) s += `<line x1="${X(mx.x)}" x2="${X(mx.x)}" y1="${m.t}" y2="${m.t + H}" class="lab-svg-marca"/><text x="${X(mx.x) + 3}" y="${m.t + H + 14}" class="lab-svg-eixo">${esc(mx.rot)}</text>`;
  for(const se of series){
    // segmentos: lacunas (null) interrompem a linha em vez de virar zero
    let d = '', pen = false;
    for(const [x, y] of se.pts){ if(y == null){ pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`; pen = true; }
    s += `<path d="${d}" fill="none" stroke="${se.cor}" stroke-width="${se.larg || 2}" ${se.dash ? `stroke-dasharray="${se.dash}"` : ''} ${se.degrau ? 'shape-rendering="crispEdges"' : ''}><title>${esc(se.nome)}</title></path>`;
  }
  s += `<line x1="${m.l}" x2="${m.l + W}" y1="${m.t + H}" y2="${m.t + H}" class="lab-svg-base"/><text x="${m.l + W}" y="${h - 4}" text-anchor="end" class="lab-svg-eixo">${esc(xRot)}</text><text x="12" y="${m.t + 8}" class="lab-svg-eixo" transform="rotate(-90 12 ${m.t + 8})" text-anchor="end">${esc(yRot)}</text></svg>`;
  return s;
}
const legenda = itens => `<ul class="lab-leg">${itens.map(i => `<li><i style="--c:${i.cor}" class="${i.dash ? 'tracejado' : ''}"></i>${i.nome}</li>`).join('')}</ul>`;
// faixas de capítulo sobre o eixo ordinal da referência
function faixasCap(){
  const f = []; let ini = 1;
  for(let p = 1; p <= S.ref.length; p++){
    const ch = S.porPos[p].chapter, prox = S.porPos[p + 1];
    if(!prox || prox.chapter !== ch){ f.push({a: ini - .5, b: p + .5, ch, cor: ch % 2 ? 'rgba(79,216,240,.05)' : 'rgba(180,140,255,.05)', rot: String(ch)}); ini = p + 1; }
  }
  return f;
}


/* ======================================================= GLOSSÁRIO E LINGUAGEM SIMPLES
   Toda sigla que aparece na interface tem nome por extenso e explicação aqui.
   sig(chave) mostra o nome legível; expande(texto) traduz siglas de textos vindos dos dados. */
const GLOS = {
  episodio: {g: 'base', s: 'ECP', pt: ['Episódio (ECP)', 'Um trecho documentado da campanha em que algo acontece: uma conversa, um baú aberto, uma luta, uma viagem. Às vezes junta várias ações seguidas. A sigla ECP vem dos protocolos do projeto.'], en: ['Episode (ECP)', 'A documented stretch of the campaign in which something happens: a conversation, an opened chest, a fight, a trip. Sometimes it bundles several actions. ECP is the project’s internal acronym.']},
  referencia: {g: 'base', pt: ['Rota principal (rota de referência)', 'A sequência de episódios que leva do começo ao fim do jogo pelo caminho principal, na ordem do guia. Cada episódio dela tem uma posição (1º, 2º, 3º…).'], en: ['Main route (reference route)', 'The sequence of episodes that takes the game from start to end along the main path, in guide order. Each episode on it has a position (1st, 2nd, 3rd…).']},
  opcional: {g: 'base', pt: ['Episódio opcional', 'Algo que se pode fazer, mas que a rota principal não exige (uma loja, um baú fora do caminho, uma conversa extra).'], en: ['Optional episode', 'Something that can be done but the main route does not require (a shop, an off-path chest, an extra conversation).']},
  alternativo: {g: 'base', pt: ['Caminho alternativo', 'Uma outra forma de resolver a mesma situação, registrada fora da rota principal.'], en: ['Alternative path', 'Another way to solve the same situation, recorded outside the main route.']},
  posicao: {g: 'base', pt: ['Posição na rota', 'O número de ordem do episódio na rota de referência. Indica ordem, não tempo: dois episódios vizinhos podem estar a segundos ou a horas de distância.'], en: ['Route position', 'The episode’s order number on the reference route. It shows order, not time: two neighbouring episodes may be seconds or hours apart.']},
  arc: {g: 'analise', s: 'A–R–C', pt: ['Antecedente, resposta, consequente (A–R–C)', 'A tríplice contingência: o que estava presente antes (antecedente), o que o jogador faz (resposta) e o que muda no ambiente depois (consequente). É a unidade básica da Análise do Comportamento.'], en: ['Antecedent, response, consequent (A–R–C)', 'The three-term contingency: what was there before (antecedent), what the player does (response) and what changes in the environment afterwards (consequent). The basic unit of behaviour analysis.']},
  pendente: {g: 'analise', pt: ['Pendente', 'Episódio que ainda não passou pela leitura individual em antecedente, resposta e consequente. Ele não é vazio nem zero: só ainda não foi analisado. Por enquanto, aparece a descrição histórica.'], en: ['Pending', 'An episode not yet read individually as antecedent, response and consequent. It is not empty or zero: it simply has not been analysed yet. For now, its historical description is shown.']},
  codigos: {g: 'analise', pt: ['Tipos de mudança (codificação histórica)', 'Uma classificação anterior, mais grossa, que marca que tipo de mudança cada episódio produz: transição (X), produção de item ou resultado (R), mudança numa condição futura (G), informação (I), consumo ou troca (C), remoção ou proteção (V), bloqueio (B), perda ou dano (P), suspensão (E). Um episódio pode ter vários. Atenção: o R desta lista não é o R de “resposta”.'], en: ['Kinds of change (historical coding)', 'An earlier, coarser classification marking what kind of change each episode produces: transition (X), item or result production (R), change in a later condition (G), information (I), consumption or exchange (C), removal or protection (V), block (B), loss or damage (P), suspension (E). One episode can have several. Note: this R is not the R of “response”.']},
  N: {g: 'rel', s: 'N', pt: ['Necessidade local (N)', 'Uma relação em que o produto de um episódio parece ser condição para outro, numa forma específica de resolvê-lo. Ex.: sem o pote, não há como colher as Laerma Berries daquele jeito. É candidata: não foi testada.'], en: ['Local necessity (N)', 'A relation in which one episode’s product seems to be a condition for another, in one specific way of solving it. E.g.: without the pot, the Laerma Berries cannot be collected that way. Candidate only: not tested.']},
  F: {g: 'rel', s: 'F', pt: ['Facilitação (F)', 'Uma relação em que o produto de um episódio ajuda outro (orienta, protege, barateia), sem ser indispensável. Também candidata.'], en: ['Facilitation (F)', 'A relation in which one episode’s product helps another (guides, protects, makes it cheaper) without being indispensable. Also a candidate.']},
  U: {g: 'rel', s: 'U', pt: ['Relação indeterminada (U)', 'Há ligação documentada entre os dois episódios, mas não dá para dizer se é necessidade ou facilitação.'], en: ['Undetermined relation (U)', 'There is a documented link between the two episodes, but it cannot be said whether it is necessity or facilitation.']},
  AUTO: {g: 'rel', s: 'AUTO', pt: ['Evento automático (AUTO)', 'Algo que o jogo faz sozinho em seguida, sem nova ação do jogador.'], en: ['Automatic event (AUTO)', 'Something the game does on its own next, with no new player action.']},
  FORA: {g: 'rel', s: 'FORA', pt: ['Outras relações (FORA)', 'Ligações de contexto, alternativas ou ordem narrativa que não se encaixam nas classes anteriores.'], en: ['Other relations (FORA)', 'Context links, alternatives or narrative order that do not fit the classes above.']},
  ORD: {g: 'rel', s: 'ORD', pt: ['Ordem editorial (ORD)', 'Apenas indica que um episódio vem logo depois do outro na rota. Não significa que um cause o outro.'], en: ['Editorial order (ORD)', 'Only says one episode comes right after the other on the route. It does not mean one causes the other.']},
  recortes: {g: 'rel', pt: ['Recortes da rede (A a E)', 'Cinco maneiras de selecionar relações, da mais estrita à mais ampla: só recursos, habilitações e proteções (A); mais orientações (B); mais as candidatas e alternativas (C); todas exceto a ordem (D); tudo, inclusive a ordem (E). Estas letras não têm a ver com antecedente.'], en: ['Network cuts (A to E)', 'Five ways to select relations, from strictest to broadest: resources, enabling and protection only (A); plus guidance (B); plus candidate and alternative ones (C); everything except order (D); everything including order (E). These letters have nothing to do with antecedent.']},
  P14: {g: 'proj', s: 'P14', pt: ['Relações tipadas (P14)', 'O protocolo que classifica cada ligação entre episódios como necessidade, facilitação, indeterminada, automática ou outra.'], en: ['Typed relations (P14)', 'The protocol that classifies each link between episodes as necessity, facilitation, undetermined, automatic or other.']},
  P15: {g: 'proj', s: 'P15', pt: ['Cadeias de dependência (P15)', 'Sequências curtas em que o produto de um episódio entra no seguinte, que entra no próximo. Ex.: insistir na conversa → comprar o passe → atravessar o portão.'], en: ['Dependency chains (P15)', 'Short sequences in which one episode’s product feeds the next, which feeds the next. E.g.: keep talking → buy the pass → cross the gate.']},
  P16: {g: 'proj', s: 'P16', pt: ['Janelas de situação-problema (P16)', 'Trechos da campanha que começam com um impedimento (um portão fechado, um gás venenoso) e terminam quando ele é resolvido.'], en: ['Problem-situation windows (P16)', 'Stretches of the campaign that start with an obstacle (a closed gate, poison gas) and end when it is solved.']},
  P17: {g: 'proj', s: 'P17', pt: ['Árvore de oportunidades (P17)', 'Organiza as ações que o jogo oferece em 7 ramos e 31 classes (explorar, combater, comprar, informar-se…), para ver quando cada uma aparece pela primeira vez. Inspirada na árvore de comportamentos. Mostra oportunidades, não o que um jogador aprendeu.'], en: ['Opportunity tree (P17)', 'Organises the actions the game offers into 7 branches and 31 classes (explore, fight, buy, get information…), to see when each first appears. Inspired by the behaviour tree. It shows opportunities, not what a player learned.']},
  RA: {g: 'proj', s: 'RA', pt: ['RetroAchievements (RA)', 'Plataforma externa que adiciona conquistas ao jogo. É uma camada de regras extra, separada das regras do próprio jogo.'], en: ['RetroAchievements (RA)', 'An external platform that adds achievements to the game. An extra layer of rules, separate from the game’s own rules.']},
  BGRE: {g: 'proj', s: 'BGRE', pt: ['Engenharia reversa comportamental de jogos (BGRE)', 'Reconstruir, a partir de documentos, como um jogo organiza condições, ações e consequências. Não é um experimento com jogadores.'], en: ['Behavioural game reverse engineering (BGRE)', 'Rebuilding from documents how a game organises conditions, actions and consequences. Not an experiment with players.']},
  BGD: {g: 'proj', s: 'BGD', pt: ['Behavioral Game Design (BGD)', 'Game design lido pela Análise do Comportamento. As fichas BGD do site são perguntas de jogador respondidas com esse olhar.'], en: ['Behavioral Game Design (BGD)', 'Game design read through behaviour analysis. The site’s BGD cards are player questions answered that way.']},
  E14: {g: 'proj', s: 'E14', pt: ['Baú incerto E14', 'Um baú de 2.000 mesetas na coordenada E14 do 1º andar do Templo de Medusa que pode não aparecer nesta versão do jogo. Por isso alguns totais são mostrados com e sem ele.'], en: ['Uncertain chest E14', 'A 2,000-meseta chest at coordinate E14 on the 1st floor of Medusa’s Temple that may not appear in this version of the game. That is why some totals are shown with and without it.']},
  Consult: {g: 'proj', s: 'Consult', pt: ['Consult', 'Comando do jogo que faz o grupo conversar entre si. Pode dar uma pista ou mudar o estado do jogo.'], en: ['Consult', 'An in-game command that makes the party talk among themselves. It may give a clue or change the game state.']},
  release: {g: 'proj', pt: ['Release', 'Uma versão congelada dos dados. Cada rodada nova da pesquisa vira um release novo; os antigos continuam disponíveis.'], en: ['Release', 'A frozen version of the data. Each new research round becomes a new release; old ones stay available.']},
  reforco: {g: 'proc', pt: ['Reforçamento', 'Quando uma consequência aumenta a chance de a ação se repetir. Ganhar um item não é automaticamente reforço: isso depende do efeito sobre quem joga, que aqui não foi medido.'], en: ['Reinforcement', 'When a consequence makes an action more likely to happen again. Getting an item is not automatically reinforcement: that depends on its effect on the player, not measured here.']},
  rneg: {g: 'proc', pt: ['Reforçamento negativo, fuga e esquiva', 'Quando uma ação é mantida porque remove ou evita algo. Fuga encerra algo em curso; esquiva previne antes que aconteça (ex.: desarmar um baú antes de abri-lo).'], en: ['Negative reinforcement, escape and avoidance', 'When an action is maintained because it removes or prevents something. Escape ends something ongoing; avoidance prevents it beforehand (e.g. disarming a chest before opening it).']},
  punicao: {g: 'proc', pt: ['Punição e extinção', 'Punição: uma consequência que diminui a chance de a ação se repetir. Extinção: deixar de haver a consequência que mantinha uma ação. Perder vida ou gastar dinheiro não são, por si, punição.'], en: ['Punishment and extinction', 'Punishment: a consequence that makes an action less likely. Extinction: the consequence that maintained an action stops happening. Losing HP or spending money is not punishment in itself.']},
  SD: {g: 'proc', s: 'SD', pt: ['Estímulo discriminativo (SD e SΔ)', 'Um sinal na presença do qual uma ação tem consequência (SD) ou não tem (SΔ). Só se demonstra comparando o responder com e sem o sinal.'], en: ['Discriminative stimulus (SD and SΔ)', 'A signal in whose presence an action has a consequence (SD) or not (SΔ). Only shown by comparing responding with and without the signal.']},
  esquemas: {g: 'proc', s: 'FR · VR · RR · FI', pt: ['Esquemas de reforçamento', 'Regras sobre quando a consequência vem: a cada N respostas fixas (razão fixa, FR), em média a cada N (razão variável, VR), com chance fixa a cada resposta (razão aleatória, RR) ou na primeira resposta depois de um intervalo (intervalo fixo, FI).'], en: ['Schedules of reinforcement', 'Rules about when the consequence comes: every fixed N responses (fixed ratio, FR), every N on average (variable ratio, VR), with fixed chance per response (random ratio, RR) or on the first response after an interval (fixed interval, FI).']},
  verbal: {g: 'proc', pt: ['Controle verbal e por regras', 'Quando textos e falas afetam o que o jogador faz. Uma fala que descreve o que fazer é uma regra; mostrar que ela controla o comportamento exige observar jogadores.'], en: ['Verbal and rule-governed control', 'When texts and lines affect what the player does. A line describing what to do is a rule; showing that it controls behaviour requires observing players.']},
  hipotese: {g: 'est', pt: ['Hipótese candidata', 'Uma interpretação plausível a partir dos documentos, que ainda precisa de teste. Aparece com selo âmbar.'], en: ['Candidate hypothesis', 'A plausible interpretation from the documents that still needs testing. Shown with an amber tag.']},
  ritmo: {g: 'ritmo', pt: ['Ritmo de contingências', 'A organização das oportunidades de agir e dos resultados dessas ações ao longo do jogo: o que volta, o que varia, como se passa de uma coisa a outra e o que se liga a quê, em escalas especificadas. Não é velocidade, repetição nem frequência de recompensas. Definição de trabalho da rodada v0.43.'], en: ['Rhythm of contingencies', 'The organisation of opportunities to act and of the results of those actions across the game: what recurs, what varies, how one thing passes into another and what links to what, at specified scales. It is not speed, repetition or reward frequency. Working definition from round v0.43.']},
  arquitetura: {g: 'ritmo', pt: ['Arquitetura rítmica', 'Tudo o que o jogo torna possível, sob cada estado e requisito: caminhos, escolhas, dependências. É o que a documentação permite reconstruir.'], en: ['Rhythmic architecture', 'Everything the game makes possible, under each state and requirement: paths, choices, dependencies. It is what the documentation lets us reconstruct.']},
  trajetoria: {g: 'ritmo', pt: ['Trajetória rítmica', 'Um percurso particular pela arquitetura, real ou reconstruído, com um eixo declarado. No Laboratório, a rota do guia em 615 episódios, ordenados mas sem tempo medido.'], en: ['Rhythmic trajectory', 'One particular path through the architecture, real or reconstructed, with a declared axis. In the Lab, the guide’s route in 615 episodes, ordered but without measured time.']},
  ritmocomp: {g: 'ritmo', pt: ['Ritmo comportamental', 'Como o comportamento de quem joga e os eventos do jogo se distribuem de fato durante a partida. Só se mede observando pessoas jogando; o Laboratório ainda não tem esses dados.'], en: ['Behavioural rhythm', 'How the player’s behaviour and the game’s events are actually distributed during play. It can only be measured by observing people playing; the Lab does not yet have such data.']},
  textura: {g: 'ritmo', pt: ['Textura e transição', 'Como camadas de atividade se somam, saem, se trocam ou se agrupam, e como se passa de um trecho a outro. Termos de Costello (2018), cap. 9.'], en: ['Texture and transition', 'How layers of activity add up, drop out, swap or group, and how one stretch passes into another. Costello’s (2018) terms, ch. 9.']},
  costello: {g: 'ritmo', pt: ['Costello (2018)', 'Brigid M. Costello, Rhythm, Play and Interaction Design (Springer, 2018). Livro baseado em entrevistas com designers e na filosofia de Dewey; trata de ritmo, partituras de design e arquiteturas de ritmo. Não é um estudo experimental.'], en: ['Costello (2018)', 'Brigid M. Costello, Rhythm, Play and Interaction Design (Springer, 2018). A book based on interviews with designers and on Dewey’s philosophy; it deals with rhythm, design scores and architectures of rhythm. It is not an experimental study.']},
  bloco: {g: 'ritmo', pt: ['Bloco de atividade e subfase', 'Divisão da rota principal em atividades maiores (uma expedição, uma negociação, um recrutamento) e, dentro delas, em subfases. Feita à mão, com critério explícito de início e fim (P12b). É descrição analítica, não segmentação de comportamento observado.'], en: ['Activity block and sub-phase', 'A division of the main route into larger activities (an expedition, a negotiation, a recruitment) and, within them, sub-phases. Done by hand, with an explicit start and end criterion (P12b). It is an analytic description, not a segmentation of observed behaviour.']},
  envelope: {g: 'ritmo', pt: ['Envelope de referência', 'Faixa de valores obtida embaralhando a ordem dos episódios muitas vezes. Um resultado “passa do envelope” quando fica fora dessa faixa em todas as distâncias ao mesmo tempo. Ordens embaralhadas são contrafactuais estatísticos, não rotas jogáveis.'], en: ['Reference envelope', 'A band of values obtained by shuffling the order of episodes many times. A result “exceeds the envelope” when it falls outside this band at all distances at once. Shuffled orders are statistical counterfactuals, not playable routes.']},
  polirritmia: {g: 'ritmo', pt: ['Polirritmia', 'Aqui, no sentido estrito: dois sistemas de critérios sobrepostos na mesma campanha, os marcos do jogo e os critérios das conquistas externas (P12k). Não mede atividade de quem joga.'], en: ['Polyrhythm', 'Here, in a strict sense: two systems of criteria overlaid on the same campaign, the game’s milestones and the external achievement criteria (P12k). It does not measure the player’s activity.']},
  simulacao: {g: 'est', pt: ['Simulação didática', 'Um modelo com números inventados, só para ensinar a lógica. Nunca é dado do jogo. Aparece com selo rosa e listras.'], en: ['Teaching simulation', 'A model with made-up numbers, just to teach the logic. Never game data. Shown with a striped pink tag.']}
};
const GRUPOS_GLOS = [['base', {pt: 'O básico', en: 'The basics'}], ['analise', {pt: 'Como cada episódio é lido', en: 'How each episode is read'}], ['rel', {pt: 'Tipos de ligação entre episódios', en: 'Kinds of link between episodes'}], ['proc', {pt: 'Processos do comportamento', en: 'Behavioural processes'}], ['ritmo', {pt: 'Ritmo', en: 'Rhythm'}], ['proj', {pt: 'Módulos, siglas e fontes', en: 'Modules, acronyms and sources'}], ['est', {pt: 'Selos', en: 'Tags'}]];
const CODC = {X: ['transição', 'transition'], R: ['produção', 'production'], G: ['condição futura', 'later condition'], I: ['informação', 'information'], C: ['troca', 'exchange'], V: ['proteção', 'protection'], B: ['bloqueio', 'block'], P: ['perda', 'loss'], E: ['suspensão', 'suspension']};
const codNome = k => CODC[k] ? CODC[k][en() ? 1 : 0] : k;
// legenda das letras dos tipos de mudança (para matrizes e tabelas que só cabem a letra)
const legCod = ks => `<p class="lab-legcod"><b>${T('Letras:', 'Letters:')}</b> ${(ks || Object.keys(CODC)).map(k => `<span><b style="color:${(COD[k] || {}).cor || '#ccc'}">${k}</b> = ${esc(codNome(k))}</span>`).join(' ')} ${sig('codigos', 'ⓘ')}</p>`;
// glosa siglas dentro de HTML já montado (só no texto, nunca dentro de tags); cada sigla é explicada na primeira vez que aparece
const GLOSA = {
  ECP: ['episódio documentado (ECP)', 'documented episode (ECP)'], NPC: ['personagem controlado pelo jogo (NPC)', 'non-player character (NPC)'],
  SD: ['SD (estímulo discriminativo, sinal de que a ação terá consequência)', 'SD (discriminative stimulus, a signal that the action will pay off)'],
  'SΔ': ['SΔ (sinal de que a ação não terá consequência)', 'SΔ (a signal that the action will not pay off)'],
  HP: ['HP (pontos de vida)', 'HP (hit points)'], MP: ['MP (pontos de magia)', 'MP (magic points)'], XP: ['XP (pontos de experiência)', 'XP (experience points)'],
  RPG: ['RPG (jogo de interpretação de papéis)', 'RPG (role-playing game)'], BGRE: ['BGRE (engenharia reversa comportamental de jogos)', 'BGRE (behavioural game reverse engineering)'],
  ARC: ['ARC (o módulo que lê cada episódio em antecedente, resposta e consequente)', 'ARC (the module that reads each episode as antecedent, response and consequent)'],
  FR: ['FR (razão fixa)', 'FR (fixed ratio)'], VR: ['VR (razão variável)', 'VR (variable ratio)'], RR: ['RR (razão aleatória)', 'RR (random ratio)'], FI: ['FI (intervalo fixo)', 'FI (fixed interval)'], VI: ['VI (intervalo variável)', 'VI (variable interval)'],
  P14: ['P14 (ligações tipadas entre episódios)', 'P14 (typed links between episodes)'], P15: ['P15 (cadeias de dependência)', 'P15 (dependency chains)'], P16: ['P16 (situações-problema)', 'P16 (problem situations)'], P12: ['P12 (série de análises do ritmo)', 'P12 (rhythm analysis series)'], P17: ['P17 (árvore de oportunidades)', 'P17 (opportunity tree)'],
  E14: ['E14 (o baú incerto do Templo de Medusa)', 'E14 (the uncertain chest in Medusa’s Temple)'], RA: ['RA (RetroAchievements)', 'RA (RetroAchievements)']
};
function glosaHTML(html){
  const vistos = new Set(), re = /(^|[^\w\-])(ECP|NPC|SΔ|SD|HP|MP|XP|RPG|BGRE|ARC|FR|VR|RR|FI|VI|P12|P1[4-7]|E14|RA)(?![\w\-])/g;
  return String(html).split(/(<[^>]+>)/).map(pt => pt.startsWith('<') ? pt : pt.replace(/\bN local\b/g, T('necessidade local (N)', 'local necessity (N)')).replace(/\bF local\b/g, T('facilitação local (F)', 'local facilitation (F)')).replace(re, (m, a, s) => { if(vistos.has(s)) return m; vistos.add(s); return a + GLOSA[s][en() ? 1 : 0]; })).join('');
}
// nome legível de cada módulo do acervo (pasta modulos/<id>)
const MODN = {arc01: ['Antes, ação e depois 0.1 · revisão de linguagem', 'Before, action, after 0.1 · language review'], arc02: ['Antes, ação e depois 0.2 · operações do ambiente', 'Before, action, after 0.2 · environmental operations'], arc03: ['Antes, ação e depois 0.3 · antecedentes', 'Before, action, after 0.3 · antecedents'], arc04: ['Antes, ação e depois 0.4 · respostas', 'Before, action, after 0.4 · responses'], arc05: ['Antes, ação e depois 0.5 · reforçamento positivo', 'Before, action, after 0.5 · positive reinforcement'], arc06: ['Antes, ação e depois 0.6 · fuga e esquiva', 'Before, action, after 0.6 · escape and avoidance'], arc07: ['Antes, ação e depois 0.7 · punição, extinção e bloqueio', 'Before, action, after 0.7 · punishment, extinction, blocking'], arc08: ['Antes, ação e depois 0.8 · esquemas e sistemas', 'Before, action, after 0.8 · schedules and systems'], arc09: ['Antes, ação e depois 0.9 · controle verbal', 'Before, action, after 0.9 · verbal control'], arc10: ['Antes, ação e depois 0.10 · dependências', 'Before, action, after 0.10 · dependencies'], arc11: ['Antes, ação e depois 0.11 · capítulo 1 em detalhe', 'Before, action, after 0.11 · chapter 1 in detail'], bgre29: ['Versão 29 · ritmo da campanha', 'Version 29 · campaign rhythm'], bgre30: ['Versão 30 · conquistas', 'Version 30 · achievements'], bgre31: ['Versão 31 · atlas de figuras', 'Version 31 · figure atlas'], bgre32: ['Versão 32 · síntese', 'Version 32 · synthesis'], bgre43: ['Ritmo P12m.2c (v43) · leitura do livro de Costello', 'Rhythm P12m.2c (v43) · reading of Costello’s book'],
  arc27: ['Antes, ação e depois 0.27 · leitura integral (C01–C13)', 'Before, action, after 0.27 · full reading (C01–C13)'],
  p12a: ['Ritmo P12a (v28) · tamanho das unidades', 'Rhythm P12a (v28) · unit size'], p12b: ['Ritmo P12b (v29) · blocos de atividade', 'Rhythm P12b (v29) · activity blocks'],
  p12c: ['Ritmo P12c (v30) · recorrência em várias escalas', 'Rhythm P12c (v30) · multiscale recurrence'], p12d: ['Ritmo P12d (v31) · robustez à divisão', 'Rhythm P12d (v31) · robustness to segmentation'],
  p12e: ['Ritmo P12e (v32) · articulação entre blocos', 'Rhythm P12e (v32) · articulation between blocks'], p12f: ['Ritmo P12f (v33) · alcance da recorrência', 'Rhythm P12f (v33) · reach of recurrence'],
  p12g: ['Ritmo P12g (v34) · motivos e sintaxe', 'Rhythm P12g (v34) · motifs and syntax'], p12h: ['Ritmo P12h (v35) · dependências de longo alcance', 'Rhythm P12h (v35) · long-range dependencies'],
  p12i: ['Ritmo P12i (v36) · ritmo no espaço', 'Rhythm P12i (v36) · rhythm in space'], p12j: ['Ritmo P12j (v37) · preparação e resolução', 'Rhythm P12j (v37) · preparation and resolution'],
  p12k: ['Ritmo P12k (v38) · conquistas sobrepostas (polirritmia)', 'Rhythm P12k (v38) · overlaid achievements (polyrhythm)'], p12l: ['Ritmo P12l (v39) · rotas alternativas', 'Rhythm P12l (v39) · alternative routes'],
  p12m1: ['Ritmo P12m.1 (v40) · manual de mensuração', 'Rhythm P12m.1 (v40) · measurement manual'], p12m2b: ['Ritmo P12m.2b (v42) · registro temporal futuro', 'Rhythm P12m.2b (v42) · future timing record'], p17v01: ['Árvore de oportunidades 0.1', 'Opportunity tree 0.1'], p17v02: ['Árvore de oportunidades 0.2', 'Opportunity tree 0.2']};
const modNome = m => MODN[m] ? MODN[m][en() ? 1 : 0] : m;
const glo = k => (GLOS[k] ? (en() ? GLOS[k].en : GLOS[k].pt) : [k, '']);
// termo legível com explicação ao passar o mouse e link para o glossário
function sig(k, rotulo){ const [nome, d] = glo(k); return `<button type="button" class="lab-sig" data-gl="${k}" title="${esc(nome + ': ' + d)}">${rotulo || esc(nome)}</button>`; }
const camadaNome = l => ({ref: T('rota de referência', 'reference route'), opt: T('opcional', 'optional'), branch: T('caminho alternativo', 'alternative path')}[l] || l);
// siglas em textos vindos dos dados (matriz de alegações, justificativas): acrescenta o nome por extenso
function expande(txt){
  if(en()) return esc(txt).replace(/\bECPs?\b/g, 'episodes').replace(/\bPC-N\/F\b/g, 'necessity/facilitation relations').replace(/\bsem E14\b/g, 'without the uncertain E14 chest');
  return esc(txt)
    .replace(/\b(\d+)\s+ECPs?\b/g, '$1 episódios').replace(/\bECPs?\b/g, 'episódios')
    .replace(/\bPC-N\/F\b/g, 'relações de necessidade ou facilitação').replace(/\bPC-N\b/g, 'necessidades locais').replace(/\bPC-F\b/g, 'facilitações')
    .replace(/\bsem E14\b/g, 'sem o baú incerto E14').replace(/\bcom I\b/g, 'com informação').replace(/\bRA\b/g, 'RetroAchievements')
    .replace(/\bv(\d+)\b/g, 'versão $1').replace(/\bP16\b/g, 'janelas de situação-problema').replace(/\bP15\b/g, 'cadeias').replace(/\bP14\b/g, 'relações tipadas');
}
function abreGlossario(foco){
  let d = document.getElementById('lab-glos-dlg');
  if(!d){ d = document.createElement('dialog'); d.id = 'lab-glos-dlg'; d.className = 'lab-ga-dlg lab-glosdlg'; document.body.appendChild(d); }
  const it = (k, x) => { const [nome, def] = en() ? x.en : x.pt; return `<div class="lab-glos-it${k === foco ? ' foco' : ''}" id="gl-${k}"><dt>${esc(nome)}</dt><dd>${esc(def)}</dd></div>`; };
  d.innerHTML = `<div class="lab-ga-dlg-in"><button type="button" class="lab-bt sm lab-ga-x" data-glx>✕ ${T('fechar', 'close')}</button><h2 class="lab-rs-h2">${T('Glossário do laboratório', 'Lab glossary')}</h2><p class="lab-mini">${T('Cada sigla e termo técnico usado no laboratório, em linguagem simples.', 'Every acronym and technical term used in the lab, in plain language.')}</p>
    <input type="search" class="lab-in lab-glos-q" placeholder="${T('buscar termo', 'search term')}" aria-label="${T('buscar termo', 'search term')}">
    ${GRUPOS_GLOS.map(([g, nome]) => `<section data-glg><h3 class="lab-h4">${esc(C.L(nome))}</h3><dl>${Object.entries(GLOS).filter(([, x]) => x.g === g).map(([k, x]) => it(k, x)).join('')}</dl></section>`).join('')}</div>`;
  d.querySelector('[data-glx]').onclick = () => d.close();
  d.querySelector('.lab-glos-q').oninput = ev => { const q = norm(ev.target.value); $$('.lab-glos-it', d).forEach(x => { x.hidden = q && !norm(x.textContent).includes(q); }); };
  C.abrirDialog(d);
  if(foco){ const f = d.querySelector('#gl-' + foco); if(f) setTimeout(() => f.scrollIntoView({block: 'center'}), 40); }
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#laboratorio [data-gl], [data-glos-abre]'); if(!b) return; e.preventDefault(); abreGlossario(b.dataset.gl || null); });
// bloco "como usar" das estações: o que você vê, o que experimentar, o que não concluir
function guia(itens){
  return `<div class="lab-guia">${itens.map(([ico, tit, txt]) => `<div><b><span aria-hidden="true">${ico}</span> ${tit}</b><p>${txt}</p></div>`).join('')}</div>`;
}


/* ======================================================= casca: barra de estado, spoilers, roteamento das estações */
const V = {};         // estações: V[sub] = {render(el, arg, q), atualiza?(el, arg, q)}
const EXP = {};       // exportações registradas pelas estações: EXP[alvo](formato)
let TOK = 0;

function barraEstado(){
  const b = document.getElementById('lab-estado'); if(!b || !S.met) return;
  const m = S.met, rel = S.releases.find(r => r.release === S.relId) || {};
  const capOpts = Array.from({length: S.capMax}, (_, i) => i + 1).map(n => `<option value="${n}"${n === S.cap ? ' selected' : ''}>${n === S.capMax ? T('tudo (até o capítulo ', 'everything (up to chapter ') + n + ')' : T('até o capítulo ', 'up to chapter ') + n}</option>`).join('');
  let av = document.getElementById('lab-aviso');
  if(!av){ av = document.createElement('div'); av.id = 'lab-aviso'; b.after(av); }
  b.innerHTML = `<div class="lab-estado-in">
    <label class="lab-est-rel"><span>RELEASE</span><select data-lab="release" aria-label="${T('Versão dos dados', 'Data version')}">${S.releases.map(r => `<option value="${esc(r.release)}"${r.release === S.relId ? ' selected' : ''}>${esc(r.release)}${r.release === S.curId ? T(' · atual', ' · current') : ''}</option>`).join('')}</select></label>
    <span class="lab-est-it" title="${esc(fontesVersao())}"><b>${T('Episódios', 'Episodes')}</b> ${num(m.records)} ${T('registrados', 'recorded')} · ${num(m.reference)} ${T('na rota principal', 'on the main route')}</span>
    <span class="lab-est-it"><b>${T('Lidos em antecedente → resposta → consequente', 'Read as antecedent → response → consequent')}</b> ${num(m.reviewed)} · ${num(m.records - m.reviewed)} ${T('pendentes', 'pending')}</span>
    <span class="lab-est-it lab-est-esc"><b>${T('Fonte', 'Source')}</b> ${T('documentos e guias, não gravação de jogo', 'documents and guides, not gameplay recording')}</span><button type="button" class="lab-est-glos" data-glos-abre>📖 ${T('Glossário', 'Glossary')}</button>
    <label class="lab-est-spo"><span>${T('Spoilers', 'Spoilers')}</span><select data-lab="cap" aria-label="${T('Mostrar conteúdo até o capítulo', 'Show content up to chapter')}">${capOpts}</select></label>
  </div>`;
  av.innerHTML = `${S.capEscolhido ? '' : `<div class="lab-aviso-spo" role="note"><div><p><b>${T('Aviso de spoilers.', 'Spoiler warning.')}</b> ${T(`O Laboratório descreve a campanha inteira, inclusive o final. Por enquanto, os textos dos capítulos ${S.cap + 1} a ${S.capMax} estão ocultos; IDs, códigos e números continuam visíveis.`, `The Lab describes the whole campaign, including the ending. For now, texts from chapters ${S.cap + 1} to ${S.capMax} are hidden; IDs, codes and numbers stay visible.`)}</p>
    <p class="lab-aviso-bt"><button type="button" class="lab-bt pri" data-lab="spo-tudo">${T('Mostrar tudo', 'Show everything')}</button><button type="button" class="lab-bt" data-lab="spo-manter">${T(`Manter oculto a partir do capítulo ${S.cap + 1}`, `Keep hidden from chapter ${S.cap + 1}`)}</button></p></div></div>`}
  ${rel.label && S.relId !== S.curId ? `<p class="lab-aviso-rel">${T('Você está vendo um release anterior', 'You are viewing an earlier release')}: <b>${esc(rel.label)}</b>. <a href="#laboratorio/${S.sub && S.sub !== 'panorama' ? S.sub : 'rede'}">${T('Voltar ao atual', 'Back to the current one')}</a></p>` : ''}`;
}
function carregando(el){ el.innerHTML = `<div class="in lab-carrega" role="status"><span class="lab-spin" aria-hidden="true"></span>${T('Carregando dados do release…', 'Loading release data…')}</div>`; }
function falhou(el, e){
  const local = location.protocol === 'file:';
  el.innerHTML = `<div class="in"><div class="lab-erro" role="alert"><b>${T('Não foi possível carregar estes dados.', 'These data could not be loaded.')}</b><p>${local ? T('O Laboratório lê arquivos JSON do release e precisa de um servidor web (http). Abra o site publicado ou rode um servidor local.', 'The Lab reads JSON files from the release and needs a web server (http). Open the published site or run a local server.') : esc(e && e.message || e)}</p><p><button type="button" class="lab-bt" data-lab="tentar">${T('Tentar de novo', 'Try again')}</button></p></div></div>`;
}

LAB.mostra = async (sub, ctx) => {
  C = ctx; S.sub = sub;
  const el = document.getElementById('lv-' + sub); if(!el) return;
  const tok = ++TOK;
  if(!S.pronto){ carregando(el); S.pronto = inicia(); }
  try { await S.pronto; } catch(e){ S.pronto = null; if(tok === TOK) falhou(el, e); return; }
  const pedido = C.rota.q.get('release') || S.curId;
  if(pedido !== S.relId && S.releases.some(r => r.release === pedido)){ carregando(el); S.pronto = inicia(); try { await S.pronto; } catch(e){ S.pronto = null; falhou(el, e); return; } }
  if(tok !== TOK) return;
  const sec = document.getElementById('laboratorio'); if(sec) sec.classList.toggle('lab-modo-resumo', sub === 'resumo');
  barraEstado();
  const arg = C.rota.arg, q = C.rota.q;
  const chave = [arg || '', q.toString(), C.lang, S.cap, S.relId].join('|');
  if(S.feito[sub] === chave) return;
  const v = V[sub]; if(!v){ el.innerHTML = ''; return; }
  try {
    if(v.atualiza && S.feito[sub] && S.feito[sub].split('|').slice(2).join('|') === chave.split('|').slice(2).join('|')) await v.atualiza(el, arg, q);
    else { if(!el.firstChild || el.querySelector('.lab-carrega')) carregando(el); await v.render(el, arg, q, () => tok === TOK); }
    S.feito[sub] = chave;
  } catch(e){ console.error(e); if(tok === TOK) falhou(el, e); }
};
LAB.idioma = () => { S.feito = {}; };

function rerender(){ S.feito = {}; if(C) LAB.mostra(S.sub, C); }
document.addEventListener('change', e => {
  const t = e.target; if(!t.closest || !t.closest('#laboratorio')) return;
  if(t.dataset.lab === 'release'){ const p = new URLSearchParams(); if(t.value !== S.curId) p.set('release', t.value); location.hash = `#laboratorio/${S.sub || 'panorama'}${p.toString() ? '?' + p : ''}`; }
  if(t.dataset.lab === 'cap'){ S.cap = Number(t.value); S.capEscolhido = true; rerender(); }
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#laboratorio [data-lab], #laboratorio [data-fmt]'); if(!b) return;
  if(b.dataset.fmt){ const alvo = b.closest('[data-exp]').dataset.exp; if(EXP[alvo]) EXP[alvo](b.dataset.fmt); return; }
  const a = b.dataset.lab;
  if(a === 'spo-tudo'){ S.cap = S.capMax; S.capEscolhido = true; rerender(); }
  if(a === 'spo-manter'){ S.capEscolhido = true; barraEstado(); }
  if(a === 'tentar'){ S.pronto = null; rerender(); }
});


/* ======================================================= galáxia: layout espiral da rede (ordem editorial → espiral) */
// A posição na espiral é só a ordem documental da referência (não tempo). Registros opcionais/alternativos
// ficam ancorados ao episódio de referência mais próximo do mesmo capítulo, fora (opt) ou dentro (branch) do braço.
function layoutGalaxia(){
  if(S.layout && S.layout.rel === S.relId) return S.layout;
  const N = S.ref.length, TURNS = 2.55, R0 = 70, R1 = 450, th0 = -Math.PI / 2;
  const pos = new Map(), info = new Map();
  const ang = t => th0 + t * TURNS * 2 * Math.PI, rad = t => R0 + t * (R1 - R0);
  S.ref.forEach(e => { const t = (e.position - 1) / Math.max(1, N - 1); pos.set(e.id, [rad(t) * Math.cos(ang(t)), rad(t) * Math.sin(ang(t))]); info.set(e.id, {t}); });
  const numId = id => Number((id.match(/(\d+)$/) || [0, 0])[1]);
  const usados = new Map();
  for(const e of S.eps){
    if(!e.active || pos.has(e.id)) continue;
    const cand = S.ref.filter(r => r.chapter === e.chapter);
    let anc = cand[0] || S.ref[0], best = Infinity;
    for(const r of cand){ const d = Math.abs(numId(r.id) - numId(e.id)); if(d < best){ best = d; anc = r; } }
    const k = (usados.get(anc.id) || 0); usados.set(anc.id, k + 1);
    const t = info.get(anc.id).t + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.0022;
    const dr = (e.layer === 'branch' ? -1 : 1) * (17 + 7 * (k % 3));
    pos.set(e.id, [(rad(t) + dr) * Math.cos(ang(t)), (rad(t) + dr) * Math.sin(ang(t))]);
  }
  // rótulos de capítulo no meio de cada trecho da espiral
  const caps = [];
  for(let ch = 1; ch <= S.capMax; ch++){
    const r = S.ref.filter(e => e.chapter === ch); if(!r.length) continue;
    const t = (r[Math.floor(r.length / 2)].position - 1) / Math.max(1, N - 1);
    caps.push({ch, x: (rad(t) + 34) * Math.cos(ang(t)), y: (rad(t) + 34) * Math.sin(ang(t)), t0: (r[0].position - 1) / (N - 1), t1: (r[r.length - 1].position - 1) / (N - 1)});
  }
  const guia = []; for(let i = 0; i <= 600; i++){ const t = i / 600; guia.push([rad(t) * Math.cos(ang(t)), rad(t) * Math.sin(ang(t))]); }
  S.layout = {rel: S.relId, pos, caps, guia, R1, ang, rad};
  return S.layout;
}

function Galaxia(cv, opts){
  const G = {cv, ctx: cv.getContext('2d'), esc: 1, tx: 0, ty: 0, rot: 0, hover: null, foco: null, arestas: [], nos: [], opts, grau: new Map()};
  const L = layoutGalaxia();
  const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
  G.setDados = (nos, arestas) => {
    G.nos = nos; G.arestas = arestas; G.grau = new Map();
    for(const a of arestas){ if(a.kind === 'ORD') continue; G.grau.set(a.source, (G.grau.get(a.source) || 0) + 1); G.grau.set(a.target, (G.grau.get(a.target) || 0) + 1); }
    G.draw();
  };
  G.resize = () => {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(10, r.width * dpr); cv.height = Math.max(10, r.height * dpr); G.dpr = dpr; G.W = r.width; G.H = r.height;
    if(!G.ajustado) G.ajusta(); G.draw();
  };
  G.ajusta = () => { const s = Math.min(G.W, G.H) / (2 * (L.R1 + 60)); G.esc = s; G.tx = G.W / 2; G.ty = G.H / 2; G.ajustado = true; };
  const tela = ([x, y]) => { const c = Math.cos(G.rot), s = Math.sin(G.rot); return [G.tx + (x * c - y * s) * G.esc, G.ty + (x * s + y * c) * G.esc]; };
  G.tela = id => L.pos.has(id) ? tela(L.pos.get(id)) : null;
  G.centra = id => { const p = L.pos.get(id); if(!p) return; const z = Math.max(G.esc, Math.min(G.W, G.H) / 520); G.esc = z; G.tx = G.W / 2 - p[0] * z; G.ty = G.H / 2 - p[1] * z; G.draw(); };
  G.draw = () => {
    const c = G.ctx, dpr = G.dpr || 1; if(!G.W) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, G.W, G.H);
    const g = c.createRadialGradient(G.tx, G.ty, 0, G.tx, G.ty, (L.R1 + 80) * G.esc);
    g.addColorStop(0, 'rgba(110,168,255,.16)'); g.addColorStop(.45, 'rgba(180,140,255,.06)'); g.addColorStop(1, 'rgba(6,6,26,0)');
    c.fillStyle = g; c.fillRect(0, 0, G.W, G.H);
    const F = G.foco, temF = F && F.nos && F.nos.size;
    // braço espiral (guia da ordem editorial)
    c.lineWidth = Math.max(1, 6 * G.esc); c.strokeStyle = 'rgba(79,216,240,.07)'; c.beginPath();
    L.guia.forEach((p, i) => { const [x, y] = tela(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    // arestas
    for(const a of G.arestas){
      const p = L.pos.get(a.source), q = L.pos.get(a.target); if(!p || !q) continue;
      const k = KIND[a.kind] || KIND.U, dest = temF ? (F.arestas && F.arestas.has(a)) : true;
      const [x1, y1] = tela(p), [x2, y2] = tela(q);
      c.setLineDash(a.kind === 'ORD' ? [] : k.dash.map(d => d * Math.max(.6, Math.min(1.4, G.esc * 1.4))));
      c.strokeStyle = k.cor; c.globalAlpha = a.kind === 'ORD' ? (dest && temF ? .7 : .22) : (dest ? (temF ? .95 : .55) : .06);
      c.lineWidth = a.kind === 'ORD' ? 1 : (dest && temF ? 2.2 : 1.2);
      c.beginPath(); c.moveTo(x1, y1);
      if(a.kind === 'ORD') c.lineTo(x2, y2);
      else { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, [cx, cy] = tela([mx * .42, my * .42]); c.quadraticCurveTo(cx, cy, x2, y2); }
      c.stroke();
      if(dest && temF && a.kind !== 'ORD'){ // ponta de seta no alvo
        const ang = Math.atan2(y2 - (y1 + y2) / 2, x2 - (x1 + x2) / 2); c.setLineDash([]); c.fillStyle = k.cor; c.beginPath();
        c.moveTo(x2, y2); c.lineTo(x2 - 8 * Math.cos(ang - .4), y2 - 8 * Math.sin(ang - .4)); c.lineTo(x2 - 8 * Math.cos(ang + .4), y2 - 8 * Math.sin(ang + .4)); c.fill();
      }
    }
    c.setLineDash([]); c.globalAlpha = 1;
    // nós
    const rBase = Math.max(1.4, Math.min(4, G.esc * 3.2));
    for(const e of G.nos){
      const p = L.pos.get(e.id); if(!p) continue;
      const [x, y] = tela(p), gr = G.grau.get(e.id) || 0, dest = temF ? F.nos.has(e.id) : true;
      const r = rBase + Math.min(5, Math.sqrt(gr) * .9) * Math.min(1.4, G.esc * 1.6);
      c.globalAlpha = dest ? 1 : .18;
      c.fillStyle = e.arc ? '#FFF0A8' : e.layer === 'ref' ? (gr ? '#BFF6FF' : '#5E7A90') : e.layer === 'opt' ? '#B48CFF' : '#FF9A5A';
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      if(e.arc){ c.strokeStyle = 'rgba(243,201,74,.55)'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r + 2, 0, 7); c.stroke(); }
    }
    c.globalAlpha = 1;
    // rótulos de capítulo
    c.font = `${Math.max(10, Math.min(15, 13 * G.esc * 1.5))}px DotGothic, monospace`; c.textAlign = 'center';
    for(const k of L.caps){ const [x, y] = tela([k.x, k.y]); c.fillStyle = k.ch > S.cap ? 'rgba(127,150,166,.55)' : 'rgba(255,240,168,.85)'; c.fillText('C' + pz(k.ch), x, y + 4); }
    // seleção, caminho e hover
    if(F && F.caminho && F.caminho.length > 1){ c.strokeStyle = '#FFF0A8'; c.lineWidth = 3; c.setLineDash([]); c.beginPath(); F.caminho.forEach((id, i) => { const [x, y] = tela(L.pos.get(id)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
    const marca = (id, cor, rot) => { const p = L.pos.get(id); if(!p) return; const [x, y] = tela(p); c.strokeStyle = cor; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, 9, 0, 7); c.stroke(); if(rot){ c.font = '13px DotGothic, monospace'; c.textAlign = 'left'; c.fillStyle = '#02060C'; c.fillRect(x + 11, y - 18, c.measureText(rot).width + 8, 18); c.fillStyle = cor; c.fillText(rot, x + 15, y - 5); } };
    if(F && F.rotulos) for(const id of F.rotulos) marca(id, 'rgba(191,246,255,.8)', id);
    if(F && F.origem) marca(F.origem, '#FFF0A8', F.origem);
    if(G.hover && (!F || G.hover !== F.origem)) marca(G.hover, '#4FD8F0', G.hover);
  };
  const perto = (mx, my) => {
    let best = null, bd = 12 * 12;
    for(const e of G.nos){ const p = L.pos.get(e.id); if(!p) continue; const [x, y] = tela(p), d = (x - mx) ** 2 + (y - my) ** 2; if(d < bd){ bd = d; best = e.id; } }
    return best;
  };
  if(opts.modo === 'deco'){
    let t0 = performance.now(), vivo = true;
    const loop = now => { if(!vivo || !cv.isConnected){ return; } if(!document.hidden && cv.offsetParent){ G.rot = ((now - t0) / 1000) * .025; G.draw(); } requestAnimationFrame(loop); };
    G.para = () => { vivo = false; };
    if(!red) requestAnimationFrame(loop);
  } else {
    let arr = null, moveu = false;
    cv.addEventListener('wheel', ev => { ev.preventDefault(); const r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, my = ev.clientY - r.top, f = Math.exp(-ev.deltaY * .0015); const ne = Math.max(.15, Math.min(12, G.esc * f)), k = ne / G.esc; G.tx = mx - (mx - G.tx) * k; G.ty = my - (my - G.ty) * k; G.esc = ne; G.draw(); }, {passive: false});
    cv.addEventListener('pointerdown', ev => { arr = [ev.clientX, ev.clientY, G.tx, G.ty]; moveu = false; cv.setPointerCapture(ev.pointerId); });
    cv.addEventListener('pointermove', ev => {
      const r = cv.getBoundingClientRect();
      if(arr){ const dx = ev.clientX - arr[0], dy = ev.clientY - arr[1]; if(Math.abs(dx) + Math.abs(dy) > 4) moveu = true; if(moveu){ G.tx = arr[2] + dx; G.ty = arr[3] + dy; G.draw(); return; } }
      const id = perto(ev.clientX - r.left, ev.clientY - r.top); if(id !== G.hover){ G.hover = id; cv.style.cursor = id ? 'pointer' : 'grab'; G.draw(); if(opts.onHover) opts.onHover(id, ev); }
    });
    cv.addEventListener('pointerup', ev => { const r = cv.getBoundingClientRect(); if(!moveu){ const id = perto(ev.clientX - r.left, ev.clientY - r.top); if(id && opts.onSel) opts.onSel(id); } arr = null; });
    cv.addEventListener('pointerleave', () => { if(G.hover){ G.hover = null; G.draw(); if(opts.onHover) opts.onHover(null); } });
    cv.addEventListener('keydown', ev => {
      const m = {ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40]}[ev.key];
      if(m){ G.tx += m[0]; G.ty += m[1]; G.draw(); ev.preventDefault(); }
      if(ev.key === '+' || ev.key === '='){ G.zoom(1.25); ev.preventDefault(); }
      if(ev.key === '-'){ G.zoom(.8); ev.preventDefault(); }
    });
  }
  G.zoom = f => { const ne = Math.max(.15, Math.min(12, G.esc * f)), k = ne / G.esc; G.tx = G.W / 2 - (G.W / 2 - G.tx) * k; G.ty = G.H / 2 - (G.H / 2 - G.ty) * k; G.esc = ne; G.draw(); };
  if(window.ResizeObserver){ const ro = new ResizeObserver(() => G.resize()); ro.observe(cv); G.ro = ro; } else addEventListener('resize', G.resize);
  return G;
}


/* ======================================================= PANORAMA */
const ESTACOES = [
  ['rede', '◎', {pt: 'Rede', en: 'Network'}, {pt: 'Todos os episódios como uma galáxia, ligados pelo que um torna necessário ou facilita no outro. Busque, veja vizinhos e trace caminhos.', en: 'Every episode as a galaxy, linked by what one makes necessary or easier in another. Search, see neighbours and trace paths.'}],
  ['episodio', 'A→R→C', {pt: 'Episódio', en: 'Episode'}, {pt: 'A ficha de cada episódio: o que havia antes, o que o jogador faz, o que muda depois, e com quem ele se liga.', en: 'Each episode’s card: what was there before, what the player does, what changes after, and what it links to.'}],
  ['trilhas', '▥', {pt: 'Trilhas e ritmo', en: 'Tracks and rhythm'}, {pt: 'Em destaque, o estudo do ritmo: o que é ritmo num jogo, o que o PSG1 mostra e como testar. Depois, a campanha como partitura.', en: 'Featured, the rhythm study: what rhythm is in a game, what PSG1 shows and how to test it. Then, the campaign as a score.'}],
  ['molar', '⌒', {pt: 'Dependências', en: 'Dependencies'}, {pt: 'O que conseguir num capítulo exige ou ajuda muitos episódios depois: arcos, cadeias e situações-problema.', en: 'What you get in one chapter requires or helps many episodes later: arcs, chains and problem situations.'}],
  ['espaco', '▦', {pt: 'Espaço', en: 'Space'}, {pt: 'As dungeons como mapas de casas ligadas: portas, passagens secretas, baús e o caminho do guia.', en: 'Dungeons as maps of linked cells: doors, secret passages, chests and the guide’s path.'}],
  ['economia', '$', {pt: 'Economia', en: 'Economy'}, {pt: 'Quanto dinheiro os baús rendem e quanto as compras custam ao longo da rota.', en: 'How much money chests yield and purchases cost along the route.'}],
  ['verbal', '❝', {pt: 'Controle verbal', en: 'Verbal control'}, {pt: 'Falas, dicas e o comando Consultar: o que o texto do jogo indica e o que ainda não sabemos.', en: 'Lines, hints and the Consult command: what the game text indicates and what we do not yet know.'}],
  ['processos', '⚗', {pt: 'Processos básicos', en: 'Basic processes'}, {pt: 'Reforço, esquiva, punição, extinção e bloqueio, com exemplos e não exemplos.', en: 'Reinforcement, avoidance, punishment, extinction and blocking, with examples and non-examples.'}],
  ['dungeon', '⚔', {pt: 'Dentro e fora da dungeon', en: 'Inside and outside the dungeon'}, {pt: 'A mesma luta, duas funções: grind perto da cidade, fuga e esquiva onde o recurso não volta.', en: 'The same fight, two functions: grinding near town, escape and avoidance where resources do not come back.'}],
  ['sistemas', '∿', {pt: 'Sistemas que se repetem', en: 'Repeating systems'}, {pt: 'Batalhas ao acaso, níveis, armadilhas, grind, e simuladores de esquemas de reforçamento.', en: 'Random battles, levels, traps, grinding, and reinforcement-schedule simulators.'}],
  ['bancada', '⚙', {pt: 'Bancada', en: 'Workbench'}, {pt: 'Experimentos didáticos: Roadpass, Pot e Torch, Trap e instrução verbal.', en: 'Teaching experiments: Roadpass, Pot and Torch, Trap and verbal instruction.'}],
  ['arvore', '❦', {pt: 'Árvore de oportunidades', en: 'Opportunity tree'}, {pt: 'O que o jogo oferece para fazer, em sete ramos, e quando cada coisa aparece pela primeira vez.', en: 'What the game offers to do, in seven branches, and when each thing first appears.'}],
  ['ra', '★', {pt: 'Conquistas', en: 'Achievements'}, {pt: 'As conquistas do RetroAchievements: regras extras, de fora do jogo, numa camada separada.', en: 'RetroAchievements: extra rules from outside the game, in a separate layer.'}],
  ['galeria', '▣', {pt: 'Galeria', en: 'Gallery'}, {pt: 'As figuras científicas do projeto, com legenda, versão e download.', en: 'The project figures, with caption, version and download.'}],
  ['dados', '⇩', {pt: 'Dados abertos', en: 'Open data'}, {pt: 'Todas as tabelas originais para olhar e baixar, com o significado de cada coluna.', en: 'Every original table to browse and download, with the meaning of each column.'}],
  ['ciencia', '✎', {pt: 'Método e ciência viva', en: 'Method and living science'}, {pt: 'Os conceitos em profundidade, o vocabulário da análise, o que se pode afirmar e o que falta.', en: 'Concepts in depth, the analysis vocabulary, what can be claimed and what is missing.'}]
];
const PERCURSOS = [
  {id: 'pote', tit: {pt: 'Do pote às bagas', en: 'From the pot to the berries'}, passos: [
    ['C01-003', {pt: 'Obtenção inicial do Laconian Pot, junto com uma pista verbal.', en: 'First appearance of the Laconian Pot, together with a verbal clue.'}],
    ['C06-037', {pt: 'Vitória sobre Dr. Mad: recuperação do pote e reabertura do comércio.', en: 'Victory over Dr. Mad: the pot is recovered and trade reopens.'}],
    ['C10-105', {pt: 'Laerma Berries: condição conjunta com Eclipse Torch.', en: 'Laerma Berries: joint condition with the Eclipse Torch.'}]],
    extra: [['molar', {foco: 'C10-105'}, {pt: 'Ver o arco de dependência', en: 'See the dependency arc'}], ['bancada', {sim: 'and'}, {pt: 'Experimento Pot × Torch', en: 'Pot × Torch experiment'}]],
    nota: {pt: 'A dependência é local: vale para esse jeito de resolver a situação, não prova que o resto da campanha dependa do pote.', en: 'The dependency is local: it holds for this way of solving the situation, not proof that the rest of the campaign depends on the pot.'}},
  {id: 'trap', tit: {pt: 'Trap em Iala', en: 'Trap in Iala'}, passos: [
    ['espaco:iala', {pt: 'Iala, 2º subsolo: duas etapas passam por cima de alçapões e só são possíveis com a magia Trap.', en: 'Iala, 2nd basement: two steps cross trapdoors and are only possible with the Trap spell.'}],
    ['C13-027', {pt: 'Ramo alternativo do alçapão final, em que a Trap fica sem efeito.', en: 'Alternative branch at the final trapdoor, where Trap has no effect.'}]],
    extra: [['bancada', {sim: 'trap'}, {pt: 'Experimento Trap', en: 'Trap experiment'}], ['processos', {p: 'rn'}, {pt: 'Reforçamento negativo', en: 'Negative reinforcement'}]],
    nota: {pt: 'O contraste funcional entre os dois casos continua sendo hipótese: não houve manipulação.', en: 'The functional contrast between the two cases remains a hypothesis: nothing was manipulated.'}},
  {id: 'consult', tit: {pt: 'Consult e Tajim Key', en: 'Consult and the Tajim Key'}, passos: [
    ['C09-004', {pt: 'Diálogos agregados e disponibilização da Tajim Key; número de acionamentos desconhecido.', en: 'Aggregated dialogues and the Tajim Key made available; number of activations unknown.'}]],
    extra: [['verbal', null, {pt: 'Estação Controle verbal', en: 'Verbal control station'}]],
    nota: {pt: 'Os quatro marcos narrativos do episódio não contam como quatro respostas.', en: 'The episode’s four narrative milestones do not count as four responses.'}}
];
V.panorama = {
  async render(el, arg, q, embutido){
    const m = S.met, man = S.man;
    const nonEd = m.noneditorial, cls = m.edge_classes || {};
    el.innerHTML = `<div class="lab-hero">
      <canvas class="lab-hero-cv" aria-hidden="true"></canvas>
      <div class="in lab-hero-in">
        <p class="lab-kicker">CRIACOM · BEHAVIORAL GAME REVERSE ENGINEERING · PHANTASY STAR GENERATION:1</p>
        <h1 class="lab-h1">${T('A rede inteira', 'The whole network')}</h1>
        <p class="lab-h1-sub">${T('A arquitetura comportamental de um RPG japonês (JRPG), por dentro.', 'The behavioural architecture of a Japanese role-playing game (JRPG), from the inside.')} <a href="#laboratorio/resumo" class="lab-volta-rs">${T('← voltar ao resumo', '← back to the summary')}</a></p>
        <p class="lab-hero-txt">${T('O game designer arranja condições antecedentes, possibilidades de ação e alterações no ambiente que se seguem a elas. Quem joga é o organismo que se comporta. Aqui, a campanha inteira foi desmontada em episódios (trechos documentados em que algo acontece) e nas ligações entre eles. Navegue pela rede, abra cada episódio e veja o que já foi analisado e o que ainda está pendente.', 'The game designer arranges antecedent conditions, possible actions and the changes in the environment that follow them. The player is the organism that behaves. Here the whole campaign has been taken apart into documentary episodes (ECPs) and the relations between them. Browse the network, open each episode and see what has been analysed and what is still pending.')}</p>
        <p class="lab-hero-bt"><a class="lab-bt pri" href="${lk('rede')}">${T('Explorar a rede', 'Explore the network')}</a><a class="lab-bt" href="${ecpHref('C01-003')}">${T('Abrir um episódio', 'Open an episode')}</a><a class="lab-bt" href="${lk('dados')}">${T('Baixar os dados', 'Download the data')}</a></p>
      </div></div>
      <div class="in">
      <div class="lab-kpis">
        ${kpi(num(m.records), T('registros históricos', 'historical records'), `${num(m.active)} ${T('ativos', 'active')} · ${num(m.records - m.active)} ${T('inativos', 'inactive')}`)}
        ${kpi(num(m.reference), T('episódios na rota principal', 'episodes on the main route'), T('ordem editorial, não tempo', 'editorial order, not time'))}
        ${kpi(num(m.edges), T('ligações entre episódios', 'links between episodes'), `${num(m.editorial)} ${T('só de ordem na rota', 'route order only')} · ${num(nonEd)} ${T('de outros tipos', 'of other kinds')}`)}
        ${kpi(num((cls.N || 0)) + ' / ' + num(cls.F || 0), T('necessidade / facilitação', 'necessity / facilitation'), T('ligações em que um episódio torna o outro necessário ou mais fácil (candidatas)', 'links where one episode makes another necessary or easier (candidates)'))}
        ${kpi(num(m.reviewed), T('lidos em antes, ação e depois', 'read as before, action and after'), `${num(m.reviewed_reference)} ${T('na rota principal', 'on the main route')} · ${pct(m.reviewed, m.records)}`, 'lab-kpi-hip')}
        ${kpi(num(m.dungeons), T('dungeons no Atlas', 'dungeons in the Atlas'), 'Atlas ' + esc((man.source_versions || {}).atlas || ''))}
      </div>
      <div class="lab-tres">
        <article><span class="lab-tres-n">1</span><h3>${T('Programação', 'Programming')}</h3><p>${T('O que o software arranja: condições, respostas possíveis e mudanças que se seguem. É o que a engenharia reversa reconstrói.', 'What the software arranges: conditions, possible responses and the changes that follow. This is what reverse engineering rebuilds.')}</p></article>
        <article><span class="lab-tres-n">2</span><h3>${T('Oportunidade documental', 'Documentary opportunity')}</h3><p>${T('O que os documentos registram: episódios tirados do diário de jogo, de guias e de mapas, cada um com fonte e localização. Um episódio pode juntar várias ações.', 'What the corpus records: episodes (ECPs) drawn from the diary, guides and maps, with source and locator. One ECP may bundle several responses.')}</p></article>
        <article class="lab-tres-x"><span class="lab-tres-n">3</span><h3>${T('Comportamento observado', 'Observed behaviour')}</h3><p>${T('O que <b>ainda não</b> foi medido: tempo, frequência, funções reforçadoras ou punitivas, telemetria. Nenhum gráfico daqui é registro de um jogador.', 'What has <b>not yet</b> been measured: time, frequency, reinforcing or punishing functions, telemetry. No chart here is a record of a player.')}</p></article>
      </div>
      <section class="lab-sec"><h3 class="lab-h3">${T('Cobertura por capítulo', 'Coverage by chapter')}</h3>
        <p class="lab-p">${T('Quantos episódios cada capítulo tem e quantos já foram lidos um a um em antes, ação e depois. A barra dourada cresce a cada nova rodada de análise.', 'How many records each chapter has and how many have been individually recoded as A–R–C. The gold bar grows with each new scientific round.')}</p>
        <div class="lab-cob" id="lab-cob"></div>
        ${legenda([{cor: '#2C4A66', nome: T('registros totais', 'total records')}, {cor: '#4FD8F0', nome: T('na rota principal', 'on the main route')}, {cor: '#F3C94A', nome: T('lidos em antes, ação e depois', 'read as before, action and after')}])}
        ${sobre({n: `${num(m.records)} ${T('registros', 'records')}`, recorte: T('todos os episódios registrados, por capítulo. O capítulo 11 não tem episódios na rota principal, o que não quer dizer que nada aconteça nele.', 'all historical records, by editorial chapter. C11 has no reference episodes: that does not mean zero activity.'), fonte: 'api/metrics.json', limite: T('Recodificação concluída só para os capítulos com revisados > 0; os demais estão pendentes, não vazios.', 'Recoding is done only for chapters with recoded > 0; the others are pending, not empty.'), tabelaHTML: tabela(m.chapters.map(c => ({cap: capTag(c.chapter), ...c})), [{k: 'cap', t: T('cap.', 'ch.')}, {k: 'total'}, {k: 'active', t: T('ativos', 'active')}, {k: 'reference', t: T('referência', 'reference')}, {k: 'reviewed', t: T('revisados', 'recoded')}, {k: 'reviewed_reference', t: T('revisados ref.', 'recoded ref.')}])})}
      </section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Três percursos para começar', 'Three trails to start with')}</h3>
        <div class="lab-percursos">${PERCURSOS.map(P => `<article class="lab-perc"><h4>${C.L(P.tit)}</h4><ol>${P.passos.map(([id, txt]) => {
          const [kind, alvo] = id.includes(':') ? id.split(':') : ['ecp', id];
          const lnk = kind === 'ecp' ? ecp(alvo) : `<a class="lab-id" href="${lk('espaco', alvo)}">${esc(alvo)}</a>`;
          return `<li>${lnk}<span>${C.L(txt)}</span></li>`; }).join('')}</ol>
          <p class="lab-perc-nota">${C.L(P.nota)}</p><p class="lab-perc-bt">${P.extra.map(([sub, par, rot]) => `<a class="lab-bt sm" href="${lk(sub, null, par)}">${C.L(rot)} →</a>`).join('')}</p></article>`).join('')}</div>
      </section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Estações do laboratório', 'Lab stations')}</h3>
        <div class="lab-estacoes">${ESTACOES.map(([id, ico, nome, d]) => `<a class="lab-estacao" href="${lk(id)}"><span class="lab-est-ico" aria-hidden="true">${ico}</span><b>${C.L(nome)}</b><span>${C.L(d)}</span></a>`).join('')}
          <a class="lab-estacao lab-estacao-bgd" href="#bgd"><span class="lab-est-ico" aria-hidden="true">BGD</span><b>${T('Fichas de game design', 'Game design cards')}</b><span>${T('A ala anterior: perguntas de jogador respondidas pelo Behavioral Game Design (BGD), o game design lido pela Análise do Comportamento.', 'The earlier wing: player questions answered through Behavioral Game Design (BGD), game design read through behaviour analysis.')}</span></a></div>
      </section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Como ler as cores', 'How to read the colours')}</h3>
        <ul class="lab-como">
          <li><i style="--c:${COR.A}"></i><b>A</b> ${T('antecedente: condições precedentes', 'antecedent: preceding conditions')}</li>
          <li><i style="--c:${COR.R}"></i><b>R</b> ${T('resposta do jogador', 'player response')}</li>
          <li><i style="--c:${COR.C}"></i><b>C</b> ${T('consequente: alteração ambiental subsequente', 'consequent: subsequent environmental change')}</li>
          <li>${estatuto('hip')} ${T('interpretação candidata, não demonstrada', 'candidate interpretation, not demonstrated')}</li>
          <li>${estatuto('pend')} ${T('ainda não lido em detalhe: aparece hachurado ou em branco, nunca como zero', 'not yet read in detail: shown hatched or blank, never as zero')}</li>
          <li>${estatuto('sim')} ${T('simulação com números inventados; nunca dado do jogo', 'simulation with made-up numbers; never game data')}</li>
        </ul>
      </section>
      <details class="lab-fig-exp"><summary>${T('Figura 11 · Panorama integrado da campanha (figura original)', 'Figure 11 · Integrated campaign overview (original figure)')}</summary>
        <figure><img src="${S.base}modulos/bgre31/figuras/F11_Panorama.png" alt="${T('Figura 11: quatro painéis alinhados pela ordem dos episódios na rota principal', 'Figure 11: four panels aligned by the order of main-route episodes')}" loading="lazy"><figcaption>${T('Quatro painéis alinhados por posição ordinal. C11 é preparação opcional, sem posição na referência. Marcadores não são timestamps.', 'Four panels aligned by ordinal position. C11 is optional preparation with no reference position. Markers are not timestamps.')} ${fontes(['modulos/bgre31/figuras/F11_Panorama.svg', 'modulos/bgre31/Legendas_v31.md'])}</figcaption></figure></details>
      </div>`;
    // distância ordinal do arco do pote, lida do release (não fixada no texto)
    tab('bgre29', 'Precorrentes_referencia_v29').then(pr => { const r = pr.find(x => x.source === 'C06-037' && x.target === 'C10-105'); const li = el.querySelector('.lab-perc li:nth-child(3) span'); if(r && li) li.insertAdjacentHTML('beforeend', ` <b class="lab-perc-dist">${num(nv(r.distancia_assinada))} ${T('posições depois', 'positions later')} · ${r.classe}</b>`); }).catch(() => {});
    // galáxia decorativa com a rede real (sem ORD)
    if(embutido){ const h = $('.lab-hero', el); if(h) h.remove(); const i = $('.in', el); if(i) i.insertAdjacentHTML('afterbegin', `<h2 class="lab-rs-h2" style="margin-top:40px">${T('A campanha em números', 'The campaign in numbers')}</h2>`); }
    else { const cv = $('.lab-hero-cv', el), G = Galaxia(cv, {modo: 'deco'});
    G.setDados(S.eps.filter(e => e.active), S.edges.filter(e => e.kind !== 'ORD')); G.resize(); }
    // cobertura por capítulo (SVG + tabela equivalente acima)
    const chs = m.chapters, max = Math.max(...chs.map(c => c.total)), w = 900, h = 230, bw = w / chs.length;
    $('#lab-cob', el).innerHTML = `<svg class="lab-svg" viewBox="0 0 ${w} ${h + 40}" role="img" aria-label="${T('Registros por capítulo', 'Records by chapter')}">${chs.map((c, i) => {
      const x = i * bw + bw * .18, ww = bw * .64, Y = v => h - v / max * (h - 16);
      return `<g><title>${capTag(c.chapter)} · ${c.total} ${T('registros', 'records')} · ${c.reference} ${T('na rota principal', 'on the main route')} · ${c.reviewed} ${T('lidos em detalhe', 'read in detail')}</title>
        <rect x="${x}" y="${Y(c.total)}" width="${ww}" height="${h - Y(c.total)}" fill="#1B3047" stroke="#2C4A66"/>
        <rect x="${x + ww * .14}" y="${Y(c.reference)}" width="${ww * .72}" height="${h - Y(c.reference)}" fill="#4FD8F0" opacity=".75"/>
        ${c.reviewed ? `<rect x="${x + ww * .3}" y="${Y(c.reviewed)}" width="${ww * .4}" height="${h - Y(c.reviewed)}" fill="#F3C94A"/>` : `<rect x="${x + ww * .3}" y="${h - 6}" width="${ww * .4}" height="6" fill="url(#lab-hach)"/>`}
        <text x="${x + ww / 2}" y="${h + 16}" text-anchor="middle" class="lab-svg-eixo">${capTag(c.chapter)}</text>
        <text x="${x + ww / 2}" y="${Y(c.total) - 4}" text-anchor="middle" class="lab-svg-cap">${c.total}</text>
        ${c.reference === 0 ? `<text x="${x + ww / 2}" y="${h + 32}" text-anchor="middle" class="lab-svg-cap">${T('fora da rota', 'off route')}</text>` : ''}</g>`; }).join('')}
      <defs><pattern id="lab-hach" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="#F3B14A" opacity=".55"/></pattern></defs></svg>`;
  }
};

/* ======================================================= JORNADA (resumo)
   A história inteira como fluxograma explorável: 13 capítulos numa linha do tempo, os passos do detonado
   de cada capítulo em sequência e, para cada passo, antes → ação → depois. Os textos dos passos vêm do
   próprio detonado (D.walk); as ligações entre capítulos vêm das dependências documentadas (v0.29).
   Nada é inferido aqui: capítulos além do limite de spoilers ficam ocultos. */
const JN = {cap: 1, passo: null, tipo: '', dep: null};
const JN_TIPO = {npc: ['💬', '#4FD8F0'], cidade: ['⌂', '#9FEAF8'], dungeon: ['▦', '#B48CFF'], chefe: ['☠', '#FF6B8B'], evento: ['★', '#F3C94A'], compra: ['$', '#5FD38A'], prep: ['⚙', '#C9D6E0'], grind: ['⟳', '#E0458C'], viagem: ['➜', '#6EA8FF'], side: ['✚', '#FF9A5A']};
const JN_PLAN = {palma: ['#5FD38A', 'Palma'], motavia: ['#F3C94A', 'Motavia'], dezoris: ['#9FEAF8', 'Dezoris']};
const JN_COD = {X: ['mudar de lugar ou de cena', 'moving to another place or scene'], R: ['produzir um item ou resultado', 'producing an item or result'], G: ['mudar uma condição que vale para depois', 'changing a condition that matters later'], I: ['receber informação', 'getting information'], C: ['gastar ou trocar algo', 'spending or exchanging something'], V: ['remover um perigo ou se proteger', 'removing a danger or protecting yourself'], B: ['dar com um bloqueio', 'running into a block'], P: ['perder algo ou sofrer dano', 'losing something or taking damage'], E: ['algo fica suspenso', 'something is put on hold']};
const jnPassos = () => ((C.D && C.D.walk && C.D.walk.passos) || []);
const jnDoCap = n => jnPassos().filter(p => p.ch === n);
const jnVis = n => n <= S.cap;
const jnTipoNome = t => (C.D.walk.tipos[t] ? C.L(C.D.walk.tipos[t]) : t);
const jnPlan = p => JN_PLAN[p] || ['#46698A', T('entre planetas', 'between planets')];
// tira dos textos do detonado os parênteses que só trazem códigos internos (BGD-004, F03, D10, H1, figura 13)
const jnLimpa = t => String(t || '').replace(/\s*\((?:\s*(?:BGD-[A-Z0-9]+|BGD|[DFH]\d+|figura \d+|GRIND)\s*,?)+\)/g, '');
const jnTxt = t => glosaHTML(esc(jnLimpa(t)));
const jnCapsN = () => Math.max(...jnPassos().map(p => p.ch), 0);

function jnArcos(pr){
  const n = jnCapsN(), W = 1300, X = c => (c - .5) / n * W;
  const deps = (pr || []).map(r => ({r, a: (S.byId.get(r.source) || {}).chapter, b: (S.byId.get(r.target) || {}).chapter})).filter(d => d.a && d.b && d.a !== d.b);
  const uso = {};
  const arcos = deps.map(d => { const k = d.a + '-' + d.b; uso[k] = (uso[k] || 0) + 1; const x1 = X(d.a), x2 = X(d.b), h = 22 + 9 * Math.min(6, d.b - d.a) + 7 * (uso[k] - 1);
    const vis = jnVis(d.a) && jnVis(d.b), on = JN.dep === d.r.rel_id || (!JN.dep && (d.a === JN.cap || d.b === JN.cap));
    const tit = `${T('Capítulo', 'Chapter')} ${d.a} → ${d.b} · ${d.r.classe === 'N' ? T('necessidade', 'necessity') : T('facilitação', 'facilitation')}${vis ? ': ' + jnLimpa(d.r.produto) : ''}`;
    return `<path d="M${x1},96 C${x1},${96 - h} ${x2},${96 - h} ${x2},96" class="lab-jn-arco${on ? ' on' : ''}" stroke="${KIND[d.r.classe] ? KIND[d.r.classe].cor : '#888'}" ${d.r.classe === 'F' ? 'stroke-dasharray="6 4"' : ''} data-jn-dep="${esc(d.r.rel_id)}" tabindex="0" role="button" aria-label="${esc(tit)}"><title>${esc(tit)}</title></path>`; }).join('');
  return {svg: `<svg class="lab-jn-arcos" viewBox="0 0 ${W} 100" preserveAspectRatio="none" aria-hidden="false">${arcos}</svg>`, deps};
}

function jnLinha(pr){
  const n = jnCapsN(), {svg} = jnArcos(pr);
  const caps = Array.from({length: n}, (_, i) => i + 1).map(c => {
    const ps = jnDoCap(c), vis = jnVis(c), k = JN.tipo ? ps.filter(p => p.tipo === JN.tipo).length : null;
    const banda = ps.map(p => `<i style="background:${jnPlan(p.planeta)[0]}"></i>`).join('');
    return `<li><button type="button" class="lab-jn-c${c === JN.cap ? ' sel' : ''}${JN.tipo && !k ? ' apaga' : ''}" data-jn-cap="${c}" aria-pressed="${c === JN.cap}">
      <span class="lab-jn-banda" aria-hidden="true">${banda}</span>
      <span class="lab-jn-n">${c}</span>
      <span class="lab-jn-t">${vis ? esc(capNome(c)) : T('oculto (spoiler)', 'hidden (spoiler)')}</span>
      <span class="lab-jn-sq" aria-hidden="true">${ps.map(p => `<i style="--c:${JN_TIPO[p.tipo] ? JN_TIPO[p.tipo][1] : '#888'}"${JN.tipo && p.tipo !== JN.tipo ? ' class="off"' : ''}></i>`).join('')}</span>
      <span class="lab-jn-k">${ps.length} ${T('passos', 'steps')}${JN.tipo ? ` · <b>${k}</b> ${esc(jnTipoNome(JN.tipo).toLowerCase())}` : ''}</span></button></li>`; }).join('');
  return `<div class="lab-jn-scroll"><div class="lab-jn-trilho">${svg}<ol class="lab-jn-caps" style="--n:${n}">${caps}</ol></div></div>`;
}

function jnCard(p){
  if(!p) return `<p class="lab-mini">${T('Clique num passo do fluxograma.', 'Click a step in the flowchart.')}</p>`;
  const ps = jnDoCap(p.ch), i = ps.indexOf(p), [ico, cor] = JN_TIPO[p.tipo] || ['•', '#888'], ct = p.ctg || {};
  return `<p class="lab-kicker">${T('Passo', 'Step')} ${i + 1} ${T('de', 'of')} ${ps.length} · ${esc(jnTipoNome(p.tipo))} · ${esc(p.lugar || '')}</p>
    <h4 class="lab-jn-h4"><span class="lab-jn-ico" style="--c:${cor}">${ico}</span>${esc(C.L(p.t))}</h4>
    ${p.faca ? `<p class="lab-jn-faca">${jnTxt(p.faca)}</p>` : ''}
    <div class="lab-jn-tri">
      <div class="lab-termo lab-termo-A"><span class="lab-termo-l">A</span><p class="lab-termo-nome">${T('Antes · o que está na tela', 'Before · what is on screen')}</p><p class="lab-termo-t">${jnTxt(ct.sd)}</p></div>
      <span class="lab-seta" aria-hidden="true">↓</span>
      <div class="lab-termo lab-termo-R"><span class="lab-termo-l">R</span><p class="lab-termo-nome">${T('Ação · o que o jogador faz', 'Action · what the player does')}</p><p class="lab-termo-t">${jnTxt(ct.r)}</p></div>
      <span class="lab-seta" aria-hidden="true">↓</span>
      <div class="lab-termo lab-termo-C"><span class="lab-termo-l">C</span><p class="lab-termo-nome">${T('Depois · o que muda', 'After · what changes')}</p><p class="lab-termo-t">${jnTxt(ct.c)}</p></div>
    </div>
    ${ct.liga ? `<div class="lab-jn-liga"><b>${T('Por que isso importa', 'Why it matters')}</b><p>${jnTxt(ct.liga)}</p></div>` : ''}
    ${en() ? `<p class="lab-mini">Step texts come from the walkthrough and are in Portuguese.</p>` : ''}
    <p class="lab-jn-acoes"><button type="button" class="lab-bt sm" data-jn-p="${esc((ps[i - 1] || {}).id || '')}"${i ? '' : ' disabled'}>↑ ${T('passo anterior', 'previous step')}</button><button type="button" class="lab-bt sm" data-jn-p="${esc((ps[i + 1] || {}).id || '')}"${i < ps.length - 1 ? '' : ' disabled'}>↓ ${T('próximo passo', 'next step')}</button><a class="lab-bt sm" href="#${esc(p.id)}">${T('Ler no detonado', 'Read in the walkthrough')} ↗</a></p>`;
}

function jnDetalhe(pr, comp){
  const c = JN.cap, n = jnCapsN(), ps = jnDoCap(c), vis = jnVis(c), wc = (C.D.walk.caps || {})[c] || {};
  const nav = `<p class="lab-jn-nav"><button type="button" class="lab-bt sm" data-jn-cap="${c - 1}"${c > 1 ? '' : ' disabled'}>← ${c > 1 ? T('capítulo', 'chapter') + ' ' + (c - 1) : T('início', 'start')}</button><button type="button" class="lab-bt sm" data-jn-cap="${c + 1}"${c < n ? '' : ' disabled'}>${c < n ? T('capítulo', 'chapter') + ' ' + (c + 1) : T('fim', 'end')} →</button></p>`;
  if(!vis) return `<div class="lab-jn-det"><header class="lab-jn-cab"><p class="lab-kicker">${T('Capítulo', 'Chapter')} ${c} ${T('de', 'of')} ${n}</p><h3 class="lab-rs-h2">${T('Capítulo oculto para evitar spoilers', 'Chapter hidden to avoid spoilers')}</h3>${nav}</header>
    <p class="lab-p">${T('Os textos dos capítulos', 'The texts of chapters')} ${S.cap + 1}–${S.capMax} ${T('estão ocultos. Os números continuam visíveis na linha do tempo.', 'are hidden. The numbers stay visible on the timeline.')}</p>
    <p><button type="button" class="lab-bt pri" data-lab="spo-tudo">${T('Mostrar a história até o fim', 'Show the story to the end')}</button></p></div>`;
  const p = ps.find(x => x.id === JN.passo) || ps[0]; JN.passo = p ? p.id : null;
  let lugar = null;
  const fluxo = ps.map((x, i) => { const [ico, cor] = JN_TIPO[x.tipo] || ['•', '#888'], novo = x.lugar !== lugar; lugar = x.lugar;
    return `${novo ? `<li class="lab-jn-lugar" aria-hidden="true"><span style="--c:${jnPlan(x.planeta)[0]}">${esc(x.lugar || '')}</span></li>` : ''}<li><button type="button" class="lab-jn-no${x.id === JN.passo ? ' sel' : ''}${JN.tipo && x.tipo !== JN.tipo ? ' apaga' : ''}" data-jn-p="${esc(x.id)}" aria-pressed="${x.id === JN.passo}"><span class="lab-jn-ico" style="--c:${cor}">${ico}</span><span class="lab-jn-no-t"><b>${i + 1}. ${esc(C.L(x.t))}</b><small>${esc(jnTipoNome(x.tipo))}</small></span></button></li>`; }).join('');
  // perfil do capítulo: tipos de mudança mais frequentes entre os episódios da rota principal
  const cr = (comp || []).find(r => Number(r.chapter) === c), perfil = cr ? CODS.map(k => [k, nv(cr[k]) || 0]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 4) : [];
  const deps = (pr || []).map(r => ({r, a: (S.byId.get(r.source) || {}).chapter, b: (S.byId.get(r.target) || {}).chapter})).filter(d => d.a && d.b && d.a !== d.b);
  const dLi = d => `<li class="${JN.dep === d.r.rel_id ? 'on' : ''}">${chipK(d.r.classe)} <b>${T('Cap.', 'Ch.')} ${d.a} → ${d.b}</b> · ${jnVis(d.a) && jnVis(d.b) ? esc(jnLimpa(d.r.produto)) : T('oculto (spoiler)', 'hidden (spoiler)')}<br><span class="lab-mini">${ecp(d.r.source)} → ${ecp(d.r.target)} · ${num(nv(d.r.distancia_assinada))} ${T('episódios de distância', 'episodes apart')}</span></li>`;
  const vem = deps.filter(d => d.b === c), vai = deps.filter(d => d.a === c);
  const ref = S.ref.filter(e => e.chapter === c), mc = (S.met.chapters || []).find(x => x.chapter === c) || {};
  return `<div class="lab-jn-det">
    <header class="lab-jn-cab"><p class="lab-kicker">${T('Capítulo', 'Chapter')} ${c} ${T('de', 'of')} ${n} · ${[...new Set(ps.map(x => jnPlan(x.planeta)[1]))].join(' · ')}</p>
      <h3 class="lab-rs-h2">${esc(capNome(c))}</h3>${wc.obj ? `<p class="lab-jn-obj"><b>${T('O que acontece:', 'What happens:')}</b> ${jnTxt(C.L(wc.obj))}</p>` : ''}${nav}</header>
    <div class="lab-jn-corpo">
      <div><p class="lab-mini">${T('Os passos do detonado, na ordem. Cada um é um nó do fluxograma; a faixa colorida marca o lugar.', 'The walkthrough steps, in order. Each is a node of the flowchart; the coloured tag marks the place.')}</p><ol class="lab-jn-fluxo">${fluxo}</ol></div>
      <aside class="lab-card lab-jn-card" aria-live="polite">${jnCard(p)}</aside>
    </div>
    <div class="lab-dois lab-jn-mais">
      ${wc.ctg ? `<div class="lab-card"><h4 class="lab-h4">${T('O que este capítulo ensina a quem joga', 'What this chapter teaches the player')}</h4><p>${jnTxt(C.L(wc.ctg))}</p><p class="lab-mini">${estatuto('hip')} ${T('Leitura do arranjo programado; dizer que algo reforça ou pune exige observar jogadores.', 'A reading of the programmed arrangement; saying something reinforces or punishes requires observing players.')}</p></div>` : ''}
      <div class="lab-card"><h4 class="lab-h4">${T('O que mais muda neste capítulo', 'What changes most in this chapter')}</h4>
        ${perfil.length ? `<div class="lab-jn-perfil">${perfil.map(([k, v]) => `<div><span>${esc(JN_COD[k] ? JN_COD[k][en() ? 1 : 0] : codNome(k))} <small>(${k})</small></span><span class="lab-jn-bar"><i style="width:${Math.min(100, v)}%;background:${COD[k].cor}"></i></span><b>${num(v, 0)}%</b></div>`).join('')}</div>
          <p class="lab-mini">${T('Parte dos', 'Share of the')} ${num(cr.N)} ${T('episódios da rota principal deste capítulo que tem cada tipo de mudança. Um episódio pode ter vários.', 'main-route episodes in this chapter that carry each kind of change. One episode can have several.')} ${sig('codigos', 'ⓘ')}</p>`
          : `<p class="lab-mini">${T('Este capítulo não tem episódios na rota principal, então não há perfil. Isso não quer dizer que nada aconteça nele.', 'This chapter has no main-route episodes, so there is no profile. That does not mean nothing happens in it.')}</p>`}
        <p class="lab-mini">${num(mc.total || 0)} ${T('episódios registrados', 'recorded episodes')} · ${num(mc.reviewed || 0)} ${T('já lidos em detalhe', 'already read in detail')}</p>
        <p class="lab-jn-acoes">${ref.length ? `<a class="lab-bt sm" href="${lk('trilhas', null, {a: ref[0].position, b: ref[ref.length - 1].position})}">${T('Ver na partitura', 'See on the score')}</a>` : ''}<a class="lab-bt sm" href="${lk('rede', null, {c0: c, c1: c})}">${T('Ver os episódios na rede', 'See the episodes in the network')}</a></p></div>
    </div>
    ${vem.length || vai.length ? `<div class="lab-dois lab-jn-mais">
      <div class="lab-card"><h4 class="lab-h4">${T('Vem de capítulos anteriores', 'Comes from earlier chapters')}</h4>${vem.length ? `<ul class="lab-jn-deps">${vem.map(dLi).join('')}</ul>` : `<p class="lab-mini">${T('Nenhuma dependência documentada chega de outro capítulo.', 'No documented dependency arrives from another chapter.')}</p>`}</div>
      <div class="lab-card"><h4 class="lab-h4">${T('Segue para capítulos seguintes', 'Carries on to later chapters')}</h4>${vai.length ? `<ul class="lab-jn-deps">${vai.map(dLi).join('')}</ul>` : `<p class="lab-mini">${T('Nenhuma dependência documentada sai para outro capítulo.', 'No documented dependency leaves for another chapter.')}</p>`}</div></div>` : ''}
  </div>`;
}

function jornadaHTML(){
  const tipos = Object.keys(JN_TIPO).filter(t => jnPassos().some(p => p.tipo === t));
  return `<section class="lab-jn" id="rs-jornada" aria-labelledby="rs-jn-h">
    <h2 class="lab-rs-h2" id="rs-jn-h">${T('A história inteira, passo a passo', 'The whole story, step by step')}</h2>
    <p class="lab-p">${T(`O jogo tem ${jnCapsN()} capítulos e o detonado o divide em ${jnPassos().length} passos. Escolha um capítulo na linha do tempo: os passos dele aparecem como um fluxograma. Clique num passo para ver o que está na tela antes, o que o jogador faz e o que muda depois. As curvas acima da linha ligam capítulos: algo conseguido num é exigido (linha cheia) ou ajuda (tracejada) noutro.`, `The game has ${jnCapsN()} chapters and the walkthrough splits it into ${jnPassos().length} steps. Pick a chapter on the timeline: its steps appear as a flowchart. Click a step to see what is on screen before, what the player does and what changes after. The curves above the line link chapters: something obtained in one is required (solid line) or helps (dashed) in another.`)}</p>
    <div class="lab-jn-filtros" role="group" aria-label="${T('Destacar um tipo de passo', 'Highlight a kind of step')}"><span class="lab-mini">${T('Destacar:', 'Highlight:')}</span><button type="button" class="lab-chip-sel" style="--c:#C9D6E0" aria-pressed="${!JN.tipo}" data-jn-tipo="">${T('tudo', 'everything')}</button>${tipos.map(t => `<button type="button" class="lab-chip-sel" style="--c:${JN_TIPO[t][1]}" aria-pressed="${JN.tipo === t}" data-jn-tipo="${t}">${JN_TIPO[t][0]} ${esc(jnTipoNome(t))}</button>`).join('')}</div>
    <div id="lab-jn-linha"></div>
    <p class="lab-jn-leg lab-mini">${Object.values(JN_PLAN).map(([c, nm]) => `<span><i style="background:${c}"></i>${nm}</span>`).join('')}<span><i style="background:#46698A"></i>${T('entre planetas', 'between planets')}</span><span>${T('· a faixa no topo de cada capítulo mostra por onde os passos passam', '· the strip atop each chapter shows where its steps take place')}</span></p>
    <div id="lab-jn-det"></div>
    ${sobre({n: `${jnPassos().length} ${T('passos do detonado', 'walkthrough steps')}`, fonte: ['assets/data/psg1.json (walk)', 'modulos/bgre29/Precorrentes_referencia_v29.tsv', 'modulos/bgre29/Composicao_capitulos_v29.tsv'], limite: T('Os passos e seus textos são os do detonado; descrevem o arranjo que o jogo programa, não o que alguém jogou. As curvas entre capítulos são só as dependências documentadas com as duas pontas na rota principal.', 'The steps and their texts are the walkthrough’s; they describe what the game arranges, not what anyone played. The curves between chapters are only the documented dependencies with both ends on the main route.')})}
  </section>`;
}

function jornadaLiga(sec, pr, comp, q){
  if(!sec) return;
  if(q){ const c = Number(q.get('cap')); if(c >= 1 && c <= jnCapsN()) JN.cap = c; const p = q.get('passo'); if(p && jnPassos().some(x => x.id === p)){ JN.passo = p; JN.cap = jnPassos().find(x => x.id === p).ch; } }
  const desenha = (foco) => {
    $('#lab-jn-linha', sec).innerHTML = jnLinha(pr);
    $('#lab-jn-det', sec).innerHTML = jnDetalhe(pr, comp);
    const sel = $('.lab-jn-c.sel', sec); if(sel){ const sc = $('.lab-jn-scroll', sec); const r = sel.offsetLeft - sc.clientWidth / 2 + sel.clientWidth / 2; sc.scrollLeft = Math.max(0, r); }
    if(foco) { const f = $(foco, sec); if(f) f.focus({preventScroll: true}); }
  };
  const url = () => { try { trocaURL('resumo', null, JN.passo ? {passo: JN.passo} : {cap: JN.cap}); } catch(e){} };
  const vaiCap = c => { if(c < 1 || c > jnCapsN()) return; if(c !== JN.cap){ JN.cap = c; JN.passo = null; JN.dep = null; } desenha(`[data-jn-cap="${c}"].lab-jn-c`); url(); };
  sec.addEventListener('click', ev => {
    const b = ev.target.closest('[data-jn-cap],[data-jn-p],[data-jn-tipo],[data-jn-dep]'); if(!b || b.disabled) return;
    if(b.dataset.jnTipo !== undefined){ JN.tipo = b.dataset.jnTipo; $$('[data-jn-tipo]', sec).forEach(x => x.setAttribute('aria-pressed', String(x === b))); desenha(); return; }
    if(b.dataset.jnDep){ const d = (pr || []).find(r => r.rel_id === b.dataset.jnDep); if(d){ JN.dep = d.rel_id; JN.cap = (S.byId.get(d.source) || {}).chapter || JN.cap; JN.passo = null; desenha(); const li = $('.lab-jn-deps li.on', sec); if(li) li.scrollIntoView({block: 'nearest', behavior: 'smooth'}); url(); } return; }
    if(b.dataset.jnCap){ vaiCap(Number(b.dataset.jnCap)); return; }
    if(b.dataset.jnP){ JN.passo = b.dataset.jnP; const no = b.classList.contains('lab-jn-no'); $('#lab-jn-det', sec).innerHTML = jnDetalhe(pr, comp); const f = $(`.lab-jn-no[data-jn-p="${JN.passo}"]`, sec); if(f && no) f.focus({preventScroll: true}); if(!no){ const card = $('.lab-jn-card', sec); if(card && card.getBoundingClientRect().top < 60) card.scrollIntoView({block: 'start', behavior: 'smooth'}); } url(); }
  });
  sec.addEventListener('keydown', ev => {
    const t = ev.target;
    if(t.classList.contains('lab-jn-c') && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')){ ev.preventDefault(); vaiCap(JN.cap + (ev.key === 'ArrowRight' ? 1 : -1)); }
    if(t.classList.contains('lab-jn-no') && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')){ ev.preventDefault(); const ps = jnDoCap(JN.cap), i = ps.findIndex(x => x.id === JN.passo), j = i + (ev.key === 'ArrowDown' ? 1 : -1); if(ps[j]){ JN.passo = ps[j].id; $('#lab-jn-det', sec).innerHTML = jnDetalhe(pr, comp); const f = $(`.lab-jn-no[data-jn-p="${JN.passo}"]`, sec); if(f) f.focus(); url(); } }
    if(t.matches && t.matches('path[data-jn-dep]') && (ev.key === 'Enter' || ev.key === ' ')){ ev.preventDefault(); t.dispatchEvent(new MouseEvent('click', {bubbles: true})); }
  });
  desenha();
}


/* ======================================================= RESUMO: a porta de entrada do Laboratório
   Textos em assets/lab/resumo.json (camada editorial); números calculados do release ativo;
   hipóteses e limites lidos da Matriz_alegacoes_v32. */
const RS = {termo: 'A', cen: 0, codJan: new Set(['X', 'R', 'I', 'C']), w: 31, arco: null};
const preenche = (s, v) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? `<b class="lab-rs-num">${v[k]}</b>` : m);
function rsAlegacao(a){
  if(!a) return '';
  return `<dl class="lab-rs-aleg"><div><dt>${T('O que os dados mostram', 'What the data show')}</dt><dd>${expande(a.evidencia)}</dd></div>
    <div class="h"><dt>${T('Hipótese candidata', 'Candidate hypothesis')}</dt><dd>${expande(a.interpretacao_candidata)}</dd></div>
    <div class="x"><dt>${T('O que não se pode afirmar', 'What cannot be claimed')}</dt><dd>${expande(a.nao_afirmar)}</dd></div></dl>`;
}
V.resumo = {
  async render(el, arg, q){
    const ok = p => p.catch(() => null);
    const [R, aleg, sens, pr, baus, trans, vtr, ori, cl, folhas] = await Promise.all([
      getJSON(BASE + 'resumo.json', {cache: 'no-cache'}).catch(() => null), ok(tab('bgre32', 'Matriz_alegacoes_v32')), ok(tab('bgre32', 'Sensibilidade_informacional_v32')),
      ok(tab('bgre29', 'Precorrentes_referencia_v29')), ok(tab('bgre23', 'Baus_monetarios_v23')), ok(tab('bgre23', 'Transacoes_v23')), ok(tab('arc09', 'Trilha_ordinal_verbal_v09')),
      ok(tab('arc09', 'Orientacoes_v09')), ok(tab('p17v02', 'Classes_v02')), ok(tab('bgre26', 'Folhas_v26'))]);
    const comp = await ok(tab('bgre29', 'Composicao_capitulos_v29'));
    if(!R){ location.replace(lk('rede')); return; }
    const D = await FAM.hist.carrega(), m = S.met;
    const cont = CODS.reduce((o, k) => { o[k] = S.ref.filter(e => (e.historical_codes || []).includes(k)).length; return o; }, {});
    const s0 = (sens || [])[0] || {};
    const arcoPote = (pr || []).find(x => x.source === 'C06-037' && x.target === 'C10-105');
    let cred = 0, gasto = 0;
    (baus || []).filter(b => b.reference === '1' && b.mask_E14 === '1').forEach(b => { cred += nv(b.amount_M) || 0; });
    (trans || []).filter(t => t.category === 'compra/serviço quantificado' && t.layer === 'ref').forEach(t => { gasto += nv(t.amount_M) || 0; });
    const vRef = (vtr || []).filter(r => r.verbal_canonico === '1'), vI = vRef.filter(r => r.I_historico === '1');
    const val = {registros: num(m.records), relacoes: num(m.edges), ref: num(S.ref.length), revisados: num(m.reviewed),
      X: num(cont.X), R: num(cont.R), P: num(cont.P), B: num(cont.B),
      p_obs: s0.p_I_I_interno ? num(100 * s0.p_I_I_interno, 1) + '%' : null, p_esp: s0.razao_expectativas_permutacao ? num(100 * s0.razao_expectativas_permutacao, 1) + '%' : null,
      dist: arcoPote ? num(nv(arcoPote.distancia_assinada)) : null, cred: num(cred), gasto: num(gasto), v: num(vRef.length), vi: num(vI.length),
      dungeons: num(m.dungeons), folhas: num((folhas || []).length), classes: num((cl || []).length), ra: null};
    try { val.ra = num((await tab('bgre30', 'Catalogo_RA_v30')).length); } catch(e){}
    const A = Object.fromEntries((aleg || []).map(a => [a.resultado, a]));
    const ex = S.byId.get(R.exemplo);
    const outro = R.escrito_para_release && R.escrito_para_release !== S.relId;
    el.innerHTML = `<div class="lab-rs">
      <header class="lab-rs-hero"><canvas class="lab-hero-cv" aria-hidden="true"></canvas><div class="in lab-rs-hero-in">
        <p class="lab-kicker">${T('LABORATÓRIO CRIACOM · PHANTASY STAR GENERATION:1', 'CRIACOM LAB · PHANTASY STAR GENERATION:1')}</p>
        <h1 class="lab-h1">${T('Entre na rede<br>das contingências!', 'Enter the network<br>of contingencies!')}</h1>
        <p class="lab-rs-abre">${preenche(C.L(R.abertura), val)}</p>
        <p class="lab-hero-bt"><a class="lab-bt pri lab-bt-xl" href="${lk('rede')}">${T('Entrar na rede inteira', 'Enter the whole network')} →</a><a class="lab-bt" href="#rs-jornada">${T('Percorrer a história', 'Walk through the story')} ↓</a><a class="lab-bt" href="#rs-achados">${T('Ler os achados', 'Read the findings')} ↓</a></p></div></header>
      <div class="in">
      <section class="lab-rs-como"><div><h2 class="lab-rs-h2">${T('Como ler', 'How to read it')}</h2><p>${C.L(R.como_ler)}</p></div>
        ${ex && ex.arc ? `<div class="lab-rs-arc"><p class="lab-mini">${ecp(ex.id)} · ${oculta(ex, ex.context)}</p><div class="lab-rs-tri" role="tablist">${['A', 'R', 'C'].map(k => `<button type="button" role="tab" class="lab-rs-t lab-termo-${k}" aria-selected="${RS.termo === k}" data-rs-t="${k}"><span class="lab-termo-l">${k}</span><span>${oculta(ex, ex.arc[k])}</span></button>`).join('<span class="lab-seta" aria-hidden="true">→</span>')}</div><p class="lab-rs-tdesc" id="lab-rs-tdesc" aria-live="polite">${esc(C.L(R.termos[RS.termo]))}</p></div>` : ''}</section>
      ${jornadaHTML()}
      <section id="rs-achados">${R.achados.map((a, i) => `<article class="lab-rs-ach" id="rs-${esc(a.id)}"><div class="lab-rs-txt"><p class="lab-rs-n">${pz(i + 1)}</p><h2 class="lab-rs-h2">${esc(C.L(a.titulo))}</h2><p>${preenche(C.L(a.texto), val)}</p>${rsAlegacao(A[a.alegacao])}<p><a class="lab-bt sm" href="${lk(a.estacao)}">${T('Aprofundar', 'Go deeper')} →</a></p></div><div class="lab-rs-fig" id="rs-fig-${esc(a.id)}"></div></article>`).join('')}</section>
      <section class="lab-rs-tambem"><h2 class="lab-rs-h2">${T('Também no laboratório', 'Also in the lab')}</h2><div class="lab-estacoes">${R.tambem.map(t => `<a class="lab-estacao" href="${lk(t.estacao)}"><span class="lab-est-ico" aria-hidden="true">${(ESTACOES.find(x => x[0] === t.estacao) || [0, '•'])[1]}</span><b>${esc(C.L(t.titulo))}</b><span>${preenche(C.L(t.texto), val)}</span></a>`).join('')}</div></section>
      <section class="lab-rs-lim"><h2 class="lab-rs-h2">${T('O que ainda não sabemos', 'What we do not know yet')}</h2><ul>${R.limites.map(l => `<li>${preenche(C.L(l), val)}</li>`).join('')}</ul>${outro ? `<p class="lab-mini">${T('Textos escritos para o release', 'Texts written for release')} ${esc(R.escrito_para_release)}; ${T('números do release', 'numbers from release')} ${esc(S.relId)}.</p>` : ''}</section>
      <section class="lab-rs-cta"><h2>${T('Pronto para a rede inteira?', 'Ready for the whole network?')}</h2><p>${T(`${ESTACOES.length} estações, ${num(m.records)} episódios, ${num(m.edges)} relações e todos os dados para baixar.`, `${ESTACOES.length} stations, ${num(m.records)} episodes, ${num(m.edges)} relations and every dataset to download.`)}</p><p class="lab-hero-bt"><a class="lab-bt pri lab-bt-xl" href="${lk('rede')}">${T('Entrar na rede inteira', 'Enter the whole network')} →</a><a class="lab-bt" href="#bgd">${T('Fichas de game design (BGD)', 'Game design cards (BGD)')}</a></p>
        <p class="lab-mini">${T('Pesquisa em andamento do CRIACOM (UEL). Release', 'Ongoing CRIACOM (UEL) research. Release')} ${esc(S.relId)} · ${esc(fontesVersao())}</p></section>
      </div></div>`;
    // fundo: galáxia real, girando devagar
    jornadaLiga($('#rs-jornada', el), pr, comp, q);
    $$('a[href^="#rs-"]', el).forEach(a => { a.onclick = ev => { const alvo = $(a.getAttribute('href'), el); if(!alvo) return; ev.preventDefault(); alvo.scrollIntoView({behavior: 'smooth', block: 'start'}); }; });
    if(q && (q.get('cap') || q.get('passo'))) setTimeout(() => { const j = $('#rs-jornada', el); if(j) j.scrollIntoView({block: 'start'}); }, 60);
    const G0 = Galaxia($('.lab-hero-cv', el), {modo: 'deco'}); G0.setDados(S.eps.filter(e => e.active), S.edges.filter(e => e.kind !== 'ORD')); G0.resize();
    // 01 partitura
    const fP = $('#rs-fig-partitura', el);
    if(fP){ fP.innerHTML = `<div class="lab-tr-detw"><canvas class="lab-tr-det" aria-label="${T('Partitura dos tipos de mudança ao longo da rota principal', 'Score of kinds of change along the main route')}"></canvas><div class="lab-dica" hidden></div></div><p class="lab-mini">${estatuto('doc')} ${fontes(['modulos/bgre29/Matriz_binaria_v29.tsv'])}</p>`;
      const cv = $('canvas', fP), dica = $('.lab-dica', fP), N = S.ref.length; const save = TR.sel; TR.sel = null;
      const curto = {X: T('transição', 'transition'), R: T('produção', 'production'), G: T('condição', 'condition'), I: T('informação', 'information'), C: T('troca', 'exchange'), V: T('proteção', 'protection'), B: T('bloqueio', 'block'), P: T('perda', 'loss'), E: T('suspensão', 'suspension')};
      const geo = pintaPartitura(cv, Object.assign({}, D, {rows: D.rows.map(r => Object.assign({}, r, {nome: r.k + ' ' + curto[r.k]}))}), 1, N, {rh: 15}); TR.sel = save;
      cv.onmousemove = ev => { const r = cv.getBoundingClientRect(), x = ev.clientX - r.left - geo.lab; if(x < 0){ dica.hidden = true; return; } const p = Math.min(N, 1 + Math.floor(x / geo.cw)), e = S.porPos[p]; const on = CODS.filter(k => D.val(k, p) === 1); dica.innerHTML = `<b>#${p} · ${esc(e.id)}</b> · ${capTag(e.chapter)}<br>${oculta(e, e.context)}<br><span class="lab-mini">${on.map(k => k + ' ' + (en() ? COD[k].en : COD[k].pt)).join(' · ') || '—'}</span>`; dica.hidden = false; dica.style.left = Math.min(r.width - 240, ev.clientX - r.left + 12) + 'px'; dica.style.top = (ev.clientY - r.top + 12) + 'px'; };
      cv.onmouseleave = () => { dica.hidden = true; }; cv.onclick = ev => { const r = cv.getBoundingClientRect(), x = ev.clientX - r.left - geo.lab; if(x >= 0) location.hash = ecpHref(S.porPos[Math.min(N, 1 + Math.floor(x / geo.cw))].id); }; }
    // 02 blocos informacionais: observado × esperado, com os quatro cenários de sensibilidade
    const fB = $('#rs-fig-blocos', el);
    const blocos = () => { if(!fB || !sens || !sens.length) return; const c = sens[RS.cen], obs = nv(c.p_I_I_interno) * 100, esp = nv(c.razao_expectativas_permutacao) * 100, max = Math.max(60, obs * 1.15);
      const nome = {S0_normalizada: T('base normalizada', 'normalised base'), S1_sem_X_puro: T('sem transições puras', 'without pure transitions'), S2_sem_automaticos_e_nao_individualizados: T('sem automáticos', 'without automatic events'), S3_ambos: T('sem os dois', 'without both')};
      fB.innerHTML = `<div class="lab-pills">${sens.map((s2, i) => `<button type="button" class="lab-pill" aria-selected="${i === RS.cen}" data-rs-cen="${i}">${esc(nome[s2.cenario] || s2.cenario)}</button>`).join('')}</div>
        <div class="lab-rs-barras">${[[T('observado', 'observed'), obs, '#6EA8FF'], [T('esperado se embaralhado', 'expected if shuffled'), esp, '#4C6478']].map(([t, v, cor]) => `<div class="lab-rs-barra"><span>${t}</span><span class="lab-rs-b"><i style="width:${v / max * 100}%;background:${cor}"></i></span><b>${num(v, 1)}%</b></div>`).join('')}</div>
        <p class="lab-mini">${T('Pares dentro do mesmo capítulo em que um episódio com informação (I) é seguido por outro com I', 'Pairs within a chapter in which an information (I) episode is followed by another I')}: ${num(c.I_para_I_interno)} / ${num(c.origens_I_internas)}. ${estatuto('doc')} ${fontes(['modulos/bgre32/Sensibilidade_informacional_v32.tsv'])}</p>`; };
    blocos();
    // 03 dependências: arcos N/F, com o caminho do pote em destaque
    const fD = $('#rs-fig-dependencia', el), pote = new Set((pr || []).filter(x => ['C01-003', 'C06-037', 'C10-092', 'C10-105'].includes(x.target) && ['C01-003', 'C06-037', 'C10-092', 'C01-035'].includes(x.source)).map(x => x.rel_id));
    const dep = () => { if(!fD || !pr) return; const sMO = MO.sel, sJ = MO.janelas; MO.sel = RS.arco; MO.janelas = false; const svg = arcosSVG(pr, [], RS.poteOn ? pote : null); MO.sel = sMO; MO.janelas = sJ;
      const r = RS.arco && pr.find(x => x.rel_id === RS.arco);
      fD.innerHTML = `<div class="lab-mo-arcosw">${svg}</div><p class="lab-ego-bt"><button type="button" class="lab-bt sm" aria-pressed="${!!RS.poteOn}" data-rs-pote>${T('Destacar o caminho do pote', 'Highlight the pot’s path')}</button>${arcoPote ? `<button type="button" class="lab-bt sm" data-rs-arco="${esc(arcoPote.rel_id)}">${T('Maior intervalo', 'Longest span')}</button>` : ''}</p>
        <div class="lab-rs-arco" aria-live="polite">${r ? `${chipK(r.classe)} ${ecp(r.source, true)} → ${ecp(r.target, true)}<br><span class="lab-mini">${linkaIDs(r.justification)} · ${num(nv(r.distancia_assinada))} ${T('posições', 'positions')}</span>` : `<span class="lab-mini">${T('Clique num arco para ler a relação.', 'Click an arc to read the relation.')}</span>`}</div>`; };
    dep();
    // 04 economia
    const fE = $('#rs-fig-economia', el);
    if(fE && baus){ const N = S.ref.length, c = new Array(N + 1).fill(0), d = new Array(N + 1).fill(0);
      baus.filter(b => b.reference === '1' && b.mask_E14 === '1').forEach(b => { const e = S.byId.get(b.ecp_id); if(e && e.position) c[e.position] += nv(b.amount_M) || 0; });
      (trans || []).filter(t => t.category === 'compra/serviço quantificado' && t.layer === 'ref').forEach(t => { const e = S.byId.get(t.id); if(e && e.position && nv(t.amount_M) != null) d[e.position] += nv(t.amount_M); });
      let a = 0, b = 0; const pc = [], pd = []; for(let p = 1; p <= N; p++){ a += c[p]; b += d[p]; pc.push([p, a]); pd.push([p, b]); }
      fE.innerHTML = grafLinhas({series: [{nome: T('dinheiro dos baús', 'chest money'), cor: '#F3C94A', pts: pc, larg: 3}, {nome: T('compras com preço', 'priced purchases'), cor: '#FF6B8B', pts: pd, dash: '6 4', larg: 3}], xMin: 1, xMax: N, yMax: Math.max(a, b) * 1.05, xRot: T('ordem dos episódios', 'episode order'), yRot: T('mesetas', 'meseta'), faixas: faixasCap(), fmtY: v => num(v / 1000) + 'k'}) + legenda([{cor: '#F3C94A', nome: T('créditos de baús (acumulado)', 'chest credits (cumulative)')}, {cor: '#FF6B8B', nome: T('compras com preço (acumulado)', 'priced purchases (cumulative)'), dash: 1}]) + `<p class="lab-mini">${T('Valores nominais; a distância entre as curvas não é o saldo de um jogador.', 'Nominal values; the gap between curves is not a player’s balance.')} ${estatuto('doc')} ${fontes(['modulos/bgre23/Baus_monetarios_v23.tsv', 'modulos/bgre23/Transacoes_v23.tsv'])}</p>`; }
    // 05 verbal
    const fV = $('#rs-fig-verbal', el);
    if(fV && vtr){ const I1 = vtr.filter(r => r.I_historico === '1').length, soV = vRef.length - vI.length, soI = I1 - vI.length;
      const cats = [['orientacao', T('orienta', 'guides')], ['alteracao_estado', T('muda o estado do jogo', 'changes game state')], ['oferta_preco', T('oferece ou dá preço', 'offers or quotes a price')], ['conteudo_nao_individualizado', T('conteúdo não detalhado', 'unspecified content')], ['narrativo', T('narra', 'narrates')], ['consult', 'Consult'], ['bloqueio_recusa', T('recusa ou bloqueia', 'refuses or blocks')]];
      const cnt = cats.map(([k, t]) => [t, vtr.filter(r => r[k] === '1').length]), mx = Math.max(1, ...cnt.map(x => x[1]));
      fV.innerHTML = `<svg class="lab-svg lab-venn" viewBox="0 0 420 200" role="img" aria-label="Venn"><circle cx="160" cy="100" r="88" fill="rgba(180,140,255,.22)" stroke="#B48CFF" stroke-width="2"/><circle cx="262" cy="100" r="74" fill="rgba(110,168,255,.22)" stroke="#6EA8FF" stroke-width="2"/><text x="110" y="106" text-anchor="middle" class="lab-venn-n">${soV}</text><text x="214" y="106" text-anchor="middle" class="lab-venn-n">${vI.length}</text><text x="300" y="106" text-anchor="middle" class="lab-venn-n">${soI}</text><text x="120" y="196" text-anchor="middle" class="lab-svg-eixo">${T('com fala', 'with dialogue')} (${vRef.length})</text><text x="300" y="196" text-anchor="middle" class="lab-svg-eixo">${T('com informação', 'with information')} (${I1})</text></svg>
        <div class="lab-barras">${cnt.map(([t, n]) => `<div class="lab-barra lab-barra-st"><span class="lab-barra-n">${esc(t)}</span><span class="lab-barra-b"><i style="width:${n / mx * 100}%;background:linear-gradient(90deg,#B48CFF,#6EA8FF)"></i></span><b>${n}</b></div>`).join('')}</div>
        <p class="lab-mini">${T('Episódios da rota principal; uma fala pode ter várias funções ao mesmo tempo', 'Main-route episodes; one line can serve several purposes at once')} (${(ori || []).length} ${T('orientações ligadas a ações posteriores', 'guidance links to later actions')}). ${estatuto('doc')} ${fontes(['modulos/arc09/Trilha_ordinal_verbal_v09.tsv'])}</p>`; }
    // 06 ritmo: janela móvel com códigos selecionáveis
    const fR = $('#rs-fig-ritmo', el);
    const ritmo = () => { if(!fR) return; const N = S.ref.length;
      if(!fR.firstChild) fR.innerHTML = `<div class="lab-chips-sel">${['X', 'R', 'G', 'I', 'C', 'V'].map(k => `<button type="button" class="lab-chip-sel" style="--c:${COD[k].cor}" aria-pressed="${RS.codJan.has(k)}" data-rs-cod="${k}">${k} · ${esc(en() ? COD[k].en : COD[k].pt)}</button>`).join('')}</div><div class="lab-rs-g"></div>
        <label class="lab-campo lab-rs-w"><span>${T('Tamanho da janela', 'Window size')} · <b class="lab-rs-wv">${RS.w}</b> ${T('episódios', 'episodes')}</span><input type="range" min="5" max="101" step="2" value="${RS.w}" data-rs-w></label>
        <p class="lab-mini">${estatuto('hip')} ${T('A alternância é uma leitura interpretativa; não mede experiência estética nem periodicidade.', 'The alternation is an interpretive reading; it does not measure aesthetic experience or periodicity.')} ${fontes(['modulos/bgre29/Matriz_binaria_v29.tsv'])}</p>`;
      $$('[data-rs-cod]', fR).forEach(b => b.setAttribute('aria-pressed', String(RS.codJan.has(b.dataset.rsCod))));
      $('.lab-rs-wv', fR).textContent = RS.w;
      const series = CODS.filter(k => RS.codJan.has(k)).map(k => ({nome: k, cor: COD[k].cor, pts: serieJanela(D, k, 1, N, RS.w), larg: 2.4}));
      $('.lab-rs-g', fR).innerHTML = grafLinhas({series, xMin: 1, xMax: N, yMax: 100, xRot: T('ordem dos episódios (não é tempo)', 'episode order (not time)'), yRot: '%', faixas: faixasCap(), fmtY: v => num(v) + '%'}); };
    ritmo();
    el.onclick = ev => {
      const t = ev.target.closest('[data-rs-t],[data-rs-cen],[data-rs-pote],[data-rs-arco],[data-rs-cod],path[data-mo]'); if(!t) return;
      if(t.dataset.rsT){ RS.termo = t.dataset.rsT; $$('[data-rs-t]', el).forEach(b => b.setAttribute('aria-selected', String(b === t))); $('#lab-rs-tdesc', el).textContent = C.L(R.termos[RS.termo]); }
      if(t.dataset.rsCen){ RS.cen = Number(t.dataset.rsCen); blocos(); }
      if(t.hasAttribute('data-rs-pote')){ RS.poteOn = !RS.poteOn; dep(); }
      if(t.dataset.rsArco){ RS.arco = t.dataset.rsArco; dep(); }
      if(t.tagName === 'path' && t.dataset.mo){ RS.arco = t.dataset.mo; dep(); }
      if(t.dataset.rsCod){ const k = t.dataset.rsCod; RS.codJan.has(k) ? RS.codJan.delete(k) : RS.codJan.add(k); ritmo(); }
    };
    el.oninput = ev => { if(ev.target.hasAttribute('data-rs-w')){ RS.w = Number(ev.target.value); clearTimeout(RS.tm); RS.tm = setTimeout(ritmo, 60); } };
  }
};


/* ======================================================= REDE */
// Projeções v0.27 (A–E): classes de inclusão analíticas, não estratos de certeza e não equivalentes às classes P14.
const PROJ = {
  A: {grupos: ['instrumental rotulada'], pt: 'Recorte A · só recursos, habilitações e proteções', en: 'Cut A · resources, enabling and protection only', cen: 'A_nucleo'},
  B: {grupos: ['instrumental rotulada', 'orientacao'], pt: 'Recorte B · A + orientações', en: 'Cut B · A + guidance', cen: 'B_nucleo_orientacao'},
  C: {grupos: ['instrumental rotulada', 'orientacao', 'possivel/candidata/alternativa instrumental'], pt: 'Recorte C · B + relações candidatas e alternativas', en: 'Cut C · B + candidate and alternative relations', cen: 'C_ampliado'},
  D: {grupos: null, pt: 'Recorte D · todas, menos a ordem da rota', en: 'Cut D · everything except route order', cen: 'D_nao_sequencial'},
  E: {grupos: null, ord: true, pt: 'Recorte E · tudo, inclusive a ordem da rota', en: 'Cut E · everything, including route order', cen: 'E_rede_integral'}
};
const R = {p: 'D', k: new Set(['N', 'F', 'U', 'AUTO', 'FORA']), h: 1, dir: 'ambos', camadas: new Set(['ref', 'opt', 'branch']), c0: 1, c1: 99, ego: null, cam: null};
let GR = null;
function grupoDe(e){ return S.grupos ? S.grupos.get(e.p14) : null; }
function arestasFiltradas(){
  const P = PROJ[R.p];
  return S.edges.filter(e => {
    if(e.kind === 'ORD'){ if(!(P.ord && R.k.has('ORD'))) return false; }
    else { if(!R.k.has(e.kind)) return false; if(P.grupos && !P.grupos.includes(grupoDe(e))) return false; }
    const a = S.byId.get(e.source), b = S.byId.get(e.target);
    return a && b && R.camadas.has(a.layer) && R.camadas.has(b.layer) && a.chapter >= R.c0 && a.chapter <= R.c1 && b.chapter >= R.c0 && b.chapter <= R.c1;
  });
}
function nosVisiveis(){ return S.eps.filter(e => e.active && R.camadas.has(e.layer) && e.chapter >= R.c0 && e.chapter <= R.c1); }
function ego(id, arestas, h, dir){
  const nos = new Set([id]); let fronteira = [id];
  const sai = new Map(), entra = new Map();
  for(const e of arestas){ (sai.get(e.source) || sai.set(e.source, []).get(e.source)).push(e); (entra.get(e.target) || entra.set(e.target, []).get(e.target)).push(e); }
  for(let i = 0; i < h; i++){
    const prox = [];
    for(const n of fronteira){
      if(dir !== 'entrada') for(const e of sai.get(n) || []) if(!nos.has(e.target)){ nos.add(e.target); prox.push(e.target); }
      if(dir !== 'saida') for(const e of entra.get(n) || []) if(!nos.has(e.source)){ nos.add(e.source); prox.push(e.source); }
    }
    fronteira = prox;
  }
  return {nos, arestas: new Set(arestas.filter(e => nos.has(e.source) && nos.has(e.target)))};
}
function caminho(a, b, arestas){   // menor caminho dirigido no grafo filtrado = alcançabilidade, não necessidade lógica
  const sai = new Map(); for(const e of arestas){ if(!sai.has(e.source)) sai.set(e.source, []); sai.get(e.source).push(e); }
  const pai = new Map([[a, null]]), fila = [a];
  while(fila.length){ const n = fila.shift(); if(n === b) break; for(const e of sai.get(n) || []) if(!pai.has(e.target)){ pai.set(e.target, e); fila.push(e.target); } }
  if(!pai.has(b)) return null;
  const nos = [b], ar = []; let x = b; while(pai.get(x)){ const e = pai.get(x); ar.unshift(e); x = e.source; nos.unshift(x); }
  return {nos, ar};
}
function lerParamsRede(q, arg){
  if(q.get('p') && PROJ[q.get('p')]) R.p = q.get('p');
  if(q.get('k') != null) R.k = new Set(q.get('k').split(',').filter(k => KIND[k]));
  if(q.get('h')) R.h = Math.max(1, Math.min(3, Number(q.get('h')) || 1));
  if(q.get('dir')) R.dir = ['ambos', 'saida', 'entrada'].includes(q.get('dir')) ? q.get('dir') : 'ambos';
  if(q.get('c0')) R.c0 = Number(q.get('c0')) || 1; if(q.get('c1')) R.c1 = Number(q.get('c1')) || 99;
  if(q.get('cam')) R.camadas = new Set(q.get('cam').split(',').filter(x => ['ref', 'opt', 'branch'].includes(x)));
  R.ego = arg && S.byId.has(arg) ? arg : (q.get('ego') && S.byId.has(q.get('ego')) ? q.get('ego') : R.ego);
  R.cam = q.get('caminho') ? q.get('caminho').split('>') : null;
}
function salvaRede(){
  const p = {p: R.p, k: [...R.k].join(','), h: R.h, dir: R.dir};
  if(R.ego) p.ego = R.ego; if(R.c0 > 1) p.c0 = R.c0; if(R.c1 < S.capMax) p.c1 = R.c1;
  if(R.camadas.size < 3) p.cam = [...R.camadas].join(',');
  if(R.cam) p.caminho = R.cam.join('>');
  trocaURL('rede', null, p);
}
function chipK(k){ const K = KIND[k] || KIND.U, g = glo(k); return `<span class="lab-chipk" style="--c:${K.cor}" title="${esc(g[0] + ': ' + g[1])}"><i class="d-${k}"></i>${esc(K.curto ? C.L(K.curto) : k)}</span>`; }
function linhaRel(e, lado){
  const o = lado === 'saida' ? e.target : e.source;
  return `<li>${chipK(e.kind)} ${lado === 'saida' ? '→' : '←'} ${ecp(o, true)}<span class="lab-rel-tipo">${esc(e.type)}</span>${e.justification ? `<span class="lab-rel-just">${linkaIDs(e.justification)}</span>` : ''}</li>`;
}
async function painelRede(el){
  const box = $('#lab-rede-painel', el); if(!box) return;
  const id = R.ego, e = id && S.byId.get(id);
  if(!e){ box.innerHTML = `<div class="lab-painel-vazio"><p>${T('Clique num ponto da galáxia ou busque um episódio por ID ou texto.', 'Click a point in the galaxy or search an episode by ID or text.')}</p><p class="lab-mini">${T('Cada ponto é um episódio. Dourado: já lido em antecedente, resposta e consequente. Ciano: episódio da rota principal com ligações. Cinza: da rota principal, sem ligações neste filtro. Violeta: opcional. Laranja: caminho alternativo.', 'Each point is an episode. Gold: already read as antecedent, response and consequent. Cyan: main-route episode with links. Grey: main-route episode without links in this filter. Violet: optional. Orange: alternative path.')}</p></div>`; return; }
  const ar = arestasFiltradas(), sai = ar.filter(x => x.source === id), entra = ar.filter(x => x.target === id);
  const todasS = (S.out.get(id) || []).filter(x => x.kind !== 'ORD').length, todasE = (S.inn.get(id) || []).filter(x => x.kind !== 'ORD').length;
  const logica = (await tab('bgre28', 'Logica_condicional_v28').catch(() => [])).filter(l => l.alvo === id || l.ids.split(';').includes(id));
  box.innerHTML = `<div class="lab-ego-cab"><p class="lab-mini">${capTag(e.chapter)} · ${camadaNome(e.layer)}${e.position ? ' · ' + T(e.position + 'º episódio da rota', 'episode no. ' + e.position + ' on the route') : ''}${e.active ? '' : ' · ' + T('inativo', 'inactive')}</p>
    <h3>${esc(e.id)}</h3><p class="lab-ego-ctx">${oculta(e, e.context)}</p></div>
    ${e.arc ? `<div class="lab-arc-mini"><p><b style="color:${COR.A}">${T('Antes', 'Before')}</b> ${oculta(e, e.arc.A)}</p><p><b style="color:${COR.R}">${T('Ação', 'Action')}</b> ${oculta(e, e.arc.R)}</p><p><b style="color:${COR.C}">${T('Depois', 'After')}</b> ${oculta(e, e.arc.C)}</p></div>`
      : `<div class="lab-arc-mini lab-pend"><p>${estatuto('pend')} ${T('Ainda não lido em antecedente, resposta e consequente. Descrição histórica:', 'Not yet read as antecedent, response and consequent. Historical description:')}</p><p><b>${T('resposta', 'response')}</b> ${oculta(e, e.historical.response)}</p><p><b>${T('resultado', 'outcome')}</b> ${oculta(e, e.historical.outcome)}</p></div>`}
    <div class="lab-ego-svg">${egoSVG(id, entra, sai)}</div>
    ${logica.map(l => `<div class="lab-logica"><b>${T('Condição documentada', 'Documented condition')} · ${esc(l.caso)}</b><p>${linkaIDs(l.condicao)} → ${ecp(l.alvo)}</p><p class="lab-mini">${T('Operador', 'Operator')}: ${esc(l.operador)} · ${esc(l.limite)}</p></div>`).join('')}
    <h4>${T('O que este episódio possibilita depois', 'What this episode enables later')} <small>${sai.length} / ${todasS}</small></h4><ul class="lab-rels">${sai.map(x => linhaRel(x, 'saida')).join('') || `<li class="lab-vazio">${T('nenhuma', 'none')}</li>`}</ul>
    <h4>${T('O que veio antes e pesa sobre ele', 'What came before and bears on it')} <small>${entra.length} / ${todasE}</small></h4><ul class="lab-rels">${entra.map(x => linhaRel(x, 'entrada')).join('') || `<li class="lab-vazio">${T('nenhuma', 'none')}</li>`}</ul>
    <p class="lab-ego-bt"><a class="lab-bt pri sm" href="${ecpHref(id)}">${T('Abrir ficha completa', 'Open full card')}</a><button type="button" class="lab-bt sm" data-rede="centra">${T('Centralizar', 'Centre')}</button><button type="button" class="lab-bt sm" data-rede="de">${T('Origem do caminho', 'Path start')}</button><button type="button" class="lab-bt sm" data-rede="ate">${T('Destino do caminho', 'Path end')}</button></p>
    ${!sai.length && !entra.length ? `<p class="lab-mini lab-isol">${T('Sem relações neste filtro. Isolamento reflete a seleção de relações, não ausência de contingências.', 'No relations in this filter. Isolation reflects the relation selection, not an absence of contingencies.')}</p>` : ''}`;
}
function egoSVG(id, entra, sai){
  const w = 340, lin = 22, n = Math.max(entra.length, sai.length, 1), h = Math.min(420, 30 + n * lin);
  const ys = (k, i) => h / 2 + (i - (k - 1) / 2) * Math.min(lin, (h - 20) / Math.max(1, k));
  let s = `<svg viewBox="0 0 ${w} ${h}" class="lab-svg" role="img" aria-label="${T('Vizinhança de 1 salto', '1-hop neighbourhood')}">`;
  const no = (x, y, t, cls) => `<a href="${ecpHref(t)}"><circle cx="${x}" cy="${y}" r="${cls ? 7 : 4.5}" class="${cls || 'lab-svg-no'}"/><text x="${x + (x < w / 2 ? -9 : 9)}" y="${y + 4}" text-anchor="${x < w / 2 ? 'end' : 'start'}" class="lab-svg-eixo">${esc(t)}</text></a>`;
  entra.forEach((e, i) => { const y = ys(entra.length, i), K = KIND[e.kind]; s += `<path d="M110,${y} C150,${y} 140,${h / 2} 163,${h / 2}" stroke="${K.cor}" fill="none" stroke-width="1.6" ${K.dash.length ? `stroke-dasharray="${K.dash.join(' ')}"` : ''}/>` + no(104, y, e.source); });
  sai.forEach((e, i) => { const y = ys(sai.length, i), K = KIND[e.kind]; s += `<path d="M177,${h / 2} C200,${h / 2} 190,${y} 230,${y}" stroke="${K.cor}" fill="none" stroke-width="1.6" ${K.dash.length ? `stroke-dasharray="${K.dash.join(' ')}"` : ''}/>` + no(236, y, e.target); });
  return s + `<circle cx="170" cy="${h / 2}" r="9" class="lab-svg-foco"/></svg>`;
}
function desenhaRede(el){
  const ar = arestasFiltradas(), nos = nosVisiveis();
  GR.setDados(nos, ar);
  let foco = null;
  if(R.ego && S.byId.has(R.ego)){ const g = ego(R.ego, ar, R.h, R.dir); foco = {nos: g.nos, arestas: g.arestas, origem: R.ego, rotulos: g.nos.size < 26 ? [...g.nos] : []}; }
  if(R.cam && R.cam.length === 2){
    const c = caminho(R.cam[0], R.cam[1], ar), box = $('#lab-cam-res', el);
    if(c){ foco = {nos: new Set(c.nos), arestas: new Set(c.ar), origem: R.cam[0], caminho: c.nos, rotulos: c.nos}; if(box) box.innerHTML = `<p>${T('Caminho dirigido com', 'Directed path with')} ${c.ar.length} ${T('relações', 'relations')}:</p><ol class="lab-cam">${c.ar.map(e => `<li>${ecp(e.source)} ${chipK(e.kind)} ${ecp(e.target)} <span class="lab-rel-tipo">${esc(e.type)}</span></li>`).join('')}</ol><p class="lab-mini">${T('Caminho no grafo filtrado indica alcançabilidade. Não afirma necessidade lógica nem uma sequência de jogo.', 'A path in the filtered graph shows reachability. It does not claim logical necessity or a play sequence.')}</p>`; }
    else if(box) box.innerHTML = `<p class="lab-vazio">${T('Nenhum caminho dirigido entre estes episódios neste filtro. Isso não prova independência: a codificação das relações é parcial.', 'No directed path between these episodes in this filter. That does not prove independence: relation coding is partial.')}</p>`;
  }
  GR.foco = foco; GR.draw();
  const incid = new Set(); ar.forEach(e => { incid.add(e.source); incid.add(e.target); });
  const isol = nos.filter(n => !incid.has(n.id)).length;
  const st = $('#lab-rede-st', el);
  if(st) st.innerHTML = `<b>${num(ar.length)}</b> ${T('relações', 'relations')} · <b>${num(new Set(ar.map(e => e.source + '>' + e.target)).size)}</b> ${T('pares', 'pairs')} · <b>${num(nos.length)}</b> ${T('nós visíveis', 'visible nodes')} · <b>${num(incid.size)}</b> ${T('incidentes', 'incident')} · <b>${num(isol)}</b> ${T('isolados', 'isolated')}${foco && !R.cam ? ` · ${T('vizinhança', 'neighbourhood')} <b>${foco.nos.size}</b>` : ''}`;
  $('#lab-rede-tab', el).innerHTML = tabela(ar.map(e => ({id: e.id, origem: e.source, destino: e.target, classe: e.kind, tipo: e.type, justificativa: e.justification, evidencia: e.evidence, limites: e.limits, decisao: e.decision || ''})), [{k: 'origem'}, {k: 'classe', f: r => chipK(r.classe)}, {k: 'destino'}, {k: 'tipo'}, {k: 'justificativa'}, {k: 'evidencia', t: T('evidência', 'evidence')}, ...(ar.some(e => e.decision) ? [{k: 'decisao', t: T('decisão mais recente', 'latest decision')}] : []), {k: 'id', t: 'ID'}], {lim: 120, vazio: T('Nenhuma relação neste filtro. Nada é inventado para preencher.', 'No relations in this filter. Nothing is invented to fill it.')});
  EXP.rede = f => exporta(ar, `bgre_relacoes_${R.p}_${S.relId}`, f, `projeção ${R.p}; classes ${[...R.k].join(',')}; capítulos ${R.c0}-${Math.min(R.c1, S.capMax)}; camadas ${[...R.camadas].join(',')}`);
  painelRede(el);
}
V.rede = {
  async render(el, arg, q){
    lerParamsRede(q, arg);
    if(!S.grupos){ const p14 = await tab('bgre28', 'P14_relacoes_v28'); S.grupos = new Map(p14.map(r => [r.rel_id, r.grupo])); }
    const cen = await tab('bgre27', 'Metricas_cenarios_v27').catch(() => []);
    // conferência: as contagens das projeções reconstruídas aqui devem bater com as da v0.27
    const conf = Object.entries(PROJ).map(([k, P]) => { const n = S.edges.filter(e => P.ord ? true : e.kind !== 'ORD' && (!P.grupos || P.grupos.includes(grupoDe(e)))).length, c = cen.find(x => x.scenario === P.cen); return {k, n, ok: c ? Number(c.typed_edges) === n : null, c}; });
    const opts = S.eps.filter(e => e.active).map(e => `<option value="${esc(e.id)}">${esc(e.id)} · ${e.chapter <= S.cap ? esc(e.context) : T('oculto', 'hidden')}</option>`).join('');
    el.innerHTML = `<div class="in">${cab(T('A rede inteira', 'The whole network') + ` <a href="#laboratorio/resumo" class="lab-volta-rs">${T('← voltar ao resumo', '← back to the summary')}</a>`, T('Cada ponto é um episódio da campanha. A espiral começa no centro (início do jogo) e vai até a borda (final). As linhas ligam episódios em que o resultado de um serve ao outro.', 'Each point is an episode of the campaign. The spiral starts at the centre (game start) and runs to the edge (ending). Lines link episodes in which the result of one serves the other.'), T('ESTAÇÃO 01 · REDE', 'STATION 01 · NETWORK'), [['👀', T('O que você vê', 'What you see'), T('Linhas vermelhas são necessidades (sem o primeiro, o segundo não sai daquele jeito); verdes tracejadas são facilitações (ajudam, mas não são indispensáveis). Pontos dourados já têm a leitura completa.', 'Red lines are necessities (without the first, the second cannot happen that way); dashed green ones are facilitations (they help but are not indispensable). Gold points already have the full reading.')], ['🖱️', T('Experimente', 'Try'), T('Clique num ponto para ver o que ele possibilita e o que exige. Busque “Laconian Pot” ou trace um caminho entre dois episódios no fim da página.', 'Click a point to see what it enables and what it requires. Search “Laconian Pot” or trace a path between two episodes at the bottom of the page.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('Uma ligação é uma proposta a partir de documentos, não algo testado. Um ponto sem linhas não está “desligado” do jogo: só não teve ligação codificada.', 'A link is a proposal from documents, not something tested. A point with no lines is not “disconnected” from the game: it simply has no coded link.')]])}
      <div class="lab-rede-barra">
        <label class="lab-campo lab-campo-busca"><span>${T('Buscar episódio', 'Find episode')}</span><input type="search" list="lab-eps" data-rede="busca" placeholder="${T('ID ou texto (ex.: Laconian Pot)', 'ID or text (e.g. Laconian Pot)')}"><datalist id="lab-eps">${opts}</datalist></label>
        <label class="lab-campo"><span>${T('Quais ligações mostrar', 'Which links to show')} ${sig('recortes', 'ⓘ')}</span><select data-rede="p">${Object.entries(PROJ).map(([k, P]) => `<option value="${k}"${k === R.p ? ' selected' : ''}>${esc(en() ? P.en : P.pt)}</option>`).join('')}</select></label>
        <label class="lab-campo"><span>${T('Alcance da vizinhança', 'Neighbourhood reach')}</span><select data-rede="h">${[1, 2, 3].map(n => `<option value="${n}"${n === R.h ? ' selected' : ''}>${n} ${n > 1 ? T('passos', 'steps') : T('passo', 'step')}</option>`).join('')}</select></label>
        <label class="lab-campo"><span>${T('Direção', 'Direction')}</span><select data-rede="dir">${[['ambos', T('entrada e saída', 'in and out')], ['saida', T('só saída', 'out only')], ['entrada', T('só entrada', 'in only')]].map(([v, t]) => `<option value="${v}"${v === R.dir ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="lab-campo"><span>${T('Capítulos', 'Chapters')}</span><span class="lab-par"><select data-rede="c0">${Array.from({length: S.capMax}, (_, i) => `<option${i + 1 === R.c0 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>–<select data-rede="c1">${Array.from({length: S.capMax}, (_, i) => `<option${i + 1 === Math.min(R.c1, S.capMax) ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></span></label>
      </div>
      <div class="lab-rede-barra lab-rede-barra2"><fieldset class="lab-kinds"><legend>${T('Tipos de ligação', 'Kinds of link')} ${sig('P14', 'ⓘ')}</legend>${KINDS.map(k => `<label class="lab-kind" style="--c:${KIND[k].cor}"><input type="checkbox" data-rede="k" value="${k}"${R.k.has(k) ? ' checked' : ''}${k === 'ORD' && R.p !== 'E' ? ' disabled' : ''}><i class="d-${k}"></i>${esc(en() ? KIND[k].en : KIND[k].pt)}</label>`).join('')}</fieldset>
        <fieldset class="lab-kinds"><legend>${T('Episódios', 'Episodes')}</legend>${[['ref', T('rota principal', 'main route')], ['opt', T('opcionais', 'optional')], ['branch', T('caminhos alternativos', 'alternative paths')]].map(([v, t]) => `<label class="lab-kind"><input type="checkbox" data-rede="cam" value="${v}"${R.camadas.has(v) ? ' checked' : ''}>${t}</label>`).join('')}</fieldset></div>
      <p class="lab-rede-st" id="lab-rede-st" aria-live="polite"></p>
      <div class="lab-rede">
        <div class="lab-rede-cvw"><canvas class="lab-rede-cv" tabindex="0" aria-label="${T('Galáxia da rede de contingências. Use a lista de relações abaixo como alternativa acessível.', 'Galaxy of the contingency network. Use the relation list below as an accessible alternative.')}"></canvas>
          <div class="lab-zoom"><button type="button" data-rede="z+" aria-label="Zoom +">+</button><button type="button" data-rede="z-" aria-label="Zoom −">−</button><button type="button" data-rede="z0" aria-label="${T('Enquadrar tudo', 'Fit all')}">⤢</button></div>
          <div class="lab-dica" hidden></div>
          ${legenda(KINDS.map(k => ({cor: KIND[k].cor, nome: C.L(KIND[k].curto), dash: KIND[k].dash.length})))}</div>
        <aside class="lab-rede-painel" id="lab-rede-painel" aria-live="polite"></aside>
      </div>
      <section class="lab-sec lab-dois">
        <div class="lab-card"><h3 class="lab-h4">${T('Caminho dirigido entre dois episódios', 'Directed path between two episodes')}</h3>
          <div class="lab-cam-f"><input type="search" list="lab-eps" data-rede="cam-a" placeholder="${T('origem', 'start')}" value="${esc(R.cam ? R.cam[0] : '')}"><span>→</span><input type="search" list="lab-eps" data-rede="cam-b" placeholder="${T('destino', 'end')}" value="${esc(R.cam ? R.cam[1] : '')}"><button type="button" class="lab-bt sm pri" data-rede="tracar">${T('Traçar', 'Trace')}</button><button type="button" class="lab-bt sm" data-rede="cam-x">${T('Limpar', 'Clear')}</button></div>
          <div id="lab-cam-res"><p class="lab-mini">${T('Exemplo: C06-037 → C10-105, na projeção D.', 'Example: C06-037 → C10-105, in projection D.')}</p></div></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Números oficiais deste recorte', 'Official numbers for this cut')} (${esc(R.p)})</h3>${(() => { const c = cen.find(x => x.scenario === PROJ[R.p].cen); return c ? `<dl class="lab-dl">${[['typed_edges', T('relações tipadas', 'typed relations')], ['unique_pairs', T('pares distintos', 'distinct pairs')], ['incident_nodes', T('nós incidentes', 'incident nodes')], ['isolated_nodes', T('nós isolados', 'isolated nodes')], ['weak_components_nontrivial', T('componentes fracos não triviais', 'non-trivial weak components')], ['largest_weak_component', T('maior componente fraco', 'largest weak component')], ['cyclic_scc', T('componentes cíclicos', 'cyclic components')], ['interchapter_typed', T('relações entre capítulos', 'inter-chapter relations')], ['dag', 'DAG'], ['longest_path_edges', T('caminho máximo (arestas)', 'longest path (edges)')]].map(([k, t]) => `<dt>${t}</dt><dd>${esc(c[k])}</dd>`).join('')}</dl>` : ''; })()}
          <p class="lab-mini">${T('Valores da v0.27, calculados sem filtros de capítulo ou camada; não são recalculados aqui.', 'v0.27 values, computed without chapter or layer filters; not recomputed here.')} ${conf.every(c => c.ok !== false) ? '✓ ' + T('Contagens das projeções conferidas com o release.', 'Projection counts checked against the release.') : '⚠ ' + T('Diferença entre a projeção reconstruída e a tabela v0.27.', 'Mismatch between the rebuilt projection and the v0.27 table.')}</p>
          ${sobre({n: conf.map(c => `${c.k}: ${c.n}`).join(' · '), recorte: T('Projeções aplicadas às 831 relações tipadas. Arestas paralelas ficam separadas na lista; métricas de grafo simples colapsam apenas pares com os mesmos extremos.', 'Projections applied to the typed relations. Parallel edges stay separate in the list; simple-graph metrics only collapse pairs with the same endpoints.'), fonte: ['api/edges.json', 'modulos/bgre28/P14_relacoes_v28.tsv', 'modulos/bgre27/Metricas_cenarios_v27.tsv', 'modulos/bgre27/LEIA_ME.md'], limite: T('Caminhos e descendentes são alcançabilidade dirigida, sem inferir dependência lógica transitiva. Grafo da arquitetura não é árvore individual de aprendizagem.', 'Paths and descendants are directed reachability, without inferring transitive logical dependency. The architecture graph is not an individual learning tree.')})}</div>
      </section>
      </div><div class="lab-rede-pan" id="lab-rede-pan"></div><div class="in"><section class="lab-sec"><h3 class="lab-h3">${T('Lista de relações do filtro', 'Relations in the filter')} ${botoesExporta('rede')}</h3><p class="lab-mini">${T('Alternativa acessível à galáxia. Cada relação aparece individualmente, inclusive as paralelas.', 'Accessible alternative to the galaxy. Each relation is listed individually, parallel ones included.')}</p><div id="lab-rede-tab"></div></section>
      </div>`;
    V.panorama.render($('#lab-rede-pan', el), null, null, true).catch(() => {});
    const cv = $('.lab-rede-cv', el), dica = $('.lab-dica', el);
    GR = Galaxia(cv, {modo: 'rede', onSel: id => { R.ego = id; R.cam = null; salvaRede(); desenhaRede(el); }, onHover: (id, ev) => {
      if(!id){ dica.hidden = true; return; }
      const e = S.byId.get(id), r = cv.getBoundingClientRect();
      dica.innerHTML = `<b>${esc(id)}</b> · ${capTag(e.chapter)} · ${e.layer}<br>${oculta(e, e.context)}`; dica.hidden = false;
      dica.style.left = Math.min(r.width - 220, ev.clientX - r.left + 14) + 'px'; dica.style.top = (ev.clientY - r.top + 14) + 'px';
    }});
    GR.resize();
    desenhaRede(el);
    if(R.ego) setTimeout(() => GR.centra(R.ego), 30);
    el.onchange = ev => {
      const t = ev.target, a = t.dataset.rede; if(!a) return;
      if(a === 'p'){ R.p = t.value; if(R.p === 'E') R.k.add('ORD'); else R.k.delete('ORD'); salvaRede(); S.feito.rede = null; V.rede.render(el, null, new URLSearchParams(location.hash.split('?')[1] || '')); return; }
      if(a === 'k'){ t.checked ? R.k.add(t.value) : R.k.delete(t.value); }
      if(a === 'cam'){ t.checked ? R.camadas.add(t.value) : R.camadas.delete(t.value); }
      if(a === 'h') R.h = Number(t.value); if(a === 'dir') R.dir = t.value;
      if(a === 'c0'){ R.c0 = Number(t.value); if(R.c1 < R.c0) R.c1 = R.c0; } if(a === 'c1'){ R.c1 = Number(t.value); if(R.c0 > R.c1) R.c0 = R.c1; }
      if(a === 'busca'){ const v = t.value.trim(); let id = S.byId.has(v) ? v : null;
        if(!id && v){ const n = norm(v); const f = S.eps.find(e => e.active && norm(`${e.id} ${e.context} ${e.historical.response} ${e.historical.outcome} ${e.arc ? e.arc.A + e.arc.R + e.arc.C : ''}`).includes(n)); id = f && f.id; }
        if(id){ R.ego = id; R.cam = null; GR.centra(id); } else { $('#lab-rede-st', el).innerHTML = `<span class="lab-vazio">${T('Nenhum episódio encontrado para', 'No episode found for')} “${esc(v)}”.</span>`; return; } }
      salvaRede(); desenhaRede(el);
    };
    el.onclick = ev => {
      const b = ev.target.closest('[data-rede]'); if(!b || b.tagName === 'INPUT' || b.tagName === 'SELECT') return;
      const a = b.dataset.rede;
      if(a === 'z+') GR.zoom(1.3); if(a === 'z-') GR.zoom(.77); if(a === 'z0'){ GR.ajusta(); GR.draw(); }
      if(a === 'centra' && R.ego) GR.centra(R.ego);
      if(a === 'de' && R.ego) $('[data-rede="cam-a"]', el).value = R.ego;
      if(a === 'ate' && R.ego) $('[data-rede="cam-b"]', el).value = R.ego;
      if(a === 'tracar'){ const x = $('[data-rede="cam-a"]', el).value.trim(), y = $('[data-rede="cam-b"]', el).value.trim(); if(S.byId.has(x) && S.byId.has(y)){ R.cam = [x, y]; salvaRede(); desenhaRede(el); } else $('#lab-cam-res', el).innerHTML = `<p class="lab-vazio">${T('Informe dois IDs válidos.', 'Enter two valid IDs.')}</p>`; }
      if(a === 'cam-x'){ R.cam = null; salvaRede(); desenhaRede(el); $('#lab-cam-res', el).innerHTML = ''; }
    };
  },
  async atualiza(el, arg, q){ lerParamsRede(q, arg); desenhaRede(el); if(R.ego) GR.centra(R.ego); }
};


/* ======================================================= FICHA DO EPISÓDIO (inspector A–R–C) */
const codChips = (ns, arr) => (arr || []).map(k => `<span class="lab-cod lab-cod-${ns} lab-cod-d" title="${T('código', 'code')} ${esc(k)}">${esc(vocTxt(ns, k))}<small>${esc(k)}</small></span>`).join('');
const histChips = arr => (arr || []).map(k => `<span class="lab-hcod2" style="--c:${(COD[k] || {}).cor || '#888'}" title="${esc(COD[k] ? (en() ? COD[k].en : COD[k].pt) : k)} (${esc(k)})">${esc(codNome(k))}</span>`).join(' ');
function tripla(e){
  const a = e.arc;
  if(!a) return `<div class="lab-tripla lab-tripla-pend" role="group" aria-label="A–R–C">
    ${['A', 'R', 'C'].map(k => `<div class="lab-termo lab-termo-${k}"><span class="lab-termo-l">${k}</span><p class="lab-termo-nome">${{A: T('Antecedente', 'Antecedent'), R: T('Resposta', 'Response'), C: T('Consequente', 'Consequent')}[k]}</p><p>${estatuto('pend')}</p><p class="lab-mini">${T('Este episódio ainda não foi lido nesta forma. A leitura detalhada avança capítulo por capítulo e nada é preenchido automaticamente. Veja a descrição histórica logo abaixo.', 'This episode has not been read this way yet. The detailed reading moves chapter by chapter and nothing is filled in automatically. See the historical description below.')}</p></div>`).join('<span class="lab-seta" aria-hidden="true">→</span>')}</div>`;
  const termo = (k, txt, codes, ns) => `<div class="lab-termo lab-termo-${k}"><span class="lab-termo-l">${k}</span><p class="lab-termo-nome">${{A: T('Antecedente · o que havia antes', 'Antecedent · what was there before'), R: T('Resposta · o que o jogador faz', 'Response · what the player does'), C: T('Consequente · o que muda depois', 'Consequent · what changes afterwards')}[k]}</p><p class="lab-termo-t">${oculta(e, txt)}</p><p class="lab-cods">${codChips(ns, codes)}</p></div>`;
  return `<div class="lab-tripla" role="group" aria-label="A–R–C">${termo('A', a.A, a.A_codes, 'A')}<span class="lab-seta" aria-hidden="true">→</span>${termo('R', a.R, a.R_codes, 'R')}<span class="lab-seta" aria-hidden="true">→</span>${termo('C', a.C, a.C_codes, 'C')}</div>
    <dl class="lab-dl lab-dl-arc"><dt>${T('Que tipo de ação', 'What kind of action')}</dt><dd>${esc(vocTxt('res', a.resolution))} <small class="lab-mini">(${esc(a.resolution)})</small></dd><dt>${T('O que muda depende da ação?', 'Does the change depend on the action?')}</dt><dd>${esc(vocTxt('dep', a.dependency))} <small class="lab-mini">(${esc(a.dependency)})</small></dd><dt>${T('Função para quem joga', 'Function for the player')} ${sig('reforco', 'ⓘ')}</dt><dd><span class="lab-est lab-est-pend">${esc(a.function)}</span> <span class="lab-mini">${T('se isso reforça ou pune só se sabe observando jogadores', 'whether this reinforces or punishes is only known by observing players')}</span></dd><dt>${T('Estatuto', 'Status')}</dt><dd>${esc(a.status)}</dd></dl>
    <div class="lab-hip"><b>${estatuto('hip')}</b><p>${glosaHTML(oculta(e, a.hypotheses))}</p></div>
    <div class="lab-lim"><b>${T('Limites', 'Limits')}</b><p>${glosaHTML(oculta(e, a.limits))}</p></div>`;
}
function trilhaMini(e){
  const N = S.ref.length; if(!N) return '';
  const w = 900, h = 46, X = p => 6 + (p - 1) / (N - 1) * (w - 12);
  const fx = faixasCap();
  return `<svg class="lab-svg lab-tmini" viewBox="0 0 ${w} ${h}" role="img" aria-label="${T('Posição na trajetória de referência', 'Position in the reference trajectory')}">${fx.map(f => `<rect x="${X(f.a + .5)}" y="8" width="${Math.max(1, X(f.b - .5) - X(f.a + .5))}" height="22" fill="${f.cor.replace('.05', '.16')}"/><text x="${(X(f.a + .5) + X(f.b - .5)) / 2}" y="42" text-anchor="middle" class="lab-svg-eixo">${f.rot}</text>`).join('')}
    ${S.ref.filter(r => r.arc).map(r => `<rect x="${X(r.position) - .6}" y="8" width="1.2" height="22" fill="#F3C94A" opacity=".6"/>`).join('')}
    ${e.position ? `<line x1="${X(e.position)}" x2="${X(e.position)}" y1="2" y2="34" stroke="#FFF0A8" stroke-width="3"/><circle cx="${X(e.position)}" cy="4" r="4" fill="#FFF0A8"/>` : ''}</svg>`;
}
async function apareceEm(e){
  const id = e.id, can = e.canonical_id || id;
  const ok = p => p.catch(() => []);
  const [p17, p17c, etapas, etL, baus, trans, bausM, verb, cons, sist, rpos, rn, pe, ra, elos, jan] = await Promise.all([
    ok(tab('p17v02', 'Vinculos_v02')), ok(tab('p17v02', 'Classes_v02')), ok(tab('bgre26', 'Vinculos_ECP_etapa_v26')), ok(tab('bgre26', 'Etapas_v26')), ok(tab('bgre26', 'Vinculos_ECP_bau_v26')),
    ok(tab('bgre23', 'Transacoes_v23')), ok(tab('bgre23', 'Baus_monetarios_v23')), ok(tab('arc09', 'Verbal_canonico_v09')), ok(tab('bgre24', 'Consult_v24')), ok(tab('arc08', 'Vinculos_sistemas_v08')),
    ok(tab('arc05', 'Referencia_R_v05')), ok(tab('arc06', 'Auditoria_RN_v06')), ok(tab('arc07', 'Vinculos_PE_v07')), ok(tab('bgre30', 'Catalogo_RA_v30')), ok(tab('arc10', 'Elos_P15_v10')), ok(tab('bgre29', 'Janelas_P16_referencia_v29'))]);
  const blocos = [];
  const cl = new Map(p17c.map(c => [c.classe, c]));
  const v17 = p17.filter(r => r.ecp === id);
  if(v17.length) blocos.push([T('Árvore de oportunidades · classes propostas', 'Opportunity tree · proposed classes'), v17.map(r => `<a class="lab-tag" href="${lk('arvore', null, {classe: r.classe})}">${esc(r.classe)} · ${esc((cl.get(r.classe) || {}).rotulo || '')}</a>`).join(' '), 'arvore']);
  const et = etapas.filter(r => r.ecp === id || r.canonical_id === can);
  if(et.length){
    const atlas = S.atlasRotas || (S.atlasRotas = await ok(carrega('modulos/bgre26/atlas_v109.json')).then(a => { const m = new Map(); (a.dungeons || []).forEach(d => (d.guidedRoutes || []).forEach((g, k) => (g.steps || []).forEach((s, n) => m.set(s.id, {dg: d.id, k, n: n + 1, nome: d.name})))); return m; }));
    const byStep = new Map(etL.map(r => [r.step, r]));
    blocos.push([T('Espaço · passos no mapa da dungeon', 'Space · steps on the dungeon map'), et.map(r => { const s = byStep.get(r.step) || {}, a = atlas.get(r.step); return `<span class="lab-linha">${esc(r.step)} · ${esc(s.label || '')} ${s.requires_trap === '1' ? `<span class="lab-est lab-est-hip">Trap</span>` : ''} <a href="${lk('espaco', s.dungeon || (a && a.dg), {etapa: r.step})}">${T('grafo', 'graph')}</a>${a ? ` · <a href="${C.atlasURL(`d/${a.dg}/${a.k ? 'r' + (a.k + 1) : 'r'}/${a.n}`)}">Atlas Deluxe ↗</a>` : ''}</span>`; }).join(''), 'espaco']);
  }
  const bs = baus.filter(r => r.ecp === id || r.canonical_id === can);
  if(bs.length) blocos.push([T('Baús no mapa', 'Chests on the map'), bs.map(r => `<span class="lab-linha">${esc(r.point_id)} · ${esc(r.dungeon)} ${esc(r.coordinate)} · ${esc(r.status)}</span>`).join(''), 'espaco']);
  const tr = trans.filter(r => r.id === id), bm = bausM.filter(r => r.ecp_id === id);
  if(tr.length || bm.length) blocos.push([T('Economia', 'Economy'), [...bm.map(r => `<span class="lab-linha">${T('baú monetário', 'money chest')} · <b>${num(nv(r.amount_M))} M</b> · ${esc(r.point_id)}${r.mask_E14 === '1' ? ' · E14' : ''}</span>`), ...tr.map(r => `<span class="lab-linha">${esc(r.category)} · <b>${r.amount_M === '' ? '—' : num(nv(r.amount_M)) + ' M'}</b> · ${esc(r.criterion)}</span>`)].join(''), 'economia']);
  const vb = verb.find(r => r.id === id), cs = cons.filter(r => r.id === id);
  if(vb || cs.length){ const cats = vb ? ['consult', 'orientacao', 'narrativo', 'oferta_preco', 'alteracao_estado', 'bloqueio_recusa', 'conteudo_nao_individualizado', 'metainformacao_confiabilidade'].filter(k => vb[k] === '1') : [];
    blocos.push([T('Controle verbal', 'Verbal control'), `${cats.map(k => `<span class="lab-tag">${esc(k.replace(/_/g, ' '))}</span>`).join(' ')}${cs.map(r => `<span class="lab-linha">Consult · ${esc(r.modalidade)} · ${esc(r.estatuto)}</span>`).join('')}`, 'verbal']); }
  const si = sist.filter(r => r.id === id);
  if(si.length) blocos.push([T('Sistemas que se repetem', 'Repeating systems'), si.map(r => `<span class="lab-linha">${esc(r.grupo)}${r.esquema ? ' · ' + esc(r.esquema) : ''}</span>`).join(''), 'sistemas']);
  const proc = [...rpos.filter(r => r.id === id).map(r => `<span class="lab-linha">${T('Reforçamento positivo (estudo piloto)', 'Positive reinforcement (pilot study)')} · ${esc(r.grupo_rotulo || r.grupo_produto)}</span>`),
    ...rn.filter(r => r.id === id).map(r => `<span class="lab-linha">${T('Fuga e esquiva (estudo piloto)', 'Escape and avoidance (pilot study)')} · ${esc(r.RN_v06_grupo)} · ${esc(r.RN_v06_operacao)}</span>`),
    ...pe.filter(r => r.id === id).map(r => `<span class="lab-linha">${T('Punição, extinção e bloqueio (estudo piloto)', 'Punishment, extinction and blocking (pilot study)')} · ${esc(r.grupo)} · ${esc(r.operacao)}</span>`)];
  if(proc.length) blocos.push([T('Leituras piloto de processos', 'Pilot readings of processes'), proc.join('') + `<p class="lab-mini">${T('Triagens feitas em estudos piloto anteriores. Não substituem a leitura detalhada nem demonstram função.', 'Screenings from earlier pilot studies. They do not replace the detailed reading or demonstrate function.')}</p>`, 'processos']);
  const ras = ra.filter(r => r.ancora.split(/[;,\s]+/).includes(id) || (e.position && r.posicoes_ref.split(';').includes(String(e.position))));
  if(ras.length) blocos.push(['RetroAchievements', ras.map(r => `<span class="lab-linha">★ ${esc(r.nome)} · ${esc(r.pontos)} pts · ${esc(r.escopo)}</span>`).join('') + `<p class="lab-mini">${T('Camada extrínseca: regra da plataforma RetroAchievements, não do jogo.', 'Extrinsic layer: a RetroAchievements platform rule, not the game’s.')}</p>`, 'ra']);
  const el15 = elos.filter(r => r.origem === id || r.destino === id), j16 = jan.filter(r => (r.ids_ref || '').split(/[;,\s]+/).includes(id));
  if(el15.length || j16.length) blocos.push([T('Cadeias e janelas', 'Chains and windows'), [...el15.map(r => `<span class="lab-linha">P15 · ${esc(r.cadeia)} ${esc(r.nome)} · ${T('elo', 'link')} ${esc(r.elo)}</span>`), ...j16.map(r => `<span class="lab-linha">P16 · ${esc(r.janela)} · ${esc(r.caso)}</span>`)].join(''), 'molar']);
  return blocos;
}
V.episodio = {
  async render(el, arg){
    const id = arg && S.byId.has(arg) ? arg : (V.episodio.ultimo || 'C01-003');
    const e = S.byId.get(id); V.episodio.ultimo = id;
    if(!e){ el.innerHTML = `<div class="in">${cab(T('Episódio', 'Episode'), T('Escolha um episódio na rede ou na busca.', 'Pick an episode in the network or the search.'))}</div>`; return; }
    const idx = e.position ? null : S.eps.filter(x => x.chapter === e.chapter).map(x => x.id);
    const ant = e.position ? S.porPos[e.position - 1] : null, prox = e.position ? S.porPos[e.position + 1] : null;
    const rels = [...(S.inn.get(id) || []).map(r => ['entrada', r]), ...(S.out.get(id) || []).map(r => ['saida', r])];
    const relRow = ([lado, r]) => `<li class="lab-relx">${chipK(r.kind)} ${lado === 'saida' ? '→ ' + ecp(r.target, true) : '← ' + ecp(r.source, true)}<span class="lab-rel-tipo">${esc(r.type)}</span><details><summary>${T('justificativa, evidência e limites', 'justification, evidence and limits')}</summary><dl class="lab-dl"><dt>ID</dt><dd>${esc(r.id)}${r.p14 ? ' · P14 ' + esc(r.p14) : ''}</dd><dt>${T('justificativa', 'justification')}</dt><dd>${linkaIDs(r.justification)}</dd><dt>${T('evidência', 'evidence')}</dt><dd>${esc(r.evidence)}</dd><dt>${T('estatuto', 'status')}</dt><dd>${esc(r.status)}</dd><dt>${T('limites', 'limits')}</dt><dd>${esc(r.limits)}</dd>${r.decision ? `<dt>${T('decisão mais recente', 'latest decision')}${r.decision_version ? ` <small class="lab-mini">(${T('rodada', 'round')} ${esc(r.decision_version)})</small>` : ''}</dt><dd>${linkaIDs(r.decision)}</dd>` : ''}${r.extra_limit ? `<dt>${T('limite acrescentado na revisão', 'limit added in review')}</dt><dd>${linkaIDs(r.extra_limit)}</dd>` : ''}</dl></details></li>`;
    const naoOrd = rels.filter(([, r]) => r.kind !== 'ORD'), ord = rels.filter(([, r]) => r.kind === 'ORD');
    const pares = new Map(); naoOrd.forEach(([, r]) => { const k = r.source + '>' + r.target; pares.set(k, (pares.get(k) || 0) + 1); });
    const paralelas = [...pares.values()].filter(v => v > 1).length;
    el.innerHTML = `<div class="in lab-ep">
      <nav class="lab-ep-nav" aria-label="${T('Navegação entre episódios', 'Episode navigation')}">${ant ? `<a class="lab-bt sm" href="${ecpHref(ant.id)}">◂ ${esc(ant.id)}</a>` : '<span></span>'}<a class="lab-bt sm" href="${lk('rede', null, {ego: id})}">${T('Ver na rede', 'See in the network')}</a>${e.position ? `<a class="lab-bt sm" href="${lk('trilhas', null, {foco: e.position})}">${T('Ver na trilha', 'See in the track')}</a>` : ''}${prox ? `<a class="lab-bt sm" href="${ecpHref(prox.id)}">${esc(prox.id)} ▸</a>` : '<span></span>'}</nav>
      <header class="lab-ep-cab"><p class="lab-kicker">${T('Episódio', 'Episode')} · ${T('capítulo', 'chapter')} ${e.chapter}${capNome(e.chapter) && e.chapter <= S.cap ? ' · ' + esc(capNome(e.chapter)) : ''} · ${camadaNome(e.layer)}${e.active ? '' : ' · ' + T('INATIVO', 'INACTIVE')}</p>
        <h2 class="lab-ep-id">${esc(e.id)}</h2><p class="lab-ep-ctx">${oculta(e, e.context)}</p>
        <p class="lab-ep-meta">${e.position ? `<span>${T('episódio', 'episode')} <b>${e.position}</b> ${T('de', 'of')} ${S.ref.length} ${T('na rota principal', 'on the main route')}</span>` : `<span>${T('fora da rota principal', 'outside the main route')}</span>`}${e.canonical_id && e.canonical_id !== e.id ? `<span>${T('ID canônico', 'canonical ID')} ${ecp(e.canonical_id)}</span>` : ''}<span>${e.arc ? estatuto('doc') + ' ' + T('leitura completa feita', 'full reading done') : estatuto('pend') + ' ' + T('leitura detalhada ainda por fazer', 'detailed reading still to do')}</span></p>
        ${e.chapter > S.cap ? `<p><button type="button" class="lab-bt sm" data-ep="revela" data-cap="${e.chapter}">${T('Revelar até o capítulo', 'Reveal up to chapter')} ${pz(e.chapter)}</button></p>` : ''}
      </header>
      ${trilhaMini(e)}
      ${e.block ? `<p class="lab-mini lab-ep-bloco" id="lab-ep-bloco">${T('Bloco de atividade', 'Activity block')} <b>${esc(e.block)}</b> · ${T('subfase', 'sub-phase')} <b>${esc(e.phase || '—')}</b> · <a href="${lk('trilhas', null, {bloco: e.block})}">${T('ver na partitura de blocos', 'see in the block score')}</a></p>` : ''}
      <section class="lab-sec"><h3 class="lab-h3">${T('Antes, ação e depois', 'Before, action and after')} <small>${T('a tríplice contingência', 'the three-term contingency')} ${sig('arc', 'ⓘ')}</small></h3>${tripla(e)}</section>
      <section class="lab-sec lab-hist"><h3 class="lab-h3">${T('Descrição histórica', 'Historical description')} <small>${T('primeira codificação do projeto', 'the project’s first coding')}</small></h3>
        <p class="lab-mini">${T('Como o episódio foi registrado na primeira rodada, antes da leitura detalhada. Fica separado para não misturar as duas análises.', 'How the episode was recorded in the first round, before the detailed reading. Kept apart so the two analyses do not mix.')}</p>
        <dl class="lab-dl"><dt>${T('resposta', 'response')}</dt><dd>${oculta(e, e.historical.response)}</dd><dt>${T('resultado', 'outcome')}</dt><dd>${oculta(e, e.historical.outcome)}</dd><dt>${T('ator', 'actor')}</dt><dd>${esc(e.historical.actor)}</dd>${e.historical.note ? `<dt>${T('nota', 'note')}</dt><dd>${oculta(e, e.historical.note)}</dd>` : ''}
        <dt>${T('tipos de mudança', 'kinds of change')} ${sig('codigos', 'ⓘ')}</dt><dd>${histChips(e.historical_codes)}</dd>
        ${e.predicted_moves != null ? `<dt>${T('deslocamentos previstos', 'predicted moves')}</dt><dd>${esc(e.predicted_moves)} <span class="lab-mini">${T('medida editorial, não comandos emitidos', 'editorial measure, not issued commands')}</span></dd>` : ''}
        <dt>${T('fonte', 'source')}</dt><dd>${esc(e.source)}</dd><dt>${T('localizador', 'locator')}</dt><dd>${esc(e.locator)}</dd></dl></section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Ligações com outros episódios', 'Links to other episodes')} <small>${naoOrd.length} ${T('ligações', 'links')} · ${ord.length} ${T('vizinhos na ordem da rota', 'neighbours in route order')}${paralelas ? ` · ${paralelas} ${T('par(es) com arestas paralelas', 'pair(s) with parallel edges')}` : ''}</small></h3>
        ${naoOrd.length ? `<ul class="lab-rels lab-rels-g">${naoOrd.map(relRow).join('')}</ul>` : `<p class="lab-vazio">${T('Nenhuma relação não editorial codificada para este episódio. Isso não significa ausência de contingências.', 'No non-editorial relation is coded for this episode. That does not mean an absence of contingencies.')}</p>`}
        ${ord.length ? `<details class="lab-sobre"><summary>${T('Ordem editorial', 'Editorial order')} (${ord.length})</summary><ul class="lab-rels">${ord.map(relRow).join('')}</ul><p class="lab-mini">${T('Adjacência na projeção editorial, não requisito lógico.', 'Adjacency in the editorial projection, not a logical requirement.')}</p></details>` : ''}</section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Onde este episódio aparece', 'Where this episode shows up')}</h3><div class="lab-aparece" id="lab-aparece"><p class="lab-carrega-mini">${T('Cruzando os módulos…', 'Cross-referencing modules…')}</p></div></section>
      <section class="lab-sec lab-cita"><h3 class="lab-h4">${T('Citar este episódio', 'Cite this episode')}</h3><p class="lab-mini">CRIACOM. <i>Laboratório BGRE · Phantasy Star Generation:1</i>, release ${esc(S.relId)}, ECP ${esc(e.id)}. ${esc(location.origin + location.pathname)}${esc(lk('episodio', e.id, {release: S.relId}))}</p>
        <p class="lab-mini">${T('No detonado', 'In the walkthrough')}: <a href="#cap${pz(e.chapter)}">${C.capLabel(e.chapter)}${capNome(e.chapter) && e.chapter <= S.cap ? ' · ' + esc(capNome(e.chapter)) : ''}</a> <span>(${T('mesmo capítulo; não há correspondência passo a passo', 'same chapter; there is no step-by-step correspondence')})</span></p></section>
      </div>`;
    el.onclick = ev => { const b = ev.target.closest('[data-ep="revela"]'); if(b){ S.cap = Math.max(S.cap, Number(b.dataset.cap)); S.capEscolhido = true; rerender(); } };
    if(e.block) Promise.all([tab('p12b', 'Blocos_molares_v29'), tab('p12b', 'Subfases_v29')]).then(([bl, sf]) => {
      const b = bl.find(x => x.bloco === e.block), f = sf.find(x => x.fase === e.phase), box = $('#lab-ep-bloco', el); if(!b || !box) return;
      box.innerHTML = `${T('Bloco de atividade', 'Activity block')} <b>${esc(e.block)}</b> · ${oculta(e, b.atividade)} (${b.n_ecps} ${T('episódios', 'episodes')}, ${T('posições', 'positions')} ${b.inicio}–${b.fim})${f ? ` · ${T('subfase', 'sub-phase')} <b>${esc(e.phase)}</b> · ${oculta(e, f.atividade)}` : ''} · <a href="${lk('trilhas', null, {bloco: e.block})}">${T('ver na partitura de blocos', 'see in the block score')}</a> <span class="lab-mini">(${T('divisão analítica, não segmentação observada', 'analytic division, not observed segmentation')})</span>`;
    }).catch(() => {});
    const blocos = await apareceEm(e);
    const box = $('#lab-aparece', el); if(!box) return;
    box.innerHTML = blocos.length ? blocos.map(([t, h, sub]) => `<div class="lab-ap"><h4><a href="${lk(sub)}">${t}</a></h4><div>${h}</div></div>`).join('') : `<p class="lab-vazio">${T('Este episódio não aparece em tabelas complementares deste release.', 'This episode does not appear in complementary tables of this release.')}</p>`;
  }
};


/* ======================================================= TRILHAS E RITMO */
// Famílias de camadas da partitura. Cada uma devolve linhas e um acesso val(k, pos) → 1 | 0 | null (null = sem cobertura).
const PAL = ['#4FD8F0', '#6EA8FF', '#B48CFF', '#5FD38A', '#F3C94A', '#FF9A5A', '#FF6B8B', '#E0458C', '#9FEAF8', '#C9D6E0', '#A99CFF', '#7FE08A', '#FFD58A', '#8FA4B4', '#F7B8FF', '#BFF6FF', '#E8B566', '#7CC7FF', '#FFB3C1', '#C7F0A0'];
const bin = v => v === '' || v == null ? null : (Number(v) > 0 ? 1 : 0);
const FAM = {
  hist: {pt: 'Tipos de mudança no ambiente (transição, produção, informação…)', en: 'Kinds of change in the environment (transition, production, information…)', fonte: 'modulos/bgre29/Matriz_binaria_v29.tsv', async carrega(){
    const t = await tab('bgre29', 'Matriz_binaria_v29'), m = new Map(t.map(r => [Number(r.ord), r]));
    return {rows: CODS.map(k => ({k, nome: `${codNome(k)} (${k})`, cor: COD[k].cor})), val: (k, p) => m.has(p) ? bin(m.get(p)[k]) : null,
      nota: T('Códigos sobrepostos: um episódio pode ter vários. São propriedades candidatas, não frequências de reforçamento.', 'Overlapping codes: one episode may have several. They are candidate properties, not reinforcement frequencies.')}; }},
  arc: {pt: 'Antes, ação e depois (leitura episódio a episódio)', en: 'Before, action and after (episode-by-episode reading)', fonte: 'api/episodes.json', async carrega(){
    const rows = []; const add = (ns, ks, cor) => ks.forEach((k, i) => rows.push({k: ns + ':' + k, nome: `${{A: T('antes', 'before'), R: T('ação', 'action'), C: T('depois', 'after')}[ns]}: ${vocTxt(ns, k)}`, cor}));
    const usados = ns => [...new Set(S.ref.filter(e => e.arc).flatMap(e => e.arc[ns + '_codes'] || []))];
    add('A', usados('A'), COR.A); add('R', usados('R'), COR.R); add('C', usados('C'), COR.C);
    return {rows, val: (k, p) => { const e = S.porPos[p]; if(!e || !e.arc) return null; const [ns, c] = k.split(':'); return (e.arc[ns + '_codes'] || []).includes(c) ? 1 : 0; },
      nota: S.ref.every(e => e.arc) ? T('Todos os episódios da rota principal têm leitura em antes, ação e depois. Códigos sobrepostos: um episódio pode ter vários. Ausência de código não é ausência observada de resposta.', 'Every main-route episode has a before, action and after reading. Overlapping codes: one episode may have several. Absence of a code is not an observed absence of response.') : T('Só os episódios recodificados têm valores; o restante aparece hachurado (pendente), nunca como zero.', 'Only recoded episodes have values; the rest is hatched (pending), never zero.')}; }},
  verbal: {pt: 'Instruções, pistas e diálogos (conteúdo verbal)', en: 'Instructions, hints and dialogue (verbal content)', fonte: 'modulos/arc09/Trilha_ordinal_verbal_v09.tsv', async carrega(){
    const t = await tab('arc09', 'Trilha_ordinal_verbal_v09'), m = new Map(t.map(r => [Number(r.ord), r]));
    const ks = ['verbal_canonico', 'I_historico', 'consult', 'orientacao', 'narrativo', 'oferta_preco', 'alteracao_estado', 'bloqueio_recusa', 'conteudo_nao_individualizado', 'metainformacao_confiabilidade'];
    return {rows: ks.map((k, i) => ({k, nome: k.replace(/_/g, ' '), cor: PAL[i]})), val: (k, p) => m.has(p) ? bin(m.get(p)[k]) : null, nota: T('Categorias sobrepostas. Conteúdo verbal não equivale a controle por regras.', 'Overlapping categories. Verbal content is not the same as rule-governed control.')}; }},
  sistemas: {pt: 'Sistemas que voltam sempre (batalha, loja, magia…)', en: 'Systems that keep returning (battle, shop, magic…)', fonte: 'modulos/arc08/Trilha_ordinal_v08.tsv', async carrega(){
    const t = await tab('arc08', 'Trilha_ordinal_v08'), m = new Map(t.map(r => [Number(r.ord), r]));
    const ks = Object.keys(t[0] || {}).filter(k => !/_acum$|^(id|chapter|ord)$/.test(k));
    return {rows: ks.map((k, i) => ({k, nome: k.replace(/_/g, ' ').toLowerCase(), cor: PAL[i]})), val: (k, p) => m.has(p) ? bin(m.get(p)[k]) : null, nota: T('Âncoras documentais de sistemas. Não são contagens de ocorrências na partida.', 'Documentary anchors of systems. Not counts of occurrences in play.')}; }},
  produtos: {pt: 'O que cada episódio produz (itens, dinheiro, acesso…)', en: 'What each episode produces (items, money, access…)', fonte: 'modulos/arc05/Trilha_ordinal_R_v05.tsv', async carrega(){
    const t = await tab('arc05', 'Trilha_ordinal_R_v05'), m = new Map(t.map(r => [Number(r.ordem), r]));
    const ks = ['MOEDA', 'BAU_ITEM', 'INF', 'ITEM', 'EST', 'VIS', 'ACESSO', 'COMB', 'BUSCA', 'REG'];
    return {rows: ks.map((k, i) => ({k, nome: k, cor: PAL[i]})), val: (k, p) => m.has(p) ? bin(m.get(p)[k]) : null, nota: T('Produtos documentados, não reforçadores demonstrados. Abrir baú monetário e não monetário pode ser a mesma modalidade de resposta.', 'Documented products, not demonstrated reinforcers. Opening a money chest and a non-money chest may be the same response modality.')}; }},
  rn: {pt: 'Fugir ou evitar algo ruim (estudo piloto)', en: 'Escaping or avoiding something bad (pilot study)', fonte: 'modulos/arc06/Trilha_ordinal_RN_v06.tsv', async carrega(){
    const t = await tab('arc06', 'Trilha_ordinal_RN_v06'), m = new Map(t.map(r => [Number(r.ordinal), r]));
    const gs = [...new Set(t.flatMap(r => String(r.grupo || '').split(/;\s*/)).filter(Boolean))];
    return {rows: gs.map((g, i) => ({k: g, nome: g.toLowerCase().replace(/_/g, ' '), cor: PAL[i % PAL.length]})), val: (k, p) => { const r = m.get(p); if(!r) return null; return String(r.grupo || '').split(/;\s*/).includes(k) ? 1 : 0; }, nota: T('Triagem piloto por grupos candidatos de operação; não demonstra fuga ou esquiva.', 'Pilot screening by candidate operation groups; it does not demonstrate escape or avoidance.')}; }},
  molar: {pt: 'Onde as dependências começam e terminam', en: 'Where dependencies start and end', fonte: 'modulos/arc10/Trilha_ordinal_molar_v10.tsv', async carrega(){
    const t = await tab('arc10', 'Trilha_ordinal_molar_v10'), m = new Map(t.map(r => [Number(r.ord), r]));
    const ks = ['N_origem', 'N_alvo', 'F_origem', 'F_alvo', 'U_origem', 'U_alvo', 'AUTO_origem', 'AUTO_alvo', 'FORA_origem', 'FORA_alvo'];
    return {rows: ks.map(k => ({k, nome: `${C.L(KIND[k.split('_')[0]].curto)} · ${k.endsWith('origem') ? T('começa aqui', 'starts here') : T('termina aqui', 'ends here')}`, cor: KIND[k.split('_')[0]].cor})), val: (k, p) => m.has(p) ? bin(m.get(p)[k]) : null, nota: T('Onde começam e terminam as relações tipadas. Ordem não é tempo.', 'Where typed relations start and end. Order is not time.')}; }},
  p17: {pt: 'Ramos da árvore de oportunidades', en: 'Branches of the opportunity tree', fonte: 'modulos/p17v02/Vinculos_v02.tsv', async carrega(){
    const [v, cl] = await Promise.all([tab('p17v02', 'Vinculos_v02'), tab('p17v02', 'Classes_v02')]);
    const ramo = new Map(cl.map(c => [c.classe, c.ramo])), ramos = [...new Set(cl.map(c => c.ramo))];
    const m = new Map(); v.forEach(r => { const p = Number(r.posicao); if(!p) return; if(!m.has(p)) m.set(p, new Set()); m.get(p).add(ramo.get(r.classe)); });
    return {rows: ramos.map((r, i) => ({k: r, nome: r, cor: PAL[i]})), val: (k, p) => S.porPos[p] ? (m.has(p) && m.get(p).has(k) ? 1 : 0) : null, nota: T('Classificação candidata de oportunidades, não ontogênese observada.', 'Candidate classification of opportunities, not observed ontogeny.')}; }}
};
const TR = {fam: 'hist', a: 1, b: null, w: 31, foco: null, sel: null};
function lerParamsTr(q){
  if(q.get('fam') && FAM[q.get('fam')]) TR.fam = q.get('fam');
  const N = S.ref.length; TR.a = Math.max(1, Number(q.get('a')) || 1); TR.b = Math.min(N, Number(q.get('b')) || N); if(TR.b <= TR.a){ TR.a = 1; TR.b = N; }
  TR.w = Math.max(3, Math.min(101, Number(q.get('w')) || 31)); if(TR.w % 2 === 0) TR.w++;
  TR.foco = Number(q.get('foco')) || null;
  if(TR.foco && !q.get('a')){ const ch = S.porPos[TR.foco] && S.porPos[TR.foco].chapter; const r = S.ref.filter(e => e.chapter === ch); if(r.length){ TR.a = r[0].position; TR.b = r[r.length - 1].position; } }
}
const salvaTr = () => trocaURL('trilhas', null, Object.assign({fam: TR.fam, w: TR.w}, TR.a > 1 || TR.b < S.ref.length ? {a: TR.a, b: TR.b} : {}, TR.foco ? {foco: TR.foco} : {}));
function hachura(c, x, y, w, h){ c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = 'rgba(243,177,74,.35)'; c.lineWidth = 1; for(let i = -h; i < w; i += 5){ c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); c.stroke(); } c.restore(); }
function pintaPartitura(cv, D, a, b, opts = {}){
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), rows = D.rows, n = b - a + 1;
  const lab = opts.semRotulo ? 0 : Math.min(200, r.width * .26), rh = opts.rh || 16, H = rows.length * rh + (opts.semRotulo ? 0 : 22);
  cv.style.height = H + 'px'; cv.width = r.width * dpr; cv.height = H * dpr;
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, r.width, H);
  const W = r.width - lab, cw = W / n;
  // faixas de capítulo
  for(const f of faixasCap()){ if(f.b < a || f.a > b) continue; const x0 = lab + Math.max(0, f.a + .5 - a) * cw, x1 = lab + Math.min(n, f.b + .5 - a + 1) * cw; c.fillStyle = f.ch % 2 ? 'rgba(79,216,240,.05)' : 'rgba(180,140,255,.06)'; c.fillRect(x0, 0, x1 - x0, rows.length * rh); if(!opts.semRotulo && x1 - x0 > 22){ c.fillStyle = '#8FA4BC'; c.font = '11px DotGothic, monospace'; c.textAlign = 'center'; c.fillText(f.rot, (x0 + x1) / 2, rows.length * rh + 15); } }
  rows.forEach((row, i) => {
    const y = i * rh;
    if(!opts.semRotulo){ c.fillStyle = TR.sel && TR.sel.has(row.k) ? '#FFF0A8' : '#B4C8D3'; c.font = '12px DotGothic, monospace'; c.textAlign = 'right'; c.fillText(row.nome.length > 28 ? row.nome.slice(0, 27) + '…' : row.nome, lab - 8, y + rh * .72); }
    let pend0 = null;
    for(let p = a; p <= b; p++){
      const v = D.val(row.k, p), x = lab + (p - a) * cw;
      if(v === null){ if(pend0 === null) pend0 = x; continue; }
      if(pend0 !== null){ hachura(c, pend0, y + 2, x - pend0, rh - 4); pend0 = null; }
      if(v){ c.fillStyle = row.cor; c.fillRect(x + (cw > 3 ? .5 : 0), y + 2, Math.max(1, cw - (cw > 3 ? 1 : 0)), rh - 4); }
    }
    if(pend0 !== null) hachura(c, pend0, y + 2, lab + n * cw - pend0, rh - 4);
  });
  if(TR.foco && TR.foco >= a && TR.foco <= b){ const x = lab + (TR.foco - a + .5) * cw; c.strokeStyle = '#FFF0A8'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, rows.length * rh); c.stroke(); }
  if(opts.brush){ const x0 = lab + (TR.a - a) * cw, x1 = lab + (TR.b - a + 1) * cw; c.fillStyle = 'rgba(2,6,12,.55)'; c.fillRect(lab, 0, x0 - lab, H); c.fillRect(x1, 0, lab + n * cw - x1, H); c.strokeStyle = '#FFF0A8'; c.lineWidth = 2; c.strokeRect(x0, 1, x1 - x0, H - 2); }
  return {lab, cw, rh, a};
}
function serieCumul(D, k, a, b){   // acumulado a partir da posição 1; lacunas interrompem a curva
  const pts = []; let s = 0, aberto = true;
  for(let p = 1; p <= b; p++){ const v = D.val(k, p); if(v === null) aberto = false; if(!aberto){ if(p >= a) pts.push([p, null]); continue; } s += v; if(p >= a) pts.push([p, s]); }
  return pts;
}
function serieJanela(D, k, a, b, w){   // média móvel centrada, só com janela completa e sem lacunas (definição da v0.29)
  const h = (w - 1) / 2, N = S.ref.length, pts = [];
  for(let p = a; p <= b; p++){
    if(p - h < 1 || p + h > N){ pts.push([p, null]); continue; }
    let s = 0, ok = true; for(let q = p - h; q <= p + h; q++){ const v = D.val(k, q); if(v === null){ ok = false; break; } s += v; }
    pts.push([p, ok ? 100 * s / w : null]);
  }
  return pts;
}
async function desenhaTrilhas(el){
  const D = await FAM[TR.fam].carrega(), N = S.ref.length;
  if(!TR.sel || ![...TR.sel].every(k => D.rows.some(r => r.k === k))) TR.sel = new Set(D.rows.slice(0, Math.min(4, D.rows.length)).map(r => r.k));
  $('#lab-tr-nota', el).innerHTML = `${estatuto(TR.fam === 'arc' ? 'doc' : 'doc')} ${esc(D.nota)}`;
  $('#lab-tr-chips', el).innerHTML = D.rows.map(r => `<button type="button" class="lab-chip-sel" style="--c:${r.cor}" aria-pressed="${TR.sel.has(r.k)}" data-tr="row" data-k="${esc(r.k)}">${esc(r.nome)}</button>`).join('');
  const ov = pintaPartitura($('#lab-tr-ov', el), D, 1, N, {semRotulo: true, rh: Math.max(3, Math.min(6, 60 / D.rows.length)), brush: true});
  const det = pintaPartitura($('#lab-tr-det', el), D, TR.a, TR.b, {rh: D.rows.length > 14 ? 14 : 18});
  $('#lab-tr-faixa', el).textContent = `${T('Posições', 'Positions')} ${TR.a}–${TR.b} ${T('de', 'of')} ${N} · ${TR.b - TR.a + 1} ${T('colunas', 'columns')}`;
  S.trDet = {D, det, ov};
  const sel = D.rows.filter(r => TR.sel.has(r.k)), fx = faixasCap().filter(f => f.b >= TR.a && f.a <= TR.b).map(f => ({a: Math.max(TR.a, f.a), b: Math.min(TR.b, f.b), cor: f.cor, rot: f.rot}));
  const cum = sel.map(r => ({nome: r.nome, cor: r.cor, pts: serieCumul(D, r.k, TR.a, TR.b)}));
  const yMaxC = Math.max(1, ...cum.flatMap(s => s.pts.map(p => p[1] || 0)));
  $('#lab-tr-cum', el).innerHTML = grafLinhas({series: cum, xMin: TR.a, xMax: TR.b, yMax: yMaxC, xRot: T('nº do episódio na rota (ordem, não tempo)', 'episode no. on the route (order, not time)'), yRot: T('total acumulado', 'running total'), faixas: fx, marcasX: TR.foco ? [{x: TR.foco, rot: '#' + TR.foco}] : []}) + legenda(sel.map(r => ({cor: r.cor, nome: esc(r.nome)})));
  const jan = sel.map(r => ({nome: r.nome, cor: r.cor, pts: serieJanela(D, r.k, TR.a, TR.b, TR.w)}));
  $('#lab-tr-jan', el).innerHTML = grafLinhas({series: jan, xMin: TR.a, xMax: TR.b, yMax: Math.max(10, Math.ceil(Math.max(0, ...jan.flatMap(s => s.pts.map(p => p[1] || 0))) / 10) * 10), xRot: T('centro da janela (posição)', 'window centre (position)'), yRot: '% ' + T('da janela', 'of window'), faixas: fx, fmtY: v => num(v) + '%'});
  const cob = S.ref.filter(e => e.position >= TR.a && e.position <= TR.b && D.rows.some(r => D.val(r.k, e.position) !== null)).length;
  $('#lab-tr-cob', el).innerHTML = `${T('Cobertura no trecho', 'Coverage in range')}: <b>${cob}</b> / ${TR.b - TR.a + 1} ${T('posições com valor', 'positions with values')}${cob < TR.b - TR.a + 1 ? ' · ' + T('o restante está hachurado (pendente)', 'the rest is hatched (pending)') : ''}`;
  EXP.trilha = f => { const rows = []; for(let p = TR.a; p <= TR.b; p++){ const e = S.porPos[p], o = {posicao: p, id: e.id, capitulo: e.chapter}; D.rows.forEach(r => { o[r.k] = D.val(r.k, p); }); rows.push(o); } exporta(rows, `bgre_trilha_${TR.fam}_${TR.a}-${TR.b}_${S.relId}`, f, `família ${TR.fam}; posições ${TR.a}-${TR.b}; null = sem cobertura`); };
}
V.trilhas = {
  async render(el, arg, q){
    lerParamsTr(q);
    if(q.get('bloco')) RT.bloco = q.get('bloco');
    const rt = await rtHTML();
    const [adj, comp, sens] = await Promise.all([tab('bgre29', 'Adjacencias_codigos_v29'), tab('bgre29', 'Composicao_capitulos_v29'), tab('bgre32', 'Sensibilidade_informacional_v32').catch(() => [])]);
    el.innerHTML = `<div class="in">${cab(T('Trilhas e ritmo', 'Tracks and rhythm'), T('Esta estação tem duas partes. Primeiro, em destaque, o estudo do ritmo: o que o projeto entende por ritmo num jogo, como a campanha se divide em blocos de atividade, o que as análises sustentam e o que não sustentam, e como as ideias poderiam ser testadas. Depois, os dados: a campanha inteira desenhada como uma partitura, para explorar trecho a trecho.', 'This station has two parts. First, featured, the rhythm study: what the project means by rhythm in a game, how the campaign divides into activity blocks, what the analyses support and what they do not, and how the ideas could be tested. Then, the data: the whole campaign drawn as a score, to explore stretch by stretch.'), T('ESTAÇÃO 03 · RITMO', 'STATION 03 · RHYTHM'))}
      ${rt.html}
      <section class="lab-tr-dados" id="lab-tr-dados"><h2 class="lab-rt-h2">${T('Os dados: a campanha como partitura', 'The data: the campaign as a score')}</h2><p class="lab-p">${T('A campanha lida como uma partitura. Cada coluna é um episódio da rota principal, na ordem em que o guia os apresenta; cada linha é uma característica, e o quadradinho aceso diz que aquele episódio tem aquela característica. Assim dá para ver onde as coisas se concentram e onde somem.', 'The campaign read as a score. Each column is an episode on the main route, in the order the guide presents them; each row is a feature, and a lit square says that episode has that feature. You can see where things cluster and where they vanish.')}</p>${guia([['👀', T('O que você vê', 'What you see'), T('Em cima, a campanha inteira em miniatura. No meio, o trecho escolhido em detalhe. Embaixo, duas curvas: o total acumulado de cada linha e a proporção local numa janela que desliza pela rota.', 'At the top, the whole campaign in miniature. In the middle, the chosen stretch in detail. Below, two curves: the running total for each row and the local share in a window that slides along the route.')], ['🖱️', T('Experimente', 'Try'), T('Troque “o que mostrar nas linhas”; arraste na faixa de cima para recortar um trecho; clique numa coluna para abrir o episódio; ligue e desligue linhas pelos botões coloridos.', 'Change “what the rows show”; drag on the top strip to cut a stretch; click a column to open the episode; toggle rows with the coloured buttons.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('A ordem é a do guia, não o tempo de jogo. Áreas hachuradas são trechos ainda não analisados, não zeros.', 'The order is the guide’s, not play time. Hatched areas are stretches not yet analysed, not zeros.')]])}</section>
      <div class="lab-rede-barra"><label class="lab-campo"><span>${T('O que mostrar nas linhas', 'What the rows show')}</span><select data-tr="fam">${Object.entries(FAM).map(([k, F]) => `<option value="${k}"${k === TR.fam ? ' selected' : ''}>${esc(en() ? F.en : F.pt)}</option>`).join('')}</select></label>
        <label class="lab-campo"><span>${T('Trecho por capítulo', 'Range by chapter')}</span><select data-tr="cap"><option value="">${T('campanha inteira', 'whole campaign')}</option>${S.met.chapters.filter(c => c.reference).map(c => `<option value="${c.chapter}">${capTag(c.chapter)} · ${c.reference} ${T('posições', 'positions')}</option>`).join('')}</select></label>
        <label class="lab-campo"><span>${T('Janela móvel', 'Moving window')} · <b id="lab-tr-wv">${TR.w}</b></span><input type="range" min="3" max="101" step="2" value="${TR.w}" data-tr="w" aria-label="${T('Tamanho da janela móvel em episódios', 'Moving window size in episodes')}"></label>
        <span class="lab-tr-exp">${botoesExporta('trilha')}</span></div>
      <p class="lab-mini" id="lab-tr-nota"></p>
      <div class="lab-tr">
        <canvas id="lab-tr-ov" class="lab-tr-ov" aria-label="${T('Visão geral: arraste para escolher um trecho', 'Overview: drag to pick a range')}"></canvas>
        <p class="lab-mini" id="lab-tr-faixa" aria-live="polite"></p>
        <div class="lab-tr-detw"><canvas id="lab-tr-det" class="lab-tr-det" tabindex="0" aria-label="${T('Partitura do trecho; clique numa coluna para abrir o episódio', 'Score of the range; click a column to open the episode')}"></canvas><div class="lab-dica" hidden></div></div>
        <p class="lab-mini" id="lab-tr-cob"></p>
        <div class="lab-chips-sel" id="lab-tr-chips" role="group" aria-label="${T('Linhas nos gráficos', 'Rows in the charts')}"></div>
        <div class="lab-dois lab-tr-graf"><div class="lab-card"><h3 class="lab-h4">${T('Curvas cumulativas', 'Cumulative curves')}</h3><div id="lab-tr-cum"></div></div>
          <div class="lab-card"><h3 class="lab-h4">${T('Janela móvel centrada', 'Centred moving window')}</h3><div id="lab-tr-jan"></div><p class="lab-mini">${T('Proporção local na janela completa; sem valor nas bordas e onde há lacunas. Não é duração nem periodicidade.', 'Local proportion over a complete window; no value at the edges or where there are gaps. Not duration or periodicity.')}</p></div></div>
        ${sobre({n: `${S.ref.length} ${T('episódios da rota principal', 'main-route episodes')}`, recorte: T('referência ativa; opcionais e alternativos não recebem posição artificial. C11 não tem episódios de referência.', 'active reference; optional and alternative records get no artificial position. C11 has no reference episodes.'), fonte: [FAM[TR.fam].fonte, 'modulos/bgre29/LEIA_ME.md'], limite: T('Ordem editorial, não tempo de jogo. A média móvel usa a definição da v0.29 (centrada, janela completa); para 15, 31 e 61 confere com Janelas_moveis_v29. Curvas cumulativas não atravessam lacunas como se fossem zero.', 'Editorial order, not play time. The moving average uses the v0.29 definition (centred, complete window); for 15, 31 and 61 it matches Janelas_moveis_v29. Cumulative curves do not cross gaps as if they were zero.')})}
      </div>
      <section class="lab-sec lab-dois">
        <div class="lab-card"><h3 class="lab-h4">${T('O que costuma vir logo depois do quê', 'What tends to come right after what')}</h3><p class="lab-mini">${T('Cada célula compara dois episódios vizinhos. Linha: tipo de mudança no episódio; coluna: tipo de mudança no episódio seguinte. Azul quer dizer que essa sequência aparece mais do que o esperado pela frequência geral; rosa, menos. O número é a diferença em pontos percentuais. Descreve como o roteiro está arrumado, não como alguém joga.', 'Each cell compares two neighbouring episodes. Row: kind of change in the episode; column: kind of change in the next one. Blue means that sequence appears more than the overall frequency would predict; pink, less. The number is the difference in percentage points. It describes how the script is arranged, not how anyone plays.')}</p><div id="lab-tr-adj"></div>
          ${sobre({n: T('614 pares sucessivos (multi-rótulo)', '614 successive pairs (multi-label)'), fonte: 'modulos/bgre29/Adjacencias_codigos_v29.tsv', limite: T('Sem inferência estatística; dependência serial e seleção editorial impedem interpretação causal.', 'No statistical inference; serial dependence and editorial selection rule out a causal reading.'), tabelaHTML: tabela(adj, colsDe(adj))})}</div>
        <div class="lab-card"><h3 class="lab-h4">${T('O perfil de cada capítulo', 'Each chapter’s profile')}</h3><p class="lab-mini">${T('Em cada capítulo, que parte dos episódios da rota tem cada tipo de mudança. Um capítulo com muito X é de deslocamento; com muito I, de coleta de informação. N é o número de episódios.', 'In each chapter, what share of route episodes carries each kind of change. A chapter heavy in X is about moving around; heavy in I, about gathering information. N is the number of episodes.')}</p><div id="lab-tr-comp"></div>${legCod()}
          ${sobre({fonte: 'modulos/bgre29/Composicao_capitulos_v29.tsv', limite: T('Denominador = episódios de referência do capítulo. C11 ausente, não zero.', 'Denominator = reference episodes in the chapter. C11 absent, not zero.'), tabelaHTML: tabela(comp, colsDe(comp))})}</div>
      </section>
      ${sens.length ? `<section class="lab-sec" id="lab-tr-sens"><div class="lab-card"><h3 class="lab-h4">${T('Informação puxa informação?', 'Does information bring more information?')}</h3><p class="lab-mini">${T('Quantas vezes um episódio com informação nova (I: uma pista, uma conversa, um aviso) é seguido de outro com informação no mesmo capítulo, comparado ao que se esperaria se os episódios fossem embaralhados ao acaso. O resultado muda conforme o esquema de análise e não mede o ritmo que o jogador sente.', 'How often an episode with new information (I: a hint, a conversation, a warning) is followed by another with information in the same chapter, compared with what we would expect if the episodes were shuffled at random. The result shifts with the analysis scheme and does not measure the rhythm a player feels.')}</p>${tabela(sens, colsDe(sens))}${sobre({fonte: 'modulos/bgre32/Sensibilidade_informacional_v32.tsv', limite: T('Sem significância estatística avaliada e sem atribuição de causalidade ou estética subjetiva.', 'No statistical significance assessed and no attribution of causality or subjective aesthetics.')})}</div></section>` : ''}
      </div>`;
    // heatmap de adjacências
    const cods = CODS.filter(k => adj.some(r => r.origem === k)), cel = 34, off = 26;
    const get = (o, d) => adj.find(r => r.origem === o && r.destino === d);
    const corD = v => v == null ? '#0B1A2A' : v >= 0 ? `rgba(79,216,240,${Math.min(1, v / 25)})` : `rgba(255,107,139,${Math.min(1, -v / 25)})`;
    $('#lab-tr-adj', el).innerHTML = `<svg class="lab-svg lab-adj" viewBox="0 0 ${off + cods.length * cel} ${off + cods.length * cel + 6}" role="img" aria-label="${T('Matriz de adjacências', 'Adjacency matrix')}">${cods.map((o, i) => `<text x="${off - 6}" y="${off + i * cel + cel * .62}" text-anchor="end" class="lab-svg-eixo">${o}</text><text x="${off + i * cel + cel / 2}" y="${off - 8}" text-anchor="middle" class="lab-svg-eixo">${o}</text>` + cods.map((d, j) => { const r = get(o, d), v = r ? nv(r.diferenca_pp) : null; return `<rect x="${off + j * cel + 1}" y="${off + i * cel + 1}" width="${cel - 2}" height="${cel - 2}" fill="${corD(v)}" rx="2"><title>${o} → ${d}: ${r ? `${num(nv(r.probabilidade_pct), 1)}% vs ${num(nv(r.marginal_pct), 1)}% (${v > 0 ? '+' : ''}${num(v, 1)} pp) · n=${r.n}/${r.denominador}` : '—'}</title></rect>${r && Math.abs(v) >= 5 ? `<text x="${off + j * cel + cel / 2}" y="${off + i * cel + cel * .62}" text-anchor="middle" class="lab-svg-cap" style="pointer-events:none">${v > 0 ? '+' : ''}${Math.round(v)}</text>` : ''}`; }).join('')).join('')}</svg>${legenda([{cor: '#4FD8F0', nome: T('acima da frequência geral', 'above overall frequency')}, {cor: '#FF6B8B', nome: T('abaixo', 'below')}])}${legCod(cods)}`;
    // assinaturas por capítulo (heat table de proporções)
    $('#lab-tr-comp', el).innerHTML = `<div class="lab-tabw"><table class="lab-tab lab-heat"><thead><tr><th>${T('cap.', 'ch.')}</th><th>N</th>${CODS.map(k => `<th style="color:${COD[k].cor}">${k}</th>`).join('')}</tr></thead><tbody>${comp.map(r => `<tr><td>${capTag(Number(r.chapter))}</td><td>${r.N}</td>${CODS.map(k => { const v = nv(r[k]), N = nv(r.N), p = v == null || !N ? null : v / 100; return `<td style="background:${p == null ? 'transparent' : `color-mix(in srgb, ${COD[k].cor} ${Math.round(Math.min(1, p) * 85)}%, #040E1A)`}" title="${k}: ${p == null ? '—' : num(v, 1) + '%'} · N=${N ?? '—'}">${p == null ? '—' : Math.round(v) + '%'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    await desenhaTrilhas(el);
    rtLiga(el, rt.ed, rt.mat); rtLigaSerie(el, rt.ed, rt.ser);
    const alvo = q.get('a') ? 'lab-tr-dados' : q.get('bloco') ? 'rt-blocos' : null;
    if(alvo){ const a = document.getElementById(alvo); if(a) setTimeout(() => a.scrollIntoView({block: 'start'}), 60); }
    // brushing no painel de visão geral
    const ov = $('#lab-tr-ov', el); let ini = null;
    const posOv = ev => { const r = ov.getBoundingClientRect(); return Math.max(1, Math.min(S.ref.length, Math.round((ev.clientX - r.left) / r.width * S.ref.length + .5))); };
    ov.onpointerdown = ev => { ini = posOv(ev); ov.setPointerCapture(ev.pointerId); };
    ov.onpointermove = ev => { if(ini == null) return; const p = posOv(ev); TR.a = Math.min(ini, p); TR.b = Math.max(ini, p); if(TR.b - TR.a < 4) TR.b = Math.min(S.ref.length, TR.a + 4); pintaPartitura(ov, S.trDet.D, 1, S.ref.length, {semRotulo: true, rh: Math.max(3, Math.min(6, 60 / S.trDet.D.rows.length)), brush: true}); };
    ov.onpointerup = () => { if(ini == null) return; ini = null; salvaTr(); desenhaTrilhas(el); };
    const det = $('#lab-tr-det', el), dica = $('.lab-tr-detw .lab-dica', el);
    const posDet = ev => { const r = det.getBoundingClientRect(), g = S.trDet.det; const x = ev.clientX - r.left - g.lab; if(x < 0) return null; return Math.min(TR.b, TR.a + Math.floor(x / g.cw)); };
    det.onmousemove = ev => { const p = posDet(ev); if(!p){ dica.hidden = true; return; } const e = S.porPos[p], r = det.getBoundingClientRect(); const on = S.trDet.D.rows.filter(rw => S.trDet.D.val(rw.k, p) === 1).map(rw => rw.k); dica.innerHTML = `<b>#${p} · ${esc(e.id)}</b> · ${capTag(e.chapter)}<br>${oculta(e, e.context)}<br><span class="lab-mini">${on.length ? esc(on.join(' · ')) : (S.trDet.D.rows.every(rw => S.trDet.D.val(rw.k, p) === null) ? T('pendente', 'pending') : T('nenhuma marca', 'no marks'))}</span>`; dica.hidden = false; dica.style.left = Math.min(r.width - 240, ev.clientX - r.left + 12) + 'px'; dica.style.top = (ev.clientY - r.top + 12) + 'px'; };
    det.onmouseleave = () => { dica.hidden = true; };
    det.onclick = ev => { const p = posDet(ev); if(p) location.hash = ecpHref(S.porPos[p].id); };
    el.oninput = ev => { if(ev.target.dataset.tr === 'w'){ TR.w = Number(ev.target.value); $('#lab-tr-wv', el).textContent = TR.w; } };
    el.onchange = ev => { const t = ev.target, a = t.dataset.tr; if(!a) return;
      if(a === 'fam'){ TR.fam = t.value; TR.sel = null; }
      if(a === 'cap'){ if(!t.value){ TR.a = 1; TR.b = S.ref.length; } else { const r = S.ref.filter(e => e.chapter === Number(t.value)); TR.a = r[0].position; TR.b = r[r.length - 1].position; } }
      salvaTr(); desenhaTrilhas(el); };
    el.onclick = ev => { const b = ev.target.closest('[data-tr="row"]'); if(!b) return; const k = b.dataset.k; TR.sel.has(k) ? TR.sel.delete(k) : TR.sel.add(k); desenhaTrilhas(el); };
    if(!V.trilhas.ro && window.ResizeObserver){ let tm; V.trilhas.ro = new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => { if(S.sub === 'trilhas' && $('#lab-tr-ov')) desenhaTrilhas($('#lv-trilhas')); }, 150); }); V.trilhas.ro.observe($('#lv-trilhas')); }
  }
};

/* ======================================================= ESTUDO DO RITMO (topo de Trilhas e ritmo)
   Camada didática da rodada v0.43 (P12m.2c, leitura de Costello, 2018). Textos simples em assets/lab/ritmo.json
   (camada editorial, chaveada pelos IDs das tabelas); dados da matriz conceitual e dos contrastes vêm de
   modulos/bgre43; as evidências do PSG1 são recalculadas dos dados de ritmo da v0.29 e da sensibilidade v0.32.
   A leitura crítica completa e a proveniência do PDF ficam no acervo privado. */
const RT = {sel: 'C08'};
const RT_SPO = ['LaShiec', 'Air Castle', 'The Unknown'];
// capítulo em que um nome aparece pela primeira vez nos episódios (para esconder exemplos além do limite de spoilers)
const rtSpoCap = txt => { let m = 0; RT_SPO.forEach(t => { if(String(txt || '').includes(t)){ const c = Math.min(...S.eps.filter(e => (e.context || '').includes(t)).map(e => e.chapter)); if(isFinite(c)) m = Math.max(m, c); } }); return m; };
const rtVis = txt => rtSpoCap(txt) <= S.cap;
const rtFaixa = (marks, {h = 26, cor = '#4FD8F0', titulo = ''} = {}) => {
  const N = S.ref.length, W = 900, X = p => (p - 1) / N * W, bw = Math.max(1.2, W / N);
  const bandas = faixasCap().map((f, i) => `<rect x="${X(f.a)}" y="0" width="${X(f.b + 1) - X(f.a)}" height="${h}" fill="${i % 2 ? '#0B1A2A' : '#0E2236'}"><title>${T('Capítulo', 'Chapter')} ${f.rot}</title></rect>`).join('');
  return `<svg class="lab-rt-faixa" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" role="img" aria-label="${esc(titulo)}">${bandas}${marks.map(m => `<rect x="${X(m.a)}" y="${m.y ?? 3}" width="${Math.max(bw, X(m.b + 1) - X(m.a))}" height="${m.h ?? h - 6}" fill="${m.cor || cor}"${m.op ? ` opacity="${m.op}"` : ''}>${m.t ? `<title>${esc(m.t)}</title>` : ''}</rect>`).join('')}</svg>`;
};

function rtMitoSVG(id){
  const bat = (x, y, f, cor = '#4FD8F0') => `<circle cx="${x}" cy="${y}" r="${f ? 8 : 4.5}" fill="${f ? cor : 'none'}" stroke="${cor}" stroke-width="2"/>`;
  const linha = (y, rot) => `<line x1="70" x2="390" y1="${y}" y2="${y}" stroke="#1C3A52"/><text x="64" y="${y + 4}" text-anchor="end" class="lab-svg-eixo">${rot}</text>`;
  let c = '';
  if(id === 'velocidade'){
    c = linha(30, T('lento', 'slow')) + linha(78, T('rápido', 'fast'));
    [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => { c += bat(84 + i * 42, 30, i % 3 === 0); });
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].forEach(i => { c += bat(84 + i * 19.5, 78, i % 3 === 0, '#F3B14A'); });
  } else if(id === 'repeticao'){
    c = linha(30, T('só repete', 'only repeats')) + linha(78, T('com ritmo', 'with rhythm'));
    for(let i = 0; i < 12; i++) c += bat(84 + i * 27, 30, false);
    const xs = [84, 104, 124, 170, 190, 236, 248, 260, 272, 330, 368];
    xs.forEach((x, i) => { c += bat(x, 78, i === 0 || i === 3 || i === 9, '#F3B14A'); });
    c += `<text x="146" y="104" text-anchor="middle" class="lab-svg-cap">${T('pausa', 'pause')}</text><text x="254" y="104" text-anchor="middle" class="lab-svg-cap">${T('grupo', 'group')}</text><text x="368" y="104" text-anchor="middle" class="lab-svg-cap">${T('mudança', 'change')}</text>`;
  } else {
    c = linha(30, T('muitas', 'many')) + linha(78, T('articuladas', 'articulated'));
    for(let i = 0; i < 16; i++) c += `<text x="${80 + i * 20}" y="36" font-size="15">🪙</text>`;
    [[84, 0], [104, 0], [124, 0], [150, 1], [214, 0], [234, 0], [254, 0], [274, 0], [300, 1], [350, 0], [376, 1]].forEach(([x, m]) => { c += m ? `<text x="${x - 8}" y="84" font-size="16">🪙</text>` : `<circle cx="${x}" cy="78" r="3.5" fill="#5FD38A"/>`; });
    c += `<text x="104" y="100" text-anchor="middle" class="lab-svg-cap">${T('preparar', 'prepare')}</text><text x="150" y="110" text-anchor="middle" class="lab-svg-cap">${T('resolver', 'resolve')}</text>`;
  }
  return `<svg class="lab-svg lab-rt-mito-svg" viewBox="0 0 400 112" role="img" aria-hidden="true">${c}</svg>`;
}

function rtCamadasSVG(ed){
  const cs = ed.camadas || [], W = 900, lh = 108, y0 = 10, H = y0 + 4 * lh + 4;
  const nos = [[250, 0], [320, -16], [320, 16], [390, -24], [390, 0], [390, 24], [460, -12], [460, 14], [530, 0]];
  const arest = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 8], [7, 8]];
  const caminho = [0, 2, 4, 6, 8];
  const grafo = (yc, real) => arest.map(([a, b]) => { const on = real && caminho.includes(a) && caminho.includes(b) && caminho.indexOf(b) === caminho.indexOf(a) + 1; return `<line x1="${nos[a][0]}" y1="${yc + nos[a][1]}" x2="${nos[b][0]}" y2="${yc + nos[b][1]}" stroke="${on ? '#F3B14A' : '#2F5470'}" stroke-width="${on ? 4 : 1.6}"/>`; }).join('') + nos.map(([x, dy], i) => `<circle cx="${x}" cy="${yc + dy}" r="${real && caminho.includes(i) ? 7 : 5}" fill="${real && caminho.includes(i) ? '#F3B14A' : '#0A2240'}" stroke="${real && caminho.includes(i) ? '#FFE3A8' : '#4FD8F0'}" stroke-width="1.6"/>`).join('');
  const ticks = yc => { const xs = [250, 262, 271, 300, 306, 312, 318, 356, 392, 398, 431, 452, 460, 468, 505, 530]; return `<line x1="240" x2="540" y1="${yc + 14}" y2="${yc + 14}" stroke="#2F5470"/>` + xs.map((x, i) => `<line x1="${x}" x2="${x}" y1="${yc + 14}" y2="${yc - (i % 4 === 0 ? 16 : 8)}" stroke="#B48CFF" stroke-width="2"/>`).join('') + `<text x="545" y="${yc + 18}" class="lab-svg-eixo">${T('tempo', 'time')}</text>`; };
  const balao = (x, y, t) => `<g><rect x="${x}" y="${y - 14}" width="${t.length * 9 + 18}" height="24" rx="10" fill="#2A1638" stroke="#E0458C"/><text x="${x + 9}" y="${y + 3}" class="lab-svg-cap" fill="#FFB3D6">${t}</text></g>`;
  const m = lh / 2 - 2, fig = [grafo(y0 + m, false), grafo(y0 + lh + m, true), ticks(y0 + 2 * lh + m), balao(270, y0 + 3 * lh + m - 6, T('que virada!', 'what a twist!')) + balao(400, y0 + 3 * lh + m - 12, T('ufa…', 'phew…')) + balao(490, y0 + 3 * lh + m + 8, '?')];
  const linhas = cs.map((c, i) => { const y = y0 + i * lh; return `<rect x="8" y="${y}" width="${W - 16}" height="${lh - 6}" rx="8" fill="${c.lab ? 'rgba(79,216,240,.06)' : 'rgba(224,69,140,.05)'}" stroke="${c.lab ? '#1F5870' : '#5A2846'}" ${c.lab ? '' : 'stroke-dasharray="6 5"'}/>
      <text x="24" y="${y + 26}" class="lab-rt-cam-n" fill="${c.lab ? '#9FEAF8' : '#FFB3D6'}">${i + 1}. ${esc(C.L(c.nome))}</text>
      <foreignObject x="24" y="${y + 32}" width="215" height="${lh - 38}"><div xmlns="http://www.w3.org/1999/xhtml" class="lab-rt-cam-t">${esc(C.L(c.simples))}</div></foreignObject>${fig[i] || ''}`; }).join('');
  const chave = (i0, i1, cor, txt, dash) => { const ya = y0 + i0 * lh + 6, yb = y0 + (i1 + 1) * lh - 12; return `<path d="M640,${ya} h14 V${yb} h-14" fill="none" stroke="${cor}" stroke-width="2.4" ${dash ? 'stroke-dasharray="6 5"' : ''}/><foreignObject x="664" y="${(ya + yb) / 2 - 34}" width="226" height="74"><div xmlns="http://www.w3.org/1999/xhtml" class="lab-rt-chave" style="color:${cor}">${txt}</div></foreignObject>`; };
  return `<div class="lab-rt-camw"><svg class="lab-svg lab-rt-camadas" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Quatro camadas do ritmo: arquitetura, trajetória, ritmo comportamental e experiência. O Laboratório trabalha nas duas primeiras.', 'Four layers of rhythm: architecture, trajectory, behavioural rhythm and experience. The Lab works on the first two.')}">${linhas}
    ${chave(0, 1, '#4FD8F0', `<b>${T('O Laboratório trabalha aqui', 'The Lab works here')}</b><br>${T('com documentos, guias e mapas', 'with documents, guides and maps')}`)}${chave(2, 3, '#FF8FBF', `<b>${T('Ainda não medido', 'Not yet measured')}</b><br>${T('precisa de pessoas jogando', 'needs people playing')}`, true)}</svg></div>`;
}

function rtEvidencias(ed, d){
  const R = d.res || {}, mb = d.mb || [], N = S.ref.length, porOrd = new Map(mb.map(r => [Number(r.ord), r]));
  const codsDe = p => { const r = porOrd.get(p); return r ? CODS.filter(k => r[k] === '1').join('') : null; };
  // textura: troca do conjunto de tipos entre episódios vizinhos
  const muda = []; for(let p = 2; p <= N; p++){ const a = codsDe(p - 1), b = codsDe(p); if(a != null && b != null && a !== b) muda.push({a: p, b: p}); }
  // repetição: episódios só de deslocamento (X puro) e suas sequências
  const xp = []; for(let p = 1; p <= N; p++) if(codsDe(p) === 'X') xp.push(p);
  const runs = []; xp.forEach(p => { const u = runs[runs.length - 1]; if(u && u.b === p - 1) u.b = p; else runs.push({a: p, b: p}); });
  const maxRun = Math.max(0, ...runs.map(r => r.b - r.a + 1));
  // agrupamento: episódios com informação (I) e pares I→I no mesmo capítulo
  const Ipos = []; for(let p = 1; p <= N; p++){ const r = porOrd.get(p); if(r && r.I === '1') Ipos.push(p); }
  const II = Ipos.filter(p => Ipos.includes(p + 1) && S.porPos[p + 1] && S.porPos[p + 1].chapter === S.porPos[p].chapter);
  const s0 = (d.sens || []).find(r => r.cenario === 'S0_normalizada') || {};
  // articulação: dependências N/F com as duas pontas na rota
  const deps = (d.pr || []).map(r => ({r, a: (S.byId.get(r.source) || {}).position, b: (S.byId.get(r.target) || {}).position})).filter(x => x.a && x.b);
  const maior = deps.reduce((m, x) => Math.abs(x.b - x.a) > Math.abs((m ? m.b - m.a : 0)) ? x : m, null);
  const arcos = (() => { const W = 900, h = 64, X = p => (p - 1) / N * W; return `<svg class="lab-rt-faixa lab-rt-arcos" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" role="img" aria-label="${T('Arcos das dependências ao longo da rota', 'Dependency arcs along the route')}">${faixasCap().map((f, i) => `<rect x="${X(f.a)}" y="${h - 8}" width="${X(f.b + 1) - X(f.a)}" height="8" fill="${i % 2 ? '#0B1A2A' : '#1A3550'}"/>`).join('')}${deps.map(x => { const x1 = X(Math.min(x.a, x.b)), x2 = X(Math.max(x.a, x.b)), hh = Math.min(h - 12, 6 + Math.sqrt(Math.abs(x.b - x.a)) * 2.6), on = x === maior; return `<path d="M${x1},${h - 8} C${x1},${h - 8 - hh} ${x2},${h - 8 - hh} ${x2},${h - 8}" fill="none" stroke="${on ? '#F3B14A' : KIND[x.r.classe] ? KIND[x.r.classe].cor : '#888'}" stroke-width="${on ? 2.6 : 1}" opacity="${on ? 1 : .55}" vector-effect="non-scaling-stroke"/>`; }).join('')}</svg>`; })();
  const jan = (d.p16 || []).map(r => ({a: Number(r.inicio), b: Number(r.fim), cor: '#F3B14A', t: Math.max(...String(r.ids_ref || '').split(';').map(i => (S.byId.get(i) || {}).chapter || 0)) <= S.cap ? `${r.janela} · ${r.caso}` : `${r.janela} · ${T('oculto (spoiler)', 'hidden (spoiler)')}`}));
  const pct = (a, b) => b ? num(100 * a / b, 0) + '%' : '–';
  const confere = (calc, ofi) => ofi == null || Number(ofi) === calc ? '' : ` <span class="lab-mini">(${T('tabela oficial', 'official table')}: ${num(ofi)})</span>`;
  const E = Object.fromEntries((ed.evidencias || []).map(e => [e.id, e]));
  const card = (id, num1, rot1, texto, vis, link) => `<article class="lab-card lab-rt-ev"><p class="lab-kicker">${esc(C.L((E[id] || {}).conceito || {pt: id, en: id}))}</p>
      <p class="lab-rt-ev-n"><b>${num1}</b> <span>${rot1}</span></p><p class="lab-rt-ev-t">${texto}</p>${vis}
      <p class="lab-mini">⚠️ ${esc(C.L((E[id] || {}).nao || {pt: '', en: ''}))}</p>${link ? `<p class="lab-jn-acoes">${link}</p>` : ''}</article>`;
  return `<div class="lab-rt-evs">
    ${card('textura', pct(muda.length, N - 1), T('das passagens trocam o tipo de mudança', 'of transitions change the kind of change'), T(`Em ${num(muda.length)} das ${num(N - 1)} passagens de um episódio para o seguinte, o conjunto de tipos de mudança (deslocar, produzir, informar…) é outro. Cada marca abaixo é uma dessas trocas; o fundo alterna os capítulos.`, `In ${num(muda.length)} of the ${num(N - 1)} transitions from one episode to the next, the set of kinds of change (moving, producing, informing…) is different. Each mark below is one such switch; the background alternates chapters.`) + confere(muda.length, R.mudanca_conjunto_codigos), rtFaixa(muda, {cor: '#4FD8F0', titulo: T('Trocas de tipo entre episódios vizinhos', 'Switches of kind between neighbouring episodes')}), '')}
    ${card('repeticao', num(maxRun), T('episódios seguidos, no máximo, só de deslocamento', 'episodes in a row, at most, of moving only'), T(`${num(xp.length)} episódios são só deslocamento (X). Eles aparecem em ${num(runs.length)} sequências, e a mais longa tem ${num(maxRun)}. A repetição existe, mas é curta e logo interrompida.`, `${num(xp.length)} episodes are moving only (X). They appear in ${num(runs.length)} sequences, and the longest has ${num(maxRun)}. Repetition exists, but it is short and soon broken.`) + confere(runs.length, R.runs_X_puro), rtFaixa(runs.map(r => ({...r, cor: r.b - r.a + 1 >= 4 ? '#F3B14A' : '#6EA8FF', t: `${r.b - r.a + 1} ${T('seguidos', 'in a row')}`})), {titulo: T('Sequências de episódios só de deslocamento', 'Runs of moving-only episodes')}), '')}
    ${card('agrupamento', s0.p_I_I_interno ? num(100 * s0.p_I_I_interno, 1) + '%' : pct(II.length, Ipos.length), T('das informações vêm logo depois de outra', 'of information comes right after another'), T(`Dentro de um capítulo, ${s0.I_para_I_interno ? num(s0.I_para_I_interno) : num(II.length)} de ${s0.origens_I_internas ? num(s0.origens_I_internas) : num(Ipos.length)} episódios com informação nova são seguidos por outro com informação. Embaralhando os episódios, o esperado seria cerca de ${s0.razao_expectativas_permutacao ? num(100 * s0.razao_expectativas_permutacao, 1) : '–'}%. A informação chega em blocos. Em azul, os episódios com informação; em dourado, os pares seguidos.`, `Within a chapter, ${s0.I_para_I_interno ? num(s0.I_para_I_interno) : num(II.length)} of ${s0.origens_I_internas ? num(s0.origens_I_internas) : num(Ipos.length)} episodes with new information are followed by another with information. Shuffling the episodes, about ${s0.razao_expectativas_permutacao ? num(100 * s0.razao_expectativas_permutacao, 1) : '–'}% would be expected. Information arrives in blocks. In blue, episodes with information; in gold, consecutive pairs.`), rtFaixa([...Ipos.map(p => ({a: p, b: p, cor: '#4FD8F0', op: .55})), ...II.map(p => ({a: p, b: p + 1, cor: '#F3B14A'}))], {titulo: T('Episódios com informação', 'Episodes with information')}), `<a class="lab-bt sm" href="#lab-tr-sens">${T('Ver a análise de sensibilidade', 'See the sensitivity analysis')} ↓</a>`)}
    ${card('articulacao', maior ? num(Math.abs(maior.b - maior.a)) : '–', T('episódios separam a ponta mais longa', 'episodes separate the longest link'), T(`${num(deps.length)} dependências ligam um episódio a outro mais adiante. A mais longa (em dourado) liga a vitória sobre o Dr. Mad, que devolve o Laconian Pot, à obtenção das Laerma Berries. O ritmo de um jogo também está nesses fios longos.`, `${num(deps.length)} dependencies link one episode to another further on. The longest (in gold) links the victory over Dr. Mad, which returns the Laconian Pot, to obtaining the Laerma Berries. A game’s rhythm also lives in these long threads.`) + confere(maior ? Math.abs(maior.b - maior.a) : 0, R.distancia_max_abs), arcos, `<a class="lab-bt sm" href="${lk('molar')}">${T('Abrir as dependências', 'Open the dependencies')}</a>`)}
    ${card('preparacao', num(jan.length), T('situações-problema marcadas na rota', 'problem situations marked on the route'), T('Cada barra é um trecho em que o jogador encontra um obstáculo e ainda não tem o que o resolve; o trecho termina quando a solução chega. A hipótese, inspirada em Dewey, é que o jogo alterna preparar e resolver.', 'Each bar is a stretch where the player meets an obstacle and does not yet have what solves it; the stretch ends when the solution arrives. The hypothesis, inspired by Dewey, is that the game alternates preparing and resolving.') + confere(jan.length, R.janelas_P16), rtFaixa(jan, {titulo: T('Situações-problema', 'Problem situations')}), `<a class="lab-bt sm" href="${lk('molar')}">${T('Ver as situações-problema', 'See the problem situations')}</a>`)}
  </div>`;
}

function rtLivro(ed, mat){
  const lanes = mat.map(r => ({r, seg: String(r.Fonte_pagina_impressa || '').split(';').map(s => s.trim()).filter(Boolean).map(s => { const [a, b] = s.split('-').map(Number); return [a, b || a + 1]; })}));
  const W = 900, lab = 190, lh = 22, H = lanes.length * lh + 34, X = p => lab + p / 180 * (W - lab - 12);
  const linhas = lanes.map((l, i) => { const y = 6 + i * lh, ex = (ed.matriz || {})[l.r.ID] || {}, on = l.r.ID === RT.sel;
    return `<g class="lab-rt-lane${on ? ' on' : ''}" data-rt="${esc(l.r.ID)}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${esc(l.r.ID + ' · ' + (ex.curto ? C.L(ex.curto) : l.r.Contribuicao_Costello))}">
      <rect x="0" y="${y}" width="${W}" height="${lh - 2}" rx="4" class="lab-rt-lane-bg"/>
      <text x="8" y="${y + 14}" class="lab-rt-lane-t"><tspan class="lab-rt-lane-id">${esc(l.r.ID)}</tspan> ${esc(ex.curto ? C.L(ex.curto) : l.r.Contribuicao_Costello)}</text>
      ${l.seg.map(([a, b]) => `<rect x="${X(a)}" y="${y + 4}" width="${Math.max(4, X(b) - X(a))}" height="${lh - 10}" rx="3" class="lab-rt-seg"/>`).join('')}</g>`; }).join('');
  const eixo = [0, 25, 50, 75, 100, 125, 150, 175].map(p => `<line x1="${X(p)}" x2="${X(p)}" y1="4" y2="${H - 26}" stroke="#14304A"/><text x="${X(p)}" y="${H - 12}" text-anchor="middle" class="lab-svg-eixo">${p}</text>`).join('');
  return `<svg class="lab-svg lab-rt-livro" viewBox="0 0 ${W} ${H}" role="group" aria-label="${T('Partitura do livro: cada linha é uma ideia de Costello, nas páginas onde aparece', 'Score of the book: each row is one of Costello’s ideas, on the pages where it appears')}">${eixo}${linhas}<text x="${X(90)}" y="${H}" text-anchor="middle" class="lab-svg-eixo">${T('página do livro (numeração impressa)', 'book page (printed numbering)')}</text></svg>`;
}
function rtLivroDet(ed, mat){
  const r = mat.find(x => x.ID === RT.sel) || mat[0]; if(!r) return '';
  const ex = (ed.matriz || {})[r.ID] || {}, vis = rtVis(r.Exemplar_ou_prova) && rtVis(ex.exemplo ? C.L(ex.exemplo) : '');
  const ver = (String(r.Exemplar_ou_prova).match(/v(\d{2})\b/) || [])[1];
  const notaVer = ver && Number(ver) > 32 ? `<span class="lab-mini">${ver === '35' ? T('A relação já aparece nos dados da v29; a rodada v35, que a aprofunda, ainda não está no Laboratório.', 'The relation already appears in the v29 data; round v35, which goes deeper, is not yet in the Lab.') : T(`Resultado da rodada v${ver}, que ainda não está no Laboratório.`, `Result from round v${ver}, which is not yet in the Lab.`)}</span>` : '';
  const acao = ex.acao === 'dependencia' ? `<a class="lab-bt sm" href="${lk('rede', null, {ego: 'C10-105', h: 1})}">${T('Ver a ligação na rede', 'See the link in the network')}</a>` : ex.acao === 'economia' ? `<a class="lab-bt sm" href="${lk('economia')}">${T('Ver os baús na Economia', 'See the chests in Economy')}</a>` : '';
  return `<p class="lab-kicker">${esc(r.ID)} · ${T('páginas', 'pages')} ${esc(String(r.Fonte_pagina_impressa).replace(/;/g, ', '))}</p>
    <h4 class="lab-jn-h4">${esc(ex.curto ? C.L(ex.curto) : r.Contribuicao_Costello)}</h4>
    ${ex.explica ? `<p class="lab-jn-faca">${esc(C.L(ex.explica))}</p>` : ''}
    ${ex.exemplo ? (vis ? `<p class="lab-rt-ex">💡 ${esc(C.L(ex.exemplo))}</p>` : `<p class="lab-rt-ex lab-mini">💡 ${T('Exemplo oculto: envolve capítulos além do limite de spoilers.', 'Example hidden: it involves chapters beyond the spoiler limit.')}</p>`) : ''}
    <dl class="lab-dl lab-rt-dl">
      <dt>${T('O que Costello traz', 'What Costello brings')}</dt><dd>${esc(r.Contribuicao_Costello)}</dd>
      <dt>${T('O que o BGRE acrescenta', 'What BGRE adds')}</dt><dd>${esc(r.Extensao_BGRE)}</dd>
      <dt>${T('Exemplo ou prova', 'Example or test')}</dt><dd>${vis ? esc(r.Exemplar_ou_prova) : T('oculto (spoiler)', 'hidden (spoiler)')} ${notaVer}</dd>
      <dt>${T('Limite', 'Limit')}</dt><dd class="lab-rt-lim">${esc(r.Limite)}</dd></dl>
    <p class="lab-jn-acoes">${acao}</p>`;
}

function rtExperimentos(ed, ctr){
  const X = ed.experimentos || {};
  return `<div class="lab-rt-exps">${ctr.map(r => { const x = X[r.ID] || {};
    return `<article class="lab-card lab-rt-exp"><p class="lab-kicker">${T('Experimento', 'Experiment')} ${esc(r.ID)}</p>
      <h4 class="lab-jn-h4"><span class="lab-rt-exp-ic" aria-hidden="true">${x.icone || '🧪'}</span>${esc(x.pergunta ? C.L(x.pergunta) : r.VI)}</h4>
      ${x.A ? `<div class="lab-rt-ab"><div><b>A</b><p>${esc(C.L(x.A))}</p></div><span aria-hidden="true">vs</span><div><b>B</b><p>${esc(C.L(x.B))}</p></div></div>` : ''}
      <dl class="lab-dl lab-rt-dl"><dt>${T('O que muda (variável independente)', 'What changes (independent variable)')}</dt><dd>${esc(r.VI)}</dd>
        <dt>${T('O que fica igual (controle)', 'What stays the same (control)')}</dt><dd>${esc(r.Controle)}</dd>
        <dt>${T('O que se mede', 'What is measured')}</dt><dd>${esc(r.VDs)}</dd>
        <dt>${T('O que enfraqueceria a hipótese', 'What would weaken the hypothesis')}</dt><dd class="lab-rt-lim">${esc(r.Resultado_que_limita_hipotese)}</dd></dl></article>`; }).join('')}</div>`;
}

async function rtHTML(){
  const ok = p => p.catch(() => null);
  // só pede o módulo bgre43 se o release o tiver (releases anteriores não têm a rodada v0.43)
  const cat = await carrega('api/catalog.json').catch(() => []), tem43 = cat.some(c => c.module === 'bgre43');
  const [ed, mat, ctr, res, mb, p16, pr, sens] = await Promise.all([getJSON(BASE + 'ritmo.json', {cache: 'no-cache'}).catch(() => null), tem43 ? ok(tab('bgre43', 'Matriz_conceitual_v43')) : null, tem43 ? ok(tab('bgre43', 'Contrastes_prospectivos_v43')) : null, ok(resumo('bgre29', 'Resumo_v29.json')), ok(tab('bgre29', 'Matriz_binaria_v29')), ok(tab('bgre29', 'Janelas_P16_referencia_v29')), ok(tab('bgre29', 'Precorrentes_referencia_v29')), ok(tab('bgre32', 'Sensibilidade_informacional_v32'))]);
  if(!ed) return {html: '', ed: null, mat: null, ser: null};
  const temV43 = !!(mat && mat.length), ser = await rtSerieCarrega(ed).catch(() => null);
  if(ser && RT.bloco && !ser.bl.some(b => b.bloco === RT.bloco)) RT.bloco = null;
  const aviso = ed.escrito_para_release && ed.escrito_para_release !== S.relId ? `<p class="lab-alerta">${T('Os textos deste estudo foram escritos para o release', 'This study’s texts were written for release')} ${esc(ed.escrito_para_release)}; ${T('o release em uso é', 'the release in use is')} ${esc(S.relId)}.</p>` : '';
  const nav = [['rt-mitos', T('Três ideias erradas', 'Three wrong ideas')], ['rt-camadas', T('Quatro camadas', 'Four layers')], ...(ser ? [['rt-blocos', T('Blocos de atividade', 'Activity blocks')]] : []), ['rt-psg1', T('O que o PSG1 mostra', 'What PSG1 shows')],
    ...(ser && ser.mc.length ? [['rt-concl', T('O que se sustenta', 'What holds')]] : []), ...(ser ? [['rt-serie', T('As análises, uma a uma', 'The analyses, one by one')], ['rt-fund', T('Fundamentos', 'Foundations')]] : []),
    ...(temV43 ? [['rt-livro', T('Costello e o BGRE', 'Costello and BGRE')], ['rt-exp', T('Como testar', 'How to test')]] : []), ...(ser ? [['rt-medir', T('O que falta medir', 'What is left to measure')]] : []), ['rt-etica', T('Saber parar', 'Knowing when to stop')], ['lab-tr-dados', T('Os dados: a partitura', 'The data: the score')]];
  return {ed, mat, ser, html: `<section class="lab-rt" id="rt-estudo" aria-labelledby="rt-h">
    <div class="lab-rt-hero">
      <p class="lab-rt-selo">★ ${T('Em destaque', 'Featured')} · ${esc(C.L(ed.rodada))}</p>
      <h2 class="lab-rt-h" id="rt-h">${T('O ritmo das contingências', 'The rhythm of contingencies')}</h2>
      <p class="lab-rt-ab1">${esc(C.L(ed.abertura))}</p>
      <div class="lab-rt-def"><p class="lab-rt-def-s">${esc(C.L(ed.definicao_simples))}</p><p class="lab-rt-def-f"><b>${T('Definição de trabalho', 'Working definition')}</b> ${esc(C.L(ed.definicao))} ${sig('ritmo', 'ⓘ')}</p></div>
      <nav class="lab-rt-nav" aria-label="${T('Partes do estudo', 'Parts of the study')}">${nav.map(([id, t]) => `<a href="#${id}" data-rt-ir="${id}">${t}</a>`).join('')}</nav>
      ${aviso}
      ${temV43 ? '' : `<p class="lab-alerta">${T('Este release não traz a rodada v0.43; a matriz Costello–BGRE e os experimentos não aparecem.', 'This release does not include round v0.43; the Costello–BGRE matrix and the experiments do not appear.')}</p>`}
    </div>

    <section class="lab-sec" id="rt-mitos"><h3 class="lab-h3">${T('Três ideias erradas sobre ritmo', 'Three wrong ideas about rhythm')}</h3>
      <div class="lab-rt-mitos">${(ed.mitos || []).map(m => `<article class="lab-card lab-rt-mito"><h4 class="lab-h4">✗ ${esc(C.L(m.titulo))}</h4>${rtMitoSVG(m.id)}<p>${esc(C.L(m.texto))}</p></article>`).join('')}</div></section>

    <section class="lab-sec" id="rt-camadas"><h3 class="lab-h3">${T('Quatro camadas que costumam se misturar', 'Four layers that often get mixed up')}</h3>
      <p class="lab-p">${T('Boa parte da confusão sobre ritmo vem de chamar pelo mesmo nome coisas diferentes: o que o jogo permite, o caminho que se faz, o que uma pessoa de fato faz enquanto joga e o que ela sente. O estudo separa as quatro.', 'Much of the confusion about rhythm comes from calling different things by the same name: what the game allows, the path taken, what a person actually does while playing and what they feel. The study separates the four.')}</p>
      ${rtCamadasSVG(ed)}</section>

    ${ser ? rtBlocosHTML(ed, ser) : ''}

    <section class="lab-sec" id="rt-psg1"><h3 class="lab-h3">${T('O que a documentação do PSG1 já mostra', 'What the PSG1 documentation already shows')}</h3>
      <p class="lab-p">${T('Cinco ingredientes do ritmo, cada um medido nos 615 episódios da rota principal. As faixas são a campanha inteira, da esquerda para a direita, na ordem do guia; o fundo alterna os capítulos. A ordem não é tempo de jogo.', 'Five ingredients of rhythm, each measured over the 615 main-route episodes. The strips are the whole campaign, left to right, in guide order; the background alternates chapters. Order is not play time.')}</p>
      ${rtEvidencias(ed, {res, mb, p16, pr, sens})}</section>

    ${ser ? rtConclHTML(ed, ser) + rtSerieHTML(ed, ser) + rtFundHTML(ed) : ''}

    ${temV43 ? `<section class="lab-sec" id="rt-livro"><h3 class="lab-h3">${T('Costello e o BGRE, página por página', 'Costello and BGRE, page by page')}</h3>
      <p class="lab-p">${T('O livro de Costello já trata de ritmo, partituras de design e até de “arquiteturas de ritmo”. Por isso o projeto não reivindica esses termos. A partitura abaixo mostra, página por página, as 15 ideias do livro que a leitura aproveitou. Clique numa linha para ver o que vem de Costello, o que o BGRE acrescenta, um exemplo do PSG1 e o limite de cada uma.', 'Costello’s book already deals with rhythm, design scores and even “architectures of rhythm”. That is why the project claims none of these terms. The score below shows, page by page, the 15 ideas from the book that the reading used. Click a row to see what comes from Costello, what BGRE adds, an example from PSG1 and the limit of each.')}</p>
      <div class="lab-rt-livrow"><div>${rtLivro(ed, mat)}</div><aside class="lab-card lab-jn-card" id="rt-livro-det" aria-live="polite">${rtLivroDet(ed, mat)}</aside></div></section>` : ''}

    ${temV43 && ctr && ctr.length ? `<section class="lab-sec" id="rt-exp"><h3 class="lab-h3">${T('Como testar: sete experimentos propostos', 'How to test: seven proposed experiments')}</h3>
      <p class="lab-p">${T('Nada disso foi feito ainda. São desenhos de experimentos com pessoas jogando versões controladas, em que só uma coisa muda entre as condições A e B. Cada cartão diz também que resultado enfraqueceria a hipótese: resultados nulos ou contrários contam.', 'None of this has been done yet. These are designs for experiments with people playing controlled versions, where only one thing changes between conditions A and B. Each card also says which result would weaken the hypothesis: null or reversed results count.')} ${estatuto('hip')}</p>
      ${rtExperimentos(ed, ctr)}
      <div class="lab-card lab-rt-prop"><h4 class="lab-h4">${T('Cinco proposições que esses experimentos testam', 'Five propositions these experiments test')}</h4><ol>${(ed.proposicoes || []).map(p => `<li>${esc(C.L(p))}</li>`).join('')}</ol></div></section>` : ''}

    ${ser ? rtMedirHTML(ed, ser) : ''}

    <section class="lab-sec" id="rt-etica"><div class="lab-card lab-rt-etica"><h3 class="lab-h4">⏸️ ${T('Ritmo também é saber parar', 'Rhythm is also knowing when to stop')}</h3><p>${esc(C.L(ed.etica))}</p></div>
      ${sobre({n: temV43 ? `${mat.length} ${T('ideias do livro', 'ideas from the book')} · ${(ctr || []).length} ${T('experimentos', 'experiments')} · ${S.ref.length} ${T('episódios', 'episodes')}` : `${S.ref.length} ${T('episódios', 'episodes')}`, fonte: ['modulos/bgre43/Matriz_conceitual_v43.tsv', 'modulos/bgre43/Contrastes_prospectivos_v43.tsv', 'modulos/bgre29/Resumo_v29.json', 'modulos/bgre29/Matriz_binaria_v29.tsv', 'modulos/bgre29/Precorrentes_referencia_v29.tsv', 'modulos/bgre29/Janelas_P16_referencia_v29.tsv', 'modulos/bgre32/Sensibilidade_informacional_v32.tsv'], limite: T('A rodada v0.43 é conceitual: não muda o corpus nem traz coleta nova. A leitura crítica completa e a proveniência do livro ficam no acervo privado do projeto. Os textos simples desta página (assets/lab/ritmo.json) explicam as tabelas, não as substituem. Costello (2018) é a fonte das ideias atribuídas a ela; as traduções analítico-comportamentais são propostas do BGRE.', 'Round v0.43 is conceptual: it does not change the corpus nor bring new data. The full critical reading and the book’s provenance stay in the project’s private archive. The plain texts on this page (assets/lab/ritmo.json) explain the tables; they do not replace them. Costello (2018) is the source of the ideas attributed to her; the behaviour-analytic translations are BGRE proposals.')})}</section>
  </section>`};
}

function rtLiga(el, ed, mat){
  const sec = $('#rt-estudo', el); if(!sec) return;
  const sel = id => { RT.sel = id; const det = $('#rt-livro-det', sec); if(det && ed && mat) det.innerHTML = rtLivroDet(ed, mat); $$('.lab-rt-lane', sec).forEach(g => { const on = g.dataset.rt === id; g.classList.toggle('on', on); g.setAttribute('aria-pressed', String(on)); }); };
  sec.addEventListener('click', ev => {
    const ir = ev.target.closest('[data-rt-ir]'); if(ir){ const alvo = document.getElementById(ir.dataset.rtIr); if(alvo){ ev.preventDefault(); alvo.scrollIntoView({behavior: 'smooth', block: 'start'}); } return; }
    const a = ev.target.closest('a[href^="#lab-"]'); if(a && a.getAttribute('href').startsWith('#lab-')){ const alvo = document.getElementById(a.getAttribute('href').slice(1)); if(alvo){ ev.preventDefault(); alvo.scrollIntoView({behavior: 'smooth', block: 'start'}); } return; }
    const g = ev.target.closest('.lab-rt-lane'); if(g) sel(g.dataset.rt);
  });
  sec.addEventListener('keydown', ev => { const g = ev.target.closest && ev.target.closest('.lab-rt-lane'); if(!g) return;
    if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); sel(g.dataset.rt); }
    if(ev.key === 'ArrowDown' || ev.key === 'ArrowUp'){ ev.preventDefault(); const gs = $$('.lab-rt-lane', sec), i = gs.indexOf(g), n = gs[i + (ev.key === 'ArrowDown' ? 1 : -1)]; if(n){ sel(n.dataset.rt); n.focus(); } } });
}

/* ======================================================= SÉRIE P12 NO ESTUDO DO RITMO
   Blocos de atividade (P12b), matriz de conclusões (P12m.1), as etapas P12a–P12m.2c, fundamentos (texto editorial
   reescrito a partir da v0.41) e o que falta medir (P12m.2b). Textos simples em assets/lab/ritmo.json; todos os
   números são lidos dos arquivos do release ativo. Sem os módulos P12 no release, nada disto aparece. */
Object.assign(RT, {bloco: null, todas: false, etapa: 'P12b', figVer: false});

// caminho com filtros: "a.b[k=v;k2=v2].c" (valores comparados como texto)
function rtPega(o, cam){
  for(const seg of String(cam).split('.')){
    if(o == null) return null;
    const m = seg.match(/^([^[]*)\[(.+)\]$/);
    if(m){ const lst = m[1] ? o[m[1]] : o, cond = m[2].split(';').map(c => c.split('='));
      o = Array.isArray(lst) ? lst.find(x => cond.every(([k, v]) => String(x[k]) === v)) : null; }
    else o = o[seg];
  }
  return o;
}
function rtFmt(v, fmt){
  if(v == null || v === '') return '—';
  const n = Number(v); if(!isFinite(n)) return esc(v);
  if(fmt === 'pct') return num(n * 100, 0) + '%';
  if(fmt === 'dec2') return num(n, 2);
  if(fmt === 'dec3') return (n > 0 ? '+' : '') + num(n, 3);
  return num(n);
}
const rtFam = (ed, k) => (ed.familias || {})[k] || {cor: '#888', nome: {pt: k, en: k}};
const rtCapMax = b => Math.max(...String(b.capitulos || '').split(';').map(Number).filter(isFinite), 0);
const rtBlVis = b => rtCapMax(b) <= S.cap;

async function rtSerieCarrega(ed){
  const cat = await catalogo(), mods = new Set(cat.map(c => c.module));
  if(!mods.has('p12b')) return null;
  const ok = p => p.catch(() => null);
  const [bl, sf, rb, etp, mc, esq, exe] = await Promise.all([ok(tab('p12b', 'Blocos_molares_v29')), ok(tab('p12b', 'Subfases_v29')), ok(tab('p12b', 'Rede_blocos_agregada_v29')), ok(tab('p12b', 'Etapas_por_blocos_v29')),
    mods.has('p12m1') ? ok(tab('p12m1', 'Matriz_conclusoes_v40')) : null, mods.has('p12m2b') ? ok(tab('p12m2b', 'Esquema_registro_temporal_v42')) : null, mods.has('p12m2b') ? ok(tab('p12m2b', 'Exemplares_interface_v42')) : null]);
  // números de cada etapa: lidos dos resumos e tabelas do módulo; etapa sem módulo no release fica sem números
  const nums = {}, figs = {};
  await Promise.all((ed.serie || []).map(async it => {
    if(!it.mod || !mods.has(it.mod)) return;
    nums[it.id] = await Promise.all((it.numeros || []).map(async nn => {
      if(nn.conta){ const t = await ok(tab(it.mod, nn.conta)); return {rot: nn.rot, val: t ? t.length : null, fmt: 'int'}; }
      const j = await ok(resumo(it.mod, nn.arq)); return {rot: nn.rot, val: j ? rtPega(j, nn.cam) : null, fmt: nn.fmt};
    }));
    if(it.figura){ const base = `modulos/${it.mod}/${it.figura}`; const png = cat.find(c => c.path === base + '.png'), svg = cat.find(c => c.path === base + '.svg'); if(png || svg) figs[it.id] = {png: png && png.path, svg: svg && svg.path}; }
  }));
  return {bl: bl || [], sf: sf || [], rb: rb || [], etp: etp || [], mc: mc || [], esq: esq || [], exe: exe || [], nums, figs, mods};
}

/* ---------- partitura de blocos ---------- */
function rtBlocosSVG(ed, d){
  const N = S.ref.length, W = 900, X = p => (p - 1) / N * W, bl = d.bl, sel = RT.bloco;
  const yArc = 78, yB = 82, hB = 46, yS = 148, hS = 22;
  const cen = new Map(bl.map(b => [b.bloco, (X(Number(b.inicio)) + X(Number(b.fim) + 1)) / 2]));
  const bandas = faixasCap().map((f, i) => `<rect x="${X(f.a + .5)}" y="0" width="${X(f.b + .5) - X(f.a + .5)}" height="172" fill="${i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(255,255,255,0)'}"/><text x="${(X(f.a + .5) + X(f.b + .5)) / 2}" y="11" text-anchor="middle" class="lab-svg-cap">${T('C', 'Ch')}${pz(f.ch)}</text>`).join('');
  const arcos = d.rb.filter(r => RT.todas || (sel && (r.source_bloco === sel || r.target_bloco === sel))).map(r => {
    const x1 = cen.get(r.source_bloco), x2 = cen.get(r.target_bloco); if(x1 == null || x2 == null) return '';
    const hh = Math.min(56, 10 + Math.abs(x2 - x1) * .18), k = KIND[r.classe] || KIND.U, n = Number(r.n_relacoes) || 1;
    return `<path d="M${x1},${yArc} Q${(x1 + x2) / 2},${yArc - hh * 2} ${x2},${yArc}" fill="none" stroke="${k.cor}" stroke-width="${Math.min(4, .8 + n * .6)}" stroke-dasharray="${(k.dash || []).join(' ')}" opacity=".9"><title>${esc(r.source_bloco)} → ${esc(r.target_bloco)} · ${esc(r.classe)} × ${n}</title></path>`;
  }).join('');
  const blocos = bl.map(b => { const x = X(Number(b.inicio)), w = X(Number(b.fim) + 1) - x, f = rtFam(ed, b.familia), on = b.bloco === sel, vis = rtBlVis(b);
    const rot = `${b.bloco} · ${C.L(f.nome)} · ${vis ? b.atividade : T('oculto (spoiler)', 'hidden (spoiler)')} · ${b.n_ecps} ${T('episódios', 'episodes')}`;
    return `<g class="lab-rt-bl${on ? ' on' : ''}" data-bloco="${esc(b.bloco)}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${esc(rot)}"><rect x="${x + .3}" y="${yB}" width="${Math.max(1, w - .6)}" height="${hB}" fill="${f.cor}" opacity="${sel && !on ? .55 : .95}"/>${on ? `<rect x="${x}" y="${yB - 2}" width="${w}" height="${hB + 4}" fill="none" stroke="#FFF0A8" stroke-width="2.5"/>` : ''}${w > 26 ? `<text x="${x + w / 2}" y="${yB + hB / 2 + 4}" text-anchor="middle" class="lab-rt-bl-t">${esc(b.bloco)}</text>` : ''}<title>${esc(rot)}</title></g>`; }).join('');
  const famDe = new Map(bl.map(b => [b.bloco, b.familia]));
  const subs = d.sf.map(s => { const x = X(Number(s.inicio)), w = X(Number(s.fim) + 1) - x, on = s.bloco === sel;
    return `<rect x="${x + .25}" y="${yS}" width="${Math.max(.8, w - .5)}" height="${hS}" fill="${rtFam(ed, famDe.get(s.bloco)).cor}" opacity="${on ? .95 : sel ? .25 : .55}"><title>${esc(s.fase)} · ${esc(s.bloco)} · ${s.n_ecps} ${T('episódios', 'episodes')}</title></rect>`; }).join('');
  const ticks = [1, 100, 200, 300, 400, 500, N].map(p => `<text x="${Math.min(W - 10, Math.max(6, X(p)))}" y="186" text-anchor="middle" class="lab-svg-eixo">${p}</text>`).join('');
  return `<svg class="lab-svg lab-rt-blsvg" viewBox="0 0 ${W} 192" role="group" aria-label="${T('Partitura de blocos de atividade ao longo da rota principal', 'Score of activity blocks along the main route')}">${bandas}${arcos}
    <text x="2" y="${yB - 4}" class="lab-svg-cap">${T('blocos', 'blocks')}</text>${blocos}<text x="2" y="${yS - 3}" class="lab-svg-cap">${T('subfases', 'sub-phases')}</text>${subs}${ticks}</svg>`;
}
function rtBlocoDet(ed, d){
  const b = d.bl.find(x => x.bloco === RT.bloco);
  if(!b) return `<p class="lab-kicker">${T('Inspetor de bloco', 'Block inspector')}</p><p class="lab-p">${T('Clique num bloco da partitura (ou use Tab e Enter) para ver o que acontece nele.', 'Click a block in the score (or use Tab and Enter) to see what happens in it.')}</p>
    <p class="lab-mini">${T('As linhas acima dos blocos mostram dependências candidatas que ligam um bloco a outro. A espessura cresce com o número de ligações.', 'The lines above the blocks show candidate dependencies linking one block to another. Thickness grows with the number of links.')}</p>`;
  const f = rtFam(ed, b.familia), vis = rtBlVis(b), oc = txt => vis ? esc(txt) : `<span class="lab-spo">${T('oculto · cap. ', 'hidden · ch. ')}${pz(rtCapMax(b))}</span>`;
  const n = Number(b.n_ecps) || 1;
  const comp = ns => Object.keys(b).filter(k => k.startsWith(ns + '_') && Number(b[k]) > 0).map(k => [k.slice(2), Number(b[k])]).sort((x, y) => y[1] - x[1]).slice(0, 6)
    .map(([k, v]) => `<div class="lab-rt-cb"><span>${esc(vocTxt(ns, k))} <small>${esc(k)}</small></span><i style="--w:${Math.round(v / n * 100)}%;--c:${COR[ns]}"></i><b>${v}</b></div>`).join('');
  const subs = d.sf.filter(s => s.bloco === b.bloco);
  const liga = d.rb.filter(r => r.source_bloco === b.bloco || r.target_bloco === b.bloco);
  const etapas = d.etp.filter(e => String(e.blocos || '').split(';').includes(b.bloco));
  const porDg = new Map(); etapas.forEach(e => { const k = e.dungeon || '—'; const o = porDg.get(k) || {n: 0, mv: 0, prim: e.step, compart: 0}; o.n++; o.mv += Number(e.moves) || 0; if(e.atribuicao_bloco && e.atribuicao_bloco !== 'única') o.compart++; porDg.set(k, o); });
  const dgNome = id => String(id).split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return `<div class="lab-rt-bldet"><div><p class="lab-kicker">${T('Bloco', 'Block')} ${esc(b.bloco)} · <span class="lab-rt-fam" style="--c:${f.cor}">${esc(C.L(f.nome))}</span></p>
    <h3 class="lab-rs-h2">${oc(b.atividade)}</h3>
    <p class="lab-mini">${String(b.capitulos).split(';').map(c => capTag(Number(c))).join(', ')} · ${T('posições', 'positions')} ${b.inicio}–${b.fim} · <b>${b.n_ecps}</b> ${T('episódios', 'episodes')} · <b>${subs.length}</b> ${T('subfases', 'sub-phases')}</p>
    <dl class="lab-dl"><dt>${T('O que se produz', 'What is produced')}</dt><dd>${oc(b.produtos_documentais)}</dd><dt>${T('Termina quando', 'Ends when')}</dt><dd>${oc(b.criterio_fim)}</dd><dt>${T('Último produto documentado', 'Last documented product')}</dt><dd>${oc(b.produto_final_documentado)}</dd></dl>
    <div class="lab-dois lab-rt-comp"><div><h4 class="lab-h4">${T('Ações (R) mais presentes', 'Most present actions (R)')}</h4>${comp('R') || '—'}</div><div><h4 class="lab-h4">${T('Mudanças (C) mais presentes', 'Most present changes (C)')}</h4>${comp('C') || '—'}</div></div>
    <p class="lab-mini">${T('Número de episódios do bloco com cada código; um episódio pode ter vários.', 'Number of the block’s episodes with each code; one episode can have several.')}</p></div><div>
    <h4 class="lab-h4">${T('Subfases', 'Sub-phases')}</h4><ol class="lab-rt-subs">${subs.map(s => `<li><b>${esc(s.fase)}</b> ${oc(s.atividade)} <span class="lab-mini">· ${s.n_ecps} ${T('ep.', 'ep.')} · ${ecp(s.id_inicio)}${s.id_fim !== s.id_inicio ? '–' + ecp(s.id_fim) : ''}</span></li>`).join('')}</ol>
    <h4 class="lab-h4">${T('Ligações com outros blocos', 'Links with other blocks')}</h4>${liga.length ? `<ul class="lab-rt-liga">${liga.map(r => { const saida = r.source_bloco === b.bloco, outro = saida ? r.target_bloco : r.source_bloco; return `<li>${chipK(r.classe)} ${saida ? '→' : '←'} <button type="button" class="lab-bt sm" data-rt-bl="${esc(outro)}">${esc(outro)}</button> × ${esc(r.n_relacoes)}</li>`; }).join('')}</ul>` : `<p class="lab-mini">${T('Nenhuma ligação codificada entre este bloco e outros com os dois extremos na rota principal. Isso não é ausência de contingências.', 'No coded link between this block and others with both ends on the main route. That is not an absence of contingencies.')}</p>`}
    ${porDg.size ? `<h4 class="lab-h4">${T('No mapa', 'On the map')}</h4><ul class="lab-rt-liga">${[...porDg].map(([dg, o]) => `<li><a href="${lk('espaco', null, {etapa: o.prim})}">${vis ? esc(dgNome(dg)) : T('local oculto', 'hidden place')}</a> · ${o.n} ${T('etapas', 'steps')} · ${num(o.mv)} ${T('deslocamentos previstos', 'predicted moves')}${o.compart ? ` · ${o.compart} ${T('compartilhada(s) com outro bloco', 'shared with another block')}` : ''}</li>`).join('')}</ul>` : ''}
    <p class="lab-rt-acoes"><a class="lab-bt sm" href="${ecpHref(b.id_inicio)}">${T('Primeiro episódio', 'First episode')} ${esc(b.id_inicio)}</a><a class="lab-bt sm" href="${lk('trilhas', null, {a: b.inicio, b: b.fim, bloco: b.bloco})}" data-rt-dados="1">${T('Ver o trecho nos dados', 'See the range in the data')}</a><a class="lab-bt sm" href="${lk('rede', null, {ego: b.id_inicio})}">${T('Ver na rede', 'See in the network')}</a></p>
    <p class="lab-mini">${Number(b.n_fronteiras_pendentes) ? `${b.n_fronteiras_pendentes} ${T('episódio(s) do bloco com proposta de fronteira em aberto', 'episode(s) in the block with an open boundary proposal')} · ` : ''}${estatuto('hip')} ${esc(b.estatuto)}</p></div></div>`;
}
function rtBlocosHTML(ed, d){
  const famUsadas = [...new Set(d.bl.map(b => b.familia))], conta = k => d.bl.filter(b => b.familia === k), eps = k => conta(k).reduce((s, b) => s + Number(b.n_ecps), 0);
  return `<section class="lab-sec" id="rt-blocos"><h3 class="lab-h3">${T('A campanha em blocos de atividade', 'The campaign in activity blocks')} <small>P12b · v0.29</small></h3>
    <p class="lab-p">${esc(C.L(ed.blocos_intro))}</p>
    <div class="lab-rt-blfam">${famUsadas.sort((a, b) => eps(b) - eps(a)).map(k => { const f = rtFam(ed, k); return `<span class="lab-rt-fam" style="--c:${f.cor}" title="${esc(C.L(f.simples))}"><b>${esc(C.L(f.nome))}</b> ${conta(k).length} ${T('blocos', 'blocks')} · ${eps(k)} ${T('ep.', 'ep.')}</span>`; }).join('')}</div>
    <div class="lab-rede-barra"><label class="lab-campo"><span>${T('Escolher bloco', 'Pick a block')}</span><select data-rt-sel><option value="">—</option>${d.bl.map(b => `<option value="${esc(b.bloco)}"${b.bloco === RT.bloco ? ' selected' : ''}>${esc(b.bloco)} · ${rtBlVis(b) ? esc(b.atividade) : T('oculto (spoiler)', 'hidden (spoiler)')}</option>`).join('')}</select></label>
      <label class="lab-check"><input type="checkbox" data-rt-todas${RT.todas ? ' checked' : ''}> ${T('Mostrar todas as ligações entre blocos', 'Show all links between blocks')}</label></div>
    <div class="lab-rt-blw"><div class="lab-rt-blpart" id="rt-bl-svg">${rtBlocosSVG(ed, d)}</div><aside class="lab-card lab-rt-blcard" id="rt-bl-det" aria-live="polite">${rtBlocoDet(ed, d)}</aside></div>
    ${legenda(['N', 'F', 'U', 'AUTO'].map(k => ({cor: KIND[k].cor, nome: esc(C.L(KIND[k].curto))})))}
    ${sobre({n: `${d.bl.length} ${T('blocos', 'blocks')} · ${d.sf.length} ${T('subfases', 'sub-phases')} · ${S.ref.length} ${T('episódios', 'episodes')}`, fonte: ['modulos/p12b/Blocos_molares_v29.tsv', 'modulos/p12b/Subfases_v29.tsv', 'modulos/p12b/Rede_blocos_agregada_v29.tsv', 'modulos/p12b/Protocolo_P12b_v29.md'], limite: C.L(ed.blocos_limite)})}</section>`;
}

/* ---------- o que se sustenta (matriz v0.40) ---------- */
const RT_EST = [['apoio', /sustentado condicionalmente/i, '#5FD38A'], ['parcial', /qualificad/i, '#F3C94A'], ['nao', /não robusto|não sustentad|não dedutível|sensível/i, '#FF9A5A'], ['aval', /não avaliad/i, '#8FA4B4'], ['descr', /descritiv/i, '#6EA8FF']];
const rtEst = txt => RT_EST.find(([, re]) => re.test(txt || '')) || ['descr', null, '#6EA8FF'];
function rtConclHTML(ed, d){
  if(!d.mc.length) return '';
  const ordem = ['apoio', 'parcial', 'descr', 'nao', 'aval'];
  const linhas = d.mc.map(r => ({r, e: rtEst(r.estatuto), g: (ed.conclusoes || {})[r.afirmacao] || {}})).sort((a, b) => ordem.indexOf(a.e[0]) - ordem.indexOf(b.e[0]));
  const cont = k => linhas.filter(l => l.e[0] === k).length;
  return `<section class="lab-sec" id="rt-concl"><h3 class="lab-h3">${T('O que se sustenta e o que não se sustenta', 'What holds and what does not')} <small>P12m.1 · v0.40</small></h3>
    <p class="lab-p">${esc(C.L(ed.conclusoes_intro))}</p>
    <div class="lab-rt-estleg">${ordem.filter(cont).map(k => `<span class="lab-rt-est" style="--c:${RT_EST.find(x => x[0] === k)[2]}">${esc(C.L(ed.estatutos[k]))} · ${cont(k)}</span>`).join('')}</div>
    <div class="lab-rt-concl">${linhas.map(({r, e, g}) => { const vis = rtVis(r.resultado + ' ' + r.fonte + ' ' + r.limite);
      return `<article class="lab-card lab-rt-cc" style="--c:${e[2]}"><p class="lab-rt-est" style="--c:${e[2]}">${esc(C.L(ed.estatutos[e[0]]))}</p>
      <h4 class="lab-h4">${g.pergunta ? esc(C.L(g.pergunta)) : esc(r.afirmacao)}</h4>${g.simples ? `<p>${esc(C.L(g.simples))}</p>` : ''}
      <details><summary>${T('o registro original', 'the original record')}</summary><dl class="lab-dl"><dt>${T('afirmação', 'claim')}</dt><dd>${esc(r.afirmacao)}</dd><dt>${T('estado', 'status')}</dt><dd>${esc(r.estatuto)}</dd>
        <dt>${T('resultado', 'result')}</dt><dd>${vis ? esc(r.resultado) : T('oculto (spoiler)', 'hidden (spoiler)')} <small class="lab-mini">(${vis ? esc(r.fonte) : '—'})</small></dd><dt>${T('limite', 'limit')}</dt><dd class="lab-rt-lim">${esc(r.limite)}</dd></dl></details></article>`; }).join('')}</div>
    ${sobre({n: `${d.mc.length} ${T('afirmações', 'claims')}`, fonte: ['modulos/p12m1/Matriz_conclusoes_v40.tsv', 'modulos/p12m1/Manual_indicadores_v40.md', 'modulos/p12m1/Catalogo_indicadores_v40.tsv'], limite: T('A matriz e o manual são julgamentos analíticos, não resultados automáticos. Não houve validação independente. Nenhum escore único de ritmo é recomendado.', 'The matrix and the manual are analytic judgements, not automatic results. There was no independent validation. No single rhythm score is recommended.')})}</section>`;
}

/* ---------- as etapas, uma a uma ---------- */
function rtSerieDet(ed, d){
  const it = (ed.serie || []).find(x => x.id === RT.etapa) || ed.serie[0]; if(!it) return '';
  const tem = !it.mod || d.mods.has(it.mod), nums = d.nums[it.id] || [], fig = d.figs[it.id];
  const exVis = it.exemplo && it.exemplo.cap <= S.cap;
  const figHTML = fig ? (S.cap < S.capMax && !RT.figVer ? `<p><button type="button" class="lab-bt sm" data-rt-fig="1">🖼 ${T('Mostrar a figura original (pode citar lugares e chefes de todos os capítulos)', 'Show the original figure (may name places and bosses from every chapter)')}</button></p>`
    : `<figure class="lab-figp lab-rt-sfig"><a href="${S.base + (fig.svg || fig.png)}" target="_blank" rel="noopener"><img src="${S.base + (fig.png || fig.svg)}" alt="${esc(C.L(it.titulo))}" loading="lazy" onerror="this.closest('figure').classList.add('lab-fig-falta')"></a><span class="lab-fig-msg">${T('Figura não incluída nesta prévia; está no release completo e na galeria do site publicado.', 'Figure not included in this preview; it is in the full release and in the published site’s gallery.')}</span><figcaption>${estatuto('fig')} ${fontes([fig.svg || fig.png])}</figcaption></figure>`) : '';
  return `<p class="lab-kicker">${esc(it.id)} · v${esc(it.v)} · ${esc(C.L((ed.eixos_nome || {})[it.eixo] || {pt: it.eixo, en: it.eixo}))}</p>
    <h3 class="lab-rs-h2">${esc(C.L(it.pergunta))}</h3>
    ${tem ? '' : `<p class="lab-alerta">${T('Este release não traz os arquivos desta etapa.', 'This release does not include this step’s files.')}</p>`}
    <dl class="lab-dl lab-rt-dl"><dt>${T('O que foi feito', 'What was done')}</dt><dd>${esc(C.L(it.fez))}</dd><dt>${T('O que se encontrou', 'What was found')}</dt><dd>${esc(C.L(it.achou))}</dd>
      ${it.exemplo ? `<dt>${T('Exemplo', 'Example')}</dt><dd>${exVis ? esc(C.L(it.exemplo)) : `<span class="lab-spo">${T('oculto · cap. ', 'hidden · ch. ')}${pz(it.exemplo.cap)}</span>`}</dd>` : ''}
      <dt>${T('Limite', 'Limit')}</dt><dd class="lab-rt-lim">${esc(C.L(it.limite))}</dd></dl>
    ${nums.length ? `<div class="lab-kpis lab-kpis-sm">${nums.map(nn => kpi(rtFmt(nn.val, nn.fmt), esc(C.L(nn.rot)))).join('')}</div><p class="lab-mini">${T('Números lidos dos arquivos do módulo neste release.', 'Numbers read from the module’s files in this release.')}</p>` : ''}
    ${figHTML}
    <p class="lab-rt-acoes">${it.ir ? `<a class="lab-bt sm pri" href="#${it.ir}" data-rt-ir="${it.ir}">${T('Ir para a seção', 'Go to the section')} ↓</a>` : ''}${it.mod && tem ? `<a class="lab-bt sm" href="${lk('dados', null, {mod: it.mod})}">${T('Arquivos do módulo', 'Module files')}</a>` : ''}${it.mod && tem ? `<a class="lab-bt sm" href="${lk('galeria', null, {mod: it.mod})}">${T('Figuras', 'Figures')}</a>` : ''}</p>`;
}
function rtSerieHTML(ed, d){
  const it = ed.serie || [];
  return `<section class="lab-sec" id="rt-serie"><h3 class="lab-h3">${T('As análises, uma a uma', 'The analyses, one by one')} <small>P12a–P12m.2c · v0.28–v0.43</small></h3>
    <p class="lab-p">${esc(C.L(ed.serie_intro))}</p>
    <div class="lab-rt-serie"><ol class="lab-rt-slist" role="list">${it.map(x => `<li><button type="button" class="lab-rt-sbt${x.id === RT.etapa ? ' on' : ''}" data-rt-etapa="${esc(x.id)}" aria-pressed="${x.id === RT.etapa}"><b>${esc(x.id)}</b><span>${esc(C.L(x.titulo))}</span>${x.mod && !d.mods.has(x.mod) ? '<small>—</small>' : ''}</button></li>`).join('')}
      <li><span class="lab-rt-sbt lab-rt-pend"><b>P12m.3</b><span>${T('Experimentos com pessoas · pendente', 'Experiments with people · pending')}</span></span></li></ol>
      <div class="lab-card lab-rt-sdet" id="rt-serie-det" aria-live="polite">${rtSerieDet(ed, d)}</div></div></section>`;
}

/* ---------- fundamentos (v0.41, reescrito) ---------- */
function rtFundHTML(ed){
  const f = ed.fundamentos; if(!f) return '';
  const nomeEixo = id => C.L((ed.eixos_nome || {})[id] || {pt: id, en: id});
  return `<section class="lab-sec" id="rt-fund"><h3 class="lab-h3">${T('Fundamentos: com quem o estudo conversa', 'Foundations: who the study talks to')} <small>P12m.2 · v0.41</small></h3>
    <div class="lab-card lab-rt-tese"><p>${esc(C.L(f.tese))}</p></div>
    <h4 class="lab-h4">${T('Cinco eixos para descrever ritmo', 'Five axes to describe rhythm')}</h4>
    <div class="lab-rt-eixos">${f.eixos.map((e, i) => `<article class="lab-card lab-rt-eixo"><span class="lab-rt-eixo-n">${i + 1}</span><h5>${esc(nomeEixo(e.id))}</h5><p>${esc(C.L(e.def))}</p><p class="lab-mini">${T('Como se mede aqui', 'How it is measured here')}: ${esc(C.L(e.ind))}</p></article>`).join('')}</div>
    <p class="lab-mini">${esc(C.L(f.transversais))}</p>
    <h4 class="lab-h4">${T('O diálogo com outros autores', 'The dialogue with other authors')}</h4>
    <div class="lab-rt-dialogo">${f.dialogo.map(a => `<details class="lab-card lab-rt-autor"><summary><b>${esc(a.quem)}</b> <span>${esc(C.L(a.ideia))}</span></summary><dl class="lab-dl"><dt>${T('Como o estudo usa', 'How the study uses it')}</dt><dd>${esc(C.L(a.uso))}</dd>${a.limite ? `<dt>${T('Até onde vai', 'How far it goes')}</dt><dd class="lab-rt-lim">${esc(C.L(a.limite))}</dd>` : ''}</dl></details>`).join('')}</div>
    <p class="lab-p">${esc(C.L(f.contribuicao))}</p>
    <h4 class="lab-h4">${T('Seis proposições que podem ser refutadas', 'Six propositions that can be refuted')}</h4>
    ${tabela(f.proposicoes.map(p => ({id: p.id, prop: C.L(p.txt), evid: C.L(p.evid), teste: p.teste ? C.L(p.teste) : ''})), [{k: 'id', t: ''}, {k: 'prop', t: T('proposição', 'proposition')}, {k: 'evid', t: T('o que a documentação mostra', 'what the documentation shows')}, {k: 'teste', t: T('como testar', 'how to test')}], {cls: 'lab-rt-ptab'})}
    <p class="lab-mini">${estatuto('hip')} ${T('Síntese conceitual provisória; não é revisão sistemática. As referências completas estão em Método e ciência viva.', 'Provisional conceptual synthesis; not a systematic review. Full references are in Method and living science.')} <a href="${lk('ciencia')}">${T('Ver referências', 'See references')}</a></p></section>`;
}

/* ---------- o que falta medir (v0.42) e próximo passo ---------- */
function rtMedirHTML(ed, d){
  const m = ed.medir; if(!m) return '';
  const ex = d.exe.map(r => { const e = S.byId.get(r.id); return Object.assign({}, r, {contexto_documental: e && e.chapter > S.cap ? T('oculto (spoiler)', 'hidden (spoiler)') : r.contexto_documental}); });
  return `<section class="lab-sec" id="rt-medir"><h3 class="lab-h3">${T('O que ainda falta medir', 'What is still left to measure')} <small>P12m.2b · v0.42</small></h3>
    <p class="lab-p">${esc(C.L(m.intro))}</p>
    ${d.esq.length ? `<div class="lab-dois"><div class="lab-card"><h4 class="lab-h4">${T('Esquema de registro proposto', 'Proposed recording scheme')}</h4>${tabela(d.esq, [{k: 'campo', t: T('campo', 'field')}, {k: 'tipo', t: T('tipo', 'type')}, {k: 'definicao', t: T('definição', 'definition')}, {k: 'regra', t: T('regra', 'rule')}])}</div>
      <div class="lab-card"><h4 class="lab-h4">${T('Episódios exemplares: o que se sabe de tempo', 'Exemplar episodes: what is known about time')}</h4>${tabela(ex, [{k: 'id', t: 'ID'}, {k: 'contexto_documental', t: T('contexto', 'context')}, {k: 'latencia_ms', t: T('latência', 'latency')}, {k: 'duracao_input_ms', t: T('duração', 'duration')}, {k: 'intervalo_entre_onsets_ms', t: T('intervalo', 'interval')}])}<p class="lab-mini">${T('ND = não determinado. Desconhecido não é zero.', 'ND = not determined. Unknown is not zero.')}</p></div></div>` : ''}
    <div class="lab-dois"><div class="lab-card lab-rt-pendc"><h4 class="lab-h4">⏳ ${T('Próximo passo', 'Next step')}</h4><p>${esc(C.L(m.pendente))}</p></div><div class="lab-card lab-rt-pendc"><h4 class="lab-h4">📝 ${T('Projeto', 'Plan')}</h4><p>${esc(C.L(m.projeto))}</p></div></div>
    ${d.esq.length ? sobre({fonte: ['modulos/p12m2b/Esquema_registro_temporal_v42.tsv', 'modulos/p12m2b/Exemplares_interface_v42.tsv'], limite: T('Esquema prospectivo. A leitura crítica do artigo de Costello fica no acervo privado.', 'A prospective scheme. The critical reading of Costello’s article stays in the private archive.')}) : ''}</section>`;
}

function rtLigaSerie(el, ed, d){
  const sec = $('#rt-estudo', el); if(!sec || !d) return;
  const pintaBl = () => { const s = $('#rt-bl-svg', sec), det = $('#rt-bl-det', sec); if(s) s.innerHTML = rtBlocosSVG(ed, d); if(det) det.innerHTML = rtBlocoDet(ed, d); };
  const selBl = id => { RT.bloco = RT.bloco === id ? null : id; pintaBl(); const sl = $('[data-rt-sel]', sec); if(sl) sl.value = RT.bloco || ''; const g = RT.bloco && $(`.lab-rt-bl[data-bloco="${RT.bloco}"]`, sec); if(g) g.focus({preventScroll: true}); };
  const pintaSerie = () => { const det = $('#rt-serie-det', sec); if(det) det.innerHTML = rtSerieDet(ed, d); $$('.lab-rt-sbt[data-rt-etapa]', sec).forEach(b => { const on = b.dataset.rtEtapa === RT.etapa; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); };
  sec.addEventListener('click', ev => {
    const g = ev.target.closest('.lab-rt-bl'); if(g){ selBl(g.dataset.bloco); return; }
    const o = ev.target.closest('[data-rt-bl]'); if(o){ RT.bloco = null; selBl(o.dataset.rtBl); return; }
    const e = ev.target.closest('[data-rt-etapa]'); if(e){ RT.etapa = e.dataset.rtEtapa; pintaSerie(); return; }
    if(ev.target.closest('[data-rt-fig]')){ RT.figVer = true; pintaSerie(); }
  });
  sec.addEventListener('change', ev => { if(ev.target.matches('[data-rt-todas]')){ RT.todas = ev.target.checked; pintaBl(); }
    if(ev.target.matches('[data-rt-sel]')){ RT.bloco = ev.target.value || null; pintaBl(); } });
  sec.addEventListener('keydown', ev => { const g = ev.target.closest && ev.target.closest('.lab-rt-bl'); if(!g) return;
    if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); selBl(g.dataset.bloco); }
    if(ev.key === 'ArrowRight' || ev.key === 'ArrowLeft'){ ev.preventDefault(); const gs = $$('.lab-rt-bl', sec), i = gs.indexOf(g), n = gs[i + (ev.key === 'ArrowRight' ? 1 : -1)]; if(n) n.focus(); } });
}


/* ======================================================= RELAÇÕES MOLARES */
const MO = {k: new Set(['N', 'F']), min: 0, cadeia: '', janelas: true, sel: null, cen: 'D_nao_sequencial'};
function logicaSVG(l){
  const ids = l.ids.split(';').filter(Boolean), op = /OU/.test(l.operador) ? 'OU' : /^E|E \+|E cand/.test(l.operador) ? 'E' : '?';
  const h = Math.max(70, ids.length * 26 + 20), w = 420;
  return `<svg class="lab-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(l.caso)}: ${esc(l.condicao)}">${ids.map((id, i) => { const y = 16 + i * ((h - 32) / Math.max(1, ids.length - 1 || 1)); const yy = ids.length === 1 ? h / 2 : y;
    return `<path d="M120,${yy} C170,${yy} 170,${h / 2} 205,${h / 2}" stroke="#B48CFF" fill="none" stroke-width="1.6"/><a href="${ecpHref(id)}"><text x="114" y="${yy + 4}" text-anchor="end" class="lab-svg-eixo">${esc(id)}</text></a>`; }).join('')}
    <polygon points="215,${h / 2 - 16} 235,${h / 2} 215,${h / 2 + 16} 195,${h / 2}" fill="${op === 'E' ? '#F3B14A' : op === 'OU' ? '#6EA8FF' : '#8FA4B4'}"/><text x="215" y="${h / 2 + 4}" text-anchor="middle" style="font:700 11px var(--f-pix);fill:#03121C">${op}</text>
    <line x1="235" y1="${h / 2}" x2="290" y2="${h / 2}" stroke="#4FD8F0" stroke-width="2"/><a href="${ecpHref(l.alvo)}"><circle cx="298" cy="${h / 2}" r="7" fill="#FFF0A8"/><text x="310" y="${h / 2 + 4}" class="lab-svg-eixo">${esc(l.alvo)}</text></a></svg>`;
}
function arcosSVG(rels, jan, cadeiaRels){
  const N = S.ref.length, w = 1000, y0 = 250, h = 500, X = p => 20 + (p - 1) / (N - 1) * (w - 40);
  const maxD = Math.max(1, ...rels.map(r => Math.abs(nv(r.distancia_assinada) || 0)));
  const H = d => 18 + Math.sqrt(d / maxD) * 210;
  let s = `<svg class="lab-svg lab-arcos" viewBox="0 0 ${w} ${h}" role="img" aria-label="${T('Arcos das relações N (acima) e F (abaixo) ao longo da ordem de referência', 'Arcs of N (above) and F (below) relations along the reference order')}">`;
  for(const f of faixasCap()) s += `<rect x="${X(f.a + .5)}" y="${y0 - 6}" width="${Math.max(1, X(f.b - .5) - X(f.a + .5))}" height="12" fill="${f.cor.replace('.05', '.25').replace('.06', '.25')}"/><text x="${(X(f.a + .5) + X(f.b - .5)) / 2}" y="${y0 + 4}" text-anchor="middle" class="lab-svg-cap">${f.rot}</text>`;
  if(MO.janelas) jan.forEach(j => { const a = nv(j.ord_min_ref), b = nv(j.ord_max_ref); if(a == null) return; s += `<rect x="${X(a)}" y="${y0 + 10}" width="${Math.max(3, X(b) - X(a))}" height="8" fill="#F3B14A" opacity=".55"><title>${esc(j.janela)} · ${esc(j.caso)} · ${a}–${b}</title></rect>`; });
  for(const r of rels){
    const a = nv(r.origem_ord), b = nv(r.destino_ord); if(a == null || b == null) continue;
    const x1 = X(a), x2 = X(b), d = Math.abs(b - a), cima = r.classe === 'N', hh = H(d), K = KIND[r.classe];
    const dest = cadeiaRels ? cadeiaRels.has(r.rel_id) : true, sel = MO.sel === r.rel_id;
    s += `<path class="lab-arco${sel ? ' sel' : ''}" data-mo="${esc(r.rel_id)}" d="M${x1},${y0 + (cima ? -8 : 20)} C${x1},${cima ? y0 - 8 - hh : y0 + 20 + hh} ${x2},${cima ? y0 - 8 - hh : y0 + 20 + hh} ${x2},${y0 + (cima ? -8 : 20)}" stroke="${K.cor}" stroke-width="${sel ? 3.4 : dest ? 1.6 : .8}" fill="none" opacity="${dest ? (sel ? 1 : .8) : .12}" ${K.dash.length ? `stroke-dasharray="${K.dash.join(' ')}"` : ''} tabindex="0"><title>${esc(r.rel_id)} · ${esc(r.source)} → ${esc(r.target)} · ${esc(r.type)} · ${d} ${T('posições', 'positions')}</title></path>`;
    if(dest) s += `<circle cx="${x2}" cy="${y0 + (cima ? -8 : 20)}" r="2.4" fill="${K.cor}"/>`;
  }
  return s + `<text x="20" y="20" class="lab-svg-eixo">N ↑ ${T('necessidade local candidata', 'candidate local necessity')}</text><text x="20" y="${h - 8}" class="lab-svg-eixo">F ↓ ${T('facilitação candidata', 'candidate facilitation')}</text></svg>`;
}
async function desenhaArcos(el, pr, jan, segs){
  const cadeia = segs.find(c => c.cadeia === MO.cadeia);
  const elos = MO.cadeia ? (await tab('arc10', 'Elos_P15_v10')).filter(e => e.cadeia === MO.cadeia) : [];
  const cRels = cadeia ? new Set(elos.flatMap(e => e.relacoes.split(/[;,\s]+/))) : null;
  const rels = pr.filter(r => MO.k.has(r.classe) && Math.abs(nv(r.distancia_assinada) || 0) >= MO.min);
  $('#lab-mo-arcos', el).innerHTML = arcosSVG(rels, jan, cRels);
  $('#lab-mo-st', el).innerHTML = `<b>${rels.length}</b> ${T('dependências exibidas de', 'dependencies shown out of')} ${pr.length} ${T('com as duas pontas na rota principal', 'with both ends on the main route')} · ${rels.filter(r => r.classe === 'N').length} ${T('de necessidade', 'necessity')} · ${rels.filter(r => r.classe === 'F').length} ${T('de facilitação', 'facilitation')}`;
  const r = MO.sel && pr.find(x => x.rel_id === MO.sel);
  $('#lab-mo-det', el).innerHTML = r ? `<h4>${chipK(r.classe)} ${esc(r.type)} <small class="lab-mini">(${T('ligação', 'link')} ${esc(r.rel_id)})</small></h4><p>${ecp(r.source, true)} → ${ecp(r.target, true)}</p><dl class="lab-dl"><dt>${T('distância na rota', 'distance on the route')}</dt><dd>${num(nv(r.distancia_assinada))} ${T('episódios entre um e outro (não é tempo)', 'episodes apart (not time)')}</dd><dt>${T('o que a origem produz', 'what the source produces')}</dt><dd>${oculta(S.byId.get(r.source), r.produto)}</dd><dt>${T('justificativa', 'justification')}</dt><dd>${linkaIDs(r.justification)}</dd><dt>${T('evidência', 'evidence')}</dt><dd>${esc(r.evidence)}</dd><dt>${T('limite', 'limit')}</dt><dd>${esc(r.limite)}</dd><dt>${T('decisão da revisão', 'review decision')}</dt><dd>${esc(r.adjudicacao)}</dd></dl>`
    : `<p class="lab-mini">${T('Clique num arco para ver de onde vem a dependência, o que ela exige e por que foi classificada assim. A altura do arco cresce com a distância na rota; não indica tempo nem força.', 'Click an arc to see where the dependency comes from, what it requires and why it was classified that way. Arc height grows with distance on the route; it shows neither time nor strength.')}</p>`;
  $('#lab-mo-cadeia', el).innerHTML = cadeia ? `<div class="lab-elos">${elos.map(e => `<div class="lab-elo"><p class="lab-mini">${T('elo', 'link')} ${esc(e.elo)} · ${chipK(e.classes)}</p><p>${ecp(e.origem)} <b>${oculta(S.byId.get(e.origem), e.resposta)}</b></p><p class="lab-elo-prod">→ ${oculta(S.byId.get(e.origem), e.produto)}</p><p>${ecp(e.destino)} <b>${oculta(S.byId.get(e.destino), e.resposta_seguinte)}</b> → ${oculta(S.byId.get(e.destino), e.resultado_seguinte)}</p><p class="lab-mini">${T('condições', 'conditions')}: ${esc(e.condicoes)}</p></div>`).join('<span class="lab-seta" aria-hidden="true">→</span>')}</div><p class="lab-mini">${estatuto('hip')} ${esc(cadeia.limite)} · ${esc((elos[0] || {}).estatuto || '')}</p>` : '';
}
V.molar = {
  async render(el, arg, q){
    if(q.get('foco')){ MO.sel = null; MO.foco = q.get('foco'); }
    const [pr, jan, segs, logica, conv, matriz, exem] = await Promise.all([tab('bgre29', 'Precorrentes_referencia_v29'), tab('arc10', 'Janelas_P16_v10'), tab('arc10', 'Segmentos_P15_v10'), tab('bgre28', 'Logica_condicional_v28'), tab('bgre27', 'Convergencias_v27'), tab('bgre27', 'Matriz_capitulos_v27'), tab('arc10', 'Exemplares_molares_ARC_v10')]);
    if(MO.foco){ const r = pr.filter(x => x.target === MO.foco || x.source === MO.foco).sort((a, b) => nv(b.distancia_assinada) - nv(a.distancia_assinada))[0]; if(r) MO.sel = r.rel_id; MO.foco = null; }
    const maxD = Math.max(...pr.map(r => nv(r.distancia_assinada) || 0)), maior = pr.find(r => nv(r.distancia_assinada) === maxD);
    el.innerHTML = `<div class="in">${cab(T('Dependências de longo alcance', 'Long-range dependencies'), T('O que você consegue num episódio pode ser exigido, ou ajudar, muitos episódios depois: uma chave abre uma porta no capítulo seguinte, um veículo dá acesso a outra região. A análise do comportamento chama esse olhar, que junta várias contingências numa unidade maior, de análise molar. Cada arco abaixo liga a origem de uma dependência ao episódio que depende dela.', 'What you get in one episode can be required, or help, many episodes later: a key opens a door in the next chapter, a vehicle gives access to another region. Behaviour analysis calls this view, which joins several contingencies into a larger unit, molar analysis. Each arc below links where a dependency starts to the episode that depends on it.'), T('ESTAÇÃO 04 · DEPENDÊNCIAS', 'STATION 04 · DEPENDENCIES'), [['👀', T('O que você vê', 'What you see'), T('Arcos rosa: o episódio seguinte só acontece daquele jeito se o anterior ocorreu (necessidade). Arcos verdes tracejados: o anterior só facilita. Quanto mais alto o arco, maior a distância na rota.', 'Pink arcs: the later episode only happens that way if the earlier one occurred (necessity). Dashed green arcs: the earlier one only makes it easier. The higher the arc, the longer the distance on the route.')], ['🖱️', T('Experimente', 'Try'), T('Clique num arco para ver a justificativa. Use “maior intervalo” para achar a dependência mais longa. Escolha uma cadeia para ver vários elos em sequência.', 'Click an arc to read the justification. Use “longest span” to find the longest dependency. Pick a chain to see several links in a row.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('Necessidade aqui é local: vale para aquele modo de resolver, não para a campanha toda. Nada disso foi testado com jogadores.', 'Necessity here is local: it holds for that way of solving, not for the whole campaign. None of this was tested with players.')]])}
      <div class="lab-rede-barra"><fieldset class="lab-kinds"><legend>${T('Mostrar', 'Show')}</legend>${['N', 'F'].map(k => `<label class="lab-kind" style="--c:${KIND[k].cor}" title="${esc(glo(k)[1])}"><input type="checkbox" data-mo="k" value="${k}"${MO.k.has(k) ? ' checked' : ''}><i class="d-${k}"></i>${esc(C.L(KIND[k].curto))}</label>`).join('')}<label class="lab-kind" title="${esc(glo('P16')[1])}"><input type="checkbox" data-mo="jan"${MO.janelas ? ' checked' : ''}>${T('situações-problema', 'problem situations')}</label></fieldset>
        <label class="lab-campo"><span>${T('Só arcos com distância de pelo menos', 'Only arcs spanning at least')} · <b id="lab-mo-minv">${MO.min}</b></span><input type="range" min="0" max="${Math.ceil(maxD)}" value="${MO.min}" data-mo="min"></label>
        <label class="lab-campo"><span>${T('Cadeia de dependências', 'Dependency chain')} ${sig('P15', 'ⓘ')}</span><select data-mo="cadeia"><option value="">${T('nenhuma', 'none')}</option>${segs.map(c => `<option value="${esc(c.cadeia)}"${c.cadeia === MO.cadeia ? ' selected' : ''}>${esc(c.cadeia)} · ${esc(c.nome)} (${c.elos} ${T('elos', 'links')})</option>`).join('')}</select></label>
        ${maior ? `<button type="button" class="lab-bt sm" data-mo="maior">${T('Maior intervalo', 'Longest span')}: ${esc(maior.source)} → ${esc(maior.target)} (${num(maxD)})</button>` : ''}</div>
      <p class="lab-rede-st" id="lab-mo-st"></p>
      <div class="lab-mo"><div class="lab-mo-arcosw" id="lab-mo-arcos"></div><aside class="lab-card lab-mo-det" id="lab-mo-det" aria-live="polite"></aside></div>
      ${legenda([{cor: KIND.N.cor, nome: T('necessidade (N)', 'necessity (N)')}, {cor: KIND.F.cor, nome: T('facilitação (F)', 'facilitation (F)'), dash: 1}, {cor: '#F3B14A', nome: T('situação-problema', 'problem situation')}])}
      ${sobre({n: `${pr.length} ${T('dependências (necessidade ou facilitação) com as duas pontas na rota principal', 'dependencies (necessity or facilitation) with both ends on the main route')}`, fonte: ['modulos/bgre29/Precorrentes_referencia_v29.tsv', 'modulos/arc10/Janelas_P16_v10.tsv'], limite: T('N é necessidade local relativa a uma modalidade, não necessidade para toda a campanha. Intervalos não implicam atividade contínua. Nenhuma relação foi testada por manipulação.', 'N is a local necessity relative to one modality, not a necessity for the whole campaign. Spans do not imply continuous activity. No relation was tested by manipulation.'), tabelaHTML: tabela(pr, [{k: 'rel_id'}, {k: 'classe'}, {k: 'source'}, {k: 'target'}, {k: 'type'}, {k: 'distancia_assinada', t: T('distância', 'distance')}, {k: 'justification'}])})}
      <div id="lab-mo-cadeia" class="lab-sec"></div>
      <section class="lab-sec"><h3 class="lab-h3">${T('Quando é preciso isto E aquilo, ou isto OU aquilo', 'When you need this AND that, or this OR that')}</h3><p class="lab-p">${T('Um arco sozinho não diz se a exigência é somar duas coisas (E), se qualquer uma basta (OU) ou se algo se gasta no caminho. Nestes casos a lógica foi escrita explicitamente; nos outros, não se supõe nada.', 'A single arc does not say whether the requirement is two things together (AND), whether either one is enough (OR), or whether something gets used up along the way. In these cases the logic was written out; in the others, nothing is assumed.')}</p>
        <div class="lab-logicas">${logica.map(l => `<div class="lab-card"><h4 class="lab-h4">${esc(l.caso)}</h4>${logicaSVG(l)}<p>${linkaIDs(l.condicao)}</p><p class="lab-mini">${T('Operador', 'Operator')}: <b>${esc(l.operador)}</b> · ${estatuto('hip')} ${esc(l.limite)}</p></div>`).join('')}</div>
        ${sobre({fonte: 'modulos/bgre28/Logica_condicional_v28.tsv', limite: T('Condições documentais; nenhuma necessidade foi manipulada.', 'Documentary conditions; no necessity was manipulated.')})}</section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Situações-problema', 'Problem situations')} <small>${T('trechos em que o jogador está diante de um obstáculo e ainda não tem o que resolve', 'stretches where the player faces an obstacle and does not yet have what solves it')} ${sig('P16', 'ⓘ')}</small></h3>
        <div class="lab-janelas">${jan.map(j => `<details class="lab-card lab-jan"><summary><b>${esc(j.janela)}</b> · ${esc(j.caso)} <small>${j.ord_min_ref ? `${T('posições', 'positions')} ${esc(j.ord_min_ref)}–${esc(j.ord_max_ref)}` : T('fora da referência', 'outside the reference')}</small></summary><dl class="lab-dl"><dt>${T('âncora', 'anchor')}</dt><dd>${linkaIDs(j.ancora)}</dd><dt>${T('atividades', 'activities')}</dt><dd>${linkaIDs(j.atividades)}</dd><dt>${T('desfecho', 'outcome')}</dt><dd>${linkaIDs(j.desfecho)}</dd><dt>${T('condição', 'condition')}</dt><dd>${esc(j.condicao)}</dd><dt>${T('modalidade', 'modality')}</dt><dd>${esc(j.modalidade)}</dd><dt>${T('produto', 'product')}</dt><dd>${esc(j.produto)}</dd><dt>${T('limite', 'limit')}</dt><dd>${esc(j.limite)} · ${esc(j.estatuto_v10)}</dd></dl></details>`).join('')}</div></section>
      <section class="lab-sec lab-dois">
        <div class="lab-card"><h3 class="lab-h4">${T('De que capítulo para que capítulo', 'From which chapter to which')}</h3><p class="lab-mini">${T('Linha: capítulo onde a dependência começa; coluna: onde termina. O número conta as ligações.', 'Row: chapter where the dependency starts; column: where it ends. The number counts the links.')}</p><label class="lab-campo"><span>${T('Quais ligações contar', 'Which links to count')} ${sig('recortes', 'ⓘ')}</span><select data-mo="cen">${[...new Set(matriz.map(r => r.scenario))].map(c => { const p = Object.values(PROJ).find(x => x.cen === c); return `<option value="${esc(c)}"${c === MO.cen ? ' selected' : ''}>${esc(p ? C.L(p) : c === 'A_sem_projecao' ? T('Recorte A, variante sem projeção', 'Cut A, variant without projection') : c)}</option>`; }).join('')}</select></label><div id="lab-mo-mat"></div>${sobre({fonte: 'modulos/bgre27/Matriz_capitulos_v27.tsv', limite: T('Agregação por cenário; não somar entre cenários. Diferença de numeração entre capítulos não mede tempo.', 'Aggregation per scenario; do not add across scenarios. Chapter number difference does not measure time.')})}</div>
        <div class="lab-card"><h3 class="lab-h4">${T('Episódios que dependem de vários outros', 'Episodes that depend on several others')}</h3><p class="lab-mini">${T('Episódios com mais de uma ligação chegando. Ter vários antecessores não quer dizer que todos sejam exigidos ao mesmo tempo.', 'Episodes with more than one incoming link. Having several predecessors does not mean all are required at once.')}</p>${tabela(conv, [{k: 'target', t: T('alvo', 'target')}, {k: 'distinct_predecessors', t: 'n'}, {k: 'source', t: T('predecessor', 'predecessor')}, {k: 'type', t: T('tipo', 'type')}, {k: 'logic', t: T('lógica', 'logic')}], {lim: 80})}</div>
      </section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Exemplos lidos em antes, ação e depois', 'Examples read as before, action and after')}</h3><p class="lab-mini">${T('A = antecedente (o que havia antes), R = resposta (o que o jogador faz), C = consequente (o que muda).', 'A = antecedent (what was there before), R = response (what the player does), C = consequent (what changes).')}</p>${tabela(exem, [{k: 'caso'}, {k: 'nome'}, {k: 'ids'}, {k: 'A', f: r => `<span style="color:${COR.A}">${esc(r.A)}</span>`}, {k: 'R', f: r => `<span style="color:${COR.R}">${esc(r.R)}</span>`}, {k: 'C', f: r => `<span style="color:${COR.C}">${esc(r.C)}</span>`}, {k: 'relacao_candidata', t: T('relação candidata', 'candidate relation')}, {k: 'teste', t: T('teste proposto', 'proposed test')}])}</section>
      </div>`;
    const mat = () => { const rows = matriz.filter(r => r.scenario === MO.cen), n = S.capMax, cel = 30, off = 34, max = Math.max(1, ...rows.map(r => Number(r.typed_edges)));
      $('#lab-mo-mat', el).innerHTML = `<svg class="lab-svg" viewBox="0 0 ${off + n * cel} ${off + n * cel}" role="img" aria-label="${T('Relações entre capítulos (origem nas linhas, destino nas colunas)', 'Relations between chapters (source in rows, target in columns)')}">${Array.from({length: n}, (_, i) => `<text x="${off - 4}" y="${off + i * cel + 19}" text-anchor="end" class="lab-svg-eixo">${pz(i + 1)}</text><text x="${off + i * cel + 15}" y="${off - 8}" text-anchor="middle" class="lab-svg-eixo">${pz(i + 1)}</text>`).join('')}${rows.map(r => { const i = r.source_chapter - 1, j = r.target_chapter - 1, v = Number(r.typed_edges); return `<rect x="${off + j * cel + 1}" y="${off + i * cel + 1}" width="${cel - 2}" height="${cel - 2}" fill="rgba(79,216,240,${.15 + .85 * v / max})"><title>C${pz(r.source_chapter)} → C${pz(r.target_chapter)}: ${v}</title></rect><text x="${off + j * cel + 15}" y="${off + i * cel + 19}" text-anchor="middle" class="lab-svg-cap" style="pointer-events:none">${v}</text>`; }).join('')}</svg>`; };
    mat();
    await desenhaArcos(el, pr, jan, segs);
    el.onchange = ev => { const t = ev.target, a = t.dataset.mo; if(!a) return;
      if(a === 'k') t.checked ? MO.k.add(t.value) : MO.k.delete(t.value); if(a === 'jan') MO.janelas = t.checked; if(a === 'cadeia') MO.cadeia = t.value; if(a === 'cen'){ MO.cen = t.value; mat(); return; }
      desenhaArcos(el, pr, jan, segs); };
    el.oninput = ev => { if(ev.target.dataset.mo === 'min'){ MO.min = Number(ev.target.value); $('#lab-mo-minv', el).textContent = MO.min; desenhaArcos(el, pr, jan, segs); } };
    el.onclick = ev => { const p = ev.target.closest('[data-mo]'); if(!p) return; if(p.dataset.mo === 'maior'){ MO.sel = maior.rel_id; MO.min = 0; desenhaArcos(el, pr, jan, segs); return; } if(p.tagName === 'path'){ MO.sel = p.dataset.mo; desenhaArcos(el, pr, jan, segs); } };
    el.onkeydown = ev => { const p = ev.target.closest && ev.target.closest('path[data-mo]'); if(p && (ev.key === 'Enter' || ev.key === ' ')){ ev.preventDefault(); MO.sel = p.dataset.mo; desenhaArcos(el, pr, jan, segs); } };
  }
};


/* ======================================================= ESPAÇO (Atlas v109 como grafo de células) */
const ES = {dg: 'iala', fl: 0, rota: 0, etapa: 0, semPortas: false, camadas: new Set(['door', 'secret', 'disabled', 'poi', 'hazard']), poi: null, metrica: 'cells'};
const PT_ICO = {chest: ['★', '#F3C94A'], 'stairs-up': ['▲', '#4FD8F0'], 'stairs-down': ['▼', '#6EA8FF'], entrance: ['⌂', '#5FD38A'], exit: ['⇥', '#5FD38A'], npc: ['☺', '#B48CFF'], boss: ['✹', '#FF6B8B'], trap: ['⚠', '#FF9A5A'], event: ['✦', '#FFF0A8'], checkpoint: ['◆', '#9FEAF8']};
function componentes(f, excluir){
  const cel = new Set(); f.rows.forEach((xs, y) => xs.forEach(x => cel.add(x + ',' + y)));
  const adj = new Map([...cel].map(k => [k, []]));
  for(const e of f.edges){ if(!e.enabled || (excluir && (e.kind === 'door' || e.kind === 'secret'))) continue; const a = e.a.join(','), b = e.b.join(','); if(adj.has(a) && adj.has(b)){ adj.get(a).push(b); adj.get(b).push(a); } }
  const comp = new Map(); let n = 0;
  for(const k of cel){ if(comp.has(k)) continue; n++; const pilha = [k]; comp.set(k, n); while(pilha.length){ const x = pilha.pop(); for(const y of adj.get(x)) if(!comp.has(y)){ comp.set(y, n); pilha.push(y); } } }
  return {comp, n};
}
function plantaSVG(f, etapa, condicoes){
  const s = 30, pad = 26, W = f.width * s + pad * 2, H = f.height * s + pad * 2;
  const cx = x => pad + x * s + s / 2, cy = y => pad + y * s + s / 2;
  const cc = ES.semPortas ? componentes(f, true) : null;
  const corComp = n => `hsl(${(n * 67) % 360} 55% 30%)`;
  let g = `<svg class="lab-svg lab-planta" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(f.label)}: ${T('grafo de células e passagens', 'graph of cells and passages')}">`;
  for(let x = 0; x < f.width; x++) g += `<text x="${cx(x)}" y="${pad - 8}" text-anchor="middle" class="lab-svg-cap">${String.fromCharCode(65 + (x % 26))}${x >= 26 ? Math.floor(x / 26) : ''}</text>`;
  for(let y = 0; y < f.height; y++) g += `<text x="${pad - 6}" y="${cy(y) + 4}" text-anchor="end" class="lab-svg-cap">${y + 1}</text>`;
  f.rows.forEach((xs, y) => xs.forEach(x => { g += `<rect x="${pad + x * s + 2}" y="${pad + y * s + 2}" width="${s - 4}" height="${s - 4}" rx="3" fill="${cc ? corComp(cc.comp.get(x + ',' + y)) : '#0E2A44'}" stroke="#1F4A6A"/>`; }));
  (f.uncertainCells || []).forEach(c => { const [x, y] = c.cell || c; g += `<text x="${cx(x)}" y="${cy(y) + 4}" text-anchor="middle" class="lab-svg-cap">?</text>`; });
  for(const e of f.edges){
    const [x1, y1] = e.a, [x2, y2] = e.b;
    if(!e.enabled){ if(ES.camadas.has('disabled')) g += `<line x1="${cx(x1)}" y1="${cy(y1)}" x2="${cx(x2)}" y2="${cy(y2)}" stroke="#FF6B8B" stroke-width="2.4" stroke-dasharray="4 3"><title>${T('conexão desabilitada', 'disabled connection')}${condicoes ? ' · ' + T('condicional a Trap nesta folha', 'conditional on Trap on this sheet') : ''}</title></line>`; continue; }
    if(ES.semPortas && (e.kind === 'door' || e.kind === 'secret')) continue;
    const cor = e.kind === 'door' && ES.camadas.has('door') ? '#F3C94A' : e.kind === 'secret' && ES.camadas.has('secret') ? '#B48CFF' : '#3E7CA6';
    g += `<line x1="${cx(x1)}" y1="${cy(y1)}" x2="${cx(x2)}" y2="${cy(y2)}" stroke="${cor}" stroke-width="${e.kind === 'corridor' ? 3 : 4}" ${e.kind === 'secret' ? 'stroke-dasharray="3 3"' : ''} stroke-linecap="round"><title>${esc(e.kind)} · ${esc(e.evidence)}</title></line>`;
  }
  if(etapa && etapa.path && etapa.origin.floorId === f.id) g += `<polyline points="${etapa.path.map(([x, y]) => cx(x) + ',' + cy(y)).join(' ')}" fill="none" stroke="#FFF0A8" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/><circle cx="${cx(etapa.path[0][0])}" cy="${cy(etapa.path[0][1])}" r="6" fill="#5FD38A"/><circle cx="${cx(etapa.path[etapa.path.length - 1][0])}" cy="${cy(etapa.path[etapa.path.length - 1][1])}" r="7" fill="none" stroke="#FFF0A8" stroke-width="3"/>`;
  if(ES.camadas.has('hazard')) (f.hazards || []).forEach(h => { const [x, y] = h.cell || h; g += `<text x="${cx(x)}" y="${cy(y) + 5}" text-anchor="middle" style="font:700 15px var(--f-pix);fill:#FF6B8B">×</text>`; });
  if(ES.camadas.has('poi')) f.points.forEach(p => { const [ic, cor] = PT_ICO[p.type] || ['•', '#fff']; const [x, y] = p.cell; g += `<g class="lab-poi${ES.poi === p.id ? ' sel' : ''}" data-poi="${esc(p.id)}" tabindex="0" role="button" aria-label="${esc(p.type)} ${esc(p.coordinate)}: ${esc(p.label || '')}"><circle cx="${cx(x)}" cy="${cy(y)}" r="11" fill="#02060C" stroke="${cor}" stroke-width="2"/><text x="${cx(x)}" y="${cy(y) + 5}" text-anchor="middle" style="font:400 13px var(--f-pix);fill:${cor};pointer-events:none">${ic}</text><title>${esc(p.coordinate)} · ${esc(p.type)} · ${esc(p.label || '')}</title></g>`; });
  return g + '</svg>';
}
async function desenhaEspaco(el, A, T6){
  const d = A.dungeons.find(x => x.id === ES.dg) || A.dungeons[0]; ES.dg = d.id;
  const f = d.floors[Math.min(ES.fl, d.floors.length - 1)];
  const rotas = (d.guidedRoutes || []).filter(r => r.steps && r.steps.length), rota = rotas[Math.min(ES.rota, Math.max(0, rotas.length - 1))];
  const etapa = rota ? rota.steps[Math.min(ES.etapa, rota.steps.length - 1)] : null;
  const cond = T6.cond.filter(c => c.floor === f.id);
  const fol = T6.folhas.find(x => x.floor === f.id) || {}, dun = T6.dungeons.find(x => x.dungeon === d.id) || {};
  const etRow = etapa ? T6.etapas.find(x => x.step === etapa.id) : null;
  const ecpsEt = etapa ? T6.vinEt.filter(x => x.step === etapa.id) : [];
  $('#lab-es-sel', el).innerHTML = `<label class="lab-campo"><span>Dungeon</span><select data-es="dg">${A.dungeons.map(x => `<option value="${esc(x.id)}"${x.id === d.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
    <label class="lab-campo"><span>${T('Andar', 'Floor')}</span><select data-es="fl">${d.floors.map((x, i) => `<option value="${i}"${x.id === f.id ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</select></label>
    ${rotas.length ? `<label class="lab-campo"><span>${T('Rota do guia', 'Guide route')}</span><select data-es="rota">${rotas.map((r, i) => `<option value="${i}"${r === rota ? ' selected' : ''}>${esc(r.name)} · ${r.steps.length} ${T('etapas', 'steps')}</option>`).join('')}</select></label>
    <label class="lab-campo lab-es-etapa"><span>${T('Etapa', 'Step')} <b>${ES.etapa + 1}</b> / ${rota.steps.length}</span><input type="range" min="0" max="${rota.steps.length - 1}" value="${Math.min(ES.etapa, rota.steps.length - 1)}" data-es="etapa"></label>` : ''}`;
  $('#lab-es-planta', el).innerHTML = plantaSVG(f, etapa, cond.length) + legenda([{cor: '#3E7CA6', nome: T('passagem', 'passage')}, {cor: '#F3C94A', nome: T('porta', 'door')}, {cor: '#B48CFF', nome: T('passagem secreta', 'secret passage'), dash: 1}, {cor: '#FF6B8B', nome: T('desabilitada', 'disabled'), dash: 1}, {cor: '#FFF0A8', nome: T('etapa selecionada', 'selected step')}]);
  const pt = ES.poi && f.points.find(p => p.id === ES.poi);
  const vinc = pt ? T6.vinBau.filter(x => x.point_id === pt.id) : [];
  $('#lab-es-info', el).innerHTML = `${etapa ? `<div class="lab-es-etapa-c"><p class="lab-kicker">${esc(etapa.id)} · ${esc(etapa.kind)}</p><h4>${esc(etapa.label || '')}</h4><p>${esc(en() && etapa.instructionEn ? etapa.instructionEn : etapa.instruction || '')}</p>
      <p class="lab-mini">${esc(etapa.origin.coordinate)} → ${esc(etapa.destination.coordinate)} · ${etapa.moves} ${T('movimentos declarados', 'declared moves')}${etRow ? ` · ${T('mínimo no grafo', 'graph minimum')} ${esc(etRow.shortest)}${etRow.requires_trap === '1' ? ' · <b style="color:#F3B14A">Trap</b>' : ''}${etRow.path_valid === '0' ? ' · ' + T('caminho não válido no grafo estático', 'path not valid in the static graph') : ''}` : ''}</p>
      ${ecpsEt.length ? `<p>${T('Episódios ligados', 'Linked episodes')}: ${[...new Set(ecpsEt.map(x => x.ecp))].map(x => ecp(x)).join(' ')}</p>` : ''}
      <p><a class="lab-bt sm" href="${C.atlasURL(`d/${d.id}/${ES.rota ? 'r' + (ES.rota + 1) : 'r'}/${ES.etapa + 1}`)}">${T('Abrir esta etapa no Atlas Deluxe ↗', 'Open this step in the Atlas Deluxe ↗')}</a></p></div>` : `<p><a class="lab-bt sm" href="${C.atlasURL('d/' + d.id)}">${T('Abrir no Atlas Deluxe ↗', 'Open in the Atlas Deluxe ↗')}</a></p>`}
    ${pt ? `<div class="lab-card lab-es-poi"><p class="lab-kicker">${esc(pt.type)} · ${esc(pt.coordinate)}</p><h4>${esc(pt.label || pt.id)}</h4><p class="lab-mini">${esc(pt.id)} · ${T('evidência', 'evidence')}: ${esc(pt.evidence)}</p>${vinc.length ? vinc.map(v => `<p>${ecp(v.ecp, true)} <span class="lab-mini">${esc(v.status)}</span></p>`).join('') : `<p class="lab-vazio">${T('Sem episódio vinculado a este ponto.', 'No episode linked to this point.')}</p>`}</div>` : ''}
    ${cond.length ? `<div class="lab-logica"><b>${T('Caminhos que dependem de condição neste andar', 'Paths that depend on a condition on this floor')}</b>${cond.map(c => `<p>${esc(c.step)} · Trap ${esc(c.trap)} · ${esc(c.instruction)}</p>`).join('')}<p class="lab-mini">${esc(cond[0].status)}. ${T('As conexões desabilitadas não são reabilitadas globalmente.', 'Disabled connections are not re-enabled globally.')}</p></div>` : ''}
    <dl class="lab-dl lab-es-met"><dt>${T('casas', 'cells')}</dt><dd>${esc(fol.cells)}</dd><dt>${T('passagens', 'passages')}</dt><dd>${esc(fol.edges)}</dd><dt>${T('pedaços desconectados', 'disconnected pieces')}</dt><dd>${esc(fol.components)}${ES.semPortas ? ` → <b>${componentes(f, true).n}</b> ${T('sem portas/segredos', 'without doors/secrets')} (${T('na tabela original', 'in the original table')}: ${esc(fol.components_no_door_secret)})` : ''}</dd><dt>${T('voltas fechadas (ciclos)', 'closed loops (cycles)')}</dt><dd>${esc(fol.cycles)}</dd><dt>${T('portas · segredos', 'doors · secrets')}</dt><dd>${esc(fol.doors)} · ${esc(fol.secrets)}</dd><dt>${T('baús · pontos de interesse', 'chests · points of interest')}</dt><dd>${esc(fol.chests)} · ${esc(fol.pois)}</dd><dt>${T('passagens desativadas', 'disabled passages')}</dt><dd>${esc(fol.disabled)}</dd><dt>${T('situação do mapa deste andar', 'status of this floor’s map')}</dt><dd>${esc(fol.status || f.status)}</dd></dl>
    <p class="lab-mini">${esc(d.name)}: ${esc(dun.floors)} ${T('folhas', 'sheets')} · ${esc(dun.routes)} ${T('rota(s)', 'route(s)')} · ${esc(dun.chests)} ${T('baús', 'chests')} · ${esc(dun.moves_all_alternatives)} ${T('movimentos declarados em todas as alternativas', 'declared moves over all alternatives')}</p>`;
}
V.espaco = {
  async render(el, arg, q){
    if(arg) ES.dg = arg;
    const [A, dungeons, folhas, etapas, vinEt, vinBau, cond, rotas] = await Promise.all([carrega('modulos/bgre26/atlas_v109.json'), tab('bgre26', 'Dungeons_v26'), tab('bgre26', 'Folhas_v26'), tab('bgre26', 'Etapas_v26'), tab('bgre26', 'Vinculos_ECP_etapa_v26'), tab('bgre26', 'Vinculos_ECP_bau_v26'), tab('bgre26', 'Caminhos_condicionais_v26'), tab('bgre26', 'Rotas_v26')]);
    const T6 = {dungeons, folhas, etapas, vinEt, vinBau, cond};
    if(q.get('etapa')){ const st = q.get('etapa'); for(const d of A.dungeons) (d.guidedRoutes || []).forEach((r, ri) => (r.steps || []).forEach((s, si) => { if(s.id === st){ ES.dg = d.id; ES.rota = ri; ES.etapa = si; ES.fl = Math.max(0, d.floors.findIndex(f => f.id === s.origin.floorId)); } })); }
    else if(arg){ ES.fl = 0; ES.rota = 0; ES.etapa = 0; const c = cond.find(x => x.step.startsWith(arg)); if(c){ const d = A.dungeons.find(x => x.id === arg); ES.fl = Math.max(0, d.floors.findIndex(f => f.id === c.floor)); (d.guidedRoutes || []).forEach((r, ri) => r.steps.forEach((s, si) => { if(s.id === c.step){ ES.rota = ri; ES.etapa = si; } })); } }
    const soma = k => dungeons.reduce((s2, r) => s2 + (nv(r[k]) || 0), 0);
    el.innerHTML = `<div class="in">${cab(T('Espaço: as dungeons como redes de casas', 'Space: dungeons as networks of cells'), T('Cada andar de dungeon do Atlas (o mapa do detonado) vira um grafo: cada casa do mapa é um ponto, e cada passagem entre duas casas é uma linha. Assim dá para contar caminhos, becos e voltas, e acompanhar passo a passo a rota sugerida pelo guia. Só entram passagens registradas no mapa: duas casas vizinhas não ficam ligadas só por estarem lado a lado.', 'Each dungeon floor in the Atlas (the walkthrough’s map) becomes a graph: each map cell is a point and each passage between two cells is a line. That lets us count paths, dead ends and loops, and follow the guide’s suggested route step by step. Only passages recorded on the map count: two neighbouring cells are not linked just for sitting side by side.'), T('ESTAÇÃO 05 · ESPAÇO', 'STATION 05 · SPACE'), [['👀', T('O que você vê', 'What you see'), T('A planta de um andar: pontos são casas, linhas são passagens; portas, passagens secretas e baús têm cores próprias. A linha numerada é a rota do guia.', 'A floor plan: points are cells, lines are passages; doors, secret passages and chests have their own colours. The numbered line is the guide’s route.')], ['🖱️', T('Experimente', 'Try'), T('Troque a dungeon e o andar, arraste o controle de etapa para andar pela rota e ligue a intervenção hipotética para ver o mapa sem portas.', 'Change the dungeon and floor, drag the step control to walk the route and switch on the hypothetical intervention to see the map without doors.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('Tamanho e número de voltas não medem dificuldade. Linhas tracejadas em rosa são passagens desativadas no mapa; algumas só se usam sob uma condição, como a magia Trap em Iala.', 'Size and number of loops do not measure difficulty. Dashed pink lines are passages disabled on the map; some can only be used under a condition, like the Trap spell in Iala.')]])}
      <div class="lab-kpis lab-kpis-sm">${kpi(num(dungeons.length), 'dungeons')}${kpi(num(folhas.length), T('andares mapeados', 'mapped floors'))}${kpi(num(soma('cells')), T('casas do mapa', 'map cells'))}${kpi(num(soma('edges')), T('passagens abertas', 'open passages'))}${kpi(num(rotas.length), T('rotas do guia', 'guide routes'))}${kpi(num(etapas.length), T('etapas', 'steps'))}</div>
      <div class="lab-rede-barra" id="lab-es-sel"></div>
      <div class="lab-rede-barra lab-rede-barra2"><fieldset class="lab-kinds"><legend>${T('Mostrar', 'Show')}</legend>${[['door', T('portas', 'doors')], ['secret', T('segredos', 'secrets')], ['disabled', T('passagens desativadas', 'disabled passages')], ['poi', T('pontos de interesse', 'points of interest')], ['hazard', T('perigos', 'hazards')]].map(([k, t]) => `<label class="lab-kind"><input type="checkbox" data-es="cam" value="${k}"${ES.camadas.has(k) ? ' checked' : ''}>${t}</label>`).join('')}</fieldset>
        <label class="lab-kind lab-kind-sim"><input type="checkbox" data-es="semportas"${ES.semPortas ? ' checked' : ''}> ${estatuto('hip')} ${T('Intervenção hipotética: remover portas e passagens secretas e colorir os componentes', 'Hypothetical intervention: remove doors and secret passages and colour the components')}</label></div>
      <div class="lab-es"><div class="lab-es-plantaw" id="lab-es-planta"></div><aside class="lab-card lab-es-info" id="lab-es-info" aria-live="polite"></aside></div>
      ${sobre({n: `${num(soma('cells'))} ${T('células', 'cells')}`, recorte: T('grafo horizontal por folha: células das linhas rows e arestas com enabled=true.', 'horizontal graph per sheet: cells from rows and edges with enabled=true.'), fonte: ['modulos/bgre26/atlas_v109.json', 'modulos/bgre26/Folhas_v26.tsv', 'modulos/bgre26/Etapas_v26.tsv', 'modulos/bgre26/LEIA_ME.md'], limite: T('Movimentos declarados são medida editorial: não somar como percurso de uma campanha nem tratar como tempo. Portas podem exigir chaves, MP ou outros mecanismos. As plantas de referência de terceiros não são reproduzidas aqui.', 'Declared moves are an editorial measure: do not add them up as one campaign path or treat them as time. Doors may require keys, MP or other mechanisms. Third-party reference maps are not reproduced here.')})}
      <section class="lab-sec"><h3 class="lab-h3">${T('Comparar dungeons', 'Compare dungeons')}</h3><label class="lab-campo"><span>${T('Métrica', 'Metric')}</span><select data-es="metrica">${[['cells', T('células', 'cells')], ['edges', T('arestas', 'edges')], ['cycles', T('ciclos independentes', 'independent cycles')], ['components', T('componentes', 'components')], ['doors', T('portas', 'doors')], ['secrets', T('segredos', 'secrets')], ['chests', T('baús', 'chests')], ['junctions', T('junções', 'junctions')], ['moves_all_alternatives', T('movimentos declarados', 'declared moves')]].map(([k, t]) => `<option value="${k}"${k === ES.metrica ? ' selected' : ''}>${t}</option>`).join('')}</select></label><div id="lab-es-comp"></div>
        ${sobre({fonte: 'modulos/bgre26/Dungeons_v26.tsv', limite: T('Tamanho e ciclos não medem dificuldade. Somas de componentes e ciclos por folha não descrevem um grafo conectado da dungeon inteira.', 'Size and cycles do not measure difficulty. Sums of components and cycles by sheet do not describe one connected graph of the whole dungeon.'), tabelaHTML: tabela(dungeons, colsDe(dungeons))})}</section>
      </div>`;
    const comp = () => { const rs = [...dungeons].sort((a, b) => (nv(b[ES.metrica]) || 0) - (nv(a[ES.metrica]) || 0)), max = Math.max(1, ...rs.map(r => nv(r[ES.metrica]) || 0));
      $('#lab-es-comp', el).innerHTML = `<div class="lab-barras">${rs.map(r => `<button type="button" class="lab-barra${r.dungeon === ES.dg ? ' sel' : ''}" data-es="ir" data-dg="${esc(r.dungeon)}"><span class="lab-barra-n">${esc(r.name)}</span><span class="lab-barra-b"><i style="width:${(nv(r[ES.metrica]) || 0) / max * 100}%"></i></span><b>${num(nv(r[ES.metrica]))}</b></button>`).join('')}</div>`; };
    comp(); await desenhaEspaco(el, A, T6);
    const salva = () => trocaURL('espaco', ES.dg, {});
    el.onchange = ev => { const t = ev.target, a = t.dataset.es; if(!a) return;
      if(a === 'dg'){ ES.dg = t.value; ES.fl = 0; ES.rota = 0; ES.etapa = 0; ES.poi = null; comp(); }
      if(a === 'fl'){ ES.fl = Number(t.value); ES.poi = null; }
      if(a === 'rota'){ ES.rota = Number(t.value); ES.etapa = 0; }
      if(a === 'cam') t.checked ? ES.camadas.add(t.value) : ES.camadas.delete(t.value);
      if(a === 'semportas') ES.semPortas = t.checked;
      if(a === 'metrica'){ ES.metrica = t.value; comp(); return; }
      salva(); desenhaEspaco(el, A, T6); };
    el.oninput = ev => { if(ev.target.dataset.es === 'etapa'){ ES.etapa = Number(ev.target.value); const d = A.dungeons.find(x => x.id === ES.dg), r = (d.guidedRoutes || []).filter(x => x.steps && x.steps.length)[ES.rota], s = r && r.steps[ES.etapa]; if(s){ const fi = d.floors.findIndex(f => f.id === s.origin.floorId); if(fi >= 0) ES.fl = fi; } desenhaEspaco(el, A, T6); } };
    el.onclick = ev => { const p = ev.target.closest('[data-poi]'); if(p){ ES.poi = p.dataset.poi; desenhaEspaco(el, A, T6); return; } const b = ev.target.closest('[data-es="ir"]'); if(b){ ES.dg = b.dataset.dg; ES.fl = 0; ES.rota = 0; ES.etapa = 0; ES.poi = null; comp(); salva(); desenhaEspaco(el, A, T6); $('#lab-es-planta', el).scrollIntoView({block: 'center'}); } };
    el.onkeydown = ev => { const p = ev.target.closest && ev.target.closest('[data-poi]'); if(p && (ev.key === 'Enter' || ev.key === ' ')){ ev.preventDefault(); ES.poi = p.dataset.poi; desenhaEspaco(el, A, T6); } };
  }
};


/* ======================================================= ECONOMIA */
const EC = {e14: true, cat: ''};
V.economia = {
  async render(el){
    const [res, cap, baus, trans, cen] = await Promise.all([resumo('bgre23', 'Resumo_v23.json'), tab('bgre23', 'Economia_por_capitulo_v23'), tab('bgre23', 'Baus_monetarios_v23'), tab('bgre23', 'Transacoes_v23'), tab('bgre23', 'Cenarios_v23')]);
    const tot = res.totals || {};
    const cats = [...new Set(trans.map(t => t.category))];
    el.innerHTML = `<div class="in">${cab(T('Economia de mesetas', 'The meseta economy'), T('Meseta é o dinheiro do jogo. Ela chega por caminhos diferentes (baús, batalhas, vendas) e se troca por muitas coisas (armas, comida, passagens). Por isso é candidata a reforçador condicionado generalizado: um estímulo que ganhou valor por se trocar por vários outros, como o dinheiro para nós. Mas ganhar moeda não prova que ela reforce: isso exige ver o comportamento de quem joga mudar. As curvas mostram valores registrados nos guias, não o saldo de um jogador.', 'Meseta is the game’s money. It arrives in different ways (chests, battles, sales) and buys many things (weapons, food, passage). That makes it a candidate generalised conditioned reinforcer: a stimulus that gained value by being exchangeable for many others, like money for us. But earning coins does not prove they reinforce: that requires seeing players’ behaviour change. The curves show values recorded in the guides, not a player’s balance.'), T('ESTAÇÃO 06 · ECONOMIA', 'STATION 06 · ECONOMY'), [['👀', T('O que você vê', 'What you see'), T('À esquerda, quanto os baús da rota rendem e quanto as compras custam, episódio a episódio. À direita, os mesmos totais por capítulo, em versões diferentes de contagem.', 'On the left, how much route chests yield and how much purchases cost, episode by episode. On the right, the same totals by chapter, under different counting choices.')], ['🖱️', T('Experimente', 'Try'), T('Ligue e desligue o baú incerto do Templo de Medusa e veja quanto o total muda. Filtre a tabela por categoria.', 'Toggle the uncertain chest in Medusa’s Temple and see how much the total moves. Filter the table by category.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('A diferença entre ganhos e gastos não é o dinheiro que sobra: muitas entradas e saídas não estão nos guias.', 'The gap between income and spending is not the money left over: many inflows and outflows are not in the guides.')]])}
      <div class="lab-kpis lab-kpis-sm">${kpi(num(tot.reference_without_E14_M) + ' M', T('baús da rota principal, sem o baú incerto', 'main-route chests, without the uncertain chest'), `${num(res.without_E14_count)} ${T('baús', 'chests')}`)}${kpi(num(tot.catalog_M) + ' M', T('todos os baús com dinheiro mapeados', 'all mapped money chests'), `${num(res.monetary_chests)} ${T('baús', 'chests')}`)}${kpi(num(tot.selected_fixed_price_M) + ' M', T('soma dos preços de loja escolhidos', 'sum of the chosen shop prices'))}${kpi(num(res.economic_rows), T('registros econômicos', 'economic records'), `${num(cats.length)} ${T('categorias', 'categories')}`)}</div>
      <p class="lab-p">${T('M = mesetas. Os totais diferem porque contam conjuntos diferentes de baús (todos os mapeados, só os da rota, a rota sem o baú incerto). Nenhum deles é o saldo de uma partida real.', 'M = meseta. The totals differ because they count different sets of chests (all mapped ones, only route ones, the route without the uncertain chest). None of them is the balance of a real playthrough.')}</p>
      <section class="lab-sec"><div class="lab-rede-barra"><label class="lab-kind"><input type="checkbox" data-ec="e14"${EC.e14 ? ' checked' : ''}> ${T('Tirar da conta o baú incerto (2.000 mesetas na coordenada E14 do 1º andar do Templo de Medusa, que pode não aparecer)', 'Leave out the uncertain chest (2,000 meseta at coordinate E14 on the 1st floor of Medusa’s Temple, which may not appear)')} ${sig('E14', 'ⓘ')}</label></div>
        <div class="lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Ao longo da rota principal', 'Along the main route')}</h3><div id="lab-ec-ord"></div></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Por capítulo, somando', 'By chapter, adding up')}</h3><div id="lab-ec-cap"></div></div></div>
        ${sobre({n: `${baus.length} ${T('baús monetários', 'money chests')} · ${trans.length} ${T('registros econômicos', 'economic records')}`, fonte: ['modulos/bgre23/Baus_monetarios_v23.tsv', 'modulos/bgre23/Economia_por_capitulo_v23.tsv', 'modulos/bgre23/Transacoes_v23.tsv', 'modulos/bgre23/LEIA_ME.md'], limite: T('Créditos nominais, não saldo. Preços fixos selecionados são uma escolha analítica; estoques condicionais e preços inferidos estão separados. Nada aqui é taxa de reforçamento.', 'Nominal credits, not a balance. Selected fixed prices are an analytical choice; conditional stock and inferred prices are kept apart. Nothing here is a reinforcement rate.'), tabelaHTML: tabela(cap, colsDe(cap))})}</section>
      <section class="lab-sec lab-dois">
        <div class="lab-card"><h3 class="lab-h4">${T('Registros econômicos', 'Economic records')} ${botoesExporta('econ')}</h3><label class="lab-campo"><span>${T('Categoria', 'Category')}</span><select data-ec="cat"><option value="">${T('todas', 'all')}</option>${cats.map(c => `<option${c === EC.cat ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label><div id="lab-ec-tab"></div></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Cenários comparados', 'Compared scenarios')}</h3>${tabela(cen, [{k: 'case', t: T('caso', 'case')}, {k: 'comparison', t: T('comparação', 'comparison')}, {k: 'baseline', t: T('base', 'baseline')}, {k: 'alternative', t: T('alternativa', 'alternative')}, {k: 'percent_reduction', t: '%'}, {k: 'qualification', t: T('qualificação', 'qualification')}])}<p class="lab-mini">${estatuto('hip')} ${T('Comparações nominais; preço anunciado não é alternativa executável demonstrada.', 'Nominal comparisons; an announced price is not a demonstrated executable alternative.')}</p></div>
      </section></div>`;
    const desenha = () => {
      const N = S.ref.length, cred = new Array(N + 1).fill(0), desp = new Array(N + 1).fill(0);
      baus.filter(b => b.reference === '1' && (!EC.e14 || b.mask_E14 === '1')).forEach(b => { const e = S.byId.get(b.ecp_id); if(e && e.position) cred[e.position] += nv(b.amount_M) || 0; });
      trans.filter(t => t.category === 'compra/serviço quantificado' && t.layer === 'ref').forEach(t => { const e = S.byId.get(t.id); if(e && e.position && nv(t.amount_M) != null) desp[e.position] += nv(t.amount_M); });
      let a = 0, b = 0; const pc = [], pd = [];
      for(let p = 1; p <= N; p++){ a += cred[p]; b += desp[p]; pc.push([p, a]); pd.push([p, b]); }
      $('#lab-ec-ord', el).innerHTML = grafLinhas({series: [{nome: T('dinheiro dos baús (rota principal)', 'chest money (main route)'), cor: '#F3C94A', pts: pc}, {nome: T('compras e serviços com preço conhecido (rota principal)', 'purchases and services with a known price (main route)'), cor: '#FF6B8B', pts: pd, dash: '6 4'}], xMax: N, xMin: 1, yMax: Math.max(a, b) * 1.05, xRot: T('nº do episódio na rota', 'episode no. on the route'), yRot: T('mesetas', 'meseta'), faixas: faixasCap(), fmtY: v => num(v / 1000) + 'k'}) + legenda([{cor: '#F3C94A', nome: T('dinheiro dos baús', 'chest money')}, {cor: '#FF6B8B', nome: T('compras com preço conhecido', 'purchases with known price'), dash: 1}]) + `<p class="lab-mini">${T('Total no gráfico', 'Total in chart')}: ${num(a)} M ${T('ganhos nos baús', 'from chests')} · ${num(b)} M ${T('gastos em compras com preço conhecido na rota principal', 'spent on purchases with a known price on the main route')}. ${T('Gastos sem valor em mesetas (pontos de magia, itens consumidos, lutas extras para subir de nível) ficam de fora.', 'Costs with no meseta value (magic points, used-up items, extra fights to level up) are left out.')}</p>`;
      const k = EC.e14 ? 'reference_without_E14_M' : 'reference_chests_M';
      const ser = [[k, EC.e14 ? T('baús da rota, sem o incerto', 'route chests, without the uncertain one') : T('baús da rota', 'route chests'), '#F3C94A'], ['catalog_M', T('todos os baús mapeados', 'all mapped chests'), '#9FEAF8'], ['selected_fixed_price_M', T('preços de loja escolhidos', 'chosen shop prices'), '#FF6B8B'], ['conditional_stock_M', T('compras que dependem de estoque', 'purchases depending on stock'), '#B48CFF'], ['inferred_stock_price_M', T('preço estimado, não confirmado', 'estimated, unconfirmed price'), '#FF9A5A']];
      const series = ser.map(([col, nome, cor], i) => { let s2 = 0; return {nome, cor, dash: i ? '5 4' : '', pts: cap.map(r => { const v = nv(r[col]); s2 += v || 0; return [Number(r.chapter), s2]; })}; });
      $('#lab-ec-cap', el).innerHTML = grafLinhas({series, xMin: 1, xMax: S.capMax, yMax: Math.max(...series.flatMap(s2 => s2.pts.map(p => p[1]))) * 1.05, xRot: T('capítulo', 'chapter'), yRot: 'M', fmtY: v => num(v / 1000) + 'k', marcasX: cap.map(r => ({x: Number(r.chapter), rot: pz(r.chapter)}))}) + legenda(series.map(s2 => ({cor: s2.cor, nome: s2.nome, dash: !!s2.dash})));
      const linhas = trans.filter(t => !EC.cat || t.category === EC.cat);
      $('#lab-ec-tab', el).innerHTML = tabela(linhas, [{k: 'id'}, {k: 'category', t: T('categoria', 'category')}, {k: 'amount_M', t: 'M'}, {k: 'criterion', t: T('critério', 'criterion')}, {k: 'detail', t: T('detalhe', 'detail'), f: r => oculta(S.byId.get(r.id), r.detail)}], {lim: 120});
      EXP.econ = f => exporta(linhas, `bgre_economia_${S.relId}`, f, EC.cat ? 'categoria ' + EC.cat : 'todas as categorias');
    };
    desenha();
    el.onchange = ev => { const t = ev.target; if(t.dataset.ec === 'e14') EC.e14 = t.checked; if(t.dataset.ec === 'cat') EC.cat = t.value; desenha(); };
  }
};

/* ======================================================= CONTROLE VERBAL */
const VB_CATS = ['consult', 'orientacao', 'narrativo', 'oferta_preco', 'alteracao_estado', 'bloqueio_recusa', 'conteudo_nao_individualizado', 'metainformacao_confiabilidade'];
V.verbal = {
  async render(el){
    const [tr, porCap, cons, ori, contr, fora, res] = await Promise.all([tab('arc09', 'Trilha_ordinal_verbal_v09'), tab('arc09', 'Trilha_capitulos_v09'), tab('bgre24', 'Consult_v24'), tab('arc09', 'Orientacoes_v09'), tab('arc09', 'Contrastes_verbal_v09'), tab('arc09', 'Informacao_fora_verbal_v09'), resumo('arc09', 'Resumo_v09.json').catch(() => ({}))]);
    const V1 = tr.filter(r => r.verbal_canonico === '1'), I1 = tr.filter(r => r.I_historico === '1');
    const ambos = tr.filter(r => r.verbal_canonico === '1' && r.I_historico === '1').length, soV = V1.length - ambos, soI = I1.length - ambos;
    const consRef = tr.filter(r => r.consult === '1').length;
    el.innerHTML = `<div class="in">${cab(T('Controle verbal', 'Verbal control'), T('Os personagens controlados pelo jogo (NPCs, de non-player characters) e o próprio avatar fazem parte do ambiente; quem se comporta é a pessoa que joga. Uma fala do tipo “o tesouro está ao sul” pode descrever uma contingência e orientar o jogador, como uma instrução. Mas só pela frase não dá para saber se ela de fato controla o que a pessoa faz: ter conteúdo verbal não é o mesmo que seguir uma regra.', 'Characters run by the game (NPCs, non-player characters) and the avatar itself are part of the environment; the one who behaves is the person playing. A line like “the treasure is to the south” can describe a contingency and guide the player, like an instruction. But the sentence alone cannot tell us whether it actually controls what the person does: having verbal content is not the same as following a rule.'), T('ESTAÇÃO 07 · VERBAL', 'STATION 07 · VERBAL'), [['👀', T('O que você vê', 'What you see'), T('Quantos episódios têm fala ou texto, quantos trazem informação nova, e quantos têm as duas coisas. Depois, falas que apontam para uma ação mais adiante.', 'How many episodes have speech or text, how many bring new information, and how many have both. Then, lines that point to an action later on.')], ['🖱️', T('Experimente', 'Try'), T('Abra os pares de orientação e siga até o episódio onde a ação acontece.', 'Open the guidance pairs and follow them to the episode where the action happens.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('Que uma fala aponte para uma ação não prova que ela controle a ação. Isso precisaria de jogadores.', 'That a line points to an action does not prove it controls the action. That would need players.')]])}
      <div class="lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Fala, informação ou as duas', 'Speech, information or both')}</h3>
        <svg class="lab-svg lab-venn" viewBox="0 0 420 220" role="img" aria-label="${T('Diagrama de Venn', 'Venn diagram')}: ${soV} / ${ambos} / ${soI}"><circle cx="160" cy="110" r="92" fill="rgba(180,140,255,.22)" stroke="#B48CFF" stroke-width="2"/><circle cx="262" cy="110" r="78" fill="rgba(110,168,255,.22)" stroke="#6EA8FF" stroke-width="2"/>
          <text x="110" y="114" text-anchor="middle" class="lab-venn-n">${soV}</text><text x="214" y="114" text-anchor="middle" class="lab-venn-n">${ambos}</text><text x="300" y="114" text-anchor="middle" class="lab-venn-n">${soI}</text>
          <text x="120" y="208" text-anchor="middle" class="lab-svg-eixo">${T('com fala ou texto', 'with speech or text')} (${V1.length})</text><text x="300" y="208" text-anchor="middle" class="lab-svg-eixo">${T('marcado como informação nova', 'marked as new information')} (${I1.length})</text></svg>
        <p class="lab-mini">${T('Episódios da rota principal com fala ou texto, com informação nova, ou com os dois. Um episódio pode estar nos dois círculos.', 'Main-route episodes with speech or text, with new information, or with both. One episode can sit in both circles.')} ${T('Uso do comando Consultar (Consult)', 'Uses of the Consult command')}: <b>${consRef}</b> ${T('na rota principal', 'on the main route')}.</p></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Por capítulo', 'By chapter')}</h3><div id="lab-vb-cap"></div></div></div>
      ${sobre({n: `${tr.length} ${T('episódios da rota principal', 'main-route episodes')}`, fonte: ['modulos/arc09/Trilha_ordinal_verbal_v09.tsv', 'modulos/arc09/Trilha_capitulos_v09.tsv', 'modulos/arc09/Protocolo_verbal_v09.md'], limite: T('Sem transcrição literal integral das falas. A correspondência de falas em Aukbar ainda exige conferência.', 'No full literal transcription of the lines. The correspondence of lines in Aukbar still needs checking.'), tabelaHTML: tabela(porCap, colsDe(porCap))})}
      <section class="lab-sec"><h3 class="lab-h3">${T('Da orientação à ação', 'From guidance to action')}</h3><p class="lab-p">${T('Pares em que uma fala ou texto indica o que fazer mais adiante. A ligação foi anotada a partir do roteiro; se a fala controla mesmo a ação ainda não foi testado.', 'Pairs where a line or text indicates what to do later. The link was noted from the script; whether the line really controls the action has not been tested.')}</p><div id="lab-vb-ori"></div>
        ${sobre({n: ori.length, fonte: 'modulos/arc09/Orientacoes_v09.tsv', tabelaHTML: tabela(ori, [{k: 'source'}, {k: 'target'}, {k: 'type'}, {k: 'justification'}, {k: 'estatuto_CV'}])})}</section>
      <section class="lab-sec"><h3 class="lab-h3">${T('O comando Consultar', 'The Consult command')} ${sig('Consult', 'ⓘ')}</h3><p class="lab-p">${T('No menu do jogo, Consultar faz os companheiros comentarem a situação. Às vezes só dá uma dica; às vezes muda algo no jogo. A tabela separa os dois casos. Quantas vezes alguém aperta o comando não foi medido.', 'In the game menu, Consult makes your companions comment on the situation. Sometimes it only gives a hint; sometimes it changes something in the game. The table separates the two cases. How often someone presses it was not measured.')}</p>${tabela(cons, [{k: 'id'}, {k: 'layer', t: T('camada', 'layer')}, {k: 'modalidade', t: T('modalidade', 'modality')}, {k: 'resposta', t: T('resposta', 'response'), f: r => oculta(S.byId.get(r.id), r.resposta)}, {k: 'produto', t: T('produto', 'product'), f: r => oculta(S.byId.get(r.id), r.produto)}, {k: 'estatuto', t: T('estatuto', 'status')}])}</section>
      <section class="lab-sec lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Comparações que poderiam testar o controle verbal', 'Comparisons that could test verbal control')}</h3>${tabela(contr, [{k: 'ids'}, {k: 'caso', t: T('caso', 'case')}, {k: 'teste_proposto', t: T('teste proposto', 'proposed test')}, {k: 'controle_por_regras', t: T('controle por regras', 'rule control')}])}</div>
        <div class="lab-card"><h3 class="lab-h4">${T('Informação fora do recorte verbal', 'Information outside the verbal scope')}</h3>${tabela(fora, [{k: 'id'}, {k: 'camada'}, {k: 'resposta_historica', t: T('resposta', 'response'), f: r => oculta(S.byId.get(r.id), r.resposta_historica)}, {k: 'estatuto'}])}</div></section></div>`;
    const cs = ['orientacao', 'consult', 'oferta_preco', 'alteracao_estado', 'narrativo', 'bloqueio_recusa', 'conteudo_nao_individualizado'], max = Math.max(1, ...porCap.map(r => nv(r.verbal_canonico) || 0));
    $('#lab-vb-cap', el).innerHTML = `<div class="lab-barras">${porCap.map(r => `<div class="lab-barra lab-barra-st"><span class="lab-barra-n">${capTag(Number(r.chapter))} <small>${r.verbal_canonico}/${r.n_ref}</small></span><span class="lab-barra-b"><i style="width:${(nv(r.verbal_canonico) || 0) / max * 100}%;background:linear-gradient(90deg,#B48CFF,#6EA8FF)"></i></span><b>${pct(nv(r.verbal_canonico), nv(r.n_ref), 0)}</b></div>`).join('')}</div><p class="lab-mini">${T('Barra: episódios verbais canônicos do capítulo; porcentagem sobre os episódios de referência do capítulo.', 'Bar: the chapter’s canonical verbal episodes; percentage of the chapter’s reference episodes.')}</p>`;
    // fluxo bipartido orientação → ação, na ordem de referência
    const rs = ori.filter(o => S.byId.get(o.source) && S.byId.get(o.target)), w = 900, h = Math.max(200, rs.length * 20 + 30), N = S.ref.length;
    const X = p => 30 + (p - 1) / (N - 1) * (w - 60);
    $('#lab-vb-ori', el).innerHTML = `<svg class="lab-svg" viewBox="0 0 ${w} 220" role="img" aria-label="${T('Arcos de orientação ao longo da referência', 'Guidance arcs along the reference')}">${faixasCap().map(f => `<rect x="${X(f.a + .5)}" y="196" width="${Math.max(1, X(f.b - .5) - X(f.a + .5))}" height="8" fill="${f.cor.replace(/\.0\d\)/, '.3)')}"/>`).join('')}${rs.map(o => { const a = S.byId.get(o.source).position, b = S.byId.get(o.target).position; if(!a || !b) return ''; const x1 = X(a), x2 = X(b), hh = 20 + Math.min(170, Math.abs(x2 - x1) * .6); return `<path d="M${x1},192 C${x1},${192 - hh} ${x2},${192 - hh} ${x2},192" fill="none" stroke="#B48CFF" stroke-width="1.6" opacity=".85"><title>${esc(o.source)} → ${esc(o.target)} · ${esc(o.justification)}</title></path><circle cx="${x1}" cy="192" r="3" fill="#B48CFF"/><circle cx="${x2}" cy="192" r="3.4" fill="#4FD8F0"/>`; }).join('')}</svg>${legenda([{cor: '#B48CFF', nome: T('origem verbal', 'verbal source')}, {cor: '#4FD8F0', nome: T('ação orientada', 'guided action')}])}`;
  }
};

/* ======================================================= DENTRO E FORA DA DUNGEON
   Estação didática: a mesma batalha sob duas contingências. Fora da dungeon a cidade (cura, hospital,
   save) está perto e os recursos se recompõem; dentro, HP e MP só voltam na saída. Hipótese do projeto:
   fora, lutar é mantido sobretudo por reforço positivo (XP, mesetas) e vira grind; dentro, a escassez faz
   fugir e evitar lutas (reforço negativo) e torna a perda de HP uma consequência punitiva candidata.
   Os exemplos vêm dos passos do detonado (D.walk) e do mapeamento do capítulo 1 (D.mapaCtg).
   O simulador usa números inventados e é rotulado como tal. */
const DG = {custo: 18, cura: 30, dist: 8};

function dgIlustra(){
  const torre = (x, y) => `<path d="M${x},${y} q16,-34 32,0 z" fill="#2F7FA8" stroke="#9FEAF8" stroke-width="1.5"/>`;
  const grade = [];
  for(let i = 0; i < 9; i++) for(let j = 0; j < 6; j++){ const ok = (i + j) % 3 !== 1 || j === 2; grade.push(`<rect x="${500 + i * 40}" y="${78 + j * 36}" width="38" height="34" fill="${ok ? '#141F33' : '#060B14'}" stroke="#1C3A52"/>`); }
  return `<svg class="lab-svg lab-dg-ilu" viewBox="0 0 900 360" role="img" aria-label="${T('Ilustração: fora da dungeon, um ciclo de lutar e curar perto da cidade; dentro, um corredor longe da saída, com HP e MP caindo.', 'Illustration: outside the dungeon, a cycle of fighting and healing near town; inside, a corridor far from the exit, with HP and MP dropping.')}">
    <defs><marker id="dg-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#5FD38A"/></marker>
      <marker id="dg-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#FF6B8B"/></marker></defs>
    <rect x="8" y="8" width="430" height="344" rx="12" fill="#0C2A1E" stroke="#5FD38A"/>
    <text x="24" y="38" class="lab-dg-tit" fill="#5FD38A">${T('FORA DA DUNGEON', 'OUTSIDE THE DUNGEON')}</text>
    <text x="24" y="58" class="lab-svg-eixo">${T('campo perto da cidade', 'field near town')}</text>
    ${torre(40, 160)}${torre(78, 160)}${torre(58, 132)}
    <rect x="44" y="172" width="64" height="30" fill="#0A2240" stroke="#9FEAF8"/><path d="M70,180 h12 M76,174 v12" stroke="#FF6B8B" stroke-width="4"/>
    <text x="76" y="222" text-anchor="middle" class="lab-svg-cap">${T('cidade', 'town')}</text><text x="76" y="238" text-anchor="middle" class="lab-svg-cap">${T('hospital · loja · save', 'hospital · shop · save')}</text>
    <circle cx="290" cy="190" r="86" fill="none" stroke="#5FD38A" stroke-width="2.5" stroke-dasharray="10 7"/>
    <g class="lab-dg-no"><circle cx="290" cy="104" r="24" fill="#3A1020" stroke="#FF6B8B"/><text x="290" y="110" text-anchor="middle" font-size="20">⚔</text></g>
    <text x="290" y="74" text-anchor="middle" class="lab-svg-cap">${T('luta', 'fight')}</text>
    <g><circle cx="376" cy="190" r="24" fill="#3A2E08" stroke="#F3C94A"/><text x="376" y="196" text-anchor="middle" font-size="17">★</text></g>
    <text x="412" y="186" text-anchor="end" class="lab-svg-cap" transform="translate(0,-34)">XP + $</text>
    <g><circle cx="290" cy="276" r="24" fill="#0A2240" stroke="#4FD8F0"/><text x="290" y="283" text-anchor="middle" font-size="18" fill="#FF6B8B">✚</text></g>
    <text x="290" y="318" text-anchor="middle" class="lab-svg-cap">${T('cura (ida curta à cidade)', 'heal (short trip to town)')}</text>
    <g><circle cx="204" cy="190" r="24" fill="#0C2A1E" stroke="#5FD38A"/><text x="204" y="196" text-anchor="middle" font-size="16" fill="#5FD38A">⟳</text></g>
    <text x="176" y="194" text-anchor="end" class="lab-svg-cap">${T('de novo', 'again')}</text>
    <path d="M318,120 Q360,140 368,164" fill="none" stroke="#5FD38A" stroke-width="2" marker-end="url(#dg-p)"/>
    <path d="M366,216 Q350,258 316,270" fill="none" stroke="#5FD38A" stroke-width="2" marker-end="url(#dg-p)"/>
    <path d="M264,272 Q222,258 212,216" fill="none" stroke="#5FD38A" stroke-width="2" marker-end="url(#dg-p)"/>
    <path d="M214,164 Q228,126 264,112" fill="none" stroke="#5FD38A" stroke-width="2" marker-end="url(#dg-p)"/>
    <text x="24" y="276" class="lab-svg-eixo">HP</text><rect x="50" y="266" width="120" height="12" rx="3" fill="#1C3A52"/><rect x="50" y="266" width="112" height="12" rx="3" fill="#5FD38A"/>
    <text x="24" y="300" class="lab-svg-eixo">MP</text><rect x="50" y="290" width="120" height="12" rx="3" fill="#1C3A52"/><rect x="50" y="290" width="104" height="12" rx="3" fill="#6EA8FF"/>
    <text x="24" y="336" class="lab-svg-cap" fill="#C7F0A0">${T('recurso volta logo → lutar vale a pena (grind)', 'resources come back soon → fighting pays (grinding)')}</text>

    <rect x="462" y="8" width="430" height="344" rx="12" fill="#120A1C" stroke="#B48CFF"/>
    <text x="478" y="38" class="lab-dg-tit" fill="#B48CFF">${T('DENTRO DA DUNGEON', 'INSIDE THE DUNGEON')}</text>
    <text x="478" y="58" class="lab-svg-eixo">${T('corredores, escuro, saída longe', 'corridors, darkness, exit far away')}</text>
    ${grade.join('')}
    <rect x="500" y="78" width="38" height="34" fill="#0C2A1E" stroke="#5FD38A" stroke-width="2"/><text x="519" y="100" text-anchor="middle" font-size="15">🚪</text>
    <text x="519" y="70" text-anchor="middle" class="lab-svg-cap" fill="#5FD38A">${T('saída', 'exit')}</text>
    <circle cx="799" cy="257" r="12" fill="#F3C94A" stroke="#fff"/><text x="799" y="285" text-anchor="middle" class="lab-svg-cap">${T('grupo', 'party')}</text>
    <path d="M790,248 C740,200 640,170 545,104" fill="none" stroke="#5FD38A" stroke-width="2" stroke-dasharray="6 5" marker-end="url(#dg-p)"/>
    <g><circle cx="700" cy="232" r="20" fill="#3A1020" stroke="#FF6B8B"/><text x="700" y="238" text-anchor="middle" font-size="17">⚔</text></g>
    <path d="M718,222 Q760,196 770,160" fill="none" stroke="#FF6B8B" stroke-width="2" marker-end="url(#dg-r)"/>
    <text x="778" y="152" class="lab-svg-cap" fill="#FF9AB0">${T('fugir (Escape)', 'run (Escape)')}</text>
    <text x="478" y="318" class="lab-svg-eixo">HP</text><rect x="506" y="308" width="120" height="12" rx="3" fill="#1C3A52"/><rect x="506" y="308" width="34" height="12" rx="3" fill="#FF6B8B"/>
    <text x="640" y="318" class="lab-svg-eixo">MP</text><rect x="666" y="308" width="120" height="12" rx="3" fill="#1C3A52"/><rect x="666" y="308" width="22" height="12" rx="3" fill="#6EA8FF"/>
    <text x="478" y="340" class="lab-svg-cap" fill="#FFB3C1">${T('recurso só volta na saída → evitar e fugir passam a valer', 'resources only return at the exit → avoiding and running start to pay')}</text>
  </svg>`;
}

function dgSimula(){
  const N = 24, max = 100, out = [], dentro = [];
  let h = max, h2 = max, caiu = null;
  for(let i = 0; i <= N; i++){
    out.push([i, h]); if(caiu == null && i <= DG.dist) dentro.push([i, Math.max(0, h2)]);
    if(i === N) break;
    h -= DG.custo; if(h < DG.cura) h = max;                       // fora: a cidade está perto; cura assim que o HP fica baixo
    if(i + 1 === DG.dist){ h2 = max; } else { h2 -= DG.custo; }
    if(h2 <= 0 && caiu == null && i + 1 < DG.dist){ caiu = i + 1; dentro.push([i + 1, 0]); }    // dentro: só cura ao chegar à saída
  }
  return {out, dentro, caiu};
}
function dgPintaSim(sec){
  const s = dgSimula(), w = 900, h = 250, X = i => 40 + i / 24 * (w - 60), Y = v => 20 + (1 - v / 100) * (h - 50);
  const lin = (pts, cor, dash) => `<polyline points="${pts.map(([i, v]) => `${X(i)},${Y(v)}`).join(' ')}" fill="none" stroke="${cor}" stroke-width="3" ${dash ? 'stroke-dasharray="7 5"' : ''}/>`;
  const zona = `<rect x="${X(0)}" y="${Y(DG.custo)}" width="${X(24) - X(0)}" height="${Y(0) - Y(DG.custo)}" fill="rgba(255,107,139,.12)"/><text x="${X(24) - 4}" y="${Y(0) - 6}" text-anchor="end" class="lab-svg-cap" fill="#FF9AB0">${T('zona de risco: a próxima luta pode derrubar o grupo', 'risk zone: the next fight may knock the party out')}</text>`;
  const saida = DG.dist <= 24 ? `<line x1="${X(DG.dist)}" x2="${X(DG.dist)}" y1="${Y(100)}" y2="${Y(0)}" stroke="#5FD38A" stroke-dasharray="3 4"/><text x="${X(DG.dist) + 4}" y="${Y(100) + 12}" class="lab-svg-cap" fill="#5FD38A">${T('saída da dungeon', 'dungeon exit')}</text>` : '';
  const cai = s.caiu ? `<circle cx="${X(s.caiu)}" cy="${Y(0)}" r="7" fill="#FF6B8B"/><text x="${X(s.caiu)}" y="${Y(0) - 12}" text-anchor="middle" class="lab-svg-cap" fill="#FF6B8B">${T('derrota', 'defeat')}</text>` : '';
  $('#lab-dg-sim', sec).innerHTML = `<svg class="lab-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${T('HP simulado ao longo das lutas, fora e dentro da dungeon', 'Simulated HP across fights, outside and inside the dungeon')}">
    ${zona}<line x1="${X(0)}" x2="${X(24)}" y1="${Y(0)}" y2="${Y(0)}" class="lab-svg-base"/>
    ${[0, 50, 100].map(v => `<text x="${X(0) - 6}" y="${Y(v) + 4}" text-anchor="end" class="lab-svg-eixo">${v}</text>`).join('')}
    ${Array.from({length: 13}, (_, k) => k * 2).map(i => `<text x="${X(i)}" y="${h - 12}" text-anchor="middle" class="lab-svg-eixo">${i}</text>`).join('')}
    <text x="${X(12)}" y="${h}" text-anchor="middle" class="lab-svg-eixo">${T('lutas seguidas', 'fights in a row')}</text>
    ${saida}${lin(s.out, '#5FD38A')}${lin(s.dentro, '#B48CFF', true)}${cai}</svg>
    ${legenda([{cor: '#5FD38A', nome: T('fora: cura assim que o HP fica baixo', 'outside: heal as soon as HP is low')}, {cor: '#B48CFF', nome: T('dentro: cura só na saída (a linha para na saída ou na derrota)', 'inside: heal only at the exit (the line stops at the exit or at defeat)'), dash: 1}])}
    <p class="lab-dg-leitura">${estatuto('sim')} ${s.caiu
      ? T(`Com ${DG.custo} de HP perdidos por luta e a saída a ${DG.dist} lutas, o grupo cai na luta ${s.caiu}, antes de chegar à saída. Fora, a mesma sequência nunca chega a zero: basta voltar à cidade. É nessa diferença que a hipótese aposta: dentro, cada luta evitada é HP que sobra.`, `With ${DG.custo} HP lost per fight and the exit ${DG.dist} fights away, the party falls in fight ${s.caiu}, before reaching the exit. Outside, the same sequence never reaches zero: you just go back to town. The hypothesis bets on this difference: inside, every fight avoided is HP saved.`)
      : T(`Com ${DG.custo} de HP por luta e a saída a ${DG.dist} lutas, o grupo chega à saída. Aumente o custo ou afaste a saída e veja quando a curva tracejada entra na zona de risco.`, `With ${DG.custo} HP per fight and the exit ${DG.dist} fights away, the party reaches the exit. Raise the cost or move the exit further and see when the dashed curve enters the risk zone.`)}</p>`;
}

V.dungeon = {
  async render(el){
    const P = jnPassos(), L = ((C.D.places || {}).lugares || []);
    const hosp = L.filter(l => (l.servicos || {}).hospital), dgs = L.filter(l => l.tipo === 'dungeon');
    const txt = p => [p.faca, p.ctg.sd, p.ctg.r, p.ctg.c, p.ctg.liga].join(' ');
    const reFuga = /fug|Escape|Exit|poupar MP|poupa MP|saia, cure/i;
    const dentro = P.filter(p => (p.tipo === 'dungeon' || p.tipo === 'chefe' || p.tipo === 'viagem') && reFuga.test(txt(p)));
    const fora = P.filter(p => p.tipo === 'grind');
    const frase = (p, re) => { const m = txt(p).split(/(?<=[.!?])\s+/).filter(f => re.test(f)); return m.slice(0, 2).join(' '); };
    const cartao = (p, re) => `<a class="lab-dg-ev" href="#${esc(p.id)}"><span class="lab-jn-ico" style="--c:${(JN_TIPO[p.tipo] || ['', '#888'])[1]}">${(JN_TIPO[p.tipo] || ['•'])[0]}</span><span><b>${T('Cap.', 'Ch.')} ${p.ch} · ${jnVis(p.ch) ? esc(C.L(p.t)) : T('oculto (spoiler)', 'hidden (spoiler)')}</b><small>${esc(p.lugar || '')}</small>${jnVis(p.ch) ? `<q>${jnTxt(frase(p, re) || p.ctg.r)}</q>` : ''}</span></a>`;
    const m1 = (((C.D.mapaCtg || {}).caps || {})['1'] || {}).linhas || [], porId = new Map(P.map(p => [p.id, p]));
    const grind1 = m1.filter(l => (porId.get(l.passo) || {}).tipo === 'grind'), opN = k => C.L(C.D.mapaCtg.opNome[k] || {pt: k, en: k});
    const img = (src, alt, leg) => `<figure class="lab-dg-fig"><img src="${src}" alt="${esc(alt)}" loading="lazy"><figcaption>${leg}</figcaption></figure>`;
    el.innerHTML = `<div class="in">${cab(T('Dentro e fora da dungeon', 'Inside and outside the dungeon'), T('A batalha é a mesma: os mesmos comandos, os mesmos inimigos, a mesma recompensa em experiência (XP) e mesetas. O que muda é o que está em volta. Perto da cidade, o HP e o MP voltam depressa, porque o hospital está a poucos passos. Dentro de uma dungeon, só voltam quando o grupo encontra a saída. Esta estação mostra como essa diferença pode mudar a função da luta: fora, lutar tende a ser mantido pelo que se ganha; dentro, pelo que se evita perder.', 'The battle is the same: the same commands, the same enemies, the same reward in experience (XP) and meseta. What changes is what surrounds it. Near town, HP and MP come back quickly, because the hospital is a few steps away. Inside a dungeon, they only come back when the party finds the exit. This station shows how that difference can change the function of fighting: outside, fighting tends to be kept up by what you gain; inside, by what you avoid losing.'), T('ESTAÇÃO · DUNGEON', 'STATION · DUNGEON'), [['👀', T('O que você vê', 'What you see'), T('Uma ilustração dos dois contextos, fotos do jogo, um simulador de HP e os passos reais do detonado que mostram cada lado.', 'An illustration of the two contexts, game screenshots, an HP simulator and the real walkthrough steps that show each side.')], ['🖱️', T('Experimente', 'Try'), T('No simulador, mude quanto HP cada luta custa e a que distância está a saída. Depois abra os passos do detonado.', 'In the simulator, change how much HP each fight costs and how far the exit is. Then open the walkthrough steps.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('É uma hipótese sobre como o jogo está arranjado. Saber se jogadores de fato fogem mais dentro das dungeons exige observar partidas.', 'It is a hypothesis about how the game is arranged. Knowing whether players really run more inside dungeons requires observing play.')]])}

      <section class="lab-sec">${dgIlustra()}</section>

      <section class="lab-sec"><h3 class="lab-h3">${T('Três palavras antes de começar', 'Three words before we start')}</h3>
        <div class="lab-dg-tres">
          <div class="lab-card lab-dg-t1"><b>${T('Reforço positivo', 'Positive reinforcement')}</b><p>${T('A ação acrescenta algo bom e passa a acontecer mais. Ex.: vencer dá XP e mesetas, e o jogador volta a lutar.', 'The action adds something good and starts happening more. E.g. winning gives XP and meseta, and the player fights again.')}</p></div>
          <div class="lab-card lab-dg-t2"><b>${T('Reforço negativo (fuga e esquiva)', 'Negative reinforcement (escape and avoidance)')}</b><p>${T('A ação tira ou evita algo ruim e passa a acontecer mais. Fuga: sair de uma luta que já começou. Esquiva: evitar a luta antes que ela custe HP ou MP.', 'The action removes or avoids something bad and starts happening more. Escape: leaving a fight that has begun. Avoidance: dodging the fight before it costs HP or MP.')}</p></div>
          <div class="lab-card lab-dg-t3"><b>${T('Punição', 'Punishment')}</b><p>${T('A consequência faz a ação acontecer menos. Ex.: perder muito HP ao avançar cedo demais pode fazer o jogador parar de avançar sem treinar.', 'The consequence makes the action happen less. E.g. losing a lot of HP by pushing ahead too early may make the player stop advancing without training.')}</p></div>
        </div>
        <p class="lab-mini">${T('Positivo e negativo aqui querem dizer acrescentar e retirar, não bom e mau. E nenhum desses nomes vale só pela aparência: o que define é o efeito sobre o que o jogador passa a fazer.', 'Positive and negative here mean adding and removing, not good and bad. None of these names applies by appearance alone: what defines them is the effect on what the player goes on to do.')} ${sig('reforco', 'ⓘ')} ${sig('rneg', 'ⓘ')} ${sig('punicao', 'ⓘ')}</p></section>

      <section class="lab-sec"><h3 class="lab-h3">${T('A mesma luta, duas contingências', 'The same fight, two contingencies')}</h3>
        <div class="lab-dg-lado">
          <article class="lab-card lab-dg-fora"><h4 class="lab-h4">🌿 ${T('Fora: o campo perto da cidade', 'Outside: the field near town')}</h4>
            ${img('assets/img/capturas/batalha-motavia.jpg', T('Batalha no deserto de Motavia, com HP e MP do grupo na tela', 'Battle in the Motavia desert, with the party’s HP and MP on screen'), T('Batalha no campo de Motavia. HP e MP ficam sempre à vista.', 'Battle in the Motavia field. HP and MP are always in view.'))}
            <div class="lab-jn-tri">
              <div class="lab-termo lab-termo-A"><span class="lab-termo-l">A</span><p class="lab-termo-nome">${T('antes', 'before')}</p><p class="lab-termo-t">${T('Encontro aleatório; a cidade com hospital a poucos passos.', 'Random encounter; town with a hospital a few steps away.')}</p></div>
              <div class="lab-termo lab-termo-R"><span class="lab-termo-l">R</span><p class="lab-termo-nome">${T('ação', 'action')}</p><p class="lab-termo-t">${T('Lutar, e quando o HP cai, voltar e curar.', 'Fight, and when HP drops, go back and heal.')}</p></div>
              <div class="lab-termo lab-termo-C"><span class="lab-termo-l">C</span><p class="lab-termo-nome">${T('depois', 'after')}</p><p class="lab-termo-t">${T('XP e mesetas a cada vitória; o HP perdido é recuperado por pouco custo.', 'XP and meseta with every win; lost HP is recovered at little cost.')}</p></div></div>
            <p class="lab-dg-hip">${estatuto('hip')} ${T('Função candidata: <b>reforço positivo</b>. Como perder HP sai barato, lutar de novo e de novo (o grind) se sustenta pelo que se ganha.', 'Candidate function: <b>positive reinforcement</b>. Since losing HP is cheap, fighting again and again (grinding) is kept up by what is gained.')}</p></article>
          <article class="lab-card lab-dg-dentro"><h4 class="lab-h4">🕳️ ${T('Dentro: a dungeon', 'Inside: the dungeon')}</h4>
            ${img('assets/img/capturas/iala-bone-golem-batalha.webp', T('Bone Golem em batalha na Iala Cave, com o número de dano na tela', 'Bone Golem in battle in the Iala Cave, with the damage number on screen'), T('Bone Golem na Iala Cave. Cada número de dano é HP que só volta na saída.', 'Bone Golem in the Iala Cave. Every damage number is HP that only comes back at the exit.'))}
            <div class="lab-jn-tri">
              <div class="lab-termo lab-termo-A"><span class="lab-termo-l">A</span><p class="lab-termo-nome">${T('antes', 'before')}</p><p class="lab-termo-t">${T('Encontro no corredor; HP e MP já gastos; saída longe; inimigos mais fortes.', 'Encounter in the corridor; HP and MP already spent; exit far away; stronger enemies.')}</p></div>
              <div class="lab-termo lab-termo-R"><span class="lab-termo-l">R</span><p class="lab-termo-nome">${T('ação', 'action')}</p><p class="lab-termo-t">${T('Fugir com o Escape de Alis, ou evitar lutas para poupar MP.', 'Run with Alis’s Escape, or avoid fights to save MP.')}</p></div>
              <div class="lab-termo lab-termo-C"><span class="lab-termo-l">C</span><p class="lab-termo-nome">${T('depois', 'after')}</p><p class="lab-termo-t">${T('A luta termina sem mais perda de HP e MP; o recurso que sobra serve ao resto do caminho e ao chefe.', 'The fight ends without further HP and MP loss; the resources left serve the rest of the way and the boss.')}</p></div></div>
            <p class="lab-dg-hip">${estatuto('hip')} ${T('Funções candidatas: <b>reforço negativo</b> (fugir termina a perda; poupar evita a perda) e <b>punição</b> (perder HP longe da cura pode reduzir o lutar à toa). O que dá força a isso é a escassez: o recurso não se repõe.', 'Candidate functions: <b>negative reinforcement</b> (running ends the loss; saving avoids it) and <b>punishment</b> (losing HP far from healing may reduce needless fighting). What gives this force is scarcity: resources are not replenished.')}</p></article>
        </div></section>

      <section class="lab-sec"><h3 class="lab-h3">${T('Simulador: quando a saída fica longe', 'Simulator: when the exit is far away')}</h3>
        <div class="lab-faixa-sim">${estatuto('sim')} ${T('Números inventados para ensinar a lógica. Não são medidas do jogo.', 'Made-up numbers to teach the logic. They are not game measurements.')}</div>
        <div class="lab-rede-barra">
          <label class="lab-campo"><span>${T('HP perdido por luta', 'HP lost per fight')} · <b data-dgv="custo">${DG.custo}</b></span><input type="range" min="5" max="40" value="${DG.custo}" data-dg="custo"></label>
          <label class="lab-campo"><span>${T('Lutas até a saída da dungeon', 'Fights until the dungeon exit')} · <b data-dgv="dist">${DG.dist}</b></span><input type="range" min="2" max="24" value="${DG.dist}" data-dg="dist"></label>
          <label class="lab-campo"><span>${T('Fora: volta à cidade quando o HP fica abaixo de', 'Outside: back to town when HP falls below')} · <b data-dgv="cura">${DG.cura}</b></span><input type="range" min="10" max="60" value="${DG.cura}" data-dg="cura"></label></div>
        <div id="lab-dg-sim"></div>
        <p class="lab-mini">${T('Nas duas curvas cada luta rende a mesma recompensa. O que separa as duas é só a possibilidade de repor o recurso.', 'In both curves every fight yields the same reward. The only thing separating them is the possibility of replenishing resources.')}</p></section>

      <section class="lab-sec"><h3 class="lab-h3">${T('O que o próprio detonado diz', 'What the walkthrough itself says')}</h3>
        <p class="lab-p">${T('Os passos abaixo foram reunidos automaticamente do detonado: à esquerda, os passos de treino (grind); à direita, passos de dungeon, chefe ou viagem em que o texto fala em fugir, sair (Exit) ou poupar MP. Clique para abrir o passo.', 'The steps below were gathered automatically from the walkthrough: on the left, training steps (grinding); on the right, dungeon, boss or travel steps whose text mentions running, leaving (Exit) or saving MP. Click to open the step.')}</p>
        <div class="lab-dois">
          <div class="lab-card"><h4 class="lab-h4">🌿 ${T('Treinar perto da cidade', 'Training near town')} <small>(${fora.length})</small></h4><div class="lab-dg-evs">${fora.map(p => cartao(p, /HP|hospital|nível|XP|mesetas|vitória|cur/i)).join('')}</div></div>
          <div class="lab-card"><h4 class="lab-h4">🕳️ ${T('Fugir e poupar lá dentro', 'Running and saving inside')} <small>(${dentro.length})</small></h4><div class="lab-dg-evs">${dentro.map(p => cartao(p, reFuga)).join('')}</div></div>
        </div></section>

      ${grind1.length ? `<section class="lab-sec"><h3 class="lab-h3">${T('Um caso já mapeado: o primeiro treino (capítulo 1)', 'A case already mapped: the first training (chapter 1)')}</h3>
        <p class="lab-p">${T('O capítulo 1 é o único com cada passo classificado por tipo de consequência. No treino perto de Camineet aparecem, juntos, os três processos desta estação:', 'Chapter 1 is the only one with every step classified by kind of consequence. In the training near Camineet, the three processes of this station appear together:')}</p>
        <div class="lab-tabw"><table class="lab-tab"><thead><tr><th>${T('consequência', 'consequence')}</th><th>${T('antes', 'before')}</th><th>${T('ação', 'action')}</th><th>${T('depois', 'after')}</th></tr></thead><tbody>${grind1.map(l => `<tr><td><b>${esc(opN(l.op))}</b></td><td>${esc(C.L(l.sd))}</td><td>${esc(C.L(l.r))}</td><td>${esc(C.L(l.c))}</td></tr>`).join('')}</tbody></table></div>
        <p class="lab-mini">${T('Repare: fora da dungeon a cura também é reforço negativo (tira o risco), mas custa pouco e está sempre disponível. Dentro, a mesma cura depende de MP e itens que acabam.', 'Note: outside the dungeon healing is also negative reinforcement (it removes the risk), but it is cheap and always available. Inside, the same healing depends on MP and items that run out.')}</p></section>` : ''}

      <section class="lab-sec lab-dois">
        ${img('assets/media/field/naula-b4f-atlas.webp', T('Mapa do Atlas do quarto subsolo da Naula Cave', 'Atlas map of the Naula Cave fourth basement'), T('Naula Cave, 4º subsolo, no Atlas do detonado: muitos corredores entre o grupo e a saída.', 'Naula Cave, 4th basement, in the walkthrough Atlas: many corridors between the party and the exit.'))}
        <div class="lab-card"><h4 class="lab-h4">${T('Os números do mapa', 'The map’s numbers')}</h4>
          <div class="lab-kpis lab-kpis-sm lab-dg-kpis">${kpi(num(hosp.length), T('cidades com hospital', 'towns with a hospital'), hosp.map(l => l.nome).join(', '))}${kpi(num(S.met.dungeons || dgs.length), T('dungeons no Atlas', 'dungeons in the Atlas'))}</div>
          <p class="lab-p">${T('Dentro de uma dungeon não há hospital nem loja. A saída mais rápida é a magia Exit ou um item de fuga; o detonado avisa que, no labirinto final, nem Exit funciona. Quanto mais longe a saída, maior a escassez.', 'Inside a dungeon there is no hospital and no shop. The quickest way out is the Exit spell or an escape item; the walkthrough warns that in the final labyrinth not even Exit works. The further the exit, the greater the scarcity.')}</p>
          <p class="lab-jn-acoes"><a class="lab-bt sm" href="${lk('espaco')}">${T('Ver as dungeons como redes de casas', 'See dungeons as networks of cells')}</a><a class="lab-bt sm" href="${lk('processos', null, {p: 'rn'})}">${T('Fuga e esquiva nos processos', 'Escape and avoidance in processes')}</a><a class="lab-bt sm" href="${lk('sistemas')}">${T('Grind nos sistemas', 'Grinding in systems')}</a></p></div>
      </section>

      <section class="lab-sec"><h3 class="lab-h3">${T('Como saber se é verdade', 'How we would know it is true')}</h3>
        <ol class="lab-dg-teste">
          <li>${T('Registrar partidas reais, anotando para cada encontro: dentro ou fora da dungeon, HP e MP do grupo, distância até a saída ou a cidade, e se o jogador lutou ou fugiu.', 'Record real play, noting for each encounter: inside or outside the dungeon, party HP and MP, distance to the exit or town, and whether the player fought or ran.')}</li>
          <li>${T('Comparar a taxa de fuga nos dois contextos, com HP parecido. Se a hipótese vale, fugir deve ser mais comum dentro e crescer conforme o recurso baixa e a saída se afasta.', 'Compare the escape rate in both contexts, at similar HP. If the hypothesis holds, running should be more common inside and grow as resources drop and the exit gets further away.')}</li>
          <li>${T('Contar as sessões de grind: onde acontecem, quanto duram e se param quando o HP baixa (cura) ou quando chega o nível-alvo.', 'Count grinding sessions: where they happen, how long they last and whether they stop when HP drops (healing) or when the target level is reached.')}</li>
        </ol>
        <p class="lab-mini">${T('A ficha de observação de campo da estação Sistemas já traz os campos para isso. Até esta versão, nenhuma partida foi registrada.', 'The field observation sheet in the Systems station already has the fields for this. As of this version, no play session has been recorded.')}</p>
        ${sobre({n: `${fora.length + dentro.length} ${T('passos do detonado', 'walkthrough steps')} · ${grind1.length} ${T('linhas do mapeamento do capítulo 1', 'chapter 1 mapping rows')}`, fonte: ['assets/data/psg1.json (walk, mapaCtg, places)', 'modulos/arc06/Protocolo_reforco_negativo_v06.md', 'modulos/arc08/Protocolo_esquemas_v08.md'], limite: T('Hipótese interpretativa sobre o arranjo programado. Os passos foram selecionados por palavras do texto; a lista não é uma contagem de todas as fugas possíveis. O simulador usa valores inventados. Nenhuma função foi demonstrada.', 'An interpretive hypothesis about the programmed arrangement. Steps were selected by words in the text; the list is not a count of every possible escape. The simulator uses made-up values. No function has been demonstrated.')})}</section>
    </div>`;
    dgPintaSim(el);
    el.oninput = ev => { const k = ev.target.dataset.dg; if(!k) return; DG[k] = Number(ev.target.value); const b = $(`[data-dgv="${k}"]`, el); if(b) b.textContent = DG[k]; dgPintaSim(el); };
  }
};


/* ======================================================= PROCESSOS BÁSICOS */
function conceito(n){ return S.cont.find(c => String(c.title || '').startsWith(n + '.')); }
function blocoConceito(n){
  const c = conceito(n); if(!c) return '';
  return `<div class="lab-conc"><p>${glosaHTML(linkaIDs(c.text))}</p><p class="lab-mini">${estatuto('hip')} ${glosaHTML(esc(c.limit))}</p>${c.sources && c.sources.length ? `<p class="lab-mini">${fontes(c.sources)}</p>` : ''}</div>`;
}
function empilhadas(rows, cols, chKey, {pct: emPct, nKey} = {}){   // barras por capítulo; capítulos sem dado aparecem como ausentes
  const w = 900, h = 240, m = {l: 40, b: 26, t: 8}, n = rows.length, bw = (w - m.l) / Math.max(1, n);
  const tot = r => cols.reduce((s2, c) => s2 + (nv(r[c.k]) || 0), 0), max = Math.max(1, ...rows.map(r => emPct ? 1 : tot(r)));
  return `<svg class="lab-svg" viewBox="0 0 ${w} ${h + m.b + m.t}" role="img">${rows.map((r, i) => { let y = h + m.t; const x = m.l + i * bw + bw * .15, ww = bw * .7, base = emPct ? (nv(r[nKey]) || 0) : max;
    const seg = cols.map(c => { const v = nv(r[c.k]); if(!v) return ''; const hh = (emPct ? v / (base || 1) : v / max) * h; y -= hh; return `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="${c.cor}"><title>${capTag(Number(r[chKey]))} · ${esc(c.nome || c.k)}: ${v}</title></rect>`; }).join('');
    return `${seg}<text x="${x + ww / 2}" y="${h + m.t + 16}" text-anchor="middle" class="lab-svg-eixo">${pz(r[chKey])}</text>`; }).join('')}<line x1="${m.l}" x2="${w}" y1="${h + m.t}" y2="${h + m.t}" class="lab-svg-base"/></svg>${legenda(cols.map(c => ({cor: c.cor, nome: esc(c.nome || c.k)})))}`;
}
const figura = (path, alt) => `<figure class="lab-figp"><a href="${S.base + path}" target="_blank" rel="noopener"><img src="${S.base + path}" alt="${esc(alt)}" loading="lazy"></a><figcaption>${estatuto('fig')} ${fontes([path])}</figcaption></figure>`;
const PROC = [
  ['tripla', {pt: 'Tríplice contingência', en: 'Three-term contingency'}, 2],
  ['antecedentes', {pt: 'Antecedentes', en: 'Antecedents'}, 3],
  ['respostas', {pt: 'Classes de respostas', en: 'Response classes'}, 4],
  ['rpos', {pt: 'Reforçamento positivo', en: 'Positive reinforcement'}, 5],
  ['rn', {pt: 'Reforçamento negativo', en: 'Negative reinforcement'}, 6],
  ['pe', {pt: 'Punição, extinção, bloqueio', en: 'Punishment, extinction, blocking'}, 7],
  ['esquemas', {pt: 'Esquemas', en: 'Schedules'}, 8],
  ['verbal', {pt: 'Comportamento verbal', en: 'Verbal behaviour'}, 9],
  ['encadeamento', {pt: 'Encadeamento', en: 'Chaining'}, 10]
];
const PR = {p: 'tripla'};
// rótulos dos grupos de produto (grupo_rotulo da v0.5, em linguagem simples)
const PRODN = {MOEDA: {pt: 'dinheiro de baú', en: 'chest money'}, BAU_ITEM: {pt: 'item de baú', en: 'chest item'}, INF: {pt: 'informação ou oferta', en: 'information or offer'}, ITEM: {pt: 'recurso fora de baú', en: 'resource outside chests'}, EST: {pt: 'mudança no estado do jogo', en: 'change in game state'}, VIS: {pt: 'mudança de imagem ou som', en: 'change in image or sound'}, ACESSO: {pt: 'acesso ou passagem', en: 'access or passage'}, COMB: {pt: 'resultado final de combate', en: 'final combat result'}, BUSCA: {pt: 'oportunidade de busca', en: 'search opportunity'}, REG: {pt: 'registro de conclusão', en: 'completion record'}};
async function corpoProcesso(p){
  const conta = (arr, f) => arr.reduce((m, e) => { const k = f(e); m[k] = (m[k] || 0) + 1; return m; }, {});
  if(p === 'tripla'){
    // leitura integral quando o release traz a base completa; senão, o que já foi lido (nunca supõe cobertura)
    const af = await arcFonte(), lidos = S.eps.filter(e => e.arc), ref = lidos.filter(e => e.layer === 'ref' && e.active), pend = S.eps.length - lidos.length;
    const res = conta(ref, e => e.arc.resolution), dep = conta(ref, e => e.arc.dependency);
    const caps = [...new Set(S.eps.map(e => e.chapter))].sort((a, b) => a - b);
    const linhas = caps.map(c => { const r = {cap: c, n: 0}; ref.filter(e => e.chapter === c).forEach(e => { r.n++; r[e.arc.resolution] = (r[e.arc.resolution] || 0) + 1; }); return r; });
    const COR_RES = {S: '#7FB8E6', D: '#F3C94A', U: '#9AA0A6', A: '#C792EA', H: '#E58F65', T: '#6FCF97'};
    const cols = Object.keys(VOC.res).filter(k => linhas.some(r => r[k])).map(k => ({k, nome: `${vocTxt('res', k)} (${k})`, cor: COR_RES[k]}));
    const figs = af.arquivos.filter(x => /\/(Partitura|Trilha)_(integral|C01)_v\d+\.svg$/.test(x)).sort((a, b) => /Partitura/.test(a) ? -1 : 1);
    const legFig = x => /Partitura/.test(x) ? T('Partitura: cada linha é um código de antes (A), ação (R) ou depois (C); cada coluna, uma posição da rota principal. Linhas verticais marcam os capítulos. Posição não é tempo.', 'Score: each row is a before (A), action (R) or after (C) code; each column, a main-route position. Vertical lines mark chapters. Position is not time.')
      : /integral/.test(x) ? T('Trilha acumulada: quantos episódios já tiveram cada tipo de ação ou de mudança até cada posição. Contagens, não taxas.', 'Cumulative track: how many episodes have had each kind of action or change up to each position. Counts, not rates.')
      : T('Capítulo 1 lido em antes, ação e depois', 'Chapter 1 read as before, action and after');
    const p12a = await temModulo('p12a'), fr = await (p12a ? tab('p12a', 'Registro_fronteiras_v28') : tab('arc11', 'Fronteiras_C01')).catch(() => []);
    const frCap = c => fr.filter(r => { const m = String(r.chave_original || r.id || r.ecp || '').match(/C(\d{2})/); return m ? Number(m[1]) === c : c === 1 && !p12a; });
    const frHTML = p12a ? caps.filter(c => frCap(c).length).map(c => c > S.cap ? `<p class="lab-mini">${capTag(c)} · ${frCap(c).length} ${T('propostas de fronteira', 'boundary proposals')} · <span class="lab-spo">${T('oculto (spoiler)', 'hidden (spoiler)')}</span></p>` : `<details class="lab-sobre"><summary>${capTag(c)} · ${frCap(c).length} ${T('propostas de fronteira', 'boundary proposals')}</summary>${tabela(frCap(c), [{k: 'versao', t: T('rodada', 'round')}, {k: 'chave_original', t: T('episódio', 'episode'), f: r => linkaIDs(r.chave_original)}, {k: 'texto_original', t: T('proposta e decisão (texto original)', 'proposal and decision (original text)')}])}</details>`).join('') : tabela(fr, colsDe(fr));
    const situacao = pend ? `${num(pend)} ${T('registros ainda pendentes', 'records still pending')}` : T('todos os registros já têm leitura individual; a validação independente continua pendente', 'every record now has an individual reading; independent validation is still pending');
    return `<p class="lab-p">${T('Revisão em vigor neste release', 'Review in force in this release')}: <b>${esc(af.versao)}</b> · ${situacao}.</p>
      <div class="lab-kpis lab-kpis-sm">${kpi(num(lidos.length), T('registros lidos em antes, ação e depois', 'records read as before, action and after'), `${T('de', 'of')} ${num(S.eps.length)}`)}${kpi(num(ref.length), T('na rota principal', 'on the main route'))}${Object.entries(res).sort((a, b) => b[1] - a[1]).map(([k, v]) => kpi(num(v), `${T('ação', 'action')}: ${vocTxt('res', k)} (${k})`)).join('')}</div>
      <p class="lab-mini">${T('A mudança depende da ação? Na rota principal', 'Does the change depend on the action? On the main route')}: ${Object.entries(dep).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${vocTxt('dep', k)} (${k}) <b>${v}</b>`).join(' · ')}. ${T('“Sequência composta” junta várias ações num episódio; “ação individualizada” não é contagem de comandos. Se essas consequências reforçam ou punem: nenhuma foi demonstrada.', '“Composite sequence” groups several actions in one episode; “individualised action” is not a count of commands. Whether these consequences reinforce or punish: none was demonstrated.')}</p>
      <h4 class="lab-h4">${T('Que tipo de ação, capítulo a capítulo (proporção na rota principal)', 'What kind of action, chapter by chapter (share of the main route)')}</h4>
      ${empilhadas(linhas, cols, 'cap', {pct: true, nKey: 'n'})}
      <p class="lab-mini">${T('Capítulos sem barra não têm episódio na rota principal (o 11 é um deles); isso é decisão editorial, não ausência de jogo.', 'Chapters without a bar have no main-route episode (chapter 11 is one); this is an editorial decision, not absence of play.')}</p>
      ${figs.map(x => figura(x, legFig(x)) + `<p class="lab-mini">${legFig(x)}</p>`).join('')}
      <h4 class="lab-h4">${T('Onde um episódio termina e o outro começa', 'Where one episode ends and the next begins')}</h4>
      <p class="lab-mini">${p12a ? T('Propostas de ajuste de fronteira registradas nas rodadas de leitura, reunidas pela auditoria de granularidade (P12a). Nenhuma alterou a ordem nem criou episódios.', 'Boundary adjustment proposals recorded across the reading rounds, gathered by the granularity audit (P12a). None changed the order or created episodes.') : T('Ajustes no capítulo 1.', 'Adjustments in chapter 1.')}</p>${frHTML}
      ${sobre({n: `${num(lidos.length)} ${T('registros', 'records')}`, fonte: [af.protocolo, ...af.arquivos.filter(x => /ARC_integral_v\d+\.tsv$/.test(x)), ...(p12a ? ['modulos/p12a/Registro_fronteiras_v28.tsv', 'modulos/p12a/Protocolo_P12a_v28.md'] : [])], limite: T('Recodificação individual documental; validação independente pendente. Antes, ação e depois não equivalem a sucessão temporal: eventos automáticos e temporais ficam separados. Ausência de código não é ausência observada de resposta.', 'Individual documentary recoding; independent validation pending. Before, action and after are not temporal succession: automatic and timed events are kept apart. Absence of a code is not an observed absence of response.')})}`;
  }
  if(p === 'antecedentes'){
    const [ct, tr] = await Promise.all([tab('arc03', 'Contrastes_ARC_v03'), tab('arc03', 'Trilha_antecedentes_piloto_v03')]);
    return `<div class="lab-alerta"><b>${T('Correção importante (revisão 0.11)', 'Important correction (review 0.11)')}</b> ${T('C01-020 e C01-029 acontecem em portões diferentes (Parolit e Camineet). Por isso não formam um teste controlado de controle discriminativo.', 'C01-020 and C01-029 happen at different gates (Parolit and Camineet). So they do not make a controlled test of discriminative control.')} ${ecp('C01-020')} ${ecp('C01-029')}</div>
      <h4 class="lab-h4">${T('Pares de situações para comparar', 'Pairs of situations to compare')}</h4><p class="lab-mini">${T('Para saber se algo funciona como sinal (estímulo discriminativo, SD), é preciso comparar a mesma ação com e sem esse sinal. Cada linha junta dois episódios que poderiam servir a essa comparação.', 'To know whether something works as a signal (discriminative stimulus, SD), you have to compare the same action with and without it. Each row pairs two episodes that could serve that comparison.')} ${sig('SD', 'ⓘ')}</p>${tabela(ct, [{k: 'contraste_id', t: T('par', 'pair')}, {k: 'caso'}, {k: 'ecp_A1', t: T('episódio 1', 'episode 1')}, {k: 'A1', t: T('situação 1', 'situation 1'), f: r => `<span style="color:${COR.A}">${esc(r.A1)}</span>`}, {k: 'ecp_A2', t: T('episódio 2', 'episode 2')}, {k: 'A2', t: T('situação 2', 'situation 2'), f: r => `<span style="color:${COR.A}">${esc(r.A2)}</span>`}, {k: 'funcao_SD_Sdelta', t: T('papel de sinal (SD/SΔ)', 'signal role (SD/SΔ)')}, {k: 'estatuto'}])}
      <h4 class="lab-h4">${T('Que tipo de situação antecede as ações, por capítulo (piloto)', 'What kind of situation precedes actions, by chapter (pilot)')}</h4>${empilhadas(tr, ['LOC', 'IF', 'INV', 'Q', 'VER', 'EST', 'TEM'].map((k, i) => ({k, cor: PAL[i], nome: vocTxt('A', k) + ' (' + k + ')'})), 'capitulo')}
      <p class="lab-mini">${T('Piloto parcial', 'Partial pilot')}: ${tr.map(r => `${capTag(Number(r.capitulo))} ${r.N_piloto}/${r.N_ref}`).join(' · ')}. ${T('Não somar pilotos como amostra integral.', 'Do not add pilots up as a complete sample.')}</p>
      ${sobre({fonte: ['modulos/arc03/Contrastes_ARC_v03.tsv', 'modulos/arc03/Protocolo_antecedentes_v03.md'], limite: T('Há três coisas diferentes: o que o programa registra por dentro, o que o jogador consegue ver ou ouvir, e o que de fato controla o comportamento. Nenhum sinal foi demonstrado como SD ou SΔ.', 'There are three different things: what the program records internally, what the player can see or hear, and what actually controls behaviour. No signal was shown to be an SD or SΔ.')})}`;
  }
  if(p === 'respostas'){
    const [cor, tr] = await Promise.all([tab('arc04', 'Correspondencia_P17_R'), tab('arc04', 'Trilha_respostas_piloto_v04')]);
    const ks = ['DIA', 'MOV', 'BAU', 'TRO', 'MAG', 'SAL', 'ITE', 'OPC', 'DES', 'EXA', 'ENT', 'CNS', 'CON', 'VEI', 'COM', 'EQP', 'VER', 'REP'].filter(k => tr.some(r => nv(r[k])));
    return `<div class="lab-alerta"><b>${T('Correção importante (revisão 0.4)', 'Important correction (review 0.4)')}</b> ${T('Abrir um baú monetário e abrir um baú não monetário não são necessariamente respostas distintas: podem ser a mesma modalidade de ação, com produtos diferentes em C.', 'Opening a money chest and opening a non-money chest are not necessarily different responses: they may be the same action modality with different products in C.')}</div>
      <h4 class="lab-h4">${T('Tipos de ação do jogador, por capítulo (piloto)', 'Kinds of player action, by chapter (pilot)')}</h4>${empilhadas(tr, ks.map((k, i) => ({k, cor: PAL[i % PAL.length], nome: vocTxt('R', k) + ' (' + k + ')'})), 'capitulo')}
      <p class="lab-mini">${T('Piloto parcial', 'Partial pilot')}: ${tr.map(r => `${capTag(Number(r.capitulo))} ${r.N_piloto}/${r.N_ref}`).join(' · ')}</p>
      <h4 class="lab-h4">${T('Como as classes da árvore de oportunidades correspondem aos tipos de ação', 'How opportunity-tree classes map onto kinds of action')} ${sig('P17', 'ⓘ')}</h4>${tabela(cor, colsDe(cor))}
      ${sobre({fonte: ['modulos/arc04/Protocolo_respostas_v04.md', 'modulos/arc04/Trilha_respostas_piloto_v04.tsv'], limite: T('Derrotar um chefe é produto terminal de respostas de combate, não resposta discreta. Deslocamentos previstos não são comandos emitidos.', 'Defeating a boss is the terminal product of combat responses, not a discrete response. Predicted moves are not issued commands.')})}`;
  }
  if(p === 'rpos'){
    const [tr, ct] = await Promise.all([tab('arc05', 'Trilha_produtos_R_v05'), tab('arc05', 'Contrastes_sem_R_v05')]);
    const ks = ['MOEDA', 'BAU_ITEM', 'INF', 'ITEM', 'EST', 'VIS', 'ACESSO', 'COMB', 'BUSCA', 'REG'];
    const totR = tr.reduce((s2, r) => s2 + (nv(r.R_historico) || 0), 0);
    return `<div class="lab-kpis lab-kpis-sm">${kpi(num(totR), T('episódios marcados como “produz algo” na primeira codificação', 'episodes marked “produces something” in the first coding'), T('não é número de reforços', 'not a number of reinforcers'))}${kpi(num(S.ref.length), T('episódios na rota principal', 'episodes on the main route'))}</div>
      <h4 class="lab-h4">${T('O que os episódios produzem, por capítulo', 'What episodes produce, by chapter')}</h4>${empilhadas(tr, ks.map((k, i) => ({k, cor: PAL[i], nome: PRODN[k] ? C.L(PRODN[k]) : k})), 'capitulo')}
      ${figura('modulos/arc05/Composicao_R_v05.svg', T('Composição do que os episódios produzem', 'Composition of what episodes produce'))}
      <h4 class="lab-h4">${T('Não exemplos: episódios em que nada é produzido', 'Non-examples: episodes where nothing is produced')}</h4>${tabela(ct, [{k: 'id'}, {k: 'grupo_rotulo', t: T('grupo', 'group')}, {k: 'A', f: r => `<span style="color:${COR.A}">${esc(r.A)}</span>`}, {k: 'R', f: r => `<span style="color:${COR.R}">${esc(r.R)}</span>`}, {k: 'C', f: r => `<span style="color:${COR.C}">${esc(r.C)}</span>`}, {k: 'hipotese', t: T('hipótese', 'hypothesis')}, {k: 'limite'}], {lim: 30})}
      ${sobre({fonte: ['modulos/arc05/Protocolo_reforco_positivo_v05.md', 'modulos/arc05/Trilha_produtos_R_v05.tsv'], limite: T('Produzir estímulo não basta para demonstrar reforçamento. A compra do Roadpass produz item e débito; preço não é punição. A função de estímulos audiovisuais é questão empírica.', 'Producing a stimulus is not enough to demonstrate reinforcement. Buying the Roadpass produces an item and a debit; a price is not punishment. The function of audiovisual stimuli is an empirical question.')})}`;
  }
  if(p === 'rn'){
    const [ct, tr] = await Promise.all([tab('arc06', 'Contrastes_ARC_v06'), tab('arc06', 'Trilha_capitulos_RN_v06')]);
    const ks = Object.keys(tr[0] || {}).filter(k => !['capitulo', 'N', 'adjudicados', 'V_historico'].includes(k) && tr.some(r => nv(r[k])));
    return `<h4 class="lab-h4">${T('Situações candidatas a fuga ou esquiva, por capítulo', 'Situations that may involve escape or avoidance, by chapter')}</h4><p class="lab-mini">${T('Fuga: a ação termina algo ruim que já está acontecendo. Esquiva: a ação impede ou adia algo ruim.', 'Escape: the action ends something bad already happening. Avoidance: the action prevents or postpones something bad.')}</p>${empilhadas(tr, ks.map((k, i) => ({k, cor: PAL[i % PAL.length], nome: k.toLowerCase().replace(/_/g, ' ')})), 'capitulo')}
      ${figura('modulos/arc06/Composicao_V_v06.svg', T('Composição dos episódios de proteção (código V)', 'Composition of protection episodes (V code)'))}
      <h4 class="lab-h4">${T('Contrastes', 'Contrasts')}</h4>${tabela(ct, colsDe(ct))}
      ${sobre({fonte: ['modulos/arc06/Protocolo_reforco_negativo_v06.md', 'modulos/arc06/Auditoria_RN_v06.tsv'], limite: T('Fuga termina ou reduz um evento em curso; esquiva previne ou adia. Desarmar um baú modifica as consequências da abertura; recuperar HP é aumento de atributo virtual, não necessariamente fuga. A Soothing Flute reduz requisitos de deslocamento, sem provar reforçamento negativo.', 'Escape ends or reduces an ongoing event; avoidance prevents or postpones it. Disarming a chest modifies the consequences of opening; restoring HP is an increase in a virtual attribute, not necessarily escape. The Soothing Flute reduces travel requirements without proving negative reinforcement.')})}`;
  }
  if(p === 'pe'){
    const [cob, ct] = await Promise.all([tab('arc07', 'Cobertura_camadas_v07'), tab('arc07', 'Contrastes_PE_v07')]);
    return `<div class="lab-alerta"><b>${T('Função, não aparência', 'Function, not appearance')}</b> ${T('Punição exige redução do responder; extinção exige história de reforçamento e suspensão da contingência que mantinha a classe. Baú esgotado, loja fechada ou bloqueio não bastam. A referência bem-sucedida sub-representa falhas.', 'Punishment requires a reduction in responding; extinction requires a reinforcement history and the suspension of the contingency that maintained the class. An emptied chest, a closed shop or a block are not enough. The successful reference under-represents failures.')}</div>
      ${figura('modulos/arc07/Camadas_PE_v07.svg', T('Camadas de punição, extinção e bloqueio', 'Punishment, extinction and blocking layers'))}
      <h4 class="lab-h4">${T('Cobertura por camada', 'Coverage by layer')}</h4>${tabela(cob, colsDe(cob))}
      <h4 class="lab-h4">${T('Contrastes', 'Contrasts')}</h4>${tabela(ct, colsDe(ct))}
      ${sobre({fonte: ['modulos/arc07/Protocolo_PE_v07.md', 'modulos/arc07/Auditoria_PE_v07.tsv'], limite: T('C06-012: andar e perder pontos de vida (HP) acontecem juntos. Gastar mesetas ou pontos de magia (MP) não é punição por si só. O tipo “suspensão” (E) não aparece na rota principal; só em dois caminhos alternativos.', 'C06-012: walking and losing hit points (HP) happen together. Spending meseta or magic points (MP) is not punishment in itself. The “suspension” type (E) does not appear on the main route; only on two alternative paths.')})}`;
  }
  const ir = {esquemas: ['sistemas', T('Abrir Sistemas que se repetem e simuladores', 'Open Repeating systems and simulators')], verbal: ['verbal', T('Abrir Controle verbal', 'Open Verbal control')], encadeamento: ['molar', T('Abrir Dependências de longo alcance', 'Open Long-range dependencies')]}[p];
  return `<p><a class="lab-bt pri" href="${lk(ir[0])}">${ir[1]} →</a></p>`;
}
V.processos = {
  async render(el, arg, q){
    if(q.get('p') && PROC.some(x => x[0] === q.get('p'))) PR.p = q.get('p');
    const at = PROC.find(x => x[0] === PR.p);
    el.innerHTML = `<div class="in">${cab(T('Processos básicos', 'Basic processes'), T('Uma aula curta sobre os conceitos que a análise usa, cada um ilustrado com episódios do jogo: o que conta como exemplo, o que não conta e o que ainda não se pode afirmar. Cada aba traz o texto do conceito, os dados do estudo piloto correspondente e seus limites.', 'A short lesson on the concepts the analysis uses, each illustrated with episodes from the game: what counts as an example, what does not, and what cannot yet be claimed. Each tab brings the concept text, the matching pilot data and its limits.'), T('ESTAÇÃO 08 · PROCESSOS', 'STATION 08 · PROCESSES'), [['👀', T('O que você vê', 'What you see'), T('Uma aba por processo. Comece pela tríplice contingência: as outras se apoiam nela.', 'One tab per process. Start with the three-term contingency: the others build on it.')], ['🖱️', T('Experimente', 'Try'), T('Clique nos códigos de episódio (como C01-020) para ver o caso no jogo.', 'Click episode codes (like C01-020) to see the case in the game.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('Os gráficos vêm de estudos piloto com parte dos capítulos. Não some pilotos como se fossem a campanha inteira.', 'The charts come from pilot studies covering some chapters. Do not add pilots up as if they were the whole campaign.')]])}
      <div class="lab-pills" role="tablist">${PROC.map(([id, nome]) => `<button type="button" role="tab" class="lab-pill" aria-selected="${id === PR.p}" data-pr="${id}">${C.L(nome)}</button>`).join('')}</div>
      <section class="lab-sec lab-proc" role="tabpanel"><h3 class="lab-h3">${C.L(at[1])}</h3>${blocoConceito(at[2])}<div id="lab-pr-corpo"><p class="lab-carrega-mini">${T('Carregando…', 'Loading…')}</p></div></section></div>`;
    $('#lab-pr-corpo', el).innerHTML = await corpoProcesso(PR.p);
    el.onclick = ev => { const b = ev.target.closest('[data-pr]'); if(!b) return; PR.p = b.dataset.pr; trocaURL('processos', null, {p: PR.p}); V.processos.render(el, null, new URLSearchParams('p=' + PR.p)); };
  }
};

/* ======================================================= SISTEMAS RECORRENTES (+ simuladores) */
let SIMS = {esq: 'FR', n: 10, p: .1, t: 20, taxa: 1, N: 300, semente: 1};
function rng(s){ return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
function simula(){   // simulação didática: nada aqui é dado do PSG1
  const r = rng(SIMS.semente * 7919 + 13), pts = [[0, 0]], marcas = []; let resp = 0, t = 0, desde = 0, req = null, ult = 0;
  const vrReq = () => 1 + Math.floor(r() * (2 * SIMS.n - 1));
  if(SIMS.esq === 'VR') req = vrReq();
  for(let i = 0; i < SIMS.N; i++){
    resp++; desde++; t += 1 / SIMS.taxa;
    let ok = false;
    if(SIMS.esq === 'FR') ok = desde >= SIMS.n;
    if(SIMS.esq === 'VR'){ ok = desde >= req; }
    if(SIMS.esq === 'RR') ok = r() < SIMS.p;
    if(SIMS.esq === 'FI') ok = t - ult >= SIMS.t;
    if(ok){ marcas.push([SIMS.esq === 'FI' ? t : resp, resp, desde]); desde = 0; ult = t; if(SIMS.esq === 'VR') req = vrReq(); }
    pts.push([SIMS.esq === 'FI' ? t : resp, resp]);
  }
  return {pts, marcas, tFim: t};
}
function registroSVG(s){
  const w = 900, h = 240, xMax = SIMS.esq === 'FI' ? s.tFim : SIMS.N, X = x => 40 + x / xMax * (w - 50), Y = y => h - 10 - y / SIMS.N * (h - 20);
  // registrador cumulativo com reinício da pena a cada 1/4 do eixo, como nos registros clássicos
  return `<svg class="lab-svg lab-registro" viewBox="0 0 ${w} ${h}" role="img" aria-label="${T('Registro cumulativo simulado', 'Simulated cumulative record')}"><rect x="40" y="10" width="${w - 50}" height="${h - 20}" fill="#F7F1E1" opacity=".06"/><path d="${s.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join('')}" fill="none" stroke="#F7B8FF" stroke-width="1.8"/>${s.marcas.map(([x, y]) => `<line x1="${X(x)}" x2="${X(x) + 5}" y1="${Y(y)}" y2="${Y(y) + 7}" stroke="#FFF0A8" stroke-width="1.6"/>`).join('')}<text x="${w - 10}" y="${h - 2}" text-anchor="end" class="lab-svg-eixo">${SIMS.esq === 'FI' ? T('tempo simulado (s)', 'simulated time (s)') : T('respostas simuladas', 'simulated responses')}</text><text x="36" y="18" text-anchor="end" class="lab-svg-eixo">${SIMS.N}</text></svg>`;
}
function geomSVG(){
  const p = SIMS.p, n = 30, w = 900, h = 150, vals = Array.from({length: n}, (_, i) => Math.pow(1 - p, i) * p), max = Math.max(...vals);
  return `<svg class="lab-svg" viewBox="0 0 ${w} ${h + 20}" role="img" aria-label="P(N=n)">${vals.map((v, i) => `<rect x="${40 + i * (w - 50) / n}" y="${h - v / max * (h - 10)}" width="${(w - 50) / n - 3}" height="${v / max * (h - 10)}" fill="#F7B8FF" opacity=".75"><title>P(N=${i + 1}) = ${num(v, 4)}</title></rect><text x="${40 + (i + .5) * (w - 50) / n}" y="${h + 14}" text-anchor="middle" class="lab-svg-cap">${i + 1}</text>`).join('')}</svg>`;
}
function painelSim(el){
  const s = simula(), m = s.marcas.length;
  $('#lab-sim-out', el).innerHTML = `${registroSVG(s)}<p class="lab-mini">${T('Consequências simuladas', 'Simulated consequences')}: <b>${m}</b> · ${T('respostas por consequência (média simulada)', 'responses per consequence (simulated mean)')}: <b>${m ? num(SIMS.N / m, 1) : '—'}</b>. ${T('Marcas diagonais = entrega simulada.', 'Diagonal ticks = simulated delivery.')}</p>${SIMS.esq === 'RR' ? `<h4 class="lab-h4">P(N = n) = (1 − p)<sup>n−1</sup>p</h4>${geomSVG()}` : ''}${SIMS.esq === 'VR' ? `<p class="lab-mini">${T('Requisitos sorteados uniformemente entre 1 e', 'Requirements drawn uniformly between 1 and')} ${2 * SIMS.n - 1} (${T('média', 'mean')} ${SIMS.n}). ${T('Distribuição inventada para o exemplo.', 'Distribution made up for the example.')}</p>` : ''}`;
}
V.sistemas = {
  async render(el){
    const [mat, cob, vin, tr, ficha] = await Promise.all([tab('arc08', 'Matriz_sistemas_v08'), tab('arc08', 'Cobertura_sistemas_v08'), tab('arc08', 'Vinculos_sistemas_v08'), tab('arc08', 'Trilha_capitulos_v08'), carrega('api/catalog.json').then(c => c.find(x => /Ficha_observacao_v08\.tsv$/.test(x.path)))]);
    const grupos = [...new Set(vin.map(v => v.grupo))];
    el.innerHTML = `<div class="in">${cab(T('Sistemas que se repetem', 'Repeating systems'), T('Algumas regras valem o jogo todo: batalhas que surgem ao acaso enquanto você anda, subir de nível, armadilhas em baús e alçapões (neutralizadas pela magia Trap, de Myau), lutar de novo e de novo para ficar mais forte (o “grind”), voltar depois de perder. Aqui estão as hipóteses sobre como essas regras funcionam como esquemas de reforçamento e as medidas que seriam necessárias para testá-las.', 'Some rules hold for the whole game: battles that pop up at random while you walk, levelling up, traps in chests and trapdoors (neutralised by Myau’s Trap spell), fighting again and again to get stronger (“grinding”), coming back after losing. Here are the hypotheses about how these rules work as reinforcement schedules and the measures that would be needed to test them.'), T('ESTAÇÃO 09 · SISTEMAS', 'STATION 09 · SYSTEMS'), [['👀', T('O que você vê', 'What you see'), T('Na aba de dados, cada sistema lido em antes, ação e depois, com o que se suspeita e o que falta medir. Na aba de simuladores, brinquedos que mostram como cada esquema de reforçamento se comporta.', 'In the data tab, each system read as before, action and after, with what is suspected and what remains to be measured. In the simulator tab, toys that show how each reinforcement schedule behaves.')], ['🖱️', T('Experimente', 'Try'), T('Nos simuladores, troque o esquema e mexa nos controles para ver o registro cumulativo mudar de forma.', 'In the simulators, change the schedule and move the controls to watch the cumulative record change shape.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('Os simuladores usam números inventados. Ninguém mediu ainda como os encontros do jogo se distribuem.', 'The simulators use made-up numbers. Nobody has yet measured how the game’s encounters are distributed.')]])}
      ${blocoConceito(8)}
      <div class="lab-pills" role="tablist"><button type="button" class="lab-pill" role="tab" aria-selected="true" data-si="dados">${T('Dados documentais', 'Documentary data')}</button><button type="button" class="lab-pill lab-pill-sim" role="tab" aria-selected="false" data-si="sim">${T('Simuladores', 'Simulators')} · ${estatuto('sim')}</button></div>
      <div data-sip="dados">
        <div class="lab-sist">${mat.map(m => `<details class="lab-card lab-sis"><summary><b>${esc(m.sistema)}</b> · ${esc(m.nome)}</summary><div class="lab-tripla lab-tripla-sm"><div class="lab-termo lab-termo-A"><span class="lab-termo-l">A</span><p class="lab-termo-nome">${T('antes', 'before')}</p><p class="lab-termo-t">${esc(m.A)}</p></div><span class="lab-seta">→</span><div class="lab-termo lab-termo-R"><span class="lab-termo-l">R</span><p class="lab-termo-nome">${T('ação', 'action')}</p><p class="lab-termo-t">${esc(m.R)}</p></div><span class="lab-seta">→</span><div class="lab-termo lab-termo-C"><span class="lab-termo-l">C</span><p class="lab-termo-nome">${T('depois', 'after')}</p><p class="lab-termo-t">${esc(m.C)}</p></div></div><dl class="lab-dl"><dt>${T('episódios de exemplo', 'example episodes')}</dt><dd>${linkaIDs(m.ancoras)}</dd><dt>${T('hipótese', 'hypothesis')}</dt><dd>${estatuto('hip')} ${glosaHTML(esc(m.hipotese))}</dd><dt>${T('medidas necessárias', 'measures needed')}</dt><dd>${glosaHTML(esc(m.medidas))}</dd><dt>${T('contraste', 'contrast')}</dt><dd>${esc(m.contraste)}</dd><dt>${T('parâmetros', 'parameters')}</dt><dd>${esc(m.parametros)}</dd></dl></details>`).join('')}</div>
        <section class="lab-sec lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Episódios de exemplo de cada sistema, por capítulo', 'Example episodes for each system, by chapter')}</h3>${empilhadas(tr, Object.keys(tr[0] || {}).filter(k => !['chapter', 'n_ECP'].includes(k)).map((k, i) => ({k, cor: PAL[i], nome: k.toLowerCase().replace(/_/g, ' ')})), 'chapter')}</div>
          <div class="lab-card"><h3 class="lab-h4">${T('Quantos registros em cada camada', 'How many records in each layer')}</h3>${tabela(cob, colsDe(cob))}<p class="lab-mini">${T('ref = rota principal; opt = opcional; branch = caminho alternativo. O grind não foi contado batalha por batalha: os registros apontam onde ele é provável, a maioria fora da rota principal.', 'ref = main route; opt = optional; branch = alternative path. Grinding was not counted battle by battle: the records point to where it is likely, mostly outside the main route.')}</p></div></section>
        <section class="lab-sec"><h3 class="lab-h3">${T('Episódios ligados a cada sistema', 'Episodes linked to each system')} ${botoesExporta('sist')}</h3><label class="lab-campo"><span>${T('Grupo', 'Group')}</span><select data-si="grupo"><option value="">${T('todos', 'all')}</option>${grupos.map(g => `<option>${esc(g)}</option>`).join('')}</select></label><div id="lab-si-tab"></div></section>
        <section class="lab-sec"><div class="lab-card lab-ficha"><h3 class="lab-h4">${T('Ficha de observação de campo', 'Field observation sheet')}</h3><p>${T('Instrumento pronto para registrar sessões reais: tempo, comandos, elegibilidade, censura, XP antes e depois. Até este release, <b>nenhuma observação foi registrada</b>: a ficha tem', 'An instrument ready to record real sessions: time, commands, eligibility, censoring, XP before and after. As of this release, <b>no observation has been recorded</b>: the sheet has')} ${ficha ? ficha.rows : 0} ${T('linhas.', 'rows.')}</p>${ficha ? `<p class="lab-mini">${ficha.fields.map(f => `<code>${esc(f)}</code>`).join(' ')}</p><p><a class="lab-bt sm" href="${S.base + ficha.path}" download>${T('Baixar a ficha (TSV)', 'Download the sheet (TSV)')}</a></p>` : ''}</div></section>
        ${sobre({fonte: ['modulos/arc08/Matriz_sistemas_v08.tsv', 'modulos/arc08/Vinculos_sistemas_v08.tsv', 'modulos/arc08/Protocolo_esquemas_v08.md'], limite: T('Não foram medidos: tempo, comandos, frequência, experiência ganha por batalha nem a chance de encontro. Um encontro ao acaso não é automaticamente um esquema de razão variável (VR); baús com valores diferentes também não.', 'Not measured: time, commands, frequency, experience gained per battle, or the chance of an encounter. A random encounter is not automatically a variable-ratio (VR) schedule; neither are chests with different amounts.')})}
      </div>
      <div data-sip="sim" hidden>
        <div class="lab-faixa-sim">${estatuto('sim')} ${T('Tudo nesta aba é simulado com números inventados. Não são dados do Phantasy Star Generation 1 e não descrevem os encontros do jogo, que não foram testados como esquemas.', 'Everything in this tab is simulated with made-up numbers. These are not Phantasy Star Generation 1 data and do not describe the game’s encounters, which were not tested as schedules.')}</div>
        <div class="lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Registrador cumulativo', 'Cumulative recorder')}</h3><p class="lab-mini">${T('A linha sobe um degrau a cada resposta; cada marca é uma consequência. Linha íngreme = responder rápido; trechos planos = pausas. Esquema de razão: a consequência depende de quantas respostas; de intervalo: de quanto tempo passou.', 'The line steps up with every response; each tick is a consequence. Steep line = fast responding; flat stretches = pauses. Ratio schedule: the consequence depends on how many responses; interval: on how much time has passed.')} ${sig('esquemas', 'ⓘ')}</p>
          <div class="lab-rede-barra"><label class="lab-campo"><span>${T('Esquema', 'Schedule')}</span><select data-sim="esq">${[['FR', T('Razão fixa (FR): sempre a cada n respostas', 'Fixed ratio (FR): always every n responses')], ['VR', T('Razão variável (VR): em média a cada n', 'Variable ratio (VR): every n on average')], ['RR', T('Razão aleatória (RR): cada resposta tem chance p', 'Random ratio (RR): each response has chance p')], ['FI', T('Intervalo fixo (FI): a 1ª resposta após t segundos', 'Fixed interval (FI): the 1st response after t seconds')]].map(([v, t]) => `<option value="${v}"${v === SIMS.esq ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
            <label class="lab-campo" data-simp="n"><span>${T('n = respostas por consequência', 'n = responses per consequence')} · <b>${SIMS.n}</b></span><input type="range" min="1" max="50" value="${SIMS.n}" data-sim="n"></label>
            <label class="lab-campo" data-simp="p" hidden><span>${T('p = chance de cada resposta', 'p = chance per response')} · <b>${SIMS.p}</b></span><input type="range" min="0.01" max="0.5" step="0.01" value="${SIMS.p}" data-sim="p"></label>
            <label class="lab-campo" data-simp="t" hidden><span>${T('intervalo (s)', 'interval (s)')} · <b>${SIMS.t}</b></span><input type="range" min="5" max="120" value="${SIMS.t}" data-sim="t"></label>
            <label class="lab-campo" data-simp="taxa" hidden><span>${T('respostas/s', 'responses/s')} · <b>${SIMS.taxa}</b></span><input type="range" min="0.2" max="4" step="0.1" value="${SIMS.taxa}" data-sim="taxa"></label>
            <button type="button" class="lab-bt sm" data-sim="semente">${T('Novo sorteio', 'New draw')}</button></div>
          <div id="lab-sim-out"></div>
          <p class="lab-mini">${T('O que conta como resposta e como consequência é decidido pelo modelo, não pelo jogo. No intervalo fixo, só a primeira resposta depois do intervalo produz a consequência.', 'What counts as a response and as a consequence is set by the model, not the game. In the fixed interval, only the first response after the interval produces the consequence.')}</p></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Quantas batalhas até o próximo nível', 'How many battles to the next level')}</h3><p class="lab-mini">${T('XP = pontos de experiência. Batalhas necessárias = teto((limiar − XP atual) ÷ ganho por batalha), nunca abaixo de zero. Os números são de exemplo.', 'Battles needed = ceil((threshold − current XP) ÷ gain per battle), never below zero. The numbers are examples.')}</p>
          <div class="lab-xp"><label class="lab-campo"><span>${T('XP atual', 'current XP')}</span><input type="number" min="0" value="120" data-xp="a"></label><label class="lab-campo"><span>${T('limiar do nível', 'level threshold')}</span><input type="number" min="0" value="500" data-xp="l"></label><label class="lab-campo"><span>${T('ganho por batalha', 'gain per battle')}</span><input type="number" min="1" value="45" data-xp="g"></label></div>
          <p class="lab-xp-res" id="lab-xp-res" aria-live="polite"></p>
          <p class="lab-mini">${T('Precisar de um número diferente de batalhas a cada nível não faz disso uma razão variável (VR): o que conta é a experiência acumulada, e o ganho varia com os inimigos e o grupo.', 'Needing a different number of battles for each level does not make it a variable ratio (VR): what counts is accumulated experience, and the gain varies with enemies and party.')}</p></div></div>
      </div></div>`;
    const tabS = g => { const r = vin.filter(v => !g || v.grupo === g); $('#lab-si-tab', el).innerHTML = tabela(r, [{k: 'id'}, {k: 'grupo'}, {k: 'camada'}, {k: 'contexto', f: x => oculta(S.byId.get(x.id), x.contexto)}, {k: 'resposta', f: x => oculta(S.byId.get(x.id), x.resposta)}, {k: 'esquema'}, {k: 'limite'}], {lim: 80}); EXP.sist = f => exporta(r, `bgre_sistemas_${S.relId}`, f, g ? 'grupo ' + g : 'todos'); };
    tabS('');
    const vis = () => { $$('[data-simp]', el).forEach(x => { const k = x.dataset.simp; x.hidden = !((k === 'n' && ['FR', 'VR'].includes(SIMS.esq)) || (k === 'p' && SIMS.esq === 'RR') || ((k === 't' || k === 'taxa') && SIMS.esq === 'FI')); }); };
    const xp = () => { const a = Number($('[data-xp="a"]', el).value), l = Number($('[data-xp="l"]', el).value), g = Math.max(1, Number($('[data-xp="g"]', el).value)); $('#lab-xp-res', el).innerHTML = `${estatuto('sim')} <b>${Math.max(0, Math.ceil((l - a) / g))}</b> ${T('batalhas hipotéticas', 'hypothetical battles')}`; };
    vis(); painelSim(el); xp();
    el.onclick = ev => { const b = ev.target.closest('[data-si],[data-sim="semente"]'); if(!b) return;
      if(b.dataset.sim === 'semente'){ SIMS.semente++; painelSim(el); return; }
      if(b.dataset.si === 'dados' || b.dataset.si === 'sim'){ $$('[data-si]', el).forEach(x => { if(x.classList.contains('lab-pill')) x.setAttribute('aria-selected', String(x === b)); }); $$('[data-sip]', el).forEach(p => { p.hidden = p.dataset.sip !== b.dataset.si; }); } };
    el.oninput = ev => { const t = ev.target; if(t.dataset.sim && t.dataset.sim !== 'esq'){ SIMS[t.dataset.sim] = Number(t.value); const b = t.closest('label').querySelector('b'); if(b) b.textContent = t.value; painelSim(el); } if(t.dataset.xp) xp(); };
    el.onchange = ev => { const t = ev.target; if(t.dataset.sim === 'esq'){ SIMS.esq = t.value; vis(); painelSim(el); } if(t.dataset.si === 'grupo') tabS(t.value); };
  }
};


/* ======================================================= BANCADA DE EXPERIMENTOS DIDÁTICOS */
const BC = {sim: 'roadpass', passe: false, pote: false, tocha: false, armado: true, trapAntes: false, instr: 'correta', comps: new Set(['MOV', 'BAU'])};
const SIMS_B = [
  ['roadpass', {pt: 'Roadpass e portão', en: 'Roadpass and gate'}],
  ['and', {pt: 'Pot × Torch (condição E)', en: 'Pot × Torch (AND condition)'}],
  ['trap', {pt: 'Trap', en: 'Trap'}],
  ['verbal', {pt: 'Instrução verbal', en: 'Verbal instruction'}],
  ['p17', {pt: 'Componentes e combinações', en: 'Components and combinations'}]
];
const saida = (doc, txt, extra) => `<div class="lab-bc-out ${doc ? 'doc' : 'sim'}">${doc ? estatuto('doc') : estatuto('sim')}<p>${txt}</p>${extra ? `<p class="lab-mini">${extra}</p>` : ''}</div>`;
const tog = (k, on, rot) => `<button type="button" class="lab-tog" aria-pressed="${on}" data-bc="${k}"><span class="lab-tog-t" aria-hidden="true"></span>${rot}</button>`;
function corpoBancada(){
  if(BC.sim === 'roadpass') return `<p class="lab-p">${T('Um portão hipotético, sempre o mesmo. Mude só o antecedente (ter ou não o passe) e veja o consequente programado no modelo. Isso ensina a lógica do contraste; não é prova do que acontece no jogo.', 'One hypothetical gate, always the same. Change only the antecedent (having the pass or not) and see the consequent programmed in the model. This teaches the logic of contrast; it does not prove what happens in the game.')}</p>
    <div class="lab-bc-trio"><div class="lab-termo lab-termo-A"><span class="lab-termo-l">A</span>${tog('passe', BC.passe, T('Roadpass no inventário', 'Roadpass in the inventory'))}<p class="lab-mini">${T('mesmo portão, mesmo guarda', 'same gate, same guard')}</p></div><span class="lab-seta">→</span><div class="lab-termo lab-termo-R"><span class="lab-termo-l">R</span><p class="lab-termo-t">${T('Tentar atravessar o portão', 'Try to pass through the gate')}</p></div><span class="lab-seta">→</span><div class="lab-termo lab-termo-C"><span class="lab-termo-l">C</span><p class="lab-termo-t">${BC.passe ? T('Acesso ao outro lado', 'Access to the other side') : T('Acesso negado + mensagem do guarda', 'Access denied + guard message')}</p></div></div>
    ${saida(false, BC.passe ? T('No modelo, com o passe a resposta produz acesso.', 'In the model, with the pass the response produces access.') : T('No modelo, sem o passe a mesma resposta não produz acesso.', 'In the model, without the pass the same response does not produce access.'), T('Para falar em controle discriminativo seria preciso mostrar que o responder muda conforme a condição, com o resto constante.', 'To speak of discriminative control one would need to show responding changing with the condition, everything else held constant.'))}
    <div class="lab-alerta"><b>${T('No corpus', 'In the corpus')}</b> ${ecp('C01-020', true)} ${T('e', 'and')} ${ecp('C01-029', true)} ${T('ocorrem em portões diferentes (Parolit e Camineet). Por isso, juntos, não formam um teste controlado. Correção feita na revisão 0.11.', 'happen at different gates (Parolit and Camineet). So together they do not make a controlled test. v0.11 correction.')}</div>`;
  if(BC.sim === 'and'){
    const ambos = BC.pote && BC.tocha;
    return `<p class="lab-p">${T('Quatro combinações possíveis de dois recursos. Só uma delas está documentada no corpus; as outras três ficam marcadas como hipótese, sem inventar resultado.', 'Four possible combinations of two resources. Only one is documented in the corpus; the other three are marked as hypotheses, with no invented outcome.')}</p>
    <div class="lab-rede-barra">${tog('pote', BC.pote, 'Laconian Pot')}${tog('tocha', BC.tocha, 'Eclipse Torch')}</div>
    <div class="lab-bc-grade">${[[1, 1], [1, 0], [0, 1], [0, 0]].map(([p, t]) => `<div class="lab-bc-cel${(p === +BC.pote && t === +BC.tocha) ? ' at' : ''}${p && t ? ' doc' : ''}"><b>${p ? 'Pot' : '—'} · ${t ? 'Torch' : '—'}</b><span>${p && t ? T('documentado: fruto obtido', 'documented: fruit obtained') : T('não documentado · hipótese', 'not documented · hypothesis')}</span></div>`).join('')}</div>
    ${ambos ? saida(true, `${T('Interagir com a árvore portando os dois recursos: fruto obtido e armazenado.', 'Interacting with the tree carrying both resources: fruit obtained and stored.')} ${ecp('C10-105')}`, T('Condição documentada; necessidade não manipulada. Operador “E candidato”.', 'Documented condition; necessity not manipulated. Operator “candidate AND”.')) : saida(false, T('Esta combinação não aparece no corpus. O laboratório não preenche o resultado: seria preciso observar a árvore nessas condições.', 'This combination does not appear in the corpus. The lab does not fill in the outcome: one would have to observe the tree under these conditions.'))}
    <p class="lab-mini">${T('Origem do pote', 'Origin of the pot')}: ${ecp('C01-003')} → ${ecp('C06-037')}. ${T('Origem da tocha', 'Origin of the torch')}: ${ecp('C10-092')}. <a href="${lk('arvore')}">${T('Ver a árvore de oportunidades', 'See the opportunity tree')}</a> · <a href="${lk('molar', null, {foco: 'C10-105'})}">${T('Ver o arco N', 'See the N arc')}</a></p>`;
  }
  if(BC.sim === 'trap'){
    const r = BC.armado ? (BC.trapAntes ? T('A armadilha é neutralizada antes da abertura; o conteúdo é obtido sem o efeito da armadilha.', 'The trap is neutralised before opening; the content is obtained without the trap effect.') : T('A abertura dispara a armadilha junto com o conteúdo.', 'Opening triggers the trap along with the content.')) : T('Sem armadilha: Trap antes não muda o resultado da abertura.', 'No trap: Trap beforehand does not change the opening outcome.');
    return `<p class="lab-p">${T('Trap pode funcionar como resposta precorrente que muda as consequências de abrir um baú, e a seleção de Trap é candidata a esquiva. Altere o estado do baú e a ação anterior.', 'Trap may work as a precurrent response that changes the consequences of opening a chest, and selecting Trap is a candidate for avoidance. Change the chest state and the prior action.')}</p>
    <div class="lab-rede-barra">${tog('armado', BC.armado, T('Baú armado', 'Trapped chest'))}${tog('trapAntes', BC.trapAntes, T('Usar Trap antes de abrir', 'Use Trap before opening'))}</div>
    ${saida(false, r, T('Modelo didático. O corpus documenta a opção de desarme e casos com magia; nenhum foi testado por manipulação.', 'Teaching model. The corpus documents the disarm option and spell cases; none was tested by manipulation.'))}
    <div class="lab-dois"><div class="lab-alerta"><b>${T('Armadilha de baú e magia contra quedas', 'Chest trap and a spell against falls')}</b> ${T('No 2º subsolo de Iala, duas etapas passam por cima de alçapões e só são possíveis com Trap ativada antes de pisar na casa J1. São caminhos que dependem de uma condição, não caminhos sempre abertos.', 'On Iala’s 2nd basement, two steps cross trapdoors and are only possible with Trap cast before stepping on cell J1. They are paths that depend on a condition, not always-open paths.')} <a href="${lk('espaco', 'iala')}">${T('Ver no grafo', 'See in the graph')}</a></div>
      <div class="lab-alerta"><b>${T('Mesma operação, outro resultado', 'Same operation, another outcome')}</b> ${T('No alçapão final, o ramo alternativo registra Trap sem efeito: a mesma operação pode deixar de dar acesso.', 'At the final trapdoor, the alternative branch records Trap with no effect: the same operation may stop granting access.')} ${ecp('C13-027')} ${ecp('C13-028')}</div></div>`;
  }
  if(BC.sim === 'verbal'){
    const portas = ['A', 'B', 'C'], certa = 'B', diz = BC.instr === 'correta' ? 'B' : BC.instr === 'divergente' ? 'C' : null;
    const escolha = diz || '?';
    return `<p class="lab-p">${T('Três portas; só a B se abre (sempre a mesma no modelo). Um NPC hipotético dá uma instrução. Um ouvinte hipotético que sempre segue a instrução escolhe a porta indicada. Varie só a instrução.', 'Three doors; only B opens (always the same in the model). A hypothetical NPC gives an instruction. A hypothetical listener who always follows the instruction picks the indicated door. Vary only the instruction.')}</p>
    <div class="lab-rede-barra">${[['correta', T('instrução correta', 'correct instruction')], ['divergente', T('instrução divergente', 'misleading instruction')], ['ausente', T('sem instrução', 'no instruction')]].map(([v, t]) => `<button type="button" class="lab-pill" aria-selected="${BC.instr === v}" data-bc-instr="${v}">${t}</button>`).join('')}</div>
    <div class="lab-portas">${portas.map(p => `<div class="lab-porta${p === escolha ? ' esc' : ''}${p === certa ? ' certa' : ''}"><b>${p}</b><span>${p === certa ? T('abre', 'opens') : T('fechada', 'locked')}</span></div>`).join('')}</div>
    ${saida(false, diz ? `${T('O ouvinte segue “vá à porta', 'The listener follows “go to door')} ${diz}” → ${diz === certa ? T('acesso', 'access') : T('sem acesso', 'no access')}.` : T('Sem instrução, o ouvinte do modelo não tem por onde escolher; o resultado depende de outro controle (exploração, história).', 'With no instruction, the model listener has nothing to go on; the outcome depends on other control (exploration, history).'), T('Simulação: não é resultado. Conteúdo verbal não equivale a controle por regras; isso exige mostrar o responder mudando com a instrução.', 'Simulation: not a result. Verbal content is not rule-governed control; that requires showing responding change with the instruction.'))}`;
  }
  const C17 = [['MOV', T('deslocar-se em grade', 'move on the grid')], ['BAU', T('abrir baú', 'open a chest')], ['MAG', T('usar magia', 'cast a spell')], ['ITE', T('usar item', 'use an item')], ['DIA', T('dialogar', 'talk')], ['TRO', T('comprar/trocar', 'buy/exchange')]];
  const sel = C17.filter(([k]) => BC.comps.has(k)), n = sel.length, comb = n >= 2 ? (2 ** n - n - 1) : 0;
  return `<p class="lab-p">${T('Escolha componentes de repertório. O número de combinações possíveis cresce depressa, mas possibilidade não é aprendizagem: clicar aqui não ensina nada a ninguém.', 'Pick repertoire components. The number of possible combinations grows fast, but possibility is not learning: clicking here teaches nobody anything.')}</p>
    <div class="lab-rede-barra">${C17.map(([k, t]) => `<button type="button" class="lab-tog" aria-pressed="${BC.comps.has(k)}" data-bc-comp="${k}"><span class="lab-tog-t" aria-hidden="true"></span>${k} · ${t}</button>`).join('')}</div>
    ${saida(false, `${n} ${T('componentes', 'components')} → <b>${comb}</b> ${T('combinações possíveis de 2 ou mais', 'possible combinations of 2 or more')}`, T('Contagem combinatória do modelo; não é dado do jogo.', 'Combinatorial count of the model; not PSG1 data.'))}
    <dl class="lab-dl lab-glos">${[['exposição', T('contato com uma situação ou contingência', 'contact with a situation or contingency')], ['desempenho', T('o responder numa ocasião, sem dizer de onde veio', 'responding on one occasion, without saying where it came from')], ['aquisição', T('mudança no repertório demonstrada ao longo de ocasiões', 'a repertoire change shown across occasions')], ['manutenção', T('permanência do responder depois da aquisição', 'responding persisting after acquisition')], ['transferência', T('responder em situação nova por semelhança com a anterior', 'responding in a new situation by similarity to the earlier one')], ['recombinação', T('nova combinação de componentes aprendidos separadamente, sem instrução da sequência', 'a new combination of separately learned components, without the sequence being instructed')], ['learning set', T('melhora na aprendizagem ao longo de problemas novos (Harlow, 1949), não simples transferência', 'improvement in learning across new problems (Harlow, 1949), not mere transfer')]].map(([k, d]) => `<dt>${k}</dt><dd>${d}</dd>`).join('')}</dl>
    <p class="lab-mini">${T('Para falar em criatividade seria preciso demonstrar os componentes separadamente, a ausência de solução anterior e a combinação nova sem instrução.', 'To speak of creativity one would need to show the components separately, the absence of an earlier solution and the new combination without instruction.')} <a href="${lk('arvore')}">${T('Árvore P17', 'P17 tree')} →</a></p>`;
}
V.bancada = {
  async render(el, arg, q){
    if(q.get('sim') && SIMS_B.some(x => x[0] === q.get('sim'))) BC.sim = q.get('sim');
    const desenha = () => {
      el.innerHTML = `<div class="in">${cab(T('Bancada de experimentos', 'Experiment workbench'), T('Pequenos experimentos de mentira para treinar o raciocínio de antes, ação e depois. Você muda uma coisa (ter ou não um passe, usar ou não a magia Trap) e vê o que o modelo diz que acontece. Quando existe um caso real documentado no jogo, ele aparece marcado, com o código do episódio.', 'Small make-believe experiments to practise before-action-after reasoning. You change one thing (having a pass or not, casting the Trap spell or not) and see what the model says happens. When a real case is documented in the game, it is marked with the episode code.'), T('ESTAÇÃO 10 · BANCADA', 'STATION 10 · WORKBENCH'), [['👀', T('O que você vê', 'What you see'), T('Um experimento por aba. Cada um tem chaves para ligar e desligar e uma caixa com o resultado do modelo.', 'One experiment per tab. Each has switches to toggle and a box with the model’s result.')], ['🖱️', T('Experimente', 'Try'), T('Mude uma chave de cada vez. É assim que um experimento isola o efeito de uma variável.', 'Change one switch at a time. That is how an experiment isolates the effect of a variable.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('O modelo foi escrito para ensinar. Só o que vem marcado como dado documental descreve o jogo.', 'The model was written for teaching. Only what is marked as documentary data describes the game.')]])}
        <div class="lab-faixa-sim">${estatuto('sim')} ${T('Simulação didática. Nada nesta estação é observação do jogo, exceto onde aparece “dado documental”.', 'Teaching simulation. Nothing in this station is an observation of the game, except where “documentary data” appears.')}</div>
        <div class="lab-pills" role="tablist">${SIMS_B.map(([id, nome]) => `<button type="button" role="tab" class="lab-pill" aria-selected="${id === BC.sim}" data-bc-sim="${id}">${C.L(nome)}</button>`).join('')}</div>
        <section class="lab-sec lab-bc" role="tabpanel">${corpoBancada()}</section></div>`;
    };
    desenha();
    el.onclick = ev => {
      const t = ev.target.closest('[data-bc],[data-bc-sim],[data-bc-instr],[data-bc-comp]'); if(!t) return;
      if(t.dataset.bcSim){ BC.sim = t.dataset.bcSim; trocaURL('bancada', null, {sim: BC.sim}); }
      if(t.dataset.bc) BC[t.dataset.bc] = !BC[t.dataset.bc];
      if(t.dataset.bcInstr) BC.instr = t.dataset.bcInstr;
      if(t.dataset.bcComp){ const k = t.dataset.bcComp; BC.comps.has(k) ? BC.comps.delete(k) : BC.comps.add(k); }
      desenha();
    };
  }
};


/* ======================================================= ÁRVORE P17 */
const AR = {classe: null, pontes: true};
function arvoreSVG(cl, pontes){
  const ramos = [...new Set(cl.map(c => c.ramo))], w = 1000, h = 640, bx = w / 2, by = h - 30;
  const cor = r => PAL[ramos.indexOf(r) % PAL.length];
  const pos = new Map(); let s = `<svg class="lab-svg lab-arv" viewBox="0 0 ${w} ${h}" role="img" aria-label="${T('Árvore de oportunidades: sete ramos e suas classes de ação', 'Opportunity tree: seven branches and their action classes')}">`;
  s += `<path d="M${bx - 14},${by + 26} C${bx - 10},${by - 60} ${bx - 6},${by - 120} ${bx},${by - 150} C${bx + 6},${by - 120} ${bx + 10},${by - 60} ${bx + 14},${by + 26} Z" fill="#3A2A18"/>`;
  ramos.forEach((r, i) => {
    const ang = Math.PI * (0.15 + 0.7 * i / Math.max(1, ramos.length - 1)), aC = ang * .7 + Math.PI / 2 * .3, L1 = 190, L2 = 420;
    const x0 = bx, y0 = by - 150, x1 = bx - Math.cos(aC) * L1, y1 = y0 - Math.sin(aC) * L1, x2 = bx - Math.cos(ang) * L2, y2 = y0 - Math.sin(ang) * L2 * .95;
    const lx = Math.max(110, Math.min(w - 110, x2));
    s += `<path d="M${x0},${y0} Q${x1},${y1} ${x2},${y2}" stroke="${cor(r)}" stroke-width="7" fill="none" opacity=".55" stroke-linecap="round"/><text x="${lx}" y="${y2 - 16}" text-anchor="middle" class="lab-arv-ramo" fill="${cor(r)}">${esc(r)}</text>`;
    const cs = cl.filter(c => c.ramo === r).sort((a, b) => (nv(a.primeira_posicao) || 9e9) - (nv(b.primeira_posicao) || 9e9));
    cs.forEach((c, j) => {
      const t = .3 + .7 * (j + 1) / (cs.length + .3), qx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2, qy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
      const off = (j % 2 ? 1 : -1) * 24, nx = qx + Math.sin(ang) * off, ny = qy + Math.cos(ang) * off * .4;
      pos.set(c.classe, [nx, ny]);
      const n = nv(c.n_ecp) || 0, rr = 5 + Math.sqrt(n) * 1.6, vazio = !n;
      s += `<g class="lab-folha${AR.classe === c.classe ? ' sel' : ''}" data-ar="${esc(c.classe)}" tabindex="0" role="button" aria-label="${esc(c.classe)} ${esc(c.rotulo)}: ${n} ECP"><line x1="${qx}" y1="${qy}" x2="${nx}" y2="${ny}" stroke="${cor(r)}" stroke-width="2" opacity=".6"/><circle cx="${nx}" cy="${ny}" r="${rr}" fill="${vazio ? 'none' : cor(r)}" stroke="${cor(r)}" stroke-width="2" ${vazio ? 'stroke-dasharray="3 2"' : ''} opacity="${vazio ? .7 : .9}"/><text x="${nx}" y="${ny + 3.5}" text-anchor="middle" class="lab-arv-id">${esc(c.classe)}</text><title>${esc(c.classe)} · ${esc(c.rotulo)} · ${n} ECP${vazio ? ' · ' + esc(c.estado) : ''}</title></g>`;
    });
  });
  if(AR.pontes){ const pares = new Map(); pontes.forEach(p => p.classes_origem.split(';').forEach(a => p.classes_destino.split(';').forEach(b => { if(a && b && a !== b && pos.has(a) && pos.has(b)){ const k = a + '>' + b; pares.set(k, (pares.get(k) || {n: 0, cls: p.classe_p14})); pares.get(k).n++; } })));
    let arcs = ''; for(const [k, v] of pares){ const [a, b] = k.split('>'), [x1, y1] = pos.get(a), [x2, y2] = pos.get(b); const dest = !AR.classe || a === AR.classe || b === AR.classe; arcs += `<path d="M${x1},${y1} Q${(x1 + x2) / 2},${Math.min(y1, y2) - 60} ${x2},${y2}" stroke="${KIND[v.cls] ? KIND[v.cls].cor : '#C9D6E0'}" stroke-width="${Math.min(4, .8 + v.n * .5)}" fill="none" opacity="${dest ? .55 : .06}" ${v.cls === 'F' ? 'stroke-dasharray="5 4"' : ''}><title>${a} → ${b} · ${v.cls} · ${v.n}</title></path>`; }
    s = s.replace('<path d="M' + (bx - 14), arcs + '<path d="M' + (bx - 14)); }
  return s + '</svg>';
}
V.arvore = {
  async render(el, arg, q){
    if(q.get('classe')) AR.classe = q.get('classe');
    const [cl, mat, dev, pontes, vin, res] = await Promise.all([tab('p17v02', 'Classes_v02'), tab('p17v02', 'Matriz_capitulos_v02'), tab('p17v02', 'Desenvolvimento_v02'), tab('p17v02', 'Pontes_entre_ramos_v02'), tab('p17v02', 'Vinculos_v02'), resumo('p17v02', 'Resumo_v02.json').catch(() => ({}))]);
    const ramos = [...new Set(cl.map(c => c.ramo))];
    el.innerHTML = `<div class="in">${cab(T('Árvore de oportunidades', 'Opportunity tree'), T('A árvore de comportamentos (Neves Filho et al., 2019) descreve como o repertório de uma pessoa cresce: comportamentos novos brotam de outros e às vezes se recombinam. Aqui a mesma imagem organiza o que o jogo oferece para fazer (explorar, lutar, comprar, conversar…) em ramos e classes, e marca onde cada classe aparece pela primeira vez na rota. No projeto este módulo se chama P17.', 'The behaviour tree (Neves Filho et al., 2019) describes how a person’s repertoire grows: new behaviours sprout from others and sometimes recombine. Here the same image organises what the game offers to do (explore, fight, shop, talk…) into branches and classes, and marks where each class first appears on the route. In the project this module is called P17.'), T('ESTAÇÃO 11 · ÁRVORE', 'STATION 11 · TREE'), [['👀', T('O que você vê', 'What you see'), T('Cada galho é um ramo de ações; cada folha, uma classe. Linhas entre galhos são pontes: episódios em que uma classe depende de outra.', 'Each bough is a branch of actions; each leaf, a class. Lines between boughs are bridges: episodes where one class depends on another.')], ['🖱️', T('Experimente', 'Try'), T('Clique numa folha para ver a definição da classe e os episódios em que ela aparece.', 'Click a leaf to see the class definition and the episodes where it appears.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('Não é a árvore de nenhum jogador. Aparecer pela primeira vez na rota é uma oportunidade, não um comportamento aprendido.', 'It is not any player’s tree. Appearing for the first time on the route is an opportunity, not a learned behaviour.')]])}
      <div class="lab-kpis lab-kpis-sm">${kpi(num(ramos.length), T('ramos', 'branches'))}${kpi(num(cl.length), T('classes definidas', 'defined classes'), `${num(cl.filter(c => nv(c.n_ecp)).length)} ${T('na rota principal', 'on the main route')}`)}${kpi(num(vin.length), T('ligações entre episódio e classe', 'links between episode and class'))}${kpi(num(res.classificados), T('episódios classificados', 'classified episodes'), `${num(res.excluidos_ator)} ${T('excluídos', 'excluded')} · ${num(res.pendentes)} ${T('pendentes', 'pending')}`)}${kpi(num(pontes.length), T('pontes entre ramos', 'bridges between branches'), T('ligações selecionadas da rede', 'selected network links'), 'lab-kpi-hip')}</div>
      <div class="lab-alerta"><b>${T('Revisão em curso', 'Under revision')}</b> ${T('Esta versão da árvore separa “abrir baú com dinheiro” e “abrir baú com item”. Uma revisão posterior mostrou que pode ser a mesma ação, só com resultados diferentes. A classificação ainda será ajustada.', 'This version of the tree separates “open a chest with money” and “open a chest with an item”. A later review showed it may be the same action with different results. The classification will still be adjusted.')}</div>
      <div class="lab-rede-barra"><label class="lab-kind"><input type="checkbox" data-ar="pontes"${AR.pontes ? ' checked' : ''}> ${T('Mostrar pontes entre ramos (linha cheia = necessidade, tracejada = facilitação)', 'Show bridges between branches (solid = necessity, dashed = facilitation)')}</label></div>
      <div class="lab-arvw"><div id="lab-arv"></div><aside class="lab-card lab-arv-det" id="lab-arv-det" aria-live="polite"></aside></div>
      ${sobre({n: `${cl.length} ${T('classes', 'classes')} · ${vin.length} ${T('vínculos', 'links')}`, fonte: ['modulos/p17v02/Classes_v02.tsv', 'modulos/p17v02/Vinculos_v02.tsv', 'modulos/p17v02/Pontes_entre_ramos_v02.tsv', 'modulos/p17v02/Protocolo_P17_v02.md'], limite: T('Classificação proposta, não desenvolvimento observado de alguém. As pontes são ligações escolhidas da rede de episódios, não recombinações comprovadas. A ideia de “genes comportamentais” é uma metáfora de trabalho.', 'A proposed classification, not anyone’s observed development. Bridges are links chosen from the episode network, not proven recombinations. The idea of “behavioural genes” is a working metaphor.')})}
      <section class="lab-sec lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Quando cada classe aparece pela primeira vez', 'When each class first appears')}</h3><div id="lab-arv-curva"></div><p class="lab-mini">${T('Quantas classes já apareceram ao menos uma vez até cada episódio da rota. Não é curva de aprendizagem.', 'How many classes have appeared at least once by each episode on the route. Not a learning curve.')}</p></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Novas classes por capítulo', 'New classes by chapter')}</h3>${tabela(dev, [{k: 'capitulo', t: T('cap.', 'ch.')}, {k: 'ecps', t: T('episódios', 'episodes')}, {k: 'classificados', t: T('já classificados', 'classified')}, {k: 'classes_presentes', t: T('presentes', 'present')}, {k: 'novas_classes', t: T('nº de novas', 'no. new')}, {k: 'classes_acumuladas', t: T('acumuladas', 'cumulative')}, {k: 'ids_novos', t: T('quais (código da classe)', 'which (class code)')}])}</div></section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Em que capítulos cada classe aparece', 'Which chapters each class appears in')}</h3><div id="lab-arv-mat"></div>${sobre({fonte: 'modulos/p17v02/Matriz_capitulos_v02.tsv', limite: T('Número de episódios da rota principal com a classe em cada capítulo. O capítulo 11 não tem episódios na rota principal.', 'Number of main-route episodes with the class in each chapter. Chapter 11 has no main-route episodes.')})}</section>
      </div>`;
    const det = () => {
      const c = AR.classe && cl.find(x => x.classe === AR.classe), box = $('#lab-arv-det', el);
      if(!c){ box.innerHTML = `<p class="lab-mini">${T('Clique numa folha para ver a regra da classe, o primeiro e o último episódio e todas as oportunidades vinculadas.', 'Click a leaf to see the class rule, first and last episode and every linked opportunity.')}</p>${legenda(ramos.map((r, i) => ({cor: PAL[i], nome: esc(r)})))}`; return; }
      const vs = vin.filter(v => v.classe === c.classe), m = mat.find(x => x.classe === c.classe) || {};
      box.innerHTML = `<p class="lab-kicker">${esc(c.ramo)}</p><h4 class="lab-h4">${esc(c.classe)} · ${esc(c.rotulo)}</h4><dl class="lab-dl"><dt>${T('regra', 'rule')}</dt><dd>${esc(c.regra)}</dd><dt>${T('exclusão/limite', 'exclusion/limit')}</dt><dd>${esc(c.exclusao_limite)}</dd><dt>${T('episódios', 'episodes')}</dt><dd>${esc(c.n_ecp)} · ${esc(c.n_capitulos)} ${T('capítulos', 'chapters')}</dd><dt>${T('primeiro', 'first')}</dt><dd>${c.primeiro_ecp ? ecp(c.primeiro_ecp) + ` (#${esc(c.primeira_posicao)})` : '—'}</dd><dt>${T('último', 'last')}</dt><dd>${c.ultimo_ecp ? ecp(c.ultimo_ecp) : '—'}</dd><dt>${T('estado', 'state')}</dt><dd>${esc(c.estado)}</dd></dl>
        <div class="lab-capfaixa">${Array.from({length: S.capMax}, (_, i) => { const v = nv(m['C' + pz(i + 1)]) || 0; return `<span title="C${pz(i + 1)}: ${v}" style="--v:${Math.min(1, v / 12)}">${v || ''}</span>`; }).join('')}</div>
        <p class="lab-mini">${T('Oportunidades vinculadas', 'Linked opportunities')} (${vs.length}):</p><div class="lab-arv-lista">${vs.slice(0, 160).map(v => ecp(v.ecp)).join(' ')}${vs.length > 160 ? ' …' : ''}</div>`;
    };
    const desenha = () => { $('#lab-arv', el).innerHTML = arvoreSVG(cl, pontes); det(); };
    desenha();
    // curva de primeiras ocorrências (degraus), calculada a partir de Classes_v02.primeira_posicao
    const prim = cl.map(c => nv(c.primeira_posicao)).filter(x => x != null).sort((a, b) => a - b), N = S.ref.length; let k = 0; const pts = [];
    for(let p = 1; p <= N; p++){ while(k < prim.length && prim[k] <= p) k++; pts.push([p, k]); }
    $('#lab-arv-curva', el).innerHTML = grafLinhas({series: [{nome: T('classes com primeira ocorrência', 'classes with a first occurrence'), cor: '#5FD38A', pts}], xMin: 1, xMax: N, yMax: cl.length, xRot: T('nº do episódio na rota (ordem, não tempo)', 'episode no. on the route (order, not time)'), yRot: T('classes', 'classes'), faixas: faixasCap()});
    const caps = Array.from({length: S.capMax}, (_, i) => 'C' + pz(i + 1)), maxV = Math.max(1, ...mat.flatMap(r => caps.map(c => nv(r[c]) || 0)));
    $('#lab-arv-mat', el).innerHTML = `<div class="lab-tabw"><table class="lab-tab lab-heat"><thead><tr><th>${T('classe', 'class')}</th>${caps.map(c => `<th>${c.slice(1)}</th>`).join('')}</tr></thead><tbody>${mat.map(r => { const c = cl.find(x => x.classe === r.classe) || {}; const cor = PAL[ramos.indexOf(c.ramo) % PAL.length]; return `<tr><td><button type="button" class="lab-link" data-ar="${esc(r.classe)}">${esc(r.classe)}</button> ${esc(r.rotulo)}</td>${caps.map(cp => { const v = nv(r[cp]); return `<td style="background:${v ? `color-mix(in srgb, ${cor} ${Math.round(15 + 70 * v / maxV)}%, #040E1A)` : 'transparent'}">${v || ''}</td>`; }).join('')}</tr>`; }).join('')}</tbody></table></div>`;
    el.onclick = ev => { const g = ev.target.closest('[data-ar]'); if(!g || g.tagName === 'INPUT') return; AR.classe = g.dataset.ar === AR.classe ? null : g.dataset.ar; trocaURL('arvore', null, AR.classe ? {classe: AR.classe} : {}); desenha(); if(g.classList.contains('lab-link')) $('#lab-arv', el).scrollIntoView({block: 'start'}); };
    el.onkeydown = ev => { const g = ev.target.closest && ev.target.closest('g[data-ar]'); if(g && (ev.key === 'Enter' || ev.key === ' ')){ ev.preventDefault(); AR.classe = g.dataset.ar; desenha(); } };
    el.onchange = ev => { if(ev.target.dataset.ar === 'pontes'){ AR.pontes = ev.target.checked; desenha(); } };
  }
};

/* ======================================================= RETROACHIEVEMENTS (camada extrínseca) */
const RA = {grupo: ''};
V.ra = {
  async render(el){
    const [cat, grupos, comp, camada, res, mat] = await Promise.all([tab('bgre30', 'Catalogo_RA_v30'), tab('bgre30', 'Grupos_RA_v30'), tab('bgre30', 'Composicao_RA_v30'), tab('p17v02', 'Camada_RA_P17'), resumo('bgre30', 'Resumo_v30.json').catch(() => ({})), tab('bgre29', 'Matriz_binaria_v29')]);
    const totPts = cat.reduce((s2, r) => s2 + (nv(r.pontos) || 0), 0), gs = [...new Set(cat.map(r => r.grupo))];
    const slug = n => (C.achSlug ? C.achSlug(n) : norm(n).replace(/[^a-z0-9]+/g, '-'));
    el.innerHTML = `<div class="in">${cab(T('Conquistas (RetroAchievements)', 'Achievements (RetroAchievements)'), T('RetroAchievements (RA) é uma plataforma externa que acrescenta conquistas a jogos antigos: “abra todos os baús desta dungeon”, “vença o chefe sem perder ninguém”. São regras extras, de fora do jogo, colocadas por cima das regras do próprio jogo. Por isso ficam numa camada separada, chamada extrínseca.', 'RetroAchievements (RA) is an external platform that adds achievements to old games: “open every chest in this dungeon”, “beat the boss without losing anyone”. They are extra rules, from outside the game, placed on top of the game’s own rules. That is why they sit in a separate layer, called extrinsic.'), T('ESTAÇÃO 12 · CAMADA EXTRÍNSECA', 'STATION 12 · EXTRINSIC LAYER'), [['👀', T('O que você vê', 'What you see'), T('Em cima, os tipos de mudança do jogo ao longo da rota; embaixo, onde cada conquista se encaixa nessa mesma rota.', 'On top, the game’s kinds of change along the route; below, where each achievement fits on that same route.')], ['🖱️', T('Experimente', 'Try'), T('Filtre o catálogo por grupo e clique no nome de uma conquista para abrir o guia dela.', 'Filter the catalogue by group and click an achievement’s name to open its guide.')], ['⚠️', T('Não conclua', 'Do not conclude'), T('Nada aqui mostra o que alguém desbloqueou, e o tamanho da marca é a pontuação da plataforma, não a força de um reforçador.', 'Nothing here shows what anyone unlocked, and the mark size is the platform’s score, not the strength of a reinforcer.')]])}
      <div class="lab-kpis lab-kpis-sm">${kpi(num(cat.length), T('conquistas no catálogo', 'achievements in the catalogue'))}${kpi(num(totPts), T('pontos-base', 'base points'))}${kpi(num(cat.filter(r => r.tipo_vinculo === 'direto referência').length), T('ligadas a um episódio da rota principal', 'tied to a main-route episode'))}${kpi(num(cat.filter(r => !r.posicoes_ref).length), T('sem posição', 'without position'), T('fora da rota principal ou sem episódio ligado', 'off the main route or with no linked episode'))}</div>
      <section class="lab-sec"><h3 class="lab-h3">${T('Dupla partitura: o jogo em cima, as conquistas embaixo', 'Double score: the game on top, achievements below')}</h3><p class="lab-p">${T('Em cima, cada linha é um tipo de mudança no jogo (letras explicadas abaixo do gráfico); embaixo, cada círculo é uma conquista posta no episódio a que se refere. O tamanho é a pontuação da plataforma, não a força de um reforçador. Uma conquista ligada a dois lugares aparece duas vezes, mas é desbloqueada uma vez só.', 'On top, each row is a kind of change in the game (letters explained below the chart); below, each circle is an achievement placed at the episode it refers to. Size is the platform’s score, not a reinforcer’s strength. An achievement tied to two places appears twice but is unlocked only once.')}</p><div id="lab-ra-dupla"></div>${legCod()}
        ${sobre({fonte: ['modulos/bgre30/Catalogo_RA_v30.tsv', 'modulos/bgre29/Matriz_binaria_v29.tsv'], limite: T('Marcadores não são timestamps. Critérios oficiais devem ser reconferidos na plataforma; o catálogo manual e o espelho são fontes candidatas.', 'Markers are not timestamps. Official criteria must be re-checked on the platform; the manual catalogue and mirror are candidate sources.')})}</section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Catálogo', 'Catalogue')} ${botoesExporta('ra')}</h3><label class="lab-campo"><span>${T('Grupo', 'Group')}</span><select data-ra="grupo"><option value="">${T('todos', 'all')}</option>${gs.map(g => `<option${g === RA.grupo ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select></label><div id="lab-ra-tab"></div>
        <p class="lab-mini">${T('O nome leva à página de Conquistas do detonado, com a insígnia e o guia de cada uma.', 'The name leads to the walkthrough’s Achievements page, with each badge and guide.')}</p></section>
      <section class="lab-sec lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Composição por grupo', 'Composition by group')}</h3>${tabela(comp, [{k: 'grupo'}, {k: 'n'}, {k: 'pontos'}, {k: 'referencia', t: T('na rota principal', 'on main route')}, {k: 'fora_ref', t: T('fora dela', 'off it')}, {k: 'sem_ancora', t: T('sem episódio ligado', 'no linked episode')}])}</div>
        <div class="lab-card"><h3 class="lab-h4">${T('Grupos de baús', 'Chest groups')}</h3>${tabela(grupos, [{k: 'grupo'}, {k: 'baus_atlas', t: T('baús no Atlas', 'Atlas chests')}, {k: 'referencia', t: T('na rota principal', 'on main route')}, {k: 'pendentes', t: T('pendentes', 'pending')}, {k: 'inicio', t: T('início', 'start')}, {k: 'fim', t: T('fim', 'end')}])}<p class="lab-mini">${T('Baús catalogados nos grupos, não o denominador oficial do set. Círculo vazio = pendência de cobertura, não fracasso.', 'Chests catalogued in groups, not the set’s official denominator. Empty circle = pending coverage, not failure.')}</p></div></section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Onde as conquistas pedem algo a mais, na árvore de oportunidades', 'Where achievements ask for something extra, on the opportunity tree')}</h3>${tabela(camada, [{k: 'ra'}, {k: 'nome'}, {k: 'criterio', t: T('critério', 'criterion')}, {k: 'repertorio_candidato', t: T('repertório candidato', 'candidate repertoire')}, {k: 'estado'}])}<p class="lab-mini">${estatuto('hip')} ${T('Critério criado pela plataforma; não mede se alguém aprendeu algo.', 'A criterion set by the platform; it does not measure whether anyone learned anything.')}</p></section>
      <p class="lab-mini">${T('Figuras originais do projeto sobre conquistas', 'The project’s original figures on achievements')}: <a href="${lk('galeria', null, {mod: 'bgre30'})}">${T('figuras 7 a 10 na galeria', 'figures 7 to 10 in the gallery')}</a></p></div>`;
    // dupla partitura
    const N = S.ref.length, w = 1000, X = p => 30 + (p - 1) / (N - 1) * (w - 40), mm = new Map(mat.map(r => [Number(r.ord), r]));
    let s = `<svg class="lab-svg" viewBox="0 0 ${w} 250" role="img" aria-label="${T('Dupla partitura: códigos do jogo e conquistas', 'Double score: game codes and achievements')}">`;
    CODS.forEach((k, i) => { s += `<text x="24" y="${14 + i * 12}" text-anchor="end" class="lab-svg-cap">${k}</text>`; for(let p = 1; p <= N; p++){ const r = mm.get(p); if(r && r[k] === '1') s += `<rect x="${X(p)}" y="${6 + i * 12}" width="1.4" height="10" fill="${COD[k].cor}"/>`; } });
    faixasCap().forEach(f => { s += `<rect x="${X(f.a + .5)}" y="118" width="${Math.max(1, X(f.b - .5) - X(f.a + .5))}" height="10" fill="${f.cor.replace(/\.0\d\)/, '.3)')}"/><text x="${(X(f.a + .5) + X(f.b - .5)) / 2}" y="140" text-anchor="middle" class="lab-svg-cap">${f.rot}</text>`; });
    grupos.forEach((g, i) => { const a = nv(g.inicio), b = nv(g.fim); if(a == null) return; s += `<rect x="${X(a)}" y="${226 - (i % 3) * 7}" width="${Math.max(2, X(b) - X(a))}" height="5" fill="#F3C94A" opacity=".5"><title>${esc(g.grupo)} · ${a}–${b}</title></rect>`; });
    cat.forEach(r => r.posicoes_ref.split(';').filter(Boolean).forEach(pp => { const p = Number(pp), rr = 3 + Math.sqrt(nv(r.pontos) || 1) * 1.6, cor = {'História': '#4FD8F0', 'Desafio': '#FF6B8B', 'Itens e quests': '#B48CFF'}[r.grupo] || '#F3C94A'; s += `<a href="#ach-${esc(slug(r.nome))}"><circle cx="${X(p)}" cy="${178 + ((p * 7) % 3) * 12}" r="${rr}" fill="${cor}" opacity=".85"><title>${esc(r.nome)} · ${esc(r.pontos)} pts · #${p}</title></circle></a>`; }));
    $('#lab-ra-dupla', el).innerHTML = s + '</svg>' + legenda([{cor: '#4FD8F0', nome: T('História', 'Story')}, {cor: '#FF6B8B', nome: T('Desafio', 'Challenge')}, {cor: '#B48CFF', nome: T('Itens e quests', 'Items and quests')}, {cor: '#F3C94A', nome: T('faixas dos grupos de baús', 'chest group ranges')}]);
    const tabRA = () => { const r = cat.filter(x => !RA.grupo || x.grupo === RA.grupo); $('#lab-ra-tab', el).innerHTML = tabela(r, [{k: 'id_local', t: 'ID'}, {k: 'nome', f: x => `<a href="#ach-${esc(slug(x.nome))}">${esc(x.nome)}</a>`}, {k: 'grupo'}, {k: 'pontos', t: 'pts'}, {k: 'criterio_parafraseado', t: T('critério (paráfrase)', 'criterion (paraphrase)')}, {k: 'ancora', t: T('âncora', 'anchor')}, {k: 'escopo'}, {k: 'tipo_vinculo', t: T('vínculo', 'link')}], {lim: 60}); EXP.ra = f => exporta(r, `bgre_ra_${S.relId}`, f, RA.grupo || 'todos'); };
    tabRA();
    el.onchange = ev => { if(ev.target.dataset.ra === 'grupo'){ RA.grupo = ev.target.value; tabRA(); } };
  }
};


/* ======================================================= GALERIA CIENTÍFICA */
const GA = {mod: ''};
const famFig = m => m === 'bgre43' || /^p12/.test(m) ? 'ritmo' : /^bgre/.test(m) ? 'atlas' : /^arc/.test(m) ? 'arc' : /^p17/.test(m) ? 'p17' : 'outro';
async function figurasUnicas(){
  const figs = await carrega('api/figures.json');
  const porStem = new Map();
  for(const f of figs){ const stem = f.path.replace(/\.(png|svg)$/i, ''); if(!porStem.has(stem)) porStem.set(stem, {stem, module: f.module, nome: stem.split('/').pop()}); porStem.get(stem)[f.format] = f; }
  // arquivos idênticos em módulos diferentes (ex.: F01–F06 preservadas byte a byte) aparecem uma vez só
  const ordem = m => ({bgre31: 9, bgre30: 8, bgre29: 7, arc27: 6.5, arc11: 6, p17v02: 5}[m] || 1), vistos = new Map();
  for(const it of [...porStem.values()].sort((a, b) => ordem(b.module) - ordem(a.module))){ const k = (it.png || it.svg).sha256; if(!vistos.has(k)) vistos.set(k, Object.assign(it, {copias: [it.module]})); else vistos.get(k).copias.push(it.module); }
  return {total: figs.length, itens: [...vistos.values()].sort((a, b) => a.module.localeCompare(b.module) || a.nome.localeCompare(b.nome))};
}
async function legendas(){
  const md = await texto('modulos/bgre31/Legendas_v31.md').catch(() => ''); const m = new Map();
  md.split(/\n## /).slice(1).forEach(b => { const [cab, ...resto] = b.split('\n'); const id = (cab.match(/^(F\d\d)/) || [])[1]; if(id) m.set(id, {tit: cab.replace(/^F\d\d\s*[—-]\s*/, ''), txt: resto.join(' ').trim()}); });
  return m;
}
V.galeria = {
  async render(el, arg, q){
    if(q.get('mod')) GA.mod = q.get('mod');
    const [{total, itens}, leg] = await Promise.all([figurasUnicas(), legendas()]);
    const mods = [...new Set(itens.map(i => i.module))];
    const desenha = () => {
      const vis = itens.filter(i => !GA.mod || i.module === GA.mod || famFig(i.module) === GA.mod);
      $('#lab-ga-grade', el).innerHTML = vis.map(i => { const fid = (i.nome.match(/^(F\d\d)/) || [])[1], L2 = fid && leg.get(fid); const src = (i.png || i.svg).path;
        return `<figure class="lab-ga-it"><button type="button" class="lab-ga-bt" data-ga="${esc(i.stem)}"><img src="${S.base + src}" alt="${esc(L2 ? L2.tit : i.nome)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'), {className: 'lab-ga-falta', textContent: '${T('figura fora desta prévia', 'figure not in this preview')}'}))"></button><figcaption><b>${esc(fid ? fid + ' · ' + (L2 ? L2.tit : '') : i.nome.replace(/_/g, ' '))}</b><span>${esc(i.module)}${i.copias.length > 1 ? ' · ' + T('idêntica em', 'identical in') + ' ' + esc(i.copias.slice(1).join(', ')) : ''}</span></figcaption></figure>`; }).join('');
      $('#lab-ga-n', el).textContent = `${vis.length} ${T('figuras únicas exibidas', 'unique figures shown')} · ${total} ${T('arquivos no release (formatos e versões)', 'files in the release (formats and versions)')}`;
    };
    el.innerHTML = `<div class="in">${cab(T('Galeria científica', 'Scientific gallery'), T('As figuras originais do projeto, como saíram de cada versão. Clique para ampliar, ler a legenda e baixar em PNG ou SVG.', 'The project’s original figures, as each version produced them. Click to enlarge, read the caption and download as PNG or SVG.'), T('ESTAÇÃO 13 · GALERIA', 'STATION 13 · GALLERY'))}
      <div class="lab-pills">${[['', T('todas', 'all')], ['atlas', T('Atlas de figuras do projeto', 'Project figure atlas')], ['arc', T('Antes, ação e depois (todas)', 'Before, action, after (all)')], ['p17', T('Árvore de oportunidades', 'Opportunity tree')], ...(mods.some(m => famFig(m) === 'ritmo') ? [['ritmo', T('Estudo do ritmo (P12)', 'Rhythm study (P12)')]] : []), ...mods.map(m => [m, modNome(m)])].map(([v, t]) => `<button type="button" class="lab-pill" aria-selected="${GA.mod === v}" data-ga-f="${esc(v)}">${esc(t)}</button>`).join('')}</div>
      <p class="lab-mini" id="lab-ga-n"></p><div class="lab-ga" id="lab-ga-grade"></div>
      <p class="lab-mini">${`${T('Arquivos com o mesmo conteúdo em mais de um módulo aparecem uma vez só. Os', 'Files with identical content in more than one module appear only once. The')} ${num(total)} ${T('arquivos de figura do release são formatos e versões, não análises diferentes.', 'figure files in the release are formats and versions, not separate analyses.')}`}</p>
      <dialog class="lab-ga-dlg" id="lab-ga-dlg"></dialog></div>`;
    desenha();
    el.onclick = ev => {
      const f = ev.target.closest('[data-ga-f]'); if(f){ GA.mod = f.dataset.gaF; $$('[data-ga-f]', el).forEach(b => b.setAttribute('aria-selected', String(b === f))); trocaURL('galeria', null, GA.mod ? {mod: GA.mod} : {}); desenha(); return; }
      const b = ev.target.closest('[data-ga]'); if(b){
        const i = itens.find(x => x.stem === b.dataset.ga), fid = (i.nome.match(/^(F\d\d)/) || [])[1], L2 = fid && leg.get(fid), d = $("#lab-ga-dlg", el), src = (i.png || i.svg).path;
        d.innerHTML = `<div class="lab-ga-dlg-in"><button type="button" class="lab-bt sm lab-ga-x" data-ga-x>✕ ${T('fechar', 'close')}</button><div class="lab-ga-zoomw"><img src="${S.base + src}" alt="${esc(L2 ? L2.tit : i.nome)}" style="--z:1"></div>
          <p class="lab-ga-ctl"><label>${T('Zoom', 'Zoom')} <input type="range" min="1" max="4" step=".25" value="1" data-ga-z></label>${i.png ? `<a class="lab-bt sm" href="${S.base + i.png.path}" download>PNG</a>` : ''}${i.svg ? `<a class="lab-bt sm" href="${S.base + i.svg.path}" download>SVG</a>` : ''}</p>
          <h3 class="lab-h4">${esc(fid ? fid + ' · ' + (L2 ? L2.tit : '') : i.nome.replace(/_/g, ' '))}</h3>${L2 ? `<p>${linkaIDs(L2.txt)}</p>` : ''}<p class="lab-mini">${estatuto('fig')} ${esc(modNome(i.module))} · ${fontes([(i.svg || i.png).path])} · SHA-256 ${esc((i.svg || i.png).sha256.slice(0, 16))}…</p></div>`;
        C.abrirDialog(d); return;
      }
      if(ev.target.closest('[data-ga-x]')) $('#lab-ga-dlg', el).close();
    };
    el.oninput = ev => { if(ev.target.matches('[data-ga-z]')) $('.lab-ga-zoomw img', el).style.setProperty('--z', ev.target.value); };
  }
};

/* ======================================================= DADOS ABERTOS */
const DA = {q: '', mod: '', fmt: '', ord: 'path', pag: 0, cap: '', camada: '', ativo: '', rev: '', cod: ''};
const achata = e => ({id: e.id, chapter: e.chapter, layer: e.layer, active: e.active, canonical_id: e.canonical_id, position: e.position, context: e.context,
  historical_response: e.historical.response, historical_outcome: e.historical.outcome, historical_actor: e.historical.actor, historical_note: e.historical.note, historical_codes: (e.historical_codes || []).join(';'),
  review_status: e.review_status, arc_A: e.arc ? e.arc.A : null, arc_R: e.arc ? e.arc.R : null, arc_C: e.arc ? e.arc.C : null, arc_A_codes: e.arc ? e.arc.A_codes.join(';') : null, arc_R_codes: e.arc ? e.arc.R_codes.join(';') : null, arc_C_codes: e.arc ? e.arc.C_codes.join(';') : null,
  arc_resolution: e.arc ? e.arc.resolution : null, arc_dependency: e.arc ? e.arc.dependency : null, arc_hypotheses: e.arc ? e.arc.hypotheses : null, arc_limits: e.arc ? e.arc.limits : null, arc_function: e.arc ? e.arc.function : null,
  source: e.source, locator: e.locator, predicted_moves: e.predicted_moves, block: e.block == null ? null : e.block, phase: e.phase == null ? null : e.phase, release: S.relId});
const DICIO = [
  ['id', 'código fixo do episódio: capítulo e número (ex.: C01-003 é o 3º episódio do capítulo 1). Códigos desativados não são apagados.'], ['chapter', 'número do capítulo'], ['layer', 'ref = rota principal; opt = opcional; branch = caminho alternativo'], ['active', 'se o registro vale nesta versão'],
  ['canonical_id', 'código antigo equivalente, quando houve renumeração (ver Mapa_IDs)'], ['position', 'número do episódio na rota principal (1, 2, 3…); vazio para opcionais e alternativos'], ['context', 'onde e quando o episódio acontece, segundo os documentos'],
  ['historical.response / outcome / actor / note', 'a primeira descrição do episódio (versão 25), guardada separada da leitura em antes, ação e depois'], ['historical_codes', 'tipos de mudança: X transição, R produção, G condição futura, I informação, C troca, V proteção, B bloqueio, P perda, E suspensão. Este R não é o R (resposta) de antes, ação e depois'],
  ['review_status', 'revisado_documental (já lido em detalhe) ou pendente'], ['arc', 'a leitura em antecedente (A), resposta (R) e consequente (C); vazio quando ainda pendente, nunca preenchido automaticamente'], ['arc.function', 'se a consequência reforça ou pune: ainda não avaliado'],
  ['source / locator', 'documento de origem e onde, nele, o episódio aparece'], ['predicted_moves', 'quantos passos o guia prevê; é uma medida do guia, não comandos de alguém jogando'],
  ['edges.kind', 'tipo de ligação: N necessidade, F facilitação, U indeterminada, AUTO evento automático, FORA outras, ORD só ordem na rota'], ['edges.type', 'nome original do tipo de ligação (versão 25)'], ['edges.p14', 'código da ligação no módulo P14, ou vazio; códigos ORD-* podem mudar entre versões'],
  ['block / phase', 'bloco de atividade (M01–M60) e subfase (F001–F134) da divisão analítica P12b; só para a rota principal. Divisão adjudicada, não segmentação de comportamento observado'],
  ['edges.decision / decision_version / extra_limit', 'decisão textual mais recente sobre a ligação, a rodada em que foi registrada e o limite acrescentado na revisão (rede P14 integrada da leitura 0.27); versões anteriores ficam no histórico de adjudicações']
];
V.dados = {
  async render(el, arg, q){
    const cat = await carrega('api/catalog.json'), man = S.man;
    if(q && q.get('mod') && cat.some(c => c.module === q.get('mod'))){ DA.mod = q.get('mod'); DA.pag = 0; }
    const mods = [...new Set(cat.map(c => c.module))], fmts = [...new Set(cat.map(c => c.format))];
    const cita = `CRIACOM – Criatividade & Comportamento (UEL). (${(S.releases.find(r => r.release === S.relId) || {}).date || S.relId.slice(0, 4)}). Laboratório BGRE: Phantasy Star Generation:1 [${T('Conjunto de dados', 'Dataset')}, release ${S.relId}]. Detonados CRIACOM. ${location.origin}${location.pathname}#laboratorio/dados?release=${S.relId}`;
    el.innerHTML = `<div class="in">${cab(T('Dados abertos', 'Open data'), T('Tudo o que o laboratório mostra vem destes arquivos. Busque, veja e baixe as tabelas originais (em TSV, que abre em qualquer planilha, e em JSON, para programas), as impressões digitais dos arquivos (hashes, que permitem conferir que nada foi alterado) e o manifesto (a lista de tudo o que há nesta versão). Cada exportação registra a versão e o filtro usados.', 'Everything the lab shows comes from these files. Search, view and download the original tables (as TSV, which opens in any spreadsheet, and as JSON, for programs), the file fingerprints (hashes, which let you check nothing was changed) and the manifest (the list of everything in this version). Each export records the version and filter used.'), T('ESTAÇÃO 14 · DADOS', 'STATION 14 · DATA'))}
      <div class="lab-dois"><div class="lab-card"><h3 class="lab-h4">Release ${esc(S.relId)}</h3><dl class="lab-dl"><dt>${T('esquema', 'schema')}</dt><dd>${esc(man.schema_version)}</dd><dt>${T('versões das fontes', 'source versions')}</dt><dd>${esc(fontesVersao())}</dd><dt>${T('jogo', 'game')}</dt><dd>${esc(man.game)}</dd><dt>${T('estado', 'status')}</dt><dd>${esc(man.status)}</dd><dt>${T('licença', 'licence')}</dt><dd><span class="lab-est lab-est-pend">${esc(man.license_status)}</span></dd><dt>${T('arquivos com hash', 'hashed files')}</dt><dd>${num(Object.keys(man.file_hashes || {}).length)}</dd></dl>
          <p class="lab-ega"><a class="lab-bt sm" href="${S.base}manifest.json" download>manifest.json</a><a class="lab-bt sm" href="${S.base}api/episodes.json" download>episodes.json</a><a class="lab-bt sm" href="${S.base}api/edges.json" download>edges.json</a><a class="lab-bt sm" href="${S.base}api/metrics.json" download>metrics.json</a><a class="lab-bt sm" href="${S.base}api/catalog.json" download>catalog.json</a></p>
          <details class="lab-sobre"><summary>${T('Proveniência', 'Provenance')} (${(man.provenance || []).length} ${T('arquivos de versão', 'version archives')})</summary>${tabela(man.provenance || [], [{k: 'archive', t: T('arquivo', 'archive')}, {k: 'manifest_entries_verified', t: T('entradas verificadas', 'verified entries')}, {k: 'sha256', f: r => `<code class="lab-hash">${esc(r.sha256)}</code>`}])}</details></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Citar', 'Cite')}</h3><p class="lab-cita-txt">${esc(cita)}</p><button type="button" class="lab-bt sm" data-da="copia">${T('Copiar citação', 'Copy citation')}</button>
          <h3 class="lab-h4" style="margin-top:18px">${T('Versões', 'Versions')}</h3><ul class="lab-rels">${S.releases.map(r => `<li><a href="#laboratorio/dados${r.release === S.curId ? '' : '?release=' + encodeURIComponent(r.release)}">${esc(r.release)}</a> ${r.release === S.curId ? estatuto('doc') : ''} <span class="lab-mini">${esc(r.label || '')} ${esc(r.sources || '')}</span></li>`).join('')}</ul>
          <p class="lab-mini">${T('Releases são imutáveis: versões antigas continuam acessíveis para reprodução.', 'Releases are immutable: earlier versions stay available for reproduction.')}</p></div></div>
      <section class="lab-sec"><h3 class="lab-h3">${T('Exportar episódios', 'Export episodes')} ${botoesExporta('eps')}</h3>
        <div class="lab-rede-barra"><label class="lab-campo"><span>${T('Capítulo', 'Chapter')}</span><select data-da="cap"><option value="">${T('todos', 'all')}</option>${Array.from({length: S.capMax}, (_, i) => `<option value="${i + 1}">${capTag(i + 1)}</option>`).join('')}</select></label>
          <label class="lab-campo"><span>${T('Camada', 'Layer')}</span><select data-da="camada"><option value="">${T('todas', 'all')}</option><option>ref</option><option>opt</option><option>branch</option></select></label>
          <label class="lab-campo"><span>${T('Ativo', 'Active')}</span><select data-da="ativo"><option value="">${T('todos', 'all')}</option><option value="1">${T('ativos', 'active')}</option><option value="0">${T('inativos', 'inactive')}</option></select></label>
          <label class="lab-campo"><span>A–R–C</span><select data-da="rev"><option value="">${T('todos', 'all')}</option><option value="1">${T('recodificados', 'recoded')}</option><option value="0">${T('pendentes', 'pending')}</option></select></label>
          <label class="lab-campo"><span>${T('Código histórico', 'Historical code')}</span><select data-da="cod"><option value="">${T('qualquer', 'any')}</option>${CODS.map(k => `<option>${k}</option>`).join('')}</select></label></div>
        <p class="lab-rede-st" id="lab-da-n"></p><div id="lab-da-eps"></div>
        <p class="lab-mini">${T('Na exportação CSV/TSV, campos sem valor ficam vazios; no JSON, ficam nulos. Nenhum valor é imputado.', 'In CSV/TSV exports, fields without a value stay empty; in JSON, they stay null. No value is imputed.')} ${T('Relações', 'Relations')}: ${botoesExporta('edges')}</p></section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Catálogo de arquivos', 'File catalogue')}</h3>
        <div class="lab-rede-barra"><label class="lab-campo lab-campo-busca"><span>${T('Buscar', 'Search')}</span><input type="search" data-da="q" placeholder="${T('nome, módulo ou campo', 'name, module or field')}"></label>
          <label class="lab-campo"><span>${T('Módulo', 'Module')}</span><select data-da="mod"><option value="">${T('todos', 'all')}</option>${mods.map(m => `<option value="${esc(m)}"${m === DA.mod ? ' selected' : ''}>${esc(modNome(m))}</option>`).join('')}</select></label>
          <label class="lab-campo"><span>${T('Formato', 'Format')}</span><select data-da="fmt"><option value="">${T('todos', 'all')}</option>${fmts.map(m => `<option>${esc(m)}</option>`).join('')}</select></label>
          <label class="lab-campo"><span>${T('Ordenar por', 'Sort by')}</span><select data-da="ord"><option value="path">${T('caminho', 'path')}</option><option value="module">${T('módulo', 'module')}</option><option value="rows">${T('linhas', 'rows')}</option><option value="bytes">${T('tamanho', 'size')}</option></select></label></div>
        <div id="lab-da-cat"></div><div id="lab-da-prev"></div></section>
      <section class="lab-sec lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Dicionário de dados', 'Data dictionary')}</h3><dl class="lab-dl">${DICIO.map(([k, d]) => `<dt><code>${esc(k)}</code></dt><dd>${esc(d)}</dd>`).join('')}</dl></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Uso e direitos', 'Use and rights')}</h3><p>${T('Abertura de dados é o objetivo do projeto, mas titularidade e licença dos dados, figuras e cartografia ainda estão sendo confirmadas pelo responsável. Nenhuma licença foi aplicada a este release.', 'Open data is the project’s goal, but ownership and licensing of the data, figures and cartography are still being confirmed by the owner. No licence has been applied to this release.')}</p><p class="lab-mini">${T('Phantasy Star Generation:1 pertence aos respectivos titulares. Não há ROMs, guias integrais de terceiros nem imagens originais de mapas de terceiros neste laboratório.', 'Phantasy Star Generation:1 belongs to its owners. There are no ROMs, full third-party guides or original third-party map images in this lab.')}</p></div></section></div>`;
    const epsFiltr = () => S.eps.filter(e => (!DA.cap || e.chapter === Number(DA.cap)) && (!DA.camada || e.layer === DA.camada) && (DA.ativo === '' || String(+e.active) === DA.ativo) && (DA.rev === '' || String(+!!e.arc) === DA.rev) && (!DA.cod || (e.historical_codes || []).includes(DA.cod)));
    const desenhaEps = () => { const r = epsFiltr(); $('#lab-da-n', el).innerHTML = `<b>${r.length}</b> ${T('episódios no filtro', 'episodes in the filter')}`;
      $('#lab-da-eps', el).innerHTML = tabela(r, [{k: 'id', f: e => ecp(e.id)}, {k: 'chapter', t: T('cap.', 'ch.')}, {k: 'layer', t: T('camada', 'layer')}, {k: 'position', t: T('posição', 'position')}, {k: 'context', t: T('contexto', 'context'), f: e => oculta(e, e.context)}, {k: 'codes', t: T('códigos', 'codes'), f: e => histChips(e.historical_codes)}, {k: 'rev', t: 'A–R–C', f: e => e.arc ? estatuto('doc') : estatuto('pend')}], {lim: 60});
      const meta = Object.entries({capitulo: DA.cap, camada: DA.camada, ativo: DA.ativo, arc: DA.rev, codigo: DA.cod}).filter(([, v]) => v !== '').map(([k, v]) => k + '=' + v).join('; ') || 'sem filtro';
      EXP.eps = f => exporta(r.map(achata), `bgre_episodios_${S.relId}`, f, meta);
      EXP.edges = f => exporta(S.edges.map(e => Object.assign({}, e, {release: S.relId})), `bgre_relacoes_${S.relId}`, f, 'todas as relações'); };
    const desenhaCat = () => {
      const q = norm(DA.q); let r = cat.filter(c => (!DA.mod || c.module === DA.mod) && (!DA.fmt || c.format === DA.fmt) && (!q || norm(c.path + ' ' + (c.fields || []).join(' ')).includes(q)));
      r = r.sort((a, b) => DA.ord === 'rows' || DA.ord === 'bytes' ? (b[DA.ord] || 0) - (a[DA.ord] || 0) : String(a[DA.ord]).localeCompare(String(b[DA.ord])));
      const tam = 25, pags = Math.max(1, Math.ceil(r.length / tam)); DA.pag = Math.min(DA.pag, pags - 1);
      const pg = r.slice(DA.pag * tam, DA.pag * tam + tam);
      $('#lab-da-cat', el).innerHTML = `<p class="lab-rede-st"><b>${r.length}</b> ${T('arquivos', 'files')} · ${T('página', 'page')} ${DA.pag + 1}/${pags} <button type="button" class="lab-bt sm" data-da="pag" data-v="-1"${DA.pag ? '' : ' disabled'}>◂</button><button type="button" class="lab-bt sm" data-da="pag" data-v="1"${DA.pag < pags - 1 ? '' : ' disabled'}>▸</button></p>
        <div class="lab-tabw"><table class="lab-tab"><thead><tr><th>${T('arquivo', 'file')}</th><th>${T('módulo', 'module')}</th><th>${T('formato', 'format')}</th><th>${T('linhas', 'rows')}</th><th>${T('tamanho', 'size')}</th><th>${T('origem', 'origin')}</th><th>SHA-256</th><th></th></tr></thead><tbody>${pg.map(c => `<tr><td><a href="${S.base + c.path}" target="_blank" rel="noopener" download>${esc(c.path.replace(/^modulos\//, ''))}</a>${c.fields ? `<details><summary class="lab-mini">${c.fields.length} ${T('campos', 'fields')}</summary><p class="lab-mini">${c.fields.map(f => `<code>${esc(f)}</code>`).join(' ')}</p></details>` : ''}</td><td>${esc(c.module)}</td><td>${esc(c.format)}</td><td>${c.rows != null ? num(c.rows) : '—'}</td><td>${num(c.bytes / 1024, 0)} KB</td><td class="lab-mini">${esc(c.source)}</td><td><code class="lab-hash" title="${esc(c.sha256)}">${esc(c.sha256.slice(0, 12))}…</code></td><td>${c.json ? `<button type="button" class="lab-bt sm" data-da="prev" data-p="${esc(c.json)}">${T('prévia', 'preview')}</button> <a class="lab-mini" href="${S.base + c.json}" download>JSON</a>` : c.format === 'md' ? `<a class="lab-mini" href="${lk('ciencia', null, {doc: c.path})}">${T('ler', 'read')}</a>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    };
    desenhaEps(); desenhaCat();
    el.oninput = ev => { if(ev.target.dataset.da === 'q'){ DA.q = ev.target.value; DA.pag = 0; desenhaCat(); } };
    el.onchange = ev => { const t = ev.target, a = t.dataset.da; if(!a) return; if(['mod', 'fmt', 'ord'].includes(a)){ DA[a] = t.value; DA.pag = 0; desenhaCat(); } else if(a !== 'q'){ DA[a] = t.value; desenhaEps(); } };
    el.onclick = async ev => { const b = ev.target.closest('[data-da]'); if(!b) return;
      if(b.dataset.da === 'pag'){ DA.pag += Number(b.dataset.v); desenhaCat(); }
      if(b.dataset.da === 'copia'){ try { await navigator.clipboard.writeText(cita); b.textContent = T('Copiada ✓', 'Copied ✓'); } catch(e){ b.textContent = T('Selecione e copie o texto acima', 'Select and copy the text above'); } }
      if(b.dataset.da === 'prev'){ const rows = await carrega(b.dataset.p); $('#lab-da-prev', el).innerHTML = `<div class="lab-card lab-prev"><h4 class="lab-h4">${esc(b.dataset.p.replace(/^modulos\//, ''))} <small>${rows.length} ${T('linhas · primeiras 15', 'rows · first 15')}</small></h4>${tabela(rows.slice(0, 15), colsDe(rows))}</div>`; $('#lab-da-prev', el).scrollIntoView({block: 'nearest'}); } };
  }
};

/* ======================================================= MÉTODO E CIÊNCIA VIVA */
const REFS = [
  'Dewey, J. (1896). The reflex arc concept in psychology. Psychological Review, 3(4), 357–370. https://doi.org/10.1037/h0070405',
  'Skinner, B. F. (1935). The generic nature of the concepts of stimulus and response. The Journal of General Psychology, 12(1), 40–65. https://doi.org/10.1080/00221309.1935.9920087',
  'Baum, W. M. (2002). From molecular to molar: A paradigm shift in behavior analysis. Journal of the Experimental Analysis of Behavior, 78(1), 95–116. https://doi.org/10.1901/jeab.2002.78-95',
  'Baum, W. M. (2013). What counts as behavior? The molar multiscale view. The Behavior Analyst, 36(2), 283–293. https://doi.org/10.1007/BF03392315',
  'Shimp, C. P. (2013). Toward the unification of molecular and molar analyses. The Behavior Analyst, 36(2), 295–312. https://doi.org/10.1007/BF03392316',
  'Fetterman, J. G., & Stubbs, D. A. (1982). Matching, maximizing, and the behavioral unit: Concurrent reinforcement of response sequences. Journal of the Experimental Analysis of Behavior, 37(1), 97–114. https://doi.org/10.1901/jeab.1982.37-97',
  'Polson, D. A. D., & Parsons, J. A. (1994). Precurrent contingencies: Behavior reinforced by altering reinforcement probability for other behavior. Journal of the Experimental Analysis of Behavior, 61(3), 427–439. https://doi.org/10.1901/jeab.1994.61-427',
  'Belo da Fonseca, T., Lewon, M., & Laurenti, C. (2025). Precurrent behavior in B. F. Skinner’s writings: A contextual analysis. The Psychological Record, 75(2), 183–196. https://doi.org/10.1007/s40732-025-00641-4',
  'Kalmanlehto, J. (2024). Aesthetics of agency and the rhythm of gameplay. Games and Culture, 19(8), 1038–1054. https://doi.org/10.1177/15554120231185630',
  'Mechner, F. (2018). A behavioral and biological analysis of aesthetics: Implications for research and applications. The Psychological Record, 68(3), 287–321. https://doi.org/10.1007/s40732-017-0228-1',
  'Nguyen, C. T. (2020). Games: Agency as art. Oxford University Press.',
  'Apperley, T. H. (2010). Gaming rhythms: Play and counterplay from the situated to the global. Institute of Network Cultures.',
  'Smith, G., Cha, M., & Whitehead, J. (2008). A framework for analysis of 2D platformer levels. Proceedings of the 2008 ACM SIGGRAPH Symposium on Video Games, 75–80. https://doi.org/10.1145/1401843.1401858',
  'de Oliveira, M. A., Mazza, L. C., & Neves Filho, H. B. (2026). Behavior analysis and game design: The contingencies of video game genres. Perspectives on Behavior Science. https://doi.org/10.1007/s40614-026-00528-x',
  'Skinner, B. F. (1953). Science and human behavior. Macmillan.', 'Skinner, B. F. (1957). Verbal behavior. Appleton-Century-Crofts.', 'Skinner, B. F. (1969). Contingencies of reinforcement: A theoretical analysis. Appleton-Century-Crofts.',
  'Ferster, C. B., & Skinner, B. F. (1957). Schedules of reinforcement. Appleton-Century-Crofts.', 'Dewey, J. (1934). Art as experience. Minton, Balch & Company.',
  'Costello, B. M. (2018). Rhythm, play and interaction design. Springer. https://doi.org/10.1007/978-3-319-67850-4', 'Costello, B. M. (2018). The rhythm of game interactions: Player experience and rhythm in Minecraft and Don’t Starve. Games and Culture, 13(8), 807–824. https://doi.org/10.1177/1555412016646668',
  'Neves Filho, H. B., Leite, Araripe, & Picanço (2019). Uma proposta conceitual para o estudo comportamental do desenvolvimento e criatividade individual: a árvore de comportamentos. Revista Brasileira de Terapia Comportamental e Cognitiva. https://doi.org/10.31505/rbtcc.v21i3.1341',
  'Harlow, H. F. (1949). The formation of learning sets. https://doi.org/10.1037/h0062474', 'Kelleher, R. T., & Gollub, L. R. (1962). A review of positive conditioned reinforcement. https://doi.org/10.1901/jeab.1962.5-s543',
  'Hackenberg, T. D. (2009). Token reinforcement: A review and analysis. https://doi.org/10.1901/jeab.2009.91-257', 'Baron, A., & Galizio, M. (2005). Positive and negative reinforcement: Should the distinction be preserved? https://doi.org/10.1007/BF03392107',
  'Lerman, D. C., & Iwata, B. A. (1996). A methodology for distinguishing between extinction and punishment effects associated with response blocking. https://doi.org/10.1901/jaba.1996.29-231'
];
const ETAPAS = [['1', {pt: 'Delimitar versão e fonte', en: 'Fix version and source'}], ['2', {pt: 'Extrair episódios (ECP)', en: 'Extract episodes (ECP)'}], ['3', {pt: 'Normalizar IDs e camadas', en: 'Normalise IDs and layers'}], ['4', {pt: 'Preservar o histórico', en: 'Preserve history'}], ['5', {pt: 'Codificar A–R–C', en: 'Code A–R–C'}], ['6', {pt: 'Distinguir operação e função', en: 'Tell operation from function'}], ['7', {pt: 'Mapear relações tipadas', en: 'Map typed relations'}], ['8', {pt: 'Medir ordinalmente', en: 'Measure ordinally'}], ['9', {pt: 'Auditar fontes e hipóteses', en: 'Audit sources and hypotheses'}]];
V.ciencia = {
  async render(el, arg, q){
    const [aleg, cat, af] = await Promise.all([tab('bgre32', 'Matriz_alegacoes_v32').catch(() => []), carrega('api/catalog.json'), arcFonte()]);
    const docs = cat.filter(c => c.format === 'md'), m = S.met;
    const pend = m.chapters.filter(c => c.total && !c.reviewed).map(c => capTag(c.chapter)), feitos = m.chapters.filter(c => c.reviewed).map(c => capTag(c.chapter));
    const doc = q.get('doc') && docs.find(d => d.path === q.get('doc'));
    el.innerHTML = `<div class="in">${cab(T('Método e ciência viva', 'Method and living science'), T('Este laboratório é uma pesquisa em andamento, não um artigo final. Aqui estão os conceitos em profundidade, o vocabulário usado para classificar os episódios, os protocolos, o que os dados permitem e não permitem afirmar e o que ainda falta fazer. As siglas estão todas no glossário.', 'This lab is ongoing research, not a final paper. Here are the concepts in depth, the vocabulary used to classify episodes, the protocols, what the data do and do not allow us to claim and what is still to be done. Every acronym is in the glossary.'), T('ESTAÇÃO 15 · CIÊNCIA VIVA', 'STATION 15 · LIVING SCIENCE'))}
      <p><button type="button" class="lab-bt" data-glos-abre>📖 ${T('Abrir o glossário completo', 'Open the full glossary')}</button></p>
      <section class="lab-sec"><h3 class="lab-h3">${T('Como a pesquisa é feita', 'How the research is done')}</h3><ol class="lab-fluxo">${ETAPAS.map(([n, t]) => `<li><span>${n}</span>${C.L(t)}</li>`).join('')}</ol>
        <p class="lab-p">${T('Engenharia reversa comportamental de jogos (BGRE, de behavioral game reverse engineering) é reconstruir, a partir de documentos, como um jogo organiza condições, ações e consequências. Não é análise funcional experimental de quem joga. Para testar funções seriam necessários delineamentos que manipulem contingências e meçam respostas, comparações controladas e concordância independente de codificação.', 'Behavioural game reverse engineering (BGRE) is the documentary reconstruction of a game’s contingency architecture. It is not an experimental functional analysis of the player. Testing functions would require designs that manipulate contingencies and measure responses, controlled comparisons and independent coding agreement.')}</p></section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Quanto já foi lido em antes, ação e depois, por capítulo', 'How much has been read as before, action and after, by chapter')}</h3><div class="lab-prog">${m.chapters.map(c => `<div class="lab-prog-c${c.reviewed ? ' ok' : ''}" title="${capTag(c.chapter)}: ${c.reviewed}/${c.total}"><b>${capTag(c.chapter)}</b><span class="lab-prog-b"><i style="width:${c.total ? 100 * c.reviewed / c.total : 0}%"></i></span><small>${c.reviewed}/${c.total}</small></div>`).join('')}</div>
        <p class="lab-mini">${T('Concluído', 'Done')}: ${feitos.join(', ') || '—'} · ${T('pendentes', 'pending')}: ${pend.join(', ') || '—'}. ${T('Calculado do release; muda sozinho quando uma nova rodada científica for publicada.', 'Computed from the release; it updates by itself when a new scientific round is published.')}</p></section>
      ${aleg.length ? `<section class="lab-sec"><h3 class="lab-h3">${T('O que se pode e o que não se pode afirmar', 'What can and cannot be claimed')}</h3>${tabela(aleg, [{k: 'resultado', t: T('resultado', 'result')}, {k: 'evidencia', t: T('evidência', 'evidence'), f: r => expande(r.evidencia)}, {k: 'alcance', t: T('alcance', 'scope')}, {k: 'interpretacao_candidata', t: T('interpretação candidata', 'candidate interpretation'), f: r => `<span style="color:#FFD58A">${expande(r.interpretacao_candidata)}</span>`}, {k: 'nao_afirmar', t: T('não afirmar', 'do not claim'), f: r => `<span style="color:#FF9AB0">${expande(r.nao_afirmar)}</span>`}, {k: 'figura', t: T('figura', 'figure')}])}${sobre({fonte: 'modulos/bgre32/Matriz_alegacoes_v32.tsv'})}</section>` : ''}
      <section class="lab-sec"><h3 class="lab-h3">${T('Os conceitos em profundidade', 'The concepts in depth')}</h3><div class="lab-deep">${S.cont.map(c => `<details class="lab-card lab-deep-it"><summary>${esc(c.title)}</summary><p>${glosaHTML(linkaIDs(c.text))}</p><p class="lab-mini">${estatuto('hip')} ${glosaHTML(esc(c.limit))}</p>${c.ecps && c.ecps.length ? `<p>${c.ecps.map(x => ecp(x)).join(' ')}</p>` : ''}${c.sources && c.sources.length ? `<p class="lab-mini">${c.sources.map(s2 => `<a href="${lk('ciencia', null, {doc: s2})}">${esc(s2.replace(/^modulos\//, ''))}</a>`).join(' · ')}</p>` : ''}</details>`).join('')}</div></section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Vocabulário de codificação (codebook)', 'Coding vocabulary (codebook)')}</h3><div class="lab-dois">
        <div class="lab-card"><h4 class="lab-h4">${T('Tipos de mudança (primeira codificação, versão 25)', 'Kinds of change (first coding, version 25)')}</h4><dl class="lab-dl">${CODS.map(k => `<dt>${histChips([k])}</dt><dd>${esc(en() ? COD[k].en : COD[k].pt)}</dd>`).join('')}</dl><p class="lab-mini">${T('Características propostas dos episódios, não frequências de reforçamento. Atenção: a letra R aqui (produção) não é o R de resposta em antes, ação e depois.', 'Proposed features of episodes, not reinforcement frequencies. Note: the letter R here (production) is not the R for response in before, action and after.')}</p></div>
        <div class="lab-card"><h4 class="lab-h4">${T('Vocabulário de antes, ação e depois (revisão ', 'Before, action, after vocabulary (review ')}${esc(af.versao)})</h4>${['A', 'R', 'C'].map(ns => `<p><b style="color:${COR[ns]}">${ns}</b> ${Object.entries(VOC[ns]).map(([k, v]) => `<span class="lab-cod lab-cod-${ns}">${k}<small>${esc(v)}</small></span>`).join(' ')}</p>`).join('')}<p><b>${T('Que tipo de ação (resolução de R)', 'What kind of action (R resolution)')}</b> ${Object.entries(VOC.res).map(([k, v]) => `${k} ${esc(v)}`).join(' · ')}</p><p><b>${T('A mudança depende da ação? (dependência)', 'Does the change depend on the action? (dependency)')}</b> ${Object.entries(VOC.dep).map(([k, v]) => `${k} ${esc(v)}`).join(' · ')}</p><p class="lab-mini">${T('Rótulos homônimos (VER, R, C) só significam algo dentro do namespace correto. Definições completas no protocolo.', 'Homonymous labels (VER, R, C) only mean something within the right namespace. Full definitions in the protocol.')} <a href="${lk('ciencia', null, {doc: af.protocolo})}">${T('Protocolo', 'Protocol')} v${esc(af.versao)}</a></p></div></div></section>
      <section class="lab-sec"><h3 class="lab-h3">${T('Protocolos e notas de versão', 'Protocols and version notes')}</h3><div class="lab-docs"><ul class="lab-docs-l">${docs.map(d => `<li><a href="${lk('ciencia', null, {doc: d.path})}"${doc && doc.path === d.path ? ' aria-current="true"' : ''}>${esc(d.path.replace(/^modulos\//, ''))}</a></li>`).join('')}</ul><article class="lab-card lab-doc" id="lab-doc">${doc ? `<p class="lab-carrega-mini">${T('Carregando…', 'Loading…')}</p>` : `<p class="lab-mini">${T('Escolha um protocolo ou LEIA-ME para ler aqui.', 'Pick a protocol or README to read here.')}</p>`}</article></div></section>
      <section class="lab-sec lab-dois"><div class="lab-card"><h3 class="lab-h4">${T('Referências fundamentais', 'Core references')}</h3><ul class="lab-refs">${REFS.map(r => `<li>${esc(r).replace(/(https:\/\/doi\.org\/\S+)/, '<a href="$1" target="_blank" rel="noopener">$1</a>')}</li>`).join('')}</ul><p class="lab-mini">${T('Conferir edição, páginas e nomes completos antes de citar. PDFs de terceiros não são hospedados aqui.', 'Check edition, pages and full names before citing. Third-party PDFs are not hosted here.')}</p></div>
        <div class="lab-card"><h3 class="lab-h4">${T('Histórico de versões', 'Version history')}</h3><ul class="lab-rels">${S.releases.map(r => `<li><b>${esc(r.release)}</b> · ${esc(r.date || '')} · ${esc(r.label || '')}<br><span class="lab-mini">${esc(r.sources || '')}</span></li>`).join('')}</ul><p class="lab-mini">${T('Cada release novo entra sem apagar os anteriores. Mudanças de interpretação ganham rótulo próprio.', 'Each new release is added without erasing the earlier ones. Changes in interpretation get their own label.')}</p></div></section></div>`;
    if(doc){ const t = await texto(doc.path).catch(e => 'Erro: ' + e.message); $('#lab-doc', el).innerHTML = `<p class="lab-kicker">${esc(doc.path)}</p>${md(t)}<p class="lab-mini">${fontes([doc.path])}</p>`; if(arg !== 'topo') $('#lab-doc', el).scrollIntoView({block: 'start'}); }
  }
};


window.LabBGRE = LAB;
})();
