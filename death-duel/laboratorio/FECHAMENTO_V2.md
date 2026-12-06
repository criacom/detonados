# Death Duel — fechamento científico e editorial v2.0

## Escopo e base
Protocolo BGRE v0.61, corpus v1.20 e fontes F01–F31. Campanha documentada: 9 duelos, 18 conquistas, 185 pontos, 46 evidências originais; 48 relações de arquitetura, 37 vínculos legados + 4 suplementares, 40 registros históricos, 35 pares de ordem, 18 paradados incluindo DD-P018. As novas categorias são propostas de codificação do assistente, não novas ocorrências. Revisão humana e réplica independente pendentes.

## Repertórios e transferência
11 requisitos candidatos, 6 contrastes direcionados entre duelos e 8 situações-problema. O grafo representa dependências analíticas, não learning set demonstrado. A aquisição, latência e transferência positiva/negativa exigem medidas de desempenho sob oportunidades equivalentes. Anatomia em nove adversários: componentes e estados mapeados a DD-E e fontes, sem inferir hitboxes, efeitos de dano ou causalidade de uma captura. Karl tem dois estados visuais capturados; a transição não foi registrada continuamente. Shanox e Borb contrastam regeneração e preservação de membros.

## Medidas adicionais
Similaridade de Jaccard = número de IDs DD-E comuns / número de IDs DD-E distintos em ambas as fichas. Excluindo RA (DD-E29) e pares do mesmo duelo, há 36 pares não ordenados. Maior valor: Krax Xarkton × Darrius Morb, 2/4 = 0.500; Shanox × Borb: 1/5 = 0.200. Isso descreve anotações, não probabilidade, aquisição ou uma taxonomia empírica de gêneros. Diferenças na cobertura e granularidade podem alterar o índice. A interface alterna inclusão de RA e mostra numerador e denominador.

Os intervalos entre minutos exibidos para vitória e desafio de Shanox e Borb são 123 e 50 minutos, respectivamente; demais sete pares no mesmo minuto. Esses intervalos não são duração ativa nem tempo de resolução. Após o fim às 22:43, os dois desafios foram desbloqueados às 22:54 e 22:57; não sabemos o procedimento de retorno. A camada RA estende a meta, não cria fase original adicional.

## Sensibilidade e auditoria
Estados de revisão no catálogo: {'proposto': 36, 'conferido na fonte (escopo limitado)': 11, 'conferido no relato; mecânica por testar': 1}. 14 dos 37 vínculos legados têm rótulo literal de evidência insuficiente. A filtragem do mapa por estado ou vínculo é análise de codificação, não intervenção. Os vínculos restantes também não estão causalmente demonstrados. Preserve as relações concorrentes: FR2 candidato versus cadeia de confirmação; custo de resposta candidato versus punição demonstrada; descrição de armamentos versus uso efetivo; som relatado versus função respondente. Para testar réplica, delimitar unidades em material contínuo, codificar de modo independente e avaliar fronteiras, classes e vínculos separadamente. O material atual não permite calcular concordância entre analistas, taxas ou durações ativas.

## Fingerprint
13 dimensões com valor, fonte e suporte; comparação exige topografia e relação, oportunidades equivalentes e estratos de jogo livre versus rota 100%. Não calcular nota agregada de complexidade nem inferir seleção cultural a partir de similaridade. A arquitetura topográfica e molar parece compacta; o catálogo molecular/intermediário é diversificado, sem escala validada de complexidade.

## Editorial e publicação
Galeria com ficha e combate de todos os adversários, oito portraits isolados existentes (Shanox: ficha, não portrait isolado), 17 badges completos; o 653955 permanece parcial e não aparece como badge completo. A página oficial https://retroachievements.org/achievement/653955 confirma nome, condição e 25 pontos; a imagem indicada não foi transferida. Macacômetro e o alvo penalizador separados de resultados científicos. Jukebox é catálogo documental (F30), sem áudio. Avaliação do jogador não é escala psicométrica. Sem coleta prospectiva. ROM/core/RA, familiaridade, tempo ativo e autorização para publicação permanecem desconhecidos.

## Validação técnica desta versão
- `tools/atlas_check.py`, `tools/dinamico_check.py` e `tools/release_check.py` executados com sucesso. Hashes das 46 evidências e dos 18 recortes (17 completos), referências e caminhos locais HTML/Markdown, sintaxe JS e contagens verificadas.
- Chromium/Playwright: as três páginas foram carregadas com seus scripts e CSS em memória; passaram a animação dos repertórios, seleção de anatomia e duas capturas de Karl, situações-problema, matrizes, camada RA, grafo de auditoria, paradados, exportação de fingerprint, camadas 48/41 e 47/40 da rede, replay RA e demonstrador de pontuação. Teste da página nova a 390 px sem transbordamento do documento. Nenhum erro JS nos controles exercitados.
- Navegação HTTP e por arquivo local bloqueadas pelo ambiente. Não afirmamos teste de deploy ou de todos os controles; verificar navegação e imagens no domínio definitivo.
