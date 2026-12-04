/* Aba "Extras" e box de destaque no fim da Início. Lê window.EXTRAS (assets/data/extras.data.js).
   app.js chama window.renderExtras({lang, L, esc, placa}) a cada render. */
(function(){
let lang = 'pt', L, esc, placa;
const X = () => window.EXTRAS;
const tem = id => X().PUBLICAR_ARTES && X().ARTES[id];

function arte(id, cls, extra){
  const a = tem(id); if(!a) return '';
  return `<button type="button" class="ex-arte ${cls || ''}" data-exarte="${id}" aria-label="${esc(L(a.cap))}"${extra || ''}><img src="${a.src}" width="${a.w}" height="${a.h}" alt="${esc(L(a.cap))}" loading="lazy" decoding="async">${a.sec ? `<span class="ex-nsec" aria-hidden="true">${a.sec}</span>` : ''}</button>`;
}
function figura(id, cls){
  const a = tem(id); if(!a) return '';
  return `<figure class="ex-fig ${cls || ''}">${arte(id)}<figcaption>${esc(L(a.cap))}</figcaption></figure>`;
}
function lightbox(id){
  const a = X().ARTES[id]; if(!a) return;
  let d = document.getElementById('ex-lb');
  if(!d){ d = document.createElement('dialog'); d.id = 'ex-lb'; d.className = 'ex-lb'; document.body.appendChild(d);
    d.addEventListener('click', e => { if(e.target === d || e.target.closest('[data-exfecha]')) d.close(); }); }
  const en = lang === 'en';
  d.setAttribute('aria-label', L(a.cap));
  d.innerHTML = `<figure><img src="${a.src}" alt="${esc(L(a.cap))}"><figcaption><b>${esc(L(a.cap))}</b><span>${esc(L(X().CRED))}</span></figcaption></figure><button type="button" class="ex-lb-x" data-exfecha aria-label="${en ? 'Close' : 'Fechar'}">✕</button>`;
  d.showModal();
}

/* ---------------------------------------------------- box da Início */
function boxHome(){
  const en = lang === 'en', E = X();
  return `<div class="in">
    <article class="ex-box" aria-labelledby="ex-box-t">
      <div class="ex-box-pilha" aria-hidden="${tem('pdf001-01') ? 'false' : 'true'}">
        ${arte('pdf012-01', 'ex-p ex-p1', ' tabindex="-1"')}
        ${arte('pdf120-01', 'ex-p ex-p2', ' tabindex="-1"')}
        ${arte('pdf073-01', 'ex-p ex-p3', ' tabindex="-1"')}
        ${arte('pdf001-01', 'ex-p ex-capa')}
      </div>
      <div class="ex-box-txt">
        <p class="ex-selo"><span>Extra</span>${en ? 'Gamebook, 1989' : 'Livro-jogo, 1989'}</p>
        <h2 id="ex-box-t" class="ex-box-tit">Alisa's Adventure</h2>
        <p class="ex-box-sub">${en ? 'A paper adventure: the 1987 RPG reinvented as a gamebook, and one of the rarest pieces of the series.' : 'Uma aventura de papel: o RPG de 1987 reinventado como livro-jogo, e uma das peças mais raras da série.'}</p>
        <ul class="ex-nums">${[['420', en ? 'sections' : 'seções'], ['3', en ? 'planets' : 'planetas'], ['19', en ? 'endings' : 'desfechos']].map(([n, r]) => `<li><b>${n}</b><span>${r}</span></li>`).join('')}</ul>
        <ul class="ex-box-lista">
          <li>${en ? 'Meet the book and the fans who rescued it.' : 'Conheça o livro e os fãs que o resgataram.'}</li>
          <li>${en ? 'See how an RPG is played without a console.' : 'Descubra como se joga um RPG sem console.'}</li>
          <li>${en ? 'Explore the illustrations and what changes from the game.' : 'Explore as ilustrações e o que muda em relação ao jogo.'}</li>
        </ul>
        <div class="ex-box-cta"><a class="ex-bt" href="#extras/alisa">${en ? 'Read the dossier' : 'Ler o dossiê'}</a><span class="ex-breve">${en ? 'Portuguese web edition: project under study' : 'Edição web em português: projeto em estudo'}</span></div>
      </div>
    </article>
  </div>`;
}

/* ---------------------------------------------------- página Extras */
function pagina(){
  const en = lang === 'en', E = X();
  const navs = [['ex-obra', en ? 'The book' : 'A obra'], ['ex-resgate', en ? 'The rescue' : 'O resgate'], ['ex-autores', en ? 'Author and illustrator' : 'Autor e ilustrador'], ['ex-jogar', en ? 'How to play' : 'Como jogar'], ['ex-galeria', en ? 'Gallery' : 'Galeria'], ['ex-leitura', en ? 'Guided reading' : 'Leitura guiada'], ['ex-bgd', 'Behavioral Game Design'], ['ex-breve', en ? 'Coming soon' : 'Em breve'], ['ex-refs', en ? 'References' : 'Referências']];
  const spo = (sum, corpo) => `<details class="ex-spoiler"><summary><span class="ex-spo-tag">${en ? 'Spoilers' : 'Spoilers'}</span>${sum}</summary><div class="ex-spo-in">${corpo}</div></details>`;
  const tabela = (cab, linhas, cls) => `<div class="scroll"><table class="ex-tab ${cls || ''}"><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${linhas.join('')}</tbody></table></div>`;

  return `<div class="in">${placa('extras', 'Extras', en ? 'Rare material and side stories from Algol' : 'Material raro e histórias paralelas de Algol')}</div>
  <article class="ex-dossie" id="alisa-adventure" aria-labelledby="ex-tit" lang="${en ? 'en' : 'pt-BR'}">
    <header class="ex-hero">
      <div class="in ex-hero-in">
        ${tem('pdf001-01') ? `<div class="ex-hero-capa">${arte('pdf001-01', 'ex-livro')}</div>` : ''}
        <div class="ex-hero-txt">
          <p class="ex-selo"><span>Extra 01</span>${en ? 'Gamebook, 1989' : 'Livro-jogo, 1989'}</p>
          <h2 id="ex-tit" class="ex-tit">Alisa's Adventure</h2>
          <p class="ex-sub">${en ? 'A paper adventure. The 1987 RPG reinvented as a gamebook in 1989.' : 'A aventura de papel. O RPG de 1987 reinventado como livro-jogo em 1989.'}</p>
          <p class="ex-lede">${en
            ? 'In 1989, two years after <i>Phantasy Star</i> came out, the writer Mitsutaka Ode and the illustrator Kunio Aoki took Alisa Landale\'s adventure to paper. The book does not just retell the plot: the reader plays, makes decisions, tracks resources, looks up a combat table and follows alternative paths. It is a rare case of game design systems carried from one medium to another.'
            : 'Em 1989, dois anos depois da estreia de <i>Phantasy Star</i>, o escritor Mitsutaka Ode e o ilustrador Kunio Aoki levaram a aventura de Alisa Landale para o papel. O livro não se limita a recontar o enredo: o leitor joga, decide, controla recursos, consulta uma tabela de combate e percorre caminhos alternativos. É um caso raro de sistemas de game design levados de uma mídia para outra.'}</p>
          <p class="ex-nota">${en
            ? 'The object here is the 1989 gamebook, not the script of the 2003 remake; the differences are part of the interest. The guided reading and the comparisons contain spoilers and stay closed until you open them.'
            : 'O objeto aqui é o livro-jogo de 1989, não o roteiro do remake de 2003; as diferenças fazem parte do interesse. A leitura guiada e as comparações têm spoilers e ficam fechadas até você abrir.'}</p>
        </div>
      </div>
      <nav class="in ex-indice" aria-label="${en ? 'In this dossier' : 'Neste dossiê'}">${navs.map(([id, nm]) => `<a href="#${id}">${esc(nm)}</a>`).join('')}</nav>
    </header>

    <div class="in ex-corpo">
      <section id="ex-obra" class="ex-sec" aria-labelledby="ex-obra-h">
        <h3 id="ex-obra-h" class="ex-h">${en ? 'Meet the book' : 'Conheça a obra'}</h3>
        <div class="ex-dois">
          <dl class="ex-ficha">${E.FICHA.map(([k, v]) => `<div><dt>${esc(L(k))}</dt><dd>${esc(L(v))}</dd></div>`).join('')}</dl>
          <div>
            <ul class="ex-nums ex-nums-g">${E.NUMEROS.map(([n, r]) => `<li><b>${n}</b><span>${esc(L(r))}</span></li>`).join('')}</ul>
            <p>${en
              ? 'The copy examined has 270 digital pages. Of the 19 terminal sections, 17 are defeats, one is sacrificial and one is happy. All 420 sections can be reached in the text graph if state requirements are ignored, and that caveat matters: being connected is not the same as being playable, and the number of endings says nothing about how likely each one is.'
              : 'O exemplar analisado tem 270 páginas digitais. Das 19 seções terminais, 17 são derrotas, uma é sacrificial e uma é feliz. As 420 seções são alcançáveis no grafo do texto se ignorarmos os requisitos de estado, e a ressalva importa: estar conectado não é o mesmo que ser jogável, e o número de finais não diz nada sobre a chance de chegar a cada um.'}</p>
          </div>
        </div>
      </section>

      <section id="ex-resgate" class="ex-sec" aria-labelledby="ex-resgate-h">
        <h3 id="ex-resgate-h" class="ex-h">${en ? 'Rescuing an adventure' : 'A aventura de resgatar uma aventura'}</h3>
        <div class="ex-prosa">
          <p>${en
            ? 'The English translation has its own story. In the preface, Lala recounts that in 2009 Orakio Rob managed to get copies of the Futabasha gamebooks, already hard to find. The scans stirred the fan community. With early help from Skymandr, she translated around 320 sections and then stopped. Files and part of what had been published were lost when the old host failed around 2014. In 2020 the Wayback Machine brought back most of the work, and the Esper Mansion community encouraged her to finish. The edition consulted was printed in 2024.'
            : 'A tradução inglesa tem sua própria história. No prefácio, Lala conta que em 2009 Orakio Rob conseguiu exemplares dos livros-jogos da Futabasha, já difíceis de achar. Os scans mobilizaram a comunidade de fãs. Com a ajuda inicial de Skymandr, ela traduziu cerca de 320 seções e parou. Arquivos e parte do que tinha sido publicado se perderam quando a antiga hospedagem caiu, por volta de 2014. Em 2020, a Wayback Machine devolveu a maior parte do trabalho, e a comunidade Esper Mansion incentivou a conclusão. A edição consultada foi impressa em 2024.'}</p>
          <p>${en
            ? 'It is a case of cultural preservation spread across many hands, with a Brazilian part in it: Gazeta de Algol supplied the scans of the Japanese edition that the work was based on. The fan archive and the translator get the credit here; they are not the rights holders of the original book.'
            : 'É um caso de preservação cultural distribuída, com participação brasileira: a Gazeta de Algol forneceu os scans da edição japonesa que serviram de base ao trabalho. O arquivo de fãs e a tradutora recebem aqui o crédito; não são os detentores dos direitos da obra original.'}</p>
          <ul class="ex-links">${E.LINKS.map(([n, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a><span>${esc(L(d))}</span></li>`).join('')}</ul>
        </div>
      </section>

      <section id="ex-autores" class="ex-sec" aria-labelledby="ex-autores-h">
        <h3 id="ex-autores-h" class="ex-h">${en ? 'Author and illustrator' : 'Autor e ilustrador'}</h3>
        <div class="ex-autores">
          <div>
            <h4 class="ex-h4">Mitsutaka Ode</h4>
            <p>${en
              ? 'In the afterword, Ode says he was born in 1961 in Furano, Hokkaido. While writing <i>Alisa\'s Adventure</i> he was also working on the comedy <i>Momotarou Dentetsu</i>, and he reckons his Phantasy Star story came out about 90% serious and 10% comic. He singles out the mix of robots, high-tech weapons and spaceships with dragons, swords and sorcery, as well as the animated labyrinths and the ending of the 1987 RPG.'
              : 'No posfácio, Ode conta que nasceu em 1961, em Furano, Hokkaido. Enquanto escrevia <i>Alisa\'s Adventure</i>, trabalhava também na comédia <i>Momotarou Dentetsu</i>, e calcula que sua história de Phantasy Star saiu uns 90% séria e 10% cômica. Destaca a mistura de robôs, armas tecnológicas e naves com dragões, espadas e feitiçaria, além da animação dos labirintos e do final do RPG de 1987.'}</p>
            <p>${en
              ? 'The afterword is also a snapshot of the series in transition: Ode mentions the coming Mega Drive release and says he is looking forward to playing the sequel. That is a fan\'s expectation, not evidence that he took part in making the games.'
              : 'O posfácio também registra a série em transição: Ode menciona o lançamento que viria para Mega Drive e diz que espera jogar a continuação. É uma expectativa de fã, não prova de que ele tenha participado do desenvolvimento dos jogos.'}</p>
            <h5 class="ex-h5">${en ? 'The writer\'s declared influences' : 'As influências que o escritor declara'}</h5>
            ${tabela([en ? 'Author' : 'Autor', en ? 'Work' : 'Obra', en ? 'What Ode took from it' : 'O que Ode aponta'], E.INSPIRA.map(([a, o, r]) => `<tr><td>${esc(a)}</td><td><i>${esc(o)}</i></td><td>${esc(L(r))}</td></tr>`))}
            <p class="ex-aviso">${en ? 'These are influences Ode declares for his adaptation. They are not evidence that the 1987 game team used the same sources.' : 'São influências que Ode declara sobre a sua adaptação. Não indicam que a equipe do jogo de 1987 tenha usado as mesmas fontes.'}</p>
          </div>
          <div>
            <h4 class="ex-h4">Kunio Aoki</h4>
            <div class="ex-retratos">${figura('pdf024-01')}${figura('pdf025-01')}</div>
            <p>${en
              ? 'Aoki is the credited illustrator, and Ode thanks him in the afterword by his nickname, Kuny Noone. The name also turns up in the Paseo animal market: in sections 3, 36 and 77 there are two merchants called Kuny Noone. Given the nickname, it reads as an in-joke about the artist, though the book never says the merchants are portraits of him.'
              : 'Aoki é o ilustrador creditado, e Ode lhe agradece no posfácio pelo apelido Kuny Noone. O nome também aparece no mercado de animais de Paseo: nas seções 3, 36 e 77 há dois comerciantes chamados Kuny Noone. Pelo apelido, dá para ler o episódio como uma piada interna sobre o artista, embora o livro nunca diga que os comerciantes sejam retratos dele.'}</p>
            <p>${en
              ? 'His line gives body to moments the 1987 game shows in other ways: characters talk and react, violence and humour get a face, and the worlds get illustrated maps. Kunio Aoki is not Chieko Aoki, of the original development team; nothing in this copy points to a family tie.'
              : 'O traço dele dá corpo a momentos que o jogo de 1987 mostra de outro jeito: os personagens conversam e reagem, a violência e o humor ganham rosto, e os mundos ganham mapas ilustrados. Kunio Aoki não é Chieko Aoki, da equipe de desenvolvimento do original; nada neste exemplar sugere parentesco.'} <a href="#eq-p-aoki">${en ? 'Who was Chieko Aoki' : 'Quem foi Chieko Aoki'}</a></p>
          </div>
        </div>
      </section>

      <section id="ex-jogar" class="ex-sec" aria-labelledby="ex-jogar-h">
        <h3 id="ex-jogar-h" class="ex-h">${en ? 'How to play with a copy of the book' : 'Como jogar com um exemplar do livro'}</h3>
        <div class="ex-prosa">
          <p>${en
            ? 'The prologue sends you to section 1. From there the reading does not go in numerical order: each section names the next number according to a choice, a combat result, an item or an earlier record. The reader keeps an <i>Action Chart</i>.'
            : 'O prólogo manda para a seção 1. Dali em diante a leitura não segue a ordem dos números: cada seção indica a próxima conforme uma escolha, o resultado de um combate, um item ou um registro anterior. O leitor mantém uma ficha, a <i>Action Chart</i>.'}</p>
        </div>
        ${tabela([en ? 'Resource' : 'Recurso', en ? 'Before section 1' : 'Antes da seção 1', en ? 'What it does' : 'Para que serve'], E.RECURSOS.map(([r, n, v, f]) => `<tr><td><b>${esc(L(r))}</b>${L(n) ? ` <span class="ex-dim">${esc(L(n))}</span>` : ''}</td><td class="ex-num">${esc(L(v))}</td><td>${esc(L(f))}</td></tr>`), 'ex-recursos')}
        <div class="ex-bp">
          <div class="ex-prosa">
            <h4 class="ex-h4">${en ? 'The BP table' : 'A tabela BP'}</h4>
            <p>${en
              ? 'In section 1 you write down the Short Sword and 50 meseta; the sword adds no CP unless the text says so. The BP table has two rows, each with every digit from 0 to 9 once. You fill it in while preparing, and it stays fixed. In a battle, you add the enemy\'s CP and BP and the party\'s, and the book tells you which two cells to read. On a tie, both rows move one column along, wrapping from J back to A. Some tests use other operations, such as odd or even, so follow each specific rule. The book also limits when hospitals are available and how much treatment costs.'
              : 'Na seção 1 você anota a Short Sword e 50 mesetas; a espada não soma CP sem instrução expressa. A tabela BP tem duas linhas, cada uma com todos os algarismos de 0 a 9, sem repetir. Você a preenche na preparação e ela não muda mais. Na batalha, somam-se CP e BP do adversário e do grupo, e o livro indica as duas casas a consultar. No empate, as duas linhas avançam uma coluna, voltando de J para A. Alguns testes usam outras operações, como par ou ímpar; siga a regra de cada um. O livro também limita os hospitais disponíveis e o preço de cada tratamento.'}</p>
          </div>
          <div class="ex-bp-vis">
            ${figura('pdf019-02', 'ex-tabela-img')}
            <div class="ex-exemplo" aria-labelledby="ex-exemplo-t">
              <p id="ex-exemplo-t" class="ex-ex-t">${en ? 'A worked example (ours, not from the book)' : 'Um exemplo nosso, não tirado do livro'}</p>
              <div class="ex-luta">
                <div class="ex-lado"><span>${en ? 'Enemy' : 'Adversário'}</span><b>CP 7 + BP 1</b><i style="--v:8">8</i></div>
                <div class="ex-lado ex-vence"><span>${en ? 'Party' : 'Grupo'}</span><b>CP 5 + BP 4</b><i style="--v:9">9</i></div>
              </div>
              <p class="ex-ex-r">${en ? 'The party wins, 9 to 8. Raising CP or reading another pair of cells can flip the result. Each fight is not a fresh, independent draw.' : 'O grupo vence por 9 a 8. Subir o CP ou consultar outro par de casas pode virar o resultado. Cada luta não é um sorteio novo e independente.'}</p>
            </div>
          </div>
        </div>
        <h4 class="ex-h4">${en ? 'From cartridge to paper' : 'Do cartucho ao papel'}</h4>
        ${tabela([en ? 'Dimension' : 'Dimensão', en ? 'Video game RPG' : 'RPG eletrônico', en ? 'Gamebook' : 'Livro-jogo'], E.MIDIAS.map(([d, a, b]) => `<tr><th scope="row">${esc(L(d))}</th><td>${esc(L(a))}</td><td>${esc(L(b))}</td></tr>`), 'ex-midias')}
        <p class="ex-aviso">${en ? 'This comparison is our interpretation; it does not attribute any behavioural intent to Ode.' : 'A comparação é nossa interpretação; não atribui a Ode intenção comportamental.'}</p>
      </section>

      ${X().PUBLICAR_ARTES ? `<section id="ex-galeria" class="ex-sec" aria-labelledby="ex-galeria-h">
        <h3 id="ex-galeria-h" class="ex-h">${en ? 'Gallery' : 'Galeria'}</h3>
        <p class="ex-prosa">${en ? 'A small selection, without spoilers. The number in the corner is the book section where the picture appears; a gamebook is read by jumping from number to number.' : 'Uma seleção pequena, sem spoilers. O número no canto é a seção do livro onde a ilustração aparece; num livro-jogo, lê-se pulando de número em número.'}</p>
        <div class="ex-mapas">${figura('pdf028-01')}${figura('pdf029-01')}${figura('pdf029-02')}</div>
        <div class="ex-galeria">${['pdf012-01', 'pdf073-01', 'pdf127-01', 'pdf120-01', 'pdf136-01'].map(id => figura(id)).join('')}</div>
        <p class="ex-cred">${esc(L(E.CRED))}</p>
      </section>` : `<span id="ex-galeria"></span>`}

      <section id="ex-leitura" class="ex-sec" aria-labelledby="ex-leitura-h">
        <h3 id="ex-leitura-h" class="ex-h">${en ? 'Guided reading in eight acts' : 'Leitura guiada em oito atos'}</h3>
        <p class="ex-prosa">${en
          ? 'The acts are not chapters of the book, nor a full solution. They are reading themes for those who have the book. There are returns, alternative routes and sections out of order. The numbers in each act are the sections to read.'
          : 'Os atos não são capítulos do livro nem um roteiro completo de solução. São temas de leitura para quem tem o livro. Há retornos, rotas alternativas e seções fora de ordem. Os números de cada ato são as seções para ler.'}</p>
        ${spo(en ? 'Open the eight acts' : 'Abrir os oito atos', `<ol class="ex-atos">${E.ATOS.map(a => `<li class="ex-ato${a.arte && tem(a.arte) ? ' com-arte' : ''}">
            <div class="ex-ato-txt"><span class="ex-ato-n">${a.n}</span><h4>${esc(L(a.tit))}</h4><p class="ex-ato-secs">→ ${esc(en ? a.secs.replace('prólogo', 'prologue').replace('epílogo', 'epilogue') : a.secs)}</p><p>${esc(L(a.txt))}</p></div>
            ${a.arte ? figura(a.arte, 'ex-ato-fig') : ''}</li>`).join('')}</ol>`)}
        ${spo(en ? 'Ten differences from the game' : 'Dez diferenças em relação ao jogo', `${tabela([en ? 'Topic' : 'Tema', en ? 'What the book does' : 'O que o livro traz', en ? 'Where' : 'Onde'], E.DIFERENCAS.map(([t, d, s]) => `<tr><th scope="row">${esc(L(t))}</th><td>${esc(L(d))}</td><td class="ex-num">${esc(L(s))}</td></tr>`))}
          <h5 class="ex-h5">${en ? 'Names in the book and on this site' : 'Nomes no livro e neste site'}</h5>
          <ul class="ex-nomes">${E.NOMES.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ul>
          <p class="ex-aviso">${en ? 'A different name is a translation choice, not necessarily a different plot.' : 'Nome diferente é escolha de tradução, não necessariamente enredo diferente.'}</p>`)}
      </section>

      <section id="ex-bgd" class="ex-sec" aria-labelledby="ex-bgd-h">
        <h3 id="ex-bgd-h" class="ex-h">${en ? 'Behavioral Game Design: six ways in' : 'Behavioral Game Design: seis chaves de leitura'}</h3>
        <ol class="ex-chaves">${E.CHAVES.map(([t, d]) => `<li><h4>${esc(L(t))}</h4><p>${esc(L(d))}</p></li>`).join('')}</ol>
        <div class="ex-memoria">
          <div>
            <h4 class="ex-h4">${en ? 'A ten-bit memory, on paper' : 'Uma memória de dez bits, em papel'}</h4>
            <p>${en ? 'The A–J sheet is external memory: the book asks you to tick a letter when something happens, and much later a section checks the tick. It does not hold the whole state; attributes, inventory, the BP table and your current section matter too.' : 'A ficha A–J é memória externa: o livro pede que você marque uma letra quando algo acontece, e muito depois uma seção consulta a marca. Ela não guarda todo o estado; atributos, inventário, tabela BP e a seção em que você está também contam.'}</p>
            ${figura('pdf021-01', 'ex-tabela-img')}
          </div>
          ${spo(en ? 'What each letter records, and the nightmare that returns' : 'O que cada letra registra, e o pesadelo que volta', `${tabela([en ? 'Mark' : 'Marca', en ? 'Record' : 'Registro', en ? 'Sections' : 'Seções'], E.MARCAS.map(([m, r, s]) => `<tr><td class="ex-marca">${m}</td><td>${esc(L(r))}</td><td class="ex-num">${s}</td></tr>`))}
            <h5 class="ex-h5">${en ? 'The nightmare that returns' : 'O pesadelo que volta'}</h5>
            <p>${en ? 'In section 51, Alisa uses Flaeli and you tick D. In section 383, with the castle already self-destructing, the text checks that mark. If it is there, you go to 418, where Alisa distrusts the ship; if not, to 403, where the party is caught off guard and loses CP. Both paths meet again at 325. The mark does not guarantee the final victory.' : 'Na seção 51, Alisa usa Flaeli e você marca D. Na seção 383, com o castelo já em autodestruição, o texto consulta essa marca. Se estiver lá, você vai para 418, em que Alisa desconfia da nave; se não, para 403, em que o grupo é pego de surpresa e perde CP. Os dois caminhos voltam a se encontrar em 325. A marca não garante a vitória final.'}</p>
            <ol class="ex-fluxo" aria-label="${en ? 'Path of marker D' : 'Caminho da marca D'}"><li>51 · D</li><li>…</li><li>383</li><li class="ex-ramo"><span>D → 418</span><span>${en ? 'no D' : 'sem D'} → 403</span></li><li>325</li></ol>`)}
        </div>
      </section>

      <section id="ex-breve" class="ex-sec" aria-labelledby="ex-breve-h">
        <div class="ex-breve-box">
          <p class="ex-breve-selo">${en ? 'Coming soon · project under study' : 'Em breve · projeto em estudo'}</p>
          <h3 id="ex-breve-h" class="ex-h">${en ? 'A paper adventure, now on the web' : 'Uma aventura de papel, agora na web'}</h3>
          <p>${en
            ? 'We are studying an interactive Brazilian Portuguese edition of <i>Phantasy Star: Alisa\'s Adventure</i>: follow the adventure with a digital chart, move between sections, record choices and have combat worked out for you.'
            : 'Estamos estudando uma edição interativa em português brasileiro de <i>Phantasy Star: Alisa\'s Adventure</i>: acompanhar a aventura com uma ficha digital, navegar entre as seções, registrar escolhas e calcular os combates.'}</p>
          <p>${en
            ? 'The project depends on permission from the rights holders of the book and, if the English translation is used, from the people responsible for it. There is no playable version and no release date yet.'
            : 'O projeto depende de autorização dos titulares dos direitos da obra e, se usar a tradução inglesa, dos responsáveis por ela. Ainda não há versão jogável nem data de lançamento.'}</p>
        </div>
      </section>

      <section id="ex-refs" class="ex-sec" aria-labelledby="ex-refs-h">
        <h3 id="ex-refs-h" class="ex-h">${en ? 'References and provenance' : 'Referências e procedência'}</h3>
        <div class="ex-prosa ex-refs">
          <p>Ode, M. (1989). <i>Phantasy Star: Alisa's Adventure</i> (K. Aoki, ${en ? 'illus.' : 'ilust.'}). Futabasha. ISBN 4-575-76096-X. ${en ? 'Edition consulted: unofficial English translation by Milala "Lala" Landale, printed in August 2024, edited by Jose "Merk" Marr, Ida-Sofia and Seth the Archeologist. The Japanese printed copy was not consulted.' : 'Edição consultada: tradução inglesa não oficial de Milala "Lala" Landale, impressa em agosto de 2024, com edição de Jose "Merk" Marr, Ida-Sofia e Seth the Archeologist. Não foi consultado exemplar físico japonês.'}</p>
          <p>${en
            ? 'Locators in the edition consulted: credits PDF 4; preface PDF 5–6; prologue printed pp. 1–4 (PDF 14–17); rules pp. 5–10 (PDF 18–23); characters pp. 11–13 (PDF 24–26); world pp. 14–16 (PDF 27–29); play PDF 31–256; epilogue pp. 244–248 (PDF 257–261); chart PDF 262–263; afterword pp. 251–252 (PDF 264–265). The tribute to Rieko Kodama on PDF page 269 belongs to the English edition, not to the 1989 book.'
            : 'Localizadores na edição consultada: créditos PDF 4; prefácio PDF 5–6; prólogo pp. impressas 1–4 (PDF 14–17); regras pp. 5–10 (PDF 18–23); personagens pp. 11–13 (PDF 24–26); mundo pp. 14–16 (PDF 27–29); jogo PDF 31–256; epílogo pp. 244–248 (PDF 257–261); ficha PDF 262–263; posfácio pp. 251–252 (PDF 264–265). A homenagem a Rieko Kodama na página 269 do PDF é da edição inglesa, não do livro de 1989.'}</p>
          <p>${en
            ? 'Structural analysis: numeric headers and arrow references extracted from the PDF, with duplicate links removed. All 420 headers were found and each terminal section was checked in its text. States were not simulated exhaustively and the Japanese was not reviewed. The behavioural readings are CRIACOM\'s editorial proposals, not experimental findings. Rarity rests on the preface\'s account; print run, market value and current availability were not estimated.'
            : 'Análise estrutural: cabeçalhos numéricos e referências por setas extraídos do PDF, sem ligações repetidas. Os 420 cabeçalhos foram encontrados e cada seção terminal foi conferida no texto. Não houve simulação exaustiva de estados nem revisão do japonês. As leituras comportamentais são propostas editoriais do CRIACOM, não conclusões experimentais. A raridade se apoia no relato do prefácio; tiragem, valor de mercado e disponibilidade atual não foram estimados.'}</p>
          ${X().PUBLICAR_ARTES ? `<p class="ex-cred">${esc(L(E.CRED))} ${en ? 'Images reproduced in small number for commentary; rights still under review.' : 'Imagens reproduzidas em pequeno número para comentário; direitos ainda em revisão.'}</p>` : ''}
        </div>
      </section>
    </div>
  </article>`;
}

window.renderExtras = function(ctx){
  ({lang, L, esc, placa} = ctx);
  if(!window.EXTRAS) return;
  const home = document.getElementById('extra-home'); if(home) home.innerHTML = boxHome();
  const sec = document.getElementById('extras-sec'); if(sec) sec.innerHTML = pagina();
  if(!window.renderExtras.ligado){
    window.renderExtras.ligado = true;
    document.addEventListener('click', e => { const b = e.target.closest('[data-exarte]'); if(!b) return; e.preventDefault(); lightbox(b.dataset.exarte); });
  }
};
})();
