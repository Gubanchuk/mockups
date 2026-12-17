(() => {
  const board = window.claireBoard;
  const tour = window.claireTour;
  const cases = new Map(window.claireScenarios.map(item => [item.id, item]));
  const groups = [
    {title:'Кабинет, прогресс и план', ids:[3,2,20,22,24]},
    {title:'Вопрос практического теста', ids:[1,9,10,11,12,16,23,27]},
    {title:'Результаты теста', ids:[13]},
    {title:'Видео и упражнения урока', ids:[4,5,6,25]},
    {title:'Учебные задания HESI Exit', ids:[14,21]},
    {title:'Форум', ids:[7]}
  ];
  const idsInOrder = groups.flatMap(group => group.ids);
  const numberById = new Map(idsInOrder.map((id, index) => [id, index + 1]));
  const byId = id => document.getElementById(id);
  // The team walkthrough adds an optional delayed check. No real student data is saved.
  if (board) {
    const quiz = cases.get(idsInOrder[0]);
    quiz.steps.at(-1).next = 'Перейти на три дня вперёд';
    quiz.steps.push({
      heading:'Прошло три дня. Попробуй без подсказки',
      text:'The list of topics ___ on the desk.', choices:['is','are'], correct:0,
      reason:'Глагол согласуется со словом list. Список один, поэтому выбираем is. Слова of topics уточняют, что в списке.',
      followUp:true
    });
  }
  const screen = byId('screen');
  const toggle = byId('catalog-toggle');
  const nav = byId('case-list');
  const restart = byId('restart');
  let active;
  let position = 0;
  let answers = new Map();
  let attempt = {};
  let planHasDiscounts = false;
  let clipSource;

  function element(tag, value, className) {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  function button(label, className, handler) {
    const control = element('button', label, className);
    control.type = 'button';
    control.addEventListener('click', handler);
    return control;
  }

  function linkTo(href, label) {
    const link = element('a', label);
    link.href = href;
    return link;
  }

  function ideaHref(id) {
    return '#idea-' + numberById.get(id);
  }

  function buildCatalog() {
    if (board) return board.build();
    if (tour) return tour.build(numberById);
    for (const group of groups) {
      nav.append(element('h3', group.title));
      for (const id of group.ids) {
        const link = linkTo(ideaHref(id), cases.get(id).title);
        link.dataset.case = id;
        link.prepend(element('span', '№' + numberById.get(id), 'case-number'), ' ');
        nav.append(link);
      }
    }
    byId('count').textContent = cases.size;
  }

  function getClipSource() {
    const path = 'media/agreement.webm?v=2';
    if (location.protocol === 'file:') return Promise.resolve(path);
    // The local preview may serve the whole WebM without byte-range support.
    if (!clipSource) {
      clipSource = fetch(path).then(response => {
        if (!response.ok) throw new Error('Video unavailable');
        return response.blob();
      }).then(blob => URL.createObjectURL(blob)).catch(() => {
        clipSource = undefined;
        return path;
      });
    }
    return clipSource;
  }

  async function includeClip(seconds) {
    const video = element('video', '', 'clip');
    video.playsInline = true;
    video.preload = 'auto';
    const loading = element('p', 'Загружаем видео с отметки 00:' + seconds + '…', 'demo');
    loading.setAttribute('role','status');
    video.hidden = true;
    video.setAttribute('aria-label','Пример из урока на 00:' + seconds);
    video.addEventListener('loadedmetadata', () => { video.currentTime = seconds; }, {once:true});
    video.addEventListener('seeked', () => {
      loading.remove();
      video.hidden = false;
      video.controls = true;
    }, {once:true});
    video.addEventListener('error', () => {
      loading.remove();
      video.replaceWith(element('p', 'Видео не загрузилось. Открой пример заново или прочитай объяснение на странице.', 'answer-note correction'));
    }, {once:true});
    const captions = element('track');
    captions.kind = 'captions';
    captions.srclang = 'en';
    captions.label = 'English';
    captions.src = 'assets/member/agreement.vtt';
    video.append(captions);
    screen.append(loading, video);
    const source = await getClipSource();
    if (video.isConnected) video.src = source;
  }

  function offerNote(text) {
    const key = 'claire-demo-counterexample-note';
    const actions = element('div', '', 'actions');
    const status = element('p', '', 'answer-note');
    status.setAttribute('role', 'status');
    status.hidden = true;
    const finish = message => {
      actions.remove();
      status.textContent = message;
      status.hidden = false;
      status.tabIndex = -1;
      status.focus();
    };
    const save = button('Сохранить в заметках', 'primary', () => {
      try {
        localStorage.setItem(key, text);
        finish('Заметка сохранена в этом браузере. Открой её ниже.');
      } catch {
        status.hidden = false;
        status.textContent = 'Не удалось сохранить заметку. Выдели и скопируй текст правила.';
        if (!actions.querySelector('.secondary.copy-note')) {
          const [copy, result] = copyAction(text);
          copy.classList.add('copy-note');
          actions.append(copy, result);
        }
      }
    });
    actions.append(save, button('Пропустить', 'secondary', () => finish('Эта версия заметки не сохранена.')));
    const note = element('details', '', 'result-row');
    const noteText = element('p');
    note.append(element('summary', 'Открыть сохранённую заметку'), noteText);
    note.addEventListener('toggle', () => {
      if (!note.open) return;
      try {
        noteText.textContent = localStorage.getItem(key) || 'Сохранённой заметки по этому правилу пока нет.';
      } catch {
        noteText.textContent = 'Заметки этого браузера недоступны.';
      }
    });
    save.addEventListener('click', () => { note.open = false; });
    screen.append(actions, status, note);
  }

  function showBowTie() {
    const cards = [
      {label:'Сила боли в баллах', type:'Параметр', reason:'Силу боли можно оценить повторно и сравнить результаты. Это параметр справа.'},
      {label:'Уточнить время появления боли', type:'Действие', reason:'Уточнить время — действие. Перемести карточку влево.'},
      {label:'Боль в плече', type:'Состояние', reason:'Боль в плече — состояние пациента. Его место в центре.'},
      {label:'Частота пульса', type:'Параметр', reason:'Пульс можно измерять и сравнивать. Это параметр справа.'},
      {label:'Записать жалобу пациента', type:'Действие', reason:'Записать жалобу — действие. Перемести карточку влево.'}
    ];
    const slots = ['Действие', 'Действие', 'Состояние', 'Параметр', 'Параметр'];
    const names = ['Действие 1', 'Действие 2', 'Состояние', 'Параметр 1', 'Параметр 2'];
    const placed = Array(slots.length).fill(null);
    let selected = null;
    let checked = false;
    const bank = element('div', '', 'bow-bank');
    const board = element('div', '', 'bow-board');
    const feedback = element('p', '', 'answer-note');
    feedback.setAttribute('role', 'status');
    const check = button('Проверить схему', 'primary', () => {
      selected = null;
      checked = true;
      render();
      feedback.focus();
    });
    feedback.tabIndex = -1;
    screen.append(bank, board, check, feedback);

    function choose(card, focusKey) {
      selected = selected === card ? null : card;
      render(focusKey);
    }

    function place(card, slot) {
      const previous = placed.indexOf(card);
      if (previous !== -1) placed[previous] = placed[slot];
      placed[slot] = card;
      selected = null;
      checked = false;
      render('slot-' + slot);
    }

    function makeDraggable(control, card) {
      let start;
      let destination;
      function clear() {
        destination?.classList.remove('drag-over');
        destination = null;
        start = null;
      }
      control.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        start = {x:event.clientX, y:event.clientY};
        control.setPointerCapture(event.pointerId);
      });
      function targetAt(event) {
        return document.elementFromPoint(event.clientX, event.clientY)?.closest('.bow-cell');
      }
      control.addEventListener('pointermove', event => {
        if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) return;
        destination?.classList.remove('drag-over');
        destination = targetAt(event);
        destination?.classList.add('drag-over');
      });
      control.addEventListener('pointerup', event => {
        if (!start) return;
        const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 6;
        const target = moved && targetAt(event);
        clear();
        if (target) place(card, Number(target.dataset.slot));
      });
      control.addEventListener('lostpointercapture', clear);
    }

    function render(focusKey) {
      bank.replaceChildren();
      board.replaceChildren();
      const errors = [];
      cards.forEach((card, index) => {
        if (placed.includes(index)) return;
        const key = 'card-' + index;
        const control = button(card.label, 'secondary bow-card', () => choose(index, key));
        control.dataset.focus = key;
        control.setAttribute('aria-pressed', String(index === selected));
        makeDraggable(control, index);
        bank.append(control);
      });
      slots.forEach((type, slot) => {
        const card = placed[slot];
        const key = 'slot-' + slot;
        const control = button('', 'bow-slot', () => {
          if (selected !== null && selected !== card) place(selected, slot);
          else if (card !== null) choose(card, key);
        });
        control.dataset.focus = key;
        control.append(element('span', names[slot]), element('strong', card === null ? 'Свободно' : cards[card].label));
        control.setAttribute('aria-pressed', String(card !== null && selected === card));
        control.disabled = card === null && selected === null;
        const cell = element('div', '', 'bow-cell');
        cell.dataset.slot = slot;
        if (card !== null) {
          makeDraggable(control, card);
          if (checked && cards[card].type !== type) {
            control.classList.add('misplaced');
            errors.push(names[slot] + ' — «' + cards[card].label + '». ' + cards[card].reason);
          }
        }
        cell.append(control);
        board.append(cell);
      });
      check.disabled = placed.includes(null);
      feedback.hidden = !checked;
      if (checked) {
        feedback.classList.toggle('correction', errors.length > 0);
        feedback.textContent = errors.length ? 'Переставь эти карточки.\n' + errors.join('\n') :
          'Верно. В центре — состояние, слева — два действия, справа — два параметра.';
      }
      if (focusKey) screen.querySelector('[data-focus="' + focusKey + '"]')?.focus();
    }
    render();
  }

  function collected() {
    return active.steps.flatMap((step, index) => {
      if (!step.choices || !answers.has(index)) return [];
      const selected = answers.get(index);
      return [{step, selected, right: selected === step.correct}];
    });
  }

  function showReport(type) {
    const records = collected();
    const score = records.filter(record => record.right).length;
    if (type === 'quiz' || type === 'timeline') {
      if (type === 'quiz') {
        screen.append(element('p', score + ' из ' + records.length, 'score'));
        const tips = [];
        if (!records[1].right) tips.push('В предложении с neither … nor найди ближайшую к глаголу часть подлежащего. Во втором вопросе это the badge, поэтому подходит is.');
        if (!records[0].right || !records[2].right) tips.push('Мысленно убери уточнения. Получится The folders are blue и The box is on the shelf.');
        const message = tips.join(' ') || 'Во всех трёх предложениях ты выбрал верную форму глагола.';
        screen.append(element('p', message + '\n\nТренировка не меняет балл за исходный тест.', 'copy'));
      }
      for (const {step, selected, right} of records) {
        const detail = element('details', '', 'result-row');
        const label = type === 'quiz' ? step.text : step.heading;
        detail.append(element('summary', (right ? 'Верно · ' : 'Ошибка · ') + label));
        detail.append(element('p', 'Ты выбрал вариант «' + step.choices[selected] + '». ' + step.reason));
        screen.append(detail);
      }
      if (type === 'quiz' && score < records.length) {
        const lesson = element('a', 'Повторить правило в уроке 8-1');
        lesson.href = 'lesson.html?lang=ru';
        screen.append(lesson);
      }
    } else if (type === 'foundation') {
      const [fraction, base] = records;
      const findings = [
        fraction.right ? 'С дробью всё верно. Четверть — это 25%.' : 'Начни с перевода дробей в проценты. Одна четверть — это 25 из 100, или 25%.',
        base.right ? 'Ты правильно взял за основу цену до скидки — 80.' : 'Ты выбрал 60. Это цена после скидки. Разницу нужно делить на цену до скидки — 80.'
      ];
      if (score === records.length) findings.push('Теперь попробуй сам рассчитать скидку в новой задаче.');
      screen.append(element('p', findings.join('\n\n'), 'copy'));
      if (!fraction.right) {
        const lesson = element('details', '', 'result-row');
        lesson.append(element('summary', 'Как перевести дробь в проценты?'),
          element('p', 'Раздели числитель на знаменатель, затем умножь на 100. Например, 3/4 = 0,75. Это 75 из 100, то есть 75%.'));
        screen.append(lesson);
      }
      if (!base.right) {
        const example = element('details', '', 'result-row');
        example.append(element('summary', 'Почему делим на 80?'),
          element('p', 'За 100% берём прежнюю цену — 80. Цена снизилась на 20. Делим 20 на 80 и получаем 0,25, то есть 25%.'));
        screen.append(example);
      }
    }
  }

  function advance() {
    position += 1;
    if (active.steps[position].planSaved) planHasDiscounts = true;
    draw(true);
  }

  function next(label) {
    return button(label, 'primary', advance);
  }

  function choices(step) {
    const group = element('div', '', 'answers');
    const chosen = answers.get(position);
    for (const [index, label] of step.choices.entries()) {
      const option = button(label, 'choice', () => {
        answers.set(position, index);
        draw(false);
        screen.querySelector('.answer-note').focus();
      });
      if (chosen !== undefined) {
        option.disabled = true;
        if (index === chosen) option.classList.add('picked');
        if (index === chosen && chosen !== step.correct) option.classList.add('missed');
      }
      group.append(option);
    }
    screen.append(group);
    if (chosen === undefined) return;
    const note = element('div', '', 'answer-note');
    if (chosen !== step.correct) note.classList.add('correction');
    note.tabIndex = -1;
    note.append(element('strong', chosen === step.correct ? 'Верно' : 'Почему этот ответ не подходит'), document.createTextNode(step.reason));
    if (step.hintScore) {
      note.append(element('p', 'За ответ — ' + (chosen === step.correct ? '1 из 1' : '0 из 1') +
        '. ' + (attempt.usedHint ? 'Ты воспользовался подсказкой.' : 'Ты ответил без подсказки.')));
    }
    if (step.followUp) {
      const firstScore = collected().slice(0,3).filter(record => record.right).length;
      note.append(element('p','В прошлый раз — ' + firstScore + ' из 3. Сегодня ' +
        (chosen === step.correct ? 'ты справился без подсказки.' : 'стоит ещё раз разобрать правило.')));
      note.append(linkTo(ideaHref(1),'Разобрать пример с the client'));
    }
    if (step.retryRecord) {
      note.append(element('p', 'В уроке остался первый ответ — was. При самопроверке ты выбрал ' + step.choices[chosen] + '.'));
    }
    screen.append(note);
    if (position + 1 < active.steps.length) {
      const actions = element('div', '', 'actions');
      actions.append(next(step.next));
      screen.append(actions);
    }
  }

  function copyAction(text, label = 'Скопировать текст') {
    const status = element('span', '', 'demo');
    status.setAttribute('role','status');
    const copy = button(label, 'secondary', async () => {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = 'Скопировано';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(screen.querySelector('.copy'));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Браузер не скопировал текст. Скопируй выделенный фрагмент вручную.';
      }
    });
    return [copy, status];
  }

  function addField(form, caption, input) {
    const label = element('label', '', 'field');
    label.append(element('span', caption), input);
    input.required = true;
    form.append(label);
    return input;
  }

  function submitForm(form, label, handler) {
    const submit = element('button', label, 'primary');
    submit.type = 'submit';
    form.append(submit);
    form.addEventListener('submit', event => {
      event.preventDefault();
      handler();
    });
  }

  function questionForm(step) {
    const config = step.question;
    const form = element('form', '', 'student-form');
    const input = addField(form, config.label, element('input'));
    input.placeholder = config.placeholder;
    input.maxLength = 400;
    const message = element('p', '', 'demo');
    message.setAttribute('role', 'status');
    input.addEventListener('input', () => { message.textContent = ''; });
    form.append(button('Вставить пример', 'secondary', () => {
      input.value = config.example;
      message.textContent = '';
      input.focus();
    }));
    submitForm(form, step.next, () => {
      const question = input.value.trim();
      if (!config.accepts.test(question)) {
        message.textContent = config.miss;
        input.focus();
        return;
      }
      attempt.question = question;
      attempt.videoTime = screen.querySelector('video')?.currentTime;
      advance();
    });
    form.append(message);
    return form;
  }

  function calculationForm(step) {
    const form = element('form', '', 'student-form');
    const difference = addField(form, '1. На сколько снизилась цена?', element('input'));
    const divisor = addField(form, '2. На какое число ты разделил разницу?', element('input'));
    for (const field of [difference, divisor]) {
      field.type = 'number';
      field.step = 'any';
    }
    form.append(button('Вставить пример расчёта', 'secondary', () => {
      difference.value = '20';
      divisor.value = '60';
      difference.focus();
    }));
    submitForm(form, step.next, () => {
      attempt.calculation = {difference:difference.valueAsNumber, divisor:divisor.valueAsNumber};
      advance();
    });
    return form;
  }

  function calculationReview(step) {
    const {difference, divisor} = attempt.calculation;
    const submitted = 'Разница цен — ' + difference + ', делитель — ' + divisor + '.\n\n';
    if (difference !== 20) {
      return {...step, heading:'Клэр · Проверь первый шаг', text:submitted + 'Сначала вычти новую цену из первоначальной. Сколько будет 80 − 60?',
        choices:['20','60','140'], correct:0,
        reason:'80 − 60 = 20. Теперь раздели 20 на первоначальную цену 80. Получится 25%.'};
    }
    if (divisor !== 80) {
      return {...step, heading:'Клэр · Проверь второй шаг', text:submitted + 'Ты верно нашёл разницу цен. 80 − 60 = 20. Затем ты разделил 20 на ' + divisor + '. Какую дробь нужно составить, чтобы найти скидку?',
        choices:['20 / 80','60 / 80','20 / 60'], correct:0,
        reason:'За основу берём цену до скидки. 20 / 80 = 0,25, то есть 25%.'};
    }
    return {...step, heading:'Клэр · Оба шага верны', text:submitted + '20 / 80 = 0,25. По твоему расчёту скидка равна 25%. В тесте ты выбрал 33%. Проверь, совпадает ли выбранный ответ с расчётом.'};
  }

  function feedbackForm(step) {
    const form = element('form', '', 'student-form');
    const input = addField(form, 'Текст обращения', element('textarea'));
    input.rows = 4;
    input.value = step.feedbackDraft;
    input.addEventListener('input', () => input.setCustomValidity(''));
    submitForm(form, step.next, () => {
      attempt.feedback = input.value.trim();
      if (!attempt.feedback) {
        input.setCustomValidity('Напиши, что в условии вызывает сомнения.');
        input.reportValidity();
        return;
      }
      advance();
    });
    return form;
  }

  function showEntry(step) {
    const {kind, spot, message, before} = active.entry;
    const labels = {
      request:'Студент просит о помощи',
      offer:'Клэр предлагает помощь'
    };
    const entry = element('section', '', 'claire-entry ' + kind);
    entry.setAttribute('aria-label', labels[kind]);
    const header = element('div', '', 'entry-heading');
    header.append(element('strong', labels[kind]), element('span', spot));
    entry.append(header);
    if (message) entry.append(element('p', message));
    if (step.question) entry.append(questionForm(step));
    else if (step.calculation) entry.append(calculationForm(step));
    else if (step.optionalHint) {
      const actions = element('div', '', 'actions');
      actions.append(button(step.next, 'primary', () => { attempt.usedHint = true; advance(); }),
        button('Ответить без подсказки', 'secondary', () => { attempt.usedHint = false; advance(); }));
      entry.append(actions);
    } else entry.append(next(step.next));
    if (before) screen.prepend(entry);
    else screen.append(entry);
  }

  function draw(focus) {
    let step = active.steps[position];
    if (step.followUp && !collected()[1].right) {
      step = {...step, text:'Neither the driver nor the passengers ___ ready.',correct:1,
        reason:'После nor стоит the passengers. Пассажиров несколько, поэтому выбираем are.'};
    }
    if (step.reviewCalculation) step = calculationReview(step);
    if (step.hintScore && !attempt.usedHint) {
      step = {...step, heading:'Твой ответ', text:'Сколько минут в 1,5 часа?'};
    }
    if (step.reply === 'video') {
      // Prefer the form the student asks about over a noun shared by both examples.
      const q = attempt.question;
      const form = q.match(/\b(is|are)\b/iu)?.[0].toLowerCase();
      const second = /00:25|втор(?:ой|ая|ом|ую)/iu.test(q) ||
        (!/00:12|перв/iu.test(q) && (form ? form === 'are' : attempt.videoTime >= 25));
      const showAre = attempt.compareVideo ? attempt.compareVideo === 25 : second;
      if (showAre) step = {...step, clip:25, heading:'Клэр · Почему во второй фразе are',
        text:'На отметке 00:25 звучит «Neither the doctor nor the nurses are available». Ближе к глаголу стоит the nurses. Медсестёр несколько, поэтому выбираем are.'};
      step.links = [{label: showAre ? 'Сравнить с is на 00:12' : 'Сравнить с are на 00:25', compare: true}];
    }
    const heading = element('h2', step.heading);
    heading.tabIndex = -1;
    screen.replaceChildren(heading);
    if (step.reply) screen.append(element('p', (step.reply === 'search' ? 'Твой запрос: ' : 'Твой вопрос: ') + attempt.question, 'answer-note'));
    if (step.text) screen.append(element('p', step.text, 'copy'));
    if (step.showFeedback) screen.append(element('p', attempt.feedback, 'answer-note'));
    if (step.clip !== undefined) includeClip(step.clip);
    if (step.report) showReport(step.report);
    if (step.board) showBowTie();
    if (step.offerNote) offerNote(step.text);
    byId('screen-place').textContent = position === 0
      ? 'Что видит студент'
      : 'Шаг ' + (position + 1) + ' из ' + active.steps.length;
    if (board && step.report === 'quiz') byId('screen-place').textContent = 'Итог тренировки';
    if (position === 0) showEntry(step);
    else if (step.feedbackDraft) screen.append(feedbackForm(step));
    else if (step.choices) choices(step);
    else {
      const actions = element('div', '', 'actions');
      if (step.next) actions.append(next(step.next));
      if (step.copy) actions.append(...copyAction(step.text, step.copy));
      for (const {href, target, label, compare} of step.links || []) {
        if (compare) actions.append(button(label, 'secondary', () => {
          attempt.compareVideo = step.clip === 12 ? 25 : 12;
          draw(true);
        }));
        else {
          const outside = tour && target && !tour.contains(target);
          const link = linkTo(href ?? ((outside ? 'scenarios.html' : '') + ideaHref(target)), label);
          if (tour && target === 3) link.textContent = 'Пройти тренировку · 3 вопроса';
          if ((tour || board) && (target === 3 || (target === 22 && step.planSaved))) {
            link.className = 'primary';
            actions.prepend(link);
          } else actions.append(link);
        }
      }
      if (actions.childElementCount) screen.append(actions);
    }
    if ((tour || board) && active.id === 3 && step.choices) byId('screen-place').textContent = step.followUp ? 'Следующее занятие' : 'Тренировка';
    restart.hidden = position === 0 && !answers.size;
    if (focus) {
      heading.focus({preventScroll:true});
      if (screen.getBoundingClientRect().top < 0 || screen.getBoundingClientRect().top > innerHeight * 0.4) {
        screen.closest('.sheet').scrollIntoView({block:'start'});
      }
    }
  }

  function openCase(focus) {
    const number = Number(location.hash.match(/^#idea-(\d+)$/)?.[1]);
    const legacyId = Number(location.hash.match(/^#case-(\d+)$/)?.[1]);
    const merged = {15:25, 17:1, 18:10};
    if (board && !idsInOrder[number - 1]) {
      active = null;
      screen.replaceChildren();
      board.overview();
      return;
    }
    const fromComparison = board && active?.id === 2 && position > 0 && number === 1;
    active = cases.get(idsInOrder[number - 1] ?? merged[legacyId] ?? legacyId) || cases.get(idsInOrder[0]);
    if (tour && (!idsInOrder[number - 1] || !tour.contains(active.id))) active = cases.get(tour.first);
    const notice = byId('catalog-notice');
    const retired = [8, 19, 26].includes(legacyId);
    if (notice) notice.hidden = !retired;
    if (notice) notice.textContent = retired ? 'Этого примера больше нет в подборке. Выберите другой из каталога.' : '';
    if (location.hash !== ideaHref(active.id)) history.replaceState(history.state, '', ideaHref(active.id));
    const savedStep = planHasDiscounts ? active.steps.findIndex(step => step.planSaved) : -1;
    // In the guided route the previous screen has already introduced the quiz.
    position = (tour && active.id === 3) || fromComparison ? 1 : Math.max(0, savedStep);
    answers = new Map();
    attempt = {};
    byId('case-title').textContent = '№' + numberById.get(active.id) + '. ' + active.title;
    byId('premise').textContent = active.premise;
    byId('start-place').textContent = active.place;
    document.title = active.title + ' · Клэр';
    if (board) board.open(number);
    else if (tour) tour.open(active.id);
    else {
      nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
      nav.querySelector('[data-case="' + active.id + '"]').setAttribute('aria-current', 'page');
    }
    toggle?.setAttribute('aria-expanded', 'false');
    draw(false);
    if (focus) {
      byId('case-title').focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }

  toggle?.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav?.addEventListener('click', event => {
    if (event.target.closest('a')?.hash === location.hash) {
      toggle.setAttribute('aria-expanded', 'false');
      byId('case-title').focus();
    }
  });
  restart.addEventListener('click', () => {
    if (active.steps.some(step => step.planSaved)) planHasDiscounts = false;
    if (tour && active.id === 3) location.hash = ideaHref(tour.first);
    else openCase(true);
  });
  window.addEventListener('hashchange', () => openCase(true));
  buildCatalog();
  openCase(false);
})();
