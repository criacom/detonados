# BGRE v0.40 — P12m.1

Manual de mensuração, catálogo de 31 indicadores, matriz de 13 conclusões, auditoria dos 12 pacotes de origem (349 registros SHA256, CRC dos ZIPs), análise de suporte fixo e correção semântica REP. Sem modificação dos ECPs, do site ou do manuscrito. Não constitui revisão independente de todas as adjudicações. Os hashes são registros de integridade, não arquivos únicos: cópias de entradas em versões diferentes contam separadamente.

## Replicar

São necessários os 12 ZIPs históricos v28–v39, descompactados na mesma pasta que os ZIPs. Definir BGRE_ROOT para essa pasta (por padrão /mnt/data), executar `python construir_v40.py` e `python catalogo.py` na pasta deste pacote. Python 3, numpy, pandas, matplotlib. O pacote atual não duplica os arquivos históricos; os nomes e hashes dos ZIPs estão em Auditoria_fontes_v40.tsv. Os resultados derivados são fornecidos para inspeção. A geração das figuras e análises é reproduzível a partir dos arquivos históricos, não há nova coleta. O manual e a matriz interpretativa são adjudicações analíticas e não resultados automáticos. O teste de REP é pontual, não substitui os envelopes v33. Não houve validação independente.

## Próximas etapas
P12m.2: fundamentação conceitual em diálogo com Dewey e análise do comportamento, preservando os limites do catálogo. P12m.3: delineamentos experimentais e protocolo de coleta. P17 continua pausado.
