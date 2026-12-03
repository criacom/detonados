# Detonados CRIACOM

Série de guias de videogame com laboratório de Behavioral Game Design do CRIACOM (UEL). Esta pasta é o build público: um hub da série e um site por volume, todos estáticos.

- `index.html`: redireciona para o Vol. 01 (o hub da série volta quando houver um segundo volume).
- `psg1/index.html`: Vol. 01, *Detonado completo: Phantasy Star Generation 1*.

Nada aqui foi publicado. O pacote é para revisão antes de qualquer deploy.

## Pré-visualizar

O site funciona com dois cliques em `index.html`, mas alguns navegadores bloqueiam fontes em `file://`. Para ver como ficará no GitHub Pages, sirva a pasta por HTTP:

```
cd detonados
python3 -m http.server 8000
# abrir http://localhost:8000/ e http://localhost:8000/psg1/
```

O site é um guia estático e não acompanha quem lê: não há backend, chave de API, login, telemetria, cookies nem armazenamento local (detalhes em "Privacidade", abaixo). Todos os caminhos são relativos, então o site roda em subdiretório (`https://criacom.github.io/<repositorio>/`). Sem rede, tudo continua funcionando, exceto os vídeos do YouTube (carregados só quando o visitante clica) e os links externos.

## Publicar no GitHub Pages

1. Copie o conteúdo de `detonados/` para a raiz de um repositório (ou para uma pasta dele).
2. Em *Settings → Pages*, escolha a branch e a pasta.
3. Antes de tornar público, confira a lista de pendências de direitos em `psg1/MIDIA.md` e o item "Aprovações editoriais" abaixo.

## Navegação do Vol. 01

A entrada é a página **Início**: a capa numa moldura sci-fi com faixas de texto em movimento e os três botões de entrada; logo abaixo, dois destaques: o artigo-base, com a imagem da primeira página (CC BY 4.0), e a comparação 1987 × 2003, uma tela dividida que se arrasta entre o Master System e o PS2. Depois vêm dados do jogo, linha do tempo, quem veio antes (com a homenagem a Rieko Kodama e a entrevista publicada na Domínios da Imagem, da UEL) e o destaque do artigo-base. Textos e fontes da homenagem e do destaque do artigo ficam em `ferramentas/kodama.py`. As demais páginas são:

| Página | Subabas | Conteúdo |
|---|---|---|
| Detonado | Capítulos, Sidequests, Dicas e inventário | cada passo mostra só o guia; a análise de contingências (antecedente, resposta, consequência e como se conecta ao passo seguinte) fica num botão recolhível com uma pergunta-chamada e com o Professor explicando. "Como este capítulo funciona", "O capítulo como cadeia", a aula do Professor (capítulo 1) e o quadro de contingências do capítulo também abrem ao clique. Cada capítulo tem ao lado as conquistas do capítulo e o quadro "Não esqueça" (perdíveis, baús, inventário) |
| Conquistas | (página única) | as 50 conquistas do set por capítulo: onde fica cada uma, os passos do detonado que levam a ela, se pode ser perdida; regras do set e grupos de baús. Não há marcação nem ligação com perfil |
| Bestiário | (página única) | 75 inimigos e chefes, com famílias de recolor em fila do mais fraco ao mais forte, XP e mesetas com fonte, prints e local; cada ficha abre por `#bst-<id>` |
| Mundo | Lugares, Telas e sons, NPCs, Personagens, Mapa de Algol, Atlas de Algol | lugares, mapas de contingências, planetas; a subaba Atlas de Algol é a entrada para `atlas.html` |
| Laboratório | Fichas BGD, Por capítulo, Atlas, Menus, Camadas, Figuras, Hipóteses, Método, Protocolo | análise; o Professor abre a página e cada subaba |
| Acervo | Três edições, Museu, Vídeos, Bastidores, Biblioteca, Cartilha, Fontes e créditos | material de apoio; em Fontes ficam também "O que o guia ainda não confirmou" e a nota de privacidade. Os Bastidores levam à aba Equipe |
| Collabo Lab | (página única) | a mecânica de cristais e harmonias do remake: a bancada (seis cristais num hexágono; as 15 arestas são as 15 harmonias e acendem conforme a classe de arma escolhida), as oito conquistas de classe com rota e orçamento, a matriz 15 × 8 com filtros, a janela de treino (entre Red Dragon e Medusa, farm em Dezoris), como executar sem desperdício, a calculadora de compras, cristais e durabilidade, alertas de chefe, leitura BGD, divergências e fontes. Tudo em memória; nada é gravado |
| Extras | Alisa's Adventure | material raro e histórias paralelas. Primeiro extra: o dossiê do livro-jogo de 1989 (`#extras/alisa`, âncora `#alisa-adventure`), com ficha, resgate pelos fãs, autor e ilustrador, como jogar (tabela BP, ficha A–J), galeria pequena, leitura guiada e diferenças em painéis de spoiler, chaves de Behavioral Game Design e o anúncio "Em breve, projeto em estudo" sem botão de jogar. A Início termina com o box de destaque do extra |
| Equipe | (página única) | quem fez o original de 1987 e o remake de 2003: o corredor de créditos animado, "Como as contingências nasceram", fichas das duas equipes, créditos conferidos, Special Thanks, comparação original × remake, entrevistas, Brasil e fãs, fontes com status de conferência. Âncoras `#eq-origens`, `#eq-original`, `#eq-remake`, `#eq-p-<id>` |

