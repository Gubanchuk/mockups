(() => {
  // IDs stay stable even when the visible catalog is reordered.
  const routes = [
    { ids:[2,3], title:'Тренировка по ошибкам', icon:'M4 18V9m5 9V5m5 13v-6m5 6V3',
      intro:'Клэр замечает одну и ту же ошибку в тесте и уроке. Сравните ответы и пройдите короткую тренировку.',
      follow:'Три новых вопроса по тому же правилу. Балл за исходный тест останется прежним.' },
    { ids:[1], title:'Разбор ответа', icon:'M4 4h16v13H9l-5 4zm4 5h8m-8 4h5',
      intro:'Вы выбрали aren’t вместо isn’t. Узнайте почему и проверьте себя на новой фразе.' },
    { ids:[4], title:'Вопрос по видео', icon:'M3 5h18v14H3zm7 4 5 3-5 3z',
      intro:'Почему в первой фразе is, а во второй are? Спросите Клэр и сравните два момента урока.' },
    { ids:[10], title:'Проверка расчёта', icon:'M5 5h6M8 2v6m6-3h5M5 14l5 5m0-5-5 5m9-5h6m-6 4h6',
      intro:'В тесте вы выбрали 33%. Введите свой расчёт или подставьте пример. Клэр проверит каждый шаг.' },
    { ids:[20,22], title:'План повторения', icon:'M4 5h16v16H4zm0 5h16M8 3v4m8-4v4m-7 8 2 2 4-4',
      intro:'После проверки двух тем решите, что добавить в план. Можно сразу перейти к заданиям.',
      follow:'Два коротких вопроса помогут понять, что повторить перед новой задачей на скидку.' }
  ];
  const by = id => document.getElementById(id);
  const picked = new Set();
  const storageKey = 'claire-tour-picks-v1';
  try {
    for (const id of JSON.parse(localStorage.getItem(storageKey) || '[]')) {
      if (routes.some(r => r.ids[0] === id)) picked.add(id);
    }
  } catch { /* Private browsing can disable storage. */ }
  let current, numbers;
  const href = id => '#idea-' + numbers.get(id);
  const catalogIds = route => '№' + route.ids.map(id => numbers.get(id)).join(' → №');
  function mark(route, value) {
    const id = route.ids[0];
    if (value) picked.add(id);
    else picked.delete(id);
    try { localStorage.setItem(storageKey, JSON.stringify([...picked])); } catch {}
    refresh();
  }
  function refresh() {
    const selected = picked.has(current.ids[0]);
    by('pick').setAttribute('aria-pressed', String(selected));
    by('pick').textContent = selected ? '✓ В моём выборе' : '＋ Выбрать идею';
    by('pick-count').textContent = picked.size;
    for (const r of routes) {
      const checked = picked.has(r.ids[0]);
      r.checkbox.checked = checked;
      r.link.classList.toggle('picked',checked);
    }
    const items = routes.filter(r => picked.has(r.ids[0])).map(r =>
      '• ' + r.title + ' (' + catalogIds(r) + ') ' + location.origin + location.pathname + href(r.ids[0]));
    by('message').value = items.length ? 'Предлагаю подробнее проработать\n' + items.join('\n') : '';
    by('message').placeholder = 'Здесь появятся выбранные идеи и ссылки на примеры.';
    by('copy').disabled = !items.length;
    by('hint').textContent = 'Выбор хранится в этом браузере. В Slack ничего не отправляется.';
  }
  function build(map) {
    numbers = map;
    for (const route of routes) {
      const a = document.createElement('a');
      a.href = href(route.ids[0]);
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 24 24');
      svg.setAttribute('aria-hidden','true');
      const path = document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d',route.icon);
      svg.append(path);
      a.append(svg,route.title);
      route.link = a;
      by('case-list').append(a);
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.addEventListener('change',()=>mark(route,input.checked));
      route.checkbox = input;
      label.append(input,route.title + ' · ' + catalogIds(route));
      by('options').append(label);
    }
    by('pick').onclick = () => mark(current,!picked.has(current.ids[0]));
    by('open-picks').onclick = () => { refresh(); by('choices').showModal(); };
    by('copy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(by('message').value);
        by('hint').textContent = 'Скопировано. Теперь текст можно вставить в Slack.';
      } catch {
        by('message').select();
        by('hint').textContent = 'Текст выделен. Скопируйте его с помощью Ctrl+C.';
      }
    };
  }
  function open(id) {
    current = routes.find(r => r.ids.includes(id));
    const i = routes.indexOf(current);
    const more = current.ids[0] !== id;
    for (const r of routes) r.link.removeAttribute('aria-current');
    current.link.setAttribute('aria-current','page');
    by('part').textContent = 'Идея ' + (i+1) + ' из 5';
    by('case-title').textContent = more ? (id === 3 ? 'Три вопроса по теме ошибок' : 'Проверка по процентам') : current.title;
    document.title = by('case-title').textContent + ' · Клэр';
    by('premise').textContent = more ? current.follow : current.intro;
    const next = routes[i+1];
    const action = document.createElement(next ? 'a' : 'button');
    if (next) {
      action.href = href(next.ids[0]);
      action.textContent = 'Далее · ' + next.title + ' →';
    } else {
      action.onclick = () => by('open-picks').click();
      action.textContent = 'Посмотреть выбор →';
    }
    by('next').replaceChildren(action);
    refresh();
  }
  window.claireTour = { build, open, first:routes[0].ids[0], contains:id=>routes.some(r=>r.ids.includes(id)) };
})();
