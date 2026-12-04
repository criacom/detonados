# BGRE v0.27 — Projeções da rede de dependências

## Base e reprodução
A base v0.26 é incluída intacta; dela é lida a v0.25 normalizada. Os dois manifestos SHA-256 e a integridade dos ZIPs são verificados pelo script. Executar `python redes_v27.py` na pasta extraída, com Python 3 e NetworkX 3.6.1 (versão utilizada). Não altera ECPs, Atlas, arestas ou seus rótulos. Toda projeção é derivada de rótulos candidatos, sem novo cotejo integral das fontes.

## Definições
736 nós ativos fixos em todos os cenários, 615 na trajetória de referência. As 831 arestas tipadas incluem 614 adjacências de ordem editorial; 217 são outras relações (216 pares direcionados). Mantemos a tabela tipada; para métricas de grafo simples dirigido, colapsamos apenas arestas paralelas que possuem os mesmos extremos. Não transformamos ordem editorial, orientação ou contexto em requisito causal. As 217 relações não sequenciais incluem ordem alternativa/narrativa: “não sequencial” é abreviação para “não classificada como ordem de referência”, não ausência de ordem de qualquer tipo.

A: recurso, habilitação e proteção (81 relações); B: A + orientação (102); C: B + recurso possível/candidato/alternativo, habilitação candidata, orientação candidata/alternativa (146); D: todas as 217 relações que não são ordem de referência; E: rede integral (831). A adicional sem relações redirecionadas por agregação (80) verifica sensibilidade ao único redirecionamento dentro do núcleo. Os critérios são decisões analíticas, não estratos validados de certeza. Aresta de proteção não necessariamente é condição necessária; uma habilitação rotulada não é confirmação por manipulação experimental.

## Métricas e interpretação
Nós incidentes: grau total > 0; componentes fracos não triviais: componentes do subgrafo dos nós incidentes ignorando direção; componentes fortemente conexos cíclicos: tamanho > 1 ou laço. Grau de entrada/saída conta vizinhos distintos. Descendentes e ancestrais são alcançabilidade dirigida, sem inferir dependência lógica transitiva. Caminho máximo calculado apenas para DAG (uma solução representativa se houver empate); não constitui cadeia funcional demonstrada, nem percurso real. O maior componente fraco passa de 8 (A) a 32 (D) e 674 (E). O núcleo tem 123 nós incidentes e 43 componentes fracos não triviais; 613 nós isolados decorrem da seleção de relações, não de inexistência de contingências. A extensão máxima em A é cinco arestas, seis nós; B e C seis arestas. A sem projeção conserva a mesma topologia porque o par redirecionado tem outra aresta tipada.

D contém 25 relações entre capítulos, 24 pares distintos; diferenças de numeração 1:15, 2:6, 3:2, 4:1, 5:1. Inclui capítulo editorial C11 (sem referência), portanto diferença de numeração não mede tempo. A tem 15 relações entre capítulos, 14 pares. C07-042 (Soothing Flute) tem cinco vizinhos de saída em A (C07–C09); C06-037 (vitória sobre Dr. Mad, Laconian Pot e reabertura comercial) tem seis descendentes alcançáveis. Ranking reflete cobertura da codificação, não frequência, valor reforçador ou centralidade comportamental medida.

26 alvos com mais de um predecessor distinto em D. C06-039 reúne sete predecessores: cinco contribuições monetárias possíveis, reabertura do comércio e contexto alternativo. Não é uma conjunção de sete requisitos. C10-105: recipiente e tocha. C12-085: Aeroprism e duas relações candidatas. Arestas simples não expressam AND/OR, estoque, consumo, exclusividade ou condições temporais. Propor explicitação por grupo de requisitos, com incerteza e fonte. C05-010→C05-028, rotulada contexto, descreve alternativas mutuamente exclusivas, não encadeamento. Não promover rótulos contextuais a condições necessárias.

D possui dois componentes fortemente conexos cíclicos: Majim (C09-028/116, derrota e retomada); Air Castle (C12-134–137, circuito de recuperação e retorno). E acrescenta o circuito da prisão de Torua, pois utiliza adjacências editoriais. Sem telemetria, não contar repetições. As duas primeiras são relações explícitas do dataset, não prova de que sejam todos os ciclos do software.

## Arquivos
- `Metricas_cenarios_v27.tsv`: métricas por projeção.
- `Nos_v27.tsv`: 736 nós em cada uma de seis projeções, com grau e alcançabilidade.
- `Arestas_nao_sequenciais_v27.tsv`: 217 relações tipadas e classes de inclusão.
- `Dependencias_intercapitulos_v27.tsv`, `Matriz_capitulos_v27.tsv`: relações e agregações por cenário (não somar entre cenários).
- `Convergencias_v27.tsv`: predecessores tipados dos 26 alvos convergentes; lógica não adjudicada.
- `Caminhos_maximos_DAG_v27.tsv`: caminho representativo mais longo dos DAGs.
- `Componentes_ciclicos_v27.tsv`: componentes cíclicos, não contagem exaustiva de ciclos simples.
- `Auditoria_arestas_v27.tsv`: cinco linhas com projeção ou paralelismo; teste de ordem/chapter não encontrou retornos intercapítulos ou inversões entre dois ECPs de referência.
- `Resumo_v27.json`: métricas e contagens.

## Próxima etapa
P14/P15/P16: separar precorrentes necessários de facilitadores e de relações apenas contextuais; distinguir cadeia programada de cadeia comportamental demonstrada; identificar condições AND/OR, produtos, lacunas de codificação e fontes. Reexaminar a continuidade do grafo sem inserir arestas apenas por proximidade narrativa. Preservar o estatuto candidato e a adjudicação humana pendente.
