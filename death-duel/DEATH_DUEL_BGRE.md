# Death Duel — BGRE v2.0
CRIACOM | Mega Drive | 1992 | RA 2202

[Atlas dinâmico — rede, gráficos e simulações](laboratorio/dinamico.html) · [Notas analíticas](laboratorio/ATLAS_DINAMICO.md)

[Atlas de repertórios, galeria e auditoria interativa v2.0](laboratorio/fechamento.html) · [Relatório de fechamento](laboratorio/FECHAMENTO_V2.md)

## Metodologia v0.61

[Aplicação ao Death Duel, exemplos, plano de revisão e critérios de réplica](metodologia/METODOLOGIA_DEATH_DUEL.md). O catálogo legado DD-E* descreve relações programadas, não episódios observados; a campanha e os paradados estão separados no banco canônico.

## Status e método
**Estado vigente v2.0:** campanha completa; 18 desbloqueios documentados (um parcialmente encoberto, corroborado por DD-V043), mapa e análise em [Laboratório](laboratorio/LABORATORIO_DEATH_DUEL.md). As seções de auditoria anteriores são registros históricos, não status atual.
Reconstrução documental integral e auditoria visual parcial do primeiro ciclo e acesso à loja após D01 e a qualificação, antes de D02, cujo início está documentado. Descrições programadas e hipóteses funcionais não equivalem a funções demonstradas. Não há observação contínua ou leitura de código; os desbloqueios foram documentados posteriormente em DD-V046 e DD-V043, sem validação da lógica interna.

## Auditoria 01 — sequência
Título (duas imagens) → Lore/demo se não pressionar botão → Options após START → Ficha Shanox → Prepare to Duel → Duelo Shanox → Resultado de vitória → Qualificação → Resultado da qualificação (relatado, sem captura específica) → Loja → confirmação de saída → tela de reparos → abertura e arena D02. Ficha Forsal documentada; ordem relativa à loja não especificada.
A loja/reparos ocorre após o primeiro duelo e seu bônus, antes do segundo duelo, conforme correção do jogador. O resultado da qualificação é relatado, não possui captura própria. A narrativa automática é relatada como contingente à ausência de botão; tempo de espera desconhecido.

### Evidências da abertura e primeiro ciclo

#### DD-V001 — DD-S01
![Título: Hit any Button to Start; créditos de 1992.](images/menu/titulo-01.webp)
Título: Hit any Button to Start; créditos de 1992.

#### DD-V002 — DD-S01
![Segunda imagem de título, com o piloto no robô.](images/menu/titulo-02.webp)
Segunda imagem de título, com o piloto no robô.

#### DD-V003 — DD-S01
![Narrativa automática; disputas intergalácticas decididas em duelos.](images/menu/lore-demo.webp)
Narrativa automática; disputas intergalácticas decididas em duelos.

#### DD-V004 — DD-S02
![Options: Qualifying Music On, Tries Left 3, Sound Test 0.](images/menu/options.webp)
Options: Qualifying Music On, Tries Left 3, Sound Test 0.

#### DD-V005 — DD-D01
![Shanox Moisail: idade 529; The Krag; Strength 83; Agility 81; Victories 12.](images/duelos/dd-d01-ficha.webp)
Shanox Moisail: idade 529; The Krag; Strength 83; Agility 81; Victories 12.

#### DD-V006 — DD-D01
![Prepare to Duel: transição para a arena.](images/duelos/dd-d01-prepare.webp)
Prepare to Duel: transição para a arena.

#### DD-V007 — DD-D01
![Arena: relógio 71; contadores 12/40/40; slot central destacado; barras e dano visual.](images/duelos/dd-d01-combate.webp)
Arena: relógio 71; contadores 12/40/40; slot central destacado; barras e dano visual.

#### DD-V008 — DD-D01
![Vitória; 27 secs × 100 = 0; Hit bonus = 0; Total Pheelae 263000; contabilização final não confirmada.](images/duelos/dd-d01-resultado.webp)
Vitória; 27 secs × 100 = 0; Hit bonus = 0; Total Pheelae 263000; contabilização final não confirmada.

#### DD-V009 — DD-S06
![Bonus Pheelae 0; relógio 57; Qualify 1250; dois tipos de alvo visíveis.](images/qualificacoes/dd-q01-galeria.webp)
Bonus Pheelae 0; relógio 57; Qualify 1250; dois tipos de alvo visíveis.

#### DD-V010 — DD-D02
![Forsal Jeraba: idade 655; The Lairdin; Strength 48; Agility 61; Victories 26.](images/duelos/dd-d02-ficha.webp)
Forsal Jeraba: idade 655; The Lairdin; Strength 48; Agility 61; Victories 26.

#### DD-V011 — DD-D02
![Retrato isolado de Forsal; derivação exata não informada.](images/duelos/dd-d02-retrato.webp)
Retrato isolado de Forsal; derivação exata não informada.

### Dados registrados
Configuração: música On; 3 tries; Sound Test 0. Vitória de Shanox; 27 s exibidos, multiplicador 100, total exibido 263.000 Pheelae; contadores 12/40/40. Qualificação: meta 1.250, relógio 57, bônus 0 no instante da captura. Os zeros do resultado podem ser transitórios; não computar recompensa final ou inferir disparos.
Pendências: ROM/core/modo RA; desbloqueios RA; resultado numérico final dos bônus; resultado numérico da qualificação; posição da loja/reparos nos demais intervalos; duração real e número de disparos; integridade de membros; interpretação das barras e persistência da munição.

## Auditoria 02 — loja após D01 e a qualificação, antes de D02 (DD-OBS-002)

#### DD-V012 — DD-S07 / DD-S08
![Loja após D01 e a qualificação, antes de D02 (posição relatada): Repairs Cost 7101; Start 273325; Spent 0; Left 273325; Machine Gun 1000 em duas posições visíveis; Cheap Shots Energy Ring; placa No Credit; macaco no balcão.](images/armamentos/dd-shop-entre-d01-d02.webp)

O jogador relata acesso à loja após D01 e a qualificação, antes de D02 (Forsal Jeraba). A imagem confirma a tela, não a ordem exata das transições intermediárias, nem a ausência de loja anterior. Neste primeiro registro, compra e reparo não foram observados; ver atualização na Auditoria 03.

| Indicador | Valor exibido |
| --- | --- |
| Pheelae Start | 273325 |
| Spent | 0 |
| Left | 273325 |
| Repairs Cost | 7101 |
| Machine Gun (duas posições visíveis) | 1000 |
| Cheap Shots | Energy Ring |
| Placa | No Credit |

A loja reúne reparo, oferta, preços, saldo inicial, gasto acumulado e saldo restante. Estes são estímulos antecedentes candidatos ao controle discriminativo da escolha; as funções dependem do desempenho observado. A compra pode constituir uma resposta precorrente em relação ao duelo seguinte, caso se demonstre que produz condições que aumentam a eficácia de respostas subsequentes. Não inferir desconto efetivo, pagamento, restauração ou aquisição de munição da captura. Os 10325 Pheelae de diferença entre o total exibido em DD-V008 e o saldo da loja não podem ser atribuídos a uma recompensa específica.

**Nota editorial — jogo com lojinha:** máxima atribuída pelo jogador a Pedro Cogu (Cogumelando), “Jogo com lojinha é jogo bom” (formulação não verificada como citação literal). Complemento do jogador: “Se tem macaco é melhor ainda, jogo com macaco é sucesso”. A presença visual do macaco está documentada em DD-V012; a nota não demonstra função reforçadora nem preferência mensurada.

## Atlas funcional: telas
| ID | Tela | Descrição |
| --- | --- | --- |
| DD-S01 | Título / introdução | Apresenta narrativa e início. |
| DD-S02 | Menu | Tries Left, música da qualificação, Sound Test. |
| DD-S03 | Apresentação do adversário | Identidade e atributos narrativos; valor preditivo não demonstrado. |
| DD-S04 | Arena | Mira, três slots, munição, barras, tempo e estados do inimigo. |
| DD-S05 | Resultado | Créditos por desempenho; decomposição numérica a auditar. |
| DD-S06 | Qualificação | Galeria com alvos positivos e negativos. |
| DD-S07 | Loja | Loja observada em DD-V012; acesso após D01 e a qualificação, antes de D02, relatado. Preço Machine Gun 1000, saldo e oferta Energy Ring visíveis; compra descrita posteriormente; regras de crédito pendentes. |
| DD-S08 | Reparos | Tela própria DD-V013: custo 7100, Part Costs 1350; execução e efeito não documentados. |
| DD-S09 | Fracasso / tentativa | Transições e persistência de estado a verificar. |
| DD-S10 | Final / game over | Dois desfechos; condições finais distintas. |
| DD-S11 | Prepare to Duel | Transição pré-combate observada em DD-V006. |
| DD-S12 | Resultado da qualificação | Relatado pelo jogador; captura específica pendente. |

