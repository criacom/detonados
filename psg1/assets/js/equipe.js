/* Aba "Equipe": render a partir de window.EQUIPE (assets/data/equipe.data.js).
   app.js chama window.renderEquipe({lang, L, esc, placa, mediaById}) a cada render. */
(function(){
let lang = 'pt', L, esc, placa, mediaById;
let eqTimer = null, eqObs = null, eqIdx = 0, eqAuto = true;

function eqRefs(ids){
  return ids.map(id => `<a class="ref eq-ref" href="#eqf-${id}">${id}</a>`).join(' ');
}
function eqEv(keys){
  const E = window.EQUIPE.EV;
  return `<span class="eq-evs">${keys.map(k => `<span class="eq-ev eq-ev-${k}">${esc(L(E[k]))}</span>`).join('')}</span>`;
}
function eqLink(l){
  const [tipo, alvo, nome] = l;
  if(tipo === 'bgd') return `<a class="eq-ir" href="#bgd" data-bgd="${alvo}">${alvo} · ${esc(L(nome))}</a>`;
  if(tipo === 'bst') return `<a class="eq-ir" href="#bst-${alvo}">${esc(L(nome))}</a>`;
  return `<a class="eq-ir" href="${alvo}">${esc(L(nome))}</a>`;
}

/* ---------------------------------------------------- corredor de créditos (SVG) */
function eqCorredorSVG(){
  const en = lang === 'en';
  return `<svg class="eq-tela" viewBox="0 0 320 240" role="img" aria-labelledby="eq-tela-t">
    <title id="eq-tela-t">${en ? 'First-person corridor in the style of the 1987 game, with a staff name on the wall ahead' : 'Corredor em primeira pessoa no estilo do jogo de 1987, com um nome da equipe na parede à frente'}</title>
    <defs>
      <pattern id="eq-tijolo" width="24" height="12" patternUnits="userSpaceOnUse">
        <rect width="24" height="12" fill="#2C46B0"/><path d="M0 .5H24M0 6.5H24M.5 0V6M12.5 6V12" stroke="#101C5E" stroke-width="1"/><path d="M1 1.5H11M13 7.5H23" stroke="#5874E0" stroke-width="1"/>
      </pattern>
      <pattern id="eq-tijolo-esc" width="24" height="12" patternUnits="userSpaceOnUse">
        <rect width="24" height="12" fill="#1C2C7A"/><path d="M0 .5H24M0 6.5H24M.5 0V6M12.5 6V12" stroke="#0A1240" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="320" height="240" fill="#02040C"/>
    <polygon points="0,0 320,0 262,44 58,44" fill="#060A1E"/>
    <polygon points="0,240 320,240 262,196 58,196" fill="#0A0E22"/>
    <g class="eq-chao" stroke="#18205A" stroke-width="1"><path d="M30 218H290M45 207H275"/></g>
    <polygon points="0,0 58,44 58,196 0,240" fill="url(#eq-tijolo-esc)"/>
    <polygon points="320,0 262,44 262,196 320,240" fill="url(#eq-tijolo-esc)"/>
    <path d="M58 44V196M262 44V196" stroke="#6A86F0" stroke-width="1.5"/>
    <g class="eq-frente">
      <rect x="58" y="44" width="204" height="152" fill="url(#eq-tijolo)"/>
      <rect x="74" y="70" width="172" height="100" fill="#050818" stroke="#F3C94A" stroke-width="2"/>
      <text class="eq-cargo" x="160" y="96" text-anchor="middle"></text>
      <g class="eq-nomes"></g>
    </g>
  </svg>`;
}
function eqMostraNome(i, animar){
  const box = document.querySelector('#equipe-sec .eq-tela'); if(!box) return;
  const C = window.EQUIPE.CORREDOR, n = C.length;
  eqIdx = ((i % n) + n) % n;
  const [cargo, nomes] = C[eqIdx];
  box.querySelector('.eq-cargo').textContent = cargo;
  const g = box.querySelector('.eq-nomes'), y0 = 128 - (nomes.length - 1) * 11;
  g.innerHTML = nomes.map((nm, k) => `<text x="160" y="${y0 + k * 22}" text-anchor="middle">${esc(nm)}</text>`).join('');
  const cont = document.querySelector('#equipe-sec .eq-conta'); if(cont) cont.textContent = `${String(eqIdx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  const viva = document.querySelector('#equipe-sec .eq-viva'); if(viva && !eqAuto) viva.textContent = `${cargo}: ${nomes.join(', ')}`;
  const fr = box.querySelector('.eq-frente');
  if(animar && !matchMedia('(prefers-reduced-motion: reduce)').matches){ fr.classList.remove('anda'); void fr.getBoundingClientRect(); fr.classList.add('anda'); }
}
function eqAgenda(){
  clearInterval(eqTimer); eqTimer = null;
  if(!eqAuto || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  eqTimer = setInterval(() => {
    const sec = document.getElementById('equipe-sec');
    if(!sec || sec.offsetParent === null || document.hidden || !eqAgenda.visivel) return;
    eqMostraNome(eqIdx + 1, true);
  }, 3400);
}
function eqBotaoAuto(){
  const b = document.querySelector('#equipe-sec [data-eq="auto"]'); if(!b) return;
  const en = lang === 'en';
  b.setAttribute('aria-pressed', String(!eqAuto));
  b.textContent = eqAuto ? (en ? 'Pause' : 'Pausar') : (en ? 'Walk on its own' : 'Andar sozinho');
}

/* ---------------------------------------------------- página */
window.renderEquipe = function(ctx){
  ({lang, L, esc, placa, mediaById} = ctx);
  const sec = document.getElementById('equipe-sec'); if(!sec || !window.EQUIPE) return;
  const Q = window.EQUIPE, en = lang === 'en';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) eqAuto = false;
  const midia = (id, cls) => { const m = mediaById(id); if(!m) return '';
    return `<button type="button" class="eq-fig ${cls || ''}" data-media="${m.id}" aria-label="${esc(L(m.caption))}"><img class="${m.pixel ? 'px' : ''}" src="${m.src}" alt="${esc(L(m.caption))}" decoding="async"></button>`; };

  const navs = [['eq-origens', en ? 'How the contingencies were born' : 'Como as contingências nasceram'], ['eq-original', en ? 'The original' : 'O original'], ['eq-remake', en ? 'The remake' : 'O remake'], ['eq-ponte', en ? 'From original to remake' : 'Do original ao remake'], ['eq-entrevistas', en ? 'Interviews' : 'Entrevistas'], ['eq-brasil', en ? 'Brazil and the fans' : 'Brasil e fãs'], ['eq-fontes', en ? 'Credits and sources' : 'Créditos e fontes']];

  sec.innerHTML = `
  <header class="eq-hero" id="eq-topo">
    <div class="in eq-hero-in">
      <div class="eq-hero-txt">
        <h2 class="eq-tit">${en ? 'The engineers of the contingencies' : 'Os engenheiros das contingências'}</h2>
        <p class="eq-sub">${en ? 'Two generations of developers, one solar system.' : 'Duas gerações de desenvolvedores, um mesmo sistema solar.'}</p>
        <p class="eq-lede">${en
          ? 'In 1987 a small Sega team made <i>Phantasy Star</i>: science fiction and fantasy, first-person labyrinths and animated monsters. Sixteen years later, Japan Art Media rebuilt that adventure for the PlayStation 2 in the SEGA AGES 2500 line. The remake kept the story and the three planets, redrew everything and widened the game\'s systems. This page is about the people behind both versions, and about where the rules you obey while playing came from.'
          : 'Em 1987, uma pequena equipe da Sega fez <i>Phantasy Star</i>: ficção científica e fantasia, labirintos em primeira pessoa e monstros animados. Dezesseis anos depois, a Japan Art Media reconstruiu a aventura para o PlayStation 2, na linha SEGA AGES 2500. O remake manteve a história e os três planetas, redesenhou tudo e ampliou os sistemas de jogo. Esta página é sobre as pessoas por trás das duas versões, e sobre de onde vieram as regras que você obedece enquanto joga.'}</p>
        <dl class="eq-datas">
          <div class="eq-d87"><dt>1987</dt><dd>${en ? 'SEGA Mark III / Master System · 20 December 1987, Japan' : 'SEGA Mark III / Master System · 20 de dezembro de 1987, Japão'}</dd></div>
          <div class="eq-d03"><dt>2003</dt><dd>${en ? 'PlayStation 2 · 28 August 2003, Japan · SEGA AGES 2500 Vol. 1' : 'PlayStation 2 · 28 de agosto de 2003, Japão · SEGA AGES 2500 Vol. 1'}</dd></div>
        </dl>
      </div>
      <figure class="eq-corredor">
        <div class="eq-moldura">${eqCorredorSVG()}</div>
        <div class="eq-ctl">
          <button type="button" class="eq-bt" data-eq="ant" aria-label="${en ? 'Previous name' : 'Nome anterior'}">◀</button>
          <span class="eq-conta" aria-hidden="true"></span>
          <button type="button" class="eq-bt" data-eq="prox" aria-label="${en ? 'Next name' : 'Próximo nome'}">▶</button>
          <button type="button" class="eq-bt eq-bt-txt" data-eq="auto" aria-pressed="false"></button>
        </div>
        <p class="sr eq-viva" aria-live="polite"></p>
        <figcaption>${en
          ? 'At the end of the 1987 game, the credits are a labyrinth with the staff\'s names on the walls. This is a reconstruction: names as given in transcriptions of the staff roll, which may differ slightly from the screen.'
          : 'No fim do jogo de 1987, os créditos são um labirinto com os nomes da equipe nas paredes. Isto é uma reconstituição: os nomes seguem transcrições do staff roll e podem variar um pouco em relação à tela.'} ${eqRefs(['S25', 'S30'])}</figcaption>
      </figure>
    </div>
    <nav class="in eq-indice" aria-label="${en ? 'On this page' : 'Nesta página'}">${navs.map(([id, nm]) => `<a href="#${id}">${esc(nm)}</a>`).join('')}</nav>
  </header>

  <div class="in eq-corpo">
    <aside class="eq-legenda" aria-label="${en ? 'Evidence labels' : 'Rótulos de evidência'}">
      <p>${en ? 'Each statement on this page carries the kind of evidence behind it:' : 'Cada afirmação desta página leva o tipo de evidência que a sustenta:'}</p>
      ${eqEv(['credito', 'depoimento', 'cruzamento', 'aberta', 'bgd'])}
      <p class="eq-leg-nota">${en ? 'A credit names a role, not authorship of every system. Behavioural readings are ours, not the developers\'.' : 'Um crédito diz a função, não a autoria de cada sistema. As leituras comportamentais são nossas, não dos desenvolvedores.'}${en ? ' The English text was written from the Portuguese and still awaits editorial review.' : ''}</p>
    </aside>

    <section class="eq-bloco" id="eq-origens" aria-labelledby="eq-origens-t">
      ${placa('eq-origens', en ? 'How the contingencies were born' : 'Como as contingências nasceram')}
      <p class="sec-lead">${en
        ? 'A game is a set of arranged contingencies: if you do this, in this situation, that follows. Somebody decided each of those "ifs". The 1987 team left enough testimony to trace some of them back to a person and a reason.'
        : 'Um jogo é um conjunto de contingências arranjadas: se você faz isto, nesta situação, acontece aquilo. Alguém decidiu cada um desses "se". A equipe de 1987 deixou depoimentos suficientes para ligar alguns deles a uma pessoa e a um motivo.'}</p>
      <div class="eq-origens">${Q.ORIGENS.map(o => `
        <article class="eq-or" id="eq-o-${o.id}">
          <h3>${esc(L(o.tit))}</h3>
          <p class="eq-quem">${esc(o.quem)}</p>
          <p>${esc(L(o.fato))}</p>
          <p class="eq-src">${eqEv(['depoimento'])} ${eqRefs(o.fontes)}</p>
          ${o.leitura ? `<div class="eq-leitura"><span class="eq-ev eq-ev-bgd">${esc(L(Q.EV.bgd))}</span><p>${esc(L(o.leitura))}</p></div>` : ''}
          ${o.links.length ? `<p class="eq-irs">${o.links.map(eqLink).join('')}</p>` : ''}
        </article>`).join('')}</div>
    </section>

    <section class="eq-bloco eq-era87" id="eq-original" aria-labelledby="eq-original-t">
      ${placa('eq-original', en ? 'The original' : 'O original', '1987')}
      <div class="eq-intro">
        ${midia('MS-TITULO', 'eq-intro-img')}
        <div>
          <h3 class="eq-h3">${en ? 'One room for everyone' : 'Uma sala para todos'}</h3>
          <p>${en
            ? 'The core team was small, and the jobs overlapped. In 1993 Morimoto remembered that sound, planning and programming shared one room. The staff roll is longer: it also lists technical support, design and testing. Almost everyone appears under a nickname, as was common at Sega then.'
            : 'O núcleo era pequeno e as funções se misturavam. Em 1993, Morimoto lembrou que som, planejamento e programação dividiam uma única sala. O staff roll é mais longo: registra também apoio técnico, design e testes. Quase todos aparecem com apelido, como era comum na Sega daquela época.'} ${eqRefs(['S03', 'S25'])}</p>
        </div>
      </div>
      <div class="eq-cards">${Q.ORIGINAL.map(p => `
        <article class="eq-card eq-c87" id="eq-p-${p.id}">
          <p class="eq-cargo-l">${esc(p.cargo)}</p>
          <p class="eq-alc">${esc(p.alc)}</p>
          <h4>${esc(p.nome)} <span lang="ja">${p.jp}</span></h4>
          <p>${esc(L(p.txt))}</p>
          <p class="eq-src">${eqEv(p.ev)} ${eqRefs(p.fontes)}</p>
          ${p.link ? `<p class="eq-irs"><a class="eq-ir" href="${p.link[0]}">${esc(L(p.link[1]))}</a></p>` : ''}
        </article>`).join('')}</div>
      <details class="eq-det">
        <summary>${en ? 'Other nicknames in the staff roll' : 'Outros apelidos do staff roll'}</summary>
        <div class="scroll"><table><thead><tr><th>${en ? 'Nickname' : 'Apelido'}</th><th>${en ? 'Credit' : 'Crédito'}</th><th>${en ? 'Identity' : 'Identidade'}</th></tr></thead>
        <tbody>${Q.PSEUDONIMOS.map(([a, c, id, ev]) => `<tr><td class="eq-px">${esc(a)}</td><td>${esc(c)}</td><td>${esc(L(id))} ${eqEv([ev])}</td></tr>`).join('')}</tbody></table></div>
        <p class="leg">${en ? 'Spellings vary between transcriptions; the screen of the edition used is what counts.' : 'A grafia varia entre transcrições; vale a que aparece na tela da edição usada.'} ${eqRefs(['S25', 'S30'])}</p>
      </details>
    </section>

    <section class="eq-bloco eq-era03" id="eq-remake" aria-labelledby="eq-remake-t">
      ${placa('eq-remake', en ? 'The remake' : 'O remake', '2003')}
      <div class="eq-intro">
        ${midia('ART-TITULO', 'eq-intro-img')}
        <div>
          <h3 class="eq-h3">${en ? 'A new team for Algol' : 'Uma nova equipe para Algol'}</h3>
          <p>${en
            ? 'The SEGA AGES 2500 line sold Sega classics at 2,500 yen. In 2004 Kagasei Shimomura explained how the work was split: Sega licensed and supervised the games and sold them through its network, while D3 Publisher, which founded the line\'s company together with Sega, coordinated development. Japan Art Media made the game; Sonic Team redrew the characters and painted the box; XEBEC made the event scenes.'
            : 'A linha SEGA AGES 2500 vendia clássicos da Sega a 2.500 ienes. Em 2004, Kagasei Shimomura explicou a divisão do trabalho: a Sega licenciava e supervisionava os jogos e os vendia pela sua rede, e a D3 Publisher, que fundou com a Sega a empresa da linha, coordenava o desenvolvimento. A Japan Art Media fez o jogo; o Sonic Team redesenhou os personagens e pintou a caixa; a XEBEC fez as cenas de evento.'} ${eqRefs(['S09', 'S06'])}</p>
          <ol class="eq-fluxo">${Q.ESTRUTURA.map(([n, d, f]) => `<li><b>${esc(n)}</b><span>${esc(L(d))}</span></li>`).join('')}</ol>
        </div>
      </div>
      <div class="eq-cards eq-cards03">${Q.REMAKE.map(p => `
        <article class="eq-card eq-c03${p.media ? ' com-img' : ''}" id="eq-p-${p.id}">
          ${p.media ? midia(p.media, 'eq-card-img') : ''}
          <div class="eq-card-txt">
            <p class="eq-cargo-l">${esc(p.cargo)}</p>
            <h4>${esc(p.nome)} <span lang="ja">${p.jp}</span></h4>
            <p class="eq-casa">${esc(L(p.casa))}</p>
            <p>${esc(L(p.txt))}</p>
            <p class="eq-src">${eqEv(p.ev)} ${eqRefs(p.fontes)}</p>
          </div>
        </article>`).join('')}</div>
      <div class="eq-lacuna">
        <h3 class="eq-h3">${en ? 'A gap worth knowing' : 'Uma lacuna importante'}</h3>
        <p>${en
          ? 'The credits list the JAM staff under Game Production, but name no director for the remake, no writer of the new dialogue, no designer of the new systems, no one for the balancing. Those decisions are in the game, and the names are not on record.'
          : 'Os créditos põem a equipe da JAM em Game Production, mas não nomeiam quem dirigiu o remake, quem escreveu os diálogos novos, quem desenhou os sistemas novos nem quem balanceou o jogo. Essas decisões estão no jogo; os nomes não estão registrados.'} ${eqRefs(['S06'])}</p>
      </div>
      <details class="eq-det">
        <summary>${en ? 'Remake credits (selection, checked against the transcription)' : 'Créditos do remake (seleção conferida na transcrição)'}</summary>
        <div class="scroll"><table><thead><tr><th>${en ? 'Credit' : 'Crédito'}</th><th>${en ? 'Names' : 'Nomes'}</th></tr></thead>
        <tbody>${Q.CREDITOS.map(([c, ns]) => `<tr><td>${esc(c)}</td><td>${ns.map(esc).join('<br>')}</td></tr>`).join('')}</tbody></table></div>
        <p class="leg">${en ? 'Checked on 28/11/2026 against the Japanese transcription; romanisations follow the editorial dossier. The full roll also has marketing, finishing, advertising and packaging staff.' : 'Conferido em 28/11/2026 na transcrição japonesa; as romanizações seguem o dossiê editorial. O staff roll completo tem ainda marketing, acabamento, publicidade e embalagem.'} ${eqRefs(['S06'])}</p>
        <h4 class="eq-h4">${en ? 'Names found only in secondary transcriptions' : 'Nomes que só aparecem em transcrições secundárias'}</h4>
        <div class="scroll"><table><tbody>${Q.SECUNDARIOS.map(([pt, e, n]) => `<tr><td>${esc(en ? e : pt)}</td><td lang="ja">${esc(n)}</td></tr>`).join('')}</tbody></table></div>
        <p class="leg">${en ? 'Not checked in this review. Kanji are kept where romanisations disagree.' : 'Não conferidos nesta revisão. Mantemos os kanji onde as romanizações divergem.'} ${eqRefs(['S06b'])}</p>
      </details>
    </section>

    <section class="eq-bloco" id="eq-ponte" aria-labelledby="eq-ponte-t">
      ${placa('eq-ponte', en ? 'From original to remake' : 'Do original ao remake')}
      <div class="eq-agradece">
        <div>
          <h3 class="eq-h3">${en ? 'Two names from 1987 in the 2003 Special Thanks' : 'Dois nomes de 1987 no Special Thanks de 2003'}</h3>
          <ul>${Q.AGRADECE.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
          <p>${en
            ? 'The same list also thanks Toru Yoshida (OVERWORKS), who took part in the 1993 conversation about the series. A thank-you is not supervision. Nothing in the credits says the 1987 team oversaw the remake. And in 2018 Kodama recalled that she had resisted the remake quite strongly; Shimomura was the one in charge of it at Sega.'
            : 'A mesma lista agradece Toru Yoshida (OVERWORKS), que participou da conversa de 1993 sobre a série. Agradecimento não é supervisão. Nada nos créditos diz que a equipe de 1987 acompanhou o remake. E em 2018 Kodama lembrou que resistiu com bastante força à ideia do remake, que na Sega estava a cargo de Shimomura.'} ${eqRefs(['S06', 'S04'])}</p>
        </div>
        <blockquote class="eq-cit"><p lang="ja">かなり強く抵抗したんですよね</p><footer>${en ? 'Rieko Kodama, 2018: "I resisted quite strongly."' : 'Rieko Kodama, 2018: "Resisti com bastante força."'} ${eqRefs(['S04'])}</footer></blockquote>
      </div>
      <p class="sec-lead">${en
        ? 'What changes when a new team rebuilds an old adventure? Beyond the look, the occasions for acting change, and so do the consequences programmed for each choice. The table below is our reading of the game\'s architecture; the effects on players are hypotheses, not demonstrated data.'
        : 'O que muda quando uma nova equipe reconstrói uma aventura antiga? Além da aparência, mudam as ocasiões para agir e as consequências programadas para cada escolha. A tabela abaixo é a nossa leitura da arquitetura do jogo; os efeitos sobre quem joga são hipóteses, não dados demonstrados.'}</p>
      <div class="scroll eq-comp"><table>
        <thead><tr><th>${en ? 'System' : 'Sistema'}</th><th>1987</th><th>2003</th><th>${en ? 'BGD question' : 'Questão BGD'}</th></tr></thead>
        <tbody>${Q.COMPARA.map(([s, a, b, q, bgd]) => `<tr><th scope="row">${esc(L(s))}</th><td>${esc(L(a))}</td><td>${esc(L(b))}</td><td>${esc(L(q))} <a class="eq-ir" href="#bgd" data-bgd="${bgd}">${bgd}</a></td></tr>`).join('')}</tbody>
      </table></div>
    </section>

    <section class="eq-bloco" id="eq-entrevistas" aria-labelledby="eq-entrevistas-t">
      ${placa('eq-entrevistas', en ? 'Interviews to read' : 'Entrevistas para ler')}
      <ol class="eq-ents">${Q.ENTREVISTAS.map(([ano, tit, quem, url, txt]) => `
        <li><span class="eq-ano">${ano}</span><div><a href="${url}" target="_blank" rel="noopener">${esc(tit)} ↗</a><span class="eq-ent-q">${esc(L(quem))}</span><p>${esc(L(txt))}</p></div></li>`).join('')}</ol>
    </section>

    <section class="eq-bloco" id="eq-brasil" aria-labelledby="eq-brasil-t">
      ${placa('eq-brasil', en ? 'Brazil and the fans' : 'Brasil e fãs')}
      <div class="eq-intro">
        ${midia('MS-CAPA', 'eq-intro-img eq-capa')}
        <div>
          <p>${en
            ? 'Tec Toy localised the original into Portuguese in 1991. The Brazilian manual, scanned and kept by Gazeta de Algol, is a rich source for that story. The names of the original translators are not documented in the sources we consulted.'
            : 'A Tec Toy localizou o original para o português em 1991. O manual brasileiro, digitalizado e guardado pela Gazeta de Algol, é uma fonte rica para essa história. Os nomes dos tradutores originais não aparecem nas fontes que consultamos.'} ${eqRefs(['S34'])}</p>
          <p>${en
            ? 'The 2003 remake was never released in the West and received unofficial translations. Gazeta de Algol records Jorge Chernicharo, Orakio Rob, RodolfoRG and Ignitz on the Portuguese project, whose version 0.9 came out on 20/12/2015. On the English side, earlier work by Kyence and FlamePurge preceded the modern retranslation at PS Cave: v3.02 on 15/09/2025, v3.03 on 10/04/2026. This guide follows v3.02. These fans are not part of the official 2003 team.'
            : 'O remake de 2003 não saiu no Ocidente e ganhou traduções não oficiais. A Gazeta de Algol registra Jorge Chernicharo, Orakio Rob, RodolfoRG e Ignitz no projeto em português, cuja versão 0.9 saiu em 20/12/2015. Em inglês, os trabalhos de Kyence e FlamePurge vieram antes da retradução moderna do PS Cave: v3.02 em 15/09/2025, v3.03 em 10/04/2026. Este guia segue a v3.02. Esses fãs não fazem parte da equipe oficial de 2003.'} ${eqRefs(['S35', 'S36'])}</p>
          <p class="eq-irs"><a class="eq-ir" href="#acervo/edicoes">${en ? 'Compare the three editions' : 'Comparar as três edições'}</a><a class="eq-ir" href="#acervo/museu">${en ? 'Museum of Algol' : 'Museu de Algol'}</a><a class="eq-ir" href="#homenagem">${en ? 'Those who came before us' : 'Aos que vieram antes de nós'}</a></p>
        </div>
      </div>
    </section>

    <section class="eq-bloco" id="eq-fontes" aria-labelledby="eq-fontes-t">
      ${placa('eq-fontes', en ? 'Credits and sources' : 'Créditos e fontes')}
      <p class="leg">${en ? 'Sources marked "checked" were reread on 28/11/2026. The others come from the editorial dossier and still need checking. Game art and screenshots belong to their owners; this page does not reproduce portraits.' : 'As fontes marcadas como "conferida" foram relidas em 28/11/2026. As demais vêm do dossiê editorial e ainda precisam de conferência. Arte e capturas pertencem aos seus titulares; esta página não reproduz retratos.'}</p>
      <ul class="eq-fts">${Q.FONTES.map(([id, nm, url, ok]) => `<li id="eqf-${id}"><span class="eq-fid">${id}</span><a href="${url}" target="_blank" rel="noopener">${esc(nm)} ↗</a><span class="eq-ok ${ok ? 'sim' : 'nao'}">${ok ? (en ? 'checked' : 'conferida') : (en ? 'to check' : 'a conferir')}</span></li>`).join('')}</ul>
    </section>
  </div>`;

  sec.querySelectorAll('[data-eq]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.eq;
    if(a === 'auto'){ eqAuto = !eqAuto; eqBotaoAuto(); eqAgenda(); return; }
    eqAuto = false; eqBotaoAuto(); eqAgenda();
    eqMostraNome(eqIdx + (a === 'prox' ? 1 : -1), true);
  }));
  const tela = sec.querySelector('.eq-moldura');
  tela.addEventListener('pointerenter', () => { eqAgenda.visivel = false; });
  tela.addEventListener('pointerleave', () => { eqAgenda.visivel = true; });
  if(eqObs) eqObs.disconnect();
  eqObs = new IntersectionObserver(es => { eqAgenda.visivel = es[0].isIntersecting; }, {threshold:.4});
  eqObs.observe(tela);
  eqMostraNome(eqIdx, false); eqBotaoAuto(); eqAgenda();
}
})();
