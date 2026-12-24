(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const toggle = $('#nav-toggle');
  const mobile = $('#mobile-nav');
  function menu(open) {
    mobile.classList.toggle('hidden', !open);
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  toggle.onclick = () => menu(mobile.classList.contains('hidden'));
  mobile.onclick = event => { if (event.target.closest('a')) menu(false); };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobile.classList.contains('hidden')) {
      menu(false);
      toggle.focus();
    }
  });
  const money = value => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]|[^a-z0-9]/g, '');
  const shortcuts = [
    ['scooter-x13-ex-foston', 'foston-x13-max', 'X13 EX × X13 Max'],
    ['scooter-eletrico-dx5', 'scooter-x13-ex-foston', 'Dx5 × X13 EX'],
    ['honeywhale-b20', 'oimotoo-s6', 'B20 × Oimotoo S6'],
    ['hitway-h18', 'honeywhale-g3-pro', 'H18 × G3 Pro']
  ];
  const categories = { todos: 'Todos', bikes: 'Bikes Elétricas', scooters: 'Scooters', patinetes: 'Patinetes', motos: 'Motos' };
  const notice = $('#aviso');
  const slots = ['a', 'b', 'c'];
  const selected = new Map();
  const pickers = new Map();
  let catalog, models, category = 'todos', third = false, active, timer;
  const selectedModels = () => slots.flatMap(key => selected.has(key) ? [selected.get(key)] : []);
  const grade = value => value.toFixed(1).replace('.', ',') + '/10';
  const range = model => Number(model.autonomia?.match(/\d+/g)?.at(-1));

  function element(tag, classes, content) {
    const node = document.createElement(tag);
    node.className = classes;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function photo(model, compact) {
    const img = element('img', compact ? 'h-12 w-12 shrink-0 rounded-lg bg-white object-contain' :
      'aspect-video w-full bg-white object-contain');
    img.width = compact ? 48 : 480;
    img.height = compact ? 48 : 270;
    img.alt = model.alt;
    img.loading = compact ? 'lazy' : 'eager';
    img.src = model.imagem;
    return img;
  }

  function summary(model) {
    const text = element('span', 'min-w-0 flex-1 text-left');
    text.append(element('span', 'block break-words text-sm font-extrabold', model.nome),
      element('span', 'block text-xs font-medium text-brand-muted', categories[model.categoria] + ' · ★ ' + grade(model.nota)));
    return [photo(model, true), text];
  }

  function closePicker(restoreFocus = false) {
    if (!active) return;
    const { panel, button, input } = active;
    active = null;
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    if (restoreFocus) button.focus();
  }

  function makePicker(key) {
    const label = 'Modelo ' + key.toUpperCase();
    const root = element('div', 'relative min-w-0');
    const button = element('button', 'flex min-h-[84px] w-full items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 p-3 hover:border-orange-500 aria-expanded:border-orange-500');
    button.id = key;
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    const panel = element('div', 'absolute left-0 top-full z-30 mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-xl');
    panel.id = 'painel-' + key;
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Escolher ' + label);
    button.setAttribute('aria-controls', panel.id);
    const input = element('input', 'w-full rounded-lg border border-slate-300 px-3 py-2 text-base');
    input.type = 'search';
    input.autocomplete = 'off';
    input.placeholder = 'Buscar por nome ou marca';
    input.setAttribute('aria-label', label + ' · buscar por nome ou marca');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    const list = element('div', 'max-h-[40vh] overflow-y-auto overscroll-contain');
    list.id = 'lista-' + key;
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', label);
    input.setAttribute('aria-controls', list.id);
    const count = element('p', 'p-2 text-xs text-brand-muted');
    count.setAttribute('role', 'status');
    panel.append(input, count, list);
    root.append(button, panel);
    $('#slots').append(root);
    const picker = { root, panel, button, input };
    pickers.set(key, picker);
    let options = [], index = -1;

    function highlight(next) {
      if (!options.length) return;
      if (index >= 0) list.children[index].classList.remove('bg-orange-50');
      index = (next + options.length) % options.length;
      const item = list.children[index];
      item.classList.add('bg-orange-50');
      input.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView({ block: 'nearest' });
    }

    function choose(model) {
      selected.set(key, model);
      closePicker(true);
      render(label + ' · ' + model.nome);
    }

    function search() {
      const terms = input.value.trim().split(/\s+/).map(normalize);
      const used = selectedModels().filter(m => m !== selected.get(key));
      options = models.filter(m => !used.includes(m) && (category === 'todos' || m.categoria === category)
        && terms.every(term => m.search.includes(term)));
      index = -1;
      input.removeAttribute('aria-activedescendant');
      list.replaceChildren(...options.map((model, i) => {
        const item = element('div', 'flex cursor-pointer items-center gap-2 rounded-lg p-2 hover:bg-slate-100');
        item.id = list.id + '-' + i;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', model === selected.get(key));
        item.append(...summary(model));
        item.onmousedown = event => event.preventDefault();
        item.onclick = () => choose(model);
        return item;
      }));
      list.scrollTop = 0;
      count.textContent = options.length ? options.length + (options.length === 1 ? ' opção · ' : ' opções · ') + categories[category] :
        'Nenhum modelo disponível. Mude a busca ou o filtro.';
    }

    function open() {
      closePicker();
      active = picker;
      input.value = '';
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      input.setAttribute('aria-expanded', 'true');
      search();
      input.focus();
      panel.scrollIntoView({ block: 'nearest' });
    }

    picker.open = open;
    button.onclick = () => active === picker ? closePicker(true) : open();
    button.onkeydown = event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        open();
        highlight(0);
      }
    };
    input.oninput = search;
    input.onkeydown = event => {
      if (event.isComposing) return;
      if (event.key === 'Tab') return;
      if (event.key === 'Escape') closePicker(true);
      else if (event.key === 'ArrowDown') highlight(index + 1);
      else if (event.key === 'ArrowUp') highlight(index < 0 ? options.length - 1 : index - 1);
      else if (event.key === 'Enter' && options.length) choose(options[Math.max(0, index)]);
      else return;
      event.preventDefault();
    };
  }

  function setCategory(next) {
    category = next;
    for (const button of $('#filtros').children) button.setAttribute('aria-pressed', button.value === category);
    notice.textContent = 'Filtro de busca · ' + categories[category] + '. As escolhas atuais foram mantidas.';
  }

  function updatePickers() {
    $('#slots').className = 'mt-4 grid gap-3 ' + (third ? 'md:grid-cols-3' : 'md:grid-cols-2');
    for (const [key, { button, root }] of pickers) {
      root.hidden = key === 'c' && !third;
      const model = selected.get(key);
      const letter = key.toUpperCase();
      button.setAttribute('aria-label', 'Modelo ' + letter + ' · ' + (model ? model.nome : 'Escolher modelo'));
      button.replaceChildren(element('span', 'rounded-lg bg-slate-800 px-2 py-1 text-xs font-bold text-white', letter));
      if (model) button.append(...summary(model));
      else button.append(element('span', 'flex-1 text-left text-sm font-bold text-orange-700', 'Escolher modelo'));
      button.append(element('span', 'text-brand-muted', '▾'));
    }
    $('#terceiro').textContent = third ? 'Remover 3º modelo' : '+ Adicionar 3º modelo';
    $('#trocar').disabled = !selected.has('a') && !selected.has('b');
  }

  function card(model) {
    const box = element('article', 'vs-panel flex min-w-0 flex-col overflow-hidden');
    const group = selectedModels();
    const badge = element('span', 'vs-badge');
    box.append(badge);
    box.append(photo(model, false));
    const body = element('div', 'flex flex-1 flex-col p-3 md:p-5');
    const score = grade(model.nota);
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
      element('span', 'text-xs font-bold uppercase tracking-wider text-orange-700', categories[model.categoria]),
      element('h3', 'mb-3 mt-1 flex-1 break-words font-extrabold md:text-2xl', model.nome),
      element('span', 'self-start rounded-lg bg-slate-800 px-2 py-1 text-sm font-bold text-white', '★ ' + score),
      element('span', 'mt-3 text-sm font-bold', model.watts + ' W'),
      bar(model.watts, Math.max(...group.map(m => m.watts))),
      element('strong', 'mt-3 text-base font-black text-emerald-700 sm:text-xl md:text-2xl', money(model.preco)),
      bar(model.preco, Math.max(...group.map(m => m.preco))),
      element('span', 'vs-term mt-3 text-xs font-bold text-brand-muted'),
      cta, review
    );
    box.append(body);
    return box;
  }

  const fields = [
    ['preco', 'Preço', money, -1],
    ['nota', 'Nota', grade, 1],
    ['watts', 'Potência', n => n + ' W', 1],
    ['autonomia', 'Autonomia', String, 1],
    ['cargaKg', 'Carga máxima', n => n + ' kg', 1],
    ['velocidade', 'Velocidade', String],
    ['bateria', 'Bateria', String],
    ['freios', 'Freios', String],
    ['partida', 'Partida', String]
  ];

  function compareRows(group) {
    const row = $('thead tr');
    row.replaceChildren(element('th', 'w-[25%] p-2 text-left', 'Critério'),
      ...group.map(m => element('th', 'p-2', m.nome)));
    for (const header of row.cells) header.scope = 'col';
    $('table').classList.toggle('min-w-[440px]', group.length === 3);
    const body = $('tbody');
    body.replaceChildren();
    for (const [key, label, format, direction] of fields) {
      if (!group.some(m => m[key] != null)) continue;
      const values = group.map(m => key === 'autonomia' ? range(m) : m[key]);
      const valid = values.filter(Number.isFinite);
      const best = valid.length ? (direction === 1 ? Math.max(...valid) : Math.min(...valid)) : null;
      const tr = body.insertRow();
      tr.className = 'border-t border-slate-200';
      const title = element('th', 'p-2 text-left sm:p-4', label);
      title.scope = 'row';
      tr.append(title);
      group.forEach((m, i) => {
        const winner = direction && values[i] === best && valid.some(n => n !== best);
        const cell = element('td', winner ? 'bg-emerald-50 p-2 font-bold text-emerald-700' : 'p-2 text-brand-muted',
          m[key] == null ? '—' : (winner ? '✓ ' : '') + format(m[key]));
        tr.append(cell);
      });
    }
  }

  const modes = {
    app: ['App (R$/km)', '2.30'],
    carro: ['Gasolina (R$/L)', '6.30', 11],
    moto: ['Gasolina (R$/L)', '6.30', 35],
    onibus: ['Passagem (R$)', '5.00']
  };
  const criteria = {
    preco: 'Menor preço', nota: 'Maior nota', watts: 'Maior potência',
    valor: 'Melhor custo-benefício', months: 'Menor payback'
  };
  let criterion = 'preco';
  const monthsText = n => n + (n === 1 ? ' mês' : ' meses');
  const cents = n => Math.round((n + Number.EPSILON * Math.abs(n)) * 100);
  const ratio = m => Math.round(1000 * m.nota / m.preco * 100) / 100;

  function calculate() {
    const mode = $('#modo').value;
    const fuel = modes[mode]?.[2];
    const values = {};
    for (const key of ['km', 'dias', 'consumo', 'tarifa', 'base', ...(fuel ? ['rendimento'] : [])]) {
      const input = $('#' + key);
      if (!input.validity.valid || !Number.isFinite(input.valueAsNumber)) {
        return { warning: 'Confira o campo “' + input.labels[0].textContent.trim() + '”. Use um valor de ' +
          input.min + ' a ' + input.max + (key === 'dias' ? ', em dias inteiros.' : '.') };
      }
      values[key] = input.valueAsNumber;
    }
    const { km, dias, consumo, tarifa, base, rendimento } = values;
    if (!km) return { warning: 'Informe uma distância diária maior que zero para estimar o retorno.' };
    const distance = km * dias;
    const current = cents(mode === 'onibus' ? 2 * dias * base : distance / (rendimento || 1) * base);
    const energy = cents(distance * consumo / 1000 * tarifa);
    const savings = current - energy;
    const warnings = [];
    if (!tarifa) warnings.push('Tarifa zero. A simulação considera recarga gratuita.');
    if (savings < 0) warnings.push('Sem retorno. A energia custa ' + money(-savings / 100) + ' a mais por mês.');
    if (!savings) warnings.push('Sem retorno. Os custos mensais são iguais.');
    return { current, energy, savings, warning: warnings.join(' '), mode, km, dias };
  }

  function bar(value, max) {
    const track = element('div', 'vs-track');
    track.setAttribute('aria-hidden', 'true');
    const fill = element('div', 'vs-fill');
    fill.style.width = (max > 0 ? 100 * value / max : 0) + '%';
    track.append(fill);
    return track;
  }

  function leaders(rows, key) {
    const known = rows.filter(r => Number.isFinite(r[key]));
    if (!known.length) return [];
    const best = (['months', 'preco'].includes(key) ? Math.min : Math.max)(...known.map(r => r[key]));
    return known.filter(r => r[key] === best);
  }

  function highlight(rows) {
    const best = leaders(rows, criterion);
    const names = best.map(r => r.model.nome).join(' e ');
    const reason = criterion === 'valor' ? ' · nota editorial por R$ 1.000, com duas casas decimais.' : '';
    $('#destaque').textContent = best.length ?
      (best.length > 1 ? 'Empate · ' : '') + criteria[criterion] + ' · ' + names + reason :
      'Sem prazo de retorno calculável. Confira o simulador.';
    for (const button of $('#criterios').children) button.setAttribute('aria-pressed', button.value === criterion);
    rows.forEach((row, i) => {
      const winner = best.includes(row);
      const box = $('#cards').children[i];
      box.classList.toggle('vs-winner', winner);
      const badge = box.querySelector('.vs-badge');
      badge.classList.toggle('vs-pulse', winner);
      badge.textContent = winner ? row.letter + (best.length > 1 ? ' · Empate · ' : ' · ✓ ') + criteria[criterion] : 'Modelo ' + row.letter;
      for (const cell of document.querySelectorAll('#resultado tr')) {
        cell.cells[i + 1]?.classList.toggle('vs-column', winner);
      }
      const info = box.querySelector('.vs-term');
      info.textContent = row.months ? 'Retorno em ' + monthsText(row.months) : 'Retorno indisponível';
      if (criterion === 'valor') info.textContent = row.valor.toFixed(2).replace('.', ',') + ' pontos / R$ 1.000';
    });
    return best;
  }

  function verdict(rows) {
    const profiles = $('#balanco');
    profiles.replaceChildren();
    const prices = rows.map(r => r.preco);
    const diff = Math.max(...prices) - Math.min(...prices);
    const intro = $('#resumo');
    intro.replaceChildren(
      element('span', 'block text-xs font-bold uppercase tracking-wider text-emerald-200', 'Diferença entre os preços registrados'),
      element('strong', 'mt-1 block text-3xl font-black', money(diff)),
      element('span', 'mt-2 block text-sm font-medium', 'As barras comparam valores informados. Para preço e prazo, a barra mais curta é melhor.')
    );

    function profile(key, title, format, detail) {
      const known = rows.filter(r => Number.isFinite(r[key]));
      const comparable = known.length >= 2;
      const winners = comparable ? leaders(known, key) : [];
      const active = key === criterion;
      const box = element('div', 'vs-panel flex flex-col gap-3 p-4 text-sm md:p-5' + (active ? ' vs-selected' : ''));
      const head = element('div', 'flex flex-wrap items-center justify-between gap-2');
      head.append(element('h3', 'text-base font-extrabold', title));
      if (winners.length) {
        const tied = winners.length > 1;
        head.append(element('span', 'vs-label', tied ? 'Empate' : '✓ Vantagem'));
        box.append(head, element('strong', 'text-2xl font-black text-emerald-800', format(winners[0][key])),
          element('p', 'font-bold text-emerald-800', winners.map(r => r.model.nome).join(' e ')));
      } else {
        head.append(element('span', 'rounded-full bg-slate-100 px-3 py-1 text-xs font-bold', 'Sem comparação'));
        box.append(head);
      }
      const max = known.length ? Math.max(...known.map(r => r[key])) : 0;
      if (known.length || key === 'km') {
        for (const r of rows) {
          const won = winners.includes(r);
          const info = element('div', won ? 'vs-leading' : 'text-brand-muted');
          const label = element('div', 'flex flex-wrap justify-between gap-x-2 text-xs');
          label.append(element('span', 'font-bold', r.letter + ' · ' + r.model.nome),
            element('strong', '', known.includes(r) ? format(r[key]) : 'Sem confirmação'));
          info.append(label);
          if (known.includes(r)) info.append(bar(r[key], max));
          box.append(info);
        }
      }
      box.append(element('p', 'mt-auto pt-1 text-xs text-brand-muted', detail));
      profiles.append(box);
    }
    profile('preco', criteria.preco, money, 'Confira o preço atual no anúncio antes da compra.');
    profile('nota', criteria.nota, grade, 'Notas editoriais das reviews, em uma escala de 0 a 10.');
    profile('watts', criteria.watts, n => n + ' W', 'Nas subidas, o peso transportado e o torque também contam.');
    profile('km', 'Maior autonomia', n => 'Até ' + n + ' km',
      rows.filter(r => Number.isFinite(r.km)).length < 2 ? 'Faltam dados para comparar o alcance.' :
      'Alcance máximo declarado entre as fichas disponíveis. A carga e o percurso afetam o resultado.');
    profile('valor', criteria.valor, n => n.toFixed(2).replace('.', ',') + ' pts',
      'Pontos por R$ 1.000. Dividimos a nota editorial pelo preço e multiplicamos por mil.');
    profile('months', criteria.months, monthsText, rows[0].months ?
      'Prazo estimado com os valores do simulador abaixo.' : 'Sem prazo calculável. Consulte o aviso no simulador.');
  }

  function showRanking(rows, result, winners) {
    const out = $('#retorno');
    out.replaceChildren();
    if (result.warning) out.append(element('p', 'rounded-xl border border-orange-300 bg-orange-50 p-4 font-bold text-orange-900', result.warning));
    if (result.savings == null) return;
    const savings = money(result.savings / 100);
    if (result.savings > 0) {
      // O vencedor do simulador depende somente do menor prazo, mesmo com outro filtro ativo.
      const sorted = [...rows].sort((a, b) => a.months - b.months);
      for (const row of sorted) {
        const pos = sorted.findIndex(entry => entry.months === row.months) + 1;
        const win = pos === 1;
        const panel = element('div', win ? 'vs-panel vs-winner p-5 md:p-6' : 'vs-panel p-4');
        const head = element('div', 'flex flex-wrap items-center justify-between gap-2');
        head.append(element('strong', 'font-extrabold', pos + 'º · ' + row.model.nome));
        if (win) head.append(element('span', 'vs-label vs-pulse', 'MELHOR RETORNO'));
        const line = element('div', 'mt-2 flex flex-wrap items-center justify-between gap-2');
        line.append(element('strong', win ? 'text-3xl font-black text-emerald-900' : 'text-lg font-bold', monthsText(row.months)));
        if (win) line.append(element('span', 'text-sm font-bold text-emerald-900', 'Economia de ' + savings + '/mês'));
        panel.append(head, line, bar(row.months, sorted.at(-1).months));
        if (criterion !== 'months' && winners.includes(row)) {
          panel.append(element('span', 'mt-2 block text-xs font-bold text-orange-700', '✓ ' + criteria[criterion]));
        }
        out.append(panel);
      }
      out.append(element('p', 'text-xs text-brand-muted', 'Barras mais curtas indicam retorno mais rápido. Prazos iguais dividem a mesma posição.'));
    }
    const summary = element('div', 'rounded-xl bg-slate-800 p-4 text-sm text-white');
    summary.append(element('p', 'font-bold', 'Transporte atual ' + money(result.current / 100) +
      ' − energia ' + money(result.energy / 100) + ' = ' + savings + ' por mês'));
    out.append(summary);
  }

  function simulate(fromUser) {
    if (fromUser) clearTimeout(timer);
    const group = selectedModels();
    if (group.length < 2) return;
    const result = calculate();
    const rows = group.map(model => ({
      model, letter: slots.find(key => selected.get(key) === model).toUpperCase(),
      preco: model.preco, watts: model.watts, nota: model.nota, km: range(model), valor: ratio(model),
      months: result.savings > 0 ? Math.ceil(cents(model.preco) / result.savings) : null
    }));
    const winners = highlight(rows);
    verdict(rows);
    showRanking(rows, result, winners);
    if (fromUser && result.savings != null) {
      timer = setTimeout(() => window.gtag('event', 'calculadora_economia', {
        produto: group.map(m => m.slug).join('_vs_'), modo: result.mode,
        km_dia: result.km, dias_mes: result.dias, economia_mensal: result.savings / 100
      }), 1500);
    }
  }

  function render(message, fromUser = true) {
    clearTimeout(timer);
    updatePickers();
    const url = new URL(location.href);
    for (const key of slots) {
      if (selected.has(key)) url.searchParams.set(key, selected.get(key).slug);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history.replaceState(history.state, '', url);
    const group = selectedModels();
    for (const pill of document.querySelectorAll('#rapidos button')) {
      pill.setAttribute('aria-pressed', pill.dataset.pair === group.map(m => m.slug).join('/'));
    }
    notice.textContent = message + (group.length < 2 ? ' Escolha pelo menos dois modelos.' : '');
    $('#resultado').hidden = group.length < 2;
    if (group.length < 2) return;
    $('#cards').className = 'grid gap-3 md:gap-5 ' + (group.length === 3 ? 'sm:grid-cols-3' : 'grid-cols-2');
    $('#cards').replaceChildren(...slots.filter(key => selected.has(key)).map(key => card(selected.get(key))));
    compareRows(group);
    simulate(fromUser);
  }

  function init(data) {
    catalog = new Map(Object.entries(data).map(([slug, m]) => [slug, {
      ...m, slug, search: normalize([m.nome, m.marca, slug, m.watts + 'W'].join(' '))
    }]));
    // Uma ficha incompleta não deve gerar preço, nota ou prazo fictício.
    for (const [slug, m] of catalog) {
      if (![m.preco, m.watts, m.nota].every(n => Number.isFinite(n) && n > 0)) catalog.delete(slug);
    }
    models = [...catalog.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    if (models.length < 2) throw new Error('Catálogo incompleto');
    for (const [key, label] of Object.entries(categories)) {
      const total = models.filter(m => key === 'todos' || key === m.categoria).length;
      const button = element('button', 'rounded-full border border-slate-200 px-3 py-2 text-xs font-bold hover:border-orange-500 aria-pressed:border-orange-500 aria-pressed:bg-orange-50 aria-pressed:text-orange-700', label + ' · ' + total);
      button.value = key;
      button.onclick = () => setCategory(key);
      $('#filtros').append(button);
    }
    setCategory('todos');
    slots.forEach(makePicker);
    for (const [key, title] of Object.entries(criteria)) {
      const button = element('button', 'vs-criterion', title);
      button.value = key;
      button.onclick = () => {
        criterion = key;
        simulate(false);
      };
      $('#criterios').append(button);
    }
    for (const type of ['pointerdown', 'focusin']) {
      document.addEventListener(type, event => {
        if (active && !active.root.contains(event.target)) closePicker();
      });
    }
    $('#trocar').onclick = () => {
      const a = selected.get('a'), b = selected.get('b');
      selected.delete('a');
      selected.delete('b');
      if (a) selected.set('b', a);
      if (b) selected.set('a', b);
      render('Posições A e B trocadas.');
    };
    $('#limpar').onclick = () => {
      selected.clear();
      third = false;
      setCategory('todos');
      render('Seleção limpa.');
      $('#a').focus();
    };
    $('#terceiro').onclick = () => {
      third = !third;
      selected.delete('c');
      render(third ? 'Escolha o terceiro modelo.' : 'Terceira posição removida.');
      if (third) pickers.get('c').open();
    };
    for (const [a, b, label] of shortcuts) {
      if (!catalog.has(a) || !catalog.has(b)) continue;
      const pill = element('button', 'rounded-full border border-slate-300 bg-white px-3 py-2 hover:border-orange-500 aria-pressed:border-orange-500 aria-pressed:bg-orange-50 aria-pressed:text-orange-700', label);
      pill.dataset.pair = a + '/' + b;
      pill.onclick = () => {
        selected.clear();
        third = false;
        setCategory('todos');
        selected.set('a', catalog.get(a));
        selected.set('b', catalog.get(b));
        render(label + '.');
      };
      $('#rapidos').append(pill);
    }
    $('#trajeto').onsubmit = event => event.preventDefault();
    $('#trajeto').oninput = event => {
      if (event.target === $('#modo')) {
        const [unit, base, fuel] = modes[event.target.value];
        $('#campo-combustivel').hidden = !fuel;
        $('#rendimento').disabled = !fuel;
        if (fuel) $('#rendimento').value = fuel;
        $('#unidade').textContent = unit;
        $('#base').value = base;
      }
      simulate(true);
    };
    $('#copiar').onclick = async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        notice.textContent = 'Link da comparação copiado.';
      } catch {
        notice.textContent = 'Copie o link da barra de endereço para compartilhar a comparação.';
      }
    };
    const params = new URLSearchParams(location.search);
    let invalid = false;
    for (const key of slots) {
      if (!params.has(key)) continue;
      const model = catalog.get(params.get(key));
      if (model && !selectedModels().includes(model)) selected.set(key, model);
      else invalid = true;
    }
    if (!selected.size && !invalid) {
      const example = shortcuts.find(([a, b]) => catalog.has(a) && catalog.has(b));
      selected.set('a', example ? catalog.get(example[0]) : models[0]);
      selected.set('b', example ? catalog.get(example[1]) : models[1]);
    }
    third = selected.has('c');
    render(invalid ? 'Modelos repetidos ou desconhecidos foram ignorados.' : 'Clique em um modelo para trocar.', false);
  }

  fetch('/assets/data/comparador-modelos.json?v=20261223-2')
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