Rotas são hash simples: `#detonado/capitulos`, `#conquistas`, `#cap05`, `#p06-03`, `#ach-law-and-disorder`, `#lugar-gothic`. Um id antigo (`#galeria`, `#metodo`, `#pendencias`) abre a página e a subaba que o contêm; endereços de versões anteriores (`#expedicao`, `#diario`, `#painel`, `#detonado/conquistas`, `#laboratorio/rotas`, `#laboratorio/grind`) caem numa página que existe. A lógica está em `roteia()` no app.js. `detonados/index.html` redireciona para `psg1/` e preserva a âncora.

## Estrutura do Vol. 01

```
psg1/
  index.html                 casca estática: páginas (data-page) e subabas (data-sub); o app.js monta o conteúdo
  atlas.html                 Atlas de Algol (em construção): mapas dos três planetas e mapas internos das dungeons; lê atlas.data.js
  MIDIA.md                   manifesto de mídia com origem, edição e status de direitos
  assets/
    css/style.css            sistema visual (molduras de pixel, tipografia, layout)
    js/pixel.js              molduras 9-slice, sprites, céu, sistema Algol e overworld desenhados por código
    js/app.js                motor do volume: páginas, idioma, filtros e busca (tudo em memória; nada é gravado)
    data/equipe.data.js      conteúdo da aba Equipe (window.EQUIPE): textos PT/EN, cards, créditos, fontes S01–S36 com status; edite só este arquivo
    js/equipe.js, css/equipe.css   interface da aba Equipe (prefixo eq-); app.js chama window.renderEquipe
    data/collabo.data.js     conteúdo do Collabo Lab (window.COLLABO): cristais, 15 harmonias, 8 classes com ids estáveis (alis-sword…lutz-slicer), chefes e fontes; os orçamentos são calculados a partir da rota
    js/collabo.js, css/collabo.css   interface do Collabo Lab (prefixo cb-)
    data/extras.data.js      conteúdo da aba Extras e do box da Início (window.EXTRAS); PUBLICAR_ARTES liga/desliga as ilustrações do livro
    js/extras.js, css/extras.css   interface dos Extras (prefixo ex-), com lightbox próprio
    img/extras/alisa/        15 ilustrações de Alisa's Adventure com os ids do manifesto (direitos em revisão: ver MIDIA.md)
    js/edicoes.js            palco de comparação entre edições (mosaico, CRT) e mapa de Algol em pergaminho
    data/psg1.data.js        dados do volume (window.DETONADO_DATA), para funcionar também em file://
    data/psg1.json           os mesmos dados em JSON, para reuso
    data/atlas.json          banco cartográfico do Atlas (cópia do atlas.json do pacote do Atlas, sem os fundos embutidos)
    data/atlas.data.js       o mesmo banco + camada EN + ligações com o detonado (window.ATLAS), lido por atlas.html
    data/atlas.indice.js     índice pequeno do Atlas para o detonado (links dos passos e lugares, contagens)
    js/atlas.js, css/atlas.css   interface do Atlas (prefixo ax-); não conhece nenhuma dungeon de antemão: tudo vem do banco
    img/atlas/               fundos dos três planetas, extraídos byte a byte do banco (direitos em revisão: ver MIDIA.md)
    img/oficial/             arte oficial enviada pelo autor (© SEGA, direitos a confirmar)
    img/capturas/            cenas e telas de gameplay enviadas pelo autor
    img/master-system/       original de 1987 (capa Tec Toy, tela-título, cidade, conversa em primeira pessoa)
    img/switch/              SEGA AGES Phantasy Star (Switch, 2018)
    img/npcs/                retratos e cenas de NPCs (WebP)
    img/lugares/             vistas de cidades e do mapa-múndi que viram mapas de contingências; recortes de terreno
    media/field/             capturas do Atlas do jogo (WebP; originais PNG fora do build)
    media/design/            protótipo do mapa Deluxe (referência visual, não mapa validado)
    figs/                    diagramas conceituais (científicos e da cartilha)
    docs/                    cartilha em PDF
    fonts/                   fontes locais, SIL OFL 1.1
```

