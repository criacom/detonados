# Metodologia BGRE v0.61 aplicada a Death Duel

## O objeto e as três histórias

O guia é simultaneamente mapa de possibilidades, instrumento de registro e objeto de auditoria. A arquitetura do jogar emerge da interação entre ambiente programado e história de aprendizagem do jogador. A reconstrução documental não é a partida. Os paradados documentam como uma afirmação foi produzida, revisada e utilizada. Não confundir descrição de consequência com função reforçadora/punitiva, nem estímulo visível com Sᴰ demonstrado.

- **Arquitetura:** 48 tipos de relações (38 legados + 10 refinamentos), IDs DD-E*. Não são frequências de comportamento.
- **Campanha:** DD-C01, agrupamento provisório DD-C01-S01, 35 registros históricos agregados/instantâneos, sem sequência contínua ou contagem de oportunidades. Edição, ROM/core, versão efetivamente consultada, RA e objetivo declarado ainda desconhecidos.
- **Paradados:** 15 decisões DD-P001–015; separar procedência de estado de revisão. Nenhuma consulta ou resposta E/S histórica foi inventada.

## Exemplo de ponta a ponta: loja entre D01 e D02

![Loja — evidência DD-V012](../images/armamentos/dd-shop-entre-d01-d02.webp)

Arquitetura DD-E14: com saldo e estoque elegíveis, selecionar/comprar arma pode consumir Pheelae e disponibilizar munição. Alternativas candidatas: comprar outra arma, reparar, sair; verificar disponibilidade. DD-E15: reparo; DD-E26: oferta. DD-E43: exibição/acesso à loja, ação do software. Na campanha, DD-C01-S01-EP08 documenta apenas acesso e indicadores: saldo 273325, gasto 0, reparo cotado 7101, Machine Gun 1000, Energy Ring em oferta. Compra não observada naquele instantâneo; relato e saldo posterior registrados na Auditoria 03. DD-P001 preserva atribuição anterior (após D02) e correção do jogador (após D01 e bônus, antes do combate D02). A foto comprova a tela, não a posição temporal; a correção sustenta a ordem relatada. DD-P002 impede atribuir 10325 Pheelae de diferença entre dois saldos exibidos a uma recompensa específica. DD-V013 permite confrontar dois saldos, mas ainda falta individualizar transações e seguir o produto até o duelo.

## Outros exemplos e alternativas

- Shanox: DD-E09 e EP04, vitória agregada comprovada por DD-V008; mira, disparos, tentativas e membros preservados desconhecidos. A estratégia de preservar membros do RA é orientação DD-G01, não consulta comprovada nem requisito de vitória original.
- DD-E40: ausência de botão antecede demo/lore segundo relato; software apresenta a narrativa. Não contar como decisão humana nem como etapa obrigatória. DD-E39: botão → Options, ramo distinto.
- Forsal: DD-E20 propõe espera pela abertura da cauda; disparo antes da abertura é alternativa a documentar, não erro observado nesta campanha.
- RA: DD-E29 / set F01. Distinguir condição pública, notificação, derrota e avanço. Comparar vitória original com vitória sob restrição de armas; controlar saldo, equipamento e consulta anterior. Não presumir uso de armas ou desbloqueios.

## Ritmo e vínculos

Escala molecular: mira/disparo/espera; intermediária: dano localizado, compra ou reparo; molar: duelo → resultado → qualificação → loja → confirmação de saída → reparos → próximo duelo (primeiro intervalo até início de D02, não regra universal). As setas de ordem não demonstram dependência. Exemplo candidato: créditos habilitam compras; compra de munição pode habilitar disparos posteriores. A relação dinheiro→compra exige saldo elegível, mas dinheiro de um duelo específico pode ter vias alternativas. Não chamar custo de punição nem crédito de reforçador sem mudança subsequente em oportunidades comparáveis. A alternância combate/loja sozinha não demonstra recombinação funcional.

## Instrumentação, ética e comparação

A aba contém formulários E1–E6 e S1–S7 exatamente como no protocolo, com codificação e omissões. São propostas BGRE inspiradas na SGS, não escalas validadas, sem escore total e sem segundo instrumento identificado. O demonstrador não envia, persiste nem registra respostas de participantes. A coleta real só pode começar após protocolo apreciado, TCLE final, aceite expresso antes de perguntas/rastreamento, proteção e regras de retirada/compartilhamento. A navegação pública independe da participação. Diário pessoal local permanece separado, sem envio automático. Consultas oferecidas, consultadas e seguidas são diferentes; não reconstruir retrospectivamente sem relato. Registrar versão, ordem e uso; revisar imagens para identificadores antes de compartilhar.

