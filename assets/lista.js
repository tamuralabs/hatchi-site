// Formulários da lista de acesso (início, começar e privacidade).
const LISTA = location.hostname === 'hatchi.com.br' ? 'https://lista.hatchi.com.br' : '/api/lista';

for (const f of document.querySelectorAll('form[data-lista]')) {
  const campo = f.elements.email, botao = f.querySelector('button'), recado = f.querySelector('[role=status]'), rotulo = botao.textContent;
  const sair = f.dataset.lista === 'sair';
  const dizer = (texto, erro) => { recado.textContent = texto; f.classList.toggle('com-erro', !!erro); campo.setAttribute('aria-invalid', String(!!erro)); };
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (botao.disabled) return;
    if (!campo.value.trim() || !campo.checkValidity()) { dizer('Digite um e-mail válido, como voce@empresa.com.br.', true); campo.focus(); return; }
    botao.disabled = true; botao.textContent = 'Enviando'; dizer('');
    try {
      const r = await fetch(LISTA + (sair ? '/sair' : '/'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(12000),
        body: JSON.stringify({ email: campo.value, origem: f.dataset.lista, site: f.elements.site.value }),
      });
      const d = await r.json().catch(() => null);
      if (!r.ok || !d?.ok) throw Object.assign(new Error(d?.erro || ''), { dela: true });
      f.classList.add('feito');
      dizer(sair ? 'Pronto. Se este e-mail estava na lista, ele foi apagado.' : 'Pronto, você está na lista. Avisamos você quando o cadastro abrir.');
    } catch (err) {
      if (!err.dela) console.warn('Lista de acesso indisponível.', err);
      dizer((err.dela && err.message) || 'Não deu para enviar agora. Confira a conexão e tente de novo.', true);
    } finally { botao.disabled = false; botao.textContent = rotulo; }
  });
}
