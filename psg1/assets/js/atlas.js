/* Atlas de Algol · Detonados CRIACOM Vol. 01 (PSG1)
   Lê window.ATLAS (gerado por scripts/atlas_site.py a partir do atlas.json do pacote do Atlas).
   A interface não conhece nenhuma dungeon ou pino de antemão: tudo vem do banco.
   Consulta apenas: nada é gravado (sem localStorage, cookies, contas ou estatísticas) e nada é
   pedido à rede; links externos só abrem quando clicados. O estado da tela vive no endereço (#). */
(() => {
'use strict';
const A = window.ATLAS;
const main = document.getElementById('ax-main');
if(!A || !A.db){ main.insertAdjacentHTML('beforeend', '<p class="ax-nojs">Dados do Atlas ausentes: rode scripts/atlas_site.py.</p>'); return; }
const DB = A.db, PL = DB.worldMap.planets, DG = DB.dungeons, NS = 'http://www.w3.org/2000/svg';
const qs = new URLSearchParams(location.search);
let lang = qs.get('lang') === 'en' ? 'en' : 'pt';
const DE = /^(p\d\d-\d\d|lugar-[a-z0-9-]+|cap\d\d|bst-[a-z0-9-]+|[a-z]+(?:\/[a-z]+)?)$/.test(qs.get('de') || '') ? qs.get('de') : null; // v60: aceita também página e subaba (a aba Mapas e o box da Início mandam de onde o leitor veio)
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------- textos da interface */
const UI = {
 pt: {
  voltar: 'Detonado PSG1', marca: 'Atlas de Algol', sub: 'Detonados CRIACOM · Vol. 01 · Phantasy Star Generation 1',
  idioma: 'EN', idiomaRot: 'Read in English', wipT: 'Edição de consulta',
  wip: 'Os três planetas e as 31 dungeons, com plantas, tesouros, portas, escadas, passagens secretas e roteiros completos. Os roteiros são de consulta: não acompanham a sua partida.',
  resumo: r => `${r.pinos} marcadores em ${r.planetas} planetas · ${r.dungeons} dungeons em ${r.folhas} plantas · ${r.baus} baús · ${r.roteiros} roteiros com ${r.etapas} etapas`,
  mundos: 'Mapas', dungeons: 'Dungeons', dgsCont: r => `${r.mapeadas} com mapa`,
  busca: 'Buscar cidade, caverna ou item', filtro: 'Mostrar', fTodos: 'Tudo', fCity: 'Cidades', fDungeon: 'Dungeons', fLandmark: 'Marcos', fProv: 'Provisórios',
  menos: 'Diminuir zoom', mais: 'Aumentar zoom', ajustar: 'Ajustar', mapaRot: p => `Mapa interativo de ${p}`,
  dica: 'Clique ou toque num rótulo para abrir a ficha. Arraste o mapa para mover. Os pinos são editoriais: indicam o lugar no mapa, não a sua posição no jogo.',
  indice: 'Índice do planeta', contagem: (v, n) => `${v} de ${n} marcadores`, nada: 'Nenhum local com esse filtro.', nadaDica: 'Mude a busca ou o filtro.',
  orient: 'Orientação', semOrient: 'Sem roteiro de superfície para este planeta.',
  kcity: 'Cidade ou porto', kdungeon: 'Dungeon', klandmark: 'Marco',
  abrirMapa: n => `Abrir mapa interno (${n} ${n === 1 ? 'folha' : 'folhas'})`, semMapa: 'Mapa interno ainda não digitalizado',
  semMapaTxt: 'Há fonte cartográfica catalogada, mas a geometria ainda não foi transcrita. O Atlas não desenha mapas sem transcrição.',
  dentro: h => `Fica dentro de ${h}.`, relac: 'Locais ligados', fonteRota: 'Guia de referência', fonteMapa: 'Mapa interno original', fonteGen: 'Fonte',
  noDet: 'No detonado', lugarRot: 'Lugar', passoRot: 'Passo',
  semPino: 'Sem pino de superfície: o local não aparece no mapa do planeta.', verNoMapa: p => `Ver em ${p}`,
  // certeza
  certeza: 'Como ler a certeza', nDoc: 'Documentada', nDocTxt: 'planta histórica ou marco visual reconhecível',
  nProv: 'Provisória', nProvTxt: 'transcrição, inferência ou posição candidata; conferir no jogo',
  nCampo: 'Conferida em jogo', nCampoTxt: 'conferida em jogo, por captura ou relato',
  nCat: 'Só catálogo', nCatTxt: 'fonte original catalogada, sem mapa transcrito',
  pinDoc: 'Marco reconhecível no mapa do jogo.', pinProv: 'Identificação provável; confira no jogo.',
  // dungeons
  idx: 'Dungeons de Algol', idxLead: 'As 31 dungeons do jogo, com a planta de cada andar. Escolha dungeon e andar, trace o caminho entre dois pontos ou siga um roteiro completo, com tesouros, portas, escadas e passagens secretas. 100% vale para cada dungeon, não para o jogo inteiro.',
  comMapa: n => `Mapa interativo · ${n} ${n === 1 ? 'folha' : 'folhas'}`, soCat: 'Só catálogo', abrir: 'Abrir', semPlaneta: 'Fora da superfície',
  trocar: 'Dungeon', folha: 'Andar ou folha', cliqueDef: 'Clique no mapa define', origem: 'Origem', destino: 'Destino',
  preset: 'Rota de referência', manual: 'Escolher pontos à mão', rota: 'Rota sugerida', semRota: 'Sem rota no grafo atual.',
  semRotaTxt: 'Os pontos estão em setores separados ou a ligação ainda não foi confirmada. Veja as conexões entre andares e a fonte histórica.',
  mesmo: 'Origem e destino coincidem.', passos: n => `${n} ${n === 1 ? 'quadrado' : 'quadrados'}`, abraPortas: 'Abra as portas e confira as passagens secretas no jogo.',
  rotaDoc: 'Rota registrada no banco', rotaCalc: 'Calculada agora, só sobre passagens habilitadas; exclui alçapões e células incertas.',
  pois: 'Pontos de interesse', conex: 'Conexões entre andares', irPara: (f, c) => `Ir para ${f} · ${c}`, conexCampo: 'confirmada em campo', conexInf: 'inferida; confira a chegada',
  fonteFolha: 'Folha histórica original', fontePag: 'Página da dungeon no Phantasy Star Cave', notas: 'Notas da transcrição',
  aviso: 'Planta transcrita das fontes de referência. Confira portas e chegadas de escada no jogo.',
  legCor: 'corredor', legPorta: 'porta', legMag: 'porta mágica (Open)', legSec: 'passagem secreta', legTrapPt: 'armadilha', legEvt: 'evento', legRota: 'rota', legHaz: 'alçapão (fora das rotas)', legInc: 'célula incerta (fora das rotas)',
  legBau: 'baú (número da fonte)', legEnt: 'entrada', legEsc: 'escada', legChefe: 'chefe', legNpc: 'NPC', legCand: 'posição provável', legCampo: 'ponto conferido em jogo',
  voltarPlaneta: p => `Voltar para ${p}`, todas: 'Todas as dungeons', alertaChefe: 'Alerta de chefe', bauArmado: 'baú com armadilha',
  ev: {historical_map: 'planta histórica', historical_guide: 'guia histórico', historical_guide_inferred_cell: 'guia histórico; célula inferida', field_report: 'conferido em jogo', field_report_confirmed: 'conferido em jogo', field_screenshot: 'captura de jogo', field_screenshot_aligned: 'captura de jogo', field_confirmed: 'conferido em jogo', field_confirmed_content: 'conteúdo conferido em jogo', field_confirmed_position_compatible: 'conferido em jogo', field_encounter_confirmed_coordinate_candidate: 'encontro conferido; posição provável', field_divergence: 'difere da planta histórica', inferred: 'inferida', player_supplied_map: 'planta de referência', player_reference_transcribed: 'planta de referência', reference_only_not_stair: 'só referência', hypothesis_missing_stair: 'escada provável'},
  st: {source_index_only: 'só catálogo', transcribed_provisional: 'transcrição provisória', historical_draft: 'rascunho histórico',
       computed_provisional: 'calculada sobre grafo provisório', provisional: 'provisória', field_report: 'relato de campo', computed_on_provisional_graph: 'calculada sobre grafo provisório', historical_transcription_provisional: 'transcrição histórica provisória',
       historical_graph_story_gate: 'grafo histórico com condição narrativa', provisional_stair_pairing: 'pareamento de escadas provisório', provisional_stair_pairings: 'pareamentos de escadas provisórios', provisional_entrance_assignment: 'entradas atribuídas por inferência',
       historical_transcription_field_partial: 'planta histórica, conferida em parte', player_reference_transcribed: 'planta de referência transcrita', source_rechecked: 'fonte reconferida', field_confirmed_entry_historical_layout: 'entrada conferida em jogo; planta histórica'},
  dir: {L: 'L', O: 'O', S: 'S', N: 'N'},
  creditos: 'Cartografia de referência: Phantasy Star Cave (Missagh Alami), Gazeta de Algol, GameFAQs e conferência em jogo do CRIACOM. Fundos dos planetas: imagens do jogo. Interiores: desenhos próprios a partir da transcrição das plantas de referência. Jogo © SEGA. Não é um mapa oficial.',
  privacidade: 'Consulta apenas: sem conta, progresso, cookies, armazenamento ou estatísticas. Recarregar a página descarta as escolhas, exceto o que está no endereço.',
  fundo: 'Fundo', enPend: 'EN pendente',
  // Rota 100%
  r100: 'Rota 100%', r100Lead: 'Consulta guiada, etapa por etapa: caminho, quadrados, direções e avisos de cada trecho. Nada é gravado; recarregar volta ao início.',
  r100Roteiros: 'Roteiros desta dungeon', r100Pular: 'Pular desvio',
  r100BauTrap: 'Baú com armadilha: escolha Trap no menu do baú antes de abrir.',
  r100Queda: 'Queda obrigatória: não use Trap e não desarme este alçapão. Deixe-se cair e confira onde chegou.',
  r100Sec: 'Passagem secreta: atravesse a parede indicada no mapa.',
  r100Ir: 'Começar a Rota 100%', r100Sair: 'Desligar a Rota 100%', r100Metodo: 'Como a rota foi calculada', r100Fontes: 'Fontes da rota',
  r100Etapa: (i, n) => `Etapa ${i} de ${n}`, r100Visita: v => `${v}ª visita`, r100Prov: 'rota provisória',
  r100Ant: '← Etapa anterior', r100Prox: 'Próxima etapa →', r100Cond: 'Já cumpri a condição →', r100Fim: 'Encerrar consulta', r100Lista: 'Todas as etapas',
  r100Trava: 'Modo guiado: origem, destino e rota de referência ficam travados. Desligue a Rota 100% para voltar ao mapa manual.',
  r100Caminho: (a, b, n, d) => `${a} → ${b} · ${n} ${n === 1 ? 'quadrado' : 'quadrados'} · ${d}`,
  r100Opc: (n, d) => `Saída por magia ou item: sem caminhada. Alternativa a pé: ${n} quadrados · ${d}`,
  r100Ext: 'Etapa fora da dungeon: não há trajeto desenhado no mapa.', r100Parado: 'Sem deslocamento nesta etapa.',
  r100Trap: c => `Armadilha${c ? ' em ' + c : ''}: use Trap (Myau) antes de pisar ou de abrir. Não avance sem desarmar. No mapa manual, alçapões ficam fora das rotas.`,
  r100Chefe: 'Antes do chefe: confira a condição da conquista, HP, MP e cristais. Salve normalmente antes de entrar.',
  r100Check: 'Pré-requisito: a rota não sabe o estado da sua partida. Avance só depois de cumprir a condição.',
  r100Esc: (f, c, ok) => `Chegada prevista: ${f} · ${c}. ${ok ? 'Ligação conferida em jogo.' : 'Ligação deduzida das plantas: confira onde chegou.'}`,
  r100Geo: 'Caminho sobre a planta de referência; abra as portas no trajeto.',
  r100Onde: 'Onde você chegou?', r100Sel: 'Escolha a chegada real', r100Outra: 'Outra posição / não sei',
  r100Ok: 'A chegada coincide com o pareamento previsto. Pode avançar.',
  r100Dif: 'Chegada diferente ou desconhecida. A sequência fica pausada: não siga o próximo trecho. Use o mapa manual a partir de onde você está.',
  r100Manual: 'Abrir o mapa manual nesta posição',
  r100Retomar: 'Retomar', r100Tipo: {chest: 'Baú', stairs: 'Escada', checkpoint: 'Condição', exit: 'Saída', npc: 'NPC', boss: 'Chefe', walk: 'Trecho', waypoint: 'Trecho', pitfall: 'Queda', secret: 'Passagem secreta'},
  r100Esc2: (f, c) => `escada → ${f} ${c}`, r100Inicio1F: 'Começar após o baú do 1F',
  r100Badge: (n, nm) => nm && !/^Rota 100%/.test(nm) ? `Trechos de acesso · ${n} ${n === 1 ? 'etapa' : 'etapas'}` : `Rota 100% · ${n} etapas`, r100Total: r => `${r.roteiros} roteiros em ${r.rotas} dungeons · ${r.etapas} etapas guiadas`, r100Mais: n => `+${n} roteiros`, r100N: n => `${n} ${n === 1 ? 'etapa' : 'etapas'}`
 },
 en: {
  voltar: 'PSG1 walkthrough', marca: 'Atlas of Algol', sub: 'Detonados CRIACOM · Vol. 01 · Phantasy Star Generation 1',
  idioma: 'PT', idiomaRot: 'Ler em português', wipT: 'Reference edition',
  wip: 'All three planets and the 31 dungeons, with floor plans, treasure, doors, stairs, secret passages and complete routes. The routes are for reference: they do not follow your game.',
  resumo: r => `${r.pinos} markers on ${r.planetas} planets · ${r.dungeons} dungeons in ${r.folhas} floor plans · ${r.baus} chests · ${r.roteiros} routes with ${r.etapas} steps`,
  mundos: 'Maps', dungeons: 'Dungeons', dgsCont: r => `${r.mapeadas} mapped`,
  busca: 'Search a town, cave or item', filtro: 'Show', fTodos: 'All', fCity: 'Towns', fDungeon: 'Dungeons', fLandmark: 'Landmarks', fProv: 'Provisional',
  menos: 'Zoom out', mais: 'Zoom in', ajustar: 'Fit', mapaRot: p => `Interactive map of ${p}`,
  dica: 'Click or tap a label to open its card. Drag the map to move it. Pins are editorial: they mark the place on the map, not your position in the game.',
  indice: 'Planet index', contagem: (v, n) => `${v} of ${n} markers`, nada: 'No place matches this filter.', nadaDica: 'Change the search or the filter.',
  orient: 'Directions', semOrient: 'No surface route for this planet.',
  kcity: 'Town or port', kdungeon: 'Dungeon', klandmark: 'Landmark',
  abrirMapa: n => `Open interior map (${n} ${n === 1 ? 'sheet' : 'sheets'})`, semMapa: 'Interior map not digitized yet',
  semMapaTxt: 'A cartographic source is catalogued, but its geometry has not been transcribed. The Atlas does not draw maps without a transcription.',
  dentro: h => `Inside ${h}.`, relac: 'Linked places', fonteRota: 'Reference guide', fonteMapa: 'Original interior map', fonteGen: 'Source',
  noDet: 'In the walkthrough', lugarRot: 'Place', passoRot: 'Step',
  semPino: 'No surface pin: this place does not appear on the planet map.', verNoMapa: p => `See on ${p}`,
  certeza: 'How to read certainty', nDoc: 'Documented', nDocTxt: 'historical floor plan or recognisable landmark',
  nProv: 'Provisional', nProvTxt: 'transcription, inference or candidate position; check in the game',
  nCampo: 'Checked in play', nCampoTxt: 'checked in play, by screenshot or report',
  nCat: 'Catalogue only', nCatTxt: 'original source catalogued, no transcribed map',
  pinDoc: 'Recognisable landmark on the game map.', pinProv: 'Likely identification; check in the game.',
  idx: 'Dungeons of Algol', idxLead: 'All 31 dungeons in the game, with a floor plan for each floor. Pick a dungeon and a floor, trace the path between two points or follow a complete route, with treasure, doors, stairs and secret passages. Full completion applies to each dungeon, not to the whole game.',
  comMapa: n => `Interactive map · ${n} ${n === 1 ? 'sheet' : 'sheets'}`, soCat: 'Catalogue only', abrir: 'Open', semPlaneta: 'Not on the surface',
  trocar: 'Dungeon', folha: 'Floor or sheet', cliqueDef: 'Clicking the map sets', origem: 'Start', destino: 'Destination',
  preset: 'Reference route', manual: 'Pick points by hand', rota: 'Suggested route', semRota: 'No route in the current graph.',
  semRotaTxt: 'The points are in separate sectors or the link has not been confirmed. See the floor connections and the historical source.',
  mesmo: 'Start and destination are the same.', passos: n => `${n} ${n === 1 ? 'square' : 'squares'}`, abraPortas: 'Open the doors and check secret passages in the game.',
  rotaDoc: 'Route recorded in the database', rotaCalc: 'Computed now, over enabled passages only; trapdoors and uncertain cells are left out.',
  pois: 'Points of interest', conex: 'Floor connections', irPara: (f, c) => `Go to ${f} · ${c}`, conexCampo: 'confirmed in play', conexInf: 'inferred; check where you arrive',
  fonteFolha: 'Original historical sheet', fontePag: 'Dungeon page at Phantasy Star Cave', notas: 'Transcription notes',
  aviso: 'Floor plan transcribed from the reference sources. Check doors and stair arrivals in the game.',
  legCor: 'corridor', legPorta: 'door', legMag: 'magic door (Open)', legSec: 'secret passage', legTrapPt: 'trap', legEvt: 'event', legRota: 'route', legHaz: 'trapdoor (left out of routes)', legInc: 'uncertain cell (left out of routes)',
  legBau: 'chest (source number)', legEnt: 'entrance', legEsc: 'stairs', legChefe: 'boss', legNpc: 'NPC', legCand: 'likely position', legCampo: 'point checked in play',
  voltarPlaneta: p => `Back to ${p}`, todas: 'All dungeons', alertaChefe: 'Boss alert', bauArmado: 'trapped chest',
  ev: {historical_map: 'historical floor plan', historical_guide: 'historical guide', historical_guide_inferred_cell: 'historical guide; inferred cell', field_report: 'checked in play', field_report_confirmed: 'checked in play', field_screenshot: 'game screenshot', field_screenshot_aligned: 'game screenshot', field_confirmed: 'checked in play', field_confirmed_content: 'contents checked in play', field_confirmed_position_compatible: 'checked in play', field_encounter_confirmed_coordinate_candidate: 'encounter checked; likely position', field_divergence: 'differs from the historical plan', inferred: 'inferred', player_supplied_map: 'reference floor plan', player_reference_transcribed: 'reference floor plan', reference_only_not_stair: 'reference only', hypothesis_missing_stair: 'likely staircase'},
  st: {source_index_only: 'catalogue only', transcribed_provisional: 'provisional transcription', historical_draft: 'historical draft',
       computed_provisional: 'computed on the provisional graph', provisional: 'provisional', field_report: 'field report', computed_on_provisional_graph: 'computed on the provisional graph', historical_transcription_provisional: 'provisional historical transcription',
       historical_graph_story_gate: 'historical graph with a story condition', provisional_stair_pairing: 'provisional stair pairing', provisional_stair_pairings: 'provisional stair pairings', provisional_entrance_assignment: 'entrances assigned by inference',
       historical_transcription_field_partial: 'historical plan, partly checked in play', player_reference_transcribed: 'transcribed reference floor plan', source_rechecked: 'source rechecked', field_confirmed_entry_historical_layout: 'entrance checked in play; historical plan'},
  dir: {L: 'E', O: 'W', S: 'S', N: 'N'},
  creditos: 'Reference cartography: Phantasy Star Cave (Missagh Alami), Gazeta de Algol, GameFAQs and in-game checks by CRIACOM. Planet backgrounds: game images. Interiors: our own drawings from the transcribed reference floor plans. Game © SEGA. Not an official map.',
  privacidade: 'Reference only: no account, progress, cookies, storage or statistics. Reloading discards your choices, except what is in the address.',
  fundo: 'Background', enPend: 'EN pending',
  r100: 'Full Completion Route', r100Lead: 'Guided reference, step by step: path, squares, directions and warnings for each stretch. Nothing is saved; reloading goes back to the start.',
  r100Roteiros: 'Routes in this dungeon', r100Pular: 'Skip the detour',
  r100BauTrap: 'Trapped chest: choose Trap in the chest menu before opening it.',
  r100Queda: 'Required fall: do not use Trap and do not disarm this pit. Let yourself fall and check where you land.',
  r100Sec: 'Secret passage: walk through the wall marked on the map.',
  r100Ir: 'Start the Full Completion Route', r100Sair: 'Turn off the Full Completion Route', r100Metodo: 'How the route was computed', r100Fontes: 'Route sources',
  r100Etapa: (i, n) => `Step ${i} of ${n}`, r100Visita: v => `visit ${v}`, r100Prov: 'provisional route',
  r100Ant: '← Previous step', r100Prox: 'Next step →', r100Cond: 'I have met the condition →', r100Fim: 'End the route', r100Lista: 'All steps',
  r100Trava: 'Guided mode: start, destination and reference route are locked. Turn off the Full Completion Route to go back to the manual map.',
  r100Caminho: (a, b, n, d) => `${a} → ${b} · ${n} ${n === 1 ? 'square' : 'squares'} · ${d}`,
  r100Opc: (n, d) => `Leave by spell or item: no walking. On foot instead: ${n} squares · ${d}`,
  r100Ext: 'Step outside the dungeon: no path is drawn on the map.', r100Parado: 'No movement in this step.',
  r100Trap: c => `Trap${c ? ' at ' + c : ''}: use Trap (Myau) before stepping on it or opening it. Do not go on until it is disarmed. In the manual map, pits stay out of routes.`,
  r100Chefe: 'Before the boss: check the achievement condition, HP, MP and crystals. Save normally before going in.',
  r100Check: 'Prerequisite: the route cannot see your game state. Move on only after meeting the condition.',
  r100Esc: (f, c, ok) => `Expected arrival: ${f} · ${c}. ${ok ? 'Link checked in play.' : 'Link deduced from the floor plans: check where you arrive.'}`,
  r100Geo: 'Path over the reference floor plan; open the doors along the way.',
  r100Onde: 'Where did you arrive?', r100Sel: 'Choose your real arrival', r100Outra: 'Somewhere else / not sure',
  r100Ok: 'Your arrival matches the expected pairing. You can move on.',
  r100Dif: 'Different or unknown arrival. The sequence is paused: do not follow the next stretch. Use the manual map from where you are.',
  r100Manual: 'Open the manual map at this position',
  r100Retomar: 'Resume', r100Tipo: {chest: 'Chest', stairs: 'Stairs', checkpoint: 'Condition', exit: 'Exit', npc: 'NPC', boss: 'Boss', walk: 'Stretch', waypoint: 'Stretch', pitfall: 'Fall', secret: 'Secret passage'},
  r100Esc2: (f, c) => `stairs → ${f} ${c}`, r100Inicio1F: 'Start after the 1F chest',
  r100Badge: (n, nm) => nm && !/^Rota 100%/.test(nm) ? `Access routes · ${n} ${n === 1 ? 'step' : 'steps'}` : `Full Completion Route · ${n} steps`, r100Total: r => `${r.roteiros} routes in ${r.rotas} dungeons · ${r.etapas} guided steps`, r100Mais: n => `+${n} routes`, r100N: n => `${n} ${n === 1 ? 'step' : 'steps'}`
 }
};
const t = (k, ...a) => { const v = UI[lang][k] ?? UI.pt[k]; return typeof v === 'function' ? v(...a) : v; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pendSet = new Set(A.enPendente || []);
/* texto do banco no idioma atual: Xt = texto puro, X = HTML (com selo quando falta o EN) */
const Xt = s => { if(s == null) return ''; const k = String(s).trim(); return lang === 'en' ? (A.en[k] ?? k) : k; };
const X = s => { if(s == null) return ''; const k = String(s).trim(); if(lang === 'en' && !A.en[k] && pendSet.has(k)) return `<span class="badge-en">${t('enPend')}</span>${esc(k)}`; return esc(Xt(k)); };
const ext = (url, txt) => url ? `<a class="ax-ext" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(txt)}<span aria-hidden="true"> ↗</span></a>` : '';
const sameKey = p => p.join(',');
const coord = p => String.fromCharCode(65 + p[0]) + (p[1] + 1);
const fromCoord = c => [c.charCodeAt(0) - 65, Number(c.slice(1)) - 1];
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const svgEl = (tag, at = {}, txt) => { const e = document.createElementNS(NS, tag); for(const [k, v] of Object.entries(at)) e.setAttribute(k, v); if(txt != null) e.textContent = txt; return e; };

/* ---------------------------------------------------------------- certeza: documentada · provisória · validada em campo */
const NIVEL = {doc: ['nDoc', 'nDocTxt'], prov: ['nProv', 'nProvTxt'], campo: ['nCampo', 'nCampoTxt'], cat: ['nCat', 'nCatTxt']};
const nivelStatus = s => !s ? 'prov' : s === 'source_index_only' ? 'cat' : /^(field_confirmed|field_report|validated)/.test(s) && !/historical/.test(s) ? 'campo' : /^(historical_draft|source_rechecked)$/.test(s) ? 'doc' : 'prov';
const nivelEv = e => /^field/.test(e || '') && !/candidate|divergence/.test(e) ? 'campo' : /^historical_(map|guide)$/.test(e || '') ? 'doc' : 'prov';
const selo = (n, extra) => `<span class="ax-nv nv-${n}" title="${esc(t(NIVEL[n][1]))}"><i aria-hidden="true"></i>${esc(t(NIVEL[n][0]))}${extra ? ` · ${esc(extra)}` : ''}</span>`;
const legendaCerteza = () => `<details class="ax-certeza"><summary>${esc(t('certeza'))}</summary><ul>${Object.keys(NIVEL).map(n => `<li>${selo(n)}<span>${esc(t(NIVEL[n][1]))}</span></li>`).join('')}</ul></details>`;

/* ---------------------------------------------------------------- índices */
const pinsDe = pl => pl.overlay.pins;
const pontoDe = (pl, id) => pl.points.find(x => x.id === id);
const dgById = id => DG.find(d => d.id === id);
const planetaDaDg = id => { for(const pl of PL){ const pin = pl.overlay.pins.find(x => x.pointId === id); if(pin) return [pl, pin]; } for(const pl of PL){ const pt = pl.points.find(x => x.dungeonId === id || x.id === id); if(pt) return [pl, null]; } return [null, null]; };
const pinsDaDg = id => PL.flatMap(pl => pl.overlay.pins.filter(x => x.pointId === id).map(x => [pl, x]));
const corKind = k => ({city: 'var(--ax-city)', dungeon: 'var(--ax-dg)', landmark: 'var(--ax-mk)'}[k] || 'var(--ax-mk)');

/* links de volta ao detonado */
const urlGuia = h => `index.html${lang === 'en' ? '?lang=en' : ''}${h ? '#' + h : ''}`;
const pid = id => id.slice(1).replace('-', '.');
function chipsDetonado(lista){
  if(!lista || !lista.length) return '';
  return `<h3 class="ax-h3">${esc(t('noDet'))}</h3><p class="ax-chips">${lista.map(x => x.tipo === 'lugar'
    ? `<a class="chip c-campo" href="${urlGuia('lugar-' + x.id)}">${esc(t('lugarRot'))}: ${esc(x.nome)}</a>`
    : `<a class="chip c-cyan" href="${urlGuia(x.id)}">${pid(x.id)} · ${esc(lang === 'en' ? x.t.en || x.t.pt : x.t.pt)}</a>`).join('')}</p>`;
}

/* ---------------------------------------------------------------- estado e endereço */
const S = {modo: 'planeta', pl: PL[0].id, pin: null, dg: null, fl: 0, from: null, to: null, preset: '', clique: 'to', filtro: 'all', busca: '', zoom: 0, r100: null, rk: 0, chegada: ''};
function lerEndereco(){
  const h = decodeURIComponent(location.hash.slice(1)).split('/');
  if(h[0] === 'd'){
    if(h[1] && dgById(h[1])){
      const d = dgById(h[1]), mr = /^r(\d*)$/.exec(h[2] || ''), rk = mr ? Math.max(0, (parseInt(mr[1], 10) || 1) - 1) : 0, rt = mr ? rotasDe(d)[rk] : null;
      if(mr && rt){  // roteiros: #d/<dungeon>/r/<etapa> (1º roteiro) ou #d/<dungeon>/r2/<etapa>
        const n = Math.max(1, Math.min(rt.steps.length, parseInt(h[3], 10) || 1));
        if(S.r100 !== n || S.dg !== d.id || S.rk !== rk){ S.chegada = ''; }
        S.modo = 'dungeon'; S.dg = d.id; S.r100 = n; S.rk = rk;
        S.fl = Math.max(0, d.floors.findIndex(f => f.id === rt.steps[n - 1].origin.floorId));
        return;
      }
      S.r100 = null; if(S.dg !== d.id) S.rk = 0;
      const fi = h[2] ? d.floors.findIndex(f => f.id === h[2]) : 0, nf = fi >= 0 ? fi : 0;
      if(S.modo !== 'dungeon' || S.dg !== d.id || S.fl !== nf){ S.preset = ''; S.from = S.to = null; S.manual = false; }
      S.modo = 'dungeon'; S.dg = d.id; S.fl = nf;
    }
    else S.modo = 'indice';
  } else {
    S.modo = 'planeta';
    const pl = PL.find(p => p.id === h[1]); if(pl){ if(S.pl !== pl.id){ S.pl = pl.id; S.zoom = 0; S.filtro = 'all'; S.busca = ''; } }
    S.pin = (h[2] && PL.find(p => p.id === S.pl).overlay.pins.some(x => x.id === h[2])) ? h[2] : null;
  }
}
const hashPlaneta = (pl, pin) => `#p/${pl}${pin ? '/' + pin : ''}`;
const hashDg = (id, fl) => `#d${id ? '/' + id : ''}${id && fl ? '/' + fl : ''}`;
const hashRota = (id, n, k = S.rk) => `#d/${id}/${k ? 'r' + (k + 1) : 'r'}/${n}`;
const rotasDe = d => (d && d.guidedRoutes || []).filter(g => g.steps && g.steps.length);
const rotaDe = d => rotasDe(d)[S.rk] || rotasDe(d)[0] || null;
function irPara(h, trocar){ if(location.hash === h){ lerEndereco(); render(); return; } if(trocar) history.replaceState(null, '', location.pathname + location.search + h), lerEndereco(), render(); else location.hash = h; }
window.addEventListener('hashchange', () => { lerEndereco(); render(); });

/* ---------------------------------------------------------------- topo e rodapé */
function renderTopo(){
  const r = A.resumo, volta = urlGuia(DE || 'mundo/cartografia');
  document.documentElement.lang = lang === 'en' ? 'en-US' : 'pt-BR';
  document.title = lang === 'en' ? 'Atlas of Algol: planets and dungeons · Detonados CRIACOM · PSG1' : 'Atlas de Algol: planetas e dungeons · Detonados CRIACOM · PSG1';
  $('.skip').textContent = lang === 'en' ? 'Skip to content' : 'Pular para o conteúdo';
  $('#ax-top').innerHTML = `
   <div class="ax-barra">
     <a class="ax-voltar" href="${volta}"><span aria-hidden="true">◂</span> ${esc(t('voltar'))}</a>
     <div class="ax-marca"><span class="ax-titulo">${esc(t('marca'))}</span><span class="ax-sub">${esc(t('sub'))}</span></div>
     <div class="ax-cmd"><button type="button" class="ax-lang" data-lang aria-label="${esc(t('idiomaRot'))}">${esc(t('idioma'))}</button></div>
   </div>
   <div class="ax-wip ax-ed" role="note"><b>${esc(t('wipT'))}</b><span>${esc(t('wip'))}</span><small>${esc(t('resumo', r))}</small></div>`;
  $('#ax-rodape').innerHTML = `<div class="ax-in"><p>${esc(t('creditos'))}</p><p>${esc(t('privacidade'))}</p><p>${ext(DB.sourceIndex, 'Phantasy Star Cave · PSG1 dungeons')} ${ext(DB.worldMap.sources && DB.worldMap.sources.walkthrough, 'PS Cave walkthrough')} ${ext('https://gazetadealgol.com.br/doku.php?id=jogos:psg1', 'Gazeta de Algol')}</p></div>`;
}
function navMundos(){
  const r = A.resumo;
  return `<nav class="ax-mundos" aria-label="${esc(t('mundos'))}">
    ${PL.map(p => `<a class="ax-mundo pl-${p.id}" href="${hashPlaneta(p.id)}" ${S.modo === 'planeta' && S.pl === p.id ? 'aria-current="page"' : ''}><img src="assets/img/planetas/${p.id}.webp" alt="" width="40" height="40" loading="lazy" onerror="this.remove()"><span><b>${esc(p.name)}</b><small>${p.overlay.pins.length} ${lang === 'en' ? 'markers' : 'marcadores'}</small></span></a>`).join('')}
    <a class="ax-mundo ax-mundo-dg" href="#d" ${S.modo !== 'planeta' ? 'aria-current="page"' : ''}><span class="ax-dg-ico" aria-hidden="true"></span><span><b>${esc(t('dungeons'))}</b><small>${esc(t('dgsCont', r))}</small></span></a>
  </nav>`;
}

/* ---------------------------------------------------------------- planeta */
let vista, svg, tip = document.getElementById('ax-tip');
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function casa(p){
  const f = S.filtro;
  const okF = f === 'all' || (f === 'prov' ? p.confidence !== 'high' : p.kind === f);
  if(!okF) return false;
  const q = fold(S.busca).trim(); if(!q) return true;
  const txt = [p.name, p.note, Xt(p.name), Xt(p.note), ...(p.related || []).flatMap(r => [r.name, r.note, Xt(r.name), Xt(r.note)])].join(' ');
  return fold(txt).includes(q);
}
function renderPlaneta(){
  const pl = PL.find(p => p.id === S.pl), o = pl.overlay;
  const f = [['all', 'fTodos'], ['city', 'fCity'], ['dungeon', 'fDungeon'], ['landmark', 'fLandmark'], ['prov', 'fProv']];
  main.innerHTML = `${navMundos()}
  <div class="ax-plan">
    <section class="ax-palco-col" aria-label="${esc(t('mapaRot', pl.name))}">
      <div class="ax-ferr">
        <input type="search" id="ax-busca" value="${esc(S.busca)}" placeholder="${esc(t('busca'))}" aria-label="${esc(t('busca'))}">
        <div class="ax-seg" role="group" aria-label="${esc(t('filtro'))}">${f.map(([k, r]) => `<button type="button" data-filtro="${k}" aria-pressed="${S.filtro === k}">${esc(t(r))}</button>`).join('')}</div>
        <div class="ax-zoom"><button type="button" data-zoom="-1" aria-label="${esc(t('menos'))}">−</button><output id="ax-zoomv">100%</output><button type="button" data-zoom="1" aria-label="${esc(t('mais'))}">+</button><button type="button" data-zoom="0">${esc(t('ajustar'))}</button></div>
      </div>
      <div class="ax-vista" id="ax-vista"><svg id="ax-svg" role="group" aria-label="${esc(t('mapaRot', pl.name))}" viewBox="0 0 ${o.width} ${o.height}" preserveAspectRatio="xMinYMin meet"></svg></div>
      <ul class="ax-leg">
        <li><i class="lg-forma f-city"></i>${esc(t('kcity'))}</li><li><i class="lg-forma f-dungeon"></i>${esc(t('kdungeon'))}</li><li><i class="lg-forma f-landmark"></i>${esc(t('klandmark'))}</li>
        <li><i class="lg-linha l-doc"></i>${esc(t('nDoc'))}</li><li><i class="lg-linha l-prov"></i>${esc(t('nProv'))}</li>
      </ul>
      <p class="ax-cap">${esc(t('dica'))}</p>
      <p class="ax-cap">${esc(t('fundo'))}: ${X(o.source)}. ${ext(pl.source, lang === 'en' ? 'Historical planet map' : 'Mapa histórico do planeta')} · ${lang === 'en' ? 'Game' : 'Jogo'} © SEGA.</p>
      ${legendaCerteza()}
    </section>
    <aside class="ax-lado">
      <article class="win tabbed ax-ficha" id="ax-ficha" aria-live="polite"></article>
      <section class="ax-bloco"><h2 class="ax-h2">${esc(t('indice'))}</h2><p class="ax-cont" id="ax-cont"></p><div class="ax-lista" id="ax-lista"></div></section>
      <section class="ax-bloco"><h2 class="ax-h2">${esc(t('orient'))}</h2>${orientacao(pl)}</section>
    </aside>
  </div>`;
  vista = $('#ax-vista'); svg = $('#ax-svg');
  desenhaPinos(pl);
  ajustaZoom(S.zoom || zoomInicial(), false);
  const sel = S.pin && o.pins.find(x => x.id === S.pin);
  if(sel) requestAnimationFrame(() => centraPino(sel));
}
function orientacao(pl){
  const ids = new Set(pl.points.map(x => x.id));
  const hs = (DB.worldMap.routeHints || []).filter(h => ids.has(h.from) || ids.has(h.to));
  if(!hs.length) return `<p class="ax-cap">${esc(t('semOrient'))}</p>`;
  const nome = id => { const pt = pontoDe(pl, id); return pt ? Xt(pt.name) : id; };
  return hs.map(h => `<div class="ax-rotah"><p class="ax-rotah-de"><b>${esc(nome(h.from))}</b> <span aria-hidden="true">→</span> <b>${esc(nome(h.to))}</b>${h.vehicle ? ` · ${esc(h.vehicle)}` : ''}</p><p>${X(h.text)}</p>${ext(h.source, t('fonteGen'))}</div>`).join('');
}
function desenhaPinos(pl){
  const o = pl.overlay;
  svg.replaceChildren(svgEl('image', {href: o.image, x: 0, y: 0, width: o.width, height: o.height, preserveAspectRatio: 'none'}));
  const camada = svgEl('g', {class: 'ax-pinos'}); svg.append(camada);
  const vis = o.pins.filter(casa), fs = o.width >= 1400 ? 17 : 15;
  for(const p of vis){
    const prov = p.confidence !== 'high', cor = prov ? 'var(--ax-prov)' : corKind(p.kind);
    const g = svgEl('g', {class: `ax-pin k-${p.kind}${prov ? ' prov' : ''}`, tabindex: 0, role: 'button', 'data-pin': p.id, 'aria-label': `${Xt(p.name)}. ${Xt(p.note)}`, style: `--c:${cor}`});
    const lin = svgEl('path', {class: 'ax-guia', d: 'M0 0'});
    const r = 8.5, marca = p.kind === 'city' ? svgEl('rect', {class: 'ax-marca', x: p.x - r, y: p.y - r, width: r * 2, height: r * 2})
      : p.kind === 'dungeon' ? svgEl('path', {class: 'ax-marca', d: `M${p.x} ${p.y - r * 1.35}L${p.x + r * 1.35} ${p.y}L${p.x} ${p.y + r * 1.35}L${p.x - r * 1.35} ${p.y}Z`})
      : svgEl('circle', {class: 'ax-marca', cx: p.x, cy: p.y, r});
    const pl8 = svgEl('rect', {class: 'ax-placa', rx: 3, height: fs + 13});
    const tx = svgEl('text', {class: 'ax-ptx', 'font-size': fs}, Xt(p.name));
    g.append(lin, svgEl('circle', {class: 'ax-alvo', cx: p.x, cy: p.y, r: 20}), pl8, tx, marca);  // alvo de toque maior que o marcador
    camada.append(g);
    const w = Math.min(o.width - 10, Math.max(60, (tx.getComputedTextLength ? tx.getComputedTextLength() : Xt(p.name).length * fs * .6) + 20));
    const x = Math.min(Math.max(5, p.lx), o.width - w - 5), y = Math.min(Math.max(4, p.ly), o.height - fs - 18);
    pl8.setAttribute('x', x); pl8.setAttribute('y', y); pl8.setAttribute('width', w);
    tx.setAttribute('x', x + 10); tx.setAttribute('y', y + fs + 3);
    const ax = Math.min(Math.max(p.x, x), x + w), ay = p.y < y ? y : p.y > y + fs + 13 ? y + fs + 13 : y + (fs + 13) / 2;
    lin.setAttribute('d', `M${p.x} ${p.y}L${ax} ${ay}`);
    if(p.id === S.pin) g.classList.add('ativo');
  }
  // lista lateral
  const lista = $('#ax-lista');
  lista.innerHTML = vis.length ? vis.map(p => `<button type="button" data-pinl="${p.id}" aria-pressed="${p.id === S.pin}"><i class="lg-forma f-${p.kind}${p.confidence !== 'high' ? ' prov' : ''}" aria-hidden="true"></i><span>${X(p.name)}<small>${esc(p.confidence === 'high' ? t('nDoc') : t('nProv'))}</small></span></button>`).join('')
    : `<p class="ax-cap">${esc(t('nada'))} ${esc(t('nadaDica'))}</p>`;
  $('#ax-cont').textContent = t('contagem', vis.length, o.pins.length);
  const sel = o.pins.find(x => x.id === S.pin) || null;
  ficha(pl, sel || vis[0] || null, !sel);
}
function ficha(pl, p, previa){
  const el = $('#ax-ficha'); if(!el) return;
  if(!p){ el.innerHTML = `<span class="tab">${esc(pl.name)}</span><h2 class="ax-fn">${esc(t('nada'))}</h2><p>${esc(t('nadaDica'))}</p>`; return; }
  const pt = pontoDe(pl, p.pointId), d = dgById(p.pointId), nv = p.confidence === 'high' ? 'doc' : 'prov';
  const host = pt && pt.hostId ? pontoDe(pl, pt.hostId) : null;
  const volta = [...(A.voltaPino[`${pl.id}/${p.id}`] || []), ...(d ? A.voltaDg[d.id] || [] : [])].filter((x, i, a) => a.findIndex(y => y.tipo === x.tipo && y.id === x.id) === i);
  el.innerHTML = `<span class="tab">${esc(t('k' + p.kind))}</span>
    <h2 class="ax-fn">${X(p.name)}</h2>
    <p class="ax-chips">${selo(nv)}${d ? (d.floors.length ? `<span class="ax-nv nv-prov">${esc(t('comMapa', d.floors.length))}</span>` : selo('cat')) : ''}</p>
    <p>${X(p.note)}</p>
    ${host ? `<p class="ax-cap">${esc(t('dentro', Xt(host.name)))}</p>` : ''}
    <p class="ax-cap">${esc(nv === 'doc' ? t('pinDoc') : t('pinProv'))}</p>
    ${d ? (d.floors.length ? `<p><a class="ax-btn" href="${hashDg(d.id)}">${esc(t('abrirMapa', d.floors.length))}</a></p>` : `<div class="ax-pend"><b>${esc(t('semMapa'))}</b><p>${esc(t('semMapaTxt'))}</p>${ext(d.source, t('fontePag'))}</div>`) : ''}
    ${(p.related || []).length ? `<h3 class="ax-h3">${esc(t('relac'))}</h3>${p.related.map(r => { const rd = r.dungeonId ? dgById(r.dungeonId) : DG.find(x => x.name === r.name); return `<div class="ax-rel"><b>${X(r.name)}</b><p>${X(r.note)}</p><p class="ax-chips">${rd && rd.floors.length ? `<a class="ax-btn ax-btn-s" href="${hashDg(rd.id)}">${esc(t('abrirMapa', rd.floors.length))}</a>` : rd ? selo('cat') : ''}${ext(r.source, t('fonteMapa'))}</p></div>`; }).join('')}` : ''}
    ${chipsDetonado(volta)}
    <p class="ax-fontes">${ext(p.source, t('fonteRota'))}${p.dungeonSource ? ' ' + ext(p.dungeonSource, t('fonteMapa')) : ''}</p>`;
  if(previa) el.classList.add('previa'); else el.classList.remove('previa');
}
function selecionaPino(id, rolar){
  const pl = PL.find(p => p.id === S.pl), p = pl.overlay.pins.find(x => x.id === id); if(!p) return;
  S.pin = id;
  history.replaceState(null, '', location.pathname + location.search + hashPlaneta(pl.id, id));
  $$('.ax-pin').forEach(g => g.classList.toggle('ativo', g.dataset.pin === id));
  $$('#ax-lista [data-pinl]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pinl === id)));
  ficha(pl, p, false);
  if(rolar) centraPino(p, true);
}
/* zoom e arrasto */
function zoomInicial(){ const w = vista ? vista.clientWidth : 900; return w < 700 ? Math.min(3, Math.max(1, 760 / Math.max(w, 1))) : 1; }
function ajustaZoom(z, manterCentro = true){
  if(!vista) return;
  const antes = manterCentro ? [(vista.scrollLeft + vista.clientWidth / 2) / Math.max(1, svg.clientWidth), (vista.scrollTop + vista.clientHeight / 2) / Math.max(1, svg.clientHeight)] : null;
  S.zoom = Math.min(4, Math.max(1, z));
  svg.style.width = Math.round(vista.clientWidth * S.zoom) + 'px';
  const v = $('#ax-zoomv'); if(v) v.textContent = Math.round(S.zoom * 100) + '%';
  if(antes){ vista.scrollLeft = antes[0] * svg.clientWidth - vista.clientWidth / 2; vista.scrollTop = antes[1] * svg.clientHeight - vista.clientHeight / 2; }
}
function centraPino(p, suave){
  const pl = PL.find(x => x.id === S.pl), k = svg.clientWidth / pl.overlay.width;
  const l = p.x * k - vista.clientWidth / 2, tp = p.y * k - vista.clientHeight / 2;
  if(suave && !RM) vista.scrollTo({left: l, top: tp, behavior: 'smooth'}); else { vista.scrollLeft = l; vista.scrollTop = tp; }
}
let arrasto = null;
function ligaArrasto(){
  vista.addEventListener('pointerdown', e => { if(e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.ax-pin')) return; e.preventDefault(); arrasto = {x: e.clientX, y: e.clientY, l: vista.scrollLeft, t: vista.scrollTop, moveu: false}; vista.classList.add('arrastando'); });
}
window.addEventListener('pointermove', e => { if(!arrasto || !vista) return; const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y; if(Math.abs(dx) + Math.abs(dy) > 3) arrasto.moveu = true; vista.scrollLeft = arrasto.l - dx; vista.scrollTop = arrasto.t - dy; });
window.addEventListener('pointerup', () => { if(arrasto){ arrasto = null; vista && vista.classList.remove('arrastando'); } });
function mostraTip(p, e){
  tip.innerHTML = `<strong>${X(p.name)}</strong><span>${X(p.note)}</span>`; tip.hidden = false;
  const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 10), y = Math.min(e.clientY + 16, innerHeight - tip.offsetHeight - 10);
  tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px';
}
const escondeTip = () => { tip.hidden = true; };

/* ---------------------------------------------------------------- dungeons: índice */
function renderIndice(){
  const grupos = PL.map(pl => [pl, DG.filter(d => planetaDaDg(d.id)[0] === pl)]);
  const fora = DG.filter(d => !planetaDaDg(d.id)[0]);
  if(fora.length) grupos.push([null, fora]);
  main.innerHTML = `${navMundos()}
  <section class="ax-idx">
    <h1 class="ax-h1">${esc(t('idx'))}</h1>
    <p class="ax-lead">${esc(t('idxLead'))}</p>
    <p class="ax-r100-tot"><span class="ax-r100-selo">${esc(t('r100'))}</span>${esc(t('r100Total', A.resumo))}</p>
    ${legendaCerteza()}
    <div class="ax-idx-cols">${grupos.map(([pl, ds]) => `<section class="ax-idx-pl pl-${pl ? pl.id : 'fora'}"><h2 class="ax-h2">${esc(pl ? pl.name : t('semPlaneta'))} <small>${ds.filter(d => d.floors.length).length}/${ds.length}</small></h2>
      <ul>${ds.map(d => `<li class="${d.floors.length ? 'tem' : 'cat'}"><a href="${hashDg(d.id)}"><b>${X(d.name)}</b><span>${d.floors.length ? `<span class="ax-nv nv-prov"><i aria-hidden="true"></i>${esc(t('comMapa', d.floors.length))}</span>` : selo('cat')}${rotasDe(d)[0] ? `<span class="ax-r100-tag">${esc(t('r100Badge', rotasDe(d)[0].steps.length, rotasDe(d)[0].name))}${rotasDe(d).length > 1 ? ' · ' + esc(t('r100Mais', rotasDe(d).length - 1)) : ''}</span>` : ''}</span></a></li>`).join('')}</ul></section>`).join('')}</div>
  </section>`;
}

/* ---------------------------------------------------------------- dungeons: mapa interno */
let D0, F0;
const bloqueado = (f, p) => f.hazards.some(v => sameKey(v) === sameKey(p)) || f.uncertainCells.some(v => sameKey(v) === sameKey(p));
function bfs(f, a, b){
  const g = new Map();
  for(const e of f.edges){ if(!e.enabled || bloqueado(f, e.a) || bloqueado(f, e.b)) continue; const x = sameKey(e.a), y = sameKey(e.b); if(!g.has(x)) g.set(x, []); if(!g.has(y)) g.set(y, []); g.get(x).push(y); g.get(y).push(x); }
  const chefe = new Set(f.points.filter(p => p.type === 'boss').map(p => sameKey(p.cell)));
  const fila = [[a]], visto = new Set([a]);
  for(let i = 0; i < fila.length; i++){
    const cam = fila[i], x = cam[cam.length - 1];
    if(x === b) return cam.map(k => k.split(',').map(Number));
    for(const n of g.get(x) || []) if(!visto.has(n) && (n === b || !chefe.has(n))){ visto.add(n); fila.push([...cam, n]); }
  }
  return null;
}
function direcoes(path){
  const r = [], D = t('dir');
  for(let i = 1; i < path.length; i++){
    const a = path[i - 1], b = path[i], d = b[0] > a[0] ? '→ ' + D.L : b[0] < a[0] ? '← ' + D.O : b[1] > a[1] ? '↓ ' + D.S : '↑ ' + D.N;
    if(r.length && r[r.length - 1].d === d) r[r.length - 1].n++; else r.push({d, n: 1});
  }
  return r.map(x => x.d + ' ' + x.n).join(' · ');
}
function celulas(f){ return f.rows.flatMap((r, y) => r.map(x => [x, y])).filter(p => !bloqueado(f, p)); }
function conexoes(d, f){
  const out = [];
  for(const l of d.floorLinks || []) for(const [aq, la] of [['a', 'b'], ['b', 'a']]) if(l[aq].floor === f.id) out.push({aqui: l[aq].coordinate, la: l[la].floor, lc: l[la].coordinate, nv: /field/.test(l.evidence || '') ? 'campo' : 'prov', ev: l.evidence});
  for(const l of d.floorConnections || []) for(const [aq, la] of [['a', 'b'], ['b', 'a']]) if(l[aq][0] === f.id) out.push({aqui: l[aq][1], la: l[la][0], lc: l[la][1], nv: l.status === 'field_confirmed' ? 'campo' : 'prov', ev: l.status});
  return out;
}
/* ---------------------------------------------------------------- Rota 100% (rotas guiadas do banco) */
const rotaRetomar = rt => rt.resume ? {i: rt.resume.index, rot: Xt(rt.resume.label)} : Number.isInteger(rt.startAfterFirstChestIndex) ? {i: rt.startAfterFirstChestIndex, rot: t('r100Inicio1F')} : null;
function tituloEtapa(st){
  const T = t('r100Tipo');
  if(st.kind === 'stairs' || (st.kind === 'pitfall' && st.arrival)) return `${T[st.kind]} ${st.destination.coordinate} → ${Xt(st.arrival.floor)} · ${st.arrival.coordinate}`;
  if(st.kind === 'chest') return `${T.chest} ${st.destination.coordinate} · ${Xt(st.label)}`;
  if(st.kind === 'boss') return `${Xt(st.label)} · ${st.destination.coordinate}`;
  return Xt(st.label);
}
function avisoEtapa(d, st){
  if(st.kind === 'pitfall') return ['trap', t('r100Queda')];
  if(st.requiresTrap) return ['trap', t('r100Trap', st.trapCoordinate)];
  if(st.chestTrap) return ['trap', t('r100BauTrap')];
  if(st.kind === 'secret') return ['geo', t('r100Sec')];
  if(st.kind === 'stairs') return ['esc', t('r100Esc', Xt(st.arrival.floor), st.arrival.coordinate, st.connectionStatus === 'field_confirmed')];
  if(st.kind === 'boss') return ['chefe', t('r100Chefe')];
  if(st.kind === 'checkpoint' || st.prerequisite) return ['cond', t('r100Check')];
  return ['geo', t('r100Geo')];
}
function opcoesChegada(d, st){
  const f = d.floors.find(x => x.id === st.arrival.floorId); if(!f) return [];
  const tipo = st.arrival.pointType;
  const pts = st.kind === 'pitfall' ? [] : f.points.filter(p => tipo ? p.type === tipo : /^stairs/.test(p.type));
  const lista = pts.map(p => [sameKey(p.cell), p.coordinate || coord(p.cell)]);
  if(!lista.some(([k]) => k === sameKey(st.arrival.cell))) lista.push([sameKey(st.arrival.cell), st.arrival.coordinate]);
  return lista.sort((a, b) => a[1].localeCompare(b[1], 'en', {numeric: true}));
}
function bannerRota(d, rt){
  const ativo = S.r100 != null, ret = rotaRetomar(rt), n = rt.steps.length, baus = rt.steps.filter(x => x.kind === 'chest').length, todas = rotasDe(d);
  return `<section class="ax-r100${ativo ? ' on' : ''}" aria-labelledby="ax-r100-t">
    <div class="ax-r100-cab">
      <div><p class="ax-r100-selo">${esc(t('r100'))}</p><h2 class="ax-h2" id="ax-r100-t">${/—/.test(rt.name) ? X(rt.name) : `${esc(t('r100'))} — ${X(d.name)}`}</h2>
        ${rt.summary ? `<p class="ax-r100-sum">${X(rt.summary)}</p>` : ''}
        <p class="ax-chips">${rt.status ? (() => { const nv = nivelStatus(rt.status), rot = t('st')[rt.status] || rt.status; return selo(nv, rot.toLowerCase() === t(NIVEL[nv][0]).toLowerCase() ? '' : rot); })() : ''}<span class="chip">${esc(t('r100N', n))}</span>${baus ? `<span class="chip">${baus} ${esc(t('r100Tipo').chest.toLowerCase())}${baus > 1 && lang === 'pt' ? 's' : baus > 1 ? 's' : ''}</span>` : ''}</p></div>
      <div class="ax-r100-bts">${ativo
        ? `<a class="ax-btn ax-btn-s" href="${hashDg(d.id, d.floors[S.fl].id)}">${esc(t('r100Sair'))}</a>`
        : `<a class="ax-btn ax-r100-ir" href="${hashRota(d.id, 1)}">▶ ${esc(t('r100Ir'))}</a>${ret ? `<a class="ax-btn ax-btn-s" href="${hashRota(d.id, ret.i + 1)}">${esc(t('r100Retomar'))}: ${esc(ret.rot)}</a>` : ''}`}</div>
    </div>
    ${todas.length > 1 ? `<nav class="ax-r100-lista" aria-label="${esc(t('r100Roteiros'))}"><span>${esc(t('r100Roteiros'))}</span>${todas.map((g, k) => `<a class="chip${g === rt ? ' on' : ''}" href="${hashRota(d.id, 1, k)}" ${g === rt ? 'aria-current="true"' : ''}>${X(g.name)}<small>${g.steps.length}</small></a>`).join('')}</nav>` : ''}
    ${ativo ? `<div class="ax-r100-prog" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${S.r100}" aria-label="${esc(t('r100Etapa', S.r100, n))}"><i style="width:${(S.r100 / n * 100).toFixed(1)}%"></i></div>` : `<p class="ax-r100-lead">${esc(t('r100Lead'))} ${X(rt.scope)}</p>`}
    ${rt.method || (rt.sources || []).length ? `<details class="ax-r100-met"><summary>${esc(t(rt.method ? 'r100Metodo' : 'r100Fontes'))}</summary>${rt.method ? `<p>${X(rt.method)}</p>` : ''}${(rt.sources || []).length ? `<p class="ax-chips">${rt.sources.map((u, i) => ext(u, `${t('r100Fontes')} ${i + 1}`)).join(' ')}</p>` : ''}</details>` : ''}
  </section>`;
}
function painelEtapa(d, rt){
  const n = rt.steps.length, i = S.r100, st = rt.steps[i - 1], [tipoAv, txtAv] = avisoEtapa(d, st);
  const dir = st.path && st.path.length > 1 ? direcoes(st.path) : '';
  const anda = st.optionalWalking ? t('r100Opc', st.moves, dir) : st.moves ? t('r100Caminho', st.origin.coordinate, st.destination.coordinate, st.moves, dir) : st.external ? t('r100Ext') : t('r100Parado');
  const esc_ = !!st.arrival && (st.kind === 'stairs' || st.kind === 'pitfall'), ok = esc_ && S.chegada === sameKey(st.arrival.cell);
  const extra = st.chestTrap && (st.requiresTrap || st.kind !== 'chest') ? `<p class="ax-etapa-av av-trap" role="note">${esc(t('r100BauTrap'))}</p>` : '';
  const pula = Number.isInteger(st.skipToIndex) && st.skipToIndex < n ? `<a class="ax-btn ax-btn-s ax-pula" href="${hashRota(d.id, st.skipToIndex + 1)}">${esc(t('r100Pular'))}: ${X(st.skipLabel || '')}</a>` : '';
  const prox = i === n ? `<a class="ax-btn" href="${hashDg(d.id, d.floors[S.fl].id)}">${esc(t('r100Fim'))}</a>`
    : (esc_ && !ok) ? `<button type="button" class="ax-btn" disabled>${esc(t('r100Prox'))}</button>`
    : `<a class="ax-btn ax-r100-prox" href="${hashRota(d.id, i + 1)}">${esc(st.kind === 'checkpoint' ? t('r100Cond') : t('r100Prox'))}</a>`;
  const fl = d.floors.find(x => x.id === st.origin.floorId);
  return `<article class="ax-etapa k-${st.kind}" aria-labelledby="ax-etapa-t">
    <p class="ax-etapa-meta">${esc(t('r100Etapa', i, n))} · ${X(fl ? fl.label : st.origin.floor)}${st.phase && rt.steps.some(x => x.phase && x.phase !== st.phase) ? ` · ${esc(t('r100Visita', st.phase))}` : ''}</p>
    <h3 class="ax-etapa-t" id="ax-etapa-t"><span class="ax-etapa-k">${esc(t('r100Tipo')[st.kind] || st.kind)}</span>${esc(tituloEtapa(st))}</h3>
    <p class="ax-etapa-anda">${esc(anda)}</p>
    <p class="ax-etapa-faz">${st.instructionEn && lang === 'en' ? esc(st.instructionEn) : X(st.instruction)}</p>
    <p class="ax-etapa-av av-${tipoAv}" role="${tipoAv === 'trap' ? 'alert' : 'note'}">${esc(txtAv)}</p>${extra}${pula ? `<p class="ax-pula-l">${pula}</p>` : ''}
    ${esc_ ? `<div class="ax-chegada"><label class="ax-campo">${esc(t('r100Onde'))}<select id="ax-chegada"><option value="">${esc(t('r100Sel'))}</option>${opcoesChegada(d, st).map(([k, c]) => `<option value="${k}" ${S.chegada === k ? 'selected' : ''}>${esc(c)}</option>`).join('')}<option value="outra" ${S.chegada === 'outra' ? 'selected' : ''}>${esc(t('r100Outra'))}</option></select></label>
      ${S.chegada ? (ok ? `<p class="ax-chegada-ok" role="status">${esc(t('r100Ok'))}</p>` : `<p class="ax-chegada-dif" role="alert">${esc(t('r100Dif'))}</p>${S.chegada !== 'outra' ? `<button type="button" class="ax-btn ax-btn-s" data-r100manual="${esc(S.chegada)}">${esc(t('r100Manual'))}</button>` : ''}`) : ''}</div>` : ''}
    <div class="ax-etapa-nav">${i > 1 ? `<a class="ax-btn ax-btn-s" href="${hashRota(d.id, i - 1)}">${esc(t('r100Ant'))}</a>` : '<span></span>'}${prox}</div>
    <details class="ax-etapas" ${matchMedia('(min-width: 1061px)').matches ? 'open' : ''}><summary>${esc(t('r100Lista'))} (${n})</summary>
      <ol>${rt.steps.map((x, j) => `<li class="k-${x.kind}${x.requiresTrap || x.chestTrap || x.kind === 'pitfall' ? ' trap' : ''}"><a href="${hashRota(d.id, j + 1)}" ${j + 1 === i ? 'aria-current="step"' : ''}><b>${j + 1}</b><span>${esc(Xt(x.origin.floor))} · ${esc(x.origin.coordinate)} → ${esc(x.destination.coordinate)} · ${(x.kind === 'stairs' || x.kind === 'pitfall') && x.arrival ? esc(t('r100Esc2', Xt(x.arrival.floor), x.arrival.coordinate)) : esc(Xt(x.label))}</span></a></li>`).join('')}</ol>
    </details>
  </article>`;
}
function renderDungeon(){
  const d = dgById(S.dg); D0 = d;
  const [pl, pin] = planetaDaDg(d.id), pinos = pinsDaDg(d.id);
  const opts = PL.map(p => `<optgroup label="${esc(p.name)}">${DG.filter(x => planetaDaDg(x.id)[0] === p).map(x => `<option value="${x.id}" ${x.id === d.id ? 'selected' : ''}>${esc(Xt(x.name))}${x.floors.length ? '' : ' · ' + esc(t('soCat'))}</option>`).join('')}</optgroup>`).join('')
    + (DG.some(x => !planetaDaDg(x.id)[0]) ? `<optgroup label="${esc(t('semPlaneta'))}">${DG.filter(x => !planetaDaDg(x.id)[0]).map(x => `<option value="${x.id}" ${x.id === d.id ? 'selected' : ''}>${esc(Xt(x.name))}${x.floors.length ? '' : ' · ' + esc(t('soCat'))}</option>`).join('')}</optgroup>` : '');
  const volta = A.voltaDg[d.id] || [];
  const cab = `${navMundos()}
  <nav class="ax-trilha" aria-label="breadcrumb"><a href="#d">${esc(t('todas'))}</a>${pl ? ` <span aria-hidden="true">·</span> <a href="${hashPlaneta(pl.id, pin && pin.id)}">${esc(t('voltarPlaneta', pl.name))}</a>` : ''}</nav>
  <header class="ax-dg-cab">
    <div><h1 class="ax-h1">${X(d.name)}</h1>
      <p class="ax-chips">${pl ? `<span class="chip pl-chip pl-${pl.id}">${esc(pl.name)}</span>` : ''}${d.floors.length ? `<span class="chip">${esc(t('comMapa', d.floors.length))}</span>${rotasDe(d).length ? `<span class="chip">${esc(t('r100Badge', rotasDe(d)[0].steps.length, rotasDe(d)[0].name))}</span>` : ''}` : selo('cat')}</p></div>
    <label class="ax-campo">${esc(t('trocar'))}<select id="ax-dgsel">${opts}</select></label>
  </header>`;
  if(!d.floors.length){
    const pts = PL.flatMap(p => p.points.filter(x => x.dungeonId === d.id || x.id === d.id).map(x => [p, x]));
    main.innerHTML = `${cab}
    <div class="ax-dg-vazio win">
      <h2 class="ax-h2">${esc(t('semMapa'))}</h2>
      <p>${esc(t('semMapaTxt'))}</p>
      ${d.notes ? `<p class="ax-nota">${X(d.notes)}</p>` : ''}
      ${pts.map(([p, x]) => `<p>${X(x.note)}</p>`).join('')}
      <p class="ax-chips">${ext(d.source, t('fontePag'))}${pinos.map(([p, x]) => `<a class="ax-btn ax-btn-s" href="${hashPlaneta(p.id, x.id)}">${esc(t('verNoMapa', p.name))}: ${esc(Xt(x.name))}</a>`).join('')}</p>
      ${!pinos.length ? `<p class="ax-cap">${esc(t('semPino'))}</p>` : ''}
      ${chipsDetonado(volta)}
    </div>`;
    return;
  }
  if(S.fl >= d.floors.length) S.fl = 0;
  const f = d.floors[S.fl]; F0 = f;
  const rt = rotaDe(d), ativo = !!(rt && S.r100);
  main.innerHTML = `${cab}
  ${rt ? bannerRota(d, rt) : ''}
  ${d.floors.length > 1 ? `<div class="ax-andares" role="group" aria-label="${esc(t('folha'))}">${d.floors.map((x, i) => `<a href="${hashDg(d.id, x.id)}" ${i === S.fl ? 'aria-current="true"' : ''}>${X(x.label)}</a>`).join('')}</div>` : `<p class="ax-andar-u">${X(f.label)}</p>`}
  <div class="ax-dg${ativo ? ' r100-on' : ''}">
    <section class="ax-dg-mapa">
      <div class="ax-grade" id="ax-grade"></div>
      <ul class="ax-leg ax-leg-dg">
        <li><i class="lg-cel"></i>${esc(t('legCor'))}</li><li><i class="lg-porta"></i>${esc(t('legPorta'))}</li>${f.edges.some(e => e.requirement) ? `<li><i class="lg-porta mag"></i>${esc(t('legMag'))}</li>` : ''}<li><i class="lg-sec"></i>${esc(t('legSec'))}</li><li><i class="lg-rota"></i>${esc(t('legRota'))}</li>
        <li><i class="lg-cel haz">×</i>${esc(t('legHaz'))}</li><li><i class="lg-cel inc">?</i>${esc(t('legInc'))}</li>
        <li><i class="lg-pt pt-chest">1</i>${esc(t('legBau'))}</li><li><i class="lg-pt pt-entrance">E</i>${esc(t('legEnt'))}</li><li><i class="lg-pt pt-stairs">↑↓</i>${esc(t('legEsc'))}</li><li><i class="lg-pt pt-boss">!</i>${esc(t('legChefe'))}</li><li><i class="lg-pt pt-npc">N</i>${esc(t('legNpc'))}</li><li><i class="lg-pt pt-trap">T</i>${esc(t('legTrapPt'))}</li>
        <li><i class="lg-cand"></i>${esc(t('legCand'))}</li><li><i class="lg-pt pt-campo">✓</i>${esc(t('legCampo'))}</li>
      </ul>
      <p class="ax-fontes">${ext(f.sourceImage, t('fonteFolha'))} ${ext(d.source, t('fontePag'))}</p>
      ${legendaCerteza()}
    </section>
    <section class="ax-dg-painel">
      ${ativo ? painelEtapa(d, rt) + `<p class="ax-r100-trava">${esc(t('r100Trava'))}</p>` : ''}
      <fieldset class="ax-manual" ${ativo ? 'disabled' : ''}><legend class="sr">${esc(t('manual'))}</legend>
      <div class="ax-dois">
        <label class="ax-campo">${esc(t('origem'))}<select id="ax-de"></select></label>
        <label class="ax-campo">${esc(t('destino'))}<select id="ax-ate"></select></label>
      </div>
      <label class="ax-campo">${esc(t('preset'))}<select id="ax-preset"><option value="">${esc(t('manual'))}</option>${(f.routes || []).map((r, i) => `<option value="${i}">${esc((r.from || coord(r.path[0])) + ' → ' + (r.to || coord(r.path[r.path.length - 1])))}: ${esc(Xt(r.label))}</option>`).join('')}</select></label>
      <div class="ax-seg ax-clique" role="group" aria-label="${esc(t('cliqueDef'))}"><span>${esc(t('cliqueDef'))}</span><button type="button" data-clique="from" aria-pressed="${S.clique === 'from'}">${esc(t('origem'))}</button><button type="button" data-clique="to" aria-pressed="${S.clique === 'to'}">${esc(t('destino'))}</button></div>
      </fieldset>
      <div class="ax-rota win tabbed"><span class="tab">${esc(t('rota'))}</span><p class="ax-rota-txt" id="ax-rota" aria-live="polite"></p><p class="ax-cap" id="ax-rota-det"></p><p id="ax-rota-nv"></p></div>
      ${f.bossWarning ? `<div class="ax-alerta" role="note"><b>${esc(t('alertaChefe'))} · ${esc(f.bossWarning.coordinate)}</b><span>${X(f.bossWarning.label)}</span><span>${X(f.bossWarning.note)}</span></div>` : ''}
      <div class="ax-nota">${d.notes ? `<p>${X(d.notes)}</p>` : ''}${f.notes ? `<p>${X(f.notes)}</p>` : ''}<p class="ax-cap">${f.status ? selo(nivelStatus(f.status), t('st')[f.status] || '') + ' ' : ''}${esc(t('aviso'))}</p></div>
      <h2 class="ax-h3">${esc(t('pois'))}</h2>
      <ul class="ax-pois">${f.points.map(p => `<li><button type="button" data-poi="${sameKey(p.cell)}" aria-label="${esc(t('destino'))}: ${esc(Xt(p.label))}">${esc(p.coordinate || coord(p.cell))}</button><span>${X(p.label)}${p.trap ? ` <span class="chip c-trap">${esc(t('bauArmado'))}</span>` : ''} ${selo(nivelEv(p.evidence), t('ev')[p.evidence] || '')}</span></li>`).join('')}</ul>
      ${(() => { const c = conexoes(d, f); return c.length ? `<h2 class="ax-h3">${esc(t('conex'))}</h2><ul class="ax-conex">${c.map(x => { const fi = d.floors.findIndex(y => y.id === x.la), lab = fi >= 0 ? Xt(d.floors[fi].label) : x.la; return `<li><b>${esc(x.aqui)}</b> ↔ ${esc(lab)} · ${esc(x.lc)} ${selo(x.nv, x.nv === 'campo' ? t('conexCampo') : t('conexInf'))}${fi >= 0 ? ` <a class="ax-btn ax-btn-s" href="${hashDg(d.id, x.la)}" data-chega="${esc(x.lc)}">${esc(t('irPara', lab, x.lc))}</a>` : ''}</li>`; }).join('')}</ul>` : ''; })()}
      ${chipsDetonado(volta)}
    </section>
  </div>`;
  const cel = celulas(f), rot = p => { const q = f.points.find(x => sameKey(x.cell) === sameKey(p)); return coord(p) + (q ? ' · ' + Xt(q.label) : ''); };
  const op = cel.map(p => `<option value="${sameKey(p)}">${esc(rot(p))}</option>`).join('');
  $('#ax-de').innerHTML = op; $('#ax-ate').innerHTML = op;
  const valida = v => v && cel.some(p => sameKey(p) === v) ? v : null;
  if(S.chega){ S.from = valida(sameKey(fromCoord(S.chega))); S.to = null; S.preset = ''; S.chega = null; S.manual = true; }
  if(S.preset !== '' && f.routes && f.routes[S.preset]){ /* mantém */ } else S.preset = '';
  const ent = f.points.find(p => p.type === 'entrance') || f.points[0], alvo = f.points.find(p => p.type === 'chest' && p !== ent) || f.points.find(p => p !== ent) || f.points[f.points.length - 1];
  S.from = valida(S.from) || (ent && sameKey(ent.cell)) || sameKey(cel[0]);
  S.to = valida(S.to) || (alvo && sameKey(alvo.cell)) || sameKey(cel[cel.length - 1]);
  if(S.preset === '' && f.routes && f.routes.length && !S.manual){ S.preset = 0; }
  desenhaGrade();
}
function desenhaGrade(){
  const d = D0, f = F0; if(!f) return;
  let path = null, gravada = null;
  const rt = rotaDe(d), etapa = rt && S.r100 ? rt.steps[S.r100 - 1] : null;
  if(etapa){  // Rota 100%: o caminho vem do banco (inclui a travessia protegida por Trap, que o roteador manual evita)
    if(etapa.origin.floorId === f.id){ path = etapa.path && etapa.path.length ? etapa.path : [etapa.origin.cell]; S.from = sameKey(etapa.origin.cell); S.to = sameKey(etapa.destination.floorId === f.id ? etapa.destination.cell : path[path.length - 1]); }
    else path = null;
  }
  else if(S.preset !== '' && f.routes && f.routes[S.preset]){ gravada = f.routes[S.preset]; path = gravada.path; S.from = sameKey(path[0]); S.to = sameKey(path[path.length - 1]); }
  else path = bfs(f, S.from, S.to);
  $('#ax-de').value = S.from; $('#ax-ate').value = S.to; $('#ax-preset').value = String(S.preset);
  const w = 28, ox = 28, oy = 26, C = p => [ox + (p[0] + .5) * w, oy + (p[1] + .5) * w];
  const rota = path ? (path.length === 1 ? t('mesmo') : direcoes(path)) : t('semRota');
  $('#ax-rota').textContent = rota;
  $('#ax-rota-det').textContent = path ? (path.length > 1 ? `${t('passos', path.length - 1)} · ${coord(path[0])} → ${coord(path[path.length - 1])}. ${t('abraPortas')}` : '') : t('semRotaTxt');
  $('#ax-rota-nv').innerHTML = etapa ? `<span class="ax-cap">${esc(t('r100'))}: ${X(rt.name)}</span>` : gravada ? `${selo(nivelStatus(gravada.status || gravada.evidence), t('st')[gravada.status || gravada.evidence] || '')} <span class="ax-cap">${esc(t('rotaDoc'))}</span>` : `${selo('prov')} <span class="ax-cap">${esc(t('rotaCalc'))}</span>`;
  const s = svgEl('svg', {viewBox: `0 0 ${ox + f.width * w + 10} ${oy + f.height * w + 10}`, role: 'img', 'aria-label': `${Xt(d.name)} · ${Xt(f.label)} · ${rota}`, class: 'ax-gsvg'});
  s.style.minWidth = Math.min(f.width * 30 + 40, 640) + 'px';  // no celular a grade rola de lado em vez de encolher abaixo do toque
  for(let x = 0; x < f.width; x++) s.append(svgEl('text', {x: ox + (x + .5) * w, y: 17, class: 'ax-gix'}, String.fromCharCode(65 + x)));
  for(let y = 0; y < f.height; y++){
    s.append(svgEl('text', {x: 13, y: oy + (y + .68) * w, class: 'ax-gix'}, y + 1));
    for(let x = 0; x < f.width; x++) s.append(svgEl('rect', {x: ox + x * w, y: oy + y * w, width: w, height: w, class: 'ax-gfundo'}));
  }
  for(let y = 0; y < f.height; y++) for(const x of f.rows[y]){
    const p = [x, y], unc = f.uncertainCells.some(v => sameKey(v) === sameKey(p)), haz = f.hazards.some(v => sameKey(v) === sameKey(p));
    s.append(svgEl('rect', {x: ox + x * w + 1.5, y: oy + y * w + 1.5, width: w - 3, height: w - 3, rx: 2, class: 'ax-gcel' + (unc ? ' inc' : haz ? ' haz' : '')}));
    if(unc || haz) s.append(svgEl('text', {x: C(p)[0], y: C(p)[1] + 5, class: 'ax-gsim'}, unc ? '?' : '×'));
  }
  // ligações entre células vizinhas (corredor) para ler o desenho como planta
  for(const e of f.edges){
    if(!e.enabled) continue;
    const [x1, y1] = C(e.a), [x2, y2] = C(e.b);
    if(e.kind === 'corridor'){ s.append(svgEl('line', {x1, y1, x2, y2, class: 'ax-gcor'})); continue; }
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vert = x1 !== x2;
    s.append(svgEl('line', {x1: vert ? mx : mx - w * .42, x2: vert ? mx : mx + w * .42, y1: vert ? my - w * .42 : my, y2: vert ? my + w * .42 : my, class: e.kind === 'secret' ? 'ax-gsec' : 'ax-gporta' + (e.requirement ? ' mag' : '')}));
  }
  if(path && path.length > 1) s.append(svgEl('polyline', {points: path.map(p => C(p).join(',')).join(' '), class: 'ax-grota' + (etapa ? ' r100' : '') + (etapa && (etapa.requiresTrap || etapa.kind === 'pitfall') ? ' trap' : '')}));
  if(f.bossWarning && f.bossWarning.encounterCell){ const [x, y] = C(f.bossWarning.encounterCell); s.append(svgEl('rect', {x: x - 13, y: y - 13, width: 26, height: 26, class: 'ax-gchefe'})); }
  for(const q of f.fieldLocationCandidates || []){ const [x, y] = C(q.cell); s.append(svgEl('rect', {x: x - 12, y: y - 12, width: 24, height: 24, class: 'ax-gcand'})); }
  for(const p of f.points){
    const [x, y] = C(p.cell), tipo = /^stairs/.test(p.type) ? 'stairs' : p.type;
    const g = svgEl('g', {class: `ax-gpt pt-${tipo}`});
    g.append(svgEl('title', {}, `${p.coordinate || coord(p.cell)} · ${Xt(p.label)}${p.trap ? ' · ' + t('bauArmado') : ''}${t('ev')[p.evidence] ? ' · ' + t('ev')[p.evidence] : ''}`));
    if(tipo === 'chest') g.append(svgEl('rect', {x: x - 9.5, y: y - 9.5, width: 19, height: 19, rx: 2}));
    else g.append(svgEl('circle', {cx: x, cy: y, r: 10}));
    if(nivelEv(p.evidence) === 'campo') g.append(svgEl('circle', {cx: x, cy: y, r: 13.5, class: 'ax-gcampo'}));
    if(p.trap) g.append(svgEl('circle', {cx: x + 9, cy: y - 9, r: 4.5, class: 'ax-garma'}));
    g.append(svgEl('text', {x, y: y + 4.2}, p.displayNumber || ({entrance: 'E', exit: '▶', 'stairs-up': '↑', 'stairs-down': '↓', boss: '!', npc: 'N', trap: 'T', event: '★', checkpoint: '◆'}[p.type] || '•')));
    s.append(g);
  }
  for(const [v, cls] of [[S.from, 'ax-gde'], [S.to, 'ax-gate']]){ if(!v) continue; const [x, y] = C(v.split(',').map(Number)); s.append(svgEl('circle', {cx: x, cy: y, r: 14, class: cls})); }
  for(const p of celulas(f)){
    const hit = svgEl('rect', {x: ox + p[0] * w, y: oy + p[1] * w, width: w, height: w, class: 'ax-ghit', 'data-cel': sameKey(p)});
    hit.append(svgEl('title', {}, `${coord(p)} · ${S.clique === 'from' ? t('origem') : t('destino')}`));
    s.append(hit);
  }
  $('#ax-grade').replaceChildren(s);
}

/* ---------------------------------------------------------------- render e eventos */
function render(){
  escondeTip(); renderTopo();
  if(S.modo === 'planeta') renderPlaneta();
  else if(S.modo === 'indice') renderIndice();
  else renderDungeon();
  if(S.modo === 'planeta') ligaArrasto();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang],[data-filtro],[data-zoom],[data-pinl],[data-clique],[data-poi],[data-chega],[data-r100manual],.ax-pin');
  if(!b) return;
  if(b.matches('[data-r100manual]')){  // sai da rota guiada e abre o andar de chegada a partir da posição real
    const d = dgById(S.dg), rt = rotaDe(d), st = rt && rt.steps[S.r100 - 1]; if(!st) return;
    S.chega = coord(b.dataset.r100manual.split(',').map(Number)); S.manual = true; S.r100 = null; S.chegada = '';
    irPara(hashDg(d.id, st.arrival.floorId)); return;
  }
  if(b.matches('[data-lang]')){ lang = lang === 'en' ? 'pt' : 'en'; const q = new URLSearchParams(location.search); if(lang === 'en') q.set('lang', 'en'); else q.delete('lang'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); render(); return; }
  if(b.matches('[data-filtro]')){ S.filtro = b.dataset.filtro; $$('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); desenhaPinos(PL.find(p => p.id === S.pl)); return; }
  if(b.matches('[data-zoom]')){ const z = Number(b.dataset.zoom); if(z === 0){ ajustaZoom(1, false); vista.scrollTo(0, 0); } else ajustaZoom(S.zoom + z * .5); return; }
  if(b.matches('[data-pinl]')){ selecionaPino(b.dataset.pinl, true); return; }
  if(b.matches('.ax-pin')){ if(arrastoMoveu) return; selecionaPino(b.dataset.pin, false); escondeTip(); return; }
  if(b.matches('[data-clique]')){ S.clique = b.dataset.clique; $$('[data-clique]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); desenhaGrade(); return; }
  if(b.matches('[data-poi]')){ S.to = b.dataset.poi; S.preset = ''; S.manual = true; desenhaGrade(); return; }
  if(b.matches('[data-chega]')){ S.chega = b.dataset.chega; S.manual = true; return; } // segue o link do andar
});
let arrastoMoveu = false;
document.addEventListener('pointerdown', () => { arrastoMoveu = false; });
document.addEventListener('pointermove', () => { if(arrasto && arrasto.moveu) arrastoMoveu = true; });
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cel]'); if(!c || S.r100) return;
  S[S.clique] = c.dataset.cel; S.preset = ''; S.manual = true; desenhaGrade();
});
document.addEventListener('keydown', e => {
  const g = e.target.closest && e.target.closest('.ax-pin');
  if(g && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); selecionaPino(g.dataset.pin, false); }
});
document.addEventListener('focusin', e => { const g = e.target.closest && e.target.closest('.ax-pin'); if(g) g.classList.add('foco'); });
document.addEventListener('focusout', e => { const g = e.target.closest && e.target.closest('.ax-pin'); if(g) g.classList.remove('foco'); });
document.addEventListener('pointerover', e => {
  const g = e.target.closest && e.target.closest('.ax-pin'); if(!g || e.pointerType !== 'mouse' || arrasto) return;
  const p = PL.find(x => x.id === S.pl).overlay.pins.find(x => x.id === g.dataset.pin); if(p) mostraTip(p, e);
});
document.addEventListener('pointermove', e => { if(tip.hidden) return; const g = e.target.closest && e.target.closest('.ax-pin'); if(!g) escondeTip(); else { const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 10), y = Math.min(e.clientY + 16, innerHeight - tip.offsetHeight - 10); tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px'; } });
document.addEventListener('input', e => { if(e.target.id === 'ax-busca'){ S.busca = e.target.value; desenhaPinos(PL.find(p => p.id === S.pl)); } });
document.addEventListener('change', e => {
  const id = e.target.id;
  if(id === 'ax-dgsel'){ location.hash = hashDg(e.target.value); return; }
  if(id === 'ax-de'){ S.from = e.target.value; S.preset = ''; S.manual = true; desenhaGrade(); }
  if(id === 'ax-ate'){ S.to = e.target.value; S.preset = ''; S.manual = true; desenhaGrade(); }
  if(id === 'ax-chegada'){ S.chegada = e.target.value; renderDungeon(); const c = $('#ax-chegada'); if(c) c.focus(); return; }
  if(id === 'ax-preset'){ S.preset = e.target.value === '' ? '' : Number(e.target.value); S.manual = e.target.value === ''; desenhaGrade(); }
});
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if(S.modo === 'planeta' && vista) ajustaZoom(S.zoom, true); }, 80); });

if(!location.hash){ history.replaceState(null, '', location.pathname + location.search + hashPlaneta(PL[0].id)); }
lerEndereco();
// os rótulos dos pinos são medidos depois que a fonte pixel carrega (senão a placa fica do tamanho errado)
const fontes = document.fonts ? Promise.all([document.fonts.load('15px DotGothic'), document.fonts.load('700 16px Pixelify')]).catch(() => null) : Promise.resolve();
Promise.race([fontes, new Promise(r => setTimeout(r, 1500))]).then(render);
})();