## Plano de revisão

| ID | Prioridade | Tarefa | Critério de aceite | Estado |
|---|---|---|---|---|
| DD-R01 | P0 | Fixar edição, objetivo e versão de guia | ROM/hash/core, RA, familiaridade, objetivo e assistência declarados; desconhecidos explícitos | pendente |
| DD-R02 | P0 | Separar arquitetura, episódio, orientação, relato e paradado | IDs resolvíveis; nenhuma oportunidade documental contada como ocorrência | implementado, revisão humana pendente |
| DD-R03 | P0 | Auditar primeira compra como episódio ponta a ponta | Confirmar slot, preço, saldo, munição, reparo e resultado posterior; guardar fracassos | parcial: saldo e tela de reparos; compra individual e efeito posterior pendentes |
| DD-R04 | P0 | Distinguir ordem e dependência, ações automáticas e humanas | Produto de A ligado a requisito/facilitação de B; ordem não basta | migração inicial; 32 links legados a revisar |
| DD-R05 | P1 | Completar D02–D09 e intervalos | Confirmar galerias, loja, estados e RA separadamente; não inferir ausências | pendente |
| DD-R06 | P1 | Registrar consultas e instruções | Oferecida/consultada/seguida separadas; antes/depois do erro; versão identificada | instrumentação disponível; histórico desconhecido |
| DD-R07 | P1 | Pilotar E1–E6 e S1–S7 | Sondagem em pausa natural; omissões e dupla codificação; sem escore SGS | demonstrador; coleta bloqueada |
| DD-R08 | P0 | Governança e TCLE | Aceite expresso versionado antes de perguntas/rastreamento; recusa, retirada, revisão e permissões | bloqueado: sem termo aprovado ou infraestrutura |
| DD-R09 | P2 | Medir ritmo, produtos e dependências | Tempo ativo real; unidades elegíveis; separar moedas, eventos automáticos e escolhas | consulta documental mínima; medidas comportamentais pendentes |
| DD-R10 | P2 | Comparar gêneros e testar recombinações | Comparar oportunidades equivalentes; RA separado; não inferir transmissão histórica | hipóteses apenas |
| DD-R11 | P2 | Testar replicabilidade | Reportar fronteiras, códigos e vínculos separadamente; checar granularidade | pendente |
| DD-R12 | P1 | Integrar no hub | Preservar IDs, imagens e logs legados; teste em navegador e revisão do agente | pacote autônomo; hub pendente |

## Medidas e réplica

Contagens atuais são inventário, não resultados de comportamento. Para produto por etapa: dividir episódios com produto definido pelos de consequência conhecida naquela etapa; taxa: produtos/minuto ativo ou tentativa elegível; retorno: voltas voluntárias/oportunidades elegíveis; transições: A→B/mudanças elegíveis que saem de A; preservar duração e permanências separadamente. Acúmulo: acompanhar entradas, saídas, saldo e uso; não somar fichas com aquisição de repertório. Sem denominadores conhecidos, não calcular. Comparar topografia e relação, jogos e campanhas antes de gêneros. Segundo analista delimita episódios antes de codificar agente/ação/produto e vínculos; reportar três concordâncias separadas e sensibilidade à granularidade.

Fonte: [protocolo CRIACOM v0.61](BGRE_PROTOCOLO_v0_61.md). Banco canônico: `../data.js`. Consulta reproduzível: `../tools/contagens.py`.

## Auditoria 03 — compra, confirmação e reparos (DD-OBS-003)

![Tela de reparos — DD-V013](../images/reparos/dd-repair-entre-d01-d02.webp)

Após D01 e a qualificação, a loja permite comprar com redução do saldo, sem festa ou alarde segundo o jogador. A saída exige duas respostas relatadas (selecionar/confirmar); em seguida aparece a tela própria de reparos. FR 2 é classificação candidata proposta pelo jogador; se as respostas operam estados distintos, pode tratar-se de encadeamento. Sem observar a classe de resposta, a regra de contagem e o efeito do avanço no responder, não afirmar esquema reforçador demonstrado.

DD-V012: saldo 273.325 e Repairs Cost 7.101. DD-V013: saldo 264.325, Repairs Cost 7.100, Part Costs 1.350. Diferença entre saldos: 9.000 Pheelae, sem discriminação de compras. Preservar diferença de 1 na cotação; causa desconhecida. O jogador descreve gastar dinheiro para recuperar o robô, mas não há registro de pagamento, valor final ou cura efetiva. Posição relativa da ficha de Forsal permanece aberta.

