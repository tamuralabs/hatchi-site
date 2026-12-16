import { api, reais } from './comum.js';

// Os nomes e preços escritos no HTML valem sem JavaScript; aqui eles acompanham o catálogo.
try {
  const { skills } = await api('GET', '/api/loja');
  for (const li of document.querySelectorAll('#vitrine [data-slug]')) {
    const s = skills.find((x) => x.slug === li.dataset.slug);
    if (s) { li.querySelector('h3').textContent = s.nome; li.querySelector('b').textContent = reais(s.preco); }
  }
} catch (e) { console.warn('Catálogo indisponível; seguem os dados da página.', e); }

try {
  const { planoPrecoCentavos } = await api('GET', '/api/publico');
  if (planoPrecoCentavos) document.getElementById('preco-plano').textContent = reais(planoPrecoCentavos);
} catch (e) { console.warn('Preço do plano indisponível; segue o da página.', e); }
