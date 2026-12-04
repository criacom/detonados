# BGRE — P12f, alcance ordinal da recorrência

## Escopo e decisão metodológica
Extensão do P12 após v32, sem alteração de corpus, rede ou fronteiras. A árvore P17 permanece para etapa posterior. O objetivo é medir alcance ordinal de similaridades, não estimar duração, periodicidade temporal, aprendizagem, função reforçadora ou qualidade estética. Inspirado na análise sequencial por defasagens e nos perfis de recorrência, mas implementado como similaridade multirrótulo, sem limiar binário, embedding ou estimação de dimensão de atrator. O termo mapa de recorrência é descritivo; a matriz é de similaridade.

## Dados e estimador
615 ECPs de referência, classificação ARC v27 e partição v29. Cópias em inputs. Conferidos 123 hashes de v29–32 antes da construção. Os 615 IDs e ordinais são idênticos; R, C e resolução conferidos entre os dois arquivos. ND/NA preservados, para replicar a análise principal v31; não constituem modalidades substantivas. Cada camada é uma matriz binária de presença de códigos, com multiplicidade ignorada. Similaridade de Jaccard entre dois conjuntos = interseção/união; todas as uniões são positivas neste recorte. Calculamos a média por lag k=1..40 sobre pares com diferença ordinal exatamente k e mesmo capítulo. Sem recompressão. As médias no lag 1 reproduzem v31 até 1e-7. O contraste R-C é diferença pareada entre similaridades, não igualdade semântica entre domínios. A diferença de excessos (observado menos referência) é estimada diretamente na mesma permutação, evitando inferir uma diferença a partir de uma camada fora e outra dentro da faixa nula.

## Referências condicionais e multiplicidade
Três condições: (1) permutar registros completos A/R/C dentro dos 12 capítulos com referência; (2) dentro de capítulo × resolução × BAU; (3) dentro de capítulo × subfase. A última subdivide uma subfase que atravessa capítulos, formando 135 estratos; os pares continuam sendo todos os pares intracapítulo, inclusive entre subfases. Não equivale ao recorte exclusivamente intrasubfase v31. As posições elegíveis são iguais nas três condições. 2.000 permutações independentes por condição (seed NumPy 2026120333), sorteadas por ranks de uniformes dentro de cada estrato. Preservam-se coocorrências A/R/C e composição de estrato. Para cada condição, calcular médias e desvios-padrão amostrais dos 160 contrastes (40 lags × A,R,C,R-C). Padronizar as réplicas por essas médias/desvios; tomar o máximo absoluto por réplica e seu quantil empírico .95. Envelope simultâneo = média ± quantil × desvio. Cauda de referência max = (1 + número de máximos >= |z observado|)/(2001). A faixa é calibrada sobre as réplicas usadas para estimar média/desvio; exploratória, não IC de população. Controle simultâneo por condição, não sobre as três condições ou investigações anteriores; não é análise confirmatória pré-registrada. As permutações não precisam respeitar a jogabilidade. Os estratos por subfase têm fronteiras analíticas parcialmente determinadas por mudanças de atividade, não validação independente.

## Resultados
No controle por capítulo, A supera envelope apenas em lag 1; R em 1 e 2; C em nenhum; R-C em 1. Controle capítulo/resolução/BAU: somente R no lag 1 supera o envelope. No controle capítulo/subfase nenhum dos 160 contrastes está fora. Não inferir ausência de dependências, equivalência, inexistência de periodicidade, nem diferença causal. O resultado local de R é mais robusto que a hipótese de superioridade relativa R-C. Lags longos perdem suporte: 603 pares de 12 capítulos no lag 1, 240 pares de 5 capítulos no lag 40. Não interpretar declínio ou aumento de similaridade bruta como curva homogênea de decaimento; composição dos pares muda. A próxima investigação pode usar coorte fixa de capítulos e janelas locais. O perfil não é espectro nem autocorrelação temporal; não permite converter distâncias ordinais em tempo, esforço ou frequência.

As comparações mesma subfase / subfases distintas no mesmo bloco / blocos distintos são descritivas, com suporte diferente por lag; não são controles experimentais. Mapas de similaridade exibem todos os pares inclusive intercapítulo e diagonal trivial, ao contrário das curvas de teste intracapítulo. Não inferir regularidade significativa a partir das regiões coloridas.

## Próximas etapas P12 ampliado
12g: motivos multirrótulo e sintaxe relacional (configurações de 2–5 posições, contraste com nulo que preserva transições de primeira ordem, coocorrências e fronteiras; identificar dependências editoriais; explorar acoplamento direcional A/R/C sem imputar relações funcionais).
12h: conservação/transformação de produtos, reapresentação e convergência de requisitos; trilhas temporariamente não observadas marcadas ND, não retenção contínua; analisar rede e configurações conjuntivas.
12i: ritmo espacial — passos previstos, distribuição de produtos e obstáculos por etapa única, portas e estados; evitar duplicação das 23 etapas compartilhadas.
12j: preparação, resistência e resolução — oportunidades candidatas e produtos terminais; não chamar obstáculo de punição nem produto terminal de consumação estética demonstrada.
12k: metassistema RA e ritmo intrínseco — comparar critérios, distribuição ordinal e janelas, sem supor desbloqueio.
12l: reconstruir rotas alternativas quando evidência permitir, separar de recortes classificatórios; comparar perfis em coortes fixas e testar codificador independente.
12m: síntese dos indicadores, plano de replicação em outros jogos e delineamentos experimentais com telemetria e manipulação de contingências. Só então retomar P17.

## Referências metodológicas de apoio
Bakeman & Quera, Sequential analysis and observational methods for the behavioral sciences (2011), referência geral de análise sequencial; ver https://onlinelibrary.wiley.com/doi/10.1002/9781118625392.wbecp159 .
Coco & Dale, Cross-recurrence quantification analysis of categorical and continuous time series: an R package (2014), https://pmc.ncbi.nlm.nih.gov/articles/PMC4073592/ .
Unidimensional and Multidimensional Methods for Recurrence Quantification Analysis with crqa (2021), https://journal.r-project.org/articles/RJ-2021-062/index.html .
Estas referências motivam a extensão por defasagens; não descrevem ou validam especificamente a adaptação BGRE.

## Replicação
Python 3 + pandas, numpy, matplotlib. Executar `python construir_v33.py` na pasta. NPZ contém réplicas e matrizes com IDs. TSV preserva suporte por capítulo/lag, estratos e comparações. Sem nova coleta, alteração do DOCX ou do Laboratório, nem validação por segundo codificador.