## O Professor

Nos Detonados, o mascote é **o Professor** (os Boatacons do Plano Mestre viram o Professor; `limpeza_guia.py` troca o nome nos dados e a interface já usa o nome novo). Ele aparece nos momentos de laboratório (dentro dos botões de contingência do detonado e no Laboratório) e, jogando videogame, no destaque do artigo-base na página inicial. As imagens ficam em `psg1/assets/img/professor/`. `ferramentas/professor_imgs.py` refaz os arquivos a partir dos originais: tira o fundo branco ligado à borda, recorta e reduz, sem mexer no desenho. Brilho, foco de luz, anel girando, flutuação e entrada animada vêm do CSS (seção v15 de `style.css`) e param quando o sistema pede movimento reduzido.

As chamadas dos botões (perguntas que deixam o leitor curioso) ficam em `GANCHO`, no `app.js`, separadas por tipo de passo; a pose do Professor em cada passo sai de `PROF_POSE`.

## Aula do Professor e quadro de contingências

O capítulo 1 abre com a **Primeira aula do Professor**, um botão recolhível com cinco lições curtas (a volta antecedente, resposta e consequência; ler a tela e o controle de estímulos; reforço; punição; cadeias e regras). Cada lição usa os passos do próprio capítulo como exemplo, as figuras 1 a 6 da cartilha, a figura 06 do laboratório, capturas com marcadores numerados por cima (a imagem não é alterada) e três figuras novas (A1 a A3, em `psg1/assets/figs/aula/`, com versão `.en.svg`). O texto das lições fica em `ferramentas/aulas.py`; as figuras novas saem de `ferramentas/figs_aula.py`.

Depois do passo a passo vem o **Quadro de contingências do capítulo**: cada linha é um arranjo programado descrito num passo (antecedente, resposta, consequência) com a operação candidata (+R, −R, +P, −P, sinal, custo, sem consequência imediata). O quadro conta arranjos, não ocorrências numa partida. O capítulo 1 tem 28 arranjos em 10 passos, 14 deles chances de reforço. O mesmo mapa aparece em cada passo ("No quadro do capítulo") e, comparado entre capítulos, no Laboratório > Por capítulo, onde os capítulos ainda não mapeados aparecem como "a mapear".

