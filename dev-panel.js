(function () {
  'use strict';

  /* ========================================================================
     Developer Workbench Gate — Salted PBKDF2-SHA256 (Web Crypto API)
     No plaintext password is stored anywhere in the repository.
     ======================================================================== */
  const AUTH_CONFIG = {
    saltB64: 'jvq5YgWMK7zV/ALRStwDSQ==',
    hashB64: 'jTEZw4BgOr1f6lHNSt3os923vxQPlWXT1aU+xoc5uQU=',
    iterations: 310000
  };

  const SESSION_KEY = 'ecc.dev.session.v1';
  const LOCKOUT_KEY = 'ecc.dev.lockout.v1';
  const BUFFERS_KEY = 'ecc.dev.buffers.v1';
  const SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes auto-lock
  const MAX_FAILS = 5;

  const DEFAULT_BUFFERS = [
    {
      name: 'main.cpp',
      lang: 'cpp',
      flags: '-std=c++20 -O2 -Wall -Wextra -Wshadow',
      code: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    int n;\n    if (!(cin >> n)) return 0;\n    vector<long long> a(n);\n    for (auto& x : a) cin >> x;\n    sort(a.begin(), a.end());\n\n    long long sum = 0;\n    for (auto x : a) sum += x;\n    cout << "sum=" << sum << " min=" << a.front() << " max=" << a.back() << "\\n";\n    return 0;\n}\n`,
      stdin: '5\n12 4 19 1 7\n'
    },
    {
      name: 'brute.py',
      lang: 'python',
      flags: '',
      code: `import sys\n\ndata = list(map(int, sys.stdin.read().split()))\nif data:\n    a = data[1:]\n    print(f"sum={sum(a)} min={min(a)} max={max(a)}")\n`,
      stdin: '5\n12 4 19 1 7\n'
    },
    {
      name: 'solve.rs',
      lang: 'rust',
      flags: '-O',
      code: `use std::io::{self, Read};\n\nfn main() {\n    let mut s = String::new();\n    io::stdin().read_to_string(&mut s).unwrap();\n    let mut nums: Vec<i64> = s.split_whitespace().skip(1).map(|x| x.parse().unwrap()).collect();\n    if nums.is_empty() { return; }\n    nums.sort_unstable();\n    let sum: i64 = nums.iter().sum();\n    println!("sum={} min={} max={}", sum, nums[0], nums[nums.len() - 1]);\n}\n`,
      stdin: '5\n12 4 19 1 7\n'
    }
  ];

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; ++i) out[i] = bin.charCodeAt(i);
    return out;
  }

  function bytesToB64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; ++i) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function constantTimeEqual(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; ++i) diff |= (a[i] ^ b[i]);
    return diff === 0;
  }

  async function derivePbkdf2(password, saltBytes, iterations) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
      keyMaterial,
      256
    );
    return new Uint8Array(bits);
  }

  function getLockoutState() {
    try {
      return JSON.parse(localStorage.getItem(LOCKOUT_KEY) || '{"fails":0,"until":0}') || { fails: 0, until: 0 };
    } catch (_) {
      return { fails: 0, until: 0 };
    }
  }

  function setLockoutState(st) {
    try { localStorage.setItem(LOCKOUT_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function isUnlocked() {
    try {
      const raw = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (!raw || !raw.expiresAt) return false;
      if (Date.now() > raw.expiresAt) {
        sessionStorage.removeItem(SESSION_KEY);
        return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function touchSession() {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ expiresAt: Date.now() + SESSION_TTL_MS }));
    } catch (_) {}
  }

  function lockSession() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
  }

  function loadBuffers() {
    try {
      const arr = JSON.parse(localStorage.getItem(BUFFERS_KEY) || 'null');
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (_) {}
    return DEFAULT_BUFFERS.map((b) => ({ ...b }));
  }

  function saveBuffers(bufs) {
    try { localStorage.setItem(BUFFERS_KEY, JSON.stringify(bufs)); } catch (_) {}
  }

  function downloadText(name, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ========================================================================
     1. Lock Gate Screen (PBKDF2-SHA256 + Exponential Lockout)
     ======================================================================== */
  function renderGate(appEl, onUnlock) {
    const lockSt = getLockoutState();
    const waitSec = Math.max(0, Math.ceil((lockSt.until - Date.now()) / 1000));

    appEl.innerHTML = `
      <div class="dev-gate-wrap">
        <section class="dev-gate-card">
          <div class="dev-gate-bar mono">
            <span>&gt;_ restricted // dev console</span>
            <span>PBKDF2-SHA256 · 310K</span>
          </div>
          <div class="dev-gate-body">
            <h1 style="font-size:1.35rem; margin-bottom:0.4rem;">Панель разработчика</h1>
            <p style="font-size:0.88rem; color:var(--text); margin-bottom:1.1rem;">
              Мультибуферный компилятор (C++20 / Python / Rust / Java / Go), diff-чекер, конструктор задач для <code>data.js</code> и системная диагностика.
            </p>

            <form id="devUnlockForm" autocomplete="off">
              <label class="tool-field" style="margin-bottom:0.75rem;">
                <span>Ключ доступа (Passphrase)</span>
                <div class="search-row" style="gap:0.4rem;">
                  <input type="password" id="devPassInput" class="tool-input" placeholder="ECC-••••-••••-••••" autocomplete="off" ${waitSec > 0 ? 'disabled' : ''}>
                  <button type="button" id="devEyeBtn" class="btn btn-sm" title="Показать/скрыть">SHOW</button>
                </div>
              </label>

              <button type="submit" id="devSubmitBtn" class="btn btn-primary" style="width:100%;" ${waitSec > 0 ? 'disabled' : ''}>
                ${waitSec > 0 ? `Заблокировано (${waitSec} с)` : 'Войти в консоль →'}
              </button>
            </form>

            <div id="devGateMsg" class="mono dev-gate-msg" role="alert">
              ${waitSec > 0 ? `Слишком много попыток. Повторите через ${waitSec} с.` : `Попыток осталось: ${Math.max(0, MAX_FAILS - lockSt.fails)} / ${MAX_FAILS}`}
            </div>

            <div class="auth-sec-foot mono">
              Пароль не хранится в коде открыто (только соль + хэш). На статическом сайте не храните внутри панели приватные серверные ключи.
            </div>
          </div>
        </section>
      </div>
    `;

    const form = appEl.querySelector('#devUnlockForm');
    const passInput = appEl.querySelector('#devPassInput');
    const eyeBtn = appEl.querySelector('#devEyeBtn');
    const submitBtn = appEl.querySelector('#devSubmitBtn');
    const msgEl = appEl.querySelector('#devGateMsg');

    eyeBtn.addEventListener('click', () => {
      const hidden = passInput.type === 'password';
      passInput.type = hidden ? 'text' : 'password';
      eyeBtn.textContent = hidden ? 'HIDE' : 'SHOW';
    });

    if (waitSec > 0) {
      const timer = setInterval(() => {
        const rem = Math.max(0, Math.ceil((getLockoutState().until - Date.now()) / 1000));
        if (rem <= 0) {
          clearInterval(timer);
          renderGate(appEl, onUnlock);
        } else {
          submitBtn.textContent = `Заблокировано (${rem} с)`;
          msgEl.textContent = `Слишком много попыток. Повторите через ${rem} с.`;
        }
      }, 1000);
    } else {
      setTimeout(() => passInput.focus(), 60);
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const curLock = getLockoutState();
      if (Date.now() < curLock.until) {
        renderGate(appEl, onUnlock);
        return;
      }

      const pwd = passInput.value;
      if (!pwd) return;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Проверка хэша...';
      msgEl.textContent = 'Вычисляется PBKDF2-SHA256 (310 000 итераций)...';

      try {
        if (!window.crypto || !window.crypto.subtle) {
          msgEl.textContent = 'Требуется HTTPS или localhost для Web Crypto API.';
          submitBtn.disabled = false;
          submitBtn.textContent = 'Войти в консоль →';
          return;
        }
        const derived = await derivePbkdf2(pwd, b64ToBytes(AUTH_CONFIG.saltB64), AUTH_CONFIG.iterations);
        const expected = b64ToBytes(AUTH_CONFIG.hashB64);

        if (constantTimeEqual(derived, expected)) {
          setLockoutState({ fails: 0, until: 0 });
          touchSession();
          onUnlock();
        } else {
          const fails = (curLock.fails || 0) + 1;
          const lockMs = fails >= MAX_FAILS ? Math.min(15 * 60 * 1000, 30 * 1000 * Math.pow(2, fails - MAX_FAILS)) : 0;
          setLockoutState({ fails, until: lockMs ? Date.now() + lockMs : 0 });
          passInput.value = '';
          const card = appEl.querySelector('.dev-gate-card');
          if (card) {
            card.classList.remove('shake');
            void card.offsetWidth;
            card.classList.add('shake');
          }
          if (lockMs > 0) {
            renderGate(appEl, onUnlock);
          } else {
            msgEl.textContent = `Неверный ключ. Осталось попыток: ${Math.max(0, MAX_FAILS - fails)} / ${MAX_FAILS}`;
            submitBtn.disabled = false;
            submitBtn.textContent = 'Войти в консоль →';
            passInput.focus();
          }
        }
      } catch (err) {
        msgEl.textContent = `Ошибка криптомодуля: ${err.message}`;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Войти в консоль →';
      }
    });
  }

  /* ========================================================================
     Tab 1: Multi-Buffer Code Studio & Compiler
     ======================================================================== */
  function mountWorkspaceTab(stage) {
    let buffers = loadBuffers();
    let activeIdx = 0;

    function render() {
      const cur = buffers[activeIdx] || buffers[0];
      const J = window.CP_JUDGE;
      const lineCount = cur.code.split('\n').length;

      stage.innerHTML = `
        <div class="dev-studio card">
          <div class="dev-buf-bar">
            <div class="dev-buf-tabs">
              ${buffers.map((b, i) => `
                <button type="button" class="dev-buf-tab ${i === activeIdx ? 'active' : ''}" data-idx="${i}">
                  ${escapeHtml(b.name)}
                </button>
              `).join('')}
              <button type="button" id="devNewBufBtn" class="dev-buf-tab" title="Новый файл">+ файл</button>
            </div>
            <div class="search-row" style="gap:0.4rem;">
              ${buffers.length > 1 ? '<button type="button" id="devDelBufBtn" class="btn btn-sm">удалить</button>' : ''}
              <button type="button" id="devDlBufBtn" class="btn btn-sm">скачать</button>
            </div>
          </div>

          <div class="dev-toolbar">
            <select id="devLangSel" class="tool-input" style="width:auto;">
              ${Object.entries(J.DEFAULT_COMPILERS).map(([id, c]) => `<option value="${id}" ${cur.lang === id ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
            <input type="text" id="devFlagsInput" class="tool-input" style="flex:1; min-width:220px;" value="${escapeHtml(cur.flags || '')}" placeholder="Флаги компилятора (напр. -std=c++20 -O2 -Wall)">
            <button type="button" id="devRunBtn" class="btn btn-primary btn-sm">▶ Запустить (Ctrl+Enter)</button>
          </div>

          <div class="dev-editor-wrap">
            <div class="dev-gutter" id="devGutter" aria-hidden="true">${Array.from({ length: Math.max(1, lineCount) }, (_, i) => i + 1).join('\n')}</div>
            <textarea id="devCodeArea" class="dev-code-area" spellcheck="false" wrap="off"></textarea>
          </div>

          <div class="dev-io-grid">
            <div class="dev-io-pane">
              <div class="dev-io-head mono">
                <span>STDIN</span>
                <button type="button" id="devClearStdin" class="dev-link-btn">очистить</button>
              </div>
              <textarea id="devStdinArea" class="dev-io-text" rows="6" spellcheck="false"></textarea>
            </div>
            <div class="dev-io-pane">
              <div class="dev-io-head mono">
                <span id="devOutMeta">STDOUT / LOG</span>
                <button type="button" id="devCopyOut" class="dev-link-btn">копировать</button>
              </div>
              <pre id="devOutPre" class="dev-out-pre">Готов к запуску. Нажмите Ctrl+Enter.</pre>
            </div>
          </div>
        </div>
      `;

      const codeArea = stage.querySelector('#devCodeArea');
      const gutter = stage.querySelector('#devGutter');
      const stdinArea = stage.querySelector('#devStdinArea');
      const flagsInput = stage.querySelector('#devFlagsInput');
      const langSel = stage.querySelector('#devLangSel');
      const runBtn = stage.querySelector('#devRunBtn');
      const outPre = stage.querySelector('#devOutPre');
      const outMeta = stage.querySelector('#devOutMeta');

      codeArea.value = cur.code;
      stdinArea.value = cur.stdin || '';

      function syncGutter() {
        const n = codeArea.value.split('\n').length;
        gutter.textContent = Array.from({ length: Math.max(1, n) }, (_, i) => i + 1).join('\n');
      }

      codeArea.addEventListener('scroll', () => { gutter.scrollTop = codeArea.scrollTop; });
      codeArea.addEventListener('input', () => {
        cur.code = codeArea.value;
        saveBuffers(buffers);
        syncGutter();
        touchSession();
      });
      stdinArea.addEventListener('input', () => { cur.stdin = stdinArea.value; saveBuffers(buffers); });
      flagsInput.addEventListener('input', () => { cur.flags = flagsInput.value; saveBuffers(buffers); });
      langSel.addEventListener('change', () => {
        cur.lang = langSel.value;
        if (cur.lang === 'cpp' && !cur.flags) cur.flags = '-std=c++20 -O2 -Wall -Wextra';
        saveBuffers(buffers);
        render();
      });

      stage.querySelectorAll('.dev-buf-tab[data-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.dataset.idx);
          render();
        });
      });

      stage.querySelector('#devNewBufBtn').addEventListener('click', () => {
        const nextNum = buffers.length + 1;
        buffers.push({
          name: `scratch_${nextNum}.cpp`,
          lang: 'cpp',
          flags: '-std=c++20 -O2 -Wall',
          code: window.CP_JUDGE.STARTERS.cpp,
          stdin: ''
        });
        activeIdx = buffers.length - 1;
        saveBuffers(buffers);
        render();
      });

      const delBtn = stage.querySelector('#devDelBufBtn');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          buffers.splice(activeIdx, 1);
          activeIdx = Math.max(0, activeIdx - 1);
          saveBuffers(buffers);
          render();
        });
      }

      stage.querySelector('#devDlBufBtn').addEventListener('click', () => {
        downloadText(cur.name, cur.code);
      });
      stage.querySelector('#devClearStdin').addEventListener('click', () => {
        stdinArea.value = '';
        cur.stdin = '';
        saveBuffers(buffers);
      });
      stage.querySelector('#devCopyOut').addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(outPre.textContent).catch(() => {});
      });

      async function execute() {
        touchSession();
        runBtn.disabled = true;
        runBtn.textContent = 'Компиляция...';
        outMeta.textContent = `RUNNING · ${J.DEFAULT_COMPILERS[cur.lang].label}`;
        outPre.textContent = 'Отправка в компилятор...';
        const t0 = performance.now();
        try {
          const customFlags = cur.lang === 'cpp' || cur.lang === 'rust' ? (cur.flags || '') : null;
          const res = await J.runCode(cur.lang, cur.code, cur.stdin, customFlags);
          const ms = Math.round(performance.now() - t0);
          if (res.compileError) {
            outMeta.textContent = `CE · ${ms} ms · ${res.compilerUsed}`;
            outPre.textContent = res.compileError;
          } else {
            outMeta.textContent = `EXIT ${res.status}${res.signal ? ' (' + res.signal + ')' : ''} · ${ms} ms · ${res.compilerUsed}`;
            let txt = res.stdout || '(пустой stdout)';
            if (res.compileWarnings) txt += `\n\n--- COMPILER WARNINGS ---\n${res.compileWarnings}`;
            if (res.stderr) txt += `\n\n--- STDERR ---\n${res.stderr}`;
            outPre.textContent = txt;
          }
        } catch (err) {
          outMeta.textContent = 'NETWORK ERROR';
          outPre.textContent = `Не удалось выполнить запрос: ${err.message}`;
        } finally {
          runBtn.disabled = false;
          runBtn.textContent = '▶ Запустить (Ctrl+Enter)';
        }
      }

      runBtn.addEventListener('click', execute);
      J.enableTabIndent(codeArea, execute);
    }

    render();
  }

  /* ========================================================================
     Tab 2: Output Diff Checker
     ======================================================================== */
  function mountDiffTab(stage) {
    stage.innerHTML = `
      <section class="card">
        <span class="section-kicker">DIFF // СРАВНЕНИЕ ВЫВОДА (STRESS CHECK)</span>
        <h2 style="margin-bottom:0.85rem;">Построчный и потокеновый Diff</h2>
        <div class="example-pair" style="margin-bottom:0.85rem;">
          <label class="tool-field">
            <span>Ожидаемый вывод (brute)</span>
            <textarea id="diffExp" class="tool-textarea" rows="8">1 4 3 5\nYES\n30</textarea>
          </label>
          <label class="tool-field">
            <span>Фактический вывод (fast)</span>
            <textarea id="diffAct" class="tool-textarea" rows="8">1 4 3 5\nYES\n29</textarea>
          </label>
        </div>
        <button type="button" id="diffRunBtn" class="btn btn-primary btn-sm">Сравнить</button>
        <div id="diffOut" style="margin-top:0.9rem;"></div>
      </section>
    `;

    const run = () => {
      const exp = stage.querySelector('#diffExp').value.replace(/\r\n/g, '\n').split('\n');
      const act = stage.querySelector('#diffAct').value.replace(/\r\n/g, '\n').split('\n');
      const tokenCmp = window.CP_JUDGE.compareTokens(exp.join('\n'), act.join('\n'));
      const n = Math.max(exp.length, act.length);
      const rows = [];
      for (let i = 0; i < n; ++i) {
        const l = exp[i] !== undefined ? exp[i] : '';
        const r = act[i] !== undefined ? act[i] : '';
        const eq = l.trim() === r.trim();
        rows.push(`<div class="diff-row ${eq ? '' : 'is-diff'}">
          <span class="mono diff-ln">${i + 1}</span>
          <span class="mono">${escapeHtml(l || '∅')}</span>
          <span class="mono">${eq ? '=' : '≠'}</span>
          <span class="mono">${escapeHtml(r || '∅')}</span>
        </div>`);
      }
      stage.querySelector('#diffOut').innerHTML = `
        <div class="complexity-line">${tokenCmp.ok ? '[ OK ] Выводы совпадают по токенам' : '[ DIFF ] ' + escapeHtml(tokenCmp.reason)}</div>
        <div class="diff-table">${rows.join('')}</div>
      `;
    };
    stage.querySelector('#diffRunBtn').addEventListener('click', run);
    run();
  }

  /* ========================================================================
     Tab 3: Content Builder (generates ready-to-paste data.js snippets)
     ======================================================================== */
  function mountCmsTab(stage) {
    stage.innerHTML = `
      <section class="card">
        <span class="section-kicker">CMS // ГЕНЕРАТОР ЗАПИСЕЙ ДЛЯ DATA.JS</span>
        <h2>Добавить задачу за 15 секунд</h2>
        <p style="font-size:0.86rem; color:var(--muted);">Заполните поля и скопируйте готовый JS-блок прямо в массив <code>problems</code> файла <code>data.js</code>.</p>
        <div class="tool-form-row" style="margin-bottom:0.65rem;">
          <label class="tool-field"><span>ID (slug)</span><input id="cmsId" class="tool-input" value="cf1000a-demo"></label>
          <label class="tool-field"><span>Название</span><input id="cmsTitle" class="tool-input" value="New Problem"></label>
          <label class="tool-field"><span>Олимпиада</span><select id="cmsOly" class="tool-input"><option>Codeforces</option><option>IOI</option><option>ICPC</option><option>ВсОШ</option></select></label>
          <label class="tool-field"><span>Сложность</span><select id="cmsDiff" class="tool-input"><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        </div>
        <div class="tool-form-row" style="margin-bottom:0.65rem;">
          <label class="tool-field"><span>Тема</span><select id="cmsTopic" class="tool-input">${(window.CP_DATA.topics || []).map((t) => `<option>${escapeHtml(t)}</option>`).join('')}</select></label>
          <label class="tool-field"><span>Теги (через запятую)</span><input id="cmsTags" class="tool-input" value="дп, жадность"></label>
          <label class="tool-field"><span>Сложность O(...)</span><input id="cmsComp" class="tool-input" value="O(N \\log N)"></label>
        </div>
        <label class="tool-field" style="margin-bottom:0.65rem;"><span>Условие (HTML/TeX)</span><textarea id="cmsStmt" class="tool-textarea" rows="3"><p>Условие задачи...</p></textarea></label>
        <label class="tool-field" style="margin-bottom:0.75rem;"><span>Эталонный код C++20</span><textarea id="cmsCode" class="tool-textarea" rows="5">#include <bits/stdc++.h>\nusing namespace std;\nint main() { return 0; }</textarea></label>
        <div class="search-row" style="margin-bottom:0.75rem;">
          <button type="button" id="cmsCopyBtn" class="btn btn-primary btn-sm">Копировать JS-объект</button>
        </div>
        <pre id="cmsOut" class="judge-log" style="max-height:300px;"></pre>
      </section>
    `;

    function build() {
      const id = stage.querySelector('#cmsId').value.trim();
      const title = stage.querySelector('#cmsTitle').value.trim();
      const oly = stage.querySelector('#cmsOly').value;
      const diff = stage.querySelector('#cmsDiff').value;
      const topic = stage.querySelector('#cmsTopic').value;
      const tags = stage.querySelector('#cmsTags').value.split(',').map((s) => s.trim()).filter(Boolean);
      const comp = stage.querySelector('#cmsComp').value.trim();
      const stmt = stage.querySelector('#cmsStmt').value;
      const code = stage.querySelector('#cmsCode').value;
      const snippet = `{\n  id: '${id}',\n  title: '${title.replace(/'/g, "\\'")}',\n  olympiad: '${oly}',\n  origin: '${oly}',\n  topic: '${topic}',\n  difficulty: '${diff}',\n  tags: ${JSON.stringify(tags)},\n  timeLimit: '1 с',\n  memoryLimit: '256 МБ',\n  url: null,\n  statement: R\`${stmt}\`,\n  input: R\`<p>Входные данные...</p>\`,\n  output: R\`<p>Выходные данные...</p>\`,\n  examples: [{ input: R\`\`, output: R\`\` }],\n  hint: R\`<p>Подсказка...</p>\`,\n  solution: R\`<p>Разбор...</p>\`,\n  complexity: R\`${comp}\`,\n  code: R\`${code}\`\n},`;
      stage.querySelector('#cmsOut').textContent = snippet;
    }

    ['cmsId', 'cmsTitle', 'cmsOly', 'cmsDiff', 'cmsTopic', 'cmsTags', 'cmsComp', 'cmsStmt', 'cmsCode'].forEach((id) => {
      stage.querySelector('#' + id).addEventListener('input', build);
    });
    stage.querySelector('#cmsCopyBtn').addEventListener('click', (e) => {
      if (navigator.clipboard) navigator.clipboard.writeText(stage.querySelector('#cmsOut').textContent).catch(() => {});
      e.target.textContent = 'Скопировано';
      setTimeout(() => { e.target.textContent = 'Копировать JS-объект'; }, 1400);
    });
    build();
  }

  /* ========================================================================
     Tab 4: Live Diagnostics & Storage Inspector
     ======================================================================== */
  function mountDiagTab(stage) {
    const D = window.CP_DATA;
    const keys = [];
    let totalBytes = 0;
    for (let i = 0; i < localStorage.length; ++i) {
      const k = localStorage.key(i);
      const v = localStorage.getItem(k) || '';
      const bytes = new Blob([k + v]).size;
      totalBytes += bytes;
      keys.push({ k, bytes });
    }
    keys.sort((a, b) => b.bytes - a.bytes);

    const authSt = window.CP_AUTH ? window.CP_AUTH.getStatus() : { status: 'LOCAL', configured: false };

    stage.innerHTML = `
      <div class="tools-split">
        <section class="card">
          <span class="section-kicker">TELEMETRY // СОСТОЯНИЕ ПЛАТФОРМЫ</span>
          <h2 style="margin-bottom:0.85rem;">Метрики данных и подключения</h2>
          <table class="mono-table">
            <tbody>
              <tr><td>Задачи в архиве</td><td class="mono"><strong>${D.problems.length}</strong></td></tr>
              <tr><td>Конспекты теории</td><td class="mono"><strong>${D.notes.length}</strong></td></tr>
              <tr><td>Курсы / треки</td><td class="mono"><strong>${(D.courses || []).length}</strong></td></tr>
              <tr><td>Термины в глоссарии</td><td class="mono"><strong>${D.terms.length}</strong></td></tr>
              <tr><td>Проверенные ресурсы</td><td class="mono"><strong>${D.archives.length}</strong></td></tr>
              <tr><td>Шаблоны (5 ЯП)</td><td class="mono"><strong>${D.templates.length}</strong></td></tr>
              <tr><td>Облачная БД (Supabase)</td><td class="mono"><strong>${escapeHtml(authSt.status)} (${authSt.configured ? 'configured' : 'local'})</strong></td></tr>
              <tr><td>localStorage занято</td><td class="mono"><strong>${(totalBytes / 1024).toFixed(2)} KB</strong></td></tr>
            </tbody>
          </table>
        </section>

        <section class="card">
          <span class="section-kicker">STORAGE // КЛЮЧИ В БРАУЗЕРЕ</span>
          <h2 style="margin-bottom:0.85rem;">Инспектор localStorage</h2>
          <div class="table-scroll">
            <table class="mono-table">
              <thead><tr><th>Ключ</th><th>Размер</th><th></th></tr></thead>
              <tbody>
                ${keys.length ? keys.map((item) => `
                  <tr>
                    <td class="mono">${escapeHtml(item.k)}</td>
                    <td class="mono">${item.bytes} B</td>
                    <td><button type="button" class="dev-link-btn js-del-key" data-key="${escapeHtml(item.k)}">удалить</button></td>
                  </tr>
                `).join('') : '<tr><td colspan="3">Пусто</td></tr>'}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;

    stage.querySelectorAll('.js-del-key').forEach((btn) => {
      btn.addEventListener('click', () => {
        localStorage.removeItem(btn.dataset.key);
        mountDiagTab(stage);
      });
    });
  }

  /* ========================================================================
     Tab 5: Password Rotation Hash Generator (PBKDF2-SHA256)
     ======================================================================== */
  function mountSecurityTab(stage) {
    stage.innerHTML = `
      <section class="card">
        <span class="section-kicker">SECURITY // СМЕНА КЛЮЧА ДОСТУПА</span>
        <h2>Генератор PBKDF2-SHA256 хэша</h2>
        <p style="font-size:0.88rem; color:var(--text);">
          Чтобы сменить пароль панели разработчика, придумайте новую фразу ниже. Открытый пароль нигде не сохраняется — замените только <code>saltB64</code> и <code>hashB64</code> в файле <code>dev-panel.js</code>.
        </p>
        <div class="search-row" style="margin-bottom:0.75rem;">
          <input type="text" id="secNewPass" class="tool-input" style="flex:1;" placeholder="Введите новую сильную парольную фразу (мин. 12 символов)">
          <button type="button" id="secGenBtn" class="btn btn-primary btn-sm">Сгенерировать хэш</button>
        </div>
        <pre id="secOut" class="judge-log">Ожидание ввода...</pre>
        <div class="complexity-line" style="margin-top:0.9rem; margin-bottom:0;">
          <strong>Важно:</strong> клиентский пароль защищает от случайных посетителей, но на публичном GitHub Pages любой видит исходный код JS. Для настоящей серверной авторизации используйте встроенный вход Supabase OAuth (Google / GitHub) и политики RLS.
        </div>
      </section>
    `;

    stage.querySelector('#secGenBtn').addEventListener('click', async () => {
      const pwd = stage.querySelector('#secNewPass').value;
      const out = stage.querySelector('#secOut');
      if (pwd.length < 12) {
        out.textContent = 'Ошибка: выберите фразу минимум из 12 символов.';
        return;
      }
      out.textContent = 'Генерация соли и 310 000 раундов PBKDF2-SHA256...';
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const hash = await derivePbkdf2(pwd, salt, AUTH_CONFIG.iterations);
      out.textContent =
`const AUTH_CONFIG = {
  saltB64: '${bytesToB64(salt)}',
  hashB64: '${bytesToB64(hash)}',
  iterations: ${AUTH_CONFIG.iterations}
};`;
    });
  }

  /* ========================================================================
     Main Unlocked Developer Console
     ======================================================================== */
  let activeTab = 'workspace';

  function renderConsole(appEl) {
    touchSession();
    appEl.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">&gt;_ DEV CONSOLE // ПРИВАТНАЯ РАБОЧАЯ СРЕДА</span>
          <h1>Панель разработчика</h1>
        </div>
        <div class="search-row">
          <span class="mono" style="font-size:0.76rem; color:var(--muted);">СЕССИЯ: 30 мин</span>
          <button type="button" id="devLockBtn" class="btn btn-sm">Заблокировать</button>
        </div>
      </div>

      <div class="tools-tabs" id="devTabs">
        <button type="button" class="chip ${activeTab === 'workspace' ? 'active' : ''}" data-tab="workspace">01 / Компилятор</button>
        <button type="button" class="chip ${activeTab === 'diff' ? 'active' : ''}" data-tab="diff">02 / Diff-чекер</button>
        <button type="button" class="chip ${activeTab === 'cms' ? 'active' : ''}" data-tab="cms">03 / Конструктор задач</button>
        <button type="button" class="chip ${activeTab === 'diag' ? 'active' : ''}" data-tab="diag">04 / Диагностика</button>
        <button type="button" class="chip ${activeTab === 'security' ? 'active' : ''}" data-tab="security">05 / Пароль и защита</button>
      </div>

      <div id="devStage"></div>
    `;

    const stage = appEl.querySelector('#devStage');

    function openTab(tab) {
      activeTab = tab;
      touchSession();
      appEl.querySelectorAll('#devTabs .chip').forEach((c) => c.classList.toggle('active', c.dataset.tab === tab));
      if (tab === 'workspace') mountWorkspaceTab(stage);
      else if (tab === 'diff') mountDiffTab(stage);
      else if (tab === 'cms') mountCmsTab(stage);
      else if (tab === 'diag') mountDiagTab(stage);
      else if (tab === 'security') mountSecurityTab(stage);
    }

    appEl.querySelectorAll('#devTabs .chip').forEach((btn) => {
      btn.addEventListener('click', () => openTab(btn.dataset.tab));
    });

    appEl.querySelector('#devLockBtn').addEventListener('click', () => {
      lockSession();
      renderGate(appEl, () => renderConsole(appEl));
    });

    openTab(activeTab);
  }

  window.CP_DEV = {
    render(appEl) {
      if (isUnlocked()) renderConsole(appEl);
      else renderGate(appEl, () => renderConsole(appEl));
    },
    isUnlocked
  };
})();
