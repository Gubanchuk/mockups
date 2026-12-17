'use strict';

// Local A2 student surfaces. The course catalogue and the original icon artwork ship with the preview.
var memberSiteView = (() => {
  const mt = (english, russian) => ClaireLocale.t(english, russian);
  const translations = window.A2_COURSE_RU;
  const memberLabel = english => mt(english, translations?.labels[english] ?? english);
  const sectionTitle = section => mt(section.name, translations?.sections[section.id][0]);
  const assetBase = 'assets/member/';
  const betaRoot = 'https://www.beta.yourbestgrade.com/a2/';
  const welcomeKey = 'ybg.claire.a2.welcome';
  const nextLearningPost = 'grammar-8-9';
  const testsPassed = ['—','1 / 2','2 / 2','2 / 2','1 / 2','2 / 2','1 / 2','2 / 2','—'];
  const member = {collapsed:false, welcome:false, menu:false, comment:'', comments:[]};
  try { member.welcome = localStorage.getItem(welcomeKey)==='true'; } catch {}
  const lessonBase = 'https://www.beta.yourbestgrade.com/a2/posts/';
  const invitationKey = 'ybg.claire.grammar-8-1.invitation-collapsed';
  let invitationCollapsed = false;
  try { invitationCollapsed = sessionStorage.getItem(invitationKey) === 'true'; } catch {}
  let inlineQuestion = null;
  let inlineOpen = false;
  let inlinePractice = '';
  let inlineEntry = 'open-inline';
  let showSampleError = new URLSearchParams(location.search).get('sample') === 'error';
  const grammarParts = [
    ['Grammatical Structures',0,8], ['Pronouns and Prepositions',8,14], ['Verbs',14,25], ['Punctuation',25,28]
  ];
  // Finish-the-sentence activity from Grammar, Video 1 in the A2 course source.
  const lessonQuestions = [
    ['If two singular nouns in a compound subject are connected by the word “and,” the verb form should be', 'plural', 'Rick and Tanya are baking a cake.'],
    ['If two singular nouns in a compound subject are connected by the combination of “neither, nor,” the verb from should be', 'singular', 'Neither Rick nor Tanya is particularly fond of baking.'],
    ['If one of the nouns in a compound subject is singular and one is plural, the verb form is determined by', 'the noun that is closest to the verb', 'Neither Tanya nor her sisters were at the party. Either the sweets or the cake is served for dessert.'],
    ['A collective noun is considered to be singular and requires a singular verb form if', 'the group acts as a single entity', 'Today our nursing class takes its first exam.'],
    ['A collective noun is considered to be plural and requires a plural verb form if', 'the members of the group act as separate individuals', 'After the exam, the class have lunch, start heading home, or look up the answers to the exam questions.']
  ];
  const progressKey = 'ybg.mock.grammar-8-1.native.v1';
  let lessonProgress = {manual:false, watched:true, answered:lessonQuestions.map((_,i)=>i), examples:[]};
  try {
    const saved = JSON.parse(sessionStorage.getItem(progressKey));
    if (saved && typeof saved.manual === 'boolean' && typeof saved.watched === 'boolean' &&
        Array.isArray(saved.answered) && Array.isArray(saved.examples)) lessonProgress = saved;
  } catch {}
  function saveNativeProgress() {
    try { sessionStorage.setItem(progressKey,JSON.stringify(lessonProgress)); } catch {}
  }
  function nativeLessonCompleted() {
    return lessonProgress.manual || (lessonProgress.watched && lessonProgress.answered.length===lessonQuestions.length);
  }
  function betaLessonLink(slug, text, cls, title) {
    return '<a class="'+cls+'" href="'+lessonBase+slug+'" target="_blank" rel="noopener noreferrer" title="'+esc(title)+'">'+text+`<span class="sr">${memberLabel(' (opens the A2 beta course in a new tab)')}</span></a>`;
  }
  function img(file,cls='') {
    return '<img class="'+cls+'" src="'+assetBase+file+'" alt="" aria-hidden="true">';
  }
  function smallIcon(name) {
    const paths = {
      collapse:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 3v18"/>',
      right:'<path d="m9 6 6 6-6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
      exit:'<path d="M10 4H4v16h6m-1-8h11m-4-4 4 4-4 4"/>',
      play:'<path d="m9 6 9 6-9 6Z"/>'
    };
    return '<svg class="m-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
  }
  function action(name,label,cls='',extra='') {
    return '<button type="button" class="'+cls+'" data-member="'+name+'" '+extra+'>'+label+'</button>';
  }
  function betaLink(path,label,cls='',title=memberLabel('Open on the A2 beta in a new tab')) {
    return '<a class="'+cls+'" href="'+betaRoot+path+'" target="_blank" rel="noopener noreferrer" title="'+title+'">'+label+'</a>';
  }
  function courseHref(place) {
    if (state.baseline) return place==='lesson' ? '#lesson' : '#performance';
    return esc(memberUrl(place));
  }
  function testsLink(label,cls) {
    if (state.baseline) return betaLink('practice_tests',label,cls);
    return '<a href="'+courseHref('cabinet')+'#tests" class="'+cls+'">'+label+'</a>';
  }
  function practiceTests() {
    return '<section class="m-card"><h1>'+memberLabel('Practice tests')+'</h1><h2>'+mt('A2 Grammar Practice Test 1','Практический тест по грамматике A2 №1')+
      '</h2><p>'+mt('Study Mode · Question 4 of 55','Режим обучения · Вопрос 4 из 55')+'</p><a class="m-primary" href="'+
      esc(memberUrl('question',{fresh:1}))+'">'+mt('Answer the question','Ответить на вопрос')+'</a><p>'+
      betaLink('practice_tests',mt('All A2 practice tests on beta ↗','Все практические тесты A2 на бете ↗'),'m-dash-link')+'</p></section>';
  }
  function postSlug(section,index) {
    return section.name.toLowerCase().replaceAll(' ','-')+'-'+(window.A2_COURSE.sections.indexOf(section)+1)+'-'+(index+1);
  }
  function completedLesson(slug) {
    return slug==='grammar-8-1'?nativeLessonCompleted():slug!==nextLearningPost;
  }
  function completedIn(section,start=0,end=section.lessons.length) {
    return section.lessons.slice(start,end).filter((_,i)=>completedLesson(postSlug(section,start+i))).length;
  }
  function completedCount() {
    return window.A2_COURSE.sections.reduce((sum,section)=>sum+completedIn(section),0);
  }
  function continueLearning() {
    if (!completedLesson('grammar-8-1')) return `<a href="${courseHref('lesson')}" class="m-continue">${memberLabel('Continue learning')}</a>`;
    return betaLink('posts/'+nextLearningPost,memberLabel('Continue learning'),'m-continue');
  }
  function menuLesson(section,index,current) {
    const title=mt(section.lessons[index], translations?.sections[section.id][1][index]), slug=postSlug(section,index);
    const mark=completedLesson(slug)?'<i>'+icon('check')+'</i>':`<i class="m-incomplete" aria-label="${memberLabel('Incomplete')}"></i>`;
    if (slug==='grammar-8-1') return '<a class="m-lesson-leaf'+(current?' current':'')+'" href="'+courseHref('lesson')+'" '+(current?'aria-current="page"':'')+'>'+mark+esc(title)+'</a>';
    return betaLink('posts/'+slug,mark+esc(title),'m-lesson-leaf');
  }
  function accountLinks() {
    return betaLink('my-account',img('avatar.png')+`<span>${memberLabel('My Profile')}</span>`,'m-profile')+
      betaLink('login',smallIcon('exit')+`<span class="sr">${memberLabel('A2 sign-in')}</span>`,'m-exit',memberLabel('Open A2 sign-in in a new tab'));
  }
  function sidebar(page) {
    const inLesson = page === 'lesson';
    const sections = window.A2_COURSE.sections.map(section => {
      const isGrammar = section.id === 'grammar';
      const rows = isGrammar ? grammarParts.map(([name,start,end],idx) =>
        '<details class="m-part" '+(inLesson && idx===0?'open':'')+'><summary>'+img('folder-part.svg')+'<span>'+memberLabel(name)+'</span><b class="'+(completedIn(section,start,end)<end-start?'m-partial-count':'')+'">'+completedIn(section,start,end)+'/'+(end-start)+'</b>'+smallIcon('right')+'</summary>'+
        '<div>'+section.lessons.slice(start,end).map((_,i)=>menuLesson(section,start+i,inLesson && start+i===0)).join('')+'</div></details>'
      ).join('') : section.lessons.map((_,i)=>menuLesson(section,i,false)).join('');
      return '<details class="m-subject" data-subject="'+section.id+'" '+(isGrammar&&inLesson?'open':'')+'><summary>'+img(section.icon)+'<span>'+esc(sectionTitle(section))+'</span><b class="'+(completedIn(section)<section.lessons.length?'m-partial-count':'')+'">('+completedIn(section)+'/'+section.lessons.length+')</b>'+smallIcon('right')+'</summary>'+rows+'</details>';
    }).join('');
    return `<aside class="m-sidebar" aria-label="${memberLabel('A2 course navigation')}"><div class="m-side-heading"><div class="m-menu-account">`+accountLinks()+'</div>'+
      action('collapse', smallIcon('collapse'),'m-toggle-desktop',`aria-label="${memberLabel('Toggle course sidebar')}" aria-expanded="`+!member.collapsed+'"')+
      action('mobile-menu',img('ic-close.svg'),'m-toggle-mobile',`aria-label="${memberLabel('Close course menu')}"`)+'</div><nav>'+
      '<a class="m-nav-row '+(page==='performance'?'current':'')+`" href="${courseHref('cabinet')}" title="${memberLabel('Dashboard')}" `+(page==='performance'?'aria-current="page"':'')+'>'+img('ic-dashboard.svg')+`<span>${memberLabel('Dashboard')}</span></a>`+
      '<details class="m-lessons '+(inLesson?'m-selected':'')+`" open><summary class="m-nav-row" title="${memberLabel('Lessons')}">`+img('ic-book.svg')+`<span>${memberLabel('Lessons')}</span><b class="m-partial-count">(`+completedCount()+`${memberLabel('/105 completed)')}</b>`+smallIcon('down')+'</summary><div class="m-subjects">'+sections+'</div></details>'+
      testsLink(img('ic-practice.svg')+`<span>${memberLabel('Practice tests')}</span>`,'m-nav-row')+
      betaLink('forums',img('ic-forum.svg')+`<span>${memberLabel('Forums')}</span>`,'m-nav-row',memberLabel('Forums on beta (new tab)'))+'</nav></aside>';
  }
  function header() {
    return '<header class="m-header"><a href="'+courseHref('cabinet')+'" class="m-brand"><img src="'+assetBase+`a2-logo.png" alt="${memberLabel('Your Best Grade | HESI A2 MasterClass')}"></a>`+
      '<div class="m-account">'+(!state.baseline?ClairePanel.launchButton('data-claire-entry="global" data-do="chat" data-value="general"',memberLabel('Open Claire AI')):'')+
      accountLinks()+
      action('mobile-menu',img('ic-hamburger.svg'),'m-mobile-menu',`aria-label="${memberLabel('Open course menu')}" aria-expanded="`+member.menu+'"')+'</div></header>';
  }
  function welcome() {
    return `<section class="m-card m-welcome page-title"><div><h1>${memberLabel('Hey there, Alex!')} <span role="img" aria-label="${memberLabel('Waving hand')}">👋</span></h1>`+
      action('welcome',img(member.welcome?'ic-close.svg':'eye.svg'),'m-eye','aria-label="'+(member.welcome?memberLabel('Hide welcome content'):memberLabel('Show welcome content'))+'" aria-expanded="'+member.welcome+'"')+'</div>'+
      (member.welcome?`<p>${memberLabel('Here’s the game plan — simple and stress-free:')}</p><ul><li>${memberLabel('👉 Start with the ')}`+betaLink('posts/introduction-1-1',memberLabel('intro section'))+`${memberLabel(' – it’ll show you how everything works around here')}</li><li>${memberLabel('🧠 Take a quick ')}`+betaLink('posts/introduction-1-4',memberLabel('Diagnostic Test'))+`${memberLabel(' – to see where you’re strong and where you can grow')}</li><li>${memberLabel('📅 Learn a little each day – go lesson by lesson, take the short quizzes, and just keep moving (no pressure, no burnout — just steady progress)')}</li><li>${memberLabel('🏁 Finish with the ')}`+testsLink(memberLabel('practice tests'),'m-dash-link')+`${memberLabel(' – score over 90%, and you’re more than ready for the real exam!')}</li></ul>`:'')+continueLearning()+'</section>';
  }
  function tabbedDashboard() {
    return document.body.hasAttribute('data-dashboard-tabs') && !query.has('legacy');
  }
  function grammarPracticeResult(embedded = false, status) {
    if (state.baseline) return '';
    const {pending,inProgress,result} = status || grammarPracticeStatus();
    let href, label, copy;
    if (pending) {
      href = progressResource('lesson.html',{attempt:pending.id,startPractice:1},'#lesson-practice-start');
      label = inProgress ? mt('Continue practice','Продолжить тренировку') : mt('Start practice','Начать тренировку');
      copy = '<p>'+esc(practiceSet.topic)+'</p><p class="m-latest-check">'+mt(
        'Three sentences on the rule from question 4 of Grammar Test 1.',
        'Три задания на то же правило, что и в вопросе №4 теста по грамматике.')+'</p>';
    } else if (result) {
      const params = result.sample ? {sample:result.sample} : {review:'result',attempt:result.attempt};
      href = progressResource('lesson.html',params,'#check');
      label = mt('Review my answers','Посмотреть ответы');
      copy = '<p>'+esc(practiceSet.topic)+'</p><p class="m-latest-check"><strong>'+
        mt(result.score+' of 3 correct',result.score+' из 3 верно')+'</strong></p>';
    } else {
      href = memberUrl('question',{fresh:1});
      label = mt('Open the grammar test','Открыть тест по грамматике');
      copy = '<p>'+mt('If you miss a question in the grammar test, Claire can give you practice on that topic.',
        'Если ошибётесь в тесте по грамматике, Клэр предложит задания по этому правилу.')+'</p>';
    }
    return '<section class="'+(embedded?'dc-practice-content ':'dc-surface ')+'m-grammar-practice-result" aria-labelledby="m-grammar-result-title">'+
      (embedded?'':ClaireCards.identity())+'<div class="'+(embedded?'dc-practice-main':'dc-main')+'"><div class="dc-source"><h2 id="m-grammar-result-title">'+mt('Practice with Claire','Тренировка с Клэр')+'</h2>'+copy+
      '</div></div><div class="dc-actions"><a class="claire-launch" href="'+esc(href)+'">'+label+'</a></div></section>';
  }
  function emptyDashboardReview(inReport, embedded = false) {
    return '<section class="'+(inReport && !embedded?'m-card ':'')+'m-review-empty">'+
      (embedded?'':'<div class="m-review-source">'+icon('sparkle')+memberLabel('Claire AI')+'</div>')+
      '<h2>'+mt('No test answers to review yet','Пока нет ответов для разбора')+'</h2><p>'+mt('You can see your scores in Your Statistics. Claire needs the question and your answer to explain a mistake.','Баллы за тесты видны в статистике. Для разбора Клэр нужны сам вопрос и ваш ответ.')+'</p>'+
      '<a class="m-primary" href="'+progressResource('inline.html',{fresh:1},'#practice')+'">'+memberLabel('Start a practice question')+'</a></section>';
  }
  function dashboardRecommendation() {
    if (state.baseline) return '';
    const inReport = dashboardSide === 'report';
    if (tabbedDashboard()) {
      const status = grammarPracticeStatus();
      const advice = window.ClaireDailyReview?.card() || '';
      const requested = query.get('claireTab');
      const comingBack = query.get('reopen') === '1' && status.result;
      const ready = query.get('session') !== 'next' && (status.pending || advice);
      let active = ready || comingBack ? 'practice' : 'review';
      if (['review','practice'].includes(requested)) active = requested;
      if (query.get('focus') === 'daily') active = 'practice';
      if (query.get('target')) active = 'review';
      return ClaireCards.tabbed(cabinet.design,cabinet.screen.id,{
        active, advice, practice:grammarPracticeResult(true,status),
        empty:dashboardEmpty ? emptyDashboardReview(inReport,true) : '',
      });
    }
    if (dashboardEmpty) return emptyDashboardReview(inReport);
    if (dashboardDesign && window.ClaireCards && !query.has('legacy')) {
      return ClaireCards.card(dashboardDesign.design, dashboardDesign.screen.id);
    }
    const header = '<div class="m-review-source">'+icon('sparkle')+mt('Claire','Клэр')+'</div>'+
      '<h2 id="m-test-review-title">'+esc(ChemistryReview.title())+'</h2>'+
      '<p class="m-review-reason" data-test-review-summary>'+esc(ChemistryReview.summary())+'</p>';
    return '<section class="m-test-review '+(inReport?'m-card m-review-feature':'m-grammar-review')+'" aria-labelledby="m-test-review-title"><div>'+header+
      '</div><div class="m-review-cta">'+ClairePanel.launchButton('data-claire-entry="progress" data-do="chat" data-value="performance"',mt('Review mistakes in chat','Разобрать ошибки в чате'))+'</div></section>';
  }
  function progressBar(label,value,percent,cls='') {
    return '<div class="m-progress-bar '+cls+'"><i style="width:'+percent+'%"></i><span>'+label+'</span><b>'+value+'</b></div>';
  }
  function learningProgress() {
    const rows = window.A2_COURSE.sections.map((sec,idx) => {
      const complete=completedIn(sec), percent=Math.round(complete/sec.lessons.length*100);
      const label = esc(sectionTitle(sec))+' ('+complete+'/'+sec.lessons.length+')';
      const row = '<div class="m-learning-row">'+progressBar(label,percent+'%',percent)+'<span class="m-tests-val '+(testsPassed[idx]==='2 / 2'?'passed':'')+'">'+testsPassed[idx]+'</span></div>';
      return row;
    }).join('');
    return `<section class="m-card m-learning"><h2>${memberLabel('Learning Progress')}</h2><p class="m-description">${memberLabel('Track your progress by subject')}</p>`+
      (dashboardSide==='map' ? dashboardRecommendation() : '')+
      `<div class="m-learning-row m-col-head"><h3>${memberLabel('Lessons Completed')}</h3><h3>${memberLabel('Tests Passed')}</h3></div>`+rows+
      '<div class="m-learning-row m-summary"><span><i>'+icon('check')+`</i>${memberLabel('You’ve completed ')}`+completedCount()+mt(' of 105 lessons.',' из 105 уроков.')+`</span><b>${memberLabel('Total 11 / 14')}</b></div>`+
      '<div class="m-learning-links">'+continueLearning()+testsLink(memberLabel('Go to practice tests'),'m-dash-link')+'</div></section>';
  }
  function statistics() {
    return `<section class="m-card m-statistics"> <h2>${memberLabel('Your Statistics')}</h2><p class="m-description">${mt('Your answers and average score','Ваши ответы и средний балл')}</p>`+
      `<div class="m-stat"><h3>${memberLabel('Progression')}</h3>`+progressBar(memberLabel('520/660 questions completed'),'78%',78)+'</div>'+
      `<div class="m-stat"><h3>${memberLabel('Performance')}</h3>`+progressBar('75%','',75,'m-centered')+`<div class="m-stats-key"><span>${memberLabel('390 total correct')}</span><span>${memberLabel('130 total incorrect')}</span></div></div>`+
      `<div class="m-stat m-compare"><h3>${memberLabel('Comparative Performance')}</h3>`+progressBar(memberLabel('83.9% my average'),'',83.9,'m-centered')+`<div class="m-marker"><span>${memberLabel('40% students’<br> average')}</span></div></div></section>`;
  }
  // First page of beta QA threads, with account names replaced by role labels.
  const dashboardThreads = [
    [[77,'QA YBG-1758 mobile: checking Post loading state at 390 px. 31 Oct 2026.']],
    [[76,'QA YBG-1758 desktop: checking comment submission and reply controls. 31 Oct 2026.'],
     [78,'QA YBG-1758 instructor reply: confirming dashboard thread display. 31 Oct 2026.'],
     [79,'QA YBG-1758 frontend instructor reply: checking Reply submission. 31 Oct 2026.']],
    [[75,'QA YBG-1758: checking lesson comments, 31 Oct 2026.']],
    [[74,'dsdsad']],
    [[70,'SA'],[71,'sad asd'],[72,'Test'],[73,'sadsd']]
  ];
  function dashboardComments() {
    const samples = [[
      [null, mt('Which subject do I use with neither … nor?', 'С каким подлежащим согласуется глагол в обороте neither … nor?')],
      [null, mt('Use the subject closest to the verb. There’s an example in lesson 8‑1.', 'С ближайшим к глаголу. Пример есть в уроке 8‑1.')],
    ]];
    const showBetaThreads=state.baseline && !ClaireLocale.englishOnly;
    const threads=(showBetaThreads ? dashboardThreads : samples).map(thread=>'<div class="m-recent-thread">'+thread.map(([id,body],depth)=>{
      const admin=id ? id<75||id>77 : depth>0;
      const reply=id ? betaLink('posts/biology-2-'+(id<75?'3':'4')+'?page=1#'+id,memberLabel('Reply')) : '';
      const date=memberLabel(id && id<75 ? '27 Oct 2026' : '31 Oct 2026');
      return '<article class="m-recent-comment'+(depth?' m-recent-reply':'')+'">'+img('avatar.png')+'<div><div class="m-recent-meta"><strong>'+(admin?memberLabel('Course admin'):memberLabel('Student'))+'</strong><time>'+date+'</time></div>'+
        '<div class="m-recent-body"><p>'+esc(memberLabel(body))+'</p>'+reply+'</div></div></article>';
    }).join('')+'</div>').join('');
    const description=showBetaThreads ? memberLabel('Students\' comments and the replies to them') :
      mt('Example of a lesson discussion','Пример обсуждения урока');
    return `<section class="m-card m-comments"><h2>${memberLabel('Recent Comments')}</h2><p class="m-description">${description}</p>`+
      threads+betaLink('members#:~:text=Recent%20Comments',memberLabel('View all comments on beta ↗'),'m-dash-link')+'</section>';
  }
  function comments(lesson=false) {
    if (!lesson) return dashboardComments();
    const posted = member.comments.map(msg=>'<article class="m-posted">'+img('avatar.png')+`<div><b>${memberLabel('Alex')}</b><p>`+esc(msg)+'</p></div></article>').join('');
    return `<section class="m-card m-comments"><h2>${memberLabel('Comments')}</h2>`+
      `<form class="m-comment-form"><label class="sr" for="m-comment">${memberLabel('Write a lesson comment')}</label><textarea id="m-comment" name="comment" rows="3" maxlength="1000" placeholder="${memberLabel('Write your text here.')}">`+esc(member.comment)+'</textarea><button class="m-primary" type="submit" '+(!member.comment.trim()?'disabled':'')+`>${memberLabel('Post')}</button></form>`+
      '<div class="m-posts" aria-live="polite">'+posted+'</div></section>';
  }
  function dashboard() {
    return welcome()+(dashboardSide==='report' ? dashboardRecommendation() : '')+
      '<div class="m-dash-grid">'+learningProgress()+statistics()+'</div>'+
      (tabbedDashboard()?'':grammarPracticeResult())+comments();
  }
  function lessonMedia(tool) {
    const poster = betaLessonLink('grammar-8-1',
      `<img src="assets/member/grammar-8-1-poster.jpg" width="1096" height="465" alt="${memberLabel('Subject-Verb Agreement I video')}">`+
      `<span class="m-beta-play-label">${memberLabel('Play on A2 beta ↗')} <small aria-hidden="true">${memberLabel('(new tab)')}</small></span>`,
      'm-original-player',memberLabel('Play the full video on A2 beta in a new tab'));
    const transcript = window.A2_COURSE.grammarTranscript.map((line, index) => {
      const passage = lessonPassages.find(entry => line.includes(entry.match));
      const tag = passage ? ' id="passage-'+passage.id+'" tabindex="-1"' : '';
      return '<p'+tag+'>'+esc(mt(line, translations?.grammarTranscript[index]))+'</p>';
    }).join('');
    return '<div class="m-native-media" data-player-mode="original"><div class="m-native-player m-player-wrap">'+
      '<div data-original-player>'+poster+'</div></div><div class="m-native-side m-player-side">'+
      `<div data-original-transcript><section class="m-original-transcript" tabindex="0" aria-label="${memberLabel('Full lesson transcript')}">`+transcript+'</section></div></div>'+
      tool+'</div>'+
      '<div class="m-watched" '+(lessonProgress.watched || lessonProgress.manual?'':'hidden')+'><i>'+icon('check')+`</i> ${memberLabel('You’ve already watched this video')}</div>`;
  }
  function listenButton(dialog) {
    const tag = dialog ? 'data-do="chat" data-value="lesson"' : 'data-member="open-inline" aria-controls="m-lesson-tool"';
    const attributes = tag+' data-claire-entry="lesson" data-test="lesson-ask"';
    return ClairePanel.launchButton(attributes,memberLabel('Ask about this lesson'));
  }
  function practiceLaunchLabel() {
    const exercise = transferItems[state.transfer] || exercises[state.checkIndex];
    const started = practiceInProgress(practiceSet) || Boolean(state.transfer);
    return exercise
      ? (started ? mt('Continue practice','Продолжить тренировку') : mt('Start practice','Начать тренировку'))
      : mt('View results','Посмотреть результат');
  }
  function practiceInvitation(dialog, chatOpen) {
    const exercise = transferItems[state.transfer] || exercises[state.checkIndex];
    const started = practiceInProgress(practiceSet) || Boolean(state.transfer);
    const start = '<a class="m-invite-start" href="#check" data-resume-check>'+practiceLaunchLabel()+icon('arrow')+'</a>';
    if (chatOpen) return '<div class="m-invite-chat-action" id="lesson-practice-start">'+start+'</div>';

    const answer = '<em lang="en">'+esc(carriedAnswer)+'</em>';
    let title = mt('Match the verb to the subject', 'Подберите глагол к подлежащему');
    let copy = mt('In question 4 of Grammar Test 1, you chose '+answer+'.',
      'В вопросе №4 первого теста по грамматике вы ответили '+answer+'.');
    if (lessonMistakes.length>1 && lessonMistakes.some(record=>record.id===attemptId)) {
      copy += mt(' You missed this question in '+lessonMistakes.length+' attempts.', ' Вы ошиблись в этом вопросе в '+lessonMistakes.length+' попытках.');
    }
    if (carriedAnswer === 'wouldn’t' || carriedAnswer === 'shouldn’t') {
      copy += mt(' A modal verb takes the base form. In this lesson we’ll look at subject–verb agreement. “The client” is singular, so “isn’t” fits.',
        ' После модального глагола нужна начальная форма. В уроке разберём согласование. The client — один человек, поэтому подходит isn’t.');
    }
    copy += mt(' In three sentences, find the subject and choose the verb that agrees with it.',
      ' В трёх предложениях найдите подлежащее и выберите подходящую форму глагола.');
    if (!exercise) {
      title = mt('You’ve finished the practice','Вы прошли тренировку');
      copy = mt('You got '+correctCount()+' of '+exercises.length+' right. You can review your answers.',
        correctCount()+' из '+exercises.length+' ответов верны.');
    } else if (started) {
      title = mt('Pick up where you left off', 'Вы уже начали тренировку');
      copy = mt('Your answers are saved. You can continue with the sentence below.', 'Ответы сохранены. Продолжите с этого предложения.');
    }
    const preview = exercise ? '<div class="m-invite-example"><span>'+ (started ? mt('Current sentence','Текущее предложение') : mt('First sentence','Первое предложение'))+
      '</span><p lang="en">'+esc(exercise.stem).replace('___','<span class="m-invite-blank" aria-hidden="true"></span><span class="sr"> blank </span>')+'</p></div>' : '';
    return '<details class="m-invite" id="lesson-practice-start"'+(invitationCollapsed?'':' open')+'>'+
      '<summary class="m-invite-byline">'+ClairePanel.symbol+'<strong>'+mt('Practice with Claire','Тренировка с Клэр')+'</strong>'+
      '<span class="m-invite-toggle"><span class="when-open">'+mt('Collapse','Свернуть')+'</span><span class="when-closed">'+mt('Expand','Развернуть')+'</span></span></summary>'+
      '<div class="m-invite-body"><div><h2 id="m-invite-title">'+title+'</h2><p class="m-invite-copy">'+copy+'</p></div>'+preview+'</div>'+
      '<div class="m-invite-actions">'+start+listenButton(dialog)+'</div></details>';
  }
  function rememberInvitation(details) {
    if (!details?.isConnected) return;
    invitationCollapsed = !details.open;
    try { sessionStorage.setItem(invitationKey, String(invitationCollapsed)); } catch {}
  }
  document.addEventListener('toggle', event => {
    if (event.target.matches('details.m-invite')) rememberInvitation(event.target);
  }, true);
  window.addEventListener('pagehide', () => rememberInvitation(document.querySelector('details.m-invite')));
  document.addEventListener('claire-lesson-practice-close', () => {
    const invite = document.querySelector('details.m-invite');
    if (invite) invite.outerHTML = practiceInvitation(true,false);
    const start = document.querySelector('#lesson-practice-start [data-lesson-practice-launch]');
    if (start) start.textContent = practiceLaunchLabel();
  });
  document.addEventListener('claire-lesson-context', () => {
    const host=document.getElementById('m-lesson-tool');
    if (host) host.innerHTML=lessonHelp(document.body.dataset.design==='lesson-dialog');
  });
  function lessonDock(today, kind, dialog) {
    const ask = dialog ? 'data-do="chat" data-value="lesson" aria-haspopup="dialog"' :
      'data-member="open-inline" aria-controls="m-lesson-chat"';
    const askButton = '<button type="button" class="m-lesson-dock-button" data-claire-entry="lesson" data-test="lesson-ask" '+ask+
      ' aria-expanded="false">'+mt('Ask about the video','Задать вопрос по видео')+'</button>';
    const title = today ? mt('Review subject–verb agreement','Согласование глагола с подлежащим') :
      mt('Ask Claire about this lesson','Помощь по уроку');
    const detail = today ? '<p>'+mt('You missed this rule in the test and practice.','Это правило вызвало трудности и в тесте, и в тренировке.')+'</p>' : '';
    const anchor = today ? ' id="m-daily-practice"' : kind ? ' id="lesson-practice-start"' : '';
    let check = '';
    if (kind) {
      const label = today ? (window.ClaireDailyReview.lessonCheckComplete(today) ? mt('My answer','Мой ответ') : mt('Check your understanding','Проверить себя')) : practiceLaunchLabel();
      const launch = dialog ? 'data-do="lesson-practice" aria-haspopup="dialog"' : 'data-member="open-lesson-practice" aria-controls="m-lesson-chat"';
      check = '<button type="button" class="m-lesson-dock-button" data-lesson-practice-launch '+launch+' aria-expanded="false">'+label+'</button>';
    }
    return '<div class="m-lesson-dock"'+anchor+'><div class="m-lesson-dock-context">'+
      '<span class="m-lesson-dock-mark" aria-hidden="true">'+ClairePanel.symbol+'</span><div><strong>'+title+'</strong>'+detail+'</div></div>'+
      '<div class="m-lesson-dock-actions">'+check+askButton+'</div></div>';
  }
  function lessonChatHeading(practicing=false) {
    const close = practicing ? '<button type="button" class="m-tool-close" data-do="close-practice" aria-label="'+mt('Close practice','Закрыть тренировку')+'">'+icon('close')+'</button>' :
      action('close-inline',icon('close'),'m-tool-close',`aria-label="${memberLabel('Close lesson help')}"`);
    return '<div class="m-inline-heading"><span class="m-ai-stamp">'+ClairePanel.symbol+`</span><div><h3 tabindex="-1">${mt('Claire','Клэр')} ${ClairePanel.roleLabel()}</h3><p>`+
      esc(courseTitle)+'</p></div>'+close+'</div>';
  }
  function savedPracticeChat() {
    const exercise = '<section class="m-chat-practice m-check" id="claire-practice" aria-label="'+mt('Practice with Claire','Тренировка с Клэр')+'">'+checkView(true)+'</section>';
    return '<div id="m-lesson-chat"><section class="m-inline-tool" aria-label="'+memberLabel('Ask Claire AI about the lesson')+'">'+
      lessonChatHeading(true)+exercise+'</section></div>';
  }
  function lessonHelp(dialog) {
    const practicing = state.page==='check';
    const useDock = ['lesson','check'].includes(state.page) && Boolean(window.ClaireDailyReview);
    const today = window.ClaireDailyReview?.lessonRecommendation();
    const kind = practicing ? 'test' : lessonPracticeKind();
    const offer = kind==='test';
    if (useDock) {
      if (practicing) return savedPracticeChat();
      if (dialog || !inlineOpen) return lessonDock(today,kind,dialog)+(!dialog?'<div id="m-lesson-chat" hidden></div>':'');
    } else if (dialog || !inlineOpen) {
      const dailyPractice = window.ClaireDailyReview?.exercise();
      if (dailyPractice) return dailyPractice;
      if (offer) return practiceInvitation(dialog,false);
      let context=memberLabel('Questions about this lesson?');
      if (carriedAnswer) context=memberLabel('From question 4 · You chose ')+'<b>'+esc(carriedAnswer)+'</b>';
      return '<div class="m-lesson-launch"><span>'+context+'</span>'+listenButton(dialog)+'</div>';
    }
    const session = inlineQuestion;
    const status = session.status;
    const heading = lessonChatHeading();
    const activePassage=lessonPassages.find(p=>p.id===session.passage) || lessonPassage;
    const prompts = carriedAnswer && !session.videoContext && !session.passage ? [mt('Explain my answer in the test','Объясни мой ответ в тесте'),mt('Show a lesson example','Покажи пример из урока')] : [...activePassage.prompts];
    if (session.reviewContext!=='practice' && followupExercise(activePassage.id) && !session.turns.at(-1)?.followupReply) prompts.push(tomorrowPrompt());
    const choices = prompts.map(q=>action('ask-prompt',esc(q),'m-lesson-prompt','data-question="'+esc(q)+'"')).join('');
    const placeholder = inlinePractice ? mt('Ask about the exercise…','Задайте вопрос по заданию…') : mt('Ask about the video…','Задайте вопрос по видео…');
    const form = `<form class="m-ask-form"><label class="sr" for="m-ask">${placeholder}</label><input id="m-ask" name="question" placeholder="${placeholder}" maxlength="350" autocomplete="off" value="`+esc(session.draft)+'">'+
      `<button type="submit" aria-label="${memberLabel('Send question')}" `+(!session.draft.trim()?'disabled':'')+'>'+icon('send')+'</button></form>';
    const turns = session.turns.map(({question,answer,followupReply})=>{
      const actions=answer ? action('read-transcript',mt('Find in transcript','Найти в расшифровке'),'claire-launch','data-passage="'+answer.passage+'"')+sourceReportButton('lesson') : '';
      return '<article class="cp-turn">'+ClairePanel.userMessage(question)+'<div class="m-inline-answer">'+ClairePanel.speaker()+
        '<p>'+esc(followupReply || answer?.text || memberLabel('Try one of the questions about this lesson.'))+'</p></div>'+
        (actions ? '<div class="m-answer-actions">'+actions+'</div>' : '')+'</article>';
    }).join('');
    const pending = status==='pending' || status==='error';
    const feedback = !pending ? '' : ClairePanel.userMessage(session.question)+(status==='pending'
      ? `<p role="status">${memberLabel('Reading the lesson…')}</p>`
      : `<div class="m-ask-error" role="alert">${mt('Couldn’t get an answer. Your question is still in the chat.','Не удалось получить ответ. Вопрос остался в чате.')}</div>`+action('retry-inline',mt('Try again','Повторить'),'m-primary'));
    const opening=!inlinePractice && (session.videoContext || (linkedLessonPassage && followupExercise(lessonPassage.id))) ?
      '<div class="cp-opening"><blockquote>'+esc(lessonPassage.quote)+'</blockquote><p>'+esc(lessonPassage.explanation)+'</p>'+
      action('read-transcript',mt('Find in transcript','Найти в расшифровке'),'claire-launch','data-passage="'+lessonPassage.id+'"')+'</div>' : '';
    const practice=inlinePractice ? lessonPracticeMessage(inlinePractice) : '';
    const content='<div role="log" class="m-lesson-log">'+opening+practice+turns+feedback+'</div>'+(!pending ? '<div class="cp-compose">'+
      (inlinePractice?'':'<div class="m-lesson-suggestions" aria-label="'+memberLabel('Suggested questions')+'">'+choices+'</div>')+form+'</div>' : '');
    const chat = `<section class="m-inline-tool" aria-label="${memberLabel('Ask Claire AI about the lesson')}">`+heading+'<div class="m-inline-body">'+content+'</div>'+
      (offer && !useDock ? practiceInvitation(dialog,true) : '')+'</section>';
    return useDock ? '<div id="m-lesson-chat">'+chat+'</div>' : chat;
  }
  function questionBlock() {
    const rows = lessonQuestions.map((question,idx)=>{
      const [stem,answer,example] = ClaireLocale.isRu() ? A2_COURSE_RU.questions[idx] : question;
      const done = lessonProgress.answered.includes(idx);
      const explained = lessonProgress.examples.includes(idx);
      const blank = action('reveal-native','<span aria-hidden="true">'+esc(answer)+'</span>','m-native-gap',
        'data-index="'+idx+'" aria-expanded="'+explained+'" aria-controls="m-native-example-'+idx+'" aria-label="'+
        esc(explained?answer:memberLabel('Reveal the missing words for question ')+(idx+1))+'"');
      return `<article class="m-native-question"><h3>${memberLabel('Question ')}`+(idx+1)+
        (done?`<span class="m-native-tick" role="img" aria-label="${memberLabel('Completed')}">`+icon('check')+'</span>':'')+'</h3><p>'+
        esc(stem)+' '+blank+'.</p><div id="m-native-example-'+idx+'" class="m-native-example" '+(explained?'':'hidden')+'>'+esc(example)+'</div></article>';
    }).join('');
    const completed = nativeLessonCompleted();
    return `<section class="m-card m-native-exercises" aria-labelledby="m-native-task"><h2 id="m-native-task">${memberLabel('Finish the sentences:')}</h2>`+
      '<div class="m-native-questions">'+rows+'</div><div class="m-native-actions">'+
      (completed?betaLessonLink('grammar-8-2',memberLabel('Next Lesson'),'m-primary',memberLabel('Open Subject-Verb Agreement II: Practice')):'')+
      (lessonProgress.answered.length?action('reset-native',memberLabel('Mark questions as unanswered'),'m-mini-link'):'')+
      action('toggle-native-complete',completed?memberLabel('Mark as incomplete'):memberLabel('Mark as completed'),'m-mini-link')+'</div></section>';
  }
  function refreshNativeExercise(focus, previousComplete) {
    saveNativeProgress();
    document.querySelector('.m-native-exercises').outerHTML = questionBlock();
    if (previousComplete !== nativeLessonCompleted()) {
      document.querySelector('.m-sidebar').outerHTML = sidebar('lesson');
      document.querySelector('.m-watched').hidden = !(lessonProgress.watched || lessonProgress.manual);
    }
    document.querySelector(focus)?.focus({preventScroll:true});
  }
  function lesson() {
    const dialog = document.body.dataset.design === 'lesson-dialog';
    const tool = state.baseline ? '' : '<div id="m-lesson-tool">'+lessonHelp(dialog)+'</div>';
    return `<section class="m-card m-lesson-card m-native-lesson"><nav class="m-crumbs" aria-label="${memberLabel('Breadcrumb')}"><a href="${courseHref('cabinet')}">${memberLabel('Home')}</a> / `+action('outline',memberLabel('Grammar'),'','data-outline="subject"')+' / '+action('outline',memberLabel('Grammatical Structures'))+' / <span>'+courseTitle+'</span></nav>'+
      '<div class="m-lesson-title page-title"><h1>'+courseTitle+'</h1><div>'+
      betaLessonLink('vocabulary-7-8',memberLabel('Previous step'),'m-mini-link',memberLabel('Open Spelling II: Practice'))+
      betaLessonLink('grammar-8-2',memberLabel('Next step'),'m-primary',memberLabel('Open Subject-Verb Agreement II: Practice'))+'</div></div>'+
      lessonMedia(tool)+'</section>'+
      (state.page==='check' && state.baseline ? checkBlock() : '')+questionBlock()+comments(true);
  }
  function footer() {
    return '<footer class="m-footer"><div>'+betaLink('terms_of_use',memberLabel('Terms and Conditions'))+'<span></span>'+betaLink('privacy_policy',memberLabel('Privacy Policy'))+`<span></span><a href="mailto:support@yourbestgrade.com">support@yourbestgrade.com</a></div><p>${memberLabel('© 2026 Your Best Grade, Inc. All Rights Reserved.')}</p><p>${memberLabel('HESI ® is a registered trademark of Elsevier Inc. NCLEX ® is a registered trademark of the NCSBN, Inc.')}</p></footer>`;
  }
  function refreshMenu() {
    const host=document.querySelector('.m-site');
    if (!host) return;
    host.classList.toggle('m-menu-open',member.menu);
    host.classList.toggle('m-is-collapsed',member.collapsed);
    host.querySelector('.m-mobile-menu')?.setAttribute('aria-expanded',String(member.menu));
    host.querySelector('.m-toggle-desktop')?.setAttribute('aria-expanded',String(!member.collapsed));
  }
  function refreshInline(focus) {
    const host = document.querySelector('#m-lesson-tool');
    if (!host) return;
    host.innerHTML = lessonHelp(document.body.dataset.design === 'lesson-dialog');
    const target = focus ? host.querySelector(focus) : null;
    target?.focus({preventScroll:true});
    return target;
  }
  function askInline(question) {
    const session = inlineQuestion;
    if (!session || session.status==='pending' || !question.trim()) return;
    session.question = question.trim();
    session.draft = '';
    session.status = 'pending';
    refreshInline('h3');
    window.setTimeout(()=>{
      if (inlineQuestion !== session) return;
      if (showSampleError) {
        showSampleError = false;
        session.status = 'error';
      } else {
        session.status = 'compose';
        const passage = session.passage || lessonPassage.id;
        const followupReply = scheduleFromChat(session.question,session.reviewContext==='practice'?'':passage);
        const answer = followupReply ? null : lessonPracticeHint(session.question,lessonPracticeRule(inlinePractice)) || answerLessonQuestion(session.question,passage);
        if (answer) {
          session.passage = answer.passage;
          session.reviewContext = answer.reviewContext || 'lesson/'+answer.passage;
        }
        session.turns.push({question:session.question,answer,followupReply});
      }
      if (inlineOpen) refreshInline(session.status==='error'?'[data-member="retry-inline"]':'#m-ask');
    }, 280);
  }
  function showInlineLesson(mode, entry) {
    inlineQuestion ??= {draft:'',question:'',turns:[],status:'compose',videoContext:true};
    inlineQuestion.videoContext = true;
    inlinePractice = mode;
    inlineEntry = entry;
    inlineOpen = true;
    refreshInline(mode ? '#m-lesson-chat .m-check h2, #m-daily-practice-title' : '#m-lesson-chat h3');
    document.getElementById('m-lesson-chat')?.scrollIntoView({block:'nearest'});
  }
  function closeInlineLesson() {
    inlineOpen = false;
    inlinePractice = '';
    const trigger = refreshInline('[data-member="'+inlineEntry+'"]');
    if (!trigger) return;
    const bounds = trigger.getBoundingClientRect();
    const toolbarBottom = document.querySelector('.ws-bar')?.getBoundingClientRect().bottom ?? 0;
    if (bounds.top < toolbarBottom || bounds.bottom > window.innerHeight) {
      trigger.scrollIntoView({block:'center'});
    }
  }
  document.addEventListener('claire-inline-practice-finish',closeInlineLesson);
  window.addEventListener('hashchange',()=>{inlineOpen = false; inlineQuestion = null; inlinePractice = '';});
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && inlineOpen && event.target.closest('#m-lesson-chat, .m-lesson-dock')) closeInlineLesson();
  });
  document.addEventListener('click', event=>{
    const target=event.target.closest('[data-member]');
    if (!target) return;
    switch (target.dataset.member) {
      case 'read-transcript': {
        const passage = target.dataset.passage;
        if (inlineQuestion) {
          inlineQuestion.passage = passage;
          inlineQuestion.reviewContext = 'lesson/'+passage;
        }
        revealLessonPassage(passage,true);
        break;
      }
      case 'reveal-native': {
        const idx = Number(target.dataset.index);
        if (!lessonQuestions[idx] || lessonProgress.examples.includes(idx)) break;
        const before = nativeLessonCompleted();
        if (!lessonProgress.answered.includes(idx)) lessonProgress.answered.push(idx);
        lessonProgress.examples.push(idx);
        refreshNativeExercise('[data-member="reveal-native"][data-index="'+idx+'"]', before);
        break;
      }
      case 'reset-native': {
        if (!window.confirm(memberLabel('Are you sure?\nAll your questions that you have completed will be marked as incomplete!'))) break;
        const before = nativeLessonCompleted();
        lessonProgress.answered = [];
        lessonProgress.examples = [];
        refreshNativeExercise('[data-member="reveal-native"]', before);
        break;
      }
      case 'toggle-native-complete': {
        const before = nativeLessonCompleted();
        if (before && !window.confirm(memberLabel('Are you sure?\nAll content in this post will be marked as incomplete!'))) break;
        lessonProgress.manual = !before;
        if (before) {
          lessonProgress.watched = false;
          lessonProgress.answered = [];
          lessonProgress.examples = [];
        }
        refreshNativeExercise('[data-member="toggle-native-complete"]', before);
        break;
      }
      case 'open-inline': {
        if (target.closest('.m-lesson-dock')) {
          if (inlineOpen && !inlinePractice) closeInlineLesson();
          else showInlineLesson('','open-inline');
          break;
        }
        inlineQuestion ??= {draft:'',question:'',turns:[],status:'compose'};
        inlineEntry = 'open-inline';
        inlineOpen = true;
        refreshInline('h3');
        break;
      }
      case 'open-lesson-practice': {
        const kind = lessonPracticeKind();
        if (!kind) break;
        if (inlineOpen && inlinePractice) closeInlineLesson();
        else showInlineLesson(kind,'open-lesson-practice');
        break;
      }
      case 'ask-prompt': askInline(target.dataset.question); break;
      case 'retry-inline': askInline(inlineQuestion.question); break;
      case 'close-inline':
        closeInlineLesson(); break;
      case 'mobile-menu':
        member.menu=!member.menu; refreshMenu();
        document.querySelector(member.menu?'.m-toggle-mobile':'.m-mobile-menu')?.focus(); break;
      case 'collapse': member.collapsed=!member.collapsed; refreshMenu(); break;
      case 'welcome': {
        member.welcome=!member.welcome;
        try { localStorage.setItem(welcomeKey,String(member.welcome)); } catch {}
        target.closest('.m-welcome').outerHTML=welcome();
        document.querySelector('.m-eye[data-member="welcome"]')?.focus({preventScroll:true}); break;
      }
      case 'outline': {
        member.collapsed=false;
        member.menu=window.matchMedia('(max-width: 1023px)').matches;
        refreshMenu();
        const group=document.querySelector('.m-subject[data-subject="grammar"]');
        group.closest('.m-lessons').open=true;
        group.open=true;
        const part=group.querySelector('.m-part');
        part.open=true;
        const section=target.dataset.outline==='subject'?group:part;
        section.querySelector('summary').focus();
        break;
      }
    }
  });
  document.addEventListener('click',event=>{
    if (member.menu && event.target.closest('.m-sidebar a, .m-brand')) {member.menu=false;refreshMenu();}
    const group=event.target.closest('.m-lessons > summary');
    if (group && member.collapsed) {event.preventDefault();member.collapsed=false;group.parentElement.open=true;refreshMenu();}
  });
  document.addEventListener('keydown',event=>{
    const host=document.querySelector('.m-menu-open');
    if (!host || document.querySelector('dialog[open]')) return;
    if (event.key==='Escape') {
      member.menu=false;refreshMenu();host.querySelector('.m-mobile-menu')?.focus();
    } else if(event.key==='Tab') {
      const controls=[...host.querySelectorAll('.m-sidebar button,.m-sidebar a,.m-sidebar summary')].filter(el=>el.getClientRects().length>0);
      if(event.shiftKey&&document.activeElement===controls[0]){event.preventDefault();controls.at(-1)?.focus();}
      else if(!event.shiftKey&&document.activeElement===controls.at(-1)){event.preventDefault();controls[0]?.focus();}
    }
  });
  window.addEventListener('hashchange',()=>{member.menu=false;refreshMenu();});
  document.addEventListener('input',event=>{
    const field=event.target, form=field.closest('.m-comment-form');
    if (field.id === 'm-ask' && inlineQuestion) {
      inlineQuestion.draft = field.value;
      field.form.querySelector('button[type="submit"]').disabled = !field.value.trim();
      return;
    }
    if (!form) return;
    form.querySelector('button[type="submit"]').disabled=!field.value.trim();
    member.comment=field.value;
  });
  document.addEventListener('submit',event=>{
    const form=event.target;
    if (form.matches('.m-ask-form')) {
      event.preventDefault();
      askInline(form.elements.question.value);
      return;
    }
    if (form.matches('.m-comment-form')) {
      event.preventDefault();if(!member.comment.trim())return;
      member.comments.unshift(member.comment.trim());member.comment='';
      form.closest('.m-comments').outerHTML=comments(true);
      document.getElementById('m-comment')?.focus({preventScroll:true});
    }
  });
  return function memberSiteView(page) {
    const view = page==='performance' ? dashboard() : page==='tests' ? practiceTests() : lesson();
    return '<div class="m-site '+(member.collapsed?'m-is-collapsed ':'')+(member.menu?'m-menu-open':'')+'" data-member-page="'+page+'">'+
      sidebar(page)+action('mobile-menu','','m-scrim',`aria-label="${memberLabel('Close course navigation')}" tabindex="-1"`)+'<div class="m-content">'+header()+view+footer()+'</div></div>';
  };
})();
