// BGRE-07 · Detonados CRIACOM Vol. 07 · modelos didáticos autorais (não são código de MGSV).
// Funções puras: nenhuma lê ou grava estado do visitante. null = ND (não documentado).
const finite = Number.isFinite;
const bool = x => typeof x === 'boolean';
export const scale = t => finite(t) && t > 0 ? Math.max(1,t/600) : null;
export function rank(score,{rated=true,capA=false}={}){
  if(!bool(rated)||!bool(capA)||!finite(score)||!rated)return null;
  if(score>=130000&&!capA)return 'S';
  return score>=100000?'A':score>=60000?'B':score>=30000?'C':score>=10000?'D':'E';
}
export function score(x){
  const k=scale(x.referenceSeconds);
  if(k===null||!finite(x.base)||!['noKills','noCombatAlert','noReflex','noRetries','rated','capA'].every(a=>bool(x[a])))return null;
  const bonuses={'SC-01':x.noKills?5000:0,'SC-02':x.noKills&&x.noCombatAlert&&x.noReflex?20000*k:0,'SC-03':x.noCombatAlert?5000*k:0,'SC-04':x.noReflex?10000:0,'SC-05':x.noRetries?5000*k:0};
  const raw=x.base+Object.values(bonuses).reduce((a,b)=>a+b,0);
  if(!finite(raw))return null;
  const total=x.clamp===true?Math.max(-999999,Math.min(999999,raw)):raw;
  return {k,bonuses,total,rank:rank(total,{rated:x.rated,capA:x.capA}),rated:x.rated,capA:x.capA,partial:true};
}
export function firstDeath(deaths,t,perfectPossible){
  const k=scale(t); if(!Number.isInteger(deaths)||deaths<0||k===null||!bool(perfectPossible))return null;
  const potential=5000+(perfectPossible?20000*k:0);
  return {possible:deaths===0?potential:0,marginal:deaths===1?-potential:0,scope:'elegibilidade dos dois bônus, não pontos debitados'};
}
export const names=['PUMA','BEAR','OCTOPUS','MANTIS','BEE','SCORPION','PIRANHA','DOBERMAN','RAVEN','WOLF','SHARK','ORCA','SPIDER','BUTTERFLY','HOUND','HOG','OSTRICH','TORTOISE','HAWK','WHALE'];
export function codename({progressed,assistance,window}){
  if(!bool(progressed))return null;
  if(!progressed)return {name:'CHICK',branch:1};
  if(!bool(assistance))return null;
  if(assistance)return {name:'CHICKEN',branch:2};
  if(!Array.isArray(window)||window.length!==3)return null;
  if(!window.every(r=>r&&bool(r.perfect)))return null;
  if(window.every(r=>r.perfect))return {name:'FOXHOUND',branch:3};
  if(!window.every(r=>bool(r.simple)))return null;
  if(window.every(r=>r.simple))return {name:'FOX',branch:4};
  if(!window.every(r=>Number.isInteger(r.headshots)&&r.headshots>=0&&Array.isArray(r.counts)&&r.counts.length===20&&r.counts.every(n=>Number.isInteger(n)&&n>=0&&n<=255)))return null;
  const totals=names.map((_,i)=>window.reduce((a,r)=>a+r.counts[i],0));
  const ratio=window.reduce((a,r)=>a+r.headshots,0)/Math.max(1,totals.reduce((a,b)=>a+b,0));
  if(ratio>=.9)return {name:'EAGLE',branch:5,totals,ratio};
  const max=Math.max(...totals), winners=names.filter((_,i)=>totals[i]===max);
  return {name:winners.length===1?winners[0]:'BAT',branch:6,totals,ratio,winners};
}
export function advance(window,record,eligible){if(!Array.isArray(window)||window.length!==3||!bool(eligible))return null;return eligible?[window[1],window[2],record]:window.slice();}
export function newPiece(owned,eligible){if(owned===true||eligible===false)return false;if(owned===false&&eligible===true)return true;return null;}
export function accumulate(events){
  if(!Array.isArray(events))return null;
  const out={heroism:0,demon:0,heroismUnknown:0,demonUnknown:0};
  for(const ev of events){for(const key of ['heroism','demon']){if(finite(ev?.[key]))out[key]+=ev[key];else out[key+'Unknown']++;}}
  return out;
}
export function recruit({n,p,q=null,cost,seconds,eligible}){
  if(!bool(eligible))return null;
  if(!eligible)return {available:false};
  if(!Number.isInteger(n)||n<0||!finite(p)||p<0||p>1||(q!==null&&(!finite(q)||q<0||q>1))||!finite(cost)||cost<0||!finite(seconds)||seconds<0)return null;
  return {available:true,totalCost:n*cost,totalTime:n*seconds,expectedSuccess:n*p,expectedActive:q===null?null:n*p*q,costPerSuccess:n>0&&p>0?cost/p:null,costPerActive:n>0&&p>0&&q!==null&&q>0?cost/(p*q):null};
}
export function knownRatio(num,den){return finite(num)&&finite(den)&&den>0&&num>=0&&num<=den?num/den:null;}