Para mapear outro capítulo, acrescente as linhas em `MAPA` de `ferramentas/mapa_contingencias.py` (a função `A()` documenta os campos) e rode o gerador. O gerador recusa o capítulo se algum passo ficar sem linha. Para dar aula em outro capítulo, acrescente uma entrada em `AULAS` de `aulas.py`.

## Cabeçalho: fundos e personagens

O banner do topo mostra um lugar de cada planeta de Algol, em ciclo: Palma (Spaceport), Motavia (Paseo) e Dezoris (Aukbar). Cada fundo sobrevoa devagar um trecho do mapa por 16 segundos e passa para o próximo com uma troca suave; as bolinhas no canto escolhem o planeta. Com "reduzir movimento" ativado no sistema, o fundo fica parado e só muda quando o leitor escolhe. Tudo é imagem e CSS, sem WebGL.

- Banco de fundos: `ferramentas/fundos.py`. Cada linha tem planeta, lugar, arquivo, `foco` (posição horizontal) e `voo` (trecho vertical do mapa, de 0 a 1). Para somar um fundo, gere a imagem com `preparar()` (corta a etiqueta do lugar, reduz e limita a 96 cores), acrescente a linha e rode o gerador.
- Personagens em primeiro plano: lista `ATORES` em `ferramentas/fundos.py` (id, GIF e texto alternativo em PT e EN). Copie o GIF para `psg1/assets/img/topo/`, acrescente a linha e rode o gerador; cada aba do menu abre o personagem seguinte, em ciclo. Hoje o banco tem o Lutz e a Alis.
- O banner usa só transformações 2D e nenhum `filter` sobre o GIF: no Safari, camadas 3D passam por cima de elementos com z-index maior, e foi isso que escondeu o Lutz na v23.

## Bestiário

A aba Bestiário lista 68 inimigos e chefes do PSG1. Inimigos que são recolor um do outro (a mesma figura com outra cor) ficam juntos numa família, em fila do mais fraco ao mais forte, com o salto de XP entre eles. Os demais aparecem numa grade em ordem de XP. Cada ficha abre por `#bst-<id>` (por exemplo, `#bst-bone-golem`).

- Dados: `ferramentas/bestiario.py`. XP e mesetas vêm da lista do PS Cave (fonte BEST01), que usa os nomes da tradução antiga; o campo `ps` guarda esse nome e `conf` diz se a correspondência com o nome da v3.02 é certa ou provável.
- HP, ataque e defesa do remake não têm fonte aberta conhecida; a ficha diz "sem fonte".
- A página I-N do PS Cave não abriu em 28/11/2026: Killer Plant, Manticore, Manticoot, Marshes, Large Yago, os Motavianos, Medusa e LaShiec estão sem números.
- Família só entra com base declarada: `print` (recolor visto nos prints), `nome` (o nome indica) ou `fonte` (uma fonte externa liga os dois).
- Para pôr um print novo: registre a imagem em `lugares.py` (MIDIA_LUG), acrescente o id em `prints` do inimigo em `bestiario.py` e rode o gerador. Se o print mostrar que dois inimigos avulsos são recolor, junte-os numa família com base `print`.

## Editar o conteúdo

A análise de contingências de cada passo fica em `ferramentas/contingencias.py` (um registro por passo: `sd`, `r`, `c`, `liga`). O gerador recusa o build se algum passo do detonado ficar sem análise.

O Plano Mestre traz também o registro da campanha de jogo (nível, pontos, diário, grind, checkpoints, perfil RA). Esse registro não entra no site: `ferramentas/limpeza_guia.py` o retira dos dados no fim do gerador e reescreve os poucos textos que falavam dele. Se o plano mudar uma dessas frases, o gerador para e avisa.

Os dados não devem ser editados à mão em `psg1.data.js`. A fonte é o Plano Mestre v12 do pacote, mais três arquivos da pasta `ferramentas/` (fora do build público):

