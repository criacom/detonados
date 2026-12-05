'use strict';
/* Detonados CRIACOM Nº 02 · Golden Axe Warrior
   Guia estático. Checklists e preferências ficam só no localStorage deste navegador.
   Os dados vêm de data/catalog.js, gerado por tools/build.py a partir do corpus editorial (não editar à mão). */
const D = window.GAW_DATA, C = D.config, V = document.getElementById('view');
const NS = 'criacom-gaw-progress-v1', SOUND_KEY = 'criacom-gaw-som';
const PROF = '../psg1/assets/img/professor/';
const ROMA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const R = (x, label) => /^https:\/\//.test(x || '') ? `<a href="${E(x)}" target="_blank" rel="noopener noreferrer">${E(label || x)}</a>` : E(x || 'ND');
const n = x => Number(x) || 0;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const cap = s => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
const store = { get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k, v){ try{ localStorage.setItem(k, v); }catch(e){} } };

/* ---------- progresso local (mesma chave e formato de backup da versão 0.1.x) */
let progress = {ra: [], rooms: [], blocks: []};
try{ const p = JSON.parse(store.get(NS)); if(p) for(const k of Object.keys(progress)) if(Array.isArray(p[k])) progress[k] = p[k].filter(x => typeof x === 'string'); }catch(e){}
const save = () => store.set(NS, JSON.stringify(progress));
function toggle(k, id){ const a = progress[k]; progress[k] = a.includes(id) ? a.filter(x => x !== id) : [...a, id]; save(); }
const has = (k, id) => progress[k].includes(id);

/* ---------- recortes do jogo usados como ícones e ornamentos */
const IMG = 'img/';
const ic = (file, cls = 'px', alt = '') => `<img class="${cls}" src="${IMG}${file}" alt="${E(alt)}"${alt ? '' : ' aria-hidden="true"'} loading="lazy">`;
const seal = ch => `<span class="seal" aria-hidden="true">${E(String(ch || '?').toUpperCase())}</span>`;
const ptitle = (t, orn) => `<div class="pagehead"><h1>${E(t)}</h1>${orn ? ic(orn, 'px orn') : ''}</div><hr class="rule">`;
const ITEMICON = [['dragon shield', 'dragonshield.png'], ['plate mail', 'platemail.png'], ['canoe', 'canoe.png'], ['speed shoes', 'boots.png'], ['shoes', 'boots.png'], ['rope', 'rope.png'], ['golden apple', 'inv-9.png'], ['feather', 'inv-10.png'], ['thief', 'key.png'], ['key', 'key.png'], ['long sword', 'inv-sword.png'], ['short sword', 'inv-sword.png'], ['flame sword', 'inv-sword.png']];
function itemIcon(name){ const s = String(name || '').toLowerCase(); const m = ITEMICON.find(([k]) => s.includes(k)); return m ? m[1] : null; }
const itemSlot = name => `<span class="icon-slot">${itemIcon(name) ? ic(itemIcon(name)) : seal(String(name)[0])}</span>`;

/* ---------- vocabulário */
const KIND = {
  ENT: ['column.png', 'Entrada'], C: ['', 'Combate'], K: ['key.png', 'Chave'], B: ['', 'Ponte / água'], I: ['swordbox.png', 'Item (baú)'],
  S: ['inv-11.png', 'Interruptor'], T: ['', 'Trecho especial (escuro, armadilha, ante-sala)'], E: ['', 'Bloco / Earth Magic'],
  W: ['', 'Warp'], Z: ['enemy-red.png', 'Chefe'], '?': ['', 'Sala a auditar']
};
const kindOf = k => KIND[k] || KIND['?'];
const kindIcon = k => kindOf(k)[0] ? ic(kindOf(k)[0]) : (k === '?' ? '<b style="font-size:1.4em;color:#ddd">?</b>' : '');
const KSW = {Z: 'background-image:url(img/lavatex.png)', B: 'background-image:url(img/seatex.png)', T: 'background:#111', E: 'background-image:url(img/rock.png)', W: 'background-image:url(img/sandtex.png);box-shadow:inset 0 0 0 3px #c03ad6', '?': 'background:#3a3a3a', ENT: 'background-image:url(img/sandtex.png);box-shadow:inset 0 0 0 3px #fff'};
const kindSwatch = k => kindOf(k)[0] ? `<span class="icon-slot" style="width:22px;height:22px;background:#000">${ic(kindOf(k)[0])}</span>` : `<span class="sw" style="${KSW[k] || 'background-image:url(img/sandtex.png)'}"></span>`;
const LABTEX = {1: 'sandtex.png', 2: 'rock.png', 3: 'sandtex.png', 4: 'rock.png', 5: 'seatex.png', 6: 'rock.png', 7: 'lavatex.png', 8: 'seatex.png', 9: 'seatex.png', 10: 'lavatex.png'};
const labStatus = l => C.completed_research_labs.includes(l.id) ? ['done', 'Pesquisa: concluído (relato)'] : l.id === C.checkpoint_lab ? ['next', 'Checkpoint da pesquisa'] : ['pro', 'Documental prospectivo'];
const raBy = id => D.ra.find(x => x.ra_id === id);
const POSES = ['professor-ideia', 'professor-apontando', 'professor-pensando', 'professor-duvida', 'professor-hmm', 'professor-piscando', 'professor-cafe', 'professor-joinha'];
const pose = key => POSES[[...String(key)].reduce((a, c) => a + c.charCodeAt(0), 0) % POSES.length];
const profImg = (p, cls = 'prof', alt = '') => `<img class="${cls}" src="${PROF}${p}.webp" alt="${E(alt)}"${alt ? '' : ' aria-hidden="true"'} onerror="this.remove()">`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];
function cellMark(ps){
  if(!ps.length) return '';
  const lab = ps.find(x => x.lab);
  if(lab) return `<span class="mk">${ROMA[lab.lab]}</span>`;
  const p = ps.find(x => x.tipo === 'cidade') || ps[0];
  if(p.tipo === 'cidade') return '<span class="mk town">C</span>';
  if(p.tipo === 'marco') return '<span class="mk st">★</span>';
  const a = p.alvo.toLowerCase();
  return /heart/.test(a) ? ic('heart.png') : /pot/.test(a) ? ic('pot.png') : /mail/.test(a) ? ic('platemail.png') : '<span class="mk q">?</span>';
}

/* ---------- lightbox para as telas do jogo */
function lightbox(src, cap){
  const d = document.createElement('div'); d.className = 'lb'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', cap || 'Imagem ampliada');
  d.innerHTML = `<figure style="margin:0"><img src="${E(src)}" alt="${E(cap || '')}"><p>${E(cap || '')} · clique para fechar</p></figure>`;
  const close = () => { d.remove(); document.removeEventListener('keydown', esc); };
  const esc = ev => { if(ev.key === 'Escape') close(); };
  d.onclick = close; document.addEventListener('keydown', esc); document.body.appendChild(d); blip(660, .05);
}
document.addEventListener('click', ev => { const f = ev.target.closest('[data-zoom]'); if(f){ ev.preventDefault(); lightbox(f.dataset.zoom, f.dataset.cap); } });
const shot = (file, cap, extra = '') => `<button type="button" class="shot" data-zoom="${IMG}${file}" data-cap="${E(cap)}" ${extra}><img src="${IMG}${file}" alt="${E(cap)}" loading="lazy"><figcaption>${E(cap)}</figcaption></button>`;

/* ======================================================================
   INÍCIO: a capa branca quadriculada
   ====================================================================== */
