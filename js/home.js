/* home.js - Landing page logic: profile picker + dashboard with progress */

(async function () {
  APP.renderHeader(null, '');

  const profilePickerSection = document.getElementById('profile-picker-section');
  const dashboardSection = document.getElementById('dashboard-section');

  function renderAvatarPicker(selected) {
    const wrap = document.getElementById('avatar-picker');
    wrap.innerHTML = APP.AVATARS.map(
      (a) => `<div class="avatar-option ${a === selected ? 'selected' : ''}" data-avatar="${a}">${a}</div>`
    ).join('');
    wrap.querySelectorAll('.avatar-option').forEach((el) => {
      el.addEventListener('click', () => {
        wrap.querySelectorAll('.avatar-option').forEach((o) => o.classList.remove('selected'));
        el.classList.add('selected');
      });
    });
  }

  function renderProfileList() {
    const profiles = APP.getProfiles();
    const list = document.getElementById('profile-list');
    if (profiles.length === 0) {
      list.innerHTML = `<p style="opacity:0.6;" data-i18n-he="עדיין אין פרופילים - צור/י אחד למטה!" data-i18n-en="No profiles yet - create one below!">עדיין אין פרופילים - צור/י אחד למטה!</p>`;
    } else {
      list.innerHTML = profiles
        .map(
          (p) => `
        <div class="profile-card" data-id="${p.id}">
          <button class="delete-btn" data-delete="${p.id}" title="Delete">✖</button>
          <div class="avatar">${p.avatar}</div>
          <div>${p.name}</div>
          <div style="font-size:0.8rem; opacity:0.6;">⭐ ${(p.progress && p.progress.stars) || 0}</div>
        </div>`
        )
        .join('');

      list.querySelectorAll('.profile-card').forEach((card) => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('.delete-btn')) return;
          APP.setActiveProfileId(card.dataset.id);
          init();
        });
      });
      list.querySelectorAll('[data-delete]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (confirm('Delete this profile? / למחוק את הפרופיל?')) {
            APP.deleteProfile(btn.dataset.delete);
            renderProfileList();
          }
        });
      });
    }
    APP.applyTranslations();
  }

  document.getElementById('create-profile-btn').addEventListener('click', () => {
    const nameInput = document.getElementById('new-profile-name');
    const selected = document.querySelector('.avatar-option.selected');
    const name = nameInput.value.trim() || 'Student';
    const avatar = selected ? selected.dataset.avatar : undefined;
    APP.createProfile(name, avatar);
    init();
  });

  async function computeProgress() {
    try {
      const vocabData = window.VOCABULARY_DATA;
      const grammarData = window.GRAMMAR_DATA;
      const convoData = window.CONVERSATION_DATA;

      const progress = APP.getProgress();

      // Vocabulary: % of words mastered
      let totalWords = 0;
      let masteredWords = 0;
      vocabData.levels.forEach((level) =>
        level.units.forEach((unit) =>
          unit.words.forEach((w) => {
            totalWords++;
            const entry = progress.vocabulary[w.en];
            if (entry && entry.status === 'mastered') masteredWords++;
          })
        )
      );
      const vocabPct = totalWords ? Math.round((masteredWords / totalWords) * 100) : 0;

      // Grammar: % of topics with a recorded score
      let totalTopics = 0;
      let doneTopics = 0;
      grammarData.levels.forEach((level) =>
        level.topics.forEach((t) => {
          totalTopics++;
          if (progress.grammar[t.id]) doneTopics++;
        })
      );
      const grammarPct = totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0;

      // Conversation: % of dialogues completed
      let totalDialogues = 0;
      let doneDialogues = 0;
      convoData.levels.forEach((level) =>
        level.dialogues.forEach((d) => {
          totalDialogues++;
          if (progress.conversation[d.id] && progress.conversation[d.id].completed) doneDialogues++;
        })
      );
      const convoPct = totalDialogues ? Math.round((doneDialogues / totalDialogues) * 100) : 0;

      document.getElementById('vocab-progress-fill').style.width = vocabPct + '%';
      document.getElementById('vocab-progress-text').textContent = vocabPct + '%';
      document.getElementById('grammar-progress-fill').style.width = grammarPct + '%';
      document.getElementById('grammar-progress-text').textContent = grammarPct + '%';
      document.getElementById('convo-progress-fill').style.width = convoPct + '%';
      document.getElementById('convo-progress-text').textContent = convoPct + '%';
    } catch (e) {
      // If data fails to load, silently skip progress display
    }
  }

  function init() {
    const profile = APP.getActiveProfile();
    if (!profile) {
      profilePickerSection.style.display = 'block';
      dashboardSection.style.display = 'none';
      renderAvatarPicker();
      renderProfileList();
    } else {
      profilePickerSection.style.display = 'none';
      dashboardSection.style.display = 'block';
      APP.renderHeader(null, '');
      computeProgress();
    }
  }

  document.getElementById('switch-profile-btn').addEventListener('click', () => {
    localStorage.removeItem('et_active_profile');
    init();
  });

  init();
})();
