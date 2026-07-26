/* vocabulary.js - Vocabulary phase: levels, units, and mixed activities
   (flashcards, multiple-choice quiz, matching game, spelling, fill-in-the-blank) */

(function () {
  if (!APP.requireProfileOrRedirect('../')) return;
  APP.renderHeader('vocabulary', '../');

  const UI_LANG = () => APP.getUILang();
  let vocabData = null;
  let currentLevel = null;
  let currentUnit = null;

  const levelSelectView = document.getElementById('level-select-view');
  const activityView = document.getElementById('activity-view');
  const levelTabsEl = document.getElementById('level-tabs');
  const unitGridEl = document.getElementById('unit-grid');
  const activityContentEl = document.getElementById('activity-content');
  const activityProgressEl = document.getElementById('activity-progress');

  vocabData = window.VOCABULARY_DATA;
  renderLevelTabs();
  selectLevel(getSuggestedLevelId());

  function getSuggestedLevelId() {
    // Suggest the first level that isn't fully mastered yet, else last level.
    const progress = APP.getProgress();
    for (const level of vocabData.levels) {
      const words = level.units.flatMap((u) => u.words);
      const mastered = words.filter((w) => (progress.vocabulary[w.en] || {}).status === 'mastered').length;
      if (mastered < words.length) return level.id;
    }
    return vocabData.levels[vocabData.levels.length - 1].id;
  }

  function renderLevelTabs() {
    levelTabsEl.innerHTML = vocabData.levels
      .map(
        (level) =>
          `<button class="level-tab" data-level="${level.id}" style="--tab-color:${level.color}">${
            UI_LANG() === 'he' ? level.nameHe : level.name
          }</button>`
      )
      .join('');
    levelTabsEl.querySelectorAll('.level-tab').forEach((btn) => {
      btn.addEventListener('click', () => selectLevel(btn.dataset.level));
    });
  }

  function selectLevel(levelId) {
    currentLevel = vocabData.levels.find((l) => l.id === levelId) || vocabData.levels[0];
    levelTabsEl.querySelectorAll('.level-tab').forEach((btn) => {
      const isActive = btn.dataset.level === currentLevel.id;
      btn.classList.toggle('active', isActive);
      btn.style.background = isActive ? currentLevel.color : '#eee';
    });
    renderUnits();
  }

  function renderUnits() {
    const progress = APP.getProgress();
    unitGridEl.innerHTML = currentLevel.units
      .map((unit) => {
        const mastered = unit.words.filter((w) => (progress.vocabulary[w.en] || {}).status === 'mastered').length;
        return `
        <div class="unit-card" data-unit="${unit.id}" style="border-inline-start-color:${currentLevel.color}">
          <h3>${UI_LANG() === 'he' ? unit.titleHe : unit.title}</h3>
          <div class="mini-progress">${mastered}/${unit.words.length} ${UI_LANG() === 'he' ? 'נשלטו' : 'mastered'}</div>
          <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${Math.round(
            (mastered / unit.words.length) * 100
          )}%; background:${currentLevel.color}"></div></div>
          <button class="btn btn-success" style="margin-top:10px;">${UI_LANG() === 'he' ? 'התחל' : 'Start'}</button>
        </div>`;
      })
      .join('');
    unitGridEl.querySelectorAll('.unit-card').forEach((card) => {
      card.addEventListener('click', () => startUnit(card.dataset.unit));
    });
  }

  /* ---------------- Activity state machine ---------------- */
  const ACTIVITY_ORDER = ['flashcards', 'quiz', 'match', 'spelling', 'fillblank', 'summary'];
  let state = null;

  function startUnit(unitId) {
    currentUnit = currentLevel.units.find((u) => u.id === unitId);
    state = {
      unit: currentUnit,
      activityIndex: 0,
      stars: 0,
      correctCount: 0,
      totalCount: 0
    };
    levelSelectView.style.display = 'none';
    activityView.style.display = 'block';
    runCurrentActivity();
  }

  document.getElementById('back-to-units-btn').addEventListener('click', () => {
    activityView.style.display = 'none';
    levelSelectView.style.display = 'block';
    renderUnits();
  });

  function nextActivity() {
    state.activityIndex++;
    runCurrentActivity();
  }

  function runCurrentActivity() {
    const activity = ACTIVITY_ORDER[state.activityIndex];
    activityProgressEl.textContent = `${UI_LANG() === 'he' ? currentUnit.titleHe : currentUnit.title} · ${
      state.activityIndex + 1
    }/${ACTIVITY_ORDER.length}`;
    if (activity === 'flashcards') runFlashcards();
    else if (activity === 'quiz') runQuiz();
    else if (activity === 'match') runMatch();
    else if (activity === 'spelling') runSpelling();
    else if (activity === 'fillblank') runFillBlank();
    else if (activity === 'summary') runSummary();
  }

  function allLevelWords() {
    return vocabData.levels.flatMap((l) => l.units.flatMap((u) => u.words));
  }

  // Words don't all need hand-written examples in the data file. If a word
  // has no "example"/"exampleHe", generate a simple template sentence based
  // on its part of speech so every activity still works.
  function getExample(w) {
    if (w.example && w.exampleHe) return { example: w.example, exampleHe: w.exampleHe };
    const startsWithVowel = /^[aeiou]/i.test(w.en);
    const article = startsWithVowel ? 'an' : 'a';
    switch (w.pos) {
      case 'verb':
        return { example: `I like to ${w.en}.`, exampleHe: `אני אוהב/ת ${w.he}.` };
      case 'adjective':
        return { example: `This is very ${w.en}.`, exampleHe: `זה מאוד ${w.he}.` };
      case 'adverb':
      case 'connector':
        return { example: `${w.en[0].toUpperCase()}${w.en.slice(1)}, that is true.`, exampleHe: `${w.he}, זה נכון.` };
      case 'number':
        return { example: `I have ${w.en} apples.`, exampleHe: `יש לי ${w.he} תפוחים.` };
      case 'noun':
        return { example: `I can see ${article} ${w.en}.`, exampleHe: `אני רואה ${w.he}.` };
      default:
        return { example: `Let's learn the word "${w.en}".`, exampleHe: `בוא/י נלמד את המילה "${w.he}".` };
    }
  }

  /* ---------------- 1. Flashcards ---------------- */
  function runFlashcards() {
    let idx = 0;
    const words = currentUnit.words;

    function render() {
      const w = words[idx];
      const ex = getExample(w);
      activityContentEl.innerHTML = `
        <div class="flashcard" id="flashcard">
          <div class="emoji">${w.emoji || '📘'}</div>
          <div class="word-en">${w.en}</div>
          <div class="word-he" id="flashcard-he" style="display:none;">${w.he}</div>
          <div class="example" id="flashcard-example" style="display:none;">${ex.example}<br>${ex.exampleHe}</div>
          <button class="speaker-btn" id="speak-btn">🔊</button>
          <div class="tap-hint" data-i18n-he="הקש/י על הכרטיס כדי לראות תרגום" data-i18n-en="Tap the card to see translation">הקש/י על הכרטיס כדי לראות תרגום</div>
        </div>
        <div style="text-align:center; margin-top:16px;">
          <button class="btn btn-primary btn-lg" id="next-flashcard-btn">${idx < words.length - 1 ? (UI_LANG() === 'he' ? 'הבא ➡' : 'Next ➡') : (UI_LANG() === 'he' ? 'המשך לחידון 🎯' : 'Continue to Quiz 🎯')}</button>
        </div>
      `;
      APP.applyTranslations();
      const card = document.getElementById('flashcard');
      card.addEventListener('click', (e) => {
        if (e.target.id === 'speak-btn') return;
        document.getElementById('flashcard-he').style.display = 'block';
        document.getElementById('flashcard-example').style.display = 'block';
      });
      document.getElementById('speak-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        APP.speak(w.en, 'en-US');
      });
      document.getElementById('next-flashcard-btn').addEventListener('click', () => {
        idx++;
        if (idx >= words.length) nextActivity();
        else render();
      });
      APP.speak(w.en, 'en-US');
    }
    render();
  }

  /* ---------------- 2. Multiple-choice quiz ---------------- */
  function runQuiz() {
    const words = APP.shuffle(currentUnit.words);
    let idx = 0;
    const pool = allLevelWords();

    function buildOptions(correctWord) {
      const distractors = APP.shuffle(pool.filter((w) => w.en !== correctWord.en)).slice(0, 3);
      return APP.shuffle([correctWord, ...distractors]);
    }

    function render() {
      if (idx >= words.length) return nextActivity();
      const w = words[idx];
      const askEnglish = Math.random() > 0.5;
      const options = buildOptions(w);
      activityContentEl.innerHTML = `
        <div class="flashcard">
          <div class="emoji">${w.emoji || '❓'}</div>
          <div class="word-${askEnglish ? 'he' : 'en'}" style="font-size:1.8rem;">${askEnglish ? w.he : w.en}</div>
          <div class="tap-hint">${UI_LANG() === 'he' ? 'בחר/י את התרגום הנכון' : 'Choose the correct translation'}</div>
        </div>
        <div class="choices" id="choices-container">
          ${options
            .map(
              (opt) =>
                `<button class="choice-btn" data-word="${opt.en}">${askEnglish ? opt.en : opt.he}</button>`
            )
            .join('')}
        </div>
      `;
      document.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const correct = btn.dataset.word === w.en;
          document.querySelectorAll('.choice-btn').forEach((b) => (b.disabled = true));
          btn.classList.add(correct ? 'correct' : 'incorrect');
          if (!correct) {
            document.querySelector(`.choice-btn[data-word="${w.en}"]`).classList.add('correct');
          }
          handleAnswer(w.en, correct);
          setTimeout(() => {
            idx++;
            render();
          }, 900);
        });
      });
    }
    render();
  }

  /* ---------------- 3. Match game ---------------- */
  function runMatch() {
    const batches = chunk(APP.shuffle(currentUnit.words), 6);
    let batchIdx = 0;

    function renderBatch() {
      if (batchIdx >= batches.length) return nextActivity();
      const words = batches[batchIdx];
      const enTiles = words.map((w) => ({ key: w.en, label: w.en, wordEn: w.en }));
      const heTiles = words.map((w) => ({ key: w.en + '-he', label: w.he, wordEn: w.en }));
      const tiles = APP.shuffle([...enTiles, ...heTiles]);
      let selected = null;
      let matchedCount = 0;

      activityContentEl.innerHTML = `
        <p style="text-align:center;">${UI_LANG() === 'he' ? `התאמות: סבב ${batchIdx + 1}/${batches.length}` : `Matching: round ${batchIdx + 1}/${batches.length}`}</p>
        <div class="match-grid" id="match-grid">
          ${tiles.map((t) => `<div class="match-tile" data-key="${t.key}" data-word="${t.wordEn}">${t.label}</div>`).join('')}
        </div>
      `;

      document.querySelectorAll('.match-tile').forEach((tile) => {
        tile.addEventListener('click', () => {
          if (tile.classList.contains('matched') || tile === selected) return;
          if (!selected) {
            selected = tile;
            tile.classList.add('selected');
            return;
          }
          const isMatch = selected.dataset.word === tile.dataset.word && selected !== tile;
          if (isMatch) {
            selected.classList.remove('selected');
            selected.classList.add('matched');
            tile.classList.add('matched');
            matchedCount += 2;
            handleAnswer(tile.dataset.word, true);
            selected = null;
            if (matchedCount === tiles.length) {
              setTimeout(() => {
                batchIdx++;
                renderBatch();
              }, 700);
            }
          } else {
            tile.classList.add('wrong');
            selected.classList.add('wrong');
            setTimeout(() => {
              tile.classList.remove('wrong');
              selected.classList.remove('wrong', 'selected');
              selected = null;
            }, 500);
          }
        });
      });
    }
    renderBatch();
  }

  /* ---------------- 4. Spelling ---------------- */
  function runSpelling() {
    const words = APP.shuffle(currentUnit.words);
    let idx = 0;

    function render() {
      if (idx >= words.length) return nextActivity();
      const w = words[idx];
      activityContentEl.innerHTML = `
        <div class="flashcard">
          <div class="emoji">${w.emoji || '✏️'}</div>
          <div class="word-he">${w.he}</div>
          <button class="speaker-btn" id="speak-btn">🔊</button>
        </div>
        <div style="text-align:center; margin-top:16px;">
          <input type="text" class="spelling-input" id="spelling-input" autocomplete="off" placeholder="${UI_LANG() === 'he' ? 'הקלד/י את המילה באנגלית' : 'Type the word in English'}" />
          <br><br>
          <button class="btn btn-primary btn-lg" id="check-spelling-btn">${UI_LANG() === 'he' ? 'בדוק' : 'Check'}</button>
        </div>
        <div id="spelling-feedback"></div>
      `;
      document.getElementById('speak-btn').addEventListener('click', () => APP.speak(w.en, 'en-US'));
      const input = document.getElementById('spelling-input');
      const check = () => {
        const correct = APP.normalizeForCompare(input.value) === APP.normalizeForCompare(w.en);
        input.classList.add(correct ? 'correct' : 'incorrect');
        input.disabled = true;
        document.getElementById('spelling-feedback').innerHTML = `
          <div class="feedback-banner ${correct ? 'correct' : 'incorrect'}">
            ${correct ? (UI_LANG() === 'he' ? '🎉 נכון!' : '🎉 Correct!') : `${UI_LANG() === 'he' ? 'התשובה הנכונה:' : 'Correct answer:'} ${w.en}`}
          </div>`;
        handleAnswer(w.en, correct);
        setTimeout(() => {
          idx++;
          render();
        }, 1200);
      };
      document.getElementById('check-spelling-btn').addEventListener('click', check);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') check();
      });
      input.focus();
    }
    render();
  }

  /* ---------------- 5. Fill in the blank ---------------- */
  function runFillBlank() {
    const words = APP.shuffle(currentUnit.words);
    let idx = 0;
    const pool = allLevelWords();

    function render() {
      if (idx >= words.length) return nextActivity();
      const w = words[idx];
      const ex = getExample(w);
      const sentence = ex.example.replace(new RegExp(`\\b${escapeRegExp(w.en)}\\b`, 'i'), '_____');
      const distractors = APP.shuffle(pool.filter((x) => x.en !== w.en)).slice(0, 3);
      const options = APP.shuffle([w, ...distractors]);
      activityContentEl.innerHTML = `
        <div class="flashcard">
          <div style="font-size:1.3rem; font-weight:700;">${sentence}</div>
          <div class="tap-hint">${ex.exampleHe}</div>
        </div>
        <div class="choices">
          ${options.map((opt) => `<button class="choice-btn" data-word="${opt.en}">${opt.en}</button>`).join('')}
        </div>
      `;
      document.querySelectorAll('.choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const correct = btn.dataset.word === w.en;
          document.querySelectorAll('.choice-btn').forEach((b) => (b.disabled = true));
          btn.classList.add(correct ? 'correct' : 'incorrect');
          if (!correct) document.querySelector(`.choice-btn[data-word="${w.en}"]`).classList.add('correct');
          handleAnswer(w.en, correct);
          setTimeout(() => {
            idx++;
            render();
          }, 900);
        });
      });
    }
    render();
  }

  /* ---------------- 6. Summary ---------------- */
  function runSummary() {
    APP.celebrate();
    activityContentEl.innerHTML = `
      <div class="flashcard">
        <div class="emoji">🏆</div>
        <h2>${UI_LANG() === 'he' ? 'כל הכבוד! סיימת את היחידה' : 'Great job! Unit complete'}</h2>
        <p>${UI_LANG() === 'he' ? 'כוכבים שהרווחת ביחידה זו:' : 'Stars earned this unit:'} ⭐ ${state.stars}</p>
        <p>${UI_LANG() === 'he' ? 'תשובות נכונות:' : 'Correct answers:'} ${state.correctCount}/${state.totalCount}</p>
      </div>
      <div style="text-align:center; margin-top:16px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <button class="btn btn-success btn-lg" id="redo-unit-btn">${UI_LANG() === 'he' ? '🔁 תרגל שוב' : '🔁 Practice Again'}</button>
        <button class="btn btn-outline btn-lg" id="back-units-btn-2">${UI_LANG() === 'he' ? '⬅ ליחידות' : '⬅ To Units'}</button>
      </div>
    `;
    document.getElementById('redo-unit-btn').addEventListener('click', () => startUnit(currentUnit.id));
    document.getElementById('back-units-btn-2').addEventListener('click', () => {
      activityView.style.display = 'none';
      levelSelectView.style.display = 'block';
      renderUnits();
    });
  }

  /* ---------------- Helpers ---------------- */
  function handleAnswer(wordEn, correct) {
    state.totalCount++;
    if (correct) {
      state.correctCount++;
      state.stars++;
      APP.addStars(1);
      APP.playCorrectSound();
    } else {
      APP.playIncorrectSound();
    }
    APP.recordWordResult(wordEn, correct);
  }

  function chunk(array, size) {
    const result = [];
    for (let i = 0; i < array.length; i += size) result.push(array.slice(i, i + size));
    return result;
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
})();
