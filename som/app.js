'use strict';
/* Detonados CRIACOM · Vol. 03 · Secret of Mana — interface "Bosque de Mana".
   Fonte canônica: data.js (window.SOM). Este arquivo só lê o corpus; o estado do visitante
   fica no localStorage (chave criacom-som-bgre-v2), nunca é enviado a servidor. */
const D = window.SOM;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const PROF = '../psg1/assets/img/professor/';

/* ---------------------------------------------------------------- estado local (compatível v1/v2) */
const KEY = 'criacom-som-bgre-v2', OLD_KEY = 'criacom-som-bgre-v1';
const newId = () => globalThis.crypto?.randomUUID?.() || String(Date.now()) + '-' + Math.random().toString(36).slice(2);
let state = {checks:{}, records:[], current:D.campaign.current, tab:'guide', filter:'', gear:{}, runId:newId(), assistance:[]};
function migrate(o){
  const x = {...o, checks:{...o.checks}, gear:{...o.gear}};
  for(const c of D.chapters) c.step_ids.forEach((id, i) => { const old = c.id + ':' + i; if(Object.hasOwn(x.checks, old) && !Object.hasOwn(x.checks, id)) x.checks[id] = x.checks[old]; });
  D.gear.forEach((g, i) => { if(Object.hasOwn(x.gear, 'g' + i) && !Object.hasOwn(x.gear, g.id)) x.gear[g.id] = x.gear['g' + i]; });
  D.goals.forEach((g, i) => { if(Object.hasOwn(x.gear, 'goal' + i) && !Object.hasOwn(x.gear, g.id)) x.gear[g.id] = x.gear['goal' + i]; });
  return x;
}
try{ const saved = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY)); if(saved && Array.isArray(saved.records)) state = {...state, ...migrate(saved)}; }catch(e){}
if(!Array.isArray(state.assistance)) state.assistance = [];
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){ toast('Não foi possível gravar no navegador. Exporte seus dados.'); } };
const chapter = () => D.chapters.find(c => c.id === state.current) || D.chapters[3];

/* ---------------------------------------------------------------- regiões (seções do guia de referência) */
const REG = {
  prologue:{n:'Prólogo', c:'#A9DB8A'},
  lower:{n:'Terras Baixas', c:'#5DB063'},
  upper:{n:'Terras Altas', c:'#F4B26B'},
  hot:{n:'Calor & Frio', c:'#7FCDE6'},
  imperial:{n:'Terras Imperiais', c:'#B4A3DC'},
  joch:{n:'Céus do Sábio Joch', c:'#F6A6B7'},
  finale:{n:'Reta final', c:'#E9B949'}
};
const reg = c => REG[c.source] || {n:c.source, c:'#A9DB8A'};
const STATUS_TXT = {atual:'atual · SAVE 001', retrospectivo:'retrospectivo', documental:'documental'};

const link = (k, label) => {
  const m = D.source_catalog[k];
  if(!m) return 'Fonte a identificar';
  return `<a target="_blank" rel="noopener noreferrer" href="${esc(m.url)}">${esc(label || m.section || m.title || k)} · ${esc(m.author || 'autoria pendente')}${m.year ? ' (' + m.year + ')' : ''} ↗</a>`;
};
const doneCount = c => c.step_ids.filter(id => state.checks[id]).length;