// ───────────────────────── Extensões do site (Vol. 07) ─────────────────────────
// Estados por célula (LAB-04/06). Símbolo + texto: a cor nunca é a única informação.
export const ESTADOS = {
  disp:   {sym:'●', rot:'disponível'},
  indisp: {sym:'✕', rot:'perde'},
  ja:     {sym:'✕', rot:'já perdido'},
  cond:   {sym:'◐', rot:'depende'},
  nao:    {sym:'—', rot:'não se aplica'},
  nd:     {sym:'?', rot:'sem dado'}
};
export const ESCALAS = [
  {id:'evento',    rot:'Agora',                   sub:'evento'},
  {id:'missao',    rot:'Fim da missão',           sub:'missão'},
  {id:'janela',    rot:'Últimas três missões',    sub:'janela móvel'},
  {id:'campanha',  rot:'Campanha',                sub:'organização e contadores'},
  {id:'narrativa', rot:'Narrativa', sub:'hipótese'}
];
export const RESPOSTAS = {
  evitar:     'Evitar',
  eliminar:   'Eliminar',
  neutralizar:'Neutralizar',
  extrair:    'Capturar (Fulton)'
};
const C = (sis,estado,texto,refs=[],hip=false)=>({sis,estado,texto,refs,hip});

// Cenário padrão: inimigo comum potencialmente recrutável, sem alertas, missão avaliada,
// bônus não letais ainda elegíveis, recursos disponíveis. extracaoSucesso: true|false|null (ND).
export const CENARIO_PADRAO = Object.freeze({bonusElegivel:true, avaliada:true, extracaoSucesso:null});

