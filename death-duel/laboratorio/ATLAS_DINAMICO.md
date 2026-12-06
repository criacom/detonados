# Atlas dinâmico | Death Duel v1.20

Protocolo BGRE v0.61. Extensão do Laboratório v1.19. Abra `dinamico.html` ou siga o link no Atlas Analítico do guia. Todos os recursos funcionam com arquivos locais e JavaScript, sem CDN ou coleta. O banco v1.19 é preservado; as recodificações da interface são temporárias. As simulações não são emulação de Death Duel.

## Resultados adicionais, reproduzíveis

| Indicador | 37 vínculos legados | 41 vínculos (com 4 suplementares) |
|---|---:|---:|
| Nós | 48 | 48 |
| Componentes fracamente conexos | 12 | 10 |
| Nós isolados | 8 | 6 |
| Grau de entrada de DD-E03 | 10 | 11 |
| Outros nós com caminho dirigido até DD-E03 | 25 | 26 |
| Outros nós alcançáveis a partir de DD-E03 | 4 | 5 |

O gargalo estrutural é robusto à inclusão desses quatro vínculos, mas isso não torna a codificação independente nem a relação causal. Componentes desconectados podem indicar lacunas de catalogação, não independência no jogo. O alcance é transitivo no grafo dirigido, não uma sequência empiricamente observada. Não interpretar a remoção visual de um vínculo como manipulação experimental.

### O circuito que muda a si próprio
Dos 37 vínculos legados, 18 são intracategoria (11 Combater→Combater, 5 Preparar→Preparar, 2 Avançar→Avançar); 19/37 cruzam categorias. Entre esses estão 3 Preparar→Combater, 3 Avançar→Preparar e 1 RA externo→Preparar. O catálogo permite estudar circuitos em que produtos de uma atividade modificam as condições de outra: a vitória produz recursos, a compra configura os botões, o disparo altera o adversário. A distribuição não é a frequência desses acontecimentos durante a partida.

### A janela temporal e o alvo errado
O custo de uma resposta na qualificação pode incluir perda de pontos e consumo de tempo. O print DD-V028 identifica o alvo, e o relato documenta a subtração. A simulação permite variar a perda e observar o número de escolhas necessário no modelo para atingir o critério. Não modela a duração real, o sorteio dos alvos, a pontuação verdadeira, nem redução futura de respostas (necessária para demonstrar punição). O controle geométrico ilustra que mira e origem do projétil podem não ser equivalentes quando existe uma barreira. Nenhum ângulo ou hitbox foi medido.

### A economia como restrição testável
Com dez opções por slot e repetição permitida no modelo, há 10³ = 1.000 triplas ordenadas. Ao preço nominal, a tripla de custo máximo com três estoques por slot custa 135.000 Pheelae. Os três saldos capturados (273.325, 876.650, 861.425) superam esse valor. Portanto, sob as premissas do modelo, todos os arranjos ficam financeiramente acessíveis mesmo nesse cenário. Isso não confirma regras de estoque, armas repetidas ou orçamento líquido após reparos. O resultado oferece um contraste experimental: variar orçamento dentro da região em que o conjunto elegível muda, e não simplesmente variar um número no HUD.

### Dois finais e dissociação entre requisitos
16/18 e 170/185 pontos no minuto do final de Simas; as duas restrições de preservação de membros foram desbloqueadas depois, em 22:54 e 22:57. Entre 9 desafios, 7 ocorreram no mesmo minuto exibido da conquista de progressão. Os cinco desafios de trio e dois de proibição de foguetes compõem esses sete. Não podemos dizer que houve sete vitórias na primeira tentativa; o log tem resolução de minuto e não registra falhas. O intervalo exibido entre Simas e o último desbloqueio é 14 minutos, não tempo ativo. A camada externa prolonga a trajetória registrada, mas a forma de retorno aos dois duelos permanece desconhecida.

### Ritmo e granularidade
A partitura animada usa passos ordinais equivalentes por conveniência de exposição, e não durações medidas. A matriz de ordem parcial recupera 35 vínculos com seus IDs: contagem por classe de origem, ou percentual condicionado apenas aos pares documentados. Não é uma matriz de transição de Markov: os pares não são necessariamente vizinhos e as oportunidades faltantes não foram amostradas. A matriz de escalas permite recodificar DD-E14 e DD-E36 como Fortalecer. É uma análise de sensibilidade, não revisão definitiva. A matriz adversário × relação contabiliza referências presentes na ficha, sem transformar lacunas em ausências de mecânica.

## Próximos testes

| Proposta | Manipulação | Medida e controle |
|---|---|---|
| Geometria e barreira | origem do projétil e abertura, em réplica controlada | acertos por disparo elegível; mesma arma, posição e velocidade |
| Custo de resposta | magnitude de perda com alvos idênticos | disparos por classe de alvo e latência; contrabalançar exposição |
| Restrições RA | meta de vitória versus meta adicional de preservação | respostas por região, tentativas, sucesso, munição; comparar mesmos inimigos |
| Orçamento | saldo que altera o conjunto de configurações elegíveis | distribuição de escolhas, custo e desempenho subsequente; manter estoque |
| Ritmo musical | trilha de apresentação presente, ausente ou trocada | latência e repertório antecipatório; controlar familiaridade e ordem |

Nenhum dado prospectivo foi coletado. A réplica independente deve delimitar unidades antes de comparar códigos e vínculos; reportar desacordos separadamente. Os dados históricos continuam sem denominadores conhecidos para estimativas operantes. O catálogo é revisável.

## Validação de implementação
Contagens, hashes das 46 evidências, sintaxe JavaScript e caminhos locais conferidos. Teste Chromium com HTML e scripts incorporados em memória passou para as três camadas do grafo, marco de Simas no replay, pontuação de alvos, disparo com barreira, orçamento e recodificação. O acesso por file:// foi bloqueado pela política do ambiente; recursos de imagem/CSS e navegação por links não foram validados integralmente em navegador. Não há teste de concordância independente ou de coleta.
