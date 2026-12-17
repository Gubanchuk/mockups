window.ClaireCards = (() => {
  const t = (en,ru) => ClaireLocale.t(en,ru);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const designs = {
    guide: {name:'Совет Клэр',banner:'Сразу предлагает одну тему и объясняет почему.',progress:'Первой идёт тема, которую Клэр советует повторить.'},
    balance: {name:'По темам',banner:'Показывает, сколько ошибок в каждой теме.',progress:'Выберите тему, чтобы открыть вопросы с ошибками.'},
    sheet: {name:'По вопросам',banner:'Позволяет перейти сразу к конкретной ошибке.',progress:'Собирает номера вопросов под названиями тем.'}
  };
  function data() {
    const topics=ChemistryReview.cardTopics().sort((a,b)=>b.numbers.length-a.numbers.length);
    return {topics, title:ChemistryReview.title(), summary:ChemistryReview.summary()};
  }
  function ask(more, daily) {
    const label = daily ? t('Review test mistakes','Разобрать ошибки') :
      more ? t('Review with Claire','Разобрать с Клэр') : t('Ask Claire','Спросить Клэр');
    return '<button type="button" class="claire-launch" data-target="ask">'+ClaireMark+'<span>'+label+'</span></button>';
  }
  const pathArrow='<span class="dc-arrow" aria-hidden="true">›</span>';
  function guide(d) {
    const first=d.topics[0], number=first.numbers[0];
    const why=ChemistryReview.guideReason();
    return '<div class="dc-guide-lead"><div class="dc-fraction" aria-hidden="true"><b>№'+number+'</b></div><div><div class="dc-overline">'+t('Missed test question','Ошибка в тесте')+'</div><h3>'+esc(first.name)+'</h3><p>'+why+'</p>'+
      '<button type="button" class="dc-start" data-target="q'+number+'">'+t('Review question '+number,'Разобрать вопрос №'+number)+' '+pathArrow+'</button></div></div>';
  }
  function balance(d) {
    const rows=d.topics.slice(0,3).map(g=>'<button type="button" class="dc-stat-row" data-target="'+g.id+'"><span class="dc-stat-label"><strong>'+esc(g.name)+'</strong><b>'+esc(g.count)+'</b>'+pathArrow+'</span></button>').join('');
    return '<div class="dc-chart"><h3>'+t('Mistakes by topic','Ошибки по темам')+'</h3>'+rows+'</div>';
  }
  function numberButton(number) {
    return '<button type="button" class="dc-number" aria-label="'+t('Review question '+number,'Разобрать вопрос №'+number)+'" data-target="q'+number+'"><span aria-hidden="true">№</span>'+number+'</button>';
  }
  function sheet(d,place) {
    const numbers=d.topics.flatMap(g=>g.numbers).sort((a,b)=>a-b).slice(0,4);
    const grouped=d.topics.map(g=>{
      const shown=g.numbers.filter(n=>numbers.includes(n));
      return shown.length ? '<div class="dc-question-group"><strong>'+esc(g.name)+'</strong><div class="dc-number-list">'+shown.map(numberButton).join('')+'</div></div>' : '';
    }).join('');
    return '<div class="dc-sheet-body"><h3>'+(numbers.length===1?t('Missed question','Вопрос с ошибкой'):t('Missed questions','Вопросы с ошибками'))+'</h3>'+
      (place==='progress'?grouped:'<div class="dc-number-list">'+numbers.map(numberButton).join('')+'</div>')+'</div>';
  }
  function identity(context = '') {
    return '<div class="dc-identity"><span class="dc-person">'+ClaireMark+'<b>'+t('Claire','Клэр')+'</b><small>'+
      t('AI tutor','ИИ-помощник')+'</small></span>'+(context ? '<span class="dc-last">'+context+'</span>' : '')+'</div>';
  }
  function review(design,place,daily='',tabbed=false) {
    const d=data();
    const total=d.topics.reduce((n,g)=>n+g.numbers.length,0);
    const more=design==='balance' ? d.topics.length>3 : total>(design==='guide'?1:4);
    const content=daily || {guide,balance,sheet}[design](d,place);
    const context=tabbed ? '<span class="dc-last">'+esc(ChemistryReview.contextLabel())+'</span>' : '';
    return '<div class="dc-main"><div class="dc-source"><h2>'+esc(d.title)+'</h2><p>'+esc(d.summary)+'</p>'+context+'</div>'+content+'</div>'+
      '<div class="dc-actions"'+(tabbed && total===1?' hidden':'')+'>'+ask(more,daily)+'</div>';
  }
  function card(design,place) {
    const daily=design==='guide' && window.ClaireDailyReview?.card();
    return '<section lang="'+ClaireLocale.lang()+'" class="dc-card dc-'+design+' dc-'+place+'">'+identity(ChemistryReview.contextLabel())+
      review(design,place,daily)+'</section>';
  }
  function tabbed(design,place,{active,advice,practice,empty}) {
    const labels = {
      review:t('Test mistakes','Ошибки в тесте'),
      practice:t('Grammar practice','Тренировка по грамматике'),
    };
    const tabs=Object.entries(labels).map(([name,label]) => {
      const selected=name===active;
      return '<button type="button" role="tab" id="dc-tab-'+name+'" aria-controls="dc-panel-'+name+'" aria-selected="'+selected+
        '" tabindex="'+(selected?'0':'-1')+'" data-dc-tab="'+name+'">'+label+'</button>';
    }).join('');
    const panels=Object.entries({review:empty || review(design,place,'',true),practice:advice+practice}).map(([name,body]) =>
      '<div class="dc-tab-panel" id="dc-panel-'+name+'" role="tabpanel" aria-labelledby="dc-tab-'+name+'"'+(name===active?'':' hidden')+'>'+body+'</div>').join('');
    return '<section class="dc-card dc-tabbed dc-'+design+' dc-'+place+'" lang="'+ClaireLocale.lang()+'">'+identity()+
      '<div class="dc-tablist" role="tablist" aria-label="'+t('Claire tools','Помощь Клэр')+'">'+tabs+'</div>'+panels+'</section>';
  }
  function previewUrl(design,place,target='') {
    const screen=ClaireRoutes.screens.find(s=>s.id===place);
    return ClaireRoutes.href(screen.options.find(o=>o.design===design).code,{target,chemAttempt:ChemistryReview.sampleParam});
  }
  return {designs,card,tabbed,identity,previewUrl};
})();
