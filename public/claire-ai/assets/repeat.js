'use strict';

// Stable IDs keep an exercise recognizable across languages, layouts and visits.
const exerciseIds = ['and', 'nor-singular', 'nor-plural'];
const similarIds = ['and-bake', 'nor-past', 'either'];
const followupKey = 'ybg.claire.next-session.neither-nor.v1';

function buildReviewItems() {
  const t = studyT;
  const and = t('Two subjects joined by and', 'Два подлежащих с and');
  const nor = t('The subject after nor', 'Подлежащее после nor');
  const between = t('Words between the subject and verb', 'Слова между подлежащим и глаголом');
  const src = t('Lesson 8‑1','Урок 8‑1');
  const lesson = (title,stem,translation,words,key,reason) => ({title,stem,translation,words,key,reason,source:src});
  const bank = {
    'and-bake': lesson(and,'Rick and Tanya ___ a cake.','Рик и Таня пекут торт.',['bake','bakes'],'bake',
      t('Rick and Tanya are both baking. Two people take “bake”.','Пекут двое, Рик и Таня. С подлежащим во множественном числе нужен глагол bake.')),
    'nor-past': lesson(nor,'Neither Rick nor Tanya ___ particularly fond of baking.','Ни Рик, ни Таня не особенно любили печь.',['was','were'],'was',
      t('Tanya is closest to the verb. Use the singular past form “was”.','Ближе к глаголу стоит Tanya. Для одного человека в прошедшем времени нужна форма was.')),
    either: lesson(t('The subject closest to the verb','Ближайшее к глаголу подлежащее'),'Either the sweets or the cake ___ served for dinner.','К ужину подают либо сладости, либо торт.',['is','are'],'is',
      t('The cake is closest to the verb. It takes “is”.','После or стоит the cake. Это единственное число, поэтому подходит is.')),
    later: lesson(between,'The cake, as well as several other sweets, ___ a gift for Rick’s mom.','Торт, как и другие сладости, был подарком для мамы Рика.',['was','were'],'was',
      t('The subject is the cake. The words after “as well as” describe what came with it.','Подлежащее здесь the cake. Оборот as well as several other sweets уточняет, что ещё подарили.')),
    'grammar-q4': {title:t('The verb in “the client ___ going”','Глагол в «the client ___ going»'),source:t('Grammar test 1 · Question 4','Грамматика · Тест 1 · Вопрос №4'),
      stem:GrammarReview.stem,translation:GrammarReview.translation,words:GrammarReview.options,key:GrammarReview.correct,reason:GrammarReview.explanation(GrammarReview.correct)},
    bonding: ChemistryReview.repeatItem(10)
  };
  for (const n of [11,12,17]) bank['chem-q'+n]=ChemistryReview.repeatItem(n);
  exercises.forEach((item,i) => {
    const title=[and,t('Neither Rick nor Tanya · singular','Neither Rick nor Tanya · единственное число'),
      t('Neither Tanya nor her sisters · plural','Neither Tanya nor her sisters · множественное число')][i];
    bank[exerciseIds[i]] = lesson(title,item.stem,item.translation,item.choices,item.correct,item.reason);
  });
  return bank;
}

function readLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeLocal(key,value) {
  try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; }
}

