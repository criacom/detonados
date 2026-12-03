/* Aba "Extras" e box da página inicial.
   Primeiro extra: Phantasy Star: Alisa's Adventure (livro-jogo, 1989).
   Fonte editorial: dossiê CRIACOM "A aventura de papel" (28/11/2026), conferido na edição inglesa de fãs (2024).
   Regras: sem trechos da tradução; poucas ilustrações, com crédito; partes com spoiler recolhidas;
   o anúncio da versão em português não oferece "Jogar". Para editar, mude só este arquivo. */
(function(){
const T = (pt, en) => ({pt, en});
const IMG = 'assets/img/extras/alisa/';
const CRED = T('Ilustração de Kunio Aoki. © 1989 Studio Hard / Futabasha; personagens © SEGA. Scan: Gazeta de Algol; edição inglesa de fãs (2024).',
               'Illustration by Kunio Aoki. © 1989 Studio Hard / Futabasha; characters © SEGA. Scan: Gazeta de Algol; English fan edition (2024).');

/* PUBLICAR_ARTES: o pacote editorial marca as imagens como não liberadas (publicar: false).
   Com false, o box e o dossiê aparecem só com texto e localizadores. */
const PUBLICAR_ARTES = true;
const ARTES = {
  'pdf001-01': {src: IMG + 'pdf001-01.webp', w: 776, h: 1100, sec: null, spoiler: false,
    cap: T("Capa da edição inglesa de fãs (2024). A tradutora declara ter alterado as cores; não é um fac-símile da capa japonesa.", "Cover of the English fan edition (2024). The translator says she changed the colours; it is not a facsimile of the Japanese cover.")},
  'pdf012-01': {src: IMG + 'pdf012-01.webp', w: 769, h: 1100, sec: null, spoiler: false,
    cap: T("Ilustração de abertura: Alisa, em traço cômico, segura um controle; atrás dela, um dragão.", "Opening illustration: Alisa, drawn comically, holds a controller; a dragon looms behind her.")},
  'pdf024-01': {src: IMG + 'pdf024-01.webp', w: 408, h: 1100, sec: null, spoiler: false,
    cap: T("Alisa e Myau na página de personagens.", "Alisa and Myau on the characters page.")},
  'pdf025-01': {src: IMG + 'pdf025-01.webp', w: 428, h: 1100, sec: null, spoiler: false,
    cap: T("Tyrone e Lutz na página de personagens.", "Tyrone and Lutz on the characters page.")},
  'pdf028-01': {src: IMG + 'pdf028-01.webp', w: 922, h: 835, sec: null, spoiler: false,
    cap: T("Palma: mapa ilustrado do primeiro planeta.", "Palma: illustrated map of the first planet.")},
  'pdf029-01': {src: IMG + 'pdf029-01.webp', w: 616, h: 634, sec: null, spoiler: false,
    cap: T("Motavia: mapa ilustrado do planeta desértico.", "Motavia: illustrated map of the desert planet.")},
  'pdf029-02': {src: IMG + 'pdf029-02.webp', w: 613, h: 631, sec: null, spoiler: false,
    cap: T("Dezolis: mapa ilustrado do planeta gelado.", "Dezolis: illustrated map of the ice planet.")},
  'pdf019-02': {src: IMG + 'pdf019-02.webp', w: 623, h: 193, sec: null, spoiler: false,
    cap: T("Tabela BP de exemplo: duas linhas com os algarismos de 0 a 9, sem repetição.", "Example BP table: two rows with the digits 0 to 9, no repeats.")},
  'pdf021-01': {src: IMG + 'pdf021-01.webp', w: 632, h: 148, sec: null, spoiler: false,
    cap: T("A ficha de marcadores de A a J.", "The marker sheet, A to J.")},
  'pdf073-01': {src: IMG + 'pdf073-01.webp', w: 776, h: 1100, sec: 77, spoiler: false,
    cap: T("Seção 77: Alisa conhece Myau na loja de Kuny Noone.", "Section 77: Alisa meets Myau in Kuny Noone's shop.")},
  'pdf120-01': {src: IMG + 'pdf120-01.webp', w: 778, h: 1100, sec: 164, spoiler: false,
    cap: T("Seção 164: o Dr. Luveno apresenta a nave.", "Section 164: Dr. Luveno shows off his ship.")},
  'pdf127-01': {src: IMG + 'pdf127-01.webp', w: 802, h: 1100, sec: 176, spoiler: false,
    cap: T("Seção 176: Lutz aceita lutar ao lado de Alisa.", "Section 176: Lutz agrees to fight alongside Alisa.")},
  'pdf136-01': {src: IMG + 'pdf136-01.webp', w: 804, h: 1100, sec: 197, spoiler: false,
    cap: T("Seção 197: a confeitaria.", "Section 197: the sweet shop.")},
  'pdf015-01': {src: IMG + 'pdf015-01.webp', w: 729, h: 1100, sec: null, spoiler: true,
    cap: T("Prólogo: Alisa ampara Nero, com a polícia ao fundo.", "Prologue: Alisa holds Nero, with the police behind them.")},
  'pdf228-01': {src: IMG + 'pdf228-01.webp', w: 820, h: 1100, sec: 371, spoiler: true,
    cap: T("Seção 371: Myau, transformado, leva o grupo até o castelo aéreo.", "Section 371: Myau, transformed, carries the party to the air castle.")}
};

const FICHA = [
  [T('Título', 'Title'), "Phantasy Star: Alisa's Adventure"],
  [T('Ano original', 'Original year'), '1989'],
  [T('Autor', 'Author'), 'Mitsutaka Ode'],
  [T('Ilustrador', 'Illustrator'), 'Kunio Aoki (Kuny Noone)'],
  [T('Produção', 'Production'), 'Studio Hard Co., Ltd.'],
  [T('Editora original', 'Original publisher'), 'Futabasha'],
  ['ISBN', '4-575-76096-X'],
  [T('Edição consultada', 'Edition consulted'), T('Tradução inglesa de fãs, impressa em agosto de 2024', 'English fan translation, printed in August 2024')],
  [T('Tradução', 'Translation'), 'Milala "Lala" Landale'],
  [T('Edição inglesa', 'English editing'), 'Jose "Merk" Marr, Ida-Sofia, Seth the Archeologist'],
  [T('Scans japoneses', 'Japanese scans'), 'Orakio Rob, Gazeta de Algol'],
  [T('Formato', 'Format'), T('Livro-jogo (aventura de escolhas)', 'Gamebook (choose-your-own-adventure)')]
];

const NUMEROS = [
  ['420', T('seções numeradas', 'numbered sections')],
  ['728', T('ligações entre seções', 'links between sections')],
  ['19', T('desfechos terminais', 'terminal endings')],
  ['10', T('marcadores de memória, de A a J', 'memory markers, A to J')]
];

const INSPIRA = [
  ['Fred Saberhagen', 'Empire of the East', T('Ciência e magia num mundo posterior a uma catástrofe nuclear.', 'Science and magic in a world after a nuclear catastrophe.')],
  ['Poul Anderson', 'Operation Chaos', T('Tecnologia e instrumentos mágicos lado a lado.', 'Technology and magical tools side by side.')],
  ['Larry Niven', 'What Good Is a Glass Dagger? · The Magic Goes Away', T('Um mundo em que a magia tem lógica própria.', 'A world where magic has its own logic.')],
  ['Michael Moorcock', 'Eternal Champion (Erekosë, Elric)', T('Inspiração direta para o Chaos do livro.', 'Direct inspiration for the book\'s Chaos.')]
];

const RECURSOS = [
  ['CP', T('Combat Points', 'Combat Points'), '0', T('Força de combate do grupo; muda com eventos e equipamento.', 'The party\'s fighting strength; changes with events and gear.')],
  ['HP', T('Hit Points', 'Hit Points'), '10', T('Vitalidade do grupo, contada em conjunto.', 'The party\'s vitality, counted together.')],
  ['MP', T('Magic Points', 'Magic Points'), '0', T('Magia; requisitos e gastos podem ser diferentes.', 'Magic; requirements and costs may differ.')],
  ['Meseta', T('dinheiro', 'money'), '0', T('Compras e serviços.', 'Purchases and services.')],
  [T('Inventário', 'Inventory'), '', T('vazio', 'empty'), T('Itens ganhos, entregues e gastos.', 'Items gained, handed over and used up.')],
  ['A–J', T('marcadores', 'markers'), T('desmarcados', 'unticked'), T('A memória do que aconteceu.', 'The memory of what happened.')]
];

const MIDIAS = [
  [T('Navegação', 'Navigation'), T('Andar por mapas e labirintos', 'Walking maps and labyrinths'), T('Seções numeradas e bifurcações', 'Numbered sections and branches')],
  [T('Combate', 'Combat'), T('O programa guarda o estado e faz as contas', 'The program keeps the state and does the maths'), T('O leitor consulta a tabela BP e soma', 'The reader looks up the BP table and adds')],
  [T('Inventário', 'Inventory'), T('Interface e variáveis internas', 'Interface and internal variables'), T('Anotado à mão', 'Written down by hand')],
  [T('Memória de eventos', 'Event memory'), T('Estado do software', 'Software state'), T('Marcadores A–J', 'Markers A–J')],
  [T('Progressão', 'Progression'), T('Atributos, experiência e equipamento', 'Attributes, experience and gear'), T('Mudanças de recursos e itens prescritas pelo texto', 'Resource and item changes prescribed by the text')],
  [T('Feedback', 'Feedback'), T('Imagem, som, texto e valores', 'Image, sound, text and values'), T('Texto, ilustração e valores', 'Text, illustration and values')]
];

const ATOS = [
  {n:'I', tit:T('Camineet, Nero e a resistência', 'Camineet, Nero and the resistance'), arte:'pdf015-01', secs:'prólogo · 1 · 55 · 65',
   txt:T('O prólogo situa a história em AW 342. Nero investiga La Shiec e é morto pela polícia do regime; Alisa, que faz 15 anos naquele ano, promete continuar a luta dele. O livro dá à premissa mais peso familiar e político: Nero tinha 18 anos, trabalhava no espaçoporto, e os dois perderam os pais cedo. O marcador A registra o contato com a resistência, que pode abrir acesso a documentos.',
         'The prologue sets the story in AW 342. Nero investigates La Shiec and is killed by the regime\'s police; Alisa, who turns 15 that year, promises to carry on his fight. The book gives the premise more family and political weight: Nero was 18, worked at the spaceport, and the siblings lost their parents early. Marker A records contact with the resistance, which may open access to documents.')},
  {n:'II', tit:T('A formação da equipe', 'Forming the party'), arte:'pdf073-01', secs:'36 · 77 · 99',
   txt:T('A busca por Tyrone leva Alisa ao mercado de Paseo, onde há dois comerciantes com o mesmo nome, uma alternativa cômica e uma negociação. Myau ajuda na busca. Medusa deixou armadilhas, entre elas uma estátua que não é o guerreiro: na seção 99, o efeito da Alshline revela um zumbi, e não Tyrone.',
         'The search for Tyrone takes Alisa to the Paseo market, where two merchants share one name, with a comic alternative and a negotiation. Myau helps with the search. Medusa left traps, among them a statue that is not the warrior: in section 99 the Alshline reveals a zombie, not Tyrone.')},
  {n:'III', tit:T('Motavia: alianças, pesadelos e Lutz', 'Motavia: alliances, nightmares and Lutz'), arte:'pdf136-01', secs:'47 · 51 · 90 · 104 · 115 · 135 · 176 · 197',
   txt:T('O governador descreve uma resistência ao rei, mas a posição dele fica ambígua. O pesadelo de Alisa vira um episódio cuja consequência pode voltar muito depois. O grupo pode defender agricultores motavianos, e isso fica registrado. Lutz entra na equipe. Na confeitaria, o shortcake pode causar um incidente por levar uma fruta proibida. A seção 115 é um ramo do pesadelo, não um dos 19 finais.',
         'The governor describes a resistance against the king, but his own stance stays ambiguous. Alisa\'s nightmare becomes an episode whose consequence may return much later. The party can defend Motavian farmers, and that is recorded. Lutz joins. In the sweet shop, the shortcake may cause an incident because it contains a forbidden fruit. Section 115 is a branch of the nightmare, not one of the 19 endings.')},
  {n:'IV', tit:T('Tecnologia, prisão e liberdade de circulação', 'Technology, prison and freedom to travel'), arte:'pdf120-01', secs:'6 · 123 · 164 · 169 · 171',
   txt:T('O Dr. Luveno constrói uma nave; achar Hapsby exige informação e Polymeteral. Um homem que sofreu alterações corporais forçadas pelo regime conta que há um robô na sucata, e o livro deixa explícita a violência institucional. Na prisão, o excêntrico Dr. Amamoto traz humor. Cada informação ou objeto abre novos deslocamentos e novas escolhas.',
         'Dr. Luveno builds a ship; finding Hapsby takes information and Polymeteral. A man whose body was forcibly altered by the regime tells of a robot in the scrapyard, and the book makes the institutional violence explicit. In prison, the eccentric Dr. Amamoto brings some humour. Each piece of information or object opens new routes and new choices.')},
  {n:'V', tit:T('Dragões, Medusa e o mestre de Lutz', 'Dragons, Medusa and Lutz\'s master'), arte:null, secs:'265 · 268 · 296 · 298 · 312 · 382',
   txt:T('Equipamentos de Laconia e lutas cada vez mais difíceis. Dragon Wise ameaça a população. Tajim, mestre de Lutz, se sacrifica enfrentando o Dark Marauder, e o legado dele tem efeito na história e nas regras: o Frad Mantle pode decidir um confronto posterior. Ser petrificado pela Medusa é um dos finais de derrota.',
         'Laconian equipment and increasingly hard fights. Dragon Wise threatens the people. Tajim, Lutz\'s master, sacrifices himself against the Dark Marauder, and his legacy matters both to the story and to the rules: the Frad Mantle may decide a later battle. Being turned to stone by Medusa is one of the defeat endings.')},
  {n:'VI', tit:T('Dezolis, os mamutes e as frutas proibidas', 'Dezolis, the mammoths and the forbidden fruit'), arte:null, secs:'304 · 316 · 335 · 355 · 371',
   txt:T('O terceiro planeta traz perigos do ambiente e depoimentos contraditórios em Aukbal. Um lançador de mísseis de uso único cria uma decisão entre o agora e o depois: gastar diante da ameaça presente ou guardar. O texto liga a proibição das Laerma Berries à proteção do castelo aéreo.',
         'The third planet brings environmental hazards and conflicting accounts in Aukbal. A single-use missile launcher creates a choice between now and later: spend it on the present threat or keep it. The text ties the ban on Laerma Berries to the protection of the air castle.')},
  {n:'VII', tit:T('Baya Malay e o castelo aéreo', 'Baya Malay and the air castle'), arte:'pdf228-01', secs:'357 · 371 · 382 · 395 · 409',
   txt:T('Surge um antagonista que se apresenta como La Shiec, mas é o comandante que o substitui, e a revelação muda o sentido do primeiro confronto. Myau se transforma e leva o grupo até a fortaleza; o castelo aéreo aparece quando o musk cat se aproxima em voo. A luta com o Gold Drake termina de formas diferentes conforme a preparação. O míssil é uma possibilidade, não uma etapa obrigatória.',
         'An antagonist appears claiming to be La Shiec, but he is the commander standing in for him, and the reveal changes the meaning of the first confrontation. Myau transforms and carries the party to the fortress; the air castle appears as the musk cat approaches in flight. The fight with the Gold Drake ends differently depending on preparation. The missile is an option, not a mandatory step.')},
  {n:'VIII', tit:T('Dark Falz e o destino de Alisa', 'Dark Falz and Alisa\'s fate'), arte:null, secs:'325 · 349 · 383 · 398 · 418 · 420 · epílogo',
   txt:T('Com La Shiec derrotado, a fortaleza começa a se autodestruir e uma nave de resgate parece a saída, mas a ameaça final continua ali. No final sacrificial (398), o castelo cai e Alisa morre junto com Dark Falz. No final feliz (420), o grupo vence e salva o governador, que estava sob o controle da entidade. O epílogo revela a ascendência real de Alisa: ela vira rainha, mas a notícia de uma nova expedição a Dezolis reacende a vontade de explorar. Os dois finais não são igualmente prováveis.',
         'With La Shiec defeated, the fortress begins to self-destruct and a rescue ship seems the way out, but the final threat is still there. In the sacrificial ending (398), the castle falls and Alisa dies together with Dark Falz. In the happy ending (420), the party wins and saves the governor, who was under the entity\'s control. The epilogue reveals Alisa\'s royal ancestry: she becomes queen, but news of a new expedition to Dezolis rekindles her urge to explore. The two endings are not equally likely.')}
];

const DIFERENCAS = [
  ['Nero', T('História familiar, trabalho e investigação clandestina', 'Family history, work and clandestine investigation'), T('prólogo', 'prologue')],
  ['Suelo', T('Apresentada como tia e protetora dos irmãos', 'Presented as the siblings\' aunt and guardian'), T('7; epílogo', '7; epilogue')],
  [T('Resistência', 'Resistance'), T('Contato com um grupo antigoverno e documentos clandestinos', 'Contact with an anti-government group and clandestine documents'), '55, 65'],
  ['Kuny Noone', T('Dois comerciantes com o apelido do ilustrador', 'Two merchants bearing the illustrator\'s nickname'), '3, 36, 77'],
  ['Medusa', T('A armadilha da falsa estátua', 'The false-statue trap'), '99'],
  [T('Confeitaria', 'Sweet shop'), T('Dois doces, consequências diferentes', 'Two sweets, different consequences'), '90, 153, 197'],
  [T('Experimentos do regime', 'Regime experiments'), T('Alterações corporais impostas a um homem', 'Bodily alterations forced on a man'), '123'],
  ['Tajim', T('Sacrifício e legado de recursos', 'Sacrifice and a legacy of resources'), '268, 382'],
  [T('Castelo aéreo', 'Air castle'), T('Por que a fruta é proibida', 'Why the fruit is forbidden'), '371'],
  [T('Desfecho', 'Ending'), T('Um final sacrificial e um epílogo que reabre a aventura', 'A sacrificial ending and an epilogue that reopens the adventure'), T('398, 420, epílogo', '398, 420, epilogue')]
];

const NOMES = [['Alisa', 'Alis'], ['Tyrone', 'Odin'], ['Myau', 'Miau / Myau'], ['Lutz', 'Lutz (Noah na tradução antiga)'], ['La Shiec', 'LaShiec / Lassic'], ['Dark Falz', 'Dark Falz / Dark Force'], ['Dezolis', 'Dezoris']];

const CHAVES = [
  [T('Comportamento governado por regras', 'Rule-governed behaviour'), T('O livro dá instruções que especificam ações e consequências. Para jogar, o leitor precisa agir de acordo com elas; se de fato age assim é uma questão empírica.', 'The book gives instructions that specify actions and consequences. To play, the reader has to act on them; whether they actually do is an empirical question.')],
  [T('Escolhas concorrentes', 'Concurrent choices'), T('O formato põe caminhos lado a lado, com custos e consequências diferentes.', 'The format sets paths side by side, with different costs and consequences.')],
  [T('Custo de agir', 'Cost of acting'), T('Procurar páginas, fazer contas e anotar mudanças dá trabalho. Isso não é, por si, um procedimento de custo da resposta (response cost).', 'Finding pages, doing sums and writing changes down takes work. That is not, in itself, a response-cost procedure.')],
  [T('Encadeamento e pré-requisitos', 'Chaining and prerequisites'), T('Informação e itens habilitam novas ações. O grafo de requisitos não demonstra, sozinho, a função reforçadora condicionada de cada elo.', 'Information and items enable new actions. The requirement graph alone does not show the conditioned reinforcing function of each link.')],
  [T('Feedback e progressão', 'Feedback and progression'), T('Os efeitos numéricos e narrativos tornam as mudanças de estado visíveis. Sem dados de comportamento, não chamamos cada ganho de reforçador.', 'Numeric and narrative effects make changes of state visible. Without behavioural data, we do not call each gain a reinforcer.')],
  [T('Controle de estímulos e memória externa', 'Stimulus control and external memory'), T('As condições para agir estão no texto e na ficha. Os registros tornam parte da história do jogador consultável; a função discriminativa depende da interação observada.', 'The conditions for acting are in the text and on the chart. The records make part of the player\'s history available; their discriminative function depends on observed play.')]
];

const MARCAS = [
  ['A', T('Contato com integrante da resistência', 'Contact with a resistance member'), '65'],
  ['B', T('Gosto do governador por doces', 'The governor\'s fondness for sweets'), '47'],
  ['C', T('Informação sobre a fruta proibida', 'Information about the forbidden fruit'), '90'],
  ['D', T('Uso de Flaeli no pesadelo', 'Using Flaeli in the nightmare'), '51'],
  ['E', T('Encomenda de Amamoto recebida', 'Amamoto\'s package received'), '171'],
  ['F', T('Informação sobre o Polymeteral ou obtenção dele', 'Information on or obtaining Polymeteral'), '123, 169'],
  ['G', T('Vitória sobre Dragon Wise e informação sobre Sopia', 'Victory over Dragon Wise and information on Sopia'), '298'],
  ['H', T('Sacrifício de Tajim e legado', 'Tajim\'s sacrifice and legacy'), '268'],
  ['I', T('Depoimentos de Aukbal', 'Aukbal accounts'), '304, 355'],
  ['J', T('Ajuda aos agricultores motavianos', 'Help for the Motavian farmers'), '135']
];

const LINKS = [
  ['Gazeta de Algol', 'https://gazetadealgol.com.br/', T('arquivo brasileiro de fãs; os scans japoneses', 'Brazilian fan archive; the Japanese scans')],
  ['Nurvus Translations', 'https://yumpoplala.com/phantasystar', T('traduções de Lala', 'Lala\'s translations')],
  ['Action Chart (PDF)', 'https://yumpoplala.com/actionchart.pdf', T('ficha indicada pelo livro; disponibilidade não conferida', 'chart recommended by the book; availability not checked')]
];

window.EXTRAS = {PUBLICAR_ARTES, CRED, ARTES, FICHA, NUMEROS, INSPIRA, RECURSOS, MIDIAS, ATOS, DIFERENCAS, NOMES, CHAVES, MARCAS, LINKS};
})();
