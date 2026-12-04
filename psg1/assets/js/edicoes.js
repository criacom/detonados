/* edicoes.js — componentes extras do volume:
   1. Palco de comparação entre edições (Master System 1987 → PS2 2003 → Switch 2018), com transição em mosaico ao passar o mouse.
   2. Mapa do sistema Algol em pergaminho, inspirado no painel lateral do SEGA AGES (Switch).
   Expõe window.EDX = {palco, mapaSVG, planetasDoCapitulo}. Não depende do app.js. */
(function(){
'use strict';
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cache = {};
function carrega(src){
  if(cache[src]) return cache[src];
  return cache[src] = new Promise(ok => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
}

/* ------------------------------------------------------------------ palco */
function palco(box, opts){
  /* opts: {eds:{ms:{src,pixel,crt,destaque}, ps2:{…}, sw:{…}}, ordem:['ms','ps2','sw'], rotulo:k=>txt, aoMudar:k=>{} } */
  const cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  const off = document.createElement('canvas'), octx = off.getContext('2d');
  let atual = opts.ordem[0], fixo = null, anima = null, imgs = {}, pronto = false, pulso = 0, rafPulso = 0;
  const W = () => cv.width, H = () => cv.height;
  function ajusta(){
    const r = box.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(10, Math.round(r.width * d)); cv.height = Math.max(10, Math.round(r.height * d));
    if(pronto) desenha(atual, 1);
  }
  function rect(im){
    const k = Math.min(W() / im.width, H() / im.height);
    const w = im.width * k, h = im.height * k; return [(W() - w) / 2, (H() - h) / 2, w, h];
  }
  function desenha(k, bloco){
    const ed = opts.eds[k], im = imgs[k];
    ctx.save(); ctx.fillStyle = '#02030A'; ctx.fillRect(0, 0, W(), H());
    if(!im){ ctx.restore(); return; }
    const [x, y, w, h] = rect(im);
    /* fundo: a própria imagem desfocada preenche as sobras */
    if(w < W() - 4 || h < H() - 4){
      const kc = Math.max(W() / im.width, H() / im.height);
      ctx.filter = 'blur(' + Math.round(W() / 40) + 'px) brightness(.32) saturate(1.3)';
      ctx.drawImage(im, (W() - im.width * kc) / 2, (H() - im.height * kc) / 2, im.width * kc, im.height * kc);
      ctx.filter = 'none';
    }
    if(bloco > 1.5){
      const ow = Math.max(1, Math.round(w / bloco)), oh = Math.max(1, Math.round(h / bloco));
      off.width = ow; off.height = oh; octx.imageSmoothingEnabled = true; octx.drawImage(im, 0, 0, ow, oh);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(off, x, y, w, h);
    } else {
      ctx.imageSmoothingEnabled = !ed.pixel; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, x, y, w, h);
      if(ed.destaque){
        const [dx, dy, dw, dh] = ed.destaque, rx = x + dx * w, ry = y + dy * h, rw = dw * w, rh = dh * h;
        const a = .5 + .5 * Math.sin(pulso);
        ctx.fillStyle = 'rgba(2,3,10,.5)';
        ctx.fillRect(x, y, w, ry - y); ctx.fillRect(x, ry + rh, w, y + h - ry - rh); ctx.fillRect(x, ry, rx - x, rh); ctx.fillRect(rx + rw, ry, x + w - rx - rw, rh);
        ctx.lineWidth = Math.max(2, W() / 260); ctx.strokeStyle = `rgba(243,201,74,${.55 + .45 * a})`;
        ctx.strokeRect(rx - 3, ry - 3, rw + 6, rh + 6);
      }
    }
    ctx.restore();
  }
  function loopPulso(){
    cancelAnimationFrame(rafPulso);
    if(!opts.eds[atual].destaque || RM()) return;
    const f = () => { pulso += .07; if(!anima) desenha(atual, 1); rafPulso = requestAnimationFrame(f); };
    rafPulso = requestAnimationFrame(f);
  }
  function vai(k){
    if(!opts.eds[k] || k === atual && !anima) return;
    const de = atual; atual = k;
    box.dataset.ed = k; opts.aoMudar && opts.aoMudar(k);
    cancelAnimationFrame(rafPulso);
    if(anima) cancelAnimationFrame(anima.raf);
    if(RM() || !imgs[de]){ desenha(k, 1); loopPulso(); return; }
    const T = 620, t0 = performance.now(), max = Math.max(10, W() / 26);
    box.classList.remove('warp'); void box.offsetWidth; box.classList.add('warp');
    anima = {};
    const passo = now => {
      const t = Math.min(1, (now - t0) / T);
      if(t < .5){ const u = t * 2; desenha(de, 1 + u * u * max); }
      else { const u = (t - .5) * 2; desenha(k, 1 + (1 - u) * (1 - u) * max);
        const yy = H() * u; ctx.fillStyle = 'rgba(255,240,168,.85)'; ctx.fillRect(0, yy, W(), Math.max(2, H() / 160));
        ctx.fillStyle = 'rgba(79,216,240,.25)'; ctx.fillRect(0, yy - H() / 40, W(), H() / 40); }
      if(t < 1) anima.raf = requestAnimationFrame(passo); else { anima = null; desenha(k, 1); loopPulso(); }
    };
    anima.raf = requestAnimationFrame(passo);
  }
  const base = () => opts.ordem[0], seguinte = () => opts.ordem[1];
  box.addEventListener('pointerenter', e => { if(e.pointerType === 'mouse' && !fixo) vai(seguinte()); });
  box.addEventListener('pointerleave', e => { if(e.pointerType === 'mouse' && !fixo) vai(base()); });
  box.addEventListener('click', e => { if(e.pointerType === 'mouse' && !fixo) return; const i = opts.ordem.indexOf(atual); fixa(null); vai(opts.ordem[(i + 1) % Math.min(2, opts.ordem.length)] ); });
  box.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); const i = opts.ordem.indexOf(atual); vai(opts.ordem[(i + 1) % opts.ordem.length]); } });
  function fixa(k){ fixo = k; box.classList.toggle('fixo', !!k); if(k) vai(k); opts.aoFixar && opts.aoFixar(k); }
  new ResizeObserver(ajusta).observe(box);
  Promise.all(opts.ordem.map(k => carrega(opts.eds[k].src).then(im => imgs[k] = im))).then(() => { pronto = true; ajusta(); desenha(atual, 1); box.dataset.ed = atual; opts.aoMudar && opts.aoMudar(atual); });
  return {vai, fixa, get atual(){ return atual; }, get fixo(){ return fixo; }, parar(){ cancelAnimationFrame(rafPulso); if(anima) cancelAnimationFrame(anima.raf); }};
}

