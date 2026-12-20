(function () {
  'use strict';

  const STORAGE_KEY = 'cpt.solved.v1';
  const BOOKMARKS_KEY = 'cpt.bookmarks.v1';
  const USER_NOTES_KEY = 'cpt.userNotes.v1';
  const ROADMAP_KEY = 'cpt.roadmap.v1';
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

  const isSolved = (id) => solvedSet.has(id);
  const isBookmarked = (id) => bookmarkSet.has(id);

  function toggleSolved(id, checked) {
    if (checked) solvedSet.add(id);
    else solvedSet.delete(id);
    saveJson(STORAGE_KEY, Array.from(solvedSet));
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
      quizBest: Number(localStorage.getItem(QUIZ_BEST_KEY)) || 0
    };
    downloadFile('cp-terminal-backup.json', JSON.stringify(payload, null, 2), 'application/json');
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

  function createCodeBlock(codeStr, lang = 'cpp', filename = null) {
    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrapper';

    const bar = document.createElement('div');
    bar.className = 'code-wrapper-bar';

    const label = document.createElement('span');
    label.textContent = lang === 'bash' ? 'SHELL' : 'C++20';

    const actions = document.createElement('div');
    actions.className = 'code-bar-actions';

    if (lang !== 'bash' && filename) {
      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'btn btn-sm';
      dlBtn.textContent = '[ .CPP ]';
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
    code.className = lang === 'bash' ? 'language-plaintext' : 'language-cpp';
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
        if (codeEl.classList.contains('language-cpp')) {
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
    [
      { t: 'Калькулятор асимптотики и памяти', tab: 'complexity' },
      { t: 'Битовая лаборатория (Bitmask Lab)', tab: 'bitwise' },
      { t: 'Визуализатор графов (BFS / DFS / Дейкстра)', tab: 'graph' },
      { t: 'CP//QUIZ — Тренажёр знаний', tab: 'quiz' },
      { t: 'Таймер контеста (CF / ICPC / ВсОШ)', tab: 'timer' }
    ].forEach((tool) => items.push({
      kind: 'ИНСТРУМЕНТ',
      title: tool.t,
      sub: '~/tools',
      search: `${tool.t} tools инструмент визуализатор квиз таймер`.toLowerCase(),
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

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdOverlay && !cmdOverlay.hidden) closeCmdPalette();
      else openCmdPalette();
    } else if (e.key === 'Escape' && cmdOverlay && !cmdOverlay.hidden) {
      closeCmdPalette();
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
  function renderHome() {
    document.title = 'CP//TERMINAL — Бесплатная школа олимпиадного программирования';
    setActiveNav('home');

    const totalProblems = DATA.problems.length;
    const solvedCount = DATA.problems.filter((p) => isSolved(p.id)).length;
    const totalNotes = DATA.notes.length;
    const totalTerms = DATA.terms.length;
    const totalArchives = DATA.archives.length;
    const totalTemplates = DATA.templates.length;

    appEl.innerHTML = `
      <section class="hero-terminal">
        <div class="terminal-bar">
          <span>root@cp-terminal:~/manifesto</span>
          <span>C++20 / IOI / ICPC / ВсОШ · Ctrl+K поиск</span>
        </div>
        <div class="terminal-body">
          <div class="terminal-cmd"><span class="prompt">$</span>cat manifesto.txt</div>
          <h1 class="hero-title">Спортивное программирование без воды и пейволлов.</h1>
          <p class="hero-lead">
            Открытая платформа для подготовки к Codeforces, ВсОШ, ICPC и IOI: ${totalProblems} задач с разборами и проверенным C++20 кодом,
            ${totalNotes} глубоких конспектов, ${totalTerms} терминов, ${totalArchives} проверенных архивов и интерактивные тренажёры прямо в браузере.
          </p>

          <div class="manifesto-grid">
            <div class="manifesto-item">
              <div class="manifesto-item-title">01 / Бесплатно</div>
              <p class="manifesto-item-desc">Никаких подписок, закрытых курсов и регистрации. Всё открыто сразу.</p>
            </div>
            <div class="manifesto-item">
              <div class="manifesto-item-title">02 / Проверено</div>
              <p class="manifesto-item-desc">Каждое C++20 решение скомпилировано и прогнано на тестах, все ссылки живые.</p>
            </div>
            <div class="manifesto-item">
              <div class="manifesto-item-title">03 / Интерактив</div>
              <p class="manifesto-item-desc">Визуализатор графов, битовая лаборатория, калькулятор TL/ML и CP//QUIZ.</p>
            </div>
            <div class="manifesto-item">
              <div class="manifesto-item-title">04 / Ваш прогресс</div>
              <p class="manifesto-item-desc">Закладки, личные заметки, чеклист дорожной карты и экспорт в JSON.</p>
            </div>
          </div>

          <div class="search-row">
            <a href="#/problems" class="btn btn-primary">Архив задач (${totalProblems}) →</a>
            <a href="#/notes" class="btn">Конспекты (${totalNotes})</a>
            <a href="#/terms" class="btn">Термины (${totalTerms})</a>
            <a href="#/archives" class="btn">Архивы (${totalArchives})</a>
            <a href="#/tools" class="btn">Тренажёры</a>
          </div>
        </div>
      </section>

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
          <div class="stat-value">${totalTerms}</div>
          <div class="stat-label">Терминов в словаре</div>
        </div>
        <div class="stat-cell">
          <div class="stat-value">${totalArchives}</div>
          <div class="stat-label">Проверенных архивов</div>
        </div>
      </section>

      <section class="nav-cards-grid" aria-label="Разделы сайта">
        <a href="#/problems" class="nav-card">
          <div>
            <div class="nav-card-cmd">./problems --archive</div>
            <h3>Архив задач (${totalProblems})</h3>
            <p>Задачи IOI, ICPC, ВсОШ и Codeforces с фильтрами, случайной задачей, закладками, личными заметками и кодом C++20.</p>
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
        <a href="#/tools" class="nav-card">
          <div>
            <div class="nav-card-cmd">./tools --workbench</div>
            <h3>Инструменты и тренажёры</h3>
            <p>Калькулятор асимптотики/памяти, битовая лаборатория, визуализатор BFS/DFS/Дейкстры, CP//QUIZ и таймер.</p>
          </div>
          <span class="nav-card-cta">Открыть инструменты →</span>
        </a>
        <a href="#/terms" class="nav-card">
          <div>
            <div class="nav-card-cmd">./terms --glossary</div>
            <h3>Глоссарий терминов (${totalTerms})</h3>
            <p>100 терминов олимпиадника: вердикты, асимптотика, структуры данных, графы, оптимизации ДП и геометрия.</p>
          </div>
          <span class="nav-card-cta">Открыть словарь →</span>
        </a>
        <a href="#/archives" class="nav-card">
          <div>
            <div class="nav-card-cmd">./archives --verified</div>
            <h3>Внешние архивы (${totalArchives})</h3>
            <p>Проверенный каталог из 66 онлайн-судей, официальных архивов IOI/ICPC/ВсОШ, учебников, книг и инструментов.</p>
          </div>
          <span class="nav-card-cta">Смотреть источники →</span>
        </a>
        <a href="#/templates" class="nav-card">
          <div>
            <div class="nav-card-cmd">./templates --cpp20</div>
            <h3>Шпаргалки и шаблоны (${totalTemplates})</h3>
            <p>18 готовых шаблонов C++20 (от стартового кода до Диница, LCA, Lazy SegTree, Миллера–Рабина) со скачиванием .cpp.</p>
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
    document.title = 'Архив задач — CP//TERMINAL';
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

    document.title = `${problem.title} — CP//TERMINAL`;
    setActiveNav('problems');

    const solved = isSolved(problem.id);
    const bm = isBookmarked(problem.id);
    const savedNote = userNotesMap[problem.id] || '';
    const relatedNotes = DATA.notes.filter((n) => n.related.includes(problem.id));

    appEl.innerHTML = `
      <div class="breadcrumb-bar">
        <a href="#/problems" class="btn">← Назад к архиву</a>
        <div class="search-row">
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
        <summary>Эталонное решение C++20</summary>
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

    const solContainer = document.getElementById('solutionCodeContainer');
    solContainer.appendChild(createCodeBlock(problem.code, 'cpp', `${problem.id}.cpp`));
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
    document.title = 'Конспекты и записи — CP//TERMINAL';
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

    document.title = `${note.title} — CP//TERMINAL`;
    setActiveNav('notes');

    const relatedProblems = note.related
      .map((pid) => DATA.problems.find((p) => p.id === pid))
      .filter(Boolean);

    appEl.innerHTML = `
      <div class="breadcrumb-bar">
        <a href="#/notes" class="btn">← Все конспекты</a>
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

    appEl.querySelectorAll('.toc-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.target);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function renderTerms() {
    document.title = 'Глоссарий терминов — CP//TERMINAL';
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
    document.title = 'Проверенные архивы и источники — CP//TERMINAL';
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

  function renderTemplates() {
    document.title = 'Шпаргалки и шаблоны C++ — CP//TERMINAL';
    setActiveNav('templates');

    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">TEMPLATES // ШПАРГАЛКИ C++20</span>
          <h1>Шаблоны и фрагменты кода (${DATA.templates.length})</h1>
        </div>
      </div>
      <div class="templates-list" id="templatesList"></div>
    `;

    const listEl = document.getElementById('templatesList');
    DATA.templates.forEach((tpl) => {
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
      card.appendChild(createCodeBlock(tpl.code, tpl.lang || 'cpp', `${tpl.id}.cpp`));

      listEl.appendChild(card);
    });
  }

  function renderTools(tab) {
    document.title = 'Инструменты и тренажёры — CP//TERMINAL';
    setActiveNav('tools');
    if (window.CP_TOOLS) {
      window.CP_TOOLS.render(appEl, tab);
    }
  }

  function renderNotFound(message) {
    document.title = '404 — CP//TERMINAL';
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