## Nove duelos

### DD-D01 — Shanox Moisail
ficha visual confirmada; vitória observada; mecânica específica e RA pendentes
Ficha visual: age: 529, race: The Krag, strength: 83, agility: 81, victories: 12.
**Mecânica:** Regeneração de membros; voo; cabeça não regenerável.  
**Rota candidata:** Concentrar disparos na cabeça e na base do pescoço; preservar membros para RA.  
**Alternativa:** Alternativa original: incapacitar membros antes do término; TAS documenta vitória direta sem isso.  
**Equipamento:** Missile / Machine Gun / Skimmer (2 estoques cada; ordem a conferir).  
**Plano RA:** Cabeça e pescoço; não remover pernas, braços ou asas.  
**Auditar:** Verificar momento do unlock e integridade de cada parte.  
**Desafio:** Preservar pernas, braços e asas (não destruí-los completamente).  
Episódios: DD-E03, DD-E05, DD-E09, DD-E18, DD-E29. Fontes: F03, F04, F07, F01.

### DD-D02 — Forsal Jeraba
ficha visual confirmada; loja anterior ao combate relatada; abertura e arena documentadas; resultado e RA pendentes
Ficha visual: age: 655, race: The Lairdin, strength: 48, agility: 61, victories: 26.
**Mecânica:** Cauda alterna entre fechada e aberta; partes protegem a região final.  
**Rota candidata:** Reduzir mobilidade e capacidade ofensiva; aguardar exposição da cauda; atingir cabeça.  
**Alternativa:** Homin’ Rocket foi usado no TAS, mas não faz parte do conjunto exigido pelo RA.  
**Equipamento:** Missile / Energy Ring / Machine Gun  
**Plano RA:** Equipar o trio, registrar uso de cada arma e eventual troca de slot.  
**Auditar:** Testar cauda fechada versus aberta e condição de acesso à cabeça.  
**Desafio:** Missile + Energy Ring + Machine Gun.  
Episódios: DD-E02, DD-E06, DD-E19, DD-E20, DD-E29. Fontes: F03, F04, F07, F01.

### DD-D03 — Krax Xarkton
documental; rota RA candidata
**Mecânica:** Carapaça fechada protege; segunda cabeça; deslocamento muda após perda das pernas.  
**Rota candidata:** Atacar durante exposição; após primeira cabeça, lidar com membros e segunda cabeça.  
**Alternativa:** TAS utiliza foguete teleguiado para abreviar a cadeia; não reproduz o desafio RA.  
**Equipamento:** Missile / Energy Ring / Skimmer  
**Plano RA:** Trio indicado; descrição RA termina em Skimm, interpretado como Skimmer.  
**Auditar:** Anotar invulnerabilidade, transição e uso da arma tática.  
**Desafio:** Missile + Energy Ring + Skimmer.  
Episódios: DD-E19, DD-E21, DD-E22, DD-E29. Fontes: F03, F04, F07, F01.

### DD-D04 — Darrius Morb
documental; rota RA candidata
**Mecânica:** Armas nos braços; perda dos membros produz forma secundária.  
**Rota candidata:** Priorizar desativação de armas; atingir pés/membros; na nova forma, voltar a mirar na unidade exposta.  
**Alternativa:** Missiles e Skimmer constituem alternativa de dano; Lob Grenade altera ataque sem causar dano segundo F02.  
**Equipamento:** Missile / Lob Grenade / Skimmer  
**Plano RA:** Conservar o trio exigido; registrar se supressão foi utilizada.  
**Auditar:** Identificar eventos que disparam transformação e término.  
**Desafio:** Missile + Lob Grenade + Skimmer.  
Episódios: DD-E06, DD-E21, DD-E22, DD-E29. Fontes: F03, F04, F07, F01.

### DD-D05 — Borb Eubistapcia
documental; rota RA candidata
**Mecânica:** Voo e regeneração inclusive da cabeça; alvo terminal reaparece.  
**Rota candidata:** Para RA, concentrar-se na cabeça/pescoço, evitando destruir membros; ajustar disparos à regeneração.  
**Alternativa:** A estratégia comum de remover asas e pernas conflita com RA; rota preservadora precisa de validação.  
**Equipamento:** Missile / Skimmer / arma tática a testar  
**Plano RA:** Não destruir completamente pernas, braços ou asas.  
**Auditar:** Registrar cada regeneração, tentativas e distinção entre dano parcial e remoção.  
**Desafio:** Preservar pernas, braços e asas (não destruí-los completamente).  
Episódios: DD-E18, DD-E21, DD-E29. Fontes: F03, F04, F07, F01.

### DD-D06 — Karl Borgas
documental; rota RA candidata
**Mecânica:** Recuperação de armamento; cockpit; possibilidade de ejeção.  
**Rota candidata:** Desativar capacidade de ataque, expor cockpit; se houver piloto fora do veículo, confirmar término real.  
**Alternativa:** TAS registra vitória sem fase a pé aparente.  
**Equipamento:** Missile / Lob Grenade / Machine Gun  
**Plano RA:** RA refere-se ao mech; desbloqueio pode preceder o fim da luta.  
**Auditar:** Anotar evento de ejeção, unlock e mudança de tela separadamente.  
**Desafio:** Missile + Lob Grenade + Machine Gun.  
Episódios: DD-E06, DD-E23, DD-E29. Fontes: F03, F04, F07, F01.

### DD-D07 — Kuros Tizrak
documental; rota RA candidata
**Mecânica:** Ataque sensível ao deslocamento do jogador; duas cabeças.  
**Rota candidata:** Alternar ao modo estacionário; atingir alvos expostos e a segunda cabeça.  
**Alternativa:** Comparar deslocamento e mera movimentação da mira; não pressupor generalização da esquiva.  
**Equipamento:** Missile / SloMo Cloud / Skimmer  
**Plano RA:** Trio indicado; verificar se SloMo funciona nesse adversário.  
**Auditar:** Anotar movimento do robô, movimento da mira, ataques e uso da nuvem.  
**Desafio:** Missile + SloMo Cloud + Skimmer.  
Episódios: DD-E08, DD-E21, DD-E29. Fontes: F03, F04, F07, F01.

### DD-D08 — Yorgik Somtix
documental; rota RA candidata
**Mecânica:** Armas independentes; mobilidade por esteiras; região inferior protegida.  
**Rota candidata:** Desativar armas, mirar peças vulneráveis próximas à cintura e depois cabeça.  
**Alternativa:** TAS usa foguetes teleguiados; o RA exige alternativa sem dispará-los.  
**Equipamento:** Missile / Skimmer / Skimmer (sugestão)  
**Plano RA:** Não utilizar Homin’ Rocket.  
**Auditar:** Distinguir dano no corpo, área blindada e esteira.  
**Desafio:** Não usar Homin’ Rocket.  
Episódios: DD-E04, DD-E05, DD-E29. Fontes: F03, F04, F07, F01.

### DD-D09 — Simas Julius
documental; rota RA candidata
**Mecânica:** Camuflagem, armas de ombro e falsa rendição; retaliação terminal.  
**Rota candidata:** Aguardar exposição, reduzir ameaça dos armamentos; atingir cockpit e concluir após falsa rendição.  
**Alternativa:** A rota TAS com foguetes teleguiados não atende ao desafio.  
**Equipamento:** Missile / Skimmer / Skimmer (sugestão)  
**Plano RA:** Não utilizar Homin’ Rocket; verificar ambos os unlocks e final real.  
**Auditar:** Não confundir bandeira branca, notificação RA e vitória; perda terminal relatada mesmo com tentativas restantes.  
**Desafio:** Não usar Homin’ Rocket.  
Episódios: DD-E16, DD-E24, DD-E29, DD-E30. Fontes: F03, F04, F07, F01.

