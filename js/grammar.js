/* grammar.js - Grammar phase: levels, topics, explanations, and exercises */

(function () {
  if (!APP.requireProfileOrRedirect('../')) return;
  APP.renderHeader('grammar', '../');

  const UI_LANG = () => APP.getUILang();
  let grammarData = null;
  let currentLevel = null;
  let currentTopic = null;

  const levelSelectView = document.getElementById('level-select-view');
  const topicView = document.getElementById('topic-view');
  const levelTabsEl = document.getElementById('level-tabs');
  const topicGridEl = document.getElementById('topic-grid');
  const topicContentEl = document.getElementById('topic-content');

  grammarData = window.GRAMMAR_DATA;
  renderLevelTabs();
  selectLevel(getSuggestedLevelId());

  function getSuggestedLevelId() {
    const progress = APP.getProgress();
    for (const level of grammarData.levels) {
      const done = level.topics.filter((t) => progress.grammar[t.id]).length;
      if (done < level.topics.length) return level.id;
    }
    return grammarData.levels[grammarData.levels.length - 1].id;
  }

  function renderLevelTabs() {
    levelTabsEl.innerHTML = grammarData.levels
      .map(
        (level) =>
          `<button class="level-tab" data-level="${level.id}">${UI_LANG() === 'he' ? level.nameHe : level.name}</button>`
      )
      .join('');
    levelTabsEl.querySelectorAll('.level-tab').forEach((btn) => {
      btn.addEventListener('click', () => selectLevel(btn.dataset.level));
    });
  }

  function selectLevel(levelId) {
    currentLevel = grammarData.levels.find((l) => l.id === levelId) || grammarData.levels[0];
    levelTabsEl.querySelectorAll('.level-tab').forEach((btn) => {
      const isActive = btn.dataset.level === currentLevel.id;
      btn.classList.toggle('active', isActive);
      btn.style.background = isActive ? currentLevel.color : '#eee';
    });
    renderTopics();
  }

  function renderTopics() {
    const progress = APP.getProgress();
    topicGridEl.innerHTML = currentLevel.topics
      .map((topic) => {
        const result = progress.grammar[topic.id];
        const scoreText = result ? `${result.bestScore}/${result.total}` : UI_LANG() === 'he' ? 'טרם נוסה' : 'Not tried yet';
        return `
        <div class="unit-card" data-topic="${topic.id}" style="border-inline-start-color:${currentLevel.color}">
          <h3>${UI_LANG() === 'he' ? topic.titleHe : topic.title}</h3>
          <div class="mini-progress">${scoreText}</div>
          <button class="btn btn-secondary" style="margin-top:10px;">${UI_LANG() === 'he' ? 'למד/י' : 'Learn'}</button>
        </div>`;
      })
      .join('');
    topicGridEl.querySelectorAll('.unit-card').forEach((card) => {
      card.addEventListener('click', () => openTopic(card.dataset.topic));
    });
  }

  function openTopic(topicId) {
    currentTopic = currentLevel.topics.find((t) => t.id === topicId);
    levelSelectView.style.display = 'none';
    topicView.style.display = 'block';
    renderExplanation();
  }

  document.getElementById('back-to-topics-btn').addEventListener('click', () => {
    topicView.style.display = 'none';
    levelSelectView.style.display = 'block';
    renderTopics();
  });

  function renderExplanation() {
    topicContentEl.innerHTML = `
      <div class="explanation-box">
        <h3>${UI_LANG() === 'he' ? currentTopic.titleHe : currentTopic.title}</h3>
        <p>${UI_LANG() === 'he' ? currentTopic.explanationHe : currentTopic.explanation}</p>
        <div>
          ${currentTopic.examples
            .map(
              (ex) =>
                `<div class="example-line"><strong dir="ltr" style="display:block; text-align:start;">${ex.en}</strong><br><span style="opacity:0.7;">${ex.he}</span></div>`
            )
            .join('')}
        </div>
      </div>
      <div style="text-align:center;">
        <button class="btn btn-primary btn-lg" id="start-exercises-btn">${UI_LANG() === 'he' ? 'התחל תרגילים ✏️' : 'Start Exercises ✏️'}</button>
      </div>
    `;
    document.getElementById('start-exercises-btn').addEventListener('click', startExercises);
  }

  /* ---------------- Exercises ---------------- */
  let exState = null;

  function startExercises() {
    exState = { idx: 0, correct: 0, total: currentTopic.exercises.length };
    renderExercise();
  }

  function renderExercise() {
    if (exState.idx >= exState.total) return renderExerciseSummary();
    const ex = currentTopic.exercises[exState.idx];
    if (ex.type === 'multiple-choice') renderMultipleChoice(ex);
    else renderFillBlank(ex);
  }

  function renderMultipleChoice(ex) {
    topicContentEl.innerHTML = `
      <div class="activity-progress">${exState.idx + 1}/${exState.total}</div>
      <div class="flashcard">
        <div dir="ltr" style="font-size:1.3rem; font-weight:700; text-align:center;">${ex.question}</div>
      </div>
      <div class="choices">
        ${APP.shuffle(ex.options)
          .map((opt) => `<button class="choice-btn" data-opt="${opt}" dir="ltr">${opt}</button>`)
          .join('')}
      </div>
    `;
    document.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const correct = btn.dataset.opt === ex.answer;
        document.querySelectorAll('.choice-btn').forEach((b) => (b.disabled = true));
        btn.classList.add(correct ? 'correct' : 'incorrect');
        if (!correct) document.querySelector(`.choice-btn[data-opt="${ex.answer}"]`).classList.add('correct');
        handleExerciseAnswer(correct);
      });
    });
  }

  function renderFillBlank(ex) {
    topicContentEl.innerHTML = `
      <div class="activity-progress">${exState.idx + 1}/${exState.total}</div>
      <div class="flashcard">
        <div dir="ltr" style="font-size:1.3rem; font-weight:700; text-align:center;">${ex.question}</div>
      </div>
      <div style="text-align:center; margin-top:16px;">
        <input type="text" class="spelling-input" id="fillblank-input" dir="ltr" autocomplete="off" placeholder="${UI_LANG() === 'he' ? 'הקלד/י את התשובה' : 'Type your answer'}" />
        <br><br>
        <button class="btn btn-primary btn-lg" id="check-fillblank-btn">${UI_LANG() === 'he' ? 'בדוק' : 'Check'}</button>
      </div>
      <div id="fillblank-feedback"></div>
    `;
    const input = document.getElementById('fillblank-input');
    const check = () => {
      const correct = APP.normalizeForCompare(input.value) === APP.normalizeForCompare(ex.answer);
      input.classList.add(correct ? 'correct' : 'incorrect');
      input.disabled = true;
      document.getElementById('fillblank-feedback').innerHTML = `
        <div class="feedback-banner ${correct ? 'correct' : 'incorrect'}">
          ${correct ? (UI_LANG() === 'he' ? '🎉 נכון!' : '🎉 Correct!') : `${UI_LANG() === 'he' ? 'התשובה הנכונה:' : 'Correct answer:'} <span dir="ltr">${ex.answer}</span>`}
        </div>`;
      handleExerciseAnswer(correct);
    };
    document.getElementById('check-fillblank-btn').addEventListener('click', check);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') check();
    });
    input.focus();
  }

  function handleExerciseAnswer(correct) {
    if (correct) {
      exState.correct++;
      APP.addStars(1);
      APP.playCorrectSound();
    } else {
      APP.playIncorrectSound();
    }
    setTimeout(() => {
      exState.idx++;
      renderExercise();
    }, 1100);
  }

  function renderExerciseSummary() {
    APP.recordGrammarScore(currentTopic.id, exState.correct, exState.total);
    APP.celebrate();
    topicContentEl.innerHTML = `
      <div class="flashcard">
        <div class="emoji">🏆</div>
        <h2>${UI_LANG() === 'he' ? 'סיימת את הנושא!' : 'Topic complete!'}</h2>
        <p>${UI_LANG() === 'he' ? 'ציון:' : 'Score:'} ${exState.correct}/${exState.total}</p>
      </div>
      <div style="text-align:center; margin-top:16px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <button class="btn btn-success btn-lg" id="redo-topic-btn">${UI_LANG() === 'he' ? '🔁 תרגל שוב' : '🔁 Practice Again'}</button>
        <button class="btn btn-outline btn-lg" id="back-topics-btn-2">${UI_LANG() === 'he' ? '⬅ לנושאים' : '⬅ To Topics'}</button>
      </div>
    `;
    document.getElementById('redo-topic-btn').addEventListener('click', startExercises);
    document.getElementById('back-topics-btn-2').addEventListener('click', () => {
      topicView.style.display = 'none';
      levelSelectView.style.display = 'block';
      renderTopics();
    });
  }
})();
