(() => {
  const preferenceKey = 'claire-review-language';
  const page = new URL(location.href);
  const englishOnly = document.documentElement.hasAttribute('data-claire-public');
  let stored;
  if (!englishOnly) {
    try { stored = sessionStorage.getItem(preferenceKey); } catch {}
  }
  const requested = page.searchParams.get('lang');
  let language = englishOnly ? 'en' :
    ['en','ru'].includes(requested) ? requested : stored === 'en' ? 'en' : 'ru';
  function select(value) {
    if ((value !== 'ru' && value !== 'en') || (englishOnly && value !== 'en')) return;
    language = value;
    document.documentElement.lang = value;
    if (!englishOnly) {
      try { sessionStorage.setItem(preferenceKey, value); } catch {}
    }
    const url = new URL(location.href);
    if (url.searchParams.get('lang') !== value) {
      url.searchParams.set('lang', value);
      history.replaceState(history.state, '', url);
    }
  }
  select(language);
  window.ClaireLocale = {
    englishOnly,
    lang: () => language,
    isRu: () => language === 'ru',
    t: (english, russian) => language === 'ru' ? russian : english,
    select
  };
})();