export function matriz(resposta, cond = CENARIO_PADRAO){
  if(!(resposta in RESPOSTAS)) return null;
  const c = {...CENARIO_PADRAO, ...cond};
  if(typeof c.bonusElegivel!=='boolean'||typeof c.avaliada!=='boolean'||![true,false,null].includes(c.extracaoSucesso)) return null;
  const letal = resposta==='eliminar', viva = resposta==='neutralizar'||resposta==='extrair';
  const ext = resposta==='extrair', ok = ext && c.extracaoSucesso===true, falhou = ext && c.extracaoSucesso===false;
  const bonus = resposta==='eliminar'
    ? (c.bonusElegivel
        ? C('Bônus sem mortes','indisp','No Kills (5.000) e Perfect Stealth, No Kills (20.000 × k) deixam de estar disponíveis. Não é desconto de pontos já recebidos.',['ECP-001','SC-01','SC-02','F04'])
        : C('Bônus sem mortes','ja','Já estavam indisponíveis por uma morte anterior: esta morte não os retira de novo. Outros efeitos podem ocorrer.',['SC-01','SC-02','F14']))
    : (c.bonusElegivel
        ? C('Bônus sem mortes','disp','No Kills e Perfect Stealth, No Kills continuam possíveis (demais critérios satisfeitos por estipulação).',['ECP-007','SC-01','SC-02'])
        : C('Bônus sem mortes','ja','Já indisponíveis por morte anterior; esta resposta não os restaura.',['SC-01','SC-02']));
  const rank = !c.avaliada
    ? C('Rank','nao','Missão sem avaliação: rank não aplicável (não é zero, nem E).',['F14'])
    : letal
      ? C('Rank','cond','S continua possível por outros critérios: no caso documental F04, sem os dois bônus, 144.547 ≥ 130.000.',['F04','SC-01'])
      : C('Rank','cond','Depende da pontuação total da missão; não se deduz de um único evento.',['F04','F14']);
  const neutr = resposta==='evitar'
    ? C('Neutralização','nao','Nenhuma neutralização é contabilizada.',['ECP-006','SC-07'])
    : C('Neutralização','cond','Pode contribuir +200 (SC-07), o mesmo coeficiente-base para letal e não letal, sujeito a condições e limites.',['SC-07','F15']);
  const codename = resposta==='evitar'
    ? C('Codename','nao','Não acrescenta contagem a nenhuma classe. O título depende de três registros e da precedência.',['F14','F22'])
    : letal
      ? C('Codename','cond','Pode somar a uma classe letal conforme o método (ex.: MANTIS, BEE, WOLF). Um evento isolado não define título.',['ECP-014','F14','F22'])
      : C('Codename','cond','Pode somar a uma classe não letal conforme o método (PUMA, BEAR, OCTOPUS). Um evento isolado não define título.',['ECP-013','F14','F22']);
  let evHD, rec, her, dem;
  if(resposta==='evitar'){
    evHD=C('Evento H/D','nao','Nenhum evento de Heroism/Demon Points modelado.',['F14b']);
    rec=C('Recrutamento','nao','Nenhum recruta produzido; o alvo segue ativo e poderá ser outra oportunidade.',['ECP-006']);
    her=C('Heroism','nd','Não modelado para esta resposta.',['F14b']); dem=C('Demon Points','nd','Não modelado para esta resposta.',['F14b']);
  } else if(letal){
    evHD=C('Evento H/D','disp','HD-01 · morte contabilizada de inimigo comum.',['HD-01','F14b']);
    rec=C('Recrutamento','indisp','Este indivíduo não poderá ser recrutado.',['ECP-001']);
    her=C('Heroism','disp','+0 neste evento (HD-01). Parcela do modelo, não saldo.',['HD-01']);
    dem=C('Demon Points','disp','+60 (HD-01). Parcela do modelo, não saldo de save.',['HD-01','F14b']);
  } else if(!ext){
    evHD=C('Evento H/D','nd','Delta não inferido para uma neutralização isolada.',['F14b']);
    rec=C('Recrutamento','cond','Possível se houver extração posterior bem-sucedida. Sono e inconsciência podem cessar.',['ECP-002','ECP-003','ECP-005','F02']);
    her=C('Heroism','nd','Não modelado sem evento contabilizado.',['F14b']); dem=C('Demon Points','nd','Não modelado sem evento contabilizado.',['F14b']);
  } else if(ok){
    evHD=C('Evento H/D','disp','HD-07 · recuperação de inimigo comum vivo, sem estado crítico.',['HD-07','F14b']);
    rec=C('Recrutamento','cond','Ingresso possível, não garantido: lotação, estado e alocação ainda decidem o ingresso ativo.',['ECP-005','ECP-020','ECP-022']);
    her=C('Heroism','disp','+0 (HD-07).',['HD-07']); dem=C('Demon Points','disp','−30 (HD-07). Parcela do modelo, não saldo.',['HD-07','F14b']);
  } else if(falhou){
    evHD=C('Evento H/D','nd','Extração fracassada: HD-02 é provisório e não é aplicado por padrão.',['HD-02','F08','F21']);
    rec=C('Recrutamento','indisp','Sem ingresso por esta tentativa.',['ECP-019']);
    her=C('Heroism','nd','ND (HD-02 provisório).',['HD-02']); dem=C('Demon Points','nd','ND (HD-02 provisório, desligado).',['HD-02']);
  } else {
    evHD=C('Evento H/D','nd','Resultado da extração não confirmado: nenhum delta aplicado.',['F14b']);
    rec=C('Recrutamento','nd','Depende do resultado da tentativa, ainda não confirmado.',['ECP-019']);
    her=C('Heroism','nd','ND até o resultado da extração.',['HD-07']); dem=C('Demon Points','nd','ND até o resultado da extração.',['HD-07']);
  }
  const imediata = {
    evitar:     C('Consequência imediata','disp','Prosseguimento; o soldado permanece ativo no ambiente.',['ECP-006']),
    eliminar:   C('Consequência imediata','disp','Ameaça removida localmente.',['ECP-001']),
    neutralizar:C('Consequência imediata','disp','Interrupção temporária da atividade do soldado.',['ECP-002','ECP-003']),
    extrair:    C('Consequência imediata','cond','Tentativa de extração: consome recurso; o resultado depende do alvo, do clima e do apoio.',['ECP-005','ECP-019','F02'])
  }[resposta];
  const narr = {
    evitar:     C('Narrativa','cond','Hipótese: uma história de jogar em que inimigos são contornados, não incorporados.',['H07'],true),
    eliminar:   C('Narrativa','cond','Hipótese: esta pessoa deixa de poder participar de relações futuras com a organização.',['H07'],true),
    neutralizar:C('Narrativa','cond','Hipótese: um alvo preservado continua podendo virar recurso.',['H02','H07'],true),
    extrair:    C('Narrativa','cond','Hipótese: um recruta pode entrar numa história de gestão (seleção, alocação, contrato).',['H07','H09'],true)
  }[resposta];
  return {resposta, cenario:c, escalas:{
    evento:[imediata, neutr, evHD],
    missao:[bonus, rank],
    janela:[codename],
    campanha:[rec, her, dem],
    narrativa:[narr]
  }};
}

