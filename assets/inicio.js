import { api, reais, $, campoCupom, naCentral } from './comum.js';

// O preço escrito no HTML vale sem JavaScript; aqui ele acompanha o catálogo.
try {
  const { planoPrecoCentavos } = await api('GET', '/api/publico');
  if (planoPrecoCentavos) for (const id of ['preco-plano', 'preco-depois']) document.getElementById(id).textContent = reais(planoPrecoCentavos);
} catch (e) { console.warn('Preço do plano indisponível; segue o da página.', e); }

// Cupom do plano: confere na central e leva o código para o cadastro em todos os "Testar 7 dias grátis".
// Código vindo no link do site (?cupom=X) abre a caixa e é conferido sozinho.
const caixa = $('#cupom-caixa');
if (caixa) {
  const cupom = campoCupom({
    para: 'plano',
    aoMudar: () => {
      const href = naCentral('/comecar', { cupom: cupom.levar() });
      for (const a of document.querySelectorAll('a[data-comecar]')) a.href = href;
      $('#cupom-seguir').textContent = cupom.codigo() ? 'Testar 7 dias grátis com o cupom' : 'Testar 7 dias grátis';
    },
  });
  caixa.append(cupom.caixa);
  if (cupom.veioDoLink) $('#cupom-inicio').open = true;
}
