# Tente fazer seu guia!

Kit de construção de um detonado comportamental, no método BGRE dos Detonados CRIACOM (UEL). Versão 1.0, dezembro de 2026.

Este roteiro serve para montar o detonado de qualquer jogo, do jeito que fazemos no CRIACOM. Use o assistente de IA que preferir, mas confira tudo: a IA organiza e compara; quem afirma um fato sobre o jogo é a fonte citada ou a sua própria campanha. Os prompts abaixo são modelos. Troque o que está entre colchetes e cole sempre o material de base junto com o pedido.

Os exemplos usam um action RPG fictício, a "Lenda do Machado", para não confundir modelo com dado de jogo real.

## Passo 0 · Ficha do projeto

Antes de abrir qualquer guia, defina o que você vai detonar. Escopo indefinido é a causa mais comum de detonado que não termina.

```text
jogo:            Lenda do Machado (exemplo fictício)
plataforma:      Master System
edição:          cartucho, versão brasileira, revisão 1
idioma do jogo:  inglês
modo:            campanha principal, um jogador
escopo:          do início aos créditos + itens opcionais
fora do escopo:  speedrun, glitches
conquistas:      [nenhuma | set do RetroAchievements: nome e versão]
horas previstas: [estimativa]
```

**Medidas**
- 1 jogo, 1 edição, 1 plataforma por detonado. Versões diferentes (remake, relançamento, patch) são jogos diferentes até prova em contrário.
- Anote a versão exata: região, revisão do cartucho, número do patch ou da build.

## Passo 1 · Catálogo de fontes

Reúna a documentação da comunidade: FAQs, guias, mapas, manuais, wikis e vídeos de referência.

**Medidas**
- No mínimo 3 fontes independentes; o ideal é de 4 a 6.
- Pelo menos 1 fonte de mapas e 1 fonte que cubra o jogo inteiro.
- Uma fonte que copia outra não conta como independente. Anote quando isso acontecer.

**Modelo de referência (uma por fonte)**

```text
[F1]
autor/pseudônimo:  [como aparece na fonte]
título:            [título do guia]
site e URL:        [endereço]
seção usada:       [capítulo ou seção]
versão do guia:    [se houver]
versão do jogo:    [edição/plataforma que o guia cobre]
consultado em:     [data]
licença/permissão: [o que o autor permite]
```

**Prompt 1 · organizar as fontes**

```text
Vou colar abaixo os cabeçalhos e alguns trechos de [N] guias sobre [jogo], [plataforma], [edição].
Para cada fonte, preencha o modelo de referência: autor/pseudônimo, título, URL, seção, versão do guia,
versão do jogo coberta e data de consulta.
Regras:
- Use apenas o que está no material colado. Se um campo não aparecer, escreva "não informado".
- Não invente URLs, autores ou datas.
- Aponte fontes que parecem copiar outra fonte.
- Aponte fontes que cobrem outra versão do jogo.
[cole aqui o material]
```

## Passo 2 · Esqueleto da rota

Reconstrua a progressão: o que vem antes do quê, o que é obrigatório, o que é opcional e o que libera o quê.

**Medidas**
- Capítulos de 30 a 90 minutos de jogo, cada um terminando num marco claro (chefe, item-chave, área nova).
- De 6 a 15 passos por capítulo.
- IDs estáveis desde o início: `C01`, `C01-P03`. Nunca renumere; se precisar inserir, use `C01-P03a`.

**Prompt 2 · esqueleto da progressão**

```text
Com base apenas nas fontes [F1] a [F4] coladas abaixo, monte o esqueleto da progressão de [jogo].
Saída em tabela com as colunas:
id | capítulo | área | objetivo | pré-requisitos | libera | obrigatório? | fontes | notas
Regras:
- Cada linha cita a(s) fonte(s) [F#] que sustentam a informação.
- Quando as fontes discordarem, não escolha: escreva "DIVERGÊNCIA" e descreva o que cada uma diz.
- Se faltar informação para um trecho, escreva "LACUNA".
- Não acrescente nada que não esteja nas fontes.
[cole aqui as fontes]
```

## Passo 3 · Codificação comportamental (A–R–C)

Para cada passo, descreva a contingência programada pelo jogo. Aqui é onde o detonado vira instrumento de pesquisa.

**Codebook mínimo**

| Campo | O que registrar | Exemplo |
|---|---|---|
| `antecedente` | o que o jogo apresenta | barreira de madeira na trilha; machado no inventário |
| `resposta` | classe de ações do jogador | golpear a barreira com o machado |
| `consequencia_programada` | o que o jogo faz em seguida | a barreira some; o caminho abre |
| `escala` | molecular, intermediária ou molar | intermediária |
| `dependencias` | o que precisa ter acontecido antes | ter obtido o machado (C02-P02) |
| `hipotese_funcional` | interpretação, separada do fato | hipótese: reforço por acesso a área nova |
| `fontes` | de onde vem cada fato | [F2], [F3] |
| `estado` | documental, verificada em campanha ou contestada | documental |