// Compara duas respostas por escala; descreve mudanças em palavras, sem somar unidades.
export function comparar(a, b, cond){
  const A = matriz(a,cond), B = matriz(b,cond);
  if(!A||!B) return null;
  const mud = [];
  for(const e of ESCALAS){
    A.escalas[e.id].forEach((ca,i)=>{
      const cb = B.escalas[e.id][i];
      if(ca.estado!==cb.estado || ca.texto!==cb.texto) mud.push({escala:e.id, sis:ca.sis, de:ca.estado, para:cb.estado});
    });
  }
  return mud;
}

// E-03: microcomponente de elegibilidade (0/1/2 mortes). Bônus POSSÍVEIS, não pontos debitados.
export function trilhaMortes(t=600, perfeitoPossivel=true){
  const r = [0,1,2].map(d=>firstDeath(d,t,perfeitoPossivel));
  if(r.some(x=>x===null)) return null;
  return r.map((x,d)=>({mortes:d, possiveis: d===0 ? x.possible : 0, marginal: x.marginal}));
}

// LAB-02: trilha de decisão do classificador (ordem de precedência do script comunitário).
export function trilhaCodename(ctx){
  const res = codename(ctx);
  const passos = [
    {id:'CHICK',    q:'Marco inicial ainda não atingido?'},
    {id:'CHICKEN',  q:'Assistência corrente?'},
    {id:'FOXHOUND', q:'Três registros com flag "perfeito"?'},
    {id:'FOX',      q:'Três registros com flag "simples"?'},
    {id:'EAGLE',    q:'Headshots ÷ neutralizações ≥ 0,9?'},
    {id:'MAX',      q:'Uma única classe com contagem máxima?'},
    {id:'BAT',      q:'Empate no máximo?'}
  ];
  if(!res) return {res:null, passos:passos.map(p=>({...p, st:'nd'}))};
  const parada = res.branch; // 1..6 ; 6 = máximo ou BAT
  return {res, passos: passos.map((p,i)=>{
    const n=i+1;
    if(n<parada && !(parada===6 && n===6)) return {...p, st:'nao'};
    if(parada===6){ if(n===6) return {...p, st: res.name==='BAT'?'nao':'sim'}; if(n===7) return {...p, st: res.name==='BAT'?'sim':'fora'}; }
    if(n===parada) return {...p, st:'sim'};
    return {...p, st:'fora'};
  })};
}

