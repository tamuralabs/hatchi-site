const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement, parado = matchMedia('(prefers-reduced-motion: reduce)');

// Topo: some ao descer, volta ao subir. No celular o botão só entra depois que o da abertura saiu da tela.
let antes = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  if (Math.abs(y - antes) < 6) return;
  raiz.classList.toggle('topo-fora', y > antes && y > 500);
  antes = y;
}, { passive: true });
new IntersectionObserver(([e]) => raiz.classList.toggle('passou', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('#acao'));

// Troca de IA: três telas reais, passo a passo.
const quadro = $('#filme'), passos = $$('.passo', quadro), tocar = $('#tocar');
let passo = 0, relogio = null;
const mostrar = (n) => {
  passo = n;
  passos.forEach((p, i) => p.setAttribute('aria-current', i === n));
  for (const f of $$('.filme', quadro)) $$('picture', f).forEach((p, i) => { p.classList.toggle('vis', i === n); p.setAttribute('aria-hidden', i !== n); });
};
const parar = (texto = 'Continuar') => { clearTimeout(relogio); relogio = null; quadro.classList.remove('rodando'); tocar.textContent = texto; };
const andar = () => {
  quadro.classList.remove('rodando'); void quadro.offsetWidth; quadro.classList.add('rodando');
  relogio = setTimeout(() => { if (passo < 2) { mostrar(passo + 1); andar(); } else parar('Ver de novo'); }, 2800);
};
tocar.addEventListener('click', () => { if (relogio) return parar(); if (passo === 2) mostrar(0); tocar.textContent = 'Pausar'; andar(); });
passos.forEach((p, i) => p.addEventListener('click', () => { parar(i === 2 ? 'Ver de novo' : 'Ver a troca acontecer'); mostrar(i); }));
$$('.filme img', quadro).forEach((i) => { if (i.closest('picture').classList.contains('vis')) return; new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { i.loading = 'eager'; o.disconnect(); } }, { rootMargin: '300px' }).observe(quadro); });
mostrar(0);

// Barra de apps
const leg = $('#app-legenda');
$$('.doca button').forEach((b) => b.addEventListener('click', () => {
  $$('.doca button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const { app, nome, texto, img, cel } = b.dataset, g = $('#app-img'), c = $('#app-cel');
  g.srcset = `/img/${img}-1100.webp 1100w, /img/${img}-2000.webp 2000w`; g.src = `/img/${img}-1100.webp`; g.alt = `App ${nome} do Hatchi`;
  c.src = `/img/cel-${cel}-780.webp`; c.alt = `App ${nome} do Hatchi no celular`;
  leg.className = `legenda a-${app}`; $('use', leg).setAttribute('href', `#i-${app}`); $('h3', leg).textContent = nome; $('p', leg).textContent = texto;
}));

// Um dia: o relógio acompanha a leitura
const cenas = $$('.cena'), horas = $$('.horas a');
const vigia = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  $('#relogio').textContent = e.target.dataset.hora;
  horas.forEach((a) => a.setAttribute('aria-current', a.hash === `#${e.target.id}`));
}), { rootMargin: '-35% 0px -60% 0px' });
cenas.forEach((c) => vigia.observe(c));

// Conta com os números de quem lê
const conta = () => {
  const v = +$('#vezes').value, m = +$('#minutos').value, h = v * m * 22 / 60;
  $('#o-vezes').textContent = v; $('#o-minutos').textContent = m;
  const n = h < 1 ? Math.round(h * 60) : h < 10 ? Math.round(h * 10) / 10 : Math.round(h);
  $('#horas').textContent = `${n.toLocaleString('pt-BR')} ${h < 1 ? 'minutos' : n < 2 ? 'hora' : 'horas'}`;
};
$('#vezes').addEventListener('input', conta); $('#minutos').addEventListener('input', conta); conta();

// Datas do teste contadas a partir de hoje
const dia = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
$('#ate').textContent = `Até ${dia(6)}`; $('#depois').textContent = `A partir de ${dia(7)}`;

// Vídeo: só baixa depois do toque
const janela = $('#video'), video = $('video', janela);
$('#ver-video').addEventListener('click', () => { if (!video.src) video.src = '/img/video-720.mp4'; janela.showModal(); video.play().catch(() => {}); });
$('#v-fechar').addEventListener('click', () => janela.close());
janela.addEventListener('close', () => video.pause());
