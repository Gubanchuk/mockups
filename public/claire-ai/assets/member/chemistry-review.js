'use strict';

// The 15 Nov review is QA attempt 6474168. The four-mistake demo uses individual answers
// from attempt 6474106; the remaining 26 questions are counted as correct in this demo.
// Keys and stems: reference/a2-practice-test-sources/extracted/Chemistry FINAL.doc - proofread.txt, set b.
window.ChemistryReview = (() => {
  const fourMistakes = ['four-mistakes','6474106'].includes(new URLSearchParams(location.search).get('chemAttempt'));
  const sampleParam = fourMistakes ? 'four-mistakes' : '';
  const currentAttempt = sampleParam || '6474168';
  const topics = [{id:'bonding', lesson:3, hint:fourMistakes ?
    ['Compare the bonds within a molecule with the attraction between particles.', 'Сравните связи внутри молекулы с притяжением между частицами.'] :
    ['This question asks what holds the salt crystal together.', 'В этом вопросе нужно определить, что удерживает частицы в кристалле соли.']},
    {id:'molar', lesson:6, hint:['Count the atoms on both sides of the reaction.', 'Сосчитайте атомы каждого элемента слева и справа от стрелки.']}];
  const salt = {
    number:10, topic:'bonding',
    title:['Type of compound in NaCl','Тип соединения NaCl'],
    stem:['NaCl (sodium chloride, table salt) is what?', 'К какому типу соединений относится NaCl (поваренная соль)?'],
    choices:[['Hydrophobic','Гидрофобное'],['Acidic','Кислотное'],['Ionic','Ионное'],['Covalent','Ковалентное']],
    chosen:fourMistakes ? 0 : 3, correct:2,
    why:fourMistakes ? ['Hydrophobic means that a substance repels water. Table salt dissolves in water. Its crystal is held together by the attraction between Na⁺ and Cl⁻ ions.',
      'Гидрофобное вещество отталкивает воду. Поваренная соль растворяется в воде. Её кристалл удерживает притяжение ионов Na⁺ и Cl⁻.'] :
      ['NaCl contains positively charged sodium ions (Na⁺) and negatively charged chloride ions (Cl⁻). Their attraction holds the crystal together. In a covalent bond, atoms share electrons.',
      'В кристалле NaCl притягиваются положительные ионы натрия (Na⁺) и отрицательные ионы хлора (Cl⁻). Это ионная связь. При ковалентной связи у атомов есть общие электронные пары.']
  };
  const questions = [salt,
    {number:11, topic:'bonding',title:['Bonds in CO₂, H₂O and HCl','Связи в CO₂, H₂O и HCl'],stem:['What kind of bond do CO₂, H₂O and HCl all contain?', 'Какая связь есть в CO₂, H₂O и HCl?'],
      choices:[['Peptide','Пептидная'],['Covalent','Ковалентная'],['Ionic','Ионная'],['Hydrogen','Водородная']], chosen:0, correct:1,
      why:['Within each of these molecules, atoms of nonmetals share electrons. A peptide bond joins amino acids.', 'В каждой из этих молекул атомы неметаллов образуют общие электронные пары. Пептидная связь соединяет аминокислоты.']},
    {number:12, topic:'molar',title:['Balancing a reaction','Коэффициенты реакции'],stem:['Balance the reaction C₁₀H₈ + 12 O₂ → ___ CO₂ + ___ H₂O.', 'Расставьте коэффициенты в уравнении C₁₀H₈ + 12 O₂ → ___ CO₂ + ___ H₂O.'],
      choices:[['1 CO₂ and 12 H₂O','1 CO₂ и 12 H₂O'],['5 CO₂ and 12 H₂O','5 CO₂ и 12 H₂O'],['10 CO₂ and 4 H₂O','10 CO₂ и 4 H₂O'],['10 CO₂ and 8 H₂O','10 CO₂ и 8 H₂O']],chosen:0, correct:2,
      why:['Ten carbon atoms require 10 CO₂. Eight hydrogen atoms require 4 H₂O. This also gives 24 oxygen atoms on each side.', 'Из десяти атомов углерода получается 10 CO₂, а из восьми атомов водорода — 4 H₂O. Получается по 24 атома кислорода с каждой стороны.']},
    {number:17, topic:'bonding',title:['Properties of the water molecule','Свойства молекулы воды'],stem:['Which characteristic of the water molecule is responsible for the formation of hydrogen bonds?', 'Какое свойство молекулы воды позволяет ей образовывать водородные связи?'],
      choices:[['Covalent bond','Ковалентная связь'],['Polarity','Полярность'],['Absence of metal','Отсутствие металла'],['High surface tension','Высокое поверхностное натяжение']],chosen:0, correct:1,
      why:['The oxygen end of a water molecule has a partial negative charge. It attracts the partially positive hydrogen of a nearby water molecule.', 'У атома кислорода в молекуле воды частичный отрицательный заряд. Он притягивает частично положительный атом водорода соседней молекулы.']}
  ];
  const missed = fourMistakes ? questions : [salt];

  const local = pair => ClaireLocale.t(...pair);
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const sectionIndex = A2_COURSE.sections.findIndex(section => section.id === 'chemistry');
  const courseSection = A2_COURSE.sections[sectionIndex];
  const test = A2_COURSE.practiceTests.find(item => item.name === 'A2 Chemistry Practice Test 2');

  function groups() {
    return topics.map(topic => ({...topic, questions:missed.filter(q => q.topic === topic.id)}))
      .filter(topic => topic.questions.length);
  }
  function topicName(topic) {
    return ClaireLocale.t(courseSection.lessons[topic.lesson], window.A2_COURSE_RU?.sections.chemistry[1][topic.lesson]);
  }
  function countText(count, english, russian) {
    const form = new Intl.PluralRules('ru').select(count);
    return count+' '+ClaireLocale.t(english[count === 1 ? 0 : 1], russian[form === 'one' ? 0 : form === 'few' ? 1 : 2]);
  }
  const questionName = n => ClaireLocale.t('Question '+n, 'Вопрос №'+n);
  const answerLabel = (q,index) => 'ABCD'[index]+' · '+local(q.choices[index]);
  function repeatItem(number) {
    const q=questions.find(q=>q.number===Number(number));
    if (!q) return null;
    const words=q.choices.map(choice=>choice[0].toLowerCase());
    return {title:local(q.title), source:ClaireLocale.t('Chemistry test 2','Химия · Тест 2')+' · '+questionName(q.number),
      stem:local(q.stem), words, key:words[q.correct], labels:Object.fromEntries(words.map((id,i)=>[id,local(q.choices[i])])),
      reason:q.number===10 ? ClaireLocale.t('Na⁺ and Cl⁻ attract each other because they have opposite charges. This is an ionic bond.',
        'Ионы Na⁺ и Cl⁻ притягиваются, поскольку имеют противоположные заряды. Это ионная связь.') : local(q.why)};
  }

  function title() {
    return ClaireLocale.t(test.name, 'Практический тест по химии A2 №2');
  }
  function summary() {
    const total=30, correct=total-missed.length;
    return ClaireLocale.t(correct+' of '+total+' correct',correct+' из '+total+' верно')+' · '+
      countText(missed.length,['mistake','mistakes'],['ошибка','ошибки','ошибок']);
  }
  function contextLabel() {
    return fourMistakes ? ClaireLocale.t('Sample attempt','Пример попытки') : ClaireLocale.t('November 15 attempt', 'Попытка 15 ноября');
  }
  function guideReason() {
    return fourMistakes ? ClaireLocale.t('You chose “Hydrophobic”. What holds Na⁺ and Cl⁻ together in a salt crystal?', 'Вы выбрали «Гидрофобное». Что удерживает ионы Na⁺ и Cl⁻ в кристалле соли?') :
      ClaireLocale.t('You chose “Covalent” for table salt. Look at the charges on Na⁺ and Cl⁻.', 'В вопросе о соли вы выбрали ковалентную связь. Обратите внимание на заряды Na⁺ и Cl⁻.');
  }
  function topicNames() {
    return groups().map(topicName).join(', ');
  }
  function questionHtml(q) {
    return '<li class="cr-question" data-number="'+q.number+'"><h4>'+questionName(q.number)+'</h4>'+
      '<p class="cr-stem">'+esc(local(q.stem))+'</p><dl class="answer-comparison cr-answers"><div class="answer-wrong"><dt>'+ClaireLocale.t('Your answer','Ваш ответ')+'</dt><dd>'+esc(answerLabel(q,q.chosen))+'</dd></div>'+
      '<div class="answer-right"><dt>'+ClaireLocale.t('Correct answer','Верный ответ')+'</dt><dd>'+esc(answerLabel(q,q.correct))+'</dd></div></dl>'+
      '<p class="cr-explanation">'+esc(local(q.why))+'</p>'+(typeof sourceReportButton==='function'?sourceReportButton('test-review'):'')+'</li>';
  }
  function questionTarget(target) {
    const question=missed.find(q=>'q'+q.number===target || q.topic===target) || missed[0];
    return question ? 'q'+question.number : '';
  }
  function reviewNavigation(index) {
    if (missed.length<2) return '';
    const label=ClaireLocale.t('Choose a question','Выберите вопрос');
    if (missed.length<=6) {
      const buttons=missed.map((item,i)=>{
        const title=esc(questionName(item.number)+' · '+local(item.title));
        return '<button type="button" data-review-go="q'+item.number+'" aria-label="'+title+'" title="'+title+'"'+
          (i===index?' aria-current="true"':'')+'>№'+item.number+'</button>';
      }).join('');
      return '<div class="cr-navigation" role="group" aria-labelledby="cr-nav-title"><p id="cr-nav-title">'+label+'</p><div class="cr-shortcuts">'+buttons+'</div></div>';
    }
    const options=missed.map((item,i)=>'<option value="q'+item.number+'"'+(i===index?' selected':'')+'>'+esc(questionName(item.number)+' · '+local(item.title))+'</option>').join('');
    const step=(item,direction,text)=>'<button type="button" data-review-step="'+direction+'"'+(item?' data-review-go="q'+item.number+'"':' disabled')+'>'+
      (direction==='prev'?icon('back'):'')+text+(direction==='next'?icon('arrow'):'')+'</button>';
    return '<div class="cr-navigation"><label id="cr-nav-title" for="cr-choose">'+label+'</label><select id="cr-choose" data-review-select>'+options+'</select>'+
      '<div class="cr-paging">'+step(missed[index-1],'prev',ClaireLocale.t('Previous','Назад'))+
      '<span>'+ClaireLocale.t('Mistake '+(index+1)+' of '+missed.length,'Ошибка '+(index+1)+' из '+missed.length)+'</span>'+
      step(missed[index+1],'next',ClaireLocale.t('Next','Дальше'))+'</div></div>';
  }
  function reviewHtml(target) {
    const i=missed.findIndex(q=>'q'+q.number===target);
    const q=missed[i];
    if (!q) return '';
    const group=topics.find(g=>g.id===q.topic);
    const lessonUrl='https://www.beta.yourbestgrade.com/a2/posts/chemistry-'+(sectionIndex+1)+'-'+(group.lesson+1);
    const lesson='<a class="cr-lesson" href="'+lessonUrl+'" target="_blank" rel="noopener noreferrer">'+esc(ClaireLocale.t('Review the lesson: ','Повторить урок «')+topicName(group)+ClaireLocale.t('','»'))+' <span aria-hidden="true">↗</span></a>';
    return '<section class="cr-topic cr-active" data-topic="'+group.id+'">'+reviewNavigation(i)+'<p class="cr-topic-name">'+esc(topicName(group))+'</p>'+
      '<ol class="cr-items">'+questionHtml(q)+'</ol>'+lesson+'</section>';
  }

  function cardTopics() {
    return groups().map(g=>({id:g.id,name:topicName(g),count:countText(g.questions.length,['question','questions'],['вопрос','вопроса','вопросов']),numbers:g.questions.map(q=>q.number)}));
  }
  const hasTarget = target => missed.some(q=>target===q.topic || target==='q'+q.number);
  const questionNumber = /(?:[№#]\s*|(?:question|вопрос[а-яё]*)\s*[№#]?\s*)(\d+)/iu;
  function targetFor(question, fallbackTopic) {
    const number = String(question).match(questionNumber)?.[1];
    if (number) return hasTarget('q'+number) ? 'q'+number : null;
    const named = [[10,/nacl|table salt|соль|соли|поваренн/iu],[11,/peptide|пептид|hcl/iu],
      [12,/balanc|coefficient|коэффициент|уравнени/iu],[17,/hydrogen bond|полярност|водородн[а-яё ]*связ/iu]].find(([,pattern])=>pattern.test(question));
    if (named && hasTarget('q'+named[0])) return 'q'+named[0];
    if (hasTarget(fallbackTopic)) return fallbackTopic;
    return missed.length===1 ? 'q'+missed[0].number : null;
  }
  function relevantQuestions(target) {
    return hasTarget(target) ? missed.filter(q=>q.topic===target || 'q'+q.number===target) : missed;
  }
  function prompts(target) {
    const [first] = relevantQuestions(target);
    if (!fourMistakes) return [ClaireLocale.t('Why is NaCl ionic?','Почему NaCl — ионное соединение?'),ClaireLocale.t('Which answer did I choose?','Какой ответ я выбрал?')];
    return [ClaireLocale.t('Explain question '+first.number,'Объясни вопрос №'+first.number),
      ClaireLocale.t('Which answer did I choose in question '+first.number+'?','Какой ответ я выбрал в вопросе №'+first.number+'?')];
  }
  function reply(question, topicId) {
    const text=String(question).toLowerCase(), target=targetFor(text,topicId);
    const available=relevantQuestions(target);
    if (questionNumber.test(text) && !target) return ClaireLocale.t('That question is not in this review. Choose a question above.', 'Этого вопроса нет в разборе. Выберите вопрос из списка выше.');
    if (/откуда|учитыва|результат|where|source|which test|какой тест/.test(text)) return contextLabel()+'. '+summary();
    if (available.length>1) return ClaireLocale.t('Choose the number of the question to review.', 'Выберите номер вопроса, который хотите разобрать.');
    const [q]=available;
    if (/which answer did i|my answer|my choice|я выбрал|мой ответ/.test(text))
      return ClaireLocale.t('Your answer was '+answerLabel(q,q.chosen)+'. The key is '+answerLabel(q,q.correct)+'.','Ваш ответ — '+answerLabel(q,q.chosen)+'. Верный ответ — '+answerLabel(q,q.correct)+'.');
    return local(q.why);
  }
  return {title, summary, contextLabel, guideReason, currentAttempt, sampleParam, topicNames, reviewHtml, questionTarget, cardTopics, targetFor, prompts, reply, hasTarget, repeatItem};
})();
