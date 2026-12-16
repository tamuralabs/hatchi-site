import { api, reais } from './comum.js';

// O preço escrito no HTML vale sem JavaScript; aqui ele acompanha o catálogo.
try {
  const { planoPrecoCentavos } = await api('GET', '/api/publico');
  if (planoPrecoCentavos) document.getElementById('preco-plano').textContent = reais(planoPrecoCentavos);
} catch (e) { console.warn('Preço do plano indisponível; segue o da página.', e); }