- `gerar_dados.py`: lê o Plano Mestre, o Atlas, a matriz de 113 unidades e a cartilha, e escreve `psg1.json` e `psg1.data.js`.
- `traducoes_en.py`: textos em inglês dos capítulos, Numeros, Lady Traveler, personagens e NPCs, e os recortes dos retratos na arte da capa.
- `textos_leitor.py`: trechos do plano reescritos para o leitor (o plano fala com quem implementa; o site fala com quem joga).
- `detonado.py`: o detonado completo, do início ao fim (115 passos em 13 capítulos): objetivo e análise de contingências de cada capítulo; em cada passo, lugar, o que fazer, NPCs, itens, conquistas, prints, nota de contingência e fonte. `conf` diz de onde vem o passo: conferido em jogo, guia do remake ou guia do original (a conferir).
- `npcs.py`: o fichário de NPCs (47 fichas: lugar, planeta, função na aventura, nota de laboratório, passos dos Numeros, conquistas, unidades e fotos).
- `lugares.py`: dossiês de 41 lugares (cidades, dungeons e lugares especiais), os mapas de contingências (marcadores sobre os prints), as telas que se repetem (hospital, loja, mapa-múndi, caixa de diálogo) e o checklist de sons. Passos, NPCs e serviços de cada lugar são calculados pelo gerador a partir dos nomes em `alias`.
- `gerar_midia.py`: refaz o manifesto `psg1/MIDIA.md` a partir dos dados.
- `limpeza_guia.py`: tira dos dados o registro da campanha e o perfil pessoal e grava `PRINTS_PENDENTES.md` (lista de trabalho do autor, fora do site).
- `edicoes.py`: a exposição "Três edições de Algol" (pares de imagens, textos, notas de laboratório), os planetas e cidades do mapa em pergaminho, as mídias e as fontes SW01–SW05, TT01 e ALG01.

Depois de editar, rode:

```
python3 -I ferramentas/gerar_dados.py <pasta-do-pacote-v12> detonados/psg1
```

Sem o pacote v12 em mãos, para mudanças só nos módulos de `ferramentas/` (detonado, contingências, NPCs, lugares, bestiário, edições, Kodama, fundos, aulas), use o gerador incremental. Ele parte de `ferramentas/base_gerador/psg1_base.json`, a parte do Plano Mestre já congelada, e roda o mesmo final do `gerar_dados.py`:

```
python3 -I ferramentas/gerar_incremental.py detonados/psg1 --check   # confere: com os módulos intactos, diz "idêntico ao publicado"
python3 -I ferramentas/gerar_incremental.py detonados/psg1           # grava psg1.json e psg1.data.js
```

Se o Plano Mestre mudar, rode o `gerar_dados.py` completo e depois `ferramentas/congelar_base.py detonados/psg1` para congelar a base nova.

O site não tem checkpoints: ele descreve o jogo, não uma campanha. Depois de jogar um trecho novo, atualize os passos em `detonado.py` e as análises em `contingencias.py`, e rode o gerador.

## Preencher um print pedido

Cada passo do detonado pode ter prints com um código (por exemplo, `P06-13b`, batalha contra o Mad Doctor). O site só mostra os prints que já têm imagem; os que faltam ficam em `ferramentas/PRINTS_PENDENTES.md`, refeito a cada geração. Para preencher:

1. Salve a imagem em `psg1/assets/img/` (na pasta que fizer sentido) e registre a mídia (em `npcs.py`, `edicoes.py` ou na lista `MEDIA` do gerador).
2. Em `ferramentas/detonado.py`, ponha o id da mídia no campo `media` do print, por exemplo `PR('P06-13b', ..., 'GP-MADDOCTOR')`.
3. Rode `gerar_dados.py` e `gerar_midia.py`. O gerador recusa print, NPC, unidade, fonte ou conquista que não existam.

## Acrescentar a foto de um NPC

1. Salve o print em `psg1/assets/img/npcs/` (WebP ou JPG; o retrato de diálogo funciona melhor perto de 270 × 288).
2. Em `ferramentas/npcs.py`, registre a imagem em `MIDIA_NPC` e ponha o id em `retrato=` (retrato de diálogo) ou em `cenas=` (cena no mapa) da ficha.
3. Rode `gerar_dados.py` e depois `gerar_midia.py`. O gerador recusa uma ficha que aponte para uma mídia inexistente.


