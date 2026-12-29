(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement, menos = matchMedia('(prefers-reduced-motion: reduce)');
const cel = matchMedia('(max-width:899px)'), preso = matchMedia('(min-width:900px) and (min-height:760px)');
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
raiz.classList.add('js');
let pausado = false;
const mexe = () => !menos.matches && !pausado;

// Topo
let antes = scrollY;
addEventListener('scroll', () => {
  const y = scrollY; if (Math.abs(y - antes) < 6) return;
  raiz.classList.toggle('topo-fora', y > antes && y > 500); antes = y;
}, { passive: true });
new IntersectionObserver(([e]) => raiz.classList.toggle('passou', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#acao'));

// Títulos sobem quando entram na tela
const sobe = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('espera'); sobe.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.gigante').forEach((t, i) => { if (mexe()) { t.classList.add('espera'); i ? sobe.observe(t) : requestAnimationFrame(() => requestAnimationFrame(() => t.classList.remove('espera'))); } });

/* ---------- Peças: nadam entre as seções e empilham no fundo ---------- */
const camada = $('#pecas'), agua = $('.agua'), leito = $('#leito');
const MARCAS = ['claude', 'openai', 'gmail', 'gagenda', 'drive', 'github', 'notion', 'canva', 'stripe', 'figma', 'shopify', 'supabase', 'linear'];
const APPS = ['chats', 'arquivos', 'rotinas', 'agenda', 'tarefas', 'memorias', 'integracoes', 'quadros'];
const EXTRAS = ['canva', 'stripe', 'figma', 'shopify', 'supabase', 'linear'];
// Posições em % da caixa de referência de cada seção: [x, y]
const LUGAR = {
  abertura: { em: '#palco', d: { chats: [-4, 36], arquivos: [31, 6], rotinas: [70, 82], agenda: [97, 66], tarefas: [86, 90], memorias: [-9, 74], integracoes: [99, 12], quadros: [48, -7], claude: [22, 22], openai: [82, 70], gmail: [103, 40], gagenda: [-3, 95], drive: [72, -10], github: [96, 98], notion: [24, 98] },
    m: { claude: [10, -97], openai: [30, -103], gmail: [50, -96], gagenda: [70, -102], drive: [90, -99], chats: [90, 6], arquivos: [70, 17], agenda: [92, 27], rotinas: [6, 101], quadros: [30, 105], tarefas: [58, 104], memorias: [82, 103], integracoes: [105, 90], github: [44, 113], notion: [16, 114] } },
  traga: { em: '#traga', d: { chats: [66, 18], arquivos: [80, 10], rotinas: [92, 24], agenda: [77, 31], tarefas: [3, 86], memorias: [97, 86], integracoes: [88, 95], quadros: [12, 97] },
    m: { chats: [86, 5], arquivos: [70, 4], rotinas: [9, 5], agenda: [28, 3], tarefas: [9, 79], memorias: [91, 79], integracoes: [22, 98], quadros: [80, 99] } },
  pedido: { em: '#pedido-preso', d: { memorias: [51, 7], chats: [61, 17], claude: [71, 7], rotinas: [81, 17], openai: [91, 8], gmail: [96, 36], gagenda: [4, 47], notion: [11, 36], quadros: [88, 27] },
    m: { claude: [90, 1], openai: [74, -2], gmail: [92, 99], gagenda: [74, 101] } },
  troca: { em: '#troca', d: { claude: [76, 14], openai: [87, 22], memorias: [94, 10], arquivos: [66, 7], drive: [96, 90], github: [86, 95], notion: [4, 94] }, m: { claude: [90, 3], openai: [72, 2], memorias: [88, 98] } },
  apps: { em: '#apps', d: { claude: [80, 9], openai: [91, 15], gmail: [73, 17], gagenda: [96, 5], drive: [3.5, 60], github: [96.5, 62], notion: [86, 22] }, m: { claude: [90, 2.5], openai: [73, 2], gmail: [10, 97.5], drive: [28, 98], github: [72, 98], notion: [90, 97.5] } },
  dia: { em: '#dia-preso', d: { rotinas: [96, 14], chats: [54, 12], gmail: [97, 84], agenda: [54, 90], tarefas: [92, 94] }, m: { rotinas: [90, 1.5], agenda: [73, .5] } },
  frase: { em: '#frase', d: { memorias: [86, 10], integracoes: [94, 20], arquivos: [92, 80], drive: [80, 86], github: [10, 85], chats: [22, 82] }, m: { memorias: [90, 4], integracoes: [73, 3], arquivos: [88, 89], drive: [68, 87] } },
  preco: { em: '#preco', d: {}, m: {} }, duvidas: { em: '#duvidas', d: { claude: [92, 5], openai: [84, 9] }, m: {} },
  fundo: { em: '#leito', d: {}, m: {} },
};
const pecas = [];
const criar = (id, extra) => {
  const el = document.createElement('div'), marca = MARCAS.includes(id);
  el.className = `peca ${marca ? 'marca' : 'c-' + id}`;
  el.innerHTML = marca ? `<img src="/img/marcas/${id}.svg" alt="" draggable="false">` : `<svg class="ic"><use href="#i-${id}"/></svg>`;
  camada.append(el);
  const n = pecas.length, p = { id, el, extra, n, x: -200, y: -200, vx: 0, vy: 0, g: (n * 47 % 30) - 15, vg: 0, e: 1, ee: 1, fase: n * 1.7, atraso: 0, solta: 0, nasceu: false };
  pecas.push(p); el._p = p; return p;
};
[...['claude', 'openai', 'gmail', 'gagenda', 'drive', 'github', 'notion'], ...APPS].forEach((i) => criar(i));
EXTRAS.forEach((i) => criar(i, true));
if (!cel.matches) [...APPS, 'claude', 'openai'].forEach((i) => criar(i, true));
pecas.forEach((p) => { if (p.extra) p.el.style.visibility = 'hidden'; });

let calma = 0, marco = 0;
let lado = 66, larg = innerWidth, secoes = [], secao = '', tempo = 0, quieto = 0, ligado = false;
const ponteiro = { x: -9999, y: -9999, t: 0, ativo: false };
const medir = () => {
  larg = agua.clientWidth; lado = pecas[0].el.offsetWidth / 2; // a peça é desenhada no dobro e reduzida ao pintar
  const topo = agua.getBoundingClientRect().top;
  secoes = $$('[data-secao]').map((s) => { const r = s.getBoundingClientRect(); return { id: s.dataset.secao, el: s, a: r.top - topo, b: r.bottom - topo }; });
};
const secaoAtual = () => { const y = scrollY + innerHeight * (secao === 'fundo' ? .7 : secao === 'traga' || secao === 'apps' ? .3 : .58); return (secoes.find((s) => y < s.b) || secoes.at(-1)).id; };
let caixa = null;
const alvo = (p) => {
  const c = LUGAR[secao]; if (!c || secao === 'fundo') return null;
  if (p.vaga) { const r = p.vaga.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + scrollY, r.width / lado]; }
  const v = !p.extra && (cel.matches ? c.m : c.d)[p.id]; if (!v) return [p.x < larg / 2 ? -lado : larg + lado, p.y, 1]; // sem lugar aqui: sai pela lateral
  return desviar(caixa.left + caixa.width * v[0] / 100, caixa.top + caixa.height * v[1] / 100);
};
// Textos e botões da seção: nenhuma peça para em cima deles
let muros = [], idade = 0;
const verMuros = () => {
  muros = []; const f = document.createRange();
  const dentro = $(`#${secao}`), anda = document.createTreeWalker(dentro, 4), poe = (r) => muros.push([r.left - caixa.left, r.top - caixa.top, r.right - caixa.left, r.bottom - caixa.top]);
  while (anda.nextNode()) {
    const el = anda.currentNode.parentElement; if (!anda.currentNode.data.trim() || el.closest('.espera,svg') || getComputedStyle(el).visibility === 'hidden') continue;
    f.selectNodeContents(anda.currentNode); for (const r of f.getClientRects()) if (r.width > 4) poe(r);
  }
  $$('.btn', dentro).forEach((b) => { if (getComputedStyle(b).visibility !== 'hidden') poe(b.getBoundingClientRect()); });
};
const desviar = (x, y) => {
  const m = lado * .62 + 12;
  for (let i = 0; i < 6; i++) {
    let bateu = false;
    for (const [a, b, c, d] of muros) {
      const L = a + caixa.left - m, T = b + caixa.top - m, R = c + caixa.left + m, B = d + caixa.top + m; if (x <= L || x >= R || y <= T || y >= B) continue;
      const op = [[x - L, L, y], [R - x, R, y], [y - T, x, T], [B - y, x, B]].filter((o) => o[1] > -lado && o[1] < larg + lado).sort((p, q) => p[0] - q[0])[0]; if (op) { x = op[1]; y = op[2]; bateu = true; }
    }
    if (!bateu) break;
  }
  return [x, y + scrollY, 1];
};
const entrarNa = (nova) => {
  const desce = secoes.findIndex((s) => s.id === nova) >= secoes.findIndex((s) => s.id === secao), primeira = !secao;
  secao = nova; quieto = 0; calma = marco = 0;
  const host = $(`#${nova}`);
  pecas.forEach((p, i) => {
    p.vaga = $(`[data-vaga="${p.id}"] i`, host); p.el.classList.toggle('presa', !!p.vaga);
    p.atraso = primeira ? 0 : (i * 5 % 7) * .045; p.descanso = false;
    // quem ficou longe entra pela borda mais próxima, nunca atravessa a página inteira
    const a = scrollY - 140, b = scrollY + innerHeight + 140;
    if (nova === 'fundo') {
      p.el.style.visibility = '';
      if (p.y < scrollY - 200 || p.y > b || !p.nasceu) { p.x = larg * (.08 + .84 * ((i * 0.618) % 1)); p.y = scrollY - 80 - (i % 7) * 90; p.vx = 0; p.vy = 200; }
      p.nasceu = true; p.ee = larg > 899 ? 1.32 : 1;
    } else if (p.extra) { p.el.style.visibility = 'hidden'; p.nasceu = false; }
    else if (!primeira) { if (p.y < a) p.y = a - (i % 5) * 40; else if (p.y > b) p.y = b + (i % 5) * 40; }
  });
  caixa = $(LUGAR[nova].em).getBoundingClientRect(); verMuros(); idade = 0;
  if (primeira) { pecas.forEach((p, i) => { const t = alvo(p); if (t) { p.x = t[0]; p.y = mexe() ? t[1] - 260 - (i % 5) * 70 : t[1]; } }); }
};
const passo = (dt) => {
  const fundo = secao === 'fundo', esc = fundo && larg > 899 ? 1.32 : 1, r0 = lado * .56 * esc, chao = caixa.bottom + scrollY, ty = caixa.top + scrollY;
  const tk = fundo ? $('.tako', leito).getBoundingClientRect() : null;
  const bolas = fundo ? [[tk.left + tk.width * .5, tk.top + scrollY + tk.height * .37, tk.width * .285], [tk.left + tk.width * .5, tk.top + scrollY + tk.height * .8, tk.width * .3]] : [];
  let forca = 0; calma += dt;
  for (const p of pecas) {
    if (p.extra && !fundo) continue;
    if (p === pega?.p) { p.vx = (pega.x - p.x) * 14; p.vy = (pega.y - p.y) * 14; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.vx * dt * .05; forca = 99; continue; }
    if (p.atraso > 0) { p.atraso -= dt; forca = 99; continue; }
    if (fundo) { p.vy += 1500 * dt; const f = Math.exp(-(.9 + Math.max(0, calma - 3) * 5) * dt); p.vx *= f; p.vy *= f; }
    else {
      const t = alvo(p);
      if (t && p.solta <= 0) {
        const bob = p.vaga ? 0 : 1, bx = Math.sin(tempo * .7 + p.fase) * 7 * bob, by = Math.sin(tempo * .95 + p.fase * 1.3) * 11 * bob, k = p.vaga ? 46 : 17, c = p.vaga ? 10.5 : 5.6;
        p.vx += ((t[0] + bx - p.x) * k - p.vx * c) * dt; p.vy += ((t[1] + by - p.y) * k - p.vy * c) * dt;
        p.ee = t[2] * (p.lupa || 1);
        const ga = p.vaga ? 0 : Math.sin(tempo * .5 + p.fase) * 9 + ((p.n * 47 % 24) - 12);
        p.vg += ((ga + lim(p.vx * .03, -40, 40) - p.g) * 30 - p.vg * 7) * dt;
      } else { p.solta -= dt; const f = Math.exp(-1.6 * dt); p.vx *= f; p.vy = p.vy * f + 40 * dt; if (!t) { p.vx *= f; p.vy *= f; } p.vg *= f; }
      p.g += p.vg * dt;
      if (ponteiro.ativo && !p.vaga) { const dx = p.x - ponteiro.x, dy = p.y - ponteiro.y, d = Math.hypot(dx, dy) || 1, R = 130; if (d < R && d > 34) { const f = (1 - d / R) * 2600 * dt; p.vx += dx / d * f; p.vy += dy / d * f; } }
    }
    const v = Math.hypot(p.vx, p.vy), m = 3400; if (v > m) { p.vx *= m / v; p.vy *= m / v; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.e += (p.ee - p.e) * Math.min(1, dt * 14);
    if (!fundo && p.solta > 0) { if (p.x < r0) { p.x = r0; p.vx = Math.abs(p.vx) * .7; } if (p.x > larg - r0) { p.x = larg - r0; p.vx = -Math.abs(p.vx) * .7; } }
  }
  const vivas = pecas.filter((p) => (fundo || !p.extra) && !p.vaga);
  for (let it = 0; it < (fundo ? 5 : 1); it++) {
    for (let i = 0; i < vivas.length; i++) for (let j = i + 1; j < vivas.length; j++) {
      const a = vivas[i], b = vivas[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, o = r0 * 2 - d; if (o <= 0) continue;
      const nx = dx / d, ny = dy / d, vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      a.x -= nx * o * .5; a.y -= ny * o * .5; b.x += nx * o * .5; b.y += ny * o * .5;
      if (vn < 0) { const q = vn * (vn < -140 ? .68 : .5); a.vx += nx * q; a.vy += ny * q; b.vx -= nx * q; b.vy -= ny * q; }
    }
    if (fundo) for (const p of vivas) {
      for (const [bx, by, br] of bolas) { const dx = p.x - bx, dy = p.y - by, d = Math.hypot(dx, dy) || .01, o = br + r0 * .8 - d; if (o > 0) { const nx = dx / d || .1, ny = dy / d, vn = p.vx * nx + p.vy * ny; p.x += nx * o; p.y += ny * o; if (vn < 0) { p.vx -= nx * vn * 1.3; p.vy -= ny * vn * 1.3; } } }
      const y1 = chao - lado * .5 * esc; if (p.y > y1) { p.y = y1; if (p.vy > 0) p.vy *= p.vy > 160 ? -.32 : 0; p.vx *= .93; }
      if (p.x < r0) { p.x = r0; p.vx = Math.abs(p.vx) * .5; } if (p.x > larg - r0) { p.x = larg - r0; p.vx = -Math.abs(p.vx) * .5; }
    }
  }
  if (fundo) for (const p of vivas) {
    const noChao = p.y > chao - lado * .54 * esc; p.g += p.vx * dt * 1.15;
    if (noChao && Math.hypot(p.vx, p.vy) < 90) { const q = Math.round(p.g / 90) * 90; p.g += (q - p.g) * Math.min(1, dt * 9); }
  }
  // dorme quando nenhuma peça andou mais que 1,5 px em meio segundo
  if (!fundo || forca > 90) quieto = 0;
  else if (calma - marco > .5) { marco = calma; let maior = 0; for (const p of vivas) { maior = Math.max(maior, Math.hypot(p.x - (p.mx ?? 1e6), p.y - p.my)); p.mx = p.x; p.my = p.y; } quieto = maior < 1.5 ? 60 : 0; }
};
const pintar = () => { for (const p of pecas) p.el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0) rotate(${p.g.toFixed(1)}deg) scale(${(p.e / 2).toFixed(4)})`; };
// Sem movimento: cada peça já aparece no lugar da seção
const parar = () => {
  const s = secaoAtual(); if (s !== secao) entrarNa(s);
  caixa = $(LUGAR[secao].em).getBoundingClientRect(); verMuros();
  if (secao === 'fundo') { if (quieto < 60) { quieto = 0; for (let i = 0; i < 900; i++) { passo(1 / 60); if (quieto > 59) break; } quieto = 60; pecas.forEach((p) => { p.e = p.ee; }); } }
  else pecas.forEach((p) => { const t = alvo(p); if (p.extra) return; if (t) { p.x = t[0]; p.y = t[1]; p.e = t[2]; p.g = p.vaga ? 0 : (p.n * 47 % 24) - 12; } else { p.y = -300; } p.vx = p.vy = 0; });
  pintar();
};
let ultimo = 0;
const quadro = (t) => {
  ligado = false; if (!mexe() || document.hidden) return;
  const dt = Math.min(.034, (t - ultimo) / 1000 || .016); ultimo = t; tempo += dt;
  const s = secaoAtual(); if (s !== secao) entrarNa(s);
  caixa = $(LUGAR[secao].em).getBoundingClientRect();
  if (++idade % 30 === 0 && secao !== 'fundo') verMuros();
  passo(dt / 2); passo(dt / 2); pintar(); olhar();
  if (quieto < 60) ligar();
};
const ligar = () => { if (!ligado) { ligado = true; requestAnimationFrame(quadro); } };
const acordar = () => { if (secao === 'fundo' && quieto >= 60) { calma = marco = 0; } quieto = 0; if (mexe()) ligar(); };

// Pegar, jogar e cutucar
let pega = null;
camada.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.peca'); if (!el) return;
  const p = el._p, y = e.clientY + scrollY;
  if (e.pointerType !== 'mouse') { empurrar(e.clientX, y, 170, 620); return; }
  e.preventDefault(); pega = { p, x: e.clientX, y, x0: e.clientX, y0: y }; el.classList.add('pega'); el.setPointerCapture(e.pointerId); acordar();
});
addEventListener('pointermove', (e) => {
  ponteiro.x = e.clientX; ponteiro.y = e.clientY + scrollY; ponteiro.t = performance.now(); ponteiro.ativo = e.pointerType === 'mouse';
  if (pega) { pega.x = e.clientX; pega.y = e.clientY + scrollY; acordar(); }
}, { passive: true });
const largar = () => { if (!pega) return; const { p, x, y, x0, y0 } = pega; p.el.classList.remove('pega'); p.solta = 1.1; calma = marco = 0; if (Math.hypot(x - x0, y - y0) < 6) { p.vy = -760; p.vx = (p.n % 2 ? 1 : -1) * 260; p.vg = 300; } pega = null; acordar(); };
addEventListener('pointerup', largar); addEventListener('pointercancel', largar);
document.addEventListener('pointerleave', () => { ponteiro.ativo = false; });
const empurrar = (x, y, raio, f) => { calma = marco = 0; for (const p of pecas) { if (p.vaga) continue; const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d > raio) continue; const q = f * (1.15 - d / raio); p.vx += dx / d * q; p.vy += dy / d * q - f * .5; p.vg += dx; p.solta = secao === 'fundo' ? 0 : .7; } acordar(); };

/* ---------- Tako: olha para o ponteiro, pisca e reage ao toque ---------- */
const takos = $$('.tako').map((el) => ({ el, olhos: $$('.olho', el), x: 0, y: 0, ve: false }));
takos.forEach((t) => {
  new IntersectionObserver(([e]) => { t.ve = e.isIntersecting; }).observe(t.el);
  const w = () => t.el.style.setProperty('--w', `${t.el.offsetWidth / 640}px`); w(); addEventListener('resize', w);
  t.el.addEventListener('click', () => { if (!mexe()) return; t.el.classList.add('pulo'); piscar(t); setTimeout(() => t.el.classList.remove('pulo'), 180); const r = t.el.getBoundingClientRect(); empurrar(r.left + r.width / 2, r.top + r.height * .7 + scrollY, Math.max(520, larg * .6), secao === 'fundo' ? 1150 : 900); });
});
const piscar = (t) => { t.el.classList.add('fecha'); setTimeout(() => t.el.classList.remove('fecha'), 130); };
const olhar = () => {
  for (const t of takos) {
    if (!t.ve) continue;
    const r = t.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .37 + scrollY; let ax = ponteiro.x, ay = ponteiro.y;
    if (!ponteiro.ativo || performance.now() - ponteiro.t > 5000) { const a = pecas[Math.floor(tempo / 3) % 15]; ax = a.x; ay = a.y; }
    const dx = ax - cx, dy = ay - cy, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 260);
    t.x += (dx / d * f - t.x) * .12; t.y += (dy / d * f - t.y) * .12;
    const w = r.width / 640; t.olhos.forEach((o, i) => { o.style.setProperty('--ox', `${((i ? -6 : 6) + t.x * 10) * w}px`); o.style.setProperty('--oy', `${t.y * 9 * w}px`); });
  }
};
setInterval(() => { if (mexe() && !document.hidden) takos.forEach((t) => { if (t.ve) piscar(t); }); }, 4300);

// Profundidade da cena de abertura
const fundos = $$('[data-fundo]');
const cenaAbertura = () => { if (!mexe() || scrollY > innerHeight * 1.4) return; const px = ponteiro.ativo ? (ponteiro.x / larg - .5) : 0; fundos.forEach((f) => { const k = +f.dataset.fundo; f.style.setProperty('--dx', `${px * k * 1.6}px`); f.style.setProperty('--dy', `${scrollY * k * -.004}px`); }); };
addEventListener('pointermove', cenaAbertura, { passive: true });

/* ---------- Traga as IAs ---------- */
const FALAS = {
  claude: 'Várias contas de Claude no mesmo sistema. Você vê quanto resta em cada uma.',
  openai: 'O Codex, da sua conta do ChatGPT, trabalha nos mesmos chats e projetos.',
  gmail: 'A IA lê e prepara os e-mails. Enviar espera o seu ok.',
  gagenda: 'Seus compromissos aparecem junto das tarefas e das rotinas.',
  drive: 'Os arquivos do Drive ficam ligados ao projeto certo.',
  github: 'O código fica ao lado do pedido que o alterou.',
  notion: 'As páginas do Notion servem de consulta para a IA no chat.',
};
$$('.vagas button').forEach((b) => b.addEventListener('click', () => {
  $$('.vagas button').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#traga-fala').textContent = FALAS[b.dataset.vaga];
  const p = pecas.find((q) => q.id === b.dataset.vaga); if (mexe()) { p.vy = -520; p.vg = 0; acordar(); }
}));

/* ---------- Um pedido, quatro frentes ---------- */
const mesa = $('#mesa'), TEXTO = $('#digitado').textContent, ok = $('#ok'), frentes = $$('#frentes li'), fios = $$('#fios path');
let resposta = '', pAtual = -1;
const montar = (p) => {
  pAtual = p;
  const n = Math.round(lim(p / .24) * TEXTO.length); $('#digitado').textContent = TEXTO.slice(0, n); mesa.classList.toggle('cheio', n === TEXTO.length);
  fios.forEach((f, i) => f.style.setProperty('--f', lim((p - .24 - i * .03) / .12)));
  frentes.forEach((li) => {
    const a = +li.dataset.ini, b = +li.dataset.fim, espera = 'espera' in li.dataset; let feito = p >= b, texto = p < a ? 'Na fila' : feito ? li.dataset.pronto : 'Trabalhando';
    if (espera && feito && resposta) texto = resposta === 'sim' ? 'Enviado' : 'Não enviado';
    li.style.setProperty('--e', lim((p - a + .08) / .1)); li.style.setProperty('--b', lim((p - a) / (b - a))); li.classList.toggle('chama', espera && feito && !resposta);
    const s = $('.estado', li); if (s.textContent !== texto) s.textContent = texto;
  });
  ok.classList.toggle('fora', p < .76);
};
const responder = (r) => {
  resposta = r; $('.ok-botoes').hidden = !!r; $('#denovo').hidden = !r;
  $('#ok-texto').innerHTML = r === 'sim' ? '<b>E-mail enviado.</b> O chat guarda quem liberou e quando.' : r ? '<b>Nada foi enviado.</b> O rascunho continua no chat para você ajustar.' : '<b>O Hatchi quer enviar um e-mail para 214 clientes. Liberar?</b>';
  montar(pAtual); if (r === 'sim' && mexe()) { const g = pecas.find((q) => q.id === 'gmail'); if (g) { g.solta = .9; g.vy = -900; g.vx = 200; acordar(); } }
};
$('#liberar').addEventListener('click', () => { responder('sim'); $('#denovo').focus({ preventScroll: true }); });
$('#negar').addEventListener('click', () => { responder('nao'); $('#denovo').focus({ preventScroll: true }); });
$('#denovo').addEventListener('click', () => { responder(''); $('#liberar').focus({ preventScroll: true }); });
let filme = 0;
const rodarFilme = () => { if (preso.matches && mexe()) return; if (!mexe()) return montar(1); const t0 = performance.now(); cancelAnimationFrame(filme); const f = (t) => { const p = lim((t - t0) / 5200); if (!preso.matches) montar(p); if (p < 1 && mexe()) filme = requestAnimationFrame(f); else if (!preso.matches || !mexe()) montar(1); }; filme = requestAnimationFrame(f); };
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); rodarFilme(); } }, { threshold: .35 }).observe($('.bilhete'));

/* ---------- Troca de IA ---------- */
const falas = $('#falas'), contas = $$('.contas button');
const ROTEIRO = [
  ['Leia as avaliações da pasta e diga o que as pessoas mais perguntam.', 'Li as 48 avaliações. Três pontos se repetem: moagem, prazo de entrega e o fecho da embalagem. Salvei o resumo no projeto.'],
  ['Monte a página do café em grão com isso.', 'Usei o resumo que já está no projeto. A página abre com o guia de moagem e mostra o prazo de entrega ao lado do botão.'],
  ['Escreva a resposta para quem reclamou do fecho.', 'Pronto. Pedido de desculpas curto e a troca do pacote, no tom de voz da Cafeteria Aurora. Espero o seu ok para enviar.'],
  ['Transforme as dúvidas em três posts.', 'Três posts na agenda do projeto: qual moagem usar, quando o café chega e como guardar o pacote aberto.'],
];
let vez = 0, conta = contas[0], ultima = null, digitando = 0, terminar = () => {};
const fala = (cls, html) => { const p = document.createElement('p'); p.className = cls + ' nova'; p.innerHTML = html; falas.append(p); falas.scrollTop = falas.scrollHeight; return p; };
const atualiza = () => { const fim = vez >= ROTEIRO.length; $('#proximo').textContent = fim ? 'Quatro pedidos, a mesma conversa.' : ROTEIRO[vez][0]; $('#mandar').textContent = fim ? 'Recomeçar' : 'Enviar'; };
const mandar = (agora) => {
  if (digitando) { clearInterval(digitando); digitando = 0; terminar(); } if (vez >= ROTEIRO.length) { falas.innerHTML = ''; vez = 0; ultima = null; }
  const [eu, ia] = ROTEIRO[vez++], c = conta; fala('eu', eu); if (ultima && ultima !== c) fala('passa', `Agora: ${c.dataset.conta}. Leu a conversa inteira.`); ultima = c;
  const p = fala('ia', `<small class="m-${c.dataset.ia}"><svg class="ic m"><use href="#m-${c.dataset.ia}"/></svg>${c.dataset.conta}</small><span></span>`), s = p.lastChild;
  atualiza(); if (agora || !mexe()) { s.textContent = ia; falas.scrollTop = falas.scrollHeight; return; }
  terminar = () => { s.textContent = ia; };
  let i = 0; digitando = setInterval(() => { i += 3; s.textContent = ia.slice(0, i); falas.scrollTop = falas.scrollHeight; if (i >= ia.length) { clearInterval(digitando); digitando = 0; } }, 22);
};
contas.forEach((b) => b.addEventListener('click', () => { conta = b; contas.forEach((x) => x.setAttribute('aria-pressed', x === b)); if (mexe()) { const q = pecas.find((z) => z.id === b.dataset.ia); q.vy = -700; q.solta = .5; acordar(); } if (vez < ROTEIRO.length) mandar(); }));
$('#mandar').addEventListener('click', () => mandar()); mandar(true);

/* ---------- Apps e barra ---------- */
const doca = $('#doca'), tela = $('#tela'), botoes = $$('button', doca); let aberto = botoes.find((b) => b.getAttribute('aria-pressed') === 'true');
const origem = (b) => { const r = b.getBoundingClientRect(), t = tela.parentElement.getBoundingClientRect(), w = tela.offsetWidth; tela.style.setProperty('--gx', `${r.left + r.width / 2 - t.left - (t.width - w) / 2}px`); };
const minimizar = () => { if (!aberto) return; origem(aberto); tela.classList.add('min'); botoes.forEach((x) => x.setAttribute('aria-pressed', 'false')); $('#app-fala').textContent = 'Toque num app para abrir.'; aberto = null; };
botoes.forEach((b) => b.addEventListener('click', () => {
  const p = pecas.find((q) => q.id === b.dataset.vaga); if (mexe()) { p.vy = -560; acordar(); }
  if (b === aberto) return minimizar();
  const { nome, texto, img, cel: ce } = b.dataset, g = $('#app-img'), c = $('#app-cel');
  origem(b); const abrir = () => { g.srcset = `/img/${img}-1100.webp 1100w, /img/${img}-2000.webp 2000w`; g.src = `/img/${img}-1100.webp`; g.alt = `App ${nome} do Hatchi`; c.src = `/img/cel-${ce}-780.webp`; c.alt = `App ${nome} do Hatchi no celular`; tela.classList.remove('min'); };
  if (mexe() && aberto) { tela.classList.add('min'); setTimeout(() => { if (aberto === b) abrir(); }, 260); } else abrir();
  aberto = b; botoes.forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#app-fala').innerHTML = `<b>${nome}.</b> ${texto}`;
}));
$('#minimizar').addEventListener('click', minimizar);
const lupa = (x) => pecas.forEach((p) => { if (!p.vaga || secao !== 'apps') { p.lupa = 1; return; } const r = p.vaga.getBoundingClientRect(), d = Math.abs(x - r.left - r.width / 2); p.lupa = 1 + .42 * Math.max(0, 1 - d / 150) ** 1.5; });
doca.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') lupa(e.clientX); }); doca.addEventListener('pointerleave', () => lupa(-9999));

/* ---------- Um dia ---------- */
const CENAS = [[450, 'A agenda do dia já está pronta', 'A rotina rodou às 07h30, antes de você abrir o computador.'], [600, 'Um pedido vira quatro chats', 'Página, fotos, textos e posts andam ao mesmo tempo. O painel mostra quem terminou e quem espera você.'], [860, 'Na rua, você libera pelo celular', 'O cartão diz o que vai acontecer e para quem. Abre no navegador, sem instalar.'], [1080, 'A meta andou', 'Nesta missão de exemplo, responder avaliações em até um dia foi de 62% para 88%.']];
const secDia = $('#dia'), leque = $('#leque'), fones = $$('.fone', leque), horas = $$('.horas button'); let cena = -1;
const hora = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}h${String(Math.round(m) % 60).padStart(2, '0')}`;
const dia = (q) => { // q de 0 a 3
  q = lim(q, 0, 3); const i = Math.min(2, Math.floor(q)), f = lim((q - i - .3) / .4); $('#relogio').textContent = hora(CENAS[i][0] + (CENAS[i + 1][0] - CENAS[i][0]) * f);
  const n = Math.round(q); if (n === cena) return; cena = n;
  fones.forEach((el, k) => { el.style.setProperty('--o', k - n); el.style.setProperty('--a', Math.abs(k - n)); el.style.zIndex = 9 - Math.abs(k - n); });
  horas.forEach((b, k) => b.setAttribute('aria-pressed', k === n)); $('#dia-cena h3').textContent = CENAS[n][1]; $('#dia-cena p').textContent = CENAS[n][2];
};
const passoFone = () => fones[1].offsetLeft - fones[0].offsetLeft;
leque.addEventListener('scroll', () => { if (cel.matches) dia(leque.scrollLeft / passoFone()); }, { passive: true });
horas.forEach((b, k) => b.addEventListener('click', () => { const modo = mexe() ? 'smooth' : 'auto'; if (cel.matches) leque.scrollTo({ left: k * passoFone(), behavior: modo }); else { const r = secDia.getBoundingClientRect(); const c = cenas[1]; scrollTo({ top: scrollY + r.top + c.cima - c.topo + (r.height - c.cima - c.baixo - c.alt) * (.06 + k / 3 * .88), behavior: modo }); } }));

/* ---------- Frase ---------- */
const frase = $('#palavras'); frase.innerHTML = frase.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' '); const palavras = $$('span', frase);

// Cena presa: para no meio da tela. A altura do quadro vem do conteúdo, sem sobra em cima nem embaixo
const cenas = [$('#pedido'), secDia].map((sec) => ({ sec, quadro: $('.preso', sec), topo: 0, alt: 0, cima: 0, baixo: 0 }));
const medirCenas = () => cenas.forEach((c) => {
  const e = getComputedStyle(c.sec); c.alt = c.quadro.offsetHeight; c.cima = parseFloat(e.paddingTop); c.baixo = parseFloat(e.paddingBottom); c.topo = Math.max(16, (innerHeight - c.alt) / 2);
  c.sec.style.setProperty('--alt', `${c.alt}px`); c.sec.style.setProperty('--topo', `${c.topo}px`);
});
const andar = (c, r) => lim((c.topo - c.cima - r.top) / Math.max(1, r.height - c.cima - c.baixo - c.alt));
const rolar = () => {
  const vh = innerHeight;
  if (preso.matches && mexe()) { const r = $('#pedido').getBoundingClientRect(); if (r.top < vh && r.bottom > -vh) montar(lim(andar(cenas[0], r) * 1.12)); }
  if (!cel.matches) { const r = secDia.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) dia((andar(cenas[1], r) - .06) / .88 * 3); }
  const f = frase.getBoundingClientRect(); if (f.top < vh && f.bottom > -200) { const q = mexe() ? lim((vh * .82 - f.top) / (f.height + vh * .28)) : 1; palavras.forEach((w, i) => w.classList.toggle('acesa', i < q * palavras.length)); }
  cenaAbertura(); if (!mexe()) parar(); else if (secao !== 'fundo' || quieto < 60 || secaoAtual() !== secao) acordar();
};
addEventListener('scroll', rolar, { passive: true });

/* ---------- Conta, datas, vídeo ---------- */
const calc = () => {
  const a = $('#vezes'), b = $('#minutos'), h = a.value * b.value * 22 / 60; $('#o-vezes').textContent = a.value; $('#o-minutos').textContent = b.value;
  [a, b].forEach((i) => i.style.setProperty('--v', `${(i.value - i.min) / (i.max - i.min) * 100}%`));
  const n = h < 1 ? Math.round(h * 60) : h < 10 ? Math.round(h * 10) / 10 : Math.round(h); $('#horas').textContent = `${n.toLocaleString('pt-BR')} ${h < 1 ? 'minutos' : n < 2 ? 'hora' : 'horas'}`;
};
$('#vezes').addEventListener('input', calc); $('#minutos').addEventListener('input', calc); calc();
const data = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
$('#ate').textContent = `Até ${data(6)}`; $('#depois').textContent = `A partir de ${data(7)}`;
const janela = $('#video'), video = $('video', janela);
$('#ver-video').addEventListener('click', () => { if (!video.src) video.src = '/img/video-720.mp4'; janela.showModal(); video.play().catch(() => {}); });
$('#v-fechar').addEventListener('click', () => janela.close()); janela.addEventListener('close', () => video.pause()); janela.addEventListener('click', (e) => { if (e.target === janela) janela.close(); });

/* ---------- Pausar e começar ---------- */
$('#pausar').addEventListener('click', (e) => {
  pausado = !pausado; const b = e.currentTarget; b.setAttribute('aria-pressed', pausado); const t = pausado ? 'Continuar movimento' : 'Pausar movimento'; b.setAttribute('aria-label', t); b.title = t; $('use', b).setAttribute('href', pausado ? '#i-play' : '#i-pausa');
  if (pausado) { $$('.espera').forEach((x) => x.classList.remove('espera')); montar(1); }
  rolar();
});
const refazer = () => { medirCenas(); medir(); secao = ''; cena = -1; if (cel.matches) dia(leque.scrollLeft / passoFone()); else dia(0); if (!preso.matches && pAtual >= 1 || !mexe()) montar(1); rolar(); };
let larguraAntes = innerWidth; addEventListener('resize', () => { if (innerWidth !== larguraAntes || !cel.matches) { larguraAntes = innerWidth; refazer(); } });
new ResizeObserver(medir).observe(agua);
menos.addEventListener('change', refazer); document.addEventListener('visibilitychange', () => { ultimo = performance.now(); if (!document.hidden) rolar(); });
montar(mexe() ? 0 : 1); refazer(); document.fonts?.ready.then(() => { medirCenas(); medir(); });
cenas.forEach((c) => new ResizeObserver(() => { if (c.quadro.offsetHeight !== c.alt) { medirCenas(); rolar(); } }).observe(c.quadro));
window.__h = { pecas, secao: () => secao, ligado: () => ligado };
})();
