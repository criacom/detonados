/* app.js — Detonados CRIACOM · motor da página do volume.
   Lê window.DETONADO_DATA (gerado de assets/data/psg1.json) e desenha todas as seções.
   Guia estático: nada de quem lê é gravado ou enviado. Sem localStorage, cookies, contas ou estatísticas;
   idioma e filtros valem só enquanto a página está aberta. */
(function(){
'use strict';
const D = window.DETONADO_DATA;
if(!D){ document.body.insertAdjacentHTML('afterbegin', '<p style="padding:20px">Dados do volume não encontrados (assets/data/psg1.data.js).</p>'); return; }
const R = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SP = (n, e) => window.PX ? window.PX.sprite(n, e || 2) : '';
D.cartilha.lessons.forEach(l => l.n = Number(l.n));
D.characters.forEach(c => c.ch = Number(c.ch));

/* ======================================================= estado da página (só em memória) */
const UIS = {gal:'todos', lesson:1, ly:{ra:true, hc:true, guia:true}};
let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'pt';  // só lido do endereço (links do Atlas); nada é guardado

/* ======================================================= textos da interface */
const UI = {
pt:{
 skip:'Pular para o conteúdo', vol:'Vol. 01 · Phantasy Star Generation 1', h1a:'Detonado completo', mastery:'Guia de Mastery',
 lead:'Todo jogo é um ambiente de contingências. Vamos descobrir como ele funciona.', plataforma:'Plataforma', edicaoCampo:'Versão do guia', patch:'tradução de fãs v3.02', setRA:'Set RA', setTxt:'50 conquistas, 375 pontos',
 arteCap:'© SEGA · arte oficial da capa', conquistas:'Conquistas', capitulos:'Capítulos', passos:'Passos', ferramentas:'Ferramentas',
 nav_secoes:'Todas as seções', nav_quests:'Sidequests', nav_npcs:'NPCs',
 sec_edicao:'Dados do jogo', sec_edicoes:'Três edições de Algol', sec_npcs:'Fichário de NPCs', sec_lugares:'Lugares de Algol', tipo_lugar:'Lugar', gal_lugar:'Lugares', gal_npc:'NPCs', gal_ms:'Master System', gal_switch:'Switch', mapaTit:'Mapa', mapaSub:'O Sistema Solar de Algol',
 sec_homenagem:'Aos que vieram antes de nós', sec_metodo:'Por que analisar jogos?', sec_rota:'Detonado', sec_atlas:'Mapa de Algol', sec_conquistas:'Conquistas RetroAchievements', sec_quests:'Sidequests e família Numeros', sec_lab:'Laboratório', sec_personagens:'Personagens', sec_galeria:'Museu de Algol', sec_videos:'Videoteca', sec_bastidores:'Bastidores', sec_cartilha:'Cartilha de Behavioral Game Design', sec_fontes:'Fontes e créditos',
 buscar:'Buscar', idioma:'Switch to English', langBtn:'EN', enPend:'EN em revisão: texto original em português',
 objetivosRA:'Conquistas deste capítulo', sidequests:'Sidequests deste capítulo', naoEsqueca:'Não esqueça', lupa:'Lupa do Professor', fichasLab:'Fichas do laboratório',
 todos:'Todos', categoria:'Categoria', capitulo:'Capítulo', estado:'Estado', soRisco:'Só as que podem ser perdidas', semCap:'sem capítulo definido',
 cat_historia:'História', cat_desafio:'Desafio', cat_itens:'Itens e quests', cat_exploracao:'Exploração', cat_collabo:'Collabo',
 descPend:'Descrição oficial: ver a página do set.', riscoEd:'pode ser perdida',
 achNota:'Nomes oficiais do set. Pontos e descrição de cada conquista estão na página do set no RetroAchievements. "Pode ser perdida" é uma avaliação deste guia, não a marca oficial de perdível do RA.',
 kind_talk:'conversa', kind_reward:'recompensa', kind_clue:'pista', kind_external:'requisito externo',
 subFichas:'Fichas BGD', subAtlas:'Atlas dos sistemas (113)', subMenus:'Do menu à batalha', subFiguras:'Figuras', subCamadas:'Camadas e ciclo', subHip:'Hipóteses', subMetodo:'Método do Atlas',
 familia:'Família', fonte:'Fonte', processo:'Processo (etiqueta)', busca:'Buscar texto', resultados:'unidades', procNota:'As etiquetas de processo são automáticas, por palavra-chave no texto da função candidata. Servem para navegar, não classificam a função.',
 st_D:'documentado', st_F:'observado em jogo', st_P:'previsto', st_U:'não resolvido',
 hipotese:'Função: hipótese', obsComp:'há observação compatível', abrirFicha:'Abrir ficha', camadas:'Camadas', escala:'Escala', capitulosRel:'Capítulos',
 aliases:'Também chamado', recrutamento:'Recrutamento', papel:'Papel', armas:'Armas', magias:'Magias (lista antiga, não validada na v3.02)', raChar:'Conquistas ligadas',
 gal_todos:'Tudo', gal_arte:'Arte oficial', gal_caixa:'Caixa e manual', gal_cg:'Cenas', gal_gameplay:'Gameplay', gal_campo:'Capturas de jogo', gal_criacom:'CRIACOM',
 direitos:'Direitos', edicao:'Edição', fonteM:'Fonte', irCap:'Ir ao capítulo', anterior:'Anterior', proxima:'Próxima', fechar:'Fechar',
 carregarVideo:'Carregar vídeo (YouTube sem cookies)', abrirYT:'Abrir no YouTube', videoNota:'O player só carrega quando você clica. Timestamps marcados "a conferir" ainda não foram verificados.',
 licao:'Lição', baixarPDF:'Baixar a cartilha em PDF', pdfNota:'PDF da cartilha CRIACOM (v0.4).',
 buscarPh:'Capítulo, NPC, item, conquista, ficha…', semResultados:'Nada encontrado.', tipo_cap:'Capítulo', tipo_passo:'Passo', tipo_ach:'Conquista', tipo_bgd:'Ficha BGD', tipo_unid:'Atlas', tipo_char:'Personagem', tipo_npc:'NPC', tipo_num:'Numeros', tipo_src:'Fonte', tipo_glo:'Glossário', tipo_media:'Museu', tipo_atlas:'Atlas', tipo_equipe:'Equipe', tipo_extra:'Extra', tipo_collabo:'Collabo', sec_cartografia:'Atlas de Algol',
 perdiveis:'Podem ser perdidas', baus:'Baús', inventario:'Inventário',
 rodapeTxt:'Página não oficial, independente da SEGA e do RetroAchievements. Phantasy Star, artes, marcas e capturas pertencem aos seus titulares; as imagens oficiais foram enviadas pelo autor do projeto e aguardam revisão de direitos antes da publicação.',
 privTxt:'Privacidade: este site não coleta nem guarda dados de quem lê. Não usa cookies, contas, armazenamento local nem estatísticas de visita. Os vídeos só carregam do YouTube se você clicar.',
 iaTxt:'Transparência: este site foi construído com assistência de IA (Claude) a partir do Plano Mestre v12 do CRIACOM. As hipóteses do laboratório não são resultados experimentais.',
},
en:{
 skip:'Skip to content', vol:'Vol. 01 · Phantasy Star Generation 1', h1a:'Complete walkthrough', mastery:'Mastery Guide',
 lead:"Every game is an environment of contingencies. Let's find out how it works.", plataforma:'Platform', edicaoCampo:'Guide version', patch:'fan translation v3.02', setRA:'RA set', setTxt:'50 achievements, 375 points',
 arteCap:'© SEGA · official cover art', conquistas:'Achievements', capitulos:'Chapters', passos:'Steps', ferramentas:'Tools',
 nav_secoes:'All sections', nav_quests:'Side quests', nav_npcs:'NPCs',
 sec_edicao:'Game data', sec_edicoes:'Three editions of Algol', sec_npcs:'NPC compendium', sec_lugares:'Places of Algol', tipo_lugar:'Place', gal_lugar:'Places', gal_npc:'NPCs', gal_ms:'Master System', gal_switch:'Switch', mapaTit:'Map', mapaSub:'The Algol Solar System',
 sec_homenagem:'Those who came before us', sec_metodo:'Why analyse games?', sec_rota:'Walkthrough', sec_atlas:'Map of Algol', sec_conquistas:'RetroAchievements', sec_quests:'Side quests and the Numeros family', sec_lab:'Lab', sec_personagens:'Characters', sec_galeria:'Museum of Algol', sec_videos:'Video library', sec_bastidores:'Behind the scenes', sec_cartilha:'Behavioral Game Design primer', sec_fontes:'Sources and credits',
 buscar:'Search', idioma:'Mudar para português', langBtn:'PT', enPend:'EN under review: original Portuguese text',
 objetivosRA:'Achievements in this chapter', sidequests:'Side quests in this chapter', naoEsqueca:"Don't forget", lupa:"The Professor's lens", fichasLab:'Lab cards',
 todos:'All', categoria:'Category', capitulo:'Chapter', estado:'State', soRisco:'Only those that can be missed', semCap:'no chapter set',
 cat_historia:'Story', cat_desafio:'Challenge', cat_itens:'Items and quests', cat_exploracao:'Exploration', cat_collabo:'Collabo',
 descPend:'Official description: see the set page.', riscoEd:'can be missed',
 achNota:'Official set names. Points and the description of each achievement are on the set page at RetroAchievements. "Can be missed" is this guide\'s assessment, not the official RA missable flag.',
 kind_talk:'talk', kind_reward:'reward', kind_clue:'clue', kind_external:'external requirement',
 subFichas:'BGD cards', subAtlas:'Systems atlas (113)', subMenus:'From menu to battle', subFiguras:'Figures', subCamadas:'Layers and loop', subHip:'Hypotheses', subMetodo:'Atlas method',
 familia:'Family', fonte:'Source', processo:'Process (tag)', busca:'Search text', resultados:'units', procNota:'Process tags are automatic, based on keywords in the candidate-function text. They help navigation; they do not classify the function.',
 st_D:'documented', st_F:'observed in play', st_P:'predicted', st_U:'unresolved',
 hipotese:'Function: hypothesis', obsComp:'compatible observation', abrirFicha:'Open card', camadas:'Layers', escala:'Scale', capitulosRel:'Chapters',
 aliases:'Also known as', recrutamento:'Recruitment', papel:'Role', armas:'Weapons', magias:'Spells (old list, not validated on v3.02)', raChar:'Linked achievements',
 gal_todos:'All', gal_arte:'Official art', gal_caixa:'Box and manual', gal_cg:'Scenes', gal_gameplay:'Gameplay', gal_campo:'In-game captures', gal_criacom:'CRIACOM',
 direitos:'Rights', edicao:'Edition', fonteM:'Source', irCap:'Go to chapter', anterior:'Previous', proxima:'Next', fechar:'Close',
 carregarVideo:'Load video (YouTube, no cookies)', abrirYT:'Open on YouTube', videoNota:'The player loads only when you click. Timestamps marked "to be checked" have not been verified yet.',
 licao:'Lesson', baixarPDF:'Download the primer as PDF', pdfNota:'CRIACOM primer PDF (v0.4, in Portuguese).',
 buscarPh:'Chapter, NPC, item, achievement, card…', semResultados:'Nothing found.', tipo_cap:'Chapter', tipo_passo:'Step', tipo_ach:'Achievement', tipo_bgd:'BGD card', tipo_unid:'Atlas', tipo_char:'Character', tipo_npc:'NPC', tipo_num:'Numeros', tipo_src:'Source', tipo_glo:'Glossary', tipo_media:'Museum', tipo_atlas:'Atlas', tipo_equipe:'Team', tipo_extra:'Extra', tipo_collabo:'Collabo', sec_cartografia:'Atlas of Algol',
 perdiveis:'Can be missed', baus:'Chests', inventario:'Inventory',
 rodapeTxt:'Unofficial page, independent of SEGA and RetroAchievements. Phantasy Star, artwork, trademarks and captures belong to their owners; the official images were supplied by the project author and await a rights review before publication.',
 privTxt:'Privacy: this site neither collects nor stores data about its readers. It uses no cookies, accounts, local storage or visit statistics. Videos load from YouTube only if you click.',
 iaTxt:"Transparency: this site was built with AI assistance (Claude) from CRIACOM's Master Plan v12. The lab's hypotheses are not experimental results.",
}};
const t = k => (UI[lang] && UI[lang][k] != null) ? UI[lang][k] : (UI.pt[k] != null ? UI.pt[k] : k);
const L = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] != null ? o[lang] : (o.pt != null ? o.pt : ''));
const LH = o => {
  if(!o) return '';
  if(typeof o === 'string') return lang === 'en' ? `<div class="fallback-pt"><span class="badge-en">${t('enPend')}</span>${o}</div>` : o;
  if(lang === 'en' && !o.en) return o.pt ? `<div class="fallback-pt"><span class="badge-en">${t('enPend')}</span>${o.pt}</div>` : '';
  return lang === 'en' ? o.en : o.pt;
};
const PTONLY = h => LH({pt:h});
const placa = (id, txt, sub) => `<div class="sec-head"><h2 class="win verde placa" id="${id}-t"><span>${esc(txt)}</span></h2>${sub ? `<span class="sub-h">${sub}</span>` : ''}</div>`;
const win = (cls, tab, body, attrs = '') => `<div class="win tabbed ${cls}" ${attrs}>${tab ? `<span class="tab">${tab}</span>` : ''}${body}</div>`;

/* ======================================================= utilidades */
const CAP = n => D.chapters[n - 1];
const capLabel = n => `${lang === 'en' ? 'Ch.' : 'Cap.'} ${String(n).padStart(2, '0')}`;
const mediaById = id => D.media.find(m => m.id === id);
/* Atlas de Algol: página própria (atlas.html). Aqui só entra o índice pequeno gerado por atlas_site.py (window.ATLAS_INDICE). */
const AI = window.ATLAS_INDICE || null;
const aiNome = s => lang === 'en' && AI && AI.en[s] ? AI.en[s] : s;
const atlasURL = (h, de) => { const q = []; if(lang === 'en') q.push('lang=en'); if(de) q.push('de=' + de); return `atlas.html${q.length ? '?' + q.join('&') : ''}#${h}`; };
const ICO_ATLAS = '<svg class="ico-atlas" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M1 3h4v1H1zM5 2h6v1H5zM11 3h4v1h-4zM1 4h1v10H1zM5 3h1v10H5zM10 3h1v10h-1zM14 4h1v10h-1zM1 13h4v1H1zM6 12h4v1H6zM11 13h4v1h-4z"/></svg>';
function atlasAlvos(lig, de){
  if(!AI || !lig) return [];
  const out = [];
  for(const id of lig.dg || []){ const x = AI.dungeons[id]; if(x) out.push({href: atlasURL('d/' + id, de), nome: aiNome(x.nome), folhas: x.folhas, dg: true}); }
  if(lig.pino && AI.pinos[lig.pino]) out.push({href: atlasURL('p/' + lig.pino, de), nome: aiNome(AI.pinos[lig.pino].nome), pl: lig.pino.split('/')[0]});
  else if(lig.planeta) out.push({href: atlasURL('p/' + lig.planeta, de), nome: lig.planeta, pl: lig.planeta});
  return out;
}
const atlasEstado = a => a.folhas ? (lang === 'en' ? `interior map · ${a.folhas} ${a.folhas === 1 ? 'sheet' : 'sheets'}` : `mapa interno · ${a.folhas} ${a.folhas === 1 ? 'folha' : 'folhas'}`) : (lang === 'en' ? 'not digitized yet' : 'ainda sem mapa');
const ICO_R100 = '<svg class="ico-atlas" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M2 2h2v2H2zM4 4h3v1H4zM7 5h1v3H7zM8 8h3v1H8zM11 9h1v3h-1zM12 12h2v2h-2zM2 12h4v1H2zM2 9h1v3H2zM12 2h2v4h-2z"/></svg>';
const atlasRota = (id, de) => { const x = AI && AI.dungeons[id]; return x && x.rota ? {href: atlasURL('d/' + id + '/r/1', de), etapas: x.rota.etapas, baus: x.rota.baus, parcial: x.rota.parcial, nome: aiNome(x.nome)} : null; };
function chipRota(r){
  const en = lang === 'en';
  return `<a class="chip c-atlas c-r100" href="${r.href}">${ICO_R100}${r.parcial ? (en ? 'Access routes' : 'Trechos de acesso') : (en ? 'Full Completion Route' : 'Rota 100%')} · ${esc(r.nome)}<small>${r.etapas} ${en ? 'guided steps' : 'etapas guiadas'}${r.baus ? ` · ${r.baus} ${en ? (r.baus === 1 ? 'chest' : 'chests') : (r.baus === 1 ? 'baú' : 'baús')}` : ''}</small></a>`;
}
function atlasChipsPasso(p){
  const lig = AI && AI.passos[p.id]; if(!lig || !lig.dg) return '';
  const en = lang === 'en';
  // um par por dungeon: o mapa e, ao lado, a rota guiada
  return lig.dg.map(id => { const x = AI.dungeons[id]; if(!x) return ''; const r = atlasRota(id, p.id);
    return `<span class="chip-par"><a class="chip c-atlas" href="${atlasURL('d/' + id, p.id)}">${ICO_ATLAS}${esc(aiNome(x.nome))}</a>${r ? `<a class="chip c-atlas c-r100" href="${r.href}" title="${r.parcial ? (en ? 'Access routes' : 'Trechos de acesso') : (en ? 'Full Completion Route' : 'Rota 100%')}">${ICO_R100}${r.parcial ? (en ? 'Access' : 'Acesso') : '100%'} · ${r.etapas}</a>` : ''}</span>`; }).join('');
}
function abrirDialog(d){ try{ d.showModal(); }catch(e){ d.setAttribute('open', ''); } }