## Transformar um print em mapa de contingências

A seção Lugares mostra um dossiê para cada cidade e dungeon do detonado. Quando chega uma vista de cima de um lugar:

1. Converta para WebP em `psg1/assets/img/lugares/` (o PNG original vai para `insumos_nao_publicos/`) e registre a mídia em `MIDIA_LUG`, em `ferramentas/lugares.py`.
2. Crie um mapa em `MAPAS` com a mídia e os marcadores. Cada marcador `H(x, y, r, tipo, título, antecedente, resposta, consequência, conf, som, q, passos)` usa x e y em % da imagem (centro do elemento) e r em % da largura (raio do holofote). Para achar as coordenadas, desenhe uma grade de 5% sobre o print.
3. `conf` diz de onde vem a descrição: `print` (visível), `relato` (dito pelo autor), `guia` ou `?` (a confirmar). Marcador com `q` entra na lista "O que falta confirmar".
4. Ponha o id do mapa em `mapas=` do lugar. Rode `gerar_dados.py`: ele recusa mídia, som, passo, unidade ou ficha inexistentes, código de print repetido e lugar de passo sem dossiê.

Os sons ficam em `SONS`, todos com `status='?'` até o autor confirmar; troque por `'sim'` ou `'nao'`.

## Privacidade

O site não coleta nem guarda dados de quem lê. Não há `localStorage`, `sessionStorage`, cookies, contas, formulários, estatísticas de visita nem chamadas a servidores externos feitas pelo próprio site. Idioma, filtros e lição aberta valem só enquanto a página está aberta. Os únicos acessos externos acontecem por ação de quem lê: links que abrem outra página e vídeos do YouTube (domínio youtube-nocookie.com), carregados só no clique. O QA (`ferramentas/qa_paginas.py`) confere em cada rodada que nada foi gravado no navegador e que a página não fez requisições externas.

## Tradução EN-US

O botão de idioma troca toda a interface e os textos já traduzidos. Partes que ainda estão só em português aparecem com o selo "EN em revisão":

- Traduzido: interface, tela-título, títulos dos passos do detonado, objetivos e análises de contingência dos capítulos, página de conquistas (regras e tipos), fichário de NPCs, exposição "Três edições de Algol", mapa de Algol, homenagens (Gagá Games e Cruz), 13 capítulos (títulos, perguntas), Numeros e Lady Traveler, personagens e NPCs, legendas do museu, textos do laboratório escritos para o leitor, cadeia "Do menu à batalha", ciclo e camadas.
- Pendente: o texto de cada passo do detonado e das análises de contingência, corpo das 15 fichas BGD, 113 unidades do Atlas, tabelas do método e do Atlas, hipóteses, dossiê histórico, lista de fontes e as 12 lições da cartilha.

## Lacunas conhecidas

- Detonado: os passos dos capítulos 06 a 13 vêm de guias (PS Cave para o remake; o walkthrough do original só para cruzar o fim do jogo) e ainda não foram vistos em campo. Preços e nomes de itens são dos guias antigos e precisam ser conferidos na v3.02. A parte 10 do PS Cave (castelo aéreo) não abriu na consulta; o Black Dragon e o castelo estão com detalhe mínimo.
- Mapas: nenhum mapa passou pela auditoria de geometria. Triada Prison é a candidata à primeira validação.
- RetroAchievements: os 50 nomes são oficiais e cada um aponta para os passos do detonado que levam a ele. Pontos e descrições oficiais ficam na página do set (o site não os repete). Os 16 perdíveis da página do set não estão listados por nome; o guia marca como "pode ser perdida" as 11 conquistas de desafio.
- Collabos: falta o FAQ de Collabos distribuído com o patch; nenhuma combinação aparece como validada.
- Capturas: faltam telas de menu (equipamento, itens, magias, cristais, loja, vitória, level up, Consult) e retratos e cenas de vários NPCs. A lista completa está em `ferramentas/PRINTS_PENDENTES.md`.
- Direitos de imagem: arte oficial, caixa e cenas foram enviadas pelo autor e estão marcadas como "pendente" em `MIDIA.md`.