let stageOff = null;
function stopStage(){ if(stageOff){ stageOff(); stageOff = null; } }
function home(){
  const rooms = C.labs.reduce((a, l) => a + l.rooms.length, 0), done = C.completed_research_labs.length;
  const cp = C.labs.find(l => l.id === C.checkpoint_lab);
  V.innerHTML = `<div class="view">
  <section class="cover" aria-label="Capa do volume">
    <div class="cover-top"><span class="p1">Para 1<br>jogador</span><span class="seal" style="font-size:1.5rem" title="Detonados CRIACOM, número 02">02</span></div>
    <h1>Golden Axe<br>Warrior</h1>
    <p class="excl">Para uso exclusivo no Detonados CRIACOM · detonado + laboratório</p>
    <p class="mega">${rooms} SALAS</p>
    <div class="stage" id="stage">
      <div class="layer l-sil" data-depth="6"></div>
      <div class="layer l-shot" data-depth="14" style="left:3%;top:38%;--r:-7deg"><span class="tape"></span>${shot('shot-lava.webp', 'Labirinto de lava')}</div>
      <div class="layer l-shot keep" data-depth="18" style="left:19%;top:56%;--r:5deg"><span class="tape"></span>${shot('shot-inventory.webp', 'Inventário')}</div>
      <div class="layer l-shot" data-depth="10" style="left:41%;top:0%;--r:6deg"><span class="tape"></span>${shot('shot-temple.webp', 'Templo no mar')}</div>
      <div class="layer l-war" data-depth="26"><img src="${IMG}art-cutout.webp" alt="Arte original da caixa: o guerreiro de capacete com chifres, capa vermelha e escudo, com um esqueleto e um castelo ao fundo"></div>
      <div class="layer l-logo" data-depth="34"><img src="${IMG}logo.webp" alt="Logotipo pixelado da tela de abertura"></div>
      <div class="layer l-burst" data-depth="40"><button type="button" class="burst spin" id="burst"><span>Possui banco de dados para salvar até ${D.ra.length} conquistas!</span></button></div>
      <div class="layer l-note" data-depth="30"><p class="slant">Este detonado contém análises comportamentais. A não leitura do laboratório poderá prejudicar a diversão no mesmo.</p></div>
      <div class="layer l-mini" data-depth="44"><img src="${IMG}hero-temple.png" alt=""></div>
    </div>
    <div class="cover-foot"><span class="cond fine">Master System · SEGA 1991 · edição brasileira Tec Toy</span><a class="press" href="#guia">PRESS START ▶</a><span class="cond fine">Action RPG</span></div>
  </section>

  <div class="vine"></div>

  <section class="hud" aria-label="Save da campanha de referência">
    <img class="cand" src="${IMG}candelabra.png" alt="Candelabro dos cristais, recortado do HUD do jogo">
    <div>
      <p class="kicker" style="color:#55ffff">Save 001 · campanha de referência · Lab ${ROMA[C.checkpoint_lab]}</p>
      <h3>${E(C.checkpoint_title)}</h3>
      <p class="fine">${E(C.checkpoint)}</p>
      <img class="lbl" src="${IMG}life.png" alt="LIFE">
      <div class="hearts" aria-label="${done} de 10 labirintos concluídos em relato">${C.labs.map(l => `<img class="${C.completed_research_labs.includes(l.id) ? '' : 'off'}" src="${IMG}heart.png" alt="" title="Lab ${ROMA[l.id]}">`).join('')}</div>
      <p class="fine" style="margin-top:.4rem">${done}/10 labirintos concluídos em relato. É a trajetória da pesquisa, não o seu progresso.</p>
      <a class="btn small" href="#guia/${C.checkpoint_lab}">Continuar em ${E(cp ? cp.local : '')} · Lab ${ROMA[C.checkpoint_lab]} ▶</a>
    </div>
  </section>

  ${notice(C.notice)}

  <section class="section boxrow">
    <div>
      <button type="button" class="box3d" id="box3d" aria-label="Virar a caixa: frente e verso da edição brasileira">
        <div class="inner"><div class="face"><img src="${IMG}capa-frente.webp" alt="Frente da caixa brasileira de Golden Axe Warrior (Tec Toy)"></div><div class="face back"><img src="${IMG}capa-verso.webp" alt="Verso da caixa brasileira de Golden Axe Warrior (Tec Toy)"></div></div>
      </button>
      <p class="flip-hint">clique para virar a caixa ↻</p>
    </div>
    <div>
      <p class="kicker">No verso da caixa</p>
      <h2>Nove cristais, dez labirintos e um machado</h2>
      <hr class="rule">
      <p>Death Adder roubou os cristais que protegiam o reino e os espalhou por labirintos. Para chegar até ele, o herói atravessa o mundo, entra em cada labirinto e sai de lá com um instrumento novo: machado, tocha, corda, canoa, botas, sino, navio, chave e balão. Cada instrumento abre caminhos que antes estavam fechados.</p>
      <p>Este volume acompanha essa aventura de duas formas. O <b>detonado</b> mostra o que fazer em cada sala. O <b>laboratório</b> mostra o que o jogo programa em cada sala: o que está presente, o que o jogador faz e o que vem depois.</p>
      <div class="versos section" style="margin-top:1rem">
        <div class="shots">${shot('title.webp', 'Tela de abertura')}${shot('intro.webp', 'Introdução')}</div>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:.6rem">
          ${[[C.labs.length, 'labirintos', 'column.png'], [rooms, 'posições de salas', 'key.png'], [D.ra.length, 'conquistas · 600 pts', 'heart-gold.png'], [D.mechanics.length, 'mecanismos', 'pot.png']].map(f => `<div class="stat"><small>${ic(f[2])}</small><b data-count="${f[0]}">${f[0]}</b><em>${f[1]}</em></div>`).join('')}
        </div>
      </div>
    </div>
  </section>

  <div class="vine"></div>

  <section class="section">
    <h2>Selecione o cartucho</h2><hr class="rule">
    <div class="menu">
      ${[['#guia', '01', 'Detonado', 'inv-sword.png', 'Os dez labirintos sala por sala, com o laboratório do Professor em cada passo.'],
         ['#mundo', '02', 'Atlas', 'parchment.png', 'O mapa do mundo em pergaminho: segredos, pendências e a rota depois do Lab IV.'],
         ['#ra', '03', 'Conquistas', 'heart-gold.png', `As ${D.ra.length} do RetroAchievements, com filtros e checklist local.`],
         ['#bestiario', '04', 'Bestiário', 'enemy-red.png', `${D.bestiary.length} famílias de monstros e ${D.inventory.length} itens do arsenal.`],
         ['#lab', '05', 'Laboratório', 'candelabra.png', 'Entre na rede das contingências! O banco BGRE aberto, em construção.', 'hot'],
         ['#dados', '06', 'Dados e fontes', 'pot.png', 'Exportações JSON, fontes, versões e limites desta edição.']
        ].map(c => `<a class="cart ${c[5] || ''}" href="${c[0]}"><span class="no">Nº ${c[1]}</span><span class="ico">${ic(c[3])}</span><span><b>${c[2]}</b><small>${c[4]}</small></span></a>`).join('')}
    </div>
  </section>
  <div class="rocks section" aria-hidden="true"></div>
  </div>`;
  countUp();
  const box = $('#box3d'); box.onclick = () => { box.classList.toggle('flip'); blip(box.classList.contains('flip') ? 523 : 392, .08); };
  $('#burst').onclick = () => { const m = pick(D.mechanics); toast(`${m.id}: ${m.operacao} → ${m.produto_programado}`); jingle([523, 659, 784]); };
  // parallax da colagem
  const st = $('#stage'); if(!st || reduce) return;
  const layers = $$('.layer', st);
  const move = ev => {
    const r = st.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
    layers.forEach(l => { const d = n(l.dataset.depth); l.style.transform = `translate(${-x * d}px,${-y * d}px)`; });
  };
  const sc = () => { const y = window.scrollY; layers.forEach(l => { if(l.classList.contains('l-sil')) l.style.transform = `translateY(${y * .08}px)`; }); };
  st.addEventListener('pointermove', move); window.addEventListener('scroll', sc, {passive: true});
  stageOff = () => { window.removeEventListener('scroll', sc); };
}
function countUp(){
  $$('[data-count]').forEach(el => {
    const tgt = n(el.dataset.count); if(reduce || !tgt) return;
    let i = 0; const steps = 14;
    const iv = setInterval(() => { i++; el.textContent = Math.round(tgt * i / steps); if(i >= steps) clearInterval(iv); }, 45);
  });
}

/* ---------- som 8-bit (desligado por padrão) */
let soundOn = store.get(SOUND_KEY) === '1', actx = null;
function blip(f = 660, d = .07, type = 'square', v = .05){
  if(!soundOn) return;
  try{
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = v;
    o.connect(g); g.connect(actx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d); o.stop(actx.currentTime + d + .02);
  }catch(e){}
}
const jingle = notes => notes.forEach((f, i) => setTimeout(() => blip(f, .09), i * 85));
function setSound(on){ soundOn = on; store.set(SOUND_KEY, on ? '1' : '0'); const b = $('#sound'); b.setAttribute('aria-pressed', on); b.textContent = '♪ som: ' + (on ? 'on' : 'off'); }
$('#sound').onclick = () => { setSound(!soundOn); jingle([523, 659, 784]); };
setSound(soundOn);

let toastT = 0;
function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }

