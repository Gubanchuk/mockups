(() => {
  const { groups, topics } = window.claireIdeas;
  const ids = groups.flatMap(([,items]) => items);
  const buttons = ['За', 'Обсудить', 'Против'];
  const labels = ['За', 'Хочу обсудить', 'Против'];
  const $ = id => document.getElementById(id);
  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const key = 'claire-product-review-v1';
  const opinions = {};
  const tiles = new Map();
  let active = null;
  let returnTo, focusOn;
  const warn = () => { $('save-state').textContent = 'Скопируйте отзыв до перезагрузки страницы. Браузер его не сохранит.'; };
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch { warn(); }
  for (const n of ids) {
    const o = saved?.[n];
    opinions[n] = {
      vote:buttons.includes(o?.vote) ? o.vote : '',
      note:typeof o?.note === 'string' ? o.note.slice(0,350) : ''
    };
  }
  const link = n => '#idea-' + n;
  const selected = n => opinions[n].vote || opinions[n].note.trim();
  const voted = n => !!opinions[n].vote;
  function refresh() {
    const count = ids.filter(voted).length;
    $('remaining').textContent = ids.length - count;
    $('count').textContent = ids.filter(selected).length;
    $('progress').textContent = 'С оценкой · ' + count + ' из ' + ids.length;
    $('bar').style.width = 100 * count / ids.length + '%';
    document.querySelectorAll('.ballot').forEach(box => {
      const o = opinions[box.dataset.id];
      for (const btn of box.querySelectorAll('[data-vote]')) {
        btn.setAttribute('aria-pressed', btn.dataset.vote === o.vote);
      }
      const note = box.querySelector('.note-toggle');
      if (note) note.textContent = note.getAttribute('aria-expanded') === 'true' ? 'Свернуть комментарий' : o.note.trim() ? 'Изменить комментарий' : '＋ Комментарий';
    });
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(opinions)); } catch { warn(); }
    refresh();
  }
  function ballot(n, expanded) {
    const o = opinions[n];
    const box = make('div','ballot');
    box.dataset.id = n;
    const votes = make('div','votes');
    votes.setAttribute('role','group');
    votes.setAttribute('aria-label','Оценить идею №' + n + ' · ' + topics[n][0]);
    const note = make('textarea','note');
    note.placeholder = 'Что полезно студенту? Что стоит изменить?';
    note.rows = 2;
    note.maxLength = 350;
    note.setAttribute('aria-label','Комментарий к идее №' + n);
    note.value = o.note;
    note.hidden = !expanded;
    note.oninput = () => {
      o.note = note.value;
      const twin = tiles.get(n)?.querySelector('.note');
      if (twin && twin !== note) twin.value = o.note;
      save();
    };
    for (const text of buttons) {
      const btn = make('button','vote',text);
      btn.dataset.vote = text;
      btn.onclick = () => {
        o.vote = o.vote === text ? '' : text;
        save();
        if (!expanded && $('pending').checked) applyFilter();
      };
      votes.append(btn);
    }
    box.append(votes);
    if (!expanded) {
      const control = make('button','note-toggle');
      control.setAttribute('aria-expanded','false');
      control.onclick = () => {
        note.hidden = !note.hidden;
        control.setAttribute('aria-expanded',!note.hidden);
        refresh();
        if (!note.hidden) note.focus();
      };
      box.append(control);
    }
    box.append(note);
    return box;
  }
  function applyFilter() {
    const filtered = $('pending').checked;
    let visible = 0;
    groups.forEach(([,items],i) => {
      const count = items.filter(n=>!filtered || !voted(n)).length;
      visible += count;
      $('group-'+i).hidden = count === 0;
      $('jump-'+i).hidden = count === 0;
      $('size-'+i).textContent = count;
      for (const n of items) tiles.get(n).hidden = filtered && voted(n);
    });
    $('done').hidden = visible > 0;
  }
  function build() {
    groups.forEach(([name,items],i) => {
      const jump = make('button','jump',name);
      jump.id = 'jump-'+i;
      const count = make('span','size');
      count.id = 'size-'+i;
      jump.append(count);
      const mini = make('section','mini');
      mini.append(make('h3','',name));
      $('compact').append(mini);
      const group = make('section','collection');
      group.id = 'group-'+i;
      const heading = make('h2','group-name',name);
      heading.tabIndex = -1;
      jump.onclick = () => {
        group.scrollIntoView();
        heading.focus({preventScroll:true});
      };
      group.append(heading);
      $('groups').append(jump);
      for (const n of items) {
        const [title,problem,benefit] = topics[n];
        const shortcut = make('a','shortcut');
        shortcut.href = link(n);
        shortcut.dataset.n = n;
        shortcut.append(make('span','num','№'+n),title);
        shortcut.onclick = () => {
          $('directory').close();
          if (active === n) window.scrollTo(0,0);
        };
        mini.append(shortcut);
        const tile = make('article','tile');
        const open = make('a','open');
        open.href = link(n);
        open.append(make('span','num','№'+n),make('h3','',title),make('p','question',problem),
          make('p','outcome',benefit),make('span','run','Открыть пример →'));
        tile.append(open,ballot(n,false));
        tiles.set(n,tile);
        group.append(tile);
      }
      $('list').append(group);
    });
    const done = make('p','empty','Вы оценили все идеи. Откройте «Мой отзыв» или снимите галочку «Только без оценки», чтобы изменить выбор.');
    done.id = 'done';
    $('list').append(done);
    $('pending').onchange = () => {applyFilter(); window.scrollTo(0,0);};
    applyFilter();
    refresh();
  }
  function overview() {
    const from = active;
    active = null;
    $('detail').hidden = true;
    $('board').hidden = false;
    document.title = 'Клэр · 21 идея для обсуждения';
    applyFilter();
    if (from && returnTo !== undefined) {
      window.scrollTo(0,returnTo);
      const tile = tiles.get(focusOn);
      if (tile && !tile.hidden) tile.querySelector('.open').focus({preventScroll:true});
    } else window.scrollTo(0,0);
  }
  function open(n) {
    if (!active && !$('board').hidden) {
      returnTo = window.scrollY;
      focusOn = n;
    }
    active = n;
    $('board').hidden = true;
    $('detail').hidden = false;
    const [title,problem,benefit,tradeoff,measure] = topics[n];
    $('case-title').textContent = '№' + n + ' · ' + title;
    $('premise').textContent = problem;
    $('benefit').textContent = benefit;
    $('tradeoff').textContent = tradeoff;
    $('measure').textContent = measure;
    $('decision-controls').replaceChildren(ballot(n,true));
    const i = ids.indexOf(n), next = ids[i+1];
    $('prev').hidden = !i;
    $('prev').href = i ? link(ids[i-1]) : '#all';
    $('prev').textContent = '← Предыдущая';
    $('next').hidden = !next;
    $('next').href = next ? link(next) : '#all';
    $('next').textContent = 'Следующая →';
    $('continue').href = next ? link(next) : '#all';
    $('continue').textContent = next ? 'Далее · ' + topics[next][0] + ' →' : 'Все идеи →';
    $('continue').hidden = !next;
    document.title = title + ' · Клэр';
    refresh();
  }
  $('jump-menu').onclick = () => {
    document.querySelectorAll('.shortcut').forEach(a => {
      a.classList.toggle('current', Number(a.dataset.n) === active);
      if (opinions[a.dataset.n].vote) a.dataset.mark = opinions[a.dataset.n].vote;
      else delete a.dataset.mark;
    });
    $('directory').showModal();
  };
  function summary() {
    const lines = [];
    const tally = [];
    const chosen = ids.filter(selected);
    for (const [i,vote] of [...buttons,''].entries()) {
      const subset = chosen.filter(n=>opinions[n].vote===vote);
      if (!subset.length) continue;
      const label = labels[i] || 'Без оценки';
      tally.push((vote || label)+' — '+subset.length);
      lines.push(label);
      for (const n of subset) {
        const note = opinions[n].note.trim();
        lines.push('• №'+n+' '+topics[n][0]+(note?' — '+note:''));
      }
      lines.push('');
    }
    if (chosen.length) {
      lines.unshift('Клэр · мой отзыв','');
      lines.push('Открыть примеры · '+location.origin+location.pathname);
    }
    $('tally').textContent = tally.join(' · ') || 'Здесь появятся идеи, которые вы оцените или прокомментируете.';
    $('result').value = lines.join('\n');
    $('result').hidden = !chosen.length;
    $('copy').disabled = !chosen.length;
    $('copy-result').textContent = chosen.length ? 'Скопируйте отзыв и вставьте его в Slack. С этой страницы он не отправится.' : 'Чтобы начать, закройте это окно и отметьте любую идею.';
    $('report').showModal();
  }
  $('review').onclick = summary;
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('result').value);
      $('copy-result').textContent = 'Отзыв скопирован. Вставьте его в Slack.';
    } catch {
      $('result').select();
      $('copy-result').textContent = 'Браузер не скопировал отзыв. Скопируйте выделенный текст вручную.';
    }
  };
  window.claireBoard = { build, overview, open };
})();
