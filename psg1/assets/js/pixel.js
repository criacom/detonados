/* pixel.js — molduras 9-slice, sprites 16×16, céu, sistema Algol e overworld em pixel art.
   Tudo é desenhado por código (arte original do CRIACOM); nenhuma arte da SEGA é reproduzida aqui. */
(function(){
const R = document.documentElement;
R.classList.add('js');
/* ===================== utilidades de pixel ===================== */
const prng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v => (v + .5) / 16);
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const hex = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
function ruido(seed){
  const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s); };
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx*fx*(3-2*fx), v = fy*fy*(3-2*fy);
    return h(i,j)*(1-u)*(1-v) + h(i+1,j)*u*(1-v) + h(i,j+1)*(1-u)*v + h(i+1,j+1)*u*v; };
  return (x, y, o = 4) => { let a = .5, f = 1, s = 0, t = 0; for(let k = 0; k < o; k++){ s += a * n(x*f, y*f); t += a; a *= .5; f *= 2.03; } return s / t; };
}
const rampa = (cores) => cores.map(hex);
const pega = (r, t, x, y) => { const n = r.length; let i = Math.floor(t * (n - 1) + bay(x, y) * .999); return r[Math.max(0, Math.min(n - 1, i))]; };

/* ===================== molduras 9-slice ===================== */
function moldura({borda, claro, escuro, fundo, contorno = '#02060C', corte = 5, N = 24}){
  // canto superior esquerdo e inferior direito chanfrados em escada; os outros dois retos
  const rects = [], cor = (x, y) => {
    const c1 = x + y - corte, c2 = (N-1-x) + (N-1-y) - corte;
    if(c1 < 0 || c2 < 0) return null;
    const d = Math.min(x, y, N-1-x, N-1-y, c1, c2);
    const ladoClaro = d === x || d === y || d === c1;
    if(d === 0) return contorno;
    if(d === 1) return ladoClaro ? claro : borda;
    if(d === 2) return ladoClaro ? borda : escuro;
    if(d === 3) return contorno;
    return fundo;
  };
  for(let y = 0; y < N; y++){ let x = 0; while(x < N){ const c = cor(x, y); let w = 1; while(x + w < N && cor(x + w, y) === c) w++; if(c) rects.push(`<rect x="${x}" y="${y}" width="${w}" height="1" fill="${c}"/>`); x += w; } }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" width="${N}" height="${N}" shape-rendering="crispEdges">${rects.join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
function pilula({borda, fundoA, fundoB, contorno = '#02060C'}){
  const W = 14, H = 12, rects = [];
  for(let y = 0; y < H; y++){
    const ins = (y === 0 || y === H-1) ? 2 : (y === 1 || y === H-2) ? 1 : 0;
    for(let x = 0; x < W; x++){
      const dx = Math.min(x, W-1-x);
      let c = null;
      if(dx < ins) continue;
      const borda1 = dx === ins || y === 0 || y === H-1 || (ins && dx === ins);
      if(y === 0 || y === H-1 || dx === ins) c = contorno;
      else if(y === 1 || y === H-2 || dx === ins + 1) c = borda;
      else c = y < H/2 ? fundoA : fundoB;
      rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" shape-rendering="crispEdges">${rects.join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
const fr = {
  '--fr-ciano': moldura({borda:'#3FC8E4', claro:'#BFF6FF', escuro:'#1C7F99', fundo:'rgba(4,12,26,.94)'}),
  '--fr-ouro': moldura({borda:'#E3B23C', claro:'#FFF0A8', escuro:'#8E5E16', fundo:'rgba(20,12,2,.9)'}),
  '--fr-verde': moldura({borda:'#3BE85A', claro:'#BFFFC8', escuro:'#178A2E', fundo:'rgba(2,14,6,.88)', corte:4}),
  '--fr-mag': moldura({borda:'#E0458C', claro:'#FFC0D8', escuro:'#8A1F50', fundo:'rgba(30,4,16,.92)'}),
  '--fr-aco': moldura({borda:'#7F96A6', claro:'#D8E4EC', escuro:'#3B4A56', fundo:'#141C26', corte:3}),
  '--fr-botao': moldura({borda:'#3FC8E4', claro:'#BFF6FF', escuro:'#1C7F99', fundo:'#0C3A7A', corte:3, N:18}),
  '--fr-botao-on': moldura({borda:'#E3B23C', claro:'#FFF0A8', escuro:'#8E5E16', fundo:'#F3C94A', corte:3, N:18}),
  '--fr-pilula': pilula({borda:'#4FD8F0', fundoA:'#1F62D0', fundoB:'#0E3A8A'}),
  '--fr-pilula-mag': pilula({borda:'#FFC0D8', fundoA:'#C2367A', fundoB:'#7A1846'})
};



fr['--fr-violeta'] = moldura({borda:'#9B7BEF', claro:'#E2D4FF', escuro:'#5A3FA8', fundo:'rgba(12,6,30,.92)'});
fr['--fr-botao-mag'] = moldura({borda:'#E0458C', claro:'#FFC0D8', escuro:'#8A1F50', fundo:'#3A0A22', corte:3, N:18});
fr['--fr-pilula-ouro'] = pilula({borda:'#FFF0A8', fundoA:'#F3C94A', fundoB:'#C9962F'});
fr['--fr-pilula-violeta'] = pilula({borda:'#E2D4FF', fundoA:'#7A56D6', fundoB:'#4A2E9A'});
Object.entries(fr).forEach(([k, v]) => R.style.setProperty(k, v));

/* ===================== sprites 16×16 ===================== */
const PAL = {k:'#06080E',w:'#FFFFFF',l:'#D8E4EC',s:'#9FB2C0',d:'#5B6E7C',g:'#F3C94A',G:'#B07F27',y:'#FFF0A8',b:'#9A6430',B:'#5A3518',c:'#4FD8F0',C:'#1F6FA8',r:'#F0506A',R:'#8E1F38',m:'#FF4FA0',v:'#B48CFF',V:'#6A48B8',e:'#5FD38A',n:'#0E2A4A',o:'#F09A3E'};
const SPR = {
  espada:['..............kk','.............kwk','............kwlk','...........kwlk.','..........kwlk..','.........kwlk...','........kwlk....','.......kwlk.....','..kk..kwlk......','..kgkkwlk.......','...kgklk........','....kgk.........','...kbkgk........','..kbk.kgk.......','.kbk...kk.......','.kk.............'],
  garra:['................','..k....k....k...','.kwk..kwk..kwk..','.kwk..kwk..kwk..','.klk..klk..klk..','.kslk.kslk.kslk.','..ksk..ksk..ksk.','..ksk..ksk..ksk.','..kdsk.kdsk.kdsk','...kdk..kdk..kdk','...kdk..kdk..kdk','..kbbbkkbbbkkbbk','.kbbbbbbbbbbbbbk','.kBbbbbbbbbbbbBk','..kBBBBBBBBBBBk.','...kkkkkkkkkkk..'],
  machado:['.......kk.......','..kkk..kk..kkk..','.kllk.kbbk.kssk.','kllllkkbbkkssddk','kllllllbbssssddk','kllllkkbbkkssddk','.kllk.kbbk.kssk.','..kkk.kbbk..kkk.','......kbbk......','......kbbk......','......kbbk......','......kBBk......','......kBBk......','......kggk......','......kGGk......','.......kk.......'],
  cajado:['......kkkk......','.....kvvvvk.....','....kvwvvvVk....','....kvvvvvVk....','....kvvvvVVk....','.....kVVVVk.....','....kgkkkkgk....','.....kgbbgk.....','......kbbk......','......kbbk......','......kbbk......','......kbBk......','......kbBk......','......kBBk......','......kBBk......','.......kk.......'],
  bau:['................','...kkkkkkkkkk...','..kbbbbbbbbbbk..','.kbbbbbbbbbbbbk.','.kggggggggggggk.','.kBBBBBkkBBBBBk.','.kkkkkkgykkkkkk.','.kbbbbkgGkbbbbk.','.kbbbbbkkbbbbbk.','.kggggggggggggk.','.kbbbbbbbbbbbbk.','.kbbbbbbbbbbbbk.','.kBBBBBBBBBBBBk.','.kggggggggggggk.','.kkkkkkkkkkkkkk.','................'],
  aviso:['.......kk.......','......krrk......','.....krwwrk.....','....krrkkrrk....','...krrrkkrrrk...','..krrrrkkrrrrk..','.krrrrrkkrrrrrk.','krrrrrrkkrrrrrrk','kRrrrrrkkrrrrrRk','.kRrrrrrrrrrrRk.','..kRrrrkkrrrRk..','...kRrrkkrrRk...','....kRRRRRRk....','.....kRRRRk.....','......kRRk......','.......kk.......'],
  pergaminho:['................','..kkkkkkkkkkkk..','.kwlllllllllllk.','.kkkkkkkkkkkkkk.','..kyyyyyyyyyyk..','..kyGGGGGGGGyk..','..kyyyyyyyyyyk..','..kyGGGGGGyyyk..','..kyyyyyyyyyyk..','..kyGGGGGGGGyk..','..kyyyyyyyyyyk..','..kyGGGGGyyyyk..','.kkkkkkkkkkkkkk.','.kwlllllllllllk.','..kkkkkkkkkkkk..','................'],
  caveira:['................','....kkkkkkkk....','...kllllllllk...','..kllllllllllk..','..kllllllllllk..','..klkkkllkkklk..','..klkmkllkmklk..','..klkkkllkkklk..','..kllllkkllllk..','...kllllllllk...','....klkllklk....','....kkkkkkkk....','....kllkkllk....','.....kkkkkk.....','................','................'],
  estrela:['.......kk.......','......kyyk......','......kygk......','.....kyyggk.....','kkkkkkyyggkkkkkk','kyyyyyyygggggGGk','.kyyyyyygggggGk.','..kyyyyyggggGk..','...kyyyyggggk...','...kyyyggggGk...','..kyyyggkgggGk..','..kyyykk.kkggGk.','.kyykk....kkgGk.','.kkk........kkk.','................','................'],
  mapa:['................','.kkkkkkkkkkkkkk.','.kyyyyggggyyyyk.','.kyryyggggyyyyk.','.kyyryggggyyyyk.','.kyyyrggggyyyyk.','.kyyyyrgggyyyyk.','.kyyyygrggyyyyk.','.kyyyyggrgyyyyk.','.kyyyygggryyyyk.','.kyyyyggggryyyk.','.kyyyyggggyyrRk.','.kyyyyggggyyyyk.','.kkkkkkkkkkkkkk.','................','................'],
  lista:['................','.kkkkkkkkkkkkkk.','.kcccccccccccck.','.kkkkkkkkkkkkkk.','.knnnnnnnnnnnnk.','.knwwnlllllllnk.','.knnnnnnnnnnnnk.','.knyynlllllnnnk.','.knnnnnnnnnnnnk.','.knwwnllllllnnk.','.knnnnnnnnnnnnk.','.knwwnlllnnnnnk.','.knnnnnnnnnnnnk.','.kkkkkkkkkkkkkk.','................','................'],
  frasco:['......kkkk......','......klwk......','......klsk......','......klsk......','.....kklskk.....','.....kllssk.....','....kllssssk....','...kllsssssdk...','...kvvvvvvvVk...','..kvwvvvvvvVVk..','..kvvvvvvvvVVk..','.kvvvvvvvvvvVVk.','.kVvvvvvvvvvVVk.','.kVVVVVVVVVVVVk.','..kkkkkkkkkkkk..','................'],
  quadro:['................','kkkkkkkkkkkkkkkk','kgggggggggggggGk','kgkkkkkkkkkkkkGk','kgkCCCCCCCyyCkGk','kgkCCCCCCCyyCkGk','kgkCCCCCCCCCCkGk','kgkCCCeCCCCCCkGk','kgkCCeeeCCCeCkGk','kgkCeeeeeCeeekGk','kgkeeeeeeeeeekGk','kgkkkkkkkkkkkkGk','kgGGGGGGGGGGGGGk','kkkkkkkkkkkkkkkk','................','................'],
  ambos:['................','kkkkkkkkkk......','kcccccccck......','kcwwwwwwck......','kcccccccck......','kcwwwwkkkkkkkkkk','kccccckvvvvvvvvk','kcwwwwkvwwwwwwvk','kkkkkkkvvvvvvvvk','......kvwwwwwwvk','......kvvvvvvvvk','......kvwwwwvvvk','......kvvvvvvvvk','......kkkkkkkkkk','................','................']
};
SPR.cristal = ['.......kk.......','......kwck......','.....kwccck.....','....kwcccCCk....','...kwccccCCCk...','..kkkkkkkkkkkk..','..kwlcccccCCCk..','...kwccccCCCk...','....kwcccCCk....','.....kwcCCk.....','......kwCk......','.......kk.......','....k......k....','..k..kvvvk...k..','.....kvVVk......','......kkk.......'];
SPR.livrojogo = ['................','.kkkkkkk.kkkkkk.','kwwwwwwkkwwwwwwk','kwlllllkklllllwk','kwwwwwwkkwwwwwwk','kwlllllkklllllwk','kwwwwwwkkwwwwwwk','kwllllkkkkllllwk','kwwwwwkgGkwwwwwk','kwlllkgyyGklllwk','kwwwwkgyyGkwwwwk','kwlllkkgGkklllwk','kwwwwwwkkwwwwwwk','.kkkkkkkkkkkkkk.','..kkkkkkkkkkkk..','................'];
SPR.equipe = ['................','..........kkkk..','...kkkk..kllllk.','..kyyyyk.kllllk.','..kyyyyk.kllllk.','..kyyyyk..kkkk..','...kkkk..kkkkkk.','..kkkkkkkcccccck','.kggggggkcccccck','.kggggggkcccccck','kgggggggGkcccck.','kgggggggGkkkkk..','kgggggggGk......','kkkkkkkkkk......','................','................'];
// sprites procedurais: radar, bússola, emblema
function procSpr(fn){ const rows = []; for(let y = 0; y < 16; y++){ let r = ''; for(let x = 0; x < 16; x++) r += fn(x, y) || '.'; rows.push(r); } return rows; }
SPR.radar = procSpr((x, y) => { const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  if(d > 7.6) return null; if(d > 6.6) return 'k'; if(Math.abs(d - 4) < .6) return 'c'; if(x === 7 || y === 7 || x === 8 || y === 8) return d < 1.2 ? 'w' : 'C';
  if(a > -1.4 && a < -0.5 && d < 6.6) return 'e'; if(x === 11 && y === 4) return 'w'; return 'n'; });
SPR.bussola = procSpr((x, y) => { const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy);
  if(d > 7.6) return null; if(d > 6.6) return 'k'; if(d > 5.8) return 'g';
  const ax = Math.abs(dx); if(dy < 0 && ax <= (dy + 6) * .38 + .2) return 'r'; if(dy >= 0 && ax <= (6 - dy) * .38 + .2) return 'l'; return 'n'; });
SPR.emblema = procSpr((x, y) => { const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy);
  if(d > 7.6) return null; if(d > 6.7) return 'k'; if(d > 5.9) return 'c';
  if(Math.abs(dx) + Math.abs(dy) * 2.6 < 6.5) return Math.abs(dx) < .6 ? 'y' : 'g';
  if(Math.abs(dy) + Math.abs(dx) * 2.6 < 6.5) return 'l'; if(d < 1.2) return 'm'; return 'n'; });
SPR.lupa = procSpr((x, y) => { const dx = x - 6, dy = y - 6, d = Math.hypot(dx, dy);
  if(d <= 5.6 && d > 4.2) return 'k'; if(d <= 4.2 && d > 3.2) return 'c'; if(d <= 3.2) return (x + y < 10 ? 'w' : 'n');
  if(x >= 9 && y >= 9 && Math.abs(x - y) <= 1 && x < 15) return x === y ? 'g' : 'G'; return null; });
SPR.menu = procSpr((x, y) => (x >= 2 && x <= 13 && (y === 3 || y === 4 || y === 7 || y === 8 || y === 11 || y === 12)) ? ((y % 4 === 3) ? 'c' : 'C') : null);
SPR.pessoa = ['................','.....kkkkkk.....','....kssssssk....','...ksllllllsk...','...kllllllllk...','...klkkllkklk...','...kllllllllk...','...kllllllllk...','....klkkkklk....','.....kllllk.....','...kkkkllkkkk...','..kCCCCkkCCCCk..','.kCCCCCccCCCCCk.','.kCCCCCccCCCCCk.','.kCCCCCccCCCCCk.','.kkkkkkkkkkkkkk.'];
SPR.livro = ['................','.kkkkkk..kkkkkk.','kyyyyyyk.kyyyyyyk'.slice(0,16),'kyGGGGyk.kyGGGGyk'.slice(0,16),'kyyyyyyk.kyyyyyyk'.slice(0,16),'kyGGGyyk.kyGGGGyk'.slice(0,16),'kyyyyyyk.kyyyyyyk'.slice(0,16),'kyGGGGyk.kyGGGyyk'.slice(0,16),'kyyyyyyk.kyyyyyyk'.slice(0,16),'kyGGGyyk.kyGGGGyk'.slice(0,16),'kyyyyyyk.kyyyyyyk'.slice(0,16),'kyyyyyykkkyyyyyyk'.slice(0,16),'.kkkkkkkbkkkkkk.','.......kbk......','........k.......','................'];
SPR.cidade = ['................','......kkkk......','....kkllllkk....','...kllwlllllk...','..klwlllllllsk..','..kllllllllssk..','.klllllllllsssk.','.kssssssssssssk.','kkkkkkkkkkkkkkkk','.kCCCkkkkkkCCCk.','.kCcCkbbbbkCcCk.','.kCCCkbggbkCCCk.','.kdddkbbbbkdddk.','.kdddkbbbbkdddk.','kkkkkkkkkkkkkkkk','................'];
SPR.caverna = ['.......kk.......','......klsk......','.....klssdk.....','....klsssddk....','...klssssdddk...','..klsskkkkdddk..','..klskkkkkkddk..','.klskkknnkkkddk.','.klskknnnnkkddk.','kllskknnnnkkdddk','klsskknnnnkkdddk','kssskknnnnkkdddk','kdddkknnnnkkdddk','kkkkkkkkkkkkkkkk','................','................'];
SPR.cruz = ['................','.kkkkkkkkkkkkkk.','.kwwwwwwwwwwwwk.','.kwwwwkkkkwwwwk.','.kwwwwkrrkwwwwk.','.kwwwwkrrkwwwwk.','.kwkkkkrrkkkkwk.','.kwkrrrrrrrrkwk.','.kwkrrrrrrrrkwk.','.kwkkkkrrkkkkwk.','.kwwwwkrrkwwwwk.','.kwwwwkrrkwwwwk.','.kwwwwkkkkwwwwk.','.kwwwwwwwwwwwwk.','.kkkkkkkkkkkkkk.','................'];
SPR.som = ['................','.....kk.........','....kck....c....','...kcck.....c...','kkkcCck..c...c..','kccCCck...c..c..','kcCCCck...c...c.','kcCCCck...c...c.','kcCCCck...c...c.','kccCCck...c..c..','kkkcCck..c...c..','...kcck.....c...','....kck....c....','.....kk.........','................','................'];
function sprite(nome, esc = 2){
  const rows = SPR[nome]; if(!rows) return '';
  let r = '';
  rows.forEach((row, y) => { let x = 0; while(x < 16){ const ch = row[x] || '.'; let w = 1; while(x + w < 16 && row[x + w] === ch) w++; if(ch !== '.' && PAL[ch]) r += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${PAL[ch]}"/>`; x += w; } });
  return `<svg class="spr" viewBox="0 0 16 16" width="${16*esc}" height="${16*esc}" aria-hidden="true">${r}</svg>`;
}


/* ===================== céu de fundo da página ===================== */
(() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), rnd = prng(19);
  x.fillStyle = '#06061A'; x.fillRect(0, 0, 128, 128);
  for(let i = 0; i < 70; i++){ const px = Math.floor(rnd()*128), py = Math.floor(rnd()*128), t = rnd();
    x.fillStyle = t < .6 ? '#3A4A7A' : t < .85 ? '#9FB8E8' : t < .95 ? '#FFFFFF' : '#FFE9A8'; x.fillRect(px, py, 1, 1);
    if(t > .97){ x.fillStyle = 'rgba(200,220,255,.55)'; x.fillRect(px-1, py, 1, 1); x.fillRect(px+1, py, 1, 1); x.fillRect(px, py-1, 1, 1); x.fillRect(px, py+1, 1, 1); } }
  R.style.setProperty('--ceu', `url(${c.toDataURL()})`); document.body.classList.add('estrelas');
})();

/* ===================== sistema Algol em pixel art ===================== */
const PL = {
  palma:{mar:rampa(['#081A40','#0E2C68','#17478F','#2466B4','#3E8AD2','#78B9EC']), terra:rampa(['#123818','#1E5424','#2E7330','#47953F','#6DBA54','#A6DC7C']), nuvem:rampa(['#6E8296','#A8BACB','#DCE7F0','#FFFFFF']), atm:hex('#8FE3FF')},
  motavia:{areia:rampa(['#3A1A0A','#6A3414','#9A5624','#C27C3A','#E2A55C','#F6CF8E','#FFE9BE']), atm:hex('#FFC98A')},
  dezoris:{gelo:rampa(['#22384E','#47657F','#7395B2','#A3C4DA','#D2E8F4','#F2FAFE','#FFFFFF']), atm:hex('#E8F7FF')}
};
const nP = ruido(3), nQ = ruido(7), nR = ruido(11), nNeb = ruido(5), nNeb2 = ruido(9);
function pintaPlaneta(px, W, H, tipo, cx, cy, Rr, luz, rot){
  const lx0 = luz[0] - cx, ly0 = luz[1] - cy, ll = Math.hypot(lx0, ly0) || 1;
  const L = [lx0/ll*.78, ly0/ll*.78, .62];
  const x0 = Math.max(0, Math.floor(cx - Rr - 3)), x1 = Math.min(W - 1, Math.ceil(cx + Rr + 3));
  const y0 = Math.max(0, Math.floor(cy - Rr - 3)), y1 = Math.min(H - 1, Math.ceil(cy + Rr + 3));
  for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
    const nx = (x + .5 - cx) / Rr, ny = (y + .5 - cy) / Rr, d2 = nx*nx + ny*ny, i = (y*W + x) * 4;
    if(d2 > 1){
      const dd = Math.sqrt(d2);
      if(dd < 1 + 2.6/Rr){ const lam = Math.max(0, (nx*L[0] + ny*L[1]) / dd); if(lam * .9 > bay(x, y)){ const a = PL[tipo].atm; px[i] = (px[i] + a[0]) >> 1; px[i+1] = (px[i+1] + a[1]) >> 1; px[i+2] = (px[i+2] + a[2]) >> 1; } }
      continue;
    }
    const nz = Math.sqrt(1 - d2);
    const lam = Math.max(0, nx*L[0] + ny*L[1] + nz*L[2]);
    let b = .1 + .9 * Math.pow(lam, .85);
    const lon = Math.atan2(nx, nz) + rot, lat = Math.asin(-ny);
    const u = lon * 1.7, v = lat * 1.7;
    let c;
    if(tipo === 'palma'){
      const h = nP(u*1.4 + 10, v*1.4 + 4, 5);
      if(h < .5) c = pega(PL.palma.mar, b * (.55 + h*.8), x, y);
      else c = pega(PL.palma.terra, b * (.45 + (h - .5)*1.7), x, y);
      const cl = nQ(u*2.2 + 3, v*4.4, 4);
      if(cl > .6) c = pega(PL.palma.nuvem, b * Math.min(1, .55 + (cl - .6)*2.5), x, y);
    } else if(tipo === 'motavia'){
      const f = nR(u*1.6, v*1.6, 4), t = Math.sin(v*9 + f*5) * .5 + .5;
      let k = .38 + t*.34 + (f - .5)*.4;
      const cr = nQ(u*3 + 20, v*3 + 7, 2); if(cr > .74) k -= .22; else if(cr > .7) k += .12;
      c = pega(PL.motavia.areia, b * Math.max(.05, Math.min(1, k + .12)), x, y);
    } else {
      const f = nR(u*1.8 + 40, v*1.8 + 12, 5);
      let k = .5 + (f - .5) * .9;
      if(Math.abs(lat) > 1.0) k = .95;
      if(Math.abs(nP(u*3 + 2, v*3 + 9, 3) - .5) < .018) k -= .3;
      c = pega(PL.dezoris.gelo, b * Math.max(.05, Math.min(1, k + .05)), x, y);
    }
    px[i] = c[0]; px[i+1] = c[1]; px[i+2] = c[2]; px[i+3] = 255;
  }
}
const SOL = rampa(['#3A1A55','#7A2A6A','#C04A5A','#E8823C','#F3C94A','#FFF0A8','#FFFFFF']);
function pintaSol(px, W, H, ax, ay, G){
  const x0 = Math.max(0, Math.floor(ax - G*1.7)), x1 = Math.min(W-1, Math.ceil(ax + G*1.7)), y0 = Math.max(0, Math.floor(ay - G*1.7)), y1 = Math.min(H-1, Math.ceil(ay + G*1.7));
  for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
    const dx = x + .5 - ax, dy = y + .5 - ay, d = Math.hypot(dx, dy);
    let I = Math.pow(Math.max(0, 1 - d / G), 2.2);
    if(Math.abs(dx) < 1) I += Math.pow(Math.max(0, 1 - Math.abs(dy) / (G*1.7)), 3) * .85;
    if(Math.abs(dy) < 1) I += Math.pow(Math.max(0, 1 - Math.abs(dx) / (G*1.7)), 3) * .85;
    if(Math.abs(Math.abs(dx) - Math.abs(dy)) < .8) I += Math.pow(Math.max(0, 1 - d / (G*.9)), 3) * .5;
    if(I < .04 || I < bay(x, y) * .12) continue;
    const c = pega(SOL, Math.min(1, I), x, y), i = (y*W + x) * 4;
    if(I < .3){ px[i] = (px[i] + c[0]) >> 1; px[i+1] = (px[i+1] + c[1]) >> 1; px[i+2] = (px[i+2] + c[2]) >> 1; }
    else { px[i] = c[0]; px[i+1] = c[1]; px[i+2] = c[2]; }
  }
}
const NEB_V = rampa(['#06061A','#0C0A2C','#180F42','#2A1456','#421A64','#62206C','#86287A']);
const NEB_A = rampa(['#06061A','#081436','#0E2350','#15386A','#1E4E80']);
function desenhaSistema(sisBox, sisCv, opt){
  const Wc = sisBox.clientWidth, Hc = sisBox.clientHeight; if(!Wc || !Hc) return;
  const S = Wc < 700 ? 2 : 3, W = Math.ceil(Wc / S), H = Math.ceil(Hc / S);
  sisCv.width = W; sisCv.height = H;
  const ctx = sisCv.getContext('2d'), img = ctx.createImageData(W, H), px = img.data, rnd = prng(29);
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    const i = (y*W + x) * 4, n = nNeb(x/W*3.2 + 2, y/H*2.4, 5), m = nNeb2(x/W*2.5, y/H*2.2 + 5, 3);
    let t = Math.max(0, (n - .42) / .45);
    const c = m > .5 ? pega(NEB_V, t * (.6 + (m - .5)), x, y) : pega(NEB_A, t, x, y);
    px[i] = c[0]; px[i+1] = c[1]; px[i+2] = c[2]; px[i+3] = 255;
  }
  const nEst = Math.round(W*H/90);
  for(let k = 0; k < nEst; k++){ const x = Math.floor(rnd()*W), y = Math.floor(rnd()*H), t = rnd(), i = (y*W + x)*4;
    const c = hex(t < .55 ? '#5A6A9A' : t < .8 ? '#A8C0F0' : t < .95 ? '#FFFFFF' : '#FFE9A8'); px[i] = c[0]; px[i+1] = c[1]; px[i+2] = c[2];
    if(t > .985) [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b]) => { const xx = x+a, yy = y+b; if(xx>=0&&yy>=0&&xx<W&&yy<H){ const j = (yy*W+xx)*4; px[j] = 150; px[j+1] = 170; px[j+2] = 220; } }); }
  sisBox.querySelectorAll('.rot').forEach(e => e.remove());
  /* sem planetas: só nebulosa e estrelas (a Início usa assim desde a v60) */
  if(opt && opt.planetas === false){ ctx.putImageData(img, 0, 0); return; }
  const estreito = Wc < 700, medio = !estreito && Wc <= 980;
  /* posições pensadas para não cruzar o texto da tela-título (coluna esquerda) nem a arte da capa (coluna direita) */
  const L = estreito
    ? {algol:[W*.80, H*.2, H*.3], palma:[W*.24, H*.66, H*.26], motavia:[W*.9, H*.72, H*.18], dezoris:[W*.14, H*.22, H*.09]}
    : medio
    ? {algol:[W*.80, H*.025, Math.min(W*.12, H*.07)], palma:[W*.87, H*.15, Math.min(W*.1, H*.05)], motavia:[W*.97, H*.47, Math.min(W*.09, H*.045)], dezoris:[W*.08, H*.5, Math.max(9, Math.min(W*.035, H*.018))]}
    : {algol:[W*.53, H*.07, Math.min(W*.11, H*.2)], palma:[W*.41, H*.25, Math.max(30, Math.min(W*.062, H*.1))], motavia:[W*.475, H*.69, Math.max(24, Math.min(W*.062, H*.08))], dezoris:[W*.33, H*.06, Math.max(9, Math.min(W*.026, H*.04))]};
  pintaSol(px, W, H, ...L.algol);
  const luz = [L.algol[0], L.algol[1]];
  pintaPlaneta(px, W, H, 'palma', ...L.palma, luz, .6);
  pintaPlaneta(px, W, H, 'motavia', ...L.motavia, luz, 1.9);
  pintaPlaneta(px, W, H, 'dezoris', ...L.dezoris, luz, .2);
  ctx.putImageData(img, 0, 0);
  sisBox.querySelectorAll('.rot').forEach(e => e.remove());
  const pos = (x, y, t) => { const s = document.createElement('span'); s.className = 'rot'; s.textContent = t; s.style.left = (x * S / Wc * 100) + '%'; s.style.top = (y * S / Hc * 100) + '%'; sisBox.appendChild(s); };
  const [pX,pY,pR] = L.palma, [mX,mY,mR] = L.motavia, [dX,dY,dR] = L.dezoris, [aX,aY,aG] = L.algol;
  if(estreito){ pos(pX + pR*.6, pY + pR*1.05, 'Palma'); pos(mX - mR*.4, mY + mR*1.3, 'Motavia'); pos(dX + dR + 26, dY, 'Dezoris'); pos(aX - aG*.45, aY + aG*.7, 'Algol'); }
  else if(medio){ pos(pX - pR*1.1, pY + pR*1.05, 'Palma'); pos(mX - mR*1.2, mY + mR*1.1, 'Motavia'); pos(dX + dR + 22, dY, 'Dezoris'); pos(aX - aG*.6, aY + aG*.5, 'Algol'); }
  else { pos(pX + pR*1.0, pY - pR*1.0, 'Palma'); pos(mX, mY - mR - 12, 'Motavia'); pos(dX + dR + 26, dY, 'Dezoris'); pos(aX - aG*.45, aY - aG*.02, 'Algol'); }
}

