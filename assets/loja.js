import { api, reais, el, $, aviso, iconeCategoria } from './comum.js';

let loja = null, filtro = 'todas', logado = false;
const carrinho = new Set();

function cartaoSkill(s) {
  const noCarrinho = carrinho.has(s.slug);
  let botao;
  if (s.comprada) botao = el('span', { class: 'tag tenho' }, 'Você já tem');
  else if (!s.disponivel) botao = el('button', { class: 'btn btn-linha btn-pequeno btn-bloco', type: 'button', disabled: true }, 'Em breve');
  else botao = el('button', {
    class: `btn ${noCarrinho ? 'btn-escuro' : 'btn-linha'} btn-pequeno btn-bloco`, type: 'button', 'aria-pressed': noCarrinho ? 'true' : 'false',
    onclick: () => { noCarrinho ? carrinho.delete(s.slug) : carrinho.add(s.slug); render(); },
  }, noCarrinho ? 'No carrinho' : 'Adicionar');
  return el('article', { class: 'cartao skill' },
    el('div', { class: 'topo-cartao' }, iconeCategoria(s.categoria), el('span', { class: 'valor' }, reais(s.preco))),
    el('h3', {}, s.nome),
    el('p', {}, s.entrega),
    el('div', { class: 'tags' },
      loja.niveis?.[s.nivel] ? el('span', { class: 'tag' }, loja.niveis[s.nivel].nome) : null,
      el('span', { class: 'tag' }, loja.categorias[s.categoria]),
      ...s.requer.map((r) => el('span', { class: 'tag' }, `Requer ${r}`)),
      !s.disponivel && !s.comprada ? el('span', { class: 'tag breve' }, 'Em preparação') : null),
    el('div', { class: 'rodape-cartao' }, botao),
  );
}

function cartaoKit(k) {
  const nomes = k.skills.map((s) => loja.skills.find((x) => x.slug === s)?.nome).filter(Boolean);
  return el('article', { class: 'cartao' },
    el('h3', {}, k.nome),
    el('div', { class: 'preco' }, reais(k.preco)),
    el('p', { class: 'preco-de' }, 'Separadas: ', el('s', {}, reais(k.precoAvulso))),
    el('ul', { class: 'lista-check' }, ...nomes.map((n) => el('li', {}, n))),
    el('div', { class: 'rodape-cartao' },
      k.disponivel
        ? el('button', { class: 'btn btn-destaque btn-bloco', type: 'button', onclick: () => comprar({ kit: k.slug }) }, 'Comprar kit')
        : el('button', { class: 'btn btn-linha btn-bloco', type: 'button', disabled: true }, 'Em breve')),
  );
}

function cartaoIncluida(s) {
  return el('article', { class: 'cartao skill' },
    el('div', { class: 'topo-cartao' }, iconeCategoria(s.categoria), el('span', { class: 'valor' }, 'Grátis')),
    el('h3', {}, s.nome),
    el('p', {}, s.entrega),
    el('div', { class: 'tags' },
      el('span', { class: 'tag' }, loja.categorias[s.categoria]),
      s.disponivel ? el('span', { class: 'tag tenho' }, 'No plano') : el('span', { class: 'tag breve' }, 'Em preparação')),
    s.credito ? el('p', { class: 'mudo pequeno rodape-cartao' }, `Créditos: ${s.credito}${s.licenca ? ` · licença ${s.licenca}` : ''}`) : null,
  );
}

function render() {
  const cats = ['todas', ...Object.keys(loja.categorias)];
  $('#filtros').replaceChildren(...cats.map((c) => el('button', {
    class: 'chip', type: 'button', 'aria-pressed': filtro === c ? 'true' : 'false', onclick: () => { filtro = c; render(); },
  }, c === 'todas' ? 'Todas' : loja.categorias[c])));
  const itens = loja.skills.filter((s) => filtro === 'todas' || s.categoria === filtro);
  $('#lista').replaceChildren(...(itens.length ? itens.map(cartaoSkill) : [el('p', { class: 'mudo' }, 'Nenhuma skill nesta área ainda.')]));
  $('#kits').replaceChildren(...loja.kits.map(cartaoKit));
  const inc = (loja.incluidas || []).filter((s) => filtro === 'todas' || s.categoria === filtro);
  $('#incluidas-resumo').textContent = `Ver ${inc.length === 1 ? 'a skill incluída' : `as ${inc.length} skills incluídas`}${filtro === 'todas' ? '' : ' nesta área'}`;
  $('#incluidas-caixa').hidden = inc.length === 0;
  $('#incluidas').replaceChildren(...(inc.length ? inc.map(cartaoIncluida) : [el('p', { class: 'mudo' }, 'Nenhuma incluída nesta área.')]));
  const total = [...carrinho].reduce((t, s) => t + loja.skills.find((x) => x.slug === s).preco, 0);
  $('#carrinho').hidden = carrinho.size === 0;
  $('#carrinho-qtd').textContent = `${carrinho.size} ${carrinho.size === 1 ? 'skill' : 'skills'}`;
  $('#carrinho-total').textContent = reais(total);
}

async function comprar(pedido) {
  // o cadastro ainda não abriu: quem tenta comprar vai para a lista de espera
  if (!logado) { location.href = '/comecar'; return; }
  const btn = $('#pagar'); btn.disabled = true;
  try {
    const r = await api('POST', '/api/loja/checkout', pedido);
    location.href = r.url;
  } catch (e) { aviso($('#aviso'), 'erro', e.message); btn.disabled = false; window.scrollTo({ top: 0, behavior: 'smooth' }); }
}

async function iniciar() {
  const q = new URLSearchParams(location.search);
  if (q.get('compra') === 'ok') aviso($('#aviso'), 'ok', 'Pagamento recebido. As skills aparecem no seu Hatchi em instantes (no Pix, assim que o banco confirmar).');
  if (q.get('compra') === 'cancelada') aviso($('#aviso'), 'info', 'Compra cancelada. Nada foi cobrado.');
  logado = false;
  try {
    loja = await api('GET', '/api/loja');
    const niveis = Object.values(loja.niveis || {});
    if (niveis.length) {
      $('#niveis').replaceChildren('Preço por complexidade: ', ...niveis.flatMap((n, i) => [i ? ' · ' : '', el('span', {}, `${n.nome} ${reais(n.preco)}`)]));
      $('#niveis').hidden = false;
    }
    render();
  }
  catch (e) { $('#lista').replaceChildren(el('p', { class: 'aviso erro' }, e.message)); }
  $('#pagar').addEventListener('click', () => comprar({ skills: [...carrinho] }));
}
iniciar();