## Aprovações editoriais antes do deploy

- Publicação do PDF da cartilha.
- Licença do texto e dos diagramas do site (CC BY 4.0) e do código (MIT), se os autores aprovarem.
- O PDF da dissertação de Cruz (2010) nunca entra no repositório; o site aponta para a USP.

## Criar o próximo volume

Copie `psg1/` para uma nova pasta, gere um novo arquivo de dados com o mesmo schema (`window.DETONADO_DATA`) e ajuste em `app.js` só o que for específico do jogo (os hotspots das capturas e as posições dos planetas em `pixel.js`). A exposição de edições e o mapa em pergaminho leem os dados de `editions`; para outro jogo, troque os pares e os planetas, ou retire a seção. Quando houver um segundo volume, restaure o hub da série em `detonados/index.html` e acrescente o volume em `assets/data/serie.js`.

Partiu feroz!


## Atlas de Algol (`atlas.html`)

Página própria, com a identidade do site, para os mapas que acompanham o detonado. Endereços:

- `atlas.html#p/palma`, `#p/motavia`, `#p/dezoris`: mapa do planeta; `#p/dezoris/iceberg` abre já com a ficha de um pino.
- `atlas.html#d`: índice das 31 dungeons; `#d/tajim` abre o mapa interno; `#d/tajim/tajim-2` abre um andar.
- `?lang=en` abre em inglês; `?de=p09-01` faz o botão de voltar retornar ao passo de origem.
- `atlas.html#d/iala/r/11`: Rota 100% da dungeon, na etapa 11. O número da etapa fica só no endereço; nada é gravado.

Cada passo do detonado que entra numa dungeon tem um chip "Atlas" que abre o mapa interno dela; as fichas de lugar têm o mesmo atalho e o pino no mapa do planeta. As dungeons ainda não transcritas abrem uma ficha com a fonte original e o aviso de digitalização pendente: o Atlas não desenha mapas sem transcrição.

A certeza aparece em três níveis em toda a interface: documentada (fonte histórica ou marco visual, sem auditoria em campo), provisória (transcrição, inferência ou posição candidata) e validada em campo (print ou relato do jogador). Dungeons só catalogadas aparecem como "só catálogo".

**Rota 100% (desde a revisão 64).** As 15 dungeons com mapa interno têm uma rota guiada (`guidedRoutes` no banco), com 174 etapas no total: todos os baús, NPCs e chefes, na ordem calculada. Cada etapa mostra origem, destino, caminho em verde-menta na planta, quadrados, direções, instrução e um aviso (Trap, chefe, condição narrativa ou escada inferida). Nas escadas, o avanço fica travado até o leitor escolher onde chegou; se a chegada divergir do pareamento previsto, a sequência pausa e oferece o mapa manual a partir da posição real. Em Iala, só a etapa marcada com `requiresTrap` atravessa o alçapão J1, desenhada em vermelho; o roteador manual continua evitando alçapões. Rotas com segunda visita (Camineet, Gothic Pass) ou início alternativo (Abion Tower) têm o botão Retomar. Skure Pass mantém as rotas de referência desde a nave. Os passos do detonado ligados a essas dungeons ganharam um chip verde "Rota 100%", e a subaba Atlas de Algol lista as 15 rotas. 100% vale para cada dungeon com rota, não para o jogo inteiro.

Como o detonado, o Atlas é só consulta: não guarda nada, não pede nada à rede e não acompanha a partida de quem lê. As rotas são sugestões sobre mapas transcritos, calculadas só sobre passagens habilitadas, sem alçapões e sem células incertas.

Para atualizar o Atlas a cada nova revisão do banco, veja `ferramentas/ATLAS_ATUALIZACAO.md` no pacote completo.
