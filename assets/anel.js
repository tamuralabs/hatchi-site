// Anel 3D do topo: painéis curvos girando em volta do Tako. Cada painel é cortado em tiras verticais
// posicionadas num cilindro (por isso curva). Cada tira leva a transformação inteira e a frente ou o fundo vai por
// z-index, sem preserve-3d: o motor do Safari achatava a cena e punha os painéis de trás na frente do Tako.
// Sem dependência; estilos por CSSOM (a CSP recusa style="").
const giro = document.getElementById('giro'), palco = document.getElementById('palco'), pausa = document.getElementById('pausa');
const reduzido = matchMedia('(prefers-reduced-motion: reduce)'), celular = matchMedia('(max-width: 759px)');
const RAD = Math.PI / 180, VOLTA = 48; // segundos por volta

const ICONES = {
  imagem: 'M2 3h12v10H2zM2 11l4-4 3 3 2-2 3 3', campanha: 'M2 6v4h3l6 3V3L5 6zM13.5 6.5v3', loja: 'M2 6l1-3h10l1 3zM3 6v7h10V6',
  video: 'M2 3h12v10H2zM7 6v4l3-2z', site: 'M2 3h12v10H2zM2 6h12', email: 'M2 4h12v8H2zM2 4l6 5 6-5',
};
const CARTOES = [
  { icone: 'imagem', titulo: 'Imagens', texto: '3 fotos conferidas' }, { icone: 'campanha', titulo: 'Campanhas', texto: 'Criada e pausada' },
  { icone: 'loja', titulo: 'Loja', texto: 'Estoque conferido' }, { icone: 'video', titulo: 'Vídeos', texto: 'Corte legendado' },
  { icone: 'site', titulo: 'Sites', texto: 'Publicado e testado' }, { icone: 'email', titulo: 'E-mails', texto: 'Rascunho pronto' },
];

// ang e arco em graus; y e alt em px. No celular só os cartões, maiores em relação ao anel, para o texto ser lido.
const GRANDE = { raio: 400, longe: 1800, passo: 3.6, paineis: [
  ...CARTOES.map((c, i) => ({ ...c, ang: i * 60, arco: 33, y: [0, -16, 8, -8, 12, -12][i], alt: 88 })),
  ...[1, 3, 2].map((foto, i) => ({ foto, ang: 30 + i * 120, arco: 14, y: 0, alt: 84 })),
  ...[90, 210, 330].map((ang) => ({ ang, arco: 12, y: 4, alt: 70 })),
] };
const PEQUENO = { raio: 214, longe: 1100, passo: 6, paineis: CARTOES.map((c, i) => ({ ...c, ang: i * 60, arco: 50, y: [0, -8, 6, -6, 8, -4][i], alt: 72 })) };

const px = (n) => n.toFixed(2) + 'px';
function no(tag, classe, texto) { const e = document.createElement(tag); if (classe) e.className = classe; if (texto) e.textContent = texto; return e; }
function icone(d) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
  s.setAttribute('viewBox', '0 0 16 16'); p.setAttribute('d', d); s.append(p); return s;
}
function face(p, largura) {
  const f = no('div', 'face' + (p.foto ? ' foto f' + p.foto : p.titulo ? '' : ' vidro'));
  f.style.width = px(largura); f.style.height = px(p.alt);
  if (p.titulo) { const i = no('i'), t = no('div'); i.append(icone(ICONES[p.icone])); t.append(no('b', '', p.titulo), no('small', '', p.texto)); f.append(i, t); }
  return f;
}

