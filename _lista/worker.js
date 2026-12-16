// Lista de acesso do Hatchi (lista.hatchi.com.br). Guarda só o e-mail, de onde veio e quando.
// POST / entra na lista; POST /sair apaga. A resposta não revela se o e-mail já estava lá.
const SITE = 'https://hatchi.com.br';
const AVISO = '2026-12-16'; // versão do texto de privacidade aceito
const ORIGENS = ['topo', 'final', 'comecar'];
const EMAIL = /^[^\s@<>"',;]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

const responder = (status, corpo) => new Response(corpo ? JSON.stringify(corpo) : null, {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400',
  },
});

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    if (pathname !== '/' && pathname !== '/sair') return responder(404, { erro: 'Não encontrado.' });
    if (req.method === 'OPTIONS') return responder(204);
    if (req.method !== 'POST') return responder(405, { erro: 'Método não aceito.' });
    if (req.headers.get('Origin') !== SITE) return responder(403, { erro: 'Origem não aceita.' });
    const { success } = await env.LIMITE.limit({ key: req.headers.get('CF-Connecting-IP') || 'sem-ip' });
    if (!success) return responder(429, { erro: 'Muitas tentativas seguidas. Espere um minuto e tente de novo.' });

    let dados;
    try {
      const texto = await req.text();
      if (texto.length > 2000) return responder(413, { erro: 'Pedido grande demais.' });
      dados = JSON.parse(texto);
    } catch { return responder(400, { erro: 'Pedido inválido.' }); }
    const email = String(dados?.email ?? '').trim().toLowerCase();
    if (email.length > 254 || !EMAIL.test(email)) return responder(422, { erro: 'Confira o e-mail: parece faltar alguma parte.' });
    if (dados.site) return responder(200, { ok: true }); // campo escondido preenchido: robô

    try {
      if (pathname === '/sair') await env.DB.prepare('DELETE FROM contatos WHERE email = ?').bind(email).run();
      else await env.DB.prepare('INSERT INTO contatos (email, origem, aviso) VALUES (?, ?, ?) ON CONFLICT (email) DO NOTHING')
        .bind(email, ORIGENS.includes(dados.origem) ? dados.origem : 'outra', AVISO).run();
    } catch (e) {
      console.error(JSON.stringify({ evento: 'lista.gravacao_falhou', rota: pathname, erro: e.message }));
      return responder(503, { erro: 'Não conseguimos gravar agora. Tente de novo em instantes.' });
    }
    return responder(200, { ok: true });
  },
};