**Prompt 3 · codificar as contingências**

```text
Para cada passo da tabela abaixo, descreva a contingência programada nos campos:
antecedente, resposta, consequencia_programada, escala, dependencias, hipotese_funcional, fontes, estado.
Regras:
- "consequencia_programada" é o que o jogo faz. Não chame isso de reforço ou punição.
- Escreva qualquer leitura funcional só em "hipotese_funcional", começando por "hipótese:".
- "escala": molecular (segundos: golpe, esquiva), intermediária (minutos: um combate, uma sala)
  ou molar (horas: obter um item e voltar a uma área).
- "estado" começa sempre como "documental".
- Mantenha os IDs da tabela.
[cole aqui a tabela do passo 2]
```

## Passo 4 · Construir o site

Transforme o corpus num site navegável: em cada passo, o guia aparece primeiro e o laboratório (A–R–C, fontes, hipóteses) fica num botão recolhível.

**Estrutura de pastas**

```text
meu-jogo/
  index.html
  assets/css/estilo.css
  assets/js/app.js
  assets/data/guia.json          o corpus, separado do layout
  assets/img/capa.webp           capa do volume
  assets/img/prints/c01-p03.webp uma captura por passo, nomeada pelo ID
  FONTES.md                      catálogo completo de fontes
  CHANGELOG.md                   o que mudou em cada versão
```

**Medidas de imagem**

| Item | Medida | Formato | Peso máximo |
|---|---|---|---|
| Capa | 900 × 1200 px (3:4) | WebP ou JPG, qualidade 80 a 85 | 400 KB |
| Captura de jogo 2D antigo | resolução nativa ampliada 3× ou 4×, sem suavização (vizinho mais próximo). Master System: 256 × 192 → 768 × 576 ou 1024 × 768 | PNG ou WebP sem perdas | 300 KB |
| Captura de jogo 3D ou HD | 1280 × 720 (16:9) | WebP, qualidade 80 | 150 KB |
| Mapa | largura de 1600 a 2400 px | PNG ou WebP | 800 KB |

**Medidas de texto**
- Guia de cada passo: de 40 a 120 palavras. Laboratório: de 60 a 200 palavras.
- Corpo do texto com no mínimo 16 px; o site precisa funcionar numa tela de 360 px.

**Exemplo de um passo em `guia.json`**

```json
{
  "id": "C02-P05",
  "capitulo": "C02",
  "titulo": {"pt": "A barreira da floresta", "en": "The forest barrier"},
  "guia": {"pt": "Use o machado na barreira de madeira ao norte do vilarejo.", "en": "Use the axe on the wooden barrier north of the village."},
  "arc": {
    "antecedente": "barreira de madeira; machado no inventário",
    "resposta": "golpear a barreira com o machado",
    "consequencia_programada": "a barreira some e a trilha norte abre",
    "escala": "intermediaria",
    "dependencias": ["C02-P02"],
    "hipotese_funcional": "hipótese: reforço por acesso a área nova",
    "estado": "documental"
  },
  "fontes": ["F2", "F3"],
  "print": "assets/img/prints/c02-p05.webp"
}
```

**Prompt 4 · gerar o site**

```text
Crie um site estático (HTML, CSS e JavaScript, sem bibliotecas externas nem CDN) que leia assets/data/guia.json
e mostre:
- capítulos em abas; em cada capítulo, a lista de passos;
- em cada passo: título, captura, texto do guia e um botão recolhível "Laboratório" com antecedente, resposta,
  consequência programada, hipótese funcional e fontes;
- uma página de fontes gerada a partir de FONTES.md;
- português e inglês, com a escolha de idioma na URL (?lang=en);
- legível em telas de 360 px a 1440 px, com foco visível e navegação por teclado.
Restrições: nada de cookies, localStorage, contas, formulários de envio, analytics ou chamadas de rede.
```

**Antes de jogar:** congele a versão de referência do guia (por exemplo, `v1.0` no GitHub). É ela que diz o que o jogador tinha disponível durante a campanha.

## Passo 5 · Jogar

Jogue de verdade. Você não precisa seguir a rota do guia: a trajetória que você fizer é o dado.

**Ficha de sessão (uma por sessão)**

```text
sessao:            S03
data:              [aaaa-mm-dd]
inicio/fim:        [hh:mm] / [hh:mm]
versao do jogo:    [edição/plataforma]
versao do guia:    v1.0
familiaridade:     [nunca jogou | já jogou | já terminou]
objetivo:          [o que pretende fazer nesta sessão]
gravacao:          [sim: arquivo e trecho | não]
```

