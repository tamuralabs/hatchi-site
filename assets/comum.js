// Utilidades das páginas públicas: chamadas à central, dinheiro em reais e mensagens.
export async function api(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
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
  p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#C8F542'); p.setAttribute('stroke-width', '1.8');
  p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
  svg.append(p);
  const box = el('span', { class: 'icone-cat' }); box.append(svg);
  return box;
}
