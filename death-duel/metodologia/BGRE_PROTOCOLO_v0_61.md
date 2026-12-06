# Abrir a caixa de Skinner de cada jogo
## Protocolo de Behavioral Game Reverse Engineering para construir um guia jogável, registrar campanhas e comparar gêneros

**CRIACOM · Versão metodológica 0.61 · 5 de dezembro de 2026 · Português brasileiro**

Este protocolo acompanha o manuscrito de *Phantasy Star Generation:1* (PSG1), versão 0.60. Pode ser aplicado com um guia em papel e uma planilha ou incorporado a um site. A reconstrução documental produz o mapa das relações que o jogo programa. Jogar com esse mapa produz um segundo material, a trajetória de alguém que encontrou certas oportunidades, tomou decisões e deixou outras pelo caminho. Documentar como juntamos ou distinguimos essas duas histórias produz um terceiro material, os paradados da pesquisa.

Em Triada, um guia indica como passar pelo guarda sem lutar. Na campanha documentada, a descrição de uma conquista foi consultada antes da entrada. O jogador enfrentou o guarda, venceu antes de libertar Luveno e perguntou se precisava recarregar a partida. Para quem estuda o jogo, interessam as duas saídas. Para quem estuda aquela partida, interessa a saída tomada. Para quem pretende explicar a escolha, importa ainda o que o jogador sabia antes de chegar ao guarda. Um guia que sobrescrevesse a rota prevista com a rota percorrida apagaria precisamente o acontecimento que queremos investigar.

### Como usar este documento

A primeira aplicação pode caber numa única área. Selecione uma escolha que possa ocorrer de mais de uma maneira, reconstrua as alternativas, ofereça o guia, registre o percurso e confira um episódio de ponta a ponta. Amplie a área coberta depois de verificar que outra pessoa consegue sair da linha do banco e voltar à fonte. As seções 1 a 4 orientam essa construção. As seções 5 e 6 especificam o consentimento e as perguntas ao jogador. As seções 7 a 10 definem os cálculos, as comparações e os critérios para liberar uma versão. Os números de PSG1 são resultados preexistentes. Os dois formulários abaixo são propostas prospectivas, ainda sem aplicação ou validação.

## 1. A unidade de análise

Abra um arquivo salvo e observe o que foi preservado. O grupo possui uma bússola, o portão está aberto, o dinheiro já foi gasto. Outro jogador pode herdar esse mundo sem saber de onde veio a bússola ou como voltar ao portão. A história que o programa conserva e a história de aprendizagem de quem joga exigem fontes diferentes. A arquitetura de contingências do jogar toma forma quando alguém, com determinado repertório, passa a agir nesse ambiente e a produzir consequências.

Descreva cada relação em linguagem que permita verificá-la: **em que situação, quem pode fazer o quê, com que efeito e sob quais condições?** A fonte pode estabelecer que confirmar uma compra com saldo suficiente entrega um passe. A função discriminativa de um sinal requer evidência de que o responder difere na sua presença e em condições de comparação. Um ganho programado se torna candidato a reforçador de uma classe de respostas quando se pode especificar onde deveria reaparecer ou aumentar o responder. Para atribuir o efeito ao ganho, é preciso um contraste capaz de afastar outras explicações. A perda de mesetas pode ser o preço de uma compra que o jogador procura repetir. Chamá-la de punição exigiria identificar que comportamento diminuiu em função dessa perda.

**Delimitação de um episódio.** Abra a unidade quando aparecer uma oportunidade identificável ou mudar uma condição relevante. Feche-a quando o produto puder ser individualizado, quando a oportunidade desaparecer ou quando se perder a observação. Preserve tentativas sem êxito. Em combate por turnos, selecionar *Auto* é uma ação humana. Os ataques posteriores podem ser produzidos pelo software. Se só houver o relato “venci”, registre a batalha como sequência agregada. Um interlúdio automático pode alterar o mundo e integrar a cadeia sem entrar no denominador de escolhas do jogador.

**Duas ligações complementares.** Uma seta de ordem indica que B veio depois de A na sessão ou no roteiro identificado. Uma seta de dependência indica que um produto de A compõe as condições de B. Registre se é requisito necessário naquele estado, se pode ser obtido por outra via, se apenas facilita B ou se a evidência é insuficiente. Um item adquirido no início do jogo pode voltar a ter uso centenas de episódios depois.

## 2. O banco que o guia constrói

