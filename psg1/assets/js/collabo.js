/* Aba "Collabo Lab". Lê window.COLLABO (assets/data/collabo.data.js).
   Tudo é consulta: classe escolhida, par, filtros e calculadora vivem só nesta aba aberta; nada é gravado.
   app.js chama window.renderCollabo({lang, L, esc, placa, achSlug}). */
(function(){
let lang = 'pt', L, esc, placa, achSlug;
const S = {classe:'alis-sword', a:null, b:null, harm:'tornado', fPers:'', fTipo:'', fCrist:'', calc:new Set(['alis-sword'])};
const C = () => window.COLLABO;
const cr = id => C().CRISTAIS.find(x => x.id === id);
const hm = id => C().HARMONIAS.find(x => x.id === id);
const cl = id => C().CLASSES.find(x => x.id === id);
const parDe = (a, b) => C().HARMONIAS.find(h => h.par.includes(a) && h.par.includes(b) && a !== b);
const fmt = n => n.toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR');
const ST = () => ({rec:lang === 'en' ? 'recommended' : 'recomendada', alt:lang === 'en' ? 'alternative' : 'alternativa', div:lang === 'en' ? 'disputed: test' : 'divergente: testar', no:lang === 'en' ? 'not available' : 'indisponível'});
const statusEm = (classe, harm) => { const r = cl(classe).rota.find(x => x[0] === harm); return r ? r[1] : 'no'; };
const gema = (c, extra) => `<span class="cb-gema" style="--g:${c.cor}"${extra || ''}><i aria-hidden="true">${c.letra}</i>${esc(c.nome)}</span>`;
const achLink = nome => `<a href="#ach-${achSlug(nome)}">${esc(nome)}</a>`;

/* ---------------------------------------------------- hexágono K6 */
function pos(i){ const a = -Math.PI / 2 + i * Math.PI / 3; return [200 + 150 * Math.cos(a), 200 + 150 * Math.sin(a)]; }
function hexSVG(){
  const en = lang === 'en', X = C().CRISTAIS, k = S.classe;
  const idx = Object.fromEntries(X.map((c, i) => [c.id, i]));
  const arestas = C().HARMONIAS.map(h => {
    const [x1, y1] = pos(idx[h.par[0]]), [x2, y2] = pos(idx[h.par[1]]);
    const st = k ? statusEm(k, h.id) : 'livre';
    const sel = S.harm === h.id ? ' sel' : '';
    return `<g class="cb-ar st-${st}${sel}" data-cbh="${h.id}" role="button" tabindex="0" aria-label="${esc(h.nome)}: ${esc(cr(h.par[0]).nome)} + ${esc(cr(h.par[1]).nome)}${k ? ', ' + ST()[st] || '' : ''}">
      <line class="cb-hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="cb-l" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></g>`;
  }).join('');
  const nos = X.map((c, i) => { const [x, y] = pos(i); const on = S.a === c.id || S.b === c.id || (S.harm && hm(S.harm).par.includes(c.id));
    const ly = y < 200 ? y - 40 : y + 50;
    return `<g class="cb-no${on ? ' on' : ''}" data-cbc="${c.id}" role="button" tabindex="0" aria-label="${esc(c.nome)} (${esc(L(c.funcao))})" transform="translate(${x} ${y})" style="--g:${c.cor}">
      <polygon class="cb-pedra" points="0,-27 23,-13 23,13 0,27 -23,13 -23,-13"/><polygon class="cb-brilho" points="0,-27 23,-13 0,-4 -23,-13"/>
      <text class="cb-let" y="7" text-anchor="middle">${c.letra}</text>
      <text class="cb-nome" y="${ly - y}" text-anchor="middle">${esc(c.nome)}</text></g>`; }).join('');
  return `<svg class="cb-hex" viewBox="-10 -10 420 420" role="group" aria-label="${en ? 'Six crystals and the fifteen pairs between them; each pair is one harmony' : 'Seis cristais e os quinze pares entre eles; cada par é uma harmonia'}">${arestas}${nos}</svg>`;
}
function painelHarm(){
  const en = lang === 'en';
  if(!S.harm){
    const a = S.a && cr(S.a);
    return `<p class="cb-dica">${a ? (en ? `${esc(a.nome)} chosen. Pick a second crystal.` : `${esc(a.nome)} escolhido. Escolha o segundo cristal.`) : (en ? 'Pick two crystals, or tap a line between them.' : 'Escolha dois cristais, ou toque numa linha entre eles.')}</p>`;
  }
  const h = hm(S.harm), [up, lo] = h.par.map(cr), k = S.classe ? cl(S.classe) : null, st = k ? statusEm(k.id, h.id) : null;
  const usam = C().CLASSES.filter(c => c.rota.some(r => r[0] === h.id));
  const dura = C().DURA.find(d => L(d[0]).includes(h.nome));
  return `<div class="cb-res">
    <p class="cb-res-tipo">${h.tipo === 'ataque' ? (en ? 'Attack' : 'Ataque') : (en ? 'Support' : 'Suporte')}</p>
    <h3 class="cb-res-nome">${esc(h.nome)}${h.alias ? `<span>${esc(h.alias)}</span>` : ''}</h3>
    <p class="cb-slots"><span>${en ? 'Upper' : 'Superior'}</span>${gema(up)}<span>${en ? 'Lower' : 'Inferior'}</span>${gema(lo)}</p>
    <p>${esc(L(h.efeito))}${h.requer ? ` ${en ? 'Useful only with' : 'Só tem efeito útil com'} ${esc(L(h.requer))}.` : ''}</p>
    ${k ? `<p class="cb-st st-${st}"><b>${esc(PN(k))} · ${esc(L(k.classe))}:</b> ${ST()[st]}</p>` : ''}
    <p class="cb-usam">${en ? 'Classes that have it' : 'Classes que têm'}: ${usam.map(c => `<button type="button" class="cb-mini${c.id === S.classe ? ' on' : ''}" data-cbk="${c.id}">${esc(PN(c))} · ${esc(L(c.classe))}${statusEm(c.id, h.id) === 'div' ? ' ?' : ''}</button>`).join('')}</p>
    ${dura ? `<p class="cb-dura">${en ? 'Durability report' : 'Relato de durabilidade'}: ${esc(L(dura[1]))}</p>` : ''}
  </div>`;
}
const PN = k => C().PERS[k.pers].nome;
function seletorClasses(){
  const en = lang === 'en', P = C().PERS;
  return Object.keys(P).map(p => `<div class="cb-pgrupo"><img src="${P[p].img}" alt="" width="40" height="40" loading="lazy"><span class="cb-pnome">${esc(P[p].nome)}</span>
    ${C().CLASSES.filter(k => k.pers === p).map(k => `<button type="button" class="cb-cls${k.id === S.classe ? ' on' : ''}" data-cbk="${k.id}" aria-pressed="${k.id === S.classe}">${esc(L(k.classe))}</button>`).join('')}</div>`).join('')
    + `<button type="button" class="cb-cls cb-nenhuma${!S.classe ? ' on' : ''}" data-cbk="" aria-pressed="${!S.classe}">${en ? 'No weapon: show all pairs' : 'Sem arma: ver todos os pares'}</button>`;
}

/* ---------------------------------------------------- matriz 15 × 8 com filtros */
function matriz(){
  const en = lang === 'en', K = C().CLASSES.filter(k => !S.fPers || k.pers === S.fPers);
  const H = C().HARMONIAS.filter(h => (!S.fTipo || h.tipo === S.fTipo) && (!S.fCrist || h.par.includes(S.fCrist)));
  const marca = {rec:'●', alt:'○', div:'?', no:''};
  return `<div class="scroll"><table class="cb-mat">
    <thead><tr><th scope="col">${en ? 'Harmony' : 'Harmonia'}</th><th scope="col">${en ? 'Pair' : 'Par'}</th>${K.map(k => `<th scope="col"><span>${esc(PN(k))}</span>${esc(L(k.classe))}</th>`).join('')}</tr></thead>
    <tbody>${H.map(h => `<tr><th scope="row"><button type="button" class="cb-link" data-cbh="${h.id}">${esc(h.nome)}</button></th><td class="cb-par">${h.par.map(id => `<span class="cb-dot" style="--g:${cr(id).cor}" title="${esc(cr(id).nome)}">${cr(id).letra}</span>`).join('')}</td>
      ${K.map(k => { const st = statusEm(k.id, h.id); return `<td class="cb-c st-${st}">${st === 'no' ? '<span class="sr">—</span>' : `<span aria-hidden="true">${marca[st]}</span><span class="sr">${ST()[st]}</span>`}</td>`; }).join('')}</tr>`).join('') || `<tr><td colspan="${K.length + 2}">${en ? 'No harmony matches these filters.' : 'Nenhuma harmonia com esses filtros.'}</td></tr>`}</tbody>
  </table></div>
  <p class="cb-legenda"><span>● ${ST().rec}</span><span>○ ${ST().alt}</span><span>? ${ST().div}</span></p>`;
}
function filtros(){
  const en = lang === 'en', P = C().PERS;
  const sel = (k, val, ops, nome) => `<label class="cb-filtro">${nome}<select data-cbf="${k}">${ops.map(([v, t]) => `<option value="${v}"${v === val ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  return `<div class="cb-filtros">
    ${sel('fPers', S.fPers, [['', en ? 'All' : 'Todos'], ...Object.entries(P).map(([k, p]) => [k, p.nome])], en ? 'Character' : 'Personagem')}
    ${sel('fTipo', S.fTipo, [['', en ? 'All' : 'Todos'], ['ataque', en ? 'Attack' : 'Ataque'], ['suporte', en ? 'Support' : 'Suporte']], en ? 'Effect' : 'Efeito')}
    ${sel('fCrist', S.fCrist, [['', en ? 'Any' : 'Qualquer'], ...C().CRISTAIS.map(c => [c.id, c.nome])], en ? 'Uses crystal' : 'Usa o cristal')}
  </div>`;
}

/* ---------------------------------------------------- calculadora */
function orcamento(ids){
  const H = C().HARMONIAS, P = Object.fromEntries(C().CRISTAIS.map(c => [c.id, c.preco]));
  const uso = {}, cons = {};
  ids.forEach(id => { const rec = cl(id).rota.filter(r => r[1] === 'rec').map(r => hm(r[0]).par);
    const local = {}; rec.flat().forEach(x => { local[x] = (local[x] || 0) + 1; });
    Object.entries(local).forEach(([x, n]) => { uso[x] = 1; cons[x] = (cons[x] || 0) + n; }); });
  const tot = o => Object.entries(o).reduce((s, [x, n]) => s + P[x] * n, 0);
  return {min:uso, cons, tMin:tot(uso), tCons:tot(cons)};
}
function calc(){
  const en = lang === 'en', ids = [...S.calc], O = orcamento(ids), X = C().CRISTAIS;
  const linha = (o) => X.filter(c => o[c.id]).map(c => `${gema(c)}<b>× ${o[c.id]}</b>`).join('') || '—';
  const sobra = C().ICEDECKER;
  return `<div class="cb-calc-sel">${C().CLASSES.map(k => `<button type="button" class="cb-cls${S.calc.has(k.id) ? ' on' : ''}" data-cbcalc="${k.id}" aria-pressed="${S.calc.has(k.id)}">${esc(PN(k))} · ${esc(L(k.classe))}</button>`).join('')}</div>
    ${ids.length ? `<div class="cb-calc-res">
      <div><p class="cb-calc-t">${en ? 'Lower bound: one of each crystal needed' : 'Mínimo: um de cada cristal necessário'}</p><p class="cb-calc-g">${linha(O.min)}</p><p class="cb-calc-v">${fmt(O.tMin)} <span>${en ? 'meseta' : 'mesetas'}</span></p>
        <p class="cb-calc-n">${en ? 'Assumes crystals survive and get reused. Real cost is usually higher.' : 'Supõe que os cristais sobrevivem e são reaproveitados. O custo real costuma ser maior.'}</p></div>
      <div><p class="cb-calc-t">${en ? 'Conservative: both crystals lost on every use' : 'Conservador: as duas pedras se perdem a cada uso'}</p><p class="cb-calc-g">${linha(O.cons)}</p><p class="cb-calc-v">${fmt(O.tCons)} <span>${en ? 'meseta' : 'mesetas'}</span></p>
        <p class="cb-calc-n">${en ? 'Adds up the three recommended harmonies of each class.' : 'Soma as três harmonias recomendadas de cada classe.'}</p></div>
    </div>
    <p class="cb-calc-ice">${en ? `Keep ${fmt(sobra)} meseta aside for the IceDecker as well.` : `Guarde também ${fmt(sobra)} mesetas para o IceDecker.`}</p>` : `<p class="cb-dica">${en ? 'Choose at least one class.' : 'Escolha ao menos uma classe.'}</p>`}`;
}

/* ---------------------------------------------------- página */
function pagina(){
  const en = lang === 'en', Q = C();
  const navs = [['cb-bancada', en ? 'Crystal bench' : 'Bancada'], ['cb-classes', en ? 'Eight classes' : 'Oito classes'], ['cb-quando', en ? 'When and where' : 'Quando e onde'], ['cb-executar', en ? 'Doing it right' : 'Sem desperdício'], ['cb-calc', en ? 'Shopping' : 'Compras'], ['cb-cristais', en ? 'Crystals' : 'Cristais'], ['cb-chefes', en ? 'Bosses' : 'Chefes'], ['cb-bgd', 'BGD'], ['cb-evid', en ? 'Evidence' : 'Evidências']];
  const atlas = `atlas.html${en ? '?lang=en' : ''}#p/dezoris/skure-town`;
  return `
  <header class="cb-hero" id="cb-bancada">
    <div class="in cb-hero-in">
      <div class="cb-hero-txt">
        <h2 class="cb-tit">Collabo Lab</h2>
        <p class="cb-sub">${en ? 'Crystals, harmonies and achievements' : 'Cristais, harmonias e conquistas'}</p>
        <p class="cb-lede">${en
          ? 'The PS2 remake adds equippable crystals, which the Master System original did not have. One crystal enables an elemental or support action; two identical crystals, a stronger version. Two <b>different</b> crystals, on a compatible weapon class, make a harmony, chosen under <b>COLLABO</b> in battle. It costs no MP, but crystals wear out and break.'
          : 'O remake de PS2 trouxe cristais equipáveis, que o original de Master System não tinha. Um cristal habilita uma ação elemental ou de suporte; dois cristais iguais, uma versão reforçada. Dois cristais <b>diferentes</b>, numa classe de arma compatível, formam uma harmonia, escolhida no menu <b>COLLABO</b> durante a batalha. Não gasta MP, mas os cristais se desgastam e quebram.'}</p>
        <p class="cb-chave">${en
          ? 'Six crystals make exactly fifteen pairs, and each pair is one harmony. The weapon decides which of the fifteen you can use: pick a class and watch the pairs light up.'
          : 'Seis cristais formam exatamente quinze pares, e cada par é uma harmonia. A arma decide quais das quinze você pode usar: escolha uma classe e veja os pares acenderem.'}</p>
      </div>
      <div class="cb-bancada">
        <div class="cb-hex-box" id="cb-hex">${hexSVG()}</div>
        <div class="cb-painel" id="cb-painel" aria-live="polite">${painelHarm()}</div>
      </div>
    </div>
    <div class="in cb-seletor" id="cb-seletor" aria-label="${en ? 'Weapon class' : 'Classe de arma'}">${seletorClasses()}</div>
    <nav class="in cb-indice" aria-label="${en ? 'On this page' : 'Nesta página'}">${navs.map(([id, n]) => `<a href="#${id}">${esc(n)}</a>`).join('')}</nav>
  </header>

  <div class="in cb-corpo">
    <section class="cb-sec" id="cb-classes" aria-labelledby="cb-classes-h">
      ${placa('cb-classes', en ? 'Eight classes, eight achievements' : 'Oito classes, oito conquistas', en ? '32 points' : '32 pontos')}
      <p class="sec-lead">${en
        ? 'Each achievement asks for three different harmonies of one weapon class, by the right character, in one session; 4 points each. The official text does not list recipes: the route below uses three different techniques per class. Harmony names are guide aliases, not all transcribed from the patch.'
        : 'Cada conquista pede três harmonias diferentes de uma classe de arma, com o personagem certo, numa mesma sessão; 4 pontos cada. O texto oficial não dá as receitas: a rota abaixo usa três técnicas diferentes por classe. Os nomes das harmonias são aliases dos guias, não todos transcritos do patch.'}</p>
      <div class="cb-cards">${Q.CLASSES.map(k => { const O = orcamento([k.id]); const P = Q.PERS[k.pers];
        return `<article class="cb-card" id="cb-k-${k.id}">
          <header><img src="${P.img}" alt="" width="52" height="52" loading="lazy"><div><p class="cb-card-p"><a href="#char-${P.char}">${esc(P.nome)}</a> · ${esc(L(k.classe))}</p><h3>${achLink(k.ach)}</h3><p class="cb-id">${k.id} · 4 ${en ? 'pts' : 'pts'}</p></div></header>
          <ol class="cb-rota">${k.rota.map(([h, st]) => { const H = hm(h); return `<li class="st-${st}"><button type="button" class="cb-link" data-cbh="${h}" data-cbk2="${k.id}">${esc(H.nome)}</button><span class="cb-par">${H.par.map(id => `<span class="cb-dot" style="--g:${cr(id).cor}" title="${esc(cr(id).nome)}">${cr(id).letra}</span>`).join('')}</span><span class="cb-st-t">${ST()[st]}</span></li>`; }).join('')}</ol>
          <p class="cb-armas"><b>${en ? 'Suggested' : 'Sugerida'}:</b> ${esc(k.sugerida)}<br><span>${k.armas.map(esc).join(' · ')}</span></p>
          <p class="cb-orc">${en ? 'Budget' : 'Orçamento'}: <b>${fmt(O.tMin)}</b> ${en ? 'to' : 'a'} <b>${fmt(O.tCons)}</b> ${en ? 'meseta' : 'mesetas'}</p>
        </article>`; }).join('')}</div>
      <h3 class="cb-h3">${en ? 'All fifteen harmonies by class' : 'As quinze harmonias por classe'}</h3>
      <div id="cb-mat-box">${filtros()}<div id="cb-mat">${matriz()}</div></div>
      <p class="cb-nota">${en ? '15 harmonies in 34 class associations: 32 agree across sources and 2 are disputed.' : '15 harmonias em 34 associações de classe: 32 concordam entre as fontes e 2 são divergentes.'}</p>
    </section>

    <section class="cb-sec" id="cb-quando" aria-labelledby="cb-quando-h">
      ${placa('cb-quando', en ? 'When and where: grinding on Dezoris' : 'Quando e onde: farm em Dezoris')}
      <div class="cb-janela">
        <ol class="cb-linha" aria-label="${en ? 'Where the training fits in the campaign' : 'Onde o treino entra na campanha'}">
          <li><a href="#p09-02">Tajim</a></li><li><a href="#p09-06">Red Dragon</a></li><li class="cb-aqui"><a href="#lugar-skure">${en ? 'Collabo training at Skure' : 'Treino de Collabo em Skure'}</a></li><li><a href="#p09-08">Medusa</a></li>
        </ol>
        <p>${en
          ? 'In our Hardcore run on the English v3.02 patch, we did the eight achievements after Tajim and Red Dragon and before Medusa, with the full party, Luveno\'s ship and access to Skure. Grinding on Dezoris worked well and was the player\'s favourite. You do not need Aukbar or Medusa to start training near Skure.'
          : 'Na nossa campanha Hardcore com o patch inglês v3.02, fizemos as oito conquistas depois de Tajim e Red Dragon e antes de Medusa, com o grupo completo, a nave de Luveno e acesso a Skure. O farm em Dezoris funcionou bem e foi o preferido do jogador. Não é preciso ter liberado Aukbar nem vencido Medusa para treinar perto de Skure.'}</p>
        <p class="cb-irs"><a class="cb-ir" href="#cap09">${en ? 'Chapter 09' : 'Capítulo 09'}</a><a class="cb-ir" href="#p09-05">${en ? 'Step 09.05: training at Skure' : 'Passo 09.05: treino em Skure'}</a><a class="cb-ir" href="${atlas}">${en ? 'Skure in the Atlas' : 'Skure no Atlas'}</a><a class="cb-ir" href="#p11-01">${en ? 'Step 11.01 in the walkthrough' : 'Passo 11.01 no detonado'}</a></p>
      </div>
      <ol class="cb-passos">${Q.FARM.map(f => `<li>${esc(L(f))}</li>`).join('')}</ol>
      <div class="cb-porque">
        <p><b>${en ? 'Why not at the start?' : 'Por que não no começo?'}</b> ${en ? 'Crystals cost thousands of meseta, the party is incomplete and gear is limited.' : 'Os cristais custam milhares de mesetas, o grupo está incompleto e o equipamento é limitado.'}</p>
        <p><b>${en ? 'Why not at the end?' : 'Por que não no fim?'}</b> ${en ? 'You risk losing shop access or a weapon category. We have not confirmed exactly when the shops close; do it before the final stretch.' : 'Há risco de perder acesso às lojas ou uma categoria de arma. Não confirmamos o ponto exato em que as lojas fecham; faça antes da reta final.'}</p>
      </div>
    </section>

    <section class="cb-sec" id="cb-executar" aria-labelledby="cb-executar-h">
      ${placa('cb-executar', en ? 'Doing a harmony without waste' : 'Uma harmonia sem desperdício')}
      <ol class="cb-passos">${Q.EXECUTAR.map(f => `<li>${esc(L(f))}</li>`).join('')}</ol>
    </section>

    <section class="cb-sec" id="cb-calc" aria-labelledby="cb-calc-h">
      ${placa('cb-calc', en ? 'Shopping calculator' : 'Calculadora de compras')}
      <p class="sec-lead">${en ? 'Pick the classes you will train now. The calculator works from the recommended route; prices are those of the Camineet shop. Nothing is saved.' : 'Escolha as classes que vai treinar agora. A conta usa a rota recomendada e os preços da loja de Camineet. Nada fica salvo.'}</p>
      <div id="cb-calc-box">${calc()}</div>
    </section>

    <section class="cb-sec" id="cb-cristais" aria-labelledby="cb-cristais-h">
      ${placa('cb-cristais', en ? 'Crystals and durability' : 'Cristais e durabilidade')}
      <div class="scroll"><table class="cb-tab">
        <thead><tr><th>${en ? 'Patch v3.02' : 'Patch v3.02'}</th><th>${en ? 'Old alias' : 'Alias antigo'}</th><th>${en ? 'Function' : 'Função'}</th><th>${en ? 'Japanese' : 'Japonês'}</th><th>${en ? 'Meseta' : 'Mesetas'}</th><th>${en ? 'Twin pair' : 'Par igual'}</th><th>${en ? 'Evidence' : 'Evidência'}</th></tr></thead>
        <tbody>${Q.CRISTAIS.map(c => `<tr><td>${gema(c)}</td><td>${esc(c.alias)}</td><td>${esc(L(c.funcao))}</td><td lang="ja">${c.jp}</td><td class="cb-num">${fmt(c.preco)}</td><td>${Q.GEMEOS[c.id] ? esc(Q.GEMEOS[c.id]) : (en ? 'none documented' : 'nenhuma documentada')}</td><td class="${c.pendente ? 'cb-pend' : ''}">${esc(L(c.evid))}</td></tr>`).join('')}</tbody>
      </table></div>
      <p class="cb-nota">${en ? 'One of each costs 36,000 meseta at Camineet. Crystals can also add properties to regular attacks; that does not replace performing a harmony. Do not confuse crystals with accessories such as the Healing Ring.' : 'Um de cada custa 36.000 mesetas em Camineet. Cristais também podem dar propriedades ao ataque comum; isso não substitui executar uma harmonia. Não confunda cristais com acessórios como o Healing Ring.'}</p>
      <h3 class="cb-h3">${en ? 'Durability: historical reports' : 'Durabilidade: relatos históricos'}</h3>
      <div class="scroll"><table class="cb-tab"><tbody>${Q.DURA.map(([a, b]) => `<tr><th scope="row">${esc(L(a))}</th><td>${esc(L(b))}</td></tr>`).join('')}</tbody></table></div>
      <p class="cb-nota">${en ? 'These come from a Japanese site (Sunpillar, 2006): hypotheses about wear for our patch, not our own measurements. A crystal that was already used may break sooner; there is no fixed number of uses. For other elemental harmonies, the guide suggests putting the matching element on top, so the lower one lasts two uses instead of one; do not generalise to every recipe.' : 'Vêm de um site japonês (Sunpillar, 2006): hipóteses de desgaste para o nosso patch, não medições nossas. Um cristal já usado pode quebrar antes; não há número fixo de usos. Para outras harmonias elementais, o guia sugere o cristal do elemento em cima, e o de baixo duraria dois usos em vez de um; não generalize para todas as receitas.'}</p>
    </section>

    <section class="cb-sec" id="cb-chefes" aria-labelledby="cb-chefes-h">
      ${placa('cb-chefes', en ? 'Boss warnings: not part of the training' : 'Alertas de chefe: fora do treino')}
      <div class="cb-chefes">${Q.CHEFES.map(b => `<article class="cb-chefe"><p class="cb-pts">${b.pts} ${en ? 'pts' : 'pts'}</p><h3>${achLink(b.ach)}</h3><p class="cb-chefe-n"><a href="#bst-${b.bicho}">${esc(b.chefe)}</a> · <a href="#${b.passo}">${en ? 'step' : 'passo'} ${b.passo.slice(1).replace('-', '.')}</a></p><p>${esc(L(b.regra))}</p></article>`).join('')}</div>
      <p class="cb-nota">${en ? 'These points are separate from the 32 of the class achievements. Save normally before each boss and check the official condition. Do not spend boss crystals on training. Paralysis is not guaranteed: check the enemy\'s status before the final blow.' : 'Esses pontos não entram nos 32 das conquistas de classe. Salve normalmente antes de cada chefe e confira a condição oficial. Não gaste no treino os cristais do chefe. A paralisia não é garantida: confira o estado do inimigo antes do golpe final.'}</p>
    </section>

    <section class="cb-sec" id="cb-bgd" aria-labelledby="cb-bgd-h">
      ${placa('cb-bgd', en ? 'A Behavioral Game Design reading' : 'Leitura de Behavioral Game Design')}
      <div class="cb-bgd">
        <p>${en
          ? 'Collabo builds a combinatorial repertoire under stimulus control: the weapon and the equipped stones signal which actions are available. The bench at the top of this page is that signal made visible. Performing a harmony can produce damage, healing or control of the enemy; at the same time, breakage is a cost of acting and creates future demand for replacements.'
          : 'O Collabo monta um repertório combinatório sob controle de estímulos: a arma e as pedras equipadas sinalizam quais ações estão disponíveis. A bancada no topo desta página é esse sinal tornado visível. Executar uma harmonia pode produzir dano, cura ou controle do adversário; ao mesmo tempo, a quebra é um custo de agir e cria demanda futura por reposição.'}</p>
        <p>${en
          ? 'Grinding turns ordinary victories into resources for new attempts. The achievements add consequences from outside the story and favour variation: weapons and techniques that would be dropped after an upgrade come back into use. This is a functional interpretation, not experimental proof that achievements reinforce every player\'s behaviour.'
          : 'O farm converte vitórias comuns em recursos para novas tentativas. As conquistas acrescentam consequências de fora da história e favorecem a variação: armas e técnicas que seriam abandonadas depois de um upgrade voltam a ser usadas. É uma interpretação funcional, não prova experimental de que as conquistas reforçam o comportamento de todo jogador.'}</p>
        <p class="cb-irs"><a class="cb-ir" href="#bgd" data-bgd="BGD-011">BGD-011 · ${en ? 'Collabos: combinations and restrictions' : 'Collabos: combinações e restrições'}</a></p>
      </div>
    </section>

    <section class="cb-sec" id="cb-evid" aria-labelledby="cb-evid-h">
      ${placa('cb-evid', en ? 'Evidence and disagreements' : 'Evidências e divergências')}
      <p class="sec-lead">${en
        ? 'In the reference run, the player confirmed all eight unlocks (32 points) after training character by character on Dezoris. We have no per-action log, total cost, full slot order or breakage count, and the RA account was not checked independently in this review. The pairs and classes in the bench match Bokokun\'s list, checked on 28/11/2026.'
        : 'Na jogatina de referência, o jogador confirmou os oito desbloqueios (32 pontos) depois de treinar personagem por personagem em Dezoris. Não temos registro de cada execução, custo total, ordem completa dos slots nem contagem de quebras, e a conta RA não foi conferida de forma independente nesta revisão. Os pares e classes da bancada batem com a lista de Bokokun, conferida em 28/11/2026.'}</p>
      <ul class="cb-div">${Q.DIVERGENCIAS.map(d => `<li>${esc(L(d))}</li>`).join('')}</ul>
      <h3 class="cb-h3">${en ? 'Sources' : 'Fontes'}</h3>
      <ul class="cb-fts">${Q.FONTES.map(([n, u, d]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(L(n))} ↗</a>` : `<b>${esc(L(n))}</b>`}<span>${esc(L(d))}</span></li>`).join('')}</ul>
    </section>
  </div>`;
}

/* ---------------------------------------------------- interação */
function atualizaBancada(){
  const h = document.getElementById('cb-hex'), p = document.getElementById('cb-painel'), s = document.getElementById('cb-seletor');
  if(h) h.innerHTML = hexSVG(); if(p) p.innerHTML = painelHarm(); if(s) s.innerHTML = seletorClasses();
}
function escolheCristal(id){
  if(!S.a || S.b){ S.a = id; S.b = null; S.harm = null; }
  else if(S.a === id){ S.a = null; }
  else { S.b = id; const h = parDe(S.a, S.b); S.harm = h ? h.id : null; }
  atualizaBancada();
}
function liga(sec){
  sec.addEventListener('click', e => {
    const h = e.target.closest('[data-cbh]'), c = e.target.closest('[data-cbc]'), k = e.target.closest('[data-cbk]'), q = e.target.closest('[data-cbcalc]');
    if(c){ escolheCristal(c.dataset.cbc); return; }
    if(h){ S.harm = h.dataset.cbh; S.a = S.b = null; if(h.dataset.cbk2) S.classe = h.dataset.cbk2; atualizaBancada();
      if(!h.closest('.cb-bancada')) document.getElementById('cb-bancada').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'}); return; }
    if(k){ S.classe = k.dataset.cbk || null; atualizaBancada(); return; }
    if(q){ const id = q.dataset.cbcalc; S.calc.has(id) ? S.calc.delete(id) : S.calc.add(id); document.getElementById('cb-calc-box').innerHTML = calc(); return; }
  });
  sec.addEventListener('keydown', e => {
    if(e.key !== 'Enter' && e.key !== ' ') return;
    const g = e.target.closest('g[data-cbh], g[data-cbc]'); if(!g) return;
    e.preventDefault(); g.dispatchEvent(new MouseEvent('click', {bubbles:true}));
    setTimeout(() => { const sel = g.dataset.cbc ? `[data-cbc="${g.dataset.cbc}"]` : `[data-cbh="${g.dataset.cbh}"]`; const n = document.querySelector('#cb-hex ' + sel); if(n) n.focus(); }, 0);
  });
  sec.addEventListener('change', e => { const f = e.target.closest('[data-cbf]'); if(!f) return; S[f.dataset.cbf] = f.value; document.getElementById('cb-mat').innerHTML = matriz(); });
}

window.renderCollabo = function(ctx){
  ({lang, L, esc, placa, achSlug} = ctx);
  const sec = document.getElementById('collabo-sec'); if(!sec || !window.COLLABO) return;
  sec.innerHTML = pagina();
  if(!sec.dataset.ligado){ sec.dataset.ligado = '1'; liga(sec); }
};
})();
