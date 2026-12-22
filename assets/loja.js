import { api, reais, el, $, iconeCategoria, campoCupom, naCentral } from './comum.js';

// Loja do site de vendas: mostra o catálogo, monta o carrinho e confere o cupom na central.
// Comprar leva o carrinho e o cupom para a central (/loja?skills=...&cupom=...), onde a pessoa entra ou cria a conta e paga.
let loja = null, filtro = 'todas', desconto = null;
const carrinho = new Set();
let lojaPronta; const prontaP = new Promise((r) => { lojaPronta = r; });
const cupom = campoCupom({
  quandoPronto: prontaP,
  para: 'skills',
  corpo: () => ({ skills: [...carrinho] }),
  aoMudar: (r) => { desconto = r; if (loja) render(); },
});

function cartaoSkill(s) {
  const noCarrinho = carrinho.has(s.slug);
  let botao;
  if (!s.disponivel) botao = el('button', { class: 'btn btn-linha btn-pequeno btn-bloco', type: 'button', disabled: true }, 'Em breve');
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
      !s.disponivel ? el('span', { class: 'tag breve' }, 'Em preparação') : null),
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
        // o kit tem preço próprio: a loja da central abre com ele separado (e o cupom), a pessoa entra e paga
        ? el('a', { class: 'btn btn-destaque btn-bloco', href: naCentral('/loja', { kit: k.slug, cupom: cupom.levar() }) }, 'Comprar kit')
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
  desenharTotal();
}

let ultimoCarrinho = '';
function desenharTotal() {
  if (!loja) return;
  const total = [...carrinho].reduce((t, s) => t + loja.skills.find((x) => x.slug === s).preco, 0);
  $('#carrinho').hidden = carrinho.size === 0;
  $('#carrinho-qtd').textContent = `${carrinho.size} ${carrinho.size === 1 ? 'skill' : 'skills'}`;
  const comDesconto = desconto && desconto.subtotalCentavos === total && desconto.totalCentavos != null ? desconto.totalCentavos : null;
  $('#carrinho-total').replaceChildren(...(comDesconto != null ? [el('s', { class: 'preco-antes' }, reais(total)), ' ', reais(comDesconto)] : [reais(total)]));
  // carrinho mudou com cupom aplicado: confere de novo (o cupom pode ter valor mínimo)
  const chave = [...carrinho].sort().join(',');
  if (chave !== ultimoCarrinho) { ultimoCarrinho = chave; if (cupom.codigo() && carrinho.size) cupom.reaplicar(); }
}

function comprar() {
  if (!carrinho.size) return;
  location.href = naCentral('/loja', { skills: [...carrinho].join(','), cupom: cupom.levar() });
}

async function iniciar() {
  try {
    loja = await api('GET', '/api/loja');
    const niveis = Object.values(loja.niveis || {});
    if (niveis.length) {
      $('#niveis').replaceChildren('Preço por complexidade: ', ...niveis.flatMap((n, i) => [i ? ' · ' : '', el('span', {}, `${n.nome} ${reais(n.preco)}`)]));
      $('#niveis').hidden = false;
    }
    $('#cupom-caixa').prepend(cupom.caixa);
    // carrinho pedido pelo link (?skills=a,b), como na loja da central
    const pedidas = (new URLSearchParams(location.search).get('skills') || '').split(',');
    for (const slug of pedidas) if (loja.skills.some((s) => s.slug === slug && s.disponivel)) carrinho.add(slug);
    render();
    lojaPronta();
    if (cupom.veioDoLink) $('#cupom-recolhe').open = true;
  } catch (e) { $('#lista').replaceChildren(el('p', { class: 'aviso erro' }, 'Não deu para carregar as skills agora. Recarregue a página em instantes.')); console.warn('Catálogo indisponível.', e); }
  $('#pagar').addEventListener('click', comprar);
}
iniciar();