function tbl(rows, fields){
  if(!rows.length) return '<p class="fine">Nenhum registro.</p>';
  return `<div class="tablewrap"><table><thead><tr>${fields.map(f => `<th scope="col">${E(f[1])}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${fields.map(f => `<td>${/^(fonte|localizador|fonte_localizador)$/.test(f[0]) ? R(r[f[0]]) : E(r[f[0]] ?? 'ND')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function download(name, obj){
  const url = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2) + '\n'], {type: 'application/json'}));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const notice = t => `<div class="notice"><b>⚠</b> ${E(t)}</div>`;

/* ======================================================================
   DETONADO
   ====================================================================== */
function guide(){
  const order = [...C.labs];
  V.innerHTML = `<div class="view">
    ${ptitle('Detonado', 'inv-sword.png')}
    <p class="muted">Rota convencional de referência pelos dez labirintos. A ordem alternativa VII → VIII → VI (speedrun) fica registrada como rota distinta, ainda a auditar.</p>
    ${notice(C.notice)}
    <div class="panel"><h2><span class="pip"></span>A escada de ferramentas</h2>
      <p class="fine">Cada labirinto entrega um instrumento que muda o que o mundo permite fazer. Clique para ir direto.</p>
      <div class="ladder">${order.map((l, i) => `${i ? '<span class="ar">▶</span>' : ''}<a href="#guia/${l.id}" title="${E(l.title)}"><span class="rn">${ROMA[l.id]}</span>${itemSlot(l.item)}<span>${E(l.item)}</span></a>`).join('')}</div>
    </div>
    <div class="section fases">${order.map(l => { const st = labStatus(l); return `<a class="fase ${l.id === C.checkpoint_lab ? 'now' : ''}" href="#guia/${l.id}">
      <div class="thumb" style="background-image:url(img/${LABTEX[l.id]})"><span class="rn">${ROMA[l.id]}</span><span class="itm">${itemIcon(l.item) ? ic(itemIcon(l.item)) : seal(l.item[0])}</span></div>
      <div class="meta"><span class="kicker">Lab ${ROMA[l.id]} · ${E(l.local)}</span><b>${E(l.title)}</b>${E(l.item)} · chefe: ${E(l.boss)}<br><small class="fine">${l.rooms.length} posições · ${l.route.length ? 'rota sala a sala' : 'blocos de resolução'}</small><br><span class="badge ${st[0]}">${st[1]}</span></div></a>`; }).join('')}</div>
    <section class="section panel red"><h2><span class="pip"></span>Antes de Death Adder</h2>
      <p>A conquista <b>Fireproof Warrior Prince</b> exige uma campanha separada da atual: consulte o RA #62658 antes de começar. Não adquirir as melhorias proibidas nem a Water Magic, e não presumir outras exceções sem verificar.</p>
      <div class="row">${R('https://retroachievements.org/achievement/62658', 'RA #62658 ↗')} <a class="btn small" href="#ra">Checklist de conquistas</a> <a class="btn small" href="#mundo">Segredos do mundo</a></div>
    </section></div>`;
}

let dun = null;
function dungeon(id){
  const l = C.labs.find(x => x.id === id); if(!l){ guide(); return; }
  const cols = Math.max(...l.rooms.map(r => r.col)), rows = Math.max(...l.rooms.map(r => r.row));
  const at = {}; l.rooms.forEach(r => at[r.col + ',' + r.row] = r);
  const routeIds = l.route.map(r => r.sala_id);
  let cells = '';
  for(let y = 1; y <= rows; y++) for(let x = 1; x <= cols; x++){
    const r = at[x + ',' + y];
    cells += r ? `<button type="button" class="room ${has('rooms', r.id) ? 'visited' : ''} ${routeIds.includes(r.id) ? 'onroute' : ''}" data-room="${E(r.id)}" data-kind="${E(r.kind)}" aria-label="Sala ${E(r.label)}, ${E(kindOf(r.kind)[1])}"><span class="ri">${kindIcon(r.kind)}</span><span>${E(r.label)}</span></button>` : '<span class="empty"></span>';
  }
  const kindsHere = [...new Set(l.rooms.map(r => r.kind))];
  const st = labStatus(l);
  const depTypes = [...new Set(l.edges.length ? D.dependencies.filter(d => n(d.lab) === id).map(d => depColor(d.tipo)[1]) : [])];
  V.innerHTML = `<div class="view">
    <div class="row"><a class="btn small" href="#guia">◀ Todos os labirintos</a>${id > 1 ? `<a class="btn small" href="#guia/${id - 1}">◀ Lab ${ROMA[id - 1]}</a>` : ''}${id < 10 ? `<a class="btn small" href="#guia/${id + 1}">Lab ${ROMA[id + 1]} ▶</a>` : ''}</div>
    <div class="dun-head section">
      <div><p class="kicker">Labyrinth ${ROMA[id]} · ${E(l.local)} · <span class="badge ${st[0]}">${st[1]}</span></p><h1>${E(l.title)}</h1>
      <p class="row" style="gap:.4rem">${itemSlot(l.item)} Recompensa: <b>${E(l.item)}</b> · Chefe: <b>${E(l.boss)}</b></p></div>
      <div class="row">${R(l.map_url, 'Mapa original ↗')} ${R(l.guide_url, 'Walkthrough de referência ↗')}</div>
    </div>
    ${notice(l.route.length ? 'Rota editorial sala a sala; confira direções e warps no jogo. Visitar uma sala no mapa não comprova desbloqueio no RA.' : 'Mapa posicional candidato e blocos de resolução. Ainda não há rota sala a sala validada; consulte mapa e guia originais. Adjacência visual não é passagem.')}
    <div class="split">
      <div class="panel">
        <div class="row" style="justify-content:space-between"><h2 style="margin:0"><span class="pip"></span>Mapa da masmorra <span class="badge" id="roomCount">${l.rooms.filter(r => has('rooms', r.id)).length}/${l.rooms.length}</span></h2>
        ${D.dependencies.some(d => n(d.lab) === id) ? '<button type="button" class="chip" id="depToggle" aria-pressed="false">mostrar dependências</button>' : ''}</div>
        ${l.route.length ? `<div class="player"><button type="button" class="btn small red" id="play">▶ Percorrer a rota</button><button type="button" class="btn small" id="prevStep">◀</button><button type="button" class="btn small" id="nextStep">▶</button><span class="step" id="stepLbl">passo 0/${l.route.length}</span></div>` : ''}
        <div class="board" id="board"><div class="rocks"></div><div class="floor"><div class="mapgrid" id="mapgrid" style="grid-template-columns:repeat(${cols},minmax(0,1fr));max-width:${Math.min(640, cols * 92)}px">${cells}<img class="avatar" id="avatar" src="img/hero-temple.png" alt="" aria-hidden="true"></div></div><div class="rocks"></div></div>
        <div class="legend">${kindsHere.map(k => `<span>${kindSwatch(k)}${E(kindOf(k)[1])}</span>`).join('')}${l.route.length ? '<span><i style="background:#49c6ff"></i>na rota 100%</span>' : ''}</div>
        <div class="legend" id="depLegend" hidden>${depTypes.map(t => `<span><i style="background:${DEPC[t]}"></i>${E(t)}</span>`).join('')}</div>
        <p class="fine" style="margin-top:.6rem">Esquema próprio construído a partir da tabela de posições; não reproduz a arte do jogo. Use o mouse ou as setas do teclado para mover o cursor pelas posições.</p>
      </div>
      <div class="panel detail" id="roomDetail"></div>
    </div>
    ${l.route.length ? `<section class="section panel"><h2><span class="pip"></span>Rota 100% candidata</h2><p class="fine">Sequência editorial até o chefe; não inclui necessariamente o retorno à saída.</p>
      <div class="route" id="routeChips">${l.route.map((r, i) => `${i ? '<span class="ar">▶</span>' : ''}<button type="button" data-step="${i}" data-room="${E(r.sala_id)}" title="${E(r.tipo_visita)}">${E(r.sala_id.split('-').pop().replace('R', ''))}</button>`).join('')}</div>
      <details style="margin-top:.8rem"><summary class="kicker" style="cursor:pointer">Direções e estatuto de cada passagem</summary>${tbl(l.edges, [['origem', 'De'], ['destino', 'Para'], ['direcao', 'Direção'], ['estatuto', 'Estatuto'], ['fontes', 'Fontes']])}</details></section>` : ''}
    ${l.blocks.length ? `<section class="section panel scroll-blocks"><h2><span class="pip"></span>Blocos de resolução</h2><p class="fine">Sínteses documentais prospectivas: cada bloco agrupa vários passos e não é uma ocorrência observada.</p>${l.blocks.map(b => `<label class="checkrow"><input type="checkbox" data-check="blocks" data-id="${E(b.id)}" ${has('blocks', b.id) ? 'checked' : ''}><div><strong>${E(b.ordem)} · ${E(b.bloco)}</strong><p style="margin:.2rem 0">${E(b.descricao)}</p><small class="fine">${R(b.fonte, 'Fonte ↗')} · ${E(b.estatuto)}</small></div></label>`).join('')}</section>` : ''}
    <section class="section panel gold"><h2><span class="pip"></span>Conquistas ligadas a este labirinto</h2>${l.ra.map(raBy).filter(Boolean).map(raRow).join('')}<p class="fine">Os nomes são rótulos analíticos, não necessariamente os títulos oficiais. Confira os critérios nos links.</p></section>
  </div>`;
  dun = {l, at, routeIds, step: -1, timer: 0, sel: null, deps: false};
  $('#mapgrid').addEventListener('click', ev => { const b = ev.target.closest('[data-room]'); if(b) selectRoom(b.dataset.room); });
  const rc = $('#routeChips'); if(rc) rc.addEventListener('click', ev => { const b = ev.target.closest('[data-step]'); if(b){ stopPlay(); goStep(n(b.dataset.step)); } });
  if($('#play')){ $('#play').onclick = togglePlay; $('#prevStep').onclick = () => { stopPlay(); goStep(Math.max(0, dun.step - 1)); }; $('#nextStep').onclick = () => { stopPlay(); goStep(Math.min(l.route.length - 1, dun.step + 1)); }; }
  const dt = $('#depToggle'); if(dt) dt.onclick = () => { dun.deps = !dun.deps; dt.classList.toggle('on', dun.deps); dt.setAttribute('aria-pressed', dun.deps); $('#depLegend').hidden = !dun.deps; drawDeps(); };
  selectRoom(routeIds[0] || l.rooms[0].id, true);
}
const DEPC = {'chave': '#E0A800', 'interruptor': '#FF5555', 'ponte': '#AA5500', 'warp': '#FF55FF', 'Earth': '#55FF55', 'Canoe': '#55FFFF', 'outro': '#AAAAAA'};
function depColor(t){ const s = String(t); const k = /warp/i.test(s) ? 'warp' : /earth/i.test(s) ? 'Earth' : /chave/i.test(s) ? 'chave' : /interruptor/i.test(s) ? 'interruptor' : /ponte/i.test(s) ? 'ponte' : /canoe/i.test(s) ? 'Canoe' : 'outro'; return [DEPC[k], k]; }
function placeAvatar(id, instant){
  const av = $('#avatar'), b = $(`#mapgrid [data-room="${CSS.escape(id)}"]`); if(!av || !b) return;
  const g = $('#mapgrid');
  const w = b.offsetWidth * .62;
  const left = b.offsetLeft + (b.offsetWidth - w) / 2, top = b.offsetTop + b.offsetHeight * .1;
  const prev = parseFloat(av.style.left || '0');
  if(!instant){
    av.classList.toggle('flip', left < prev - 1);
    av.classList.add('walk'); clearTimeout(av._t); av._t = setTimeout(() => av.classList.remove('walk'), 460);
  }else av.style.transition = 'none';
  av.style.width = w + 'px'; av.style.left = left + 'px'; av.style.top = top + 'px';
  if(instant){ void av.offsetWidth; av.style.transition = ''; }
  g.dataset.cur = id;
}
function selectRoom(id, instant){
  const {l} = dun, r = l.rooms.find(x => x.id === id); if(!r) return;
  dun.sel = id;
  $$('#mapgrid .room').forEach(b => b.classList.toggle('sel', b.dataset.room === id));
  placeAvatar(id, instant);
  if(!instant) blip(r.kind === 'Z' ? 196 : r.kind === 'I' ? 988 : 660, .05);
  $('#roomDetail').innerHTML = roomDetail(l, r);
  const mk = $('#roomDetail [data-roommark]');
  if(mk) mk.onclick = () => { toggle('rooms', id); $$('#mapgrid .room').forEach(b => b.classList.toggle('visited', has('rooms', b.dataset.room))); $('#roomCount').textContent = l.rooms.filter(x => has('rooms', x.id)).length + '/' + l.rooms.length; mk.textContent = has('rooms', id) ? '✓ Visitada (desmarcar)' : 'Marcar sala como visitada'; blip(has('rooms', id) ? 880 : 330); };
  const fold = $('#roomDetail .labfold'); if(fold) fold.addEventListener('toggle', () => { if(fold.open) jingle([523, 784, 1047]); });
  if(dun.deps) drawDeps();
}
function roomDetail(l, r){
  const ops = l.operations.filter(x => x.sala_id === r.id), ra = D.ra_links.filter(x => x.sala_id === r.id);
  const deps = D.dependencies.filter(d => d.origem === r.id || d.destino === r.id);
  const steps = l.route.map((x, i) => x.sala_id === r.id ? i + 1 : 0).filter(Boolean);
  const k = kindOf(r.kind);
  const o0 = ops[0];
  const tease = ops.length
    ? `${ops.length} ${ops.length > 1 ? 'relações mapeadas' : 'relação mapeada'}. Depois de “${E(o0.resposta_composta)}”, o que o jogo programa? Abra o caderno do Professor.`
    : deps.length ? `Esta sala participa de ${deps.length} dependência(s). O que precisa acontecer antes de passar por aqui?` : 'Sala ainda sem relações mapeadas. O Professor deixou uma pergunta em aberto…';
  return `<p class="kicker">${E(r.id)} · posição ${r.col},${r.row}</p>
    <h2><span class="legend" style="margin:0">${kindSwatch(r.kind)}</span>Sala ${E(r.label)}</h2>
    <p><span class="badge">${E(k[1])}</span> ${steps.length ? `<span class="badge pro">rota 100%: passo ${steps.join(', ')}</span>` : ''}</p>
    <p class="guide-text">${E(cap(r.note))}.${r.product ? ` <b>Resultado:</b> ${E(r.product)}.` : ''}</p>
    <dl class="kv"><dt>Estatuto</dt><dd>${E(r.status)}</dd><dt>Fonte</dt><dd>${R(r.source, 'mapa / guia ↗')}</dd></dl>
    <details class="labfold"><summary>${profImg(pose(r.id), 'prof')}<span class="t">Laboratório do Professor</span><span class="tease">${tease}</span></summary>
      <div class="in">
        <p class="fine" style="color:#cfefff">Cada ficha lê a sala como uma oportunidade composta: o que está presente (antecedente), o que se faz (resposta) e o que o jogo programa em seguida (consequência). É reconstrução documental, não registro de jogada; um produto potencialmente reforçador não demonstra reforçamento.</p>
        ${ops.map(o => `<div class="arc"><div class="n a"><small>ANTECEDENTE</small>${E(o.antecedente)}</div><div class="ar">▶</div><div class="n r"><small>RESPOSTA</small>${E(o.resposta_composta)}</div><div class="ar">▶</div><div class="n c"><small>CONSEQUÊNCIA PROGRAMADA</small>${E(o.produto)}</div></div>
          <p class="arc-meta"><b>${E(o.id)}</b> · etapa ${E(o.etapa_candidata)} · resolução ${E(o.resolucao)} · camada ${E(o.camada)} · mecanismos ${E(o.mecanismos)} · fontes ${E(o.fontes)}<br>${E(o.estatuto)}</p>`).join('')}
        ${deps.length ? `<p class="kicker" style="color:var(--c)">Dependências</p><ul class="fine" style="color:#ddd">${deps.map(d => `<li><b style="color:${depColor(d.tipo)[0]}">${E(d.tipo)}</b>: ${E(d.origem)} → ${E(d.destino)} <span class="fine">(${E(d.estatuto)})</span></li>`).join('')}</ul>` : ''}
        ${ra.length ? `<p class="kicker" style="color:var(--c)">RetroAchievements</p><ul class="fine" style="color:#ddd">${ra.map(x => { const a = raBy(x.ra_id); return `<li>${R(a?.fonte, '#' + x.ra_id)} ${E(a?.rotulo_analitico || '')}: ${E(x.relacao)}</li>`; }).join('')}</ul>` : ''}
        ${!ops.length && !deps.length ? `<p>Ainda não há relações individualizadas para esta posição. Nos labirintos VI–X o banco guarda posições e blocos de resolução; as fichas por sala entram em releases futuras.</p>` : ''}
      </div></details>
    <button type="button" class="btn small" data-roommark="${E(r.id)}">${has('rooms', r.id) ? '✓ Visitada (desmarcar)' : 'Marcar sala como visitada'}</button>`;
}
function goStep(i){
  const {l} = dun; if(!l.route[i]) return;
  dun.step = i;
  selectRoom(l.route[i].sala_id);
  $$('#routeChips [data-step]').forEach(b => b.classList.toggle('cur', n(b.dataset.step) === i));
  $('#stepLbl').textContent = `passo ${i + 1}/${l.route.length} · ${l.route[i].tipo_visita}`;
}
function togglePlay(){
  if(dun.timer){ stopPlay(); return; }
  $('#play').textContent = '⏸ Pausar';
  if(dun.step >= dun.l.route.length - 1) dun.step = -1;
  const tick = () => { if(dun.step >= dun.l.route.length - 1){ stopPlay(); jingle([523, 659, 784, 1047]); toast('Chefe alcançado na rota editorial'); return; } goStep(dun.step + 1); };
  tick(); dun.timer = setInterval(tick, 1300);
}
function stopPlay(){ if(!dun) return; clearInterval(dun.timer); dun.timer = 0; const p = $('#play'); if(p) p.textContent = '▶ Percorrer a rota'; }
function drawDeps(){
  const g = $('#mapgrid'); if(!g) return; $$('.deps', g).forEach(s => s.remove());
  if(!dun.deps) return;
  const ctr = id => { const b = $(`[data-room="${CSS.escape(id)}"]`, g); return b ? [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2] : null; };
  const ds = D.dependencies.filter(d => n(d.lab) === dun.l.id);
  const W = g.offsetWidth, H = g.offsetHeight;
  const cols = [...new Set(ds.map(d => depColor(d.tipo)[0]))];
  let s = `<svg class="deps" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs>${cols.map((c, i) => `<marker id="ah${i}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z" fill="${c}"/></marker>`).join('')}</defs>`;
  ds.forEach((d, i) => {
    const a = ctr(d.origem), b = ctr(d.destino); if(!a || !b) return;
    const c = depColor(d.tipo)[0], mi = cols.indexOf(c), off = (i % 3 - 1) * 5;
    const mx = (a[0] + b[0]) / 2 + off * 2, my = (a[1] + b[1]) / 2 - 14 + off;
    const hi = dun.sel && (d.origem === dun.sel || d.destino === dun.sel);
    s += `<path d="M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}" fill="none" stroke="#000" stroke-width="${hi ? 8 : 6}" opacity=".7"/><path d="M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}" fill="none" stroke="${c}" stroke-width="${hi ? 4 : 2.5}" stroke-dasharray="${hi ? '0' : '6 4'}" marker-end="url(#ah${mi})"/>`;
  });
  g.insertAdjacentHTML('beforeend', s + '</svg>');
}
function raRow(r){
  return `<label class="checkrow"><input type="checkbox" data-check="ra" data-id="${E(r.ra_id)}" ${has('ra', r.ra_id) ? 'checked' : ''}><div><strong>${E(r.rotulo_analitico)}</strong><br><span class="fine">${E(r.criterio_parafraseado)} · ${E(r.local_provisorio)} · ${R(r.fonte, 'RA #' + r.ra_id + ' ↗')}</span></div><span class="badge" style="color:var(--y);border-color:var(--o)">${E(r.pontos)} pts</span></label>`;
}

/* ======================================================================
   ATLAS
   ====================================================================== */
let atlas = null;
const COLS = 'ABCDEFGHIJKLMNO';
function worldPoints(){
  const pts = [];
  D.pois.forEach(p => pts.push({coord: p.coord, alvo: p.alvo, tipo: p.tipo, estado: p.estatuto, fonte: p.fonte, req: p.requisitos_documentais}));
  C.labs.forEach(l => { if(!pts.some(p => p.coord === l.local && /lab/i.test(p.alvo))) pts.push({coord: l.local, alvo: 'Lab ' + ROMA[l.id] + ' · ' + l.item, tipo: 'dungeon', estado: 'posição documental', fonte: l.map_url, lab: l.id}); else pts.find(p => p.coord === l.local && /lab/i.test(p.alvo)).lab = l.id; });
  D.pending.filter(p => /^[A-O]\d+$/.test(p.local)).forEach(p => pts.push({coord: p.local, alvo: p.alvo, tipo: 'pendência', estado: p.estado, fonte: p.nota, pend: true}));
  return pts;
}
function cellIcon(ps){
  if(!ps.length) return '';
  const p = ps.find(x => x.lab) || ps.find(x => x.tipo === 'cidade') || ps[0];
  if(p.lab) return p.lab === 10 ? 'castle' : 'cave';
  if(p.tipo === 'cidade') return 'town';
  if(p.tipo === 'marco') return 'enter';
  const a = p.alvo.toLowerCase();
  return /heart/.test(a) ? 'heart' : /pot/.test(a) ? 'pot' : /mail/.test(a) ? 'armor' : /earth/.test(a) ? 'earth' : /maze/.test(a) ? 'warp' : 'question';
}
function world(){
  const pts = worldPoints();
  const routeAt = {}; D.overworld_route.forEach(r => { if(/^[A-O]\d+$/.test(r.coord)) (routeAt[r.coord] = routeAt[r.coord] || []).push(r.ordem); });
  let cells = '<span></span>' + [...COLS].map(c => `<span class="ax">${c}</span>`).join('');
  for(let y = 1; y <= 15; y++){
    cells += `<span class="ax">${y}</span>`;
    for(const c of COLS){
      const k = c + y, ps = pts.filter(p => p.coord === k);
      cells += `<button type="button" class="cell ${ps.some(p => p.pend) && !ps.some(p => p.lab) ? 'pend' : ''}" data-coord="${k}" aria-label="Coordenada ${k}${ps.length ? ': ' + E(ps.map(p => p.alvo).join(', ')) : ''}">${cellMark(ps)}${routeAt[k] ? `<span class="rn" data-rn hidden>${routeAt[k].join(',')}</span>` : ''}</button>`;
    }
  }
  V.innerHTML = `<div class="view">${ptitle('Atlas', 'parchment.png')}
    <p class="muted">O mundo em grade A–O × 1–15. Os quadrantes são posições documentais, não uma malha de passagem livre.</p>
    ${notice('O mapa original de terceiros fica na referência privada. Aqui, a cartografia é esquemática: mostra pontos de interesse, pendências e sinais da triagem de cor, não rotas certificadas.')}
    <div class="split">
      <div class="panel">
        <div class="row" style="margin-bottom:.6rem"><button type="button" class="chip" id="lyrRoute" aria-pressed="false">rota pós-Lab IV</button><button type="button" class="chip" id="lyrRaster" aria-pressed="false">sinais de cor (triagem P01)</button></div>
        <div class="parch"><div class="sheet"><div class="world-wrap"><div class="world" id="world">${cells}</div></div></div></div>
        <div class="legend"><span><b class="cell" style="display:inline-flex;width:22px;border:0;background:none"><span class="mk town">C</span></b>cidade</span><span><b class="cell" style="display:inline-flex;width:22px;border:0;background:none"><span class="mk">IV</span></b>labirinto</span><span>${ic('heart.png')}coração</span><span>${ic('pot.png')}pote de magia</span><span><b class="cell" style="display:inline-flex;width:22px;border:0;background:none"><span class="mk q">?</span></b>pendência (pisca)</span></div>
        <div class="legend" id="rasterLegend" hidden><span><i style="background:#FFFF55"></i>amarelo (terreno claro)</span><span><i style="background:#55FFFF"></i>água clara</span><span><i style="background:#0055FF"></i>água escura</span><span><i style="background:#AAAAAA"></i>outros</span></div>
        <div class="row" style="align-items:flex-start;gap:1rem"><div class="dpad" aria-label="Direcional">
          <span class="c"></span><button type="button" data-mv="0,-1" aria-label="Norte">▲</button><span class="c"></span>
          <button type="button" data-mv="-1,0" aria-label="Oeste">◀</button><span class="c">${ic('hero-temple.png')}</span><button type="button" data-mv="1,0" aria-label="Leste">▶</button>
          <span class="c"></span><button type="button" data-mv="0,1" aria-label="Sul">▼</button><span class="c"></span></div>
          <p class="fine" style="flex:1;margin-top:.6rem">Mova o cursor com o direcional ou as setas do teclado. O cursor percorre a grade; ele não testa se a passagem existe no jogo.</p></div>
      </div>
      <div class="panel" id="coordDetail"></div>
    </div>
    <section class="section panel"><h2><span class="pip"></span>Retomada após o Lab IV</h2><p class="fine">Recomendações e âncoras de speedrun; posições intermediárias ND.</p>${tbl(D.overworld_route, [['ordem', 'Etapa'], ['coord', 'Local'], ['operacao', 'Operação'], ['estatuto', 'Estatuto'], ['fonte', 'Fonte']])}</section>
    <section class="section panel"><h2><span class="pip"></span>Segredos e pendências</h2>${tbl(D.pending, [['local', 'Local'], ['alvo', 'Alvo'], ['nota', 'Nota'], ['estado', 'Estado']])}
      <details style="margin-top:.8rem"><summary class="kicker" style="cursor:pointer">Pendências dos labirintos I–IV</summary>${tbl(D.early_pending, [['alvo', 'Alvo'], ['local', 'Local'], ['estado', 'Estado'], ['proxima_acao', 'Próxima ação'], ['fonte', 'Fonte']])}</details></section>
  </div>`;
  atlas = {pts, sel: 'F9', route: false, raster: false};
  $('#world').addEventListener('click', ev => { const b = ev.target.closest('[data-coord]'); if(b) selectCoord(b.dataset.coord); });
  $$('.dpad [data-mv]').forEach(b => b.onclick = () => moveCoord(...b.dataset.mv.split(',').map(Number)));
  $('#lyrRoute').onclick = ev => { atlas.route = !atlas.route; ev.target.classList.toggle('on', atlas.route); ev.target.setAttribute('aria-pressed', atlas.route); $$('[data-rn]').forEach(x => x.hidden = !atlas.route); drawWorld(); };
  $('#lyrRaster').onclick = ev => { atlas.raster = !atlas.raster; ev.target.classList.toggle('on', atlas.raster); ev.target.setAttribute('aria-pressed', atlas.raster); $('#rasterLegend').hidden = !atlas.raster; drawWorld(); };
  selectCoord('F9', true);
}
function moveCoord(dx, dy){
  const c = COLS.indexOf(atlas.sel[0]), r = n(atlas.sel.slice(1));
  const nc = Math.min(14, Math.max(0, c + dx)), nr = Math.min(15, Math.max(1, r + dy));
  selectCoord(COLS[nc] + nr);
}
function selectCoord(k, quiet){
  atlas.sel = k;
  $$('#world .cell').forEach(b => { b.classList.toggle('sel', b.dataset.coord === k); const cur = $('.cur', b); if(cur) cur.remove(); });
  const cell = $(`#world [data-coord="${k}"]`); cell.insertAdjacentHTML('beforeend', `<img class="cur" src="img/hero-temple.png" alt="">`);
  if(!quiet) blip(440 + COLS.indexOf(k[0]) * 20, .04);
  const ps = atlas.pts.filter(p => p.coord === k), f = D.frontiers.filter(x => x.origem === k || x.destino === k);
  const rt = D.overworld_route.filter(r => r.coord === k);
  $('#coordDetail').innerHTML = `<p class="kicker">Coordenada</p><h2>${k}</h2>
    ${ps.length ? ps.map(p => `<div class="checkrow"><div><strong style="font-family:var(--f-pix)">${E(p.alvo)}</strong> <span class="badge">${E(p.tipo)}</span><br><span class="fine">${E(p.estado)} · ${R(p.fonte)}</span>${p.req && p.req !== 'ND' ? `<br><span class="fine">Requisitos documentais: ${E(p.req)}</span>` : ''}${p.lab ? `<br><a class="btn small" style="margin-top:.4rem" href="#guia/${p.lab}">Entrar no Lab ${ROMA[p.lab]} ▶</a>` : ''}</div></div>`).join('') : '<p class="muted">Nenhum ponto catalogado aqui nesta versão do banco.</p>'}
    ${rt.length ? `<p><span class="badge next">rota pós-Lab IV</span> ${rt.map(r => `etapa ${E(r.ordem)}: ${E(r.operacao)}`).join('; ')}</p>` : ''}
    <details class="labfold"><summary>${profImg('professor-hmm', 'prof')}<span class="t">Fronteiras desta coordenada</span><span class="tease">${f.length} contato(s) com sinais de cor detectados pela triagem. Sinal de cor não é passagem: por quê?</span></summary>
      <div class="in"><p class="fine" style="color:#cfefff">A triagem P01 lê cores do mapa para indexar hipóteses. Uma fronteira só vira aresta do atlas depois de teste dirigido nos dois sentidos, com inventário, custo e evidência registrados.</p>${tbl(f, [['origem', 'De'], ['destino', 'Para'], ['direcao_geometrica', 'Direção'], ['sinais', 'Sinais'], ['status_jogavel', 'Validação']])}</div></details>`;
  drawWorld();
}
function drawWorld(){
  const g = $('#world'); if(!g) return; $$('.overlay', g).forEach(s => s.remove());
  if(!atlas.route && !atlas.raster) return;
  const ctr = k => { const b = $(`[data-coord="${k}"]`, g); return b ? [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2, b.offsetWidth, b.offsetHeight] : null; };
  const W = g.scrollWidth, H = g.scrollHeight;
  let s = `<svg class="overlay" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
  if(atlas.raster){
    D.frontiers.forEach(f => {
      const a = ctr(f.origem), b = ctr(f.destino); if(!a || !b) return;
      const sig = String(f.sinais), col = /amarelo/.test(sig) ? '#FFFF55' : /agua_clara|azul_claro/.test(sig) ? '#55FFFF' : /agua_escura|azul_escuro/.test(sig) ? '#0055FF' : '#AAAAAA';
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, vert = a[1] === b[1];
      s += vert ? `<rect x="${mx - 1.5}" y="${my - a[3] * .35}" width="3" height="${a[3] * .7}" fill="${col}"/>` : `<rect x="${mx - a[2] * .35}" y="${my - 1.5}" width="${a[2] * .7}" height="3" fill="${col}"/>`;
    });
  }
  if(atlas.route){
    const pts = D.overworld_route.map(r => ctr(r.coord)).filter(Boolean);
    s += `<polyline points="${pts.map(p => p[0] + ',' + p[1]).join(' ')}" fill="none" stroke="#000" stroke-width="7"/><polyline points="${pts.map(p => p[0] + ',' + p[1]).join(' ')}" fill="none" stroke="#FFAA00" stroke-width="3" stroke-dasharray="6 4"/>`;
  }
  g.insertAdjacentHTML('beforeend', s + '</svg>');
}

/* ======================================================================
   CONQUISTAS
   ====================================================================== */
function raPage(){
  const classes = [...new Set(D.ra.map(r => r.classe.split(';')[0]))];
  V.innerHTML = `<div class="view">${ptitle('Conquistas', 'heart-gold.png')}
    <p class="muted">RetroAchievements, set 10004: uma camada externa de critérios (aquisição, precisão, restrição, completude, exploração) por cima das contingências do jogo original.</p>
    <div class="hud" id="raSummary"></div>
    <div class="row section"><input type="search" id="raSearch" placeholder="Buscar critério, local ou ID" aria-label="Buscar conquista">
      <select id="raFilter" aria-label="Filtrar por estado"><option value="all">Todas</option><option value="todo">Pendentes</option><option value="done">Marcadas</option></select>
      <button type="button" class="btn small" id="exportProgress">Exportar progresso</button>
      <label class="btn small">Importar progresso <input type="file" accept="application/json,.json" id="importProgress" hidden></label></div>
    <div class="row" style="margin:.6rem 0 1rem"><button type="button" class="chip on" data-cls="">todas as classes</button>${classes.map(c => `<button type="button" class="chip" data-cls="${E(c)}">${E(c)}</button>`).join('')}</div>
    <div class="ra-grid" id="raList"></div>
    <section class="section panel"><h2><span class="pip"></span>Regras documentadas</h2>${tbl(D.ra_rules, [['regra', 'Regra'], ['estatuto', 'Estatuto'], ['fonte', 'Fonte']])}
      <p class="fine" style="margin-top:.6rem">Checklist local, independente do seu perfil no RetroAchievements: não registra desbloqueios oficiais nem o modo Hardcore.</p></section></div>`;
  let cls = '';
  const refresh = () => {
    const done = D.ra.filter(x => has('ra', x.ra_id)), pts = done.reduce((a, r) => a + n(r.pontos), 0);
    $('#raSummary').innerHTML = `<img class="cand" src="img/candelabra.png" alt=""><div><h3 style="margin:0">${pts} / 600 pts</h3><img class="lbl" src="img/life.png" alt="LIFE"><div class="hearts" role="progressbar" aria-label="Pontos marcados" aria-valuenow="${pts}" aria-valuemin="0" aria-valuemax="600">${Array.from({length: 15}, (_, i) => `<img class="${i < Math.round(pts / 40) ? '' : 'off'}" src="img/heart.png" alt="">`).join('')}</div><span class="fine">${done.length}/${D.ra.length} marcadas neste navegador · cada coração vale 40 pts</span></div>`;
    const q = $('#raSearch').value.toLocaleLowerCase('pt-BR'), f = $('#raFilter').value;
    const list = D.ra.filter(r => Object.values(r).join(' ').toLocaleLowerCase('pt-BR').includes(q) && (f === 'all' || (f === 'done') === has('ra', r.ra_id)) && (!cls || r.classe.split(';')[0] === cls));
    $('#raList').innerHTML = list.length ? list.map(r => `<label class="ach ${has('ra', r.ra_id) ? 'got' : ''}"><input type="checkbox" data-check="ra" data-id="${E(r.ra_id)}" ${has('ra', r.ra_id) ? 'checked' : ''}>${ic(has('ra', r.ra_id) ? 'heart-gold.png' : 'heart.png', 'px hi')}<div><strong>${E(r.rotulo_analitico)}</strong><span class="fine">${E(r.criterio_parafraseado)}</span><span class="fine">${E(r.classe)} · ${E(r.local_provisorio)} · ${R(r.fonte, '#' + r.ra_id + ' ↗')}</span></div><span class="pts">${E(r.pontos)}</span></label>`).join('') : '<p>Nenhum resultado.</p>';
  };
  refresh();
  $('#raSearch').oninput = refresh; $('#raFilter').onchange = refresh;
  $$('[data-cls]').forEach(b => b.onclick = () => { cls = b.dataset.cls; $$('[data-cls]').forEach(x => x.classList.toggle('on', x === b)); refresh(); });
  $('#raList').addEventListener('change', ev => { const t = ev.target; if(t.dataset.check !== 'ra') return; toggle('ra', t.dataset.id); if(has('ra', t.dataset.id)) jingle([659, 784, 988, 1319]); else blip(220); refresh(); });
  $('#exportProgress').onclick = () => download('GAW-progresso.json', {schema: 1, game: 'RA10004', ...progress});
  $('#importProgress').onchange = async ev => {
    try{
      const p = JSON.parse(await ev.target.files[0].text());
      if(p.game !== 'RA10004' || p.schema !== 1) throw Error();
      for(const k of Object.keys(progress)) if(!Array.isArray(p[k]) || !p[k].every(s => typeof s === 'string')) throw Error();
      if(confirm('Substituir o progresso local pelo arquivo?')){ for(const k of Object.keys(progress)) progress[k] = [...new Set(p[k])]; save(); refresh(); toast('Progresso importado'); }
    }catch(e){ toast('Arquivo de progresso inválido'); }
    ev.target.value = '';
  };
}

/* ======================================================================
   BESTIÁRIO E ARSENAL
   ====================================================================== */
function bestiary(){
  const groups = [...new Set(D.inventory.map(i => i.classe))];
  V.innerHTML = `<div class="view">${ptitle('Bestiário', 'enemy-red.png')}
    <p class="muted">${D.bestiary.length} famílias de monstros, como a fonte secundária as agrupa. Os desenhos são arquétipos genéricos próprios, não os sprites do jogo.</p>
    ${notice('O total por família conta entradas gráficas na fonte secundária, não um censo do software. HP e probabilidades de drop seguem ND: não são inferidos de índices nominais.')}
    <div class="split"><div class="beasts" id="beasts">${D.bestiary.map(b => `<button type="button" class="beast" data-b="${E(b.id)}"><span class="hd">${seal(b.familia_fonte[0])}<b>${E(b.familia_fonte)}</b></span><span class="pips" aria-label="${E(b.entradas_na_fonte)} entradas">${'■'.repeat(n(b.entradas_na_fonte))}</span><p>${E(b.padrao_documental)}</p></button>`).join('')}</div>
    <div class="panel" id="beastDetail" style="position:sticky;top:110px"></div></div>
    <section class="section">${ptitle('Arsenal', 'dragonshield.png')}
      <p class="muted">${D.inventory.length} itens do inventário. Os índices são nominais, de guia, e não foram calibrados no jogo.</p>
      ${groups.map(gname => `<h3 class="kicker" style="margin-top:1rem">${E(gname)}</h3><div class="items">${D.inventory.filter(i => i.classe === gname).map(i => `<button type="button" class="item" data-it="${E(i.id)}"><span class="ib">${itemIcon(i.nome) ? ic(itemIcon(i.nome)) : seal(i.nome[0])}</span><span><b>${E(i.nome)}</b>${E(i.efeito_ou_custo)}</span></button>`).join('')}</div>`).join('')}
      <div class="panel section" id="itemDetail"><p class="muted">Clique em um item para ver índice, fonte e estatuto.</p></div>
    </section></div>`;
  const showB = id => { const b = D.bestiary.find(x => x.id === id); $$('.beast').forEach(x => x.classList.toggle('sel', x.dataset.b === id));
    $('#beastDetail').innerHTML = `<p class="kicker">${E(b.id)}</p><h2>${E(b.familia_fonte)}</h2><div style="margin:.6rem 0">${seal(b.familia_fonte[0]).replace('class="seal"', 'class="seal" style="font-size:2.2rem"')}</div><dl class="kv"><dt>Padrão</dt><dd>${E(b.padrao_documental)}</dd><dt>Entradas</dt><dd>${E(b.entradas_na_fonte)} na fonte secundária</dd><dt>HP</dt><dd>${E(b.hp)}</dd><dt>Drop</dt><dd>${E(b.drop_probabilidade)}</dd><dt>Fonte</dt><dd>${E(b.fonte)}</dd><dt>Estatuto</dt><dd>${E(b.estatuto)}</dd></dl>`; blip(180, .1, 'sawtooth'); };
  $('#beasts').addEventListener('click', ev => { const b = ev.target.closest('[data-b]'); if(b) showB(b.dataset.b); });
  $$('[data-it]').forEach(b => b.onclick = () => { const i = D.inventory.find(x => x.id === b.dataset.it); $$('.item').forEach(x => x.classList.toggle('sel', x === b));
    $('#itemDetail').innerHTML = `<div class="prof-note"><span class="item" style="border:0;padding:0"><span class="ib" style="width:64px;height:64px">${itemIcon(i.nome) ? ic(itemIcon(i.nome)) : seal(i.nome[0])}</span></span><div><p class="kicker">${E(i.id)} · ${E(i.classe)}</p><h3>${E(i.nome)}</h3><dl class="kv"><dt>Índice nominal</dt><dd>${E(i.indice_nominal)}</dd><dt>Efeito / custo</dt><dd>${E(i.efeito_ou_custo)}</dd><dt>Fonte</dt><dd>${E(i.fonte)}</dd><dt>Estatuto</dt><dd>${E(i.estatuto)}</dd></dl></div></div>`; blip(988, .06); });
  showB(D.bestiary[0].id);
}

/* ======================================================================
   LABORATÓRIO
   ====================================================================== */
const STAGES = ['explorar', 'combater', 'acumular', 'fortalecer', 'preparar', 'avançar', 'preparar/explorar', 'fora'];
const STC = {explorar: '#55FFFF', combater: '#FF5555', acumular: '#FFFF55', fortalecer: '#FF55FF', preparar: '#55FF55', 'avançar': '#FFAA00', 'preparar/explorar': '#00AAAA', fora: '#AAAAAA'};
const DATASETS = [['mechanics', 'Mecanismos'], ['ecp', 'ECPs candidatos'], ['dependencies', 'Dependências'], ['ra_links', 'Vínculos sala–RA'], ['ra_mechanism_links', 'Vínculos mecanismo–RA'], ['inventory', 'Inventário'], ['bestiary', 'Bestiário'], ['tests', 'Testes propostos'], ['divergences', 'Divergências'], ['psg', 'PSG1 v0.58 (base)']];
function lab(){
  const fams = [...new Set(D.mechanics.map(m => m.familia))];
  const netLabs = C.labs.filter(l => l.edges.length);
  V.innerHTML = `<div class="view">
    <div class="lab-hero">
      <div><p class="kicker">Laboratório das contingências · BGRE · corpus ${E(C.corpus)}</p><h1>Entre na rede das contingências!</h1>
        <p>Golden Axe Warrior desmontado em peças: o que o jogo apresenta, o que ele pede e o que ele programa depois. Aqui o banco de dados em construção fica aberto para você puxar os fios, sortear mecanismos e comparar ritmos.</p>
        <p class="fine" style="color:#ffe9b0">Work in progress: tudo é reconstrução documental. Nenhuma relação, sozinha, demonstra reforço, punição ou aprendizagem.</p>
        <div class="row"><a class="btn gold" href="#lab-roleta">Sortear um mecanismo ▼</a><a class="btn" href="#lab-rede">Puxar os fios</a><a class="btn" href="#lab-etapas">Ver as etapas</a><a class="btn" href="#lab-banco">Abrir o banco</a></div></div>
      ${profImg('professor-jogando', 'profbig', 'O Professor, mascote do CRIACOM, jogando videogame')}
      ${[[6, 12, 0], [52, 6, -.6], [93, 70, -1.1], [40, 90, -.3], [75, 20, -1.5]].map(s => `<span class="spark" style="left:${s[0]}%;top:${s[1]}%;animation-delay:${s[2]}s"></span>`).join('')}
    </div>
    <div class="stats">${[['MECANISMOS', D.mechanics.length, 'tipos de operação'], ['ECPs', D.ecp.length, 'candidatos I–V'], ['DEPENDÊNCIAS', D.dependencies.length, 'chave, interruptor, Earth…'], ['SALA ↔ RA', D.ra_links.length, 'vínculos'], ['TESTES', D.tests.length, 'propostos, pendentes']].map(s => `<div class="stat"><small>${s[0]}</small><b data-count="${s[1]}">${s[1]}</b><em>${s[2]}</em></div>`).join('')}</div>

    <section class="section panel" id="lab-roleta"><h2><span class="pip"></span>Roleta de mecanismos</h2>
      <p class="muted">${D.mechanics.length} tipos de operação catalogados. Escolha uma família (ou todas) e gire: cada resultado é uma linha do banco.</p>
      <div class="row"><button type="button" class="chip on" data-fam="">todas</button>${fams.map(f => `<button type="button" class="chip" data-fam="${E(f)}">${E(f)}</button>`).join('')}</div>
      <div class="slot"><div class="reel a"><small>ANTECEDENTE / CONDIÇÕES</small><div class="v" id="ra1">—</div></div><div class="reel r"><small>OPERAÇÃO</small><div class="v" id="ra2">—</div></div><div class="reel c"><small>PRODUTO PROGRAMADO</small><div class="v" id="ra3">—</div></div></div>
      <div class="row"><button type="button" class="btn red" id="spin">✦ GIRAR</button><span class="fine" id="spinMeta">Tipos de operação, não eventos observados.</span></div>
    </section>

    <section class="section panel net" id="lab-rede"><h2><span class="pip"></span>A rede de cada labirinto</h2>
      <p class="muted">Salas na posição do mapa, passagens da rota em cinza e dependências coloridas (o que precisa acontecer antes). Clique numa sala para acender o que entra e o que sai dela.</p>
      <div class="row">${netLabs.map((l, i) => `<button type="button" class="chip ${i === 0 ? 'on' : ''}" data-net="${l.id}">Lab ${ROMA[l.id]}</button>`).join('')}</div>
      <div class="split section" style="margin-top:.8rem"><div id="netSvg"></div><div id="netInfo" class="panel" style="border-color:var(--d)"></div></div>
    </section>

    <section class="section panel" id="lab-etapas"><h2><span class="pip"></span>Do que é feito cada labirinto?</h2>
      <p class="muted">Composição dos ECPs candidatos por etapa focal (labirintos I–V), ao lado da distribuição de referência do PSG1 v0.58.</p>
      <div class="row"><button type="button" class="chip on" data-mode="n">contagem</button><button type="button" class="chip" data-mode="p">proporção</button></div>
      <div class="bars section" id="stageBars" style="margin-top:.8rem"></div>
      <div class="legend">${STAGES.filter(s => D.ecp.some(e => e.etapa_candidata === s) || D.psg.some(p => p.etapa === s)).map(s => `<span><i style="background:${STC[s]};height:10px"></i>${s}</span>`).join('')}</div>
      <div class="prof-note section">${profImg('professor-duvida', '', '')}<p class="fine">${E(C.comparison)} Granularidades diferentes: GAW tem ação em tempo real; o PSG1, batalhas por turnos. Comparar proporções aqui é exploratório e não mede efeito de gênero.</p></div>
    </section>

    <section class="section panel" id="lab-ferramentas"><h2><span class="pip"></span>Expansão instrumental</h2>
      <p class="muted">A cada labirinto, um instrumento novo muda o alcance do mundo. Toque num item para ver o que o banco já sabe daquele trecho.</p>
      <div class="tools-track">${C.labs.map((l, i) => `<button type="button" data-tool="${l.id}" class="${i === 0 ? 'on' : ''}"><span class="rn">${ROMA[l.id]}</span>${itemSlot(l.item)}<span>${E(l.item)}</span></button>`).join('')}</div>
      <div id="toolInfo" class="section"></div>
    </section>

    <section class="section panel" id="lab-banco"><h2><span class="pip"></span>O banco BGRE, aberto</h2>
      <p class="muted">Tabelas públicas do corpus ${E(C.corpus)}. Filtre, leia e baixe em JSON. O acervo privado (diário bruto, mapas de terceiros) não é publicado.</p>
      <div class="row"><select id="labDataset" aria-label="Selecionar tabela">${DATASETS.map(d => `<option value="${d[0]}">${d[1]}</option>`).join('')}</select><input type="search" id="labSearch" placeholder="Filtrar registros" aria-label="Filtrar registros"><button type="button" class="btn small" id="labExport">Baixar JSON ↓</button></div>
      <div id="labTable" class="section" style="margin-top:.8rem"></div>
    </section>

    <section class="section panel gold"><div class="prof-note">${profImg('professor-pensando', '', '')}<div><h2>Do mapa ao episódio</h2>
      <p>Cada ficha preserva antecedente, resposta e produto programado, estado do jogo, requisitos, resolução, camada e fonte. Um produto potencialmente reforçador não demonstra reforçamento. O RetroAchievements acrescenta critérios externos, que podem mudar a rota e até conflitar com as consequências do jogo original.</p>
      <p>Tempo real, esquemas de reforçamento, taxas, novidade e efeitos funcionais pedem dados adicionais e testes. Esses valores não são derivados de posições ou etapas editoriais. <a href="../metodologia/index.html">Conheça a metodologia BGRE ↗</a></p></div></div></section>
  </div>`;
  countUp();
  // roleta
  let fam = '';
  $$('[data-fam]').forEach(b => b.onclick = () => { fam = b.dataset.fam; $$('[data-fam]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#spin').onclick = () => {
    const pool = D.mechanics.filter(m => !fam || m.familia === fam); const m = pick(pool);
    const reels = $$('.reel'); reels.forEach(r => r.classList.add('spin'));
    let k = 0; const iv = setInterval(() => { const t = pick(pool); $('#ra1').textContent = t.antecedente_condicoes; $('#ra2').textContent = t.operacao; $('#ra3').textContent = t.produto_programado; blip(300 + (k++ % 5) * 60, .03); }, 70);
    [0, 1, 2].forEach(i => setTimeout(() => { reels[i].classList.remove('spin'); if(i === 2){ clearInterval(iv); $('#ra1').textContent = cap(m.antecedente_condicoes); $('#ra2').textContent = m.operacao; $('#ra3').textContent = cap(m.produto_programado); $('#spinMeta').innerHTML = `<b style="font-family:var(--f-pix);color:var(--o)">${E(m.id)}</b> · ${E(m.familia)} · produto: ${E(m.tipo_produto)} · camada ${E(m.camada)} · ${E(m.estatuto)} · fonte ${E(m.fonte_localizador)} · frequência observada: ${E(m.frequencia_observada)}`; jingle([523, 659, 784]); } }, 500 + i * 320));
  };
  // rede
  const showNet = id => { $$('[data-net]').forEach(b => b.classList.toggle('on', n(b.dataset.net) === id)); drawNet(C.labs.find(l => l.id === id)); };
  $$('[data-net]').forEach(b => b.onclick = () => showNet(n(b.dataset.net)));
  if(netLabs.length) showNet(netLabs[0].id);
  // etapas
  let mode = 'n';
  $$('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; $$('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); drawStages(mode); });
  drawStages(mode);
  // ferramentas
  const showTool = id => { const l = C.labs.find(x => x.id === id); $$('[data-tool]').forEach(b => b.classList.toggle('on', n(b.dataset.tool) === id));
    const deps = D.dependencies.filter(d => n(d.lab) === id), ecp = D.ecp.filter(e => n(e.lab) === id), byType = {};
    deps.forEach(d => { const k = depColor(d.tipo)[1]; byType[k] = (byType[k] || 0) + 1; });
    const uses = D.dependencies.filter(d => d.tipo.toLowerCase().includes(l.item.toLowerCase().split(' ').pop()));
    $('#toolInfo').innerHTML = `<div class="prof-note"><span class="item" style="border:0;padding:0"><span class="ib" style="width:64px;height:64px">${itemIcon(l.item) ? ic(itemIcon(l.item)) : seal(l.item[0])}</span></span><div><p class="kicker">Lab ${ROMA[id]} · ${E(l.local)}</p><h3>${E(l.item)}</h3>
      <p>Chefe: <b>${E(l.boss)}</b> · ${l.rooms.length} posições · ${ecp.length} ECPs candidatos · ${deps.length} dependências mapeadas${Object.keys(byType).length ? ' (' + Object.entries(byType).map(([k, v]) => `<b style="color:${DEPC[k]}">${v} ${E(k)}</b>`).join(', ') + ')' : ''} · ${l.ra.length} conquistas ligadas.</p>
      ${uses.length ? `<p class="fine">Este instrumento aparece como requisito em ${uses.length} dependência(s) do banco: ${uses.map(d => E(d.origem + ' → ' + d.destino)).join(', ')}.</p>` : `<p class="fine">${l.edges.length ? 'Nenhuma dependência do banco usa este instrumento como requisito explícito ainda.' : 'Trecho ainda sem rota sala a sala: as relações deste instrumento entram em releases futuras.'}</p>`}
      <a class="btn small" href="#guia/${id}">Abrir o labirinto ▶</a></div></div>`; blip(784, .05); };
  $$('[data-tool]').forEach(b => b.onclick = () => showTool(n(b.dataset.tool)));
  showTool(1);
  // banco
  const fill = () => {
    const key = $('#labDataset').value, rows = D[key] || [], q = $('#labSearch').value.toLowerCase();
    const f = rows.filter(r => Object.values(r).join(' ').toLowerCase().includes(q));
    $('#labTable').innerHTML = `<p class="fine">${f.length} de ${rows.length} registros${f.length > 150 ? ' · mostrando os 150 primeiros; filtre para refinar' : ''}</p>` + (f.length ? tbl(f.slice(0, 150), Object.keys(rows[0]).map(k => [k, k.replaceAll('_', ' ')])) : '<p>Nenhum resultado.</p>');
  };
  $('#labDataset').onchange = fill; $('#labSearch').oninput = fill; fill();
  $('#labExport').onclick = () => { const key = $('#labDataset').value; download(key + '.json', D[key]); };
}
function drawNet(l){
  const S = 74, P = 40;
  const cols = Math.max(...l.rooms.map(r => r.col)), rows = Math.max(...l.rooms.map(r => r.row));
  const W = cols * S + P, H = rows * S + P;
  const pos = id => { const r = l.rooms.find(x => x.id === id); return r ? [(r.col - .5) * S + P / 2, (r.row - .5) * S + P / 2] : null; };
  const deps = D.dependencies.filter(d => n(d.lab) === l.id);
  const seen = new Set(), route = l.edges.filter(e => { const k = [e.origem, e.destino].sort().join('|'); if(seen.has(k)) return false; seen.add(k); return true; });
  const colors = [...new Set(deps.map(d => depColor(d.tipo)[0]))];
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Rede do ${E(l.title)}"><defs>${colors.map((c, i) => `<marker id="nm${i}" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="${c}"/></marker>`).join('')}</defs>`;
  route.forEach(e => { const a = pos(e.origem), b = pos(e.destino); if(a && b) s += `<path class="e route" data-a="${E(e.origem)}" data-b="${E(e.destino)}" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}"/>`; });
  deps.forEach((d, i) => { const a = pos(d.origem), b = pos(d.destino); if(!a || !b) return; const c = depColor(d.tipo)[0];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, bend = 22 + (i % 3) * 8;
    const ex = b[0] - ux * 22, ey = b[1] - uy * 22, mx = (a[0] + ex) / 2 - uy * bend, my = (a[1] + ey) / 2 + ux * bend;
    s += `<path class="e dep" data-a="${E(d.origem)}" data-b="${E(d.destino)}" stroke="${c}" marker-end="url(#nm${colors.indexOf(c)})" d="M${a[0]} ${a[1]}Q${mx} ${my} ${ex} ${ey}"><title>${E(d.tipo)}: ${E(d.origem)} → ${E(d.destino)}</title></path>`; });
  l.rooms.forEach(r => { const [x, y] = pos(r.id); s += `<g class="node" data-id="${E(r.id)}" tabindex="0" role="button" aria-label="Sala ${E(r.label)}"><rect x="${x - 20}" y="${y - 20}" width="40" height="40"/><text x="${x}" y="${y}">${E(r.label)}</text></g>`; });
  $('#netSvg').innerHTML = s + '</svg>';
  const info = id => {
    const r = l.rooms.find(x => x.id === id);
    const inn = deps.filter(d => d.destino === id), out = deps.filter(d => d.origem === id);
    const nb = new Set([...inn.map(d => d.origem), ...out.map(d => d.destino), ...l.edges.filter(e => e.origem === id).map(e => e.destino), ...l.edges.filter(e => e.destino === id).map(e => e.origem)]);
    $$('#netSvg .node').forEach(g => { g.classList.toggle('hi', g.dataset.id === id); g.classList.toggle('nb', nb.has(g.dataset.id)); });
    $$('#netSvg .e').forEach(p => p.classList.toggle('dim', p.dataset.a !== id && p.dataset.b !== id));
    $('#netInfo').innerHTML = `<p class="kicker">${E(l.title)} · ${E(r.id)}</p><h3>Sala ${E(r.label)}</h3><p class="fine">${E(cap(r.note))}${r.product ? ' → ' + E(r.product) : ''}</p>
      <p><b style="font-family:var(--f-pix);color:var(--c)">ENTRA</b> ${inn.length ? inn.map(d => `<br><span style="color:${depColor(d.tipo)[0]}">■</span> ${E(d.tipo)} desde ${E(d.origem.split('-').pop())}`).join('') : '<span class="fine">nenhuma dependência registrada</span>'}</p>
      <p><b style="font-family:var(--f-pix);color:var(--o)">SAI</b> ${out.length ? out.map(d => `<br><span style="color:${depColor(d.tipo)[0]}">■</span> ${E(d.tipo)} para ${E(d.destino.split('-').pop())}`).join('') : '<span class="fine">nenhuma dependência registrada</span>'}</p>
      <a class="btn small" href="#guia/${l.id}">Ver no detonado ▶</a>`;
    blip(600 + n(r.label) * 15, .04);
  };
  $$('#netSvg .node').forEach(g => { g.onclick = () => info(g.dataset.id); g.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); info(g.dataset.id); } }; });
  const first = deps[0]?.origem || l.rooms[0].id; info(first);
  const tipos = [...new Set(deps.map(d => depColor(d.tipo)[1]))];
  $('#netInfo').insertAdjacentHTML('beforeend', `<div class="legend">${tipos.map(t => `<span><i style="background:${DEPC[t]}"></i>${E(t)}</span>`).join('')}<span><i style="background:#3a3a3a"></i>passagem da rota</span></div>`);
}
function drawStages(mode){
  const rows = C.labs.filter(l => D.ecp.some(e => n(e.lab) === l.id)).map(l => { const es = D.ecp.filter(e => n(e.lab) === l.id), c = {}; es.forEach(e => c[e.etapa_candidata] = (c[e.etapa_candidata] || 0) + 1); return ['Lab ' + ROMA[l.id], c, es.length]; });
  const psg = {}; D.psg.forEach(p => psg[p.etapa] = n(p.episodios)); const psgT = Object.values(psg).reduce((a, b) => a + b, 0);
  const all = {}; D.ecp.forEach(e => all[e.etapa_candidata] = (all[e.etapa_candidata] || 0) + 1);
  rows.push(['GAW I–V', all, D.ecp.length]);
  const max = Math.max(...rows.map(r => r[2]));
  const bar = (lbl, c, tot, scaleTot) => `<div class="brow"><b>${lbl}</b><div><div class="stack" style="width:${mode === 'p' ? 100 : Math.max(8, tot / scaleTot * 100)}%">${STAGES.filter(s => c[s]).map(s => `<span style="width:${c[s] / tot * 100}%;background:${STC[s]}" title="${s}: ${c[s]} (${Math.round(c[s] / tot * 100)}%)"></span>`).join('')}</div><span class="fine">${tot} ${mode === 'p' ? '· ' + STAGES.filter(s => c[s]).map(s => `${s} ${Math.round(c[s] / tot * 100)}%`).join(' · ') : ''}</span></div></div>`;
  $('#stageBars').innerHTML = rows.map(r => bar(r[0], r[1], r[2], max)).join('') + `<div class="brow" style="margin-top:.9rem"><b style="color:var(--c)">PSG1</b><div><div class="stack" style="width:100%">${STAGES.filter(s => psg[s]).map(s => `<span style="width:${psg[s] / psgT * 100}%;background:${STC[s]}" title="${s}: ${psg[s]} (${Math.round(psg[s] / psgT * 100)}%)"></span>`).join('')}</div><span class="fine">${psgT} episódios de referência · ${STAGES.filter(s => psg[s]).map(s => `${s} ${Math.round(psg[s] / psgT * 100)}%`).join(' · ')}</span></div></div>`;
}