Arquitetura DD-E14/E15/E45/E46; campanha EP10–12; paradados DD-P005–007. Dimensões comparativas candidatas: saliência audiovisual da consequência e custo de resposta de transição. Não classificar custo como punição, nem ausência de celebração como ausência de reforço.


## Auditoria 04 — Forsal: configuração dos botões e barreiras (DD-OBS-004)

![Abertura de Forsal — DD-V014](../images/duelos/dd-d02-abertura-regra.webp)

![Barreira na arena — DD-V015](../images/duelos/dd-d02-barreira.webp)

F15: após reparos inicia-se D02. O jogador relata que a loja permite escolher uma arma por botão A, B e C e que o RA exige combinações específicas. DD-V014 mostra a mensagem “If he bleeds, you can kill him!” e HUD 60/60/60. DD-V015 mostra parede com aberturas, adversário não visível, relógio 74 e HUD 60/60/60. Não inferir tipos de armas, ausência de disparos, reparo pago, integridade ou vitória. O jogador descreve as barreiras como principais entraves, com ocultação repetida e ataques inimigos; não há frequência mensurada nem evidência de que projéteis atravessam a parede em apenas uma direção.

DD-E36 → DD-E03: configuração anterior muda qual arma cada botão aciona (regra relatada; uso individual pendente). DD-E28 → DD-E03: abertura pode facilitar acesso ao alvo; DD-V015 confirma estado da parede, não a resposta que o produziu. DD-E19: aguardar exposição/reposicionar são alternativas documentais a testar. DD-E47: mensagem verbal exibida pelo software; leitura e efeito não demonstrados. DD-E29: RA impõe condição externa de Missile + Energy Ring + Machine Gun para Forsal (F01); consulta, slot, uso, unlock e derrota permanecem separados. EP13–14: instantâneos/relato agregado; DD-P008: decisão de codificação. Não contar como tentativas, disparos ou escolhas elegíveis.

Dimensões comparativas: configuração precorrente de controles e disponibilidade do alvo condicionada a barreiras. Para testar, registrar estado anterior, arma, resposta, mudança de abertura, exposição e consequência; comparar esperar, deslocar e abrir passagem em oportunidades elegíveis. Não atribuir funções operantes sem contraste.

## Exemplo aplicado — qualificação como contingência própria

A campanha de *Death Duel* mostra que a **qualificação** não deve ser tratada apenas como uma “tela entre lutas”. No trecho documentado após o duelo com Forsal Jeraba, o jogador relata que a qualificação:

- usa apenas a **Machine Gun**;
- apresenta **alvos móveis aleatórios**;
- exige atingir uma **pontuação mínima**;
- termina **assim que a meta é alcançada**.

Isso permite distinguir três níveis de registro:

1. **Arquitetura:** a qualificação oferece uma oportunidade programada de obter pontuação com arma restrita.
2. **Campanha:** nesta sessão específica, o jogador descreveu a presença de alvos móveis e o término imediato ao atingir a meta.
3. **Interpretação:** a qualificação funciona como um interlúdio econômico e motor entre duelos, com controle por critério de pontuação.

### Exemplo de separação entre dado e interpretação

- **Dado observado:** tela de entrada mostra `Qualify 1500`.
- **Relato de campanha:** “no bonus vc so tem a arma mais simples, a machine gun”.
- **Interpretação provisória:** a qualificação restringe o repertório de resposta disponível para equalizar parcialmente as condições econômicas entre jogadores.

A última frase é uma hipótese, e não um dado estabelecido.


## Exemplo aplicado — ficha do adversário não é mecânica observada

A entrada de **Krax Xarkton** ilustra uma regra importante do protocolo: nem toda informação exibida pelo jogo pode ser tratada imediatamente como variável funcional já demonstrada.

- **Dado observado:** a ficha mostra *Strength 64*, *Agility 47* e *Victories 21*.
- **Uso legítimo imediato:** catalogar essas informações como parte da apresentação do inimigo.
- **O que ainda não podemos afirmar:** que *Strength* controla diretamente o dano, que *Agility* controla a velocidade ou que *Victories* tenha efeito programado no combate.

Assim, a ficha entra no atlas como **descrição programada** e como possível antecedente informativo para o jogador, mas a análise funcional dessas variáveis depende de evidência adicional em combate.


## D03 — Sobreposição de sistemas e ritmo audiovisual

