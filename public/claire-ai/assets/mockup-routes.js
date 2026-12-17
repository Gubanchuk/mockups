window.ClaireRoutes = (() => {
  const base = new URL('../', document.currentScript.src);
  const cardOptions = [
    {suffix: '1', design: 'guide', label: ['Совет Клэр', 'Claire’s advice']},
    {suffix: '2', design: 'balance', label: ['По темам', 'By topic']},
    {suffix: '3', design: 'sheet', label: ['По вопросам', 'By question']}
  ];
  const screens = [
    {id: 'question', title: ['Вопрос теста', 'Test question'], options: [
      {code:'1.1', file:'inline.html', label:['Под ответом', 'Below the answer']},
      {code:'1.2', file:'companion.html', label:['Рядом с вопросом', 'Beside the question']}
    ]},
    ...[
      ['banner','2',['Баннер последнего теста','Last test banner']],
      ['progress','3',['В прогрессе обучения','In Learning Progress']]
    ].map(([id,prefix,title]) => ({id,title,options:cardOptions.map(o => ({
      code:prefix+'.'+o.suffix, design:o.design, file:'review.html', label:o.label
    }))})),
    {id:'lesson', title:['Вопрос по уроку','Lesson question'], options:[
      {code:'4.1', file:'lesson.html', label:['Под видео','Below the video']},
      {code:'4.2', file:'lesson-dialog.html', label:['Рядом с видео','Beside the video']}
    ]}
  ];
  const versions = [
    {number:1, cabinet:'banner', name:['На странице','On the page'], description:['В тесте Клэр отвечает под вопросом. В уроке диалог открывается под видео. В кабинете блок Клэр расположен над разделом «Прогресс обучения».','Claire’s explanation opens below the test question, and the lesson chat opens below the video. On the dashboard, Claire appears above Learning Progress.']},
    {number:2, cabinet:'progress', name:['В боковой панели','In a side panel'], description:['В тесте и уроке Клэр открывается сбоку. В кабинете блок Клэр находится в разделе «Прогресс обучения».','In a test or lesson, Claire opens in a side panel. On the dashboard, Claire appears in Learning Progress.']}
  ];
  const places = [
    {id:'cabinet',label:['Кабинет','Dashboard']},
    {id:'question',label:['Вопрос теста','Test question']},
    {id:'lesson',label:['Урок','Lesson']}
  ];
  const reminders = [
    {id:'notifications', label:['В уведомлениях', 'In notifications']},
    {id:'claire', label:['У значка Клэр', 'By the Claire icon']},
    {id:'card', label:['В карточке Клэр', 'In Claire’s card']}
  ];
  function reminder(params = new URLSearchParams(location.search)) {
    return reminders.some(option => option.id === params.get('reminder')) ? params.get('reminder') : 'claire';
  }
  function carryPreview(params) {
    const current = new URLSearchParams(location.search);
    params.set('mockup','20261125-9');
    if (current.get('claireStyle') === 'columns' && !params.has('original') && !params.has('legacy')) {
      params.set('claireStyle','columns');
    }
    if (current.has('reminder') && !params.has('reminder')) params.set('reminder',reminder(current));
    const session=current.get('session');
    if (['today','next'].includes(session) && !params.has('session')) params.set('session',session);
    const example = current.get('example');
    if (params.get('session') === 'next' && example && !params.has('example')) params.set('example',example);
    const daily = current.get('daily');
    if (['pattern','single'].includes(daily) && !params.has('daily')) params.set('daily',daily);
  }
  const byCode = new Map(screens.flatMap(screen => screen.options.map((o,i) => {
    const version=o.design ? versions.find(v=>v.cabinet===screen.id) : versions[i];
    return [o.code, {...o,screen,version,place:o.design?'cabinet':screen.id,cardNumber:o.design?i+1:null}];
  })));
  function at(version,place,design) {
    const options=[...byCode.values()].filter(o=>o.version===version && o.place===place);
    return options.find(o=>o.design===design) || options[0];
  }
  function current(file, params) {
    const explicit = byCode.get(params.get('v'));
    if (explicit && explicit.file === file) return explicit;
    if (file === 'review.html') {
      const version=versions.find(v=>String(v.number)===params.get('version'));
      if(version) return at(version,'cabinet',params.get('card'));
      const screen = screens.find(s => s.id === (params.get('placement') === 'grammar' ? 'progress' : 'banner'));
      const option = screen.options.find(o => o.design === params.get('design')) || screen.options[0];
      return byCode.get(option.code);
    }
    return [...byCode.values()].find(o => o.file === file);
  }
  function href(code, extra = {}) {
    const o = byCode.get(code);
    const u = new URL(o.file, base);
    u.searchParams.set('version',String(o.version.number));
    if(o.design) u.searchParams.set('card',o.design);
    u.searchParams.set('lang',ClaireLocale.lang());
    for (const [key,value] of Object.entries(extra)) if (value) u.searchParams.set(key,value);
    carryPreview(u.searchParams);
    return u.href;
  }
  return {screens,byCode,versions,places,reminders,reminder,carryPreview,at,current,href};
})();
