(function () {
  "use strict";

  const layout = new URLSearchParams(location.search).get("layout") === "map" ? "map" : "study";
  const stage = document.getElementById("stage");
  const toolbar = document.querySelector(".r5-review-bar");
  const currentLayout = toolbar.querySelector('[data-layout="' + layout + '"]');
  currentLayout.setAttribute("aria-current", "page");
  const layoutButton = toolbar.querySelector(".layout-picker");
  layoutButton.querySelector("span").textContent = currentLayout.textContent;
  layoutButton.setAttribute("aria-label", "Switch layout, " + currentLayout.textContent);

  function syncPreview(state) {
    const student = toolbar.querySelector('[data-key="state"] [aria-pressed="true"]').textContent;
    const button = toolbar.querySelector(".student-picker");
    button.querySelector("span").textContent = student;
    button.setAttribute("aria-label", "Student, " + student);
    for (const field of toolbar.querySelectorAll("[data-option]")) {
      const value = state[field.dataset.option];
      if (field.type === "checkbox") field.checked = value === "on";
      else field.value = value;
    }
    const count = state.feat === "new" ? [
      state.badges === "off", state.first === "on", state.ai === "on",
      state.state === "done" && state.final === "scored"
    ].filter(Boolean).length : 0;
    const counter = toolbar.querySelector(".review-options b");
    counter.hidden = !count;
    counter.textContent = count;
    counter.parentElement.setAttribute("aria-label", count ? "Options, " + count + " changed" : "Options");

    // Keep comparison settings, including an explicit first visit, across both layouts.
    const current = new URLSearchParams(location.hash.slice(1));
    const hash = new URLSearchParams();
    for (const key of ["state", "feat", "screen", "solo", "ai", "aist", "badges", "final", "practice"]) {
      if (current.has(key)) hash.set(key, current.get(key));
    }
    if (state.view === "setup" || state.view === "home") hash.set("view", state.view);
    for (const link of toolbar.querySelectorAll("[data-layout]")) link.hash = hash.toString();
  }

  // Native popovers supply light dismiss, focus return and Escape without trapping the page.
  const alignStudent = () => {
    const right = innerWidth - toolbar.querySelector(".student-picker").getBoundingClientRect().right;
    toolbar.querySelector("#students").style.right = Math.max(10, Math.min(right, innerWidth - 240)) + "px";
  };
  toolbar.querySelector("#students").addEventListener("beforetoggle", alignStudent);
  window.addEventListener("resize", alignStudent);
  toolbar.addEventListener("keydown", event => {
    if (event.key === "Escape" && toolbar.querySelector(":popover-open")) event.stopPropagation();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const mobileMenu = stage.querySelector(".r5-mobile-menu[open]");
    if (!mobileMenu) return;
    mobileMenu.open = false;
    mobileMenu.querySelector("summary").focus();
    event.preventDefault();
    event.stopImmediatePropagation();
  });
  document.addEventListener("pointerdown", (event) => {
    for (const mobileMenu of stage.querySelectorAll(".r5-mobile-menu[open]")) {
      if (!mobileMenu.contains(event.target)) mobileMenu.open = false;
    }
  });
  stage.addEventListener("focusout", (event) => {
    const mobileMenu = event.target.closest(".r5-mobile-menu[open]");
    if (mobileMenu && event.relatedTarget && !mobileMenu.contains(event.relatedTarget)) mobileMenu.open = false;
  });
  function setSubjectPreview(subject, full) {
    const button = subject.querySelector("[data-r5-show-lessons]");
    if (!button) return;
    const { state } = window.R4;
    const previews = state.open[state.state].fullSubjectLists ??= {};
    previews[subject.dataset.r5Subject] = full;
    for (const row of subject.querySelectorAll("[data-r5-extra-lesson]")) row.hidden = !full;
    button.setAttribute("aria-expanded", full);
    button.textContent = full ? "Show fewer lessons" : "Show all " + button.dataset.r5ShowLessons + " lessons";
  }

  function toggleProgressSubject(trigger) {
    const { state } = window.R4;
    const active = trigger.closest("[data-r5-subject]").dataset.r5Subject;
    const expand = trigger.getAttribute("aria-expanded") === "false";
    for (const subject of stage.querySelectorAll(".r5-progress-subject")) {
      const id = subject.dataset.r5Subject;
      const open = expand && active === id;
      const button = subject.querySelector("[data-r5-progress-toggle]");
      if (button.getAttribute("aria-expanded") === String(open)) continue;
      state.lvOpen[state.state][id] = open;
      button.setAttribute("aria-expanded", open);
      subject.querySelector(".r5-progress-lessons").hidden = !open;
      if (!open) setSubjectPreview(subject, false);
    }
  }

  stage.addEventListener("click", (event) => {
    const progressToggle = event.target.closest("[data-r5-progress-toggle]");
    if (progressToggle) {
      toggleProgressSubject(progressToggle);
      return;
    }
    const showLessons = event.target.closest("[data-r5-show-lessons]");
    if (showLessons) {
      const subject = showLessons.closest("[data-r5-subject]");
      const full = showLessons.getAttribute("aria-expanded") === "false";
      const copies = subject.matches(".r5-progress-subject")
        ? stage.querySelectorAll('.r5-progress-subject[data-r5-subject="' + subject.dataset.r5Subject + '"]')
        : [subject];
      for (const copy of copies) setSubjectPreview(copy, full);
      return;
    }
    const disclosure = event.target.closest("summary")?.parentElement;
    if (!disclosure?.matches(".r5-nav-catalog, [data-r5-nav-subject]")) return;
    const { state, rerender } = window.R4;
    const menuState = state.open[state.state];
    if (disclosure.matches(".r5-nav-catalog")) {
      if (disclosure.closest(".is-mini")) {
        event.preventDefault();
        menuState.navCatalog = true;
        state.navMini = false;
        state.pop = null;
        rerender();
        stage.querySelector(".r5-nav-catalog > summary").focus({ preventScroll: true });
        return;
      }
      menuState.navCatalog = !disclosure.open;
    } else {
      const subjects = menuState.navSubjects ??= {};
      subjects[disclosure.dataset.r5NavSubject] = !disclosure.open;
    }
  });

  function showInPanel(panel, first, last = first) {
    if (!first) return;
    const bounds = panel.getBoundingClientRect();
    const firstBounds = first.getBoundingClientRect();
    const lastBottom = last.getBoundingClientRect().bottom;
    const bottom = lastBottom - firstBounds.top > bounds.height - 16 ? firstBounds.bottom : lastBottom;
    const above = firstBounds.top - bounds.top - 8;
    const below = bottom - bounds.bottom + 8;
    if (above < 0) panel.scrollTop += above;
    else if (below > 0) panel.scrollTop += below;
  }

  stage.addEventListener("toggle", (event) => {
    const disclosure = event.target;
    if (disclosure.matches("[data-r5-subject]")) {
      const { state } = window.R4;
      state.lvOpen[state.state][disclosure.dataset.r5Subject] = disclosure.open;
      if (disclosure.matches(".r5-short-subject")) {
        if (disclosure.open) {
          for (const other of disclosure.closest(".r5-course").querySelectorAll(".r5-short-subject[open]")) {
            if (other !== disclosure) other.open = false;
          }
        } else {
          setSubjectPreview(disclosure, false);
        }
      }
    } else if (disclosure.matches("[data-r5-subject-tests]")) {
      const { state } = window.R4;
      const tests = state.open[state.state].subjectTests ??= {};
      tests[disclosure.dataset.r5SubjectTests] = disclosure.open;
    }
    if (!disclosure.open) return;
    const mobileMenu = disclosure.closest(".r5-mobile-menu[open]");
    if (!mobileMenu) return;
    const panel = mobileMenu.querySelector(".r5-mobile-nav");
    if (disclosure.matches(".r5-syllabus details")) {
      const focusedLesson = document.activeElement?.closest("[data-lesson-target]");
      if (focusedLesson && disclosure.contains(focusedLesson)) {
        showInPanel(panel, focusedLesson);
        return;
      }
      const lessons = disclosure.querySelectorAll("li");
      showInPanel(panel, disclosure.querySelector("summary"), lessons[Math.min(2, lessons.length - 1)]);
    } else if (disclosure === mobileMenu) {
      if (panel.contains(document.activeElement)) showInPanel(panel, document.activeElement);
      else panel.scrollTop = 0;
    } else if (disclosure.matches(".r5-nav-catalog")) {
      if (panel.contains(document.activeElement) && document.activeElement !== disclosure.querySelector("summary")) {
        showInPanel(panel, document.activeElement);
        return;
      }
      const current = disclosure.querySelector(".r5-syllabus [aria-current=page]");
      if (current) showInPanel(panel, current);
    }
  }, true);

  const chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const menu = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  const book = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6v14m0-14c-2-2-5-3-9-2v14c4-1 7 0 9 2m0-14c2-2 5-3 9-2v14c-4-1-7 0-9 2"/></svg>';

  const completedCheck = '<span class="r5-lesson-check" data-status="Completed" role="img" aria-label="Completed" title="Completed">' +
    '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3.3 8.2 2.8 2.8 6.5-6.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

  function completion(m, R) {
    if (!m.done) return "Start with the Introduction.";
    if (m.chosen && m.allLessonsDone) return "All lessons in your plan completed";
    return R.plural(m.done, "lesson") + " completed" + (m.chosen ? " in your plan" : "");
  }

  function greeting(m, R) {
    const welcome = m.key === "new" && !m.done ? "Welcome to HESI A2, " : "Welcome back, ";
    return '<div class="r5-greeting"><h1>' + welcome + R.esc(m.name) + '!</h1></div>';
  }

  function studyGuide(m) {
    if (m.key !== "new") return "";
    return '<details class="r5-guide"><summary>How to use this course' + chevron + '</summary>' +
      '<p>Study the subjects your school requires.</p><ol>' +
      '<li>Start with the Introduction to see how the course works.</li>' +
      '<li>Take the 40-question diagnostic test to see what to review.</li>' +
      '<li>Study a little each day. Answer the questions under each lesson.</li>' +
      '<li>Use practice tests' + (m.nf ? ' and the final test' : '') + ' to decide what to review again.</li>' +
      '</ol></details>';
  }

  function statusLabels(statuses) {
    return statuses.map((status) => '<span class="r5-row-status" data-status="' + status + '">' +
      status + '</span>').join("");
  }

  function lessonLink(subject, title, R, statuses = [], endIcon = "") {
    const selected = R.state.view === "lesson" && R.state.lessonTitle === title &&
      (!R.state.lessonSubject || R.state.lessonSubject === subject.id);
    const check = statuses.includes("Completed") ? completedCheck : "";
    const trailing = (layout === "study" ? check : "") + statusLabels(statuses.filter(status => status !== "Completed"));
    return '<a href="#"' + R.go("The lesson page: " + title) + ' data-lesson-subject="' + R.esc(subject.id) + '"' +
      (selected ? ' aria-current="page"' : "") + '>' +
      (layout === "map" ? check : "") +
      '<span class="r5-link-title">' + R.esc(title) + '</span>' +
      (trailing ? '<span class="r5-link-status">' + trailing + '</span>' : '') + endIcon + '</a>';
  }

  function lessonStatus(subject, index, m) {
    const completed = subject.completed?.[index] ?? (index < subject.done);
    if (completed) return "Completed";
    return m.next?.sec.id === subject.id && m.next.idx === index ? "Up next" : "";
  }

  // Match the four topic headings in the A2 member menu. Keep the lesson
  // numbers continuous so completion, links and practice results stay aligned.
  const grammarTopics = [
    ["Subject-Verb Agreement I", "Grammatical Structures"],
    ["Pronouns I", "Pronouns and Prepositions"],
    ["Passive Voice", "Verbs"],
    ["Punctuation I", "Punctuation"]
  ];
  function lessonGroup(subject, index, atStart = false) {
    if (subject.id !== 'grammar') return '';
    const topic = grammarTopics.findLast(([first]) => {
      const start = subject.lessons.indexOf(first);
      return start >= 0 && (atStart ? index === start : index >= start);
    });
    return topic ? '<span class="r6-topic">' + topic[1] + '</span>' : '';
  }

  function syllabus(m, R) {
    const opened = R.state.open[m.key].navSubjects || {};
    const branches = (subjects, showProgress = true) => subjects.map((subject) => {
      const current = R.state.view === "lesson" && subject.lessons.includes(R.state.lessonTitle) &&
        (!R.state.lessonSubject || R.state.lessonSubject === subject.id);
      const next = m.next?.sec.id === subject.id && R.state.view !== "lesson";
      const appearance = current ? ' class="r5-nav-current"' : next ? ' class="r5-nav-next"' : '';
      const complete = subject.total > 0 && subject.done >= subject.total;
      const progress = showProgress && subject.total > 0
        ? '<span class="r5-nav-track" aria-hidden="true"><span style="width:' + (subject.done / subject.total * 100) + '%"></span></span>'
        : '';
      const stateLabel = current ? statusLabels(["Current"]) : next ? statusLabels(["Up next"]) : '';
      return '<details data-r5-nav-subject="' + R.esc(subject.id) + '"' + appearance + (complete ? ' data-complete' : '') +
        (subject.done > 0 ? ' data-has-progress' : '') +
        ((opened[subject.id] ?? current) ? ' open' : '') + '><summary>' +
        '<img class="r5-nav-subject-icon" src="assets/' + R.esc(subject.icon) + '" alt="">' +
        '<span class="r5-nav-subject-text"><span class="r5-nav-subject-name">' + R.esc(subject.name) + '</span>' + progress + '</span>' +
        '<span class="r5-nav-subject-meta"><span class="r5-nav-subject-count" aria-hidden="true">' + subject.done +
        '/' + subject.total + '</span>' + stateLabel + '</span>' +
        '<span class="pr-sr-only">' + subject.done + ' of ' + subject.total + ' lessons completed</span>' + chevron + '</summary><ul class="r5-lesson-list">' +
        subject.lessons.map((title, index) => {
          const status = lessonStatus(subject, index, m);
          if (status === "Up next") {
            return '<li class="r5-nav-lesson-with-status">' + lessonGroup(subject, index, true) + lessonLink(subject, title, R) + statusLabels([status]) + '</li>';
          }
          return '<li>' + lessonGroup(subject, index, true) + lessonLink(subject, title, R, status ? [status] : []) + '</li>';
        }).join("") + '</ul></details>';
    }).join("");
    const separate = m.chosen && m.hasExamSubjects !== false && m.skipped.length;
    return '<div class="r5-syllabus">' + branches(separate ? m.mine : m.secs) +
      (separate ? '<section class="r5-nav-outside" aria-label="Outside your exam plan">' +
        '<p class="r5-nav-plan-label">Outside your exam plan</p>' + branches(m.skipped, false) + '</section>' : '') + '</div>';
  }

  function page(cls, m, phone, R, icons, inner) {
    const view = R.state.view;
    const isStudy = cls === "pr";
    const catalogOpen = R.state.open[m.key].navCatalog ?? view === "lesson";
    const completed = m.done;
    const navCatalog = '<details class="r5-nav-catalog"' + (catalogOpen ? ' open' : '') +
      '><summary class="r4-side-a" data-label="Lessons">' + book +
      '<span class="r4-side-t">Lessons</span><span class="r5-nav-total">' +
      (completed ? '<strong>' + completed + '</strong> ' + (m.chosen ? 'done in plan' : 'completed') : 'Browse') + '</span>' + chevron +
      '</summary>' + syllabus(m, R) + '</details>';
    const links = [
      { label: isStudy ? "Study" : "Course Map", icon: icons.study || icons.home, attrs: ' data-view="home"', on: view === "home" },
      { disclosure: navCatalog },
      { label: "Practice tests", icon: icons.tests, attrs: R.go("The Practice tests page (/a2/practice_tests)"), on: view === "practice" },
      { label: "Comments", icon: icons.questions, attrs: ' data-view="questions"', on: view === "questions", count: m.unread },
      { label: "Forum", icon: icons.forum, attrs: R.go("The Forum (/a2/forums)") },
    ];
    if (isStudy) links.splice(1, 0, {
      label: "Progress", icon: icons.progress, attrs: ' data-view="progress"', on: view === "progress",
    });
    if (!phone) return R.sideNav(cls, links, inner, 'r5-review');

    const profileOpen = R.state.pop === "profile";
    return '<div class="' + cls + ' is-phone r5-review"><header class="r5-mobile-head">' +
      '<a href="#" data-view="home"><img class="r5-mobile-logo" src="assets/a2-logo.png" alt="Your Best Grade, HESI A2 MasterClass"></a>' +
      '<details class="r5-mobile-menu"><summary><span class="r5-menu-open">' + menu + 'Menu</span>' +
      '<span class="r5-menu-close">' + R.X_ICON + 'Close</span></summary>' +
      '<nav class="r5-mobile-nav" aria-label="Member area">' + R.memberNav(links) + '</nav></details>' +
      R.aiButton(true) + '<div class="r5-mobile-account"><button type="button" class="r4-side-me" data-pop="profile" aria-expanded="' +
      profileOpen + '" aria-label="Your account"><img src="assets/avatar.png" alt=""></button>' +
      (profileOpen ? R.profileMenu() : "") + '</div></header><main class="' + cls + '-main">' + inner + '</main></div>';
  }

  const previewSize = 4;

  function subjectLessons(subject, m, R, today, preview, resume) {
    return subject.lessons.map((title, index) => {
      const status = lessonStatus(subject, index, m);
      const next = resume && status === "Up next";
      const statuses = status && !next ? [status] : [];
      if (today[subject.id + ":" + index]) statuses.push("Today");
      const extra = index < preview.start || index >= preview.start + previewSize;
      return '<li' + (extra ? ' data-r5-extra-lesson' + (preview.full ? '' : ' hidden') : '') + '>' +
        lessonGroup(subject, index, true) + (next ? statusLabels([status]) : '') + lessonLink(subject, title, R, statuses) + '</li>';
    }).join("");
  }

  function subjectTests(subject, R) {
    return subject.tests.map((test, i) =>
      '<li><a href="#" aria-label="' + R.esc(subject.name) + ' · Test ' + (i + 1) + ' · ' +
      (test.score == null ? "Not taken" : test.score + "%") + '"' + R.go("The practice test: " + test.name) + '><span class="r5-link-title">' +
      'Test ' + (i + 1) + '</span><span class="r5-link-status r5-row-status">' +
      (test.score == null ? "Not taken" : test.score + "%") + '</span></a></li>').join("");
  }

  function subjectSummary(subject, R) {
    const volume = subject.done ? subject.done + ' of ' + subject.total + ' complete' : R.plural(subject.total, "lesson");
    return '<img src="assets/' + R.esc(subject.icon) + '" alt="">' +
      '<span class="r5-subject-title"><strong>' + R.esc(subject.name) + '</strong><span>' +
      volume + '</span></span>' + chevron;
  }

  function subjectPreview(subject, m, R, today, resume = false) {
    const firstIncomplete = subject.completed?.indexOf(false) ?? subject.done;
    const start = Math.max(0, Math.min(firstIncomplete < 0 ? subject.total - previewSize : firstIncomplete - 1, subject.total - previewSize));
    const full = R.state.open[m.key].fullSubjectLists?.[subject.id] === true;
    const lessons = '<ul class="r5-course-links r5-lesson-list" aria-label="Lessons">' +
      subjectLessons(subject, m, R, today, { start, full }, resume) + '</ul>';
    const toggle = subject.total > previewSize
      ? '<button type="button" class="r5-show-lessons" data-r5-show-lessons="' + subject.total + '" aria-expanded="' + full + '">' +
        (full ? 'Show fewer lessons' : 'Show all ' + subject.total + ' lessons') + '</button>'
      : '';
    return { lessons, toggle };
  }

  function progressLessons(subject, m, R, panelId, open) {
    const { lessons, toggle } = subjectPreview(subject, m, R, {}, true);
    const label = subject.done >= subject.total ? "Completed lessons" : "Lessons";
    return '<div class="r5-progress-lessons" id="' + panelId + '"' + (open ? '' : ' hidden') + '>' +
      '<p>' + label + '</p>' + lessons + toggle + '</div>';
  }

  function subjectRow(subject, m, R, today) {
    const id = R.esc(subject.id);
    const summary = subjectSummary(subject, R);
    const { lessons, toggle } = subjectPreview(subject, m, R, today);
    const tests = subjectTests(subject, R);
    const open = R.state.lvOpen[m.key][subject.id];
    const testsOpen = R.state.open[m.key].subjectTests?.[subject.id];
    const practice = tests ? '<details class="r5-subject-tests" data-r5-subject-tests="' + id +
        '"' + (testsOpen ? ' open' : '') + '><summary>' + chevron + 'Practice tests (' + subject.tests.length +
        ')</summary><ul class="r5-course-links">' + tests + '</ul></details>' : '';
    return '<details class="r5-subject r5-short-subject" data-r5-subject="' + id + '"' + (open ? ' open' : '') +
      '><summary>' + summary + '</summary><div class="r5-subject-preview">' + toggle + lessons + practice + '</div></details>';
  }

  function todayLessons(m, R, today) {
    const entries = Object.keys(today);
    if (!entries.length) return "";
    const lessons = entries.map((entry) => {
      const [id, value] = entry.split(":");
      const subject = R.secById(m.mine, id);
      const index = Number(value);
      const status = lessonStatus(subject, index, m);
      return '<li>' + lessonLink(subject, subject.lessons[index], R, status ? [status] : [], chevron) + '</li>';
    });
    const count = lessons.length;
    const label = count === 1 ? 'Today’s lesson' : 'Today’s ' + R.plural(count, "lesson");
    return '<details class="r5-today"><summary data-r5-today>' + '<span>' + label + '</span>' + chevron +
      '</summary><ul class="r5-today-list r5-course-links" aria-label="Today’s lessons">' + lessons.join("") + '</ul></details>';
  }

  function course(m, R, today) {
    const summary = m.done ? '<p class="r5-course-summary">' + completion(m, R) + '</p>' : "";
    const hint = !m.chosen ? '<p class="r5-course-hint">Study the subjects your school requires.</p>' : '';
    const review = window.R4Review;
    const focus = m.nf && m.key === "progress" ? review.aiAction("weak", "Show my weak spots", R) : "";
    const progress = '<details class="r5-progress-details" data-map-progress' +
      (R.state.open[m.key].progress ? ' open' : '') + '><summary>Progress details' + chevron +
      '</summary>' + review.progressSummary(m, R, false) +
      (focus ? '<div class="review-map-actions">' + focus + '</div>' : '') + '</details>';
    const rows = (subjects) => subjects.map((subject) => subjectRow(subject, m, R, today)).join("");
    return '<section class="r5-course r5-course-home">' +
      '<div class="r5-course-head"><h2>Your course</h2>' + summary + '</div>' + hint +
      progress + '<div class="r5-subjects">' + rows(m.mine) + '</div>' +
      review.finalCourseLink(m, R) +
      (m.skipped.length ? '<h2 class="r5-off-title">Other subjects</h2><p class="r5-course-hint">Outside your exam plan. You can still open them here.</p>' +
        '<div class="r5-subjects">' + rows(m.skipped) + '</div>' : '') + '</section>';
  }

  // Keep the focus on one action. The side panel is a short preview of the
  // current subject, not a second catalog or a mandatory course-wide target.
  function studyNext(m, R, o, action, arrow) {
    const next = m.next;
    const subject = next?.sec;
    const eyebrow = subject?.intro && !next.idx ? 'Start here' : subject ? subject.name : o.meta;
    const icon = '<img width="24" height="24" alt="" src="assets/' + R.esc(R.secById(m.secs, o.id).icon) + '">';
    const meta = next ? 'Lesson ' + (next.idx + 1) + ' of ' + subject.total +
      (o.video ? ' · Video' : ' · 40 questions') : '';
    const side = subject ? nearbyLessons(subject, next.idx, R) : '';
    return '<section class="pr-next r6-next" aria-label="Your next step"><div class="r6-main">' +
      '<div class="r6-subject">' + icon + '<span>' + R.esc(eyebrow) + '</span></div>' +
      '<h2>' + R.esc(o.title) + '</h2>' +
      (meta ? '<p class="pr-meta">' + meta + '</p>' : '') +
      (o.note ? '<p class="pr-note">' + R.esc(o.note) + '</p>' : '') +
      (o.why ? '<p class="r6-reason">' + R.esc(o.why) + R.tag() + '</p>' : '') +
      (o.today ? '<p class="r6-pace">' + R.esc(o.today) + (o.why ? '' : R.tag()) + '</p>' : '') +
      '<a href="#" class="pr-go"' + action + '>' + R.esc(o.btn) + arrow + '</a></div>' + side + '</section>';
  }

  function nearbyLessons(subject, index, R) {
    const upcoming = subject.lessons.map((title, i) => ({ title, i }))
      .filter(({ i }) => i !== index && !subject.completed[i]).slice(0, 2);
    const other = upcoming.length ? upcoming : subject.lessons.map((title, i) => ({ title, i }))
      .filter(({ i }) => i !== index && subject.completed[i]).slice(-2);
    if (!other.length) return '';
    const items = other.map(({ title, i }) => '<li><a href="#"' + R.go('The lesson page: ' + title) +
      ' data-lesson-subject="' + R.esc(subject.id) + '"><span class="r6-index">' + (i + 1) +
      '</span><span>' + R.esc(title) + '</span>' + chevron + '</a></li>').join('');
    return '<div class="r6-nearby"><h3>' + (upcoming.length ? 'Coming up' : 'Review past lessons') +
      '</h3><ul>' + items + '</ul><button type="button" data-subj="' + R.esc(subject.id) +
      '">All ' + subject.total + ' lessons in this section' + chevron + '</button></div>';
  }

  function diagnostic(m, R) {
    const rows = m.secs.filter(s => !s.intro && m.S.diag[s.id] != null).map(s =>
      '<li><button type="button" data-subj="' + R.esc(s.id) + '" aria-label="Browse ' + R.esc(s.name) +
      ' lessons, ' + m.S.diag[s.id] + ' of 5 correct"><img src="assets/' + R.esc(s.icon) +
      '" alt="" width="24" height="24"><span>' + R.esc(s.name) +
      (s.picked ? '' : '<small>Outside your exam plan</small>') + '</span><strong>' +
      m.S.diag[s.id] + ' of 5</strong>' + chevron + '</button></li>').join('');
    return '<section class="r4-page r6-diagnostic"><button type="button" class="r3-lv-back" data-view="home">' + R.esc(window.R4V.backLabel) + '</button>' +
      '<h1 class="r4-page-title">Diagnostic Test results</h1><p class="r4-page-lead"><strong>' +
      m.diagScore + '%</strong> · ' + Math.round(m.diagScore * .4) + ' of 40 correct</p>' +
      '<p>Choose a subject to review its lessons. Focus on the subjects your school requires.</p>' +
      '<ul>' + rows + '</ul></section>';
  }

  window.R5Patrick = { layout, syncPreview, page, greeting, studyGuide, completion, todayLessons, course, progressLessons, studyNext, diagnostic, lessonGroup };
})();
