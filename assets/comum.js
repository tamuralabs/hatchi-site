// Utilidades das páginas públicas: dados do site, cupom na central, dinheiro em reais e mensagens.
// <html data-central> aponta a central (cadastro, login e pagamento): só o cupom é consultado lá.
export const CENTRAL = document.documentElement.dataset.central || 'https://central.hatchi.com.br';
export async function api(method, path, body) {
  const res = await fetch(path === '/api/cupom' ? CENTRAL + path : path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
    signal: AbortSignal.timeout(12000),
  });
  let data = null;
  try { data = await res.json(); } catch { /* resposta sem corpo */ }
  if (!res.ok) {
    const err = new Error(data?.erro || 'Não foi possível concluir agora. Tente de novo em instantes.');
    err.status = res.status; err.codigo = data?.codigo; err.dados = data;
    throw err;
  }
  return data;
}

export const reais = (centavos) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function aviso(el, tipo, texto) {
  if (!el) return;
  el.className = `aviso ${tipo}`;
  el.textContent = texto;
  el.hidden = !texto;
  if (texto) el.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(String(k)));
  return n;
};

// Ícone por categoria de skill (traço simples, sem emoji)
const PATHS = {
  'imagem-video': 'M4 6h16v12H4z M4 15l4-4 4 4 3-3 5 5',
  'midia-paga': 'M4 18V8 M10 18V4 M16 18v-7 M3 20h18',
  'loja': 'M5 8h14l-1 11H6z M9 8V6a3 3 0 016 0v2',
  'conteudo': 'M6 4h9l3 3v13H6z M9 11h6 M9 15h6',
  'dados': 'M4 19V5 M4 19h16 M8 15l3-4 3 2 5-6',
  'sistemas': 'M8 8l-4 4 4 4 M16 8l4 4-4 4 M13 6l-2 12',
};
export function iconeCategoria(cat) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', PATHS[cat] || PATHS.sistemas);
  p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#F1F7F6'); p.setAttribute('stroke-width', '1.8');
  p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
  svg.append(p);
  const box = el('span', { class: 'icone-cat' }); box.append(svg);
  return box;
}

// Campo de cupom: confere o código na central e avisa quem usa (aoMudar recebe o resultado ou null).
// O código também chega pelo link (?cupom=X): preenche e confere sozinho.
// Sem resposta da central (rede), o código segue para lá no link, onde é conferido de novo.
const CODIGO = /^[A-Z0-9_-]{3,40}$/;
export function campoCupom({ para, corpo = () => ({}), aoMudar = () => {}, quandoPronto = Promise.resolve() }) {
  const id = `cupom-${para}`;
  const input = el('input', { id, name: 'cupom', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters', maxlength: '40', placeholder: 'Ex.: BEMVINDO', 'aria-describedby': `${id}-msg` });
  const btn = el('button', { class: 'btn btn-linha', type: 'button' }, 'Aplicar');
  const msg = el('p', { class: 'cupom-msg', id: `${id}-msg`, 'aria-live': 'polite' });
  let aplicado = null, semResposta = null;
  const dizer = (texto, tipo) => { msg.textContent = texto.replace(/R\$ (?=\d)/g, 'R$\u00a0'); msg.className = `cupom-msg${tipo ? ` ${tipo}` : ''}`; };
  async function aplicar() {
    const codigo = input.value.trim().toUpperCase();
    aplicado = null; semResposta = null; dizer('');
    if (!codigo) { aoMudar(null); return; }
    if (!CODIGO.test(codigo)) { dizer('Confira o código: use só letras, números, - ou _.', 'erro'); aoMudar(null); return; }
    input.value = codigo; btn.disabled = true; dizer('Conferindo o cupom…');
    try {
      const r = await api('POST', '/api/cupom', { codigo, para, ...corpo() });
      if (!r.valido) { dizer(r.erro || 'Cupom não encontrado.', 'erro'); aoMudar(null); return; }
      const valores = para === 'plano' && r.totalCentavos != null && r.subtotalCentavos != null ? `: ${reais(r.totalCentavos)} em vez de ${reais(r.subtotalCentavos)}` : '';
      aplicado = r; dizer(`${r.codigo}: ${r.descricao}${valores}.`, 'ok'); aoMudar(r);
    } catch (e) {
      if (e.status) { dizer(e.message, 'erro'); aoMudar(null); return; }
      semResposta = codigo; dizer('Não deu para conferir o cupom agora. Tente de novo em instantes.', 'erro'); aoMudar(null);
    } finally { btn.disabled = false; }
  }
  btn.addEventListener('click', aplicar);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); aplicar(); } });
  const daUrl = (new URLSearchParams(location.search).get('cupom') || '').trim().toUpperCase();
  if (CODIGO.test(daUrl)) { input.value = daUrl; quandoPronto.then(aplicar, () => {}); }
  const caixa = el('div', { class: 'cupom-campo' }, el('label', { for: id }, 'Código do cupom'), el('div', { class: 'cupom-linha' }, input, btn), msg);
  return { caixa, veioDoLink: !!input.value, codigo: () => aplicado?.codigo || null, levar: () => aplicado?.codigo || semResposta, reaplicar: aplicar };
}

// Link para a central levando o cupom, quando houver
export function naCentral(caminho, params = {}) {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return `${CENTRAL}${caminho}${q.size ? `?${q}` : ''}`;
}
