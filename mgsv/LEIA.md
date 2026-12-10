# Detonados CRIACOM · Vol. 07 · MGSV

Ensaio científico interativo *A engenharia comportamental da violência*, BGRE-07 1.1.
Página estática, sem backend, sem rastreamento e sem armazenamento de interação.

## Preview local

Os laboratórios leem `data/*.json`, por isso a página precisa de um servidor HTTP
(abrir o arquivo direto no navegador mostra só as tabelas estáticas):

    cd <raiz do repositório>
    python3 -m http.server 8000
    # abrir http://localhost:8000/mgsv/

## Molduras de arte oficial

A página já tem seis molduras. Cada uma mostra uma ilustração original em SVG até
receber a arte oficial. Para ativar uma:

1. Coloque a imagem em `img/oficial/` (de preferência `.webp`, até ~300 KB).
2. Acrescente a entrada em `img/oficial/arte.json`, dentro de `"slots"`:

```json
"slots": {
  "capa":                 {"arquivo": "capa.webp",         "alt": "Capa de MGSV: The Phantom Pain"},
  "fundo":                {"arquivo": "key-art.webp",      "alt": "Arte-chave de divulgação"},
  "interludio-base":      {"arquivo": "mother-base.webp",  "alt": "Arte oficial da Mother Base"},
  "interludio-diamond":   {"arquivo": "diamond-dogs.webp", "alt": "Arte oficial dos Diamond Dogs"},
  "interludio-horizonte": {"arquivo": "horizonte.webp",    "alt": "Arte oficial de divulgação"},
  "snake":                {"arquivo": "snake.webp",        "alt": "Arte oficial de Snake", "credito": "© Konami"}
}
```

| Moldura | Onde aparece | Formato sugerido |
|---|---|---|
| `capa` | caixa do topo (frente) | retrato 3:4 |
| `fundo` | fundo do topo | paisagem larga, escura embaixo |
| `interludio-base` | faixa após o Ato II | paisagem 16:6 |
| `interludio-diamond` | faixa após o Ato IV | paisagem 16:6 |
| `interludio-horizonte` | faixa antes do Fecho | paisagem 16:6 |
| `snake` | dentro do Ato V (oculta até ter arquivo) | paisagem ou quadrada |

O crédito padrão (`credito_padrao`) aparece no canto da imagem; `credito` substitui por moldura.
Evite artes que revelem a história (o volume é sem spoilers).

## Estrutura

- `index.html`: ensaio pré-renderizado (legível sem JavaScript).
- `assets/modelos.js`: funções puras (modelos de referência BGRE-07 + extensões do site).
- `assets/site.js`, `assets/site.css`, `assets/fonts/`, `assets/img/` (retratos do codec).
- `data/`: dez JSON públicos selecionados por lista positiva. `campaign.json` vazio de propósito.

O corpus reservado não faz parte deste diretório e não deve ser versionado no repositório público.

## Testes (10 dez 2026)

- 56 testes de unidade (34 de referência + 22 do site: ET-02–07, AT-10–12, FT-08–10, NT-01–08).
- 58 verificações de interface em navegador (Chromium): presets, limites, zero, ND, entradas inválidas.
- 360 px sem rolagem horizontal; desktop; teclado; JS desligado; movimento reduzido; tema papel.
- Varredura de spoilers, links, armazenamento e telemetria no diretório inteiro.
