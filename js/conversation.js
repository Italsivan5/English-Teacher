/* conversation.js - Conversation phase: dialogues with TTS bot lines and
   speech-recognition (or typed fallback) user responses */

(function () {
  if (!APP.requireProfileOrRedirect('../')) return;
  APP.renderHeader('conversation', '../');

  const UI_LANG = () => APP.getUILang();
  let convoData = null;
  let currentLevel = null;
  let currentDialogue = null;

  const levelSelectView = document.getElementById('level-select-view');
  const dialogueView = document.getElementById('dialogue-view');
  const levelTabsEl = document.getElementById('level-tabs');
  const dialogueGridEl = document.getElementById('dialogue-grid');
  const chatWindowEl = document.getElementById('chat-window');
  const controlsEl = document.getElementById('dialogue-controls');

  convoData = window.CONVERSATION_DATA;
  renderLevelTabs();
  selectLevel(getSuggestedLevelId());

  function getSuggestedLevelId() {
    const progress = APP.getProgress();
    for (const level of convoData.levels) {
      const done = level.dialogues.filter((d) => progress.conversation[d.id] && progress.conversation[d.id].completed).length;
      if (done < level.dialogues.length) return level.id;
    }
    return convoData.levels[convoData.levels.length - 1].id;
  }

  function renderLevelTabs() {
    levelTabsEl.innerHTML = convoData.levels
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
    currentLevel = convoData.levels.find((l) => l.id === levelId) || convoData.levels[0];
    levelTabsEl.querySelectorAll('.level-tab').forEach((btn) => {
      const isActive = btn.dataset.level === currentLevel.id;
      btn.classList.toggle('active', isActive);
      btn.style.background = isActive ? currentLevel.color : '#eee';
    });
    renderDialogues();
  }

  function renderDialogues() {
    const progress = APP.getProgress();
    dialogueGridEl.innerHTML = currentLevel.dialogues
      .map((d) => {
        const result = progress.conversation[d.id];
        const statusText = result && result.completed ? (UI_LANG() === 'he' ? '✅ הושלם' : '✅ Completed') : UI_LANG() === 'he' ? 'טרם נוסה' : 'Not tried yet';
        return `
        <div class="unit-card" data-dialogue="${d.id}" style="border-inline-start-color:${currentLevel.color}">
          <h3>${UI_LANG() === 'he' ? d.titleHe : d.title}</h3>
          <div class="mini-progress">${statusText}</div>
          <button class="btn" style="margin-top:10px; background:${currentLevel.color}; color:white;">${UI_LANG() === 'he' ? 'התחל שיחה' : 'Start Chat'}</button>
        </div>`;
      })
      .join('');
    dialogueGridEl.querySelectorAll('.unit-card').forEach((card) => {
      card.addEventListener('click', () => openDialogue(card.dataset.dialogue));
    });
  }

  document.getElementById('back-to-dialogues-btn').addEventListener('click', () => {
    dialogueView.style.display = 'none';
    levelSelectView.style.display = 'block';
    renderDialogues();
  });

  /* ---------------- Dialogue runner ---------------- */
  let convoState = null;

  function openDialogue(dialogueId) {
    currentDialogue = currentLevel.dialogues.find((d) => d.id === dialogueId);
    levelSelectView.style.display = 'none';
    dialogueView.style.display = 'block';
    convoState = { lineIndex: 0, correct: 0, total: currentDialogue.lines.filter((l) => l.speaker === 'user').length };
    chatWindowEl.innerHTML = '';
    controlsEl.innerHTML = '';
    playNextLine();
  }

  function addBubble(speaker, mainText, subText) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${speaker}`;
    bubble.innerHTML = `${mainText}${subText ? `<span class="sub">${subText}</span>` : ''}`;
    chatWindowEl.appendChild(bubble);
    chatWindowEl.scrollTop = chatWindowEl.scrollHeight;
    return bubble;
  }

  function playNextLine() {
    if (convoState.lineIndex >= currentDialogue.lines.length) return finishDialogue();
    const line = currentDialogue.lines[convoState.lineIndex];
    if (line.speaker === 'bot') {
      addBubble('bot', line.text, UI_LANG() === 'he' ? line.textHe : null);
      APP.speak(line.text, 'en-US');
      controlsEl.innerHTML = `
        <div style="text-align:center;">
          <button class="btn btn-secondary" id="continue-btn">${UI_LANG() === 'he' ? 'המשך ➡' : 'Continue ➡'}</button>
        </div>`;
      document.getElementById('continue-btn').addEventListener('click', () => {
        convoState.lineIndex++;
        playNextLine();
      });
    } else {
      renderUserTurn(line);
    }
  }

  function renderUserTurn(line) {
    const hintText = UI_LANG() === 'he' ? line.hintHe : line.hint;
    const supportsSpeech = APP.isSpeechRecognitionSupported();
    controlsEl.innerHTML = `
      <div class="feedback-banner" style="background:#fff3cd; color:#8a6d00;">💡 ${hintText}</div>
      ${
        supportsSpeech
          ? `<button class="mic-btn" id="mic-btn">🎤</button>
             <p style="text-align:center; opacity:0.7;" id="mic-status">${UI_LANG() === 'he' ? 'לחץ/י על המיקרופון ודבר/י באנגלית' : 'Tap the mic and speak in English'}</p>`
          : `<div style="text-align:center; margin-top:16px;">
               <input type="text" class="spelling-input" id="text-fallback-input" placeholder="${UI_LANG() === 'he' ? 'הקלד/י את התשובה באנגלית' : 'Type your answer in English'}" />
               <br><br>
               <button class="btn btn-primary btn-lg" id="text-fallback-btn">${UI_LANG() === 'he' ? 'שלח' : 'Send'}</button>
             </div>`
      }
      <div id="turn-feedback"></div>
    `;

    if (supportsSpeech) {
      document.getElementById('mic-btn').addEventListener('click', () => startListeningForLine(line));
    } else {
      const input = document.getElementById('text-fallback-input');
      const send = () => evaluateResponse(line, input.value);
      document.getElementById('text-fallback-btn').addEventListener('click', send);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') send();
      });
    }
  }

  function startListeningForLine(line) {
    const micBtn = document.getElementById('mic-btn');
    const status = document.getElementById('mic-status');
    micBtn.classList.add('listening');
    status.textContent = UI_LANG() === 'he' ? '🎙️ מקשיב...' : '🎙️ Listening...';
    APP.listen({
      lang: 'en-US',
      onResult: (transcript) => {
        evaluateResponse(line, transcript);
      },
      onError: (err) => {
        micBtn.classList.remove('listening');
        status.textContent =
          err === 'not-allowed'
            ? UI_LANG() === 'he'
              ? '⚠️ יש לאשר גישה למיקרופון'
              : '⚠️ Please allow microphone access'
            : UI_LANG() === 'he'
            ? '⚠️ לא הצלחתי לשמוע, נסה/י שוב'
            : "⚠️ I couldn't hear you, try again";
      },
      onEnd: () => micBtn.classList.remove('listening')
    });
  }

  function evaluateResponse(line, transcript) {
    const normalized = APP.normalizeForCompare(transcript);
    const correct = line.expected.some((phrase) => normalized.includes(APP.normalizeForCompare(phrase)));
    addBubble('user', transcript);
    const feedbackEl = document.getElementById('turn-feedback');
    if (feedbackEl) {
      feedbackEl.innerHTML = `
        <div class="feedback-banner ${correct ? 'correct' : 'incorrect'}">
          ${correct ? (UI_LANG() === 'he' ? '🎉 מצוין!' : '🎉 Great job!') : UI_LANG() === 'he' ? '👍 נסה/י שוב בפעם הבאה, כל התחלה קשה!' : "👍 Nice try, keep practicing!"}
        </div>`;
    }
    if (correct) {
      convoState.correct++;
      APP.addStars(1);
      APP.playCorrectSound();
    } else {
      APP.playIncorrectSound();
    }
    setTimeout(() => {
      convoState.lineIndex++;
      playNextLine();
    }, 1500);
  }

  function finishDialogue() {
    APP.recordConversationResult(currentDialogue.id, convoState.correct, convoState.total);
    APP.celebrate();
    controlsEl.innerHTML = `
      <div class="flashcard">
        <div class="emoji">🏆</div>
        <h2>${UI_LANG() === 'he' ? 'סיימת את השיחה!' : 'Conversation complete!'}</h2>
        <p>${UI_LANG() === 'he' ? 'ציון:' : 'Score:'} ${convoState.correct}/${convoState.total}</p>
      </div>
      <div style="text-align:center; margin-top:16px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
        <button class="btn btn-success btn-lg" id="redo-dialogue-btn">${UI_LANG() === 'he' ? '🔁 שוחח שוב' : '🔁 Chat Again'}</button>
        <button class="btn btn-outline btn-lg" id="back-dialogues-btn-2">${UI_LANG() === 'he' ? '⬅ לדיאלוגים' : '⬅ To Dialogues'}</button>
      </div>
    `;
    document.getElementById('redo-dialogue-btn').addEventListener('click', () => openDialogue(currentDialogue.id));
    document.getElementById('back-dialogues-btn-2').addEventListener('click', () => {
      dialogueView.style.display = 'none';
      levelSelectView.style.display = 'block';
      renderDialogues();
    });
  }
})();
