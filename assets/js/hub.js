/* hub.js — tela de seleção de volumes dos Detonados CRIACOM. Lê window.SERIE (assets/data/serie.js).
   Estático: não grava nada de quem lê (sem localStorage nem cookies); o idioma vale só enquanto a página está aberta. */
(function(){
'use strict';
const S = window.SERIE, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SP = (n, e) => window.PX ? PX.sprite(n, e) : '';
let lang = 'pt';
const L = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] || o.pt);
const T = {
  pt:{sub:'Behavioral Game Design', lead:'Guias de videogame construídos a partir de um método explícito de Behavioral Game Design. Cada volume cobre um jogo: um detonado para quem quer zerar e conquistar tudo, e um laboratório que mostra por que continuamos jogando.',
      sel:'Selecione um volume', dica:'Cada slot é um volume da série.', vol:'Vol.', campo:'disponível', abrir:'Abrir volume',
      vazio:'Arquivo vazio', vazioTxt:'Próximo volume: jogo a definir.', partes:'O que tem em cada volume',
      p1t:'Detonado', p1:'Rota capítulo a capítulo, conquistas do RetroAchievements com onde e como pegar, sidequests, baús e o que não vender. Um guia estático: não registra nada de quem lê.',
      p2t:'Laboratório', p2:'Fichas que desmontam o jogo em antecedentes, respostas e consequências. Toda função é tratada como hipótese até haver observação compatível.',
      p3t:'Acervo', p3:'Edições do jogo, museu de imagens, vídeos, bastidores e a fonte de cada informação, com o que o guia ainda não confirmou.',
      met:'O método', metTxt:'A série parte de de Oliveira, Mazza e Neves Filho (2026), "Behavior analysis and game design: The contingencies of video game genres", publicado em acesso aberto na Perspectives on Behavior Science. O protocolo de leitura, as fichas e a taxonomia de evidência são extensões nossas, não instrumentos validados pelo artigo.',
      artigo:'Ler o artigo', cartilha:'Cartilha do Vol. 01', criacom:'Conhecer o CRIACOM',
      rod:'Página não oficial, sem vínculo com a SEGA, com o RetroAchievements ou com os titulares dos jogos analisados. Artes, marcas e capturas pertencem aos seus titulares. Construído com assistência de IA (Claude) e revisão humana.', langBtn:'EN', langLab:'Switch to English', skip:'Pular para os volumes'},
  en:{sub:'Behavioral Game Design', lead:'Video game guides built on an explicit Behavioral Game Design method. Each volume covers one game: a walkthrough for players who want to finish it and unlock everything, and a lab that shows why we keep playing.',
      sel:'Select a volume', dica:'Each slot is one volume of the series.', vol:'Vol.', campo:'available', abrir:'Open volume',
      vazio:'Empty file', vazioTxt:'Next volume: game to be announced.', partes:'What every volume contains',
      p1t:'Walkthrough', p1:'Chapter-by-chapter route, RetroAchievements with where and how to earn each one, side quests, chests and what not to sell. A static guide: it records nothing about its readers.',
      p2t:'Lab', p2:'Cards that take the game apart into antecedents, responses and consequences. Every function is treated as a hypothesis until there is a compatible observation.',
      p3t:'Archive', p3:'Game editions, an image museum, videos, behind the scenes and the source of every piece of information, with what the guide has not confirmed yet.',
      met:'The method', metTxt:'The series builds on de Oliveira, Mazza and Neves Filho (2026), "Behavior analysis and game design: The contingencies of video game genres", published open access in Perspectives on Behavior Science. The reading protocol, the cards and the evidence taxonomy are our own extensions, not instruments validated by the article.',
      artigo:'Read the article', cartilha:'Vol. 01 primer', criacom:'About CRIACOM',
      rod:'Unofficial page, not affiliated with SEGA, RetroAchievements or the owners of the games analysed. Artwork, trademarks and captures belong to their owners. Built with AI assistance (Claude) and human review.', langBtn:'PT', langLab:'Mudar para português', skip:'Skip to the volumes'}
};
const t = k => T[lang][k];
function retrato(a, px){ const [x, y, l] = a.crop, k = px / l; return `background-image:url(${a.src});background-size:${Math.round(a.w * k)}px auto;background-position:-${Math.round(x * k)}px -${Math.round(y * k)}px`; }
function render(){
  document.documentElement.lang = lang === 'en' ? 'en-US' : 'pt-BR';
  $('.skip').textContent = t('skip');
  $('#topo').innerHTML = `<a class="lab" href="https://criacom.github.io/" target="_blank" rel="noopener">${SP('emblema', 2)}<span><b>CRIACOM</b> · UEL</span></a>
    <button type="button" class="btn lang" id="lang" aria-label="${t('langLab')}">${t('langBtn')}</button>`;
  $('#abre').innerHTML = `<div class="in"><span class="emb" aria-hidden="true">${SP('emblema', 7)}</span>
    <h1><span class="ouro-txt">Detonados CRIACOM</span><span class="sub">${t('sub')}</span></h1>
    <p class="lead">${t('lead')}</p></div>`;
  const pxCap = matchMedia('(max-width:520px)').matches ? 84 : matchMedia('(max-width:860px)').matches ? 110 : 150;
  $('#selecao').innerHTML = `<div class="in"><h2>${t('sel')}</h2><p class="dica">${t('dica')}</p>
    <div class="slots">${S.volumes.map(v => `<a class="win ouro tabbed slot" href="${v.href}"><span class="tab">${t('vol')} ${String(v.n).padStart(2, '0')}</span>
      <span class="cap" style="${retrato(v.art, pxCap)}" role="img" aria-label="${esc(v.game)}"><small>${esc(v.art.credit)}</small></span>
      <span><span class="estado">${t('campo')}</span><span class="t">${esc(L(v.title))}</span><span class="meta">${esc(v.platform)}<br>${esc(L(v.ra))}</span><p>${esc(L(v.blurb))}</p></span>
      <span class="prog">
        <span class="btn pri" style="justify-self:start">${t('abrir')} ▶</span>
      </span></a>`).join('')}
      ${Array.from({length: S.emptySlots}, (_, i) => `<div class="win aco tabbed slot vazio"><span class="tab">${t('vol')} ${String(S.volumes.length + i + 1).padStart(2, '0')}</span><span class="cap" aria-hidden="true">${SP('bau', 3)}</span><span><span class="t">${t('vazio')}</span><p class="meta" style="margin:0">${t('vazioTxt')}</p></span></div>`).join('')}
    </div></div>`;
  $('#partes').innerHTML = `<div class="in"><h2>${t('partes')}</h2><div class="grade">
    ${[['bussola', 'p1'], ['frasco', 'p2'], ['lista', 'p3']].map(([ico, k]) => `<div class="win"><h3>${SP(ico, 2)}${t(k + 't')}</h3><p>${t(k)}</p></div>`).join('')}</div></div>`;
  $('#metodo').innerHTML = `<div class="in"><div class="win violeta tabbed"><span class="tab">${t('met')}</span><p>${t('metTxt')}</p>
    <div class="btns"><a class="btn pri" href="https://doi.org/10.1007/s40614-026-00528-x" target="_blank" rel="noopener">${t('artigo')} ↗</a><a class="btn" href="psg1/index.html#cartilha">${t('cartilha')}</a><a class="btn" href="https://criacom.github.io/" target="_blank" rel="noopener">${t('criacom')} ↗</a></div></div></div>`;
  $('#rodape').innerHTML = `<div class="in"><p><b style="color:var(--gold-hi);font:400 15px var(--f-pix)">CRIACOM: CRIAtividade &amp; COMportamento · UEL</b></p><p>${t('rod')}</p><p style="font:400 15px var(--f-pix);color:var(--gold-hi)">Partiu feroz!</p></div>`;
  $('#lang').onclick = () => { lang = lang === 'en' ? 'pt' : 'en'; render(); };
}
render();
let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(render, 150); });
})();
