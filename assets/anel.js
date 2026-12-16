// Cena do topo: o Tako vivo no meio de um anel de painéis, num canvas WebGL2 só. Três desenhos por quadro
// (fundo do anel, Tako, frente do anel) e só números mudam de um quadro para o outro, por isso fica leve no celular.
// O Tako é a imagem de alta resolução numa malha: tentáculos ondulam, a cabeça acompanha o dedo ou o cursor e os olhos piscam.
// Sem WebGL2, ou se a placa de vídeo cair, fica a <img> parada. Sem dependência. `?fps` na URL mostra a taxa medida.
const palco = document.getElementById('palco'), pausa = document.getElementById('pausa');
const cena = palco.querySelector('.cena'), tako = palco.querySelector('.tako');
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

// Medidas no estágio lógico (1440 ou 390 de largura); ang e arco em graus, y e alt em px. tako: esquerda, topo, largura.
// letra: título, texto, ícone, recuo, vão. No celular só os cartões, maiores em relação ao anel, para o texto ser lido.
const GRANDE = { l: 1440, a: 620, x: 720, y: 322, raio: 400, longe: 1800, canto: 16, tako: [508, 56, 424], letra: [18, 13, 38, 16, 12], paineis: [
  ...CARTOES.map((c, i) => ({ ...c, ang: i * 60, arco: 33, y: [0, -16, 8, -8, 12, -12][i], alt: 88 })),
  ...[1, 3, 2].map((foto, i) => ({ foto, ang: 30 + i * 120, arco: 14, y: 0, alt: 84 })),
  ...[90, 210, 330].map((ang) => ({ ang, arco: 12, y: 4, alt: 70 })),
] };
const PEQUENO = { l: 390, a: 356, x: 195, y: 186, raio: 214, longe: 1100, canto: 14, tako: [70, 22, 250], letra: [15.5, 12, 34, 12, 10],
  paineis: CARTOES.map((c, i) => ({ ...c, ang: i * 60, arco: 50, y: [0, -8, 6, -6, 8, -4][i], alt: 72 })) };