## Passo 6 · Registrar episódios

Um episódio é uma situação do jogo com o que você fez e o que aconteceu. Registre durante a sessão ou logo depois, e marque qual dos dois.

**Medidas que valem a pena**
- **Frequência:** número de tentativas até resolver (por exemplo, 4 golpes sem o machado).
- **Latência:** tempo entre o primeiro contato com a situação e a solução (mm:ss).
- **Duração:** tempo gasto numa área ou num combate.
- **Marca de tempo:** posição no vídeo (hh:mm:ss), se houver gravação.
- **Assistência:** nenhuma, mapa, pista, solução ou IA adaptativa, na ordem em que você usou.

**Estados de observação (não misture)**

| Código | Quando usar |
|---|---|
| `observed` | aconteceu e você viu |
| `did_not_occur` | a situação foi testada e a resposta não aconteceu |
| `not_tested` | você não chegou a enfrentar ou tentar |
| `unknown` | algo aconteceu, mas não dá para dizer o quê |
| `not_recorded` | pode ter acontecido, mas não foi anotado |

**Prompt 5 · transformar o relato em episódios**

```text
Vou descrever o que aconteceu na sessão [S03] de [jogo]. Organize em episódios, um por linha, com os campos:
episodio | passo_do_guia (ID ou "fora do guia") | antecedente | resposta | resultado | tentativas | latencia
| assistencia (em ordem) | observation_status | marca_de_tempo | registro (durante | retrospectivo)
Regras:
- Não preencha nenhum campo que eu não informei: escreva "not_recorded".
- Não deduza resultados. Se eu não disse o que aconteceu, o resultado fica "unknown".
- Não confunda "não testei" (not_tested) com "não aconteceu" (did_not_occur).
- Ao final, liste o que ficou ambíguo para eu confirmar.
Mostre a tabela para eu conferir antes de qualquer outra coisa.
[relato da sessão]
```

## Passo 7 · Auditar

Compare a campanha com o guia. A concordância é evidência; a divergência é informação valiosa, nunca erro a esconder.

**Prompt 6 · auditoria**

```text
Compare os episódios abaixo com os passos previstos no guia (versão [v1.0]), usando os IDs.
Liste em três blocos:
1. Concordâncias: passo, o que o guia previa, episódio que confirma.
2. Divergências: passo, o que o guia previa, o que aconteceu, possíveis explicações (versão, ordem, assistência).
3. Não testados: passos que a campanha não cobriu.
Regras:
- Não altere o guia. Proponha correções com justificativa e evidência (episódio, marca de tempo, fonte).
- Uma repetição de informação documental não conta como observação independente.
- Uma única tentativa não demonstra função comportamental.
[cole aqui os episódios e os passos do guia]
```

**Modelo de entrada no CHANGELOG**

```text
v1.1 · [data]
C02-P05  corrigido  a barreira também abre com a magia de fogo
         evidência: S03-E12 (00:41:10); [F4], seção 3
         estado: documental → verificada em campanha
```

## Passo 8 · Compartilhar

Publique o guia no GitHub Pages, com fontes e changelog. Guarde seus registros com você: o acervo colaborativo BGRE ainda não recebe dados.

**Antes de publicar**
- Crédito a cada autor de FAQ, guia e mapa, no passo em que a informação aparece e em `FONTES.md`.
- Nenhum texto, mapa ou imagem de terceiros copiado por inteiro sem permissão.
- Nenhum dado pessoal nos arquivos públicos: nada de nomes, e-mails ou perfis de jogadores.
- A IA aparece no histórico de produção (modelo, data, procedimento), nunca no lugar do autor da FAQ.

## Checklist final

- [ ] Ficha do projeto com versão exata do jogo
- [ ] Pelo menos 3 fontes independentes catalogadas, com crédito
- [ ] Rota com IDs estáveis; divergências e lacunas marcadas
- [ ] A–R–C em todos os passos; hipóteses separadas dos fatos
- [ ] Site legível em 360 px, sem coleta de dados
- [ ] Versão de referência do guia congelada antes de jogar
- [ ] Sessões e episódios registrados com estado de observação
- [ ] Auditoria feita; correções no CHANGELOG
- [ ] Fontes e créditos conferidos antes de publicar

---

Detonados CRIACOM · CRIAtividade & COMportamento · Universidade Estadual de Londrina. Site do CRIACOM: https://criacom.github.io/lab/ · Instagram @criacom.uel. Base teórica: de Oliveira, Mazza & Neves Filho (2026), *Perspectives on Behavior Science*, https://doi.org/10.1007/s40614-026-00528-x
