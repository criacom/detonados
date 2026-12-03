/* Aba "Equipe": quem criou Phantasy Star (1987) e generation:1 (2003).
   Fonte editorial: pacote "Conheça a equipe" v1.0 (28/11/2026), conferido nas fontes em 28/11/2026.
   Regras: um crédito diz a função, não a autoria de cada sistema; Special Thanks não é supervisão;
   a leitura comportamental é nossa, não dos desenvolvedores. Para editar, mude só este arquivo. */
(function(){
const T = (pt, en) => ({pt, en});

/* rótulos de evidência */
const EV = {
  credito: T('crédito', 'credit'),
  depoimento: T('depoimento', 'testimony'),
  cruzamento: T('cruzamento secundário', 'secondary cross-check'),
  aberta: T('identidade não resolvida', 'identity unresolved'),
  bgd: T('interpretação BGD', 'BGD reading')
};

/* fontes locais; ok = conferida em 28/11/2026 */
const FONTES = [
  ['S02', 'SEGA, Meisaku Album: entrevista com Rieko Kodama, parte 2 (JP, 2003)', 'https://www.sega.jp/fb/album/07_ps/interview2.html', true],
  ['S01', 'SEGA, Meisaku Album: entrevista com Rieko Kodama, parte 1 (JP, 2003)', 'https://www.sega.jp/fb/album/07_ps/interview1.html', false],
  ['S03', 'World of Phantasy Star (1993), entrevista coletiva; tradução inglesa em Shmuplations', 'https://shmuplations.com/phantasystar/', true],
  ['S04', 'GAME Watch, SEGA AGES Phantasy Star: Shimomura, Kodama e Horii (M2) (JP, 2018)', 'https://game.watch.impress.co.jp/docs/news/1150731.html', true],
  ['S06', 'Créditos de PSG1 transcritos em Raido (JP)', 'https://raido.moe/staff/ps2/ps2_sega_ages_1_phantasy_star_1.html', true],
  ['S06b', 'Créditos de PSG1 transcritos em MobyGames', 'https://www.mobygames.com/game/13299/sega-ages-2500-vol1-phantasy-star-generation1/credits/ps2/', false],
  ['S07', 'SEGA AGES 2500, catálogo oficial', 'https://ages.sega.jp/onsale.html', false],
  ['S08', 'SEGA, comunicado do relançamento em PS2 Archives (2014)', 'https://prtimes.jp/main/html/rd/p/000000091.000005397.html', false],
  ['S09', 'SEGA VOICE, entrevista com Kagasei Shimomura (JP, 14/10/2004)', 'https://www.sega.jp/fb/segavoice/041014/01.html', true],
  ['S10', 'Japan Art Media, site institucional', 'https://www.jam1989.co.jp/', false],
  ['S14', 'MobyGames, Mitsuru Takahashi', 'https://www.mobygames.com/person/807306/mitsuru-takahashi/', false],
  ['S15', 'MobyGames, Kōji Tsurunaga', 'https://www.mobygames.com/person/485515/koji-tsurunaga/credits/', false],
  ['S17', 'Blog oficial de Phantasy Star Portable 2 (Mizuno)', 'https://ameblo.jp/phantasy-star-portable2/entry-10334199691.html', false],
  ['S18', 'Famitsu, entrevista com Satoshi Sakai (2014)', 'https://www.famitsu.com/news/201410/30063003.html', false],
  ['S19', 'XEBEC, créditos de Rockman.EXE (carreira de Kishimoto)', 'https://www.production-ig.co.jp/xebec/anime/rockmanexemovie/staff.html', false],
  ['S20', 'GAME Watch, D3 Publisher (JP, 2006)', 'https://game.watch.impress.co.jp/docs/20060514/d3p.htm', false],
  ['S22', 'Liber Entertainment, perfil da empresa (Hayashida)', 'https://liberent.co.jp/company/', false],
  ['S23', 'Alves de Castilho (2022), entrevista com Rieko Kodama, Domínios da Imagem (UEL)', 'https://doi.org/10.5433/2237-9126.2021v16n29p391', true],
  ['S24', 'VGDensetsu, Chieko Aoki', 'https://vgdensetsu.net/chiekoaoki/', true],
  ['S25', 'PS Cave, créditos do original', 'https://www.pscave.com/pspages/psi/psicrew.html', false],
  ['S27', 'SMS Power, Tokuhiko Uwabo', 'https://www.smspower.org/People/TokuhikoUwabo', false],
  ['S29', 'VGDensetsu, Takako Kawaguchi', 'https://vgdensetsu.net/takakokawaguchi/', true],
  ['S30', 'MobyGames, créditos do original; PS Retranslation Project', 'https://www.mobygames.com/game/8194/phantasy-star/credits/sega-master-system/', false],
  ['S34', 'Gazeta de Algol, acervo de scans (manual Tec Toy)', 'https://gazetadealgol.com.br/doku.php?id=diversos:scans:start', false],
  ['S35', 'Gazeta de Algol, tradução brasileira de generation:1', 'https://gazetadealgol.com.br/blog/category/phantasy-star-generation-1/', false],
  ['S36', 'PS Cave, tradução inglesa de generation:1', 'https://mail.pscave.com/psg1/download/', false]
];

/* o corredor de créditos do original: reconstituição a partir das transcrições (S25, S30) */
const CORREDOR = [
  ['TOTAL PLANNING', ['OSSALE KOHTA']],
  ['STORY BY', ['APRIL FOOL']],
  ['TOTAL DESIGN', ['PHOENIX RIE']],
  ['MONSTER DESIGN', ['CHAOTIC KAZ']],
  ['DESIGN', ['MYAU CHOKO', 'ROCKY NAO']],
  ['DESIGN', ['G CHIE', 'YONESAN', 'SADAMORIAN']],
  ['MAIN PROGRAM', ['MUUUU YUJI']],
  ['ASSISTANT PROGRAMMER', ['COM BLUE', 'M WAKA', 'ASI']],
  ['SOUND', ['BO']],
  ['ASSISTANT COORDINATOR', ['OTEGAMI CHIE', 'GAMER MIKI', 'FINOS PATA']],
  ['SOFT CHECK', ['WORKS NISHI']]
];

/* como as contingências nasceram: fato documentado + nossa leitura */
const ORIGENS = [
  {id:'historia', quem:'Chieko Aoki · Miki Morimoto · Rieko Kodama', fontes:['S03'],
   tit:T('Um rascunho com quase todo o diálogo', 'A draft with almost all the dialogue'),
   fato:T('Na entrevista de 1993, Morimoto conta que a ideia de história de Chieko Aoki virou o primeiro rascunho do jogo, e que quase todo o diálogo já estava escrito nele. Kodama acrescenta que esse rascunho tinha quatro planetas; o jogo saiu com três.',
          'In the 1993 interview, Morimoto says that Chieko Aoki\'s story idea became the game\'s first draft, with almost all the dialogue already written. Kodama adds that the draft had four planets; the game shipped with three.'),
   leitura:T('O texto veio antes dos sistemas. Cada fala de NPC é uma regra que o jogador pode seguir ou ignorar, e o Consult do remake devolve essas falas sob demanda.',
             'The text came before the systems. Every NPC line is a rule the player may follow or ignore, and the remake\'s Consult brings those lines back on demand.'),
   links:[['bgd', 'BGD-004', T('Consult e o papel das regras', 'Consult and the role of rules')]]},
  {id:'fuga', quem:'Miki Morimoto', fontes:['S03'],
   tit:T('Fugir depende de quem está na sua frente', 'Fleeing depends on who is in front of you'),
   fato:T('Morimoto diz que fez os números de todos os inimigos. Um detalhe: a chance de fuga não é do jogador, é um atributo de cada inimigo. Por isso escapar é fácil no começo e fica difícil no fim.',
          'Morimoto says he set the numbers for every enemy. One detail: the chance of fleeing does not belong to the player, it is an attribute of each enemy. That is why escaping is easy early on and hard at the end.'),
   leitura:T('O mesmo botão, "fugir", tem probabilidades diferentes de dar certo conforme o monstro na tela. O inimigo funciona como estímulo discriminativo para a fuga. É uma hipótese que o bestiário permite testar.',
             'The same button, "flee", has different odds of working depending on the monster on screen. The enemy works as a discriminative stimulus for fleeing. It is a hypothesis the bestiary lets us test.'),
   links:[['bgd', 'BGD-009', T('A batalha como cadeia de escolhas', 'Battle as a chain of choices')], ['pag', '#bestiario', T('Bestiário', 'Bestiary')]]},
  {id:'dinheiro', quem:'Kotaro Hayashida', fontes:['S03'],
   tit:T('O dinheiro que custava a chegar', 'Money that was slow to come'),
   fato:T('Hayashida lembra que juntar dinheiro era difícil, e que os itens básicos ficavam na loja ao lado de itens surpreendentemente caros. Morimoto completa: o Lich não deixava dinheiro nenhum.',
          'Hayashida recalls that money was hard to earn, and that basic items sat in the shop next to surprisingly expensive ones. Morimoto adds that the Lich dropped no money at all.'),
   leitura:T('Preço alto e pouca renda alongam o caminho até o próximo equipamento. É uma consequência programada potencialmente reforçadora, adiada de propósito, e é ela que sustenta o grind.',
             'High prices and low income stretch the road to the next piece of gear. It is a programmed, potentially reinforcing consequence, deliberately delayed, and it is what sustains grinding.'),
   links:[['bgd', 'BGD-010', T('Mesetas, equipamentos e custo de resposta', 'Meseta, equipment and response cost')], ['bgd', 'BGD-001', T('Por que fazer grind?', 'Why grind?')]]},
  {id:'monstros', quem:'Rieko Kodama · Kazuyuki Shibata', fontes:['S02', 'S03'],
   tit:T('Medusa e golems, por gosto de quem desenhava', 'Medusa and golems, because the designer liked them'),
   fato:T('Kodama conta que não desenhou os monstros: o projeto era grande demais para uma pessoa só. Quem os desenhava gostava de fantasia clássica, e por isso aparecem Medusa e os golems. O crédito de Monster Design é de Kazuyuki Shibata. Em 1993, a equipe ainda lembra o teste de quantos Zombies cabiam numa luta, que deixou todos enojados.',
          'Kodama says she did not draw the monsters: the project was too big for one person. Whoever drew them liked classic fantasy, which is why Medusa and the golems appear. The Monster Design credit goes to Kazuyuki Shibata. In 1993 the team still remembered testing how many Zombies could fit in one fight, which grossed everyone out.'),
   leitura:T('Monstros animados e reconhecíveis viram sinais. O jogador aprende a ler a figura antes de agir, e o remake mantém essa lógica com seus recolors.',
             'Animated, recognisable monsters become signals. Players learn to read the figure before acting, and the remake keeps that logic with its recolours.'),
   links:[['bst', 'medusa', T('Medusa', 'Medusa')], ['bst', 'gaia', T('Gaia', 'Gaia')], ['bst', 'golem', T('Golem', 'Golem')], ['bst', 'zombie', T('Zombie', 'Zombie')]]},
  {id:'bytes', quem:'Yuji Naka', fontes:['S04'],
   tit:T('Cada byte economizado', 'Every byte saved'),
   fato:T('Em 2018, Naoki Horii, da M2, contou que Naka escreveu uma rotina de compressão diferente para quase cada gráfico de monstro, só para economizar espaço no cartucho. A M2 conseguiu abrir cerca de 90% deles; o Mad Doctor teve de ser copiado à mão para a enciclopédia da versão de Switch.',
          'In 2018, Naoki Horii of M2 said that Naka wrote a different compression routine for almost every monster graphic, just to save space on the cartridge. M2 managed to unpack about 90% of them; the Mad Doctor had to be copied by hand for the Switch version\'s encyclopedia.'),
   leitura:T('O limite técnico decidiu quanto mundo cabia. Labirintos em 3D e monstros animados no Master System foram uma escolha cara, paga em bytes.',
             'The technical limit decided how much world could fit. 3D labyrinths and animated monsters on the Master System were an expensive choice, paid for in bytes.'),
   links:[['bst', 'mad-doctor', T('Mad Doctor', 'Mad Doctor')]]},
  {id:'salvar', quem:'Kotaro Hayashida', fontes:['S03'],
   tit:T('O save que podia prender o jogador', 'The save that could trap the player'),
   fato:T('Hayashida descreve um problema do original: como dava para salvar dentro das dungeons, um jogador podia gravar o jogo num ponto de onde não conseguia mais sair.',
          'Hayashida describes a problem in the original: because you could save inside dungeons, a player could record the game at a point from which there was no way out.'),
   leitura:T('Salvar é uma resposta de esquiva: protege contra a perda do progresso. Aqui a mesma resposta podia produzir a perda que devia evitar.',
             'Saving is an avoidance response: it protects against losing progress. Here the same response could produce the very loss it was meant to prevent.'),
   links:[['bgd', 'BGD-008', T('Salvar para não perder', 'Saving so as not to lose')]]},
  {id:'titulo', quem:'Yuji Naka · Miki Morimoto', fontes:['S03'],
   tit:T('Um nome tirado de uma canção', 'A name taken from a song'),
   fato:T('Segundo Morimoto, Naka tirou o "Fantasy" da canção "Nagisa no Fantasy", da cantora Noriko Sakai, e dali chegou a "Phantasy Star". O nome acabou combinando com o jogo.',
          'According to Morimoto, Naka took the "Fantasy" from the song "Nagisa no Fantasy" by the singer Noriko Sakai, and from there arrived at "Phantasy Star". The name ended up suiting the game.'),
   leitura:null, links:[]},
  {id:'creditos', quem:'Kotaro Hayashida · Rieko Kodama', fontes:['S03'],
   tit:T('Os créditos também são um labirinto', 'The credits are a labyrinth, too'),
   fato:T('No fim do original, o jogador anda por um labirinto com os nomes da equipe nas paredes. Kodama lembra que a decisão veio no finalzinho do desenvolvimento; Hayashida explica que ficou fácil porque o programa já tinha a rotina de cair num buraco.',
          'At the end of the original, the player walks through a labyrinth with the team\'s names on the walls. Kodama recalls that the decision came at the very end of development; Hayashida explains it was easy because the program already had the routine for falling through a pit.'),
   leitura:T('A equipe se despede com a mesma ação que o jogador repetiu o jogo inteiro: andar pelo corredor. O topo desta página reconstitui esse labirinto.',
             'The team says goodbye with the same action the player repeated all game long: walking down the corridor. The top of this page recreates that labyrinth.'),
   links:[['ancora', '#eq-topo', T('Voltar ao corredor', 'Back to the corridor')]]}
];

/* o original: cards */
const ORIGINAL = [
  {id:'hayashida', nome:'Kotaro Hayashida', jp:'林田浩太郎', alc:'Ossale Kohta', cargo:'Total Planning', ev:['credito', 'depoimento'], fontes:['S03', 'S22', 'S25'],
   txt:T('O planejador principal, também de Alex Kidd in Miracle World. Na conversa de 1993 fala do dinheiro escasso, do save que prendia jogadores e do labirinto dos créditos.',
         'The lead planner, also behind Alex Kidd in Miracle World. In the 1993 conversation he talks about scarce money, the save that trapped players and the credits labyrinth.')},
  {id:'kodama', nome:'Rieko Kodama', jp:'小玉理恵子', alc:'Phoenix Rie', cargo:'Total Design', ev:['credito', 'depoimento'], fontes:['S02', 'S03', 'S23'],
   txt:T('Desenhou os personagens, os mapas 2D, os fundos de batalha e os moradores das cidades. Os monstros ficaram com outra pessoa. Ela tem uma homenagem própria na página inicial.',
         'She drew the characters, the 2D maps, the battle backgrounds and the townspeople. The monsters went to someone else. She has her own tribute on the home page.'),
   link:['#homenagem', T('Ler a homenagem', 'Read the tribute')]},
  {id:'aoki', nome:'Chieko Aoki', jp:'青木千恵子', alc:'Otegami Chie', cargo:'Assistant Coordinator', ev:['credito', 'depoimento', 'cruzamento'], fontes:['S03', 'S24'],
   txt:T('A ideia de história dela virou o primeiro rascunho, já com quase todo o diálogo. Em Phantasy Star II passou a planejar e escrever o roteiro.',
         'Her story idea became the first draft, already with almost all the dialogue. On Phantasy Star II she went on to plan and write the scenario.')},
  {id:'morimoto', nome:'Miki Morimoto', jp:'森本三樹', alc:'Gamer Miki', cargo:'Assistant Coordinator', ev:['credito', 'depoimento'], fontes:['S03', 'S25'],
   txt:T('Fez os números de todos os inimigos, inclusive a chance de fuga de cada um. É o trabalho mais próximo do que hoje se chama balanceamento.',
         'He set the numbers for every enemy, including each one\'s chance of escape. It is the closest thing to what is now called balancing.')},
  {id:'naka', nome:'Yuji Naka', jp:'中裕司', alc:'Muuuu Yuji', cargo:'Main Program', ev:['credito', 'depoimento'], fontes:['S03', 'S04'],
   txt:T('O programador principal. Comprimiu cada monstro de um jeito para caber no cartucho e deu nome ao jogo. Depois ficou conhecido por Sonic the Hedgehog.',
         'The lead programmer. He compressed each monster its own way to fit the cartridge and named the game. He later became known for Sonic the Hedgehog.')},
  {id:'shibata', nome:'Kazuyuki Shibata', jp:'柴田和幸', alc:'Chaotic Kaz', cargo:'Monster Design', ev:['credito', 'depoimento'], fontes:['S02', 'S03', 'S30'],
   txt:T('O crédito de design de monstros é dele, e ele participa da conversa de 1993 como designer gráfico. Não atribuímos a ele monstros específicos sem documento.',
         'The monster design credit is his, and he takes part in the 1993 conversation as a graphic designer. We do not credit him with specific monsters without a document.')},
  {id:'ohshima', nome:'Naoto Ohshima', jp:'大島直人', alc:'Rocky Nao', cargo:'Design', ev:['credito', 'depoimento'], fontes:['S02', 'S30'],
   txt:T('Kodama conta que foi ele quem desenhou Tairon, o Odin da tradução v3.02. Anos depois desenhou o primeiro Sonic.',
         'Kodama says he was the one who drew Tairon, the Odin of the v3.02 translation. Years later he designed the first Sonic.'),
   link:['#char-odin', T('Ver Odin', 'See Odin')]},
  {id:'kawaguchi', nome:'Takako Kawaguchi', jp:'川口貴子', alc:'Myau Choko', cargo:'Design', ev:['credito', 'cruzamento'], fontes:['S02', 'S29'],
   txt:T('"Acho que quem desenhou Miau foi a Choko-chan", diz Kodama, sem certeza. Uma base biográfica liga o apelido a Kawaguchi.',
         '"I think it was Choko-chan who designed Myau," Kodama says, without certainty. A biographical database links the nickname to Kawaguchi.'),
   link:['#char-miau', T('Ver Miau', 'See Myau')]},
  {id:'uwabo', nome:'Tokuhiko Uwabo', jp:'上保徳彦', alc:'Bo', cargo:'Sound', ev:['credito', 'depoimento'], fontes:['S03', 'S27'],
   txt:T('Compôs a trilha. Na época, conta ele, toda a música dos jogos de console da Sega saía dele e de mais uma pessoa.',
         'He composed the soundtrack. At the time, he says, all the music for Sega\'s console games came from him and one other person.')}
];

const PSEUDONIMOS = [
  ['April Fool', 'Story By', T('Não resolvida. A história-base é atribuída a Aoki, mas nenhuma fonte liga esse apelido a ela.', 'Unresolved. The base story is attributed to Aoki, but no source links this alias to her.'), 'aberta'],
  ['Finos Pata', 'Assistant Coordinator', T('Yasushi Takeuchi, segundo identificação secundária.', 'Yasushi Takeuchi, by secondary identification.'), 'cruzamento'],
  ['Sadamorian', 'Design', T('Koki Sadamori, segundo identificação secundária.', 'Koki Sadamori, by secondary identification.'), 'cruzamento'],
  ['G Chie', 'Design', T('Não resolvida. Não é a mesma pessoa que Otegami Chie.', 'Unresolved. Not the same person as Otegami Chie.'), 'aberta'],
  ['Yonesan', 'Design', T('Não resolvida.', 'Unresolved.'), 'aberta'],
  ['Works Nishi', 'Soft Check', T('Akinori Nishiyama, segundo identificação secundária.', 'Akinori Nishiyama, by secondary identification.'), 'cruzamento'],
  ['Com Blue', 'Assistant Programmer', T('Matsuhide Mizoguchi, segundo identificação secundária.', 'Matsuhide Mizoguchi, by secondary identification.'), 'cruzamento'],
  ['M Waka', 'Assistant Programmer', T('Masahiro Wakayama, segundo identificação secundária.', 'Masahiro Wakayama, by secondary identification.'), 'cruzamento'],
  ['Asi', 'Assistant Programmer', T('Toshinori Asai, segundo identificação secundária.', 'Toshinori Asai, by secondary identification.'), 'cruzamento']
];

/* o remake: estrutura e cards */
const ESTRUTURA = [
  ['SEGA', T('licencia, supervisiona e distribui', 'licenses, supervises and distributes'), 'S09'],
  ['3D-AGES · D3 Publisher', T('a D3 fundou com a Sega a empresa da linha e coordena o desenvolvimento', 'D3 co-founded the line\'s company with Sega and coordinates development'), 'S09'],
  ['Japan Art Media', T('produz o jogo', 'produces the game'), 'S06'],
  ['Sonic Team', T('desenho principal dos personagens, arte da caixa e consultoria de design', 'main character design, package art and design advice'), 'S06'],
  ['XEBEC', T('gráficos das cenas de evento', 'event scene graphics'), 'S06']
];

const REMAKE = [
  {id:'mizuno', nome:'Akikazu Mizuno', jp:'水野暁一', casa:'Sonic Team', cargo:'Package & Main Character Design', ev:['credito'], fontes:['S06', 'S08', 'S17'], media:'ART-CAPA-JP',
   txt:T('Redesenhou Alis, Odin, Miau e Lutz para 2003 e fez a arte da caixa. Mais tarde participou da direção de arte de Phantasy Star Portable. As cenas ilustradas do jogo não são dele: são da XEBEC.',
         'He redrew Alis, Odin, Myau and Lutz for 2003 and painted the box art. He later worked on the art direction of Phantasy Star Portable. The illustrated scenes in the game are not his: they are XEBEC\'s.')},
  {id:'xebec', nome:'XEBEC', jp:'ジーベック', casa:T('estúdio de animação', 'animation studio'), cargo:'Event Graphics', ev:['credito', 'cruzamento'], fontes:['S06', 'S06b', 'S19'], media:'CG-ALIS-MIAU',
   txt:T('O estúdio fez as cenas paradas que contam a história. Transcrições secundárias creditam Seiji Kishimoto (岸本誠司) pelo desenho dos personagens e pela direção de animação dessas cenas.',
         'The studio made the still scenes that tell the story. Secondary transcriptions credit Seiji Kishimoto (岸本誠司) with the character design and animation direction of those scenes.')},
  {id:'jam', nome:'Japan Art Media', jp:'日本アートメディア', casa:T('Mitsuru Takahashi · Kōji Tsurunaga · Yoshitaka Yoshikawa', 'Mitsuru Takahashi · Kōji Tsurunaga · Yoshitaka Yoshikawa'), cargo:'Game Production', ev:['credito', 'cruzamento'], fontes:['S06', 'S10', 'S14', 'S15'],
   txt:T('Os três nomes da JAM aparecem juntos em Game Production: 高橋充, 鶴長浩二 e 吉川義賢. Os créditos não dizem quem dirigiu, quem escreveu os diálogos novos ou quem balanceou o jogo. A JAM tem experiência em RPGs como Lunar.',
         'The three JAM names appear together under Game Production: 高橋充, 鶴長浩二 and 吉川義賢. The credits do not say who directed, who wrote the new dialogue or who balanced the game. JAM has experience with RPGs such as Lunar.')},
  {id:'sakai', nome:'Satoshi Sakai', jp:'酒井智史', casa:'Sonic Team', cargo:'Design Advisor', ev:['credito'], fontes:['S06', 'S18'],
   txt:T('Consultor de design creditado no remake. Mais tarde dirigiu e produziu jogos de Phantasy Star Online. Não foi o diretor do remake.',
         'The credited design advisor on the remake. He later directed and produced Phantasy Star Online titles. He was not the remake\'s director.')},
  {id:'saitoh', nome:'Daisei Saitoh', jp:'齋藤大成', casa:'D3 Publisher', cargo:'Producer', ev:['credito'], fontes:['S06', 'S20'],
   txt:T('O produtor do remake, do lado da D3, que coordenava estúdios parceiros na linha.',
         'The remake\'s producer, on D3\'s side, which coordinated partner studios across the line.')},
  {id:'shimomura', nome:'Kagasei Shimomura', jp:'下村一誠', casa:'SEGA', cargo:'Marketing', ev:['credito', 'depoimento'], fontes:['S06', 'S09', 'S04'],
   txt:T('Produtor da linha SEGA AGES 2500 na Sega. Em 2004 explicou que a ideia era levar os clássicos a mais gente por um preço baixo, e que refazer era um meio, não o objetivo. Em 2018 voltou a falar de Phantasy Star ao lado de Kodama.',
         'Producer of the SEGA AGES 2500 line at Sega. In 2004 he explained that the idea was to bring the classics to more people at a low price, and that remaking was a means, not the goal. In 2018 he spoke about Phantasy Star again alongside Kodama.')}
];

/* créditos do remake conferidos em S06 (Raido) */
const CREDITOS = [
  ['Producer', ['齋藤大成 · Daisei Saitoh']],
  ['Marketing', ['参鍋誠二郎 · Seijirou Sannabe', '下村一誠 · Kagasei Shimomura']],
  ['Game Production', ['日本アートメディア · Japan Art Media', '高橋充 · Mitsuru Takahashi', '吉川義賢 · Yoshitaka Yoshikawa', '鶴長浩二 · Kōji Tsurunaga']],
  ['Package & Main Character Design', ['水野暁一 · Akikazu Mizuno (Sonic Team)']],
  ['Design Advisor', ['酒井智史 · Satoshi Sakai (Sonic Team)']],
  ['Game Graphics', ['伊東大典 · Daisuke Itou', '江良奈緒美 · Naomi Era', '山口明日香 · Asuka Yamaguchi']],
  ['Game Program', ['間中哲也 · Tetsuya Manaka', '米山裕 · Hiroshi Yoneyama']],
  ['Game Sound Arrange', ['大田雄一 · Yūichi Ōta', '菅井信義 · Nobuyoshi Sugai']],
  ['Event Graphics', ['ジーベック · XEBEC']]
];
const SECUNDARIOS = [
  ['Event graphics: design de personagens e direção de animação', 'Event graphics: character design and animation direction', '岸本誠司 · Seiji Kishimoto'],
  ['Event graphics: supervisão de produção', 'Event graphics: production supervision', '佐藤徹 · Tōru Satō'],
  ['Key animation', 'Key animation', '前田明寿 · 坂崎忠 · 佐藤天昭 · 高見明男'],
  ['Backgrounds', 'Backgrounds', 'Production-ai · 小山俊久 · 川合文江 · 菱沼康範'],
  ['Finish work', 'Finish work', 'Studio Taj'],
  ['Production', 'Production', '岡島信幸 · 武田憲太郎 · 高木伸也']
];
const AGRADECE = ['中裕司 · Yuji Naka (Sonic Team)', '小玉理恵子 · Rieko Kodama (OVERWORKS)'];

/* do original ao remake */
const COMPARA = [
  [T('Labirintos', 'Labyrinths'), T('Primeira pessoa; o jogador se orienta pela memória ou por mapas desenhados à mão.', 'First person; players find their way by memory or hand-drawn maps.'), T('Mesmos labirintos, com recursos próprios de orientação.', 'Same labyrinths, with their own orientation aids.'), T('Como muda o custo de se orientar e a disponibilidade de pistas?', 'How do the cost of finding one\'s way and the availability of cues change?'), 'BGD-007'],
  [T('Informação', 'Information'), T('Pistas espalhadas pelos NPCs e pela exploração.', 'Clues spread across NPCs and exploration.'), T('Consult: o grupo comenta a situação quando o jogador pede.', 'Consult: the party comments on the situation when the player asks.'), T('A pista verbal muda a busca e os erros de navegação?', 'Does the verbal clue change searching and navigation errors?'), 'BGD-004'],
  [T('Combate e recursos', 'Combat and resources'), T('Turnos, itens e magia.', 'Turns, items and magic.'), T('Cristais consumíveis e Collabos ampliam as decisões.', 'Consumable crystals and Collabos widen the decisions.'), T('Como se distribuem o custo das ações e o gasto de recursos?', 'How are action costs and resource spending distributed?'), 'BGD-011'],
  [T('Som e imagem', 'Sound and image'), T('Monstros animados; trilha em PSG e em FM.', 'Animated monsters; soundtrack in PSG and FM.'), T('Arte nova, arranjos novos e cenas ilustradas.', 'New art, new arrangements and illustrated scenes.'), T('Que sinais tornam a mudança de estado mais fácil de perceber?', 'Which signals make a change of state easier to notice?'), 'BGD-013'],
  [T('Progressão', 'Progression'), T('Mesetas, experiência, acesso a áreas e equipamento.', 'Meseta, experience, access to areas and gear.'), T('A mesma progressão, com mais camadas de equipamento e status.', 'The same progression, with more layers of gear and status.'), T('Que estratégias o novo arranjo favorece?', 'Which strategies does the new arrangement favour?'), 'BGD-010']
];

const ENTREVISTAS = [
  ['1993', 'World of Phantasy Star', T('Entrevista coletiva, tradução inglesa', 'Group interview, English translation'), 'https://shmuplations.com/phantasystar/', T('A história, os monstros, o dinheiro, a fuga, o labirinto dos créditos e a origem do título.', 'The story, monsters, money, fleeing, the credits labyrinth and the origin of the title.')],
  ['2003', 'SEGA Meisaku Album', T('Rieko Kodama, em japonês', 'Rieko Kodama, in Japanese'), 'https://www.sega.jp/fb/album/07_ps/interview2.html', T('Quem desenhou o quê: personagens, mapas, monstros, Miau e Tairon.', 'Who drew what: characters, maps, monsters, Myau and Tairon.')],
  ['2004', 'SEGA VOICE', T('Kagasei Shimomura, em japonês', 'Kagasei Shimomura, in Japanese'), 'https://www.sega.jp/fb/segavoice/041014/01.html', T('Por que existe a linha SEGA AGES 2500 e como Sega e D3 dividiam o trabalho.', 'Why the SEGA AGES 2500 line exists and how Sega and D3 split the work.')],
  ['2006', 'GAME Watch', T('D3 Publisher, em japonês', 'D3 Publisher, in Japanese'), 'https://game.watch.impress.co.jp/docs/20060514/d3p.htm', T('O modelo de produção com estúdios parceiros. Contexto da indústria, não fala de PSG1.', 'The production model with partner studios. Industry context; it does not discuss PSG1.')],
  ['2018', 'GAME Watch', T('Shimomura, Kodama e Horii (M2), em japonês', 'Shimomura, Kodama and Horii (M2), in Japanese'), 'https://game.watch.impress.co.jp/docs/news/1150731.html', T('A compressão de Naka, o mapa automático da versão de Switch e a resistência de Kodama ao remake.', 'Naka\'s compression, the Switch version\'s auto-map and Kodama\'s resistance to the remake.')],
  ['2022', 'Domínios da Imagem (UEL)', T('Gabriel Alves de Castilho entrevista Kodama, em português', 'Gabriel Alves de Castilho interviews Kodama, in Portuguese'), 'https://ojs.uel.br/revistas/uel/index.php/dominiosdaimagem/article/view/42501', T('Arte, personagens e a série, numa entrevista feita em 2020.', 'Art, characters and the series, in an interview conducted in 2020.')]
];

window.EQUIPE = {EV, FONTES, CORREDOR, ORIGENS, ORIGINAL, PSEUDONIMOS, ESTRUTURA, REMAKE, CREDITOS, SECUNDARIOS, AGRADECE, COMPARA, ENTREVISTAS};
})();
