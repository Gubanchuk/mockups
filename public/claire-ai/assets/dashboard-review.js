(() => {
  const app = document.getElementById('app');
  const initialCard = app.querySelector('.dc-card');
  const controls = window.ClaireFollowupControls;
  const openAttributes = 'data-reminder-open aria-haspopup="dialog"';

  function refreshReminders() {
    if (!controls || document.body.hasAttribute('data-reminder-preview') || state.page !== 'performance' || state.baseline) return;
    const claire = app.querySelector('.m-account [data-claire-entry="global"]');
    const mode = dashboardReminderLayout();
    const followup = dashboardFollowup();
    const pending = Boolean(followup && !followup.answer);
    controls.setClaire(claire, mode === 'claire' && pending);

    const notifications = app.querySelector('.rp-notifications');
    if (mode === 'notifications') {
      if (!notifications) claire.insertAdjacentHTML('afterend', controls.bell('data-reminder-bell'));
      controls.setInbox(app.querySelector('[data-reminder-bell]'), pending, openAttributes);
    } else notifications?.remove();

    const card = app.querySelector('.dc-card');
    if (!card) return;
    const reviewLabel = card.querySelector('[data-target="ask"] > span');
    if (reviewLabel) reviewLabel.dataset.originalLabel ??= reviewLabel.textContent;
    const row = card.querySelector('.rp-card-reminder');
    if (mode === 'card') {
      if (reviewLabel) reviewLabel.textContent = studyT('Review missed questions','Разобрать ошибки');
      if (!row && pending) card.insertAdjacentHTML('beforeend', controls.card(openAttributes));
      if (row) row.hidden = !pending;
    } else {
      if (reviewLabel) reviewLabel.textContent = reviewLabel.dataset.originalLabel;
      row?.remove();
    }
  }

  function setInbox(bell, expanded) {
    bell.setAttribute('aria-expanded', String(expanded));
    bell.nextElementSibling.hidden = !expanded;
  }

  document.addEventListener('claire-dashboard-reminder',refreshReminders);
  refreshReminders();
  document.addEventListener('click',event => {
    const bell = app.querySelector('[data-reminder-bell]');
    if (bell && event.target.closest('[data-reminder-bell]') === bell) {
      setInbox(bell, bell.getAttribute('aria-expanded') !== 'true');
      return;
    }
    const entry = event.target.closest('[data-reminder-open]');
    if (bell && (entry || !event.target.closest('.rp-notifications'))) setInbox(bell, false);
    if (entry) showChat('general', entry);
  });
  document.addEventListener('keydown',event => {
    const bell = app.querySelector('[data-reminder-bell][aria-expanded="true"]');
    if (bell && event.key === 'Escape') { setInbox(bell, false); bell.focus(); }
  });
  function remember(target) {
    const url = new URL(location.href);
    if (target) {
      url.searchParams.set('target',target);
      query.set('target',target);
    } else {
      url.searchParams.delete('target');
      query.delete('target');
    }
    history.replaceState(history.state,'',url);
    document.dispatchEvent(new Event('claire-review-change'));
  }
  function selectTab(button) {
    const card = button.closest('.dc-tabbed');
    for (const tab of card.querySelectorAll('[data-dc-tab]')) {
      const selected = tab === button;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex = selected ? 0 : -1;
      card.querySelector('#'+tab.getAttribute('aria-controls')).hidden = !selected;
    }
    button.focus({preventScroll:true});
    const url = new URL(location.href);
    url.searchParams.set('claireTab',button.dataset.dcTab);
    query.set('claireTab',button.dataset.dcTab);
    url.searchParams.delete('focus');
    query.delete('focus');
    history.replaceState(history.state,'',url);
    document.dispatchEvent(new Event('claire-review-change'));
  }
  function show(card,target,button) {
    if (target !== 'ask' && !ChemistryReview.hasTarget(target)) { remember(''); card.scrollIntoView({block:'center'}); return; }
    showChat('performance',button,target);
  }
  app.addEventListener('click',event => {
    const tab = event.target.closest('[data-dc-tab]');
    if (tab) { selectTab(tab); return; }
    const button=event.target.closest('.dc-card [data-target]');
    if (button) show(button.closest('.dc-card'),button.dataset.target,button);
  });
  app.addEventListener('keydown',event => {
    if (!event.target.matches('[data-dc-tab]')) return;
    const tabs = [...event.target.closest('[role="tablist"]').querySelectorAll('[data-dc-tab]')];
    const next = {
      ArrowLeft:tabs.find(tab=>tab!==event.target),
      ArrowRight:tabs.find(tab=>tab!==event.target),
      Home:tabs[0],
      End:tabs.at(-1),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    selectTab(next);
  });
  document.addEventListener('claire-review-question',event=>remember(event.detail));
  document.addEventListener('claire-review-close',() => remember(''));
  requestAnimationFrame(() => {
    if (!initialCard?.isConnected) return;
    const target = query.get('target');
    if (target && initialCard.querySelector('[data-target]')) {
      const controls = [...initialCard.querySelectorAll('[data-target]')];
      const button = controls.find(b => b.dataset.target === target) || controls[0];
      const fallback = initialCard.querySelector('[data-dc-tab][aria-selected="true"]');
      show(initialCard,target,button.closest('[hidden]') && fallback ? fallback : button);
    } else if (query.get('session')!=='next' && !dashboardFollowup() && !query.has('score') && !query.has('focus') && !query.has('reopen')) {
      initialCard.scrollIntoView({block:'center'});
    }
  });
})();
