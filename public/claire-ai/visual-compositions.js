'use strict';

// Reuse the real controls of each local preview and restore their original
// positions when switching back to the reference layout.
window.ClairePreviewComposition = (doc, initialLook) => {
  const layouts = new Map();
  const t = (ru,en) => doc.documentElement.lang === 'en' ? en : ru;
  let look;

  function element(tag, className, text) {
    const node = doc.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function place(parent, nodes, origins) {
    for (const node of nodes.filter(Boolean)) {
      const marker = doc.createComment('claire-preview-position');
      node.before(marker);
      origins.push({marker,node});
      parent.append(node);
    }
  }

  function build({anchor, context = [], answer = [], material = [], labels, lead, form}) {
    if (!anchor || layouts.has(anchor) || ![...context,...answer,...material].some(Boolean)) return;
    const origins = [];
    const shell = element('div','cv-layout cv-'+look);
    const slots = [
      {name:'context', nodes:context, label:labels[0]},
      {name:'answer', nodes:answer, label:labels[1]},
      {name:'material', nodes:material, label:labels[2]},
    ].filter(slot => slot.nodes.some(node => node && !node.hidden));
    if (look === 'tool') {
      const primary = element('div','cv-primary');
      const rail = element('aside','cv-rail');
      for (const slot of slots) {
        const group = element('div','cv-slot cv-slot-'+slot.name);
        const column = slot.name === 'material' ? rail : primary;
        if (slot.name === 'material' && slot.label) group.append(element('span','cv-label',slot.label));
        place(group,slot.nodes,origins);
        column.append(group);
      }
      shell.append(primary);
      if (rail.childElementCount) shell.append(rail);
    } else if (look === 'lead') {
      if (lead) {
        const conclusion = element('div','cv-conclusion');
        place(conclusion,[lead],origins);
        shell.append(conclusion);
      }
      for (const slot of slots) {
        const nodes = slot.nodes.filter(node=>node && node!==lead);
        if (!nodes.length) continue;
        const group = element('div','cv-summary-'+slot.name);
        place(group,nodes,origins);
        shell.append(group);
      }
    } else {
      buildComparison(shell,slots,form,origins);
    }

    anchor.append(shell);
    layouts.set(anchor,{
      shell,
      restore() {
        for (const {marker,node} of origins) {
          if (marker.isConnected && node.isConnected) marker.replaceWith(node);
          else marker.remove();
        }
        shell.remove();
      },
    });
  }

  function buildComparison(shell, slots, form, origins) {
    const context = slots.find(slot=>slot.name==='context');
    const explanation = slots.find(slot=>slot.name==='answer');
    const material = slots.find(slot=>slot.name==='material');
    if (context) {
      const pair = element('div','cv-pair'+(form?' cv-pair-forms':''));
      const first = element('div','cv-comparison-side cv-comparison-first');
      if (!form && context.label) first.append(element('span','cv-label',context.label));
      place(first,context.nodes,origins);
      pair.append(first);
      if (form || explanation) {
        const second = element('div','cv-comparison-side cv-comparison-second');
        if (form) {
          const verb = element('strong','cv-form',form);
          verb.lang = 'en';
          second.append(element('span','cv-label',t('Верная форма','Correct form')),verb);
        } else {
          if (explanation.label) second.append(element('span','cv-label',explanation.label));
          place(second,explanation.nodes,origins);
        }
        pair.append(second);
      }
      shell.append(pair);
    }
    if (explanation && (form || !context)) {
      const reason = element('div','cv-comparison-reason');
      place(reason,explanation.nodes,origins);
      shell.append(reason);
    }
    if (material) {
      const references = element('div','cv-comparison-material');
      place(references,material.nodes,origins);
      shell.append(references);
    }
  }

  function partition(anchor) {
    const context = [], answer = [], material = [];
    let afterExample = false;
    for (const node of anchor.children) {
      if (node.matches('.cp-origin,.cp-said')) context.push(node);
      else if (node.matches('.cp-example,blockquote') || afterExample) {
        material.push(node);
        if (node.matches('.cp-example')) afterExample = true;
      } else answer.push(node);
    }
    return {context,answer,material};
  }

  function practiceSections(anchor) {
    const nodes = [...anchor.children];
    const lastTestNode = nodes.findIndex(node=>node.matches('.cp-example'));
    if (lastTestNode < 0) return partition(anchor);
    const isContext = node => node.matches('.cp-origin,.cp-said');
    return {
      context:nodes.filter(isContext),
      answer:nodes.slice(0,lastTestNode+1).filter(node=>!isContext(node)),
      material:nodes.slice(lastTestNode+1),
    };
  }

  function correctForm(anchor) {
    return anchor.querySelector('.cp-example .cp-token:last-child strong')?.textContent.trim().split(/\s+/u)[0];
  }

  function exam() {
    const widget = doc.querySelector('#inline-answer');
    const anchor = widget?.querySelector('.ex-ai-copy');
    if (!anchor || layouts.has(anchor)) return;
    const pieces = practiceSections(anchor);
    pieces.material.push(widget.querySelector('.ex-study-links'));
    build({
      anchor,...pieces,lead:anchor.querySelector('h3'),form:correctForm(anchor),
      labels:[t('Ваш ответ','Your answer'),t('Объяснение Клэр','Claire’s explanation'),''],
    });
  }

  function lesson() {
    for (const widget of doc.querySelectorAll('.m-inline-tool')) {
      const anchor = widget.querySelector('.m-lesson-log .cp-opening');
      if (!anchor || layouts.has(anchor)) continue;
      const quote = anchor.querySelector('blockquote');
      const actions = anchor.querySelectorAll('button,a[href]');
      const moved = new Set([quote,...actions]);
      build({
        anchor,
        lead:anchor.querySelector('p'),
        context:look==='compare' ? [quote] : [],
        answer:[...anchor.children].filter(node=>!moved.has(node)),
        material:[look==='compare' ? null : quote,...actions],
        labels:[t('Из видео','From the video'),t('Объяснение Клэр','Claire’s explanation'),t('Фрагмент урока','Lesson excerpt')],
      });
    }
  }

  function drawer() {
    const widget = doc.querySelector('.cp-panel:not(.cp-practising,.rp-reminder-chat)');
    const anchor = widget?.querySelector('.cp-opening');
    if (!anchor || layouts.has(anchor)) return;
    const practice = Boolean(widget.querySelector('.cp-head .cp-length'));
    const pieces = practice ? practiceSections(anchor) : partition(anchor);
    const quote = anchor.querySelector('blockquote');
    if (!practice && look==='compare' && quote) {
      pieces.context.push(quote);
      pieces.material = pieces.material.filter(node=>node!==quote);
    }
    build({
      anchor,...pieces,lead:anchor.querySelector('h3,p:not(.cp-origin)'),
      form:practice ? correctForm(anchor) : '',
      labels:[
        quote?t('Из видео','From the video'):t('Ваш ответ','Your answer'),
        t('Объяснение Клэр','Claire’s explanation'),
        practice?'':t('Пример из урока','Lesson example'),
      ],
    });
  }

  function cabinet() {
    const card = doc.querySelector('.dc-tabbed');
    const review = card?.querySelector('#dc-panel-review');
    const reviewMain = review?.querySelector('.dc-main');
    if (reviewMain && !layouts.has(reviewMain)) {
      const source = reviewMain.querySelector('.dc-source');
      const topic = [...reviewMain.children].filter(node=>node!==source);
      const openReview = review.querySelector('.dc-actions');
      build({
        anchor:reviewMain,
        lead:reviewMain.querySelector('.dc-guide-lead h3') || source?.querySelector('h2'),
        context:[source],
        answer:look==='tool' ? [] : topic,
        material:look==='tool' ? [...topic,openReview] : [openReview],
        labels:[
          t('Результат теста','Test result'),t('Тема для разбора','Topic to review'),
          look==='tool'?'':t('Открыть разбор','Open review'),
        ],
      });
    }
    const practice = card?.querySelector('#dc-panel-practice');
    const body = practice?.querySelector('.dc-practice-content');
    if (!body || layouts.has(body)) return;
    const source = body.querySelector('.dc-practice-main');
    const advice = practice.querySelector('.dc-daily');
    const openPractice = body.querySelector('.dc-actions');
    build({
      anchor:body,
      lead:advice?.querySelector('h3') || source?.querySelector('h2'),
      context:[source],
      answer:look==='tool' ? [] : [advice],
      material:look==='tool' ? [advice,openPractice] : [openPractice],
      labels:[t('Тренировка','Practice'),t('Что повторить','What to review'),look==='tool'?t('Что дальше','Next steps'):t('Действие','Action')],
    });
  }

  function refresh() {
    if (look === 'current') return;
    for (const [anchor,layout] of layouts) {
      if (anchor.isConnected && layout.shell.isConnected) continue;
      layout.restore();
      layouts.delete(anchor);
    }
    cabinet();
    exam();
    lesson();
    drawer();
  }

  const observer = new MutationObserver(refresh);
  observer.observe(doc.body,{childList:true,subtree:true});

  function reset() {
    for (const layout of layouts.values()) layout.restore();
    layouts.clear();
  }

  function set(next) {
    if (next === look) return;
    reset();
    look = next;
    doc.body.dataset.claireSkin = look;
    refresh();
  }

  set(initialLook);
  return {set,dispose() { observer.disconnect(); reset(); }};
};
