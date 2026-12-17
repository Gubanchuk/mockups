// Grammar Practice Test 1, item 4. Beta attempt 6474163, 14 November 2026.
// Lesson examples come from Grammar 8-1 and the exercises following its video.
window.GrammarReview = (() => {
  const t = (en, ru) => ClaireLocale.t(en, ru);
  const options = ['aren’t', 'wouldn’t', 'shouldn’t', 'isn’t'];
  const correct = options[3];
  const sourceAnswer = options[1];
  const selected = options[0];
  const isModalAnswer = answer => answer === options[1] || answer === options[2];
  function explanation(answer) {
    if (isModalAnswer(answer)) {
      return t('After “'+answer+'” you need the base form of a verb. The next word here is “going”. The sentence reads “the client isn’t going to attend physical therapy today.”',
        'После «'+answer+'» нужен глагол в начальной форме. Здесь уже стоит going. Чтобы сказать, что пациент не пойдёт на физиотерапию, нужно «the client isn’t going to attend».');
    }
    if (answer === options[0]) return t('“Aren’t” takes a plural subject here. “The client” is one person, so use “isn’t going to attend”.',
      'The client — один пациент, поэтому здесь нужно isn’t. С несколькими пациентами было бы «the clients aren’t going».');
    return t('“The client” is singular. Complete the phrase “be going to” with “isn’t”: “the client isn’t going to attend”.',
      'The client — один пациент. С подлежащим в единственном числе здесь подходит isn’t. Получается «the client isn’t going to attend».');
  }
  const shortExplanation = answer => isModalAnswer(answer)
    ? t('“'+answer+'” needs a base verb, and “going” ends in -ing. Of the choices, “isn’t” fits before “going”.',
      'После «'+answer+'» нужна начальная форма, например go. В задании уже стоит going, поэтому из вариантов подходит isn’t.')
    : t('There is one client. Read the phrase as “the client is not going”. “Isn’t” means “is not”.','Пациент один. Прочитайте «the client is not going». Сокращённо is not пишется isn’t.');
  const lessonExample = () => t('In lesson 8-1, “Rick and Tanya are baking a cake.” Rick and Tanya are two people, so the sentence uses “are”.',
    'В уроке 8‑1 есть пример «Rick and Tanya are baking a cake». Рик и Таня пекут торт вдвоём, поэтому перед baking стоит are.');
  const lessonLabel = answer => isModalAnswer(answer)
    ? t('Open a related lesson', 'Открыть урок по близкой теме')
    : t('Open the lesson', 'Открыть урок');
  const recordedMessage = answer => isModalAnswer(answer)
    ? t('Lesson 8‑1 explains why “isn’t” goes with “the client”.',
      'В уроке 8‑1 можно разобрать, почему с the client употребляется isn’t.')
    : t('You can review this mistake in lesson 8‑1 on subject-verb agreement.',
      'К этой ошибке можно вернуться в уроке 8‑1 по согласованию подлежащего и сказуемого.');
  const heading = () => t('The phrase is “the client isn’t going”','Здесь подходит «the client isn’t going»');
  return {stem:'After having an episode of nausea, the client _____ going to attend physical therapy today.',
    translation:'После приступа тошноты пациент сегодня не пойдёт на физиотерапию.', options, correct, selected, sourceAnswer,
    explanation, shortExplanation, heading, lessonExample, lessonLabel, recordedMessage};
})();
