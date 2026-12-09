import { api, reais, el, $, iconeCategoria } from './comum.js';

async function vitrine() {
  const alvo = $('#vitrine');
  try {
    const loja = await api('GET', '/api/loja');
    const destaque = ['fotos-de-produto', 'diagnostico-de-midia', 'anuncios-de-marketplace', 'neuromarketing', 'cortes-do-youtube', 'margem-e-preco'];
    const itens = destaque.map((s) => loja.skills.find((x) => x.slug === s)).filter(Boolean);
    alvo.replaceChildren(...itens.map((s) => el('article', { class: 'cartao skill' },
      el('div', { class: 'topo-cartao' }, iconeCategoria(s.categoria), el('span', { class: 'valor' }, reais(s.preco))),
      el('h3', {}, s.nome),
      el('p', {}, s.entrega),
    )));
  } catch {
    alvo.replaceChildren(el('p', { class: 'mudo' }, 'Não consegui carregar as skills agora. ', el('a', { href: '/loja' }, 'Abrir a loja')));
  }
}

async function preco() {
  try {
    const p = await api('GET', '/api/publico');
    const alvo = $('#preco-plano');
    if (p.planoPrecoCentavos) { alvo.textContent = reais(p.planoPrecoCentavos); alvo.append(el('small', {}, '/mês')); }
    else alvo.textContent = 'em breve';
  } catch { /* fica o traço */ }
}

vitrine();
preco();
