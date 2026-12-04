# BGRE v0.31 — Atlas científico de figuras

## Conteúdo e leitura
- Atlas_Cientifico_PSG1_v31.pdf: 15 páginas (capa e 14 figuras). F11 é apresentada primeiro; numeração histórica mantida.
- figuras/: F01–F10 preservadas byte a byte da v0.29 e v0.30; F11–F14 novas, PNG 250 dpi e SVG vetorial editável.
- Legendas_v31.md: legendas analíticas para adaptação ao manuscrito.
- inputs/: oito tabelas congeladas, provenientes de v0.23, v0.26, v0.27, v0.29 e v0.30.
- atlas_v31.py: reproduz F11–F14, PDF, legendas e resumo a partir dos inputs e das figuras históricas preservadas. Dependências: Python 3, pandas, numpy, matplotlib, Pillow, ReportLab e fontes DejaVu Sans instaladas localmente (não incluídas). Executar `python atlas_v31.py`.
- Resumo_v31.json, Verificacao_v31.txt, SHA256SUMS.txt: contagens e verificações de integridade. O ZIP histórico v0.30 inclui as versões anteriores e permanece inalterado.

## Decisões analíticas
F11 alinha quatro painéis por posição ordinal de ECP de referência. C11 é preparação opcional sem posição na trajetória de referência. A altura de cada arco é proporcional à distância ordinal (todos os 103 vínculos são para frente); PC-N e PC-F são candidatos, não efeitos demonstrados. As 329 etapas espaciais incluem dois caminhos condicionais a Trap. O tamanho dos pontos RA cresce com os pontos-base, não com magnitude reforçadora. O último marco RA tem dois localizadores; múltiplas marcas não equivalem a múltiplos desbloqueios. Cinco conquistas associadas a atividades fora da referência e nove outras sem âncora ou intervalo de coleta não são posicionadas no panorama. Os seis intervalos são delimitados pelas âncoras ativas dos baús; círculo vazio indica pendência de cobertura, não fracasso. Os marcadores não são timestamps.

F12 compara tamanho, ciclos independentes (E−V+K) e contagem de baús em grafos horizontais; não é métrica de dificuldade. F13 reproduz valores da v0.23, distinguindo despesas fixas e condicionais/inferidas e excluindo E14. A diferença de curvas não é saldo. F14 usa projeções da v0.27 e distingue nós incidentes de maior componente fraco (não equivale à cadeia funcional).

## Limites
Nenhuma nova observação de jogo, recodificação, validação causal ou adjudicação independente foi realizada nesta versão. A conferência é de integridade e coerência dos insumos, não certificação empírica. As condições RA de 30 conquistas seguem pendentes de confirmação individual na fonte oficial, conforme v0.30. O PDF incorpora imagens PNG em alta resolução; os SVGs são entregues separadamente para composição editorial. A identidade visual das novas figuras segue a paleta analítica da v0.29, e o PDF usa uma moldura comum para todas as figuras; as dez figuras históricas não foram redesenhadas. Todas as páginas foram renderizadas para inspeção visual.