// LAB-07 contexto (FT-08/09): anotações textuais, nunca inferência de ingresso, nível ou imunidade.
export function contextoRecruta({capacidade='desconhecida', atributos='nd', relevancia='nd', contrato=false}={}){
  const notas = [];
  if(capacidade==='lotada') notas.push(atributos==='alto'
    ? 'Departamento lotado e atributos altos: substituição possível. O ingresso e o nível da unidade não são imputados.'
    : 'Departamento lotado: o novo integrante pode aguardar ou substituir alguém; nada é imputado automaticamente.');
  if(capacidade==='vaga') notas.push('Há vaga: o ingresso ativo continua condicionado a estado e alocação.');
  if(capacidade==='desconhecida') notas.push('Capacidade desconhecida (ND): sem previsão de ingresso.');
  if(relevancia==='sim') notas.push('Relevante para um projeto: pode tornar a captura mais pertinente, sem converter atributo em nível.');
  if(relevancia==='nd') notas.push('Relevância para projeto: ND.');
  if(contrato) notas.push('Contrato permanente protege contra desligamento automático. Não é imunidade a perdas operacionais ou narrativas.');
  return notas;
}

// LAB-08: dois percursos fictícios convergem num contexto abstrato. Nenhuma emoção, escore ou spoiler.
export const TRAJETORIAS = {
  A:{rot:'Percurso A', foco:'prioriza recrutar e administrar pessoal',
     etapas:['Procura alvos com atributos úteis','Extrai, aloca e às vezes protege com contrato','Acompanha a equipe entre missões']},
  B:{rot:'Percurso B', foco:'prioriza concluir missões, com pouca administração',
     etapas:['Atravessa as áreas pelo caminho mais curto','Extrai quando o objetivo exige','Deixa a alocação no automático']}
};
export function narrativa({trajetoria, alternativas='nd', alteracao='nd', avaliacao='nd', recrutas=null}={}){
  if(!(trajetoria in TRAJETORIAS)) return null;
  if(!['multiplas','restritas','nd'].includes(alternativas)||!['ameaca','perda','nenhuma','nd'].includes(alteracao)||!['presente','ausente','nd'].includes(avaliacao)) return null;
  if(recrutas!==null && !(Number.isInteger(recrutas)&&recrutas>=0)) return null;
  const T = TRAJETORIAS[trajetoria];
  const opcoes = [
    {r:'Neutralizar', disponivel: alternativas!=='restritas'},
    {r:'Extrair',     disponivel: alternativas!=='restritas'},
    {r:'Evitar',      disponivel: alternativas!=='restritas'},
    {r:'Resposta exigida pelo contexto', disponivel: true}
  ].map(o=>({...o, rotulo: alternativas==='nd' && o.r!=='Resposta exigida pelo contexto' ? 'ND' : o.disponivel ? 'disponível' : 'indisponível (não emitida)'}));
  const recursos = alteracao==='perda' ? 'perda confirmada de recursos acumulados'
                 : alteracao==='ameaca' ? 'recursos ameaçados; nenhuma perda descontada'
                 : alteracao==='nenhuma' ? 'recursos inalterados' : 'ND';
  return {
    evento: 'Contexto X: evento ficcional abstrato (não reproduz episódio do jogo)',
    antes: {A: T.etapas[0], R: T.etapas[1], C: T.etapas[2]},
    recrutas: recrutas===null ? 'ND' : `${recrutas} recruta${recrutas===1?'':'s'} confirmado${recrutas===1?'':'s'} (parâmetro fictício)`,
    opcoes, recursos,
    rank: avaliacao==='ausente' ? 'não aplicável' : avaliacao==='presente' ? 'avaliação formal presente' : 'ND',
    dimensoes: [
      {id:'alternativas', t: alternativas==='restritas' ? 'O contexto restringe alternativas antes disponíveis.' : alternativas==='multiplas' ? 'As alternativas habituais continuam disponíveis.' : 'Alternativas: ND.'},
      {id:'instrumental', t: trajetoria==='A' ? 'Relação instrumental com recursos: extensa (o percurso investiu em captura e gestão).' : 'Relação instrumental com recursos: estreita (pouca gestão).'},
      {id:'identificacao', t: trajetoria==='A' ? 'Identificação individual: possível (seleção, alocação, contratos).' : 'Identificação individual: pouca oportunidade registrada.'},
      {id:'avaliacao', t: avaliacao==='ausente' ? 'Sem avaliação formal: rank não aplicável.' : avaliacao==='presente' ? 'Avaliação formal presente.' : 'Avaliação formal: ND.'}
    ],
    limites: 'Não inferir afeto, reação, moralidade ou efeito causal. Ameaça não equivale a perda confirmada. Perda imposta pelo roteiro não recebe rótulo automático de punição.'
  };
}