| Conjunto e unidade de registro | Campos indispensáveis | Pergunta que permite responder |
|---|---|---|
| Edição e fonte · uma versão de um jogo ou documento | ID, plataforma, tradução, modo, autor/pseudônimo, data, versão, seção/coordenada, endereço, permissão | De qual edição e de qual trecho veio a afirmação? |
| Arquitetura · uma possibilidade sob condições especificadas | ID da relação, estado anterior, alternativas, agente, classe de respostas, produto, magnitude/unidade, estado posterior, restrições, fontes favoráveis e contrárias | O que alguém poderia produzir aqui? |
| Guia · uma orientação disponível | ID e versão do guia, ID da relação, texto ou referência exata, pista/mapa/solução, data de vigência | O que era possível consultar naquele dia? |
| Campanha e sessão · um percurso de uma pessoa | Código pseudônimo, edições do jogo e do guia, início/fim, objetivo declarado, familiaridade relevante, recursos ou modos externos | Sob quais condições se percorreu a área? |
| Episódio · uma oportunidade encontrada | ID do episódio e da sessão, ordem ou tempo, relação do atlas, situação, alternativa disponível, ação/agente, resultado, fonte, resolução | O que aconteceu nessa oportunidade? |
| Exposição à orientação · uma consulta | ID do episódio, orientação, origem, instante ou ordem, consulta relatada/registrada, uso relatado | A pista veio antes da tentativa, depois de um erro ou durante a revisão? |
| Relato · uma resposta do jogador | Formulário, versão, item, episódio/sessão, texto ou opção, instante, omissão, contexto da pergunta | O que a pessoa discrimina ou relata sobre sua atividade? |
| Evidência e paradado · um vestígio e seu uso | ID da fonte, marca temporal ou localizador, produtor, decisão de codificação, alternativa descartada, justificativa, revisor, versão anterior | Como chegamos da partida à afirmação publicada? |
| Interpretação · uma alegação revisável | IDs de episódios e relações, classe de respostas, hipótese, explicação concorrente, medida, contraste e limite | Que efeito comportamental foi sugerido e que observação poderia refutá-lo? |

O mesmo arquivo pode desempenhar funções distintas. A fala sobre a vitória é dado sobre o jogar. A nota de que ela foi produzida depois de o jogador ler a solução, e de que por isso o avaliador a classificou como retrospectiva, é paradado sobre a produção e o uso do dado. Essa é a extensão metodológica proposta em diálogo com Sköld (2026). O guia pode, ele próprio, participar da situação que depois será reconstruída.

Use identificadores persistentes e relações de muitos para muitos. Duas fontes podem sustentar versões incompatíveis de uma passagem. Um episódio pode envolver explorar e adquirir um objeto. Registre as duas atividades e declare qual prevalece na análise focal. Identificadores de episódios são próprios de cada campanha. Duas pessoas diante do mesmo guarda compartilham o identificador da oportunidade programada e conservam episódios distintos. Selecione separadamente **procedência** (guia, relato contemporâneo, retrospectivo, vídeo, log) e **estado de revisão** (proposto, conferido na fonte, corroborado independentemente, contestado, indeterminado). Duas publicações que repetem a mesma anotação têm origem comum.

## 3. Construção, uso e revisão do guia

1. **Escolher o jogo e o recorte.** Defina a unidade de comparação antes de contar. Declare edição, objetivo da campanha, plataforma, acessibilidade, tradução, modificações e camada de conquistas externa. Em jogos procedurais, delimite a regra geradora e registre semente ou parâmetros quando disponíveis. Uma rota de coleta integral favorece a observação de baús. Uma corrida até o final favorece outras oportunidades.
2. **Reunir a documentação.** Catalogue mapas, manuais, guias comunitários, observações e gravações autorizadas. Dê crédito por afirmação. Uma planta localiza o baú, mas pode ser insuficiente para atribuir seu conteúdo naquela edição. Preserve divergências até conseguir uma observação que decida entre elas.
3. **Reconstruir as contingências candidatas.** Decomponha o mapa em estados, acessos, requisitos, alternativas e consequências. Diferencie chegar até uma porta, tentar abri-la e conseguir passar. Registre o que acontece quando falta um requisito. Reserve um campo para a possível função e outro para a evidência necessária.
4. **Publicar uma versão identificável do guia.** Disponha as mesmas situações de três maneiras: orientação para jogar, entrada de registro e consulta às relações do banco. A solução pode ficar oculta até ser solicitada. Conserve o conteúdo da orientação que cada versão oferecia. Uma sessão iniciada em versão antiga continua ligada a ela, mesmo que uma correção se torne pública durante a campanha.
5. **Jogar e registrar.** A pessoa pode seguir o roteiro, desviar, fazer *grind*, repetir uma ação, abandonar um objetivo ou encerrar. No modo mínimo, marca oportunidade, tentativa e resultado. No assistido, relata o episódio e confere sua transcrição. No intensivo, acrescenta registro temporal, comandos e gravação autorizada. Uma marcação vazia significa ausência de informação. “Passei sem tentar” e “tentei e falhou” são dados diferentes.
6. **Documentar a assistência.** Registre em sequência mapa, pista, solução, orientação adaptativa ou outro jogador. Diferencie assistência oferecida, consultada e declarada como seguida. Exemplo: depois de duas tentativas o jogador vê o mapa; depois de uma terceira pede a solução. Preservar os dois momentos permite estudar a procura de ajuda e a ação que se segue.
7. **Confrontar a previsão com o ocorrido.** Se o baú entregar outro valor, localize-o, verifique a edição, guarde previsão e valor observado, justifique a correção e identifique quem a conferiu. Em Abion Tower, o relato corrigiu 10.000 para 1.000 mesetas em C12 do terceiro andar e 500 para 3.000 em B14 do quinto. A correção altera quanto se ganha com o desvio, embora os dois episódios continuem a contar como incrementos.
8. **Consolidar e replicar.** Conserve o corpus vigente, identificadores, registro das mudanças e vínculo à versão consultada. Incorpore ao acervo compartilhado o material autorizado e revisado. Outra campanha deve poder sustentar, contrariar ou restringir uma afirmação anterior. Se a divergência depender de tradução, inventário ou uso de um serviço externo, esses passam a integrar a descrição das condições.