F18: o jogador relata compra orientada pela condição externa do RA, vitória e ambos os unlocks. É um exemplo de exposição à regra com uso relatado (DD-X001), não de causalidade demonstrada. Os registros EP17 e EP18 distinguem preparação e combate. Para investigar controle por regras, contrastar escolhas comparáveis com e sem conhecimento da condição externa. Partes destrutíveis e janelas de oportunidade devem ser codificadas separadamente; registrar estados de exposição, ação, produto e próxima oportunidade. A ausência de música durante o combate, relatada pelo jogador, entra como propriedade audiovisual candidata para comparação com qualificações, não como efeito emocional ou reforçador demonstrado.

## Auditoria 08 — terceira qualificação e chegada a D04

![DD-V020 — Qualificação pós-D03](../images/qualificacoes/dd-q03-galeria.webp)

Metas observadas: Q01 1.250; Q02 1.500; Q03 2.000 (+60% em relação a Q01). Q03: 600 Pheelae, relógio 25, déficit de 1.400 em relação ao critério; quadro intermediário. O jogador relata alvos de valores distintos, maior valor nos percebidos como difíceis, tempo limitado e três tentativas. Não há contagem de acertos, cronologia de tentativas ou valores por espécie. DD-E11/13/44: critério cumulativo de pontos, não FR de número de respostas; prazo não implica intervalo fixo.

**D04 — Darrius Morb:** chegada após compra das armas exigidas pelo cheevo, conforme relato. Trio documental: Missile + Lob Grenade + Skimmer. Não foram observados slots, custo, resultado ou desbloqueio. Ficha e portrait recuperados em v1.11 (DD-V021/022). DD-X002 registra conhecimento da regra, não seu efeito causal.

Comparar escolha por magnitude exige medir acertos, oportunidades, dificuldade, tempo e valor por alvo. Três tentativas são limite relatado, não três tentativas realizadas.


## Exemplo — presença visual e avaliação espontânea

DD-V012 mostra um macaco na loja; DD-V023 não o mostra. O jogador relatou sua ausência com tristeza bem-humorada. O contraste documenta dois estados visuais, e o relato documenta uma avaliação espontânea, não uma resposta a E1–S7. DD-P011 registra a decisão de manter a brincadeira editorial separada da inferência funcional. Para investigar preferência ou efeito sobre o jogar, seriam necessários contrastes e medidas de escolha, permanência ou retorno.


## Auditoria 10 — ordem parcial, saldos e retorno visual

DD-V025/026 documentam atributos de Borb; DD-V027 documenta loja e macaco novamente visível. EP23–25 são recortes editoriais: a ordem entre apresentação e loja é desconhecida, e a conclusão de D04 é inferência de progressão, não verificação de RA. DD-P012 preserva o limite dessa inferência. Diferença de saldo entre lojas D04 e D05 é −15.225, não ganho líquido por duelo. Para testar escolha por ofertas, registrar alternativas, preços efetivos, regra RA, resposta e produto.


## Exemplo aplicado — punição nas fases bonus

A identificação de um alvo que **subtrai pontos** nas qualificações é útil porque mostra que a fase bonus não é apenas reforçamento positivo por acerto.

Temos, ao menos em nível de campanha observada:

- **alvos que acrescentam pontos**;
- **alvo(s) que retiram pontos** quando atingidos.

Isso obriga o protocolo a distinguir dois tipos de consequência na mesma atividade:

- ganho de pontos por resposta eficaz;
- perda de pontos por resposta inadequada.

Em termos analítico-comportamentais, a melhor classificação provisória é **custo de resposta** (*response cost*), uma forma de punição negativa, embora o valor exato e a lógica completa de pontuação ainda precisem de captura adicional.


## Exemplo aplicado — segmentação de uma luta em múltiplas fases

O duelo com **Karl Borgas** ilustra a necessidade de não tratar “uma batalha” como unidade homogênea por definição. A campanha documentou:

- uma **primeira fase**, com o adversário em forma robótica maior;
- uma **segunda fase**, visualmente distinta, após a transição intraduelo.

Isso exige que o BGRE permita pelo menos dois níveis de análise:

- **duelo molar**: Karl Borgas como um único encontro competitivo;
- **subepisódios moleculares/intermediários**: fase 1 e fase 2, cada uma com possíveis contingências próprias.

Em outras palavras, o mesmo “chefe” pode conter mais de uma arquitetura local de responder.


## Auditoria incremental — D07 Kuros Tizrak e geometria do disparo

