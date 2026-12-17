'use strict';

// Local interaction model for the source-backed A2 practice and lesson examples.
const variant = document.body.dataset.variant;
const query = new URLSearchParams(location.search);
const studyT = ClaireLocale.t;
const originView = ['report', 'map'].includes(query.get('from')) ? query.get('from') : '';
const fromTest = ['inline','companion'].includes(query.get('from'));
const dashboardDesign = variant === 'review' ? window.ClaireRoutes?.current('review.html',query) : null;
const previousDesign=ClaireRoutes.byCode.get(query.get('dashboard'));
const sourceCabinet = dashboardDesign || (previousDesign?.design ? previousDesign : null);
const siteVersion = sourceCabinet?.version || ClaireRoutes.versions[
  variant==='companion' || document.body.dataset.design==='lesson-dialog' || query.get('version')==='2' || originView==='map' || query.get('placement')==='grammar' ? 1 : 0
];
const cabinet = sourceCabinet || ClaireRoutes.at(siteVersion,'cabinet',query.get('card'));
function selectedCabinet() {
  if (variant==='review') return cabinet;
  const design=new URLSearchParams(location.search).get('card');
  return design ? ClaireRoutes.at(siteVersion,'cabinet',design) : cabinet;
}
function memberUrl(place, params={}) {
  const selection=selectedCabinet();
  const item=place==='cabinet' ? selection : ClaireRoutes.at(siteVersion,place);
  return ClaireRoutes.href(item.code,{card:selection.design,chemAttempt:ChemistryReview.sampleParam,...params});
}
const dashboardSide = cabinet.screen.id==='progress' ? 'map' : 'report';
if (variant === 'review') document.body.dataset.design = dashboardSide;
const dashboardEmpty = query.get('sample') === 'empty';
function dashboardUrl(file, params={}, hash='') {
  const search = new URLSearchParams(params);
  const selection=selectedCabinet();
  ClaireRoutes.carryPreview(search);
  if (!search.has('chemAttempt') && ChemistryReview.sampleParam) search.set('chemAttempt',ChemistryReview.sampleParam);
  search.set('version',String(siteVersion.number));
  search.set('card',selection.design);
  if (file!=='review.html') search.set('dashboard',selection.code);
  if (siteVersion.number===2) {
    if (file==='inline.html') file='companion.html';
    if (file==='lesson.html') file='lesson-dialog.html';
  }
  if (query.has('entry')) search.set('entry',query.get('entry'));
  if (!search.has('score') && /^[0-3]$/.test(query.get('score') || '')) search.set('score',query.get('score'));
  if (query.get('lang') === 'en' || query.get('lang') === 'ru') search.set('lang',query.get('lang'));
  if (query.get('original') === '1') search.set('original','1');
  if (dashboardEmpty) search.set('sample','empty');
  return file + '?' + search.toString() + hash;
}
function originHref(score) {
  const params = {placement:originView === 'map' ? 'grammar' : 'statistics',reopen:'1'};
  if (query.has('dailyPractice')) params.focus='daily';
  if (Number.isInteger(score)) params.score = String(score);
  return dashboardUrl('review.html',params);
}
function progressResource(file, params={}, hash='') {
  return dashboardUrl(file,{...params,from:dashboardSide},hash);
}
const screens = {tests:studyT('Practice tests','Практические тесты'), practice: studyT('Practice','Практика'), performance: studyT('Performance','Результаты'), lesson: studyT('Lesson','Урок'), check: studyT('Quick check','Тренировка')};
const defaultPage = {review:'performance',lesson:'lesson'}[variant] || 'practice';
const courseTitle = studyT('Subject-Verb Agreement I','Согласование подлежащего и сказуемого I');
const question = GrammarReview.stem;
const questionTranslation = GrammarReview.translation;
const practiceOptions = GrammarReview.options;
// Preserve the state represented by links shared before the source question changed.
const legacyAnswers = {is:GrammarReview.correct, are:GrammarReview.selected, were:GrammarReview.selected, 'have been':GrammarReview.selected};
if (Object.hasOwn(legacyAnswers, query.get('answer'))) query.set('answer',legacyAnswers[query.get('answer')]);
const exercises = [
  {stem:'Rick and Tanya ___ baking a cake.', translation:'Рик и Таня пекут торт.', choices:['is','are'], correct:'are',
    reason:studyT('Rick and Tanya are two people. Joined by “and”, their names take the plural form “are”.','Рик и Таня пекут вдвоём. Союз and соединяет два имени, поэтому глагол стоит во множественном числе — are.')},
  {stem:'Neither Rick nor Tanya ___ particularly fond of baking.', translation:'Ни Рик, ни Таня не особенно любят печь.', choices:['is','are'], correct:'is',
    reason:studyT('With “neither … nor”, look at the subject closer to the verb. Here it’s Tanya, one person, so use “is”.','В обороте neither … nor смотрим на подлежащее ближе к глаголу. Здесь это Tanya. Речь об одном человеке, поэтому подходит is.')},
  {stem:'Neither Tanya nor her sisters ___ at the party.', translation:'Ни Тани, ни её сестёр на вечеринке не было.', choices:['was','were'], correct:'were',
    reason:studyT('In “neither Tanya nor her sisters”, the subject closer to the verb is “her sisters”. It’s plural, so the past-tense form is “were”.','В обороте neither … nor ближе к глаголу стоит her sisters. Сестёр несколько, поэтому в прошедшем времени нужна форма were.')}
];
const practiceSet = {topic:studyT('Subject-verb agreement','Согласование подлежащего и сказуемого'), questions:exercises};
const practiceCaption = studyT('Practice · Lesson 8‑1','Тренировка · Урок 8‑1');
const lessonPassages = [
  {id:'subject', match:'‘Rick bakes’', heading:studyT('Find the subject and the verb','Как найти подлежащее и глагол'),
    quote:studyT('“Rick bakes”','«Rick bakes» («Рик печёт»).'),
    prompts:[studyT('Which word is the subject?','Какое слово здесь подлежащее?'), studyT('What if Tanya joins Rick?','А если Таня печёт вместе с Риком?'), studyT('How does neither … nor work?','Как выбрать глагол с neither … nor?')],
    explanation:studyT('Rick does the baking, so Rick is the subject. “Bakes” is the verb. One person bakes.','Кто печёт? Рик. Значит, «Rick» — подлежащее, а «bakes» — глагол. Действие выполняет один человек.')},
  {id:'agreement', match:'Neither Tanya nor her sisters were at the party', heading:studyT('Match the verb to the nearer subject','Как выбрать форму глагола'),
    quote:studyT('“Neither Tanya nor her sisters were at the party.”','«Neither Tanya nor her sisters were at the party» («Ни Тани, ни её сестёр на вечеринке не было»).'),
    prompts:[studyT('Why does the lesson use “were”?','Почему в уроке стоит «were»?'), studyT('Show the dessert example','А в примере про десерт?')],
    explanation:studyT('“Her sisters” is closest to the verb. Sisters is plural, so the sentence uses “were.”','Ближе всего к глаголу стоит «her sisters» («её сёстры»). Это множественное число, поэтому нужна форма «were».')},
  {id:'neither', match:'Neither Rick nor Tanya was particularly fond of baking', heading:studyT('Why does Tanya take “was”?','Почему здесь was?'),
    quote:'Neither Rick nor Tanya was particularly fond of baking.',
    prompts:[studyT('Which subject determines the verb?','От какого слова зависит глагол?'),studyT('Show another example','Покажи другой пример')],
    explanation:studyT('With “neither … nor”, look at the subject closest to the verb. Here it’s Tanya, one person, so we use “was”.','С neither … nor форма глагола зависит от ближайшего к нему подлежащего. Здесь это Tanya. Она одна, поэтому нужно was.')}
];
// Old shared links pointed at the agreement example using the local clip’s timestamp.
const linkedLessonPassage = lessonPassages.some(p=>p.id===query.get('section')) || query.has('at');
const lessonPassage = lessonPassages.find(p=>p.id===query.get('section')) || lessonPassages[query.has('at')?1:0];
function answerLessonQuestion(question, passage=lessonPassage) {
  if (carriedAnswer && /my (answer|choice)|my test|мой ответ|в тесте|я выбрал/i.test(question))
    return {passage:'subject',reviewContext:'practice',text:studyT('In question 4 you chose “'+carriedAnswer+'”. ', 'В вопросе №4 вы выбрали «'+carriedAnswer+'». ')+GrammarReview.explanation(carriedAnswer)};
  const currentPassage = lessonPassages.find(item=>item.id===(passage?.id || passage)) || lessonPassage;
  if (/neither.*nor/i.test(question) && !/sisters/i.test(question)) return {passage:'neither',text:lessonPassages[2].quote+' '+lessonPassages[2].explanation};
  if (currentPassage.id==='neither' && /пример|example/i.test(question)) return {passage:'agreement',text:lessonPassages[1].quote+' '+lessonPassages[1].explanation};
  if (/switch|swap|revers|dessert|местами|поряд|десерт/i.test(question))
    return {passage:'agreement',text:studyT('“Either the sweets or the cake is served for dessert.” The cake is closest to the verb, so use “is”.','«Either the sweets or the cake is served for dessert». На десерт подают сладости или торт. К глаголу ближе the cake, поэтому стоит is.')};
  if (/joins|together|and tanya|compound|вместе|присоедин|рик и таня|составн/i.test(question))
    return {passage:'subject',text:studyT('Rick and Tanya bake a cake. Joined by “and,” two people form a plural subject, so the verb changes from “bakes” to “bake.”','«Rick and Tanya bake a cake» («Рик и Таня пекут торт»). Союз «and» соединяет двух людей. С подлежащим во множественном числе пишем «bake».')};
  if (/example|пример/i.test(question))
    return {passage:currentPassage.id,text:currentPassage.id==='subject' ? studyT('“Rick bakes.” Rick is doing the action. Compare “Rick and Tanya bake a cake” when two people do it.','«Rick bakes» («Рик печёт»). Один человек — «bakes». Сравните: «Rick and Tanya bake a cake» («Рик и Таня пекут торт»). Два человека — «bake».') : studyT('The lesson also gives “Either the sweets or the cake is served for dessert.” The nearest noun is cake, so use “is.”','В уроке есть пример «Either the sweets or the cake is served for dessert» («Подают либо сладости, либо торт»). Ближе к глаголу «the cake», это единственное число. Поэтому нужна форма «is».')};
  if (/were|sisters|nearest|closer|closest|neither|сест[её]р|с[её]стры|ближ/i.test(question))
    return {passage:'agreement',text:lessonPassages[1].explanation};
  if (/subject|singular|plural|\bverb\b|rick|bakes|grammar|agreement|simpl|explain|why|подлежащ|единствен|множествен|глагол|рик|сказуем|согласован|правил|проще|объясн|почему|как понять/i.test(question))
    return {passage:currentPassage.id,text:currentPassage.explanation};
  return null;
}
function revealLessonPassage(id, focus=false) {
  const line=document.getElementById('passage-'+id);
  if (!line) return;
  const transcript=line.closest('.m-original-transcript');
  transcript.querySelector('.m-current-passage')?.classList.remove('m-current-passage');
  line.classList.add('m-current-passage');
  transcript.scrollTop += line.getBoundingClientRect().top - transcript.getBoundingClientRect().top - 16;
  if (focus) {
    line.focus({preventScroll:true});
    transcript.scrollIntoView({block:'nearest'});
  }
}
const state = {
  page: currentPage(), answer: query.get('original')==='1' ? GrammarReview.sourceAnswer : GrammarReview.selected, pending: '', explained: false, length: 'short', baseline: query.get('original') === '1', betaExplained: false, betaChat: false,
  chat: null,
  origin: 'performance',
  responses: [], checkIndex: 0, guided: false, coachChoice: ''
};
const app = document.getElementById('app');
if(query.get('fresh')==='1') state.answer='';
function attemptParams() {
  const data=new URLSearchParams({answer:state.answer||'',detail:state.length==='detailed'?'1':'0',expanded:state.explained?'1':'0'});
  const selection=selectedCabinet();
  data.set('attempt', attemptId);
  data.set('version',String(siteVersion.number));
  data.set('card',selection.design);
  data.set('dashboard',selection.code);
  if (query.has('entry')) data.set('entry',query.get('entry'));
  if (originView && /^[0-3]$/.test(query.get('score') || '')) data.set('score',query.get('score'));
  if (['ru','en'].includes(query.get('lang'))) data.set('lang',query.get('lang'));
  return data;
}
function newAttemptId() { return crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(18)), n=>n.toString(16).padStart(2,'0')).join(''); }
function rememberExamAnswer() {
  const url = new URL(location.href);
  for (const [key, value] of attemptParams()) url.searchParams.set(key, value);
  url.searchParams.delete('fresh');
  url.searchParams.set('resume','1');
  history.replaceState(history.state,'',url);
}
function isMissedTestAnswer(answer) {
  return practiceOptions.includes(answer) && answer !== GrammarReview.correct;
}
// Each attempt writes its own record so simultaneous tests cannot overwrite one another.
const missedQuestionPrefix = 'ybg.claire.mistake.grammar-8-1.grammar-1.q4.';
const validAttempt = id => /^[a-f\d-]{36}$/i.test(id || '');
function grammarMistakes() {
  const records=[];
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(missedQuestionPrefix)) continue;
      const id=key.slice(missedQuestionPrefix.length);
      if (!validAttempt(id)) continue;
      let record;
      try { record=JSON.parse(localStorage.getItem(key)); } catch { continue; }
      if (isMissedTestAnswer(record?.answer) && Number.isFinite(record.at)) records.push({id,answer:record.answer,at:record.at});
    }
  } catch {}
  return records.sort((a,b)=>b.at-a.at || b.id.localeCompare(a.id));
}
const lessonPreviewCase = variant==='lesson' && !state.baseline ? query.get('lessonCase') : '';
const trainingPreview = lessonPreviewCase==='training';
const withoutTrainingPreview = lessonPreviewCase==='clean';
const courseLesson = variant==='lesson' && !state.baseline && !fromTest && !query.has('sample') && !query.has('review') && !withoutTrainingPreview && !trainingPreview;
const requestedAttempt = validAttempt(query.get('attempt')) ? query.get('attempt') : '';
let lessonMistakes = variant==='lesson' && !state.baseline ? grammarMistakes() : [];
const dashboardPractice = courseLesson && originView && query.get('startPractice')==='1';
const previousMiss = courseLesson && (requestedAttempt && (state.page==='check' || dashboardPractice)
  ? lessonMistakes.find(record=>record.id===requestedAttempt) : lessonMistakes[0]);