### Como usar um modelo de linguagem na reconstrução

Delimite as fontes entregues ao modelo. Guarde instrução, versão da ferramenta quando conhecida, resposta bruta, correção humana e localizador da decisão. Uma saída que reproduz o guia tem o guia como origem. A conferência da transcrição pelo jogador melhora a fidelidade ao relato; a verificação da mecânica requer sua própria evidência. Estes comandos podem ser executados isoladamente ou em série.

| Quando usar | Prompt que pode ser copiado e preenchido | Produto a conferir |
|---|---|---|
| Selecionar fontes | “Para [edição e área], catalogue [fontes]. Dê autoria, seção e versão. Para cada divergência, transcreva apenas o necessário para localizá-la e indique o que seria preciso observar.” | Catálogo e lacunas |
| Reconstruir o mapa | “Com [planta e descrições], liste acessos, sentido, requisito e destino. Marque os trechos em que só há evidência para um sentido. Vincule cada linha à sua fonte.” | Estados e transições |
| Preparar as rotas | “De [origem] a [meta], descreva a rota prevista e as alternativas. Identifique quais foram relatadas nesta campanha. Pare na primeira ligação sem evidência.” | Roteiro navegável |
| Segmentar | “Use [manual e versão] em [trecho]. Proponha episódios com condição anterior, alternativas, agente, resposta, produto e localizador. Assinale quando o programa age sozinho.” | Episódios candidatos |
| Seguir os produtos | “Para [produto], localize usos posteriores, requisitos concomitantes e fontes alternativas. Entregue separadamente a próxima ocorrência no roteiro e a primeira dependência documentada.” | Ordem e dependência |
| Auditar | “Compare [previsão na versão consultada] com [evidência autorizada]. Mostre a divergência, a hipótese concorrente e a correção proposta. Indique quais contagens mudariam e quem deve conferir.” | Nota de revisão e cálculo reprodutível |

## 4. O ritmo em três escalas

No episódio, descreva a ordem entre ocasião, ação e mudança. Na sessão, acompanhe alternância, duração e retomada. Na campanha, siga o que uma atividade deixa disponível para a próxima. Dewey (1934/2005) ajuda a formular a pergunta sobre o ritmo: o que se conserva da fase precedente, encontra resistência e alcança uma consumação? Em Naula, comprar o bolo fecha uma transação. Para a expedição, a compra continua a produzir efeitos quando o grupo leva o bolo a Paseo e o entrega para obter acesso. A restauração de uma possibilidade de agir pode importar mais para a cadeia do que o número de mensagens de recompensa. A experiência de ter concluído uma procura pode, por sua vez, ser investigada com o relato do jogador.

| Atividade focal | Relação a reconstruir | Medida possível na campanha |
|---|---|---|
| Explorar | Deslocar-se ou consultar abre outra área ou informa a próxima escolha | Caminhos efetivamente disponíveis, desvios, retorno ao ponto de escolha |
| Combater | Selecionar ações diante de um adversário altera o estado do confronto | Inícios voluntários por oportunidade, fugas quando possíveis, latência da escolha |
| Acumular | Coletar ou negociar acrescenta um recurso utilizável | Coletas por oportunidade, quantidade, destino do recurso, nova procura |
| Fortalecer | Equipar ou desenvolver o grupo altera o que pode fazer depois | Equipamento escolhido entre os disponíveis e efeito verificável na tarefa seguinte |
| Preparar | Curar, salvar, desarmar ou procurar uma pista muda as condições de prosseguir | Recursos e risco antes/depois, retorno após preparar, ganho de acesso |
| Avançar | Entregar item, recrutar ou cumprir requisito habilita outro trecho | Primeira ocasião elegível, tentativas, acesso alcançado e novas alternativas |

