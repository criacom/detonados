# BGRE v0.32 — Síntese científica e arquitetura do manuscrito

## Título de trabalho
**A arquitetura comportamental de um JRPG: engenharia reversa das contingências de Phantasy Star Generation:1**

Alternativa em inglês: *The Behavioral Architecture of a JRPG: Reverse Engineering the Contingencies of Phantasy Star Generation:1*.

## Pergunta e tese
Como se articulam, ao longo de um JRPG comercial, as oportunidades de ação e suas consequências programadas, os requisitos espaciais, os produtos instrumentais e os critérios de conclusão adicionais? A unidade relevante não é apenas a contingência isolada: os produtos de uma atividade podem modificar as condições de atividades posteriores, formando uma arquitetura de dependências distribuídas. A hipótese teórica de ritmo de contingências descreve a organização ambiental de oportunidades de ação, preparação e resolução, sem demonstrar a experiência estética do jogador.

Continuidade explícita: de Oliveira, M. A., Mazza, L. C., & Neves Filho, H. B. (2026). Behavior analysis and game design: The contingencies of video game genres. *Perspectives on Behavior Science*. https://doi.org/10.1007/s40614-026-00528-x. Página Springer publicada em 9 de novembro de 2026, consultada nesta rodada. O artigo anterior propõe a engenharia reversa e discute regras, encadeamento, estética e metassistemas; o novo operacionaliza o procedimento em um caso. Não alegar pioneirismo universal sem revisão sistemática.

Dewey, J. (1934). *Art as experience*. Minton, Balch & Company. Capítulos III e VII: integração entre ação e seus efeitos, acumulação e consumação recorrente. A edição a citar e suas páginas devem ser fixadas antes da submissão. A interpretação de ritmo não se reduz a uma contagem de alternâncias nem à ocorrência de estados emocionais; trata-se de hipótese interpretativa da articulação de atividades.

## Delineamento e níveis de afirmação
Estudo de caso documental, descritivo e interpretativo; versão PS2, patch v3.02. Atlas v109 congelado; Diário v108 como fonte complementar; guias históricos, com divergências rastreadas. Não é experimento de sujeito único nem registro contínuo de comportamento. Descrever procedimento de construção, recorte da trajetória de referência, tratamento de opt/branch, automáticos e agregados, codebook multilabel e critérios de evidência. Distinguir edição do jogo de versão da tradução. Não inferir código-fonte ou flags a partir da sequência do guia. A camada RA é separada temporal e analiticamente.

## Organização sugerida
1. **Introdução**: do game design como organização de contingências ao problema da arquitetura molar; JRPG como caso; objetivo. Evitar repetir longamente o artigo-base.
2. **Método**: corpus, versão, extração e normalização dos ECPs, classificação candidata, grafo tipado e projeções, cartografia, módulos econômico e verbal, análise ordinal e RA. Explicitar corpus histórico e trabalho de campo, versão e datas de cada fonte, ausência de telemetria, adjudicação pendente. F14 como demonstração metodológica; não interpretar ordem editorial como causalidade.
3. **Resultados — distribuição e ritmo**: F01 ou F11, F02 e F04; 615 ECPs, 792 atribuições, agrupamento I e análise de sensibilidade F15. C11 sem episódios de referência, não zero de atividade observada. Janela móvel não é tempo. Frequências são de unidades documentais, não taxas de reforçamento.
4. **Resultados — articulação instrumental**: F05 e F14; 217 relações não sequenciais, 65 PC-N, 67 PC-F, 37 indeterminadas; 103 N/F com extremos de referência. Exemplo Laconian Pot/Eclipse Torch; alcance da Soothing Flute; relações conjuntivas e substituíveis. P15 e P16 como casos selecionados, não amostragem exaustiva.
5. **Resultados — condições espaciais, econômicas e verbais**: F12, F13; 31 dungeons, 75 folhas, ciclos horizontais e topologia condicional de Iala; 298.551 M de baús de referência sem E14 e 95.570 M de despesas selecionadas (95.260 fixas, 230 condicionais e 80 inferidas); 98 episódios dialógicos/narrativos canônicos de referência, sete com Consult. Exemplos Gasman, Sopia e Tajim Key. Não tomar diferença monetária por saldo.
6. **Resultados — metassistemas**: F08 e F10; 50 conquistas, 375 pontos, 175 baús em áreas abrangidas; 30 condições individuais dependem de espelho, confirmar no site oficial. Não inferir funções de reforço nem desbloqueios observados a partir dos critérios. Hardcore como restrição de opções do emulador.
7. **Discussão**: síntese de organização molar, precorrentes e encadeamento, Dewey e hipótese de ritmo de contingências; mesma topografia pode participar de diferentes relações (Trap na última dungeon); valor da separação entre arquitetura e comportamento; aplicações a outros gêneros e delineamentos experimentais.
8. **Limitações e conclusão**: trajetória editorial não exaustiva, segmentação candidata, ausência de validação independente, fontes históricas/versões divergentes, grafo incompleto, sem observação contínua. Não generalizar de um caso a todos os JRPGs; não tratar dados como prova de mecanismos psicológicos. A contribuição é a descrição reproduzível e o desenvolvimento de hipóteses testáveis.