/* ------------------------------------------------------------------ mapa em pergaminho */
const COR = {palma:['#5FB65A','#2F6B28'], motavia:['#E1A95A','#8E5A22'], dezoris:['#BFE6F4','#4F87A0']};
const ORB = {1:[50, 32], 2:[86, 56], 3:[122, 80]};
function posPlaneta(p){
  const [rx, ry] = ORB[p.orbita], a = p.ang * Math.PI / 180, rot = -14 * Math.PI / 180;
  const x = rx * Math.cos(a), y = ry * Math.sin(a);
  return [150 + x * Math.cos(rot) - y * Math.sin(rot), 176 + x * Math.sin(rot) + y * Math.cos(rot)];
}
function mapaSVG(o){
  /* o: {planetas, sel, aqui:[ids], titulo, sub, interativo, id} */
  const id = o.id || 'm' + Math.random().toString(36).slice(2, 7);
  const sel = o.planetas.find(p => p.id === o.sel) || o.planetas.find(p => (o.aqui || []).includes(p.id)) || o.planetas[1];
  const grade = []; for(let x = 26; x <= 274; x += 16) grade.push(`<path d="M${x} 66V292"/>`); for(let y = 66; y <= 292; y += 16) grade.push(`<path d="M24 ${y}H276"/>`);
  const canto = (x, y, sx, sy) => `<path transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 22C0 8 8 0 22 0M6 22C6 12 12 6 22 6M2 2l7 7" fill="none" stroke="#6B3E1F" stroke-width="2"/><circle transform="translate(${x} ${y})" cx="${sx * 10}" cy="${sy * 10}" r="2.4" fill="#6B3E1F"/>`;
  const orbitas = [1, 2, 3].map(n => `<ellipse cx="150" cy="176" rx="${ORB[n][0]}" ry="${ORB[n][1]}" transform="rotate(-14 150 176)" fill="none" stroke="#6B3E1F" stroke-width="1.6"/>`).join('');
  const planetas = o.planetas.map(p => {
    const [x, y] = posPlaneta(p), aqui = (o.aqui || []).includes(p.id), ativo = p.id === sel.id, [c1, c2] = COR[p.id];
    return `<g class="pl${ativo ? ' ativo' : ''}${aqui ? ' aqui' : ''}" data-planeta="${p.id}" ${o.interativo ? `tabindex="0" role="button" aria-pressed="${ativo}" aria-label="${p.nome}${aqui ? ' (você está aqui)' : ''}"` : ''} transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
      ${aqui ? `<circle r="15" fill="none" stroke="#6B3E1F" stroke-width="1.6"/><circle r="19" fill="none" stroke="#6B3E1F" stroke-width="1"/>` : ''}
      <circle r="${o.interativo ? 18 : 0}" fill="transparent"/>
      <circle r="9.5" fill="${ativo || aqui ? `url(#${id}-${p.id})` : '#8A5A33'}" stroke="#4A2A12" stroke-width="1.4"/>
      <circle r="9.5" fill="none" stroke="#2A1600" stroke-opacity=".25" stroke-width="3" stroke-dasharray="2 3"/>
    </g>`;
  }).join('');
  const grads = o.planetas.map(p => `<radialGradient id="${id}-${p.id}" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".25" stop-color="${COR[p.id][0]}"/><stop offset="1" stop-color="${COR[p.id][1]}"/></radialGradient>`).join('');
  return `<svg class="mapa-algol" viewBox="0 0 300 340" role="${o.interativo ? 'group' : 'img'}" aria-label="${o.titulo} ${o.sub}: ${sel.nome}" data-mapa="${id}">
   <defs><linearGradient id="${id}-pp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6EAD0"/><stop offset=".55" stop-color="#EBD8AE"/><stop offset="1" stop-color="#D9BF8C"/></linearGradient>
     <radialGradient id="${id}-qm" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#6B3E1F" stop-opacity="0"/><stop offset="1" stop-color="#6B3E1F" stop-opacity=".35"/></radialGradient>
     <radialGradient id="${id}-sol" cx=".38" cy=".35" r=".8"><stop offset="0" stop-color="#C98B52"/><stop offset=".6" stop-color="#8A5530"/><stop offset="1" stop-color="#5A3216"/></radialGradient>
     <filter id="${id}-ru" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .25  0 0 0 0 .1  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>${grads}</defs>
   <rect x="4" y="4" width="292" height="332" rx="12" fill="url(#${id}-pp)" stroke="#4A2A12" stroke-width="3"/>
   <rect x="4" y="4" width="292" height="332" rx="12" fill="url(#${id}-qm)"/>
   <rect x="4" y="4" width="292" height="332" rx="12" fill="#000" filter="url(#${id}-ru)"/>
   <rect x="12" y="12" width="276" height="316" rx="8" fill="none" stroke="#6B3E1F" stroke-width="1.6"/>
   ${canto(16, 16, 1, 1)}${canto(284, 16, -1, 1)}${canto(16, 324, 1, -1)}${canto(284, 324, -1, -1)}
   <text x="150" y="40" text-anchor="middle" class="mt">${o.titulo}</text>
   <path d="M60 34H104M196 34H240M70 40H100M200 40H230" stroke="#6B3E1F" stroke-width="1.4"/>
   <text x="150" y="58" text-anchor="middle" class="ms">${o.sub}</text>
   <g stroke="#B8975F" stroke-width=".7" opacity=".55">${grade.join('')}</g>
   <path d="M150 74V286M28 176H272" stroke="#6B3E1F" stroke-width="1"/>
   <path d="M150 74l-4 8h8zM150 286l-4 -8h8zM28 176l8 -4v8zM272 176l-8 -4v8z" fill="#6B3E1F"/>
   ${orbitas}
   <circle cx="150" cy="176" r="21" fill="url(#${id}-sol)" stroke="#4A2A12" stroke-width="1.6"/>
   ${planetas}
   <path d="M64 300h172l-8 10 8 10H64l8 -10z" fill="#E7CF9C" stroke="#6B3E1F" stroke-width="1.6"/>
   <text x="150" y="316" text-anchor="middle" class="mn">${sel.nome.toUpperCase()}</text>
  </svg>`;
}
function planetasDoCapitulo(cap, planetas, aliases){
  const txt = cap.bodyText || '';
  const tem = c => (aliases[c] || [c]).some(n => new RegExp('\\b' + n + '\\b').test(txt));
  return planetas.filter(p => p.cidades.some(tem)).map(p => p.id);
}
window.EDX = {palco, mapaSVG, planetasDoCapitulo, posPlaneta};
})();