const VS_ANEL = `#version 300 es
in vec2 p; in vec2 uv; uniform vec2 tela, gira; uniform vec4 anel; out vec2 v; out float z;
void main() {
  float a = p.x + gira.x, s = sin(radians(-3.)), c = cos(radians(-3.)), sx = sin(radians(-13.)), cx = cos(radians(-13.));
  vec3 q = vec3(sin(a) * anel.z, p.y, cos(a) * anel.z) * gira.y; z = cos(a);
  q = vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z);
  q = vec3(q.x, q.y * cx - q.z * sx, q.y * sx + q.z * cx);
  float w = (anel.w - q.z) / anel.w;
  gl_Position = vec4((anel.x * w + q.x) / tela.x * 2. - w, w - (anel.y * w + q.y) / tela.y * 2., 0., w); v = uv;
}`;
const FS_ANEL = `#version 300 es
precision highp float; in vec2 v; in float z; uniform sampler2D folha; uniform float frente; out vec4 cor;
void main() {
  if ((z > .04) != (frente > .5)) discard;
  vec4 c = texture(folha, v);
  cor = gl_FrontFacing ? vec4(c.rgb * mix(.95, 1., smoothstep(0., .6, z)), c.a) : vec4(.886, .933, .929, 1.) * c.a;
}`;
// p vai de 0 a 1 na imagem; t é o tempo; olha é a direção do olhar (-1 a 1).
const VS_TAKO = `#version 300 es
in vec2 p; uniform vec2 tela, olha; uniform vec4 caixa; uniform float t; out vec2 v;
void main() {
  v = p; vec2 q = p, r = p - vec2(.497, .70);
  float d = length(r * vec2(1., 1.25)), a = atan(r.y, r.x), solto = smoothstep(.10, .46, d) * smoothstep(.56, .74, p.y);
  q += vec2(-r.y, r.x) / max(d, .001) * solto * .020 * sin(t * 1.7 + a * 3. - d * 5.);
  q += r * solto * .045 * sin(t * 1.15 + a * 2.);
  vec2 k = (p - vec2(.497, .37)) / vec2(.42, .44);
  q += olha * vec2(.020, .014) * sqrt(max(0., 1. - dot(k, k)));
  float ar = sin(t * 1.15);
  q = vec2(.5 + (q.x - .5) * (1. - .004 * ar), .82 + (q.y - .82) * (1. + .007 * ar) + .009 * sin(t * .9));
  float g = .014 * sin(t * .63) + olha.x * .012, s = sin(g), c = cos(g);
  q -= vec2(.5, .6); q = vec2(q.x * c - q.y * s, q.x * s + q.y * c) + vec2(.5, .6);
  q = (caixa.xy + q * caixa.zw) / tela;
  gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.);
}`;
// Piscar: a pálpebra da segunda imagem (REC: onde ela cai na imagem do Tako) desce com os cílios na ponta, só na elipse do olho.
const FS_TAKO = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D corpo, olhos; uniform float pisca; out vec4 cor;
const vec4 REC = vec4(.23, .34, .53, .22); const vec2 RAIO = vec2(.086);
void main() {
  cor = texture(corpo, v);
  if (pisca <= 0.) return;
  vec2 o = v.x < .5 ? vec2(.3365, .4510) : vec2(.6505, .4498), e = (v - o) / RAIO, s = v + vec2(0., (1. - pisca) * .115);
  float dentro = smoothstep(1., .9, length(e)), cilio = o.y + .046 - .024 * e.x * e.x;
  float cobre = max(smoothstep(.003, -.003, s.y - cilio), smoothstep(.9, 1., pisca));
  cor.rgb = mix(cor.rgb, textureLod(olhos, (s - REC.xy) / REC.zw, 0.).rgb, dentro * cobre);
}`;

function programa(gl, vs, fs) {
  const p = gl.createProgram(), u = {};
  for (const [tipo, txt] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); gl.attachShader(p, s); }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(' ') || 'shader');
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return { p, u };
}
function malha(gl, prog, campos, dados, indices) { // campos: nomes de atributos vec2, intercalados
  const vao = gl.createVertexArray(), buffers = [gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  campos.forEach((nome, i) => { const l = gl.getAttribLocation(prog.p, nome); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, campos.length * 8, i * 8); });
  return { vao, n: indices.length, soltar() { gl.deleteVertexArray(vao); buffers.forEach((b) => gl.deleteBuffer(b)); } };
}
function textura(gl, fonte) {
  const t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return t;
}
async function imagem(src) { const i = new Image(); i.src = src; await i.decode(); return i; }

// Os painéis são desenhados uma vez, numa folha, na nitidez da tela. Devolve a folha e onde cada um ficou (0 a 1).
function desenharFolha(m, q) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), vao = 4, larg = 2 * (m.raio * Math.max(...m.paineis.map((p) => p.arco)) * RAD + 2 * vao);
  let px = vao, py = vao, linha = 0;
  const lugar = m.paineis.map((p) => {
    const l = m.raio * p.arco * RAD;
    if (px + l + vao > larg + .01) { px = vao; py += linha + 2 * vao; linha = 0; }
    const r = { x: px, y: py, l, a: p.alt }; px += l + 2 * vao; linha = Math.max(linha, p.alt); return r;
  });
  const alt = py + linha + vao, [f1, f2, ic, recuo, entre] = m.letra;
  c.width = Math.ceil(larg * q); c.height = Math.ceil(alt * q); x.scale(c.width / larg, c.height / alt);
  m.paineis.forEach((p, i) => {
    const r = lugar[i], meio = r.a / 2, g = x.createLinearGradient(0, 0, r.l, r.a * .2);
    x.save(); x.translate(r.x, r.y); x.beginPath(); x.roundRect(0, 0, r.l, r.a, m.canto); x.clip();
    for (const [k, cor] of p.titulo ? [[0, '#fff'], [.55, '#fafdfd'], [1, '#edf5f4']] : [[0, '#e4f0ef'], [.5, '#f7fbfb'], [1, '#d9e9e8']]) g.addColorStop(k, cor);
    x.fillStyle = g; x.fillRect(0, 0, r.l, r.a);
    if (p.foto) { const f = fotos[p.foto - 1], e = Math.max(r.l / f.width, r.a / f.height); x.drawImage(f, (r.l - f.width * e) / 2, (r.a - f.height * e) / 2, f.width * e, f.height * e); }
    if (p.titulo) {
      x.fillStyle = '#0B2A2E'; x.beginPath(); x.roundRect(recuo, meio - ic / 2, ic, ic, 11); x.fill();
      x.save(); x.translate(recuo + ic / 2 - 9, meio - 9); x.scale(1.125, 1.125); x.strokeStyle = '#F1F7F6'; x.lineWidth = 1.4; x.lineJoin = x.lineCap = 'round'; x.stroke(new Path2D(ICONES[p.icone])); x.restore();
      const tx = recuo + ic + entre;
      x.fillStyle = '#0B2A2E'; x.font = `800 ${f1}px Manrope, Arial`; x.letterSpacing = -.02 * f1 + 'px'; x.fillText(p.titulo, tx, meio - 2);
      x.fillStyle = '#4F6568'; x.font = `400 ${f2}px Manrope, Arial`; x.letterSpacing = '0px'; x.fillText(p.texto, tx, meio + f2 + 2);
    }
    if (!p.foto) { x.beginPath(); x.roundRect(.5, .5, r.l - 1, r.a - 1, m.canto - .5); x.strokeStyle = '#cfe0df'; x.stroke(); }
    x.restore();
  });
  return { c, uv: lugar.map((r) => [r.x / larg, r.y / alt, r.l / larg, r.a / alt]) };
}

let gl = null, tela = null, rec = null, m = GRANDE, fotos = [], olhos = null, nitidez = Math.min(devicePixelRatio || 1, 2.5);
let angulo = 0, abertura = reduzido.matches ? 1 : 0, tempo = 0, olha = [0, 0], alvo = [0, 0], piscaEm = 2.4;

function montar() {
  m = celular.matches ? PEQUENO : GRANDE;
  const q = escalaAtual * nitidez, l = Math.round(m.l * q), a = Math.round(m.a * q), chave = `${m.l} ${Math.ceil(q * 4)}`;
  if (tela.width !== l || tela.height !== a) { tela.width = l; tela.height = a; gl.viewport(0, 0, l, a); }
  tela.style.width = m.l + 'px'; tela.style.height = m.a + 'px';
  if (rec.chave === chave) return;
  if (rec.anel) { gl.deleteTexture(rec.folha); rec.anel.soltar(); }
  const { c, uv } = desenharFolha(m, Math.min(3.5, q * 1.15)), dados = [], ind = [];
  m.paineis.forEach((p, i) => {
    const n = Math.ceil(p.arco / 1.5), [u, v, lu, av] = uv[i], base = dados.length / 4;
    for (let k = 0; k <= n; k++) for (const b of [0, 1]) dados.push((p.ang + p.arco * (k / n - .5)) * RAD, p.y + p.alt * (b - .5), u + lu * k / n, v + av * b);
    for (let j = base; j < base + 2 * n; j += 2) ind.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
  });
  rec.chave = chave; rec.folha = textura(gl, c); rec.anel = malha(gl, rec.pa, ['p', 'uv'], dados, ind);
}
function iniciar() {
  rec = { pa: programa(gl, VS_ANEL, FS_ANEL), pt: programa(gl, VS_TAKO, FS_TAKO) };
  const N = 56, dados = [], ind = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { dados.push(i / N, j / N); if (i < N && j < N) { const a = j * (N + 1) + i; ind.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } }
  rec.tako = malha(gl, rec.pt, ['p'], dados, ind); rec.corpo = textura(gl, tako); rec.olhos = textura(gl, olhos);
  gl.viewport(0, 0, tela.width, tela.height); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  montar();
}
const suave = (x) => x * x * (3 - 2 * x);
function piscada() { // fecha em 80 ms, abre em 150 ms e às vezes pisca duas vezes
  const d = tempo - piscaEm;
  if (d < 0) return 0;
  if (d > .26) { piscaEm = tempo + (Math.random() < .2 ? .12 : 2.2 + Math.random() * 3.4); return 0; }
  return d < .08 ? suave(d / .08) : d < .11 ? 1 : 1 - suave((d - .11) / .15);
}
function anel(frente, resto) {
  const { pa } = rec;
  gl.useProgram(pa.p); gl.bindVertexArray(rec.anel.vao); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rec.folha);
  gl.uniform2f(pa.u.tela, m.l, m.a); gl.uniform4f(pa.u.anel, m.x, m.y, m.raio, m.longe); gl.uniform1f(pa.u.frente, frente);
  gl.uniform2f(pa.u.gira, ((angulo + 80 * resto) % 360) * RAD, 1 - .3 * resto);
  gl.drawElements(gl.TRIANGLES, rec.anel.n, gl.UNSIGNED_SHORT, 0);
}
function desenhar() {
  if (!rec || gl.isContextLost()) return;
  const resto = Math.pow(1 - abertura, 3), { pt } = rec, [tx, ty, tl] = m.tako;
  gl.clear(gl.COLOR_BUFFER_BIT);
  anel(0, resto);
  gl.useProgram(pt.p); gl.bindVertexArray(rec.tako.vao);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, rec.olhos); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rec.corpo);
  gl.uniform1i(pt.u.olhos, 1); gl.uniform2f(pt.u.tela, m.l, m.a); gl.uniform4f(pt.u.caixa, tx, ty, tl, tl * tako.naturalHeight / tako.naturalWidth);
  gl.uniform1f(pt.u.t, tempo); gl.uniform2f(pt.u.olha, olha[0], olha[1]); gl.uniform1f(pt.u.pisca, piscada());
  gl.drawElements(gl.TRIANGLES, rec.tako.n, gl.UNSIGNED_SHORT, 0);
  anel(1, resto);
}

// Giro contínuo, com arrasto. Para fora da tela, com a aba oculta, pelo botão e em movimento reduzido.
let visivel = true, ligado = !reduzido.matches, quadro = 0, antes = 0, impulso = 0, arrasto = null;
function tique(agora) {
  const real = agora - antes, dt = Math.min(50, Math.max(0, real)) / 1000, f = 1 - Math.pow(.02, dt); antes = agora;
  abertura = Math.min(1, abertura + dt / 1.5);
  if (ligado) tempo += dt;
  if (!arrasto) { angulo += ((ligado ? -360 / VOLTA : 0) + impulso) * dt; impulso *= Math.pow(.04, dt); }
  olha = olha.map((o, i) => o + (alvo[i] - o) * f);
  desenhar(); medir(real);
  quadro = rec && visivel && !document.hidden && (ligado || arrasto || Math.abs(impulso) > 1) ? requestAnimationFrame(tique) : 0;
}
function acordar() { if (rec && !quadro) { antes = performance.now(); amostra = []; quadro = requestAnimationFrame(tique); } }
function estado() { pausa.setAttribute('aria-label', ligado ? 'Pausar animação' : 'Retomar animação'); palco.classList.toggle('pausado', !ligado); }

// Aparelho que não acompanha perde nitidez, não fluidez: cai um degrau quando a mediana passa de 20 ms por quadro. Se o
// degrau não adiantou (a economia de bateria do iPhone trava em 30), volta ao que era e para de tentar.
let amostra = [], degrau = null;
const placar = new URLSearchParams(location.search).has('fps') ? palco.appendChild(Object.assign(document.createElement('output'), { className: 'fps' })) : null;
function medir(ms) {
  if (amostra.push(ms) < 90) return;
  const o = amostra.slice(10).sort((a, b) => a - b), meio = o[o.length >> 1]; amostra = [];
  if (placar) placar.textContent = `${Math.round(1000 / meio)} fps · ${tela.width}×${tela.height} · pior 5%: ${o[Math.floor(o.length * .95)].toFixed(1)} ms`;
  if (degrau === 'fim') return;
  if (degrau && meio > degrau.meio * .85) { nitidez = degrau.nitidez; degrau = 'fim'; montar(); return; }
  degrau = null;
  if (meio > 20 && nitidez > 1) { degrau = { meio, nitidez }; nitidez = Math.max(1, nitidez * .7); montar(); }
}

palco.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, .solto')) return;
  arrasto = { x: e.clientX, t: e.timeStamp }; impulso = 0; palco.setPointerCapture(e.pointerId); acordar();
});
addEventListener('pointermove', (e) => {
  if (ligado && visivel) {
    const r = palco.getBoundingClientRect(), lim = (n) => Math.max(-1, Math.min(1, n));
    alvo = [lim((e.clientX - r.left - r.width / 2) / (r.width * .4)), lim((e.clientY - r.top - r.height * .4) / (r.height * .6))];
  }
  if (!arrasto) return;
  const graus = (e.clientX - arrasto.x) * (celular.matches ? .3 : .15), dt = Math.max(8, e.timeStamp - arrasto.t) / 1000;
  impulso = reduzido.matches ? 0 : Math.max(-160, Math.min(160, graus / dt));
  angulo += graus; arrasto = { x: e.clientX, t: e.timeStamp };
}, { passive: true });
for (const ev of ['pointerup', 'pointercancel']) palco.addEventListener(ev, (e) => { arrasto = null; if (e.pointerType !== 'mouse') alvo = [0, 0]; acordar(); });
document.documentElement.addEventListener('pointerleave', () => { alvo = [0, 0]; });
pausa.addEventListener('click', () => { ligado = !ligado; impulso = 0; estado(); acordar(); });
reduzido.addEventListener('change', () => { ligado = !reduzido.matches; estado(); acordar(); });
document.addEventListener('visibilitychange', acordar);
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) acordar(); }).observe(palco);

// O estágio é desenhado numa largura fixa (1440 ou 390) e acompanha a tela.
let escalaAtual = 1;
function escala() {
  const l = palco.clientWidth; escalaAtual = celular.matches ? Math.min(1.35, l / 390) : Math.min(1.12, l / 1440);
  palco.style.setProperty('--s', escalaAtual);
  if (rec) { montar(); desenhar(); }
}
new ResizeObserver(escala).observe(palco);
escala(); estado();

async function ligar() {
  const c = document.createElement('canvas'), ctx = c.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' });
  if (!ctx) return;
  const letras = ['400', '800'].map((p) => document.fonts.load(`${p} 16px Manrope`));
  [olhos, ...fotos] = await Promise.all(['tako-olhos', 'frasco-1', 'frasco-2', 'frasco-3'].map((n) => imagem(`/img/${n}.webp`)));
  await Promise.all([tako.decode(), ...letras]);
  c.className = 'tela'; tela = c; gl = ctx; iniciar(); desenhar();
  c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); palco.classList.remove('vivo'); cancelAnimationFrame(quadro); quadro = 0; rec = null; });
  c.addEventListener('webglcontextrestored', () => { iniciar(); desenhar(); palco.classList.add('vivo'); acordar(); });
  cena.append(c); palco.classList.add('vivo'); acordar();
}
ligar().catch((e) => { rec = null; palco.classList.remove('vivo'); console.warn('Cena do topo parada:', e.message); });