let attemptId = trainingPreview ? '00000000-0000-4000-8000-000000000081' : previousMiss?.id || requestedAttempt || newAttemptId();
let carriedAnswer = trainingPreview ? GrammarReview.selected : withoutTrainingPreview ? '' :
  fromTest && practiceOptions.includes(query.get('answer')) ? query.get('answer') : (previousMiss?.answer || '');
let recordedMistake = false;
function submitTestAnswer() {
  if (state.answer || !practiceOptions.includes(state.pending)) return false;
  state.answer=state.pending;
  if (!state.baseline && ['inline','companion','coach'].includes(variant)) {
    rememberExamAnswer();
    if (isMissedTestAnswer(state.answer)) {
      try {
        localStorage.setItem(missedQuestionPrefix+attemptId, JSON.stringify({answer:state.answer,at:Date.now()}));
        recordedMistake=true;
      } catch {}
    }
  }
  return true;
}
function rememberAttempt(reset=false) {
  if (state.baseline || (!['inline','companion','lesson'].includes(variant) && state.page!=='check')) return;
  const here=new URL(location.href);
  here.searchParams.set('attempt',attemptId);
  if (reset) for (const k of ['answer','detail','expanded','resume','fresh']) here.searchParams.delete(k);
  if (reset) here.searchParams.set('fresh','1');
  history.replaceState(reset?null:history.state,'',here);
}
rememberAttempt();
if (query.get('resume')==='1' && practiceOptions.includes(query.get('answer'))) {
  state.answer=query.get('answer');
  state.length=query.get('detail')==='1'?'detailed':'short';
  state.explained=query.get('expanded')==='1';
  if (!state.baseline && isMissedTestAnswer(state.answer) && state.page==='practice') {
    recordedMistake=grammarMistakes().some(record=>record.id===attemptId && record.answer===state.answer);
  }
}
function lessonTarget(){
  const data=attemptParams();data.set('section','subject');data.set('from',variant==='companion'?'companion':'inline');
  ClaireRoutes.carryPreview(data);
  const anchor = isMissedTestAnswer(state.answer) ? '#lesson-practice-start' : '';
  return (variant==='companion'?'lesson-dialog.html?':'lesson.html?')+data.toString()+anchor;
}
function checkReturnLink() {
  if (originView) return '<a class="primary" href="'+originHref(state.checkIndex>=exercises.length?correctCount():undefined)+'">'+studyT('Back to Dashboard','Вернуться в кабинет')+'</a>';
  return fromTest ? '' : pageLink('lesson',studyT('Back to lesson','Вернуться к уроку'),'primary');
}
function lessonPracticeKind() {
  if (variant!=='lesson' || state.baseline || state.page!=='lesson') return '';
  if (window.ClaireDailyReview?.lessonRecommendation()) return 'daily';
  return isMissedTestAnswer(carriedAnswer) ? 'test' : '';
}
function lessonPracticeMessage(kind) {
  const content = kind==='daily' ? window.ClaireDailyReview?.exercise() : checkView(true);
  return content ? '<section class="claire-lesson-practice'+(kind==='test'?' m-check':'')+'" aria-label="'+
    studyT('Practice with Claire','Тренировка с Клэр')+'">'+content+'</section>' : '';
}
function lessonPracticeRule(kind) {
  if (kind==='daily') return window.ClaireDailyReview?.lessonRecommendation()?.position===0 ? 'and' : 'nor';
  if (kind!=='test') return '';
  if (state.transfer) return ({'and-bake':'and','nor-past':'nor',either:'or'})[state.transfer] || '';
  if (state.checkIndex>=exercises.length) return '';
  return state.checkIndex===0 ? 'and' : 'nor';
}
function lessonPracticeHint(question, rule) {
  if (!rule || !/задани|подсказ|правил|какая форма|какую форму|hint|exercise|rule|which verb/i.test(question)) return null;
  if (rule==='and') return {passage:'subject',text:studyT('Look at the two people joined by “and”. What number is the subject?',
    'Посмотрите на два имени, соединённые союзом and. В каком числе здесь подлежащее?')};
  return {passage:'agreement',text:rule==='or'
    ? studyT('With “either … or”, look at the subject closest to the verb.', 'С either … or посмотрите, какое подлежащее стоит ближе к пропуску.')
    : studyT('With “neither … nor”, look at the subject closest to the verb.', 'С neither … nor посмотрите, какое подлежащее стоит ближе к пропуску.')};
}
const glyphs = {
  sparkle: '<path d="M12 3.6c4.7 0 8.5 3.5 8.5 7.9s-3.8 7.9-8.5 7.9c-1.3 0-2.5-.3-3.6-.7L4 20.3l1.2-3.9a7.6 7.6 0 0 1-1.7-4.9c0-4.4 3.8-7.9 8.5-7.9z"/><path d="M12 7.7l.95 2.4 2.4.95-2.4.95L12 14.4l-.95-2.4-2.4-.95 2.4-.95z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>', back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>', book: '<path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3Z"/><path d="M12 6v15"/>',
  check: '<path d="m4 12 5 5L20 6"/>', send: '<path d="M12 20V4m-6 6 6-6 6 6"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + glyphs[name] + '</svg>';
}
function esc(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
}
function currentPage() {
  const page = location.hash.slice(1);
  return Object.hasOwn(screens, page) ? page : defaultPage;
}
function button(action, label, style = 'quiet', value = '') {
  return '<button type="button" class="' + style + '" data-do="' + action + '" data-value="' + esc(value) + '">' + label + '</button>';
}
function aiAction(action, label, value = '') { return button(action, icon('sparkle') + label, 'ai-button', value); }
function pageLink(page, label, style = 'text-link') {
  return '<a class="' + style + '" href="#' + page + '">' + label + '</a>';
}
function practiceInProgress(set) {
  return !state.transfer && state.checkIndex < set.questions.length &&
    (state.responses.length > 0 || Boolean(state.checkPicked));
}
function practiceLink(set, href, cssClass, leadingIcon = '', arrow = icon('arrow')) {
  const count = set.questions.length;
  const description = studyT(count+' sentences from lesson 8-1', count+' предложения из урока 8‑1');
  const inProgress = (href === '#check' || cssClass === 'cp-check') && practiceInProgress(set);
  const action = state.checkIndex===count ? studyT('View my answers','Посмотреть ответы')
    : inProgress ? studyT('Continue practice', 'Продолжить тренировку') : studyT('Start practice', 'Начать тренировку');
  return '<a class="practice-link ' + cssClass + '" href="' + esc(href) + '">' + leadingIcon +
    '<span class="practice-link-copy"><b>' + action + '</b><small>' + esc(description) + '</small></span>' + arrow + '</a>';
}
function lengthControl() {
  return '<div class="seg" role="group" aria-label="'+studyT('Explanation length','Объём объяснения')+'">' + ['short','detailed'].map(key =>
    '<button type="button" data-do="length" data-value="' + key + '" aria-pressed="' + (state.length === key) + '">' + (key === 'short' ? studyT('Short','Кратко') : studyT('Detailed','Подробно')) + '</button>').join('') + '</div>';
}
function answerText() { return GrammarReview.explanation(state.answer); }
function rationale() {
  return '<p>'+esc(answerText())+'</p>'+(state.length==='detailed' ? '<p>'+esc(GrammarReview.lessonExample())+'</p>' : '');
}
function lessonAction() {
  return button('excerpt',icon('book') + '<span>' + esc(GrammarReview.lessonLabel(state.answer)) + '<small>'+courseTitle+'</small></span>' + icon('arrow'),'resource');
}
function coachExercise() {
  const choice = state.coachChoice;
  const correct = choice === 'her sisters';
  let body;
  if (correct) {
    body = '<p class="coach-feedback" role="status">'+exercises[2].reason+'</p><div class="coach-next">' + lessonAction() + '</div>';
  } else {
    body = '<p id="coach-question">'+studyT('In this sentence, <b>which subject determines the verb?</b>','С каким подлежащим здесь <b>согласуется глагол?</b>')+'</p><div class="coach-choices" role="group" aria-labelledby="coach-question">' +
      ['Tanya','her sisters'].map((noun,i) => button('coach-choice','<span>' + String.fromCharCode(65+i) + '</span>' + studyT(noun,i ? 'her sisters (её сёстры)' : 'Tanya (Таня)'),'coach-choice',noun)).join('') + '</div>' +
      (choice ? '<p class="coach-feedback" role="status">'+studyT('Look at the subject after “nor”.','Посмотрите, что стоит после nor.')+'</p>' : '');
  }
  return '<section class="coach-exercise" aria-label="'+studyT('Guided correction','Разбор с подсказками')+'"><div class="coach-head">' + icon('sparkle') + '<strong>'+studyT('Practice with Claire','Тренировка с Клэр')+'</strong></div><p class="coach-stem" lang="en">Neither Tanya nor her sisters ___ at the party.</p>' + sentenceTranslation('Ни Тани, ни её сестёр на вечеринке не было.') + body + '</section>';
}
function sentenceTranslation(russian) {
  return ClaireLocale.isRu() ? '<p class="study-translation" lang="ru">'+esc(russian)+'</p>' : '';
}
function correctCount() { return state.responses.filter((answer,i) => answer === exercises[i].correct).length; }
const transferItems = buildReviewItems();
const checkKey = 'ybg.claire.check.source-q4.';
const resultKey = 'ybg.claire.result.q4.';
const lastResultKey = 'ybg.claire.latest-result.q4';
const sampleAnswers={'none-correct':['is','are','was'],'one-correct':['is','is','was'],
  'two-correct':['are','are','were'],'all-correct':exercises.map(e=>e.correct)};