let paineis = [], angulo = 0, longe = 0, abertura = reduzido.matches ? 1 : 0; // abertura: 0 a 1, a entrada do anel
function montar() {
  const medidas = celular.matches ? PEQUENO : GRANDE, { raio, passo, paineis: lista } = medidas;
  longe = medidas.longe;
  giro.replaceChildren();
  paineis = lista.map((p) => {
    const n = Math.ceil(p.arco / passo), d = p.arco / n, largura = raio * p.arco * RAD, fatia = largura / n, corda = 2 * raio * Math.sin(d * RAD / 2) + 1;
    const el = no('div', 'painel'), modelo = face(p, largura), tiras = [], z = px(raio * Math.cos(d * RAD / 2));
    for (let i = 0; i < n; i++) {
      const tira = no('div', 'tira'), dentro = no('div', 'dentro');
      Object.assign(tira.style, {
        width: px(corda), height: px(p.alt), left: px(-corda / 2), top: px(p.y - p.alt / 2),
        transformOrigin: `${px(corda / 2)} ${px(p.alt / 2 - p.y)}`,
      });
      tiras.push({ estilo: tira.style, ang: p.ang - p.arco / 2 + d * (i + .5), z });
      dentro.style.left = px(-(i * fatia) - (fatia - corda) / -2);
      dentro.append(modelo.cloneNode(true)); tira.append(dentro); el.append(tira);
    }
    giro.append(el);
    return { el, tiras, ang: p.ang, tras: null };
  });
  girar(angulo);
}
function girar(a) {
  const resto = Math.pow(1 - abertura, 3), k = 1 - .3 * resto, giroTotal = a + 80 * resto;
  const base = `perspective(${longe}px) rotateX(-13deg) rotateZ(-3deg) scale3d(${k},${k},${k}) rotateY(`;
  for (const p of paineis) {
    const tras = Math.cos((p.ang + giroTotal) * RAD) < .04;
    if (tras !== p.tras) { p.tras = tras; p.el.classList.toggle('tras', tras); }
    for (const t of p.tiras) t.estilo.transform = `${base}${(t.ang + giroTotal).toFixed(2)}deg) translateZ(${t.z})`;
  }
}

// Giro contínuo, com arrasto. Para fora da tela, com a aba oculta, pelo botão e em movimento reduzido.
let visivel = true, ligado = !reduzido.matches, quadro = 0, antes = 0, impulso = 0, arrasto = null;
function tique(agora) {
  const dt = Math.min(50, Math.max(0, agora - antes)) / 1000; antes = agora;
  abertura = Math.min(1, abertura + dt / 1.5);
  if (!arrasto) { angulo += ((ligado ? -360 / VOLTA : 0) + impulso) * dt; impulso *= Math.pow(.04, dt); girar(angulo); }
  quadro = visivel && !document.hidden && (ligado || Math.abs(impulso) > 1) ? requestAnimationFrame(tique) : 0;
}
function acordar() { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(tique); } }
function estado() { pausa.setAttribute('aria-label', ligado ? 'Pausar animação' : 'Retomar animação'); palco.classList.toggle('pausado', !ligado); }

palco.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, .solto')) return;
  arrasto = { x: e.clientX, t: e.timeStamp }; impulso = 0; palco.setPointerCapture(e.pointerId);
});
palco.addEventListener('pointermove', (e) => {
  if (!arrasto) return;
  const graus = (e.clientX - arrasto.x) * (celular.matches ? .3 : .15), dt = Math.max(8, e.timeStamp - arrasto.t) / 1000;
  impulso = reduzido.matches ? 0 : Math.max(-160, Math.min(160, graus / dt));
  angulo += graus; arrasto = { x: e.clientX, t: e.timeStamp }; girar(angulo);
});
for (const ev of ['pointerup', 'pointercancel']) palco.addEventListener(ev, () => { arrasto = null; acordar(); });
pausa.addEventListener('click', () => { ligado = !ligado; impulso = 0; estado(); acordar(); });
celular.addEventListener('change', montar);
reduzido.addEventListener('change', () => { ligado = !reduzido.matches; estado(); acordar(); });
document.addEventListener('visibilitychange', acordar);
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) acordar(); }).observe(palco);

// O estágio é desenhado numa largura fixa (1440 ou 390) e acompanha a tela.
function escala() { const l = palco.clientWidth; palco.style.setProperty('--s', celular.matches ? Math.min(1.35, l / 390) : Math.min(1.12, l / 1440)); }
new ResizeObserver(escala).observe(palco);

escala(); montar(); estado(); acordar();
