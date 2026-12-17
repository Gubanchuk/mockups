window.ClaireDailyReview = (() => {
  const t = ClaireLocale.t;
  const storagePrefix = 'ybg.claire.daily.verb-agreement.v1.';

  function recommendation() {
    if (query.get('daily') === 'single') return null;
    const {mistake,result} = grammarPracticeStatus();
    if (!result || (!result.sample && mistake?.answer !== GrammarReview.selected)) return null;
    const position = result.responses.findLastIndex((answer, index) => answer !== exercises[index].correct);
    if (position < 0) return null;
    const demo = Boolean(result.sample);
    return {
      demo,
      key: storagePrefix + (demo ? 'demo' : mistake.id + '.' + result.attempt),
      position,
      section: ['subject', 'neither', 'agreement'][position]
    };
  }

  function savedAnswer(recommendation, practice) {
    try {
      const answer = (recommendation.demo ? sessionStorage : localStorage).getItem(recommendation.key);
      return practice.words.includes(answer) ? answer : '';
    } catch { return ''; }
  }

  const neitherPractice = {
    stem: 'Neither my cousins nor my brother ___ coming to dinner.',
    words: ['is', 'are'],
    key: 'is',
    reason: t('The subject closest to the verb is “my brother”. It names one person, so the verb is “is”.',
      'Ближайшее к глаголу подлежащее — my brother. Речь об одном человеке, поэтому подходит is.')
  };
  const andPractice = {
    stem: 'Maya and Alex ___ coming to dinner.',
    words: ['is', 'are'],
    key: 'are',
    reason: t('Maya and Alex are two people. Use “are” when “and” joins the two subjects.',
      'Maya и Alex — два человека. С двумя подлежащими, соединёнными and, подходит are.')
  };
  const practiceFor = today => today.position === 0 ? andPractice : neitherPractice;

  function lessonRecommendation() {
    return query.get('dailyPractice') === 'agreement' && query.get('lessonCase') !== 'clean' && !state.baseline && state.page === 'lesson' ? recommendation() : null;
  }

  function lessonCheckComplete(today) {
    const practice = practiceFor(today);
    return savedAnswer(today, practice) === practice.key;
  }

  function card() {
    if (query.get('session') === 'next') return '';
    const today = recommendation();
    if (!today) return '';
    const practice = practiceFor(today);
    const complete = savedAnswer(today, practice) === practice.key;
    const title = complete ? t('You reviewed subject–verb agreement', 'Вы повторили согласование глагола') :
      t('Review subject–verb agreement today', 'Сегодня повторите согласование глагола с подлежащим');
    const reason = complete ? '' : '<p>'+t('You made a subject–verb agreement mistake in the grammar test and during practice.',
        'Это правило вызвало трудности и в тесте, и в тренировке.')+'</p>';
    const lesson = progressResource('lesson.html', {section:today.section, dailyPractice:'agreement'}, '#m-daily-practice');
    const reset = today.demo && complete ? '<button type="button" class="dc-daily-reset" data-daily-reset>'+
      t('Reset this example', 'Начать пример заново')+'</button>' : '';
    return '<section class="dc-guide-lead dc-daily" aria-labelledby="dc-daily-title"><h3 id="dc-daily-title">'+title+'</h3>'+
      reason+'<div class="dc-daily-actions"><a class="m-primary dc-daily-link" href="'+esc(lesson)+'">'+
      (complete ? t('Open lesson 8-1', 'Открыть урок 8‑1') : t('Review in lesson 8-1', 'Повторить в уроке 8‑1'))+'</a>'+reset+'</div></section>';
  }

  function sentence(practice, answer) {
    return practice.stem.replace('___', answer ? '<strong>'+practice.key+'</strong>' : '___');
  }

  function feedback(practice, answer) {
    if (!answer) return '';
    return '<strong>'+(answer === practice.key ? t('Correct.', 'Верно.') :
      t('Correct answer: ', 'Верный ответ — ')+practice.key+'.')+'</strong><p>'+practice.reason+'</p>';
  }

  function answerControls(practice, answer) {
    if (!answer) return '<div class="m-followup-choices" role="group" aria-labelledby="m-daily-practice-title">'+
      practice.words.map(word => '<button type="button" data-daily-answer="'+word+'" lang="en">'+word+'</button>').join('')+'</div>';
    if (answer !== practice.key) return '<button type="button" class="m-primary" data-daily-answer="">'+t('Try again','Попробовать ещё раз')+'</button>';
    return '<a class="m-primary" href="'+esc(originHref())+'">'+t('Back to dashboard','Вернуться в кабинет')+'</a>';
  }

  function exercise() {
    const today = lessonRecommendation();
    if (!today) return '';
    const practice = practiceFor(today);
    const answer = savedAnswer(today, practice);
    const rule = t('Choose the correct form of the verb.', 'Выберите форму глагола.');
    const heading = '<h2 id="m-daily-practice-title" tabindex="-1">'+t('Check your understanding', 'Проверьте себя')+'</h2>';
    return '<section data-lesson-exercise class="m-daily-practice" aria-labelledby="m-daily-practice-title">'+
      '<div class="m-daily-practice-body">'+heading+'<p>'+rule+'</p>'+
      '<blockquote lang="en">'+sentence(practice,answer)+'</blockquote>'+
      '<div class="m-daily-feedback" role="status" tabindex="-1"'+(answer?'':' hidden')+'>'+feedback(practice,answer)+'</div>'+
      '<div data-daily-controls>'+answerControls(practice,answer)+'</div></div></section>';
  }

  document.addEventListener('click', event => {
    const reset = event.target.closest('[data-daily-reset]');
    if (reset) {
      const today = recommendation();
      if (!today?.demo) return;
      try { sessionStorage.removeItem(today.key); } catch { return; }
      reset.closest('.dc-daily').outerHTML = card();
      document.querySelector('.dc-daily-link')?.focus();
      return;
    }
    const button = event.target.closest('[data-lesson-exercise] [data-daily-answer]');
    if (!button) return;
    const today = lessonRecommendation();
    if (!today) return;
    const word = button.dataset.dailyAnswer;
    const practice = practiceFor(today);
    if (word && !practice.words.includes(word)) return;
    try {
      const storage = today.demo ? sessionStorage : localStorage;
      if (word) storage.setItem(today.key, word);
      else storage.removeItem(today.key);
    } catch { return; }
    const exerciseCard = button.closest('[data-lesson-exercise]');
    exerciseCard.querySelector('blockquote').innerHTML = sentence(practice,word);
    const result = exerciseCard.querySelector('.m-daily-feedback');
    result.hidden = !word;
    result.innerHTML = feedback(practice,word);
    exerciseCard.querySelector('[data-daily-controls]').innerHTML = answerControls(practice,word);
    const trigger = document.querySelector('#m-daily-practice [data-lesson-practice-launch]');
    if (trigger) trigger.textContent = word === practice.key ? t('My answer','Мой ответ') : t('Check your understanding','Проверить себя');
    (word ? result : exerciseCard.querySelector('[data-daily-answer]'))?.focus();
  });

  return {card, exercise, lessonRecommendation, lessonCheckComplete};
})();