## Armamentos
| ID | Arma | Custo | Munição | Trajetória | Efeito |
| --- | --- | --- | --- | --- | --- |
| DD-W01 | Machine Gun | 1000 | 20 | retilínea | Dano direto |
| DD-W02 | Missile | 3000 | 6 | arco ascendente | Dano; trajetória não retilínea |
| DD-W03 | Laser Gun | 4000 | 24 | retilínea | Dano direto; resistência de certos alvos |
| DD-W04 | Skimmer | 4000 | 20 | retilínea | Dano direto |
| DD-W05 | Lob Grenade | 4000 | 3 | arco descendente | Supressão de ataque; inimigo vermelho, sem dano segundo F02. |
| DD-W06 | Grenade | 5000 | 6 | arco descendente | Dano em arco |
| DD-W07 | Energy Ring | 7000 | 2 | retilínea | Supressão de locomoção; inimigo azul; ataque ainda possível; imunidades. |
| DD-W08 | SloMo Cloud | 7000 | 2 | arco descendente | Redução de velocidade; inimigo verde; imunidades. |
| DD-W09 | Lob Mine | 10000 | 1 | solo | Dano em região baixa / contato |
| DD-W10 | Homin’ Rocket | 15000 | 1 | arco ascendente / teleguiada | Dano elevado com rastreamento; F02 relata ausência do bônus pelas partes destruídas por esta arma; pode não finalizar certos adversários. |

## Banco de contingências (documental; não funções demonstradas)
| ID | Nome | Nível | Antecedente | Resposta | Consequência | Fontes |
| --- | --- | --- | --- | --- | --- | --- |
| DD-E01 | Modo móvel | molecular | Mira móvel; alvo fora da região alcançável | Deslocar o robô | Altera posição relativa e exposição | F03 |
| DD-E02 | Modo estacionário | molecular | Modo móvel e alvo visível | Alternar com Start; orientar mira | Amplia alcance da mira, restringe locomoção | F03 |
| DD-E03 | Disparo eficaz | molecular | Alvo vulnerável e munição | Disparar com A/B/C conforme slot | Consome munição; pode alterar integridade do alvo | F02, F03 |
| DD-E04 | Disparo ineficaz | molecular | Alvo protegido / fora da trajetória | Disparar | Consumo de munição sem dano efetivo | F02, F03 |
| DD-E05 | Dano localizado | intermediário | Membro vulnerável | Atingir repetidamente | Pode remover parte, alterar ataque ou movimento e gerar crédito | F03, F04 |
| DD-E06 | Supressão | intermediário | Alvo suscetível; arma tática equipada | Acertar arma de supressão | Altera temporariamente ataque ou mobilidade; oportunidade para disparo posterior | F02 |
| DD-E07 | Evitar dano | intermediário | Ataque ou possibilidade de ataque | Mudar posição / usar modo apropriado | Pode reduzir exposição; efeito depende do oponente | F03, F04 |
| DD-E08 | Kuros | intermediário | Adversário sensível ao deslocamento | Manter robô parado e mirar | Ataque pode não ocorrer; alternativa ao deslocamento | F03, F04 |
| DD-E09 | Vitória | molar | Condição de término ainda não satisfeita | Completar sequência de dano requerida | Encerramento do duelo; avanço e créditos aplicáveis | F03, F04 |
| DD-E10 | Bônus de tempo | molar | Relógio e duelo ativo | Concluir antes do limite | Tempo restante contribui para crédito | F04 |
| DD-E11 | Qualificação positiva | molecular | Alvo pontuável na galeria | Acertar alvo | Aumenta pontuação / crédito conforme alvo | F03, F04 |
| DD-E12 | Qualificação negativa | molecular | Alvo penalizador na galeria | Acertar alvo penalizador | Reduz pontuação / crédito | F03 |
| DD-E13 | Qualificação | molar | Galeria com meta | Acumular pontuação requerida | Habilita avanço conforme regra; limite exato a verificar | F03, F04 |
| DD-E14 | Compra | intermediário | Loja; saldo e slots disponíveis | Selecionar arma / estoque | Reduz saldo; altera opções de resposta no duelo seguinte | F02, F03 |
| DD-E15 | Reparo | intermediário | Dano e saldo disponível | Selecionar reparo | Reduz saldo; restaura componentes conforme regra | F03, F04 |
| DD-E16 | Falsa rendição | intermediário | Simas sinaliza rendição sem término | Continuar ataque / interromper ataque | Finalização possível ou retaliação e fracasso, respectivamente | F04 |
| DD-E17 | Fracasso | molar | Limite de tempo, dano ou outro critério | Não satisfazer condição de avanço | Continue ou fim, conforme estado e regra | F01, F03, F04 |
| DD-E18 | Regeneração | intermediário | Parte removida e adversário regenerativo | Manter observação / voltar a mirar | Alvo reaparece; dano prévio não garante término | F03, F07 |
| DD-E19 | Proteção e exposição | molecular | Carapaça, parede ou região fechada | Aguardar ou reposicionar mira | Mudança na possibilidade de contato eficaz | F03, F07 |
| DD-E20 | Janela da cauda | intermediário | Forsal com cauda fechada | Aguardar abertura e disparar | Possibilidade de remover componente exposto | F03 |
| DD-E21 | Segunda forma | intermediário | Primeira cabeça ou conjunto de membros destruído | Redirecionar disparos | Novo estado/alvo, não necessariamente término | F03, F04 |
| DD-E22 | Arma inimiga removida | intermediário | Componente ofensivo exposto | Atingir componente | Redução ou mudança de ataques disponíveis ao adversário | F03, F07 |
| DD-E23 | Ejeção | intermediário | Cockpit de Karl comprometido | Mirar piloto se ejetado | Possibilidade de concluir luta após transição | F03, F04 |
| DD-E24 | Camuflagem | molecular | Simas invisível | Aguardar exposição ou deslocar | Alvo pode reaparecer em outra posição | F03 |
| DD-E25 | Recuperação de vida | intermediário | Vida reduzida; robô parado | Permanecer sem deslocar | Recuperação de barra relatada; não repara componentes | F03 |
| DD-E26 | Desconto | intermediário | Cheap Shots indica arma em oferta | Selecionar estoque em oferta | Preço nominal reduzido à metade segundo guia | F06 |
| DD-E27 | Limite de estoque | molecular | Slot com três estoques | Tentar aumentar compra | Compra adicional limitada; escolher outro slot | F02, F06 |
| DD-E28 | Parede destrutível | intermediário | Parede obstrui linha de ataque | Disparar contra parede | Abertura localizada pode habilitar disparo posterior | F04 |
| DD-E29 | Desafio externo | molar | Meta RA e configuração de combate | Cumprir condição pública e vencer | Possível notificação/pontos RA, distintos de vitória no motor | F01 |
| DD-E30 | Retaliação final | molar | Sinal de rendição de Simas | Interromper disparos sem confirmar vitória | Possível ataque terminal e game over | F04, F08 |
| DD-E31 | Configuração de tentativas | molar | Menu inicial | Selecionar 2–5 tries | Altera oportunidades posteriores de repetição | F06 |
| DD-E32 | Repetição | molar | Fracasso com tentativa restante | Reiniciar tentativa conforme menu | Nova exposição ao mesmo desafio; estado de recursos a verificar | F06, F01 |
| DD-E33 | Qualificação insuficiente | molar | Relógio/meta na galeria | Encerrar sem atingir meta | Transição e custo de tentativa a verificar | F03, F04 |
| DD-E34 | Final real | molar | Nono duelo encerrado | Completar condição terminal | Cena final; progressão concluída | F08, F04 |
| DD-E35 | Feedback narrativo de fracasso | molar | Tentativas esgotadas ou retaliação final | Encerrar sequência de jogo | Tela de derrota com mensagem depreciativa; função sobre jogar não medida | F08 |
| DD-E36 | Compra precorrente | intermediário | Próximo duelo e saldo | Configurar três slots | Altera repertório de respostas fisicamente disponível no próximo duelo | F02, F06 |
| DD-E37 | Foguete e bônus | intermediário | Alvo rastreável; foguete equipado | Disparar Homin’ Rocket | Dano amplo; possível perda de bônus por partes segundo F02 | F02, F04 |
| DD-E38 | Disparo de slot vazio | molecular | Estoque esgotado | Acionar botão correspondente | Sem projétil disponível; feedback exato a auditar | F02, F03 |