/* ======================================================================
   DADOS E FONTES
   ====================================================================== */
function dataPage(){
  const keys = ['config', 'ra', 'mechanics', 'inventory', 'bestiary', 'ecp', 'dependencies', 'ra_links', 'ra_mechanism_links', 'ra_rules', 'pois', 'pending', 'early_pending', 'overworld_route', 'sources', 'tests', 'divergences', 'psg', 'raster', 'frontiers', 'summary'];
  V.innerHTML = `<div class="view">${ptitle('Dados e fontes', 'pot.png')}
    <p class="muted">Módulos independentes para auditoria, atualização e reúso.</p>
    <div class="panel"><h2><span class="pip"></span>Versão ${E(C.release)} · corpus ${E(C.corpus)}</h2>
      <p>Site estático, sem dependências externas de rede. As projeções públicas derivam das tabelas editoriais por <code>tools/build.py</code>; mapas privados e conversas brutas não são publicados. A proveniência de cada registro é preservada por identificadores.</p>
      <p class="fine">Os dados são provisórios e pedem validação independente. Não há licença para redistribuir mapas ou imagens de terceiros: consulte as fontes nos links.</p>
      <div class="row">${keys.map(k => `<button type="button" class="btn small" data-export="${k}">${k}.json</button>`).join('')}</div></div>
    <section class="section panel"><h2><span class="pip"></span>Fontes e localizadores</h2>${tbl(D.sources, [['id', 'ID'], ['tipo', 'Tipo'], ['localizador', 'Localizador']])}</section>
    <section class="section panel red"><h2><span class="pip"></span>Limites desta edição</h2>
      <p>As salas VI–X ainda não têm passagens validadas nem ECPs individualizados. A grade do mundo e os componentes cromáticos não demonstram conectividade. A camada RA traz critérios parafraseados; nomes oficiais e lógica interna devem ser conferidos um a um.</p>
      <p class="fine">Resumo do catálogo: ${Object.entries(D.summary).map(([k, v]) => `${E(k.replaceAll('_', ' '))} ${E(v)}`).join(' · ')}</p></section></div>`;
}

