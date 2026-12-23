(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const money = value => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]|[^a-z0-9]/g, '');
  const shortcuts = [
    ['scooter-x13-ex-foston', 'foston-x13-max', 'X13 EX × X13 Max'],
    ['scooter-eletrico-dx5', 'scooter-x13-ex-foston', 'Dx5 × X13 EX'],
    ['honeywhale-b20', 'oimotoo-s6', 'B20 × Oimotoo S6'],
    ['hitway-h18', 'honeywhale-g3-pro', 'H18 × G3 Pro']
  ];
  const photos = {
    'scooter-x13-ex-foston': '/assets/produtos/LP/x13-ex-capa-poster.webp',
    'foston-x13-max': '/assets/produtos/LP/x13-max-capa-poster.webp',
    'v9-max': '/assets/produtos/LP/v9-max-capa-poster.webp',
    'scooter-azm-x13': '/assets/produtos/REVIEW/azm-x13-vermelha.webp',
    'ouxi-v8-pro': '/assets/produtos/REVIEW/bike-v8-pro/capa-v8-pro.jpeg'
  };
  const descriptions = {
    'scooter-x13-ex-foston': 'Foston X13 EX escura estacionada na rua, vista de lado',
    'foston-x13-max': 'Detalhe do cesto, farol e roda dianteira da X13 Max branca',
    'v9-max': 'Ciclista na V9 Max de pneus largos junto a um muro',
    'scooter-azm-x13': 'AZM X13 vermelha com cesto frontal e encosto traseiro',
    'ouxi-v8-pro': 'Duas bicicletas Ouxi V8 Pro com selim marrom sobre fundo escuro'
  };
  const fields = [
    ['preco', 'Preço', money, -1, 'Preço menor', 'Preço maior'],
    ['nota', 'Nota', n => n.toFixed(1).replace('.', ',') + '/10', 1, 'Nota maior', 'Nota menor'],
    ['watts', 'Potência', n => n + ' W', 1, 'Mais potência', 'Menos potência'],
    ['autonomia', 'Autonomia', String, 1, 'Maior alcance declarado', 'Menor alcance declarado'],
    ['cargaKg', 'Carga máxima', n => n + ' kg', 1, 'Suporta mais peso', 'Suporta menos peso'],
    ['velocidade', 'Velocidade', String],
    ['bateria', 'Bateria', String],
    ['freios', 'Freios', String],
    ['partida', 'Partida', String]
  ];
  const notice = $('#aviso');
  const inputs = [$('#a'), $('#b')];
  let catalog, pair, timer;

  function element(tag, classes, content) {
    const node = document.createElement(tag);
    node.className = classes;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function card(model, index) {
    const box = element('article', 'glass flex min-w-0 flex-col overflow-hidden');
    if (pair.every(m => photos[m.slug])) {
      const img = element('img', 'aspect-video w-full object-contain bg-slate-50');
      img.width = 480;
      img.height = 270;
      img.alt = descriptions[model.slug];
      img.src = photos[model.slug];
      box.append(img);
    }
    const body = element('div', 'flex flex-1 flex-col p-3 md:p-5');
    const score = fields[1][2](model.nota);
    const review = element('a', 'mt-3 text-center text-sm font-bold text-orange-700 underline', 'Ler review');
    review.href = model.review;
    const cta = element('a', 'mt-3 rounded-xl bg-brand-yellow px-2 py-3 text-center text-sm font-extrabold text-black hover:bg-yellow-300', 'Ver no Mercado Livre');
    cta.href = model.ml;
    cta.target = '_blank';
    cta.rel = 'sponsored noopener';
    cta.dataset.produto = model.slug;
    cta.onclick = () => window.tdmAfiliado(cta);
    for (const link of [cta, review]) link.setAttribute('aria-label', link.textContent + ' · ' + model.nome);
    body.append(
      element('span', 'text-xs font-bold uppercase tracking-wider text-orange-700', 'Produto ' + (index + 1)),
      element('h3', 'mb-3 mt-1 flex-1 break-words font-extrabold md:text-2xl', model.nome),
      element('span', 'text-xs font-bold sm:text-sm', '★ ' + score + ' · ' + model.watts + ' W'),
      element('strong', 'mt-2 text-base font-black text-emerald-700 md:text-2xl', money(model.preco)),
      cta, review
    );
    box.append(body);
    return box;
  }

  function compareRows() {
    const rows = $('tbody');
    rows.replaceChildren();
    const balance = pair.map(m => {
      const box = element('div', 'rounded-xl bg-slate-50 p-4 text-sm');
      box.append(element('h3', 'mb-2 font-bold', m.nome));
      return box;
    });
    let matches = 0;
    for (const [key, label, format, direction, pro, con] of fields) {
      const values = pair.map(m => m[key]);
      if (values.every(v => v == null)) continue;
      // Para faixas, comparar somente o limite superior publicado.
      const numbers = values.map(v => key === 'autonomia' ? Number(v?.match(/\d+/g)?.at(-1)) : v);
      const diff = direction * (numbers[0] - numbers[1]);
      const winner = diff > 0 ? 0 : diff < 0 ? 1 : -1;
      const row = rows.insertRow();
      row.className = 'border-t border-slate-200';
      const title = element('th', 'p-2 text-left sm:p-4', label);
      title.scope = 'row';
      row.append(title);
      if (winner >= 0) matches++;
      values.forEach((value, i) => {
        const win = i === winner;
        row.append(element('td', win ? 'bg-emerald-50 p-2 font-bold text-emerald-700' : 'p-2 text-brand-muted',
          value == null ? '—' : (win ? '✓ ' : '') + format(value)));
        if (winner >= 0) balance[i].append(element('p', win ? 'mt-1 text-emerald-700' : 'mt-1 text-brand-muted',
          (win ? '+ ' + pro : '− ' + con) + ' · ' + format(value)));
      });
    }
    if (!matches) balance.forEach(box => box.append('Sem vantagem mensurável nos dados comuns.'));
    $('#balanco').replaceChildren(...balance);
    const [cheap, other] = [...pair].sort((a, b) => a.preco - b.preco);
    const delta = other.preco - cheap.preco;
    const cost = delta ? cheap.nome + ' custa ' + money(delta) + ' a menos.' : 'Os preços registrados são iguais.';
    const score = cheap.nota === other.nota ? 'Há empate na avaliação editorial.' :
      (cheap.nota > other.nota ? cheap : other).nome + ' tem a maior nota editorial.';
    const range = pair.some(m => !m.autonomia) ? ' Falta confirmar a autonomia para comparar o alcance dos dois.' : '';
    const verdict = delta && cheap.nota > other.nota
      ? cheap.nome + ' combina a maior nota editorial com uma economia de ' + money(delta) + ' na compra.'
      : cost + ' ' + score;
    $('#resumo').textContent = verdict + range;
  }

  function simulate(fromUser) {
    clearTimeout(timer);
    const out = $('#retorno');
    if (!$('#trajeto').checkValidity()) {
      out.textContent = 'Informe a distância e de 1 a 31 dias de uso.';
      return;
    }
    const km = $('#km').valueAsNumber;
    const days = $('#dias').valueAsNumber;
    const mode = $('#modo').value;
    const rates = { app: 2.30, carro: 6.30 / 11, moto: 6.30 / 35 };
    const current = mode === 'onibus' ? (km ? 2 * 5 * days : 0) : km * days * rates[mode];
    const savings = current - km * days * 0.025 * 0.95;
    out.replaceChildren(...pair.map(m => {
      const box = element('div', 'rounded-xl border border-slate-200 bg-slate-50 p-4');
      const months = savings > 0 ? Math.ceil(m.preco / savings) : 0;
      box.append(element('h3', 'font-bold', m.nome),
        element('p', 'my-1 text-lg font-extrabold', money(savings) + '/mês'),
        element('p', 'text-sm text-brand-muted', months ? 'Retorno em ' + months + (months === 1 ? ' mês' : ' meses') : 'Sem retorno nesse cenário'));
      return box;
    }));
    if (fromUser) timer = setTimeout(() => window.gtag('event', 'calculadora_economia', {
      produto: pair.map(m => m.slug).join('_vs_'), modo: mode, km_dia: km, dias_mes: days, economia_mensal: Math.round(savings)
    }), 1500);
  }

  function render(a, b) {
    notice.textContent = '';
    pair = [catalog.get(a), catalog.get(b)];
    pair.forEach((m, i) => {
      inputs[i].value = m.nome;
      $('thead tr').cells[i + 1].textContent = m.nome;
    });
    $('#cards').replaceChildren(...pair.map(card));
    compareRows();
    simulate(false);
    $('#resultado').hidden = false;
    const url = new URL(location.href);
    url.searchParams.set('a', a);
    url.searchParams.set('b', b);
    history.replaceState(null, '', url);
    for (const pill of document.querySelectorAll('#rapidos button')) {
      pill.setAttribute('aria-pressed', pill.dataset.pair === a + '/' + b);
    }
  }

  function init(data) {
    catalog = new Map(Object.entries(data).map(([slug, m]) => [slug, { ...m, slug }]));
    const models = [...catalog.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    for (const m of models) $('#modelos').append(new Option(m.nome, m.nome));
    for (const [a, b, label] of shortcuts) {
      if (!catalog.has(a) || !catalog.has(b)) continue;
      const pill = element('button', 'rounded-full border border-slate-300 bg-white px-3 py-2 hover:border-orange-500 aria-pressed:border-orange-500 aria-pressed:bg-orange-50 aria-pressed:text-orange-700', label);
      pill.dataset.pair = a + '/' + b;
      pill.onclick = () => render(a, b);
      $('#rapidos').append(pill);
    }
    for (const input of inputs) input.onfocus = () => input.select();
    $('#duelo button').disabled = false;
    $('#duelo').onsubmit = event => {
      event.preventDefault();
      const [a, b] = inputs.map(input => {
        const q = normalize(input.value);
        const found = models.filter(m => normalize(m.nome).includes(q));
        return found.find(m => normalize(m.nome) === q)?.slug || (found.length === 1 && found[0].slug);
      });
      if (!a || !b) notice.textContent = 'Selecione um modelo da lista em cada campo.';
      else if (a === b) notice.textContent = 'Escolha dois modelos diferentes.';
      else render(a, b);
    };
    $('#trajeto').onsubmit = event => event.preventDefault();
    $('#trajeto').oninput = () => simulate(true);
    $('#copiar').onclick = async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        notice.textContent = 'Link do duelo copiado.';
      } catch {
        notice.textContent = 'Copie o link da barra de endereço para compartilhar este duelo.';
      }
    };
    const params = new URLSearchParams(location.search);
    const a = params.get('a'), b = params.get('b');
    if (catalog.has(a) && catalog.has(b) && a !== b) render(a, b);
    else {
      render(...shortcuts[0]);
      if (a !== null || b !== null) notice.textContent = 'Duelo inválido. Exibindo X13 EX e X13 Max.';
    }
  }

  fetch('/assets/data/comparador-modelos.json')
    .then(response => {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(init)
    .catch(error => {
      console.error(error);
      notice.textContent = 'Não foi possível carregar o comparador. Recarregue a página.';
    });
})();
