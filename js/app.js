/* ==========================================================================
   app.js - Shared app shell: profiles, progress, TTS, speech recognition,
   translations, sound effects, and header/nav rendering.
   ========================================================================== */

const APP = (() => {
  const STORAGE_KEYS = {
    PROFILES: 'et_profiles',
    ACTIVE_PROFILE: 'et_active_profile',
    UI_LANG: 'et_ui_lang'
  };

  const AVATARS = ['🦊', '🐼', '🐸', '🦄', '🐵', '🐧', '🦁', '🐨', '🐯', '🐰'];

  /* ---------------- Profiles ---------------- */
  function getProfiles() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILES)) || [];
    } catch {
      return [];
    }
  }

  function saveProfiles(profiles) {
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
  }

  function createProfile(name, avatar) {
    const profiles = getProfiles();
    const id = 'p_' + Date.now();
    const profile = {
      id,
      name: name || 'Student',
      avatar: avatar || AVATARS[Math.floor(Math.random() * AVATARS.length)],
      progress: { vocabulary: {}, grammar: {}, conversation: {}, stars: 0 },
      createdAt: Date.now()
    };
    profiles.push(profile);
    saveProfiles(profiles);
    setActiveProfileId(id);
    return profile;
  }

  function deleteProfile(id) {
    const profiles = getProfiles().filter((p) => p.id !== id);
    saveProfiles(profiles);
    if (getActiveProfileId() === id) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE);
    }
  }

  function getActiveProfileId() {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE);
  }

  function setActiveProfileId(id) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE, id);
  }

  function getActiveProfile() {
    const id = getActiveProfileId();
    if (!id) return null;
    return getProfiles().find((p) => p.id === id) || null;
  }

  function updateActiveProfile(mutator) {
    const profiles = getProfiles();
    const id = getActiveProfileId();
    const idx = profiles.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    mutator(profiles[idx]);
    saveProfiles(profiles);
    return profiles[idx];
  }

  /* ---------------- Progress ---------------- */
  function getProgress() {
    const profile = getActiveProfile();
    if (!profile) return { vocabulary: {}, grammar: {}, conversation: {}, stars: 0 };
    profile.progress = profile.progress || { vocabulary: {}, grammar: {}, conversation: {}, stars: 0 };
    return profile.progress;
  }

  function addStars(amount) {
    updateActiveProfile((p) => {
      p.progress = p.progress || { vocabulary: {}, grammar: {}, conversation: {}, stars: 0 };
      p.progress.stars = (p.progress.stars || 0) + amount;
    });
  }

  // status: 'new' | 'learning' | 'mastered'
  function recordWordResult(wordEn, correct) {
    updateActiveProfile((p) => {
      p.progress = p.progress || { vocabulary: {}, grammar: {}, conversation: {}, stars: 0 };
      const v = p.progress.vocabulary;
      const entry = v[wordEn] || { streak: 0, seen: 0, status: 'new' };
      entry.seen += 1;
      if (correct) {
        entry.streak += 1;
        if (entry.streak >= 3) entry.status = 'mastered';
        else entry.status = 'learning';
      } else {
        entry.streak = 0;
        entry.status = 'learning';
      }
      v[wordEn] = entry;
    });
  }

  function getWordStatus(wordEn) {
    const progress = getProgress();
    return (progress.vocabulary[wordEn] && progress.vocabulary[wordEn].status) || 'new';
  }

  function recordGrammarScore(topicId, score, total) {
    updateActiveProfile((p) => {
      p.progress = p.progress || { vocabulary: {}, grammar: {}, conversation: {}, stars: 0 };
      const existing = p.progress.grammar[topicId] || { bestScore: 0, total: 0 };
      p.progress.grammar[topicId] = {
        bestScore: Math.max(existing.bestScore || 0, score),
        total
      };
    });
  }

  function recordConversationResult(dialogueId, score, total) {
    updateActiveProfile((p) => {
      p.progress = p.progress || { vocabulary: {}, grammar: {}, conversation: {}, stars: 0 };
      const existing = p.progress.conversation[dialogueId] || { bestScore: 0, total: 0, completed: false };
      p.progress.conversation[dialogueId] = {
        bestScore: Math.max(existing.bestScore || 0, score),
        total,
        completed: true
      };
    });
  }

  /* ---------------- UI Language (Hebrew / English interface) ---------------- */
  function getUILang() {
    return localStorage.getItem(STORAGE_KEYS.UI_LANG) || 'he';
  }

  function setUILang(lang) {
    localStorage.setItem(STORAGE_KEYS.UI_LANG, lang);
    applyTranslations();
  }

  function applyTranslations() {
    const lang = getUILang();
    document.documentElement.lang = lang === 'he' ? 'he' : 'en';
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n-he][data-i18n-en]').forEach((el) => {
      const text = lang === 'he' ? el.dataset.i18nHe : el.dataset.i18nEn;
      if (text != null) el.textContent = text;
    });
  }

  /* ---------------- Text-to-Speech ---------------- */
  let voicesCache = [];
  function loadVoices() {
    voicesCache = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
  }
  if (window.speechSynthesis) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text, lang = 'en-US') {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.9;
    const voice = voicesCache.find((v) => v.lang === lang) || voicesCache.find((v) => v.lang && v.lang.startsWith(lang.split('-')[0]));
    if (voice) utter.voice = voice;
    window.speechSynthesis.speak(utter);
  }

  /* ---------------- Speech Recognition (for conversation phase) ---------------- */
  function isSpeechRecognitionSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function listen({ lang = 'en-US', onResult, onError, onStart, onEnd }) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onError) onError('unsupported');
      return null;
    }
    const recognition = new SR();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => onStart && onStart();
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult && onResult(transcript);
    };
    recognition.onerror = (event) => onError && onError(event.error);
    recognition.onend = () => onEnd && onEnd();
    recognition.start();
    return recognition;
  }

  /* ---------------- Sound effects (WebAudio, no files needed) ---------------- */
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', delay = 0) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = 0.15;
    osc.connect(gain);
    gain.connect(ctx.destination);
    const startTime = ctx.currentTime + delay;
    osc.start(startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.stop(startTime + duration);
  }

  function playCorrectSound() {
    playTone(523.25, 0.12, 'sine', 0);
    playTone(659.25, 0.12, 'sine', 0.1);
    playTone(783.99, 0.2, 'sine', 0.2);
  }

  function playIncorrectSound() {
    playTone(220, 0.25, 'sawtooth', 0);
  }

  function playStarSound() {
    playTone(880, 0.1, 'triangle', 0);
    playTone(1046.5, 0.15, 'triangle', 0.08);
  }

  /* ---------------- Confetti (lightweight CSS-based) ---------------- */
  function celebrate() {
    const colors = ['#ff6b6b', '#ffd166', '#6bcB77', '#4d96ff', '#9b5de5'];
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);
    for (let i = 0; i < 30; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = Math.random() * 0.4 + 's';
      piece.style.animationDuration = 1.5 + Math.random() * 1 + 's';
      container.appendChild(piece);
    }
    setTimeout(() => container.remove(), 3000);
  }

  /* ---------------- Shared header/nav rendering ---------------- */
  function renderHeader(activePage, rootPrefix = '') {
    const header = document.getElementById('app-header');
    if (!header) return;
    const profile = getActiveProfile();
    const lang = getUILang();
    header.innerHTML = `
      <div class="header-inner">
        <a href="${rootPrefix}index.html" class="logo">
          <span class="logo-emoji">🦉</span>
          <span data-i18n-he="המורה לאנגלית שלי" data-i18n-en="My English Teacher">${lang === 'he' ? 'המורה לאנגלית שלי' : 'My English Teacher'}</span>
        </a>
        <nav class="main-nav">
          <a href="${rootPrefix}pages/vocabulary.html" class="${activePage === 'vocabulary' ? 'active' : ''}" data-i18n-he="אוצר מילים" data-i18n-en="Vocabulary">אוצר מילים</a>
          <a href="${rootPrefix}pages/grammar.html" class="${activePage === 'grammar' ? 'active' : ''}" data-i18n-he="דקדוק" data-i18n-en="Grammar">דקדוק</a>
          <a href="${rootPrefix}pages/conversation.html" class="${activePage === 'conversation' ? 'active' : ''}" data-i18n-he="שיחה" data-i18n-en="Conversation">שיחה</a>
        </nav>
        <div class="header-right">
          <button id="lang-toggle-btn" class="pill-btn" title="Toggle language">${lang === 'he' ? 'HE' : 'EN'}</button>
          ${profile ? `<span class="profile-chip"><span>${profile.avatar}</span> ${profile.name} <span class="stars-chip">⭐ ${(profile.progress && profile.progress.stars) || 0}</span></span>` : ''}
        </div>
      </div>
    `;
    const toggleBtn = document.getElementById('lang-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        setUILang(getUILang() === 'he' ? 'en' : 'he');
        renderHeader(activePage, rootPrefix);
      });
    }
    applyTranslations();
  }

  function requireProfileOrRedirect(rootPrefix = '') {
    if (!getActiveProfile()) {
      window.location.href = rootPrefix + 'index.html';
      return false;
    }
    return true;
  }

  /* ---------------- Helpers ---------------- */
  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function normalizeForCompare(str) {
    return str.toLowerCase().replace(/[.,!?']/g, '').trim();
  }

  return {
    AVATARS,
    getProfiles,
    createProfile,
    deleteProfile,
    getActiveProfile,
    setActiveProfileId,
    getActiveProfileId,
    getProgress,
    addStars,
    recordWordResult,
    getWordStatus,
    recordGrammarScore,
    recordConversationResult,
    getUILang,
    setUILang,
    applyTranslations,
    speak,
    isSpeechRecognitionSupported,
    listen,
    playCorrectSound,
    playIncorrectSound,
    playStarSound,
    celebrate,
    renderHeader,
    requireProfileOrRedirect,
    shuffle,
    normalizeForCompare
  };
})();