const sampleCheck = Object.hasOwn(sampleAnswers,query.get('sample'));

function validResponses(answers) {
  return Array.isArray(answers) && answers.length<=exercises.length && answers.every((answer,i)=>exercises[i].choices.includes(answer));
}
function completedResult(id) {
  if (!validAttempt(id)) return null;
  const data=readLocal(resultKey+id);
  return validResponses(data?.responses) && data.responses.length===exercises.length ? data : null;
}
function practiceResultSummary(attempt, responses) {
  return {attempt,responses,score:responses.filter((answer,index)=>answer===exercises[index].correct).length};
}
function latestPracticeResult() {
  const id=readLocal(lastResultKey);
  const result=completedResult(id);
  return result ? practiceResultSummary(id,result.responses) : null;
}
function grammarPracticeStatus() {
  if (dashboardEmpty) return {};
  if (query.get('daily')==='pattern') {
    const sample='one-correct';
    return {result:{...practiceResultSummary('',sampleAnswers[sample]),sample}};
  }
  const mistake=grammarMistakes()[0];
  if (!mistake) return {result:latestPracticeResult()};
  const saved=readLocal(checkKey+mistake.id);
  const inProgress=validResponses(saved?.responses) && saved.index < exercises.length &&
    (saved.responses.length > 0 || Boolean(saved.picked));
  const completed=completedResult(mistake.id);
  if (inProgress || !completed) return {pending:mistake,inProgress};
  return {mistake,result:practiceResultSummary(mistake.id,completed.responses)};
}
function recordResult() {
  if (!sampleCheck && !trainingPreview && writeLocal(resultKey+attemptId,{responses:[...state.responses]})) writeLocal(lastResultKey,attemptId);
}
function keepCheck() {
  if (query.get('review')==='result') return;
  const data={responses:state.responses,index:state.checkIndex,transfer:state.transfer,choice:state.transferChoice,picked:state.checkPicked};
  if (!sampleCheck && !trainingPreview) writeLocal(checkKey+attemptId,data);
  try { sessionStorage.setItem(checkKey+attemptId,JSON.stringify(data)); } catch {}
}
function restoreCheck() {
  const name=checkKey+attemptId;
  let data=sampleCheck || trainingPreview ? null : readLocal(name);
  if (!data) {
    try { data=JSON.parse(sessionStorage.getItem(name)); } catch {}
  }
  if (!validResponses(data?.responses) || !Number.isInteger(data.index) || data.index<0 ||
      data.index>data.responses.length || data.responses.length>data.index+1) return;
  state.responses=data.responses;
  state.checkIndex=data.index;
  const transfer=data.transfer==='revisit'?'either':data.transfer;
  state.transfer=Object.hasOwn(transferItems,transfer)?transfer:'';
  state.transferChoice=transferItems[state.transfer]?.words.includes(data.choice)?data.choice:'';
  const choices=transferItems[state.transfer]?.words || exercises[state.checkIndex]?.choices;
  state.checkPicked=choices?.includes(data.picked)?data.picked:'';
  if (!sampleCheck && !trainingPreview && !readLocal(name)) {
    keepCheck();
    if (state.checkIndex===exercises.length && !latestPracticeResult()) recordResult();
  }
}
restoreCheck();
if (state.page==='check') {
  if (query.get('review')==='result') {
    const result=completedResult(attemptId);
    if (result) { state.responses=result.responses;state.checkIndex=exercises.length;state.transfer=''; }
  } else if (sampleCheck && !state.responses.length && !state.checkIndex) {
    state.responses=[...sampleAnswers[query.get('sample')]];state.checkIndex=exercises.length;
  } else if (query.get('review')==='retry' && !state.transfer) {
    state.transfer='either';
  }
  if (query.get('review')!=='result') keepCheck();
}
function practiceSentence(item, answer, correct) {
  const gap = answer ? '<strong class="check-word">'+esc(correct)+'</strong>' :
    '<span class="m-invite-blank" aria-hidden="true"></span><span class="sr"> blank </span>';
  return '<div class="check-sentence"><p class="stem" lang="en">'+esc(item.stem).replace('___',gap)+'</p>'+
    sentenceTranslation(item.translation)+'</div>';
}
function practiceFeedback(answer, correct, explanation) {
  const verdict = answer===correct ? studyT('Correct.','Верно.') : studyT('Use “'+correct+'” here.','Здесь подходит '+correct+'.');
  return '<div class="rationale check-feedback" role="status"><p><strong>'+esc(verdict)+'</strong> '+esc(explanation)+'</p></div>';
}
function transferView(mode) {
  const item=transferItems[mode];
  const answer=state.transferChoice;
  const title=item.title;
  const prompt=studyT('Another example from lesson 8‑1. Your score for the three sentences stays the same.',
    'Ещё один пример из урока 8‑1 на это правило. Балл за три предложения останется прежним.');
  const hasScore=state.checkIndex===exercises.length;
  const feedback=answer ? practiceFeedback(answer,item.key,item.reason) : '';
  const next=answer && answer!==item.key ? button('transfer-again',studyT('Try this sentence again','Попробовать ещё раз'),'quiet') : '';
  return '<section class="check-transfer" aria-labelledby="transfer-title"><h2 id="transfer-title" tabindex="-1">'+title+'</h2><p>'+prompt+'</p>'+practiceSentence(item,answer,item.key)+
    checkOptions(item.words,answer,item.key,'transfer-choice')+feedback+
    '<div class="check-controls">'+(answer ? next : checkAnswerButton('transfer-choice'))+(hasScore?button('close-transfer',studyT('Back to my results','Вернуться к результату'),'quiet'):'')+'</div></section>';
}
function checkOptions(words,answer,correct,action) {
  const opts=words.map(word=>{
    if (!answer) return '<label class="option"><input type="radio" name="quick-answer" data-choice="'+action+'" value="'+word+'"'+(word===state.checkPicked?' checked':'')+'><span lang="en">'+word+'</span></label>';
    const mark=word===correct?' good':word===answer?' wrong':'';
    const note=word===answer ? studyT('Your answer','Ваш ответ') : word===correct ? studyT('Correct answer','Верный ответ') : '';
    return '<div class="option check-reviewed'+mark+'"><span lang="en">'+word+'</span>'+
      (note?'<small>'+icon(word===correct?'check':'close')+note+'</small>':'')+'</div>';
  }).join('');
  const legend=answer ? studyT('Answer choices after checking','Варианты после проверки') : studyT('Choose one verb','Выберите форму глагола');
  return '<fieldset class="check-inputs"><legend class="sr">'+legend+'</legend>'+opts+'</fieldset>';
}
function checkAnswerButton(action) {
  return '<button type="button" class="primary" data-do="'+action+'"'+(state.checkPicked?'':' disabled')+'>'+studyT('Check answer','Проверить ответ')+'</button>';
}
function reviewAnswer(exercise, index) {
  const chosen = state.responses[index];
  const correct = chosen === exercise.correct;
  const verdict = correct ? studyT('Correct','Верно') : studyT('Incorrect','Ошибка');
  const number = studyT('Sentence ','Предложение ')+(index+1);
  const comparison = '<div class="'+(correct?'answer-right':'answer-wrong')+'"><dt>'+studyT('Your answer','Ваш ответ')+'</dt><dd lang="en">'+esc(chosen)+'</dd></div>'+
    (correct ? '' : '<div class="answer-right"><dt>'+studyT('Correct answer','Правильный ответ')+'</dt><dd lang="en">'+esc(exercise.correct)+'</dd></div>');
  return '<li class="answer-review"><div class="answer-review-head"><h3>'+number+'</h3>'+
    '<span class="answer-verdict '+(correct?'is-correct':'is-wrong')+'">'+icon(correct?'check':'close')+verdict+'</span></div>'+
    '<div class="answer-review-body"><div class="answer-prompt"><p lang="en">'+esc(exercise.stem).replace('___','<strong class="check-word">'+esc(exercise.correct)+'</strong>')+'</p>'+
    sentenceTranslation(exercise.translation)+'</div><dl class="answer-comparison">'+comparison+'</dl></div>'+
    '<details class="answer-reason"><summary>'+studyT('Why “'+exercise.correct+'”?','Почему здесь '+exercise.correct+'?')+'</summary><p>'+esc(exercise.reason)+'</p></details>'+
    (correct?'':'<div class="repeat-row-actions">'+button('start-transfer',studyT('Try a similar exercise','Решить похожее задание'),'repeat-action',similarIds[index])+'</div>')+'</li>';
}
function practiceResult(exit) {
  const score = correctCount();
  const rule = score===0 ? '<p class="result-rule">'+studyT('First find the subject. With “and”, count both people. With “neither … nor”, check the subject next to the verb.',
    'Сначала найдите подлежащее. Если and соединяет два имени, подлежащее во множественном числе. С neither … nor форма глагола зависит от ближайшего подлежащего.')+'</p>' : '';
  return '<section class="paper check-result"><h2>'+studyT(score+' of '+exercises.length+' correct',score+' из '+exercises.length+' верно')+'</h2>'+rule+
    '<ol class="answer-reviews" aria-label="'+studyT('Your answers','Ваши ответы')+'">'+exercises.map(reviewAnswer).join('')+'</ol>'+
    '<div class="check-exit">'+(exit || button('finish-practice',studyT('Finish practice','Закончить тренировку'),'primary'))+button('restart-check',studyT('Practice again','Пройти тренировку заново'),'quiet')+'</div></section>';
}
function checkView(inPanel=false) {
  let exit=checkReturnLink();
  if (inPanel && !originView) {
    exit=state.page==='performance' ? '<a class="quiet" href="'+dashboardUrl('review.html',{placement:dashboardSide==='map'?'grammar':'statistics',reopen:1,...(state.checkIndex===exercises.length?{score:correctCount()}:{})})+'">'+studyT('Back to Dashboard','Вернуться в кабинет')+'</a>' : '';
  }
  const exitRow=exit?'<div class="check-exit">'+exit+'</div>':'';
  const label=inPanel ? '' : '<header class="m-invite-byline check-byline">'+ClairePanel.symbol+'<strong>'+studyT('Claire','Клэр')+'</strong>'+
    ClairePanel.roleLabel()+'<span class="check-activity">'+practiceCaption+'</span><button type="button" class="check-close" data-do="close-practice" aria-label="'+
      studyT('Close practice','Закрыть тренировку')+'">'+icon('close')+'</button></header>';
  if (query.get('review')==='result' && !completedResult(attemptId) && state.checkIndex!==exercises.length)
    return label+'<div class="paper"><h2>'+studyT('This result is unavailable','Этот результат недоступен')+'</h2><p>'+studyT('The answers for this attempt are not saved in this browser.','В этом браузере нет ответов для этой попытки.')+'</p>'+exit+'</div>';
  const index = state.checkIndex;
  if (transferItems[state.transfer] && index<exercises.length) return label+'<div class="paper">'+transferView(state.transfer)+exitRow+'</div>';
  if (index >= exercises.length) {
    if (Object.hasOwn(transferItems,state.transfer)) return label+'<div class="paper">'+transferView(state.transfer)+'</div>';
    return label+practiceResult(exit);
  }
  const ex = exercises[index], answer = state.responses[index];
  const options=checkOptions(ex.choices,answer,ex.correct,'check-choice');
  const feedback = answer ? practiceFeedback(answer,ex.correct,ex.reason) : '';
  const next = answer ? button('next-check',(index === exercises.length-1 ? studyT('See my results','Посмотреть результат') : studyT('Next sentence','Следующее предложение'))+icon('arrow'),'primary') : checkAnswerButton('check-choice');
  const step=studyT('Sentence '+(index+1)+' of '+exercises.length,'Предложение '+(index+1)+' из '+exercises.length);
  const title=answer ? studyT('Why “'+ex.correct+'” fits','Почему здесь '+ex.correct) : studyT('Which verb form fits?', 'Какую форму глагола выбрать?');
  return label+'<section class="paper"><div class="check-heading"><h2>'+title+'</h2><span>'+step+'</span></div>'+
    practiceSentence(ex,answer,ex.correct)+options+feedback+'<div class="check-nav">'+next+exit+'</div></section>';
}
function checkBlock() {
  return '<section class="m-card m-check" id="claire-practice" aria-label="'+studyT('Practice with Claire','Тренировка с Клэр')+'">'+checkView()+'</section>';
}

