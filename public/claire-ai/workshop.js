(() => {
  const script=document.currentScript;
  const base=new URL('.',script.src);
  const qp=new URLSearchParams(location.search);
  // A new document can match :focus-visible on a heading or dialog button
  // focused by the preview itself, even when the reviewer used the mouse.
  const keyboardKey='claire-workshop-keyboard';
  const previewSettingsKey='claire-preview-settings-open';
  function restoreEntryFocus() {
    let keyboard=false;
    try { keyboard=sessionStorage.getItem(keyboardKey)==='1'; } catch {}
    document.documentElement.toggleAttribute('data-preview-entry',!keyboard);
  }
  function resumeInteractiveFocus(keyboard) {
    document.documentElement.removeAttribute('data-preview-entry');
    try {
      if(keyboard) sessionStorage.setItem(keyboardKey,'1');
      else sessionStorage.removeItem(keyboardKey);
    } catch {}
  }
  restoreEntryFocus();
  window.addEventListener('pageshow',event=>{
    if (!event.persisted) return;
    restoreEntryFocus();
    const settings=document.querySelector('.ws-preview-disclosure');
    if (settings) settings.open=previewSettingsOpen(settings.open);
  });
  document.addEventListener('pointerdown',()=>resumeInteractiveFocus(false),true);
  document.addEventListener('keydown',event=>{
    if(['Tab','Enter',' ','Escape','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) resumeInteractiveFocus(true);
  },true);
  let lang=ClaireLocale.lang();
  const t=(ru,en)=>lang==='ru'?ru:en;
  const ideas=[
    {id:'practice',name:['Разобрать ошибку в тесте','Understand a missed question'],short:['Ошибка в тесте','Practice question'],place:['Практический тест · учебный режим','Practice test · Study Mode'],intro:['В вопросе №4 по грамматике выбран aren’t. Где удобнее показать, почему в этом предложении нужно isn’t?','In Grammar 1, question 4, the answer was “aren’t”. Where should Claire explain why “isn’t” fits?'],
     variants:[['exam-inline','inline.html','Разбор под ответом','Explanation below the answer','Кнопка «Спросить Клэр» открывает разбор прямо под пояснением теста.','Ask Claire opens an explanation beneath the test rationale.'],['exam-dialog','companion.html','Диалог рядом с вопросом','Conversation beside the question','Кнопка «Спросить Клэр» открывает диалог рядом с вопросом. Из диалога можно перейти к уроку и продолжить разговор.','Ask Claire opens a conversation beside the question. Follow the lesson link to continue the conversation there.']]},
    {id:'progress',name:['Разобрать ошибки после теста','Review mistakes after a test'],short:['Что повторить','Study progress'],place:['Кабинет A2 · Главная','A2 member area · Dashboard'],intro:['В тесте по химии один неверный ответ. Где удобнее разобрать вопрос о поваренной соли?','One answer was incorrect on the chemistry test. Where should the student review the question about table salt?'],
     variants:[['report','review.html?placement=statistics','Разбор в диалоге с Клэр','Review in Claire’s panel','Под приветствием виден результат теста. По кнопке «Спросить Клэр» открывается разбор вопроса о NaCl.','The test result appears below the greeting. Ask Claire opens the NaCl question in a side panel.'],['map','review.html?placement=grammar','Выбор темы в кабинете','Choose a topic on the dashboard','В разделе «Прогресс обучения» откройте «Химическую связь», чтобы обсудить ошибку с Клэр.','In Learning Progress, open Chemical Bonding to review the missed question in Claire’s chat.']]},
    {id:'lesson',name:['Задать вопрос по уроку','Ask about a lesson'],short:['Вопрос по уроку','Lesson question'],place:['Урок A2 · Согласование подлежащего и сказуемого I','A2 lesson · Subject-Verb Agreement I'],intro:['Студент смотрит урок и хочет уточнить правило. Где удобнее задать вопрос?','A student watching the lesson has a question about the rule. Where should they ask it?'],
     variants:[['lesson-inline','lesson.html','Диалог под видео','Chat below the video','Кнопка «Задать вопрос по видео» открывает диалог под плеером.','Ask about this video opens a chat below the player.'],['lesson-dialog','lesson-dialog.html','Диалог в боковой панели','Chat in a side panel','Кнопка «Задать вопрос по видео» открывает боковую панель.','Ask about this video opens a side panel.']]}
  ];
  const tr=pair=>t(pair[0],pair[1]);
  function url(file,hash='',extra={}) {
    const u=new URL(file,base);
    u.searchParams.set('lang',lang);
    for (const [key,value] of Object.entries(extra)) u.searchParams.set(key,value);
    ClaireRoutes.carryPreview(u.searchParams);
    u.hash=hash;
    return u.href;
  }
  function language() {
    return '<div class="ws-langs" role="group" aria-label="'+t('Язык макета','Preview language')+'"><button lang="ru" data-lang="ru" aria-pressed="'+(lang==='ru')+'">RU</button><button lang="en" data-lang="en" aria-pressed="'+(lang==='en')+'">EN</button></div>';
  }
  function brand() {
    return '<img class="ws-logo" src="'+new URL('assets/member/a2-logo.png',base).href+'" alt="Your Best Grade, HESI A2 MasterClass">';
  }
  const catalogOnly=[
    {id:'chemistry',name:['Что повторить после теста по химии','What to review after a chemistry test'],file:'review.html',params:{placement:'grammar'}},
    {id:'journey',name:['От ошибки в тесте к уроку','From a missed question to a lesson'],hint:['Разобрать ответ с Клэр и попробовать задание в уроке.','Review the answer with Claire, then try a lesson exercise.'],file:'companion.html',params:{sample:'open-tutor'}},
    {id:'saved',name:['Напоминание о повторении','Review reminder'],hint:['Попросить Клэр задать новый вопрос на следующем занятии.','Ask Claire for another question at your next session.'],file:'lesson.html',params:{session:'today',section:'neither',view:'claire'}},
    {id:'lesson-clean',name:['Вопрос по видео','Question about a video'],hint:['Открыть диалог с Клэр под видео.','Open a chat with Claire below the video.'],file:'lesson.html',params:{version:1,lessonCase:'clean'}},
    {id:'feedback',name:['Ошибка в ответе Клэр','Error in Claire’s answer'],hint:['Выбрать фразу и указать, что в ней нужно исправить.','Select a sentence and describe what needs fixing.'],file:'companion.html',params:{sample:'flag-explanation'}}
  ];
  const results=[
    ['none-correct','Правило и разбор трёх ошибок','The rule and all three missed answers'],
    ['one-correct','Разбор двух ошибок','Two missed answers explained'],
    ['two-correct','Разбор одной ошибки','One missed answer explained'],
    ['all-correct','Все три ответа верны','All three answers correct']
  ].map(([sample,ru,en],n)=>({id:'outcome-'+n,name:[ru,en],score:n,file:'lesson.html',hash:'check',params:{sample}}));
  const entries=new Map();
  for (const idea of ideas) {
    for (const [n,v] of idea.variants.entries()) {
      entries.set(v[0],{id:v[0],file:v[1],name:[v[2],v[3]],idea,n});
    }
  }
  for (const e of [...catalogOnly,...results]) entries.set(e.id,e);
  const arr='<span class="ws-arrow" aria-hidden="true">→</span>';
  const back='<span aria-hidden="true">←</span> ';
  function entryHref(e) { return url(e.file,e.hash,{...e.params,entry:e.id}); }
  function entryLink(e,body,cls,extra='') {
    return '<a id="open-'+e.id+'" class="'+cls+'" data-entry="'+e.id+'" href="'+entryHref(e)+'" '+extra+'>'+body+'</a>';
  }
  const {versions,places}=ClaireRoutes;
  const mockupFile=(document.body.dataset.variant==='review'?'review.html':location.pathname.split('/').pop().replace(/(?:\.html)?$/,'.html'));
  const layout=ClaireRoutes.current(mockupFile,qp);
  function versionTitle(version) {return t('Вариант ','Version ')+version.number;}
  function versionName(version) {return versionTitle(version)+' · '+tr(version.name);}
  function versionCard(version) {
    const first=ClaireRoutes.at(version,'cabinet');
    const image=new URL('assets/version-'+version.number+'-cabinet-'+lang+'.jpg',base);
    return '<a class="ws-version-card" id="version-'+version.number+'" href="'+ClaireRoutes.href(first.code)+'">'+
      '<div class="ws-version-preview"><img src="'+image.href+'" alt="" width="640" height="208"></div>'+
      '<div class="ws-version-body"><h2>'+versionName(version)+'</h2><p>'+tr(version.description)+'</p>'+
      '<span class="ws-enter">'+t('Открыть вариант','Open version')+arr+'</span></div></a>';
  }
  function exampleLinks() {
    const outcomes=results.map(e=>entryLink(e,'<span class="ws-score">'+e.score+t(' из 3',' of 3')+'</span><span>'+tr(e.name)+'</span>'+arr,'ws-row')).join('');
    const situations=catalogOnly.slice(1).map(e=>entryLink(e,'<span><strong>'+tr(e.name)+'</strong><small>'+tr(e.hint)+'</small></span>'+arr,'ws-row ws-situation')).join('');
    return '<div class="ws-columns"><section><h2>'+t('Результаты тренировки по грамматике','Grammar practice results')+'</h2><div class="ws-list">'+outcomes+'</div></section><section><h2>'+t('Другие ситуации','Other situations')+'</h2>'+situations+'</section></div>'+
      (ClaireLocale.englishOnly ? '' :
        '<footer class="ws-refs"><b>'+t('Копии экранов беты A2','A2 beta screen replicas')+'</b><a href="'+url('inline.html','',{original:1})+'">'+t('Практический тест','Practice test')+'</a>'+
        '<a href="'+url('review.html','',{original:1})+'">'+t('Кабинет A2','A2 dashboard')+'</a><a href="'+url('lesson.html','',{original:1})+'">'+t('Урок','Lesson')+'</a></footer>');
  }
  function sections() {
    const examples=qp.has('examples') || [...results,...catalogOnly.slice(1)].some(e=>'#open-'+e.id===location.hash);
    const title=examples?t('Примеры работы Клэр','Claire examples'):t('Макеты Клэр','Claire prototypes');
    document.documentElement.lang=lang;
    document.title=title+' · Your Best Grade';
    const more=examples?'<a href="'+url('index.html')+'">'+back+t('К двум вариантам','Both versions')+'</a>':
      '<a href="'+url('index.html','',{examples:1})+'">'+t('Примеры','Examples')+'</a>';
    const localTools=ClaireLocale.englishOnly ? '' :
      '<a href="'+url('handoff.html','progress')+'">'+t('Для разработки','Developer notes')+'</a>'+language();
    document.getElementById('workshop').innerHTML=
      '<header class="ws-mast"><div class="ws-identity">'+brand()+'</div><div class="ws-mast-tools">'+more+localTools+'</div></header>'+
      '<main class="ws-layout ws-catalog"><h1>'+title+'</h1>'+(examples?exampleLinks():
      '<p class="ws-intro">'+t('Откройте один из вариантов. Чтобы сравнить настройки и экраны, нажмите «Настройки макета».','Open a version, then select “Preview settings” to compare options and screens.')+'</p>'+
      '<div class="ws-versions">'+versions.map(versionCard).join('')+'</div>')+'</main>';
  }
  function currentEntry() {
    if (qp.has('original')) return null;
    if (entries.has(qp.get('entry'))) return entries.get(qp.get('entry'));
    const sample=qp.get('sample');
    if(sample) {
      const found=[...entries.values()].find(e=>e.params?.sample===sample);
      if(found) return found;
    }
    if(qp.get('review')==='saved') return entries.get('saved');
    return entries.get(document.body.dataset.design);
  }
  function numbered() {
    if (!layout || qp.has('original') || qp.has('legacy') || qp.get('sample')==='empty') return false;
    if (qp.has('version') && !qp.has('entry') && !qp.has('sample')) return true;
    const special=currentEntry();
    return !special || special.idea || ['chemistry','saved','lesson-clean'].includes(special.id) || layout.file==='review.html' && !qp.get('sample');
  }
  function catalogHref() {
    if (numbered()) return url('index.html','version-'+layout.version.number);
    const entry=currentEntry();
    return entry&&!entry.idea ? url('index.html','open-'+entry.id,{examples:1}) : url('index.html');
  }
  const copyIcon='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m10 13 4-4m-5 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m0 10a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1" transform="translate(0 -1)"/></svg>';
  function copyButton() {
    return '<button type="button" class="ws-copy" data-copy>'+copyIcon+'<span>'+t('Скопировать ссылку','Copy link')+'</span></button><span class="ws-copy-status" role="status"></span>';
  }
  function variantHref(code) {
    const destination=ClaireRoutes.byCode.get(code);
    const live=new URL(location.href);
    const extra={};
    if(ChemistryReview.sampleParam)extra.chemAttempt=ChemistryReview.sampleParam;
    const lessonCase=live.searchParams.get('lessonCase');
    if (['clean','training'].includes(lessonCase)) extra.lessonCase=lessonCase;
    if(destination.place==='cabinet') {
      if(layout.place==='cabinet') {
        extra.target=live.searchParams.get('target');
        extra.claireTab=live.searchParams.get('claireTab');
      }
      if(layout.place==='cabinet' && qp.get('session')==='next') {
        extra.session='next';
        extra.example=live.searchParams.get('example') || plannedFollowup()?.example;
      }
    } else {
      extra.card=layout.design || live.searchParams.get('card');
    }
    return ClaireRoutes.href(code,extra);
  }
  function placeCode(place) {
    return ClaireRoutes.at(layout.version,place,layout.design || qp.get('card')).code;
  }
  function dashboardChoicesAvailable() {
    return layout?.place==='cabinet' && document.body.dataset.page==='performance';
  }
  function versionSelect(available) {
    const options=versions.map(version=>'<option value="'+version.number+'"'+
      (version===layout.version?' selected':'')+'>'+versionTitle(version)+'</option>').join('');
    return '<label class="ws-choice">'+t('Вариант работы','Version')+
      '<select class="ws-version-select" data-select-version title="'+versionName(layout.version)+'"'+
      (available?'':' disabled aria-describedby="ws-cabinet-choices"')+'>'+options+'</select></label>';
  }
  function switchVersion(number) {
    const version=versions.find(item=>String(item.number)===number);
    if (!version || version===layout.version) return;
    const destination=ClaireRoutes.at(version,layout.place,layout.design || qp.get('card'));
    const next=new URL(variantHref(destination.code));
    const live=new URL(location.href);
    if (live.searchParams.get('session')==='today') next.searchParams.set('session','today');
    if (layout.place==='lesson') {
      next.searchParams.delete('view');
      for (const key of ['section','dailyPractice','answer','attempt','lessonCase']) {
        if (live.searchParams.has(key)) next.searchParams.set(key,live.searchParams.get(key));
      }
      if (next.searchParams.has('dailyPractice')) next.searchParams.set('from',version.cabinet==='progress'?'map':'report');
      else if (['inline','companion'].includes(live.searchParams.get('from'))) next.searchParams.set('from',version.number===1?'inline':'companion');
      next.hash=live.hash;
    }
    location.assign(next.href);
  }
  function cardSelect(available) {
    const selected=ClaireRoutes.at(layout.version,'cabinet',layout.design || qp.get('card')).design;
    const options=['balance','guide','sheet'].map((design,index)=>{
      const option=ClaireRoutes.at(layout.version,'cabinet',design);
      return '<option value="'+design+'"'+(design===selected?' selected':'')+'>'+(index+1)+' · '+tr(option.label)+'</option>';
    }).join('');
    return '<label class="ws-choice">'+t('Карточка ошибок','Mistake card')+'<select data-select-card'+
      (available?'':' disabled aria-describedby="ws-cabinet-choices"')+'>'+options+'</select></label>';
  }
  const styleAvailable=layout && !qp.has('original') && !qp.has('legacy') &&
    window.frameElement?.id!=='vd-frame' && window.ClairePreviewComposition;
  let composition;
  function applyStyle(columns) {
    if (composition) composition.set(columns?'tool':'current');
    else if (columns) composition=window.ClairePreviewComposition(document,'tool');
  }
  function styleSelect() {
    if (!styleAvailable) return '';
    const columns=qp.get('claireStyle')==='columns';
    return '<label class="ws-choice ws-style-picker">'+t('Оформление Клэр','Claire’s appearance')+
      '<select data-select-claire-style><option value="current">1 · '+t('Голубой блок','Light blue')+'</option>'+
      '<option value="columns"'+(columns?' selected':'')+'>2 · '+t('Две колонки','Two columns')+'</option></select></label>';
  }
  function updatePreviewLinkParams(update) {
    const address=new URL(location.href);
    update(address.searchParams);
    update(qp);
    history.replaceState(history.state,'',address);
    for (const link of document.querySelectorAll('#app a[href], .cp-panel a[href], .ws-bar a[href]')) {
      if (!link.href.startsWith(base.href) || link.getAttribute('href').startsWith('#')) continue;
      const destination=new URL(link.href);
      if (!destination.pathname.endsWith('.html') || destination.searchParams.has('original') || destination.searchParams.has('legacy')) continue;
      update(destination.searchParams);
      link.href=destination.href;
    }
  }
  function switchCard(design) {
    const option=ClaireRoutes.at(layout.version,'cabinet',design);
    const next=new URL(variantHref(option.code));
    next.searchParams.set('claireTab','review');
    next.searchParams.set('focus','mistakes');
    next.searchParams.delete('target');
    location.assign(next.href);
  }
  function placeNav() {
    const label=t('Экран','Screen');
    const activePlace=location.hash==='#tests' ? '' : layout.place;
    return '<div class="ws-locations" role="group" aria-label="'+label+'"><span class="ws-locations-label">'+label+'</span><div class="ws-switch">'+places.map(p=>
      '<a data-place-link="'+p.id+'" href="'+variantHref(placeCode(p.id))+'" '+(activePlace===p.id?'aria-current="page"':'')+'>'+tr(p.label)+'</a>'
    ).join('')+'</div></div>';
  }
  function chemistrySampleSelect() {
    if(layout.place!=='cabinet' || !document.querySelector('[data-member-page="performance"] .dc-card')) return '';
    const multiple=Boolean(ChemistryReview.sampleParam);
    return '<label class="ws-card-picker ws-sample-picker">'+t('Тест по химии','Chemistry test')+
      ' <select data-select-chemistry-sample><option value="single"'+(multiple?'':' selected')+'>'+t('Одна ошибка','One mistake')+'</option>'+
      '<option value="multiple"'+(multiple?' selected':'')+'>'+t('Четыре ошибки','Four mistakes')+'</option></select></label>';
  }
  function reminderSelect(available) {
    const selected = ClaireRoutes.reminder(qp);
    const options = ClaireRoutes.reminders.map((option,index) => '<option value="'+option.id+'"'+
      (option.id===selected?' selected':'')+'>'+(index+1)+' · '+tr(option.label)+'</option>').join('');
    return '<label class="ws-choice">'+t('Напоминание','Reminder')+'<select data-select-reminder'+
      (available?'':' disabled aria-describedby="ws-cabinet-choices"')+'>'+options+'</select></label>';
  }
  function sessionHref(session,extra={}) {
    const example=session==='next' ? previewFollowupExample() : '';
    const claireTab=new URLSearchParams(location.search).get('claireTab');
    return memberUrl('cabinet',{session,example,lessonCase:qp.get('lessonCase'),claireTab,...extra});
  }
  function sessionNav() {
    if (layout.place!=='cabinet' || location.hash==='#tests') return '';
    const next=qp.get('session')==='next';
    return '<div class="ws-session"><div class="ws-switch" role="group" aria-label="'+t('Занятие в макете','Preview study session')+'">'+
      '<a data-session="today" href="'+sessionHref('today')+'"'+(!next?' aria-current="step"':'')+'>'+t('Сегодня','Today')+'</a>'+
      '<a data-session="next" href="'+sessionHref('next')+'"'+(next?' aria-current="step"':'')+'>'+t('Следующее занятие','Next session')+'</a></div>'+
      (next ? '<button class="ws-reset-reminder" type="button" data-reset-reminder hidden>'+t('Повторить напоминание','Reset reminder')+'</button>' : '')+'</div>';
  }
  function revealReminder() {
    const targets={notifications:'[data-reminder-bell]',claire:'.rp-claire-due',card:'.rp-card-reminder:not([hidden])'};
    const followup=dashboardFollowup();
    if (followup && !followup.answer) refreshFollowup();
    else resetPreviewFollowup();
    requestAnimationFrame(()=>{
      document.querySelector(targets[dashboardReminderLayout()])?.scrollIntoView({block:'center'});
    });
  }
  function changeReminder(reminder) {
    if (qp.get('session')!=='next') {
      location.assign(sessionHref('next',{reminder,focus:'reminder'}));
      return;
    }
    if (document.querySelector('.cp-panel')) ClairePanel.close(false);
    updatePreviewLinkParams(params=>params.set('reminder',reminder));
    revealReminder();
  }
  function lessonCaseNav() {
    if (layout?.place!=='lesson' || qp.has('original') || qp.has('legacy')) return '';
    const selected=state.page==='check' || lessonPracticeKind() ? 'training' : 'clean';
    const options=[['training',t('С тренировкой','With practice'),'#lesson-practice-start'],
      ['clean',t('Без тренировки','Without practice'),'#m-lesson-tool']];
    return '<div class="ws-switch ws-lesson-cases" role="group" aria-label="'+t('Сценарий урока','Lesson preview scenario')+'">'+
      options.map(([id,label,hash])=>'<a data-lesson-case="'+id+'" href="'+
        memberUrl('lesson',{lessonCase:id})+hash+'"'+(selected===id?' aria-current="true"':'')+'>'+label+'</a>').join('')+'</div>';
  }
  function previewSettingsOpen(fallback=false) {
    try { return sessionStorage.getItem(previewSettingsKey)==='1'; } catch { return fallback; }
  }
  function syncBarHeight(bar) {
    const height=bar.getBoundingClientRect().height;
    document.body.style.setProperty('--ws-bar-height',height+'px');
    if(document.querySelector('.cp-panel'))document.body.style.setProperty('--cp-top',height+'px');
  }
  const barSize=new ResizeObserver(entries=>syncBarHeight(entries[0].target));
  function bar() {
    if(!document.body.dataset.design) return;
    const e=currentEntry();
    const numberedView=numbered();
    const title=numberedView ? versionName(layout.version)+' · '+tr(layout.screen.title) :
      qp.has('original')||qp.has('legacy')?t('Копия экрана беты A2','A2 beta screen replica'): e?tr(e.name):t('Учебный сценарий','Study scenario');
    document.title=title+' · Your Best Grade';
    const b=document.querySelector('.ws-bar')||document.createElement('nav');
    b.className='ws-bar'+(numberedView?' ws-preview':'');b.lang=lang;b.setAttribute('aria-label',t('Навигация по макетам','Design navigation'));
    const home='<a class="ws-back" href="'+catalogHref()+'">'+back+t('К вариантам','Back to versions')+'</a>';
    if(numberedView) {
      const dashboardOptions=dashboardChoicesAvailable();
      const versionAvailable=document.body.dataset.page!=='tests';
      const choiceNote=dashboardOptions ? '' : '<p class="ws-choice-note" id="ws-cabinet-choices">'+(versionAvailable ?
        t('Карточка ошибок и напоминание настраиваются в кабинете.','Set the mistake card and reminder on the dashboard.') :
        t('Перейдите в кабинет, чтобы выбрать вариант работы, карточку ошибок или напоминание.',
          'Open the dashboard to change the version, mistake card, or reminder.'))+'</p>';
      const wasOpen=b.querySelector('.ws-preview-disclosure')?.open ?? previewSettingsOpen();
      const examples=layout.place==='lesson' ? lessonCaseNav() : chemistrySampleSelect()+sessionNav();
      const scenarios=examples ? '<div class="ws-examples">'+examples+'</div>' : '';
      b.innerHTML='<details class="ws-preview-disclosure"'+(wasOpen?' open':'')+'><summary class="ws-preview-toggle">'+
        t('Настройки макета','Preview settings')+'</summary><div class="ws-preview-panel">'+
        '<section class="ws-choices" aria-labelledby="ws-choices-title"><h2 id="ws-choices-title">'+t('Выбор команды','Team choices')+
        '</h2><div class="ws-choice-fields">'+versionSelect(versionAvailable)+cardSelect(dashboardOptions)+styleSelect()+
        reminderSelect(dashboardOptions)+'</div>'+choiceNote+'</section>'+
        '<div class="ws-view"><div class="ws-view-head"><b>'+t('Просмотр','Preview')+'</b>'+home+'<div class="ws-share">'+copyButton()+
        '</div></div><div class="ws-view-controls">'+placeNav()+scenarios+'</div></div></div></details>';
    } else b.innerHTML=home+'<span class="ws-current">'+title+'</span>'+styleSelect()+lessonCaseNav();
    if(!b.isConnected)document.body.prepend(b);
    syncBarHeight(b);
    barSize.observe(b);
    updateReminderReset();
  }
  document.addEventListener('claire-review-change',()=>{
    document.querySelectorAll('[data-place-link]').forEach(a=>a.href=variantHref(placeCode(a.dataset.placeLink)));
    if (layout?.place==='cabinet') refreshSessionLinks();
  });
  function refreshSessionLinks() {
    if (!layout) return;
    document.querySelectorAll('.ws-session').forEach(nav=>nav.outerHTML=sessionNav());
    updateReminderReset();
  }
  function updateReminderReset() {
    const reset=document.querySelector('[data-reset-reminder]');
    if (reset) {
      const followup=dashboardFollowup();
      reset.hidden=Boolean(followup && !followup.answer);
    }
  }
  document.addEventListener('claire-dashboard-reminder',updateReminderReset);
  document.addEventListener('claire-followup-change',refreshSessionLinks);
  window.addEventListener('storage',event=>{if(typeof followupKey!=='undefined' && event.key===followupKey) refreshSessionLinks();});
  document.addEventListener('change',event=>{
    if (event.target.disabled) return;
    if(event.target.matches('[data-select-version]')) switchVersion(event.target.value);
    if(event.target.matches('[data-select-card]')) switchCard(event.target.value);
    if(event.target.matches('[data-select-claire-style]')) {
      const columns=event.target.value==='columns';
      updatePreviewLinkParams(params=>columns ? params.set('claireStyle','columns') : params.delete('claireStyle'));
      applyStyle(columns);
    }
    if(event.target.matches('[data-select-reminder]')) changeReminder(event.target.value);
    if(event.target.matches('[data-select-chemistry-sample]')) {
      const u=new URL(variantHref(layout.code));
      u.searchParams.delete('target');
      if (event.target.value==='multiple') u.searchParams.set('chemAttempt','four-mistakes');
      else u.searchParams.delete('chemAttempt');
      location.assign(u.href);
    }
  });
  document.addEventListener('click',async event=>{
    const settingsToggle=event.target.closest('.ws-preview-toggle');
    if (settingsToggle) {
      // The summary flips the details state after its click handler runs.
      try { sessionStorage.setItem(previewSettingsKey,settingsToggle.parentElement.open?'0':'1'); } catch {}
      return;
    }
    const current=event.target.closest('.ws-bar a[aria-current]');
    if (current && (current.hasAttribute('data-place-link') || current.dataset.session===qp.get('session') ||
        current.dataset.lessonCase===qp.get('lessonCase'))) {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) event.preventDefault();
      return;
    }
    if (event.target.closest('[data-reset-reminder]')) {
      if (document.querySelector('.rp-reminder-chat')) ClairePanel.close(false);
      resetPreviewFollowup();
      document.querySelector('[data-select-reminder]')?.focus();
      return;
    }
    const button=event.target.closest('[data-copy]');
    if(!button)return;
    const share=new URL(location.href);
    if(numbered()) {
      share.searchParams.delete('v');
      share.searchParams.set('version',layout.version.number);
      share.searchParams.set('card',ClaireRoutes.at(layout.version,'cabinet',layout.design || qp.get('card')).design);
      share.searchParams.set('reminder',ClaireRoutes.reminder());
      if(qp.get('session')==='next' && !share.searchParams.has('example') && plannedFollowup()) share.searchParams.set('example',plannedFollowup().example);
    }
    try {
      await navigator.clipboard.writeText(share.href);
      const label=button.querySelector('span');
      button.classList.add('ws-copied');
      label.textContent=t('Скопировано','Copied');
      button.nextElementSibling.textContent=t('Ссылка скопирована','Link copied');
      setTimeout(()=>{button.classList.remove('ws-copied');label.textContent=t('Скопировать ссылку','Copy link');button.nextElementSibling.textContent='';},1800);
    } catch {
      window.prompt(t('Скопируйте ссылку на этот макет','Copy this design link'),share.href);
    }
  });
  function draw(){
    if(document.getElementById('workshop')) sections();
    else if(document.getElementById('handoff')&&window.renderClaireHandoff)window.renderClaireHandoff({ideas,tr,t,url,lang,brand,language});
    else bar();
  }
  function jumpToEntry() {
    if(!document.getElementById('workshop')) return;
    const id=location.hash.slice(1);
    const old=ClaireRoutes.byCode.get(id.replace(/^view-/,''))?.version.number;
    const legacy={'open-report':1,'open-map':2,'open-chemistry':2,'open-exam-inline':1,'open-exam-dialog':2,'open-lesson-inline':1,'open-lesson-dialog':2,progress:1,'idea-progress':1,lesson:1};
    const number=old || legacy[id];
    const dest=document.getElementById(number?'version-'+number:id);
    if(dest) {
      const parent=dest.closest('details');
      if(parent)parent.open=true;
      if(dest.matches('a'))dest.focus({preventScroll:true});
      dest.scrollIntoView({block:'nearest'});
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-lang]');if(!b)return;
    ClaireLocale.select(b.dataset.lang);
    lang=ClaireLocale.lang();
    draw();document.querySelector('[data-lang="'+lang+'"]')?.focus();
  });
  window.addEventListener('hashchange',()=>{
    if(document.getElementById('workshop')) jumpToEntry();else draw();
  });
  draw();jumpToEntry();
  if (styleAvailable) applyStyle(qp.get('claireStyle')==='columns');
  const focus=qp.get('focus');
  const showReminder=focus==='reminder' && qp.get('session')==='next';
  if (numbered() && layout.place==='cabinet' && (focus==='mistakes' || showReminder)) {
    const address=new URL(location.href);
    address.searchParams.delete('focus');
    qp.delete('focus');
    history.replaceState(history.state,'',address);
    if (showReminder) revealReminder();
    else requestAnimationFrame(()=>document.querySelector('.dc-tabbed')?.scrollIntoView({block:'start'}));
  }
  if(numbered() && qp.get('view')==='claire' && !location.hash && layout.place!=='cabinet') {
    requestAnimationFrame(()=>{
      const trigger=document.querySelector(layout.place==='question'?'[data-do="explain"]':'[data-claire-entry="lesson"]');
      const shown=document.querySelector('#inline-answer');
      (trigger || shown)?.scrollIntoView({block:'center'});
      if(!document.querySelector('.cp-panel'))trigger?.click();
    });
  }
})();
