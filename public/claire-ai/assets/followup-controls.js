window.ClaireFollowupControls = (() => {
  const t = ClaireLocale.t;
  const topic = 'neither … nor';
  const notifications = t('Notifications', 'Уведомления');
  const bellIcon = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65"' +
    ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 2.5v1M6.2 9.3a5.8 5.8 0 1 1 11.6 0c0 3 .6 4.6 2.1 6.1.5.5.2 1.4-.6 1.4H4.7c-.8 0-1.1-.9-.6-1.4 1.5-1.5 2.1-3.1 2.1-6.1ZM10 20a2.2 2.2 0 0 0 4 0"/></svg>';

  function bell(toggleAttributes) {
    return '<div class="rp-notifications"><button class="rp-bell-button" type="button" '+toggleAttributes+
      ' aria-expanded="false" aria-controls="rp-inbox">'+bellIcon+
      '<span class="rp-bell-count" aria-hidden="true" hidden>1</span></button>'+
      '<section class="rp-inbox" id="rp-inbox" aria-labelledby="rp-inbox-title" hidden></section></div>';
  }

  function setInbox(bellButton, pending, openAttributes) {
    bellButton.querySelector('.rp-bell-count').hidden = !pending;
    bellButton.setAttribute('aria-label', pending ? t('Notifications, one new', 'Уведомления, одно новое') : notifications);
    const inbox = bellButton.nextElementSibling;
    if (inbox.dataset.pending === String(pending)) return;
    inbox.dataset.pending = String(pending);
    inbox.innerHTML = '<h2 id="rp-inbox-title">' + notifications + '</h2>' + (pending ?
      '<div class="rp-inbox-item"><div class="rp-inbox-title"><strong>' + t('Grammar reminder', 'Повторение грамматики') +
      '</strong><small>' + t('Today', 'Сегодня') + '</small></div><p>' +
      t('Claire has a new question about ', 'У Клэр есть новый вопрос про ') + topic +
      '.</p><button class="rp-text-action" type="button" ' + openAttributes + '>' + t('Answer', 'Ответить') + '</button></div>' :
      '<p>' + t('No new notifications', 'Новых уведомлений нет') + '</p>');
  }

  function setClaire(button, pending) {
    const note = t('1 question to review', '1 вопрос на повторение');
    let badge = button.querySelector('.rp-claire-note');
    if (!pending && !badge) return;
    if (!badge) {
      const icon = button.querySelector('svg');
      const mark = document.createElement('span');
      mark.className = 'rp-claire-mark';
      icon.replaceWith(mark);
      mark.append(icon);
      const label = mark.nextElementSibling;
      label.classList.add('rp-claire-label');
      label.insertAdjacentHTML('beforeend', '<small class="rp-claire-note">'+note+'</small>');
      badge = label.lastElementChild;
    }
    badge.hidden = !pending;
    button.classList.toggle('rp-claire-due', pending);
    if (pending) button.setAttribute('aria-label', t('Ask Claire', 'Спросить Клэр')+', '+note);
    else button.removeAttribute('aria-label');
  }

  function card(openAttributes) {
    return '<div class="rp-card-reminder" role="group" aria-labelledby="rp-card-reminder-title">'+
      '<div class="rp-card-reminder-copy"><strong id="rp-card-reminder-title">'+
      t('Review the rule for ', 'Повторить правило ')+'<span lang="en">'+topic+'</span></strong><small>'+
      t('You asked Claire for another question in your next study session.',
        'Вы просили Клэр задать ещё один вопрос на следующем занятии.')+'</small></div>'+
      '<button class="rp-card-action" type="button" '+openAttributes+'>'+t('Answer the question', 'Ответить на вопрос')+'</button></div>';
  }

  return {bell, setInbox, setClaire, card};
})();