## Relações candidatas
| Origem | Destino | Relação |
| --- | --- | --- |
| DD-E02 | DD-E03 | habilita mira ampliada |
| DD-E03 | DD-E05 | dano acumulado |
| DD-E05 | DD-E09 | altera condições de vitória |
| DD-E06 | DD-E03 | facilitação temporária candidata |
| DD-E09 | DD-E14 | créditos para compras |
| DD-E10 | DD-E14 | bônus para compras |
| DD-E11 | DD-E13 | acúmulo |
| DD-E12 | DD-E13 | perda de pontuação |
| DD-E13 | DD-E14 | transição / recursos |
| DD-E14 | DD-E03 | munição e arma disponíveis |
| DD-E15 | DD-E07 | condições de sobrevivência |
| DD-E16 | DD-E09 | terminação alternativa |
| DD-E18 | DD-E03 | reexposição |
| DD-E19 | DD-E03 | janela de contato |
| DD-E20 | DD-E05 | exposição localizada |
| DD-E21 | DD-E03 | mudança de alvo |
| DD-E22 | DD-E07 | mudança no ataque |
| DD-E23 | DD-E09 | término após transição |
| DD-E24 | DD-E03 | reaparecimento |
| DD-E25 | DD-E07 | estado de vida |
| DD-E26 | DD-E14 | custo alterado |
| DD-E27 | DD-E36 | reconfiguração |
| DD-E28 | DD-E03 | remoção de barreira |
| DD-E29 | DD-E36 | meta externa orienta compra |
| DD-E30 | DD-E35 | fracasso terminal |
| DD-E31 | DD-E32 | tentativas disponíveis |
| DD-E32 | DD-E03 | nova tentativa |
| DD-E33 | DD-E17 | fracasso possível |
| DD-E09 | DD-E34 | término final |
| DD-E36 | DD-E03 | pré-condição de disparo |
| DD-E37 | DD-E10 | dano rápido / custo |
| DD-E38 | DD-E36 | reposição em episódio posterior |

