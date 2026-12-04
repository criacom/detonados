# BGRE — P12m.1 | Manual de mensuração do ritmo de contingências

## Escopo e linhagem

Este manual consolida P12a–l (v28–v39). A unidade primária é o ECP documental, não a resposta elementar. A referência contém 615 ECPs, de 781 registros históricos. Há 438 sequências compostas (S), 143 D (ação semanticamente delimitada, não contagem de comandos), 25 U, 5 A e 4 H. A função comportamental, a duração e a quantidade de respostas não foram demonstradas. A partição v29 (60 blocos, 134 subfases) é uma adjudicação, não uma segmentação independente de comportamento observado. O C11 não tem ECP de referência.

**Objetos:** arquitetura rítmica (conjunto de possibilidades ambientais, parcialmente reconstruído); trajetória rítmica (percurso especificado e documentado); ritmo comportamental (atividade individual medida, não disponível neste corpus). A arquitetura e a trajetória são objetos relacionados, não equivalentes. A palavra ritmo não pressupõe periodicidade, preferência ou valor estético.

## Contrato comum de mensuração

- Toda medida registra projeção, versão, unidade, população documental elegível, denominador, exclusões, política para dados ausentes, ponderação e comparador. Nenhum dado ND é convertido em zero substantivo; NA identifica ausência de ação do jogador nos eventos automáticos. Candidaturas N/F/U/AUTO são preservadas.
- Ordinais originais são imutáveis. Filtrar ECPs não cria novas adjacências. Partições podem agregar os registros, mas não substituí-los. Janelas podem se sobrepor; não são réplicas independentes.
- Para similaridade multirrótulo, conservar todos os códigos. Jaccard = soma dos mínimos / soma dos máximos. Vetores binários nos ECPs; presença ou densidade por categoria nas unidades agregadas. Dois vetores vazios: indefinido. Explicitar se ND/NA integram o perfil. Para médias de unidades, informar se cada par ou cada atividade recebe peso igual.
- Referências de permutação são contrafactuais estatísticos condicionais, não rotas necessariamente jogáveis. Contrastes pontuais não são intervalos de confiança populacionais. Para múltiplas defasagens, preferir o envelope simultâneo v33; para motivos, referência que conserva bigramas v34. Correções de multiplicidade locais não equivalem a uma correção de todo o programa exploratório.
- Rede: não inferir transitividade, necessidade universal, retenção, equivalência funcional, controle verbal ou aprendizagem. Contar arestas e portadores separadamente; uma fonte pode alimentar vários vínculos. Arestas N referem-se à modalidade candidata especificada; F é facilitação candidata.
- Espaço: distância = travessias horizontais previstas; escadas, portas, proteção e lacunas são dimensões distintas. Não duplicar etapas compartilhadas; não somar rotas alternativas como se constituíssem uma campanha. Sem tempos ou comandos observados, não estimar frequência, taxa, duração ou esforço.
- Camada externa: pontos RA são pontuação nominal; envelopes são extremos documentais dos critérios, não janelas de elegibilidade ou horários de desbloqueio. A Mastery é relatada no cabeçalho v108, não verificação independente de cada ação.

## Painel mínimo recomendado

O catálogo TSV acompanha este manual. Sugiro sete famílias de indicadores primários para futuras replicações: (1) composição/recorrência de R com controle de resolução; (2) perfis de defasagem com suporte fixo e referência simultânea; (3) rede e perfil de cortes por portador; (4) distribuição espacial de produtos e mecanismos; (5) transições antes/depois de resoluções; (6) envelopes de critérios extrínsecos; (7) contrastes pareados de rotas. Motivos, diversidade, fronteiras, densidades e topologia local são diagnósticos auxiliares. A proposta de painel é metodológica, não uma seleção confirmatória pré-registrada; a escolha foi informada pelos dados. Nenhum escore composto é recomendado: as dimensões não têm unidades, escalas ou direções comuns, e uma maior recorrência não é necessariamente melhor.

### A. Recorrência e alternância

A média do Jaccard adjacente R = 0,43007186 em 603 pares intracapítulo. O valor foi reproduzido a partir da matriz v33 e concorda com v30 e v31 (diferença máxima de arredondamento < 10^-7 nas três camadas). Não são replicações independentes: a base é a mesma. A v33 fornece o contraste mais exigente: excesso de R em lag 1 (+0,037618) sob capítulo/resolução/BAU, e apenas lag 1 ultrapassa o envelope simultâneo. O contraste direto R-C deixa de ultrapassar o envelope nesse controle. Não afirmar dissociação robusta entre R e C. Não afirmar periodicidade distante. O efeito enfraquece ao excluir ECPs de baús; não se estende automaticamente à densidade de blocos. O recorte intrasubfase não sustenta excesso adicional. A direção da diferença de famílias molares é compatível com a referência permutada.

### B. Nova análise de suporte fixo

Para K em {3,5,10}, selecionar subfases intersectadas pelo capítulo com pelo menos K+1 ECPs. Em cada grupo contíguo de tamanho n, utilizar as primeiras n-K posições como origens, comparando cada origem i a i+k, para k=1,...,K. Assim as origens, as subfases e suas contribuições numéricas ficam fixas ao longo da curva; os destinos variam necessariamente. Registrar média dos pares e média de médias das subfases, ambas descritivas.