/* ===================== overworld original de Palma ===================== */
const GR = rampa(['#24561F','#2F6B28','#3F8434','#4F9A3E','#66B04C','#86C860']);
const TR = rampa(['#7A5A2E','#94703C','#AE8A50','#C8A468','#DDBE86']);
const MT = rampa(['#1C3626','#2E4E38','#45694C','#628A62','#86AC7E','#B2D0A2','#DCEBCB']);
const AR = rampa(['#123E1C','#1E5A26','#2F7A32','#48A044','#72C25A','#A6E07E']);
const PEDRA = rampa(['#3C4650','#5A6672','#7C8894','#A2AEB8','#CBD4DA']);
const DOMO = rampa(['#1E4E52','#2F7276','#4A9C9C','#7CC8C2','#C2EEE8','#F2FFFC']);
const nG = ruido(13), nM = ruido(17);
function desenhaCena(cenaCv){
  const Wc = cenaCv.clientWidth, Hc = cenaCv.clientHeight; if(!Wc || !Hc) return;
  const S = Wc < 700 ? 3 : 4, W = Math.ceil(Wc / S), H = Math.ceil(Hc / S);
  cenaCv.width = W; cenaCv.height = H;
  const ctx = cenaCv.getContext('2d'), img = ctx.createImageData(W, H), px = img.data, rnd = prng(41);
  const put = (x, y, c) => { if(x < 0 || y < 0 || x >= W || y >= H) return; const i = (y*W + x)*4; px[i] = c[0]; px[i+1] = c[1]; px[i+2] = c[2]; px[i+3] = 255; };
  const caminho = x => Math.round(H*.58 + Math.sin(x*.045)*H*.08 + Math.sin(x*.013 + 1)*H*.06);
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    const n = nG(x*.06, y*.06, 3), cy = caminho(x), dd = Math.abs(y - cy);
    if(dd <= 5){ put(x, y, dd === 5 ? TR[0] : pega(TR, .35 + n*.6, x, y)); }
    else put(x, y, pega(GR, .25 + n*.75, x, y));
  }
  for(let k = 0; k < W*H/40; k++){ const x = Math.floor(rnd()*W), y = Math.floor(rnd()*H); if(Math.abs(y - caminho(x)) < 7) continue;
    const t = rnd(); if(t < .7){ put(x, y, GR[5]); put(x-1, y+1, GR[1]); put(x+1, y+1, GR[1]); } else if(t < .76) put(x, y, hex(t < .73 ? '#F6E070' : '#F07AA0')); else put(x, y, GR[0]); }
  for(let k = 0; k < W/6; k++){ const x = Math.floor(rnd()*W), y = caminho(x) + Math.floor((rnd()-.5)*8); put(x, y, TR[4]); put(x+1, y+1, TR[0]); }
  // objetos ordenados por profundidade
  const objs = [];
  const livre = (x, y, r) => Math.abs(y - caminho(x)) > r + 6 && !(y > H*.62 && x > W*.12 && x < W*.88 && false);
  for(let k = 0; k < 400 && objs.length < Math.round(W/9); k++){
    const x = Math.floor(rnd()*W), y = Math.floor(rnd()*(H*.9)) + 6, t = rnd();
    if(!livre(x, y, 14)) continue;
    if(y < H*.48 || x < W*.12 || x > W*.88) objs.push({tipo: t < .55 ? 'monte' : 'arvore', x, y, s: .7 + rnd()*.6});
    else if(t < .5) objs.push({tipo:'arvore', x, y, s:.6 + rnd()*.4});
  }
  objs.push({tipo:'torre', x: Math.round(W*.66), y: Math.round(H*.34), s:1});
  objs.sort((a, b) => a.y - b.y);
  objs.forEach(o => {
    if(o.tipo === 'monte'){
      const h = Math.round(26*o.s), w = Math.round(30*o.s);
      for(let yy = 0; yy < h; yy++){
        const hw = Math.round((yy / h) * w / 2 + (nM(o.x*.1, yy*.3) - .5) * 2);
        for(let xx = -hw; xx <= hw; xx++){
          const X = o.x + xx, Y = o.y - h + yy;
          if(xx === -hw || xx === hw || yy === h - 1){ put(X, Y, MT[0]); continue; }
          const lado = xx < 0 ? .62 + (-xx/hw)*.25 : .4 - (xx/hw)*.3;
          const estria = ((xx + 40) % 5 === 0 && yy > 3) ? -.18 : 0;
          put(X, Y, pega(MT, Math.max(0, Math.min(1, lado + estria + (yy < 4 ? .15 : 0))), X, Y));
        }
      }
    } else if(o.tipo === 'arvore'){
      const r = Math.round(6*o.s) + 2;
      for(let yy = -1; yy <= 1; yy++) for(let xx = -r; xx <= r; xx++) if(xx*xx/(r*r) + yy*yy < 1) put(o.x + xx, o.y + r + yy, GR[0]);
      for(let yy = 0; yy < 3; yy++){ put(o.x, o.y + r - 2 + yy, hex('#5A3518')); put(o.x + 1, o.y + r - 2 + yy, hex('#7A4A22')); }
      for(let yy = -r; yy <= r; yy++) for(let xx = -r; xx <= r; xx++){
        const d = Math.hypot(xx, yy); if(d > r) continue;
        if(d > r - 1){ put(o.x + xx, o.y + yy, AR[0]); continue; }
        const l = .55 - (xx + yy) / (r*2.6) + (nM(xx*.5 + o.x, yy*.5) - .5) * .4;
        put(o.x + xx, o.y + yy, pega(AR, Math.max(0, Math.min(1, l)), o.x + xx, o.y + yy));
      }
    } else if(o.tipo === 'torre'){
      const bx = o.x, by = o.y, bw = 22, bh = 12;
      for(let yy = 0; yy < bh; yy++) for(let xx = -bw/2; xx < bw/2; xx++){
        const edge = yy === bh - 1 || xx === -bw/2 || xx === bw/2 - 1;
        put(bx + xx, by + yy, edge ? PEDRA[0] : pega(PEDRA, yy < 2 ? .9 : .55 - xx/(bw*2), bx + xx, by + yy));
        if(yy > 3 && yy < 9 && (xx === -6 || xx === 5) ) put(bx + xx, by + yy, hex('#4FD8F0'));
      }
      const r = 9;
      for(let yy = -r; yy <= 0; yy++) for(let xx = -r; xx <= r; xx++){
        const d = Math.hypot(xx, yy); if(d > r) continue;
        if(d > r - 1){ put(bx + xx, by + yy, DOMO[0]); continue; }
        const l = .55 - (xx + yy*1.2) / (r*2.2);
        put(bx + xx, by + yy, pega(DOMO, Math.max(0, Math.min(1, l)), bx + xx, by + yy));
      }
      for(let yy = -r - 7; yy < -r; yy++) put(bx, by + yy, PEDRA[3]);
      put(bx, by - r - 8, hex('#FF4FA0')); put(bx - 1, by - r - 8, hex('#8A1F50')); put(bx + 1, by - r - 8, hex('#8A1F50'));
    }
  });
  ctx.putImageData(img, 0, 0);
}


window.PX = {sprite, SPR, desenhaSistema, desenhaCena, prng};
})();