/* ======================================================= páginas, subabas e roteador */
const PAG_ORDEM = ['inicio', 'detonado', 'conquistas', 'collabo', 'bestiario', 'mundo', 'laboratorio', 'acervo', 'equipe', 'extras'];
// grupos do menu: cor e separador; a ordem acima continua valendo para o cabeçalho e o menu de seções
const PAG_GRUPOS = [{id:'jogar', ids:['inicio', 'detonado', 'conquistas', 'collabo']}, {id:'mundo', ids:['bestiario', 'mundo']}, {id:'estudo', ids:['laboratorio']}, {id:'bastidores', ids:['acervo', 'equipe', 'extras']}];
const PAGINAS = {
  inicio:{nome:{pt:'Início',en:'Home'}, ico:'emblema', subs:[]},
  detonado:{nome:{pt:'Detonado',en:'Walkthrough'}, ico:'pergaminho', subs:[['capitulos',{pt:'Capítulos',en:'Chapters'}],['sidequests',{pt:'Sidequests',en:'Side quests'}],['dicas',{pt:'Dicas e inventário',en:'Tips and inventory'}]]},
  conquistas:{nome:{pt:'Conquistas',en:'Achievements'}, ico:'bau', subs:[]},
  collabo:{nome:{pt:'Collabo Lab',en:'Collabo Lab'}, ico:'cristal', subs:[]},
  bestiario:{nome:{pt:'Bestiário',en:'Bestiary'}, ico:'caveira', subs:[]},
  mundo:{nome:{pt:'Mundo',en:'World'}, ico:'cidade', subs:[['lugares',{pt:'Lugares',en:'Places'}],['telas',{pt:'Telas e sons',en:'Screens and sounds'}],['npcs',{pt:'NPCs',en:'NPCs'}],['personagens',{pt:'Personagens',en:'Characters'}],['mapa',{pt:'Mapa de Algol',en:'Map of Algol'}],['cartografia',{pt:'Atlas de Algol',en:'Atlas of Algol'}]]},
  laboratorio:{nome:{pt:'Laboratório',en:'Lab'}, ico:'frasco', subs:[['resumo',{pt:'Resumo',en:'Summary'}],['rede',{pt:'A rede inteira',en:'The whole network'}],['episodio',{pt:'Episódio',en:'Episode'}],['trilhas',{pt:'Trilhas e ritmo',en:'Tracks and rhythm'}],['molar',{pt:'Dependências',en:'Dependencies'}],['espaco',{pt:'Espaço',en:'Space'}],['economia',{pt:'Economia',en:'Economy'}],['verbal',{pt:'Controle verbal',en:'Verbal control'}],['processos',{pt:'Processos básicos',en:'Basic processes'}],['dungeon',{pt:'Dentro e fora da dungeon',en:'Inside and outside the dungeon'}],['sistemas',{pt:'Sistemas que se repetem',en:'Repeating systems'}],['bancada',{pt:'Bancada',en:'Workbench'}],['arvore',{pt:'Árvore de oportunidades',en:'Opportunity tree'}],['ra',{pt:'Conquistas',en:'Achievements'}],['galeria',{pt:'Galeria',en:'Gallery'}],['dados',{pt:'Dados abertos',en:'Open data'}],['ciencia',{pt:'Método e ciência viva',en:'Method and living science'}],['bgd',{pt:'Fichas de game design ▸',en:'Game design cards ▸'}]]},
  bgd:{nome:{pt:'Fichas de game design (BGD)',en:'Game design cards (BGD)'}, ico:'frasco', subs:[['fichas',{pt:'Fichas',en:'Cards'}],['capitulos',{pt:'Por capítulo',en:'By chapter'}],['atlas',{pt:'Atlas dos sistemas',en:'Systems atlas'}],['menus',{pt:'Do menu à batalha',en:'Menu to battle'}],['camadas',{pt:'Camadas e ciclo',en:'Layers and loop'}],['figuras',{pt:'Figuras',en:'Figures'}],['hip',{pt:'Hipóteses',en:'Hypotheses'}],['metodo',{pt:'Método do Atlas',en:'Atlas method'}],['protocolo',{pt:'Protocolo',en:'Protocol'}]]},
  equipe:{nome:{pt:'Equipe',en:'Team'}, ico:'equipe', subs:[]},
  extras:{nome:{pt:'Extras',en:'Extras'}, ico:'livrojogo', subs:[['alisa',{pt:"Alisa's Adventure",en:"Alisa's Adventure"}]]},
  acervo:{nome:{pt:'Acervo',en:'Archive'}, ico:'quadro', subs:[['edicoes',{pt:'Três edições',en:'Three editions'}],['museu',{pt:'Museu',en:'Museum'}],['videos',{pt:'Vídeos',en:'Videos'}],['bastidores',{pt:'Bastidores',en:'Behind the scenes'}],['biblioteca',{pt:'Biblioteca científica',en:'Scientific library'}],['cartilha',{pt:'Cartilha',en:'Primer'}],['fontes',{pt:'Fontes e créditos',en:'Sources and credits'}]]}
};
// endereços de versões anteriores (expedição, diário, rotas de demonstração) caem em páginas que existem
const LEGADO = {expedicao:'inicio', painel:'inicio', diario:'inicio', registros:'inicio', 'detonado/conquistas':'conquistas', 'laboratorio/rotas':'bgd', 'laboratorio/grind':'bgd', 'laboratorio/bgd':'bgd'};
// subabas da antiga ala BGD que viviam em #laboratorio/<sub>
const BGD_SUBS = ['fichas', 'capitulos', 'atlas', 'menus', 'camadas', 'figuras', 'hip', 'metodo', 'protocolo'];
let pagAtual = 'inicio', subAtual = null, capAtual = null;
/* menu: seletor deslizante, rolagem com setas e bordas esmaecidas quando as abas não cabem */
function menuSeletor(){
  const nav = $('.ptabs'), sel = $('.ptab-sel'), at = $('.ptab[aria-current="page"]');
  if(!nav || !sel) return;
  if(!at){ sel.style.opacity = '0'; return; }
  sel.style.opacity = '1';
  sel.style.setProperty('--x', at.offsetLeft + 'px'); sel.style.setProperty('--w', at.offsetWidth + 'px');
  sel.dataset.g = [...at.classList].find(c => c.startsWith('g-')) || '';
  if(nav.scrollWidth > nav.clientWidth + 2){
    const alvo = at.offsetLeft - (nav.clientWidth - at.offsetWidth) / 2;
    nav.scrollTo({left:Math.max(0, alvo), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches || !menuSeletor.pronto ? 'auto' : 'smooth'});
  }
  menuSeletor.pronto = true;
  menuBordas();
}
function menuBordas(){
  const nav = $('.ptabs'), w = $('.ptabs-wrap'); if(!nav || !w) return;
  w.classList.toggle('tem-esq', nav.scrollLeft > 4);
  w.classList.toggle('tem-dir', nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4);
}
function menuLiga(){
  const nav = $('.ptabs'); if(!nav || nav.dataset.ligado) return;
  nav.dataset.ligado = '1';
  nav.addEventListener('scroll', menuBordas, {passive:true});
  $$('.ptabs-seta').forEach(b => b.addEventListener('click', () => nav.scrollBy({left:Number(b.dataset.pseta) * nav.clientWidth * .6, behavior:'smooth'})));
  if(!menuLiga.ro){ let tm; menuLiga.ro = true; window.addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(menuSeletor, 80); }); }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(menuSeletor);
}
function marcaNav(){
  const tb = $('.top-bar'); if(tb) document.documentElement.style.setProperty('--hdr', tb.offsetHeight + 'px');
  const pagAba = pagAtual === 'bgd' ? 'laboratorio' : pagAtual;
  if(window.TopoFX && $('.tb-ator') && marcaNav.ultima !== pagAba){ marcaNav.ultima = pagAba; TopoFX.escolher(PAG_ORDEM.indexOf(pagAba), lang); }
  $$('.ptab').forEach(a => { if(a.dataset.ptab === pagAba) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const aba = $('.ptab-atlas'); if(aba) aba.href = atlasURL('p/palma', deAtual());
  menuSeletor();
  const box = $('#subnav'); if(!box) return;
  const P = PAGINAS[pagAtual];
  if(!P || !P.subs.length || (pagAtual === 'laboratorio' && subAtual === 'resumo')){ box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  const volta = pagAtual === 'bgd' ? `<a class="sn sn-volta" href="#laboratorio">◂ ${lang === 'en' ? 'BGRE Lab' : 'Laboratório BGRE'}</a>` : '';
  box.innerHTML = `<div class="in subnav-in${pagAtual === 'laboratorio' ? ' subnav-lab' : ''}">${volta}${P.subs.map(([id, nm]) => `<a class="sn${id === 'bgd' ? ' sn-ala' : ''}" href="#${id === 'bgd' && pagAtual === 'laboratorio' ? 'bgd' : pagAtual + '/' + id}"${id === subAtual ? ' aria-current="page"' : ''}>${esc(L(nm))}</a>`).join('')}</div>`;
}
function mostraPagina(p, sub){
  const pg = document.querySelector(`[data-page="${p}"]`); if(!pg) return;
  $$('[data-page]').forEach(x => { x.hidden = x !== pg; });
  const subs = $$('[data-sub]', pg), nomes = subs.map(s => s.dataset.sub);
  subAtual = nomes.includes(sub) ? sub : (nomes[0] || null);
  subs.forEach(s => { s.hidden = s.dataset.sub !== subAtual; });
  pagAtual = p;
  marcaNav();
  if(p === 'laboratorio') labMostra(subAtual);
}
/* ======================================================= Laboratório BGRE (carregado sob demanda) */
let labRota = {arg:null, q:new URLSearchParams()}, labCarga = null;
function labCarrega(){
  if(labCarga) return labCarga;
  labCarga = new Promise((ok, falha) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'assets/css/lab.css'; document.head.appendChild(css);
    const js = document.createElement('script'); js.src = 'assets/js/lab.js'; js.onload = () => ok(); js.onerror = () => { labCarga = null; falha(new Error('lab.js')); }; document.head.appendChild(js);
  });
  return labCarga;
}
function labMostra(sub){
  const ctx = {get lang(){ return lang; }, L, esc, placa, win, prof, capLabel, CAP, achSlug, atlasURL, D, abrirPasso, abrirDialog, rota:labRota};
  labCarrega().then(() => window.LabBGRE && window.LabBGRE.mostra(sub, ctx)).catch(() => {
    const v = document.getElementById('lv-' + sub); if(v) v.innerHTML = `<div class="in"><p class="pend">${lang === 'en' ? 'The Lab could not be loaded. Open the site through a web server (http), not as a local file.' : 'Não foi possível carregar o Laboratório. Abra o site por um servidor web (http), não como arquivo local.'}</p></div>`;
  });
}
function rolaTopo(){ window.scrollTo({top:0, behavior:'instant'}); }
function roteia(){
  const h = decodeURIComponent(location.hash.slice(1)); let m;
  const md = $('#modal'); if(md && md.open) md.close();
  if(!h){ mostraPagina('inicio'); return; }
  const leg = LEGADO[h] || LEGADO[h.split('/')[0]]; if(leg){ location.replace('#' + leg); return; }
  if((m = h.match(/^laboratorio\/([a-z]+)$/)) && BGD_SUBS.includes(m[1])){ location.replace('#bgd/' + m[1]); return; }
  if(/^laboratorio\/panorama(?:[/?]|$)/.test(h)){ location.replace('#' + h.replace('laboratorio/panorama', 'laboratorio/rede')); return; }
  if((m = h.match(/^laboratorio(?:\/([a-z]+))?(?:\/([^?]+))?(?:\?(.*))?$/))){ labRota = {arg:m[2] || null, q:new URLSearchParams(m[3] || '')}; mostraPagina('laboratorio', m[1] || 'resumo'); if(!labRota.manter) rolaTopo(); return; }
  if((m = h.match(/^cap(\d\d)$/))){ abrirCap(Number(m[1])); return; }
  if((m = h.match(/^(p\d\d-\d\d)$/))){ abrirPasso(m[1]); return; }
  if((m = h.match(/^bst-([\w-]+)$/))){ mostraPagina('bestiario'); abrirBicho(m[1]); return; }
  if((m = h.match(/^lugar-([\w-]+)$/))){ mostraPagina('mundo', 'lugares'); abrirLugar(m[1]); return; }
  if((m = h.match(/^([a-z]+)(?:\/([a-z]+))?$/)) && PAGINAS[m[1]]){ mostraPagina(m[1], m[2]); rolaTopo(); return; }
  const el = document.getElementById(h); if(!el) return;
  const pg = el.closest('[data-page]'); if(!pg) return;
  const sb = el.closest('[data-sub]');
  mostraPagina(pg.dataset.page, sb ? sb.dataset.sub : null);
  el.scrollIntoView({block:'start'});
  el.classList.add('pisca'); setTimeout(() => el.classList.remove('pisca'), 1600);
}
function abrirMenuPaginas(){
  const d = $('#modal');
  d.innerHTML = `<div class="modal-corpo"><button type="button" class="fechar" data-fechar aria-label="${t('fechar')}">✕</button><h2>${t('nav_secoes')}</h2>${PAG_ORDEM.map(id => { const P = PAGINAS[id]; return `<h3 class="npc-h"><a href="#${id}">${esc(L(P.nome))}</a></h3>` + (P.subs.length ? `<ul class="res">${P.subs.map(([sid, nm]) => `<li><a href="#${id}/${sid}">${esc(L(nm))}</a></li>`).join('')}</ul>` : '') + (id === 'mundo' && AI ? `<a class="atlas-ponte" href="${atlasURL('p/palma', deAtual())}">${ICO_ATLAS}<span><b>${t('sec_cartografia')}</b><small>${lang === 'en' ? 'Interactive maps of the three planets and the dungeons' : 'Mapas interativos dos três planetas e das dungeons'}</small></span><i aria-hidden="true">▶</i></a>` : ''); }).join('')}</div>`;
  d.querySelectorAll('[data-fechar]').forEach(x => x.addEventListener('click', () => d.close()));
  abrirDialog(d);
}

/* ======================================================= linha do tempo, artigo-base */
function timelineDados(){
  const en = lang === 'en';
  return [['1987','20/12', lang === 'en' ? 'Phantasy Star released for SEGA Mark III / Master System in Japan.' : 'Phantasy Star sai para SEGA Mark III / Master System no Japão.'],
    ['1988','', lang === 'en' ? 'Released in the US and Europe.' : 'Lançamento nos EUA e na Europa.'],
    ['1991','', lang === 'en' ? 'Tec Toy releases the Portuguese version in Brazil, regarded as the first console game translated in the country.' : 'A Tec Toy lança a versão em português no Brasil, considerada o primeiro jogo de console traduzido no país.'],
    ['2003','28/08', lang === 'en' ? 'Phantasy Star generation:1, SEGA AGES 2500 Vol. 1, PS2.' : 'Phantasy Star generation:1, SEGA AGES 2500 Vol. 1, PS2.'],
    ['2009','10', lang === 'en' ? 'Orakio Rob, "Phantasy Star eterno" (Old!Gamer, no. 2).' : 'Orakio Rob, "Phantasy Star eterno" (Old!Gamer, n. 2).'],
    ['2010','02–09', lang === 'en' ? 'Gagá Games field journal of PSG1 (Orakio Rob).' : 'Diário de Bordo de PSG1 no Gagá Games (Orakio Rob).'],
    ['2010','17/09', lang === 'en' ? 'Thiago de Paula Cruz defends his thesis at USP.' : 'Thiago de Paula Cruz defende a dissertação na USP.'],
    ['2012','', lang === 'en' ? 'Ricardo Ferraz de Souza, "Video game localization: The case of Brazil" (TradTerm).' : 'Ricardo Ferraz de Souza, "Video game localization: The case of Brazil" (TradTerm).'],
    ['2015','11/09', lang === 'en' ? "Souza's master's thesis on game localization in Brazil (USP)." : 'Dissertação de Souza sobre localização de games no Brasil (USP).'],
    ['2015','20/12', lang === 'en' ? 'Brazilian Portuguese fan translation of PSG1, v0.9.' : 'Tradução brasileira de fãs do PSG1, v0.9.'],
    ['2018','31/10', lang === 'en' ? 'SEGA AGES Phantasy Star for Switch (M2) in Japan; West on 13/12.' : 'SEGA AGES Phantasy Star para Switch (M2) no Japão; no Ocidente em 13/12.'],
    ['2020','09', lang === 'en' ? 'Gabriel Alves de Castilho interviews Rieko Kodama.' : 'Gabriel Alves de Castilho entrevista Rieko Kodama.'],
    ['2022','15/07', lang === 'en' ? 'The interview is published in Domínios da Imagem (UEL).' : 'A entrevista sai na Domínios da Imagem (UEL).'],
    ['2025','15/09', lang === 'en' ? 'English fan translation v3.02.' : 'Tradução inglesa de fãs v3.02.'],
    ['2026','11', lang === 'en' ? 'Base article published in Perspectives on Behavior Science.' : 'Artigo-base publicado na Perspectives on Behavior Science.'],
    ['2026','23/11', lang === 'en' ? 'RetroAchievements set released (Julysse).' : 'Lançamento do set RetroAchievements (Julysse).']
  ];
}
function renderTimeline(){
  const en = lang === 'en';
  $('#timeline').innerHTML = `<div class="in">${placa('timeline', en ? 'Timeline' : 'Linha do tempo')}
   <p class="sec-lead">${en ? 'From the 1987 original to the 2026 RA set. Four layers that should not be mixed: the original, the 2003 remake, the fan translations and the RetroAchievements set.' : 'Do original de 1987 ao set RA de 2026. Quatro camadas que não se misturam: o original, o remake de 2003, as traduções de fãs e o set do RetroAchievements.'}</p>
   <ol class="timeline" style="margin-top:28px">${timelineDados().map(([a, d, txt, nos]) => `<li><span class="ano">${a}${d ? `<br><small class="muted">${d}</small>` : ''}</span><span class="pt ${nos ? 'nos' : ''}"></span><p>${esc(txt)}</p></li>`).join('')}</ol>
  </div>`;
}
function renderArtigo(){
  const en = lang === 'en';
  const ideias = en
    ? [['In the walkthrough', 'every step becomes antecedent, response and consequence, behind a button you open when you want.'],
       ['In the lab', 'the reference matrix adapts the article\'s Table 3, with a Portuguese–English glossary.'],
       ['In the achievements', 'RetroAchievements shows up as one more layer of contingencies over the game.']]
    : [['No detonado', 'cada passo vira antecedente, resposta e consequência, num botão que você abre quando quiser.'],
       ['No laboratório', 'a matriz de referência adapta a Tabela 3 do artigo, com glossário em português e inglês.'],
       ['Nas conquistas', 'o RetroAchievements aparece como mais uma camada de contingências sobre o jogo.']];
  $('#artigo').innerHTML = `<div class="in"><article class="artigo-dest" aria-labelledby="artigo-t">
    <div class="art-texto">
      <p class="art-selos"><span class="art-selo-pri">${en ? 'Base article' : 'Artigo-base'}</span><span>${en ? 'Open access' : 'Acesso aberto'}</span><span>CC BY 4.0</span><span>2026</span></p>
      <h2 id="artigo-t"><span class="art-t1">Behavior analysis and game design:</span> <span class="art-t2">The contingencies of video game genres</span></h2>
      <p class="art-autores">de Oliveira, Mazza &amp; Neves Filho (2026) · <i>Perspectives on Behavior Science</i></p>
      <p class="art-tese">${en ? 'In behavioral terms, game design is an arrangement of reinforcement and punishment contingencies, and genres can be read as functional architectures for controlling behavior.' : 'Em termos comportamentais, game design é um arranjo de contingências de reforçamento e punição, e gêneros podem ser lidos como arquiteturas funcionais de controle do comportamento.'}</p>
      <ul class="art-ideias">${ideias.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ul>
      <div class="btns"><a class="btn pri art-btn" href="https://doi.org/10.1007/s40614-026-00528-x" target="_blank" rel="noopener">${en ? 'Read the article ↗' : 'Ler o artigo ↗'}</a><a class="btn" href="#bgd/protocolo">${en ? 'How the guide uses it' : 'Como o guia usa o artigo'}</a></div>
    </div>
    <figure class="art-prof">
      <span class="art-holo" aria-hidden="true"></span>
      <img src="assets/img/professor/professor-jogando.webp" width="953" height="760" loading="lazy" decoding="async" alt="${en ? 'The Professor, in a lab coat, plays a video game in front of an old TV; a black cat on top of the TV thinks S+, Sd, R' : 'O Professor, de jaleco, joga videogame diante de uma TV antiga; um gato preto em cima da TV pensa em S+, Sd e R'}">
      <figcaption>${en ? 'The Professor plays; the cat takes notes: S+, Sd, R.' : 'O Professor joga; o gato anota: S+, Sd, R.'}</figcaption>
    </figure>
  </article></div>`;
}

/* ======================================================= aplicação do artigo: o ciclo e as camadas, na Início */
function renderAplicacao(){
  const box = $('#aplicacao'); if(!box) return;
  const en = lang === 'en', todas = {ra:true, hc:true, guia:true};
  const camadas = [
    ['jogo', en ? 'Game' : 'Jogo', en ? 'Stimuli, responses and outcomes programmed into PSG1 itself.' : 'Estímulos, respostas e resultados programados no próprio PSG1.'],
    ['ra', 'RetroAchievements', en ? 'Achievements give consequences to actions the game itself does not reward.' : 'Conquistas dão consequência a ações que o jogo não premia.'],
    ['hc', 'Hardcore', en ? 'No save states or rewind: a mistake costs again.' : 'Sem save state nem rewind: o erro volta a custar.'],
    ['guia', en ? 'CRIACOM walkthrough' : 'Detonado CRIACOM', en ? 'Rules and information before acting: the guide warns what can be lost.' : 'Regras e informação antes de agir: o guia avisa o que se pode perder.']
  ];
  box.innerHTML = `<div class="in apl">
    <header class="apl-cab">
      <p class="apl-ponte"><span aria-hidden="true">↑</span>${en ? 'Applying the article' : 'Aplicação do artigo'}</p>
      <h2 class="apl-tit">${en ? 'The article at work: two models applied to PSG1' : 'O artigo em ação: dois modelos aplicados ao PSG1'}</h2>
      <p class="apl-lede">${en
        ? 'The article reads each genre as an architecture of contingencies. These two models take that reading to Phantasy Star generation:1: the loop that drives the JRPG from the inside, and the layers that RetroAchievements, Hardcore mode and this guide add on the outside.'
        : 'O artigo lê cada gênero como uma arquitetura de contingências. Estes dois modelos levam essa leitura para Phantasy Star generation:1: o ciclo que move o JRPG por dentro e as camadas que o RetroAchievements, o modo Hardcore e este guia acrescentam por fora.'}</p>
    </header>
    <div class="apl-grade">
      <article class="apl-card apl-ciclo" aria-labelledby="apl-ciclo-t">
        <p class="apl-tag">${en ? 'Interactive' : 'Interativo'}</p>
        <h3 id="apl-ciclo-t">${en ? 'The JRPG loop' : 'O ciclo do JRPG'}</h3>
        <p class="apl-desc">${en ? 'Six stages that repeat from the first town to the last boss. The moving light follows the order; click a stage to see what happens there.' : 'Seis etapas que se repetem da primeira cidade ao último chefe. A luz que percorre o ciclo segue a ordem; clique numa etapa para ver o que acontece ali.'}</p>
        <div class="loop-box"><div class="loop">${loopSVG(true)}</div><p class="hs-info loop-info">${loopDica()}</p></div>
        <p class="leg">${en ? 'Conceptual diagram based on figure 04, not data.' : 'Diagrama conceitual baseado na figura 04, não é dado.'}</p>
      </article>
      <article class="apl-card apl-camadas" aria-labelledby="apl-camadas-t">
        <p class="apl-tag">${en ? 'All four layers' : 'As quatro camadas'}</p>
        <h3 id="apl-camadas-t">${en ? 'Overlapping contingencies' : 'Contingências sobrepostas'}</h3>
        <p class="apl-desc">${en ? 'The game sits at the centre. Each layer adds its own rules without erasing the ones inside it.' : 'O jogo fica no centro. Cada camada acrescenta as suas regras sem apagar as de dentro.'}</p>
        <div class="apl-ly">${camadasHTML(todas, true)}</div>
        <ul class="apl-leg">${camadas.map(([k, n, d]) => `<li class="apl-leg-${k}"><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('')}</ul>
        <h4 class="apl-h4">${en ? 'Example: facing Robotcop' : 'Exemplo: enfrentar o Robotcop'}</h4>
        ${robotcopLista(todas)}
        ${robotcopFig()}
      </article>
    </div>
    <p class="apl-rodape">${en ? 'Both models are also in the Lab, next to the BGD cards that detail them.' : 'Os dois modelos também estão no Laboratório, ao lado das fichas BGD que os detalham.'} <a class="btn sm" href="#bgd/camadas">${en ? 'Open in the Lab' : 'Abrir no Laboratório'}</a> <a class="btn sm" href="#bgd" data-bgd="BGD-001">BGD-001 · ${en ? 'Why grind?' : 'Por que fazer grind?'}</a> <a class="btn sm" href="#bgd" data-bgd="BGD-HC01">BGD-HC01 · Hardcore</a></p>
  </div>`;
}

/* ======================================================= o Professor (só nos momentos de laboratório) */
const PROF_TAM = {apontando:[336,600], cafe:[250,600], comemorando:[417,600], duvida:[357,600], hmm:[211,454], ideia:[301,600], joinha:[177,329], mini:[108,200], pensando:[230,600], piscando:[242,600]};
const PROF_ALT = {
  apontando:{pt:'O Professor, de jaleco, aponta para o lado', en:'The Professor, in a lab coat, points to the side'},
  cafe:{pt:'O Professor segura uma xícara de café', en:'The Professor holds a cup of coffee'},
  comemorando:{pt:'O Professor comemora com os punhos erguidos', en:'The Professor celebrates with raised fists'},
  duvida:{pt:'O Professor abre as mãos, em dúvida', en:'The Professor opens his hands, unsure'},
  hmm:{pt:'O Professor, de braços cruzados', en:'The Professor, arms crossed'},
  ideia:{pt:'O Professor ergue o dedo indicador', en:'The Professor raises his index finger'},
  joinha:{pt:'O Professor faz joinha', en:'The Professor gives a thumbs up'},
  mini:{pt:'O Professor', en:'The Professor'},
  pensando:{pt:'O Professor, pensativo, com a mão no queixo', en:'The Professor, thoughtful, hand on his chin'},
  piscando:{pt:'O Professor pisca, de braços cruzados', en:'The Professor winks, arms crossed'}
};
function prof(pose, fala, cls){
  const [w, h] = PROF_TAM[pose];
  return `<figure class="prof prof-${pose}${cls ? ' ' + cls : ''}"><span class="prof-palco"><img src="assets/img/professor/professor-${pose}.webp" width="${w}" height="${h}" alt="${esc(L(PROF_ALT[pose]))}" loading="lazy" decoding="async"></span>${fala ? `<figcaption class="prof-fala">${fala}</figcaption>` : ''}</figure>`;
}
// poses e chamadas por tipo de passo: a chamada faz uma pergunta; a resposta fica dentro do botão
const PROF_POSE = {npc:['ideia','apontando','hmm'], dungeon:['pensando','apontando','cafe'], evento:['ideia','piscando','pensando'], chefe:['apontando','comemorando','ideia'],
  compra:['cafe','pensando','duvida'], cidade:['cafe','apontando','hmm'], prep:['hmm','ideia','cafe'], side:['piscando','joinha','ideia'], grind:['duvida','cafe','pensando'], viagem:['apontando','joinha','pensando']};
const GANCHO = {
  npc:{pt:['Uma conversa nunca é só conversa. O que essa fala controla?', 'Por que falar com essa pessoa muda o que vem depois?', 'O que o jogo ensina com esse diálogo, sem dizer que está ensinando?'],
       en:['A conversation is never just a conversation. What does this line control?', 'Why does talking to this person change what comes next?', 'What is the game teaching with this dialogue, without saying so?']},
  dungeon:{pt:['O que este labirinto ensina sem avisar?', 'Por que o jogo esconde as coisas justo aqui?', 'Cada baú é uma isca? Veja o que a dungeon faz com você.'],
           en:['What does this maze teach without warning?', 'Why does the game hide things right here?', 'Is every chest a lure? See what the dungeon does to you.']},
  evento:{pt:['O que muda no jogo depois desta cena?', 'Esta cena é recompensa, aviso ou as duas coisas?', 'Por que o jogo para tudo para mostrar isto?'],
          en:['What changes in the game after this scene?', 'Is this scene a reward, a warning, or both?', 'Why does the game stop everything to show you this?']},
  chefe:{pt:['Vencer é só metade da história. O que esta luta ensina?', 'Por que este chefe foi desenhado assim?', 'O que acontece com quem entra aqui despreparado?'],
         en:['Winning is only half the story. What does this fight teach?', 'Why was this boss designed this way?', 'What happens to those who walk in unprepared?']},
  compra:{pt:['Comprar agora ou guardar? O Professor faz as contas.', 'Por que o preço pesa mais do que parece?', 'O que esta loja faz com o seu dinheiro, e com você?'],
          en:['Buy now or save? The Professor does the maths.', 'Why does the price weigh more than it seems?', 'What does this shop do with your money, and with you?']},
  cidade:{pt:['O que a cidade oferece, e o que ela cobra?', 'Por que vale a pena andar pela cidade inteira?', 'O que cada morador está controlando aqui?'],
          en:['What does the town offer, and what does it charge?', 'Why is it worth walking the whole town?', 'What is each townsperson controlling here?']},
  prep:{pt:['Por que se preparar justo aqui?', 'O que você evita fazendo isto antes?', 'Preparar é uma forma de fugir do castigo? O Professor explica.'],
        en:['Why prepare right here?', 'What do you avoid by doing this first?', 'Is preparing a way to escape punishment? The Professor explains.']},
  side:{pt:['Por que o jogo recompensa um desvio?', 'Uma sidequest muda o quê, além das mesetas?', 'Quem pula este desvio perde o quê?'],
        en:['Why does the game reward a detour?', 'What does a side quest change, besides meseta?', 'What do you lose if you skip this detour?']},
  grind:{pt:['Treinar é escolha ou armadilha?', 'Quando parar de treinar? O Professor tem uma hipótese.', 'O que faz alguém lutar de novo, e de novo, e de novo?'],
         en:['Is training a choice or a trap?', 'When should you stop training? The Professor has a hypothesis.', 'What keeps someone fighting again, and again, and again?']},
  viagem:{pt:['O caminho também ensina. Veja como.', 'Por que o jogo faz você andar até lá?', 'O que a viagem muda antes mesmo da chegada?'],
          en:['The road teaches too. See how.', 'Why does the game make you walk there?', 'What does the journey change before you even arrive?']},
  ra:{pt:['Tem conquista em jogo aqui. Como o RA muda a sua decisão?', 'O jogo pede uma coisa, o RetroAchievements pede outra. Quem manda?'],
      en:['There is an achievement at stake here. How does RA change your decision?', 'The game asks for one thing, RetroAchievements asks for another. Who is in charge?']}
};
const numPasso = id => Number(id.slice(-2));
function poseDoPasso(p){ if(p.conf === 'orig') return 'duvida'; const ps = PROF_POSE[p.tipo] || ['ideia']; return ps[numPasso(p.id) % ps.length]; }
function ganchoDoPasso(p){
  const k = numPasso(p.id), g = p.ra.length && k % 2 === 0 ? GANCHO.ra : (GANCHO[p.tipo] || GANCHO.evento);
  const lista = g[lang === 'en' ? 'en' : 'pt']; return lista[(k * 7 + p.ch) % lista.length];
}
// botão recolhível de laboratório: fechado mostra só a chamada; aberto mostra o Professor e a análise
function botaoLab(cls, gancho, rotulo, corpo){
  return `<details class="ctg-det ${cls}">
    <summary class="ctg-sum"><span class="ctg-sum-prof" aria-hidden="true"><img src="assets/img/professor/professor-mini.webp" width="108" height="200" alt="" loading="lazy" decoding="async"></span><span class="ctg-sum-txt"><b>${esc(gancho)}</b><small>${esc(rotulo)}</small></span><span class="ctg-sum-seta" aria-hidden="true"></span></summary>
    ${corpo}
  </details>`;
}

/* ======================================================= aulas do Professor e quadro de contingências */
const OP_CLS = {'+R':'pR', '-R':'nR', '+P':'pP', '-P':'nP', 'SD':'sd', 'custo':'custo', 'sem':'sem'};
const opSig = op => op.replace('-', '−');
const opChip = op => `<span class="op op-${OP_CLS[op]}" title="${esc(L(D.mapaCtg.opNome[op]))}">${op === 'custo' ? (lang === 'en' ? 'cost' : 'custo') : op === 'sem' ? '∅' : op === 'SD' ? 'S<sup>D</sup>' : opSig(op)}</span>`;
const passoLink = id => `<a class="aula-passo" href="#${id}" data-act="irpasso" data-id="${id}">${lang === 'en' ? 'step' : 'passo'} ${pid(id)}</a>`;
const mapaDoCap = n => { const m = D.mapaCtg && D.mapaCtg.caps[String(n)]; return m && m.status === 'mapeado' ? m : null; };
function figAula(f){
  const src = lang === 'en' && f.srcEn ? f.srcEn : f.src;
  return `<figure class="aula-fig${f.larga ? ' larga' : ''}"><button type="button" class="zoom" data-fig="${src}" data-cap="${esc(L(f.cap))}"><img src="${src}" alt="${esc(L(f.alt))}" loading="lazy"></button><figcaption>${esc(L(f.cap))}</figcaption></figure>`;
}
function blocoAula(b){
  const en = lang === 'en';
  switch(b.t){
    case 'p': return `<p class="aula-p">${en ? b.en : b.pt}</p>`;
    case 'fig': return figAula(b);
    case 'figs': return `<div class="aula-figs">${b.itens.map(figAula).join('')}</div>`;
    case 'midia': { const m = mediaById(b.media); return m ? `<figure class="aula-fig aula-cap"><button type="button" class="zoom" data-media="${m.id}"><img class="${m.pixel ? '' : 'foto'}" src="${m.src}" alt="${esc(L(m.caption))}" loading="lazy"></button><figcaption>${esc(L(m.caption))}</figcaption></figure>` : ''; }
    case 'tela': { const m = mediaById(b.media); if(!m) return '';
      return `<figure class="aula-tela"><div class="tela-moldura"><button type="button" class="zoom" data-media="${m.id}"><img src="${m.src}" alt="${esc(L(m.caption))}" loading="lazy"></button>${b.pontos.map((x, i) => `<span class="tela-pt" style="left:${x.x}%;top:${x.y}%" aria-hidden="true">${i + 1}</span>`).join('')}</div>
        <ol class="tela-leg">${b.pontos.map(x => `<li><span><b>${esc(L(x.tit))}</b> ${esc(L(x.txt))}</span></li>`).join('')}</ol><figcaption>${esc(L(b.cap))}</figcaption></figure>`; }
    case 'tabela': return `<div class="scroll aula-tab"><table><caption>${esc(L(b.tit))}</caption><thead><tr>${b.cab.map(h => `<th scope="col">${esc(L(h))}</th>`).join('')}</tr></thead><tbody>${b.linhas.map(r => `<tr>${r.map(c => `<td>${typeof c === 'string' && /^p\d\d-\d\d$/.test(c) ? passoLink(c) : esc(L(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'exemplos': return `<div class="aula-ex"><h4>${esc(L(b.tit))}</h4><ul>${b.itens.map(x => `<li>${opChip(x.op)}<span>${esc(L(x.txt))}</span>${passoLink(x.passo)}</li>`).join('')}</ul></div>`;
    case 'nota': return `<aside class="aula-nota"><b>${esc(L(b.tit))}</b><p>${en ? b.en : b.pt}</p></aside>`;
    case 'quiz': return `<div class="aula-quiz"><h4>${esc(L(b.tit))}</h4>${b.itens.map(x => `<details class="quiz-q"><summary>${esc(L(x.q))}</summary><p>${esc(L(x.a))}</p></details>`).join('')}</div>`;
  }
  return '';
}
function aulaHTML(n){
  const a = D.aulas && D.aulas[String(n)]; if(!a) return '';
  const en = lang === 'en', N = a.licoes.length;
  const corpo = `<section class="aula" aria-label="${esc(L(a.titulo))}">
    <div class="aula-abre">${prof('cafe', `<b>${esc(L(a.titulo))}</b>${esc(L(a.abre))}`, 'prof-esq')}</div>
    <div class="aula-abas" role="tablist" aria-label="${en ? 'Lessons' : 'Lições'}">${a.licoes.map((l, i) => `<button type="button" role="tab" id="aula${n}-t${i}" aria-controls="aula${n}-l${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-aula-tab="${i}"><span class="aula-n">${i + 1}</span><span>${esc(L(l.aba))}</span></button>`).join('')}</div>
    ${a.licoes.map((l, i) => `<div class="aula-lic" role="tabpanel" id="aula${n}-l${i}" aria-labelledby="aula${n}-t${i}" data-aula-lic="${i}"${i ? ' hidden' : ''}>
      <h3 class="aula-tit"><small>${en ? `Lesson ${i + 1} of ${N}` : `Lição ${i + 1} de ${N}`}</small>${esc(L(l.titulo))}</h3>
      ${prof(l.pose, esc(L(l.fala)), 'prof-esq aula-prof')}
      <div class="aula-corpo">${l.blocos.map(blocoAula).join('')}</div>
      <nav class="aula-nav" aria-label="${en ? 'Lessons' : 'Lições'}">${i ? `<button type="button" class="btn sm" data-aula-ir="${i - 1}">◀ ${esc(L(a.licoes[i - 1].aba))}</button>` : '<span></span>'}${i < N - 1 ? `<button type="button" class="btn sm pri" data-aula-ir="${i + 1}">${esc(L(a.licoes[i + 1].aba))} ▶</button>` : (mapaDoCap(n) ? `<button type="button" class="btn sm pri" data-act="abrequadro">${en ? 'Open the chapter table' : 'Abrir o quadro do capítulo'} ▶</button>` : '')}</nav>
    </div>`).join('')}
  </section>`;
  return botaoLab('ctg-det-aula', L(a.gancho), L(a.rotulo), corpo);
}
function aulaVai(box, i){
  box.querySelectorAll('[data-aula-tab]').forEach(b => { const on = +b.dataset.aulaTab === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  box.querySelectorAll('[data-aula-lic]').forEach(p => { p.hidden = +p.dataset.aulaLic !== i; });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-aula-tab],[data-aula-ir]'); if(!b) return;
  const box = b.closest('.aula'); const i = +(b.dataset.aulaTab != null ? b.dataset.aulaTab : b.dataset.aulaIr);
  aulaVai(box, i);
  if(b.dataset.aulaIr != null){ const tab = box.querySelector(`[data-aula-tab="${i}"]`); tab.focus({preventScroll:true}); box.querySelector('.aula-abas').scrollIntoView({block:'start'}); }
});
document.addEventListener('keydown', e => {
  const b = e.target.closest('[data-aula-tab]'); if(!b || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const box = b.closest('.aula'), tabs = [...box.querySelectorAll('[data-aula-tab]')], k = tabs.indexOf(b);
  const i = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (k + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  aulaVai(box, i); tabs[i].focus();
});
// barras do quadro: uma cor só (magnitude), rótulo e valor em texto; a tabela abaixo é a vista completa
function quadroBarras(m){
  const R = m.resumo, mx = Math.max(...D.mapaCtg.ops.map(op => R.ops[op]), 1);
  return `<ul class="qb" aria-label="${lang === 'en' ? 'Arrangements per operation' : 'Arranjos por operação'}">${D.mapaCtg.ops.map(op => {
    const v = R.ops[op], ls = m.linhas.filter(x => x.op === op);
    return `<li class="qb-l" tabindex="0" data-qf-ir="${op}"><span class="qb-nome">${opChip(op)}${esc(L(D.mapaCtg.opNome[op]))}</span><span class="qb-trilho"><span class="qb-barra" style="width:${v ? Math.max(v / mx * 100, 2) : 0}%"></span><span class="qb-v">${v}</span></span>
      <span class="qb-tip" role="tooltip"><b>${esc(L(D.mapaCtg.opDef[op]))}</b>${ls.length ? `<span>${ls.map(x => `${pid(x.passo)} · ${esc(L(x.c))}`).join('<br>')}</span>` : `<span>${lang === 'en' ? 'None in this chapter.' : 'Nenhum neste capítulo.'}</span>`}</span></li>`;
  }).join('')}</ul>`;
}
function quadroTabela(m, n){
  const M = D.mapaCtg, en = lang === 'en';
  return `<div class="q-filtros" role="group" aria-label="${en ? 'Filter by operation' : 'Filtrar por operação'}"><button type="button" class="chip" data-qf="" aria-pressed="true">${en ? 'All' : 'Todos'} · ${m.linhas.length}</button>${M.ops.filter(op => m.resumo.ops[op]).map(op => `<button type="button" class="chip" data-qf="${op}" aria-pressed="false">${opChip(op)} ${m.resumo.ops[op]}</button>`).join('')}</div>
   <div class="scroll"><table class="q-tab" id="quadro-tab-${n}"><thead><tr><th scope="col">${en ? 'Step' : 'Passo'}</th><th scope="col">${en ? 'Antecedent' : 'Antecedente'}</th><th scope="col">${en ? 'Response' : 'Resposta'}</th><th scope="col">${en ? 'Consequence' : 'Consequência'}</th><th scope="col">${en ? 'Candidate operation' : 'Operação candidata'}</th></tr></thead>
   <tbody>${m.linhas.map(x => `<tr data-op="${x.op}"><td>${passoLink(x.passo)}</td><td>${esc(L(x.sd))}</td><td>${esc(L(x.r))}</td><td>${esc(L(x.c))}${x.nota ? `<small class="q-nota">${esc(L(x.nota))}</small>` : ''}</td><td><span class="q-op">${opChip(x.op)} ${esc(L(M.opNome[x.op]))}</span><small>${[x.sub ? L(M.sub[x.sub]) : '', x.freq !== 'unica' ? L(M.freq[x.freq]) : '', x.atraso === 'adiada' && !x.sub ? (en ? 'delayed' : 'adiada') : '', x.camada === 'ra' ? 'RetroAchievements' : ''].filter(Boolean).map(esc).join(' · ')}</small></td></tr>`).join('')}</tbody></table></div>`;
}
function quadroHTML(n){
  const m = mapaDoCap(n); if(!m) return '';
  const R = m.resumo, M = D.mapaCtg, en = lang === 'en';
  const recs = Object.entries(R.recursosR).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(L(M.rec[k]))} (${v})`).join(', ');
  const fala = en ? `I only counted what the walkthrough describes: ${R.arranjos} arrangements in ${R.passos} steps, ${R.reforcoTotal} of them reinforcement chances. How often each one happens is up to you.`
                  : `Contei só o que o detonado descreve: ${R.arranjos} arranjos em ${R.passos} passos, ${R.reforcoTotal} deles chances de reforço. Quantas vezes cada um acontece depende de você.`;
  const corpo = `<section class="quadro" id="quadro-cap${String(n).padStart(2, '0')}" aria-label="${en ? 'Contingency table' : 'Quadro de contingências'}">
    ${prof('joinha', `<b>${en ? 'The Professor\'s count' : 'A contagem do Professor'}</b>${esc(fala)}`, 'prof-esq')}
    <div class="quadro-res">
      <div class="q-num"><b>${R.reforcoTotal}</b><span>${en ? 'candidate reinforcement chances' : 'chances de reforço candidatas'}</span><small>${en ? `${R.ops['+R']} positive, ${R.ops['-R']} negative · ${String(R.reforcoPorPasso).replace('.', '.')} per step` : `${R.ops['+R']} positivas, ${R.ops['-R']} negativa${R.ops['-R'] === 1 ? '' : 's'} · ${String(R.reforcoPorPasso).replace('.', ',')} por passo`}</small></div>
      ${quadroBarras(m)}
    </div>
    <ul class="q-fatos">
      <li>${en ? `<b>${R.repetiveis}</b> repeatable arrangements (every win, an XP threshold, whenever HP drops): the count is of arrangements, not of times they happen.` : `<b>${R.repetiveis}</b> arranjos repetíveis (a cada vitória, a cada limiar de XP, sempre que o HP cai): a contagem é de arranjos, não de vezes.`}</li>
      <li>${en ? `<b>${R.adiadas}</b> delayed consequences: the Laconian Pot pays in Paseo; Uno and Dos, in chapter 06.` : `<b>${R.adiadas}</b> consequências adiadas: o Laconian Pot paga em Paseo; Uno e Dos, no capítulo 06.`}</li>
      <li>${en ? `<b>${R.ra}</b> arrangements belong to the RetroAchievements layer.` : `<b>${R.ra}</b> arranjos pertencem à camada RetroAchievements.`}</li>
      <li>${en ? `What positive reinforcement delivers here: ${recs}.` : `O que o reforço positivo entrega aqui: ${recs}.`}</li>
    </ul>
    ${quadroTabela(m, n)}
    <p class="q-metodo">${esc(L(M.unidade))} <a href="#bgd/capitulos">${en ? 'Compare chapters in the lab' : 'Comparar capítulos no laboratório'} →</a></p>
  </section>`;
  return botaoLab('ctg-det-quadro', en ? `How many reinforcement chances fit in ${R.passos} steps? The Professor counted them one by one.` : `Quantas chances de reforço cabem em ${R.passos} passos? O Professor contou uma por uma.`, en ? 'Chapter contingency table · lab' : 'Quadro de contingências do capítulo · laboratório', corpo);
}
function filtraQuadro(box, op){
  box.querySelectorAll('[data-qf]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.qf === op)));
  box.querySelectorAll('tbody tr[data-op]').forEach(tr => { tr.hidden = !!op && tr.dataset.op !== op; });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-qf],[data-qf-ir]'); if(!b) return;
  const box = b.closest('.quadro'); if(!box) return;
  const op = b.dataset.qf != null ? b.dataset.qf : b.dataset.qfIr;
  filtraQuadro(box, op);
  if(b.dataset.qfIr != null) box.querySelector('.q-filtros').scrollIntoView({block:'nearest'});
});
function mapaPasso(p){
  const m = mapaDoCap(p.ch); if(!m) return '';
  const ls = m.linhas.filter(x => x.passo === p.id); if(!ls.length) return '';
  return `<div class="ctg-mapa"><p class="ctg-rot">${lang === 'en' ? 'In the chapter table' : 'No quadro do capítulo'}</p><ul>${ls.map(x => `<li>${opChip(x.op)}<span>${esc(L(x.c))}</span></li>`).join('')}</ul></div>`;
}
// quadro comparativo do laboratório: um capítulo por linha; os não mapeados aparecem como pendência
function quadroCaps(){
  const M = D.mapaCtg, en = lang === 'en';
  const ops = M.ops, feitos = D.chapters.filter(c => mapaDoCap(c.n));
  return `<div class="win tabbed lab-quadro"><span class="tab">${en ? 'Reinforcement chances per chapter' : 'Chances de reforço por capítulo'}</span>
    <p class="small">${en ? `${feitos.length} of ${D.chapters.length} chapters mapped so far. Each count is of arrangements described in the walkthrough steps, never of occurrences in a playthrough.` : `${feitos.length} de ${D.chapters.length} capítulos mapeados até agora. Cada número conta arranjos descritos nos passos do detonado, nunca ocorrências numa partida.`}</p>
    <div class="scroll"><table class="q-caps"><thead><tr><th scope="col">${en ? 'Chapter' : 'Capítulo'}</th><th scope="col">${en ? 'Steps' : 'Passos'}</th><th scope="col">${en ? 'Arrangements' : 'Arranjos'}</th>${ops.map(op => `<th scope="col" title="${esc(L(M.opNome[op]))}">${opChip(op)}</th>`).join('')}<th scope="col">${en ? 'Reinf. per step' : 'Reforço por passo'}</th></tr></thead>
    <tbody>${D.chapters.map(c => { const m = mapaDoCap(c.n), pz = String(c.n).padStart(2, '0'), np = passosDo(c.n).length;
      return `<tr${m ? '' : ' class="q-pend"'}><th scope="row"><a href="#cap${pz}" data-act="ircap" data-ch="${c.n}">${capLabel(c.n)}</a> <span class="small">${esc(L(c.title))}</span></th><td>${np}</td>${m ? `<td><b>${m.resumo.arranjos}</b></td>${ops.map(op => `<td>${m.resumo.ops[op]}</td>`).join('')}<td><b>${String(m.resumo.reforcoPorPasso).replace('.', en ? '.' : ',')}</b></td>` : `<td colspan="${ops.length + 2}" class="muted">${en ? 'to be mapped' : 'a mapear'}</td>`}</tr>`; }).join('')}</tbody></table></div>
    <p class="leg">${ops.map(op => `<span class="q-leg-i">${opChip(op)} ${esc(L(M.opNome[op]))}</span>`).join('')}</p>
  </div>`;
}

/* ======================================================= detonado: uma página por capítulo */
function capView(c){
  const en = lang === 'en', n = c.n, pz = k => String(k).padStart(2, '0');
  const achs = D.achievements.filter(a => a.chapter === n);
  const nums = D.numeros.filter(x => x.ch === n), lady = D.lady.filter(x => x.ch === n);
  const npcs = D.npcs.filter(x => x.ch === n);
  const ps = passosDo(n), rd = c.radar || {chests:[], inventory:[]};
  const perd = achs.filter(a => a.riskEditorial);
  const ant = n > 1 ? n - 1 : null, prox = n < D.chapters.length ? n + 1 : null;
  return `<article class="cap-view" id="cap-view" aria-label="${esc(capLabel(n))}">
   <header class="cap-head">
     <p class="cap-n"><span class="cap-n-big">${pz(n)}</span><span>${en ? 'Chapter' : 'Capítulo'} · ${PL_NOME[planetaDoCap(n)]}</span></p>
     <h2>${esc(L(c.title))}</h2>
     <p class="cap-meta-linha"><span class="cap-meta"><span class="chip">${ps.length} ${en ? 'steps' : 'passos'}</span>${achs.length ? `<span class="chip tp-ra">${achs.length} ${en ? (achs.length === 1 ? 'achievement' : 'achievements') : (achs.length === 1 ? 'conquista' : 'conquistas')}</span>` : ''}${mapaDoCap(n) ? `<a class="chip c-hip" href="#quadro-cap${pz(n)}" data-act="abrequadro">${mapaDoCap(n).resumo.reforcoTotal} ${en ? 'reinforcement chances' : 'chances de reforço'}</a>` : ''}</span></p>
   </header>
   <p class="cap-obj"><b>${en ? 'Goal' : 'Objetivo'}</b>${esc(L(D.walk.caps[n].obj))}</p>
   ${aulaHTML(n)}
   ${botaoLab('ctg-det-cap', en ? 'What is this chapter really training you to do? Open the Professor\'s analysis.' : 'O que este capítulo está treinando em você, sem você perceber? Abra a análise do Professor.', en ? 'How this chapter works · lab' : 'Como este capítulo funciona · laboratório', `<section class="ctg-cap" aria-label="${en ? 'How this chapter works' : 'Como este capítulo funciona'}">
     ${prof(c.question ? 'pensando' : 'apontando', c.question ? `<b>${t('lupa')}</b>${esc(L(c.question))}` : '', 'prof-esq')}
     <div class="ctg-corpo">
       <p class="ctg-rot">${en ? 'How this chapter works' : 'Como este capítulo funciona'}</p>
       <p>${esc(L(D.walk.caps[n].ctg))}</p>
       ${c.lab.length ? `<p class="chips">${c.lab.map(b => `<a class="chip c-hip" href="#lab-${b.replace('BGD-', '')}" data-bgd="${b}">${b}</a>`).join('')}</p>` : ''}
       <p class="ctg-nota-g">${esc(D.walk.ctgNota)}</p>
     </div>
   </section>`)}
   <div class="cap-dois">
     <div>
       <div class="passos-head"><h3>${en ? 'Step by step' : 'Passo a passo'}</h3></div>
       <ol class="passos">${ps.map(passoHTML).join('')}</ol>
     </div>
     <aside class="cap-lado">
       ${achs.length ? win('ouro', t('objetivosRA'), `<ul class="mini-list">${achs.map(a => `<li><a class="ach-lnk" href="#ach-${achSlug(a.name)}" data-ach="${esc(a.name)}"><b>${esc(a.name)}</b>${a.riskEditorial ? ` <span class="chip c-mag">${t('riscoEd')}</span>` : ''}<em>${esc(t('cat_' + a.cat))}</em></a></li>`).join('')}</ul>`) : ''}
       ${perd.length || rd.chests.length || rd.inventory.length ? win('mag', t('naoEsqueca'), `
         ${perd.length ? `<h4 class="ne-h">${t('perdiveis')}</h4><ul class="mini-list">${perd.map(a => `<li>${esc(a.name)}</li>`).join('')}</ul>` : ''}
         ${rd.chests.length ? `<h4 class="ne-h">${t('baus')}</h4><ul class="mini-list">${rd.chests.map(g => `<li>${esc(g)}</li>`).join('')}</ul>` : ''}
         ${rd.inventory.length ? `<h4 class="ne-h">${t('inventario')}</h4><ul class="mini-list">${rd.inventory.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${en ? `<p class="small"><span class="badge-en">${t('enPend')}</span></p>` : ''}` : ''}`) : ''}
       ${nums.length || lady.length ? win('', t('sidequests'), `<ul class="mini-list">${nums.concat(lady).map(x => `<li><b>${esc(x.place)} · ${esc(x.who)}</b><em>${esc(L(x))}</em></li>`).join('')}</ul>`) : ''}
       ${npcs.length ? win('', t('nav_npcs'), `<div class="chips">${npcs.map(x => `<button type="button" class="chip c-cyan npc-chip" data-npc="${x.id}">${npcFoto(x) ? '📷 ' : ''}${esc(npcNome(x))}</button>`).join('')}</div>`) : ''}
     </aside>
   </div>
   ${quadroHTML(n)}
   ${botaoLab('ctg-det-cadeia', en ? `${ps.length} steps, one chain. See how each consequence pulls the next move.` : `${ps.length} passos, uma corrente só. Veja como cada consequência puxa a jogada seguinte.`, en ? 'The chapter as a chain · lab' : 'O capítulo como cadeia · laboratório', `<section class="ctg-cadeia" aria-label="${en ? 'The chapter as a chain' : 'O capítulo como cadeia'}">
     ${prof('piscando', en ? 'Each consequence is the occasion for the next response. Click a link to jump to the step.' : 'Cada consequência é a ocasião para a resposta seguinte. Clique num elo para ir ao passo.', 'prof-esq')}
     <div class="ctg-corpo">
       <p class="ctg-rot">${en ? 'The chapter as a chain' : 'O capítulo como cadeia'}</p>
       <ol class="cadeia-elos">${ps.map(p => `<li><a href="#${p.id}" data-act="irpasso" data-id="${p.id}"><span class="pn">${pid(p.id)}</span>${esc(L(p.t))}</a><small>${esc(p.ctg ? p.ctg.c : '')}</small></li>`).join('')}</ol>
     </div>
   </section>`)}
   <footer class="cap-acoes">
     <div class="btns">${ant ? `<a class="btn sm" href="#cap${pz(ant)}" data-act="ircap" data-ch="${ant}">◀ ${capLabel(ant)}</a>` : ''}${prox ? `<a class="btn sm pri" href="#cap${pz(prox)}" data-act="ircap" data-ch="${prox}">${capLabel(prox)} ▶</a>` : ''}</div>
   </footer>
   <p class="cap-links">
     <a href="#lab-cap${pz(n)}">${en ? 'This chapter\'s contingencies (lab)' : 'Contingências deste capítulo (laboratório)'} →</a>
     <a href="#conquistas">${en ? 'All achievements' : 'Todas as conquistas'} →</a>
     <a href="#mundo/lugares">${en ? 'Places' : 'Lugares'} →</a>
   </p>
  </article>`;
}
const PLANETA_NOME = {palma:{pt:'Palma',en:'Palma'}, motavia:{pt:'Motavia',en:'Motavia'}, dezoris:{pt:'Dezoris',en:'Dezoris'}};
// planeta de cada capítulo: o primeiro passo com planeta; sem planeta, herda o capítulo anterior
function planetaDoCap(n){
  let atual = 'palma';
  for(let i = 1; i <= n; i++){
    const p = D.walk.passos.find(x => x.ch === i && x.planeta);
    if(p) atual = p.planeta;
  }
  return atual;
}
function bannerCap(n){
  const pl = planetaDoCap(n), nm = PLANETA_NOME[pl] ? L(PLANETA_NOME[pl]) : pl;
  return `<figure class="cap-banner" data-planeta="${pl}"><img src="assets/img/planetas/${pl}.webp" width="1296" height="474" alt="${lang === 'en' ? 'Planet ' : 'Planeta '}${esc(nm)}"><figcaption class="cb-t">${esc(nm)} · ${capLabel(n)}</figcaption></figure>`;
}
/* seletor de capítulos: os 13 capítulos como estrelas ligadas, sobre os três planetas de Algol */
const GX = {w:1200, h:430};
function gxPos(i, n){
  const x = 70 + i * (GX.w - 140) / (n - 1);
  const y = 215 + (i % 2 ? 58 : -58) + Math.sin(i * .7) * 26;
  return [Math.round(x), Math.round(y)];
}
function gxLinhas(txt, max){
  const ws = txt.split(/\s+/), ls = [''];
  for(const w of ws){ const c = ls[ls.length - 1]; if((c + ' ' + w).trim().length > max && c && ls.length < 2) ls.push(w); else ls[ls.length - 1] = (c + ' ' + w).trim(); }
  if(ls[1] && ls[1].length > max + 4) ls[1] = ls[1].slice(0, max + 2).replace(/\s+\S*$/, '') + '…';
  return ls;
}
function galaxia(){
  const en = lang === 'en', n = D.chapters.length;
  const pos = D.chapters.map((c, i) => gxPos(i, n)), pls = D.chapters.map(c => planetaDoCap(c.n));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const estrelas = Array.from({length: 120}, () => `<circle class="gx-st" cx="${(rnd() * GX.w).toFixed(0)}" cy="${(rnd() * GX.h).toFixed(0)}" r="${(rnd() * 1.4 + .3).toFixed(2)}" style="animation-delay:${(rnd() * 4).toFixed(2)}s"/>`).join('');
  // os três mundos ao fundo, discretos: a cor de cada estrela diz em que planeta o capítulo acontece
  const orbes = [['palma', 150, 120, 120], ['motavia', 610, 330, 105], ['dezoris', 1070, 110, 115]].map(([pl, cx, cy, r], k) =>
    `<g class="gx-pl gx-${pl}"><clipPath id="gxc${k}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle class="gx-halo" cx="${cx}" cy="${cy}" r="${r + 10}"/><image href="assets/img/planetas/${pl}.webp" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#gxc${k})" preserveAspectRatio="xMidYMid slice"/></g>`).join('');
  const linhas = pos.slice(1).map((p, i) => `<line class="gx-lig gx-${pls[i + 1]}${i + 2 === capAtual || i + 1 === capAtual ? ' perto' : ''}" x1="${pos[i][0]}" y1="${pos[i][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join('');
  const nos = D.chapters.map((c, i) => { const [x, y] = pos[i], pz = String(c.n).padStart(2, '0'), at = c.n === capAtual, cima = i % 2 === 0, ls = gxLinhas(L(c.title), 18);
    return `<a class="gx-no gx-${pls[i]}${at ? ' atual' : ''}" href="#cap${pz}" data-act="ircap" data-ch="${c.n}" data-gx="${i}" aria-label="${capLabel(c.n)}: ${esc(L(c.title))}"${at ? ' aria-current="true"' : ''}>
      ${at ? `<circle class="gx-pulso" cx="${x}" cy="${y}" r="30"/>` : ''}<circle class="gx-aura" cx="${x}" cy="${y}" r="26"/><circle class="gx-dot" cx="${x}" cy="${y}" r="${at ? 21 : 17}"/>
      <text class="gx-num" x="${x}" y="${y + 5}">${pz}</text>
      <text class="gx-tit" x="${x}" y="${cima ? y - 40 - (ls.length - 1) * 16 : y + 46}">${ls.map((l, k) => `<tspan x="${x}" dy="${k ? 16 : 0}">${esc(l)}</tspan>`).join('')}</text></a>`; }).join('');
  const c0 = CAP(capAtual);
  return `<section class="gx" aria-label="${en ? 'Choose a chapter' : 'Escolha um capítulo'}">
    <div class="gx-cab"><h3 class="gx-h">${en ? 'The journey across Algol' : 'A jornada por Algol'}</h3><p class="gx-dica">${en ? 'Thirteen chapters, three planets. Pick a star to open its chapter.' : 'Treze capítulos, três planetas. Escolha uma estrela para abrir o capítulo.'}</p></div>
    <div class="gx-vista"><svg class="gx-svg" viewBox="0 0 ${GX.w} ${GX.h}" role="group" aria-label="${en ? 'Chapter map' : 'Mapa dos capítulos'}">
      <defs><radialGradient id="gx-neb" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#2A1B5C" stop-opacity=".55"/><stop offset="1" stop-color="#02060C" stop-opacity="0"/></radialGradient></defs>
      <rect width="${GX.w}" height="${GX.h}" fill="url(#gx-neb)"/>${estrelas}${orbes}<g class="gx-ligs">${linhas}</g>${nos}</svg></div>
    <p class="gx-cores"><span class="gx-c gx-palma">Palma</span><span class="gx-c gx-motavia">Motavia</span><span class="gx-c gx-dezoris">Dezoris</span></p>
    <p class="gx-leg" id="gx-leg" aria-live="polite"><b>${capLabel(capAtual)}</b> · ${esc(L(c0.title))} · <span>${passosDo(capAtual).length} ${en ? 'steps' : 'passos'} · ${PL_NOME[planetaDoCap(capAtual)]}</span></p>
  </section>`;
}
function ligaGalaxia(){
  const box = $('#rota .gx'); if(!box) return;
  const leg = $('#gx-leg'), en = lang === 'en';
  const mostra = i => { const c = D.chapters[i]; leg.innerHTML = `<b>${capLabel(c.n)}</b> · ${esc(L(c.title))} · <span>${passosDo(c.n).length} ${en ? 'steps' : 'passos'} · ${PL_NOME[planetaDoCap(c.n)]}</span>`; };
  box.querySelectorAll('.gx-no').forEach(a => { const i = Number(a.dataset.gx); a.addEventListener('pointerenter', () => mostra(i)); a.addEventListener('focus', () => mostra(i)); });
  box.addEventListener('pointerleave', () => mostra(capAtual - 1));
  setTimeout(centraGalaxia, 60);
}
function centraGalaxia(){  // no celular a galáxia rola de lado: traz o capítulo atual para o centro
  const v = $('#rota .gx-vista'), at = v && v.querySelector('.gx-no.atual .gx-dot');
  if(v && at && v.scrollWidth > v.clientWidth){ const r = at.getBoundingClientRect(), rv = v.getBoundingClientRect(); v.scrollLeft += r.left - rv.left - rv.width / 2 + r.width / 2; }
}
function comoLerHTML(){
  const en = lang === 'en';
  return `<div class="modal-corpo como-ler"><button type="button" class="fechar" data-fechar aria-label="${t('fechar')}">✕</button>
    <h2>${en ? 'How to read this guide' : 'Como ler este guia'}</h2>
    <p class="cl-lead">${en ? 'Every chapter has two layers. Read the guide to play; open the behavioral layer when you want to know why the game makes you play that way.' : 'Cada capítulo tem duas camadas. Leia o guia para jogar; abra a camada comportamental quando quiser saber por que o jogo faz você jogar desse jeito.'}</p>
    <div class="cl-duas">
      <section class="cl-card cl-guia"><p class="cl-n">1</p><h3>${en ? 'The guide' : 'O guia'}</h3>
        <p>${en ? 'Numbered steps, in play order. Each one says where you are and what to do, and lists what matters there.' : 'Passos numerados, na ordem do jogo. Cada um diz onde você está e o que fazer, e lista o que importa ali.'}</p>
        <ul class="cl-leg">
          <li><span class="chip c-atlas">${ICO_ATLAS}Atlas</span>${en ? 'interior map of the dungeon' : 'mapa interno da dungeon'}</li>
          <li><span class="chip c-atlas c-r100">${ICO_R100}${en ? 'Full Completion Route' : 'Rota 100%'}</span>${en ? 'every chest, step by step' : 'todos os baús, etapa por etapa'}</li>
          <li><span class="chip tp-ra">${en ? 'Achievement' : 'Conquista'}</span>${en ? 'RetroAchievements set' : 'set do RetroAchievements'}</li>
          <li><span class="chip c-cyan">📷 NPC</span>${en ? 'character card' : 'ficha do personagem'}</li>
          <li><span class="chip c-bst">${SP('caveira', 1)}${en ? 'Enemy' : 'Inimigo'}</span>${en ? 'bestiary entry' : 'ficha no bestiário'}</li>
        </ul></section>
      <section class="cl-card cl-camada"><p class="cl-n">2</p><h3>${en ? 'The behavioral layer' : 'A camada comportamental'}</h3>
        <p>${en ? 'A reverse-engineering study of the game. Under each step, the Professor\'s button opens what the screen shows (antecedent), what you do (response), what happens next (consequence) and how it sets up the next move.' : 'Um estudo de engenharia reversa do jogo. Embaixo de cada passo, o botão do Professor abre o que a tela mostra (antecedente), o que você faz (resposta), o que acontece em seguida (consequência) e como isso prepara a próxima jogada.'}</p>
        <div class="cl-amostra" aria-hidden="true"><span class="ctg-sum-prof"><img src="assets/img/professor/professor-mini.webp" width="108" height="200" alt=""></span><span><b>${en ? 'Behavioral layer' : 'Camada comportamental'}</b><small>${en ? 'Why does the game do this here?' : 'Por que o jogo faz isso aqui?'}</small></span></div>
        <p class="small">${en ? 'Each chapter also opens with "How this chapter works" and closes with "The chapter as a chain". The Lab tab gathers all of it.' : 'Cada capítulo também abre com "Como este capítulo funciona" e fecha com "O capítulo como cadeia". A aba Laboratório reúne tudo.'}</p></section>
    </div>
    <p class="cl-pe">${en ? 'Nothing is saved: the guide does not track your game.' : 'Nada é gravado: o guia não acompanha a sua partida.'}</p>
    <p><button type="button" class="btn pri" data-fechar>${en ? 'Start reading' : 'Começar a leitura'}</button></p>
  </div>`;
}
function abrirComoLer(){ const d = $('#modal'); d.innerHTML = comoLerHTML(); d.querySelectorAll('[data-fechar]').forEach(x => x.addEventListener('click', () => d.close())); abrirDialog(d); }
function renderRota(){
  if(capAtual == null) capAtual = 1;
  const en = lang === 'en';
  $('#rota').innerHTML = `<div class="in">
   <div class="det-topo">${placa('rota', t('sec_rota'))}
     <div class="det-topo-txt"><p class="sec-lead">${en ? `Thirteen chapters, ${D.walk.passos.length} steps, from Camineet to the final chamber.` : `Treze capítulos, ${D.walk.passos.length} passos, de Camineet à câmara final.`}</p>
     <button type="button" class="btn pri como-ler-btn" data-act="comoler"><span aria-hidden="true">?</span> ${en ? 'How to read this guide' : 'Como ler este guia'}</button></div></div>
   ${galaxia()}
   ${capView(CAP(capAtual))}
  </div>`;
  ligaGalaxia();
}
function abrirCap(n){
  capAtual = n; renderRota(); mostraPagina('detonado', 'capitulos'); centraGalaxia();
  const el = document.querySelector('#rota .gx') || document.getElementById('cap-view'); if(el) el.scrollIntoView({block:'start'});
}
function abrirPasso(id){
  const p = D.walk.passos.find(x => x.id === id); if(!p) return;
  let el = document.getElementById(id);
  if(!(el && capAtual === p.ch && el.offsetParent)){ abrirCap(p.ch); el = document.getElementById(id); }
  if(el){ el.scrollIntoView({block:'center'}); el.classList.add('pisca'); setTimeout(() => el.classList.remove('pisca'), 1600); }
}

/* ======================================================= extras em abas próprias */
function renderDicas(){
  const en = lang === 'en';
  $('#dicas').innerHTML = `<div class="in">${placa('dicas', en ? 'Tips and inventory' : 'Dicas e inventário')}
   <div style="display:grid;gap:44px;margin-top:44px">
      ${win('', lang === 'en' ? 'Buttons and shortcuts (HINTS)' : 'Botões e atalhos (HINTS)', `<div class="prose small">${LH(D.shortcuts.buttons)}</div>
        <details><summary>${lang === 'en' ? 'Where progression can stall (spoilers for chapters 6–12)' : 'Onde a progressão pode travar (spoilers dos caps. 6 a 12)'}</summary><div class="prose small">${LH(D.shortcuts.blocks)}</div></details>`)}
      ${win('mag', lang === 'en' ? 'Inventory: what not to sell' : 'Inventário: o que não vender', `<div class="prose small">${LH(D.inventory)}</div>`)}
   </div></div>`;
}
function renderTelas(){
  $('#telas').innerHTML = `<div class="in">${placa('telas', lang === 'en' ? 'Screens and sounds' : 'Telas e sons')}
    <h3 class="lg-h">${lang === 'en' ? 'Screens that repeat' : 'Telas que se repetem'}</h3>
    <p class="sec-lead" style="margin-top:6px">${lang === 'en' ? 'Some interfaces are the same in every town. What the player learns in one place carries over to all the others, which makes these screens the most generalised contingencies in the game.' : 'Algumas interfaces são iguais em todas as cidades. O que o jogador aprende num lugar vale em todos os outros, e por isso essas telas são as contingências mais generalizadas do jogo.'}</p>
    <div class="lg-ui">${PLX.interfaces.map(lgInterface).join('')}</div>
    <h3 class="lg-h" id="sons">${lang === 'en' ? 'Sounds: what has one and what does not' : 'Sons: o que tem e o que não tem'}</h3>
    ${lgSons()}
  </div>`;
}
function renderBiblioteca(){
  const B = D.library;
  $('#biblioteca').innerHTML = `<div class="in">
   <h2 class="ouro-txt" style="font:700 clamp(24px,3vw,32px) var(--f-dsp);margin-top:64px">${lang === 'en' ? 'Scientific library: Algol is science, too' : 'Biblioteca científica: Algol também é ciência'}</h2>
   <div class="dois" style="margin-top:44px">
    ${win('violeta', 'ART · 2026', `<h3 style="font:700 18px var(--f-txt);margin:0 0 6px">de Oliveira, Mazza & Neves Filho (2026). Behavior analysis and game design: The contingencies of video game genres.</h3><p><i>Perspectives on Behavior Science</i> · open access · CC BY 4.0</p><p class="small">${lang === 'en' ? 'The methodological foundation of the series: game design as an arrangement of reinforcement and punishment contingencies; genres as functional architectures.' : 'Fundamento metodológico da série: game design como arranjo de contingências de reforçamento e punição; gêneros como arquiteturas funcionais.'}</p><a class="btn pri sm" href="https://doi.org/10.1007/s40614-026-00528-x" target="_blank" rel="noopener">DOI 10.1007/s40614-026-00528-x ↗</a>`)}
    ${win('ouro', 'CRUZ2010', `<div class="prose small">${PTONLY(B.cruz.card)}</div><a class="btn pri sm" href="${D.cruz.url}" target="_blank" rel="noopener">${lang === 'en' ? 'Full thesis at USP (Portuguese) ↗' : 'Dissertação integral na USP ↗'}</a>`)}
   </div>
   <div class="dois" style="margin-top:44px">
    ${win('', lang === 'en' ? 'Reading guide: Cruz (2010)' : 'Trilha de leitura: Cruz (2010)', lang === 'en' ? `<p class="small">${esc(B.cruz.guideEn)}</p>` : tabelaH(B.cruz.guide))}
    ${win('', lang === 'en' ? 'Two perspectives, one celebration' : 'Duas perspectivas, uma celebração', `<div class="prose small">${L(B.cruz.compare)}</div>${tabelaH(B.cruz.table)}<p class="small muted">${PTONLY(B.cruz.questions)}</p>`)}
   </div>
   <div class="dois" style="margin-top:44px">
    ${win('', 'KODAMA2022 · UEL', `<p>${esc(L(B.kodama))}</p><p class="small muted">${B.kodama.ref}</p><p class="small">${PTONLY(B.kodama.topics)}</p><a class="btn pri sm" href="${B.kodama.url}" target="_blank" rel="noopener">${lang === 'en' ? 'Read the full interview (Portuguese) ↗' : 'Ler entrevista completa ↗'}</a>`)}
    ${win('', 'SOUZA2012 · SOUZA2015', `<p>${esc(L(B.souza))}</p><div class="prose small">${PTONLY(B.souza.readings)}</div><p class="small so-lab"><b>${lang === 'en' ? 'Lab question' : 'Pergunta de laboratório'}:</b> ${B.souza.question}</p>`)}
   </div>
   <details class="win" style="margin-top:20px"><summary>${lang === 'en' ? 'Further scientific reading' : 'Bibliografia científica de aprofundamento'}</summary><p class="small">${PTONLY(B.biblio)}</p></details>

  </div>`;
}

/* ======================================================= laboratório: painéis por subaba */
function painelCapitulos(){
  const en = lang === 'en';
  $('#pn-capitulos').innerHTML = `<p class="sec-lead">${en ? 'Each chapter\'s contingency analysis in one place, with the lab notes of its steps.' : 'A análise de contingências de cada capítulo num lugar só, com as notas de laboratório dos passos.'}</p>
  ${quadroCaps()}
  <div class="lab-caps">${D.chapters.map(c => {
    const pz = String(c.n).padStart(2, '0');
    const W = D.walk.caps[c.n], ps = passosDo(c.n).filter(p => p.lab);
    return `<article class="win tabbed lab-cap" id="lab-cap${pz}"><span class="tab">${capLabel(c.n)} · ${esc(L(c.title))}</span>
      <p>${esc(L(W.ctg))}</p>
      ${c.question ? `<div class="lupa">${SP('lupa', 2)}<p class="q"><b style="color:var(--gold-hi)">${t('lupa')}:</b> ${esc(L(c.question))}</p></div>` : ''}
      ${ps.length ? `<ul class="mini-list">${ps.map(p => `<li><b>${pid(p.id)}</b> ${esc(L(p.t))}<br><span class="small">${esc(L(p.lab))}</span></li>`).join('')}</ul>` : ''}
      <div class="chips">${c.lab.map(b => `<a class="chip c-hip" href="#lab-${b.replace('BGD-', '')}" data-bgd="${b}">${b}</a>`).join('')}<a class="chip c-cyan" href="#cap${pz}" data-act="ircap" data-ch="${c.n}">${t('irCap')} ${pz}</a></div>
    </article>`;
  }).join('')}</div>`;
}
const PROF_LAB = {
  fichas:['ideia', {pt:'Cada ficha nasce de uma pergunta que quem joga faria. Abra uma e veja até onde ela vai.', en:'Each card starts from a question a player would ask. Open one and see how far it goes.'}],
  capitulos:['pensando', {pt:'Um capítulo por vez: o arranjo, a minha pergunta e as notas dos passos.', en:'One chapter at a time: the arrangement, my question and the step notes.'}],
  atlas:['hmm', {pt:'Cento e treze unidades. Filtre por família, estado ou processo e encontre a sua.', en:'One hundred and thirteen units. Filter by family, state or process and find yours.'}],
  menus:['apontando', {pt:'Uma escolha calma no menu vira dano, ou estrago, lá na batalha. Siga a corrente.', en:'A calm choice in the menu turns into damage, or trouble, in battle. Follow the chain.'}],
  camadas:['piscando', {pt:'Ligue e desligue as camadas. O jogo fica; o resto muda o que vale a pena fazer.', en:'Turn the layers on and off. The game stays; the rest changes what is worth doing.'}],
  figuras:['joinha', {pt:'Diagramas para pensar com eles. Ilustram; não são dados.', en:'Diagrams to think with. They illustrate; they are not data.'}],
  hip:['duvida', {pt:'Hipótese não é resultado. Cada uma traz o que a derrubaria.', en:'A hypothesis is not a result. Each one comes with what would knock it down.'}],
  metodo:['cafe', {pt:'O método por trás do Atlas: critérios, escalas e o que se pode afirmar.', en:'The method behind the Atlas: criteria, scales and what can be claimed.'}],
  protocolo:['comemorando', {pt:'Do artigo ao jogo: o protocolo que transforma teoria em leitura de cada passo.', en:'From the article to the game: the protocol that turns theory into a reading of every step.'}]
};
function profCab(id){ const x = PROF_LAB[id]; return x ? `<div class="prof-cab">${prof(x[0], esc(L(x[1])))}</div>` : ''; }
function renderLab(){
  $('#bgd-lab').innerHTML = `<div class="in">${placa('bgd-lab', lang === 'en' ? 'BGD cards and models' : 'Fichas e modelos BGD', lang === 'en' ? 'Behavioral Atlas: Reverse-engineering PSG1' : 'Atlas comportamental: engenharia reversa do PSG1')}
   <div class="lab-abre">${prof('cafe', esc(L(D.labIntro)), 'prof-grande')}</div>
   ${PAGINAS.bgd.subs.map(([id]) => `<div class="lab-painel" data-sub="${id}">${profCab(id)}<div id="pn-${id}">${id === 'protocolo' ? '<section id="metodo" aria-label="Protocolo"></section>' : ''}</div></div>`).join('')}
  </div>`;
  painelFichas(); painelCapitulos(); painelAtlas(); painelMenus(); painelCamadas(); painelFiguras(); painelHip(); painelMetodo();
}

/* ======================================================= mapa de Palma (Mundo) */
function renderAtlas(){
  const tri = [['1','Light Cape'],['3', lang === 'en' ? '4,000 meseta (after the Skeletons)' : '4.000 mesetas (após os Skeletons)'],['4','Silver Tusk'],['2', lang === 'en' ? 'Luveno (talk three times; leave for last)' : 'Luveno (falar três vezes; deixar por último)']];
  const campo = ['IMG-F03','IMG-F04A','IMG-F04B'].map(mediaById);
  const en = lang === 'en';
  $('#atlas').innerHTML = `<div class="in">${placa('atlas', t('sec_atlas'))}
   <p class="sec-lead">${en ? 'The Algol solar system, the Triada Prison dungeon and the chest groups of the RA set. A route is drawn only after its map is audited against PS2 screenshots.' : 'O sistema solar de Algol, a dungeon Triada Prison e os grupos de baús do set RA. Uma rota só é desenhada depois que o mapa é auditado contra capturas do PS2.'}</p>
   ${atlasPonte()}
   <div class="algol-wrap" id="atlas-mapa"><div class="algol-mapa" id="algol-mapa"></div><div class="win tabbed algol-info" id="algol-info"></div></div>
   <div class="dois" style="margin-top:44px">
    ${win('ouro', 'Triada Prison · ' + capLabel(5), `<p><span class="chip c-campo">${lang === 'en' ? 'first validation candidate · geometry not audited' : 'candidato à primeira validação · geometria não auditada'}</span></p>
      <p class="small">${lang === 'en' ? 'Curated order 1 → 3 → 4 → 2 (editorial, not the order the player actually took). Point numbers follow the PS Cave reference map.' : 'Ordem curada 1 → 3 → 4 → 2 (editorial, não a sequência executada). A numeração segue o mapa de referência do PS Cave.'}</p>
      <ol class="mini-list">${tri.map(([n, nome]) => `<li><b>${n}</b> · ${esc(nome)}</li>`).join('')}</ol>
      <div class="btns" style="margin-top:10px"><a class="btn sm" href="https://www.pscave.com/psg1/dungeons/drluveno.shtml" target="_blank" rel="noopener">${lang === 'en' ? 'Reference map (PS Cave) ↗' : 'Mapa de referência (PS Cave) ↗'}</a><a class="btn sm" href="#src-MAP02">MAP02</a></div>`)}
   </div>
   <h3 class="ouro-txt" style="font:700 24px var(--f-dsp);margin-top:56px">${lang === 'en' ? 'Dungeons by chest group' : 'Dungeons por grupo de baús'}</h3>
   <div class="mapas">${D.chestGroups.map(g => {
     const nome = g['Grupo'].replace(/<[^>]+>/g, '').split(' (')[0];
     return win('', esc(nome), `<ul>${g['Mapas'].split(',').map(x => `<li>${x.trim()} <span class="pend">· ${lang === 'en' ? 'not audited' : 'não auditado'}</span></li>`).join('')}</ul>`);
   }).join('')}</div>
   <p class="nota">${lang === 'en' ? 'PS Cave dungeon index (MAP01) is a fan source, not an official SEGA map.' : 'O índice de dungeons do PS Cave (MAP01) é fonte de fã, não mapa oficial da SEGA.'} <a href="https://www.pscave.com/psg1/dungeons/" target="_blank" rel="noopener">MAP01 ↗</a></p>
   <h3 class="ouro-txt" style="font:700 24px var(--f-dsp);margin-top:44px">${lang === 'en' ? 'In-game Atlas captures' : 'Capturas do Atlas do jogo'}</h3>
   <div class="capturas-campo">${campo.map(m => `<figure><button type="button" class="zoom" data-media="${m.id}"><img src="${m.src}" alt="${esc(L(m.caption))}" loading="lazy"></button><figcaption class="leg"><b style="color:var(--gold-hi)">${m.id}</b> · ${esc(L(m.caption))}</figcaption></figure>`).join('')}</div>

  </div>`;
  renderMapaAlgol();
}

/* ======================================================= Atlas de Algol (entrada no site; o Atlas mora em atlas.html) */
function atlasPonte(){
  if(!AI) return '';
  const r = AI.resumo, en = lang === 'en';
  return `<a class="atlas-ponte" href="${atlasURL('p/palma', 'mundo/cartografia')}">${ICO_ATLAS}<span><b>${t('sec_cartografia')}</b><small>${en ? `Interactive maps of the three planets and all ${r.mapeadas} dungeons, with complete routes.` : `Mapas interativos dos três planetas e das ${r.mapeadas} dungeons, com roteiros completos.`}</small></span><i aria-hidden="true">▶</i></a>`;
}
function renderCartografia(){
  const el = $('#cartografia'); if(!el) return;
  const en = lang === 'en';
  if(!AI){ el.innerHTML = `<div class="in">${placa('cartografia', t('sec_cartografia'))}<p class="pend">${en ? 'Atlas data not found.' : 'Dados do Atlas não encontrados.'}</p></div>`; return; }
  const r = AI.resumo, dgs = Object.entries(AI.dungeons);
  const porPl = pl => dgs.filter(([, x]) => x.planeta === pl);
  const pins = pl => Object.keys(AI.pinos).filter(k => k.startsWith(pl + '/')).length;
  el.innerHTML = `<div class="in">${placa('cartografia', t('sec_cartografia'))}
   <p class="sec-lead">${en ? 'The Atlas of Algol has its own page: the three planet maps with markers, cards and filters, and the floor plans of all 31 dungeons, with treasure, doors, stairs, secret passages and routes between points. Each step of the walkthrough that enters a dungeon links straight to its map.' : 'O Atlas de Algol tem página própria: os mapas dos três planetas com marcadores, fichas e filtros, e as plantas das 31 dungeons, com tesouros, portas, escadas, passagens secretas e rotas entre pontos. Cada passo do detonado que entra numa dungeon leva direto ao mapa dela.'}</p>
   <p class="atlas-num">${en ? `${r.pinos} markers · ${r.dungeons} dungeons in ${r.folhas} floor plans · ${r.baus} chests · ${r.roteiros} routes with ${r.etapas} steps` : `${r.pinos} marcadores · ${r.dungeons} dungeons em ${r.folhas} plantas · ${r.baus} baús · ${r.roteiros} roteiros com ${r.etapas} etapas`}</p>
   <div class="atlas-pls">${['palma', 'motavia', 'dezoris'].map(pl => { const ds = porPl(pl); return `<a class="atlas-pl pl-${pl}" href="${atlasURL('p/' + pl, 'mundo/cartografia')}"><img src="assets/img/planetas/${pl}.webp" alt="" loading="lazy"><span><b>${PL_NOME[pl]}</b><small>${en ? `${pins(pl)} markers · ${ds.filter(([, x]) => x.folhas).length} of ${ds.length} dungeons mapped` : `${pins(pl)} marcadores · ${ds.filter(([, x]) => x.folhas).length} de ${ds.length} dungeons com mapa`}</small></span></a>`; }).join('')}</div>
   <h3 class="ouro-txt" style="font:700 24px var(--f-dsp);margin-top:44px">${en ? 'Dungeons in the Atlas' : 'Dungeons no Atlas'}</h3>
   <div class="atlas-dgs">${['palma', 'motavia', 'dezoris'].map(pl => `<div><h4 class="lg-pl pl-${pl}">${PL_NOME[pl]} <small>${porPl(pl).filter(([, x]) => x.folhas).length}/${porPl(pl).length}</small></h4><p class="chips">${porPl(pl).map(([id, x]) => `<a class="chip c-atlas${x.folhas ? '' : ' sem'}" href="${atlasURL('d/' + id, 'mundo/cartografia')}">${esc(aiNome(x.nome))}<small>${atlasEstado(x)}</small></a>`).join('')}</p></div>`).join('')}</div>
   ${(() => { const rs = dgs.filter(([, x]) => x.rota); return rs.length ? `<h3 class="ouro-txt" style="font:700 24px var(--f-dsp);margin-top:40px">${en ? 'Full Completion Route' : 'Rota 100%'} <small style="font:400 15px var(--f-pix);color:#9FF0C8">${en ? `${r.roteiros} routes · ${r.etapas} guided steps` : `${r.roteiros} roteiros · ${r.etapas} etapas guiadas`}</small></h3>
     <p class="sec-lead" style="margin-top:6px">${en ? 'Step by step through every chest, NPC and boss of a dungeon: path, squares, directions and warnings, with a check of where you arrive at each staircase or fall. Some dungeons also have a direct crossing or a second route. 100% means each dungeon, not the whole game. Nothing is saved.' : 'Passo a passo por todos os baús, NPCs e chefes de uma dungeon: caminho, quadrados, direções e avisos, com conferência da chegada em cada escada ou queda. Algumas dungeons têm também travessia direta ou um segundo roteiro. 100% vale para cada dungeon, não para o jogo inteiro. Nada é gravado.'}</p>
     <p class="chips">${rs.map(([id]) => chipRota(atlasRota(id, 'mundo/cartografia'))).join('')}</p>` : ''; })()}
   <p class="leg">${en ? 'Cartography: Phantasy Star Cave, Gazeta de Algol, GameFAQs and in-game checks by CRIACOM. The floor plans are our own drawings from the transcription; each map links to its original source. Game © SEGA.' : 'Cartografia: Phantasy Star Cave, Gazeta de Algol, GameFAQs e conferência em jogo do CRIACOM. As plantas são desenhos próprios a partir da transcrição; cada mapa leva à sua fonte original. Jogo © SEGA.'}</p>
   <p><a class="btn" href="${atlasURL('p/palma', 'mundo/cartografia')}">${en ? 'Open the Atlas of Algol' : 'Abrir o Atlas de Algol'}</a></p>
  </div>`;
}

/* ======================================================= método: artigo fica em destaque na inicial */
/* ======================================================= cabeçalho */
// aba do Atlas: leva a outra página (atlas.html), por isso fica fora de PAG_ORDEM e nunca é a aba ativa
const deAtual = () => pagAtual + (subAtual ? '/' + subAtual : '');
function abaAtlas(){
  if(!AI) return '';
  const en = lang === 'en';
  return `<a class="ptab ptab-atlas" href="${atlasURL('p/palma', deAtual())}" title="${en ? 'Atlas of Algol: interactive maps (opens the Atlas page)' : 'Atlas de Algol: mapas interativos (abre a página do Atlas)'}"><span class="ptab-ico">${ICO_ATLAS}</span><span class="ptab-nome">${en ? 'Maps' : 'Mapas'}</span></a>`;
}
function renderTopo(){
  const A0 = window.TopoFX ? TopoFX.atores[0] : null;
  $('#topo').innerHTML = `
  <div class="top-banner">
    <div class="tb-fundo" aria-hidden="true"></div><span class="tb-veu" aria-hidden="true"></span>
    ${(D.fundos || []).length > 1 ? `<div class="tb-lugar" role="group" aria-label="${lang === 'en' ? 'Header background: choose a planet' : 'Fundo do cabeçalho: escolha um planeta'}"><span class="tb-lugar-nome" aria-live="polite"></span>${D.fundos.map((f, i) => `<button type="button" class="tb-pip pl-${f.planeta}" data-tbf="${i}" aria-pressed="false" title="${esc(L(f.legenda))}" aria-label="${esc(L(f.lugar))}"></button>`).join('')}</div>` : ''}
    <a class="marca tb-titulo" href="#inicio" aria-label="Detonados CRIACOM, ${esc(t('vol'))}">${SP('emblema', 3)}<span><b>Detonados <em>CRIACOM</em></b><small>${esc(t('vol'))}</small></span></a>
    <div class="tb-ator">${A0 ? `<img src="${A0.src}" alt="${esc(A0.alt[lang === 'en' ? 'en' : 'pt'])}" width="362" height="362" decoding="async">` : ''}</div>
  </div>
  <div class="top-bar">
  <a class="marca-mini" href="#inicio" aria-label="${esc(t('vol'))}">${SP('emblema', 2)}</a>
  <div class="ptabs-wrap">
  <button type="button" class="ptabs-seta esq" data-pseta="-1" aria-label="${lang === 'en' ? 'Scroll pages left' : 'Rolar páginas para a esquerda'}" tabindex="-1">◀</button>
  <nav class="ptabs" aria-label="${lang === 'en' ? 'Pages' : 'Páginas'}">
    <span class="ptab-sel" aria-hidden="true"></span>
    ${PAG_GRUPOS.map((g, gi) => `${gi ? '<span class="ptab-sep" aria-hidden="true"></span>' : ''}${g.ids.map(id => `<a class="ptab g-${g.id}" data-ptab="${id}" href="#${id}"><span class="ptab-ico">${SP(PAGINAS[id].ico, 2)}</span><span class="ptab-nome">${esc(L(PAGINAS[id].nome))}</span></a>`).join('')}${g.id === 'mundo' ? abaAtlas() : ''}`).join('')}
  </nav>
  <button type="button" class="ptabs-seta dir" data-pseta="1" aria-label="${lang === 'en' ? 'Scroll pages right' : 'Rolar páginas para a direita'}" tabindex="-1">▶</button>
  </div>
  <div class="cmd" role="group" aria-label="${esc(t('ferramentas'))}">
    <button type="button" class="tile" data-act="busca" aria-label="${esc(t('buscar'))} (/)">${SP('lupa', 2)}<span class="dica" aria-hidden="true">${esc(t('buscar'))} ( / )</span></button>
    <button type="button" class="tile" data-act="lang" aria-label="${esc(t('idioma'))}" style="min-width:52px">${esc(t('langBtn'))}</button>
  </div>
  </div>`;
  if(window.TopoFX){ TopoFX.mount($('#topo')); TopoFX.escolher(PAG_ORDEM.indexOf(pagAtual), lang); }
  menuLiga();
  const sb = $('#secoes-btn'); if(sb){ sb.innerHTML = SP('menu', 2); sb.setAttribute('aria-label', t('nav_secoes')); }
  marcaNav();
}

/* ======================================================= destaques da inicial: artigo-base e 1987 × 2003 */
const CMP_PARES = ['titulo', 'cidade', 'conversa'];
let cmpPar = 'titulo', cmpPos = 50, cmpVisto = false;
function comparadorHTML(){
  const en = lang === 'en', P = D.editions.pairs.find(p => p.id === cmpPar), ms = P.eds.ms, ps = P.eds.ps2;
  return `<div class="cmp-tabs" role="group" aria-label="${en ? 'Choose a screen' : 'Escolha uma tela'}">${CMP_PARES.map(id => { const q = D.editions.pairs.find(p => p.id === id); return `<button type="button" data-act="cmppar" data-v="${id}" aria-pressed="${id === cmpPar}">${esc(L(q.label))}</button>`; }).join('')}</div>
   <div class="cmp" style="--pos:${cmpPos}%">
     <img class="cmp-ps2" src="${ps.src}" alt="${esc(L(ps.cap))}" loading="lazy" decoding="async">
     <div class="cmp-ms"><img class="${ms.pixel ? 'px' : ''}" src="${ms.src}" alt="${esc(L(ms.cap))}" loading="lazy" decoding="async"><span class="cmp-crt" aria-hidden="true"></span></div>
     <span class="cmp-rot cmp-rot-ms" aria-hidden="true"><b>1987</b> Master System</span>
     <span class="cmp-rot cmp-rot-ps" aria-hidden="true"><b>2003</b> PlayStation 2</span>
     <span class="cmp-linha" aria-hidden="true"><span class="cmp-pega">◀ ▶</span></span>
     <input class="cmp-range" type="range" min="0" max="100" step="1" value="${cmpPos}" aria-label="${en ? 'Drag to compare 1987 with 2003' : 'Arraste para comparar 1987 com 2003'}">
   </div>
   <p class="cmp-leg"><span><b>1987</b> ${esc(L(ms.cap))}</span><span><b>2003</b> ${esc(L(ps.cap))}</span></p>`;
}
function ligaComparador(box){
  if(!box) return;
  const rg = box.querySelector('.cmp-range');
  const poe = v => { cmpPos = +v; box.style.setProperty('--pos', cmpPos + '%'); };
  rg.addEventListener('input', () => { cmpVisto = true; poe(rg.value); });
  // uma única varredura para mostrar que a tela se divide; não repete e respeita movimento reduzido
  if(cmpVisto || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => { if(!es.some(e => e.isIntersecting)) return; io.disconnect(); if(cmpVisto) return; cmpVisto = true;
    const t0 = performance.now(), dur = 1800;
    const passo = t => { const k = Math.min(1, (t - t0) / dur), v = 50 + 32 * Math.sin(k * Math.PI * 2) * (1 - k); poe(v); rg.value = Math.round(v); if(k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo); }, {threshold: .6});
  io.observe(box);
}
/* box do Atlas na Início: os três mapas-múndi como janelas, números do índice do Atlas */
function dqAtlas(){
  if(!AI) return '';
  const en = lang === 'en', r = AI.resumo, dgs = Object.values(AI.dungeons);
  const pins = pl => Object.keys(AI.pinos).filter(k => k.startsWith(pl + '/')).length;
  const dgPl = pl => dgs.filter(x => x.planeta === pl), mapPl = pl => dgPl(pl).filter(x => x.folhas).length;
  return `<article class="dq dq-atlas" aria-labelledby="dq-atl-t">
      <div class="dq-atl-txt">
        <p class="dq-chips"><span class="chip c-atlas">${ICO_ATLAS}${en ? 'Interactive maps' : 'Mapas interativos'}</span><span class="chip">${en ? 'Reference edition' : 'Edição de consulta'}</span></p>
        <h2 id="dq-atl-t" class="dq-tit dq-atl-tit">${en ? 'Atlas of Algol' : 'Atlas de Algol'}</h2>
        <p class="dq-chamada">${en ? `The three planets with ${r.pinos} markers and all ${r.dungeons} dungeons in ${r.folhas} floor plans, with ${r.baus} chests. Click a place to read its card; click a dungeon to open its map. ${r.roteiros} routes with ${r.etapas} guided steps.` : `Os três planetas com ${r.pinos} marcadores e as ${r.dungeons} dungeons em ${r.folhas} plantas, com ${r.baus} baús. Clique num lugar para ler a ficha; numa dungeon, para abrir o mapa. ${r.roteiros} roteiros com ${r.etapas} etapas guiadas.`}</p>
        <div class="btns"><a class="btn pri" href="${atlasURL('p/palma', 'inicio')}">${en ? 'Open the Atlas' : 'Abrir o Atlas'}</a><a class="btn" href="#mundo/cartografia">${en ? 'Dungeons and routes' : 'Dungeons e rotas'}</a></div>
      </div>
      <ul class="dq-atl-mapas">${['palma', 'motavia', 'dezoris'].map(pl => `<li><a class="dq-atl-mapa pl-${pl}" href="${atlasURL('p/' + pl, 'inicio')}"><img src="assets/img/inicio/atlas-${pl}.webp" width="560" height="392" alt="${en ? `World map of ${PL_NOME[pl]} in the Atlas` : `Mapa-múndi de ${PL_NOME[pl]} no Atlas`}" loading="lazy" decoding="async"><span class="dq-atl-pl"><b>${PL_NOME[pl]}</b><small><span>${pins(pl)} ${en ? 'markers' : 'marcadores'}</span><span>${mapPl(pl)}/${dgPl(pl).length} dungeons</span></small></span></a></li>`).join('')}</ul>
    </article>`;
}
function destaquesInicio(){
  const en = lang === 'en', A = D.inicio.artigo, pg = mediaById('ART-ARTIGO-P1');
  return `<div class="destaques">
    ${dqAtlas()}
    <article class="dq dq-artigo" aria-labelledby="dq-art-t">
      <a class="dq-folha" href="${A.doi}" target="_blank" rel="noopener" aria-label="${en ? 'Open the article at the journal' : 'Abrir o artigo na revista'}"><img src="${pg.src}" width="794" height="1203" alt="${esc(L(pg.caption))}" loading="lazy" decoding="async"></a>
      <div class="dq-txt">
        <p class="dq-chips"><span class="chip c-ouro">${en ? 'Base article' : 'Artigo-base'}</span><span class="chip">${en ? 'Open access' : 'Acesso aberto'}</span><span class="chip">CC BY 4.0</span><span class="chip">${A.ano}</span></p>
        <h2 id="dq-art-t" class="dq-tit">${esc(A.titulo)}</h2>
        <p class="dq-meta">${esc(A.autores)} · <i>${esc(A.revista)}</i></p>
        <p class="dq-chamada">${esc(L(A.chamada))}</p>
        <div class="btns"><a class="btn pri" href="${A.doi}" target="_blank" rel="noopener">${en ? 'Read the article ↗' : 'Ler o artigo ↗'}</a><a class="btn" href="#artigo">${en ? 'How it guides this walkthrough' : 'Como ele guia este detonado'}</a></div>
      </div>
    </article>
    <article class="dq dq-cmp" aria-labelledby="dq-cmp-t">
      <h2 id="dq-cmp-t" class="dq-tit"><span>1987</span> × <span>2003</span></h2>
      <p class="dq-chamada">${en ? 'The same Algol, sixteen years apart: the 8-bit original on the Master System and the PS2 remake. Drag the line.' : 'A mesma Algol com dezesseis anos de distância: o original de 8 bits no Master System e o remake de PS2. Arraste a linha.'}</p>
      <div class="cmp-caixa">${comparadorHTML()}</div>
      <p class="dq-mais"><a href="#acervo/edicoes">${en ? 'All three editions, including the 2018 Switch release' : 'As três edições, com a versão de 2018 para Switch'}</a></p>
    </article>
  </div>`;
}

/* ======================================================= tela-título */
function retrato(ch, px){
  const [x, y, lado] = ch.crop, k = px / lado;
  return `background-image:url(assets/img/oficial/capa-psg1-arte.jpg);background-size:${Math.round(726 * k)}px auto;background-position:-${Math.round(x * k)}px -${Math.round(y * k)}px`;
}
// faixa de texto em movimento da moldura da capa (o conteúdo se repete para o laço não ter emenda)
function faixaPS(cls){
  const um = `<span class="fx-ps">Phantasy Star</span><i>✦</i><span class="fx-g">generation:1</span><i>✦</i><span class="fx-pl">Palma</span><i>·</i><span class="fx-pl">Motavia</span><i>·</i><span class="fx-pl">Dezoris</span><i>✦</i><span class="fx-ps">Phantasy Star</span><i>✦</i><span class="fx-g">Algol</span><i>✦</i>`;
  return `<div class="am-faixa ${cls}" aria-hidden="true"><div class="am-trilho"><span class="am-seq">${um}</span><span class="am-seq">${um}</span></div></div>`;
}
function renderHero(){
  const en = lang === 'en';
  $('#inicio').innerHTML = `
  <div class="sistema" id="sistema" aria-hidden="true"><canvas id="ceu-hero"></canvas></div>
  <div class="hero-txt">
    <p class="selo"><span>RetroAchievements · Mastery</span><span>${esc(t('mastery'))}</span></p>
    <h1 id="h1"><span class="ouro-txt">${esc(t('h1a'))}</span><span class="sub">Phantasy Star Generation 1</span></h1>
    <p class="lead">${esc(t('lead'))}</p>
    <dl class="ficha-h"><div><dt>${t('plataforma')}</dt><dd>PlayStation 2</dd></div><div><dt>${t('edicaoCampo')}</dt><dd>${t('patch')}</dd></div><div><dt>${t('setRA')}</dt><dd>${t('setTxt')}</dd></div></dl>
    <div class="entrada-pg">
      <a class="btn pri entrada-btn" href="#detonado">${en ? 'Start the walkthrough' : 'Começar o detonado'}<small>${en ? `13 chapters and ${D.walk.passos.length} steps, from Camineet to Dark Falz` : `13 capítulos e ${D.walk.passos.length} passos, de Camineet a Dark Falz`}</small></a>
      <a class="btn entrada-btn" href="#conquistas">${en ? 'See the 50 achievements' : 'Ver as 50 conquistas'}<small>${en ? 'where each one is, how to earn it, which can be missed' : 'onde fica cada uma, como pegar, quais podem ser perdidas'}</small></a>
      <a class="btn entrada-btn" href="#laboratorio">${en ? 'Open the lab' : 'Abrir o laboratório'}<small>${en ? 'enter the contingency network' : 'entre na rede das contingências'}</small></a>
    </div>
  </div>
  <figure class="arte">
    <div class="arte-moldura">
      ${faixaPS('am-topo')}
      <div class="am-tela">
        <button type="button" class="zoom" data-media="ART-CAPA" aria-label="${esc(L(mediaById('ART-CAPA').caption))}"><img src="assets/img/oficial/capa-psg1-arte.jpg" width="726" height="1024" alt="${en ? 'Official cover art: Alis in the centre, Myau, Odin and Noah around her, in front of a nebula' : 'Arte oficial da capa: Alis ao centro, com Miau, Odin e Noah ao redor, diante de uma nebulosa'}"></button>
        <span class="am-varre" aria-hidden="true"></span>
        <span class="am-canto c1" aria-hidden="true"></span><span class="am-canto c2" aria-hidden="true"></span><span class="am-canto c3" aria-hidden="true"></span><span class="am-canto c4" aria-hidden="true"></span>
        <span class="am-hud am-hud-a" aria-hidden="true">SEGA AGES 2500 · VOL.1</span><span class="am-hud am-hud-b" aria-hidden="true">PS2 · 2003</span>
      </div>
      ${faixaPS('am-base')}
    </div>
    <figcaption>${t('arteCap')}</figcaption>
  </figure>
  ${destaquesInicio()}`;
  ligaComparador($('#inicio .cmp'));
  desenhaHero();
}
let roHero;
function desenhaHero(){
  const box = $('#sistema'), cv = $('#ceu-hero');
  if(!window.PX || !box) return;
  if(roHero) roHero.disconnect();
  let tm; roHero = new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => PX.desenhaSistema(box, cv, {planetas:false}), 60); });
  roHero.observe(box);
}

/* ======================================================= edição e homenagem */
function renderEdicao(){
  const v = D.volume;
  const linhas = lang === 'en'
    ? [['Japanese title','セガエイジス2500シリーズ Vol.1 ファンタシースター generation:1'],['System','<b>PlayStation 2</b> (NTSC-J, Japan)'],['Release','<b>28 August 2003</b>'],['Series','SEGA AGES 2500, Vol. 1 (the first volume)'],['Credits','Developed by 3D Ages; published by SEGA'],['Disc code',v.discCode],['Original game','Phantasy Star, SEGA Mark III / Master System, Japan, 20 December 1987; Brazil, Tec Toy, 1991, in Portuguese <a href="#edicoes">(compare)</a>'],['Guide version','English fan translation v3.02 (15 Sep 2025)'],['RA set','#19337 · 50 achievements, 375 points · author Julysse · released 23 Nov 2026']]
    : [['Título japonês','セガエイジス2500シリーズ Vol.1 ファンタシースター generation:1'],['Sistema','<b>PlayStation 2</b> (NTSC-J, Japão)'],['Lançamento','<b>28 de agosto de 2003</b>'],['Série','SEGA AGES 2500, Vol. 1 (o primeiro da série)'],['Créditos','Desenvolvimento 3D Ages; publicação SEGA'],['Código do disco',v.discCode],['Jogo original','Phantasy Star, SEGA Mark III / Master System, Japão, 20/12/1987; no Brasil, Tec Toy, 1991, em português <a href="#edicoes">(comparar)</a>'],['Versão do guia','Tradução inglesa de fãs v3.02 (15/09/2025)'],['Set RA','#19337 · 50 conquistas, 375 pontos · autor Julysse · lançado em 23/11/2026']];
  $('#edicao').innerHTML = `<div class="in ficha-jogo">
    <figure class="win" style="margin:0"><button type="button" class="zoom" data-media="ART-CAIXA"><img class="foto" src="assets/img/oficial/caixa-jp-completa.jpg" width="1200" height="1200" loading="lazy" alt="${lang === 'en' ? 'Complete Japanese edition of Phantasy Star generation:1 for PlayStation 2: slipcase, case, disc, manual and inserts' : 'Edição japonesa completa de Phantasy Star generation:1 para PlayStation 2: luva, estojo, disco, manual e encartes'}"></button>
      <figcaption class="leg">${esc(L(mediaById('ART-CAIXA').caption))} ${lang === 'en' ? 'Photo supplied by the author; source and licence to be confirmed.' : 'Foto enviada pelo autor; origem e licença a confirmar.'}</figcaption></figure>
    <div class="win tabbed dados"><span class="tab">${lang === 'en' ? 'Game sheet' : 'Ficha do jogo'}</span>
      <h2 class="ouro-txt" style="font:700 clamp(32px,3.6vw,46px)/1 var(--f-dsp)">${t('sec_edicao')}</h2>
      <dl>${linhas.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>
      <p class="leg" style="margin:0">${lang === 'en' ? 'Sources' : 'Fontes'}: <a href="#hist-HIST01" class="ref">HIST01</a> <a href="#src-PATCH01" class="ref">PATCH01</a> <a href="#src-RA01" class="ref">RA01</a> · Sega Retro · StrategyWiki · ${lang === 'en' ? 'card printed in the box' : 'ficha impressa na caixa'}.</p>
    </div></div>`;
}
function kodamaHTML(){
  const en = lang === 'en', K = D.inicio.kodama, E = K.entrevista, art = mediaById('ART-KODAMA-1993');
  const fts = K.fontes.map(k => D.sources.find(s => s.id === k)).filter(Boolean);
  return `<article class="kodama" aria-labelledby="kodama-t" lang="${en ? 'en' : 'pt-BR'}">
    <div class="kd-arte">
      <figure class="kd-quadro"><button type="button" class="zoom kd-passe" data-media="${art.id}" aria-label="${esc(L(art.caption))}"><img src="${art.src}" width="591" height="633" alt="${en ? 'Sepia pencil drawing by Rieko Kodama: a young character with long hair and a headband, red autumn leaves in the lower left corner.' : 'Desenho a lápis em sépia de Rieko Kodama: personagem jovem de cabelo longo e tiara, com folhas vermelhas de outono no canto inferior esquerdo.'}" loading="lazy" decoding="async"></button>
        <figcaption>${esc(L(art.caption))} <span class="kd-dir">${esc(art.source)}</span></figcaption></figure>
    </div>
    <div class="kd-txt">
      <p class="kd-sobre">${esc(L(K.titulo))}</p>
      <h3 id="kodama-t" class="kd-nome">${K.nome}<span class="kd-jp" lang="ja">${K.jp}</span></h3>
      <p class="kd-datas"><span>${K.alcunha}</span><span>${K.datas}</span></p>
      ${K.bio.map(b => `<p>${esc(L(b))}</p>`).join('')}
      <p class="kd-tributo">${esc(L(K.tributo))}</p>
      <section class="kd-ent" aria-label="${esc(L(E.cab))}">
        <h4>${esc(L(E.cab))}</h4>
        <p>${esc(L(E.txt))}</p>
        <blockquote class="kd-cit"><p>${esc(L(E.citacao))}</p><footer>Rieko Kodama, ${en ? 'translated from Japanese by Elen Mika Takatsuki' : 'tradução de Elen Mika Takatsuki'}</footer></blockquote>
        <h5>${en ? 'In the interview, she says' : 'Na entrevista, ela conta'}</h5>
        <ul>${E.pontos.map(p => `<li>${esc(L(p))}</li>`).join('')}</ul>
        <div class="btns"><a class="btn kd-btn" href="${E.pdf}" target="_blank" rel="noopener">${en ? 'Read the interview (PDF, Portuguese) ↗' : 'Ler a entrevista (PDF) ↗'}</a><a class="btn kd-btn2" href="${E.pagina}" target="_blank" rel="noopener">${en ? 'Journal page ↗' : 'Página da revista ↗'}</a><a class="btn kd-btn2" href="#bestiario">${en ? 'Her colleague\'s monsters, in the Bestiary' : 'Os monstros do colega dela, no Bestiário'}</a></div>
      </section>
      <details class="kd-fontes"><summary>${en ? 'Sources for this tribute' : 'Fontes desta homenagem'}</summary><ul>${fts.map(s => `<li>${s.html}</li>`).join('')}</ul></details>
    </div>
  </article>`;
}
function renderHomenagem(){
  const h = D.homage, c = D.cruz;
  $('#homenagem').innerHTML = `<div class="in">${placa('homenagem', t('sec_homenagem'))}
   ${kodamaHTML()}
   <div class="dois" style="margin-top:44px">
    ${win('', 'Gagá Games, 2010', `<div class="citacao">${L(h)}</div>
       <details><summary>${lang === 'en' ? 'Historical dossier: the journal, the translation and the community' : 'Dossiê histórico: o diário, a tradução e a comunidade'}</summary><div class="prose small">${LH(h.dossier)}</div></details>
       <div class="links-h">${h.links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}</div>`)}
    ${win('ouro', lang === 'en' ? 'Algol is science, too' : 'Algol também é ciência', `<div class="citacao">${L(c)}</div>
       <div class="btns" style="margin-top:8px"><a class="btn pri" href="${c.url}" target="_blank" rel="noopener">${lang === 'en' ? 'Read the thesis free at USP (Portuguese) ↗' : 'Ler e baixar a dissertação na USP ↗'}</a><a class="btn" href="#biblioteca">${lang === 'en' ? 'Scientific library' : 'Biblioteca científica'}</a></div>`)}
   </div></div>`;
}

/* ======================================================= três edições (Master System → PS2 → Switch) */
let edPar = 'conversa', edLado = false, edPalco = null;
const ED_ORDEM = ['ms', 'ps2', 'sw'];
function edBadge(k){ const e = D.editions.eds[k]; return `${e.ano} · ${e.nome.toUpperCase()}`; }
function renderEdicoes(){
  const E = D.editions, P = E.pairs.find(p => p.id === edPar) || E.pairs[0];
  const ordem = ED_ORDEM.filter(k => P.eds[k]);
  const semHover = matchMedia('(hover: none)').matches;
  if(edPalco){ edPalco.parar(); edPalco = null; }
  const figura = k => { const e = P.eds[k]; return `<figure class="lado-fig ed-${k}"><div class="lado-img${e.crt ? ' crt-img' : ''}"><img class="${e.pixel ? 'px' : ''}" src="${e.src}" alt="${esc(L(e.cap))}" loading="lazy"></div><figcaption><b>${edBadge(k)}</b>${esc(L(e.cap))}</figcaption></figure>`; };
  const shots = E.switch.imgs.map(mediaById).filter(Boolean);
  $('#edicoes').innerHTML = `<div class="in">${placa('edicoes', t('sec_edicoes'), '1987 · 2003 · 2018')}
   <p class="sec-lead">${lang === 'en' ? 'Phantasy Star was born on the Master System in 1987. The PS2 remake we are playing rebuilds the same world sixteen years later, and the 2018 Switch release brings the original back with a modern frame. Hover over the screen to travel from the original to the remake.' : 'Phantasy Star nasceu no Master System em 1987. O remake de PS2 que estamos jogando refaz o mesmo mundo dezesseis anos depois, e o Switch, em 2018, trouxe o original de volta com moldura moderna. Passe o mouse sobre a tela para viajar do original ao remake.'}</p>
   <ol class="eras">${ED_ORDEM.map(k => `<li class="era era-${k}"><button type="button" data-act="edfixa" data-v="${k}" aria-pressed="false" ${P.eds[k] ? '' : 'disabled'}><b class="ano">${E.eds[k].ano}</b><span class="nm">${E.eds[k].nome}</span></button><p>${esc(L(E.eds[k]))}</p></li>`).join('')}</ol>
   <div class="ed-tabs" role="tablist" aria-label="${esc(t('sec_edicoes'))}">${E.pairs.map(p => `<button type="button" role="tab" aria-selected="${p.id === P.id}" data-act="edpar" data-v="${p.id}">${esc(L(p.label))}</button>`).join('')}
     <button type="button" class="ed-lado" data-act="edlado" aria-pressed="${edLado}">${lang === 'en' ? 'Side by side' : 'Lado a lado'}</button></div>
   <div class="ed-grid${edLado ? ' lado' : ''}">
     <div class="ed-esq">
       ${edLado ? `<div class="lado-a-lado n${ordem.length}">${ordem.map(figura).join('')}</div>` :
       `<div class="ed-palco" tabindex="0" role="button" aria-describedby="ed-cap" aria-label="${lang === 'en' ? 'Switch edition' : 'Alternar edição'}" style="aspect-ratio:${P.aspect}">
          <canvas aria-hidden="true"></canvas><span class="crt" aria-hidden="true"></span>
          <span class="ed-badge" aria-hidden="true"></span>
          <span class="ed-dica" aria-hidden="true">${semHover ? (lang === 'en' ? 'Tap to switch' : 'Toque para alternar') : (lang === 'en' ? 'Hover: 1987 → 2003' : 'Passe o mouse: 1987 → 2003')}</span>
        </div>
        <p class="ed-cap" id="ed-cap" aria-live="polite"></p>`}
     </div>
     <div class="ed-notas">
       ${win('', lang === 'en' ? 'What changed' : 'O que mudou', `<p style="margin:0">${esc(L(P.mudou))}</p>`)}
       ${win('violeta', t('lupa'), `<p>${lang === 'en' ? P.lupa.en : P.lupa.pt}</p><p class="chips">${P.units.map(u => `<a class="chip c-hip" href="#un-${u}" data-unid="${u}">${u}</a>`).join('')}<span class="chip">H5</span></p>`)}
     </div>
   </div>
   <div class="sw-painel">
     <div class="sw-shots">${shots.map(m => `<button type="button" class="zoom" data-media="${m.id}"><img src="${m.src}" alt="${esc(L(m.caption))}" loading="lazy"></button>`).join('')}</div>
     <div class="sw-txt"><h3><span class="sw-ano">2018</span> SEGA AGES · Nintendo Switch</h3><div class="prose">${lang === 'en' ? E.switch.en : E.switch.pt}</div>
       <p class="small" style="margin:0"><a href="#atlas-mapa">${lang === 'en' ? 'Our Algol map in the Deluxe Atlas was drawn with this panel as a reference →' : 'O mapa de Algol do Atlas Deluxe foi desenhado com esse painel como referência →'}</a></p></div>
   </div>
  </div>`;
  if(edLado || !window.EDX) return;
  const box = $('#edicoes .ed-palco');
  edPalco = EDX.palco(box, {eds: P.eds, ordem,
    aoMudar: k => {
      box.querySelector('.ed-badge').textContent = edBadge(k);
      box.dataset.crt = P.eds[k].crt ? '1' : '0';
      const c = $('#ed-cap'); if(c) c.innerHTML = `<b>${edBadge(k)}</b> ${esc(L(P.eds[k].cap))}`;
    },
    aoFixar: k => $$('#edicoes .era button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === k)))
  });
}

/* ======================================================= mapa de Algol em pergaminho */
let mapaSel = null;
function citacoes(cidade){
  const nomes = D.editions.aliases[cidade] || [cidade], re = new RegExp('\\b(' + nomes.join('|') + ')\\b');
  return [...new Set(D.walk.passos.filter(p => re.test(p.lugar + ' ' + p.faca)).map(p => p.ch))];
}
function mapaHTML(interativo, sel){
  return EDX.mapaSVG({planetas: D.editions.planets, sel, aqui: [], titulo: t('mapaTit'), sub: t('mapaSub'), interativo});
}
function renderMapaAlgol(){
  const box = $('#algol-mapa'); if(!box || !window.EDX) return;
  if(!mapaSel) mapaSel = 'palma';
  const p = D.editions.planets.find(x => x.id === mapaSel);
  box.innerHTML = mapaHTML(true, mapaSel);
  const capsP = [...new Set(p.cidades.flatMap(citacoes))].sort((a, b) => a - b);
  $('#algol-info').innerHTML = `<span class="tab">${esc(p.nome)}</span>
    <h3 class="pl-nome pl-${p.id}">${esc(p.nome)}</h3>
    <p>${esc(L(p))}</p>
    <h4>${lang === 'en' ? 'Towns' : 'Cidades'}</h4>
    <ul class="cidades">${p.cidades.map(c => { const cs = citacoes(c).sort((a, b) => a - b); const al = (D.editions.aliases[c] || [c]).filter(x => x !== c);
      return `<li><b>${esc(c)}</b>${al.length ? ` <span class="muted small">(${esc(al.join(', '))})</span>` : ''}${cs.length ? ' ' + cs.map(n => `<a class="chip c-cyan" href="#cap${String(n).padStart(2, '0')}" data-act="ircap" data-ch="${n}">${capLabel(n)}</a>`).join(' ') : ''}</li>`; }).join('')}</ul>
    <p class="small muted" style="margin:10px 0 0">${lang === 'en' ? `Chapters with steps in ${esc(p.nome)}: ${capsP.length ? capsP.map(capLabel).join(', ') : 'none'}.` : `Capítulos com passos em ${esc(p.nome)}: ${capsP.length ? capsP.map(capLabel).join(', ') : 'nenhum'}.`} <a href="#src-ALG01">ALG01</a></p>`;
}
document.addEventListener('click', e => { const g = e.target.closest('#algol-mapa [data-planeta]'); if(g){ mapaSel = g.dataset.planeta; renderMapaAlgol(); const n = $(`#algol-mapa [data-planeta="${mapaSel}"]`); n && n.focus(); } });
document.addEventListener('keydown', e => { const g = e.target.closest('#algol-mapa [data-planeta]'); if(g && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); g.dispatchEvent(new MouseEvent('click', {bubbles:true})); } });

/* ======================================================= método */
function renderMetodo(){
  const m = D.method;
  $('#metodo').innerHTML = `<div class="in">${placa('metodo', t('sec_metodo'))}
   <div class="prose citacao" style="margin-top:30px">${L(D.opening)}</div>
   <div class="dois" style="margin-top:24px">
     <div>${win('violeta', lang === 'en' ? 'Our reading notes' : 'Nossas notas de leitura', `<p class="small">${lang === 'en' ? 'Page by page, on the base article. The article itself is featured on the home page.' : 'Página por página, sobre o artigo-base. O artigo em si fica em destaque na página inicial.'}</p><div class="prose small">${PTONLY(m.article)}</div>`)}</div>
     <div>${win('ouro', lang === 'en' ? 'The base article' : 'O artigo-base', `<p class="small">${lang === 'en' ? 'Open access, CC BY 4.0. The protocol below rests on it.' : 'Acesso aberto, CC BY 4.0. O protocolo abaixo se apoia nele.'}</p><div class="btns"><a class="btn pri sm" href="https://doi.org/10.1007/s40614-026-00528-x" target="_blank" rel="noopener">${lang === 'en' ? 'Read the article ↗' : 'Ler o artigo ↗'}</a><a class="btn sm" href="#artigo">${lang === 'en' ? 'Home page' : 'Página inicial'}</a></div>`)}</div>
   </div>
   ${win('', lang === 'en' ? 'Reference matrix (adapted from Table 3)' : 'Matriz de referência (adaptada da Tabela 3)', `<div class="scroll"><table><thead><tr>${Object.keys(m.table3[0]).map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>${m.table3.map(r => `<tr>${Object.values(r).map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="leg">${lang === 'en' ? 'Adapted from de Oliveira et al. (2026), Table 3, with CRIACOM operational categories. CC BY 4.0.' : 'Adaptado de de Oliveira et al. (2026), Tabela 3, com categorias operacionais do CRIACOM. CC BY 4.0.'}</p>`, 'style="margin-top:56px"')}
   <h3 class="ouro-txt" style="font:700 24px var(--f-dsp);margin-top:44px">${lang === 'en' ? 'Reverse-engineering protocol' : 'Protocolo de engenharia reversa'}</h3>
   ${lang === 'en' ? `<p class="small"><span class="badge-en">${t('enPend')}</span></p>` : ''}
   <ol class="passos-met">${m.steps.map((s, i) => `<li><b class="n">${i + 1}</b><div><strong>${esc(s.t)}</strong><span>${s.d}</span></div></li>`).join('')}</ol>
   <div class="dois">
    <details class="win"><summary>${lang === 'en' ? 'Mandatory conceptual boundaries' : 'Fronteiras conceituais obrigatórias'}</summary><div class="prose small">${PTONLY(m.boundaries)}</div></details>
    <details class="win"><summary>${lang === 'en' ? 'Evidence, status and updates' : 'Evidência, status e atualização'}</summary><div class="prose small">${PTONLY(m.evidence)}</div></details>
   </div>
   <details class="win" style="margin-top:20px"><summary>${lang === 'en' ? `Glossary PT-BR / EN-US (${m.glossary.length} terms)` : `Glossário PT-BR / EN-US (${m.glossary.length} termos)`}</summary><dl class="glossario">${m.glossary.map(g => `<div><dt>${g['PT-BR']}</dt><dd>${g['EN-US']}</dd></div>`).join('')}</dl></details>
  </div>`;
}

/* ======================================================= rota (capítulos) */
/* ======================================================= detonado passo a passo */
const CONF = {exp:['c-ok', 'Conferido em jogo', 'Checked in play'], guia:['c-cyan', 'Guia do remake', 'Remake guide'], orig:['c-mag', 'Guia do original · conferir', 'Original guide · to check']};
const passosDo = n => D.walk.passos.filter(p => p.ch === n);
const pid = id => id.slice(1).replace('-', '.');
function printSlot(pr){
  const m = pr.media ? mediaById(pr.media) : null; if(!m) return '';
  return `<button type="button" class="print-slot ok" data-media="${m.id}" title="${esc(L(pr.o))}"><img src="${m.src}" alt="${esc(L(pr.o))}" loading="lazy"><span>${pr.id}</span></button>`;
}
const destSlot = pr => {
  const m = pr.media ? mediaById(pr.media) : null; if(!m) return '';
  const ver = lang === 'en' ? 'Open full size' : 'Ver em tamanho cheio';
  return `<figure class="dest-cena"><button type="button" class="dest-btn" data-media="${m.id}" title="${esc(L(pr.o))}"><span class="dest-moldura"><img src="${m.src}" alt="${esc(L(pr.o))}" loading="lazy"><span class="dest-selo">${pr.id}</span><span class="dest-ver">${ver} &#10530;</span></span></button><figcaption>${esc(L(pr.o))}</figcaption></figure>`;
};
const comImagem = prs => prs.filter(x => x.media && mediaById(x.media));
function ctgPasso(p){
  const k = p.ctg; if(!k) return '';
  const en = lang === 'en';
  const fichas = p.units.map(u => `<a class="chip c-hip" href="#un-${u}" data-unid="${u}">${u}</a>`).concat(p.bgd.map(b => `<a class="chip c-hip" href="#lab-${b.replace('BGD-', '')}" data-bgd="${b}">${b}</a>`)).join('');
  return botaoLab('ctg-det-passo', ganchoDoPasso(p), en ? 'Behavioral layer · antecedent, response, consequence' : 'Camada comportamental · antecedente, resposta, consequência', `<section class="ctg-passo" aria-label="${en ? 'Contingency analysis' : 'Análise de contingências'}">
    ${prof(poseDoPasso(p), `<b>${en ? 'How it connects' : 'Como se conecta'}</b>${esc(k.liga)}`, 'prof-esq')}
    <div class="ctg-corpo">
      <p class="ctg-rot">${en ? 'Contingencies' : 'Contingências'}${en ? ` <span class="badge-en">${t('enPend')}</span>` : ''}</p>
      <ol class="ctg-arr">
        <li class="ctg-sd"><b>${en ? 'Antecedent' : 'Antecedente'}</b><span>${esc(k.sd)}</span></li>
        <li class="ctg-r"><b>${en ? 'Response' : 'Resposta'}</b><span>${esc(k.r)}</span></li>
        <li class="ctg-c"><b>${en ? 'Consequence' : 'Consequência'}</b><span>${esc(k.c)}</span></li>
      </ol>
      ${mapaPasso(p)}
      ${p.lab ? `<p class="ctg-nota"><b>${en ? 'Lab note' : 'Nota do laboratório'}</b>${esc(L(p.lab))}</p>` : ''}
      ${fichas ? `<p class="chips ctg-fichas">${fichas}</p>` : ''}
    </div>
  </section>`);
}
// texto do passo em blocos: parágrafos curtos, avisos de conquista/perigo em destaque, recompensa à parte
const FACA_AVISO = /^(Para o RA|Para a conquista|Para o achievement|PARE|ATENÇÃO|Atenção|ORDEM DAS RESPOSTAS|Antes do duelo|Antes de entrar|Antes do chefe|Não pise|Não use|Evite)/;
const FACA_PREMIO = /^Recompensa/;
const FACA_ATLAS = /^(A Rota 100% do Atlas|O Atlas tem|O Atlas mostra)/;
function fmtFaca(txt){
  const ss = String(txt).split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ"(])/).map(x => x.trim()).filter(Boolean);
  const out = [], corpo = [], aviso = [], premio = [], atlas = [];
  for(const x of ss){ (FACA_AVISO.test(x) ? aviso : FACA_PREMIO.test(x) ? premio : FACA_ATLAS.test(x) ? atlas : corpo).push(x); }
  for(let i = 0; i < corpo.length; i += 3) out.push(`<p class="passo-txt">${esc(corpo.slice(i, i + 3).join(' '))}</p>`);
  if(aviso.length) out.push(`<div class="passo-aviso"><b>${lang === 'en' ? 'Watch out' : 'Atenção'}</b><p>${esc(aviso.join(' '))}</p></div>`);
  if(premio.length) out.push(`<p class="passo-premio">${esc(premio.join(' '))}</p>`);
  if(atlas.length) out.push(`<p class="passo-nota-atlas">${esc(atlas.join(' '))}</p>`);
  return out.join('');
}
function passoHTML(p){
  const en = lang === 'en', tp = D.walk.tipos[p.tipo], [cc, cpt, cen] = CONF[p.conf], prs = comImagem(p.prints);
  const vai = atlasChipsPasso(p);
  const tem = [].concat(
    p.ra.map(a => `<a class="chip tp-ra" href="#ach-${achSlug(a)}" data-ach="${esc(a)}" title="RetroAchievements">${esc(a)}</a>`),
    p.npcs.map(id => { const n = D.npcs.find(x => x.id === id); return n ? `<button type="button" class="chip c-cyan npc-chip" data-npc="${id}">${npcFoto(n) ? '📷 ' : ''}${esc(npcNome(n))}</button>` : ''; }),
    (D.bestiario ? D.bestiario.inimigos.filter(x => x.passos.includes(p.id) && !p.npcs.includes(x.id)) : []).map(x => `<a class="chip c-bst" href="#bst-${x.id}" data-bicho="${x.id}">${SP('caveira', 1)}${esc(x.nome)}</a>`),
    p.itens.map(x => `<span class="chip c-campo">${esc(x)}</span>`)
  ).join('');
  return `<li class="passo ps-${p.tipo}" id="${p.id}">
    <div class="passo-cab"><span class="passo-chk"><span class="pn">${pid(p.id)}</span></span>
      <div class="passo-tit"><b>${esc(L(p.t))}</b><span class="passo-meta"><span class="passo-tipo">${esc(L(tp))}</span> · ${lugarLinks(p.lugar)}${p.planeta ? ' · ' + PL_NOME[p.planeta] : ''}${p.conf !== 'guia' ? ` · <span class="passo-conf ${cc}">${en ? cen : cpt}</span>` : ''}</span></div></div>
    ${fmtFaca(p.faca)}
    ${tem || vai ? `<div class="passo-atalhos">${tem ? `<div class="pa-linha"><span class="pa-rot">${en ? 'In this step' : 'Neste passo'}</span><div class="chips">${tem}</div></div>` : ''}${vai ? `<div class="pa-linha"><span class="pa-rot">${en ? 'Maps' : 'Mapas'}</span><div class="chips">${vai}</div></div>` : ''}</div>` : ''}
    ${prs.some(x => !x.dest) ? `<div class="prints">${prs.filter(x => !x.dest).map(printSlot).join('')}</div>` : ''}
    ${prs.filter(x => x.dest).map(destSlot).join('')}
    ${ctgPasso(p)}
  </li>`;
}







/* ======================================================= atlas deluxe */

/* motor de rotas sobre grade fictícia (validação de adjacência; sem atravessar paredes) */

/* ======================================================= conquistas */
let fAch = {cat:'', cap:'', risco:false};
const achSlug = nome => nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ACH_CAT = {
  historia:{pt:'Saem da própria história, ao avançar pelos capítulos. Leia o passo indicado: algumas pedem uma resposta específica num diálogo.', en:'They come from the story itself, as you move through the chapters. Read the step listed: some require a specific answer in a dialogue.'},
  desafio:{pt:'Pedem uma condição na luta ou numa escolha (vencer antes de um evento, sem mortes, sem Collabos). Leia o passo antes de entrar no chefe.', en:'They require a condition in a fight or a choice (win before an event, no deaths, no Collabos). Read the step before facing the boss.'},
  itens:{pt:'Pedem comprar, entregar ou encontrar um item, ou fechar uma sidequest. Guarde os itens indicados em Dicas e inventário.', en:'They require buying, handing over or finding an item, or finishing a side quest. Keep the items listed in Tips and inventory.'},
  exploracao:{pt:'Contam baús de um grupo de dungeons. O contador soma várias dungeons, então abra todos os baús de cada mapa do grupo.', en:'They count chests across a group of dungeons. The counter adds up several dungeons, so open every chest on each map of the group.'},
  collabo:{pt:'Pedem um ataque combinado (Collabo), uma conquista por arma e personagem. As receitas, os cristais e a calculadora de compras estão na aba Collabo Lab.', en:'They require a combined attack (Collabo), one achievement per weapon and character. Recipes, crystals and a shopping calculator are in the Collabo Lab tab.'}
};
const META_LUG = new Set(['RetroAchievements', 'Revisão', 'Todo Algol', 'Consult', 'Lojas', 'Save']);
function achPassos(a){ return D.walk.passos.filter(p => p.ra.includes(a.name)); }
const CQ = window.CONQ || {};
const cqDe = a => CQ[achSlug(a.name)] || {};
function achBadge(a, tam){
  const c = cqDe(a), sl = achSlug(a.name);
  return c.b === null || !CQ[sl] ? `<span class="ach-badge vazio" style="--t:${tam}px" aria-hidden="true">${SP('bau', 1)}</span>`
    : `<img class="ach-badge" src="assets/img/conquistas/${sl}.webp" width="${tam}" height="${tam}" alt="" loading="lazy" decoding="async">`;
}
function achCard(a){
  const en = lang === 'en', c = cqDe(a), ps = achPassos(a), pz = n => String(n).padStart(2, '0');
  return `<article class="ach${a.riskEditorial ? ' perdivel' : ''}" id="ach-${achSlug(a.name)}">
    ${achBadge(a, 76)}
    <div class="ach-corpo">
      <div class="ach-topo"><h3>${esc(a.name)}</h3>${c.pts ? `<span class="ach-pts">${c.pts} ${en ? 'pts' : 'pts'}</span>` : ''}</div>
      <p class="ach-tags"><span class="chip">${t('cat_' + a.cat)}</span>${a.riskEditorial ? `<span class="chip c-mag">${t('riscoEd')}</span>` : ''}${a.chapter ? `<a class="chip c-cyan" href="#cap${pz(a.chapter)}" data-act="ircap" data-ch="${a.chapter}">${capLabel(a.chapter)}</a>` : ''}</p>
      ${c.of ? `<p class="ach-desc">${esc(en ? c.of : c.pt)}</p>` : ''}
      ${c.g ? `<p class="ach-guia"><b>${en ? 'How to get it' : 'Como pegar'}</b>${esc(L(c.g))}</p>` : ''}
      ${ps.length ? `<p class="ach-passos"><span>${en ? 'In the walkthrough' : 'No detonado'}</span>${ps.map(p => `<a href="#${p.id}" data-act="irpasso" data-id="${p.id}"><b>${pid(p.id)}</b> ${esc(L(p.t))}</a>`).join('')}</p>` : ''}
    </div>
  </article>`;
}
function perdiveisHTML(){
  const en = lang === 'en', P = window.CQ_PERD || [], A = window.CQ_ATENCAO || [];
  if(!P.length) return '';
  const porSlug = sl => D.achievements.find(a => achSlug(a.name) === sl);
  const pts = P.reduce((s2, p) => s2 + ((window.CONQ[p.s] || {}).pts || 0), 0);
  const lst = arr => `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const passo = id => { const ps = D.walk.passos.find(q => q.id === id); return ps ? `<a class="pd-passo" href="#${id}" data-act="irpasso" data-id="${id}"><b>${pid(id)}</b> ${esc(L(ps.t))}</a>` : ''; };
  return `<section class="pd" id="ach-perdiveis" aria-labelledby="pd-h">
    <header class="pd-cab">
      <p class="pd-kicker">${en ? 'Missable' : 'Perdíveis'} · ${P.length} · ${pts} pts</p>
      <h2 id="pd-h">${en ? 'One chance each' : 'Uma chance cada'}</h2>
      <p>${en ? 'These achievements depend on a condition during a boss fight that happens once. When the boss falls, the chance is gone. The strategy for each one is below, in game order.' : 'Estas conquistas dependem de uma condição numa luta de chefe que só acontece uma vez. Quando o chefe cai, a chance acaba. A estratégia de cada uma está abaixo, na ordem do jogo.'}</p>
    </header>
    <ol class="pd-regras">
      <li><b>${en ? 'Separate slot' : 'Slot separado'}</b>${en ? 'Before each of these bosses, save to a slot you will not overwrite until the fight is over. In Hardcore there is no save state.' : 'Antes de cada um destes chefes, salve num slot que você não vai sobrescrever até o fim da luta. No Hardcore não há save state.'}</li>
      <li><b>${en ? 'Broke it? Reset' : 'Quebrou? Recomece'}</b>${en ? 'If the condition breaks mid-fight, do not finish the boss: reset and load the save.' : 'Se a condição quebrar no meio da luta, não termine o chefe: reinicie e carregue o save.'}</li>
      <li><b>${en ? 'Last blow' : 'Golpe final'}</b>${en ? 'When the achievement asks for a specific killer, slow down near the end: the others heal or defend, only that character attacks.' : 'Quando a conquista pede um autor do golpe final, desacelere perto do fim: os outros curam ou defendem, só esse personagem ataca.'}</li>
    </ol>
    <div class="pd-trilha">${P.map((p, i) => { const a = porSlug(p.s), c = window.CONQ[p.s] || {}; if(!a) return '';
      return `<details class="pd-item"${i === 0 ? ' open' : ''}>
        <summary>
          <span class="pd-n">${String(i + 1).padStart(2, '0')}</span>
          ${achBadge(a, 56)}
          <span class="pd-tit"><b>${esc(a.name)}</b><small>${capLabel(a.chapter)} · ${esc(L(p.lug))}</small><em>${esc(en ? c.of : c.pt)}</em></span>
          <span class="pd-pts">${c.pts || ''} pts</span>
        </summary>
        <div class="pd-corpo">
          <p class="pd-janela">${esc(L(p.j))}</p>
          <div class="pd-col"><h4>${en ? 'Before the fight' : 'Antes da luta'}</h4>${lst(L(p.a))}</div>
          <div class="pd-col"><h4>${en ? 'In the fight' : 'Na luta'}</h4>${lst(L(p.l))}</div>
          <p class="pd-quebra"><b>${en ? 'What breaks it' : 'O que quebra'}</b>${esc(L(p.x))}</p>
          <p class="pd-links">${passo(p.passo)}<a href="#ach-${p.s}" data-ach="${esc(a.name)}">${en ? 'Achievement card ↓' : 'Cartão da conquista ↓'}</a></p>
        </div>
      </details>`; }).join('')}</div>
    <p class="pd-abre"><button type="button" class="btn sm" data-act="pdtodas">${en ? 'Open all' : 'Abrir todas'}</button></p>
    ${A.length ? `<div class="pd-atencao"><h4>${en ? 'Not missable, but mind the order' : 'Não são perdíveis, mas respeite a ordem'}</h4><ul>${A.map(x => { const a = porSlug(x.s); return a ? `<li>${achBadge(a, 36)}<span><a href="#ach-${x.s}" data-ach="${esc(a.name)}"><b>${esc(a.name)}</b></a> ${esc(L(x.t))} ${passo(x.passo)}</span></li>` : ''; }).join('')}</ul></div>` : ''}
  </section>`;
}
function muralConquistas(){
  const en = lang === 'en';
  return `<section class="ach-mural" aria-label="${en ? 'All 50 badges' : 'As 50 insígnias'}">
    ${Object.keys(ACH_CAT).map(k => { const as = D.achievements.filter(a => a.cat === k), pts = as.reduce((s2, a) => s2 + (cqDe(a).pts || 0), 0);
      return `<div class="am-grupo"><h3 class="am-h">${t('cat_' + k)} <small>${as.length} · ${pts} pts</small></h3><div class="am-grade">${as.map(a => `<a class="am-b${a.riskEditorial ? ' perdivel' : ''}" href="#ach-${achSlug(a.name)}" data-ach="${esc(a.name)}" title="${esc(a.name)}${cqDe(a).pts ? ' · ' + cqDe(a).pts + ' pts' : ''}">${achBadge(a, 64)}<span class="am-nome">${esc(a.name)}</span></a>`).join('')}</div></div>`; }).join('')}
    <p class="am-leg"><span class="am-perd"></span><a href="#ach-perdiveis" class="am-leg-a" data-act="pdir">${en ? 'Red dot: missable · strategies below' : 'Ponto vermelho: perdível · estratégias abaixo'}</a> · ${en ? 'Badges © their authors on RetroAchievements' : 'Insígnias © autores do set no RetroAchievements'}</p>
  </section>`;
}
function renderConquistas(){
  const en = lang === 'en';
  const lista = D.achievements.filter(a => (!fAch.cat || a.cat === fAch.cat) && (!fAch.cap || String(a.chapter) === fAch.cap) && (!fAch.risco || a.riskEditorial));
  const caps = [...new Set(lista.map(a => a.chapter))].sort((a, b) => (a ?? 99) - (b ?? 99));
  const nRisco = D.achievements.filter(a => a.riskEditorial).length;
  $('#conquistas').innerHTML = `<div class="in">${placa('conquistas', t('sec_conquistas'), 'SET #19337 · 50 · 375 PTS')}
   <p class="sec-lead">${en ? 'The 50 achievements of the RetroAchievements set, chapter by chapter: where each one is, which walkthrough steps lead to it and which ones can be missed. The guide does not connect to any profile and does not keep track of what you have unlocked.' : 'As 50 conquistas do set do RetroAchievements, capítulo a capítulo: onde fica cada uma, que passos do detonado levam até ela e quais podem ser perdidas. O guia não se liga a nenhum perfil e não acompanha o que você já desbloqueou.'}</p>
   ${muralConquistas()}
   ${perdiveisHTML()}
   <div class="dois" style="margin-top:28px">
    ${win('ouro', en ? 'How the set works' : 'Como o set funciona', `<ul class="small ach-regras">
      <li>${en ? 'Set #19337 by Julysse, released on 23 Nov 2026: 50 achievements, 375 points. Points and official descriptions are on the set page.' : 'Set #19337, de Julysse, lançado em 23/11/2026: 50 conquistas, 375 pontos. Pontos e descrições oficiais estão na página do set.'}</li>
      <li>${en ? 'In Hardcore mode, save states and rewind are off. Save with the game\'s own save, in rotating slots.' : 'No modo Hardcore, save state e rewind ficam desligados. Salve com o save do próprio jogo, em rodízio de slots.'}</li>
      <li>${en ? `The set page flags 16 achievements as missable. This guide marks ${nRisco} as "can be missed": the challenge ones, which depend on a condition you can break.` : `A página do set marca 16 conquistas como perdíveis. Este guia marca ${nRisco} como "pode ser perdida": as de desafio, que dependem de uma condição que dá para quebrar.`}</li>
     </ul><p class="btns"><a class="btn sm pri" href="${D.volume.ra.url}" target="_blank" rel="noopener">${en ? 'Set page on RetroAchievements ↗' : 'Página do set no RetroAchievements ↗'}</a></p>`)}
    ${win('', en ? 'Five kinds of achievement' : 'Cinco tipos de conquista', `<dl class="ach-tipos">${Object.entries(ACH_CAT).map(([k, v]) => `<dt>${t('cat_' + k)} <small>${D.achievements.filter(a => a.cat === k).length}</small></dt><dd>${esc(L(v))}</dd>`).join('')}</dl>`)}
   </div>
   <p class="nota">${t('achNota')}</p>
   <div class="filtros">
     <label class="campo">${t('categoria')}<select data-fach="cat"><option value="">${t('todos')}</option>${Object.keys(ACH_CAT).map(c => `<option value="${c}"${fAch.cat === c ? ' selected' : ''}>${t('cat_' + c)}</option>`).join('')}</select></label>
     <label class="campo">${t('capitulo')}<select data-fach="cap"><option value="">${t('todos')}</option>${D.chapters.map(c => `<option value="${c.n}"${fAch.cap === String(c.n) ? ' selected' : ''}>${capLabel(c.n)}</option>`).join('')}</select></label>
     <label style="display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer"><input type="checkbox" data-fach="risco" ${fAch.risco ? 'checked' : ''}> ${t('soRisco')}</label>
   </div>
   <p class="contagem">${lista.length} / 50</p>
   ${caps.map(n => `<h3 class="ach-cap">${n ? `${capLabel(n)} · ${esc(L(CAP(n).title))}` : esc(t('semCap'))}</h3><div class="ach-lista">${lista.filter(a => a.chapter === n).map(achCard).join('')}</div>`).join('') || `<p class="pend">${t('semResultados')}</p>`}
   ${win('', en ? 'Chest groups (exploration achievements)' : 'Grupos de baús (conquistas de exploração)', `<div class="scroll"><table><thead><tr><th>${en ? 'Group' : 'Grupo'}</th><th>${en ? 'Maps' : 'Mapas'}</th></tr></thead><tbody>${D.chestGroups.map(g => `<tr><td>${g['Grupo']}</td><td>${g['Mapas']}</td></tr>`).join('')}</tbody></table></div><p class="leg">${en ? 'Totals for the other groups are pending. The 20 chests of the first group are not split by dungeon.' : 'Os totais dos demais grupos estão pendentes. Os 20 baús do primeiro grupo não são distribuídos por dungeon.'}</p>`, 'id="ach-baus" style="margin-top:56px"')}
  </div>`;
}

/* ======================================================= sidequests */
function renderQuests(){
  let ultimoCap = 0;
  const itens = D.numeros.map(n => {
    let cab = '';
    if(n.ch !== ultimoCap){ ultimoCap = n.ch; cab = `<li class="grupo-cap">${capLabel(n.ch)} · ${esc(L(CAP(n.ch).title))}</li>`; }
    return cab + `<li><span class="trilha-n" aria-hidden="true">${SP('pergaminho', 1)}</span>
      <div><span class="onde">${esc(n.place)} · ${esc(n.who)}</span><p>${esc(L(n))}</p></div>
      <span class="chip ${n.kind === 'reward' ? 'c-campo' : n.kind === 'external' ? 'c-mag' : 'c-cyan'}">${t('kind_' + n.kind)}${n.reward ? ' +' + n.reward.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR') : ''}</span></li>`;
  }).join('');
  const total = D.numeros.reduce((s2, n) => s2 + (n.reward || 0), 0);
  $('#quests').innerHTML = `<div class="in">${placa('quests', t('sec_quests'))}
   <div class="dois" style="margin-top:44px">
    ${win('ouro', lang === 'en' ? 'Numeros family · HINTS A04' : 'Família Numeros · HINTS A04', `
      <p class="small">${lang === 'en' ? `A side quest that runs through the whole game: eleven members and more than eleven actions, ${total.toLocaleString('en-US')} meseta in rewards. Talking once is not the same as receiving the reward or the clue; Edgar and Damoah are requirements, not family members. Follow the order below and do not leave it for the end.` : `Sidequest que atravessa o jogo inteiro: onze integrantes, mais de onze ações e ${total.toLocaleString('pt-BR')} mesetas em recompensas. Falar uma vez não é o mesmo que receber a recompensa ou a pista; Edgar e Damoah são requisitos, não membros da família. Siga a ordem abaixo e não deixe para o final.`}</p>
      <ol class="trilha">${itens}</ol>`)}
    <div style="display:grid;gap:44px">
      ${win('', 'The Lady Traveler · ' + capLabel(9), `<ol class="trilha">${D.lady.map(n => `<li><span class="trilha-n" aria-hidden="true">${SP('pergaminho', 1)}</span><div><span class="onde">${esc(n.place)} · ${esc(n.who)}</span><p>${esc(L(n))}</p></div><span></span></li>`).join('')}</ol>`)}
    </div>
   </div></div>`;
}

/* ======================================================= laboratório */
let fAtl = {fam:'', est:'', src:'', proc:'', q:''};

function painelFichas(){
  $('#pn-fichas').innerHTML = `<div class="prose small">${LH(D.labCardsIntro)}</div>
   <div class="cards">${D.bgd.map(b => `<div class="win tabbed ${b.id === 'BGD-005' ? 'ouro' : b.id.startsWith('BGD-0') ? '' : 'violeta'}" id="lab-${b.id.replace('BGD-', '')}"><span class="tab">${b.id}</span>
     <button type="button" class="card-bgd" data-act="bgd" data-id="${b.id}" style="background:none;border:0;padding:0">
      <h3>${esc(L(b.title))}</h3>
      <p class="chips"><span class="chip c-hip">${t('hipotese')}</span>${b.observed ? `<span class="chip c-ok">${t('obsComp')}</span>` : ''}</p>
      <p class="meta"><b>${t('capitulosRel')}:</b> ${esc(b.chaptersText)} · <b>${t('camadas')}:</b> ${esc(b.layers)} · <b>${t('escala')}:</b> ${esc(b.scale)}</p>
      ${b.professor ? `<p class="boat">${lang === 'en' ? 'The Professor' : 'O Professor'}: ${esc(b.professor)}</p>` : ''}
      <span class="chip c-cyan" style="align-self:flex-start">${t('abrirFicha')} ▶</span>
     </button></div>`).join('')}</div>`;
}
function abrirBGD(id){
  const b = D.bgd.find(x => x.id === id); if(!b) return;
  const m = $('#modal');
  m.innerHTML = `<div class="modal-corpo"><button type="button" class="fechar" data-fechar aria-label="${t('fechar')}">✕</button>
    <p class="chips"><span class="chip c-hip">${b.id}</span><span class="chip c-hip">${t('hipotese')}</span>${b.observed ? `<span class="chip c-ok">${t('obsComp')}</span>` : ''}</p>
    <h2>${esc(L(b.title))}</h2><p class="small muted"><b>${t('capitulosRel')}:</b> ${esc(b.chaptersText)} · <b>${t('camadas')}:</b> ${esc(b.layers)} · <b>${t('escala')}:</b> ${esc(b.scale)}</p>
    <div class="prose">${LH(b.body)}</div>
    <div class="chips" style="margin-top:14px">${b.chapters.map(n => `<a class="chip c-cyan" href="#cap${String(n).padStart(2, '0')}" data-act="ircap" data-ch="${n}" data-fechar>${capLabel(n)} · ${esc(L(CAP(n).title))}</a>`).join('')}</div></div>`;
  m.querySelectorAll('[data-fechar]').forEach(x => x.addEventListener('click', () => m.close()));
  abrirDialog(m);
}
function painelAtlas(){
  const A = D.atlas;
  const lista = A.matrix.filter(u => (!fAtl.fam || u.family === fAtl.fam) && (!fAtl.est || u.stateCodes.includes(fAtl.est)) && (!fAtl.src || u.sources.includes(fAtl.src)) && (!fAtl.proc || u.tags.includes(fAtl.proc)) && (!fAtl.q || (u.id + ' ' + u.name + ' ' + u.A + ' ' + u.R + ' ' + u.C + ' ' + u.F).toLowerCase().includes(fAtl.q.toLowerCase())));
  const fontes = [...new Set(A.matrix.flatMap(u => u.sources))].sort();
  $('#pn-atlas').innerHTML = `<div class="prose small">${LH(A.reading)}</div>
   <p class="nota">${esc(L(A.coverage))}</p>
   <div class="filtros">
     <label class="campo">${t('familia')}<select data-fatl="fam"><option value="">${t('todos')}</option>${Object.entries(A.families).map(([k, v]) => `<option value="${k}"${fAtl.fam === k ? ' selected' : ''}>${k} · ${esc(L(v))}</option>`).join('')}</select></label>
     <label class="campo">${t('estado')}<select data-fatl="est"><option value="">${t('todos')}</option>${['D','F','P','U'].map(k => `<option value="${k}"${fAtl.est === k ? ' selected' : ''}>${k} · ${t('st_' + k)}</option>`).join('')}</select></label>
     <label class="campo">${t('fonte')}<select data-fatl="src"><option value="">${t('todos')}</option>${fontes.map(k => `<option value="${k}"${fAtl.src === k ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
     <label class="campo">${t('processo')}<select data-fatl="proc"><option value="">${t('todos')}</option>${A.processes.map(p => `<option value="${p.id}"${fAtl.proc === p.id ? ' selected' : ''}>${esc(L(p))}</option>`).join('')}</select></label>
     <label class="campo" style="flex:1 1 220px">${t('busca')}<input type="search" data-fatl="q" value="${esc(fAtl.q)}" placeholder="XP, Consult, cristal…"></label>
   </div>
   <p class="contagem">${lista.length} / 113 ${t('resultados')} · <span class="small">${t('procNota')}</span></p>
   ${lang === 'en' ? `<p class="small"><span class="badge-en">${t('enPend')}</span></p>` : ''}
   <div class="unid-lista">${lista.map(u => `<details class="unid" id="un-${u.id}"><summary><span class="uid">${u.id}</span><span class="unome">${esc(u.name)}</span><span class="chips">${u.stateCodes.map(c => `<span class="chip ${c === 'F' ? 'c-ok' : c === 'P' ? 'c-plan' : c === 'U' ? 'c-mag' : 'c-cyan'}" title="${t('st_' + c)}">${c}</span>`).join('')}</span></summary>
     <dl><dt>A</dt><dd>${esc(u.A)}</dd><dt>R</dt><dd>${esc(u.R)}</dd><dt>C</dt><dd>${esc(u.C)}</dd><dt>F/H</dt><dd>${esc(u.F)}</dd></dl>
     <p class="leg" style="margin:4px 0 0">${t('estado')}/${t('fonte')}: ${esc(u.state)} · ${esc(L(A.families[u.family]))}${u.tags.length ? ' · ' + u.tags.map(x => esc(L(A.processes.find(p => p.id === x)))).join(', ') : ''}</p></details>`).join('')}</div>`;
}
function painelMenus(){
  $('#pn-menus').innerHTML = `<p class="sec-lead" style="margin-top:0">${lang === 'en' ? 'In the menus, pressing a button changes numbers: attack after equipping a weapon, HP after using an item. Those numbers matter later, in battle, where they turn into more damage or more room to take hits. Each chain links a calm choice in the menu to its consequences in battle.' : 'Nos menus, apertar um botão muda números: o ataque depois de equipar uma arma, o HP depois de usar um item. Esses números pesam depois, em combate, onde viram dano maior ou mais margem para receber golpes. Cada cadeia liga uma escolha calma no menu às consequências na batalha.'}</p>
   <div class="cadeia" style="margin-top:46px">
    ${win('elo', '1 · ' + (lang === 'en' ? 'Equipment' : 'Equipamento'), `<div class="slot"><b>${lang === 'en' ? 'CAPTURE PENDING' : 'CAPTURA PENDENTE'}</b><span>${lang === 'en' ? 'Equip screen, attack before and after' : 'Tela de equipamento, ataque antes e depois'}</span></div><dl class="arc mini"><dt>A</dt><dd>${lang === 'en' ? 'Compatible weapon in the inventory; current attack shown.' : 'Arma compatível no inventário; ataque atual visível.'}</dd><dt>R</dt><dd>${lang === 'en' ? 'Equip.' : 'Equipar.'}</dd><dt>C</dt><dd>${lang === 'en' ? 'Attack changes; available actions may change.' : 'Ataque muda; ações possíveis podem mudar.'}</dd></dl><p class="ids"><a class="chip c-hip" href="#un-D07">D07</a><a class="chip c-hip" href="#un-A04">A04</a></p>`)}
    ${win('elo', '2 · Status', `<div class="slot tem" data-hsbox="st"><img src="assets/img/capturas/status-alisa-jp.jpg" width="640" height="480" alt="${lang === 'en' ? 'Japanese status screen: Alisa\'s attributes on the left, equipment and Collabo in the centre, spells at the bottom and portrait on the right' : 'Tela de status em japonês: atributos de Alisa à esquerda, equipamento e Collabo no centro, magias embaixo e retrato à direita'}">
       ${[['atr',3,2,38,62],['equ',30,3,30,38],['exp',25,44,16,20],['col',43,43,30,24],['mag',5,69,64,30],['trc',77,14,22,85]].map(([k, l, tp, w, h], i) => `<button type="button" class="hs" data-hs="${k}" style="left:${l}%;top:${tp}%;width:${w}%;height:${h}%" aria-label="${k}"><span>${i + 1}</span></button>`).join('')}</div>
       <p class="hs-info" id="hs-st" aria-live="polite">${lang === 'en' ? 'Tap the numbers to read each part of the status screen.' : 'Toque nos números para ler cada parte da tela de status.'}</p>
       <p class="aviso">${lang === 'en' ? 'Third-party capture: Japanese version, emulator overlay (ZeroGS) and atypical values (EXP 3,000,000 at level 1). It shows the menu layout only; not a capture of the version used in the guide.' : 'Captura de terceiros: versão japonesa, com overlay de emulador (ZeroGS) e valores atípicos (EXP 3.000.000 no nível 1). Ilustra só o layout do menu; não é captura da versão usada no guia.'}</p><p class="ids"><a class="chip c-hip" href="#un-A03">A03</a><a class="chip c-hip" href="#un-D02">D02</a><a class="chip c-hip" href="#un-D07">D07</a></p>`)}
    ${win('elo', '3 · ' + (lang === 'en' ? 'Battle' : 'Batalha'), `<div class="slot tem w169" data-hsbox="bat"><img src="assets/img/capturas/batalha-motavia.jpg" width="320" height="180" alt="${lang === 'en' ? 'Battle in the Motavian desert: command bar at the top, enemies in the middle, party HP and MP panels at the bottom' : 'Batalha no deserto de Motavia: barra de comandos no alto, inimigos no centro, painéis de HP e MP do grupo embaixo'}">
       ${[['cmd',24,2,56,16],['ini',12,20,78,46],['grp',1,69,98,30]].map(([k, l, tp, w, h], i) => `<button type="button" class="hs" data-hs="${k}" style="left:${l}%;top:${tp}%;width:${w}%;height:${h}%" aria-label="${k}"><span>${i + 1}</span></button>`).join('')}</div>
       <p class="hs-info" id="hs-bat" aria-live="polite">${lang === 'en' ? 'Tap the numbers to see what each part of the screen does.' : 'Toque nos números para ver o que cada parte da tela faz.'}</p><p class="ids"><a class="chip c-hip" href="#un-C02">C02</a><a class="chip c-hip" href="#un-C05">C05</a><a class="chip c-hip" href="#un-C12">C12</a></p>`)}
    ${win('elo', '4 · ' + (lang === 'en' ? 'Outcome' : 'Resultado'), `<div class="slot"><b>${lang === 'en' ? 'CAPTURE PENDING' : 'CAPTURA PENDENTE'}</b><span>${lang === 'en' ? 'Victory screen with XP and meseta' : 'Tela de vitória com XP e mesetas'}</span></div><dl class="arc mini"><dt>C</dt><dd>${lang === 'en' ? 'XP, meseta and an occasional item; fewer turns per enemy.' : 'XP, mesetas e eventual item; menos turnos por inimigo.'}</dd><dt>H</dt><dd>${lang === 'en' ? 'Equipping may be maintained by what happens in battle, not by the number in the menu.' : 'Equipar pode ser mantido pelo que acontece na batalha, não pelo número no menu.'}</dd></dl><p class="ids"><a class="chip c-hip" href="#un-C17">C17</a><a class="chip c-hip" href="#un-C18">C18</a><a class="chip c-hip" href="#un-D01">D01</a></p>`)}
   </div>
   ${win('', lang === 'en' ? 'A documented number' : 'Um número documentado', `<div class="dois" style="align-items:center"><div class="dano" role="img" aria-label="Iron Claw 46 + 44 = 90; Ivory Fang 66"><div class="dano-row"><span>Iron Claw</span><span class="barra"><i style="width:100%"></i></span><span class="v">90</span></div><div class="dano-row"><span>Ivory Fang</span><span class="barra"><i style="width:73.3%"></i></span><span class="v">66</span></div></div>
     <p style="margin:0">${lang === 'en' ? 'From the v3.02 translation HINTS: Myau at level 45 against a Dezorian. The Iron Claw has lower attack but strikes twice (46 + 44 = 90); the Ivory Fang deals 66. The guide\'s rule, "claws beat fangs", describes a contingency players can also learn by direct contact, watching the numbers on screen. Atlas unit C12.' : 'No HINTS da tradução v3.02: Miau no nível 45 contra um Dezorian. A Iron Claw tem ataque menor, mas golpeia duas vezes (46 + 44 = 90); a Ivory Fang causa 66. A regra do guia, "garras vencem presas", descreve uma contingência que o jogador também pode aprender por contato direto, olhando os números na tela. Unidade C12 do Atlas.'}</p></div>`, 'style="margin-top:56px"')}`;
}
const HS = {
  atr:['Atributos de アリサ (Alisa): LV, HP, MP e, abaixo, 攻撃力 (ataque), 守備力 (defesa), 魔力 (poder mágico), 魔防御 (defesa mágica), 命中率 (precisão) e 敏捷力 (agilidade). São os números que mudam ao equipar ou subir de nível (D02, D07).',"Alisa's attributes: LV, HP, MP, then attack, defence, magic power, magic defence, accuracy and agility. These are the numbers that change when equipping or levelling up (D02, D07)."],
  equ:['装備 (equipamento): a arma equipada aparece no alto, aqui ショートソード (Short Sword). Trocar a arma neste menu altera o 攻撃力 à esquerda (D07).','Equipment: the equipped weapon is shown at the top, here a Short Sword. Changing it in this menu changes the attack value on the left (D07).'],
  exp:['EXP acumulado e NEXT, o quanto falta para o próximo nível: uma escala visível do progresso (D01, D02). Os valores desta captura são atípicos.','Accumulated EXP and NEXT, the amount left to the next level: a visible progress scale (D01, D02). The values in this capture are atypical.'],
  col:['コラボ (Collabo): combinações de cristal e arma que abrem ações conjuntas em batalha (família E do Atlas).','Collabo: crystal and weapon combinations that unlock joint actions in battle (Atlas family E).'],
  mag:['マジック (magias aprendidas): a lista cresce com o nível e com eventos. Cada magia é um novo comando possível (D03, C07, C08).','Magic: the list of learned spells grows with level and events. Each spell is a new possible command (D03, C07, C08).'],
  trc:['Retrato e L1/R1 キャラきりかえ: L1 e R1 trocam o personagem exibido (A05).','Portrait and L1/R1: the L1 and R1 buttons switch the character shown (A05).'],
  cmd:['Barra de comandos: as ações disponíveis neste turno. É o antecedente imediato da escolha (C02).','Command bar: the actions available this turn, the immediate antecedent of the choice (C02).'],
  ini:['Inimigos: tipo e quantidade. Candidatos a estímulos discriminativos para escolher arma, magia ou Collabo (C05, C14). Hipótese, ainda sem dados.','Enemies: type and number. Candidate discriminative stimuli for choosing weapon, spell or Collabo (C05, C14). Hypothesis, no data yet.'],
  grp:['HP e MP de cada personagem: os números que itens e equipamentos alteram fora da batalha, agora gastos golpe a golpe (C08, C09, D07).','HP and MP per character: the numbers items and equipment change outside battle, now spent blow by blow (C08, C09, D07).']
};
const LOOP = [
  {id:'explorar', pt:'Explorar', en:'Explore', sub:{pt:'novos ambientes',en:'new areas'}, fam:'B', d:{pt:'Deslocar-se pelo campo e pelas dungeons expõe o jogador a pistas, baús e encontros (família B).',en:'Moving through the field and dungeons exposes the player to clues, chests and encounters (family B).'}},
  {id:'combater', pt:'Combater', en:'Fight', sub:{pt:'vitórias e derrotas',en:'wins and losses'}, fam:'C', d:{pt:'Encontros abrem um menu de turno: atacar, magia, item, fugir ou Auto (família C).',en:'Encounters open a turn menu: attack, magic, item, run or Auto (family C).'}},
  {id:'acumular', pt:'Acumular', en:'Accumulate', sub:{pt:'XP, mesetas, itens',en:'XP, meseta, items'}, fam:'D', d:{pt:'Vitórias produzem XP e mesetas; baús e drops produzem itens. Candidatos a reforçadores condicionados, não diagnósticos (família D).',en:'Victories yield XP and meseta; chests and drops yield items. Candidate conditioned reinforcers, not diagnoses (family D).'}},
  {id:'fortalecer', pt:'Fortalecer', en:'Strengthen', sub:{pt:'níveis e equipamentos',en:'levels and gear'}, fam:'D', d:{pt:'Level up e compras mudam atributos e comandos disponíveis; o avatar muda, o que não prova que o repertório do jogador mudou (D02, D05, D07).',en:"Levelling up and purchases change attributes and available commands; the avatar changes, which does not prove the player's repertoire changed (D02, D05, D07)."}},
  {id:'preparar', pt:'Preparar', en:'Prepare', sub:{pt:'cura e estratégias',en:'healing and strategy'}, fam:'E', d:{pt:'Cura, cristais, Collabos e save organizam o próximo trecho; salvar antes do risco é esquiva candidata (C08, C09, E, D18).',en:'Healing, crystals, Collabos and saving organise the next stretch; saving before a risk is a candidate avoidance response (C08, C09, E, D18).'}},
  {id:'avancar', pt:'Avançar', en:'Advance', sub:{pt:'história e acesso',en:'story and access'}, fam:'F', d:{pt:'Itens-chave, diálogos e Consult abrem novas áreas e reiniciam o ciclo em outras condições (família F).',en:'Key items, dialogue and Consult open new areas and restart the loop under new conditions (family F).'}}
];
function loopSVG(anima){
  const en = lang === 'en';
  const pos = [[500,70],[830,250],[830,470],[500,640],[170,470],[170,250]];
  const no = (n, i) => { const [x, y] = pos[i]; return `<g class="no" tabindex="0" role="button" data-loop="${n.id}" aria-label="${esc(n[lang])}"><rect x="${x-140}" y="${y-48}" width="280" height="96" fill="#0A2A54" stroke="#4FD8F0" stroke-width="4"/><rect x="${x-140}" y="${y-48}" width="280" height="6" fill="#BFF6FF"/><text x="${x}" y="${y-2}" text-anchor="middle" fill="#FFF0A8" style="font:700 30px Pixelify,sans-serif">${esc(n[lang].toUpperCase())}</text><text x="${x}" y="${y+30}" text-anchor="middle" fill="#B4C8D3" style="font:400 20px DotGothic,sans-serif">${esc(L(n.sub))}</text></g>`; };
  const setas = pos.map((p, i) => { const q = pos[(i + 1) % 6]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; return `<path d="M${p[0]} ${p[1]} L${q[0]} ${q[1]}" stroke="#1F8FAA" stroke-width="6" stroke-dasharray="12 8"/><rect x="${mx-9}" y="${my-9}" width="18" height="18" fill="#F3C94A" transform="rotate(45 ${mx} ${my})"/>`; }).join('');
  const trilha = 'M' + pos.map(p => p.join(' ')).join(' L') + ' Z';
  const viajante = anima ? `<g class="loop-viajante" aria-hidden="true"><circle r="14" fill="#FFF0A8"/><circle r="26" fill="none" stroke="#F3C94A" stroke-width="3" opacity=".6"/><animateMotion dur="12s" repeatCount="indefinite" path="${trilha}"/></g>` : '';
  return `<svg viewBox="0 0 1000 720" role="group" aria-label="${en ? 'JRPG progression loop' : 'Ciclo de progressão do JRPG'}">${setas}${viajante}<rect x="370" y="300" width="260" height="120" fill="#02060C" stroke="#F3C94A" stroke-width="4"/><text x="500" y="352" text-anchor="middle" fill="#FFF0A8" style="font:700 30px Pixelify,sans-serif">${en ? 'PROGRESSION' : 'PROGRESSÃO'}</text><text x="500" y="390" text-anchor="middle" fill="#B4C8D3" style="font:400 20px DotGothic,sans-serif">${en ? 'cumulative consequences' : 'consequências cumulativas'}</text>${LOOP.map(no).join('')}</svg>`;
}
function loopDica(){ return lang === 'en' ? 'Click a stage to see what happens there and open the matching Atlas units. Dashed arrows are documented transitions; the functions are hypotheses.' : 'Clique numa etapa para ver o que acontece ali e abrir as unidades correspondentes do Atlas. As setas tracejadas são transições documentadas; as funções são hipóteses.'; }
/* camadas: ly = quais ligadas; com todas=true vira figura estática, sem caixas de marcar */
function camadasHTML(ly, semId){
  const en = lang === 'en', id = k => semId ? '' : ` id="ly-${k}"`;
  return `<div class="ly ly-guia ${ly.guia ? '' : 'off'}"${id('guia')}><span class="lt">${en ? 'GUIDE · RULES AND INFORMATION' : 'GUIA · REGRAS E INFORMAÇÃO'}</span><div class="ly ly-hc ${ly.hc ? '' : 'off'}"${id('hc')}><span class="lt">${en ? 'HARDCORE · RESTRICTIONS' : 'HARDCORE · RESTRIÇÕES'}</span><div class="ly ly-ra ${ly.ra ? '' : 'off'}"${id('ra')}><span class="lt">RA · ACHIEVEMENTS</span><div class="ly ly-jogo"><strong class="ouro-txt">PSG1</strong><span style="font-family:var(--f-pix)">${en ? 'Internal game contingencies' : 'Contingências internas do jogo'}</span><div class="fluxo"><span>${en ? 'Stimuli' : 'Estímulos'}</span><i>→</i><span>${en ? 'Responses' : 'Respostas'}</span><i>→</i><span>${en ? 'Outcomes' : 'Resultados'}</span></div><span class="small muted">${en ? 'Digital operant environment' : 'Ambiente operante digital'}</span></div></div></div></div>`;
}
function robotcopLista(ly){
  const en = lang === 'en';
  return `<ul class="exemplo small"><li>${en ? 'Game: lets you avoid or face the fight.' : 'Jogo: permite evitar ou enfrentar o combate.'}</li><li data-ex="ra" class="${ly.ra ? '' : 'off'}">${en ? 'RA: adds an achievement for winning before Luveno is rescued.' : 'RA: acrescenta uma conquista pela vitória antes do resgate de Luveno.'}</li><li data-ex="hc" class="${ly.hc ? '' : 'off'}">${en ? 'Hardcore: removes external error-recovery tools (save states, rewind).' : 'Hardcore: retira os recursos externos de recuperação de erro (save state, rewind).'}</li><li data-ex="guia" class="${ly.guia ? '' : 'off'}">${en ? 'Guide: warns in advance about the risk of missing the achievement and helps you prepare.' : 'Guia: informa antes o risco de perder a conquista e orienta a preparação.'}</li></ul>`;
}
function robotcopFig(){
  const en = lang === 'en';
  return `<figure style="margin:16px 0 0"><button type="button" class="zoom" data-fig="assets/figs/cientificas/13_robotcop.svg" data-cap="${en ? 'Figure 13: Robotcop as a case of overlapping contingencies. Conceptual diagram.' : 'Figura 13: Robotcop como caso de contingências sobrepostas. Diagrama conceitual.'}" style="background:#fff;padding:6px;border:3px solid #02060C;outline:2px solid var(--cyan-d)"><img src="assets/figs/cientificas/13_robotcop.svg" alt="${en ? 'Robotcop decision diagram: avoid the fight or fight, with game and RA consequences' : 'Diagrama da decisão do Robotcop: evitar ou lutar, com consequências do jogo e do RA'}" loading="lazy"></button></figure>`;
}
function painelCamadas(){
  const en = lang === 'en';
  $('#pn-camadas').innerHTML = `<div class="dois">
   ${win('', en ? 'The JRPG loop (interactive)' : 'O ciclo do JRPG (interativo)', `<div class="loop-box"><div class="loop">${loopSVG(false)}</div>
     <p class="hs-info loop-info" id="loop-info">${loopDica()}</p></div>
     <p class="leg">${en ? 'Conceptual diagram based on figure 04, not data.' : 'Diagrama conceitual baseado na figura 04, não é dado.'}</p>`)}
   ${win('', en ? 'Overlapping contingencies' : 'Contingências sobrepostas', `<p class="small" style="margin:0">${en ? 'Turn layers on and off. The game always stays.' : 'Ligue e desligue as camadas. O jogo permanece sempre.'}</p>
     <div class="lchk"><label><input type="checkbox" data-ly="ra" ${UIS.ly.ra ? 'checked' : ''}> RetroAchievements</label><label><input type="checkbox" data-ly="hc" ${UIS.ly.hc ? 'checked' : ''}> Hardcore</label><label><input type="checkbox" data-ly="guia" ${UIS.ly.guia ? 'checked' : ''}> ${en ? 'CRIACOM walkthrough' : 'Detonado CRIACOM'}</label></div>
     ${camadasHTML(UIS.ly)}
     <h4 style="font:400 15px var(--f-pix);color:var(--gold-hi);margin:16px 0 6px">${en ? 'Example: facing Robotcop' : 'Exemplo: enfrentar o Robotcop'}</h4>
     ${robotcopLista(UIS.ly)}
     ${robotcopFig()}`)}
  </div>`;
}
const FIGS = [
  ['01_ambiente_operante','O ambiente operante digital','The digital operant environment'],['02_metodo_engenharia_reversa','Método de engenharia reversa','Reverse-engineering method'],['03_reforcamento_punicao','Reforçamento e punição: operações candidatas','Reinforcement and punishment: candidate operations'],
  ['04_loop_jrpg','O ciclo do JRPG','The JRPG loop'],['05_mapa_tecnico_integrado','Mapa técnico integrado dos sistemas','Integrated technical map of the systems'],['06_economia_mesetas','Economia de mesetas','Meseta economy'],['07_turno_e_collabos','Turno e Collabos','Turns and Collabos'],
  ['08_cadeias_narrativas','Cadeias narrativas','Narrative chains'],['09_escalas_temporais','Escalas temporais aninhadas','Nested time scales'],['10_grind_auto','Grind com Auto (GRIND-001)','Grinding with Auto (GRIND-001)'],['11_molecular_molar','Do molecular ao molar','From molecular to molar'],
  ['12_contingencias_sobrepostas','Contingências sobrepostas','Overlapping contingencies'],['13_robotcop','O caso Robotcop','The Robotcop case'],['14_sequencia_sessao','Sequência possível de uma sessão (modelo didático)','A possible session sequence (teaching model)']
];
function painelFiguras(){
  const cart = ['fig01_bgd_scheme','fig02_r_plus','fig03_r_minus','fig04_p_plus','fig05_p_minus','fig06_jrpg_loop','fig07_robotcop','fig08_scales','fig09_contingencias_sobrepostas'];
  $('#pn-figuras').innerHTML = `<p class="nota">${lang === 'en' ? 'Conceptual diagrams shared with the scientific project. They organise ideas; none of them is experimental data. Most labels are in Portuguese.' : 'Diagramas conceituais compartilhados com o projeto científico. Organizam ideias; nenhum deles é dado experimental.'}</p>
   <div class="figs">${FIGS.map(([f, pt, en], i) => `<figure><button type="button" class="zoom" data-fig="assets/figs/cientificas/${f}.svg" data-cap="${esc((lang === 'en' ? 'Figure ' : 'Figura ') + (i + 1) + ': ' + (lang === 'en' ? en : pt))}"><img src="assets/figs/cientificas/${f}.svg" alt="${esc(lang === 'en' ? en : pt)}" loading="lazy"></button><figcaption class="leg"><b style="color:var(--gold-hi)">${String(i + 1).padStart(2, '0')}</b> · ${esc(lang === 'en' ? en : pt)}</figcaption></figure>`).join('')}</div>
   <h3 class="ouro-txt" style="font:700 22px var(--f-dsp);margin-top:44px">${lang === 'en' ? 'Primer figures' : 'Figuras da cartilha'}</h3>
   <div class="figs">${cart.map(f => `<figure><button type="button" class="zoom" data-fig="assets/figs/cartilha/${f}.svg" data-cap="${f}"><img src="assets/figs/cartilha/${f}.svg" alt="${f}" loading="lazy"></button><figcaption class="leg">${f.replace(/_/g, ' ')}</figcaption></figure>`).join('')}</div>`;
}
function painelHip(){
  $('#pn-hip').innerHTML = `<p class="nota">${lang === 'en' ? 'Hypotheses to investigate, derived from the base article. None of them is a result. H1 and H3 already have concrete field episodes (Robotcop, chests; Atlas, Consult).' : 'Hipóteses a investigar, derivadas do artigo-base. Nenhuma é resultado. H1 e H3 já têm episódios concretos de campo (Robotcop e baús; Atlas e Consult).'}</p>${lang === 'en' ? `<p class="small"><span class="badge-en">${t('enPend')}</span></p>` : ''}
   <div class="scroll"><table><thead><tr><th>ID</th><th>${lang === 'en' ? 'Predicted relation' : 'Relação a investigar'}</th><th>${lang === 'en' ? 'What would weaken it / evidence needed' : 'O que a enfraqueceria / evidência necessária'}</th></tr></thead><tbody>${D.hypotheses.map(h => `<tr><td><b class="pts">${h.id}</b></td><td>${esc(h.rel)}</td><td>${esc(h.weak)}</td></tr>`).join('')}</tbody></table></div>`;
}
function tabelaH(rows){ if(!rows || !rows.length) return ''; const ks = Object.keys(rows[0]); return `<div class="scroll"><table><thead><tr>${ks.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${ks.map(k => `<td>${r[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
function painelMetodo(){
  const A = D.atlas;
  $('#pn-metodo').innerHTML = `${lang === 'en' ? `<p class="small"><span class="badge-en">${t('enPend')}</span></p>` : ''}
   <div class="dois"><div class="prose">${A.thesis}</div><div class="prose">${A.scales2}${A.formal}</div></div>
   ${win('', lang === 'en' ? 'Explicit functional criteria' : 'Critérios funcionais explícitos', tabelaH(A.criteria), 'style="margin-top:56px"')}
   ${win('', 'Mechanics–Dynamics–Aesthetics', tabelaH(A.mda), 'style="margin-top:56px"')}
   <details class="win" style="margin-top:20px"><summary>${lang === 'en' ? 'Cross-cutting audit of aversive control' : 'Auditoria transversal de controle aversivo'}</summary><div class="prose small">${A.aversive}</div></details>
   ${win('', lang === 'en' ? 'Consequence schedules: what can and cannot be claimed' : 'Esquemas de consequências: o que se pode e não se pode afirmar', tabelaH(A.schedules) + `<div class="prose small">${A.schedulesNote}</div>`, 'style="margin-top:56px"')}
   ${win('', lang === 'en' ? 'Nested scales' : 'Escalas aninhadas', tabelaH(A.scales), 'style="margin-top:56px"')}
   ${win('violeta', lang === 'en' ? 'A possible session (teaching model, not an observed reconstruction)' : 'Uma sessão possível (modelo didático, não reconstituição observada)', tabelaH(A.session) + `<p class="small"><b>${lang === 'en' ? 'Molarity' : 'Molaridade'}:</b> ${A.molar}</p>`, 'style="margin-top:56px"')}
   <h3 class="ouro-txt" style="font:700 22px var(--f-dsp);margin-top:44px">${lang === 'en' ? 'Case studies' : 'Estudos de caso'}</h3>
   <div style="display:grid;gap:8px;margin-top:12px">${A.cases.map(c => `<details class="unid"><summary style="display:block"><b>${esc(c.id)}</b> · ${esc(c.title)}</summary><div class="prose small">${c.html}</div></details>`).join('')}</div>
   <details class="win" style="margin-top:20px"><summary>${lang === 'en' ? 'Observation protocol' : 'Protocolo de observação'}</summary><div class="prose small">${A.protocol}${A.future}</div></details>
   ${win('', lang === 'en' ? 'Sources for this extension' : 'Fontes desta extensão', `<ul class="small">${A.sources.map(s => `<li><b class="pts">${s.id}</b> — ${s.text}</li>`).join('')}</ul>`, 'style="margin-top:56px"')}`;
}

/* ======================================================= diário */
let fDiario = '';

/* ======================================================= retratos animados (aba Personagens) */
const RV_PLANETA = {alis:{pt:'Camineet · Palma',en:'Camineet · Palma'}, miau:{pt:'Paseo · Motavia',en:'Paseo · Motavia'}, odin:{pt:'Caverna da Medusa · Palma',en:"Medusa's Cave · Palma"}, noah:{pt:'Mahal · Motavia',en:'Mahal · Motavia'}};
function retratoVivo(ch){
  const b = `assets/img/personagens/anim/${ch.id}`, en = lang === 'en';
  return `<figure class="rv rv-${ch.id}" data-rv>
    <div class="rv-palco">
      <span class="rv-fundo" aria-hidden="true"></span>
      <span class="rv-aneis" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="rv-pontos" aria-hidden="true"></span>
      <picture class="rv-fig"><img src="${b}.webp" alt="${esc(en ? `Animated portrait of ${ch.name}` : `Retrato animado de ${ch.name}`)}" width="360" height="360" loading="lazy" decoding="async"></picture>
      <span class="rv-linhas" aria-hidden="true"></span>
      <span class="rv-brilho" aria-hidden="true"></span>
      <figcaption class="rv-placa"><small>${esc(L(RV_PLANETA[ch.id] || {pt:'Algol',en:'Algol'}))}</small></figcaption>
    </div>
  </figure>`;
}
function rvIniciar(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover)').matches) return;
  $$('[data-rv]').forEach(el => {
    let raf = 0;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { el.style.setProperty('--rx', x.toFixed(3)); el.style.setProperty('--ry', y.toFixed(3)); el.classList.add('ativo'); });
    });
    el.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); el.style.setProperty('--rx', 0); el.style.setProperty('--ry', 0); el.classList.remove('ativo'); });
  });
}

/* ======================================================= personagens */
function renderPersonagens(){
  $('#personagens').innerHTML = `<div class="in">${placa('personagens', t('sec_personagens'))}
   <div class="chars">${D.characters.map(ch => `<article class="win tabbed char" id="char-${ch.id}"><span class="tab">${esc(ch.name)} · ${capLabel(ch.ch)}</span>
     ${retratoVivo(ch)}
     <h3 class="ouro-txt">${esc(ch.name)}</h3>${ch.fotos && ch.fotos.length ? `<div class="char-fotos">${ch.fotos.map(id => { const m = mediaById(id); return m ? `<button type="button" class="zoom" data-media="${m.id}" aria-label="${esc(L(m.caption))}"><img src="${m.src}" alt="${esc(L(m.caption))}" loading="lazy"></button>` : ''; }).join('')}</div>` : ''}<p class="alias">${t('aliases')}: ${ch.aliases.filter(a => a !== ch.name).map(esc).join(' · ')} · v3.02: ${esc(ch.patchName)}</p>
     <p style="margin:0 0 6px">${esc(L(ch.bio))}</p>
     <dl><dt>${t('recrutamento')}</dt><dd>${esc(L(ch.recruit))}</dd><dt>${t('papel')}</dt><dd>${esc(L(ch.role))}</dd><dt>${t('armas')}</dt><dd>${esc(L(ch.weapons))}</dd><dt>${t('magias')}</dt><dd>${esc(L(ch.spells))}</dd>
     <dt>${t('raChar')}</dt><dd class="chips">${ch.ra.map(a => `<span class="chip">${esc(a)}</span>`).join('')}${ch.raSpoiler.map(a => `<span class="chip c-mag">${esc(a)}</span>`).join('')}</dd>
     <dt class="so-lab">${t('fichasLab')}</dt><dd class="chips so-lab">${ch.bgd.map(b => `<a class="chip c-hip" href="#lab-${b.replace('BGD-', '')}" data-bgd="${b}">${b}</a>`).join('')}</dd></dl></article>`).join('')}</div>
   ${batalhaBox()}
   <p class="leg" style="margin-top:14px">${lang === 'en' ? 'Animated portraits from the game (© SEGA), supplied by the author; the green backdrop was cut out for the site. Below them, in-game captures. Spell list from PS Cave (old names), to be checked on v3.02. Sources: CHAR01–04, PATCH-HINT.' : 'Retratos animados do jogo (© SEGA), enviados pelo autor; o fundo verde foi recortado para o site. Abaixo deles, capturas do jogo. Lista de magias do PS Cave (nomes antigos), a conferir na v3.02. Fontes: CHAR01–04, PATCH-HINT.'}</p>
   ${win('violeta', t('lupa'), `<p style="margin:0">${esc(L(D.charactersLens))}</p>`, 'style="margin-top:56px"')}
   <a class="npc-ponte" href="#npcs">${SP('pessoa', 3)}<span><b>${esc(t('sec_npcs'))}</b><small>${lang === 'en' ? `${D.npcs.length} NPCs named in the guide, with photos, place and role in the adventure` : `${D.npcs.length} NPCs citados no guia, com foto, lugar e função na aventura`}</small></span><i aria-hidden="true">▶</i></a>
  </div>`;
  rvIniciar();
  btlIniciar();
}

/* ======================================================= destaques de batalha */
const BTL_FILTROS = {
  original: '',
  neon: 'saturate(1.6) hue-rotate(-12deg) contrast(1.12) brightness(1.05) drop-shadow(0 0 10px rgba(110,255,150,.85))',
  cristal: 'saturate(.55) brightness(1.12) contrast(1.25) drop-shadow(0 0 8px rgba(160,220,255,.9))',
  sepia: 'sepia(.85) saturate(1.3) contrast(1.12) drop-shadow(0 0 6px rgba(255,190,90,.55))'
};
function batalhaBox(){
  const en = lang === 'en', m = mediaById('PER-ALIS-LASER');
  if(!m) return '';
  const nomes = en ? {original:'Original', neon:'Neon', cristal:'Crystal', sepia:'Sepia'} : {original:'Original', neon:'Néon', cristal:'Cristal', sepia:'Sépia'};
  return `<section class="btl win" id="batalha" aria-labelledby="btl-tit">
   <span class="tab">${en ? 'Battle' : 'Batalha'} · Alis</span>
   <div class="btl-cab"><h3 id="btl-tit" class="ouro-txt">${en ? 'Battle highlights' : 'Destaques de batalha'}</h3>
   <p class="leg">${en ? 'Alis with the Laser Sword. Move the pointer over the scene, pick a filter, or strike.' : 'Alis com a Laser Sword. Passe o ponteiro sobre a cena, escolha um filtro ou dê um golpe.'}</p></div>
   <div class="btl-palco" data-btl>
     <div class="btl-cena">
       <img class="btl-img" src="${m.src}" width="404" height="762" alt="${esc(L(m.caption))}" decoding="async">
       <canvas class="btl-fx" aria-hidden="true"></canvas>
       <span class="btl-brilho" aria-hidden="true"></span>
     </div>
   </div>
   <div class="btl-ctrl" role="group" aria-label="${en ? 'Filters and strike' : 'Filtros e golpe'}">
     ${Object.keys(nomes).map((k, i) => `<button type="button" class="btl-b${i ? '' : ' on'}" data-filtro="${k}" aria-pressed="${i ? 'false' : 'true'}">${nomes[k]}</button>`).join('')}
     <button type="button" class="btl-b btl-golpe" data-golpe>${en ? 'Strike' : 'Golpe'}</button>
   </div>
   <ul class="btl-notas">
     <li><b>Laser Sword</b>: ${en ? 'the green blade of light, the weapon in this scene.' : 'a lâmina verde de luz, a arma desta cena.'}</li>
     <li>${en ? 'Alis keeps the blade extended toward the enemy.' : 'Alis mantém a lâmina estendida na direção do inimigo.'}</li>
   </ul>
  </section>`;
}
function btlIniciar(){
  const palco = document.querySelector('[data-btl]');
  if(!palco || palco.dataset.ok) return; palco.dataset.ok = '1';
  const cena = palco.querySelector('.btl-cena'), img = palco.querySelector('.btl-img'), cv = palco.querySelector('.btl-fx'),
        br = palco.querySelector('.btl-brilho'), cx = cv.getContext('2d'), sec = document.getElementById('batalha');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAM = {x0: .47, y0: .66, x1: .80, y1: .76};  // lâmina em frações da imagem: da mão até a ponta
  let dpr = 1, part = [], golpe = null, vivo = false, raf = 0, ultimo = 0;
  const ponto = t => ({x: (LAM.x0 + (LAM.x1 - LAM.x0) * t) * cena.clientWidth, y: (LAM.y0 + (LAM.y1 - LAM.y0) * t) * cena.clientHeight});
  function ajusta(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(cena.clientWidth * dpr); cv.height = Math.round(cena.clientHeight * dpr);
  }
  function emite(n, perto){
    for(let i = 0; i < n; i++){
      const p = ponto(perto != null ? perto : Math.random()), ang = Math.random() * Math.PI * 2, v = .3 + Math.random() * (perto != null ? 3.2 : .9);
      part.push({x: p.x, y: p.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - (perto != null ? .6 : .2), life: 0, max: 500 + Math.random() * 700,
                 r: .8 + Math.random() * 2.2, c: Math.random() < .6 ? '157,255,176' : '255,255,255'});
    }
  }
  function desenha(t){
    const dt = Math.min(48, t - (ultimo || t)); ultimo = t;
    const w = cena.clientWidth, h = cena.clientHeight;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h); cx.globalCompositeOperation = 'lighter';
    // pulso suave ao longo da lâmina
    const a = ponto(0), b = ponto(1), pulso = .5 + .5 * Math.sin(t / 260);
    cx.lineCap = 'round'; cx.strokeStyle = `rgba(160,255,190,${.12 + .14 * pulso})`; cx.lineWidth = 7; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
    if(Math.random() < .55) emite(1);
    part = part.filter(p => (p.life += dt) < p.max);
    for(const p of part){
      p.x += p.vx * dt / 16; p.y += p.vy * dt / 16; p.vy += .02 * dt / 16;
      const k = 1 - p.life / p.max;
      cx.fillStyle = `rgba(${p.c},${(k * .9).toFixed(3)})`; cx.beginPath(); cx.arc(p.x, p.y, p.r * (.4 + k * .6), 0, Math.PI * 2); cx.fill();
    }
    if(golpe){
      const q = (t - golpe.t0) / golpe.dur;
      if(q >= 1){ golpe = null; }
      else {
        const e = 1 - Math.pow(1 - q, 3), P0 = {x: w * .14, y: h * .30}, P2 = {x: w * .92, y: h * .72}, P1 = {x: w * .30, y: h * .10};
        const bz = s => ({x: (1 - s) * (1 - s) * P0.x + 2 * (1 - s) * s * P1.x + s * s * P2.x, y: (1 - s) * (1 - s) * P0.y + 2 * (1 - s) * s * P1.y + s * s * P2.y});
        cx.lineCap = 'round';
        cx.strokeStyle = `rgba(190,255,210,${(1 - q * .7).toFixed(3)})`; cx.lineWidth = 16 * (1 - q * .5);
        cx.beginPath(); cx.moveTo(P0.x, P0.y); for(let s = .02; s <= e + .001; s += .02){ const c = bz(s); cx.lineTo(c.x, c.y); } cx.stroke();
        cx.strokeStyle = `rgba(255,255,255,${(1 - q).toFixed(3)})`; cx.lineWidth = 3;
        cx.beginPath(); cx.moveTo(P0.x, P0.y); for(let s = .02; s <= e + .001; s += .02){ const c = bz(s); cx.lineTo(c.x, c.y); } cx.stroke();
      }
    }
    cx.globalCompositeOperation = 'source-over';
    raf = vivo ? requestAnimationFrame(desenha) : 0;
  }
  function anima(){ if(!raf && vivo && !reduz) raf = requestAnimationFrame(desenha); }
  function golpeAgora(){
    if(reduz){ br.classList.remove('flash'); void br.offsetWidth; br.classList.add('flash'); return; }
    img.classList.remove('tremor'); void img.offsetWidth; img.classList.add('tremor');
    br.classList.remove('flash'); void br.offsetWidth; br.classList.add('flash');
    golpe = {t0: performance.now(), dur: 460};
    emite(54, .92); emite(26, .5);
    anima();
  }
  palco.addEventListener('click', e => { if(!e.target.closest('button')) golpeAgora(); });
  palco.addEventListener('pointermove', e => {
    const r = cena.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
    cena.style.setProperty('--mx', (mx * 100).toFixed(1) + '%'); cena.style.setProperty('--my', (my * 100).toFixed(1) + '%');
    if(!reduz){ cena.style.setProperty('--ty', ((mx - .5) * 7).toFixed(2) + 'deg'); cena.style.setProperty('--tx', (-(my - .5) * 6).toFixed(2) + 'deg'); }
  });
  palco.addEventListener('pointerleave', () => { cena.style.setProperty('--ty', '0deg'); cena.style.setProperty('--tx', '0deg'); });
  if(sec) sec.addEventListener('click', e => {
    const b = e.target.closest('[data-filtro],[data-golpe]'); if(!b) return;
    if(b.hasAttribute('data-golpe')){ golpeAgora(); return; }
    const k = b.dataset.filtro; img.style.filter = BTL_FILTROS[k];
    sec.querySelectorAll('[data-filtro]').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  });
  ajusta();
  new ResizeObserver(ajusta).observe(cena);
  new IntersectionObserver(es => { vivo = es[0].isIntersecting; anima(); }, {threshold: 0}).observe(palco);
}

/* ======================================================= fichário de NPCs */
let fNpc = {tipo:'', pl:'', foto:false, q:''};
const PL_NOME = {palma:'Palma', motavia:'Motavia', dezoris:'Dezoris'};
function npcFoto(n){ const id = n.fotos.retrato || n.fotos.cenas[0]; return id ? mediaById(id) : null; }
function npcLugar(n){ return typeof n.lugar === 'string' ? n.lugar : L(n.lugar); }
function npcNome(n){ return lang === 'en' && n.nomeEn ? n.nomeEn : n.nome; }
const primeiraFrase = t2 => { const m = t2.match(/^.+?[.!?](\s|$)/); return m ? m[0].trim() : t2; };
function npcCard(n){
  const f = npcFoto(n), ret = n.fotos.retrato ? mediaById(n.fotos.retrato) : null;
  const outraEd = f && !/PS2/.test(f.edition) ? f.edition : '';
  return `<button type="button" class="npc-card${f ? '' : ' sem-foto'} pl-b-${n.planeta || 'x'}" data-npc="${n.id}" aria-label="${esc(npcNome(n))}">
    <span class="npc-foto${ret ? ' retrato' : ''}">${f ? `<img src="${f.src}" alt="" loading="lazy">` : `<span class="npc-ph">${SP('pessoa', 4)}</span>`}
      <span class="npc-cap">${capLabel(n.ch)}</span>${outraEd ? `<span class="npc-ed">${esc(outraEd.split(',')[0])}</span>` : ''}</span>
    <span class="npc-placa"><b>${esc(npcNome(n))}</b><small>${esc(npcLugar(n))}${n.planeta ? ' · ' + PL_NOME[n.planeta] : ''}</small></span>
    <span class="npc-tipos">${n.tipos.map(k => `<i class="tp-${k}">${esc(L(D.npcTipos[k]))}</i>`).join('')}</span>
    <span class="npc-papel">${esc(primeiraFrase(L(n.papel)))}</span>
  </button>`;
}
function renderNPCs(){
  const lista = D.npcs;
  const filtrada = lista.filter(n => (!fNpc.tipo || n.tipos.includes(fNpc.tipo)) && (!fNpc.pl || n.planeta === fNpc.pl) && (!fNpc.foto || npcFoto(n)) && (!fNpc.q || norm([npcNome(n), npcLugar(n), L(n.papel)].join(' ')).includes(norm(fNpc.q))));
  $('#npcs').innerHTML = `<div class="in">${placa('npcs', t('sec_npcs'), lang === 'en' ? `${lista.length} NPCs named in the guide` : `${lista.length} NPCs citados no guia`)}
   <p class="sec-lead">${lang === 'en' ? 'Every NPC the guide mentions: where to find them, what they do in the adventure and what they control in the lab, with a photo when there is one.' : 'Todo NPC que o guia cita: onde encontrar, o que faz na aventura e o que controla no laboratório, com foto quando houver.'}</p>
   <div class="filtros">
     <div><span class="campo">${lang === 'en' ? 'Role' : 'Função'}</span><div class="seg" role="group">${[''].concat(Object.keys(D.npcTipos)).map(k => `<button type="button" data-fnpc="tipo" data-v="${k}" aria-pressed="${fNpc.tipo === k}">${k ? esc(L(D.npcTipos[k])) : t('todos')}</button>`).join('')}</div></div>
     <div><span class="campo">${lang === 'en' ? 'Planet' : 'Planeta'}</span><div class="seg" role="group">${['', 'palma', 'motavia', 'dezoris'].map(k => `<button type="button" data-fnpc="pl" data-v="${k}" aria-pressed="${fNpc.pl === k}">${k ? PL_NOME[k] : t('todos')}</button>`).join('')}</div></div>
     <label style="display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer"><input type="checkbox" data-fnpc="foto" ${fNpc.foto ? 'checked' : ''}> ${lang === 'en' ? 'With photo only' : 'Só com foto'}</label>
     <label class="campo" style="flex:1 1 200px">${t('busca')}<input type="search" data-fnpc="q" value="${esc(fNpc.q)}" placeholder="Luveno, Gothic, Numeros…"></label>
   </div>
   <p class="contagem">${filtrada.length} / ${lista.length}</p>
   <div class="fichario">${filtrada.map(npcCard).join('') || `<p class="pend">${t('semResultados')}</p>`}</div>
   <p class="nota">${lang === 'en' ? 'The list is built from the names in the guide (chapters, Numeros family, HINTS file). Bosses enter when the story introduces them as characters.' : 'A lista sai dos nomes citados no guia (capítulos, família Numeros e HINTS). Chefes entram quando a história os apresenta como personagens.'}</p>
  </div>`;
}
function abrirNPC(id){
  const n = D.npcs.find(x => x.id === id); if(!n) return;
  const ret = n.fotos.retrato ? mediaById(n.fotos.retrato) : null, cenas = n.fotos.cenas.map(mediaById).filter(Boolean), f = ret || cenas[0];
  const passos = n.numeros.map(k => D.numeros.find(x => x.id === k)).filter(Boolean);
  const m = $('#modal');
  m.innerHTML = `<div class="modal-corpo npc-det"><button type="button" class="fechar" data-fechar aria-label="${t('fechar')}">✕</button>
   <div class="npc-det-grid">
    <div class="npc-det-fotos">
      ${f ? `<button type="button" class="zoom npc-det-ret${ret ? ' retrato' : ''}" data-media="${f.id}"><img src="${f.src}" alt="${esc(L(f.caption))}"></button><p class="leg">${esc(L(f.caption))} <span class="muted">${esc(f.edition)} · ${t('direitos')}: ${esc(f.rights)}</span></p>` : `<div class="npc-det-ret vazio">${SP('pessoa', 6)}<p>${lang === 'en' ? 'No photo yet.' : 'Ainda sem foto.'}</p></div>`}
      ${cenas.filter(c => c !== f).length ? `<div class="thumbs">${cenas.filter(c => c !== f).map(c => `<button type="button" data-media="${c.id}" aria-label="${esc(L(c.caption))}"><img src="${c.src}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
    </div>
    <div>
      <p class="chips">${n.tipos.map(k => `<span class="chip tp-${k}">${esc(L(D.npcTipos[k]))}</span>`).join('')}<a class="chip c-cyan" href="#cap${String(n.ch).padStart(2, '0')}" data-act="ircap" data-ch="${n.ch}">${capLabel(n.ch)} · ${esc(L(CAP(n.ch).title))}</a></p>
      <h2>${esc(npcNome(n))}</h2>
      <p class="muted" style="margin-top:-4px">${esc(npcLugar(n))}${n.planeta ? ' · ' + PL_NOME[n.planeta] : ''}</p>
      ${(() => { const ls = D.places.lugares.filter(l => l.npcs.includes(n.id)); return ls.length ? `<p class="chips">${ls.map(l => `<a class="chip c-campo" href="#lugar-${l.id}" data-lugar="${l.id}">${SP(l.tipo === 'cidade' ? 'cidade' : 'caverna', 1)}${lang === 'en' ? 'Dossier' : 'Dossiê'}: ${esc(l.nome)}</a>`).join('')}</p>` : ''; })()}
      <h3 class="npc-h">${lang === 'en' ? 'In the adventure' : 'Na aventura'}</h3><p>${esc(L(n.papel))}</p>
      <h3 class="npc-h lab">${lang === 'en' ? 'In the lab' : 'No laboratório'}</h3><p>${n.lab ? esc(L(n.lab)) : `<span class="pend">${lang === 'en' ? 'Lab note in preparation.' : 'Nota de laboratório em preparação.'}</span>`}</p>
      ${passos.length ? `<h3 class="npc-h">${lang === 'en' ? 'Numeros steps' : 'Passos dos Numeros'}</h3><ul class="mini-list">${passos.map(q => `<li><b>${esc(q.place)}</b><em>${esc(L(q))}</em></li>`).join('')}</ul>` : ''}
      ${n.ra.length ? `<p class="chips" style="margin-top:12px"><span class="muted small">RA:</span>${n.ra.map(a => `<a class="chip c-campo" href="#ach-${achSlug(a)}" data-ach="${esc(a)}" data-fechar>${esc(a)}</a>`).join('')}</p>` : ''}
      ${D.bestiario && D.bestiario.inimigos.some(x => x.id === n.id) ? `<p class="chips" style="margin-top:10px"><a class="chip c-bst" href="#bst-${n.id}" data-bicho="${n.id}">${SP('caveira', 1)}${lang === 'en' ? 'Bestiary card' : 'Ficha no bestiário'}</a></p>` : ''}
      ${(() => { const ps = D.walk.passos.filter(p => p.npcs.includes(n.id)); return ps.length ? `<h3 class="npc-h">${lang === 'en' ? 'In the walkthrough' : 'No detonado'}</h3><p class="chips">${ps.map(p => `<a class="chip c-cyan" href="#${p.id}" data-passo="${p.id}">${pid(p.id)} · ${esc(L(p.t))}</a>`).join('')}</p>` : ''; })()}
      <p class="chips" style="margin-top:8px">${n.units.map(u => `<a class="chip c-hip" href="#un-${u}" data-unid="${u}">${u}</a>`).join('')}${n.bgd.map(b => `<a class="chip c-hip" href="#lab-${b.replace('BGD-', '')}" data-bgd="${b}">${b}</a>`).join('')}</p>
    </div>
   </div></div>`;
  m.querySelectorAll('[data-fechar]').forEach(x => x.addEventListener('click', () => m.close()));
  abrirDialog(m);
}

/* ======================================================= lugares: dossiês e mapas de contingências */
const PLX = D.places;
const plNome = k => k ? PL_NOME[k] : (lang === 'en' ? 'Space' : 'Espaço');
let lugSel = 'gothic', lugMapa = 0, hsFix = null, hsVer = null, lgMarc = true, fLug = {pl:'', tipo:''};
const lugById = id => PLX.lugares.find(x => x.id === id);
const LUG_ALIAS = {}; PLX.lugares.forEach(l => l.alias.forEach(a => { LUG_ALIAS[a] = l.id; }));
function lugarLinks(txt){
  return String(txt).split(/(\s*[·→]\s*)/).map(part => { const id = LUG_ALIAS[part.trim()]; const l = id && lugById(id); return l ? `<a href="#lugar-${id}" data-lugar="${id}">${esc(part)}</a>` : esc(part); }).join('');
}
const ROT = () => lang === 'en'
  ? {det:['What you see', 'What to do', 'What happens'], lab:['Antecedent (SD)', 'Response (R)', 'Consequence (C)']}
  : {det:['O que se vê', 'O que fazer', 'O que acontece'], lab:['Antecedente (SD)', 'Resposta (R)', 'Consequência (C)']};
function trio(sd, r, c){
  const R2 = ROT();
  return `<dl class="trio">${[sd, r, c].map((v, i) => `<div><dt><span class="rot-det">${R2.det[i]}</span><span class="rot-lab">${R2.lab[i]}</span></dt><dd>${esc(L(v))}</dd></div>`).join('')}</dl>`;
}
const somTxt = st => st === 'sim' ? (lang === 'en' ? 'has sound' : 'tem som') : st === 'nao' ? (lang === 'en' ? 'no sound' : 'sem som') : (lang === 'en' ? 'sound to confirm' : 'som a confirmar');
function somChip(id){
  if(!id) return '';
  const s = PLX.sons.find(x => x.id === id);
  return `<a class="chip som st-${s.status === '?' ? 'q' : s.status}" href="#som-${id}" data-som="${id}" title="${esc(L(s.ev))}">${SP('som', 1)}${id} · ${somTxt(s.status)}</a>`;
}
const confChip = c => `<span class="chip cf-${c === '?' ? 'q' : c}">${esc(L(PLX.confHs[c]))}</span>`;
function passoChip(id){
  const p = D.walk.passos.find(x => x.id === id);
  return p ? `<a class="chip c-cyan" href="#${id}" data-passo="${id}">${pid(id)} · ${esc(L(p.t))}</a>` : '';
}
const npcChip = n => `<button type="button" class="chip c-cyan npc-chip" data-npc="${n.id}">${npcFoto(n) ? '📷 ' : ''}${esc(npcNome(n))}</button>`;
const lgUnits = (us, bs) => us.map(u => `<a class="chip c-hip" href="#un-${u}" data-unid="${u}">${u}</a>`).join('') + bs.map(b => `<a class="chip c-hip" href="#lab-${b.replace('BGD-', '')}" data-bgd="${b}">${b}</a>`).join('');
const lgPrints = l => comImagem([...l.passos.map(id => D.walk.passos.find(p => p.id === id)).filter(p => p).flatMap(p => p.prints), ...l.prints]);

function lgPalco(mid){
  const M = PLX.mapas[mid], m = mediaById(M.media);
  return `<div class="lg-palco entra${lgMarc ? '' : ' sem-marc'}" id="lg-palco" data-mapa="${mid}">
    <img src="${m.src}" alt="${esc(L(m.caption))}" width="${M.w}" height="${M.h}">
    <div class="lg-luz" aria-hidden="true"></div>
    ${M.hs.map((h, i) => `<button type="button" class="hs-m k-${h.tipo}${h.conf === '?' ? ' duvida' : ''}${h.y < 16 ? ' baixo' : ''}" style="--x:${h.x}%;--y:${h.y}%;--d:${180 + i * 70}ms" data-hsn="${i}" aria-pressed="${hsFix === i}" aria-label="${i + 1}. ${esc(L(h.tit))}"><span>${i + 1}</span></button>`).join('')}
  </div>`;
}
function lgCaixa(mid, i){
  const M = PLX.mapas[mid];
  if(i == null){
    const cont = {}; M.hs.forEach(h => { cont[h.tipo] = (cont[h.tipo] || 0) + 1; });
    return `<span class="cx-nome">${lang === 'en' ? 'Contingency map' : 'Mapa de contingências'}</span>
      <p>${lang === 'en' ? 'Each number marks something on screen that controls what the player does. Hover or tap to see it; click to pin it.' : 'Cada número marca algo na tela que controla o que o jogador faz. Passe o mouse ou toque para ver; clique para fixar.'}</p>
      <ul class="lg-leg">${Object.entries(cont).map(([k, n]) => `<li class="k-${k}"><i aria-hidden="true"></i>${esc(L(PLX.tiposHs[k]))} <small>${n}</small></li>`).join('')}</ul>
      <p class="small cx-dica">${lang === 'en' ? 'Dashed numbers are still to be confirmed in the game.' : 'Números tracejados ainda precisam ser confirmados no jogo.'}</p>
      <span class="cx-cursor" aria-hidden="true">▼</span>`;
  }
  const h = M.hs[i];
  return `<span class="cx-nome"><b class="cx-n k-${h.tipo}">${i + 1}</b>${esc(L(h.tit))}</span>
    <p class="chips"><span class="chip tpk k-${h.tipo}">${esc(L(PLX.tiposHs[h.tipo]))}</span>${confChip(h.conf)}${somChip(h.som)}</p>
    ${trio(h.sd, h.resp, h.cons)}
    ${h.q ? `<p class="cx-q"><b aria-hidden="true">?</b>${esc(L(h.q))}</p>` : ''}
    ${h.passos.length ? `<p class="chips">${h.passos.map(passoChip).join('')}</p>` : ''}
    <div class="cx-nav"><button type="button" class="btn sm" data-hsnav="-1" aria-label="${lang === 'en' ? 'Previous marker' : 'Marcador anterior'}">◀</button><span>${i + 1} / ${M.hs.length}</span><button type="button" class="btn sm" data-hsnav="1" aria-label="${lang === 'en' ? 'Next marker' : 'Próximo marcador'}">▶</button></div>`;
}
function lgMostra(i){
  const mid = (lugById(lugSel).mapas || [])[lugMapa]; if(!mid) return;
  const M = PLX.mapas[mid], luz = $('#lg-palco .lg-luz'), cx = $('#lg-caixa');
  if(i == null || !M.hs[i]){ if(luz) luz.classList.remove('on'); }
  else if(luz){ const h = M.hs[i]; luz.style.setProperty('--lx', h.x + '%'); luz.style.setProperty('--ly', h.y + '%'); luz.style.setProperty('--lr', Math.max(26, h.r / 100 * luz.clientWidth) + 'px'); luz.classList.add('on'); }
  $$('#lg-palco .hs-m').forEach((b, k) => { b.classList.toggle('ativo', k === i); b.setAttribute('aria-pressed', String(k === hsFix)); });
  if(cx && hsVer !== i){ cx.innerHTML = lgCaixa(mid, i); }
  hsVer = i;
}
function lgDossie(l){
  const ps = l.passos.map(id => D.walk.passos.find(p => p.id === id)).filter(p => p);
  const ns = l.npcs.map(id => D.npcs.find(n => n.id === id)).filter(n => n);
  const prs = lgPrints(l), serv = Object.entries(l.servicos || {});
  return `<div class="lg-dossie">
    <div class="lg-dados">
      ${l.resumo ? `<p class="lg-resumo">${esc(L(l.resumo))}</p>` : `<p class="lg-resumo pend">${lang === 'en' ? `What the walkthrough says about ${esc(l.nome)} is gathered below.` : `Abaixo está o que o detonado diz sobre ${esc(l.nome)}.`}</p>`}
      ${serv.length ? `<h3 class="npc-h">${lang === 'en' ? 'Services named in the guide' : 'Serviços citados no guia'}</h3><p class="chips">${serv.map(([k, ids]) => `<span class="chip c-campo">${esc(L(PLX.servicos[k]))}<small>${ids.map(pid).join(' · ')}</small></span>`).join('')}</p>` : ''}
      ${(() => { const al = atlasAlvos(AI && AI.lugares[l.id], 'lugar-' + l.id); return al.length ? `<h3 class="npc-h">${t('sec_cartografia')}</h3><p class="chips">${al.map(a => a.dg ? `<a class="chip c-atlas${a.folhas ? '' : ' sem'}" href="${a.href}">${ICO_ATLAS}${esc(a.nome)}<small>${atlasEstado(a)}</small></a>` : `<a class="chip c-atlas pl" href="${a.href}">${ICO_ATLAS}${lang === 'en' ? 'On the map of' : 'No mapa de'} ${PL_NOME[a.pl] || a.pl}<small>${esc(a.nome)}</small></a>`).join('')}</p>` : ''; })()}
      ${ns.length ? `<h3 class="npc-h">NPCs</h3><p class="chips">${ns.map(npcChip).join('')}</p>` : ''}
      ${ps.length ? `<h3 class="npc-h">${lang === 'en' ? 'In the walkthrough' : 'No detonado'}</h3><p class="chips">${ps.map(p => passoChip(p.id)).join('')}</p>` : ''}
      ${l.q.map(q => `<p class="cx-q fora"><b aria-hidden="true">?</b>${esc(L(q))}</p>`).join('')}
    </div>
    <div class="lg-lado">
      ${prs.length ? `<h3 class="npc-h">${lang === 'en' ? 'Prints' : 'Prints'}</h3><div class="prints">${prs.map(printSlot).join('')}</div>` : ''}
      ${l.ctg ? `<div class="lg-ctg so-lab"><h3 class="npc-h lab">${lang === 'en' ? 'Contingency analysis' : 'Análise de contingências'}</h3><p>${esc(L(l.ctg))}</p><p class="chips">${lgUnits(l.units, l.bgd)}</p></div>` : ''}
    </div>
  </div>`;
}
function lgTopo(){
  const l = lugById(lugSel);
  const mid = l.mapas[lugMapa], M = mid && PLX.mapas[mid], m = M && mediaById(M.media);
  return `<div class="lg-topo" id="lg-topo">
    <div class="lg-cab">
      <h3 class="tag-lugar grande">${esc(l.nome)}</h3>
      <p class="chips"><span class="chip pl-chip pl-${l.planeta || 'espaco'}">${plNome(l.planeta)}</span><span class="chip">${esc(L(PLX.tiposLugar[l.tipo]))}</span><a class="chip c-cyan" href="#cap${String(l.ch).padStart(2, '0')}" data-act="ircap" data-ch="${l.ch}">${capLabel(l.ch)}</a></p>
      <div class="lg-ctrl">
        ${l.mapas.length > 1 ? `<div class="seg" role="group" aria-label="${lang === 'en' ? 'Map' : 'Mapa'}">${l.mapas.map((x, i) => `<button type="button" data-lgmapa="${i}" aria-pressed="${i === lugMapa}">${esc(L(PLX.mapas[x].t))}</button>`).join('')}</div>` : ''}
        ${M ? `<label class="lg-tg"><input type="checkbox" data-lgmarc ${lgMarc ? 'checked' : ''}> ${lang === 'en' ? 'Markers' : 'Marcadores'}</label>` : ''}
      </div>
    </div>
    ${M ? `<div class="lg-grid">
        <figure class="lg-fig">${lgPalco(mid)}<figcaption>${esc(L(m.caption))} <span class="muted">${esc(m.edition)} · ${t('direitos')}: ${esc(m.rights)}</span></figcaption></figure>
        <aside class="caixa-psg1" id="lg-caixa" aria-live="polite">${lgCaixa(mid, hsFix)}</aside>
      </div>`
      : `<div class="lg-vazio pl-${l.planeta || 'espaco'}">${SP(l.tipo === 'cidade' ? 'cidade' : 'caverna', 5)}<p>${lang === 'en' ? 'No contingency map for this place yet. Maps are drawn over views from above, like those of Gothic and Parolit.' : 'Ainda sem mapa de contingências para este lugar. Os mapas são desenhados sobre vistas de cima, como as de Gothic e Parolit.'}</p></div>`}
    ${lgDossie(l)}
  </div>`;
}
function lugCard(l){
  const M = l.mapas.length ? PLX.mapas[l.mapas[0]] : null, m = M ? mediaById(M.media) : null;
  const nh = l.mapas.reduce((a, x) => a + PLX.mapas[x].hs.length, 0);
  return `<button type="button" class="lug-card pl-${l.planeta || 'espaco'}${l.id === lugSel ? ' sel' : ''}" data-lugar="${l.id}" aria-pressed="${l.id === lugSel}">
    <span class="lug-img">${m ? `<img src="${m.src}" alt="" loading="lazy">` : `<span class="lug-ph">${SP(l.tipo === 'cidade' ? 'cidade' : 'caverna', 3)}</span>`}<span class="tag-lugar">${esc(l.nome)}</span>${nh ? `<span class="lug-mc" title="${lang === 'en' ? 'markers' : 'marcadores'}">◆ ${nh}</span>` : ''}</span>
    <span class="lug-meta">${esc(L(PLX.tiposLugar[l.tipo]))} · ${capLabel(l.ch)} · ${l.passos.length} ${lang === 'en' ? 'steps' : 'passos'}${l.npcs.length ? ` · ${l.npcs.length} NPC${l.npcs.length > 1 ? 's' : ''}` : ''}</span>
  </button>`;
}
function terrenoTabela(rows){
  const yn = v => v === 'sim' ? `<span class="yn s">${lang === 'en' ? 'yes' : 'sim'}</span>` : v === 'nao' ? `<span class="yn n">${lang === 'en' ? 'no' : 'não'}</span>` : v === 'entra' ? `<span class="yn e">${lang === 'en' ? 'enters' : 'entra'}</span>` : v === '?' ? '<span class="yn q">?</span>' : '<span class="yn">—</span>';
  const H2 = lang === 'en' ? ['Ground', 'Walk?', 'Battles?', 'When you try', 'Source'] : ['Chão', 'Anda?', 'Batalha?', 'Ao tentar', 'Fonte'];
  return `<div class="scroll"><table class="terreno"><thead><tr>${H2.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td><span class="tr-nome"><img src="${r.img}" alt="" width="44" height="44">${esc(L(r.nome))}</span></td><td>${yn(r.anda)}</td><td>${yn(r.batalha)}</td><td>${esc(L(r.efeito))}</td><td>${confChip(r.conf)}</td></tr>`).join('')}</tbody></table></div>
    <p class="small muted">${lang === 'en' ? 'Swatches cut from the print of Gothic on the world map.' : 'Amostras recortadas do print de Gothic no mapa-múndi.'}</p>`;
}
function lgInterface(I){
  const sp = I.ctgSpoiler ? ' ' + esc(L(I.ctgSpoiler)) : '', prI = comImagem(I.prints);
  return win('ui-win', `${SP(I.icone, 1)}<span>${esc(L(I.nome))}</span>`, `
    <p class="ui-resumo">${esc(L(I.resumo))}</p>
    ${I.cadeia ? `<ol class="etapas">${I.cadeia.map(e => `<li><b class="cd-t">${esc(L(e.tit))}</b>${trio(e.sd, e.resp, e.cons)}<p class="chips">${confChip(e.conf)}${somChip(e.som)}</p></li>`).join('')}</ol>` : ''}
    ${I.terreno ? terrenoTabela(I.terreno) : ''}
    ${I.mapas.length ? `<p class="btns"><button type="button" class="btn sm pri" data-lgver="${I.mapas[0]}">${lang === 'en' ? 'Open the contingency map' : 'Abrir o mapa de contingências'}</button></p>` : ''}
    <div class="lg-ctg so-lab"><h3 class="npc-h lab">${lang === 'en' ? 'Contingency analysis' : 'Análise de contingências'}</h3><p>${esc(L(I.ctg))}${sp}</p><p class="chips">${lgUnits(I.units, I.bgd)}</p></div>
    ${prI.length ? `<div class="prints">${prI.map(printSlot).join('')}</div>` : ''}`, `id="ui-${I.id}"`);
}
function lgSons(){
  const st = s => `<span class="chip som st-${s.status === '?' ? 'q' : s.status}">${somTxt(s.status)}</span>`;
  const H2 = lang === 'en' ? ['Code', 'Event', 'Where', 'Sound?', 'Role in the contingency'] : ['Código', 'Evento', 'Onde', 'Som?', 'Papel na contingência'];
  const pend = PLX.sons.filter(s => s.status === '?').length;
  return `<p class="sec-lead" style="margin-top:6px">${lang === 'en' ? `A sound that follows a response is part of the consequence. It can mark the moment of a gain or a loss before the player reads any number, and, paired with what follows, it may become a reinforcer in its own right. ${pend} of ${PLX.sons.length} are still to be confirmed in the game.` : `Um som que segue uma resposta faz parte da consequência. Ele marca o instante de um ganho ou de uma perda antes de o jogador ler qualquer número e, pareado ao que vem depois, pode virar reforçador por conta própria. ${pend} de ${PLX.sons.length} ainda precisam ser confirmados no jogo.`}</p>
    <div class="scroll"><table class="sons"><thead><tr>${H2.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${PLX.sons.map(s => `<tr id="som-${s.id}"><td><code>${s.id}</code></td><td>${esc(L(s.ev))}</td><td class="small">${esc(L(s.onde))}</td><td>${st(s)}</td><td class="small">${esc(L(s.func))}</td></tr>`).join('')}</tbody></table></div>`;
}
function lgPendencias(){
  const itens = [];
  PLX.lugares.forEach(l => {
    l.mapas.forEach((mid, mi) => PLX.mapas[mid].hs.forEach((h, hi) => { if(h.q) itens.push({q:h.q, l, mi, hi}); }));
    l.q.forEach(q => itens.push({q, l})); });
  const ui = PLX.interfaces.flatMap(I => (I.cadeia || []).filter(e => e.conf === '?' || e.conf === 'guia' && /confirm/i.test(e.cons.pt)).map(e => ({I, e})));
  return `<ol class="pendencias">${ui.map(({I, e}) => `<li><a class="pend-ui" href="#ui-${I.id}"><span class="tag-lugar mini">${esc(L(I.nome))}</span><span>${esc(L(e.tit))}: ${esc(L(e.cons))}</span></a></li>`).join('')}${itens.map(x => `<li><button type="button" data-lgpend="${x.l.id}|${x.mi ?? ''}|${x.hi ?? ''}"><span class="tag-lugar mini">${esc(x.l.nome)}</span>${x.hi != null ? `<b class="cx-n k-${PLX.mapas[x.l.mapas[x.mi]].hs[x.hi].tipo}">${x.hi + 1}</b>` : ''}<span>${esc(L(x.q))}</span></button></li>`).join('')}</ol>`;
}
function renderLugares(){
  const lista = PLX.lugares, nHs = Object.values(PLX.mapas).reduce((a, m) => a + m.hs.length, 0);
  const filtrada = lista.filter(l => (!fLug.pl || (l.planeta || 'espaco') === fLug.pl) && (!fLug.tipo || l.tipo === fLug.tipo));
  const grupos = ['palma', 'motavia', 'dezoris', 'espaco'].map(k => [k, filtrada.filter(l => (l.planeta || 'espaco') === k)]).filter(([, ls]) => ls.length);
  $('#lugares').innerHTML = `<div class="in">${placa('lugares', t('sec_lugares'), lang === 'en' ? `${lista.length} places · ${nHs} markers on ${Object.keys(PLX.mapas).length} maps` : `${lista.length} lugares · ${nHs} marcadores em ${Object.keys(PLX.mapas).length} mapas`)}
    <p class="sec-lead">${lang === 'en' ? 'Each town and dungeon in the walkthrough has a dossier. Where there is a view from above, it becomes a contingency map: numbered markers on what the player sees, what they do there and what happens next. Steps, NPCs and services come from the walkthrough.' : 'Cada cidade e dungeon do detonado tem um dossiê. Onde há uma vista de cima, ela vira um mapa de contingências: marcadores numerados sobre o que o jogador vê, o que ele faz ali e o que acontece depois. Passos, NPCs e serviços vêm do detonado.'}</p>
    <div class="pl-cenas">${['palma','motavia','dezoris'].map(k => `<figure><img src="assets/img/planetas/${k}-cena.webp" loading="lazy" alt="${lang === 'en' ? 'Planet ' : 'Planeta '}${esc(PLANETA_NOME[k][lang === 'en' ? 'en' : 'pt'])}"><figcaption>${esc(PLANETA_NOME[k][lang === 'en' ? 'en' : 'pt'])}</figcaption></figure>`).join('')}</div>
    ${lgTopo()}
    <h3 class="lg-h">${lang === 'en' ? 'All places' : 'Todos os lugares'}</h3>
    <div class="filtros">
      <div><span class="campo">${lang === 'en' ? 'Planet' : 'Planeta'}</span><div class="seg" role="group">${['', 'palma', 'motavia', 'dezoris', 'espaco'].map(k => `<button type="button" data-flug="pl" data-v="${k}" aria-pressed="${fLug.pl === k}">${k ? plNome(k === 'espaco' ? null : k) : t('todos')}</button>`).join('')}</div></div>
      <div><span class="campo">${lang === 'en' ? 'Type' : 'Tipo'}</span><div class="seg" role="group">${['', 'cidade', 'dungeon', 'especial'].map(k => `<button type="button" data-flug="tipo" data-v="${k}" aria-pressed="${fLug.tipo === k}">${k ? esc(L(PLX.tiposLugar[k])) : t('todos')}</button>`).join('')}</div></div>
    </div>
    ${grupos.map(([k, ls]) => `<h4 class="lg-pl pl-${k}">${plNome(k === 'espaco' ? null : k)} <small>${ls.length}</small></h4><div class="lugares-grid">${ls.map(lugCard).join('')}</div>`).join('') || `<p class="pend">${t('semResultados')}</p>`}
  </div>`;
  hsVer = hsFix;
  lgMostra(hsFix);
}
function renderLgTopo(){
  const el = $('#lg-topo'); if(!el){ renderLugares(); return; }
  el.outerHTML = lgTopo(); hsVer = hsFix; lgMostra(hsFix);
  $$('#lugares .lug-card[data-lugar]').forEach(c => { const on = c.dataset.lugar === lugSel; c.classList.toggle('sel', on); c.setAttribute('aria-pressed', String(on)); });
}
function abrirLugar(id, mi, hi){
  const l = lugById(id); if(!l) return;
  lugSel = id; lugMapa = mi != null && l.mapas[mi] ? mi : 0; hsFix = hi != null ? hi : null;
  renderLgTopo();
  setTimeout(() => { const el = $('#lg-topo'); if(el) el.scrollIntoView({block:'start'}); if(hi != null){ const b = $(`#lg-palco [data-hsn="${hi}"]`); if(b) b.focus({preventScroll:true}); } }, 30);
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-lugar],[data-lgmapa],[data-hsn],[data-hsnav],[data-lgver],[data-flug],[data-som],[data-lgpend]');
  if(!el) return;
  if(el.matches('[data-hsn]')){ const i = Number(el.dataset.hsn); hsFix = hsFix === i ? null : i; hsVer = -1; lgMostra(hsFix == null ? i : hsFix); return; }
  if(el.matches('[data-hsnav]')){ const M = PLX.mapas[lugById(lugSel).mapas[lugMapa]]; const cur = hsFix != null ? hsFix : (hsVer != null && hsVer >= 0 ? hsVer : -1); hsFix = (cur + Number(el.dataset.hsnav) + M.hs.length) % M.hs.length; lgMostra(hsFix); const nb = $(`#lg-caixa [data-hsnav="${el.dataset.hsnav}"]`); if(nb) nb.focus({preventScroll:true}); return; }
  if(el.matches('[data-lgmapa]')){ lugMapa = Number(el.dataset.lgmapa); hsFix = null; renderLgTopo(); return; }
  if(el.matches('[data-lgver]')){ const l = PLX.lugares.find(x => x.mapas.includes(el.dataset.lgver)); if(l) abrirLugar(l.id, l.mapas.indexOf(el.dataset.lgver)); return; }
  if(el.matches('[data-flug]')){ fLug[el.dataset.flug] = el.dataset.v; renderLugares(); return; }
  if(el.matches('[data-lgpend]')){ const [id, mi, hi] = el.dataset.lgpend.split('|'); abrirLugar(id, mi === '' ? null : Number(mi), hi === '' ? null : Number(hi)); return; }
  if(el.matches('[data-som]')){ e.preventDefault(); const d = el.closest('dialog'); if(d) d.close(); const r = document.getElementById('som-' + el.dataset.som); if(r){ r.scrollIntoView({block:'center'}); r.classList.add('pisca'); setTimeout(() => r.classList.remove('pisca'), 1600); } return; }
  if(el.matches('[data-lugar]')){ e.preventDefault(); const d = el.closest('dialog'); if(d) d.close(); abrirLugar(el.dataset.lugar); }
});
document.addEventListener('change', e => { if(e.target.matches('[data-lgmarc]')){ lgMarc = e.target.checked; const p = $('#lg-palco'); if(p) p.classList.toggle('sem-marc', !lgMarc); } });
document.addEventListener('pointerover', e => { const b = e.target.closest('#lg-palco .hs-m'); if(b && e.pointerType !== 'touch') lgMostra(Number(b.dataset.hsn)); });
document.addEventListener('pointerout', e => { const b = e.target.closest('#lg-palco .hs-m'); if(b && e.pointerType !== 'touch' && !b.contains(e.relatedTarget)) lgMostra(hsFix); });
document.addEventListener('focusin', e => { const b = e.target.closest('#lg-palco .hs-m'); if(b) lgMostra(Number(b.dataset.hsn)); });
document.addEventListener('keydown', e => {
  const b = e.target.closest('#lg-palco .hs-m'); if(!b) return;
  if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); const bs = $$('#lg-palco .hs-m'), i = bs.indexOf(b); bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length].focus(); }
  if(e.key === 'Escape'){ hsFix = null; lgMostra(null); b.blur(); }
});
let lgRz; window.addEventListener('resize', () => { clearTimeout(lgRz); lgRz = setTimeout(() => { if(hsVer != null && hsVer >= 0) lgMostra(hsVer); }, 120); });

/* ======================================================= museu e videoteca */
const GAL = ['todos','arte','caixa','cg','gameplay','lugar','npc','ms','switch','campo','criacom'];
function renderGaleria(){
  const itens = D.media.filter(m => (UIS.gal === 'todos' || m.cat === UIS.gal));
  $('#galeria').innerHTML = `<div class="in">${placa('galeria', t('sec_galeria'))}
   <div class="seg" role="group" style="margin-top:24px">${GAL.map(g => `<button type="button" data-act="gal" data-v="${g}" aria-pressed="${UIS.gal === g}">${t('gal_' + g)}</button>`).join('')}</div>
   <div class="galeria">${itens.map(m => `<figure><button type="button" class="zoom" data-media="${m.id}"><img class="${m.pixel ? '' : 'foto'}" src="${m.src}" alt="${esc(L(m.caption))}" loading="lazy"></button>
       <figcaption><b>${m.id} · ${t('gal_' + m.cat)}</b>${esc(L(m.caption))}</figcaption></figure>`).join('')}</div>
   <h3 class="ouro-txt" style="font:700 24px var(--f-dsp);margin-top:56px">${lang === 'en' ? 'Official art: where to find it' : 'Arte oficial: onde ela está'}</h3>
   <p class="small" style="max-width:70ch">${lang === 'en' ? 'Archives catalogued in the Master Plan. The site links to them instead of copying their images. Files the author supplies are shown unaltered, credited © SEGA with source and version.' : 'Acervos catalogados no Plano Mestre. O site aponta para eles em vez de copiar as imagens. Arquivos enviados pelo autor aparecem sem alteração, com crédito © SEGA, fonte e versão.'}</p>
   <div class="acervo">${[
     ['PS Cave · PSG1', lang === 'en' ? 'Remake index: characters, maps, bestiary, items, manual and box.' : 'Índice do remake: personagens, mapas, bestiário, itens, manual e caixa.', [['PS Cave ↗','https://pscave.com/psg1/']], 'MEDIA07'],
     [lang === 'en' ? 'PS Cave · event CGs' : 'PS Cave · CGs de eventos', lang === 'en' ? 'Story illustrations from the remake (spoilers).' : 'Ilustrações das cenas do remake (tem spoilers).', [['PS Cave ↗','https://pscave.com/psg1/eventcg/']], 'MEDIA03'],
     ['Compendium, 1995', lang === 'en' ? 'Official SEGA reference book (Koushiki Settei Shiryoushuu) with concept art of the original.' : 'Livro oficial de referência da SEGA (Koushiki Settei Shiryoushuu), com arte conceitual do original.', [[lang === 'en' ? 'Concept art ↗' : 'Arte conceitual ↗','https://pscave.com/other/compendium/page41-45.shtml'],[lang === 'en' ? 'About the book ↗' : 'Sobre o livro ↗','https://segaretro.org/Phantasy_Star_Compendium']], 'MEDIA05'],
     ['Gazeta de Algol', lang === 'en' ? 'Scans of the PSG1 manual, insert and box; for the original, the Brazilian manual and Tec Toy ads.' : 'Scans de manual, encarte e caixa do PSG1; no original, o manual brasileiro e anúncios da Tec Toy.', [['Scans ↗','https://gazetadealgol.com.br/doku.php?id=diversos:scans:start']], 'MEDIA04'],
     ['Sega Retro', lang === 'en' ? 'Pages for the 1987 original (covers by region, including Tec Toy) and the 2003 remake.' : 'Fichas do original de 1987 (capas por região, inclusive Tec Toy) e do remake de 2003.', [['1987 ↗','https://segaretro.org/9500'],['Generation:1 ↗','https://www.segaretro.org/Phantasy_Star_Generation_1']], ''],
     [lang === 'en' ? 'Press · box' : 'Divulgação · caixa', lang === 'en' ? 'PSG1 press art (RPGFan) and the Japanese box front and back (LaunchBox).' : 'Artes de divulgação do PSG1 (RPGFan) e frente e verso da caixa japonesa (LaunchBox).', [['RPGFan ↗','https://www.rpgfan.com/gallery/phantasy-star-generation-1-artwork/'],['LaunchBox ↗','https://gamesdb.launchbox-app.com/games/images/33244-sega-ages-2500-series-vol-1-phantasy-star-generation-1']], 'MEDIA06']
   ].map(([tit, d, links, id]) => win('', esc(tit), `<p>${esc(d)}</p><p class="links-h">${links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</p>${id ? `<p class="fonte">${id}</p>` : ''}`)).join('')}</div>
   ${win('violeta', lang === 'en' ? 'Exhibit: three editions of Algol' : 'Exposição: três edições de Algol', `<p class="small" style="margin:0">${lang === 'en' ? 'Four pairs are already open (cover, title screen, town and NPC conversation), comparing the 1987 Master System original, the 2003 PS2 remake and the 2018 Switch release. More pairs (menus, dungeons, recruitment and maps) can be added later.' : 'Quatro pares já estão abertos (capa, tela-título, cidade e conversa com NPC), comparando o original de Master System (1987), o remake de PS2 (2003) e o relançamento no Switch (2018). Outros pares (menus, dungeons, recrutamento e mapas) podem entrar depois.'}</p><p class="btns" style="margin-top:10px"><a class="btn sm pri" href="#edicoes">${lang === 'en' ? 'Open the exhibit' : 'Abrir a exposição'}</a></p>`, 'style="margin-top:56px"')}
  </div>`;
}
function renderVideos(){
  $('#videos').innerHTML = `<div class="in">${placa('videos', t('sec_videos'))}
   <p class="sec-lead">${lang === 'en' ? 'Video reviews come only from Cogumelando. Longplays from other channels are listed as gameplay references, not reviews.' : 'Reviews em vídeo: exclusivamente Cogumelando. Longplays de outros canais entram como referência de gameplay, não como review.'}</p>
   <p class="nota">${t('videoNota')}</p>
   <p class="small" style="max-width:74ch">${esc(L(D.cogu))}</p>
   <div class="videos">${D.videos.map(v => win(v.cogu ? 'ouro' : '', esc(v.id), `<h3 style="font:700 17px var(--f-txt);margin:0">${esc(v.title)}</h3>
     <div class="video-box" id="vb-${v.id}">${v.videoId ? `<button type="button" class="btn sm" data-act="video" data-id="${v.videoId}" data-start="${v.start || 0}" data-box="vb-${v.id}">▶ ${t('carregarVideo')}</button>` : `<a class="btn sm" href="${v.url}" target="_blank" rel="noopener">${lang === 'en' ? 'Open channel ↗' : 'Abrir canal ↗'}</a>`}</div>
     <p class="small" style="margin:0 0 8px">${PTONLY(v.use)}</p>${v.url ? `<a href="${v.url}" target="_blank" rel="noopener">${t('abrirYT')} ↗</a>` : ''}`)).join('')}</div>
  </div>`;
}

/* ======================================================= bastidores e biblioteca */
function renderBastidores(){
  const B = D.library, H = D.history;
  $('#bastidores').innerHTML = `<div class="in">${placa('bastidores', t('sec_bastidores'))}
   <p class="sec-lead">${lang === 'en' ? 'Four historical layers that must not be mixed: (A) the 1987 original; (B) the 2003 PS2 remake; (C) the fan translations; (D) the 2026 RA set. Statements by the 1987 creators do not explain choices made in the remake or in RA.' : 'Quatro camadas históricas que não se misturam: (A) o original de 1987; (B) o remake de PS2 de 2003; (C) as traduções de fãs; (D) o set RA de 2026. Falas dos criadores de 1987 não explicam escolhas do remake nem do RA.'}</p>
   <a class="eq-chamada" href="#equipe"><b>${lang === 'en' ? 'Meet the team' : 'Conheça a equipe'}</b><span>${lang === 'en' ? 'Who made the 1987 original and the 2003 remake, and how the game\'s contingencies were born.' : 'Quem fez o original de 1987 e o remake de 2003, e como nasceram as contingências do jogo.'}</span></a>
   <div class="hist">${H.dossier.map(h => win('', h.id, `<h3 style="font:700 16px var(--f-txt);margin:0 0 6px">${h.url ? `<a href="${h.url}" target="_blank" rel="noopener">${esc(h.title)} ↗</a>` : esc(h.title)}</h3><p>${PTONLY(h.supports)}</p><p class="small muted so-lab">${lang === 'en' ? 'Lab question' : 'Pergunta de laboratório'}: ${h.question}</p>`, `id="hist-${h.id}"`)).join('')}</div>
   <p class="aviso">${esc(L(H.pending))}</p>
   ${win('', lang === 'en' ? 'Interviews and documents' : 'Entrevistas e documentos', tabelaH(D.interviews), 'style="margin-top:56px"')}
   <details class="win" style="margin-top:20px"><summary>${lang === 'en' ? 'Research plan for behind-the-scenes material' : 'Plano de pesquisa de bastidores'}</summary><div class="prose small">${PTONLY(H.plan)}</div></details>
  </div>`;
  $$('#bastidores .hist > .win').forEach((el, i) => { el.id = 'hist-' + D.history.dossier[i].id; });
}

/* ======================================================= cartilha */
function renderCartilha(){
  const C = D.cartilha, l = C.lessons.find(x => x.n === UIS.lesson) || C.lessons[0];
  $('#cartilha').innerHTML = `<div class="in">${placa('cartilha', t('sec_cartilha'), lang === 'en' ? 'Twelve lessons · CRIACOM v0.4' : 'Doze lições · CRIACOM v0.4')}
   <div class="licoes" role="tablist">${C.lessons.map(x => `<button type="button" role="tab" aria-selected="${x.n === l.n}" data-act="licao" data-v="${x.n}" title="${esc(x.title)}">${String(x.n).padStart(2, '0')}</button>`).join('')}</div>
   ${win('', `${t('licao')} ${String(l.n).padStart(2, '0')}`, `<div class="licao"><h3>${esc(l.title)}</h3><p class="lsub">${esc(l.sub)}</p><div class="prose">${PTONLY(l.html)}</div></div>
     <div class="btns" style="margin-top:16px">${l.n > 1 ? `<button type="button" class="btn sm" data-act="licao" data-v="${l.n - 1}">◀ ${t('anterior')}</button>` : ''}${l.n < 12 ? `<button type="button" class="btn sm pri" data-act="licao" data-v="${l.n + 1}">${t('proxima')} ▶</button>` : ''}<a class="btn sm" href="${C.pdf}" download>${t('baixarPDF')}</a></div><p class="leg">${t('pdfNota')}</p>`)}
  </div>`;
}

/* ======================================================= fontes */
let fFonte = '';
function renderFontes(){
  const lista = D.sources.filter(s2 => !fFonte || (s2.id + ' ' + s2.html).toLowerCase().includes(fFonte.toLowerCase()));
  const en = lang === 'en';
  $('#fontes').innerHTML = `<div class="in">${placa('fontes', t('sec_fontes'))}
   <div class="filtros"><label class="campo" style="flex:1 1 320px">${t('busca')}<input type="search" data-ffonte value="${esc(fFonte)}" placeholder="RA01, PS Cave, Kodama…"></label></div>
   <p class="contagem">${lista.length} / ${D.sources.length}</p>
   <div class="fontes-lista">${lista.map(s2 => `<div class="fonte-item" id="src-${esc(s2.id)}"><b>${esc(s2.id)}</b><span>${s2.html}</span></div>`).join('')}</div>
   <section id="pendencias" class="pend-sec" aria-label="${en ? 'Still to confirm' : 'O que falta confirmar'}">
     <h3 class="lg-h">${en ? 'What the guide has not confirmed yet' : 'O que o guia ainda não confirmou'}</h3>
     <p class="small muted">${en ? 'Questions that come from the place markers and dossiers. Click one to jump to it.' : 'Perguntas que saem dos marcadores e dos dossiês de lugares. Clique para ir até elas.'}</p>
     ${lgPendencias()}
   </section>
   <div class="dois" style="margin-top:44px">
    ${win('', en ? 'Credits and licences' : 'Créditos e licenças', `<p class="small">${esc(L(D.credits))}</p><p class="small">${esc(t('iaTxt'))}</p>`)}
    ${win('', en ? 'Privacy' : 'Privacidade', `<p class="small">${esc(t('privTxt'))}</p>`)}
   </div>
  </div>`;
}

/* ======================================================= rodapé, radar, busca, lightbox */
function renderRodape(){
  $('#rodape').innerHTML = `<div class="in"><p><b style="color:var(--gold-hi);font-family:var(--f-pix);font-weight:400">CRIACOM: CRIAtividade &amp; COMportamento · UEL</b> · Detonados CRIACOM, Vol. 01 · ${lang === 'en' ? 'data generated from Master Plan v12' : 'dados gerados do Plano Mestre v12'} (${esc(D.generated)}).</p><p>${esc(t('rodapeTxt'))}</p><p>${esc(t('privTxt'))}</p><p>${esc(t('iaTxt'))}</p><p><a href="https://criacom.github.io/" target="_blank" rel="noopener">criacom.github.io ↗</a> · <b style="font-family:var(--f-pix);font-weight:400;color:var(--gold-hi)">Partiu feroz!</b></p></div>`;
}
function indiceBusca(){
  const ix = [];
  D.chapters.forEach(c => { const W = D.walk.caps[c.n]; ix.push({tipo:'cap', ch:c.n, tit:`${capLabel(c.n)} · ${L(c.title)}`, txt:[c.title.pt, c.title.en, W.obj.pt, W.obj.en].join(' '), href:'#cap' + String(c.n).padStart(2, '0')}); });
  D.walk.passos.forEach(p => ix.push({tipo:'passo', ch:p.ch, tit:`${pid(p.id)} · ${L(p.t)}`, txt:[p.t.pt, p.t.en, p.faca, p.lugar, p.itens.join(' ')].join(' '), href:'#' + p.id, passo:p.id}));
  D.achievements.forEach(a => ix.push({tipo:'ach', ch:a.chapter, tit:a.name, txt:a.name + ' ' + (a.desc || ''), href:'#ach-' + achSlug(a.name), ach:a.name}));
  D.bgd.forEach(b => ix.push({tipo:'bgd', ch:null, tit:`${b.id} · ${L(b.title)}`, txt:b.id + ' ' + b.title.pt + ' ' + b.title.en, bgd:b.id}));
  D.atlas.matrix.forEach(u => ix.push({tipo:'unid', ch:null, tit:`${u.id} · ${u.name}`, txt:[u.id, u.name, u.A, u.R, u.C, u.F].join(' '), href:'#un-' + u.id, unid:u.id}));
  D.characters.forEach(c => ix.push({tipo:'char', ch:null, tit:c.name + ' (' + c.aliases.join(', ') + ')', txt:c.aliases.join(' ') + ' ' + c.bio.pt + ' ' + c.bio.en, href:'#char-' + c.id}));
  D.npcs.forEach(n => ix.push({tipo:'npc', ch:n.ch, tit:npcNome(n), txt:[n.nome, n.nomeEn || '', npcLugar(n), n.papel.pt, n.papel.en].join(' '), href:'#npcs', npc:n.id}));
  PLX.lugares.forEach(l => ix.push({tipo:'lugar', ch:l.ch, tit:l.nome, txt:[l.nome, l.alias.join(' '), l.resumo ? l.resumo.pt + ' ' + l.resumo.en : ''].join(' '), href:'#lugar-' + l.id, lugar:l.id}));
  D.numeros.forEach(n => ix.push({tipo:'num', ch:n.ch, tit:`${n.place} · ${n.who}`, txt:n.place + ' ' + n.who + ' ' + n.pt, href:'#quests'}));
  D.sources.forEach(s => ix.push({tipo:'src', ch:null, tit:s.id, txt:s.id + ' ' + s.html.replace(/<[^>]+>/g, ' '), href:'#src-' + s.id}));
  D.method.glossary.forEach(g => ix.push({tipo:'glo', ch:null, tit:g['PT-BR'] + ' / ' + g['EN-US'], txt:g['PT-BR'] + ' ' + g['EN-US'], href:'#metodo'}));
  if(AI) Object.entries(AI.dungeons).forEach(([id, x]) => ix.push({tipo:'atlas', ch:null, tit:`${aiNome(x.nome)} · ${atlasEstado(x)}`, txt:x.nome + ' ' + aiNome(x.nome) + ' atlas mapa map', href:atlasURL('d/' + id)}));
  if(window.COLLABO){ COLLABO.HARMONIAS.forEach(h => ix.push({tipo:'collabo', ch:null, tit:h.nome + ' · ' + h.par.map(c => COLLABO.CRISTAIS.find(x => x.id === c).nome).join(' + '), txt:[h.nome, h.alias || '', h.par.join(' '), L(h.efeito), 'collabo harmonia harmony cristal crystal'].join(' '), href:'#collabo'}));
    COLLABO.CRISTAIS.forEach(c => ix.push({tipo:'collabo', ch:null, tit:c.nome + ' Crystal · ' + c.alias, txt:[c.nome, c.alias, c.jp, 'cristal crystal collabo'].join(' '), href:'#cb-cristais'})); }
  if(window.EXTRAS) ix.push({tipo:'extra', ch:null, tit:"Alisa's Adventure (1989)", txt:"Alisa's Adventure livro-jogo gamebook Mitsutaka Ode Kunio Aoki Kuny Noone Futabasha 1989 extras", href:'#extras/alisa'});
  if(window.EQUIPE) [...EQUIPE.ORIGINAL, ...EQUIPE.REMAKE].forEach(p => ix.push({tipo:'equipe', ch:null, tit:p.nome + (p.alc ? ' · ' + p.alc : '') + ' · ' + p.cargo, txt:[p.nome, p.jp, p.alc || '', p.cargo, L(p.txt), 'equipe team staff'].join(' '), href:'#eq-p-' + p.id}));
  D.media.forEach(m => ix.push({tipo:'media', ch:m.chapter, tit:m.id, txt:m.id + ' ' + m.caption.pt + ' ' + m.caption.en, media:m.id}));
  return ix;
}
let IX = null;
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function abrirBusca(){
  IX = IX || indiceBusca();
  const d = $('#busca');
  d.innerHTML = `<form method="dialog" style="display:flex;gap:8px"><input type="search" id="busca-in" placeholder="${esc(t('buscarPh'))}" aria-label="${esc(t('buscar'))}" autocomplete="off"><button class="btn sm" value="x" aria-label="${t('fechar')}">✕</button></form><ul class="res" id="busca-res"></ul>`;
  abrirDialog(d);
  const inp = $('#busca-in'); inp.focus();
  inp.onkeydown = e => { if(e.key === 'Escape'){ e.preventDefault(); d.close(); } };
  inp.oninput = () => {
    const q = norm(inp.value.trim()); const ul = $('#busca-res');
    if(q.length < 2){ ul.innerHTML = ''; return; }
    const hits = IX.filter(x => norm(x.txt).includes(q) || norm(x.tit).includes(q));
    const ok = hits;
    ul.innerHTML = ok.slice(0, 60).map(x => `<li><a href="${x.href || '#bgd'}" data-res='${esc(JSON.stringify({bgd:x.bgd, media:x.media, unid:x.unid, npc:x.npc, passo:x.passo, lugar:x.lugar, ach:x.ach, ch:x.tipo === 'cap' ? x.ch : null}))}'><span class="tipo">${t('tipo_' + x.tipo)}</span><span>${esc(x.tit)}</span></a></li>`).join('') + (ok.length ? '' : `<li class="pend">${t('semResultados')}</li>`);
  };
  $('#busca-res').onclick = e => {
    const a = e.target.closest('a[data-res]'); if(!a) return;
    const r = JSON.parse(a.dataset.res); d.close();
    if(r.passo){ e.preventDefault(); abrirPasso(r.passo); }
    else if(r.npc){ e.preventDefault(); abrirNPC(r.npc); }
    else if(r.lugar){ e.preventDefault(); abrirLugar(r.lugar); }
    else if(r.bgd){ e.preventDefault(); abrirBGD(r.bgd); }
    else if(r.media){ e.preventDefault(); abrirMedia(r.media); }
    else if(r.ach){ e.preventDefault(); abrirConquista(r.ach); }
    else if(r.unid){ fAtl = {fam:'', est:'', src:'', proc:'', q:''}; renderLab(); mostraPagina('bgd', 'atlas'); setTimeout(() => { const el = document.getElementById('un-' + r.unid); if(el){ el.open = true; el.scrollIntoView(); } }, 30); e.preventDefault(); }
    else if(r.ch){ abrirCap(r.ch); }
  };
}
let lbLista = [], lbI = 0;
function abrirMedia(id){
  const vis = D.media.filter(m => UIS.gal === 'todos' || m.cat === UIS.gal || m.id === id);
  lbLista = vis.some(m => m.id === id) ? vis : D.media.filter(m => m.id === id);
  lbI = Math.max(0, lbLista.findIndex(m => m.id === id));
  mostraLB(); abrirDialog($('#lb'));
}
function mostraLB(){
  const m = lbLista[lbI], d = $('#lb');
  d.innerHTML = `<img class="${m.pixel ? '' : 'foto'}" src="${m.src}" alt="${esc(L(m.caption))}"><p class="lb-cap"><b>${m.id}</b> · ${esc(L(m.caption))}<br><span class="small">${t('fonteM')}: ${esc(m.source)} · ${t('edicao')}: ${esc(m.edition)} · ${t('direitos')}: ${esc(m.rights)}</span></p>
   <div class="lb-bar"><div class="btns">${lbLista.length > 1 ? `<button type="button" class="btn sm" data-lb="-1">◀ ${t('anterior')}</button><button type="button" class="btn sm" data-lb="1">${t('proxima')} ▶</button>` : ''}${m.chapter ? `<a class="btn sm" href="#cap${String(m.chapter).padStart(2, '0')}" data-lbcap="${m.chapter}">${t('irCap')} ${m.chapter}</a>` : ''}</div><button type="button" class="btn sm" data-lbx>${t('fechar')} ✕</button></div>`;
}
function abrirFig(src, cap){
  const d = $('#lb'); lbLista = [];
  d.innerHTML = `<img class="foto" src="${src}" alt="${esc(cap)}" style="background:#fff;padding:8px"><p class="lb-cap">${esc(cap)}</p><div class="lb-bar"><span></span><button type="button" class="btn sm" data-lbx>${t('fechar')} ✕</button></div>`;
  abrirDialog(d);
}


/* ======================================================= bestiário */
let fBst = {pl:'', tipo:'', print:false, q:''};
const BST = () => D.bestiario;
const bichoById = id => BST().inimigos.find(x => x.id === id);
const fmtN = n => n == null ? null : n.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR');
const bichoFoto = x => x.prints.map(mediaById).find(Boolean) || null;
const PL_COR = {palma:'pl-palma', motavia:'pl-motavia', dezoris:'pl-dezoris'};
function bichoBate(x){
  const f = fBst, fam = x.fam ? BST().familias.find(y => y.id === x.fam) : null;
  if(f.pl && !x.pl.includes(f.pl)) return false;
  if(f.tipo === 'chefe' && !x.chefe) return false;
  if(f.tipo === 'comum' && x.chefe) return false;
  if(f.print && !x.prints.length) return false;
  if(f.q){ const txt = norm([x.nome, x.ps || '', x.onde ? L(x.onde) : '', x.pl.map(k => PL_NOME[k]).join(' '), fam ? L(fam.nome) : ''].join(' ')); if(!txt.includes(norm(f.q))) return false; }
  return true;
}
function bichoImg(x, cls){
  const m = bichoFoto(x);
  return m ? `<span class="bst-foto ${cls || ''}"><img src="${m.src}" alt="${esc(L(m.caption))}" loading="lazy" decoding="async"></span>`
           : `<span class="bst-foto bst-sem ${cls || ''}" aria-hidden="true">${SP('caveira', 3)}<small>${lang === 'en' ? 'no screenshot yet' : 'sem print ainda'}</small></span>`;
}
function bichoNum(x){
  const en = lang === 'en';
  if(x.xp == null && x.mes == null) return `<span class="bst-num pend">${en ? 'numbers to confirm' : 'números a confirmar'}</span>`;
  return `<span class="bst-num"><b>${x.xp == null ? '?' : fmtN(x.xp)}</b> XP <i></i><b>${x.mes == null ? '—' : fmtN(x.mes)}</b> ${en ? 'meseta' : 'mesetas'}</span>`;
}
function bichoCard(x){
  const en = lang === 'en';
  return `<button type="button" class="bst-card ${x.pl.map(k => PL_COR[k]).join(' ')}${x.chefe ? ' chefe' : ''}" id="bst-${x.id}" data-bicho="${x.id}">
    ${bichoImg(x)}
    <span class="bst-txt"><b class="bst-nome">${esc(x.nome)}</b>
    <span class="bst-pls">${x.chefe ? `<span class="bst-chefe">${en ? 'Boss' : 'Chefe'}</span>` : ''}${x.pl.map(k => `<span class="bst-pl ${PL_COR[k]}">${PL_NOME[k]}</span>`).join('')}</span>
    ${bichoNum(x)}</span>
  </button>`;
}
function familiaHTML(f, membros){
  const en = lang === 'en', todos = f.membros.map(bichoById), maxXp = Math.max(1, ...todos.map(x => x.xp || 0));
  const passos = membros.map((x, i) => {
    const ant = membros[i - 1], mult = ant && ant.xp && x.xp ? x.xp / ant.xp : null;
    const w = x.xp ? Math.max(3, Math.round(x.xp / maxXp * 100)) : 0;
    return `${i ? `<span class="fam-seta" aria-hidden="true">${mult ? `×${mult >= 10 ? Math.round(mult) : String(Math.round(mult * 10) / 10).replace('.', en ? '.' : ',')}` : '→'}</span>` : ''}
    <button type="button" class="fam-membro${x.chefe ? ' chefe' : ''}" data-bicho="${x.id}" id="bst-${x.id}">
      ${bichoImg(x, 'fam-foto')}
      <b>${esc(x.nome)}</b>
      <span class="fam-barra" aria-hidden="true"><i style="width:${w}%"></i></span>
      ${bichoNum(x)}
      ${x.chefe ? `<span class="bst-chefe">${en ? 'Boss' : 'Chefe'}</span>` : ''}
    </button>`;
  }).join('');
  return `<article class="familia fam-${f.base}${f.membros.length > 2 ? ' fam-larga' : ''}" aria-labelledby="fam-${f.id}">
    <header class="fam-cab"><h4 id="fam-${f.id}">${esc(L(f.nome))}</h4><span class="fam-n">${todos.length} ${en ? 'members' : 'membros'}</span><span class="fam-base">${esc(L(BST().base[f.base]))}</span></header>
    <div class="fam-fila">${passos}</div>
    ${f.nota ? `<p class="fam-nota">${esc(L(f.nota))}</p>` : ''}
  </article>`;
}
function renderBestiario(){
  const en = lang === 'en', B = BST(), todos = B.inimigos, vis = todos.filter(bichoBate);
  const visIds = new Set(vis.map(x => x.id)), filtrando = !!(fBst.pl || fBst.tipo || fBst.print || fBst.q);
  const fams = B.familias.map(f => [f, f.membros.map(bichoById).filter(x => visIds.has(x.id))]).filter(([, ms]) => ms.length);
  const avulsos = vis.filter(x => !x.fam).sort((a, b) => (a.xp == null) - (b.xp == null) || (a.xp || 0) - (b.xp || 0) || a.nome.localeCompare(b.nome));
  const nChefe = todos.filter(x => x.chefe).length, nPrint = todos.filter(x => x.prints.length).length;
  const seg = (k, ops) => `<div class="seg" role="group">${ops.map(([v, r]) => `<button type="button" data-fbst="${k}" data-v="${v}" aria-pressed="${fBst[k] === v}">${r}</button>`).join('')}</div>`;
  $('#bestiario').innerHTML = `<div class="in">${placa('bestiario', en ? 'Bestiary' : 'Bestiário', en ? `${todos.length} enemies, ${B.familias.length} recolour families, ${nPrint} with screenshots, ${nChefe} bosses` : `${todos.length} inimigos, ${B.familias.length} famílias de recolor, ${nPrint} com print, ${nChefe} chefes`)}
   <p class="sec-lead">${en ? 'PSG1 reuses figures: the same creature comes back in another colour, further into the game, stronger and paying more. The families below line up each recolour from weakest to strongest, with the XP jump between them. Click any creature for its full card.' : 'O PSG1 reaproveita figuras: a mesma criatura volta com outra cor, mais adiante no jogo, mais forte e pagando mais. As famílias abaixo põem cada recolor em fila, do mais fraco ao mais forte, com o salto de XP entre eles. Clique em qualquer criatura para ver a ficha completa.'}</p>
   <div class="filtros bst-filtros">
     <div><span class="campo">${en ? 'Planet' : 'Planeta'}</span>${seg('pl', [['', t('todos')], ['palma', 'Palma'], ['motavia', 'Motavia'], ['dezoris', 'Dezoris']])}</div>
     <div><span class="campo">${en ? 'Type' : 'Tipo'}</span>${seg('tipo', [['', t('todos')], ['comum', en ? 'Common' : 'Comuns'], ['chefe', en ? 'Bosses' : 'Chefes']])}</div>
     <label class="bst-chk"><input type="checkbox" data-fbst="print" ${fBst.print ? 'checked' : ''}> ${en ? 'With screenshot only' : 'Só com print'}</label>
     <label class="campo" style="flex:1 1 220px">${t('busca')}<input type="search" data-fbst="q" value="${esc(fBst.q)}" placeholder="${en ? 'Dragon, Casba, Dezoris…' : 'Dragão, Casba, Dezoris…'}"></label>
   </div>
   <p class="contagem">${vis.length} / ${todos.length}${filtrando ? ` <button type="button" class="btn sm" data-fbst="limpa">${en ? 'Clear filters' : 'Limpar filtros'}</button>` : ''}</p>
   ${fams.length ? `<h3 class="bst-h">${en ? 'Recolour families' : 'Famílias de recolor'}</h3><div class="familias">${fams.map(([f, ms]) => familiaHTML(f, ms)).join('')}</div>` : ''}
   ${avulsos.length ? `<h3 class="bst-h">${en ? 'No recolour identified yet' : 'Sem recolor identificado'}</h3><p class="bst-sub">${en ? 'Ordered by XP. When a screenshot shows two of these sharing a figure, they move up to a family.' : 'Em ordem de XP. Quando um print mostrar dois deles com a mesma figura, eles sobem para uma família.'}</p><div class="bst-grade">${avulsos.map(bichoCard).join('')}</div>` : ''}
   ${!vis.length ? `<p class="pend">${t('semResultados')}</p>` : ''}
   <p class="nota">${esc(L(B.nota))}</p>
   ${botaoLab('ctg-det-bst', en ? 'Why does a new colour change what the player does?' : 'Por que uma cor nova muda o que o jogador faz?', en ? "The Professor's note on recolours" : 'Nota do Professor sobre recolor', `<div class="ctg-corpo">${prof('pensando', esc(L(B.lab)))}</div>`)}
  </div>`;
}
function abrirBicho(id){
  const x = bichoById(id); if(!x) return;
  const en = lang === 'en', B = BST(), fam = x.fam ? B.familias.find(f => f.id === x.fam) : null;
  const fotos = x.prints.map(mediaById).filter(Boolean), f0 = fotos[0];
  const ls = x.lugares.map(k => D.places.lugares.find(l => l.id === k)).filter(Boolean);
  const ps = x.passos.map(k => D.walk.passos.find(p => p.id === k)).filter(Boolean);
  const fts = x.fontes.map(k => D.sources.find(s => s.id === k)).filter(Boolean);
  const semFonte = `<span class="pend">${en ? 'no source' : 'sem fonte'}</span>`;
  const m = $('#modal');
  m.innerHTML = `<div class="modal-corpo bst-det"><button type="button" class="fechar" data-fechar aria-label="${t('fechar')}">✕</button>
   <div class="bst-det-grid">
    <div class="bst-det-fotos">
      ${f0 ? `<button type="button" class="zoom bst-det-ret" data-media="${f0.id}"><img src="${f0.src}" alt="${esc(L(f0.caption))}"></button><p class="leg">${esc(L(f0.caption))}</p>` : `<div class="bst-det-ret bst-sem">${SP('caveira', 4)}<small>${en ? 'No screenshot yet. Send one and it goes here.' : 'Ainda sem print. Quando chegar, entra aqui.'}</small></div>`}
      ${fotos.length > 1 ? `<div class="thumbs">${fotos.slice(1).map(c => `<button type="button" data-media="${c.id}" aria-label="${esc(L(c.caption))}"><img src="${c.src}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
    </div>
    <div>
      <p class="chips">${x.chefe ? `<span class="chip bst-chefe-chip">${en ? 'Boss' : 'Chefe'}</span>` : ''}${x.pl.map(k => `<span class="chip bst-pl ${PL_COR[k]}">${PL_NOME[k]}</span>`).join('')}${x.ch ? `<a class="chip c-cyan" href="#cap${String(x.ch).padStart(2, '0')}" data-act="ircap" data-ch="${x.ch}" data-fechar>${capLabel(x.ch)} · ${esc(L(CAP(x.ch).title))}</a>` : ''}</p>
      <h2>${esc(x.nome)}</h2>
      ${x.ps && x.ps !== x.nome ? `<p class="muted" style="margin-top:-4px">${en ? 'In the PS Cave list' : 'Na lista do PS Cave'}: <b>${esc(x.ps)}</b>${x.conf === 'provavel' ? ` <span class="pend">${en ? '(likely match, to confirm)' : '(correspondência provável, a confirmar)'}</span>` : ''}</p>` : ''}
      <dl class="bst-stats">
        <div><dt>XP</dt><dd>${x.xp == null ? semFonte : fmtN(x.xp)}</dd></div>
        <div><dt>${en ? 'Meseta' : 'Mesetas'}</dt><dd>${x.mes == null ? semFonte : fmtN(x.mes)}</dd></div>
        <div><dt>HP</dt><dd>${semFonte}</dd></div>
        <div><dt>${en ? 'Attack / defence' : 'Ataque / defesa'}</dt><dd>${semFonte}</dd></div>
      </dl>
      <h3 class="npc-h">${en ? 'Where to find it' : 'Onde encontrar'}</h3>
      <p>${x.onde ? esc(L(x.onde)) : `${x.pl.map(k => PL_NOME[k]).join(', ')}. <span class="pend">${en ? 'Exact place to confirm.' : 'Local exato a confirmar.'}</span>`}</p>
      ${ls.length ? `<p class="chips">${ls.map(l => `<a class="chip c-campo" href="#lugar-${l.id}" data-fechar>${SP(l.tipo === 'cidade' ? 'cidade' : 'caverna', 1)}${esc(l.nome)}</a>`).join('')}</p>` : ''}
      ${x.nota ? `<p class="nota">${esc(L(x.nota))}</p>` : ''}
      ${ps.length ? `<h3 class="npc-h">${en ? 'In the walkthrough' : 'No detonado'}</h3><p class="chips">${ps.map(p => `<a class="chip c-cyan" href="#${p.id}" data-fechar>${pid(p.id)} · ${esc(L(p.t))}</a>`).join('')}</p>` : ''}
      ${fam ? `<h3 class="npc-h">${en ? 'Family' : 'Família'}: ${esc(L(fam.nome))}</h3><p class="muted small">${esc(L(B.base[fam.base]))}</p>
        <div class="bst-irmaos">${fam.membros.map(bichoById).map(y => `<button type="button" class="bst-irmao${y.id === x.id ? ' atual' : ''}" data-bicho="${y.id}"${y.id === x.id ? ' aria-current="true"' : ''}>${bichoImg(y)}<b>${esc(y.nome)}</b><small>${y.xp == null ? '?' : fmtN(y.xp)} XP</small></button>`).join('')}</div>` : ''}
      ${fts.length ? `<h3 class="npc-h">${en ? 'Sources' : 'Fontes'}</h3><ul class="bst-fontes">${fts.map(s => `<li><b>${s.id}</b> ${s.html}</li>`).join('')}</ul>` : ''}
    </div>
   </div></div>`;
  m.querySelectorAll('[data-fechar]').forEach(b => b.addEventListener('click', () => m.close()));
  abrirDialog(m);
}

/* ======================================================= render geral e eventos */
function abrirConquista(nome){
  fAch = {cat:'', cap:'', risco:false}; renderConquistas(); mostraPagina('conquistas');
  const el = document.getElementById('ach-' + achSlug(nome));
  if(el){ el.scrollIntoView({block:'start'}); el.classList.add('pisca'); setTimeout(() => el.classList.remove('pisca'), 1600); }
}
function renderTudo(){
  R.lang = lang === 'en' ? 'en-US' : 'pt-BR';
  document.title = (lang === 'en' ? 'Complete walkthrough: Phantasy Star Generation 1' : 'Detonado completo: Phantasy Star Generation 1') + ' · Detonados CRIACOM';
  $('.sr[href="#conteudo"]').textContent = t('skip');
  renderTopo(); renderHero(); renderEdicao(); renderTimeline(); renderHomenagem(); renderArtigo(); renderAplicacao();
  renderRota(); renderQuests(); renderDicas(); renderConquistas();
  renderBestiario(); renderLugares(); renderTelas(); renderNPCs(); renderPersonagens(); renderAtlas(); renderCartografia();
  renderLab(); renderMetodo();
  renderEdicoes(); renderGaleria(); renderVideos(); renderBastidores(); renderBiblioteca(); renderCartilha(); renderFontes();
  if(window.renderEquipe) window.renderEquipe({lang, L, esc, placa, mediaById});
  if(window.renderExtras) window.renderExtras({lang, L, esc, placa});
  if(window.renderCollabo) window.renderCollabo({lang, L, esc, placa, achSlug});
  renderRodape();
  if(window.LabBGRE) window.LabBGRE.idioma();
  mostraPagina(pagAtual, subAtual);
  IX = null;
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act],[data-bgd],[data-media],[data-fig],[data-hs],[data-loop],[data-lb],[data-lbx],[data-lbcap],[data-ly],[data-unid],[data-npc],[data-fnpc],[data-bicho],[data-fbst],[data-passo],[data-ach]');
  if(!el) return;
  if(el.matches('[data-media]') && !el.matches('[data-act]')){ e.preventDefault(); abrirMedia(el.dataset.media); return; }
  if(el.matches('[data-fig]')){ e.preventDefault(); abrirFig(el.dataset.fig, el.dataset.cap); return; }
  if(el.matches('[data-hs]')){
    const box = el.closest('.slot'); $$('.hs', box).forEach(x => x.setAttribute('aria-pressed', String(x === el)));
    const info = box.nextElementSibling; if(info) info.textContent = HS[el.dataset.hs][lang === 'en' ? 1 : 0]; return;
  }
  if(el.matches('[data-loop]')){ const n = LOOP.find(x => x.id === el.dataset.loop);
    const lb = el.closest('.loop-box'); if(lb) $$('[data-loop]', lb).forEach(g => g.classList.toggle('on', g === el));
    (lb ? $('.loop-info', lb) : $('#loop-info')).innerHTML = `<b style="color:var(--gold-hi)">${esc(n[lang])}</b> · ${esc(L(n.d))} <button type="button" class="btn sm" data-act="loopfam" data-fam="${n.fam}">${lang === 'en' ? 'Atlas family ' : 'Família '}${n.fam} ▶</button>`; return; }
  if(el.matches('[data-lb]')){ lbI = (lbI + Number(el.dataset.lb) + lbLista.length) % lbLista.length; mostraLB(); return; }
  if(el.matches('[data-lbx]')){ $('#lb').close(); return; }
  if(el.matches('[data-lbcap]')){ e.preventDefault(); $('#lb').close(); abrirCap(Number(el.dataset.lbcap)); return; }
  if(el.matches('[data-bgd]') && !el.matches('[data-act]')){ e.preventDefault(); abrirBGD(el.dataset.bgd); return; }
  if(el.matches('[data-ly]')) return;
  if(el.matches('[data-passo]')){ e.preventDefault(); const d = el.closest('dialog'); if(d) d.close(); abrirPasso(el.dataset.passo); return; }
  if(el.matches('[data-ach]')){ e.preventDefault(); const d = el.closest('dialog'); if(d) d.close(); abrirConquista(el.dataset.ach); return; }
  if(el.matches('[data-npc]')){ e.preventDefault(); abrirNPC(el.dataset.npc); return; }
  if(el.matches('[data-bicho]')){ e.preventDefault(); abrirBicho(el.dataset.bicho); return; }
  if(el.matches('button[data-fbst]')){ if(el.dataset.fbst === 'limpa') fBst = {pl:'', tipo:'', print:false, q:''}; else fBst[el.dataset.fbst] = el.dataset.v; renderBestiario(); return; }
  if(el.matches('button[data-fnpc]')){ fNpc[el.dataset.fnpc] = el.dataset.v; renderNPCs(); return; }
  if(el.matches('[data-unid]')){ e.preventDefault(); fAtl = {fam:'', est:'', src:'', proc:'', q:''}; renderLab(); mostraPagina('bgd', 'atlas'); setTimeout(() => { const u = document.getElementById('un-' + el.dataset.unid); if(u){ u.open = true; u.scrollIntoView({block:'center'}); } }, 30); return; }
  const act = el.dataset.act;
  switch(act){
    case 'cmppar': cmpPar = el.dataset.v; { const c = $('#inicio .cmp-caixa'); c.innerHTML = comparadorHTML(); ligaComparador(c.querySelector('.cmp')); } break;
    case 'lang': lang = lang === 'en' ? 'pt' : 'en'; { const uq = new URLSearchParams(location.search); if(lang === 'en') uq.set('lang', 'en'); else uq.delete('lang'); history.replaceState(null, '', location.pathname + (uq.toString() ? '?' + uq : '') + location.hash); }
      { const hash = location.hash; renderTudo(); if(hash) setTimeout(() => { const t2 = document.getElementById(hash.slice(1)); if(t2) t2.scrollIntoView(); }, 30); } break;
    case 'busca': abrirBusca(); break;
    case 'secoes': abrirMenuPaginas(); break;
    case 'comoler': abrirComoLer(); break;
    case 'pdir': e.preventDefault(); { const x = document.getElementById('ach-perdiveis'); if(x) x.scrollIntoView({block:'start'}); } break;
    case 'pdtodas': { const it = [...document.querySelectorAll('#ach-perdiveis .pd-item')], abrir = it.some(d => !d.open); it.forEach(d => d.open = abrir); el.textContent = abrir ? (lang === 'en' ? 'Close all' : 'Fechar todas') : (lang === 'en' ? 'Open all' : 'Abrir todas'); } break;
    case 'irpasso': e.preventDefault(); abrirPasso(el.dataset.id); break;
    case 'abrequadro': { e.preventDefault(); const q = document.querySelector('#cap-view .ctg-det-quadro'); if(q){ q.open = true; q.scrollIntoView({block:'start'}); } break; }
    case 'ircap': e.preventDefault(); abrirCap(Number(el.dataset.ch)); if(el.closest('dialog')) el.closest('dialog').close(); break;
    case 'bgd': abrirBGD(el.dataset.id); break;
    case 'loopfam': fAtl = {fam:el.dataset.fam, est:'', src:'', proc:'', q:''}; renderLab(); mostraPagina('bgd', 'atlas'); break;
    case 'gal': UIS.gal = el.dataset.v; renderGaleria(); break;
    case 'edpar': edPar = el.dataset.v; renderEdicoes(); break;
    case 'edlado': edLado = !edLado; renderEdicoes(); break;
    case 'edfixa': if(edLado){ edLado = false; renderEdicoes(); edPalco && edPalco.fixa(el.dataset.v); } else if(edPalco){ edPalco.fixa(edPalco.fixo === el.dataset.v ? null : el.dataset.v); } break;
    case 'licao': UIS.lesson = Number(el.dataset.v); renderCartilha(); $('#cartilha').scrollIntoView(); break;
    case 'video': { const box = document.getElementById(el.dataset.box); box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(el.dataset.id)}?start=${Number(el.dataset.start) || 0}&rel=0" title="YouTube" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`; break; }
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if(el.dataset.ly){ const k = el.dataset.ly; UIS.ly[k] = el.checked; $('#ly-' + k).classList.toggle('off', !el.checked); const li = $(`#pn-camadas [data-ex="${k}"]`); if(li) li.classList.toggle('off', !el.checked); return; }
  if(el.dataset.fach){ fAch[el.dataset.fach] = el.type === 'checkbox' ? el.checked : el.value; renderConquistas(); return; }
  if(el.dataset.fatl && el.tagName === 'SELECT'){ fAtl[el.dataset.fatl] = el.value; painelAtlas(); return; }
  if(el.dataset.fnpc === 'foto'){ fNpc.foto = el.checked; renderNPCs(); return; }
  if(el.dataset.fbst === 'print'){ fBst.print = el.checked; renderBestiario(); return; }
});
document.addEventListener('input', e => {
  const el = e.target;
  if(el.dataset.fatl === 'q'){ fAtl.q = el.value; clearTimeout(el._t); el._t = setTimeout(() => { painelAtlas(); const i = $('[data-fatl="q"]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 220); }
  if(el.dataset.fnpc === 'q'){ fNpc.q = el.value; clearTimeout(el._t); el._t = setTimeout(() => { renderNPCs(); const i = $('[data-fnpc="q"]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 220); }
  if(el.dataset.fbst === 'q'){ fBst.q = el.value; clearTimeout(el._t); el._t = setTimeout(() => { renderBestiario(); const i = $('[data-fbst="q"]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 220); }
  if(el.hasAttribute('data-ffonte')){ fFonte = el.value; clearTimeout(el._t); el._t = setTimeout(() => { renderFontes(); const i = $('[data-ffonte]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 220); }
});
document.addEventListener('keydown', e => {
  if(e.target.closest('input,textarea,select')) return;
  if(e.key === '/' && !e.ctrlKey && !e.metaKey){ e.preventDefault(); abrirBusca(); }
  if($('#lb').open && lbLista.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')){ lbI = (lbI + (e.key === 'ArrowRight' ? 1 : -1) + lbLista.length) % lbLista.length; mostraLB(); }
  const g = e.target.closest('[data-loop]'); if(g && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); g.dispatchEvent(new MouseEvent('click', {bubbles:true})); }
});
document.addEventListener('click', e => { const a = e.target.closest('dialog a[href^="#"]'); if(a && !a.matches('[data-bgd],[data-act="ircap"]')){ const d = a.closest('dialog'); setTimeout(() => d.close(), 0); } });
['modal','lb','busca'].forEach(id => { const d = document.getElementById(id); d.addEventListener('click', e => { if(e.target === d) d.close(); }); });
window.addEventListener('hashchange', roteia);
window.addEventListener('resize', () => { if(document.getElementById('subnav')) marcaNav(); });

renderTudo();
roteia();
})();