function render() {
  if ((state.page==='check' && query.get('review')==='saved') || (variant==='review' && (query.get('focus')==='saved' || location.hash==='#saved-review'))) {
    location.replace(memberUrl('lesson',{session:'today',section:'neither',view:'claire'}));
    return;
  }
  if (state.page==='check' && ['inline','companion','coach'].includes(variant)) {
    // Previously shared exercise links used the test URL. Open those in the lesson.
    const params=new URLSearchParams(location.search);
    if (!params.has('from')) params.set('from',variant==='companion'?'companion':'inline');
    location.replace(dashboardUrl('lesson.html',params,'#check'));
    return;
  }
  if (variant==='lesson' && state.page==='check' && !state.baseline && !isMissedTestAnswer(carriedAnswer) &&
      !Object.hasOwn(sampleAnswers,query.get('sample')) && query.get('review')!=='result') {
    const url=new URL(location.href);
    url.hash='';
    history.replaceState(history.state,'',url);
    state.page='lesson';
  }
  document.body.dataset.page = state.page;
  const view = state.page==='practice' ? examSiteView() : memberSiteView(state.page==='check'?'lesson':state.page);
  const returnedScore=state.page==='check' && state.checkIndex>=exercises.length?correctCount():undefined;
  const back = originView ? '<a class="study-return" href="' + originHref(returnedScore) + '">← '+studyT('Back to Dashboard','Вернуться в кабинет')+'</a>' : '';
  app.innerHTML = '<div class="workspace">' + back + '<main class="study-main" id="student-screen">' + view + '</main></div>';
  if (variant==='review') refreshFollowup();
  if (['lesson','check'].includes(state.page) && linkedLessonPassage && !state.baseline && !app.querySelector('#m-daily-practice')) revealLessonPassage(lessonPassage.id);
}
window.addEventListener('pageshow',event=>{
  if (event.persisted && state.page==='performance' && !state.baseline) render();
  if (event.persisted) refreshLessonMistakes();
});
function refreshLessonMistakes() {
  if (!courseLesson || state.page!=='lesson' || state.responses.length || state.checkPicked ||
      state.transfer || document.querySelector('.cp-panel,.m-inline-tool')) return;
  const records=grammarMistakes();
  const latest=records[0];
  if (!latest || (latest.id===attemptId && records.length===lessonMistakes.length)) return;
  lessonMistakes=records;
  attemptId=latest.id;
  carriedAnswer=latest.answer;
  rememberAttempt();
  restoreCheck();
  document.dispatchEvent(new Event('claire-lesson-context'));
}
window.addEventListener('storage',event=>{
  if (event.key?.startsWith(missedQuestionPrefix)) refreshLessonMistakes();
  if (event.key===checkKey+attemptId && !sampleCheck && !query.has('review') && state.page==='lesson' && !document.querySelector('.cp-panel,.m-inline-tool')) {
    restoreCheck();
    document.dispatchEvent(new Event('claire-lesson-context'));
  }
  const changed=event.key===lastResultKey || [missedQuestionPrefix,checkKey,resultKey].some(prefix=>event.key?.startsWith(prefix));
  if (changed && state.page==='performance' && !state.baseline && !document.querySelector('.cp-panel,dialog[open]') &&
      !document.querySelector('textarea:focus')) render();
});
function showChat(topic, source, reviewTopic) {
  if (topic === 'performance') {
    if (state.baseline) return;
    if (!dashboardEmpty) {
      window.ClairePanel.open({topic:'test-review',title:studyT('Test review','Разбор теста'),
        context:ChemistryReview.contextLabel(),
        key:'dashboard-chemistry-test-2',trigger:source,reviewTopic});
      return;
    }
    window.ClairePanel.open({topic:'progress', title:studyT('Dashboard','Личный кабинет'), context:studyT('Your practice results','Результаты практики'), trigger:source,
      key:'dashboard-performance-empty', empty:true, practiceHref:progressResource('inline.html',{fresh:1},'#practice')});
    return;
  }
  if (topic === 'general' && ['lesson','check'].includes(state.page) && carriedAnswer) topic='lesson';
  const lesson = topic === 'lesson';
  const videoContext = lesson && Boolean(source?.closest('.m-lesson-dock'));
  const practice = topic === 'practice';
  const title = {practice:studyT('Study Mode · Grammar','Режим обучения · Грамматика'),lesson:courseTitle,performance:studyT('Learning progress','Прогресс обучения'),check:studyT('Quick check','Тренировка'),general:studyT('A2 MasterClass','Курс A2')}[topic] || studyT('A2 MasterClass','Курс A2');
  const context = lesson ? courseTitle : practice ? studyT('Grammar 1 · Question 4 of 55','Грамматика 1 · Вопрос 4 из 55') : topic==='general' ? studyT('HESI A2 MasterClass','Курс HESI A2') : studyT('Subject-verb agreement','Согласование подлежащего и сказуемого');
  const threadContext = practice ? state.answer : lesson ? lessonPassage.id : topic==='general' ? 'HESI A2 MasterClass' : 'Subject-verb agreement';
  const followup = topic==='general' && state.page==='performance' && !state.baseline &&
    !document.body.hasAttribute('data-reminder-preview') &&
    (source?.hasAttribute('data-reminder-open') || (source?.dataset.claireEntry==='global' && dashboardReminderLayout()==='claire'))
    ? dashboardFollowup() : null;
  window.ClairePanel.open({topic, trigger:source, title, context,
    followup: followup && !followup.answer ? followup.example : '',
    returnFocus: followup && source?.closest('.rp-inbox')?.previousElementSibling,
    answer: practice ? state.answer : lesson && !videoContext ? carriedAnswer : undefined,
    attempt: practice ? attemptId : lesson && carriedAnswer && !videoContext ? attemptId : '',
    videoContext,
    passage: lesson ? lessonPassage : null,
    empty:dashboardEmpty,
    key: topic + '/' + threadContext + (dashboardEmpty ? '/empty' : ''),
    heading: practice ? (state.answer === GrammarReview.correct ? GrammarReview.heading() : studyT('Why “' + state.answer + '” doesn’t fit','Почему «'+state.answer+'» не подходит')) : lesson ? lessonPassage.heading : '',
    description: practice ? answerText() : lesson ? lessonPassage.explanation : '',
    lessonHref:lesson ? '' : lessonTarget(),
    quizHref: lesson && !videoContext && isMissedTestAnswer(carriedAnswer) ? '#check' : ''
  });
}
function go(page) {
  if (currentPage() !== page || !location.hash) { location.hash = page; return; }
  state.chat = null; render(); focusPage();
}
function closeLessonPractice() {
  if (state.page==='check') location.hash='lesson-practice-start';
}
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && event.target.closest('#claire-practice')) closeLessonPractice();
});
function focusPage() {
  if (state.page==='check') {
    const section=app.querySelector('.m-check');
    if (!section) return;
    const heading=section?.querySelector('h2,h3');
    if (heading && section) {
      heading.tabIndex=-1;heading.focus({preventScroll:true});
      section.scrollIntoView({block:'start'});
      return;
    }
  }
  const title = document.querySelector('.study-main h1, .study-main [data-page-focus], .study-main h2') || document.querySelector('.study-main');
  title.tabIndex = -1;
  title.focus({preventScroll:true});
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',() => {
  const destination = currentPage();
  const backToLesson = state.page==='check' && destination==='lesson';
  if (destination === 'lesson' && state.page !== 'lesson') state.origin = state.page;
  state.page = destination; state.chat = null;
  if (destination==='check') rememberAttempt();
  render();
  const entry=backToLesson && (app.querySelector('#lesson-practice-start [data-lesson-practice-launch], .m-invite:not([open]) > summary') ||
    app.querySelector('.m-lesson-dock [data-test="lesson-ask"]'));
  if (entry) {entry.focus({preventScroll:true});entry.scrollIntoView({block:'center'});}
  else focusPage();
});
function updateCheck(focusOn) {
  const section=document.querySelector('.cp-practice.m-check, .cp-log .claire-lesson-practice.m-check') || app.querySelector('.m-check');
  if (!section) return;
  section.innerHTML=checkView(section.matches('.cp-practice, .m-chat-practice, .claire-lesson-practice'));
  const next=section.querySelector(focusOn);
  if (next) {
    if (!next.matches('button,a,input,summary')) next.tabIndex=-1;
    next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'});
  }
}
function startPanelPractice(topic, kind='test') {
  if (kind==='test') preparePractice();
  const here=new URL(location.href);
  here.searchParams.set('attempt',attemptId);
  history.replaceState(history.state,'',here);
  history.pushState({...history.state,clairePractice:topic,clairePracticeKind:kind,claireExample:null},'',here);
  ClairePanel.showPractice(kind);
}
function refreshDashboardAfterPractice(focus) {
  if (state.page!=='performance') return;
  render();
  if (focus) app.querySelector('.m-grammar-practice-result a')?.focus({preventScroll:true});
}
function restorePanelPractice(topic) {
  const kind = history.state?.clairePracticeKind || 'test';
  if (topic!=='lesson' || lessonPracticeKind()!==kind) return;
  if (!document.querySelector('.cp-panel')) {
    const trigger=app.querySelector('[data-do="lesson-practice"], [data-test="lesson-ask"]');
    if (!trigger) return;
    showChat(topic,trigger);
  }
  ClairePanel.showPractice(kind);
}
window.addEventListener('popstate',event=>{
  if (event.state?.clairePractice) restorePanelPractice(event.state.clairePractice);
  else ClairePanel.backToChat();
  if ((!event.state?.clairePractice && (state.page!=='check' || currentPage()!=='check')) || state.checkIndex!==exercises.length) return;
  const id=event.state?.claireExample===attemptId && Object.hasOwn(transferItems,event.state.exercise) ? event.state.exercise : '';
  if (id===(state.transfer || '')) return;
  state.transfer=id;state.transferChoice='';state.checkPicked='';keepCheck();
  updateCheck(id?'#transfer-title':'[data-do="start-transfer"]');
});
function focusAfter(selector) {
  const item = app.querySelector(selector);
  if (item) { item.tabIndex = -1; item.focus(); }
}
function preparePractice() {
  if (Object.hasOwn(transferItems,state.transfer)) {
    state.transfer='';state.transferChoice='';state.checkPicked='';keepCheck();
  }
}
document.addEventListener('click',event=>{
  const link=event.target.closest('#app a[href="#check"]');
  if (!link || link.hasAttribute('data-resume-check') || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  preparePractice();
},true);
document.addEventListener('change', event => {
  if (event.target.name==='quick-answer' && event.target.closest('.m-check')) {
    state.checkPicked=event.target.value;keepCheck();
    const submit=event.target.closest('.m-check').querySelector('[data-do="'+event.target.dataset.choice+'"]');
    if (submit) submit.disabled=false;
    return;
  }
  if (event.target.name !== 'answer' || !app.contains(event.target)) return;
  state.pending = event.target.value;
  app.querySelector('[data-do="submit-answer"]').disabled = false;
  app.querySelectorAll('.option').forEach(el => el.classList.toggle('selected',el.contains(event.target)));
});
document.addEventListener('click',event => {
  if (!app.contains(event.target) && !event.target.closest('.cp-practice, .cp-panel .claire-lesson-practice')) return;
  const route = event.target.closest('a[href^="#"]')?.getAttribute('href').slice(1);
  if (Object.hasOwn(screens,route) && !event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    go(route);
    return;
  }
  const target = event.target.closest('[data-do]');
  if (!target) return;
  const action = target.dataset.do, value = target.dataset.value;
  switch (action) {
    case 'coach-choice':
      state.coachChoice = value; render(); focusAfter('.coach-feedback'); break;
    case 'beta-explain': state.betaExplained = true; render(); break;
    case 'beta-chat': state.betaExplained = true; state.betaChat = true; render(); break;
    case 'chat': showChat(value,target); break;
    case 'lesson-practice': {
      const kind = lessonPracticeKind();
      if (!kind) break;
      showChat('lesson',target);
      if (document.querySelector('.cp-panel')) startPanelPractice('lesson',kind);
      break;
    }
    case 'explain':
      if (state.baseline) { state.betaExplained = true; render(); break; }
      if (variant === 'inline' || state.guided) {
        state.explained = true; rememberExamAnswer(); render(); focusAfter('#inline-answer');
      } else { showChat('practice',target); }
      break;
    case 'length':
      state.length = value;
      if (state.explained && state.page === 'practice') rememberExamAnswer();
      render();
      app.querySelector((state.chat ? '.chat-panel' : '.inline-answer') + ' [data-value="' + value + '"]')?.focus({preventScroll:true});
      break;
    case 'retry':
      window.ClairePanel?.close(false);
      attemptId = newAttemptId(); rememberAttempt(true);
      recordedMistake=false;
      examUi.feedback='';
      examUi.followupDraft='';
      state.responses = []; state.checkIndex = 0; state.transfer = '';state.transferChoice='';state.checkPicked='';
      state.coachChoice = ''; state.length = 'short';
      state.pending = ''; state.answer = ''; state.explained = false; state.chat = null; state.betaExplained = false; state.betaChat = false;
      window.ClairePanel?.clear('practice/');
      render(); app.querySelector('input[name="answer"]').focus(); break;
    case 'submit-answer':
      if (!submitTestAnswer()) break;
      render(); focusAfter('.rationale'); break;
    case 'guided':
      state.guided = true; state.explained = true; state.origin = 'practice';
      if (state.answer !== GrammarReview.selected) window.ClairePanel?.clear('practice/');
      state.answer = GrammarReview.selected;
      go('practice'); break;
    case 'excerpt':
      if (state.page==='lesson') revealLessonPassage(lessonPassage.id,true);
      else location.href=lessonTarget();
      break;
    case 'check-choice':
      if (state.responses[state.checkIndex] || !exercises[state.checkIndex]?.choices.includes(state.checkPicked)) break;
      state.responses[state.checkIndex]=state.checkPicked;state.checkPicked='';keepCheck();updateCheck('.rationale');break;
    case 'next-check':
      if (!exercises[state.checkIndex] || !state.responses[state.checkIndex]) break;
      state.checkIndex++; keepCheck();
      if (state.checkIndex===exercises.length) recordResult();
      updateCheck('.paper h2');break;
    case 'restart-check': {
      if (query.get('review')==='result') {
        query.delete('review');
        const here=new URL(location.href);here.searchParams.delete('review');history.replaceState(null,'',here);
      }
      state.transfer='';state.transferChoice='';state.checkPicked='';state.responses=[];state.checkIndex=0;keepCheck();updateCheck('.paper h2');break;
    }
    case 'finish-practice':
      if (document.querySelector('.cp-log .claire-lesson-practice')) ClairePanel.close();
      else if (document.querySelector('.cp-practice')) { ClairePanel.close(); document.dispatchEvent(new Event('claire-lesson-context')); }
      else if (app.querySelector('.m-lesson-log .claire-lesson-practice')) document.dispatchEvent(new Event('claire-inline-practice-finish'));
      else closeLessonPractice();
      break;
    case 'close-practice':
      closeLessonPractice();
      break;
    case 'start-transfer':
      if (!Object.hasOwn(transferItems,value)) break;
      state.transfer=value;state.transferChoice='';state.checkPicked='';keepCheck();
      if (state.page==='lesson' && app.querySelector('.m-lesson-log .claire-lesson-practice.m-check')) updateCheck('#transfer-title');
      else if ((state.page==='check' || history.state?.clairePractice) && state.checkIndex===exercises.length) {
        history.pushState({...history.state,claireExample:attemptId,exercise:value},'',location.href);
        updateCheck('#transfer-title');
      } else go('check');
      break;
    case 'close-transfer':
      if (history.state?.claireExample===attemptId) history.back();
      else {state.transfer='';state.transferChoice='';state.checkPicked='';keepCheck();updateCheck('[data-do="start-transfer"]');}
      break;
    case 'transfer-choice':
      if (state.transferChoice || !transferItems[state.transfer]?.words.includes(state.checkPicked)) break;
      state.transferChoice=state.checkPicked;state.checkPicked='';keepCheck();
      updateCheck('.check-transfer [role="status"]');break;
    case 'transfer-again':
      state.transferChoice='';state.checkPicked='';keepCheck();updateCheck('.check-transfer input');break;
  }
});
render();
const dailyPractice = app.querySelector('#m-daily-practice');
if (dailyPractice && ['#m-daily-practice','#passage-'+lessonPassage.id].includes(location.hash)) {
  if (location.hash !== '#m-daily-practice') history.replaceState(history.state,'','#m-daily-practice');
  requestAnimationFrame(() => {
    const toolbar = document.querySelector('.ws-bar');
    const bounds = dailyPractice.getBoundingClientRect();
    const top = dailyPractice.classList.contains('m-lesson-dock')
      ? Math.max(0, bounds.bottom + window.scrollY - window.innerHeight + 16)
      : bounds.top + window.scrollY - (toolbar?.offsetHeight || 0) - 12;
    window.scrollTo(0, top);
  });
}
if (state.page==='lesson' && (trainingPreview || withoutTrainingPreview) && !history.state?.clairePractice &&
    ['#lesson-practice-start','#m-lesson-tool'].includes(location.hash)) {
  const previewTool=app.querySelector('#m-lesson-tool');
  if (previewTool) requestAnimationFrame(()=>{
    const bottom=previewTool.getBoundingClientRect().bottom+window.scrollY;
    window.scrollTo(0,Math.max(0,bottom-window.innerHeight+18));
  });
}
if (state.page==='check') requestAnimationFrame(focusPage);
if (history.state?.clairePractice && !state.baseline) {
  restorePanelPractice(history.state.clairePractice);
} else if (dashboardPractice && requestedAttempt === previousMiss?.id && lessonPracticeKind()==='test') {
  query.delete('startPractice');
  const here = new URL(location.href);
  here.searchParams.delete('startPractice');
  history.replaceState(history.state,'',here);
  app.querySelector('[data-lesson-practice-launch]')?.click();
} else if (variant==='companion' && state.page==='practice' && !state.baseline &&
    ['open-tutor','flag-explanation'].includes(query.get('sample'))) {
  document.addEventListener('DOMContentLoaded',()=>{
    const trigger=app.querySelector('[data-do="explain"]');
    if (!trigger) return;
    showChat('practice',trigger);
    if (query.get('sample')==='flag-explanation') ClairePanel.reportOpening();
  },{once:true});
}
if (variant === 'review' && !state.baseline && (query.get('reopen') === '1' || /^[0-3]$/.test(query.get('score') || ''))) {
  const requested = document.querySelector(query.get('focus')==='daily' ? '.dc-daily-link' : '.m-grammar-practice-result a');
  const reviewEntries = document.querySelectorAll('.dc-card [data-target], .m-review-cta [data-do="chat"], .m-test-review .cr-toggle, .m-review-empty a');
  const visibleReview = [...reviewEntries].find(entry=>!entry.closest('[hidden]'));
  const target = requested && !requested.closest('[hidden]') ? requested :
    visibleReview || document.querySelector('.dc-tabbed [data-dc-tab][aria-selected="true"]');
  if (target) {
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  }
}