/* ---------------------------------------------------------------- arte própria (SVG) */
const ICON = {
  guide:`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 11C15 8 9 8 5 10v20c4-2 10-2 15 1z" fill="#fff" stroke="#17502F" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 11c5-3 11-3 15-1v20c-4-2-10-2-15 1z" fill="#FFF9EA" stroke="#17502F" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 15h7M9 19h7M9 23h5M24 15h7M24 19h7" stroke="#7CC46B" stroke-width="2" stroke-linecap="round"/><path d="M28 9v11l2.5-2 2.5 2V9z" fill="#F6A6B7" stroke="#B83A61" stroke-width="1.5"/></svg>`,
  atlas:`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 10l10-3 10 3 10-3v23l-10 3-10-3-10 3z" fill="#D2EDB8" stroke="#17502F" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 7v23M25 10v23" stroke="#17502F" stroke-width="1.6"/><path d="M8 26c4-2 5-8 10-8s6 5 10 3" fill="none" stroke="#B83A61" stroke-width="2" stroke-dasharray="2.5 2.5" stroke-linecap="round"/><path d="M28 15l3 3m0-3l-3 3" stroke="#B83A61" stroke-width="2.2" stroke-linecap="round"/><circle cx="10" cy="13" r="2.4" fill="#5FB7D9"/></svg>`,
  lab:`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 6h8M17 6v9L9 30a4 4 0 0 0 3.5 6h15a4 4 0 0 0 3.5-6l-8-15V6" fill="#fff" stroke="#17502F" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M12.5 26h15l2.6 5a2 2 0 0 1-1.8 3H11.7a2 2 0 0 1-1.8-3z" fill="#7CC46B"/><circle cx="17" cy="29" r="1.8" fill="#EAF6DC"/><circle cx="23" cy="31" r="1.3" fill="#EAF6DC"/><circle cx="21" cy="21" r="1.5" fill="#E9B949"/><circle cx="25" cy="16" r="1.1" fill="#E9B949"/></svg>`,
  collection:`<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="18" width="28" height="15" rx="2.5" fill="#C98A4B" stroke="#5A3418" stroke-width="2.2"/><path d="M6 19c0-6 4-9 14-9s14 3 14 9z" fill="#E0A464" stroke="#5A3418" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 19h28" stroke="#E9B949" stroke-width="3"/><rect x="17" y="16" width="6" height="8" rx="1.5" fill="#FFE79A" stroke="#9A6E14" stroke-width="1.8"/><path d="M13 12l1-3M27 12l-1-3M20 9V5" stroke="#E9B949" stroke-width="2" stroke-linecap="round"/></svg>`,
  log:`<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="8" width="20" height="26" rx="3" fill="#FFF9EA" stroke="#17502F" stroke-width="2.2"/><path d="M11 14h12M11 19h12M11 24h8" stroke="#B4A3DC" stroke-width="2" stroke-linecap="round"/><path d="M34 6c-6 2-11 9-13 18l2 1c3-6 8-11 11-19z" fill="#F6A6B7" stroke="#B83A61" stroke-width="1.8" stroke-linejoin="round"/><path d="M21 24l-2 5" stroke="#17502F" stroke-width="2" stroke-linecap="round"/></svg>`,
  sources:`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 30V12h14v18z" fill="#D2EDB8" stroke="#17502F" stroke-width="2"/><path d="M9 16h8M9 20h8M9 24h5" stroke="#4FAE5C" stroke-width="1.8" stroke-linecap="round"/><circle cx="25" cy="20" r="8" fill="#E8F7FC" fill-opacity=".85" stroke="#17502F" stroke-width="2.4"/><path d="M31 26l5 5" stroke="#17502F" stroke-width="3.4" stroke-linecap="round"/><path d="M21 17a4 4 0 0 1 4-2" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`
};
const FACE = (x1, x2, y, ch = true) => `<circle cx="${x1}" cy="${y}" r="3.2" fill="#173020"/><circle cx="${x2}" cy="${y}" r="3.2" fill="#173020"/><circle cx="${x1 + 1}" cy="${y - 1.2}" r="1.1" fill="#fff"/><circle cx="${x2 + 1}" cy="${y - 1.2}" r="1.1" fill="#fff"/>${ch ? `<ellipse cx="${x1 - 5}" cy="${y + 5}" rx="3.4" ry="2" fill="#F6A6B7"/><ellipse cx="${x2 + 5}" cy="${y + 5}" rx="3.4" ry="2" fill="#F6A6B7"/>` : ''}<path d="M${(x1 + x2) / 2 - 3} ${y + 5}q3 3 6 0" stroke="#173020" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
const CRITTER = {
  brotinho:{n:'Brotinho', svg:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="60" rx="18" ry="3.5" fill="#0F3B26" opacity=".2"/><path d="M32 26c-3-11-15-13-19-7 5 5 12 7 19 7zm0 0c3-11 15-13 19-7-5 5-12 7-19 7z" fill="#4FAE5C" stroke="#17502F" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 26v6" stroke="#17502F" stroke-width="2.4"/><ellipse cx="32" cy="44" rx="23" ry="16" fill="#9BD77A" stroke="#17502F" stroke-width="2.6"/><ellipse cx="25" cy="36" rx="7" ry="3" fill="#fff" opacity=".45"/>${FACE(25, 39, 44)}</svg>`},
  cogumelo:{n:'Cogumelim', svg:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="60" rx="16" ry="3.5" fill="#0F3B26" opacity=".2"/><rect x="19" y="34" width="26" height="24" rx="10" fill="#FFF3DC" stroke="#5A3418" stroke-width="2.4"/><path d="M6 36C6 18 18 8 32 8s26 10 26 28c-8 3-44 3-52 0z" fill="#F6A6B7" stroke="#B83A61" stroke-width="2.6" stroke-linejoin="round"/><circle cx="20" cy="22" r="4" fill="#fff"/><circle cx="36" cy="16" r="3" fill="#fff"/><circle cx="46" cy="27" r="3.6" fill="#fff"/>${FACE(27, 37, 44)}</svg>`},
  gotinha:{n:'Gotinha', svg:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="60" rx="15" ry="3.5" fill="#0F3B26" opacity=".2"/><path d="M32 6C24 20 12 30 12 42a20 16 0 0 0 40 0C52 30 40 20 32 6z" fill="#8FD3EE" stroke="#1F6F8F" stroke-width="2.6" stroke-linejoin="round"/><path d="M22 30c2-5 5-9 8-13" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>${FACE(26, 38, 42)}</svg>`},
  zunzum:{n:'Zunzum', svg:`<svg viewBox="0 0 64 64"><ellipse cx="32" cy="62" rx="12" ry="2.5" fill="#0F3B26" opacity=".15"/><g class="wings"><ellipse cx="22" cy="16" rx="9" ry="12" fill="#fff" fill-opacity=".85" stroke="#5FB7D9" stroke-width="2" transform="rotate(-20 22 16)"/><ellipse cx="42" cy="16" rx="9" ry="12" fill="#fff" fill-opacity=".85" stroke="#5FB7D9" stroke-width="2" transform="rotate(20 42 16)"/></g><ellipse cx="32" cy="36" rx="20" ry="17" fill="#FFD95A" stroke="#5A3418" stroke-width="2.6"/><path d="M20 26c3 4 3 16 0 20M30 20c3 5 3 26 0 32" stroke="#5A3418" stroke-width="4" fill="none" opacity=".55"/>${FACE(36, 46, 34)}</svg>`}
};
const STUMP = `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="114" rx="44" ry="6" fill="#0F3B26" opacity=".25"/><path d="M22 40v58c0 10 76 10 76 0V40z" fill="#C98A4B" stroke="#5A3418" stroke-width="3"/><ellipse cx="60" cy="40" rx="38" ry="12" fill="#E8C08A" stroke="#5A3418" stroke-width="3"/><ellipse cx="60" cy="40" rx="24" ry="7" fill="none" stroke="#B8844C" stroke-width="2"/><ellipse cx="60" cy="40" rx="11" ry="3.4" fill="none" stroke="#B8844C" stroke-width="2"/><path d="M60 30c-2-12-14-14-18-8 5 5 11 7 18 8zm0 0c3-11 14-12 17-6-5 4-11 6-17 6z" fill="#7CC46B" stroke="#17502F" stroke-width="2.2"/><circle cx="60" cy="78" r="17" fill="#fff" stroke="#B83A61" stroke-width="3"/><circle cx="60" cy="78" r="10" fill="#F6A6B7" stroke="#B83A61" stroke-width="2.4"/><circle cx="60" cy="78" r="3.6" fill="#B83A61"/>${FACE(46, 74, 56, true)}<path d="M84 62l8-4m-6 9l8-1" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;
const SCROLL = `<svg class="scroll-ico" viewBox="0 0 50 50" aria-hidden="true"><rect x="10" y="8" width="30" height="34" rx="3" fill="#FFF3DC" stroke="#9A6E14" stroke-width="2.2"/><rect x="6" y="5" width="38" height="7" rx="3.5" fill="#E9B949" stroke="#9A6E14" stroke-width="2.2"/><rect x="6" y="38" width="38" height="7" rx="3.5" fill="#E9B949" stroke="#9A6E14" stroke-width="2.2"/><path d="M15 19h20M15 25h20M15 31h13" stroke="#C9A55A" stroke-width="2" stroke-linecap="round"/><circle cx="37" cy="31" r="4" fill="#B83A61"/></svg>`;
const CHEST = `<svg class="chest" viewBox="0 0 40 34" aria-hidden="true"><rect x="3" y="14" width="34" height="18" rx="3" fill="#C98A4B" stroke="#5A3418" stroke-width="2"/><rect x="17" y="17" width="6" height="7" rx="1.5" fill="#FFE79A" stroke="#9A6E14" stroke-width="1.6"/><g class="gem"><circle cx="20" cy="9" r="5" fill="#8FD3EE" stroke="#1F6F8F" stroke-width="1.6"/><path d="M12 6l2 2M28 6l-2 2M20 1v3" stroke="#E9B949" stroke-width="2" stroke-linecap="round"/></g><g class="lid"><path d="M3 15c0-6 5-9 17-9s17 3 17 9z" fill="#E0A464" stroke="#5A3418" stroke-width="2" stroke-linejoin="round"/><path d="M3 15h34" stroke="#E9B949" stroke-width="2.6"/></g></svg>`;

/* ---------------------------------------------------------------- utilidades de interface */
let toastT;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
function pop(x, y, text, cls = '', parent = document.body){
  const p = document.createElement('span'); p.className = 'pop ' + cls; p.textContent = text;
  p.style.left = x + 'px'; p.style.top = y + 'px';
  if(parent === document.body){ p.style.position = 'absolute'; p.style.left = (x + scrollX) + 'px'; p.style.top = (y + scrollY) + 'px'; }
  parent.appendChild(p); setTimeout(() => p.remove(), 1000);
}
function levelUp(c){
  const L = document.createElement('div'); L.className = 'levelup'; L.setAttribute('aria-hidden', 'true');
  L.innerHTML = `<b>Etapa completa!</b><span>${esc(c.id)} · ${esc(c.title)}</span>`;
  document.body.appendChild(L); setTimeout(() => L.remove(), 1900);
  if(!REDUCE) for(let i = 0; i < 28; i++){
    const f = document.createElement('i'); f.className = 'leaf-fx';
    f.style.left = Math.random() * 100 + 'vw'; f.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); f.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
    f.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; f.style.animationDelay = (Math.random() * .4) + 's';
    f.style.background = ['#7CC46B', '#A9DB8A', '#4FAE5C', '#F6A6B7', '#FFE79A'][i % 5];
    document.body.appendChild(f); setTimeout(() => f.remove(), 3600);
  }
  toast(`Você marcou todas as etapas de ${c.id}. Marcação não é evidência científica.`);
}
function download(name, content, type){
  const url = URL.createObjectURL(new Blob([content], {type})); const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const csvCell = x => { let v = String(x ?? ''); if(/^[=+@\-\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const screenW = () => $('#screen').clientWidth || 900;

/* ---------------------------------------------------------------- seções */
const TABS = [
  {id:'guide', n:'Detonado'}, {id:'atlas', n:'Atlas / rotas'}, {id:'lab', n:'Laboratório'},
  {id:'collection', n:'Rota 100%'}, {id:'log', n:'Coleta de dados'}, {id:'sources', n:'Método e fontes'}
];

function unitTable(units){
  return `<div class="tablewrap"><table><thead><tr><th>ID / estado</th><th>Antecedente</th><th>Resposta ou evento</th><th>Consequência programada</th><th>Fonte / validação</th></tr></thead><tbody>${units.map(u => `<tr><td>${esc(u.id)}<br><small>${esc(u.status)}${u.chapter ? ' · ' + esc(u.chapter) : ''}</small></td><td>${esc(u.antecedente)}</td><td>${esc(u.resposta)}</td><td>${esc(u.consequencia)}</td><td>${u.source ? link(u.source) : 'Relato retrospectivo'}<br><small>${esc(u.validation || u.status)} · ${esc(u.source_note || '')}</small></td></tr>`).join('')}</tbody></table></div>`;
}
function arcs(units){
  return `<div class="arc-list">${units.map(u => `<div class="arc" role="group" aria-label="${esc(u.id)}: ${esc(u.antecedente)}, ${esc(u.resposta)}, ${esc(u.consequencia)}">
    <div class="n a"><small>ANTECEDENTE</small>${esc(u.antecedente)}</div><div class="ar" aria-hidden="true">→</div>
    <div class="n r"><small>RESPOSTA / EVENTO</small>${esc(u.resposta)}</div><div class="ar" aria-hidden="true">→</div>
    <div class="n c"><small>CONSEQUÊNCIA PROGRAMADA</small>${esc(u.consequencia)}</div>
    <div class="arc-meta"><span><b>${esc(u.id)}</b></span><span>${esc(u.type || '')}</span><span>estado ${esc(u.status)} · ${esc(u.validation || '')}</span><span>${u.source ? link(u.source) : ''}</span></div></div>`).join('')}</div>`;
}

/* ---------- DETONADO */
const POSES = ['professor-ideia', 'professor-apontando', 'professor-pensando', 'professor-duvida', 'professor-hmm', 'professor-piscando', 'professor-cafe', 'professor-joinha'];
function renderGuide(){
  const c = chapter(), i = D.chapters.indexOf(c), n = doneCount(c), R = reg(c);
  const units = D.units.filter(u => u.chapter === c.id);
  const groups = [];
  D.chapters.forEach(x => { const g = groups.find(g => g.k === x.source); g ? g.list.push(x) : groups.push({k:x.source, list:[x]}); });
  const bosses = c.boss && c.boss !== '—' ? c.boss.split(';').map(s => s.trim()).filter(Boolean) : [];
  const loot = c.loot && c.loot !== '—' ? c.loot.split(';').map(s => s.trim()).filter(Boolean) : [];
  const u0 = units[0];
  const tease = u0 ? `${units.length} ${units.length === 1 ? 'relação candidata mapeada' : 'relações candidatas mapeadas'} neste trecho. O que o jogo programa depois de “${esc(u0.resposta.toLowerCase())}”? Abra o caderno do Professor.` : 'Ainda não há relações mapeadas para este trecho.';
  return `<div class="layout">
  <aside class="panel chapterlist plain" aria-label="Capítulos">
    <h3>Mapa da jornada</h3>
    <p class="muted">${D.chapters.length} segmentos · contém spoilers dos trechos futuros</p>
    <div class="regions">${groups.map(g => `<div class="region"><p class="region-h"><span class="sw" style="background:${REG[g.k]?.c || '#ccc'}"></span>${esc(REG[g.k]?.n || g.k)}</p>
      ${g.list.map(x => { const d = doneCount(x); return `<button type="button" data-go="${x.id}" class="ch-btn ${x.id === c.id ? 'active' : ''}" ${x.id === c.id ? 'aria-current="true"' : ''}><span class="cid">${x.id}</span><span>${esc(x.title)}${x.id === D.campaign.current ? '<span class="ref" title="Campanha de referência">★ SAVE 001</span>' : ''}</span><span class="mini" data-mini="${x.id}" title="${d}/${x.steps.length} etapas marcadas"><i style="width:${d / x.steps.length * 100}%"></i></span></button>`; }).join('')}</div>`).join('')}</div>
  </aside>
  <article>
    <div class="panel">
      <div class="chap-banner" style="background:linear-gradient(120deg,${R.c},#F3F8E6)">
        <div class="chips"><span class="chip st-${esc(c.status)}">${esc(STATUS_TXT[c.status] || c.status)}</span><span class="chip">${esc(c.id)}</span><span class="chip"><span class="sw" style="background:${R.c}"></span>${esc(R.n)}</span></div>
        <h2>${esc(c.title)}</h2>
        <p class="rg">Capítulo ${i + 1} de ${D.chapters.length}</p>
      </div>
      <div class="gauge"><div class="track" role="progressbar" aria-label="Etapas marcadas por você" aria-valuemin="0" aria-valuemax="${c.steps.length}" aria-valuenow="${n}"><div class="fill" id="gfill" style="width:${n / c.steps.length * 100}%"></div></div><b id="gtxt">${Math.round(n / c.steps.length * 100)}%</b></div>
      <p class="muted" id="gnote">${n}/${c.steps.length} etapas marcadas por você. Marcar uma etapa organiza a sua jogatina; não é evidência científica.</p>
      <ol class="steps">${c.steps.map((s, k) => { const id = c.step_ids[k]; return `<li class="step"><input type="checkbox" id="ck-${id}" data-check="${id}" ${state.checks[id] ? 'checked' : ''}><label for="ck-${id}"><span class="box" aria-hidden="true"></span><span class="txt">${esc(s.charAt(0).toUpperCase() + s.slice(1))}<span class="sid">${id}</span></span></label></li>`; }).join('')}</ol>
      <div class="tip">${SCROLL}<div><strong>Antes de avançar</strong>${esc(c.alert)}</div></div>
      <div class="infogrid">
        <div class="info boss"><h4>CHEFES</h4>${bosses.length ? `<div class="bosslist">${bosses.map(b => `<span>${esc(b)}<span class="bosshp" aria-hidden="true"></span></span>`).join('')}</div>` : '<p class="muted" style="margin:0">Sem chefe neste trecho.</p>'}</div>
        <div class="info loot"><h4>RECURSOS / MARCOS</h4>${loot.length ? `<div class="lootlist">${loot.map(l => `<span>${esc(l)}</span>`).join('')}</div>` : '<p class="muted" style="margin:0">—</p>'}</div>
      </div>
      <p class="prov">Referência documental: ${link(c.source)} · ${esc(c.source_note)}<br>${esc(c.map_status)} · ${esc(c.validation)}</p>
      <div class="actions">
        ${i ? `<button type="button" data-go="${D.chapters[i - 1].id}">← ${esc(D.chapters[i - 1].id)}</button>` : ''}
        ${i < D.chapters.length - 1 ? `<button type="button" class="primary" data-go="${D.chapters[i + 1].id}">${esc(D.chapters[i + 1].id)} · ${esc(D.chapters[i + 1].title)} →</button>` : ''}
        <button type="button" data-exposure="${c.id}">Registrar consulta a este guia</button>
        <button type="button" data-tab="log">Registrar sessão / auditoria</button>
      </div>
    </div>
    <details class="labbox" id="labbox">
      <summary><img class="prof" src="${PROF}${POSES[i % POSES.length]}.webp" alt="" onerror="this.style.visibility='hidden'"><span><span class="ttl">Laboratório · contingências deste trecho</span><span class="tease">${tease}</span></span><span class="open">Abrir</span></summary>
      <div class="labbody">
        ${units.length ? arcs(units) : '<p>Sem relações mapeadas.</p>'}
        <p class="muted" style="margin-top:12px">D = documental (V0, candidata). Descreve consequências programadas segundo as fontes; não demonstra função reforçadora, punitiva nem aprendizagem.</p>
        <details><summary class="btn small">Ver como tabela</summary><div style="margin-top:10px">${unitTable(units)}</div></details>
        <div class="actions"><button type="button" data-tab="lab">Entrar na rede das contingências →</button></div>
      </div>
    </details>
  </article></div>`;
}

/* ---------- ATLAS */
function renderAtlas(){
  const orbColors = ['#5DB063', '#F6A6B7', '#E0A464', '#B4A3DC', '#5FB7D9', '#F4B26B', '#E9B949'];
  const K = D.campaign;
  return `<div class="sec-head"><div><span class="eyebrow">ATLAS / ROTAS</span><h2>A trilha da aventura</h2></div><p>Clique em qualquer parada para abrir o capítulo no Detonado. As cores mostram as regiões das seções do guia de referência.</p></div>
  <div class="panel">
    <div class="disclaimer"><span aria-hidden="true">🧭</span><span><b>Diagrama topológico, não mapa.</b> A trilha mostra a ordem editorial dos marcos (${esc(D.atlas.type)}). Ela não representa distâncias nem ligações geográficas diretas; a cartografia sala a sala do remake está pendente.</span></div>
    <div class="legend">${Object.entries(REG).map(([k, r]) => `<span class="chip"><span class="sw" style="background:${r.c}"></span>${esc(r.n)}</span>`).join('')}<span class="chip st-retrospectivo">anel branco = retrospectivo</span><span class="chip st-atual">dourado = SAVE 001</span></div>
    <div class="atlas-bg"><div class="trail" id="trail" aria-hidden="false"></div></div>
    <ol class="sr">${D.chapters.map(c => `<li>${esc(c.id)} · ${esc(c.title)} (${esc(c.status)})</li>`).join('')}</ol>
  </div>
  <div class="panel">
    <h3>Expansão instrumental</h3>
    <p class="muted">Marcos que ampliam o que se pode fazer no mundo. Rede candidata: indica possibilidades programadas, não aquisição comportamental.</p>
    <div class="orbs">${D.atlas.milestones.map((m, k) => `<button type="button" class="orb" data-go="${esc(m.chapter)}"><span class="ball" style="background:${orbColors[k % orbColors.length]}">${k + 1}</span><b>${esc(m.name)}</b><small>${esc(m.effect)}</small><span class="cid">${esc(m.chapter)}</span></button>`).join('')}</div>
  </div>
  <div class="panel">
    <h3>Encruzilhadas</h3>
    <p class="muted">As ${D.branches.length} bifurcações documentadas. Toque numa via para destacá-la; o selo SAVE 001 aparece só quando o corpus registra a rota da campanha de referência.</p>
    <div class="forks">${D.branches.map(b => { const refA = /^Rota A confirmada/.test(b.status); return `<div class="fork"><h4><span>${esc(b.area)}</span><small>${esc(b.id)}</small></h4><div class="paths"><button type="button" class="way" data-way="${esc(b.id)}" aria-pressed="false"><small>VIA A${refA ? ' · ★ SAVE 001' : ''}</small>${esc(b.a)}</button><button type="button" class="way" data-way="${esc(b.id)}" aria-pressed="false"><small>VIA B</small>${esc(b.b)}</button></div><span class="st"><b>Trajetória:</b> ${esc(b.status)}<br>${esc(b.source_note || '')} · ${link(b.source)}</span></div>`; }).join('')}</div>
  </div>
  <div class="panel">
    <h3>Campanha de referência · ${esc(K.id)}</h3>
    <p class="muted">${esc(K.public_note)} · ${esc(K.evidence)} · posição em ${esc(K.as_of)}: ${esc(K.current)}.</p>
    <div class="campaign">
      <div class="camp-col ok"><h4>CONFIRMADO NO RELATO</h4><ul>${K.confirmed.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="camp-col unk"><h4>INDETERMINADO</h4><ul>${K.unknown.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="camp-col no"><h4>AINDA NÃO REALIZADO</h4><ul>${K.notYet.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    </div>
    <p class="muted" style="margin-top:12px">Mapa espacial auxiliar: ${link('map', 'SNES Maps — original de 1993, não o remake')}.</p>
  </div>`;
}
function layoutTrail(){
  const el = $('#trail'); if(!el) return;
  const W = el.clientWidth || 800, cols = W < 520 ? 3 : W < 820 ? 4 : 6, padX = W < 520 ? 44 : 64, rowH = W < 520 ? 128 : 140, top = 60;
  const N = D.chapters.length, rows = Math.ceil(N / cols);
  const pts = D.chapters.map((c, k) => { const r = Math.floor(k / cols), j = k % cols, col = r % 2 ? cols - 1 - j : j; return {x:padX + col * (W - 2 * padX) / (cols - 1), y:top + r * rowH + (j % 2 ? 10 : -6), c}; });
  const H = top + (rows - 1) * rowH + 90;
  let d = `M${pts[0].x} ${pts[0].y}`;
  for(let k = 0; k < pts.length - 1; k++){
    const p0 = pts[k - 1] || pts[k], p1 = pts[k], p2 = pts[k + 1], p3 = pts[k + 2] || p2;
    const t = (p1.y !== p2.y && Math.abs(p1.x - p2.x) < 2) ? .35 : 1 / 6;
    d += ` C${p1.x + (p2.x - p0.x) * t} ${p1.y + (p2.y - p0.y) * t} ${p2.x - (p3.x - p1.x) * t} ${p2.y - (p3.y - p1.y) * t} ${p2.x} ${p2.y}`;
  }
  const ref = pts.find(p => p.c.id === D.campaign.current);
  el.style.height = H + 'px';
  el.innerHTML = `<svg class="path" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="road-edge" d="${d}"/><path class="road" d="${d}"/><path class="road-dash" d="${d}"/></svg>` +
    pts.map(p => `<button type="button" class="node st-${esc(p.c.status)} ${p.c.id === state.current ? 'mine' : ''}" style="left:${p.x}px;top:${p.y}px;background:radial-gradient(circle at 35% 30%,#fff,${reg(p.c).c} 60%)" data-go="${p.c.id}" aria-label="${esc(p.c.id)}: ${esc(p.c.title)}, ${esc(p.c.status)}">${esc(p.c.id)}<span class="nt" aria-hidden="true">${esc(p.c.title)}</span></button>`).join('') +
    (ref ? `<span class="flag" style="left:${ref.x}px;top:${ref.y - 30}px"><span>SAVE 001</span></span>` : '');
}

/* ---------- LABORATÓRIO */
const NET_PAL = ['#2E8B4A', '#B83A61', '#1F6F8F', '#9A6E14', '#6A55A8', '#D2691E', '#3B7A57', '#8B3A8B', '#0E7C86', '#7A6A1F', '#C0392B', '#2C6E49', '#5B4BA0', '#A0522D', '#1B6F5A', '#9B2D5C', '#36719F'];
let labRegion = null, labCycle = 0, cycleRAF = 0;
function renderLab(){
  if(!labRegion) labRegion = chapter().source;
  return `<div class="lab-hero">
    <div><span class="eyebrow">LABORATÓRIO DAS CONTINGÊNCIAS · BGRE</span><h2>Entre na rede das contingências!</h2>
      <p>Cada relação mapeada liga uma situação do jogo (antecedente), algo que acontece ou que o jogador faz (resposta ou evento) e o que vem depois (consequência programada). Aqui você brinca com esses fios: puxa uma ponta, vê onde ela dá, compara ritmos.</p>
      <p class="muted" style="color:#D2EDB8">Corpus ${esc(D.version)} · ${esc(D.game.status)}. Relações D/V0 descrevem o que as fontes dizem que o jogo programa; nenhuma delas, sozinha, demonstra reforço, punição ou aprendizagem.</p>
      <div class="actions"><a class="btn gold" href="#rede">Puxar os fios ▼</a><a class="btn" href="#ritmos">Ver os ritmos</a><a class="btn" href="#microjogo">Microjogo do medidor</a></div></div>
    <img class="profbig" src="${PROF}professor-jogando.webp" alt="O Professor, mascote do CRIACOM, jogando videogame" onerror="this.remove()">
    <span class="sparkle" style="left:8%;top:14%"></span><span class="sparkle" style="left:55%;top:8%;animation-delay:-1s"></span><span class="sparkle" style="left:92%;top:70%;animation-delay:-.5s"></span><span class="sparkle" style="left:40%;top:88%;animation-delay:-1.7s"></span>
  </div>
  <div class="stats">
    <div class="stat"><small>SEGMENTOS</small><b data-count="${D.chapters.length}">0</b><em>capítulos do detonado</em></div>
    <div class="stat"><small>RELAÇÕES CANDIDATAS</small><b data-count="${D.units.length}">0</b><em>unidades documentais</em></div>
    <div class="stat"><small>FAMÍLIAS RÍTMICAS</small><b data-count="${D.cycles.length}">0</b><em>ciclos (hipóteses)</em></div>
    <div class="stat"><small>REGISTROS RETROSPECTIVOS</small><b data-count="${D.campaign.retrospective_records.length}">0</b><em>da SAVE 001, contados à parte</em></div>
    <div class="stat"><small>SEUS REGISTROS</small><b data-count="${state.records.length}">0</b><em>só no seu navegador</em></div>
  </div>

  <div class="panel" id="rede">
    <span class="eyebrow">REDE</span><h3>Puxe um fio</h3>
    <p>Escolha uma região. Cada fio colorido é uma relação candidata ligando antecedente → resposta → consequência; a cor indica o capítulo. Clique ou dê Enter num nó para acender as relações que passam por ele.</p>
    <div class="pills" role="group" aria-label="Região">${Object.entries(REG).map(([k, r]) => `<button type="button" class="pill" data-region="${k}" aria-pressed="${k === labRegion}"><span class="sw" style="background:${r.c}"></span>${esc(r.n)}</button>`).join('')}</div>
    <div id="net"></div>
    <div class="netinfo" id="netinfo" aria-live="polite">Toque num nó para ver as relações.</div>
  </div>

  <div class="panel" id="ritmos">
    <span class="eyebrow">RITMOS</span><h3>As ${D.cycles.length} famílias de ritmos</h3>
    <p>Sequências que se repetem ao longo do jogo. São modelos analíticos (H): dizem o que vale observar e medir numa campanha; ainda não foram mensurados.</p>
    <div class="pills" role="group" aria-label="Ritmo">${D.cycles.map((r, k) => `<button type="button" class="pill" data-cycle="${k}" aria-pressed="${k === labCycle}">${esc(r.id)} · ${esc(r.name)}</button>`).join('')}</div>
    <div class="cycles" id="cycle"></div>
  </div>

  <div class="panel tint" id="microjogo">
    <span class="eyebrow">MICROJOGO · ILUSTRA O RITMO R01</span><h3>O medidor de ataque</h3>
    <p>No remake, cada golpe consome um medidor percentual que volta a encher com o tempo (é a família R01: atacar → medidor reduzido → esperar → atacar). Experimente no toco de treino: martele o botão ou espere o medidor encher, e veja o que acontece com o dano.</p>
    <div class="game">
      <div class="arena" id="arena">
        <div class="mgauge"><span>ATQ</span><div class="track"><div class="fill full" id="mfill"></div></div><b id="mpct">100%</b></div>
        <button type="button" class="dummy" id="dummy" aria-label="Golpear o toco de treino (tecla Enter ou espaço)">${STUMP}</button>
        <p class="hint">clique no toco · Enter / espaço</p>
      </div>
      <div class="gamecard">
        <div class="gamestats"><div><small>GOLPES</small><b id="gs-n">0</b></div><div><small>DANO MÉDIO</small><b id="gs-m">—</b></div><div><small>GOLPES CHEIOS</small><b id="gs-f">—</b></div></div>
        <svg class="minichart" id="mchart" viewBox="0 0 320 150" role="img" aria-label="Gráfico: intervalo desde o golpe anterior (eixo horizontal) e dano (eixo vertical)"></svg>
        <p class="muted" style="margin:6px 0 0">Cada ponto é um golpe seu: quanto tempo você esperou (→) e quanto dano saiu (↑).</p>
        <p class="demo-note"><b>Simulação didática.</b> Os números foram inventados para ilustrar a forma da contingência; não são parâmetros do jogo. Nada aqui é gravado: some ao recarregar.</p>
        <div class="actions"><button type="button" id="mreset">Recomeçar</button></div>
      </div>
    </div>
    <p style="margin-top:14px"><b>O que observar:</b> quando o dano depende do tempo desde a última resposta, golpes espaçados rendem mais. É uma contingência temporal parecida com a dos esquemas que exigem espaçamento entre respostas. Se isso de fato muda o ritmo de quem joga é uma pergunta empírica, e é para isso que serve a coleta.</p>
  </div>

  <div class="panel">
    <span class="eyebrow">REPERTÓRIOS</span><h3>Repertórios e dependências</h3>
    <div class="chain"><span>Deslocamento</span><i>→</i><span>Espada / corte</span><i>→</i><span>Machado / barreiras</span><i>→</i><span>Chicote / travessias</span><i>→</i><span>Orbes elementais</span><i>→</i><span>Flammie / voo</span></div>
    <p>Possibilidades programadas não são aprendizagem demonstrada. A rota de instrumentos se combina com o gerenciamento de HP/MP, equipamentos, grupo e habilidades.</p>
    <p><b>Golden Axe Warrior × Secret of Mana:</b> os dois articulam ação em tempo real e progressão instrumental; SoM acrescenta medidor percentual, EXP, magia elemental e companheiros controlados por IA. Hipótese comparativa, não conclusão experimental.</p>
  </div>

  <div class="panel">
    <span class="eyebrow">MATRIZ</span><h3>Matriz documental completa</h3>
    <div class="filterbar"><label>Filtrar por capítulo<select id="unitfilter"><option value="all">Todos os capítulos (${D.units.length})</option>${D.chapters.map(c => `<option value="${c.id}" ${c.id === state.current ? 'selected' : ''}>${c.id} · ${esc(c.title)}</option>`).join('')}</select></label></div>
    <div id="units">${unitTable(D.units.filter(u => u.chapter === state.current))}</div>
    <div class="actions"><button type="button" id="matrixcsv">Baixar matriz (CSV)</button><button type="button" id="corpusjson">Baixar corpus completo (JSON)</button></div>
  </div>

  <div class="panel">
    <span class="eyebrow">SAVE 001</span><h3>Registros retrospectivos da campanha de referência</h3>
    <p class="muted">Registros individuais vigentes, com IDs preservados (R = relatado; N = não ocorrido; I = indeterminado). São evidência de campanha, de natureza diferente das relações documentais: não se somam a elas como unidades independentes.</p>
    ${unitTable(D.campaign.retrospective_records)}
  </div>`;
}
function countUp(){
  $$('[data-count]').forEach(b => {
    const to = +b.dataset.count; if(REDUCE || !to){ b.textContent = to; return; }
    const t0 = performance.now(), dur = 900;
    const step = t => { const k = Math.min(1, (t - t0) / dur); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if(k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
function drawNet(){
  const box = $('#net'); if(!box) return;
  const units = D.units.filter(u => D.chapters.find(c => c.id === u.chapter)?.source === labRegion);
  const W = Math.max(box.clientWidth, 300), gap = W < 600 ? 16 : 46, colW = (W - 2 * gap) / 3, h = 36, vg = 8, top = 36;
  const cols = ['antecedente', 'resposta', 'consequencia'], heads = ['ANTECEDENTE', 'RESPOSTA / EVENTO', 'CONSEQUÊNCIA'];
  const lists = cols.map(k => [...new Set(units.map(u => u[k]))]);
  const H = top + Math.max(...lists.map(l => l.length)) * (h + vg) + 6;
  const chs = [...new Set(units.map(u => u.chapter))], colorOf = ch => NET_PAL[(D.chapters.findIndex(c => c.id === ch)) % NET_PAL.length];
  const pos = (ci, label) => { const j = lists[ci].indexOf(label), l = lists[ci].length, off = (H - top - l * (h + vg)) / 2; return {x:ci * (colW + gap), y:top + Math.max(0, off) + j * (h + vg)}; };
  const maxCh = Math.max(6, Math.floor((colW - 18) / 7.4));
  const trunc = s => s.length > maxCh ? s.slice(0, maxCh - 1) + '…' : s;
  const fills = ['#E7F5FB', '#FFF7D9', '#FFEEF2'], strokes = ['#5FB7D9', '#E9B949', '#F6A6B7'];
  let links = '';
  units.forEach(u => {
    for(let ci = 0; ci < 2; ci++){
      const a = pos(ci, u[cols[ci]]), b = pos(ci + 1, u[cols[ci + 1]]), x1 = a.x + colW, y1 = a.y + h / 2, x2 = b.x, y2 = b.y + h / 2, mx = (x1 + x2) / 2;
      links += `<path class="lk" data-u="${esc(u.id)}" stroke="${colorOf(u.chapter)}" d="M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}"/>`;
    }
  });
  let nodes = heads.map((t, ci) => `<text class="colh" x="${ci * (colW + gap) + 4}" y="18">${t}</text>`).join('');
  lists.forEach((l, ci) => l.forEach(label => {
    const p = pos(ci, label), us = units.filter(u => u[cols[ci]] === label).map(u => u.id);
    nodes += `<g class="nd" tabindex="0" role="button" data-us="${esc(us.join(' '))}" aria-label="${esc(heads[ci].toLowerCase())}: ${esc(label)}, ${us.length} relação(ões)"><title>${esc(label)}</title><rect x="${p.x}" y="${p.y}" width="${colW}" height="${h}" fill="${fills[ci]}" stroke="${strokes[ci]}"/><text x="${p.x + 10}" y="${p.y + 23}">${esc(trunc(label))}</text></g>`;
  }));
  box.innerHTML = units.length ? `<svg class="net" viewBox="0 0 ${W} ${H}" width="100%" height="${H}">${links}${nodes}</svg><div class="legend">${chs.map(ch => `<span class="chip"><span class="sw" style="background:${colorOf(ch)}"></span>${esc(ch)} · ${esc(D.chapters.find(c => c.id === ch).title)}</span>`).join('')}</div>` : '<p>Sem relações nesta região.</p>';
  $('#netinfo').innerHTML = `${units.length} relações candidatas em ${esc(REG[labRegion].n)}. Toque num nó para ver as relações.`;
}
function lightNet(g){
  const ids = new Set(g.dataset.us.split(' '));
  $$('#net .lk').forEach(p => { const on = ids.has(p.dataset.u); p.classList.toggle('on', on); p.classList.toggle('off', !on); });
  const touched = new Set();
  D.units.filter(u => ids.has(u.id)).forEach(u => ['antecedente', 'resposta', 'consequencia'].forEach(k => touched.add(k + '|' + u[k])));
  $$('#net .nd').forEach(n => { const us = n.dataset.us.split(' '); const on = us.some(x => ids.has(x)); n.classList.toggle('on', n === g); n.classList.toggle('off', !on); });
  const list = D.units.filter(u => ids.has(u.id));
  $('#netinfo').innerHTML = list.map(u => `<div style="margin:2px 0"><b>${esc(u.id)}</b> · ${esc(u.antecedente)} → ${esc(u.resposta)} → ${esc(u.consequencia)} <button type="button" class="btn small" data-go="${esc(u.chapter)}">abrir ${esc(u.chapter)}</button></div>`).join('');
}
function drawCycle(){
  cancelAnimationFrame(cycleRAF);
  const box = $('#cycle'); if(!box) return;
  const r = D.cycles[labCycle], seq = r.sequence.split(' → '), n = seq.length, cx = 260, cy = 200, R = 128;
  const ang = k => -Math.PI / 2 + k * 2 * Math.PI / n;
  const wrap = s => { const w = s.split(' '), out = ['']; w.forEach(x => { if((out[out.length - 1] + ' ' + x).trim().length > 16) out.push(x); else out[out.length - 1] = (out[out.length - 1] + ' ' + x).trim(); }); return out; };
  const cols = ['#5DB063', '#5FB7D9', '#E9B949', '#F6A6B7', '#B4A3DC', '#F4B26B'];
  let nodes = '';
  seq.forEach((s, k) => {
    const a = ang(k), x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), vert = Math.abs(Math.cos(a)) < .3;
    const lx = vert ? x : cx + (R + 32) * Math.cos(a), ly = vert ? y + (Math.sin(a) < 0 ? -34 : 40) : y;
    const anchor = vert ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end';
    const lines = wrap(s), y0 = ly - (lines.length - 1) * 8 + 4;
    nodes += `<g class="ln" data-k="${k}"><circle cx="${x}" cy="${y}" r="20" fill="${cols[k % cols.length]}"/><text class="num" x="${x}" y="${y + 5}" text-anchor="middle">${k + 1}</text><text x="${lx}" y="${y0}" text-anchor="${anchor}">${lines.map((l, j) => `<tspan x="${lx}" dy="${j ? 16 : 0}">${esc(l)}</tspan>`).join('')}</text></g>`;
  });
  box.innerHTML = `<svg class="loop" viewBox="0 0 520 400" role="img" aria-label="Ciclo ${esc(r.id)}: ${esc(r.sequence)}"><circle class="ring-path" cx="${cx}" cy="${cy}" r="${R}"/><circle class="ring-dash" cx="${cx}" cy="${cy}" r="${R}"/>${nodes}<circle class="runner" id="runner" r="9" cx="${cx}" cy="${cy - R}"/><text class="center" x="${cx}" y="${cy - 4}" text-anchor="middle">${esc(r.id)}</text><text class="center2" id="cstep" x="${cx}" y="${cy + 20}" text-anchor="middle">${esc(r.name)}</text></svg>
  <div class="cycle-card"><span class="hyp">${esc(r.status)}</span><h3 style="margin-top:10px">${esc(r.id)} · ${esc(r.name)}</h3><div class="seq">${seq.map((s, k) => `${k ? '<i>→</i>' : ''}<span>${k + 1}. ${esc(s)}</span>`).join('')}<i>↺</i></div><p><b>O que registrar:</b> ${esc(r.measure)}.</p><p class="muted">${esc(r.caution)} · Fonte da mecânica: ${link(r.source)}</p></div>`;
  if(REDUCE) return;
  const run = $('#runner'), lbl = $('#cstep'), t0 = performance.now(), per = 1600;
  const tick = t => {
    if(!run.isConnected) return;
    const f = ((t - t0) / (per * n)) % 1, a = -Math.PI / 2 + f * 2 * Math.PI, k = Math.floor(f * n + .5) % n;
    run.setAttribute('cx', cx + R * Math.cos(a)); run.setAttribute('cy', cy + R * Math.sin(a));
    $$('#cycle .ln').forEach(g => g.querySelector('circle').setAttribute('r', +g.dataset.k === k ? 25 : 20));
    const s = seq[k]; lbl.textContent = s.length > 24 ? s.slice(0, 23) + '…' : s;
    cycleRAF = requestAnimationFrame(tick);
  };
  cycleRAF = requestAnimationFrame(tick);
}
/* microjogo do medidor: estado só em memória */
const MG = {last:0, hits:[], raf:0};
const REFILL = 1800;
function mgGauge(){ return MG.last ? Math.min(100, (performance.now() - MG.last) / REFILL * 100) : 100; }
function mgLoop(){
  cancelAnimationFrame(MG.raf);
  const tick = () => {
    const f = $('#mfill'); if(!f) return;
    const g = mgGauge(); f.style.width = g + '%'; f.classList.toggle('full', g >= 100); $('#mpct').textContent = Math.floor(g) + '%';
    MG.raf = requestAnimationFrame(tick);
  };
  MG.raf = requestAnimationFrame(tick);
}
function mgHit(ev){
  const now = performance.now(), g = mgGauge(), gap = MG.last ? (now - MG.last) / 1000 : null;
  let dmg = Math.max(1, Math.round(4 + 36 * Math.pow(g / 100, 2)));
  const full = g >= 100; if(full) dmg = Math.round(dmg * 1.25);
  MG.last = now; if(gap !== null) MG.hits.push({gap:Math.min(gap, 4), dmg, full});
  const d = $('#dummy'), a = $('#arena'), r = a.getBoundingClientRect(), dr = d.getBoundingClientRect();
  d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit');
  const x = (ev && ev.clientX ? ev.clientX : dr.left + dr.width / 2) - r.left + (Math.random() * 30 - 15), y = dr.top - r.top + 10;
  pop(x, y, (full ? '★ ' : '') + dmg, full ? 'crit' : '', a);
  mgStats();
}
function mgStats(){
  const h = MG.hits, n = h.length;
  $('#gs-n').textContent = n; $('#gs-m').textContent = n ? Math.round(h.reduce((s, x) => s + x.dmg, 0) / n) : '—'; $('#gs-f').textContent = n ? Math.round(h.filter(x => x.full).length / n * 100) + '%' : '—';
  const W = 320, H = 150, L = 34, B = 24, T = 10, Rr = 10, X = s => L + s / 4 * (W - L - Rr), Y = d => H - B - d / 50 * (H - B - T);
  let s = `<line x1="${L}" y1="${H - B}" x2="${W - Rr}" y2="${H - B}" stroke="#1F6B3C"/><line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" stroke="#1F6B3C"/>`;
  [0, 1, 2, 3, 4].forEach(v => s += `<text x="${X(v)}" y="${H - 8}" font-size="10" text-anchor="middle" fill="#5A6B5D">${v}s${v === 4 ? '+' : ''}</text>`);
  [0, 25, 50].forEach(v => s += `<text x="${L - 6}" y="${Y(v) + 3}" font-size="10" text-anchor="end" fill="#5A6B5D">${v}</text><line x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#D2EDB8" stroke-dasharray="3 3"/>`);
  s += `<line x1="${X(REFILL / 1000)}" x2="${X(REFILL / 1000)}" y1="${T}" y2="${H - B}" stroke="#E9B949" stroke-dasharray="4 3"/><text x="${X(REFILL / 1000) + 4}" y="${T + 10}" font-size="10" fill="#9A6E14">medidor cheio</text>`;
  h.slice(-60).forEach(p => s += `<circle cx="${X(p.gap)}" cy="${Y(p.dmg)}" r="4.5" fill="${p.full ? '#4FAE5C' : '#F6A6B7'}" stroke="#17502F" stroke-width="1.2" opacity=".9"/>`);
  if(!n) s += `<text x="${(W + L) / 2}" y="${H / 2}" text-anchor="middle" font-size="12" fill="#5A6B5D">golpeie duas vezes para ver o primeiro ponto</text>`;
  $('#mchart').innerHTML = s;
}

/* ---------- ROTA 100% */
function renderCollection(){
  const got = D.gear.filter(g => state.gear[g.id]).length, gl = D.goals.filter(g => state.gear[g.id]).length;
  const areas = [...new Set(D.gear.map(g => g.area))];
  return `<div class="sec-head"><div><span class="eyebrow">ROTA 100%</span><h2>Baús, metas e drops</h2></div><p>Checklist prioritária, <b>não</b> certificação de 100%. O inventário integral (conquistas, bestiário, baús, armas, magias, equipamentos) ainda está em auditoria: ${esc(D.collection.status)}.</p></div>
  <div class="progress-line"><span class="chip">metas marcadas: <b id="c-goals">${gl}/${D.goals.length}</b></span><span class="chip">drops obtidos: <b id="c-gear">${got}/${D.gear.length}</b></span></div>
  <div class="panel">
    <h3>Metas transversais</h3>
    <p class="muted">Marque quando você considerar a meta cumprida. Títulos e requisitos exatos das conquistas ainda serão conferidos no painel oficial.</p>
    <div class="badges">${D.goals.map((g, k) => `<div class="badge-card"><input type="checkbox" id="gl-${esc(g.id)}" data-gear="${esc(g.id)}" ${state.gear[g.id] ? 'checked' : ''}><label for="gl-${esc(g.id)}"><span class="medal" aria-hidden="true">${k + 1}</span><span><b>${esc(g.title)}</b><small>${esc(g.id)}</small></span></label></div>`).join('')}</div>
    <p style="margin-top:12px">${link('official', 'Steam · conquistas oficiais')}</p>
  </div>
  <div class="panel">
    <h3>Drops prioritários</h3>
    <p>Marque depois de <b>obter</b> o item, não ao encontrar o inimigo. Atenção: a Pure Land desaparece depois do último trecho. Nomes podem variar na versão de PC; confira no jogo.</p>
    <div class="chests">${areas.map(a => `<div class="chestgroup"><h4><span>${esc(a)}</span><span>${D.gear.filter(g => g.area === a).length}</span></h4>${D.gear.filter(g => g.area === a).map(g => `<div class="drop"><input type="checkbox" id="dr-${esc(g.id)}" data-gear="${esc(g.id)}" ${state.gear[g.id] ? 'checked' : ''}><label for="dr-${esc(g.id)}">${CHEST}<span><b>${esc(g.item)}</b><small>de ${esc(g.enemy)} · ${esc(g.id)}</small></span></label></div>`).join('')}</div>`).join('')}</div>
    <p style="margin-top:8px">${link('grind', 'Tabela de drops')} · ${link('gear', 'Equipamentos e itens')}</p>
  </div>
  <div class="panel">
    <h3>Bestiário e armas</h3>
    <p>Derrote pelo menos um de cada espécie e confira o Guide antes de concluir cada dungeon. Deixe as invocações acontecerem quando for preciso (Ma Goblin) e use magia contra inimigos não corpóreos (Dark Funk, Specter). Registre o Pecard no farol. Cada arma precisa de orbes e forja; a espada final depende da Mana Magic dos dois conjuradores.</p>
    <p>${link('guide', 'Inventário completo por ID e região')} · ${link('steam', 'Guia de orbes e equipamentos (o acesso pode variar)')}</p>
  </div>`;
}

/* ---------- COLETA */
function renderLog(){
  return `<div class="sec-head"><div><span class="eyebrow">COLETA DE DADOS</span><h2>Diário de campanha</h2></div><p>Campanha local <code>${esc(state.runId)}</code> · corpus ${esc(D.version)}</p></div>
  <div class="consent"><b>Seus registros ficam só neste navegador.</b> Nada é enviado automaticamente, não há conta nem servidor de coleta. Exporte o JSON ao final de cada sessão se quiser guardar. Evite dados pessoais nas anotações. Pesquisa com outras pessoas exige consentimento, governança e, quando aplicável, apreciação ética.</div>
  <div class="panel diary">
    <h3>Novo registro</h3>
    <div class="assist"><div><b>A0</b> sem consulta</div><div><b>A1</b> mapa</div><div><b>A2</b> pistas gerais</div><div><b>A3</b> instrução explícita</div><div><b>A4</b> assistência personalizada por IA</div></div>
    <form id="record"><div class="fields">
      <label>Capítulo<select name="chapter">${D.chapters.map(c => `<option value="${c.id}" ${c.id === state.current ? 'selected' : ''}>${c.id} · ${esc(c.title)}</option>`).join('')}</select></label>
      <label>Tipo de evidência<select name="kind"><option>Relato prospectivo</option><option>Observação em vídeo/print</option><option>Relato retrospectivo</option><option>Correção documental</option><option>Hipótese</option><option>Indeterminado</option></select></label>
      <label>UCT ou bifurcação (ID)<input name="unit" type="text" placeholder="SOM-D-04-01 / B04"></label>
      <label>Data da sessão<input name="date" type="date"></label>
      <label>Assistência neste episódio<select name="assistance"><option value="I">Não informado</option><option value="A0">A0 · sem consulta</option><option value="A1">A1 · mapa</option><option value="A2">A2 · pistas gerais</option><option value="A3">A3 · instrução explícita</option><option value="A4">A4 · assistência personalizada por IA</option></select></label>
      <label>Avatar / IA<input name="avatar" type="text" placeholder="Randi, Primm, IA..."></label>
      <label>Tempo de sessão (min)<input name="minutes" type="number" min="0" step="any"></label>
      <label>Inimigos encontrados<input name="encounters" type="number" min="0"></label>
      <label>Inimigos derrotados<input name="kills" type="number" min="0"></label>
      <label>Contornados<input name="avoided" type="number" min="0"></label>
      <label>GP / níveis / HP / MP<input name="resources" type="text" placeholder="antes → depois"></label>
      <label class="full">Condição antecedente<textarea name="antecedent"></textarea></label>
      <label class="full">Resposta do jogador / evento automático<textarea name="response"></textarea></label>
      <label class="full">Consequência observada<textarea name="consequence"></textarea></label>
      <label class="full">Origem da solução (descoberta, instrução, experiência prévia)<input name="solutionOrigin" type="text"></label>
      <label class="full">Referência à evidência (nome de arquivo, timestamp, URL; sem dados pessoais)<input name="evidenceRef" type="text"></label>
      <label class="full">Decisão, divergência, evidência (arquivo ou timestamp) *<textarea name="note" required></textarea></label>
    </div><div class="actions"><button class="primary" type="submit">Salvar registro ✎</button></div></form>
  </div>
  <div class="panel">
    <h3>Consultas registradas manualmente (${state.assistance.length})</h3>
    <p class="muted">Só as consultas que você decidiu registrar pelo botão do Detonado; a ausência de registro não prova ausência de assistência.</p>
    ${state.assistance.length ? state.assistance.map(a => `<p style="margin:2px 0">${esc(a.chapter)} · ${esc(a.at)} · corpus ${esc(a.corpus)}</p>`).join('') : '<p class="muted">Nenhuma consulta registrada.</p>'}
    <h3 style="margin-top:18px">Registros (${state.records.length})</h3>
    ${state.records.length ? state.records.map(r => `<div class="record"><b>${esc(r.chapter)} · ${esc(r.kind)}</b> <small>${esc(r.date || 'sem data de sessão')}</small><br>${esc(r.unit)} · ${esc(r.avatar)} · ${esc(r.assistance || 'I')} · corpus ${esc(r.corpus || 'legado')}<br>${esc(r.note)}<br><span class="muted">${esc(r.antecedent)} → ${esc(r.response)} → ${esc(r.consequence)}</span><br><span class="muted">Tempo: ${esc(r.minutes || '—')} · encontros: ${esc(r.encounters || '—')} · derrotas: ${esc(r.kills || '—')} · contornados: ${esc(r.avoided || '—')} · recursos: ${esc(r.resources || '—')}</span><br><button type="button" class="btn small" data-delete="${esc(r.id)}">Excluir registro</button></div>`).join('') : '<p class="muted">Nenhuma observação local registrada.</p>'}
    <div class="actions"><button type="button" id="export">Exportar backup JSON</button><button type="button" id="csv">Exportar registros CSV</button><label class="btn">Importar backup<input id="import" type="file" accept=".json,application/json" class="sr"></label></div>
    <p class="muted">Importar substitui o estado local depois da confirmação. Não compartilhe arquivos com informações privadas.</p>
  </div>`;
}

/* ---------- MÉTODO E FONTES */
function renderSources(){
  return `<div class="sec-head"><div><span class="eyebrow">MÉTODO E FONTES</span><h2>Protocolo BGRE</h2></div><p>Behavioral Game Reverse Engineering: reconstruir o jogo a partir de fontes, jogar com registro e auditar as divergências. Metodologia completa da série: <a href="../metodologia/index.html">página da metodologia BGRE</a>.</p></div>
  <div class="panel">
    <h3>Reconstrução → campanha → auditoria</h3>
    <ol class="proto">
      <li>Identificar edição, plataforma e fontes específicas.</li>
      <li>Reconstruir previamente a campanha, a topologia, as bifurcações e as relações programadas.</li>
      <li>Registrar as alternativas não percorridas sem atribuí-las ao jogador.</li>
      <li>Durante a campanha, registrar respostas, resultados, duração e evidências, preservando IDs e versão.</li>
      <li>Auditar divergências, atualizar o corpus e exportar para análise científica.</li>
    </ol>
    <h4 style="margin-top:18px">Estados da evidência</h4>
    <div class="codes"><div><b>D</b>documental</div><div><b>R</b>retrospectivo</div><div><b>P</b>prospectivo</div><div><b>O</b>evidência audiovisual</div><div><b>H</b>hipótese</div><div><b>N</b>não ocorrido</div><div><b>I</b>indeterminado</div></div>
    <h4>Níveis de validação</h4>
    <div class="codes"><div><b>V0</b>candidata documental</div><div><b>V1</b>evidência individual</div><div><b>V2</b>replicação independente</div><div><b>V3</b>condições auditadas</div><div><b>VC</b>contestada</div></div>
    <p>Relações candidatas descrevem consequências programadas; por si sós, não demonstram funções comportamentais. Evidência de ocorrência não implica efeito reforçador ou punitivo. Identifique a origem da ação (jogador, avatar, IA do jogo, evento automático) e não confunda código ou atributo com repertório aprendido. Jogar com o guia aberto é uma condição de coleta: registre quando o consultar, porque a consulta pode alterar o comportamento.</p>
  </div>
  <div class="panel">
    <h3>Fontes e rastreabilidade</h3>
    <p>Referência principal para PC: Zerro0713 (2021), GameFAQs. Complementar: guia de sylardean na Steam Community (a página consultada exibia aviso de remoção/incompatibilidade). Steam oficial: inventário de conquistas. Neoseeker e SNES Maps ainda sem autoria verificada; o SNES Maps cobre o original de 1993 e não é usado como cartografia do remake. As referências de seção vêm do corpus 0.4 e ainda serão ligadas a cada afirmação. A interpretação BGRE não é atribuída aos autores dos guias, e a IA não é fonte factual.</p>
    ${Object.values(D.source_catalog).map(m => `<div class="source-entry ${m.author ? '' : 'pending'}"><b>${esc(m.author || 'Autoria não verificada')}${m.year ? ' (' + m.year + ')' : ''} — ${esc(m.title)}</b><span class="tagv">${esc(m.id)}</span><p style="margin:4px 0 0">${link(m.id)} · ${esc(m.version_scope)}<br><small>${esc(m.status)} · consulta ${esc(m.access_date)} · ${esc(m.role)}</small></p></div>`).join('')}
    <p class="muted">Textos de síntese e diagramas próprios; não reproduzimos guias de terceiros. Limites atuais: cartografia por sala, inventário integral por item e monstro e verificação dos requisitos de todas as conquistas. Este volume não garante 100%.</p>
  </div>`;
}

/* ---------------------------------------------------------------- menu-anel */
let ringSel = 0;
function buildRing(){
  $('#ring-items').innerHTML = TABS.map((t, k) => `<button type="button" class="ring-item" data-ring="${k}" aria-label="${esc(t.n)}">${ICON[t.id]}</button>`).join('');
  placeRing();
}
function placeRing(){
  const box = $('#ring'), w = box.clientWidth, mob = w < 420, rx = Math.min(180, w * .38), ry = mob ? 62 : 74, n = TABS.length;
  $$('.ring-item').forEach(b => {
    const k = +b.dataset.ring, a = -Math.PI / 2 + (k - ringSel) * 2 * Math.PI / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry, s = .72 + .38 * ((1 - Math.sin(a)) / 2);
    b.style.transform = `translate(${x}px,${y}px) scale(${s})`; b.style.zIndex = String(Math.round(100 - y)); b.style.opacity = String(.65 + .35 * ((1 - Math.sin(a)) / 2));
    b.classList.toggle('sel', k === ringSel); b.setAttribute('aria-current', k === ringSel && TABS[k].id === state.tab ? 'page' : 'false');
  });
  const t = TABS[ringSel];
  $('#ring-label').innerHTML = `<button type="button" class="btn ${t.id === state.tab ? '' : 'gold'}" data-ringopen="${ringSel}">${t.id === state.tab ? '● ' : '▶ Abrir '}${esc(t.n)}</button>`;
}
function rotate(d){ ringSel = (ringSel + d + TABS.length) % TABS.length; placeRing(); }

/* ---------------------------------------------------------------- bichinhos e partículas */
function meadow(){
  const m = $('#meadow'); m.setAttribute('aria-hidden', 'true'); m.removeAttribute('aria-label');
  const kinds = Object.keys(CRITTER), W = () => m.clientWidth || innerWidth;
  const count = innerWidth < 600 ? 3 : 5;
  for(let k = 0; k < count; k++){
    const kind = kinds[k % kinds.length], b = document.createElement('button');
    b.type = 'button'; b.className = 'critter'; b.tabIndex = -1; b.innerHTML = CRITTER[kind].svg; b.dataset.kind = kind;
    b.style.left = (8 + k * (84 / count) + Math.random() * 6) + '%'; if(kind === 'zunzum') b.style.bottom = '46px';
    m.appendChild(b);
  }
  if(REDUCE) return;
  setInterval(() => {
    const cs = $$('.critter', m), b = cs[Math.floor(Math.random() * cs.length)]; if(!b) return;
    const cur = parseFloat(b.style.left), nx = Math.max(2, Math.min(92, cur + (Math.random() * 30 - 15)));
    b.classList.toggle('flip', nx < cur); b.style.left = nx + '%';
  }, 1700);
  const motes = $('#motes');
  for(let k = 0; k < 18; k++){ const s = document.createElement('span'); s.className = 'mote'; s.style.left = Math.random() * 100 + '%'; s.style.animationDuration = (9 + Math.random() * 10) + 's'; s.style.animationDelay = (-Math.random() * 18) + 's'; const z = 4 + Math.random() * 8; s.style.width = s.style.height = z + 'px'; motes.appendChild(s); }
}
const CRITTER_LINES = ['+5 GP', '+1 EXP', 'oi!', '♪', '+12 GP', 'pulo!', '♥'];

/* ---------------------------------------------------------------- render e navegação */
function go(id){ if(D.chapters.some(c => c.id === id)){ state.current = id; state.tab = 'guide'; save(); render(); $('.tabbar').scrollIntoView({behavior:REDUCE ? 'auto' : 'smooth'}); } }
function tab(t, scroll = true){ state.tab = t; save(); render(); if(scroll) $('.tabbar').scrollIntoView({behavior:REDUCE ? 'auto' : 'smooth'}); }
function render(){
  const ref = D.chapters.find(c => c.id === D.campaign.current);
  $('#ref-title').textContent = ref?.title || D.campaign.current; $('#ref-party').textContent = D.campaign.party.join(' + '); $('#ref-go').dataset.go = D.campaign.current;
  $('#corpus-version').textContent = 'CORPUS ' + D.version;
  $('#footer-version').textContent = 'CRIACOM · BGRE-SOM · reconstrução documental v' + D.version + ' · ' + D.date;
  $('#local-chapter').textContent = chapter().id + ' · ' + chapter().title;
  cancelAnimationFrame(cycleRAF); cancelAnimationFrame(MG.raf);
  const funcs = {guide:renderGuide, atlas:renderAtlas, lab:renderLab, collection:renderCollection, log:renderLog, sources:renderSources};
  if(!funcs[state.tab]) state.tab = 'guide';
  $('#screen').innerHTML = funcs[state.tab]();
  $$('#tabs button').forEach(b => { const on = b.dataset.tab === state.tab; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
  ringSel = TABS.findIndex(t => t.id === state.tab); placeRing();
  if(state.tab === 'atlas') layoutTrail();
  if(state.tab === 'lab'){ countUp(); drawNet(); drawCycle(); MG.last = 0; MG.hits = []; mgStats(); mgLoop(); }
}
function updateChapterProgress(c){
  const n = doneCount(c), p = n / c.steps.length * 100;
  const f = $('#gfill'); if(f){ f.style.width = p + '%'; $('#gtxt').textContent = Math.round(p) + '%'; f.parentElement.setAttribute('aria-valuenow', n); $('#gnote').textContent = `${n}/${c.steps.length} etapas marcadas por você. Marcar uma etapa organiza a sua jogatina; não é evidência científica.`; }
  const mini = $(`[data-mini="${c.id}"] i`); if(mini) mini.style.width = p + '%';
  return n;
}

/* ---------------------------------------------------------------- eventos */
document.addEventListener('click', e => {
  const crit = e.target.closest('.critter');
  if(crit){ crit.classList.remove('jump'); void crit.offsetWidth; crit.classList.add('jump'); const r = crit.getBoundingClientRect(); pop(r.left + r.width / 2, r.top - 6, CRITTER_LINES[Math.floor(Math.random() * CRITTER_LINES.length)], 'gp'); return; }
  const way = e.target.closest('.way');
  if(way){ const on = way.getAttribute('aria-pressed') !== 'true'; $$(`.way[data-way="${way.dataset.way}"]`).forEach(w => w.setAttribute('aria-pressed', 'false')); way.setAttribute('aria-pressed', String(on)); return; }
  const nd = e.target.closest('#net .nd'); if(nd){ lightNet(nd); return; }
  const b = e.target.closest('button'); if(!b) return;
  if(b.id === 'dummy'){ mgHit(e); return; }
  if(b.id === 'mreset'){ MG.last = 0; MG.hits = []; mgStats(); return; }
  if(b.dataset.ring !== undefined){ const k = +b.dataset.ring; if(k === ringSel){ tab(TABS[k].id); } else { ringSel = k; placeRing(); tab(TABS[k].id, false); } return; }
  if(b.dataset.ringopen !== undefined){ tab(TABS[+b.dataset.ringopen].id); return; }
  if(b.id === 'ring-prev'){ rotate(-1); return; } if(b.id === 'ring-next'){ rotate(1); return; }
  if(b.dataset.region){ labRegion = b.dataset.region; $$('[data-region]').forEach(p => p.setAttribute('aria-pressed', String(p === b))); drawNet(); return; }
  if(b.dataset.cycle !== undefined){ labCycle = +b.dataset.cycle; $$('[data-cycle]').forEach(p => p.setAttribute('aria-pressed', String(p === b))); drawCycle(); return; }
  if(b.dataset.exposure){ state.assistance.push({id:newId(), chapter:b.dataset.exposure, at:new Date().toISOString(), corpus:D.version, type:'consulta declarada'}); save(); b.textContent = 'Consulta registrada ✓'; toast('Consulta ao guia registrada no seu navegador.'); return; }
  if(b.dataset.go) go(b.dataset.go);
  else if(b.dataset.tab) tab(b.dataset.tab);
  else if(b.id === 'corpusjson') download('som-corpus-' + D.version + '.json', JSON.stringify(D, null, 2), 'application/json');
  else if(b.id === 'matrixcsv'){ const keys = [...new Set(D.units.flatMap(Object.keys))]; download('som-contingencias-' + D.version + '.csv', '﻿' + [keys.join(','), ...D.units.map(r => keys.map(k => csvCell(r[k])).join(','))].join('\r\n'), 'text/csv'); }
  else if(b.id === 'export') download('som-bgre-backup.json', JSON.stringify({schema:'SOM-BGRE-2', corpus:D.version, state}, null, 2), 'application/json');
  else if(b.id === 'csv'){ const keys = ['id', 'chapter', 'kind', 'unit', 'date', 'avatar', 'assistance', 'solutionOrigin', 'evidenceRef', 'runId', 'corpus', 'minutes', 'encounters', 'kills', 'avoided', 'resources', 'antecedent', 'response', 'consequence', 'note', 'created']; download('som-registros.csv', '﻿' + [keys.join(','), ...state.records.map(r => keys.map(k => csvCell(r[k])).join(','))].join('\r\n'), 'text/csv'); }
  else if(b.dataset.delete && confirm('Excluir este registro local?')){ state.records = state.records.filter(r => r.id !== b.dataset.delete); save(); render(); }
});
document.addEventListener('keydown', e => {
  const nd = e.target.closest && e.target.closest('#net .nd');
  if(nd && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); lightNet(nd); return; }
  if(e.target.closest && e.target.closest('#ring') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')){ e.preventDefault(); rotate(e.key === 'ArrowLeft' ? -1 : 1); const lb = $('#ring-label button'); lb && lb.focus(); }
});
document.addEventListener('change', async e => {
  const t = e.target;
  if(t.dataset.check){
    state.checks[t.dataset.check] = t.checked; save();
    const c = D.chapters.find(c => c.step_ids.includes(t.dataset.check));
    if(c){ const n = updateChapterProgress(c); if(t.checked && n === c.steps.length) levelUp(c); }
  } else if(t.dataset.gear){
    state.gear[t.dataset.gear] = t.checked; save();
    const cg = $('#c-gear'), cl = $('#c-goals');
    if(cg) cg.textContent = D.gear.filter(g => state.gear[g.id]).length + '/' + D.gear.length;
    if(cl) cl.textContent = D.goals.filter(g => state.gear[g.id]).length + '/' + D.goals.length;
    if(t.checked){ const r = t.nextElementSibling.getBoundingClientRect(); pop(r.left + 30, r.top, D.goals.some(g => g.id === t.dataset.gear) ? '★ meta!' : '+ item!', 'gp'); }
  } else if(t.id === 'unitfilter') $('#units').innerHTML = unitTable(D.units.filter(u => t.value === 'all' || u.chapter === t.value));
  else if(t.id === 'import' && t.files.length){
    try{
      const o = JSON.parse(await t.files[0].text());
      if(!['SOM-BGRE-1', 'SOM-BGRE-2'].includes(o.schema) || !o.state || !Array.isArray(o.state.records) || typeof o.state.checks !== 'object' || typeof o.state.gear !== 'object') throw Error('formato inválido');
      if(confirm('Substituir os registros e checklists locais pelo backup?')){ state = {...state, ...migrate(o.state)}; if(!Array.isArray(state.assistance)) state.assistance = []; save(); render(); toast('Backup importado.'); }
    }catch(err){ alert('Não foi possível importar: ' + err.message); }
    t.value = '';
  }
});
document.addEventListener('submit', e => {
  if(e.target.id !== 'record') return;
  e.preventDefault();
  const r = Object.fromEntries(new FormData(e.target));
  r.id = newId(); r.created = new Date().toISOString(); r.corpus = D.version; r.runId = state.runId;
  state.records.push(r); save(); render(); toast('Registro salvo no seu navegador.');
});
document.addEventListener('keydown', e => { if(e.target.id === 'dummy' && e.key === ' ' && !e.repeat){ /* espaço já aciona o clique do botão */ } });
addEventListener('resize', debounce(() => { placeRing(); if(state.tab === 'atlas') layoutTrail(); if(state.tab === 'lab') drawNet(); }, 150));

/* ---------------------------------------------------------------- início */
(function init(){
  const lang = new URLSearchParams(location.search).get('lang');
  if(lang === 'en'){ $('#lang-note').hidden = false; $('#back-hub').href = '../index.html?lang=en'; }
  buildRing(); meadow(); render();
})();