## Decisão editorial de figuras
Principal: F11 (panorama), F02 (ondas), F05 (dependências), F12 (espaço), F13 (economia), F08 (RA) e F15 (robustez informacional). F14 pode entrar no método se espaço permitir, ou suplemento. F04 é matriz completa para suplemento; F15 explicita o resultado mais estável e sua sensibilidade. F01, F03, F06, F07, F09 e F10 preservadas no atlas. Escolha final depende do limite editorial da revista, ainda não definida.

## Prioridades antes da submissão
- Adjudicação independente da segmentação e dos códigos; amostra v20 não é automaticamente válida para v25. Avaliar fronteiras em excertos contínuos, códigos multilabel nas unidades adjudicadas e relações em amostra separada. Não fabricar kappa ou concordância.
- Reconferir conteúdo de Searchlight, E14, ordem dos cinco baús de Dezorian Cave, Consult de Damoah e FlowMover, condições RA de terceiros e missables, dependências instrumentais selecionadas.
- Conferir fontes primárias e referências teóricas completas, incluindo P14 e as obras de Skinner, Dewey e literatura sobre encadeamento. Não tratar material histórico de guia como prova direta de comportamento do jogador.
- Publicar codebook, dados, script e manifesto com identificação de versão; decidir licença e permissões de redistribuição de imagens/textos de terceiros. Não distribuir a ROM.

## Nova análise F15
Em cada capítulo com n episódios e k episódios I, a contagem esperada de adjacências I→I sob permutação uniforme é k(k−1)/n; a contagem esperada de origens I é k(n−1)/n. Somam-se os numeradores e denominadores esperados entre capítulos e toma-se sua razão. Não é a esperança da razão nem um teste de significância. Nos cenários filtrados, a sequência resultante gera novas adjacências e não reproduz necessariamente o caminho original. A diferença permanece acima de 21 pontos percentuais nos quatro cenários. Não há inferência de periodicidade, efeito causal ou função estética. A comparação anterior de 20,9% era uma marginal ponderada diferente, não substituir retroativamente sem indicar a mudança de estimando.

## Registro de versão
Nenhum ECP ou aresta foi alterado nesta rodada. O módulo verbal foi reindexado por mapa canônico; a união de marcadores por unidade agregada preserva categorias, não contagens de acionamentos. As contagens da v24 permanecem históricas. Ver `Reindexacao_verbal_v32.tsv`, `Verbal_canonico_v32.tsv`, `Quadro_integrado_capitulos_v32.tsv`, `Sensibilidade_informacional_v32.tsv` e `Resumo_v32.json`.
