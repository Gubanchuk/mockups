'use strict';

const examT = (en, ru) => window.ClaireLocale.t(en, ru);
const examRu = () => window.ClaireLocale.isRu();

// The exam uses its own legacy shell on YBG, including for A2 students.
const examUi = {
  font: 'medium', flagged: false, note: '', notesOpen: false,
  betaTurns: [], followupDraft: '', feedback: '', calculator: {value: '0', stored: null, operator: '', replace: true}
};

function examIcon(name) {
  const paths = {
    user: '<circle cx="8" cy="8" r="7"/><circle cx="8" cy="6.2" r="2.3"/><path d="M3.8 12.8c1.8-3.5 6.6-3.5 8.4 0"/>',
    exit: '<path d="M10.5 2.3a6.6 6.6 0 1 0 0 11.4M7.5 8h6.9m-2.5-2.5L14.4 8l-2.5 2.5"/>',
    flag: '<circle cx="8" cy="8" r="7"/><path d="M6 11.9V4.6h4.6l-.9 1.6.9 1.8H6"/>',
    info: '<circle cx="8" cy="8" r="7"/><path d="M8 4.4v4.3m0 2.7v.1"/>',
    next: '<circle cx="8" cy="8" r="7"/><path d="m6.7 4.7 3.1 3.3-3.1 3.3"/>',
    down: '<path d="m4 6 4 4 4-4"/>',
    panel: '<rect x="1.6" y="2" width="12.8" height="12" rx="1.8"/><path d="M9.2 2v12"/>',
    time: '<circle cx="8" cy="8" r="6.5"/><path d="M8 4v4l2.6 1.6"/>',
    calculator: '<rect x="3" y="1.5" width="10" height="13" rx="1.5"/><path d="M5.5 5h5M5.6 8h.9m3 0h.9m-4.8 3h.9m3 0h.9"/>',
    practice: '<rect x="3" y="2.5" width="10" height="12" rx="1.3"/><path d="M6 2.5v-1h4v1M5.6 6h4.8M5.6 9h4.8"/>',
    sparkle: '<path d="m7 2 1.1 4.8L12 8l-3.9 1.2L7 14l-1.1-4.8L2 8l3.9-1.2zM12 2v3m-1.5-1.5h3"/>',
    notes: '<path d="M11 3H3v11h9v-4M5 2v2m2-2v2m2-2v2m-3 7 1.7-.4 5.5-5.5-1.5-1.5-5.5 5.5z"/>'
  };
  return '<svg class="ex-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}

function examTop() {
  const sizeNames = {small:'Мелкий шрифт',medium:'Средний шрифт',large:'Крупный шрифт'};
  const sizes = ['small', 'medium', 'large'].map(size =>
    '<button data-exam="font" data-size="' + size + '" aria-label="' + examT(size + ' text', sizeNames[size]) + '" aria-pressed="' + (examUi.font === size) + '">A</button>').join('');
  return '<header class="ex-bar"><div class="ex-user">' + examIcon('user') +
    '<b>' + examT('Alex Parker','Алекс Паркер') + '</b><span> - alex.parker@example.com</span></div>' +
    '<div class="ex-fonts" role="group" aria-label="' + examT("Question text size", "Размер текста вопроса") + '">' + sizes + '</div>' +
    '<div class="ex-account-actions">' +
    '<button class="ex-exit" data-exam="leave" aria-label="' + examT("Exit exam", "Выйти из теста") + '"><span>' + examT("Exit", "Выход") + '</span>' + examIcon('exit') + '</button></div></header>';
}

function examTools() {
  return '<aside class="ex-tools" aria-label="' + examT("Question tools", "Инструменты вопроса") + '"><div class="ex-type"><strong>' + examT("Multiple-Choice", "Выбор ответа") + '</strong>' +
    '<button class="ex-notes-toggle" data-exam="notes" aria-label="' + examT("Toggle question notes", "Показать или скрыть заметки") + '" aria-expanded="' + examUi.notesOpen + '">' + examIcon('notes') + '</button>' +
    '<p>' + examT("Select the only correct answer.", "Выберите один правильный ответ.") + '</p></div><textarea class="ex-notes" aria-label="' + examT("Notes for this question", "Заметки к вопросу") + '" placeholder="' + examT("Notes for this question", "Заметки к вопросу") + '">' + esc(examUi.note) + '</textarea>' +
    '<div class="ex-timer"><b>' + examT("Remaining Time:", "Оставшееся время") + '</b><span>' + examT("No Limit", "Без ограничений") + '</span></div>' +
    '<button class="ex-calculator-button" data-exam="calculator">' + examT("Show Calculator", "Открыть калькулятор") + '</button></aside>';
}

function examChoices() {
  return '<div class="ex-choices" role="group" aria-label="' + examT("Answer options", "Варианты ответа") + '">' + practiceOptions.map((word, index) => {
    const selected = word === (state.answer || state.pending);
    const attrs = (selected ? ' checked' : '') + (state.answer ? ' disabled' : '');
    return '<label class="ex-option option' + (selected ? ' selected' : '') + '"><input type="radio" name="answer" value="' + esc(word) + '"' + attrs + '>' +
      '<span class="ex-radio" aria-hidden="true"></span><span class="ex-letter">' + 'ABCD'[index] + '</span><span class="ex-word">' + esc(word[0].toUpperCase()+word.slice(1)) +
      '</span></label>';
  }).join('') + '</div>';
}

function examBetaTutor() {
  const explanation = '<p>'+GrammarReview.explanation(state.answer)+'</p>';
  if (!state.betaChat) {
    return '<section class="ex-beta-explanation" tabindex="-1"><h2>' + examT("AI Explanation", "Объяснение ИИ") + '</h2>' + explanation +
      '<button type="button" class="ex-btn ex-active" data-exam="beta-chat">' + examT("Continue in chat with AI", "Продолжить в чате с ИИ") + '</button></section>';
  }
  const turns = examUi.betaTurns.map(turn => '<div class="ex-beta-message ex-beta-user">' + esc(turn.q) +
    '</div><div class="ex-beta-message">' + esc(turn.a) + '</div>').join('');
  return '<section class="ex-beta" aria-label="' + examT("AI Tutor", "ИИ-репетитор") + '"><h2>' + examIcon('sparkle') + examT("AI Tutor", "ИИ-репетитор") + '</h2>' +
    '<div class="ex-beta-thread" aria-live="polite"><div class="ex-beta-message"><p><b>' + examT("Explanation", "Объяснение") + '</b></p>' +
    explanation + '<p><b>' + examT("Key concept", "Основное правило") + '</b></p><p>' + GrammarReview.lessonExample() + '</p></div>' + turns +
    '</div><form class="ex-beta-form"><input aria-label="' + examT("Ask a follow-up question", "Задать уточняющий вопрос") + '" placeholder="' + examT("Ask a follow-up question…", "Задайте уточняющий вопрос…") + '" autocomplete="off" required><button>' + examT("Send", "Отправить") + '</button></form></section>';
}

function inlineTurnReport() {
  return '<button type="button" class="cp-report" data-exam="report-claire" aria-haspopup="dialog">'+claireReportLabel()+'</button>';
}
function examConversation() {
  return {topic:'practice',key:'practice/'+attemptId,attempt:attemptId,answer:state.answer};
}

function examInlineTutor() {
  const detail = state.length === 'detailed';
  const prompt = examT('Ask a follow-up question…', 'Задать уточняющий вопрос…');
  return '<section class="ex-ai inline-answer" id="inline-answer" aria-labelledby="ex-claire-title" tabindex="-1">' +
    '<div class="ex-ai-head"><div class="ex-ai-title"><span class="ex-ai-stamp">' + ClairePanel.symbol + '</span><h2 id="ex-claire-title">' + examT("Claire", "Клэр") + ' '+ClairePanel.roleLabel()+'</h2></div><div class="ex-ai-controls">' + lengthControl() +
    '<button class="ex-close-answer" type="button" data-exam="collapse-ai" aria-label="' + examT("Close explanation", "Закрыть разбор") + '" aria-controls="inline-answer">' + icon('close') + '</button></div></div>' +
    '<div class="ex-ai-copy">'+ClairePanel.selectedAnswer(state.answer)+ClairePanel.speaker()+'<div><h3>' + GrammarReview.heading() + '</h3><p>' + ClairePanel.practiceExplanation(state.answer) + '</p></div>' + ClairePanel.grammarExample() +
    (detail ? '<div><h3>' + examT("From lesson 8-1", "Пример из урока 8‑1") + '</h3><p>' + GrammarReview.lessonExample() + '</p></div>' + ClairePanel.grammarExample(true) : '') + '</div>' +
    '<button type="button" class="cp-report ex-report-answer" id="report-inline" data-exam="report-claire" aria-haspopup="dialog">' + claireReportLabel() + '</button>' +
    '<div class="ex-followup"><div class="ex-followup-log" role="log" aria-label="'+examT('Questions about this answer','Переписка по этому ответу')+'">' + ClairePanel.inlineHistory(examConversation(), inlineTurnReport()) + '</div>' +
    '<div class="cp-compose"><div class="cp-prompts">'+[examT('Explain more simply','Объясни проще'),examT('Show the lesson example','Покажи пример из урока')].map(q=>'<button type="button" data-exam="ask-prompt">'+esc(q)+'</button>').join('')+'</div>'+
    '<form class="ex-followup-form"><input name="question" maxlength="350" autocomplete="off" aria-label="'+prompt+'" placeholder="'+prompt+'" value="'+esc(examUi.followupDraft)+'">' +
    '<button type="submit" aria-label="'+examT('Send question','Отправить вопрос')+'"'+(examUi.followupDraft.trim()?'':' disabled')+'>'+ClairePanel.sendIcon+'</button></form></div></div>' +
    '<div class="ex-study-links">' + lessonAction() + '</div></section>';
}

function examRationale() {
  const correct = state.answer === GrammarReview.correct;
  const coach = !state.baseline && variant === 'coach';
  const inline = !state.baseline && (variant === 'inline' || state.guided) && state.explained;
  let explain;
  let followup = '';
  if (state.baseline) {
    explain = state.betaExplained ? '<button disabled>' + examT("Explained", "Разбор открыт") + '</button>' : '<button data-exam="beta">' + examT("Explain with AI", "Разобрать с ИИ") + '</button>';
    if (state.betaExplained) followup = examBetaTutor();
  } else if (coach) {
    explain = ClairePanel.launchButton('data-do="chat" data-value="practice"', examT("Explain this answer", "Разобрать этот ответ"));
    followup = '<div id="exam-coach" class="ex-coach" tabindex="-1">' + coachExercise() + '</div>';
  } else {
    explain = inline ? '' : ClairePanel.launchButton('data-do="explain"', examT("Explain this answer", "Разобрать этот ответ"));
    if (inline) followup = examInlineTutor();
  }
  const resultIcon = '<span class="ex-result-icon' + (correct ? ' ex-correct' : '') + '" aria-hidden="true">' + (correct ? '✓' : '×') + '</span>';
  const result = correct ? examT('Your answer for question <b>4</b> was correct.', 'Вы верно ответили на вопрос <b>4</b>.') : examT('Your answer for question <b>4</b> was <b>not</b> correct.', 'В вопросе <b>4</b> вы выбрали неверный ответ.');
  const next = '<button data-exam="finish">' + examIcon('next') + examT("Continue", "Далее") + '</button>';
  return '<section class="ex-result rationale" tabindex="-1" aria-label="' + examT("Answer rationale", "Пояснение к ответу") + '"><div class="ex-rationale-nav">' + (state.baseline ? explain : '') + next + '</div>' +
    '<p class="ex-notice">' + resultIcon + '<span>' + result + '</span></p>' + (correct ? '' : '<p>' + examT("The correct answer is <b>D</b>.", "Правильный ответ — <b>D</b>.") + '</p>') +
    '<p>' + examT("The completed phrase is <i>the client isn’t going to attend physical therapy today</i>.", "В полном предложении получается <i>the client isn’t going to attend physical therapy today</i>.") + '</p>' +
    (recordedMistake ? '<p class="ex-repeat-note">'+ClairePanel.symbol+esc(GrammarReview.recordedMessage(state.answer))+'</p>' : '') +
    (state.baseline || inline ? '' : '<div class="ex-revisit">' + explain + button('retry',examT("Try again", "Попробовать ещё раз"),'ex-link') + '</div>') + followup +
    (inline ? '<div class="ex-revisit">' + button('retry',examT("Try again", "Попробовать ещё раз"),'ex-link') + '</div>' : '') + '</section>';
}

function examFlagLabel() {
  if (state.baseline) return examUi.flagged ? examT('Unflag this Question', 'Снять отметку') : examT('Flag for Review', 'Отметить для повторения');
  return examUi.flagged ? examT('Remove from flagged test questions', 'Убрать из отмеченных вопросов теста')
    : examT('Add to flagged test questions', 'Добавить в отмеченные вопросы теста');
}

function examBottom() {
  const submit = state.answer ? '<button class="ex-btn ex-active" data-exam="finish">' + examT("Submit and Continue", "Ответить и продолжить") + '</button>' :
    '<button class="ex-btn ex-active" data-do="submit-answer"' + (state.pending ? '' : ' disabled') + '>' + examT("Submit and Continue", "Ответить и продолжить") + '</button>';
  return '<div class="ex-bottom">' + submit +
    '<button class="ex-btn ex-mobile-leave" data-exam="leave" data-submit-on-exit' + (!state.pending && !state.answer ? ' disabled' : '') + '>' + examT("Submit Answer and Leave Exam", "Ответить и выйти из теста") + '</button>' +
    '<div class="ex-links"><button class="ex-link" data-exam="flag" aria-pressed="' + examUi.flagged + '">' + examIcon('flag') +
    '<span>' + examFlagLabel() + '</span></button>' +
    '<button class="ex-link" data-exam="feedback">' + examIcon('info') + '<span>' + examT("Feedback / Problems", "Сообщить о проблеме") + '</span></button></div></div>';
}

function examSiteView() {
  return '<article class="ex-host" data-font="' + examUi.font + '" data-notes="' + examUi.notesOpen + '" aria-label="' + examT("A2 Grammar Practice Test 1", "Практический тест A2 по грамматике №1") + '">' + examTop() +
    '<div class="ex-page"><div class="ex-mast"><img src="assets/exam/logo.png" alt="' + examT("Your Best Grade | HESI Exam Study", "Your Best Grade | Подготовка к HESI") + '">' +
    '<button class="ex-btn" data-exam="leave" data-submit-on-exit' + (!state.pending && !state.answer ? ' disabled' : '') + '>' + examT("Submit Answer and Leave Exam", "Ответить и выйти из теста") + '</button></div>' +
    '<div class="ex-layout"><section class="ex-column"><div class="ex-progress"><div class="ex-track"><span class="ex-point">7%</span></div>' +
    '<h1 class="ex-counter" aria-label="' + examT("Question 4 of 55", "Вопрос 4 из 55") + '">' + examT("4 of 55", "4 из 55") + '</h1></div><div class="ex-question"><p>' + examT('Select the <b>best</b> choice to make the sentence grammatically correct.', 'Выберите форму, которая грамматически подходит к предложению.') + '</p><p lang="en">'+esc(question) + '</p>' + (examRu() ? '<p class="ex-question-translation">'+esc(questionTranslation)+'</p>' : '') +
    examChoices() + (state.answer ? examRationale() : '') + '</div>' + examBottom() + '</section>' + examTools() + '</div></div>' +
    '<footer class="ex-footer"><span>' + examT("Admission Assessment (A2) Practice V2026", "Практический тест Admission Assessment (A2), версия 2026") + '</span><span>' + examT("Copyright © 2026 Your Best Grade, Inc. All Rights Reserved.", "© 2026 Your Best Grade, Inc. Все права защищены.") + '</span></footer>' +
    '<dialog class="ex-dialog"></dialog></article>';
}


function claireReportLabel() {
  return examT('Flag this explanation', 'Сообщить об ошибке в разборе');
}

function sourceReportButton(topic) {
  return '<button type="button" class="cp-report" data-source-report="'+topic+'" aria-haspopup="dialog">'+claireReportLabel()+'</button>';
}
function reportContext(topic, statement) {
  if (topic==='lesson') return {label:examT('Lesson 8-1 · Subject-Verb Agreement I','Урок 8‑1 · Согласование подлежащего и сказуемого I'), key:'lesson-8-1'};
  if (topic==='test-review') {
    const questionNumber=(statement.closest('.cr-question') || statement.closest('.cp-panel')?.querySelector('.cr-question'))?.dataset.number;
    const group=statement.closest('.cr-topic');
    const detail=questionNumber ? examT('Question '+questionNumber,'Вопрос №'+questionNumber) : group?.querySelector('.cr-topic-name')?.textContent;
    const attempt=ChemistryReview.currentAttempt;
    const item=questionNumber ? 'q'+questionNumber : group?.dataset.topic || 'discussion';
    const key=attempt==='6474168' && item==='q10' ? 'chemistry2-q10' : 'chemistry2.'+attempt+'.'+item;
    return {label:[ChemistryReview.title(),detail].filter(Boolean).join(' · '),key};
  }
  return {label:examT('Grammar 1 · Practice question 4','Грамматика 1 · Вопрос №4 практического теста'),key:'q4.'+attemptId};
}
function reportClaireAnswer(paragraphs, onReturn, topic='practice') {
  const segmenter = new Intl.Segmenter(ClaireLocale.lang(), {granularity:'sentence'});
  const sentences = Array.from(paragraphs).flatMap(node =>
    Array.from(segmenter.segment(node.textContent), part => part.segment.trim()).filter(Boolean));
  if (!sentences.length) return;
  const source=reportContext(topic,paragraphs[0]);
  openClaireReport(source, sentences, onReturn);
}

function openClaireReport(source, sentences, onReturn) {
  const key='ybg.claire.feedback.'+source.key;
  let prior='';
  try { prior=sessionStorage.getItem(key) || ''; } catch {}
  const dialog=document.createElement('dialog');
  dialog.className='ex-dialog claire-report';
  dialog.setAttribute('aria-labelledby','claire-report-title');
  const changeLabel=examT('Choose another sentence','Выбрать другую фразу');
  const quoteLabel=examT('From Claire’s explanation','Фраза из разбора');
  const options=sentences.map((sentence,i)=>'<label class="report-option"><input type="radio" name="statement" value="'+esc(sentence)+'"'+(i===0?' checked':'')+'><span>'+esc(sentence)+'</span></label>').join('');
  const quote='<blockquote class="report-quote">'+esc(sentences[0])+'</blockquote>';
  const picker=sentences.length===1 ? '<div class="report-label">'+quoteLabel+'</div>'+quote :
    '<details class="report-picker"><summary><span class="report-label">'+quoteLabel+'</span><span class="report-change">'+changeLabel+'</span></summary><fieldset><legend class="sr">'+changeLabel+'</legend>'+options+'</fieldset></details>'+quote;
  dialog.innerHTML='<header class="report-head"><div class="report-mark" aria-hidden="true">'+ClairePanel.symbol+'</div><div><h2 id="claire-report-title" tabindex="-1" autofocus>'+examT('Report an error in Claire’s answer','Ошибка в ответе Клэр')+'</h2><p>'+esc(source.label)+'</p></div><button type="button" class="report-close" aria-label="'+examT('Close','Закрыть')+'">'+icon('close')+'</button></header>'+
    '<form class="report-form"><div class="report-body"><div class="report-excerpt">'+picker+'</div><label class="report-comment"><span class="report-label">'+examT('What needs correcting?','Что нужно исправить?')+'</span><textarea required name="note" rows="3"></textarea></label>'+
    (prior?'<details class="report-prior"><summary>'+examT('Previous note','Предыдущая заметка')+'</summary><p>'+esc(prior)+'</p></details>':'')+
    '<p class="report-error" role="alert" hidden></p></div><footer class="report-foot"><small>'+examT('The note is saved in this tab only.','Заметка сохранится только в этой вкладке.')+'</small><button class="report-primary" type="submit">'+examT('Save note','Сохранить заметку')+'</button></footer></form>';
  const form=dialog.querySelector('form');
  const pickerEl=form.querySelector('details.report-picker');
  const heading=dialog.querySelector('h2');
  dialog.querySelector('.report-close').addEventListener('click',()=>dialog.close());
  if (pickerEl) {
    const change=pickerEl.querySelector('.report-change');
    pickerEl.addEventListener('toggle',()=>{change.textContent=pickerEl.open?examT('Collapse','Свернуть'):changeLabel;});
    pickerEl.addEventListener('change',event=>{
      form.querySelector('blockquote').textContent=event.target.value;
    });
  }
  form.elements.note.addEventListener('input',()=>form.elements.note.setCustomValidity(''));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const note=form.elements.note;
    if (!note.value.trim()) {
      note.setCustomValidity(examT('Describe what needs correcting.','Напишите, что нужно исправить.'));
      note.reportValidity();
      return;
    }
    const statement=form.elements.statement?.value || sentences[0];
    const feedback=source.label+examT('\nClaire: ','\nКлэр: ')+statement+'\n'+note.value.trim();
    try { sessionStorage.setItem(key,feedback); }
    catch {
      const error=form.querySelector('.report-error');
      error.textContent=examT('Couldn’t save the note. Your text is still here.','Не удалось сохранить заметку. Текст остался в поле.');
      error.hidden=false;
      return;
    }
    examUi.feedback=feedback;
    heading.textContent=examT('Note saved','Заметка сохранена');
    dialog.querySelector('.report-mark').innerHTML=icon('check');
    form.innerHTML='<div class="report-success"><p>'+examT('Reopen this form in the same tab to see your note.','Чтобы посмотреть заметку, снова откройте форму в этой вкладке.')+'</p><button class="report-primary" type="button">'+examT('Back to explanation','Вернуться к разбору')+'</button></div>';
    form.querySelector('button').addEventListener('click',()=>dialog.close());
    heading.focus();
  });
  dialog.addEventListener('close',()=>{dialog.remove();onReturn?.();},{once:true});
  document.body.append(dialog);
  dialog.showModal();
}

