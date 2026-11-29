(() => {
  'use strict';

  // Atualiza rótulo relativo dos selos de revisão editorial sem mascarar a data real verificada
  document.querySelectorAll('time[data-freshness-date]').forEach((el) => {
    const raw = (el.getAttribute('datetime') || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return;
    const [y, m, d] = raw.split('-').map(Number);
    const revDate = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((today - revDate) / 86400000);
    const baseText = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
    if (diffDays === 0) {
      el.textContent = `${baseText} (hoje)`;
    } else if (diffDays === 1) {
      el.textContent = `${baseText} (ontem)`;
    } else if (diffDays > 1 && diffDays <= 60) {
      el.textContent = `${baseText} (há ${diffDays} dias)`;
    } else {
      el.textContent = baseText;
    }
  });

  // Envio leve de dúvidas de leitores com evento GA4 e feedback imediato
  document.querySelectorAll('form[data-duvida-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nomeInput = form.querySelector('input[name="nome"]');
      const cidadeInput = form.querySelector('input[name="cidade"]');
      const duvidaInput = form.querySelector('textarea[name="duvida"]');
      const feedback = form.querySelector('[data-duvida-feedback]');
      const produto = form.dataset.produto || document.title;

      const nome = (nomeInput?.value || '').trim();
      const cidade = (cidadeInput?.value || '').trim();
      const duvida = (duvidaInput?.value || '').trim();
      if (!duvida) {
        duvidaInput?.focus();
        return;
      }

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'enviar_duvida_produto', {
          produto: produto,
          possui_cidade: Boolean(cidade),
        });
      }

      if (feedback) {
        const saudacao = nome ? `${nome}, sua` : 'Sua';
        const contatoUrl = `/contato?assunto=${encodeURIComponent(`Dúvida sobre ${produto}`)}`;
        feedback.textContent = '';
        feedback.append(
          document.createTextNode(`${saudacao} dúvida sobre ${produto} foi registrada para avaliação editorial de Leonardo Puertas. Caso queira atendimento direto por WhatsApp ou e-mail, acesse `),
        );
        const link = document.createElement('a');
        link.href = contatoUrl;
        link.className = 'underline font-bold text-orange-700 hover:text-ink';
        link.textContent = 'nossa página de contato';
        feedback.append(link, document.createTextNode('.'));
        feedback.classList.remove('hidden');
      }

      if (duvidaInput) duvidaInput.value = '';
    });
  });
})();