## RetroAchievements — checklist não verificado
- [ ] [All Intergalactic Disputes Must Be Settled by Duel to the Death](https://retroachievements.org/achievement/653939) (653939; 5 pts; DD-D01) — Vencer Shanox Moisail
- [ ] [Kick His Asteroids!!](https://retroachievements.org/achievement/653940) (653940; 5 pts; DD-D01) — Preservar pernas, braços e asas (não destruí-los completamente).
- [ ] [Gun 'Em Down Under!](https://retroachievements.org/achievement/653941) (653941; 5 pts; DD-D02) — Vencer Forsal Jeraba
- [ ] [Turn Him into Maggot Fodder!](https://retroachievements.org/achievement/653942) (653942; 10 pts; DD-D02) — Missile + Energy Ring + Machine Gun.
- [ ] [No Feathers, I Want the Whole Chicken!](https://retroachievements.org/achievement/653943) (653943; 5 pts; DD-D03) — Vencer Krax Xarkton
- [ ] [If He Bleeds, You Can Kill Him!](https://retroachievements.org/achievement/653944) (653944; 10 pts; DD-D03) — Missile + Energy Ring + Skimmer.
- [ ] [Hit Him Below the Belt!](https://retroachievements.org/achievement/653945) (653945; 10 pts; DD-D04) — Vencer Darrius Morb
- [ ] [Rip 'Em Limb from Limb!](https://retroachievements.org/achievement/653946) (653946; 10 pts; DD-D04) — Missile + Lob Grenade + Skimmer.
- [ ] [Let Him Eat Laser Lead!](https://retroachievements.org/achievement/653947) (653947; 5 pts; DD-D05) — Vencer Borb Eubistapcia
- [ ] [I'll Prepare His Tombstone!!](https://retroachievements.org/achievement/653948) (653948; 10 pts; DD-D05) — Preservar pernas, braços e asas (não destruí-los completamente).
- [ ] [Nothing Could Be Fina, than to Rip Out His Spina!](https://retroachievements.org/achievement/653949) (653949; 10 pts; DD-D06) — Vencer Karl Borgas
- [ ] [Is That a Laser in Your Pocket, or Are You Just Glad to See Me?](https://retroachievements.org/achievement/653950) (653950; 10 pts; DD-D06) — Missile + Lob Grenade + Machine Gun.
- [ ] [Give Him a Hot Steel Injection!](https://retroachievements.org/achievement/653951) (653951; 10 pts; DD-D07) — Vencer Kuros Tizrak
- [ ] [Hit Him So Hard His Family Bleeds!](https://retroachievements.org/achievement/653952) (653952; 10 pts; DD-D07) — Missile + SloMo Cloud + Skimmer.
- [ ] [Waste This Wimp!](https://retroachievements.org/achievement/653953) (653953; 10 pts; DD-D08) — Vencer Yorgik Somtix
- [ ] [Put 'Em Six Feet Under!](https://retroachievements.org/achievement/653954) (653954; 10 pts; DD-D08) — Não usar Homin’ Rocket.
- [ ] [The Duels Have Ended](https://retroachievements.org/achievement/653955) (653955; 25 pts; DD-D09) — Vencer Simas Julius e concluir o jogo
- [ ] [There Will Be No More Pain for You, Today.](https://retroachievements.org/achievement/653956) (653956; 25 pts; DD-D09) — Não usar Homin’ Rocket.

## Hipóteses
| ID | Dimensão | Hipótese |
| --- | --- | --- |
| H1 | Economia intertemporal | O saldo produzido em um duelo altera o conjunto de escolhas no próximo; testar relação entre gasto, dano e desempenho. |
| H2 | Controle discriminativo | Mudanças de forma e de exposição podem selecionar respostas diferentes apesar de controles idênticos. |
| H3 | Ritmo | Alternância entre combate, galeria e loja modifica densidade e modalidade das consequências; medir durações e eventos. |
| H4 | Precorrência | Compra de munição e supressão do oponente podem aumentar a probabilidade de sucesso posterior; demonstrar empiricamente. |
| H5 | Camada RA | Restrições de armas e partes preservadas reorganizam a rota possível sem alterar necessariamente o motor do jogo. |
| H6 | Transferência e interferência | Comparar Shanox e Borb: manutenção da mira terminal versus estratégia anterior que deixa de funcionar quando a cabeça regenera. |
| H7 | Assimetria dos sinais de término | Comparar término real, bandeira branca e notificação RA. Medir latência até continuar ou cessar disparos. |
| H8 | Diversidade nominal e funcional | Dez armas não equivalem a dez estratégias eficazes. Registrar escolhas, dano e custo, comparando rotas originais e RA. |
| H9 | História de tentativas | Verificar se exposição repetida reduz tempo, erros e desperdício de munição, sem confundir auxílio externo com aprendizagem por contato. |
| H10 | Controle por instruções | Distinguir ação após leitura da rota, ação após pista do jogo e ação antes de qualquer instrução. |

## Medidas
| ID | Medida | Operacionalização |
| --- | --- | --- |
| M01 | Duração por episódio | s, tempo real e relógio do jogo em campos separados |
| M02 | Tentativas | contagem por duelo e qualificação, com motivos |
| M03 | Disparos por slot | munição inicial − final quando não há reposição; medir separadamente acertos |
| M04 | Eficiência de disparo | acertos/disparos, somente com contagem válida |
| M05 | Custo | Pheelae gasto e saldo por fase, reparos separados |
| M06 | Dano | barra inicial/final ou valores disponíveis; não converter pixels em HP sem calibração |
| M07 | Mudanças de estratégia | registrar antes/depois, ocasião e resultado |
| M08 | RA | ID, modo, horário, condição, unlock versus vitória |
| M09 | Assistência | nível de consulta, quando e qual informação foi consultada |
| M10 | Ritmo | duração por fase, densidade de eventos por minuto quando contados |

## Lacunas
| ID | Questão | Limite |
| --- | --- | --- |
| I01 | Qualificações | F03 generaliza após cada duelo; F04 informa sete, embora haja oito intervalos entre nove duelos. Não fixar contagem nem posição até campanha. |
| I02 | RA | Set público de 18/185 confirmado em 05/12/2026; comentários relatam unlock antecipado, sem confirmação técnica. |
| I03 | Armas RA | Descrição não determina ordem dos slots, necessidade de disparar todas, ou condições de reset. Equipar conjunto e registrar uso. |
| I04 | Manual | Links Sega Retro e Internet Archive foram localizados, mas PDFs não ficaram acessíveis; não alegar consulta ao manual. |
| I05 | Fontes | Algumas subseções de MASTERNO indisponíveis; dados de inimigos, menu e armas acessíveis; F03/F04 complementam. |
| I06 | ROM | TAS registra MD5 2bd0bcddda80b6dac8be82dc7e3a3d76; não igualar automaticamente ao hash RA. |
| I07 | Data | Ano 1992 seguro; mês diverge entre catálogos. |
| I08 | Medidas | Nenhum HP exato, duração observada, frequência ou eficácia empírica inventado. |
| I09 | Primeiro ciclo observado | Título, demo condicional, opções, ficha, preparação, duelo, vitória, qualificação, resultado relatado, loja/reparos antes do próximo combate e ficha de Forsal; ordem relativa ficha/loja não especificada. |

| I10 | Acesso à loja entre D01 e D02 | DD-OBS-002: relato corrigido confirma acesso após D01 e bônus, antes de D02; demais intervalos pendentes. Compra e saída relatadas; desconto, transações individuais e reparo efetivo pendentes. |

## Auditoria
| ID | Tema | Critério | Estado | Evidência |
| --- | --- | --- | --- | --- |
| A01 | Identidade | ROM, hash, core, modo RA, configuração de tries, controle e auxílio. | parcial | DD-V004: tries 3; ROM/core/RA pendentes. |
| A02 | Controles | A/B/C; ícone de cada mira; Start; alcance da mira e deslocamento. | parcial | F15: uma arma por botão configurada na loja; demais controles pendentes. |
| A03 | Estado inicial | Armas, posição dos slots, estoques, munição e relógio. | parcial | DD-V007/008: contadores 12/40/40 durante e após duelo; estado inicial não observado. |
| A04 | Fluxo | Registrar cada transição entre os nove duelos; número e posição das galerias. | parcial | DD-OBS-001/002: primeira qualificação observada; acesso à loja após D01 e a qualificação, antes de D02 relatado; demais transições pendentes. |
| A05 | Galeria | Meta, duração, pontuação por alvo, penalidade, saldo e resultado insuficiente. | parcial | DD-V009: Qualify 1250, relógio 57, bônus 0; resultado final pendente. |
| A06 | Economia | Crédito por parte e por tempo; saldo transferido; foguete e bônus. | parcial | DD-V008/012: total 263000 no resultado D01; saldo inicial 273325 na loja entre D01 e D02; diferença não atribuível a uma única recompensa. |
| A07 | Loja | Preço, oferta, estoque, saldo antes/depois, reposição e persistência de munição. | parcial | DD-V012: Start/Left 273325, Spent 0, Machine Gun 1000, Cheap Shots Energy Ring; compra descrita; diferença de saldo 9000; transação individual e desconto efetivo pendentes. |
| A08 | Reparo | Tela, custo por componente, efeito e recuperação da barra sem reparo. | parcial | DD-V012/013: 7101/7100, Part Costs 1350; pagamento e recuperação não documentados. |
| A09 | Fracasso | Tempo esgotado, vida zero, munição zero, tries, retorno à loja e estado restaurado. | pendente | — |
| A10 | RA | Capturar evento de desbloqueio e confirmação da vitória separados; condição de uso/equipamento. | pendente | — |
| A11 | Dano localizado | Registrar partes removidas, regeneração, invulnerabilidade e mudança de ataques. | pendente | — |
| A12 | Final | Bandeira branca, disparo posterior, unlock e tela final; verificar derrota terminal. | pendente | — |
| A13 | Ritmo | Medir duração real por fase, eventos e pausas; não inferir frequência sem contagem. | pendente | — |
| A14 | Qualidade do design | Relatos de dificuldade, desorientação, repetição ou previsibilidade com contexto. | parcial | DD-OBS-002: comentário editorial positivo sobre presença de loja e macaco; não equivale a medida de preferência ou efeito funcional. |
| A15 | Shanox Moisail | Verificar momento do unlock e integridade de cada parte. | parcial | DD-V005–008: ficha, arena e vitória confirmadas; RA e membros pendentes. |
| A16 | Forsal Jeraba | Testar cauda fechada versus aberta e condição de acesso à cabeça. | parcial | DD-V010/011 e DD-OBS-002: ficha e retrato; acesso à loja antes do combate; abertura e arena documentadas; resultado e RA pendentes. |
| A17 | Krax Xarkton | Anotar invulnerabilidade, transição e uso da arma tática. | pendente | — |
| A18 | Darrius Morb | Identificar eventos que disparam transformação e término. | pendente | — |
| A19 | Borb Eubistapcia | Registrar cada regeneração, tentativas e distinção entre dano parcial e remoção. | pendente | — |
| A20 | Karl Borgas | Anotar evento de ejeção, unlock e mudança de tela separadamente. | pendente | — |
| A21 | Kuros Tizrak | Anotar movimento do robô, movimento da mira, ataques e uso da nuvem. | pendente | — |
| A22 | Yorgik Somtix | Distinguir dano no corpo, área blindada e esteira. | pendente | — |
| A23 | Simas Julius | Não confundir bandeira branca, notificação RA e vitória; perda terminal relatada mesmo com tentativas restantes. | pendente | — |

## Auditoria 03 — compra, confirmação e reparos (DD-OBS-003)

![Tela de reparos — DD-V013](images/reparos/dd-repair-entre-d01-d02.webp)

Após D01 e a qualificação, a loja permite comprar com redução do saldo, sem festa ou alarde segundo o jogador. A saída exige duas respostas relatadas (selecionar/confirmar); em seguida aparece a tela própria de reparos. FR 2 é classificação candidata proposta pelo jogador; se as respostas operam estados distintos, pode tratar-se de encadeamento. Sem observar a classe de resposta, a regra de contagem e o efeito do avanço no responder, não afirmar esquema reforçador demonstrado.

DD-V012: saldo 273.325 e Repairs Cost 7.101. DD-V013: saldo 264.325, Repairs Cost 7.100, Part Costs 1.350. Diferença entre saldos: 9.000 Pheelae, sem discriminação de compras. Preservar diferença de 1 na cotação; causa desconhecida. O jogador descreve gastar dinheiro para recuperar o robô, mas não há registro de pagamento, valor final ou cura efetiva. Posição relativa da ficha de Forsal permanece aberta.

Arquitetura DD-E14/E15/E45/E46; campanha EP10–12; paradados DD-P005–007. Dimensões comparativas candidatas: saliência audiovisual da consequência e custo de resposta de transição. Não classificar custo como punição, nem ausência de celebração como ausência de reforço.

## Auditoria 04 — Forsal: configuração dos botões e barreiras (DD-OBS-004)

![Abertura de Forsal — DD-V014](images/duelos/dd-d02-abertura-regra.webp)

![Barreira na arena — DD-V015](images/duelos/dd-d02-barreira.webp)

F15: após reparos inicia-se D02. O jogador relata que a loja permite escolher uma arma por botão A, B e C e que o RA exige combinações específicas. DD-V014 mostra a mensagem “If he bleeds, you can kill him!” e HUD 60/60/60. DD-V015 mostra parede com aberturas, adversário não visível, relógio 74 e HUD 60/60/60. Não inferir tipos de armas, ausência de disparos, reparo pago, integridade ou vitória. O jogador descreve as barreiras como principais entraves, com ocultação repetida e ataques inimigos; não há frequência mensurada nem evidência de que projéteis atravessam a parede em apenas uma direção.

DD-E36 → DD-E03: configuração anterior muda qual arma cada botão aciona (regra relatada; uso individual pendente). DD-E28 → DD-E03: abertura pode facilitar acesso ao alvo; DD-V015 confirma estado da parede, não a resposta que o produziu. DD-E19: aguardar exposição/reposicionar são alternativas documentais a testar. DD-E47: mensagem verbal exibida pelo software; leitura e efeito não demonstrados. DD-E29: RA impõe condição externa de Missile + Energy Ring + Machine Gun para Forsal (F01); consulta, slot, uso, unlock e derrota permanecem separados. EP13–14: instantâneos/relato agregado; DD-P008: decisão de codificação. Não contar como tentativas, disparos ou escolhas elegíveis.

Dimensões comparativas: configuração precorrente de controles e disponibilidade do alvo condicionada a barreiras. Para testar, registrar estado anterior, arma, resposta, mudança de abertura, exposição e consequência; comparar esperar, deslocar e abrir passagem em oportunidades elegíveis. Não atribuir funções operantes sem contraste.

## Fontes
- F01: pickledyamsman / RetroAchievements. [Death Duel — Base Set](https://retroachievements.org/game/2202) — 18 conquistas, IDs e condições públicas; acesso 05/12/2026
- F02: MASTERNO. [Death Duel — Guide and Walkthrough, v1.0 (2020)](https://gamefaqs.gamespot.com/genesis/586134-death-duel/faqs/78692/weapons) — Armas; preços, munições e efeitos; seção Shanox consultada separadamente; acesso 05/12/2026
- F03: Seraph_0 (Andrew Almeida). [Death Duel — Guide and Walkthrough (2006)](https://gamefaqs.gamespot.com/genesis/586134-death-duel/faqs/43032) — Controles, economia, qualificações, adversários; acesso 05/12/2026
- F04: Trask. [TASVideos — Submission #1291 (2006)](https://tasvideos.org/1291S) — Trajetória assistida, sequência, sete qualificações relatadas, exceção final; acesso 05/12/2026
- F05: MASTERNO. [Shanox Moisail (2020)](https://gamefaqs.gamespot.com/genesis/586134-death-duel/faqs/78692/shanox-moisail) — Referência anterior do corpus; indisponível na nova consulta, não usada como evidência independente nesta revisão.
- F06: MASTERNO (2020). [Navigating the Menu](https://gamefaqs.gamespot.com/genesis/586134-death-duel/faqs/78692/navigating-the-menu) — Configuração, desconto, slots e último try
- F07: MASTERNO (2020). [Enemies](https://gamefaqs.gamespot.com/genesis/586134-death-duel/faqs/78692/enemies) — Características dos nove adversários
- F08: MASTERNO (2020). [Ending/Game Over](https://gamefaqs.gamespot.com/genesis/586134-death-duel/faqs/78692/ending-game-over) — Fracasso, encerramento e avaliação do guia
- F09: TASVideos. [TASVideos — Death Duel](https://tasvideos.org/1252G) — Versão e hash da ROM da trajetória TAS
- F10: Trophies Hunter. [Trophies Hunter — Death Duel](https://trophieshunter.com/games/death-duel-genesis-mega-drive) — Corroboração secundária do set RA
- F11: capturas e relato do jogador, 05/12/2026 (seção Auditoria 01).

- F12: captura e relato do jogador, 05/12/2026 (Auditoria 02, DD-V012).

- F14: relato e captura do jogador, 05/12/2026 (Auditoria 03, DD-V013).

- F15: relato e capturas do jogador, 05/12/2026 (DD-V014/015, Auditoria 04).

## Auditoria incremental — Qualificação após D02

### DD-V016 — Tela de qualificação após o segundo duelo

![DD-V016 — Qualificação após D02](images/qualificacoes/DD-V016_qualificacao_pos_D02_meta1500.webp)

**Achado empírico:** após a luta contra **Forsal Jeraba**, o jogo encaminha novamente para uma tela de qualificação.

- **Meta exibida:** `Qualify 1500`
- **Bonus Pheelae exibido na entrada:** `0`
- **Transição observada:** fim da luta `→` qualificação
- **Condição terminal relatada pelo jogador:** ao atingir a pontuação exigida, a fase bonus termina imediatamente.

### Interpretação funcional provisória

A qualificação aparece, até aqui, como um **interlúdio econômico de pontuação** entre duelos. Segundo o relato desta campanha:

1. o jogador dispõe **apenas da arma mais simples, a Machine Gun**;
2. surgem **bichos/alvos aleatórios**, movendo-se de um lado para o outro;
3. o jogador deve atirar neles até alcançar a pontuação mínima exigida;
4. **ao atingir a meta, a fase se encerra**.

### Relações programadas candidatas — DD-E11 / DD-E13 / DD-E44

| Situação | Resposta disponível | Consequência programada candidata |
|---|---|---|
| Tela de qualificação ativa | Disparar com Machine Gun contra alvos móveis | Aumento da pontuação |
| Pontuação abaixo da meta | Continuar atirando | Manutenção da fase |
| Pontuação atinge ou ultrapassa a meta | — | Encerramento imediato da qualificação |

### Notas metodológicas

- O uso exclusivo da **Machine Gun** está registrado como **achado desta campanha**, não ainda como regra universal do jogo inteiro.
- A descrição dos alvos como “bichos aleatórios” foi preservada como **relato do jogador**; a taxonomia dos alvos permanece em aberto.
- Ainda não registramos uma captura durante a execução desta qualificação, apenas sua **tela de entrada** e o relato funcional subsequente.
- A qualificação passa a ser tratada não apenas como tela de transição, mas como **episódio com contingência própria**.


## Auditoria incremental — Início do duelo 03

### DD-V017 — Ficha do adversário: Krax Xarkton

![DD-V017 — Krax Xarkton](images/inimigos/DD-V017_krax_ficha.webp)

### DD-V018 — Portrait de Krax Xarkton

![DD-V018 — Portrait de Krax Xarkton](images/inimigos/DD-V018_krax_portrait.webp)

**Novo adversário documentado:** **Krax Xarkton**.

| Atributo | Valor observado |
|---|---:|
| Nome | Krax Xarkton |
| Idade | 43 |
| Raça | Xerian Ogre |
| Strength | 64 |
| Agility | 47 |
| Victories | 21 |

### Estado do corpus

- **Posição no ciclo:** ficha do terceiro adversário, sucedendo a qualificação pós-D02.
- **Status analítico:** temos a apresentação formal do inimigo e seu portrait isolado.
- **Mecânicas de combate:** ainda **não documentadas** nesta etapa; não serão inferidas a partir da ficha.

### Nota metodológica

A ficha do adversário constitui, por enquanto, uma **fonte descritiva intrajogo**. Ela amplia o atlas dos oponentes e fornece possíveis estímulos antecedentes à preparação do jogador, mas não demonstra, por si só, a função efetiva de atributos como *Strength* e *Agility* no motor do jogo.


## Auditoria 07 — D03 concluído por relato

![DD-V019 — Krax em combate](images/duelos/dd-d03-combate.webp)

O jogador relata ter comprado os itens pedidos pelo cheevo, vencido Krax e desbloqueado ambos os achievements do duelo (653943, 653944). A combinação pública é Missile + Energy Ring + Skimmer. O print mostra o relógio 90, contadores 18/6/60 e primeiro slot destacado; não confirma arma por slot, resultado nem unlock. Não há registro de custo, disparos, tempo final ou ordem de desbloqueio. A consulta à condição RA é conhecida pelo relato, mas seu momento e meio exatos não estão disponíveis.

**Notas gerais do jogador:** todos os adversários têm partes destrutíveis e um momento adequado para destruí-las; as batalhas não têm música. Alcance limitado ao relato nesta etapa; efeitos sonoros e janelas específicas ainda a auditar. Dano localizado e exposição são relações distintas que podem se combinar. Ausência de música não equivale a ausência de áudio.

## Auditoria 08 — terceira qualificação e chegada a D04

![DD-V020 — Qualificação pós-D03](images/qualificacoes/dd-q03-galeria.webp)

Metas observadas: Q01 1.250; Q02 1.500; Q03 2.000 (+60% em relação a Q01). Q03: 600 Pheelae, relógio 25, déficit de 1.400 em relação ao critério; quadro intermediário. O jogador relata alvos de valores distintos, maior valor nos percebidos como difíceis, tempo limitado e três tentativas. Não há contagem de acertos, cronologia de tentativas ou valores por espécie. DD-E11/13/44: critério cumulativo de pontos, não FR de número de respostas; prazo não implica intervalo fixo.

**D04 — Darrius Morb:** chegada após compra das armas exigidas pelo cheevo, conforme relato. Trio documental: Missile + Lob Grenade + Skimmer. Não foram observados slots, custo, resultado ou desbloqueio. Ficha e portrait recuperados na v1.11 (DD-V021 e DD-V022). DD-X002 registra conhecimento da regra, não seu efeito causal.


## Auditoria 09 — Darrius Morb e o mistério do macaco

![DD-V021 — Ficha](images/inimigos/dd-d04-ficha.webp)

![DD-V022 — Portrait](images/inimigos/dd-d04-portrait.webp)

Idade 42; raça Sorellium Cyborg; Strength 93; Agility 97; Victories 89. São atributos exibidos, não parâmetros funcionais confirmados.

![DD-V023 — Loja antes de D04](images/armamentos/dd-shop-antes-d04.webp)

Start/Left 876.650; Spent 0; Repairs Cost 676; Machine Gun 1.000; Cheap Shots Grenades. O macaco não está visível nesta captura. O relato do jogador registra sua ausência e uma reação bem-humorada de tristeza. Não implica ausência permanente, causa conhecida ou efeito sobre desempenho.

### Macacômetro — nota editorial

| Loja | Macaco | Estado editorial |
|---|---|---|
| Antes de Forsal (DD-V012) | Visível | Jogo com macaco é sucesso! |
| Antes de Darrius (DD-V023) | Não visível no quadro | Cadê o macaco? Sadness :( |
| Antes de Borb (DD-V027) | Visível | The Return of the Monkey — HAPPINESS! |

Máxima atribuída pelo jogador a Pedro Cogu (Cogumelando), sem verificação literal: “Jogo com lojinha é jogo bom”. Complemento do jogador: “Se tem macaco é melhor ainda”.

![DD-V024 — Darrius em combate](images/duelos/dd-d04-combate.webp)

Relógio 87; contadores 18/9/60; primeiro slot destacado. Não confirma disparos, custo, ordem de armas ou resultado. D04 em andamento.


## Auditoria 10 — Borb Eubistapcia e The Return of the Monkey

![DD-V025 — Ficha de Borb](images/inimigos/dd-d05-ficha.webp)

![DD-V026 — Portrait de Borb](images/inimigos/dd-d05-portrait.webp)

Idade 698; raça The Slate; Strength 82; Agility 71; Victories 121. Valores exibidos, sem função mecânica demonstrada. Chegada a D05 sustenta conclusão de D04 por progressão; não foram relatados os unlocks de D04 nem o resultado direto ou qualificação intermediária. Rota RA candidata de Borb: preservar pernas, braços e asas (não destruir completamente); a regeneração documentada nos guias ainda não foi auditada em combate.

![DD-V027 — Loja antes de Borb: o macaco voltou!](images/armamentos/dd-shop-antes-d05.webp)

Start/Left 861.425; Spent 0; Repairs Cost 7.776; Machine Gun 1.000; Cheap Shots Skimmers. Diferença de saldo entre entradas D04 e D05: −15.225 Pheelae; não atribuir a compra, reparos ou recompensa sem registros intermediários.

**Macacômetro:** Forsal — SUCCESS; Darrius — SADNESS (não visível no quadro); Borb — HAPPINESS, The Return of the Monkey. A brincadeira editorial não é uma medida científica. Presença visual e relato espontâneo não demonstram periodicidade, causa ou função comportamental.


## Auditoria incremental — alvo penalizador nas qualificações

![Alvo penalizador da fase bonus](images/qualificacoes/dd-q-penalizador-barril.webp)

### DD-V028 — Alvo que subtrai pontos na qualificação

**Achado importante da campanha:** nas fases bonus existe ao menos um alvo específico que, quando atingido, **faz o jogador perder pontos**.

- Identificação provisória: **alvo penalizador** / “esse desgramado”.
- Contexto: aparece na qualificação como um dos alvos móveis possíveis.
- Consequência relatada: ao acertá-lo, a pontuação do jogador **diminui**.

### Interpretação funcional candidata

Esse evento é um forte candidato a **custo de resposta** (*response cost*), isto é, perda de pontos contingente a uma resposta de disparo inadequada. Em linguagem mais informal, trata-se de uma forma de **punição por resposta incorreta** na fase bonus.

### Relevância para o BGRE

A qualificação deixa de ser apenas uma tarefa de acumular pontos e passa a envolver:

1. **discriminação entre alvos positivos e negativos**;
2. **controle inibitório** (não atirar em todo alvo indiscriminadamente);
3. **administração do tempo** sob critério de pontuação;
4. **risco de perda de progresso** por resposta errada.

### Observação metodológica

- O print documenta o **estímulo visual** do alvo penalizador.
- A propriedade “perder pontos ao acertá-lo” foi registrada como **relato de campanha**.
- O valor exato da perda de pontos ainda não foi documentado por captura.


## Auditoria incremental — Karl Borgas

### DD-D06 — Ficha do sexto adversário

![Karl Borgas — ficha](images/inimigos/dd-d06-karl-ficha.webp)

![Karl Borgas — portrait](images/inimigos/dd-d06-karl-portrait.webp)

| Atributo | Valor |
|---|---|
| Nome | Karl Borgas |
| Idade | 16 |
| Raça | Antillian Cyborg |
| Strength | 86 |
| Agility | 73 |
| Victories | 38 |

### Combate — fase 1

![Karl Borgas — fase 1](images/duelos/dd-d06-karl-fase1.webp)

**Achado de campanha:** Karl Borgas apresenta ao menos uma **primeira fase** de combate em sua forma robótica/ciborgue.

### Combate — fase 2

![Karl Borgas — fase 2](images/duelos/dd-d06-karl-fase2.webp)

**Achado de campanha:** após a primeira forma, o duelo progride para uma **segunda fase**, visualmente distinta, com um personagem/entidade menor no centro da arena.

### Relevância analítica

Esse é um caso importante para o BGRE porque explicita uma **estrutura de luta em múltiplas fases**. Até aqui, isso nos permite registrar:

1. **mudança de topografia do inimigo** dentro do mesmo duelo;
2. **mudança provável de contingências** entre uma fase e outra;
3. **necessidade de segmentar um único combate** em subepisódios funcionalmente distintos.

### Cautela metodológica

- As imagens documentam com segurança a existência de **duas fases visuais distintas**.
- Ainda **não** podemos afirmar, apenas por essas capturas, quais são as diferenças exatas de mecânica entre as duas fases.
- A segunda fase foi registrada como **progressão intraduelo**, sem ainda detalhar critério de transição, vulnerabilidades ou padrões de ataque.


## Auditoria incremental — D07 Kuros Tizrak e geometria do disparo

![DD-V033 — Ficha de Kuros Tizrak](images/inimigos/dd-d07-kuros-ficha.webp)

![DD-V034 — Portrait de Kuros Tizrak](images/inimigos/dd-d07-kuros-portrait.webp)

Idade 38; raça Ovinian Ogre; Strength 81; Agility 91; Victories 118. Grafia conferida na ficha: Kuros Tizrak. Chegada ao D07 indica progressão além de D06; RA de D05/D06 não confirmado. Rota RA documental D07: Missile + SloMo Cloud + Skimmer.

**F25 — relato contemporâneo:** o ciclo bônus → loja → luta é recorrente; nas qualificações, não basta confiar na mira: o tiro parte do braço direito, centro ou braço esquerdo conforme A/B/C, com inclinação correspondente. DD-E48: origem e trajetória dependentes do slot. A associação exata de cada botão à lateral, a convergência e os ângulos permanecem a testar. O relato não é uma série de disparos observados.

**Implicação:** discriminar conjuntamente posição do alvo, mira e slot; em especial, evitar a trajetória que possa atingir o alvo que retira pontos (DD-V028). Hipótese: o mesmo posicionamento da mira pode produzir acertos diferentes conforme a origem do tiro. Medir acertos/disparos por slot e posição, mantendo arma e movimento do alvo comparáveis; nenhum efeito funcional demonstrado.


## Auditoria incremental — D07 combate e recuperação de D05 (v1.16)

![DD-V035 — Kuros em combate](images/duelos/dd-d07-kuros-combate.webp)

Relógio exibido 71; contadores de munição 18/6/60. O jogador anunciou “proxima!”, indicando avanço; vitória provisória por relato de progressão, sem tela de resultado nem log de conquistas. D08 Yorgik Somtix é o próximo adversário da rota documental; àquela altura ainda não havia captura de sua apresentação. DD-E08 (ataques dependentes do deslocamento) permanece hipótese documental não testada nesta campanha.

![DD-V036 — Borb durante dificuldade com o desafio](images/duelos/dd-d05-borb-combate.webp)

Captura anterior recuperada: DD-C01-S01-EP33 ocorreu antes de EP26 apesar do ID posterior. DD-X003 registra solicitação de ajuda e orientação entregue sobre Energy Ring e ataques concentrados na cabeça/pescoço. Não há confirmação de uso ou eficácia, nem desbloqueio do desafio de preservar membros.


## Auditoria incremental — D08 Yorgik Somtix (v1.17)

![DD-V037 — Ficha de Yorgik](images/inimigos/dd-d08-yorgik-ficha.webp)

![DD-V038 — Portrait](images/inimigos/dd-d08-yorgik-portrait.webp)

Idade 21; raça Silenian Ogre; Strength 68; Agility 61; Victories 76. Chegada D08 confirma progressão além de Kuros, não seus achievements.

![DD-V039 — Abertura do duelo](images/duelos/dd-d08-yorgik-abertura.webp)

Adversário sobre esteiras, personagem à esquerda, contadores 6/60/3. Sem relógio visível. A identificação das armas e seu uso permanecem não confirmados. A presença de esteiras não demonstra função de locomoção ou blindagem. Rota RA documental: vencer sem usar Homin’ Rocket (653953/653954); resultado pendente.


## Fechamento da campanha e auditoria RA (v1.18)

Nove duelos percorridos; vitória e ending documentados. Sequência relatada: duelo → resultado → qualificação → loja → reparos → duelo seguinte. Final: vitória D09 → personagem sem nome informado → história e créditos → retorno aos logos SEGA/RazorSoft. Não foi observado pós-jogo. Combate sem música de fundo; cada ficha de adversário tem música própria, segundo relato, sem registro sonoro.

### DD-V040
![Simas Julius: 48; Treesian Cyborg; Strength 100; Agility 100; Victories 99.](images/inimigos/dd-d09-simas-ficha.webp)

Simas Julius: 48; Treesian Cyborg; Strength 100; Agility 100; Victories 99.

### DD-V041
![Portrait isolado de Simas.](images/inimigos/dd-d09-simas-portrait.webp)

Portrait isolado de Simas.

### DD-V042
![Abertura D09; contadores 9/60/3; tipos e disparos não inferidos.](images/duelos/dd-d09-simas-abertura.webp)

Abertura D09; contadores 9/60/3; tipos e disparos não inferidos.

### DD-V043
![Victory is yours; notificação parcial de conquista de 25 pontos.](images/duelos/dd-d09-simas-vitoria.webp)

Victory is yours; notificação parcial de conquista de 25 pontos.

### DD-V044
![Tela final com personagem sem nome informado; história e créditos relatados.](images/ending/dd-ending-npc.webp)

Tela final com personagem sem nome informado; história e créditos relatados.

### DD-V045
![Logo RazorSoft; retorno aos logos SEGA/RazorSoft relatado.](images/ending/dd-ending-razorsoft.webp)

Logo RazorSoft; retorno aos logos SEGA/RazorSoft relatado.

### DD-V046
![Lista de 18 desbloqueios; linha 17 parcialmente coberta pelo menu; corroborada pela captura da vitória D09.](images/retroachievements/dd-ra-desbloqueios-original.webp)

Lista de 18 desbloqueios; linha 17 parcialmente coberta pelo menu; corroborada pela captura da vitória D09.

## RetroAchievements — galeria de badges

18 desbloqueios, 185 pontos. Horários da tela, 05/12/2026, fuso não informado. Desafios de Shanox e Borb posteriores à vitória final; não inferir número de passagens. Badge 653955 parcialmente coberto, não reconstruído.

| Badge | Achievement | Pontos | Horário | Requisito |
|---|---|---:|---|---|
| ![Badge 653939](images/retroachievements/badges/ra-653939.png) | [All Intergalactic Disputes Must Be Settled by Duel to the Death](https://retroachievements.org/achievement/653939) | 5 | 20:51 | Vencer Shanox Moisail |
| ![Badge 653940](images/retroachievements/badges/ra-653940.png) | [Kick His Asteroids!!](https://retroachievements.org/achievement/653940) | 5 | 22:54 | Preservar pernas, braços e asas (não destruí-los completamente). |
| ![Badge 653941](images/retroachievements/badges/ra-653941.png) | [Gun 'Em Down Under!](https://retroachievements.org/achievement/653941) | 5 | 21:36 | Vencer Forsal Jeraba |
| ![Badge 653942](images/retroachievements/badges/ra-653942.png) | [Turn Him into Maggot Fodder!](https://retroachievements.org/achievement/653942) | 10 | 21:36 | Missile + Energy Ring + Machine Gun. |
| ![Badge 653943](images/retroachievements/badges/ra-653943.png) | [No Feathers, I Want the Whole Chicken!](https://retroachievements.org/achievement/653943) | 5 | 21:45 | Vencer Krax Xarkton |
| ![Badge 653944](images/retroachievements/badges/ra-653944.png) | [If He Bleeds, You Can Kill Him!](https://retroachievements.org/achievement/653944) | 10 | 21:45 | Missile + Energy Ring + Skimmer. |
| ![Badge 653945](images/retroachievements/badges/ra-653945.png) | [Hit Him Below the Belt!](https://retroachievements.org/achievement/653945) | 10 | 21:58 | Vencer Darrius Morb |
| ![Badge 653946](images/retroachievements/badges/ra-653946.png) | [Rip 'Em Limb from Limb!](https://retroachievements.org/achievement/653946) | 10 | 21:58 | Missile + Lob Grenade + Skimmer. |
| ![Badge 653947](images/retroachievements/badges/ra-653947.png) | [Let Him Eat Laser Lead!](https://retroachievements.org/achievement/653947) | 5 | 22:07 | Vencer Borb Eubistapcia |
| ![Badge 653948](images/retroachievements/badges/ra-653948.png) | [I'll Prepare His Tombstone!!](https://retroachievements.org/achievement/653948) | 10 | 22:57 | Preservar pernas, braços e asas (não destruí-los completamente). |
| ![Badge 653949](images/retroachievements/badges/ra-653949.png) | [Nothing Could Be Fina, than to Rip Out His Spina!](https://retroachievements.org/achievement/653949) | 10 | 22:25 | Vencer Karl Borgas |
| ![Badge 653950](images/retroachievements/badges/ra-653950.png) | [Is That a Laser in Your Pocket, or Are You Just Glad to See Me?](https://retroachievements.org/achievement/653950) | 10 | 22:25 | Missile + Lob Grenade + Machine Gun. |
| ![Badge 653951](images/retroachievements/badges/ra-653951.png) | [Give Him a Hot Steel Injection!](https://retroachievements.org/achievement/653951) | 10 | 22:33 | Vencer Kuros Tizrak |
| ![Badge 653952](images/retroachievements/badges/ra-653952.png) | [Hit Him So Hard His Family Bleeds!](https://retroachievements.org/achievement/653952) | 10 | 22:33 | Missile + SloMo Cloud + Skimmer. |
| ![Badge 653953](images/retroachievements/badges/ra-653953.png) | [Waste This Wimp!](https://retroachievements.org/achievement/653953) | 10 | 22:37 | Vencer Yorgik Somtix |
| ![Badge 653954](images/retroachievements/badges/ra-653954.png) | [Put 'Em Six Feet Under!](https://retroachievements.org/achievement/653954) | 10 | 22:37 | Não usar Homin’ Rocket. |
| ![Badge 653955](images/retroachievements/badges/ra-653955-parcial.png) | [The Duels Have Ended](https://retroachievements.org/achievement/653955) | 25 | 22:43 | Vencer Simas Julius e concluir o jogo |
| ![Badge 653956](images/retroachievements/badges/ra-653956.png) | [There Will Be No More Pain for You, Today.](https://retroachievements.org/achievement/653956) | 25 | 22:43 | Não usar Homin’ Rocket. |


## Atlas analítico e auditoria v1.19 (estado vigente)

[Laboratório, mapa de contingências e análises](laboratorio/LABORATORIO_DEATH_DUEL.md). O encerramento e a captura RA (DD-V043–046) substituem os estados pendentes de progressão das auditorias históricas. 9 duelos e 18 desbloqueios documentados, modo e lógica interna pendentes. Estados anteriores preservados como paradados, não como situação atual.