document.addEventListener('click', event=>{
  const trigger=event.target.closest('[data-source-report]');
  if (!trigger) return;
  const response=trigger.closest('.cp-turn, .cr-question');
  if (!response) return;
  const paragraphs=response.querySelectorAll('.m-inline-answer p, .cp-reply > span, .cr-explanation');
  reportClaireAnswer(paragraphs,()=>trigger.focus({preventScroll:true}),trigger.dataset.sourceReport);
});

function examDialog(type, host) {
  const dialogHostIsExam=Boolean(host.closest('.ex-host'));
  let dialog = host.querySelector('.ex-dialog');
  if (!dialog) {
    dialog=document.createElement('dialog');
    dialog.className='ex-dialog';
    host.append(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  }
  const exitAttributes=state.baseline ? 'href="https://www.beta.yourbestgrade.com/a2/practice_tests" target="_blank" rel="noopener"' : 'href="'+esc(memberUrl('cabinet'))+'"';
  const titles = {leave: examT("Exit", "Выход"), flagged: examT("Question Flagged", "Вопрос отмечен"), finish: examT("End of the practice preview", "Пример теста завершён"), feedback: examT("Report your problem here", "Сообщить о проблеме"), calculator: examT("Calculator", "Калькулятор")};
  let body;
  if (type === 'calculator') {
    const keys = ['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
    body = '<output class="ex-display">' + esc(examUi.calculator.value === 'Error' ? examT('Error','Ошибка') : examUi.calculator.value) + '</output><div class="ex-pad">' +
      keys.map(key => '<button data-exam="key" data-key="' + key + '">' + key + '</button>').join('') + '</div>';
  } else if (type === 'feedback') {
    body = '<div class="ex-native-report"><p>' + examT("Please choose from the following:", "Что произошло?") + '</p><button class="ex-report-path" data-exam="report-mistake">' + examT("I see a mistake in the exam and would like to report it.", "Я заметил ошибку в задании.") + '</button>'+
      '<button class="ex-report-path" data-exam="report-connection">' + examT("I have trouble loading, viewing or completing the exam.", "Возникла проблема с загрузкой, просмотром или завершением теста.") + '</button><button class="ex-btn" data-exam="close">' + examT("Cancel", "Отмена") + '</button></div>';
  } else if (type === 'flagged') {
    body = '<p>' + examT("At the end of the test, you will be able to review flagged items. Using the test creator, you can select to practice with flagged items only.", "После теста можно вернуться к отмеченным вопросам. В конструкторе тестов из них можно собрать отдельную тренировку.") + '</p><button data-exam="close" class="ex-btn">' + examT("OK", "Понятно") + '</button>';
  } else if (type === 'leave') {
    const prompt=state.baseline
      ? examT("Please confirm you would like to pause and exit the exam. You can continue the exam from the performance section.", "Приостановить тест и выйти? Продолжить можно в разделе результатов.")
      : examT("Leave this question and return to your A2 dashboard?", "Выйти из вопроса и вернуться в кабинет A2?");
    body = '<p>' + prompt + '</p>'+
      '<div class="ex-dialog-choices"><a '+exitAttributes+' data-exam="exit-to-tests"  class="ex-btn">' + examT("Yes", "Да") + '</a><button data-exam="close" class="ex-btn">' + examT("No", "Нет") + '</button></div>';
  } else {
    body = '<p>' + examT("You’ve finished this example question. Your exam results are available in the A2 member area.", "Вы завершили демонстрационный вопрос. Результаты тестов доступны в кабинете A2.") + '</p><div class="ex-dialog-choices"><button data-exam="close" class="ex-btn">' + examT("Back to question", "Назад к вопросу") + '</button>'+
      '<a '+exitAttributes+' data-exam="exit-to-tests"  class="ex-btn ex-active">' + (state.baseline ? examT("Exam results on beta ↗","Результаты тестов на бете ↗") : examT("Back to Dashboard","Вернуться в кабинет")) + '</a></div>';
  }
  dialog.innerHTML = '<div class="ex-dialog-head"><h2 id="ex-dialog-label">' + titles[type] + '</h2>' +
    '<button data-exam="close" aria-label="' + examT("Close " + titles[type], "Закрыть окно «" + titles[type] + "»") + '">' + icon('close') + '</button></div>' + body;
  dialog.setAttribute('aria-labelledby','ex-dialog-label');
  dialog.showModal();
  if(!dialogHostIsExam) dialog.querySelector('[data-exam="close"]').addEventListener('click',()=>dialog.close());
}

function examCalculate(key) {
  const calc = examUi.calculator;
  if (key === 'C') {
    Object.assign(calc, {value: '0', stored: null, operator: '', replace: true});
  } else if (key === '±' || key === '%') {
    const result = key === '±' ? -Number(calc.value) : Number(calc.value) / 100;
    if (Number.isFinite(result)) calc.value = String(Number(result.toPrecision(12)));
  } else if (/^[0-9.]$/.test(key)) {
    const base = calc.replace ? '' : calc.value;
    if (key === '.' && base.includes('.')) return;
    if (base.length >= 14) return;
    calc.value = key === '.' && !base ? '0.' : (base === '0' && key !== '.' ? '' : base) + key;
    calc.replace = false;
  } else {
    const current = Number(calc.value);
    if (calc.operator && !calc.replace) {
      const operations = {'+': () => calc.stored + current, '−': () => calc.stored - current, '×': () => calc.stored * current, '÷': () => calc.stored / current};
      const result = operations[calc.operator]();
      calc.value = Number.isFinite(result) ? String(Number(result.toPrecision(12))) : 'Error';
    }
    calc.operator = key === '=' || calc.value === 'Error' ? '' : key;
    calc.stored = calc.operator ? Number(calc.value) : null;
    calc.replace = true;
  }
}

document.addEventListener('click', event => {
  const control = event.target.closest('.ex-host [data-exam]');
  if (!control) return;
  const host = control.closest('.ex-host');
  const action = control.dataset.exam;
  if (action==='ask-prompt') {
    const form=control.closest('.cp-compose').querySelector('form');
    form.elements.question.value=control.textContent;
    form.requestSubmit();
    return;
  }
  if (action === 'font') {
    examUi.font = host.dataset.font = control.dataset.size;
    host.querySelectorAll('[data-exam="font"]').forEach(b => b.setAttribute('aria-pressed', b === control));
  } else if (action === 'flag') {
    examUi.flagged = !examUi.flagged;
    control.setAttribute('aria-pressed', examUi.flagged);
    control.querySelector('span').textContent = examFlagLabel();
    if (examUi.flagged) examDialog('flagged',host);
  } else if (action === 'notes') {
    examUi.notesOpen = !examUi.notesOpen;
    host.dataset.notes = examUi.notesOpen;
    control.setAttribute('aria-expanded', examUi.notesOpen);
    if (examUi.notesOpen) host.querySelector('.ex-notes').focus();
  } else if (action === 'report-claire') {
    const turn = control.closest('.cp-turn');
    const reply = turn ? turn.querySelectorAll('.cp-reply span') : control.closest('.inline-answer').querySelectorAll('.ex-ai-copy p:not(.cp-origin)');
    reportClaireAnswer(reply, () => control.focus({preventScroll:true}));
  } else if (action === 'collapse-ai') {
    state.explained = false;
    rememberExamAnswer();
    host.querySelector('.ex-result').outerHTML = examRationale();
    host.querySelector('[data-do="explain"]')?.focus();
  } else if (action === 'beta' || action === 'beta-chat') {
    if (action === 'beta') {
      state.betaExplained = !state.betaExplained;
      state.betaChat = false;
    } else {
      state.betaChat = true;
    }
    host.querySelector('.ex-result').outerHTML = examRationale();
    const focusTarget = host.querySelector('.ex-beta input, .ex-beta-explanation') || host.querySelector('[data-exam="beta"]');
    focusTarget.focus();
  } else if (action === 'key') {
    examCalculate(control.dataset.key);
    host.querySelector('.ex-display').value = examUi.calculator.value === 'Error' ? examT('Error','Ошибка') : examUi.calculator.value;
  } else if (action === 'report-connection') {
    control.closest('.ex-native-report').innerHTML = '<p>' + examT("If you have trouble loading, viewing or submitting your exam question, you might be experiencing connectivity issues.", "Если вопрос не загружается или ответ не отправляется, проверьте подключение к интернету.") + '</p><button class="ex-report-path" data-exam="report-reload">' + examT("Click here to reload the test page", "Перезагрузить тест") + '</button><button class="ex-report-path" data-exam="report-details">' + examT("Click here to describe your problem", "Описать проблему") + '</button>';
    host.querySelector('[data-exam="report-reload"]').focus();
  } else if (action === 'report-reload') {
    rememberAttempt(); location.reload();
  } else if (action === 'report-mistake' || action === 'report-details') {
    control.closest('.ex-native-report').innerHTML = '<form class="ex-feedback-form"><label>'+(action==='report-mistake'?examT("Please describe the mistake identified", "Опишите ошибку в задании"):examT("Please describe the problem faced", "Опишите проблему"))+
      '<textarea required></textarea></label><p>' + examT("This preview saves feedback on this device.", "В этом макете отзыв сохраняется на вашем устройстве.") + '</p><button class="ex-btn" type="submit">' + examT("Submit", "Отправить") + '</button> <button type="button" class="ex-btn" data-exam="close">' + examT("Cancel", "Отмена") + '</button></form>';
    host.querySelector('.ex-feedback-form textarea').focus();
  } else if (action === 'close' || action === 'exit-to-tests') {
    const dialog=host.querySelector('.ex-dialog');
    if (action==='exit-to-tests' && dialog.hasAttribute('data-submit-on-exit')) submitTestAnswer();
    dialog.close();
    if (action === 'exit-to-tests') rememberAttempt();
  } else if (['feedback','finish','leave','calculator'].includes(action)) {
    examDialog(action, host);
    if (action==='leave') host.querySelector('.ex-dialog').toggleAttribute('data-submit-on-exit',control.hasAttribute('data-submit-on-exit'));
  }
});

document.addEventListener('invalid', event => {
  const field=event.target;
  if (!field.validity?.valueMissing) return;
  if (field.matches('.ex-feedback-form textarea')) field.setCustomValidity(examT('Describe the problem.', 'Опишите проблему.'));
  if (field.matches('.ex-beta-form input')) field.setCustomValidity(examT('Enter your question.', 'Введите вопрос.'));
}, true);

document.addEventListener('input', event => {
  if (event.target.matches('.ex-followup-form input')) {
    examUi.followupDraft = event.target.value;
    event.target.form.querySelector('button').disabled = !examUi.followupDraft.trim();
  }
  if (event.target.matches('.ex-feedback-form textarea,.ex-beta-form input')) event.target.setCustomValidity('');
  if (event.target.matches('.ex-notes')) examUi.note = event.target.value;
  if (event.target.matches('.ex-option input')) {
    event.target.closest('.ex-host').querySelectorAll('.ex-btn[data-exam="leave"]').forEach(b=>{b.disabled=false});
  }
});

document.addEventListener('keydown', event => {
  if (state.page !== 'practice' || state.answer || event.altKey || event.ctrlKey || event.metaKey || event.repeat ||
      document.querySelector('dialog[open],.cp-panel') || event.target.closest('textarea,input:not([type="radio"]),button,a,[contenteditable="true"]')) return;
  const index='abcd'.indexOf(event.key.toLowerCase());
  if (index!==-1 && event.key.length===1) {
    event.preventDefault();
    document.querySelectorAll('.ex-choices input')[index]?.click();
  } else if (event.key==='Enter' && state.pending) {
    event.preventDefault(); document.querySelector('[data-do="submit-answer"]')?.click();
  }
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (form.matches('.ex-followup-form')) {
    event.preventDefault();
    const input = form.elements.question;
    const question = input.value.trim();
    if (!question) return;
    const log = form.closest('.ex-followup').querySelector('.ex-followup-log');
    log.insertAdjacentHTML('beforeend', ClairePanel.addInlineReply(examConversation(), question, inlineTurnReport()));
    input.value = examUi.followupDraft = '';
    form.querySelector('button').disabled = true;
    input.focus({preventScroll:true});
    log.lastElementChild.scrollIntoView({block:'nearest'});
    return;
  }
  if (form.matches('.ex-feedback-form')) {
    event.preventDefault();
    examUi.feedback=form.querySelector('textarea').value;
    const dialog=form.closest('dialog');
    const confirmation=document.createElement('section');
    confirmation.className='ex-saved-feedback';
    confirmation.innerHTML='<h3 tabindex="-1" role="status">' + examT("Feedback saved in this preview", "Отзыв сохранён в макете") + '</h3><p>' + examT("Grammar 1 · Question 4", "Грамматика 1 · Вопрос №4") + '</p><button type="button" class="ex-btn ex-active">'+examT("Back to question", "Назад к вопросу")+'</button>';
    confirmation.querySelector('button').addEventListener('click',()=>dialog.close());
    form.replaceWith(confirmation);
    confirmation.querySelector('h3').focus();
  }
  if (!form.matches('.ex-beta-form')) return;
  event.preventDefault();
  const input = form.querySelector('input');
  const q = input.value.trim();
  if (!q) return;
  const a = /example|пример/i.test(q) ? GrammarReview.lessonExample() : GrammarReview.explanation(state.answer);
  examUi.betaTurns.push({q, a});
  const host = form.closest('.ex-host');
  host.querySelector('.ex-beta').outerHTML = examBetaTutor();
  const thread = host.querySelector('.ex-beta-thread');
  thread.scrollTop = thread.scrollHeight;
  host.querySelector('.ex-beta-form input').focus({preventScroll:true});
});
