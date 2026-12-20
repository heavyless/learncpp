(function () {
  'use strict';

  const STORAGE_KEY = 'cpt.solved.v1';
  const BOOKMARKS_KEY = 'cpt.bookmarks.v1';
  const USER_NOTES_KEY = 'cpt.userNotes.v1';
  const ROADMAP_KEY = 'cpt.roadmap.v1';
  const ACTIVITY_KEY = 'cpt.activity.v1';
  const QUIZ_BEST_KEY = 'cpt.quizBest.v1';

  const DATA = window.CP_DATA;

  const filterState = {
    search: '',
    olympiad: 'Все',
    topic: 'Все',
    difficulty: 'Все',
    hideSolved: false,
    onlyBookmarks: false
  };

  const termFilterState = { search: '', category: 'Все' };
  const archiveFilterState = { search: '', category: 'Все' };
  const noteFilterState = { search: '', topic: 'Все' };
  const templateFilterState = { search: '', lang: 'all' };
  const langsViewState = { activeLang: 'cpp', leftLang: 'cpp', rightLang: 'python' };

  const appEl = document.getElementById('app');
  const mainNav = document.getElementById('mainNav');
  const burgerBtn = document.getElementById('burgerBtn');

  /* ========================================================================
     Storage helpers
     ======================================================================== */
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      // Ignore storage quota or private mode errors
    }
  }

  let solvedSet = new Set(Array.isArray(loadJson(STORAGE_KEY, [])) ? loadJson(STORAGE_KEY, []) : []);
  let bookmarkSet = new Set(Array.isArray(loadJson(BOOKMARKS_KEY, [])) ? loadJson(BOOKMARKS_KEY, []) : []);
  let userNotesMap = loadJson(USER_NOTES_KEY, {}) || {};
  let roadmapSet = new Set(Array.isArray(loadJson(ROADMAP_KEY, [])) ? loadJson(ROADMAP_KEY, []) : []);
  let activityMap = loadJson(ACTIVITY_KEY, {}) || {};

  const isSolved = (id) => solvedSet.has(id);
  const isBookmarked = (id) => bookmarkSet.has(id);

  function todayKey() {
    const d = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function recordActivity(delta) {
    const key = todayKey();
    activityMap[key] = Math.max(0, (activityMap[key] || 0) + delta);
    if (activityMap[key] === 0) delete activityMap[key];
    saveJson(ACTIVITY_KEY, activityMap);
  }

  function computeStreak() {
    let streak = 0;
    const d = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    const fmt = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
    if (!activityMap[fmt(d)]) d.setDate(d.getDate() - 1);
    while (activityMap[fmt(d)] > 0) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  function toggleSolved(id, checked) {
    const was = solvedSet.has(id);
    if (checked) solvedSet.add(id);
    else solvedSet.delete(id);
    saveJson(STORAGE_KEY, Array.from(solvedSet));
    if (checked && !was) recordActivity(1);
    else if (!checked && was) recordActivity(-1);
  }

  function toggleBookmark(id) {
    if (bookmarkSet.has(id)) bookmarkSet.delete(id);
    else bookmarkSet.add(id);
    saveJson(BOOKMARKS_KEY, Array.from(bookmarkSet));
    return bookmarkSet.has(id);
  }

  function setPersonalNote(id, text) {
    if (text.trim()) userNotesMap[id] = text;
    else delete userNotesMap[id];
    saveJson(USER_NOTES_KEY, userNotesMap);
  }

  function toggleRoadmapTopic(key) {
    if (roadmapSet.has(key)) roadmapSet.delete(key);
    else roadmapSet.add(key);
    saveJson(ROADMAP_KEY, Array.from(roadmapSet));
    return roadmapSet.has(key);
  }

  function exportProgress() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      solved: Array.from(solvedSet),
      bookmarks: Array.from(bookmarkSet),
      userNotes: userNotesMap,
      roadmap: Array.from(roadmapSet),
      activity: activityMap,
      quizBest: Number(localStorage.getItem(QUIZ_BEST_KEY)) || 0
    };
    downloadFile('easycompcode-backup.json', JSON.stringify(payload, null, 2), 'application/json');
  }

  function importProgressFile(file, onDone) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (Array.isArray(parsed.solved)) {
          solvedSet = new Set(parsed.solved);
          saveJson(STORAGE_KEY, Array.from(solvedSet));
        }
        if (Array.isArray(parsed.bookmarks)) {
          bookmarkSet = new Set(parsed.bookmarks);
          saveJson(BOOKMARKS_KEY, Array.from(bookmarkSet));
        }
        if (parsed.userNotes && typeof parsed.userNotes === 'object') {
          userNotesMap = parsed.userNotes;
          saveJson(USER_NOTES_KEY, userNotesMap);
        }
        if (Array.isArray(parsed.roadmap)) {
          roadmapSet = new Set(parsed.roadmap);
          saveJson(ROADMAP_KEY, Array.from(roadmapSet));
        }
        if (parsed.activity && typeof parsed.activity === 'object') {
          activityMap = parsed.activity;
          saveJson(ACTIVITY_KEY, activityMap);
        }
        if (typeof parsed.quizBest === 'number') {
          try { localStorage.setItem(QUIZ_BEST_KEY, String(parsed.quizBest)); } catch (_) {}
        }
        if (onDone) onDone(true);
      } catch (_) {
        if (onDone) onDone(false);
      }
    };
    reader.readAsText(file);
  }

  /* ========================================================================
     DOM & Utility helpers
     ======================================================================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function difficultyBadgeClass(diff) {
    if (diff === 'Easy') return 'badge badge-easy';
    if (diff === 'Medium') return 'badge badge-medium';
    return 'badge badge-hard';
  }

  function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function copyText(text, btn) {
    const setCopiedState = () => {
      if (!btn) return;
      const prev = btn.textContent;
      btn.textContent = '[ COPIED ]';
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => {
        btn.textContent = prev;
      }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(setCopiedState).catch(() => {
        fallbackCopy(text);
        setCopiedState();
      });
    } else {
      fallbackCopy(text);
      setCopiedState();
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
  }

  const LANG_META = {
    cpp: { label: 'C++20', ext: '.cpp', hljs: 'cpp' },
    python: { label: 'PYTHON 3', ext: '.py', hljs: 'python' },
    rust: { label: 'RUST', ext: '.rs', hljs: 'rust' },
    java: { label: 'JAVA 21', ext: '.java', hljs: 'java' },
    go: { label: 'GO', ext: '.go', hljs: 'go' },
    bash: { label: 'SHELL', ext: '.sh', hljs: 'plaintext' }
  };

  function createCodeBlock(codeStr, lang = 'cpp', filename = null) {
    const meta = LANG_META[lang] || LANG_META.cpp;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrapper';

    const bar = document.createElement('div');
    bar.className = 'code-wrapper-bar';

    const label = document.createElement('span');
    label.textContent = meta.label;

    const actions = document.createElement('div');
    actions.className = 'code-bar-actions';

    if (filename) {
      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'btn btn-sm';
      dlBtn.textContent = `[ ${meta.ext.toUpperCase()} ]`;
      dlBtn.title = `Скачать ${filename}`;
      dlBtn.addEventListener('click', () => downloadFile(filename, codeStr));
      actions.appendChild(dlBtn);
    }

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-sm';
    copyBtn.textContent = '[ COPY ]';
    copyBtn.addEventListener('click', () => copyText(codeStr, copyBtn));
    actions.appendChild(copyBtn);

    bar.appendChild(label);
    bar.appendChild(actions);

    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.className = `language-${meta.hljs}`;
    code.textContent = codeStr;
    pre.appendChild(code);

    wrapper.appendChild(bar);
    wrapper.appendChild(pre);
    return wrapper;
  }

  /* ========================================================================
     Syntax Highlighting & KaTeX Enhancement
     ======================================================================== */
  function enhance(root) {
    if (!root) return;

    if (window.hljs) {
      root.querySelectorAll('pre > code').forEach((codeEl) => {
        if (codeEl.dataset.highlighted === 'yes') return;
        if (!codeEl.classList.contains('language-plaintext')) {
          window.hljs.highlightElement(codeEl);
        }
        codeEl.dataset.highlighted = 'yes';
      });
    }

    if (window.renderMathInElement && !root.dataset.katexDone) {
      window.renderMathInElement(root, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
      root.dataset.katexDone = 'yes';
    }
  }

  window.addEventListener('load', () => enhance(appEl));

  /* ========================================================================
     Command Palette (Ctrl+K / Cmd+K)
     ======================================================================== */
  const cmdOverlay = document.getElementById('cmdPalette');
  const cmdInput = document.getElementById('cmdInput');
  const cmdResults = document.getElementById('cmdResults');
  const cmdTriggerBtn = document.getElementById('cmdTriggerBtn');
  const cmdCloseBtn = document.getElementById('cmdCloseBtn');

  let cmdIndex = [];
  let cmdFiltered = [];
  let cmdSel = 0;

  function buildCmdIndex() {
    const items = [];
    DATA.problems.forEach((p) => items.push({
      kind: 'ЗАДАЧА',
      title: p.title,
      sub: `${p.olympiad} · ${p.topic} · ${p.difficulty}`,
      search: `${p.title} ${p.origin} ${p.olympiad} ${p.topic} ${p.tags.join(' ')}`.toLowerCase(),
      action: () => { window.location.hash = `#/problem/${encodeURIComponent(p.id)}`; }
    }));
    DATA.notes.forEach((n) => items.push({
      kind: 'КОНСПЕКТ',
      title: n.title,
      sub: `${n.topic} · ${n.level}`,
      search: `${n.title} ${n.topic} ${n.summary}`.toLowerCase(),
      action: () => { window.location.hash = `#/note/${encodeURIComponent(n.id)}`; }
    }));
    DATA.terms.forEach((t) => items.push({
      kind: 'ТЕРМИН',
      title: t.term,
      sub: t.short,
      search: `${t.term} ${t.category} ${t.short}`.toLowerCase(),
      action: () => {
        termFilterState.search = t.term.split(' ')[0];
        termFilterState.category = 'Все';
        window.location.hash = '#/terms';
      }
    }));
    DATA.templates.forEach((tpl) => items.push({
      kind: 'ШАБЛОН',
      title: tpl.title,
      sub: tpl.description,
      search: `${tpl.title} ${tpl.description}`.toLowerCase(),
      action: () => { window.location.hash = '#/templates'; }
    }));
    DATA.archives.forEach((a) => items.push({
      kind: 'АРХИВ',
      title: a.name,
      sub: `${a.category} · ${a.lang}`,
      search: `${a.name} ${a.category} ${a.description}`.toLowerCase(),
      action: () => window.open(a.url, '_blank', 'noopener,noreferrer')
    }));
    (DATA.languages || []).forEach((lg) => items.push({
      kind: 'ЯЗЫК',
      title: lg.name,
      sub: `${lg.speed} · ${lg.olympiads}`,
      search: `${lg.name} ${lg.id} язык программирования langs`.toLowerCase(),
      action: () => {
        langsViewState.activeLang = lg.id;
        window.location.hash = '#/langs';
      }
    }));
    [
      { t: 'Онлайн-IDE Компилятор (C++20 / Python / Rust / Java / Go)', tab: 'ide' },
      { t: 'Калькулятор асимптотики и памяти', tab: 'complexity' },
      { t: 'Битовая лаборатория (Bitmask Lab)', tab: 'bitwise' },
      { t: 'Визуализатор графов (BFS / DFS / Дейкстра)', tab: 'graph' },
      { t: 'Визуализатор Дерева отрезков (SUM/MIN/MAX/GCD)', tab: 'segtree' },
      { t: 'Визуализатор сортировок и бинарного поиска', tab: 'sorting' },
      { t: 'Генератор тестов (Test Case Generator)', tab: 'testgen' },
      { t: 'Виртуальный контест (Mashup Builder)', tab: 'mashup' },
      { t: 'Флеш-карточки терминов (SRS / Anki)', tab: 'flashcards' },
      { t: 'CP//QUIZ — Тренажёр знаний', tab: 'quiz' },
      { t: 'Таймер контеста (CF / ICPC / ВсОШ)', tab: 'timer' }
    ].forEach((tool) => items.push({
      kind: 'ИНСТРУМЕНТ',
      title: tool.t,
      sub: '~/tools',
      search: `${tool.t} tools инструмент визуализатор квиз таймер генератор контест`.toLowerCase(),
      action: () => { window.location.hash = `#/tools/${tool.tab}`; }
    }));
    cmdIndex = items;
  }

  function renderCmdResults() {
    if (!cmdResults) return;
    const q = (cmdInput.value || '').trim().toLowerCase();
    cmdFiltered = q
      ? cmdIndex.filter((it) => it.search.includes(q)).slice(0, 30)
      : cmdIndex.slice(0, 20);
    cmdSel = Math.min(cmdSel, Math.max(0, cmdFiltered.length - 1));

    if (!cmdFiltered.length) {
      cmdResults.innerHTML = `<div class="empty-state" style="border:none;"><p>Ничего не найдено по запросу «${escapeHtml(q)}».</p></div>`;
      return;
    }

    cmdResults.innerHTML = cmdFiltered.map((it, i) => `
      <button type="button" class="cmd-item ${i === cmdSel ? 'is-selected' : ''}" data-idx="${i}">
        <div>
          <div class="cmd-item-title">${escapeHtml(it.title)}</div>
          <div class="cmd-item-sub">${escapeHtml(it.sub)}</div>
        </div>
        <span class="cmd-item-kind">${escapeHtml(it.kind)}</span>
      </button>
    `).join('');

    cmdResults.querySelectorAll('.cmd-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = cmdFiltered[Number(btn.dataset.idx)];
        closeCmdPalette();
        if (item) item.action();
      });
    });
  }

  function openCmdPalette() {
    if (!cmdOverlay) return;
    if (!cmdIndex.length) buildCmdIndex();
    cmdOverlay.hidden = false;
    cmdInput.value = '';
    cmdSel = 0;
    renderCmdResults();
    setTimeout(() => cmdInput.focus(), 10);
  }

  function closeCmdPalette() {
    if (!cmdOverlay) return;
    cmdOverlay.hidden = true;
  }

  if (cmdTriggerBtn) cmdTriggerBtn.addEventListener('click', openCmdPalette);
  if (cmdCloseBtn) cmdCloseBtn.addEventListener('click', closeCmdPalette);
  if (cmdOverlay) {
    cmdOverlay.addEventListener('click', (e) => {
      if (e.target === cmdOverlay) closeCmdPalette();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      cmdSel = 0;
      renderCmdResults();
    });
    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdFiltered.length) { cmdSel = (cmdSel + 1) % cmdFiltered.length; renderCmdResults(); }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdFiltered.length) { cmdSel = (cmdSel - 1 + cmdFiltered.length) % cmdFiltered.length; renderCmdResults(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = cmdFiltered[cmdSel];
        closeCmdPalette();
        if (item) item.action();
      } else if (e.key === 'Escape') {
        closeCmdPalette();
      }
    });
  }

  let pendingG = false;
  let pendingGTimer = null;

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdOverlay && !cmdOverlay.hidden) closeCmdPalette();
      else openCmdPalette();
      return;
    }
    if (e.key === 'Escape') {
      if (cmdOverlay && !cmdOverlay.hidden) closeCmdPalette();
      else if (document.body.classList.contains('focus-mode')) document.body.classList.remove('focus-mode');
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (cmdOverlay && !cmdOverlay.hidden) return;

    const k = e.key.toLowerCase();
    if (pendingG) {
      pendingG = false;
      clearTimeout(pendingGTimer);
      const map = { h: '#/', p: '#/problems', n: '#/notes', l: '#/langs', r: '#/terms', a: '#/archives', m: '#/templates', t: '#/tools' };
      if (map[k]) {
        e.preventDefault();
        window.location.hash = map[k];
      }
      return;
    }
    if (k === 'g') {
      pendingG = true;
      pendingGTimer = setTimeout(() => { pendingG = false; }, 800);
    }
  });

  /* ========================================================================
     Navigation & Burger Menu
     ======================================================================== */
  function setActiveNav(routeKey) {
    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.route === routeKey);
    });
  }

  function closeMobileMenu() {
    if (!mainNav || !burgerBtn) return;
    mainNav.classList.remove('open');
    burgerBtn.setAttribute('aria-expanded', 'false');
  }

  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener('click', () => {
      const opened = mainNav.classList.toggle('open');
      burgerBtn.setAttribute('aria-expanded', String(opened));
    });
    mainNav.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMobileMenu();
    });
  }

  /* ========================================================================
     Views
     ======================================================================== */
  function buildRankAndBadgesHtml() {
    const solvedProblems = DATA.problems.filter((p) => isSolved(p.id));
    const solvedCnt = solvedProblems.length;
    const hardCnt = solvedProblems.filter((p) => p.difficulty === 'Hard').length;
    const medCnt = solvedProblems.filter((p) => p.difficulty === 'Medium').length;
    const easyCnt = solvedProblems.filter((p) => p.difficulty === 'Easy').length;
    const graphCnt = solvedProblems.filter((p) => p.topic === 'Графы').length;
    const dpCnt = solvedProblems.filter((p) => p.topic === 'ДП').length;
    const dsCnt = solvedProblems.filter((p) => p.topic === 'Структуры данных').length;
    const quizBest = Number(localStorage.getItem(QUIZ_BEST_KEY)) || 0;
    let cardsKnown = 0;
    try { cardsKnown = (JSON.parse(localStorage.getItem('cpt.cards.v1') || '[]')).length; } catch (_) {}
    const streak = computeStreak();

    const xp = easyCnt * 50 + medCnt * 100 + hardCnt * 200 + roadmapSet.size * 30 + cardsKnown * 5 + quizBest * 15;
    const RANKS = [
      { min: 0, name: 'NEWBIE', next: 250 },
      { min: 250, name: 'PUPIL', next: 700 },
      { min: 700, name: 'SPECIALIST', next: 1400 },
      { min: 1400, name: 'EXPERT', next: 2400 },
      { min: 2400, name: 'CANDIDATE MASTER', next: 3600 },
      { min: 3600, name: 'MASTER', next: 5000 },
      { min: 5000, name: 'GRANDMASTER', next: 5000 }
    ];
    let rank = RANKS[0];
    for (const r of RANKS) if (xp >= r.min) rank = r;
    const pct = rank.name === 'GRANDMASTER'
      ? 100
      : Math.min(100, Math.round(((xp - rank.min) / Math.max(1, rank.next - rank.min)) * 100));

    const badges = [
      { title: 'FIRST AC', desc: 'Решена 1-я задача', ok: solvedCnt >= 1 },
      { title: 'SOLVER X10', desc: 'Решено 10+ задач', ok: solvedCnt >= 10 },
      { title: 'HARDCORE', desc: 'Решена Hard-задача', ok: hardCnt >= 1 },
      { title: 'GRAPH RUNNER', desc: '3+ задачи на графы', ok: graphCnt >= 3 },
      { title: 'DP ARCHITECT', desc: '3+ задачи на ДП', ok: dpCnt >= 3 },
      { title: 'DATA LORD', desc: '3+ структуры данных', ok: dsCnt >= 3 },
      { title: 'ROADMAPPER', desc: '10+ тем чеклиста', ok: roadmapSet.size >= 10 },
      { title: 'SCHOLAR', desc: '25+ флеш-карточек', ok: cardsKnown >= 25 },
      { title: 'QUIZ ACE', desc: '15+ в CP//QUIZ', ok: quizBest >= 15 },
      { title: 'STREAK 3+', desc: '3+ дня подряд', ok: streak >= 3 },
      { title: 'CURATOR', desc: '3+ в избранном / заметках', ok: bookmarkSet.size + Object.keys(userNotesMap).length >= 3 },
      { title: 'GRANDMASTER', desc: '5000+ очков XP', ok: xp >= 5000 }
    ];
    const unlockedCnt = badges.filter((b) => b.ok).length;

    return `
      <section class="rank-card" aria-label="Ранг и достижения">
        <div class="rank-top">
          <div>
            <span class="section-kicker" style="margin-bottom:0.2rem;">PROFILE // РАНГ И ДОСТИЖЕНИЯ (${unlockedCnt}/${badges.length})</span>
            <div class="mono" style="font-size:1.1rem; color:var(--heading);">
              <span class="badge badge-hard" style="font-size:0.82rem; margin-right:0.5rem;">${rank.name}</span>
              XP: ${xp} ${rank.name !== 'GRANDMASTER' ? `/ ${rank.next}` : '(MAX)'}
            </div>
          </div>
          <span class="mono" style="font-size:0.8rem; color:var(--muted);">Easy +50 · Med +100 · Hard +200 · Карточки +5</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="badges-grid">
          ${badges.map((b) => `
            <div class="ach-badge ${b.ok ? 'is-unlocked' : ''}">
              <span class="ach-badge-title">${b.ok ? '[✓]' : '[ ]'} ${b.title}</span>
              <span>${b.desc}</span>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderHome() {
    document.title = 'easycompcode.com — Бесплатная школа олимпиадного программирования';
    setActiveNav('home');

    const totalProblems = DATA.problems.length;
    const solvedCount = DATA.problems.filter((p) => isSolved(p.id)).length;
    const totalNotes = DATA.notes.length;
    const totalTerms = DATA.terms.length;
    const totalArchives = DATA.archives.length;
    const totalTemplates = DATA.templates.length;
    const totalLangs = (DATA.languages || []).length;
    const streak = computeStreak();

    function buildHeatmapHtml() {
      const cells = [];
      const pad = (x) => String(x).padStart(2, '0');
      const now = new Date();
      let totalLast16w = 0;
      for (let i = 111; i >= 0; --i) {
        const dt = new Date(now);
        dt.setDate(now.getDate() - i);
        const key = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
        const cnt = activityMap[key] || 0;
        totalLast16w += cnt;
        const lvl = cnt === 0 ? 0 : cnt === 1 ? 1 : cnt <= 2 ? 2 : cnt <= 4 ? 3 : 4;
        cells.push(`<div class="hm-cell hm-${lvl}" title="${key}: ${cnt} задач(и)"></div>`);
      }
      return `
        <section class="heatmap-card" aria-label="Календарь активности">
          <div class="heatmap-head">
            <span class="mono" style="color:var(--heading); font-size:0.88rem;">ACTIVITY // ПОСЛЕДНИЕ 16 НЕДЕЛЬ (${totalLast16w} РЕШЕНИЙ)</span>
            <span class="mono" style="font-size:0.82rem; color:var(--heading);">STREAK: ${streak} ДН.</span>
          </div>
          <div class="heatmap-grid">${cells.join('')}</div>
          <div class="heatmap-legend">
            <span>Меньше</span>
            <span class="hm-cell"></span>
            <span class="hm-cell hm-1"></span>
            <span class="hm-cell hm-2"></span>
            <span class="hm-cell hm-3"></span>
            <span class="hm-cell hm-4"></span>
            <span>Больше · Шорткаты: Ctrl+K, g+p, g+n, g+l, g+t</span>
          </div>
        </section>
      `;
    }

    appEl.innerHTML = `
      <section class="hero-terminal">
        <div class="terminal-bar">
          <span>root@easycompcode.com:~/manifesto</span>
          <span>C++20 · Py · Rust · Java · Go · Ctrl+K</span>
        </div>
        <div class="terminal-body">
          <div class="hero-top-flex">
            <div>
              <div class="terminal-cmd"><span class="prompt">$</span>cat manifesto.txt</div>
              <h1 class="hero-title" style="margin-bottom:0.45rem;">easycompcode.com — олимпиадное программирование без пейволлов.</h1>
              <p class="hero-lead" style="margin-bottom:0;">
                Открытая платформа подготовки к IOI, ICPC, ВсОШ и Codeforces: ${totalProblems} задач со встроенным онлайн-компилятором и чекером,
                ${totalNotes} конспектов, ${totalTerms} терминов, ${totalArchives} проверенных ресурсов и 11 интерактивных лабораторий.
              </p>
            </div>
            <svg class="hero-eye-emblem" viewBox="0 0 120 72" fill="none" role="img" aria-label="easycompcode.com Eye Code Emblem">
              <path d="M4 14V4H14M106 4H116V14M116 58V68H106M14 68H4V58" stroke="#6E6E6E" stroke-width="2.5"/>
              <path d="M8 36L32 12H88L112 36L88 60H32L8 36Z" fill="#0A0A0A" stroke="#FFFFFF" stroke-width="3.8"/>
              <path d="M44 18H76L88 30V42L76 54H44L32 42V30L44 18Z" fill="#141414" stroke="#B3B3B3" stroke-width="2"/>
              <line x1="15" y1="36" x2="28" y2="36" stroke="#FFFFFF" stroke-width="2"/>
              <line x1="92" y1="36" x2="105" y2="36" stroke="#FFFFFF" stroke-width="2"/>
              <path d="M49 28L40 36L49 44M64 25L56 47M71 28L80 36L71 44" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="square"/>
            </svg>
          </div>

          <div class="manifesto-grid">
            <div class="manifesto-item">
              <div class="manifesto-item-title">01 / Live Judge</div>
              <p class="manifesto-item-desc">Пишите код на 5 ЯП и сдавайте на примерах прямо в браузере без регистрации.</p>
            </div>
            <div class="manifesto-item">
              <div class="manifesto-item-title">02 / Проверено</div>
              <p class="manifesto-item-desc">Все эталонные решения протестированы, все 100 внешних ссылок живые.</p>
            </div>
            <div class="manifesto-item">
              <div class="manifesto-item-title">03 / 11 Лабораторий</div>
              <p class="manifesto-item-desc">Онлайн-IDE, визуализаторы графов/SegTree/сортировок, SRS-карточки и Quiz.</p>
            </div>
            <div class="manifesto-item">
              <div class="manifesto-item-title">04 / ICPC & Профиль</div>
              <p class="manifesto-item-desc">Ранги XP, 12 достижений, матрица активности и генератор печатного ICPC-талмуда.</p>
            </div>
          </div>

          <div class="search-row">
            <a href="#/problems" class="btn btn-primary">Архив задач (${totalProblems}) →</a>
            <a href="#/notes" class="btn">Конспекты (${totalNotes})</a>
            <a href="#/langs" class="btn">ЯП (${totalLangs})</a>
            <a href="#/terms" class="btn">Термины (${totalTerms})</a>
            <a href="#/archives" class="btn">Ресурсы (${totalArchives})</a>
            <a href="#/tools" class="btn">11 Лабораторий</a>
          </div>
        </div>
      </section>

      ${buildRankAndBadgesHtml()}

      <section class="stats-strip" aria-label="Статистика платформы">
        <div class="stat-cell">
          <div class="stat-value">${solvedCount}/${totalProblems}</div>
          <div class="stat-label">Решено задач</div>
        </div>
        <div class="stat-cell">
          <div class="stat-value">${totalNotes}</div>
          <div class="stat-label">Конспектов теории</div>
        </div>
        <div class="stat-cell">
          <div class="stat-value">${totalLangs} ЯП</div>
          <div class="stat-label">C++ · Py · Rs · Java · Go</div>
        </div>
        <div class="stat-cell">
          <div class="stat-value">${totalArchives}</div>
          <div class="stat-label">Проверенных ресурсов</div>
        </div>
      </section>

      ${buildHeatmapHtml()}

      <section class="nav-cards-grid" aria-label="Разделы сайта">
        <a href="#/problems" class="nav-card">
          <div>
            <div class="nav-card-cmd">./problems --archive</div>
            <h3>Архив задач (${totalProblems})</h3>
            <p>Задачи IOI, ICPC, ВсОШ и Codeforces с решениями на C++20, Python 3 и Rust, закладками и личными заметками.</p>
          </div>
          <span class="nav-card-cta">Перейти к задачам →</span>
        </a>
        <a href="#/notes" class="nav-card">
          <div>
            <div class="nav-card-cmd">./notes --theory</div>
            <h3>Конспекты и записи (${totalNotes})</h3>
            <p>Полная энциклопедия: от префиксных сумм и бинпоиска до HLD, центроидов, Treap, Диница, Li Chao и NTT.</p>
          </div>
          <span class="nav-card-cta">Открыть теорию →</span>
        </a>
        <a href="#/langs" class="nav-card">
          <div>
            <div class="nav-card-cmd">./langs --rosetta</div>
            <h3>Языки программирования (${totalLangs})</h3>
            <p>Сравнение C++20, Python 3/PyPy3, Rust, Java 21 и Go + интерактивный переводчик синтаксиса бок о бок.</p>
          </div>
          <span class="nav-card-cta">Открыть гид по ЯП →</span>
        </a>
        <a href="#/tools" class="nav-card">
          <div>
            <div class="nav-card-cmd">./tools --workbench</div>
            <h3>11 интерактивных лабораторий</h3>
            <p>Онлайн-IDE 5 ЯП, TL/ML, Bitwise, визуализаторы графов, SegTree и сортировок, флеш-карточки, TestGen, Mashup и Quiz.</p>
          </div>
          <span class="nav-card-cta">Открыть инструменты →</span>
        </a>
        <a href="#/archives" class="nav-card">
          <div>
            <div class="nav-card-cmd">./archives --verified</div>
            <h3>База ресурсов (${totalArchives})</h3>
            <p>100 проверенных онлайн-судей, официальных архивов, книг, документаций ЯП, GitHub-библиотек и YouTube-каналов.</p>
          </div>
          <span class="nav-card-cta">Смотреть ресурсы →</span>
        </a>
        <a href="#/templates" class="nav-card">
          <div>
            <div class="nav-card-cmd">./templates --multi-lang</div>
            <h3>Шаблоны на 5 ЯП (${totalTemplates})</h3>
            <p>Готовые боевые шаблоны на C++20, Python 3, Rust, Java 21, Go и Bash с копированием и скачиванием исходника.</p>
          </div>
          <span class="nav-card-cta">Скопировать код →</span>
        </a>
      </section>

      <section>
        <div class="section-head">
          <div>
            <span class="section-kicker">ROADMAP // ИНТЕРАКТИВНЫЙ ЧЕКЛИСТ (КЛИКАЙ ПО ТЕМАМ)</span>
            <h2>С чего начать: от базы до уровня IOI / ICPC</h2>
          </div>
        </div>

        <div class="roadmap-list" id="roadmapList"></div>
      </section>
    `;

    function renderRoadmap() {
      const list = document.getElementById('roadmapList');
      if (!list) return;
      list.innerHTML = DATA.roadmap.map((stage) => {
        const doneInStage = stage.topics.filter((t) => roadmapSet.has(`${stage.level}:${t}`)).length;
        return `
          <article class="roadmap-stage">
            <div class="roadmap-top">
              <h3><span class="roadmap-level">LVL ${escapeHtml(stage.level)}</span>${escapeHtml(stage.title)}</h3>
              <span class="roadmap-target">${escapeHtml(stage.target)} · [${doneInStage}/${stage.topics.length}]</span>
            </div>
            <p>${stage.goal}</p>
            <div class="roadmap-topics">
              ${stage.topics.map((t) => {
                const key = `${stage.level}:${t}`;
                const done = roadmapSet.has(key);
                return `<button type="button" class="roadmap-topic-btn ${done ? 'is-done' : ''}" data-key="${escapeHtml(key)}">${done ? '[✓] ' : '[ ] '}${escapeHtml(t)}</button>`;
              }).join('')}
            </div>
          </article>
        `;
      }).join('');

      list.querySelectorAll('.roadmap-topic-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          toggleRoadmapTopic(btn.dataset.key);
          renderRoadmap();
        });
      });
      delete list.dataset.katexDone;
      enhance(list);
    }

    renderRoadmap();
  }

  function renderProblems() {
    document.title = 'Архив задач — easycompcode.com';
    setActiveNav('problems');

    const olympiadOptions = ['Все', ...DATA.olympiads];
    const topicOptions = ['Все', ...DATA.topics];
    const diffOptions = ['Все', ...DATA.difficulties];

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">ARCHIVE // СБОРНИК ЗАДАЧ</span>
          <h1>Архив олимпиадных задач (${DATA.problems.length})</h1>
        </div>
        <div class="search-row">
          <button type="button" id="randomProblemBtn" class="btn btn-primary btn-sm">[ RANDOM ]</button>
          <button type="button" id="exportBackupBtn" class="btn btn-sm">[ EXPORT JSON ]</button>
          <label class="btn btn-sm" style="cursor:pointer;">
            [ IMPORT JSON ]
            <input type="file" id="importBackupInput" accept="application/json" hidden>
          </label>
        </div>
      </div>

      <div class="progress-box" id="progressBox"></div>

      <section class="filters-panel" aria-label="Фильтры задач">
        <div class="search-row">
          <label class="search-input-wrap" aria-label="Поиск по названию или тегам">
            <span class="search-prefix">grep&gt;</span>
            <input
              type="search"
              id="problemSearchInput"
              class="search-input"
              placeholder="Поиск по названию, тегу или олимпиаде..."
              value="${escapeHtml(filterState.search)}"
              autocomplete="off"
            >
          </label>
          <button type="button" id="resetFiltersBtn" class="btn">Сбросить</button>
        </div>

        <div class="filter-group" data-filter-group="olympiad">
          <span class="filter-label">Олимпиада:</span>
          ${olympiadOptions.map((opt) => `
            <button type="button" class="chip ${filterState.olympiad === opt ? 'active' : ''}" data-value="${escapeHtml(opt)}">${escapeHtml(opt)}</button>
          `).join('')}
        </div>

        <div class="filter-group" data-filter-group="topic">
          <span class="filter-label">Тема:</span>
          ${topicOptions.map((opt) => `
            <button type="button" class="chip ${filterState.topic === opt ? 'active' : ''}" data-value="${escapeHtml(opt)}">${escapeHtml(opt)}</button>
          `).join('')}
        </div>

        <div class="filter-group" data-filter-group="difficulty">
          <span class="filter-label">Сложность:</span>
          ${diffOptions.map((opt) => `
            <button type="button" class="chip ${filterState.difficulty === opt ? 'active' : ''}" data-value="${escapeHtml(opt)}">${escapeHtml(opt)}</button>
          `).join('')}
        </div>

        <div class="filters-footer">
          <div class="search-row">
            <label class="checkbox-label">
              <input type="checkbox" id="hideSolvedToggle" class="custom-checkbox" ${filterState.hideSolved ? 'checked' : ''}>
              <span>Скрыть решённые</span>
            </label>
            <label class="checkbox-label">
              <input type="checkbox" id="onlyBookmarksToggle" class="custom-checkbox" ${filterState.onlyBookmarks ? 'checked' : ''}>
              <span>Только избранные (★)</span>
            </label>
          </div>
          <span class="mono" id="resultsCount"></span>
        </div>
      </section>

      <section id="problemsListContainer" class="problems-list" aria-live="polite"></section>
    `;

    const searchInput = document.getElementById('problemSearchInput');
    const resetBtn = document.getElementById('resetFiltersBtn');
    const hideSolvedToggle = document.getElementById('hideSolvedToggle');
    const onlyBookmarksToggle = document.getElementById('onlyBookmarksToggle');
    const randomBtn = document.getElementById('randomProblemBtn');
    const exportBtn = document.getElementById('exportBackupBtn');
    const importInput = document.getElementById('importBackupInput');

    function getFilteredProblems() {
      const query = filterState.search.trim().toLowerCase();
      return DATA.problems.filter((p) => {
        if (filterState.olympiad !== 'Все' && p.olympiad !== filterState.olympiad) return false;
        if (filterState.topic !== 'Все' && p.topic !== filterState.topic) return false;
        if (filterState.difficulty !== 'Все' && p.difficulty !== filterState.difficulty) return false;
        if (filterState.hideSolved && isSolved(p.id)) return false;
        if (filterState.onlyBookmarks && !isBookmarked(p.id)) return false;
        if (query) {
          const hay = [p.title, p.origin, p.olympiad, p.topic, ...p.tags].join(' ').toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      });
    }

    function updateProgressBox() {
      const box = document.getElementById('progressBox');
      if (!box) return;
      const total = DATA.problems.length;
      const solved = DATA.problems.filter((p) => isSolved(p.id)).length;
      const pct = total ? Math.round((solved / total) * 100) : 0;
      box.innerHTML = `
        <div class="progress-header">
          <span>ПРОГРЕСС РЕШЕНИЙ: ${solved} / ${total} · ИЗБРАННОЕ: ${bookmarkSet.size}</span>
          <span>${pct}%</span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>
      `;
    }

    function updateProblemsList() {
      const container = document.getElementById('problemsListContainer');
      const countEl = document.getElementById('resultsCount');
      if (!container || !countEl) return;

      const filtered = getFilteredProblems();
      countEl.textContent = `Найдено: ${filtered.length} из ${DATA.problems.length}`;

      if (filtered.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <p>Задачи по заданным фильтрам не найдены.</p>
            <button type="button" class="btn" id="emptyResetBtn">Сбросить фильтры</button>
          </div>
        `;
        const emptyReset = document.getElementById('emptyResetBtn');
        if (emptyReset) emptyReset.addEventListener('click', resetAllFilters);
        return;
      }

      container.innerHTML = filtered.map((p) => {
        const solved = isSolved(p.id);
        const bm = isBookmarked(p.id);
        const hasNote = Boolean(userNotesMap[p.id]);
        return `
          <article class="problem-row ${solved ? 'is-solved' : ''}">
            <label class="checkbox-label" title="Отметить как решённую">
              <input
                type="checkbox"
                class="custom-checkbox js-problem-check"
                data-id="${escapeHtml(p.id)}"
                aria-label="Решено: ${escapeHtml(p.title)}"
                ${solved ? 'checked' : ''}
              >
            </label>

            <div class="problem-row-main">
              <div class="problem-row-title-line">
                <a href="#/problem/${encodeURIComponent(p.id)}" class="problem-link">${escapeHtml(p.title)}</a>
                <span class="problem-origin">${escapeHtml(p.origin)}</span>
                ${hasNote ? '<span class="tag" title="Есть личная заметка">[NOTE]</span>' : ''}
              </div>
              <div class="problem-row-tags">
                ${p.tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>

            <div class="problem-row-meta">
              <button type="button" class="bookmark-btn js-bm-btn ${bm ? 'is-active' : ''}" data-id="${escapeHtml(p.id)}" title="Добавить в избранное">${bm ? '★' : '☆'}</button>
              <span class="meta-pill">${escapeHtml(p.olympiad)}</span>
              <span class="meta-pill">${escapeHtml(p.topic)}</span>
              <span class="${difficultyBadgeClass(p.difficulty)}">${escapeHtml(p.difficulty)}</span>
            </div>
          </article>
        `;
      }).join('');

      container.querySelectorAll('.js-problem-check').forEach((cb) => {
        cb.addEventListener('change', (e) => {
          toggleSolved(e.target.dataset.id, e.target.checked);
          updateProgressBox();
          if (filterState.hideSolved) updateProblemsList();
          else {
            const row = e.target.closest('.problem-row');
            if (row) row.classList.toggle('is-solved', e.target.checked);
          }
        });
      });

      container.querySelectorAll('.js-bm-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const active = toggleBookmark(btn.dataset.id);
          btn.classList.toggle('is-active', active);
          btn.textContent = active ? '★' : '☆';
          updateProgressBox();
          if (filterState.onlyBookmarks && !active) updateProblemsList();
        });
      });
    }

    function resetAllFilters() {
      filterState.search = '';
      filterState.olympiad = 'Все';
      filterState.topic = 'Все';
      filterState.difficulty = 'Все';
      filterState.hideSolved = false;
      filterState.onlyBookmarks = false;
      renderProblems();
    }

    searchInput.addEventListener('input', (e) => { filterState.search = e.target.value; updateProblemsList(); });
    hideSolvedToggle.addEventListener('change', (e) => { filterState.hideSolved = e.target.checked; updateProblemsList(); });
    onlyBookmarksToggle.addEventListener('change', (e) => { filterState.onlyBookmarks = e.target.checked; updateProblemsList(); });
    resetBtn.addEventListener('click', resetAllFilters);

    randomBtn.addEventListener('click', () => {
      const pool = getFilteredProblems().filter((p) => !isSolved(p.id));
      const list = pool.length ? pool : getFilteredProblems();
      if (!list.length) return;
      const pick = list[Math.floor(Math.random() * list.length)];
      window.location.hash = `#/problem/${encodeURIComponent(pick.id)}`;
    });

    exportBtn.addEventListener('click', exportProgress);
    importInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      importProgressFile(file, (ok) => {
        if (ok) renderProblems();
      });
    });

    appEl.querySelectorAll('.filter-group').forEach((group) => {
      const key = group.dataset.filterGroup;
      group.addEventListener('click', (e) => {
        const btn = e.target.closest('.chip');
        if (!btn) return;
        filterState[key] = btn.dataset.value;
        group.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
        btn.classList.add('active');
        updateProblemsList();
      });
    });

    updateProgressBox();
    updateProblemsList();
  }

  function renderProblemDetail(id) {
    const problem = DATA.problems.find((p) => p.id === id);
    if (!problem) {
      renderNotFound(`Задача «${id}» не найдена.`);
      return;
    }

    document.title = `${problem.title} — easycompcode.com`;
    setActiveNav('problems');

    const solved = isSolved(problem.id);
    const bm = isBookmarked(problem.id);
    const savedNote = userNotesMap[problem.id] || '';
    const relatedNotes = DATA.notes.filter((n) => n.related.includes(problem.id));

    appEl.innerHTML = `
      <div class="breadcrumb-bar">
        <a href="#/problems" class="btn">← Назад к архиву</a>
        <div class="search-row">
          <button type="button" id="focusModeBtn" class="btn">[ FOCUS ]</button>
          <button type="button" id="detailBmBtn" class="btn ${bm ? 'btn-primary' : ''}">${bm ? '★ В ИЗБРАННОМ' : '☆ В ИЗБРАННОЕ'}</button>
          ${problem.url ? `<a href="${escapeHtml(problem.url)}" target="_blank" rel="noopener noreferrer" class="btn">Оригинал задачи ↗</a>` : ''}
        </div>
      </div>

      <article class="problem-header-card">
        <span class="section-kicker">${escapeHtml(problem.origin)}</span>
        <h1>${escapeHtml(problem.title)}</h1>

        <div class="problem-meta-row">
          <span class="${difficultyBadgeClass(problem.difficulty)}">${escapeHtml(problem.difficulty)}</span>
          <span class="meta-pill">${escapeHtml(problem.olympiad)}</span>
          <span class="meta-pill">${escapeHtml(problem.topic)}</span>
          <span class="meta-pill">TL: ${escapeHtml(problem.timeLimit)}</span>
          <span class="meta-pill">ML: ${escapeHtml(problem.memoryLimit)}</span>
        </div>

        <div class="problem-row-tags">
          ${problem.tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
        </div>

        <div class="problem-actions-row">
          <label class="checkbox-label">
            <input type="checkbox" id="detailSolvedCheckbox" class="custom-checkbox" ${solved ? 'checked' : ''}>
            <span id="detailSolvedText">${solved ? 'СТАТУС: РЕШЕНО' : 'ОТМЕТИТЬ КАК РЕШЁННУЮ'}</span>
          </label>
        </div>
      </article>

      <section class="content-block">
        <h2>Условие</h2>
        <div>${problem.statement}</div>
      </section>

      <section class="content-block">
        <h2>Входные данные</h2>
        <div>${problem.input}</div>
      </section>

      <section class="content-block">
        <h2>Выходные данные</h2>
        <div>${problem.output}</div>
      </section>

      <section class="content-block">
        <h2>Примеры</h2>
        <div class="examples-list" id="examplesList"></div>
      </section>

      <section class="content-block" id="problemLiveJudgeBlock"></section>

      <details class="spoiler-block">
        <summary>Подсказка (спойлер)</summary>
        <div class="spoiler-body">${problem.hint}</div>
      </details>

      <details class="spoiler-block">
        <summary>Подробный разбор идеи</summary>
        <div class="spoiler-body">
          <div class="complexity-line">Асимптотика: $${problem.complexity}$</div>
          <div>${problem.solution}</div>
        </div>
      </details>

      <details class="spoiler-block" id="solutionCodeSpoiler">
        <summary>Эталонное решение${problem.solutions ? ' (C++20 / ' + Object.keys(problem.solutions).map((k) => (LANG_META[k] ? LANG_META[k].label : k)).join(' / ') + ')' : ' C++20'}</summary>
        <div class="spoiler-body" id="solutionCodeContainer"></div>
      </details>

      <section class="content-block">
        <div class="breadcrumb-bar" style="margin-bottom: 0.6rem;">
          <h2 style="margin:0; border:none; padding:0;">Личные заметки (сохраняются локально)</h2>
          <span class="mono" id="personalNoteStatus" style="font-size:0.75rem; color:var(--muted);"></span>
        </div>
        <textarea id="personalNoteArea" class="personal-note-area" placeholder="Запишите свою идею, крайний случай или баг, на котором словили WA...">${escapeHtml(savedNote)}</textarea>
      </section>

      ${relatedNotes.length ? `
        <section class="content-block">
          <h2>Связанная теория</h2>
          <ul>
            ${relatedNotes.map((n) => `
              <li><a href="#/note/${encodeURIComponent(n.id)}">${escapeHtml(n.title)}</a> — ${escapeHtml(n.topic)}</li>
            `).join('')}
          </ul>
        </section>
      ` : ''}
    `;

    const detailCheck = document.getElementById('detailSolvedCheckbox');
    const detailText = document.getElementById('detailSolvedText');
    detailCheck.addEventListener('change', (e) => {
      toggleSolved(problem.id, e.target.checked);
      detailText.textContent = e.target.checked ? 'СТАТУС: РЕШЕНО' : 'ОТМЕТИТЬ КАК РЕШЁННУЮ';
    });

    const bmBtn = document.getElementById('detailBmBtn');
    bmBtn.addEventListener('click', () => {
      const active = toggleBookmark(problem.id);
      bmBtn.classList.toggle('btn-primary', active);
      bmBtn.textContent = active ? '★ В ИЗБРАННОМ' : '☆ В ИЗБРАННОЕ';
    });

    const noteArea = document.getElementById('personalNoteArea');
    const noteStatus = document.getElementById('personalNoteStatus');
    noteArea.addEventListener('input', () => {
      setPersonalNote(problem.id, noteArea.value);
      noteStatus.textContent = '[ SAVED ]';
      clearTimeout(noteArea._t);
      noteArea._t = setTimeout(() => { noteStatus.textContent = ''; }, 1500);
    });

    const examplesList = document.getElementById('examplesList');
    problem.examples.forEach((ex, idx) => {
      const pair = document.createElement('div');
      pair.className = 'example-pair';
      pair.appendChild(createExampleBox(`Вход #${idx + 1}`, ex.input));
      pair.appendChild(createExampleBox(`Выход #${idx + 1}`, ex.output));
      examplesList.appendChild(pair);
    });

    const focusBtn = document.getElementById('focusModeBtn');
    if (focusBtn) {
      focusBtn.addEventListener('click', () => {
        const active = document.body.classList.toggle('focus-mode');
        focusBtn.textContent = active ? '[ EXIT FOCUS ]' : '[ FOCUS ]';
      });
    }

    const solContainer = document.getElementById('solutionCodeContainer');
    const availableLangs = [{ id: 'cpp', code: problem.code }];
    if (problem.solutions) {
      Object.entries(problem.solutions).forEach(([langId, code]) => {
        availableLangs.push({ id: langId, code });
      });
    }

    function renderSolutionLang(langId) {
      solContainer.innerHTML = '';
      if (availableLangs.length > 1) {
        const tabs = document.createElement('div');
        tabs.className = 'sol-lang-tabs';
        availableLangs.forEach((item) => {
          const meta = LANG_META[item.id] || LANG_META.cpp;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = `chip ${item.id === langId ? 'active' : ''}`;
          b.textContent = meta.label;
          b.addEventListener('click', () => renderSolutionLang(item.id));
          tabs.appendChild(b);
        });
        solContainer.appendChild(tabs);
      }
      const chosen = availableLangs.find((x) => x.id === langId) || availableLangs[0];
      const meta = LANG_META[chosen.id] || LANG_META.cpp;
      solContainer.appendChild(createCodeBlock(chosen.code, chosen.id, `${problem.id}${meta.ext}`));
      enhance(solContainer);
    }

    renderSolutionLang('cpp');

    const judgeContainer = document.getElementById('problemLiveJudgeBlock');
    if (judgeContainer && window.CP_JUDGE) {
      window.CP_JUDGE.mountProblemJudge(judgeContainer, problem, () => {
        toggleSolved(problem.id, true);
        detailCheck.checked = true;
        detailText.textContent = 'СТАТУС: РЕШЕНО';
      });
    }
  }

  function createExampleBox(title, content) {
    const box = document.createElement('div');
    box.className = 'example-box';

    const head = document.createElement('div');
    head.className = 'example-box-head';

    const titleSpan = document.createElement('span');
    titleSpan.textContent = title;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-sm';
    btn.textContent = '[ COPY ]';
    btn.addEventListener('click', () => copyText(content, btn));

    head.appendChild(titleSpan);
    head.appendChild(btn);

    const pre = document.createElement('pre');
    pre.textContent = content;

    box.appendChild(head);
    box.appendChild(pre);
    return box;
  }

  function renderNotes() {
    document.title = 'Конспекты и записи — easycompcode.com';
    setActiveNav('notes');

    const topics = ['Все', ...DATA.topics];

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">THEORY // КОНСПЕКТЫ И ЗАПИСИ</span>
          <h1>Теория алгоритмов (${DATA.notes.length})</h1>
        </div>
      </div>

      <section class="filters-panel" aria-label="Фильтры конспектов">
        <div class="search-row">
          <label class="search-input-wrap" aria-label="Поиск конспекта">
            <span class="search-prefix">grep&gt;</span>
            <input
              type="search"
              id="noteSearchInput"
              class="search-input"
              placeholder="Поиск по названию, теме или алгоритму..."
              value="${escapeHtml(noteFilterState.search)}"
              autocomplete="off"
            >
          </label>
          <button type="button" id="resetNotesBtn" class="btn">Сбросить</button>
        </div>

        <div class="filter-group" id="noteTopicGroup">
          <span class="filter-label">Тема:</span>
          ${topics.map((t) => `
            <button type="button" class="chip ${noteFilterState.topic === t ? 'active' : ''}" data-value="${escapeHtml(t)}">${escapeHtml(t)}</button>
          `).join('')}
        </div>

        <div class="filters-footer">
          <span class="mono" id="notesCount"></span>
        </div>
      </section>

      <div id="notesGrid" class="notes-grid" aria-live="polite"></div>
    `;

    const searchInput = document.getElementById('noteSearchInput');
    const resetBtn = document.getElementById('resetNotesBtn');
    const topicGroup = document.getElementById('noteTopicGroup');

    function updateNotesList() {
      const grid = document.getElementById('notesGrid');
      const countEl = document.getElementById('notesCount');
      if (!grid || !countEl) return;

      const q = noteFilterState.search.trim().toLowerCase();
      const filtered = DATA.notes.filter((n) => {
        if (noteFilterState.topic !== 'Все' && n.topic !== noteFilterState.topic) return false;
        if (q) {
          const hay = `${n.title} ${n.topic} ${n.level} ${n.summary}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      countEl.textContent = `Показано: ${filtered.length} из ${DATA.notes.length}`;

      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>Конспекты по запросу не найдены.</p></div>`;
        return;
      }

      grid.innerHTML = filtered.map((note) => `
        <article class="note-card card-interactive">
          <div>
            <div class="note-card-meta">
              <span class="meta-pill">${escapeHtml(note.topic)}</span>
              <span class="tag">${escapeHtml(note.readTime)}</span>
            </div>
            <h3>${escapeHtml(note.title)}</h3>
            <p>${escapeHtml(note.summary)}</p>
          </div>
          <div>
            <div class="problem-row-tags" style="margin-bottom: 0.9rem;">
              <span class="tag">${escapeHtml(note.level)}</span>
              <span class="tag">Задач: ${note.related.length}</span>
            </div>
            <a href="#/note/${encodeURIComponent(note.id)}" class="btn">Читать конспект →</a>
          </div>
        </article>
      `).join('');
    }

    searchInput.addEventListener('input', (e) => { noteFilterState.search = e.target.value; updateNotesList(); });
    resetBtn.addEventListener('click', () => { noteFilterState.search = ''; noteFilterState.topic = 'Все'; renderNotes(); });
    topicGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      noteFilterState.topic = btn.dataset.value;
      topicGroup.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      updateNotesList();
    });

    updateNotesList();
  }

  function renderNoteDetail(id) {
    const note = DATA.notes.find((n) => n.id === id);
    if (!note) {
      renderNotFound(`Конспект «${id}» не найден.`);
      return;
    }

    document.title = `${note.title} — easycompcode.com`;
    setActiveNav('notes');

    const relatedProblems = note.related
      .map((pid) => DATA.problems.find((p) => p.id === pid))
      .filter(Boolean);

    appEl.innerHTML = `
      <div class="breadcrumb-bar">
        <a href="#/notes" class="btn">← Все конспекты</a>
        <button type="button" id="noteFocusBtn" class="btn">[ FOCUS ]</button>
      </div>

      <header class="problem-header-card">
        <span class="section-kicker">THEORY // ${escapeHtml(note.topic)}</span>
        <h1>${escapeHtml(note.title)}</h1>
        <div class="problem-meta-row">
          <span class="meta-pill">${escapeHtml(note.level)}</span>
          <span class="meta-pill">Чтение: ${escapeHtml(note.readTime)}</span>
        </div>
        <p style="margin-bottom: 0;">${escapeHtml(note.summary)}</p>
      </header>

      <div class="note-layout">
        <aside class="note-toc" aria-label="Оглавление статьи">
          <div class="note-toc-title">Оглавление</div>
          <ul class="note-toc-list">
            ${note.sections.map((sec, idx) => `
              <li>
                <button type="button" class="toc-btn" data-target="sec-${idx}">
                  0${idx + 1}. ${escapeHtml(sec.heading)}
                </button>
              </li>
            `).join('')}
            ${relatedProblems.length ? `
              <li>
                <button type="button" class="toc-btn" data-target="sec-related">
                  0${note.sections.length + 1}. Задачи для закрепления
                </button>
              </li>
            ` : ''}
          </ul>
        </aside>

        <div class="note-article" id="noteArticleBody"></div>
      </div>
    `;

    const articleBody = document.getElementById('noteArticleBody');

    note.sections.forEach((sec, idx) => {
      const secEl = document.createElement('section');
      secEl.className = 'note-section';
      secEl.id = `sec-${idx}`;

      const h2 = document.createElement('h2');
      h2.textContent = sec.heading;
      secEl.appendChild(h2);

      const contentDiv = document.createElement('div');
      contentDiv.innerHTML = sec.html;
      secEl.appendChild(contentDiv);

      if (sec.code) {
        secEl.appendChild(createCodeBlock(sec.code, 'cpp', `${note.id}.cpp`));
      }

      articleBody.appendChild(secEl);
    });

    if (relatedProblems.length) {
      const relSec = document.createElement('section');
      relSec.className = 'note-section';
      relSec.id = 'sec-related';
      relSec.innerHTML = `
        <h2>Задачи для закрепления</h2>
        <div class="problems-list">
          ${relatedProblems.map((p) => {
            const solved = isSolved(p.id);
            return `
              <div class="problem-row ${solved ? 'is-solved' : ''}">
                <span class="mono">${solved ? '[✓]' : '[ ]'}</span>
                <div class="problem-row-main">
                  <a href="#/problem/${encodeURIComponent(p.id)}" class="problem-link">${escapeHtml(p.title)}</a>
                  <div class="problem-origin">${escapeHtml(p.origin)}</div>
                </div>
                <div class="problem-row-meta">
                  <span class="${difficultyBadgeClass(p.difficulty)}">${escapeHtml(p.difficulty)}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
      articleBody.appendChild(relSec);
    }

    const noteFocusBtn = document.getElementById('noteFocusBtn');
    if (noteFocusBtn) {
      noteFocusBtn.addEventListener('click', () => {
        const active = document.body.classList.toggle('focus-mode');
        noteFocusBtn.textContent = active ? '[ EXIT FOCUS ]' : '[ FOCUS ]';
      });
    }

    appEl.querySelectorAll('.toc-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.target);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function renderTerms() {
    document.title = 'Глоссарий терминов — easycompcode.com';
    setActiveNav('terms');

    const categories = ['Все', ...DATA.termCategories];

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">GLOSSARY // СЛОВАРЬ ОЛИМПИАДНИКА</span>
          <h1>Термины и понятия (${DATA.terms.length})</h1>
        </div>
      </div>

      <section class="filters-panel" aria-label="Фильтры терминов">
        <div class="search-row">
          <label class="search-input-wrap" aria-label="Поиск термина">
            <span class="search-prefix">grep&gt;</span>
            <input
              type="search"
              id="termSearchInput"
              class="search-input"
              placeholder="Поиск по термину, аббревиатуре или определению..."
              value="${escapeHtml(termFilterState.search)}"
              autocomplete="off"
            >
          </label>
          <button type="button" id="resetTermsBtn" class="btn">Сбросить</button>
        </div>

        <div class="filter-group" id="termCategoryGroup">
          <span class="filter-label">Категория:</span>
          ${categories.map((cat) => `
            <button type="button" class="chip ${termFilterState.category === cat ? 'active' : ''}" data-value="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
          `).join('')}
        </div>

        <div class="filters-footer">
          <span class="mono" id="termsCount"></span>
        </div>
      </section>

      <section id="termsGrid" class="terms-grid" aria-live="polite"></section>
    `;

    const searchInput = document.getElementById('termSearchInput');
    const resetBtn = document.getElementById('resetTermsBtn');
    const catGroup = document.getElementById('termCategoryGroup');

    function updateTermsList() {
      const grid = document.getElementById('termsGrid');
      const countEl = document.getElementById('termsCount');
      if (!grid || !countEl) return;

      const q = termFilterState.search.trim().toLowerCase();
      const filtered = DATA.terms.filter((t) => {
        if (termFilterState.category !== 'Все' && t.category !== termFilterState.category) return false;
        if (q) {
          const hay = `${t.term} ${t.category} ${t.short} ${t.details}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      countEl.textContent = `Показано: ${filtered.length} из ${DATA.terms.length}`;

      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>Термины по запросу не найдены.</p></div>`;
        return;
      }

      grid.innerHTML = filtered.map((t) => `
        <article class="term-card">
          <div class="term-card-head">
            <h3>${escapeHtml(t.term)}</h3>
            <span class="tag">${escapeHtml(t.category)}</span>
          </div>
          <p class="term-short">${escapeHtml(t.short)}</p>
          <p class="term-details">${t.details}</p>
        </article>
      `).join('');

      delete grid.dataset.katexDone;
      enhance(grid);
    }

    searchInput.addEventListener('input', (e) => { termFilterState.search = e.target.value; updateTermsList(); });
    resetBtn.addEventListener('click', () => { termFilterState.search = ''; termFilterState.category = 'Все'; renderTerms(); });
    catGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      termFilterState.category = btn.dataset.value;
      catGroup.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      updateTermsList();
    });

    updateTermsList();
  }

  function renderArchives() {
    document.title = 'Проверенные архивы и источники — easycompcode.com';
    setActiveNav('archives');

    const categories = ['Все', ...DATA.archiveCategories];

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">SOURCES // ПРОВЕРЕННЫЕ АРХИВЫ И ПЛАТФОРМЫ</span>
          <h1>Внешние архивы, судьи и учебники (${DATA.archives.length})</h1>
        </div>
      </div>

      <section class="filters-panel" aria-label="Фильтры архивов">
        <div class="search-row">
          <label class="search-input-wrap" aria-label="Поиск архива">
            <span class="search-prefix">grep&gt;</span>
            <input
              type="search"
              id="archiveSearchInput"
              class="search-input"
              placeholder="Поиск по названию, олимпиаде или описанию..."
              value="${escapeHtml(archiveFilterState.search)}"
              autocomplete="off"
            >
          </label>
          <button type="button" id="resetArchivesBtn" class="btn">Сбросить</button>
        </div>

        <div class="filter-group" id="archiveCategoryGroup">
          <span class="filter-label">Тип:</span>
          ${categories.map((cat) => `
            <button type="button" class="chip ${archiveFilterState.category === cat ? 'active' : ''}" data-value="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
          `).join('')}
        </div>

        <div class="filters-footer">
          <span class="mono" id="archivesCount"></span>
        </div>
      </section>

      <section id="archivesGrid" class="archives-grid" aria-live="polite"></section>
    `;

    const searchInput = document.getElementById('archiveSearchInput');
    const resetBtn = document.getElementById('resetArchivesBtn');
    const catGroup = document.getElementById('archiveCategoryGroup');

    function updateArchivesList() {
      const grid = document.getElementById('archivesGrid');
      const countEl = document.getElementById('archivesCount');
      if (!grid || !countEl) return;

      const q = archiveFilterState.search.trim().toLowerCase();
      const filtered = DATA.archives.filter((a) => {
        if (archiveFilterState.category !== 'Все' && a.category !== archiveFilterState.category) return false;
        if (q) {
          const hay = `${a.name} ${a.category} ${a.lang} ${a.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      countEl.textContent = `Показано: ${filtered.length} из ${DATA.archives.length}`;

      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><p>Источники по запросу не найдены.</p></div>`;
        return;
      }

      grid.innerHTML = filtered.map((a) => `
        <article class="archive-card card-interactive">
          <div>
            <div class="archive-card-meta">
              <span class="meta-pill">${escapeHtml(a.category)}</span>
              <span class="tag">${escapeHtml(a.lang)}</span>
            </div>
            <h3>${escapeHtml(a.name)}</h3>
            <p>${escapeHtml(a.description)}</p>
          </div>
          <div class="archive-card-foot">
            <span class="verified-badge">[ VERIFIED ]</span>
            <a href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">Открыть ↗</a>
          </div>
        </article>
      `).join('');
    }

    searchInput.addEventListener('input', (e) => { archiveFilterState.search = e.target.value; updateArchivesList(); });
    resetBtn.addEventListener('click', () => { archiveFilterState.search = ''; archiveFilterState.category = 'Все'; renderArchives(); });
    catGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      archiveFilterState.category = btn.dataset.value;
      catGroup.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      updateArchivesList();
    });

    updateArchivesList();
  }

  function renderLangs() {
    document.title = 'Языки программирования — easycompcode.com';
    setActiveNav('langs');

    const langs = DATA.languages || [];
    const matrix = DATA.syntaxMatrix || [];

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">LANGUAGES // ГИД ПО ОЛИМПИАДНЫМ ЯП</span>
          <h1>Языки программирования (${langs.length})</h1>
        </div>
      </div>

      <div class="tools-tabs" id="langProfileTabs">
        ${langs.map((lg) => `
          <button type="button" class="chip ${langsViewState.activeLang === lg.id ? 'active' : ''}" data-lang="${escapeHtml(lg.id)}">${escapeHtml(lg.name)}</button>
        `).join('')}
      </div>

      <section id="langProfileStage" class="card" style="margin-bottom: 2rem;"></section>

      <section>
        <div class="section-head">
          <div>
            <span class="section-kicker">ROSETTA STONE // СРАВНИТЕЛЬ СИНТАКСИСА</span>
            <h2>Эквиваленты структур данных и идиом бок о бок</h2>
          </div>
          <div class="search-row">
            <select id="rosettaLeft" class="tool-input" style="width:auto;">
              ${langs.map((lg) => `<option value="${lg.id}" ${langsViewState.leftLang === lg.id ? 'selected' : ''}>${escapeHtml(lg.name)}</option>`).join('')}
            </select>
            <span class="mono">↔</span>
            <select id="rosettaRight" class="tool-input" style="width:auto;">
              ${langs.map((lg) => `<option value="${lg.id}" ${langsViewState.rightLang === lg.id ? 'selected' : ''}>${escapeHtml(lg.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div id="rosettaStage"></div>
      </section>
    `;

    const profileStage = document.getElementById('langProfileStage');
    const rosettaStage = document.getElementById('rosettaStage');
    const leftSel = document.getElementById('rosettaLeft');
    const rightSel = document.getElementById('rosettaRight');

    function drawProfile(langId) {
      langsViewState.activeLang = langId;
      appEl.querySelectorAll('#langProfileTabs .chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.lang === langId);
      });
      const lg = langs.find((x) => x.id === langId) || langs[0];
      if (!lg) return;
      profileStage.innerHTML = `
        <div class="problem-meta-row" style="margin-top:0;">
          <span class="badge badge-hard">${escapeHtml(lg.name)}</span>
          <span class="meta-pill">Скорость: ${escapeHtml(lg.speed)}</span>
        </div>
        <p style="margin-bottom:0.5rem;"><strong>Где применяется:</strong> ${escapeHtml(lg.olympiads)}</p>
        <div class="complexity-line" style="margin-bottom:1rem;">Команда сборки/запуска: <code>${escapeHtml(lg.compileCmd)}</code></div>

        <div class="lang-pros-cons">
          <div class="lang-box">
            <h3>[+] Преимущества</h3>
            <ul>${lg.pros.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
          </div>
          <div class="lang-box">
            <h3>[-] Подводные камни</h3>
            <ul>${lg.cons.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
          </div>
        </div>

        <h3 style="margin-top:1rem;">Базовый шаблон ввода/вывода</h3>
        <div id="langStarterWrap"></div>
      `;
      const starterWrap = document.getElementById('langStarterWrap');
      starterWrap.appendChild(createCodeBlock(lg.starterCode, lg.id, `starter${lg.ext}`));
      enhance(profileStage);
    }

    function drawRosetta() {
      const l = langsViewState.leftLang;
      const r = langsViewState.rightLang;
      rosettaStage.innerHTML = '';
      matrix.forEach((row) => {
        const card = document.createElement('article');
        card.className = 'rosetta-row';
        const h3 = document.createElement('h3');
        h3.textContent = row.title;
        card.appendChild(h3);

        const pair = document.createElement('div');
        pair.className = 'rosetta-pair';
        pair.appendChild(createCodeBlock(row[l] || '', l));
        pair.appendChild(createCodeBlock(row[r] || '', r));
        card.appendChild(pair);
        rosettaStage.appendChild(card);
      });
      enhance(rosettaStage);
    }

    appEl.querySelectorAll('#langProfileTabs .chip').forEach((btn) => {
      btn.addEventListener('click', () => drawProfile(btn.dataset.lang));
    });
    leftSel.addEventListener('change', () => { langsViewState.leftLang = leftSel.value; drawRosetta(); });
    rightSel.addEventListener('change', () => { langsViewState.rightLang = rightSel.value; drawRosetta(); });

    drawProfile(langsViewState.activeLang);
    drawRosetta();
  }

  function renderTemplates() {
    document.title = 'Шпаргалки и шаблоны на 5 ЯП — easycompcode.com';
    setActiveNav('templates');

    const filters = DATA.langFilters || [{ id: 'all', label: 'Все' }];

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">TEMPLATES // ШПАРГАЛКИ (C++20 / PYTHON / RUST / JAVA / GO)</span>
          <h1>Шаблоны и фрагменты кода (${DATA.templates.length})</h1>
        </div>
        <button type="button" id="printIcpcNotebookBtn" class="btn btn-primary btn-sm">[ 🖨 ICPC NOTEBOOK (PDF) ]</button>
      </div>

      <section class="filters-panel" aria-label="Фильтры шаблонов">
        <div class="search-row">
          <label class="search-input-wrap" aria-label="Поиск шаблона">
            <span class="search-prefix">grep&gt;</span>
            <input
              type="search"
              id="tplSearchInput"
              class="search-input"
              placeholder="Поиск шаблона (Дейкстра, DSU, FastScanner, Mint...)"
              value="${escapeHtml(templateFilterState.search)}"
              autocomplete="off"
            >
          </label>
          <button type="button" id="resetTplBtn" class="btn">Сбросить</button>
        </div>
        <div class="filter-group" id="tplLangGroup">
          <span class="filter-label">Язык:</span>
          ${filters.map((f) => `
            <button type="button" class="chip ${templateFilterState.lang === f.id ? 'active' : ''}" data-lang="${escapeHtml(f.id)}">${escapeHtml(f.label)}</button>
          `).join('')}
        </div>
        <div class="filters-footer">
          <span class="mono" id="tplCount"></span>
        </div>
      </section>

      <div class="templates-list" id="templatesList"></div>
    `;

    const searchInput = document.getElementById('tplSearchInput');
    const resetBtn = document.getElementById('resetTplBtn');
    const langGroup = document.getElementById('tplLangGroup');
    const printBtn = document.getElementById('printIcpcNotebookBtn');
    let currentFilteredTemplates = DATA.templates;

    function updateTemplates() {
      const listEl = document.getElementById('templatesList');
      const countEl = document.getElementById('tplCount');
      const q = templateFilterState.search.trim().toLowerCase();
      const filtered = DATA.templates.filter((tpl) => {
        const lg = tpl.lang || 'cpp';
        if (templateFilterState.lang !== 'all' && lg !== templateFilterState.lang) return false;
        if (q) {
          const hay = `${tpl.title} ${tpl.description} ${lg}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      countEl.textContent = `Показано: ${filtered.length} из ${DATA.templates.length}`;
      currentFilteredTemplates = filtered;
      listEl.innerHTML = '';

      if (!filtered.length) {
        listEl.innerHTML = `<div class="empty-state"><p>Шаблоны не найдены.</p></div>`;
        return;
      }

      filtered.forEach((tpl) => {
        const lg = tpl.lang || 'cpp';
        const meta = LANG_META[lg] || LANG_META.cpp;
        const card = document.createElement('article');
        card.className = 'template-card';

        const head = document.createElement('div');
        head.className = 'template-card-head';

        const h2 = document.createElement('h2');
        h2.textContent = tpl.title;

        const desc = document.createElement('p');
        desc.textContent = tpl.description;

        head.appendChild(h2);
        head.appendChild(desc);
        card.appendChild(head);
        card.appendChild(createCodeBlock(tpl.code, lg, `${tpl.id}${meta.ext}`));
        listEl.appendChild(card);
      });

      enhance(listEl);
    }

    searchInput.addEventListener('input', (e) => { templateFilterState.search = e.target.value; updateTemplates(); });
    resetBtn.addEventListener('click', () => { templateFilterState.search = ''; templateFilterState.lang = 'all'; renderTemplates(); });
    langGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      templateFilterState.lang = btn.dataset.lang;
      langGroup.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      if (printBtn && window.CP_JUDGE) {
      printBtn.addEventListener('click', () => {
        const fObj = filters.find((x) => x.id === templateFilterState.lang);
        window.CP_JUDGE.printIcpcNotebook(currentFilteredTemplates, fObj ? fObj.label : 'Все');
      });
    }

    updateTemplates();
    });

    if (printBtn && window.CP_JUDGE) {
      printBtn.addEventListener('click', () => {
        const fObj = filters.find((x) => x.id === templateFilterState.lang);
        window.CP_JUDGE.printIcpcNotebook(currentFilteredTemplates, fObj ? fObj.label : 'Все');
      });
    }

    updateTemplates();
  }

  function renderTools(tab) {
    document.title = 'Инструменты и тренажёры — easycompcode.com';
    setActiveNav('tools');
    if (window.CP_TOOLS) {
      window.CP_TOOLS.render(appEl, tab);
    }
  }

  function renderNotFound(message) {
    document.title = '404 — easycompcode.com';
    setActiveNav('');
    appEl.innerHTML = `
      <div class="empty-state">
        <h1>404 // СТРАНИЦА НЕ НАЙДЕНА</h1>
        <p>${escapeHtml(message || 'Запрошенный маршрут не существует.')}</p>
        <a href="#/" class="btn btn-primary">Вернуться на главную</a>
      </div>
    `;
  }

  /* ========================================================================
     Hash Router
     ======================================================================== */
  function router() {
    const rawHash = window.location.hash || '#/';
    const clean = rawHash.replace(/^#/, '') || '/';
    const parts = clean.split('/').filter(Boolean);

    delete appEl.dataset.katexDone;
    document.body.classList.remove('focus-mode');
    closeMobileMenu();

    if (parts.length === 0) {
      renderHome();
    } else if (parts[0] === 'problems' && parts.length === 1) {
      renderProblems();
    } else if (parts[0] === 'problem' && parts[1]) {
      renderProblemDetail(decodeURIComponent(parts[1]));
    } else if (parts[0] === 'notes' && parts.length === 1) {
      renderNotes();
    } else if (parts[0] === 'note' && parts[1]) {
      renderNoteDetail(decodeURIComponent(parts[1]));
    } else if (parts[0] === 'langs' && parts.length === 1) {
      renderLangs();
    } else if (parts[0] === 'terms' && parts.length === 1) {
      renderTerms();
    } else if (parts[0] === 'archives' && parts.length === 1) {
      renderArchives();
    } else if (parts[0] === 'templates' && parts.length === 1) {
      renderTemplates();
    } else if (parts[0] === 'tools') {
      renderTools(parts[1] || null);
    } else {
      renderNotFound();
    }

    window.scrollTo(0, 0);
    enhance(appEl);
    if (window.CP_TOOLS) window.CP_TOOLS.syncTimerDisplays();
  }

  window.addEventListener('hashchange', router);
  router();
})();
