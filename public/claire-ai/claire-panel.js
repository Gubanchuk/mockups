/* A single tutor surface for results, practice questions and lesson timecodes. */
(() => {
  const threads = new Map();
  const cpT = (en, ru) => window.ClaireLocale.t(en, ru);
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const svg = window.ClaireMark;
  const buttonLook = new URLSearchParams(location.search).get('claireButton');
  if (['blue', 'ink', 'iris', 'honey', 'original'].includes(buttonLook)) {
    document.documentElement.dataset.claireLook = buttonLook;
  }
  const mobile=matchMedia('(max-width:820px)');
  function launchButton(attributes, description, expanded = false) {
    return '<button type="button" class="claire-launch" '+attributes+' aria-description="'+esc(description)+'" aria-expanded="'+expanded+'">'+svg+'<span>' + cpT("Ask Claire", "Спросить Клэр") + '</span></button>';
  }
  const symbols = {
    book:'<path d="M3 4h6.5L12 6l2.5-2H21v14h-6l-3 2-3-2H3zM12 6v14"/>',
    forward:'<path d="m9 5 7 7-7 7"/>',
    send:'<path d="M12 19V5m-6 6 6-6 6 6"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const mark = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[name]+'</svg>';
  function speaker() { return '<b class="claire-speaker">'+svg+cpT('Claire','Клэр')+'</b>'; }
  function roleLabel() { return '<span class="claire-role">'+cpT('AI tutor','ИИ-помощник')+'</span>'; }
  function userMessage(q) { return '<p class="cp-said"><b>'+cpT('You','Вы')+'</b>'+esc(q)+'</p>'; }
  function selectedAnswer(answer) {
    return '<p class="cp-origin">'+cpT('Your answer on the test: ', 'Ваш ответ в тесте: ')+'<strong lang="en">'+esc(answer)+'</strong></p>';
  }
  function grammarExample(lesson = false) {
    const noun = lesson ? 'Rick and Tanya' : 'the client';
    const verb = lesson ? 'are baking' : 'isn’t going';
    return '<div class="cp-example"><span class="cp-token"><strong>'+noun+'</strong><small>'+cpT('Subject','Подлежащее')+'</small></span><span class="cp-join" aria-hidden="true"></span><span class="cp-token"><strong>'+verb+'</strong><small>'+cpT('Verb','Глагол')+'</small></span></div>';
  }
  function practiceExplanation(answer) { return GrammarReview.explanation(answer); }
  const examples={practice:[cpT("Explain it more simply", "Объясни проще"),cpT("Show the lesson example", "Покажи пример из урока")],progress:[cpT("Which answers count?", "Какие ответы учитываются?"),cpT("What should I do next?", "Что делать дальше?")],lesson:[cpT("Show another example", "Покажи другой пример"),cpT("Why is the verb singular?", "Почему глагол в единственном числе?")],general:[cpT("How do I review a mistake?", "Как разобрать ошибку?"),cpT("What should I review after a test?", "Как найти тему для повторения?")],check:[cpT("Give me a hint", "Дай подсказку"),cpT("Show another example", "Покажи другой пример")]};
  let panel, shade, options, current, locked=[];
  function storageKey(config) {
    if(config.topic==='test-review') {
      const attempt = ChemistryReview.currentAttempt;
      const prefix = attempt && attempt!=='6474168' ? attempt : 'q10';
      return 'ybg.claire.test-review.'+prefix+'.'+(config.key||'chemistry');
    }
    return config.attempt?'ybg.claire.thread.q4.'+config.attempt:null;
  }
  function saveConversation(config=options, conversation=current) {
    const key=storageKey(config);
    if (!key) return;
    const {length,turns,reviewTopic}=conversation;
    try { sessionStorage.setItem(key,JSON.stringify({length,turns,reviewTopic})); } catch {}
  }
  function restoreConversation(key, config=options) {
    const entry={length:'Short',turns:[],failed:false,simulateFailure:new URLSearchParams(location.search).get('sample')==='error',pending:''};
    const storedKey=storageKey(config);
    if (!storedKey) return threads.get(key) || entry;
    try {
      const saved=JSON.parse(sessionStorage.getItem(storedKey));
      if (saved && Array.isArray(saved.turns)) {
        entry.turns=saved.turns.filter(t=>typeof t?.q==='string' && typeof t.a==='string' && !t.chatReview);
        entry.length=saved.length==='Detailed'?'Detailed':'Short';
        if(config.topic==='test-review') {
          entry.reviewTopic=saved.reviewTopic;
        }
        return entry;
      }
    } catch {}
    return threads.get(key) || entry;
  }
  function originalAnswerReply(answer) {
    const plain=document.createElement('span');
    plain.innerHTML=practiceExplanation(answer);
    return cpT('On question 4 you chose “'+answer+'”. ', 'В вопросе №4 вы выбрали «'+answer+'». ')+plain.textContent;
  }
  function asksForReview(question, config) {
    return /weak|answers count|review next|what (?:to|should i) (?:review|study)|results|scores|what should|учитыва|засчитыва|слаб|повторить|тем[ау] для повтор|результат|что.*дальше|что мне делать/i.test(question) ||
      (config.topic==='progress' && /откуда|из каких|где|which tests|where|source/i.test(question));
  }
  function reviewReply(config) {
    if (config.empty) return cpT(
      'I can explain a mistake once I see the question and your answer. In Study Mode, open a question you’ve answered and choose Ask Claire.',
      'Чтобы разобрать ошибку, мне нужны вопрос и ваш ответ. В режиме обучения откройте вопрос, на который уже ответили, и нажмите «Спросить Клэр».');
    if (config.topic==='general') return ChemistryReview.title()+'. '+ChemistryReview.summary()+' '+cpT(
      'Open a missed question on your dashboard to compare your answer with the key.',
      'Откройте в кабинете вопрос с ошибкой, чтобы сравнить свой ответ с правильным.');
    return cpT('Revisit the examples in Subject-Verb Agreement I, then try the three lesson sentences.', 'В уроке 8‑1 посмотрите, как меняется глагол, когда действие выполняют два человека. Затем заполните пропуски в трёх предложениях.');
  }
  function lessonReply(q, config) {
    const hint=lessonPracticeHint(q,config.practiceRule);
    if (hint) return hint;
    if (config.attempt && /my (answer|choice|mistake)|question 4|i (chose|picked|select)|original (answer|question)|my test|мой ответ|мою ошибку|моя ошибка|моего ответа|вопрос.{0,3}4|я выбрал|в тесте/i.test(q)) {
      return {text:originalAnswerReply(config.answer),reviewContext:'practice'};
    }
    return answerLessonQuestion(q,config.passage) || {text:cpT("Choose a question below to explore this passage or ask about the subject and verb.", "Выберите вопрос ниже или спросите о подлежащем и глаголе в этом отрывке.")};
  }
  function textFor(q, config=options) {
    if(config.topic==='test-review') return ChemistryReview.reply(q,config.reviewTopic);
    const t=q.toLowerCase();
    if(config.topic==='lesson') return lessonReply(q,config).text;
    if (asksForReview(q,config)) return reviewReply(config);
    if (/example|another|пример/.test(t)) return GrammarReview.lessonExample();
    if (config.topic==='practice') {
      if (/my (answer|choice|mistake)|мой ответ|мо[яю] ошибк|я выбрал/.test(t)) return originalAnswerReply(config.answer);
      if (/hint|simpl|подсказ|проще|простыми/.test(t)) return GrammarReview.shortExplanation(config.answer);
      if (/why|explain|subject|verb|going|client|почему|подсказ|проще|объясн|подлежащ|глагол|пациент|isn[’']t|wouldn[’']t|aren[’']t|shouldn[’']t/.test(t)) return practiceExplanation(config.answer);
      return cpT('We’re looking at question 4. Ask about “isn’t going” or choose the lesson example.', 'Сейчас открыт вопрос №4. Можно спросить про «isn’t going» или посмотреть пример из урока.');
    }
    if (config.topic==='check') {
      const exercise=exercises[state.checkIndex];
      return exercise ? exercise.reason : reviewReply(config);
    }
    if (/mistake|test|question|review|ошибк|тест|вопрос|разобра/.test(t)) return cpT("In Study Mode, submit your answer and choose Ask Claire below the explanation. You can ask why your answer fits or try another example.", "В режиме обучения отправьте ответ и нажмите «Спросить Клэр» под пояснением. Можно уточнить, почему ваша форма глагола подходит или нет, и попросить ещё один пример.");
    return cpT("Ask about a test answer, or open a lesson to talk about the material.", "Спросите об ответе из теста. Если вопрос по уроку, откройте его и напишите мне оттуда.");
  }
  function opening() {
    if(options.topic==='test-review') return '<h3>'+esc(ChemistryReview.title())+'</h3><p>'+esc(ChemistryReview.summary())+'</p>'+ChemistryReview.reviewHtml(current.reviewTopic);
    if(options.topic==='progress') return '<h3>'+ (options.empty ? cpT("No questions to review yet","Пока нет вопросов для разбора") : cpT("Review subject-verb agreement","Повторите согласование подлежащего и сказуемого"))+'</h3><p>'+esc(reviewReply(options))+'</p>';
    if(options.topic==='lesson') {
      const source = options.attempt ? '<p class="cp-origin"><b>' + cpT("From practice question 4", "Из вопроса №4 практического теста") + '</b> · ' + cpT("Your answer: ", "Ваш ответ: ")+esc(options.answer)+'</p>' : '';
      const transcript = options.videoContext ? '<button type="button" class="claire-launch" data-cp-passage="'+esc(options.passage.id)+'">'+
        cpT('Find in transcript','Найти в расшифровке')+'</button>' : '';
      return source+'<h3>'+esc(options.heading)+'</h3><blockquote>'+esc(options.passage.quote)+'</blockquote><p>'+esc(options.description)+'</p>'+transcript;
    }
    if(options.topic==='practice') {
      const answer = options.answer || (options.key || '').split('/')[1];
      return selectedAnswer(answer)+speaker()+'<h3>'+GrammarReview.heading()+'</h3>'+
        '<p>'+practiceExplanation(answer)+'</p>'+grammarExample()+(current.length==='Detailed'?'<p>' + GrammarReview.lessonExample() + '</p>'+grammarExample(true):'');
    }
    return options.topic==='check' ? '<h3>'+cpT("Need a hint?", "Нужна подсказка?")+'</h3>' :
      '<h3>'+cpT("What would you like to review?", "Что хотите разобрать?")+'</h3><p>'+
      cpT("Ask about a test answer, your results, or an A2 lesson.", "Можно спросить про ответ в тесте, результаты или урок A2.")+'</p>';
  }
  function resources() {
    if(options.topic==='test-review') return '';
    const quizLink = options.quizHref ? practiceLink(practiceSet, options.quizHref, 'cp-check', '', mark('forward')) : '';
    if (options.topic==='lesson' && quizLink) return '<div class="cp-material">'+quizLink+'</div>';
    if(options.empty && options.topic==='progress' && options.practiceHref) return '<div class="cp-material"><a href="'+esc(options.practiceHref)+'">' + cpT("Try a practice question", "Ответить на вопрос из теста") + ' '+mark('forward')+'</a></div>';
    if(!options.lessonHref || options.topic==='general' || options.empty)return '';
    const lessonLabel = options.topic==='practice' ? GrammarReview.lessonLabel(options.answer) : cpT("Open the lesson", "Открыть урок");
    return '<div class="cp-material"><a class="cp-lesson" href="'+esc(options.lessonHref)+'"><span class="cp-resource-icon">'+mark('book')+'</span><span><b>' + esc(lessonLabel) + '</b><small>' + cpT("Subject-Verb Agreement I", "Согласование подлежащего и сказуемого I") + '</small></span>'+mark('forward')+'</a>'+quizLink+'</div>';
  }
  function promptsFor(config) {
    if(config.topic==='test-review') return ChemistryReview.prompts(config.reviewTopic);
    if (config.topic !== 'lesson') return examples[config.topic] || examples.general;
    if (config.attempt) return [cpT("Explain my original answer", "Объясни мой ответ в тесте"), cpT("Show another example", "Покажи другой пример")];
    const passageId=config.followupPassage || config.passage?.id || config.passage;
    const passage=lessonPassages.find(part=>part.id===passageId);
    return (passage || lessonPassage).prompts;
  }
  function promptButtons(config) {
    const prompts=[...promptsFor(config)];
    if (config.topic==='lesson' && config.reviewContext!=='practice' && followupExercise(config.followupPassage || config.passage?.id) && !current.turns.at(-1)?.sessionRequest) prompts.push(tomorrowPrompt());
    return prompts.map(q=>'<button data-cp-prompt="'+esc(q)+'">'+esc(q)+'</button>').join('');
  }
  function selectReviewQuestion(target, step) {
    if (options.topic!=='test-review' || !ChemistryReview.hasTarget(target)) return;
    current.reviewTopic=ChemistryReview.questionTarget(target);
    saveConversation();
    render();
    const nextControl=step && panel.querySelector('[data-review-step="'+step+'"]:enabled');
    (nextControl || panel.querySelector('[data-review-select], [data-review-go][aria-current]'))?.focus({preventScroll:true});
    panel.querySelector('.cp-log').scrollTop=0;
    document.dispatchEvent(new CustomEvent('claire-review-question',{detail:current.reviewTopic}));
  }
  // Earlier previews stored only the question and the generated English answer.
  function originalContext(turn) {
    const original = /^On question 4 you chose “([^”]+)”/.exec(turn.a);
    if (original) return {topic:'lesson',attempt:true,answer:original[1]};
    if (/^(Rick|“Rick|“Her sisters|“Neither her sisters|The lesson also|Choose a question below)/.test(turn.a)) {
      return {topic:'lesson',passage:/Rick/.test(turn.a)?'subject':'agreement'};
    }
    return {topic:'practice',empty:turn.a.startsWith('Answer practice questions on a topic first.')};
  }
  function turnText(turn) {
    if (turn.sessionRequest) return {question:turn.q,answer:turn.a};
    const config = turn.context || originalContext(turn);
    const question = Number.isInteger(turn.promptIndex) ? promptsFor(config)[turn.promptIndex] || turn.q : turn.q;
    // Previous previews saved the demo score as the reply to review requests.
    const reviewRequest=config.topic!=='test-review' && config.topic!=='lesson' && asksForReview(question,config);
    const answer = !reviewRequest && (turn.lang || 'en')===ClaireLocale.lang() ? turn.a : textFor(question,config);
    return {question,answer};
  }
  function turnHtml(turn, reportButton) {
    const {question, answer}=turnText(turn);
    return '<article class="cp-turn">'+userMessage(question)+'<p class="cp-reply">'+speaker()+'<span>'+esc(answer)+'</span></p>'+(turn.sessionRequest?'':reportButton)+'</article>';
  }
  function createTurn(question, context, view) {
    if (context.topic==='test-review') context.reviewTopic=ChemistryReview.targetFor(question,context.reviewTopic);
    const reply = scheduleFromChat(question,context.topic==='lesson' && view.reviewContext!=='practice' ? context.passage : '');
    let lesson;
    if (!reply && context.topic==='lesson') {
      lesson=lessonReply(question,context);
      if (lesson.passage) view.followupPassage=lesson.passage;
      if (lesson.reviewContext || lesson.passage) view.reviewContext=lesson.reviewContext || 'lesson/'+lesson.passage;
    }
    const turn = {q:question,a:reply || lesson?.text || textFor(question,context),lang:ClaireLocale.lang(),context};
    if (lesson?.passage || lesson?.reviewContext) turn.lessonContext=lesson.reviewContext || lesson.passage;
    if (reply) turn.sessionRequest=true;
    return turn;
  }
  function inlineHistory(config, reportButton='') {
    const conversation=restoreConversation(config.key,config);
    return conversation.turns.map(turn=>turnHtml(turn,reportButton)).join('');
  }
  function addInlineReply(config, question, reportButton='') {
    const conversation=restoreConversation(config.key,config);
    const context={topic:config.topic,attempt:!!config.attempt,answer:config.answer};
    const turn=createTurn(question,context,config);
    conversation.turns.push(turn);
    threads.set(config.key,conversation);
    saveConversation(config,conversation);
    return turnHtml(turn,reportButton);
  }
  function render(focus) {
    const planned = options.followup ? dashboardFollowup() : null;
    const reminder = planned?.example === options.followup ? planned : null;
    const lessonExercise=options.lessonPractice ? lessonPracticeMessage(options.lessonPractice) : '';
    const prompts = lessonExercise ? '' : promptButtons({...options,reviewTopic:current.reviewTopic});
    const reportButton=['practice','lesson','test-review'].includes(options.topic)?'<button type="button" class="cp-report" data-cp-report aria-haspopup="dialog">' + claireReportLabel() + '</button>':'';
    const turns=options.topic==='test-review' ? current.turns.filter(turn=>ChemistryReview.questionTarget(turn.reviewQuestion || turn.context?.reviewTopic)===current.reviewTopic) : current.turns;
    const thread=turns.map(turn=>turnHtml(turn,reportButton)).join('');
    const context = esc(options.context || cpT("HESI A2 MasterClass", "Курс HESI A2"));
    const secondary = reminder ? cpT('Grammar review','Повторение грамматики') : options.topic === 'practice' ? cpT("Study Mode", "Режим обучения") : options.topic === 'lesson' ? cpT("Lesson help", "Помощь по уроку") : esc(options.title || cpT("A2 MasterClass", "Курс A2"));
    const openingContent = reminder ? followupQuestion(reminder) + (reminder.answer ? '' :
      '<button class="rp-text-action rp-skip" type="button" data-skip-followup>'+cpT('Ask a different question','Задать другой вопрос')+'</button>') : opening();
    panel.classList.toggle('rp-reminder-chat', Boolean(reminder));
    const length = options.topic==='practice' ? '<div class="cp-length" role="group" aria-label="'+cpT('Explanation length','Объём объяснения')+'">'+
      ['Short','Detailed'].map(k=>'<button type="button" data-cp-length="'+k+'" aria-pressed="'+(current.length===k)+'">'+cpT(k,k==='Short'?'Кратко':'Подробно')+'</button>').join('')+'</div>' : '';
    const placeholder = lessonExercise ? cpT('Ask about the exercise…','Задайте вопрос по заданию…') : options.videoContext ? cpT('Ask about the video…','Задайте вопрос по видео…') :
      !current.turns.length && options.topic === 'lesson' ? cpT("Ask about this lesson…", "Спросите об этом уроке…") : options.topic === 'general' && !current.turns.length ? cpT("Ask Claire a question…", "Задайте вопрос Клэр…") : cpT("Ask a follow-up…", "Задайте уточняющий вопрос…");
    const error = userMessage(current.pending)+'<div class="cp-error" role="alert"><h3>' + cpT("Couldn’t get an answer", "Не удалось получить ответ") + '</h3><p>' + cpT("Your question is still in the chat.", "Вопрос остался в чате.") + '</p><button class="cp-retry" data-cp-retry>' + cpT("Try again", "Повторить") + '</button></div>';
    panel.innerHTML='<header class="cp-head"><div class="cp-symbol">'+svg+'</div><div class="cp-identity"><b>' + cpT("Claire", "Клэр") + ' '+roleLabel()+'</b><small>'+secondary+'</small></div>'+length+'<button class="cp-close" data-cp-close aria-label="' + cpT("Close Claire AI", "Закрыть панель Клэр") + '">'+mark('close')+'</button></header>'+
      '<div class="cp-log" role="log" aria-live="polite">'+(reminder ? userMessage(tomorrowPrompt()) : '<div class="cp-context">'+context+'</div>')+
      (lessonExercise || '<div class="cp-opening">'+(options.topic==='practice'?'':speaker())+openingContent+'</div>'+(options.topic==='test-review'?'':reportButton))+
      thread+(current.failed?error:'')+'</div>'+(lessonExercise?'':resources())+
      '<footer class="cp-compose">'+(prompts?'<div class="cp-prompts">'+prompts+'</div>':'')+'<form><label class="cp-hidden" for="cp-input">' + placeholder + '</label><input id="cp-input" maxlength="350" placeholder="'+placeholder+'" value="'+esc(current.draft)+'" autocomplete="off"><button type="submit" '+(current.draft?.trim()?'':'disabled')+' aria-label="' + cpT("Send question", "Отправить вопрос") + '">'+mark('send')+'</button></form></footer>';
    const last=panel.querySelector('.cp-turn:last-child');const log=panel.querySelector('.cp-log');
    if(current.failed)log.scrollTop=log.scrollHeight;
    else if(last && focus==='#cp-input' && log.scrollHeight > log.clientHeight){
      log.classList.add('cp-align-reply');
      log.scrollTop+=last.getBoundingClientRect().top-log.getBoundingClientRect().top-12;
    }
    if(focus)panel.querySelector(focus)?.focus({preventScroll:true});
  }
  function setLayout() {
    locked.forEach(e=>{e.inert=false;});locked=[];if(!panel)return;
    const bar=document.querySelector('.ws-bar');
    const modal=mobile.matches && !bar;
    document.body.classList.toggle('cp-modal',mobile.matches);panel.setAttribute('role',modal?'dialog':'complementary');
    if(mobile.matches){locked=Array.from(document.body.children).filter(e=>e!==panel&&e!==shade&&e!==bar&&!e.inert&&!['DIALOG','SCRIPT','LINK','STYLE'].includes(e.tagName));locked.forEach(e=>{e.inert=true;});}
    if(modal)panel.setAttribute('aria-modal','true');
    else panel.removeAttribute('aria-modal');
    const top=bar?Math.max(0,bar.getBoundingClientRect().bottom):0;
    document.body.style.setProperty('--cp-top',top+'px');
  }
  function setTrigger(trigger, expanded) {
    if(!trigger)return;
    trigger.setAttribute('aria-expanded', String(expanded));
  }
  function showPractice(kind='test') {
    if (!panel || panel.classList.contains('cp-practising')) return;
    if (options.topic==='lesson') {
      if (options.lessonPractice===kind) return;
      options.openedPractice=true;
      options.lessonPractice=kind;
      render();
      const heading=panel.querySelector('.claire-lesson-practice h2');
      if (heading) { heading.tabIndex=-1; heading.focus({preventScroll:true}); }
      return;
    }
    const exercise = kind==='daily' ? window.ClaireDailyReview?.exercise() : checkView(true);
    if (!exercise) return;
    options.openedPractice = true;
    panel.classList.add('cp-practising');
    panel.insertAdjacentHTML('beforeend', '<div class="cp-practice-nav"><button type="button" class="cp-to-chat" data-cp-to-chat>'+icon('back')+cpT('Back to chat','К диалогу')+'</button><span class="check-activity">'+practiceCaption+'</span></div><section class="cp-practice'+(kind==='test'?' m-check':'')+'" aria-label="'+cpT('Practice with Claire','Тренировка с Клэр')+'">'+exercise+'</section>');
    const heading=panel.querySelector('.cp-practice h2, .cp-practice h3');
    if (heading) { heading.tabIndex=-1; heading.focus({preventScroll:true}); }
  }
  function backToChat() {
    if (panel && options.lessonPractice) {
      options.lessonPractice='';
      render('#cp-input');
      return;
    }
    if (!panel?.classList.contains('cp-practising')) return;
    panel.querySelector('.cp-practice-nav').remove();
    panel.querySelector('.cp-practice').remove();
    panel.classList.remove('cp-practising');
    const material=panel.querySelector('.cp-material');
    if (material) material.outerHTML=resources();
    panel.querySelector('.cp-check, #cp-input')?.focus({preventScroll:true});
  }
  function close(focus=true){
    if(!panel)return;
    if(options.topic==='test-review') saveConversation();
    let trigger=options.trigger;
    if ((options.lessonPractice || panel.classList.contains('cp-practising')) && history.state?.clairePractice) {
      const {clairePractice,clairePracticeKind,claireExample,...entry}=history.state;
      history.replaceState(entry,'',location.href);
    }
    panel.remove();shade.remove();panel=null;document.body.classList.remove('cp-shown','cp-modal','cp-lesson-entry');
    if(options.topic==='test-review') document.dispatchEvent(new Event('claire-review-close'));
    setTrigger(trigger,false);setLayout();
    if (options.topic==='lesson' && options.openedPractice) {
      const fromInvitation = trigger?.closest('.m-invite');
      document.dispatchEvent(new Event('claire-lesson-practice-close'));
      if (fromInvitation) trigger=document.querySelector('.m-invite [data-claire-entry]');
    }
    if (options.topic==='progress' && state.latestScore!==undefined) {
      const here=new URL(location.href);here.searchParams.set('score',state.latestScore);
      history.replaceState(history.state,'',here);
      refreshDashboardAfterPractice(focus);
    } else if(focus) {
      const fallback = options.returnFocus?.isConnected ? options.returnFocus : options.followup ?
        trigger?.closest('.dc-card')?.querySelector('[data-dc-tab][aria-selected="true"], [data-target="ask"]') ||
        document.querySelector('.m-account [data-claire-entry="global"]') : null;
      (trigger?.getClientRects().length ? trigger : fallback)?.focus({preventScroll:true});
    }
  }
  function reportExplanation(turn) {
    const paragraphs=turn ? turn.querySelectorAll('.cp-reply span') : panel?.querySelectorAll('.cp-opening p:not(.cp-origin,.cp-said)');
    if (!paragraphs?.length) return;
    const button=(turn || panel).querySelector('[data-cp-report]');
    reportClaireAnswer(paragraphs, () => button?.focus({preventScroll:true}), options.topic);
  }
  function send(question, preset=false) {
    const q=question.trim();
    if(!q)return;
    current.draft='';
    if(current.simulateFailure){
      current.simulateFailure=false;
      current.failed=true;
      current.pending=q;
      current.pendingPreset=preset;
      render('[data-cp-retry]');
      return;
    }
    current.failed=false;
    const context={topic:options.topic,empty:!!options.empty,answer:options.answer,attempt:!!options.attempt,passage:options.followupPassage || options.passage?.id};
    if (options.lessonPractice) context.practiceRule=lessonPracticeRule(options.lessonPractice);
    if(options.topic==='test-review') context.reviewTopic=current.reviewTopic;
    const promptIndex=preset ? promptsFor(context).indexOf(q) : -1;
    const turn=createTurn(q,context,options);
    if(options.topic==='test-review') turn.reviewQuestion=ChemistryReview.questionTarget(context.reviewTopic || current.reviewTopic);
    if(options.topic==='test-review' && ChemistryReview.hasTarget(context.reviewTopic)) {
      current.reviewTopic=ChemistryReview.questionTarget(context.reviewTopic);
      document.dispatchEvent(new CustomEvent('claire-review-question',{detail:current.reviewTopic}));
    }
    if(promptIndex>=0)turn.promptIndex=promptIndex;
    current.turns.push(turn);
    saveConversation();
    render('#cp-input');
  }
  function open(config){
    if(panel && config.trigger && options.trigger === config.trigger){ close(); return; }
    close(false);options=config;setTrigger(config.trigger,true);const key=config.key||[config.topic,config.context].join('/');
    const threadKey=config.attempt?'practice/'+config.attempt:key;
    current=restoreConversation(threadKey);threads.set(threadKey,current);
    if (config.topic==='test-review') {
      const target=ChemistryReview.hasTarget(config.reviewTopic) ? config.reviewTopic : current.reviewTopic;
      current.reviewTopic=ChemistryReview.questionTarget(target);
      document.dispatchEvent(new CustomEvent('claire-review-question',{detail:current.reviewTopic}));
    }
    if (config.topic==='lesson') {
      const last=current.turns.findLast(turn=>turn.lessonContext)?.lessonContext;
      if (last==='practice') options.reviewContext=last;
      else if (last) options.followupPassage=last;
    }
    shade=document.createElement('div');shade.className='cp-shade';shade.addEventListener('click',()=>close());
    panel=document.createElement('aside');panel.className='cp-panel';panel.setAttribute('aria-label',cpT("Claire AI", "Клэр"));
    document.body.append(shade,panel);document.body.classList.add('cp-shown');
    document.body.classList.toggle('cp-lesson-entry',Boolean(config.videoContext));
    setLayout();render('.cp-close');
    panel.addEventListener('change',e=>{if(e.target.matches('[data-review-select]'))selectReviewQuestion(e.target.value);});
    panel.addEventListener('click',e=>{
      if (e.target.closest('.cp-check') && !e.defaultPrevented && e.button===0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        startPanelPractice(options.topic);
        return;
      }
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.cpPassage) {
        if (mobile.matches) close(false);
        revealLessonPassage(b.dataset.cpPassage,true);
        return;
      }
      if (b.hasAttribute('data-answer-followup')) {
        if (answerFollowup(b.dataset.answerFollowup)) {
          render('.m-followup-feedback');
          panel.querySelector('.m-followup-feedback')?.scrollIntoView({block:'nearest'});
        }
        return;
      }
      if (b.hasAttribute('data-dismiss-followup')) { dismissFollowup(); close(); return; }
      if (b.hasAttribute('data-skip-followup')) { options.followup=''; render('#cp-input'); return; }
      if (b.dataset.reviewGo) { selectReviewQuestion(b.dataset.reviewGo,b.dataset.reviewStep); return; }
      if(b.hasAttribute('data-cp-to-chat')) {
        history.go(history.state?.claireExample===attemptId ? -2 : -1);
      } else if(b.hasAttribute('data-cp-report')){
        reportExplanation(b.closest('.cp-turn'));
      } else if(b.hasAttribute('data-cp-close'))close();
      else if(b.hasAttribute('data-cp-retry')){send(current.pending,current.pendingPreset);current.pending='';}
      else if(b.dataset.cpLength){current.length=b.dataset.cpLength;saveConversation();render('[data-cp-length="'+current.length+'"]');}
      else if(b.dataset.cpPrompt)send(b.dataset.cpPrompt,true);
    });
    panel.addEventListener('input',e=>{
      if(e.target.id!=='cp-input')return;
      current.draft=e.target.value;
      e.target.form.querySelector('button').disabled=!current.draft.trim();
    });
    panel.addEventListener('submit',e=>{e.preventDefault();send(panel.querySelector('#cp-input').value);});
  }
  document.addEventListener('keydown',e=>{if(!panel || document.querySelector('.ex-dialog[open]'))return;if(e.key==='Escape'){e.preventDefault();close();return;}if(e.key==='Tab'&&panel.hasAttribute('aria-modal')){const list=Array.from(panel.querySelectorAll('button:enabled,a[href],input:enabled,select:enabled,summary')).filter(el=>el.getClientRects().length);if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list[list.length-1].focus();}else if(!e.shiftKey&&document.activeElement===list[list.length-1]){e.preventDefault();list[0].focus();}}});
  mobile.addEventListener('change',setLayout);window.addEventListener('hashchange',()=>close(false));window.addEventListener('pageshow',e=>{if(e.persisted)close(false);});
  window.ClairePanel={open,close,showPractice,backToChat,launchButton,inlineHistory,addInlineReply,reportOpening:()=>reportExplanation(null),symbol:svg,sendIcon:mark('send'),speaker,roleLabel,userMessage,selectedAnswer,grammarExample,practiceExplanation,clear(prefix){for(const k of threads.keys())if(k.startsWith(prefix))threads.delete(k);}};
})();
