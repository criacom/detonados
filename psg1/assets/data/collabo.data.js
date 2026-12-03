/* Aba "Collabo Lab": cristais, harmonias e as oito conquistas de classe.
   Fonte editorial: CRIACOM_PSG1_Collabo_Lab v1.0 (28/11/2026). Tabela de pares e classes conferida
   na Collaboration List de Bokokun (GameFAQs) em 28/11/2026. IDs de classe estáveis: use-os em revisões.
   Página de consulta: nada é gravado; filtros e calculadora vivem só na memória da aba aberta. */
(function(){
const T = (pt, en) => ({pt, en});

/* seis cristais; ordem fixa usada na matriz */
const CRISTAIS = [
  {id:'flaeli', nome:'Flaeli', alias:'Fire', jp:'フレエリ', preco:5500, cor:'#F0643C', letra:'Fl', funcao:T('Fogo', 'Fire'), evid:T('nome lido no print de inventário', 'name read in the inventory screenshot')},
  {id:'frozhe', nome:'Frozhe', alias:'Ice / Frost', jp:'フローゼ', preco:5500, cor:'#7FD4F5', letra:'Fz', funcao:T('Gelo', 'Ice'), evid:T('nome lido no print de inventário', 'name read in the inventory screenshot')},
  {id:'hewn', nome:'Hewn', alias:'Wind', jp:'ヒューン', preco:5500, cor:'#5FD38A', letra:'W', funcao:T('Vento', 'Wind'), evid:T('nome lido no print de inventário', 'name read in the inventory screenshot')},
  {id:'tandre', nome:'Tandre', alias:'Thunder', jp:'タンドレ', preco:5500, cor:'#F3C94A', letra:'T', funcao:T('Eletricidade', 'Lightning'), evid:T('nome lido no print de inventário', 'name read in the inventory screenshot')},
  {id:'heal', nome:'Heal', alias:'Heal', jp:'ヒール', preco:7000, cor:'#FF9FC8', letra:'H', funcao:T('Cura de HP', 'HP recovery'), evid:T('grafia do patch ainda a conferir no print', 'patch spelling still to check in a screenshot'), pendente:true},
  {id:'curala', nome:'Curala', alias:'Cure', jp:'キュアラ', preco:7000, cor:'#B48CFF', letra:'C', funcao:T('Cura de status', 'Status recovery'), evid:T('nome lido no print de inventário', 'name read in the inventory screenshot')}
];

/* pares iguais (versões reforçadas, aliases históricos) */
const GEMEOS = {flaeli:'Flare-2', frozhe:'Freeze-2', hewn:'Whirl-2', tandre:'Thunder-2', heal:'Heal-2', curala:null};

/* 15 harmonias: [superior, inferior] na ordem sugerida pelas fontes de durabilidade */
const HARMONIAS = [
  {id:'explosion', nome:'Explosion', par:['frozhe', 'flaeli'], tipo:'ataque', efeito:T('Fogo; o alvo varia conforme a arma e a fonte.', 'Fire; the target varies by weapon and source.')},
  {id:'firestorm', nome:'Firestorm', par:['hewn', 'flaeli'], tipo:'ataque', efeito:T('Fogo em vários inimigos.', 'Fire on several enemies.')},
  {id:'disaster', nome:'Disaster', par:['flaeli', 'tandre'], tipo:'ataque', efeito:T('Fogo em todos os inimigos.', 'Fire on all enemies.')},
  {id:'firewall', nome:'Firewall', par:['flaeli', 'heal'], tipo:'ataque', efeito:T('Fogo concentrado em um inimigo.', 'Concentrated fire on one enemy.')},
  {id:'hellgate', nome:"Hell's Invitation", alias:'Hellgate', par:['curala', 'flaeli'], tipo:'ataque', efeito:T('Dano não elemental concentrado.', 'Concentrated non-elemental damage.')},
  {id:'blizzard', nome:'Blizzard', par:['frozhe', 'hewn'], tipo:'ataque', efeito:T('Gelo em todos os inimigos.', 'Ice on all enemies.')},
  {id:'flashfreeze', nome:'Flashfreeze', par:['frozhe', 'tandre'], tipo:'ataque', efeito:T('Gelo em todos os inimigos.', 'Ice on all enemies.')},
  {id:'luster', nome:'Luster Banish', alias:'Lusterbanish', par:['heal', 'frozhe'], tipo:'ataque', efeito:T('Dano não elemental alto em um inimigo.', 'High non-elemental damage on one enemy.')},
  {id:'snowslider', nome:'Snowslider', par:['frozhe', 'curala'], tipo:'ataque', efeito:T('Gelo em todos os inimigos.', 'Ice on all enemies.')},
  {id:'tornado', nome:'Tornado', par:['hewn', 'tandre'], tipo:'ataque', efeito:T('Vento em todos os inimigos.', 'Wind on all enemies.')},
  {id:'recovery', nome:'Recovery', par:['heal', 'hewn'], tipo:'suporte', efeito:T('Recupera o HP de todo o grupo.', 'Restores the whole party\'s HP.'), requer:T('alguém com HP faltando', 'someone missing HP')},
  {id:'medical', nome:'Medical Treatment', alias:'Medicaltreat', par:['hewn', 'curala'], tipo:'suporte', efeito:T('Remove condições de status do grupo.', 'Clears the party\'s status ailments.'), requer:T('uma condição de status', 'a status ailment')},
  {id:'lastphoton', nome:'Last Photon', alias:'Final Photon (HINTS v3.02) · Lastphoton', par:['tandre', 'heal'], tipo:'suporte', efeito:T('Recupera o MP de um aliado.', 'Restores one ally\'s MP.'), requer:T('MP faltando', 'missing MP')},
  {id:'thunderstorm', nome:'Thunderstorm', par:['tandre', 'curala'], tipo:'ataque', efeito:T('Eletricidade em um inimigo, que pode paralisar.', 'Lightning on one enemy, which may paralyse.')},
  {id:'return', nome:'Return', par:['heal', 'curala'], tipo:'suporte', efeito:T('Ressuscita um aliado.', 'Revives one ally.'), requer:T('um aliado caído', 'a fallen ally')}
];

/* oito classes; rota: rec = recomendada, alt = alternativa, div = divergente (testar) */
const CLASSES = [
  {id:'alis-sword', pers:'alis', classe:T('Espadas', 'Swords'), ach:'This Sword Fears No One', sugerida:'Laconian Sword',
   armas:['Short Sword', 'Iron Sword', 'Buster Sword', 'Titanium Sword', 'Light Saber', 'Laconian Sword'],
   rota:[['tornado', 'rec'], ['thunderstorm', 'rec'], ['luster', 'rec'], ['firewall', 'alt'], ['medical', 'alt']]},
  {id:'alis-short-blade', pers:'alis', classe:T('Adagas', 'Short blades'), ach:'A Knife Is Enough to Survive', sugerida:'Edge',
   armas:['Dagger', 'Knife', 'Edge', 'Ripper'],
   rota:[['hellgate', 'rec'], ['flashfreeze', 'rec'], ['explosion', 'rec'], ['recovery', 'alt'], ['snowslider', 'div']]},
  {id:'myau-fangs', pers:'myau', classe:T('Presas', 'Fangs'), ach:'Sharpened Fangs', sugerida:'Silver Tusk / Marble Tusk',
   armas:['Silver Tusk', 'Marble Tusk', 'Iron Fang', 'Golden Tusk'],
   rota:[['blizzard', 'rec'], ['snowslider', 'rec'], ['thunderstorm', 'rec'], ['return', 'alt']]},
  {id:'myau-claws', pers:'myau', classe:T('Garras', 'Claws'), ach:'Time to Show the Claws', sugerida:'Iron Claw',
   armas:['Bronze Claw', 'Saber Claw', 'Iron Claw', 'Crystal Claw'],
   rota:[['firestorm', 'rec'], ['firewall', 'rec'], ['explosion', 'rec'], ['lastphoton', 'alt']]},
  {id:'odin-heavy-blade', pers:'odin', classe:T('Armas pesadas', 'Heavy blades'), ach:'Burying the Hatchet', sugerida:'Battle Axe / Great Axe',
   armas:['Iron Axe', 'Battle Axe', 'Great Axe', 'Laconian Axe', 'Claymore*'],
   rota:[['firestorm', 'rec'], ['firewall', 'rec'], ['luster', 'rec'], ['thunderstorm', 'alt']]},
  {id:'odin-firearm', pers:'odin', classe:T('Armas de fogo', 'Firearms'), ach:'Biting the Bullet', sugerida:'Needle Gun',
   armas:['Needle Gun', 'Heat Gun', 'Rifle', 'Machine Gun', 'Gatling Gun'],
   rota:[['disaster', 'rec'], ['tornado', 'rec'], ['recovery', 'rec'], ['flashfreeze', 'div']]},
  {id:'lutz-cane', pers:'lutz', classe:T('Cajados', 'Canes and rods'), ach:'Genius in Motion', sugerida:'Crystal Rod',
   armas:['Wood Cane', 'Magic Stick', 'Crystal Rod', 'Magic Staff', 'Psycho Wand'],
   rota:[['hellgate', 'rec'], ['luster', 'rec'], ['lastphoton', 'rec'], ['medical', 'alt'], ['return', 'alt']]},
  {id:'lutz-slicer', pers:'lutz', classe:T('Bumerangues', 'Slicers'), ach:'Razor Edge', sugerida:'Slicer',
   armas:['Slicer', 'Boomerang', 'Cutter', 'Saucer'],
   rota:[['disaster', 'rec'], ['blizzard', 'rec'], ['snowslider', 'rec']]}
];

const PERS = {
  alis:{nome:'Alis', alias:'Alisa', char:'alis', img:'assets/img/personagens/alis-retrato-1.webp'},
  myau:{nome:'Myau', alias:'Miau', char:'miau', img:'assets/img/personagens/miau-retrato.webp'},
  odin:{nome:'Odin', alias:'Tyrone', char:'odin', img:'assets/img/personagens/odin-retrato-1.webp'},
  lutz:{nome:'Lutz', alias:'Noah', char:'noah', img:'assets/img/personagens/lutz-retrato-1.webp'}
};

const FARM = [
  T('Garanta as duas classes de arma de cada personagem antes de partir. Nunca venda a última arma de uma classe; a mais barata já serve.', 'Make sure each character has both weapon classes before you leave. Never sell the last weapon of a class; the cheapest one is enough.'),
  T('Compre os cristais em Camineet, volte a Gothic e use a nave até Skure. Lute em encontros comuns nas áreas já abertas de Dezoris, perto de um ponto seguro. Se estiver perigoso, troque de área; não force passagens fechadas.', 'Buy the crystals in Camineet, go back to Gothic and fly to Skure. Fight regular encounters in the open areas of Dezoris, near a safe point. If it gets dangerous, change area; do not force locked passages.'),
  T('A EXP e as mesetas das lutas pagam as reposições. Não medimos ganho por hora nem achamos um inimigo ótimo: o melhor lugar depende do nível, da defesa e da velocidade do grupo.', 'The EXP and meseta from fights pay for replacements. We did not measure an hourly rate or find a best enemy: the best spot depends on the party\'s level, defence and speed.'),
  T('Feche as três harmonias de uma classe e confira o desbloqueio antes de passar à próxima. Se todas estiverem pendentes: Alis, Myau, Odin e Lutz. Dá para dividir em sessões, desde que entre uma conquista e outra.', 'Finish one class\'s three harmonies and check the unlock before moving on. If all are pending: Alis, Myau, Odin and Lutz. You can split it into sessions, as long as you stop between achievements.'),
  T('Guarde dinheiro para a história: o IceDecker, em Aukbar, custa 56.200 mesetas num guia histórico. Depois do treino, volte às melhores armas e guarde cristais para os chefes.', 'Keep money for the story: the IceDecker in Aukbar costs 56,200 meseta in a historical guide. After training, switch back to your best weapons and keep crystals for bosses.')
];

const EXECUTAR = [
  T('Equipe primeiro a arma da classe certa. Trocar de arma pode desequipar os cristais: reabra o inventário e confira as duas pedras destacadas em amarelo.', 'Equip the right weapon class first. Changing weapons can unequip the crystals: reopen the inventory and check both stones are highlighted in yellow.'),
  T('Siga a ordem de slots sugerida (superior e inferior). O par e a classe decidem se a harmonia existe; a ordem é um possível ganho de durabilidade, não uma exigência da conquista.', 'Follow the suggested slot order (upper and lower). The pair and the class decide whether the harmony exists; the order is a possible durability gain, not an achievement requirement.'),
  T('Num encontro comum, Fight → COLLABO, e confirme a harmonia pelo nome. Se só aparece magia básica, não gaste o turno: confira a classe e se as duas pedras ainda estão lá.', 'In a regular encounter, Fight → COLLABO, and confirm the harmony by name. If only a basic spell shows, do not waste the turn: check the class and whether both stones are still there.'),
  T('Ponha os outros em Defense, para ninguém matar o alvo antes da vez certa. A harmonia tem de ser executada, não só escolhida. Recovery pede HP faltando, Last Photon MP faltando, Medical Treatment uma condição de status e Return um aliado caído; prefira as ofensivas a provocar mortes.', 'Put the others on Defense so nobody kills the target too early. The harmony must actually execute, not just be chosen. Recovery needs missing HP, Last Photon missing MP, Medical Treatment a status ailment and Return a fallen ally; prefer the offensive ones to letting someone die.'),
  T('Faça três harmonias diferentes da mesma classe, com o personagem certo, sem voltar à tela-título. Magia básica e pares iguais não contam; repetir a mesma harmonia não serve. Em Hardcore, só save normal.', 'Do three different harmonies of the same class, with the right character, without going back to the title screen. Basic spells and twin pairs do not count; repeating one harmony does not help. In Hardcore, normal saves only.'),
  T('Confira o desbloqueio no RA. Se não veio, veja se as três foram de fato executadas e se a sessão foi interrompida. Ação cancelada não conta.', 'Check the unlock on RA. If it did not come, see whether all three actually executed and whether the session was interrupted. A cancelled action does not count.')
];

/* durabilidade: relatos históricos japoneses (Sunpillar, 2006) */
const DURA = [
  [T('Cristal sozinho', 'Single crystal'), T('Flaeli e Hewn: 2 usos; Tandre e Frozhe: 3; Heal: 10 ou mais; Curala: sem dado', 'Flaeli and Hewn: 2 uses; Tandre and Frozhe: 3; Heal: 10 or more; Curala: no data')],
  [T('Par igual', 'Twin pair'), T('Um dos dois quebra no primeiro uso', 'One of the two breaks on first use')],
  ['Luster Banish', T('Heal em cima, Frozhe embaixo: até 5 usos', 'Heal on top, Frozhe below: up to 5 uses')],
  ["Hell's Invitation", T('Curala em cima, Flaeli embaixo: evita a quebra imediata relatada', 'Curala on top, Flaeli below: avoids the reported immediate break')],
  ['Firestorm', T('Hewn em cima, Flaeli embaixo: ordem recomendada', 'Hewn on top, Flaeli below: recommended order')],
  ['Thunderstorm', T('Tandre quebra no primeiro uso', 'Tandre breaks on first use')],
  ['Explosion', T('Flaeli quebra no primeiro uso', 'Flaeli breaks on first use')],
  ['Last Photon', T('Heal quebra no primeiro uso', 'Heal breaks on first use')],
  ['Recovery · Medical Treatment', T('O cristal de baixo quebra no primeiro uso', 'The lower crystal breaks on first use')]
];

/* conquistas de chefe que envolvem Collabo (não somam aos 32) */
const CHEFES = [
  {ach:'Dose of Reality', pts:10, chefe:'Mad Doctor', bicho:'mad-doctor', passo:'p06-13', regra:T('Sem ataques Collabo e sem aliado morto.', 'No Collabo attacks and no ally deaths.')},
  {ach:'Not a Single Thought Behind My Eyes', pts:10, chefe:'Wise Dragon', bicho:'wise-dragon', passo:'p07-08', regra:T('Nenhum dano com magia ou Collabo.', 'No damage from magic or Collabo.')},
  {ach:'The Sapling Outgrows the Tree', pts:5, chefe:'Tajim', bicho:'tajim', passo:'p09-02', regra:T('Vencer com uma única ação: Crystal Rod com Heal Crystal e Frozhe Crystal (Luster Banish) resolve.', 'Win with a single action: Crystal Rod with Heal Crystal and Frozhe Crystal (Luster Banish) does it.')},
  {ach:'When in Doubt, Use Brute Force', pts:10, chefe:'Red Dragon', bicho:'red-dragon', passo:'p09-06', regra:T('Só Collabos. Leve várias harmonias ofensivas e evite comandos comuns de suporte.', 'Collabos only. Bring several offensive harmonies and avoid ordinary support commands.')},
  {ach:'Fateful Redemption', pts:10, chefe:'Medusa', bicho:'medusa', passo:'p09-08', regra:T('Só Odin causa dano, e ele não pode cair. Perseus Shield; Collabo ofensivo só com Odin.', 'Only Odin deals damage, and he must not fall. Perseus Shield; offensive Collabo only with Odin.')},
  {ach:'Clipped Wings', pts:10, chefe:'Frost Dragon', bicho:'frost-dragon', passo:'p10-09', regra:T('Finalizar com ele paralisado, sem mortes. Thunderstorm com espada, presas ou machado; leve reposição e confira a paralisia antes do golpe final.', 'Finish him while paralysed, with no deaths. Thunderstorm with sword, fangs or axe; bring spares and check the paralysis before the final blow.')}
];

const DIVERGENCIAS = [
  T('Snowslider com adaga e Flashfreeze com arma de fogo aparecem em Bokokun e no Gagá (que deriva de Bokokun), mas não no catálogo japonês. Ficam como divergentes: teste antes de contar com elas.', 'Snowslider with short blades and Flashfreeze with firearms appear in Bokokun and Gagá (which derives from Bokokun), but not in the Japanese catalogue. They stay disputed: test them before relying on them.'),
  T('Explosion é alvo único no GameFAQs; o catálogo japonês diferencia adaga (todos os inimigos) e garra (um inimigo).', 'Explosion is single-target on GameFAQs; the Japanese catalogue separates short blades (all enemies) from claws (one enemy).'),
  T('A Claymore está com as espadas no PS Cave e com as armas pesadas em Bokokun. Prefira um machado inequívoco.', 'The Claymore is listed with swords on PS Cave and with heavy blades on Bokokun. Prefer an unambiguous axe.'),
  T('Nomes e preços de algumas armas variam entre guias, como Marble Tusk (6.200 ou 6.250) e Cutter (4.230 ou 4.320). Confira na loja do patch.', 'Some weapon names and prices differ between guides, such as Marble Tusk (6,200 or 6,250) and Cutter (4,230 or 4,320). Check the patch shop.'),
  T('Não trate Iron Fang como Silver Tusk, nem Crystal Claw como Iron Claw, sem confirmação. As listas de armas juntam catálogo histórico e diário; não são um inventário revalidado na v3.02.', 'Do not treat Iron Fang as Silver Tusk, or Crystal Claw as Iron Claw, without confirmation. The weapon lists combine historical catalogues and the journal; they are not an inventory revalidated on v3.02.')
];

const FONTES = [
  ['RetroAchievements: set de PSG1', 'https://retroachievements.org/game/19337', T('requisitos oficiais das conquistas', 'official achievement requirements')],
  ['Bokokun, Game Lists (GameFAQs)', 'https://gamefaqs.gamespot.com/ps2/915128-sega-ages-2500-series-vol-1-phantasy-star-generation1/faqs/25582', T('Collaboration List e Equipment List; pares e classes conferidos em 28/11/2026', 'Collaboration and Equipment lists; pairs and classes checked on 28/11/2026')],
  ['Orakio Rob (Gagá), Diário de Bordo, 19/07/2010', 'https://www.gagagames.com.br/diario-de-bordo-phantasy-star-generation1-19072010/', T('o sistema de cristais e a tabela de Bokokun reproduzida', 'the crystal system and a reproduction of Bokokun\'s table')],
  ['Sunpillar, ファンタシースター generation:1 (2006)', 'https://ss1.xrea.com/sunpillar.s325.xrea.com/urawaza/ps2/phantasy_star_1.html', T('catálogo japonês e hipóteses de desgaste e ordem', 'Japanese catalogue and hypotheses on wear and order')],
  ['Phantasy Star Cave: armas', 'https://www.pscave.com/psg1/items/weapons.shtml', T('classes e preços de armas', 'weapon classes and prices')],
  ['Trophies Hunter: lista de conquistas', 'https://trophieshunter.com/games/phantasy-star-generation-1-playstation-2', T('espelho das descrições; não é fonte primária do set', 'mirror of the descriptions; not a primary source for the set')],
  [T('Diário de Bordo CRIACOM, campanha Hardcore v3.02', 'CRIACOM field journal, Hardcore run on v3.02'), null, T('print do inventário de Alis (nomes dos cristais) e relato das oito conquistas após o farm em Dezoris', 'Alis\'s inventory screenshot (crystal names) and the report of the eight unlocks after grinding on Dezoris')]
];

window.COLLABO = {CRISTAIS, GEMEOS, HARMONIAS, CLASSES, PERS, FARM, EXECUTAR, DURA, CHEFES, DIVERGENCIAS, FONTES, ICEDECKER:56200};
})();