Essas seis atividades são uma hipótese de organização de PSG1. Registre também ciclos curtos, atalhos, repetições e retornos que escapem à ordem desenhada. Um jogo de luta pode requerer unidades como aproximar, defender, punir uma abertura e reposicionar-se. A expressão dos jogadores “punir uma abertura” designa aproveitar uma oportunidade de ataque. A punição no sentido operante exige investigar o efeito sobre o responder subsequente de um jogador identificado.

## 5. Entrada do jogador e consentimento

Consultar o guia é uma atividade pública independente da participação. Quem escolhe contribuir recebe o **Termo de Consentimento Livre e Esclarecido (TCLE)** antes da primeira pergunta de pesquisa, do rastreamento de consultas ou do envio de qualquer episódio. A apresentação pode ser automática. O aceite exige ação expressa. Ofereça leitura acessível, via para guardar, contato com a equipe, recusa, adiamento e saída durante a sessão. O termo especificará tarefas, duração, riscos, benefícios esperados, acesso, guarda, compartilhamento, retirada, responsáveis e limites de localização de dados após anonimização. Gravação de tela ou voz e publicação de excertos requerem escolhas compatíveis com os usos previstos. O registro de consentimento, com versão, modalidades, data e fuso, fica separado da base de episódios.

Ao encerrar, ofereça resumo do que foi registrado e oportunidade de corrigir o relato, pular perguntas ou desistir conforme o protocolo. Preserve a primeira anotação e a correção quando sua retenção estiver autorizada. Uma imagem pode revelar nome de usuário ou notificações. Faça a revisão antes do compartilhamento. Relatos de participantes só podem ser enviados a ferramentas externas conforme o tratamento informado e autorizado. O demonstrador v0.60 funciona em memória local. Esta extensão descreve uma futura coleta, dependente do protocolo apreciado, da versão definitiva do termo e da infraestrutura de proteção. [Orientações da Conep para pesquisa em ambiente virtual](https://www.gov.br/conselho-nacional-de-saude/pt-br/camaras-tecnicas-e-comissoes/conep/legislacao/cartas-circulares/carta-circular-no-1-de-3-de-marco-de-2021.pdf).

## 6. Dois formulários do guia

### O que se aproveita do instrumento recebido

A *Scale for Game Structure* (SGS), de Chung, Kim, Lee, Moon e Lee (2026), foi desenvolvida em dois estudos. A versão final tem 26 itens em seis fatores. No segundo estudo foram retidas 718 avaliações de jogos feitas por 315 pessoas. Os autores investigam características de jogos móveis e classificam três fatores como antecedentes e três como consequências. Sua Tabela 3 explicita a decisão de excluir a resposta do jogador do instrumento. Os itens candidatos sobre punição tampouco integraram a solução final. É aqui que a observação de uma partida acrescenta algo: podemos perguntar **qual resposta ocorreu, entre quais alternativas e o que a pessoa fez na próxima oportunidade**. [Artigo, Tabela 3 e material suplementar](https://doi.org/10.1007/s12144-026-09656-8).

| Dimensão da SGS | Decisão de adaptação ao BGRE | Onde investigar |
|---|---|---|
| Game Management | Delimitar o que informou ao jogador o objetivo ou o próximo passo | E1, E2 e consulta registrada |
| Degree of Freedom | Separar caminhos tecnicamente abertos dos que a pessoa percebeu | E1, S1 e mapa do estado anterior |
| Sound and Graphics | Identificar o sinal visual ou sonoro, seu momento e a resposta seguinte | E2 e marca temporal, quando houver |
| Reinforcement Strategies | Descrever produto, magnitude, atraso e distribuição pelas oportunidades | E4, S2 e série de tentativas elegíveis |
| Self-driven Reinforcement | Registrar a meta declarada e o critério pessoal para repetir ou encerrar uma atividade | S3, S4 e retorno efetivo ao trecho |
| Extrinsic Reinforcement | Identificar distintivo externo, reação de outra pessoa ou outra consequência e sua fonte | E5, S5 e registro externo autorizado |

Os formulários a seguir têm itens novos em português. A adaptação muda a unidade de um julgamento geral sobre um título para uma escolha localizada ou uma sessão identificada. As propriedades psicométricas, as normas e o escore total da SGS pertencem ao instrumento original. Aqui, respostas categóricas, textos e medidas de comportamento têm análises próprias. **Fonte disponível nesta edição:** o artigo de Chung et al. descreve uma escala principal e vários instrumentos empregados para validade convergente. O segundo instrumento mencionado pelo proponente aguarda identificação. Os dois formulários a seguir podem ser pilotados como propostas do BGRE; sua existência não equivale à adaptação de duas escalas publicadas.

### Formulário de episódio · imediatamente depois da escolha

**Instrução ao jogador.** “Pense na situação que acabou de terminar. Você pode indicar que não percebeu algo, que não se lembra ou que prefere pular. Se passou por outro caminho, descreva o que aconteceu no seu.” Apresente o nome da área sem antecipar a solução. Ligue as respostas a um único episódio. Ofereça sempre “Prefiro não responder”. As opções relativas a eventos admitem “Não sei/não lembro”. Reserve “Não se aplica” para condições ausentes.

| ID | Pergunta exibida ao jogador | Resposta e destino no banco |
|---|---|---|
| E1 | “Que opções você percebeu naquele momento?” | Texto curto ou seleção múltipla após descrição espontânea. Conservar alternativas percebidas e ordem de apresentação da lista. |
| E2 | “Antes de escolher, o que você viu, ouviu ou consultou que pareceu indicar o que fazer?” | Texto livre. Depois marcar cena, som, fala, mapa, pista, solução, outra pessoa, outro ou nada identificado. Guardar ordem e momento. |
| E3 | “O que você fez primeiro? Se tentou outra coisa antes de sair dali, o que fez?” | Sequência relatada, inclusive recuar, esperar, delegar à automação ou passar sem tentar. Identificar quem executou cada ação. |
| E4 | “O que mudou depois dessa tentativa? Quando percebeu a mudança?” | Texto, unidade e quantidade quando conhecidas; imediatamente, mais adiante ou momento desconhecido. Permitir “Não percebi mudança”. |
| E5 | “Além do que aconteceu dentro do jogo, houve alguma consequência fora dele?” | Se sim, registrar qual e quando. Exemplos a oferecer apenas se necessário: distintivo da plataforma, mensagem de outra pessoa. Perguntar separadamente se já conhecia a condição antes da escolha. |
| E6 | “O que você fez em seguida? Ainda podia repetir, sair ou escolher outro caminho?” | Registrar resposta e próxima oportunidade. Permitir “A sessão terminou”. Comparar depois com a trajetória disponível. |

Por padrão, faça a sondagem após um episódio previamente amostrado ou na primeira pausa natural. Guarde a demora até a resposta e os limites da lembrança. Em um trecho cronometrado, ofereça o trecho gravado depois, se autorizado, registrando que houve reapresentação. Para medir latência de decisão, exclua do tempo ativo as interrupções conhecidas e preserve também o tempo total. Solicitar a cada baú que a pessoa descreva o que ganhou pode passar a orientar a busca por baús. Fixe a regra de amostragem previamente e registre quais oportunidades ficaram sem sondagem.

### Formulário de sessão · depois de jogar

**Instrução ao jogador.** “Considere só o período entre [início] e [fim], em [jogo, área]. Quando puder, indique um lugar ou acontecimento que nos permita encontrar o trecho.” Use uma aplicação por sessão elegível; sinalize uma sessão interrompida. Para relato inicial de familiaridade e meta, registre antes da partida somente o necessário, em termos neutros. Preserve a distinção entre meta declarada antes e explicação retrospectiva.

| ID | Pergunta exibida ao jogador | Resposta e uso analítico |
|---|---|---|
| S1 | “Em que ponto você teve mais de um caminho que valia a pena tomar? Qual tomou?” | Local ou “não identifiquei”, alternativas e escolha. Recuperar a oportunidade no atlas. |
| S2 | “Que atividade você repetiu nesta sessão? O que aconteceu nas vezes de que você se lembra?” | Atividade, produtos e exceções. Oferecer “não repeti”. Solicitar quantidades apenas quando a pessoa souber. Confrontar com exposições reais. |
| S3 | “O que você estava tentando conseguir quando voltou a essa atividade?” | Texto e referência à meta previamente registrada. Se não voltou, pular com motivo estrutural. |
| S4 | “O que estava acontecendo quando você resolveu parar, mudar de atividade ou continuar mais um pouco?” | Texto, ponto de transição e condição de encerramento. Permitir interrupção externa. Comparar com o último produto e as alternativas da ocasião. |
| S5 | “Alguma meta definida fora do jogo entrou nas suas decisões? Em que momento?” | Nenhuma identificada, conquista externa, pedido de alguém, meta pessoal declarada, outro. Localizar mudança de rota e eventual consulta. |
| S6 | “Houve algum momento em que você passou a procurar ou a evitar uma situação que antes enfrentava de outro modo? Conte o que aconteceu.” | Aceitar “não percebi mudança”. Identificar classe de respostas, antes/depois e oportunidades. Tratar a explicação como relato. |
| S7 | “Duas atividades que você já conhecia apareceram juntas de um jeito que mudou o que você precisava fazer? Pode dar um exemplo?” | Resposta livre ou “não identifiquei”. O analista codifica as relações componentes e procura a dependência citada. A familiaridade declarada pertence a essa pessoa. |

**Codificação e teste dos formulários.** Guarde texto bruto, código atribuído, versão da pergunta, momento de exibição e de resposta. Diferencie item não exibido por ramificação, omissão voluntária, desconhecimento, ausência declarada do evento e interrupção. Se o jogador só teve uma ocasião de lutar, seu relato sobre o que faria de novo é previsão. Conte a repetição quando surgir nova ocasião observável. Para itens categóricos, publique a distribuição de respostas e o denominador elegível. Evite somar itens de conteúdo distinto ou tomar ausência de relato como frequência zero. Suas respostas devem voltar ao banco ligadas ao episódio ou sessão, sem substituir os registros de campo.

Antes da coleta comparativa, faça entrevistas cognitivas com jogadores de familiaridades distintas. Peça que localizem a situação a que responderam e expliquem como distinguiram “não tentei” de “tentei e não consegui”. Em piloto, registre tempo para responder, omissões, interrupções e concordância entre dois codificadores dos textos. Confronte uma amostra de relatos com vídeo autorizado e examine onde divergem. Em nova versão, documente cada alteração e repita as verificações afetadas. Se houver interesse em uma escala latente comparável entre gêneros, será outro estudo, com amostra apropriada, dimensionalidade, precisão e invariância examinadas. Estes formulários já admitem análise item a item sem tal pretensão.

## 7. Exemplo completo e medidas do banco

**Triada, versão inglesa v3.02.** A relação C05-010 descreve a passagem pacífica em condição prevista pelo guia. C05-028 conserva o ramo da luta relatada. A ficha BGD-005 do Diário v108, linhas 465–468, registra consulta prévia à condição de *Law and Disorder*, vitória e obtenção da conquista antes de libertar Luveno. A pergunta subsequente sobre recarregar situa-se depois do desfecho. A equipe pode codificar “consulta anterior à entrada” e “vitória relatada”. Medo de perder o progresso, satisfação com o distintivo ou controle causal pela regra continuam questões abertas. As células E1–S7 dessa campanha permanecem sem aplicação. Exemplos históricos não devem ser convertidos em respostas que o participante nunca deu.

**Do episódio isolado à série.** Em Gothic, o jogador informou que voltou ao campo para juntar mesetas e empregou *Auto*. O grupo estava no nível 26. A ficha contém 4.000 mesetas sem situar a leitura antes ou depois da atividade. O valor constitui um saldo registrado, insuficiente para calcular ganho líquido. Para uma nova campanha, registre o saldo de entrada, as entradas e saídas, a duração ativa e, sobretudo, cada ocasião em que era possível dar outra volta ou retomar a viagem. Em situação comparável, confirme se voltar a lutar se tornou mais provável depois de obter dinheiro. Jogadores que já conseguiram comprar o equipamento podem ter outras razões para continuar lutando.

| Medida | Como calcular | Limite da leitura |
|---|---|---|
| Produto por etapa | Episódios da etapa com produto definido dividido pelos episódios daquela etapa em que a consequência é conhecida. Especificar o produto contado. | Mede cobertura/distribuição documental. Uma mensagem de recusa também pode ser uma apresentação. |
| Taxa de entrega | Produtos obtidos por minuto ativo ou por tentativa elegível. Relatar magnitude e unidade à parte. | Requer relógio ou contagem real de tentativas. Uma posição editorial não equivale a um minuto. |
| Retorno sob condição | Voltas voluntárias ao campo divididas pelas oportunidades em que voltar e prosseguir eram viáveis, por pessoa e condição de saldo ou meta. | Uma simples diferença entre condições observadas admite efeitos de dificuldade, familiaridade, rota e instrução. |
| Transição e ritmo | Para A→B, dividir mudanças A→B pelas mudanças elegíveis que saem de A. Reportar também permanências usando todas as transições se for a pergunta. Medir intervalos entre eventos quando houver tempo. | Frequência entre todos os pares, probabilidade condicionada à origem e duração respondem a perguntas distintas. |
| Acúmulo e dependência | Somar por ordem os episódios com um produto, acompanhar seu uso posterior e registrar consumo, alternativas ou perda de utilidade. | A soma de fichas, o saldo no inventário e a aquisição de repertório seguem escalas distintas. |
| Hipótese de reforço ou punição | Especificar a classe, a consequência contingente e a mudança esperada na taxa ou probabilidade em oportunidades posteriores. Comparar com condição equivalente de disponibilidade e custo. | O efeito de ler a regra antes da primeira escolha e o efeito de receber a consequência depois pedem contrastes diferentes. |

**Mapa dos produtos na referência de PSG1.** O indicador abaixo conta uma apresentação ou um incremento por episódio focal com consequência conhecida. Registra a distribuição do que foi descrito, inclusive os efeitos da rota de coleta e da granularidade do atlas.

| Etapa | Com apresentação ou incremento / consequência conhecida |
|---|---:|
| Explorar | 46/289 |
| Combater | 9/18 |
| Acumular | 187/188 |
| Fortalecer | 0/11 |
| Preparar | 16/40 |
| Avançar | 27/48 |

Os 11 episódios de fortalecer registram alterações de estado ao equipar. A tabela omite outras operações ao contar apenas apresentação ou incremento. Nas 615 posições de referência, 603 pares são vizinhos dentro de capítulo. Em 343 há mudança entre duas etapas identificadas. Explorar→acumular ocorreu 83 vezes e acumular→explorar, 89, somando 172/343. Dos 136 ingressos em explorar com produto anterior conhecido e mudança de etapa, 110 foram precedidos por apresentação ou incremento. Destes, 88 vieram de acumular. A distribuição por período foi 79/162 no inicial, 110/210 no intermediário e 102/233 no final para o mesmo indicador de produto em episódios com consequência conhecida. Registre sempre o que está no denominador. As seis etapas consecutivas na ordem do circuito proposto não ocorreram em nenhuma das 149 entradas em trechos de explorar examinadas dentro de capítulo. O que caracteriza esta rota é a recorrência desigual de certas passagens.

Mantenha as 29 alegações históricas com seus seletores e limites da v0.53, conservadas no suplemento v0.60. Novas associações com questionários, perfis de gênero e recombinações entram como hipóteses prospectivas com identificadores próprios. A replicação da análise computacional e a concordância independente sobre a segmentação e os códigos devem ser reportadas separadamente.

## 8. Comparar gêneros pelas contingências

O primeiro passo para comparar dois jogos é decidir **o que contaria como a mesma relação nos dois**. Se a unidade for “golpear”, um ataque em arena e um golpe que abre caminho parecem iguais. Se a unidade for “produzir acesso a um lugar”, golpear uma barreira pode ser mais comparável a entregar um documento numa portaria. Conserve duas descrições emparelhadas: a topografia da ação e a relação que ela realiza sob aquelas condições.

1. **Seleção.** Defina a pergunta e os critérios de inclusão antes dos títulos. Comece com duas edições ou jogos do mesmo gênero para verificar as categorias. Amplie para diferentes franquias, períodos e gêneros. Aceite múltiplos rótulos para um título híbrido e indique a fonte dos rótulos. Registre também jogos em que a relação procurada teve oportunidades de ser encontrada e esteve ausente.
2. **Amostragem equivalente.** Defina trechos por tarefa (primeiro obstáculo, aquisição opcional, retorno após falha) ou por fase e janela de tempo comparáveis. Rotas completas de colecionador e sessões livres pedem estratos separados. Conte oportunidades por jogador e jogo. Mantenha títulos com documentação incompleta identificados.
3. **Perfil do título.** Para cada classe, reporte oportunidades, respostas, produtos, magnitude/atraso, próxima atividade, fonte, cobertura e variação entre campanhas. Separe contingências do jogo, contingências de plataformas e instruções do guia. Mostre o que muda ao incluir uma conquista externa.
4. **Perfil do gênero.** Compare primeiro títulos e campanhas individualmente. Ao resumir o gênero, informe quantos títulos, franquias, jogadores e sessões sustentam cada estimativa. Não deixe um título com milhares de baús valer como milhares de réplicas do gênero. Relate dispersão entre títulos e sobreposição entre gêneros. Em amostras maiores, modele observações aninhadas em sessões e campanhas, com efeitos de título e jogador quando o desenho permitir. Em amostras pequenas, mostre os casos.
5. **Validade funcional.** Uma associação consistente entre ganho e repetição orienta o próximo teste. Por exemplo, em uma réplica experimental, manter as oportunidades de lutar e alternar a relação entre vencer e obter dinheiro, com magnitude e exposição comparáveis, permite testar o efeito sobre voltar ao campo. A referência de PSG1 sozinha autoriza uma hipótese para JRPGs, ainda aberta a jogos com outra economia ou outro ritmo de combate.

## 9. Em que sentido as mecânicas são o “DNA” dos gêneros?

A metáfora selecionista se torna investigável quando especificamos **o que reaparece, o que foi modificado e o que passou a depender dessa modificação**. Descreva uma mecânica por ocasião, requisito, classe de ação, regra de produção, produto e persistência. Acrescente o ponto em que o produto de uma mecânica entra na seguinte. Duas atividades no mesmo jogo podem coexistir durante horas sem se recombinar. Há um candidato a recombinação funcional quando a operação de uma muda as alternativas, o custo ou as consequências da outra.

| Arranjo | Exemplo e estatuto | Critério de decisão |
|---|---|---|
| Coexistência | Exemplo hipotético: há batalha e quebra-cabeça em salas sucessivas, acessíveis independentemente do resultado anterior. | Proximidade ou alternância basta para registrar a ordem; procurar evidência adicional para registrar dependência. |
| Recombinação | Em PSG1, derrotar Medusa disponibiliza a *Laconian Axe*, que pode então ser equipada em Odin. O combate modifica as alternativas do equipamento. | Ligar o produto da primeira relação ao requisito da segunda. O efeito da arma em combates futuros ainda requer registro próprio. |
| Sobreposição entre sistemas | Em Triada, vencer antes do resgate também atende à regra de uma conquista externa. A mesma escolha pode produzir consequências em dois sistemas. | Identificar qual regra pertence a cada sistema e comparar a situação com e sem a camada externa. |
| Novidade relativa | Exemplo hipotético: em um jogo, vencer libera moeda; em outro, a vitória também muda a disposição das plataformas da travessia seguinte. | Documentar o vínculo novo em relação a um conjunto explícito de comparação e testar se ele abre ou fecha possibilidades de agir. |
| Transmissão histórica | Dois jogos de franquias distintas exibem a mesma dependência entre combate e travessia. | A semelhança admite invenção independente. Investigar documentação de produção, versões, entrevistas e cronologia para sustentar transmissão. |

Uma ficha de comparação deve poder dizer: “em X e Y a resposta produz o mesmo recurso; em Y, gastá-lo também muda o conjunto de rotas disponíveis”. Essa descrição pode ser refutada inspecionando o requisito ou encontrando outra via. Para investigar seleção cultural, é preciso ainda acompanhar a recorrência do arranjo entre equipes, versões, decisões de design e condições de circulação. A maior frequência de uma mecânica no catálogo e o reforçamento de uma resposta na partida são fenômenos em escalas diferentes. Abrir a caixa de Skinner de cada jogo permite investigar ambos conservando a evidência própria a cada pergunta.

## 10. Auditoria, entregáveis e condição de réplica

Entregue com cada jogo o catálogo de fontes, o guia e sua versão, o dicionário de unidades, as relações do atlas, os identificadores das campanhas autorizadas, as decisões de auditoria, os instrumentos usados e as instruções para reproduzir as contagens. No material compartilhável, retire identificadores diretos e respeite o nível de acesso acordado. Para cada número publicado, deixe uma consulta reproduzível que mostre seleção, numerador, denominador, exclusões e tratamento de desconhecidos. Identifique quem fez a segmentação, quem codificou e quem tomou a decisão final em um desacordo.

Para testar a réplica, entregue a um segundo analista um trecho contínuo com as fontes e o manual. Peça primeiro que delimite episódios. Em seguida, com unidades comuns, peça que classifique agente, ação e consequência. Só depois solicite que localize dependências posteriores. Reporte separadamente divergências de fronteira, de código e de vínculo. Conserve na amostra casos sem efeito visível, automáticos e contestados. Repita o cálculo com unidades agregadas e, quando cabível, com múltiplas atividades por episódio. Inspecione se a conclusão mudaria ao excluir baús, episódios documentais ou assistência de solução completa.

**Critério de êxito.** Outra equipe deve conseguir reconstruir uma oportunidade a partir da fonte, identificar o que estava disponível a um jogador naquela versão, localizar o que ele fez, refazer a contagem e apontar qual observação falta para sustentar a interpretação funcional. A aplicação prospectiva acrescenta algo que o atlas documental sozinho não oferece: a possibilidade de observar como pessoas com histórias diferentes percorrem, consultam e transformam em atividade uma mesma arquitetura.

## Referências e materiais de trabalho

- Chung, K.-M., Kim, Y., Lee, Y., Moon, Y.-K., & Lee, S. (2026). Developing and validating the scale for game structure: Assessing game components based on operant conditioning principles. *Current Psychology, 45*, 1122. [Artigo e suplemento](https://doi.org/10.1007/s12144-026-09656-8).
- Costello, B. M. (2018). *Rhythm, play and interaction design*. Springer. [Livro](https://doi.org/10.1007/978-3-319-67850-4).
- de Oliveira, M. A., Mazza, L. C., & Neves Filho, H. B. (2026). Behavior analysis and game design: The contingencies of video game genres. *Perspectives on Behavior Science, 49*, 795–815. [Artigo](https://doi.org/10.1007/s40614-026-00528-x).
- Dewey, J. (2005). *Art as experience*. Perigee Books. (Trabalho original publicado em 1934.)
- Kalmanlehto, J. (2024). Aesthetics of agency and the rhythm of gameplay. *Games and Culture, 19*, 1038–1054. [Artigo](https://doi.org/10.1177/15554120231185630).
- Skinner, B. F. (1981). Selection by consequences. *Science, 213*, 501–504. [Artigo](https://doi.org/10.1126/science.7244649).
- Sköld, O. (2026). Making sense of videogame paradata. *Games and Culture*. [Artigo](https://doi.org/10.1177/15554120261512409).
- Materiais do projeto: *O que acontece entre uma batalha e outra?* (manuscrito v0.60), suplemento de protocolo v0.60, *Diário de Bordo* v108, *Atlas Deluxe* v109 e briefing metodológico CRIACOM de 05/12/2026. No suplemento v0.60, as tabelas etapas_periodos.tsv, pares_603.tsv e origens_das_entradas_em_explorar.tsv permitem conferir os indicadores apresentados aqui.