/* ======================================================================
   NAVEGAÇÃO, EVENTOS GLOBAIS E SEGREDO
   ====================================================================== */
let current = '';
function navigate(){
  const hash = location.hash.slice(1) || 'inicio', parts = hash.split('/');
  // âncoras internas do laboratório (#lab-...) não trocam de tela
  if(/^lab-/.test(hash) && current === 'lab'){ const el = document.getElementById(hash); if(el) el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); return; }
  stopStage(); stopPlay(); dun = null; atlas = null;
  current = parts[0];
  $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.r === current));
  switch(current){
    case 'guia': parts[1] ? dungeon(n(parts[1])) : guide(); break;
    case 'mundo': world(); break;
    case 'ra': raPage(); break;
    case 'bestiario': bestiary(); break;
    case 'lab': lab(); break;
    case 'dados': dataPage(); break;
    default: current = 'inicio'; $$('#nav a')[0].classList.add('active'); home();
  }
  window.scrollTo(0, 0);
}
document.addEventListener('change', e => {
  const t = e.target; if(!V.contains(t) || !t.dataset.check || current === 'ra') return;
  toggle(t.dataset.check, t.dataset.id); blip(t.checked ? 880 : 330);
});
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-export]'); if(!b) return;
  const k = b.dataset.export; if(Object.prototype.hasOwnProperty.call(D, k)) download(k + '.json', D[k]);
});
let rz = 0;
window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if(dun){ placeAvatar(dun.sel, true); drawDeps(); } if(atlas) drawWorld(); }, 120); });
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let kseq = [];
document.addEventListener('keydown', ev => {
  kseq = [...kseq, ev.key.length === 1 ? ev.key.toLowerCase() : ev.key].slice(-10);
  if(kseq.join() === KONAMI.join()){ secret(); kseq = []; return; }
  if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || '') || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const mv = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}[ev.key];
  if(!mv) return;
  if(dun){
    const r = dun.l.rooms.find(x => x.id === dun.sel), t = dun.at[(r.col + mv[0]) + ',' + (r.row + mv[1])];
    ev.preventDefault();
    if(t){ stopPlay(); selectRoom(t.id); } else { blip(110, .08, 'sawtooth'); toast('Nenhuma posição catalogada nessa direção'); }
  }else if(atlas){ ev.preventDefault(); moveCoord(...mv); }
});
function secret(){
  const f = document.createElement('div'); f.className = 'flash'; document.body.appendChild(f); setTimeout(() => f.remove(), 600);
  const d = document.createElement('img'); d.className = 'flyer'; d.src = 'img/title-warrior.webp'; d.alt = ''; document.body.appendChild(d); setTimeout(() => d.remove(), 4700);
  jingle([392, 523, 659, 784, 1047, 1319]);
  toast('CÓDIGO ATIVADO! No protocolo BGRE, cheats e save states ficam numa camada separada.');
}
document.getElementById('version').textContent = `CRIACOM · BGRE-GAW · site ${C.release} · corpus ${C.corpus} · edição de trabalho`;
window.navigate = navigate;
window.addEventListener('hashchange', navigate);
navigate();