K=3: 64 subfases, 257 origens; R ponderado por pares 0,561933 (lag 1) e 0,562581 (lag 3). Peso igual por subfase: 0,484283 e 0,408251. K=5: 24 subfases, 154 origens; 0,607684 e 0,627706; peso igual 0,557918 e 0,492915. K=10: oito subfases, 80 origens; 0,635417 e 0,706250; peso igual 0,652859 e 0,727782. A curva K=10 é irregular, com máximo observado em lag 9 (0,762500); não se testou esse máximo. O aumento bruto v33 entre 0,482118 (480 pares, lag 1) e 0,706250 (80 pares, lag 10) não constitui uma única curva de suporte comparável. O contraste descritivo com suporte fixo mantém parte do aumento, sem estabelecer periodicidade ou tendência generalizável. A seleção de subfases extensas é deliberada e não representa todas as subfases. Não se testaram novas permutações para essas curvas.

### C. Errata REP e sensibilidade

C09-027, C09-071, C13-002 são recuperação; C12-024 são diálogos adicionais. O código histórico REP é polissêmico. Projeção de sensibilidade REP_REC/REP_DIA sem sobrescrever a base. 2.000 permutações conjuntas original/revisada por cada um de dois controles, semente 2026120340. As médias observadas e das réplicas coincidem (603 pares). A condição estrita produz delta 0,037722; a condição capítulo, 0,073438. Cauda superior corrigida +1 = 1/2001, pontual, não substitui o envelope da v33. A igualdade resulta da localização do caso dialógico em estrato distinto dos de recuperação; a correção semântica não deve ser descartada por não mudar este resultado. Outras projeções, inclusive comparações intercapítulo, não foram recalculadas.

### D. Dependência, transformação e articulação

217 relações históricas; 137 bilaterais na referência, incluindo 103 N/F e 2 AUTO. Os 52 vínculos N/F entre blocos incluem 24 que saltam pelo menos um bloco. O perfil B(k) conta arestas com origem i <= k < destino j. Sua soma é 1.786 aresta×corte, não duração. É útil examinar a concentração: pote e flauta respondem por 810/1786; excluí-los reduz a participação instrumental de 70,9% a 46,8%. Informar separadamente fonte, portador e destino. Não usar B como estoque, carga cognitiva ou objetivos pendentes. Dos 22 pares convergentes, 15 provêm de uma transação (Polymetryl); topologia não equivale a AND. As 94 configurações v34 são contagens de pares de arestas, determinadas parcialmente pelos graus. Não há nulo de rede. Os motivos de ordem superior não excederam robustamente a referência de bigramas (0/18 após Holm), apesar de 16/18 excederem a permutação simples. Não concluir ausência de organização de ordem superior.

### E. Espaço, resolução e sobreposição

A distribuição espacial é medida entre marcadores dentro de cada segmento contínuo. Mediana 22 em 143 intervalos declarados; permanece 22 em 134 intervalos após cortar etapas inválidas e dependentes de Trap. A distância prevista não mede esforço nem tempo. Separar distância, portas, transições verticais e outros produtos. Air Castle: 338 vs 206 deslocamentos para as rotas catalogadas; mesmos dez marcos e 18 portas, diferentes arestas e coletas. A comparação é geométrica e sequencial, não equivalência de inventário ou viabilidade de vitória. Comparar rotas pelo mesmo início/fim, marcos, condições instrumentais, estado final e requisitos externos; registrar quais critérios permanecem ND.

Janelas centradas em COM: 12 âncoras com três posições completas de cada lado, MOV 29/36 antes e 12/36 depois. ECPs COM são episódios agregados, não número de batalhas. As classes de âncoras alternativas não são controles experimentais. Não confundir resolução ambiental com consumação estética. O contraste é descritivo e suscetível à composição de episódios e fronteiras.

RA: 50 critérios/375 pontos nominais. 30 conquistas diretamente ancoradas em 24 posições, 169 posições de baús, união 193/615. Os seis envelopes cobrem 500 posições, com 24 em dois envelopes; 193 e 500 são denominadores diferentes. Não inferir exposição, satisfação simultânea, comportamento de coleta ou causalidade a partir do envelope. Robotcop de Triada é ramo relatado fora da referência. Ausência de vínculo não implica ausência de consequência.

## Decisão para a síntese P12m.2

Usar resultados documentais e negativos como restrições à teoria. A definição deve admitir continuidade sem periodicidade, complementaridade sem similaridade, resolução local sem encerramento global e trajetórias múltiplas sem supor que todas sejam jogáveis. Não transformar Jaccard em ritmo, pontos em reforçadores, distâncias em esforço, motivos em classes operantes ou ECPs em respostas. O diálogo com Dewey deve distinguir organização de relações e experiência efetivamente vivida. O futuro P12m.3 deve especificar manipulações independentes, medidas temporais e comportamentais, controle de exposição/recursos e condições de refutação.