![DD-V033 — Ficha de Kuros Tizrak](../images/inimigos/dd-d07-kuros-ficha.webp)

![DD-V034 — Portrait de Kuros Tizrak](../images/inimigos/dd-d07-kuros-portrait.webp)

Idade 38; raça Ovinian Ogre; Strength 81; Agility 91; Victories 118. Grafia conferida na ficha: Kuros Tizrak. Chegada ao D07 indica progressão além de D06; RA de D05/D06 não confirmado. Rota RA documental D07: Missile + SloMo Cloud + Skimmer.

**F25 — relato contemporâneo:** o ciclo bônus → loja → luta é recorrente; nas qualificações, não basta confiar na mira: o tiro parte do braço direito, centro ou braço esquerdo conforme A/B/C, com inclinação correspondente. DD-E48: origem e trajetória dependentes do slot. A associação exata de cada botão à lateral, a convergência e os ângulos permanecem a testar. O relato não é uma série de disparos observados.

**Implicação:** discriminar conjuntamente posição do alvo, mira e slot; em especial, evitar a trajetória que possa atingir o alvo que retira pontos (DD-V028). Hipótese: o mesmo posicionamento da mira pode produzir acertos diferentes conforme a origem do tiro. Medir acertos/disparos por slot e posição, mantendo arma e movimento do alvo comparáveis; nenhum efeito funcional demonstrado.


## Auditoria incremental — D07 combate e recuperação de D05 (v1.16)

![DD-V035 — Kuros em combate](../images/duelos/dd-d07-kuros-combate.webp)

Relógio exibido 71; contadores de munição 18/6/60. O jogador anunciou “proxima!”, indicando avanço; vitória provisória por relato de progressão, sem tela de resultado nem log de conquistas. D08 Yorgik Somtix é o próximo adversário da rota documental; àquela altura ainda não havia captura de sua apresentação. DD-E08 (ataques dependentes do deslocamento) permanece hipótese documental não testada nesta campanha.

![DD-V036 — Borb durante dificuldade com o desafio](../images/duelos/dd-d05-borb-combate.webp)

Captura anterior recuperada: DD-C01-S01-EP33 ocorreu antes de EP26 apesar do ID posterior. DD-X003 registra solicitação de ajuda e orientação entregue sobre Energy Ring e ataques concentrados na cabeça/pescoço. Não há confirmação de uso ou eficácia, nem desbloqueio do desafio de preservar membros.


## Auditoria incremental — D08 Yorgik Somtix (v1.17)

![DD-V037 — Ficha de Yorgik](../images/inimigos/dd-d08-yorgik-ficha.webp)

![DD-V038 — Portrait](../images/inimigos/dd-d08-yorgik-portrait.webp)

Idade 21; raça Silenian Ogre; Strength 68; Agility 61; Victories 76. Chegada D08 confirma progressão além de Kuros, não seus achievements.

![DD-V039 — Abertura do duelo](../images/duelos/dd-d08-yorgik-abertura.webp)

Adversário sobre esteiras, personagem à esquerda, contadores 6/60/3. Sem relógio visível. A identificação das armas e seu uso permanecem não confirmados. A presença de esteiras não demonstra função de locomoção ou blindagem. Rota RA documental: vencer sem usar Homin’ Rocket (653953/653954); resultado pendente.


## Fechamento: ordem de desbloqueio não é ordem de duelos
DD-V046 registra horários de RA; os desafios de Shanox (22:54) e Borb (22:57) são posteriores ao final (22:43). Não inferir duração ativa, sessão contínua, número de tentativas ou modo. F30: música específica de cada ficha e ausência de música de fundo no combate, relato sem áudio. O fechamento é circular, sem pós-jogo observado.


## Atlas analítico e auditoria v1.19 (estado vigente)

[Laboratório, mapa de contingências e análises](../laboratorio/LABORATORIO_DEATH_DUEL.md). O encerramento e a captura RA (DD-V043–046) substituem os estados pendentes de progressão das auditorias históricas. 9 duelos e 18 desbloqueios documentados, modo e lógica interna pendentes. Estados anteriores preservados como paradados, não como situação atual.

## Fechamento v2.0
O [atlas de repertórios](../laboratorio/fechamento.html) aplica a distinção do protocolo entre exigência programada, trajetória observada e produção de dados. O [relatório](../laboratorio/FECHAMENTO_V2.md) especifica as novas medidas, seus denominadores, limites e critérios de réplica. O fingerprint é descritivo, não nota de qualidade. Coleta prospectiva permanece desativada.
