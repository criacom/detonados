/* Cabeçalho: banco de fundos de Algol (um por planeta, em ciclo) e personagem em primeiro plano.
   Só imagens e CSS: nada de WebGL, para o fundo aparecer em qualquer navegador e placa de vídeo.
   Sem rede além dos arquivos locais, sem armazenamento. Com movimento reduzido, o fundo fica parado
   e só troca quando o leitor escolhe um planeta. */
(function(){
  'use strict';
  // Banco de personagens em primeiro plano: vem dos dados (fundos.py, lista ATORES). Cada aba abre o próximo, em ciclo.
  // Só transformações 2D no banner: o Safari desenha camadas 3D por cima de elementos com z-index maior.
  var DADOS = window.DETONADO_DATA || {};
  var ATORES = (DADOS.atores && DADOS.atores.length) ? DADOS.atores
    : [{id:'lutz', src:'assets/img/topo/lutz-1.gif', alt:{pt:'Lutz de costas, olhando o mapa da cidade', en:'Lutz seen from behind, looking at the town map'}}];
  // pré-carrega os demais personagens para a troca de aba não piscar
  for(var a = 1; a < ATORES.length; a++){ var pre = new Image(); pre.src = ATORES[a].src; }
  // O banco de fundos vem dos dados (fundos.py). Para somar um fundo, acrescente-o lá e rode o gerador.
  var FUNDOS = DADOS.fundos || [];
  var DUR = 16000;                       // tempo de cada fundo na tela, em ms (é também a duração do sobrevoo)
  var idx = 0, idxAtor = -1, atual = null;

  function reduzido(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

  function mount(host){
    if(atual) atual.parar();
    var palco = host.querySelector('.tb-fundo'), pips = host.querySelectorAll('[data-tbf]'), rot = host.querySelector('.tb-lugar-nome');
    if(!palco || !FUNDOS.length) return;
    var reduz = reduzido(), timer = 0, vivo = true;
    palco.innerHTML = FUNDOS.map(function(f, i){
      return '<div class="tb-slide pl-' + f.planeta + '" data-i="' + i + '" style="--foco:' + f.foco + '"><img src="' + f.src + '" alt="" decoding="async"' + (i ? ' loading="lazy"' : '') + '></div>';
    }).join('') + '<span class="tb-tinta"></span><span class="tb-scan"></span><span class="tb-luz"></span>';
    var slides = palco.querySelectorAll('.tb-slide');
    function lang(){ return /^en/.test(document.documentElement.lang) ? 'en' : 'pt'; }
    // sobrevoo: desce do trecho voo[0] ao voo[1] do mapa, em pixels calculados aqui (sem variáveis em @keyframes)
    function voa(k, anima){
      var img = slides[k].querySelector('img'), f = FUNDOS[k], v = f.voo || [0, 1];
      if(!img.complete || !img.naturalWidth){ img.onload = function(){ img.onload = null; if(k === idx) voa(k, anima); }; return; }
      var curso = Math.max(0, img.offsetHeight - palco.offsetHeight);
      var y0 = -Math.round(curso * v[0]), y1 = -Math.round(curso * v[1]);
      img.style.transition = 'none';
      img.style.transform = 'translate(0,' + (anima ? y0 : Math.round((y0 + y1) / 2)) + 'px)';
      if(!anima) return;
      void img.offsetWidth;
      img.style.transition = 'transform ' + (DUR + 1600) + 'ms linear';
      img.style.transform = 'translate(0,' + y1 + 'px)';
    }
    function mostra(i, trocou){
      idx = (i + FUNDOS.length) % FUNDOS.length;
      for(var k = 0; k < slides.length; k++) slides[k].classList.toggle('on', k === idx);
      voa(idx, !reduz);
      for(var j = 0; j < pips.length; j++) pips[j].setAttribute('aria-pressed', String(+pips[j].dataset.tbf === idx));
      var f = FUNDOS[idx];
      if(rot) rot.textContent = f.lugar[lang()] || f.lugar.pt;
      host.dataset.planeta = f.planeta;
      if(trocou) palco.classList.add('troca'), setTimeout(function(){ palco.classList.remove('troca'); }, 1400);
    }
    function agenda(){ clearTimeout(timer); if(!reduz && vivo && !document.hidden) timer = setTimeout(function(){ mostra(idx + 1, true); agenda(); }, DUR); }
    function escolhe(e){ var b = e.target.closest('[data-tbf]'); if(!b) return; mostra(+b.dataset.tbf, true); agenda(); }
    function visivel(){ if(document.hidden) clearTimeout(timer); else agenda(); }
    function mover(e){ var r = host.getBoundingClientRect(); host.style.setProperty('--mx', (((e.clientX - r.left) / r.width) - .5).toFixed(3)); }
    function redimensiona(){ voa(idx, false); }
    host.addEventListener('click', escolhe);
    window.addEventListener('resize', redimensiona);
    document.addEventListener('visibilitychange', visivel);
    if(!reduz) host.addEventListener('pointermove', mover);
    function preso(){ host.classList.toggle('preso', window.scrollY > 140); }
    window.addEventListener('scroll', preso, {passive:true}); preso();
    mostra(idx, false); agenda();
    atual = { parar: function(){ vivo = false; clearTimeout(timer); host.removeEventListener('click', escolhe); host.removeEventListener('pointermove', mover); document.removeEventListener('visibilitychange', visivel); window.removeEventListener('scroll', preso); window.removeEventListener('resize', redimensiona); } };
  }

  // Escolhe o personagem pela aba: cada aba aponta para um personagem (em ciclo).
  function escolher(ordemPagina, lang){
    var host = document.getElementById('topo'); if(!host) return;
    var el = host.querySelector('.tb-ator'); if(!el) return;
    var i = ((ordemPagina % ATORES.length) + ATORES.length) % ATORES.length, a = ATORES[i];
    var img = el.querySelector('img'); if(!img) return;
    img.alt = a.alt[lang === 'en' ? 'en' : 'pt'];
    if(i !== idxAtor || !img.getAttribute('src')){ idxAtor = i; if(img.getAttribute('src') !== a.src) img.src = a.src; }
    img.style.transform = a.dx ? 'translateX(' + a.dx + '%)' : '';
    el.classList.remove('tb-troca'); void el.offsetWidth; el.classList.add('tb-troca');
    el.dataset.ator = a.id;
  }

  window.TopoFX = { mount: mount, escolher: escolher, atores: ATORES, fundos: FUNDOS };
})();