function tomorrowPrompt() {
  return studyT('Ask me about this again tomorrow','Спроси меня об этом завтра');
}
function followupExercise(passage) {
  if (passage==='neither') return 'nor-plural';
  if (passage==='agreement') return 'nor-past';
  return '';
}
function validFollowup(example) {
  return example==='nor-plural' || example==='nor-past';
}
function plannedFollowup() {
  const record=readLocal(followupKey);
  return validFollowup(record?.example) && Number.isFinite(record.due) ? record : null;
}
function scheduleFromChat(question,passage) {
  const when=/(завтра|на следующем занятии|tomorrow|next (?:study )?session)/i;
  const ask=/(спроси|проверь меня|давай повторим|попроси меня|напомни|давай верн[её]мся|ask me|quiz me|let['’]s (?:revisit|review)|remind me)/i;
  if (!when.test(question) || !ask.test(question) || /(?:\b(?:don['’]t|do not|not to)\b|не\s+(?:надо|нужно|хочу|напоминай|спрашивай|проверяй|повторяй))/i.test(question)) return '';
  const example=followupExercise(passage) || (/\bneither\b|\bnor\b/i.test(question)?'nor-plural':'');
  if (!example) return studyT('This preview has a reminder for “neither … nor”. Open that example in lesson 8‑1 to try it.','В макете можно поставить напоминание для neither … nor. Откройте этот пример в уроке 8‑1.');
  const due=new Date().setHours(24,0,0,0);
  const current=plannedFollowup();
  if (current?.due!==due || current.example!==example) {
    if (!writeLocal(followupKey,{example,due,answer:''})) return studyT('I couldn’t add the question to your next session on this device.','На этом устройстве не удалось добавить вопрос к следующему занятию.');
    refreshFollowup();
    document.dispatchEvent(new Event('claire-followup-change'));
  }
  try { sessionStorage.removeItem(previewAnswerKey(example)); } catch {}
  return studyT('Tomorrow you’ll find a new question about “neither … nor” on your dashboard.','Завтра в кабинете появится новый вопрос про neither … nor.');
}
function dashboardFollowup() {
  if (query.get('session')==='today') return null;
  const plan=plannedFollowup();
  if (query.get('session')==='next') {
    const example=previewFollowupExample();
    let answer='';
    try {
      answer=sessionStorage.getItem(previewAnswerKey(example)) || '';
      if (answer==='closed') return null;
    } catch {}
    return {example,answer};
  }
  if (!plan || plan.closed || plan.due>Date.now() || (plan.answeredAt && new Date(plan.answeredAt).toDateString()!==new Date().toDateString())) return null;
  return plan;
}
function previewFollowupExample() {
  const shared=query.get('example');
  return validFollowup(shared) ? shared : plannedFollowup()?.example || 'nor-plural';
}
function previewAnswerKey(example) {
  return followupKey+'.preview.'+example+'.'+(plannedFollowup()?.due || new Date().toDateString());
}
function resetPreviewFollowup() {
  if (query.get('session')!=='next') return;
  try { sessionStorage.removeItem(previewAnswerKey(previewFollowupExample())); } catch { return; }
  refreshFollowup();
}
function followupQuestion(followup) {
  const item=transferItems[followup.example];
  const answer=item.words.includes(followup.answer) ? followup.answer : '';
  const correct=answer===item.key;
  const passage=followup.example==='nor-plural'?'agreement':'neither';
  const lessonLink=memberUrl('lesson',{section:passage})+'#passage-'+passage;
  const actions=answer ? '<div class="m-followup-actions">'+
    (correct?'':'<a class="rp-lesson" href="'+esc(lessonLink)+'">'+studyT('Review the rule in the lesson','Посмотреть правило в уроке')+'</a>')+
    '<button type="button" data-dismiss-followup class="rp-done">'+studyT('Done','Готово')+'</button></div>' : '';
  const feedback=answer ? '<div class="m-followup-feedback" role="status" tabindex="-1"><strong>'+
    (correct ? studyT('Correct','Верно') : studyT('Your answer: ','Ваш ответ — ')+esc(answer)+studyT('. The correct answer is ','. Правильный ответ — ')+esc(item.key))+
    '</strong><p>'+esc(item.reason)+'</p></div>' : '';
  return '<div class="m-followup-body rp-exercise"><h3 id="m-followup-title">'+
    studyT('Review “neither … nor”','Повторение neither … nor')+'</h3>'+(answer?'':'<p>'+studyT('Which verb fits here?', 'Какая форма глагола подходит?')+'</p>')+
    '<blockquote lang="en">'+esc(item.stem).replace('___',answer?'<strong>'+esc(item.key)+'</strong>':'___')+'</blockquote>'+
    '<div class="m-followup-choices" role="group" aria-labelledby="m-followup-title">'+item.words.map(word=>
      '<button type="button" data-answer-followup="'+esc(word)+'"'+(answer?' disabled':'')+
      (answer && word===item.key?' class="is-correct"':word===answer?' class="is-wrong"':'')+'><span lang="en">'+esc(word)+'</span>'+(answer===word?' <small>'+studyT('Your answer','Ваш ответ')+'</small>':'')+'</button>').join('')+'</div>'+feedback+actions+'</div>';
}
function answerFollowup(word) {
  const current=dashboardFollowup();
  if (!current || current.answer || !transferItems[current.example].words.includes(word)) return false;
  if (query.get('session')==='next') {
    try { sessionStorage.setItem(previewAnswerKey(current.example),word); } catch { return false; }
  } else if (!writeLocal(followupKey,{...current,answer:word,answeredAt:Date.now()})) return false;
  refreshFollowup();
  return true;
}
function refreshFollowup() {
  if (variant==='review' && !document.body.hasAttribute('data-reminder-preview')) {
    document.dispatchEvent(new Event('claire-dashboard-reminder'));
  }
}
function dismissFollowup() {
  const current=dashboardFollowup();
  if (!current?.answer) return;
  if (query.get('session')==='next') {
    try { sessionStorage.setItem(previewAnswerKey(current.example),'closed'); } catch { return; }
  } else if (!writeLocal(followupKey,{...current,closed:true})) return;
  refreshFollowup();
}
function dashboardReminderLayout() {
  const layout = ClaireRoutes.reminder();
  return layout === 'card' && !document.querySelector('#app .dc-card') ? 'claire' : layout;
}
window.addEventListener('storage',event=>{if(event.key===followupKey) refreshFollowup();});
window.addEventListener('pageshow',refreshFollowup);
document.addEventListener('visibilitychange',()=>{if(!document.hidden) refreshFollowup();});
