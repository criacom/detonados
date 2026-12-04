# BGRE v0.24 — Controle verbal e Consult

Complemento documental à v0.23, sem alteração do dataset v0.21 (776 linhas) nem da rede histórica (864 relações). Triagem integral das linhas por código I, termos de resposta e seleção manual de IDs adicionais. O script aplica classificação manual explícita por ID, não uma classificação automática validada. 141 candidatos: 126 incluídos, 120 ativos, 102 de referência (inclui 1 evento narrativo automático), 6 inativos; 12 interfaces/inspeções não dialógicas e 3 limítrofes fora da camada. 108 registros NPC/evento/escolha, 17 Consult e 1 automático, incluindo inativos. Os rótulos de produto se sobrepõem. Entre os 102 de referência, 75 possuem I; dos 78 I históricos, 3 não pertencem à camada dialógica. As contagens não são frequências de comportamento.

A análise de sensibilidade aplica as máscaras fixas da v0.20: os 102 registros são mantidos nos cenários S0, S1 e S2 (637, 626 e 413 denominadores). No C11, proporção indefinida. Não interpretar como distribuição temporal em minutos, nem comparar capítulos sem considerar a segmentação.

Fontes: base ECP v0.21 e Diário v108, com localizadores registrados. Reconsulta histórica: Engleth, [parte 4](https://pscave.com/psg1/walkthrough/part4.shtml), linhas 47–75, 79; [parte 5](https://pscave.com/psg1/walkthrough/part5.shtml), linhas 68–72; [parte 8](https://pscave.com/psg1/walkthrough/part8.shtml), linhas 96–105; [parte 9](https://pscave.com/psg1/walkthrough/part9.shtml), linhas 28–48. Reconsulta em 02/12/2026. O guia antigo repete 'right side' para ambos os grupos de Aukbar, logo não homologar localização dos grupos. Sopia: manter proposta v0.23 de um único informante. Os outros episódios conservam as descrições históricas. Não houve cotejo de todos os diálogos com a ROM/patch nem recuperação dos textos integrais. Casos de Consult sem conteúdo conhecido não são contabilizados como usos observados. Os destaques cromáticos relatados pelo usuário não foram medidos.

## Reproduzir
Descompactar o ZIP v0.23 incluso e seus ancestrais v0.22, v0.21 e v0.20 em pastas separadas. Executar:

`python controle_verbal_v24.py --base <v21>/ECP_C01_C13_v21_proposta.tsv --diario <v22>/Diario_de_Bordo_2026_PSG1_Plano_Mestre_v108.md --masks <v20>/Triagem_776.tsv --out <pasta>`

A v0.23 preserva os ancestrais e suas fontes. O SHA256 da base e do Diário está em Resumo_v24.json. `sha256sum -c SHA256SUMS.txt` verifica os arquivos desta versão. A classificação permanece proposta para adjudicação humana. Próxima etapa: normalização das fronteiras com mapa de correspondência de IDs e recálculo da rede, preservando variantes e candidatos do C10/E14, Sopia e Consult.
