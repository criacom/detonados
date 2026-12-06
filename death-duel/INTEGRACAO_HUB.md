# Integração no Detonados CRIACOM — release 2.0

**Destino:** uma única pasta vigente `death-duel/` na árvore adotada pelo hub. Substituir a versão anterior integralmente; não publicar ZIPs, cópias intermediárias ou pacotes aninhados. O hub deve apontar para `index.html`. Não pressupomos uma árvore de pastas externa nem executamos deploy.

## Navegação e conteúdo
- Guia: `index.html` (campanha, armamentos, evidências, RA, diário pessoal, metodologia e Macacômetro).
- Atlas: `index.html#atlas-analitico`; `laboratorio/dinamico.html` (rede, matrizes, modelos, replay e orçamento); `laboratorio/fechamento.html` (repertórios, anatomia, situações-problema, transferência, sobreposição, auditoria, fingerprint e galeria).
- Manter `data.js` como fonte estruturada canônica, IDs DD-*, F*, IDs oficiais RA, hashes e caminhos relativos. Os JSON/CSV de análises são exportações reprodutíveis, não bancos concorrentes; Markdown é a vista editorial. `laboratorio/release-analysis.json` corresponde a `releaseAnalysis`.
- Preservar originais, créditos e procedência. Badge 653955: recorte parcial exclusivamente como evidência, placeholder no site, link oficial da conquista; não fabricar pixels faltantes. Não confundir o checklist individual com o histórico documentado de 18/18.
- As animações são modelos e as matrizes são do catálogo; não confundir com telemetria real ou demonstração de funções. Manter os avisos visíveis.
- Diário e checklist locais são ferramentas pessoais voluntárias; não enviar informações ao CRIACOM. Não habilitar coleta prospectiva, telemetria de participantes, TCLE automático ou rastreamento sem aprovação, termo e infraestrutura. Manter as chaves locais se migrar a UI.

## Verificações antes de publicar
1. Confirmar direitos/autorizações de publicação de imagens do jogo, badges e dados de campanha; manter a atribuição a RA, RazorSoft e Punk Development. O pacote é de transferência; não implica autorização pública.
2. Testar no caminho real do GitHub Pages, incluindo acesso direto às três páginas, âncoras, imagens, JSON/Markdown e navegação mobile. Sem CDN ou serviço externo necessário para renderização.
3. Preservar dados desconhecidos (ROM, core, modo RA, familiaridade, sessões, tentativas). Não coletar nomes; pseudônimo de trabalho não garante anonimato.
4. Executar `python tools/atlas_check.py`, `python tools/dinamico_check.py`, `python tools/release_check.py`. Conferir relatório `laboratorio/FECHAMENTO_V2.md` e CHANGELOG.
5. Replicação independente e validação funcional são etapas científicas posteriores, não condição para disponibilizar o atlas documental se a governança estiver regularizada.
