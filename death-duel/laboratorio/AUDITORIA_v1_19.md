# Auditoria do corpus v1.19

## Verificações executadas
- 46/46 arquivos de evidência com SHA-256 igual ao banco v1.18.
- 18 conquistas / 185 pontos; 18 arquivos de badges (17 integrais, um parcial).
- IDs únicos de 48 relações, 40 registros históricos e 46 evidências; referências de vínculos e episódios verificadas.
- 35 pares de ordem formam um DAG (ordem parcial sem ciclos).
- JavaScript do banco e scripts inline passam em `node --check`; caminhos estáticos HTML e imagens Markdown verificados.
- `tools/atlas_check.py` reproduz níveis, codificações, pares e graus de entrada; confere hashes e JSON.

## Pendências
- Chromium headless não retornou DOM em 12 s; sem teste visual nem interativo concluído.
- A ficha RA final não demonstra modo Hardcore, ROM, versão, número de tentativas, ausência de assistência ou execução de cada condição. Um badge está parcialmente encoberto.
- Fontes externas não reconsultadas nesta auditoria; preservados os localizadores do corpus.
- Classificações propostas por assistente, sem concordância independente; 4 vínculos suplementares isolados do grafo legado.
- Sem coleta contínua, 40/40 elegibilidades desconhecidas; taxas, duração e funções comportamentais indeterminadas.
- Conferência de licença/autorização das capturas e dos badges para publicação, integração ao hub, TCLE e aprovação ética pendentes.

Referências de fontes sem correspondência: nenhuma. Caminhos de imagens Markdown ausentes: nenhum após corrigir um caminho relativo na metodologia.
