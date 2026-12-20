(function () {
  'use strict';

  const DRAFTS_KEY = 'cpt.drafts.v1';

  const DEFAULT_COMPILERS = {
    cpp: { compiler: 'gcc-13.2.0', options: '-std=c++20\n-O2\n-Wall', langMatch: 'C++', ext: '.cpp', label: 'C++20 (GCC)' },
    python: { compiler: 'cpython-head', options: '', langMatch: 'Python', ext: '.py', label: 'Python 3' },
    rust: { compiler: 'rust-1.100.0', options: '-O', langMatch: 'Rust', ext: '.rs', label: 'Rust' },
    java: { compiler: 'openjdk-jdk-21+35', options: '', langMatch: 'Java', ext: '.java', label: 'Java 21' },
    go: { compiler: 'go-1.27.4', options: '', langMatch: 'Go', ext: '.go', label: 'Go' }
  };

  const STARTERS = {
    cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    \n    return 0;\n}\n`,
    python: `import sys\n\ndef solve() -> None:\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    \n\nif __name__ == "__main__":\n    solve()\n`,
    rust: `use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let mut it = input.split_whitespace();\n    \n}\n`,
    java: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner sc = new Scanner(System.in);\n        \n    }\n}\n`,
    go: `package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n)\n\nfunc main() {\n    in := bufio.NewReader(os.Stdin)\n    _ = in\n    fmt.Println()\n}\n`
  };

  let resolvedCompilers = null;

  async function ensureCompilers() {
    if (resolvedCompilers) return resolvedCompilers;
    try {
      const resp = await fetch('https://wandbox.org/api/list.json');
      if (!resp.ok) throw new Error('list failed');
      const list = await resp.json();
      const map = {};
      Object.entries(DEFAULT_COMPILERS).forEach(([k, cfg]) => {
        const exact = list.find((c) => c.name === cfg.compiler);
        if (exact) {
          map[k] = cfg.compiler;
        } else {
          const first = list.find((c) => c.language === cfg.langMatch && !String(c.name).includes('2.7'));
          map[k] = first ? first.name : cfg.compiler;
        }
      });
      resolvedCompilers = map;
    } catch (_) {
      resolvedCompilers = {};
      Object.entries(DEFAULT_COMPILERS).forEach(([k, cfg]) => { resolvedCompilers[k] = cfg.compiler; });
    }
    return resolvedCompilers;
  }

  // Note: Java on Wandbox compiles file as prog.java, so `class Main` (without `public`) compiles cleanly without filename mismatch!
  function prepareSource(lang, code) {
    if (lang === 'java') {
      return code.replace(/\bpublic\s+class\s+Main\b/, 'class Main');
    }
    return code;
  }

  async function runCode(lang, code, stdin = '', customOptions = null) {
    const cfg = DEFAULT_COMPILERS[lang] || DEFAULT_COMPILERS.cpp;
    const compMap = await ensureCompilers();
    const compilerName = compMap[lang] || cfg.compiler;

    const payload = {
      compiler: compilerName,
      code: prepareSource(lang, code),
      stdin: String(stdin || ''),
      save: false
    };
    const opts = customOptions !== null ? customOptions : cfg.options;
    if (opts && String(opts).trim()) {
      payload['compiler-option-raw'] = String(opts).trim().split(/\s+/).join('\n');
    }

    const resp = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const res = await resp.json();
    const status = Number(res.status ?? 0);
    const compErr = (res.compiler_error || res.compiler_message || '').trim();
    const progOut = res.program_output || '';
    const progErr = res.program_error || '';
    const signal = res.signal || '';

    const hasCompileFailure = status !== 0 && !progOut && !progErr && Boolean(compErr);
    return {
      status,
      signal,
      compileError: hasCompileFailure ? compErr : '',
      compileWarnings: !hasCompileFailure ? compErr : '',
      stdout: progOut,
      stderr: progErr,
      compilerUsed: compilerName
    };
  }

  function spawnAcShockwave(originEl) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
    document.body.appendChild(canvas);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return; }
    ctx.scale(dpr, dpr);

    const rect = originEl ? originEl.getBoundingClientRect() : null;
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.45;
    const maxR = Math.hypot(window.innerWidth, window.innerHeight) * 0.65;

    const start = performance.now();
    const duration = 920;
    function frame(now) {
      const elapsed = now - start;
      if (elapsed > duration) { canvas.remove(); return; }
      const p = elapsed / duration;
      const ease = 1 - Math.pow(1 - p, 3);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Expanding dual emerald shockwave rings
      for (let k = 0; k < 2; k++) {
        const pk = Math.max(0, Math.min(1, (p - k * 0.14) / (1 - k * 0.14)));
        if (pk <= 0) continue;
        const ek = 1 - Math.pow(1 - pk, 3);
        const r = 24 + ek * maxR;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(74, 222, 128, ${(1 - pk) * (k === 0 ? 0.65 : 0.4)})`;
        ctx.lineWidth = (1 - pk) * (k === 0 ? 5 : 2.5);
        ctx.stroke();
      }

      // Horizontal laser scan across the verdict box
      if (rect && p < 0.75) {
        const sp = p / 0.75;
        const sx = rect.left + rect.width * ease;
        const grad = ctx.createLinearGradient(sx - 90, 0, sx + 20, 0);
        grad.addColorStop(0, 'rgba(34, 197, 94, 0)');
        grad.addColorStop(0.8, 'rgba(74, 222, 128, 0.42)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0.75)');
        ctx.fillStyle = grad;
        ctx.fillRect(Math.max(rect.left, sx - 90), rect.top, Math.min(110, sx - rect.left + 20), rect.height);
        ctx.globalAlpha = 1 - sp;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function triggerVerdictFX(ok, targetEl, withWave = true) {
    if (targetEl) {
      targetEl.classList.remove('is-ac', 'is-wa');
      void targetEl.offsetWidth;
      targetEl.classList.add(ok ? 'is-ac' : 'is-wa');
    }
    const edge = document.createElement('div');
    edge.className = `verdict-fx-edge ${ok ? 'is-ac' : 'is-wa'}`;
    document.body.appendChild(edge);
    setTimeout(() => edge.remove(), 950);

    if (ok && withWave) {
      spawnAcShockwave(targetEl);
    }
  }

  function compareTokens(expectedStr, actualStr) {
    const exp = String(expectedStr || '').trim().split(/\s+/).filter(Boolean);
    const act = String(actualStr || '').trim().split(/\s+/).filter(Boolean);
    const minLen = Math.min(exp.length, act.length);
    for (let i = 0; i < minLen; ++i) {
      if (exp[i] !== act[i]) {
        return {
          ok: false,
          reason: `Токен #${i + 1} не совпал: ожидалось «${exp[i]}», получено «${act[i]}»`
        };
      }
    }
    if (exp.length !== act.length) {
      return {
        ok: false,
        reason: `Разное количество токенов: ожидалось ${exp.length}, получено ${act.length}`
      };
    }
    return { ok: true, reason: `Совпало токенов: ${exp.length}` };
  }

  function loadDrafts() {
    try { return JSON.parse(localStorage.getItem(DRAFTS_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveDraft(key, code) {
    try {
      const d = loadDrafts();
      d[key] = code;
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(d));
    } catch (_) {}
  }

  function enableTabIndent(textarea, onCtrlEnter) {
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = textarea.value.slice(0, start) + '    ' + textarea.value.slice(end);
        textarea.selectionStart = textarea.selectionEnd = start + 4;
        textarea.dispatchEvent(new Event('input'));
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onCtrlEnter) {
        e.preventDefault();
        onCtrlEnter();
      }
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ========================================================================
     Mount Interactive Live Judge onto a Problem Detail Page
     ======================================================================== */
  function mountProblemJudge(container, problem, onAccepted) {
    let curLang = 'cpp';
    const drafts = loadDrafts();
    const firstInput = (problem.examples && problem.examples[0]) ? problem.examples[0].input : '';

    container.innerHTML = `
      <div class="judge-head">
        <div>
          <span class="section-kicker">LIVE JUDGE // ОНЛАЙН-КОМПИЛЯТОР И ПРОВЕРКА НА ПРИМЕРАХ</span>
          <h2 style="border:none; padding:0; margin:0;">Написать и проверить решение</h2>
        </div>
        <div class="search-row">
          <select id="judgeLangSelect" class="tool-input" style="width:auto;">
            ${Object.entries(DEFAULT_COMPILERS).map(([id, c]) => `<option value="${id}">${c.label}</option>`).join('')}
          </select>
          <button type="button" id="judgeResetBtn" class="btn btn-sm">[ ШАБЛОН ]</button>
        </div>
      </div>

      <textarea id="judgeCodeArea" class="judge-editor" rows="15" spellcheck="false"></textarea>

      <div class="search-row" style="margin-top: 0.75rem;">
        <button type="button" id="judgeSubmitBtn" class="btn btn-primary">[ ✓ ПРОВЕРИТЬ НА ПРИМЕРАХ (${problem.examples.length}) ]</button>
        <button type="button" id="judgeCustomRunBtn" class="btn">[ ▶ ЗАПУСТИТЬ СВОЙ ТЕСТ ]</button>
        <button type="button" id="judgeOfflineToggleBtn" class="btn btn-sm">[ ОФЛАЙН-СВЕРКА ВЫВОДА ]</button>
        <span class="mono" style="font-size:0.74rem; color:var(--muted);">Ctrl+Enter — проверить · Tab — 4 пробела</span>
      </div>

      <div id="judgeCustomBox" class="judge-subbox" hidden>
        <label class="tool-field">
          <span>Свой вход (stdin)</span>
          <textarea id="judgeStdinArea" class="tool-textarea" rows="4">${escapeHtml(firstInput)}</textarea>
        </label>
        <button type="button" id="judgeExecStdinBtn" class="btn btn-primary btn-sm" style="margin-top:0.5rem;">[ ▶ ВЫПОЛНИТЬ ]</button>
      </div>

      <div id="judgeOfflineBox" class="judge-subbox" hidden>
        <div class="tool-form-row">
          <label class="tool-field">
            <span>Выберите пример</span>
            <select id="judgeOfflineExIdx" class="tool-input">
              ${problem.examples.map((_, i) => `<option value="${i}">Пример #${i + 1}</option>`).join('')}
            </select>
          </label>
        </div>
        <label class="tool-field" style="margin-top:0.5rem;">
          <span>Вставьте вывод вашей локальной программы</span>
          <textarea id="judgeOfflineOutArea" class="tool-textarea" rows="3" placeholder="Вставьте stdout вашей программы..."></textarea>
        </label>
        <button type="button" id="judgeOfflineCheckBtn" class="btn btn-primary btn-sm" style="margin-top:0.5rem;">[ СВЕРИТЬ ОТВЕТ ]</button>
      </div>

      <div id="judgeVerdictBox" class="judge-verdict" hidden></div>
    `;

    const langSel = container.querySelector('#judgeLangSelect');
    const codeArea = container.querySelector('#judgeCodeArea');
    const resetBtn = container.querySelector('#judgeResetBtn');
    const submitBtn = container.querySelector('#judgeSubmitBtn');
    const customRunBtn = container.querySelector('#judgeCustomRunBtn');
    const customBox = container.querySelector('#judgeCustomBox');
    const stdinArea = container.querySelector('#judgeStdinArea');
    const execStdinBtn = container.querySelector('#judgeExecStdinBtn');
    const offlineToggleBtn = container.querySelector('#judgeOfflineToggleBtn');
    const offlineBox = container.querySelector('#judgeOfflineBox');
    const offlineExIdx = container.querySelector('#judgeOfflineExIdx');
    const offlineOutArea = container.querySelector('#judgeOfflineOutArea');
    const offlineCheckBtn = container.querySelector('#judgeOfflineCheckBtn');
    const verdictBox = container.querySelector('#judgeVerdictBox');

    function draftKey(lg) { return `${problem.id}:${lg}`; }

    function loadLangCode(lg) {
      curLang = lg;
      const saved = loadDrafts()[draftKey(lg)];
      codeArea.value = saved !== undefined ? saved : (STARTERS[lg] || STARTERS.cpp);
    }

    codeArea.addEventListener('input', () => saveDraft(draftKey(curLang), codeArea.value));
    langSel.addEventListener('change', () => loadLangCode(langSel.value));
    resetBtn.addEventListener('click', () => {
      codeArea.value = STARTERS[curLang] || STARTERS.cpp;
      saveDraft(draftKey(curLang), codeArea.value);
    });

    customRunBtn.addEventListener('click', () => {
      customBox.hidden = !customBox.hidden;
      if (!customBox.hidden) offlineBox.hidden = true;
    });

    offlineToggleBtn.addEventListener('click', () => {
      offlineBox.hidden = !offlineBox.hidden;
      if (!offlineBox.hidden) customBox.hidden = true;
    });

    offlineCheckBtn.addEventListener('click', () => {
      const idx = Number(offlineExIdx.value) || 0;
      const ex = problem.examples[idx];
      const cmp = compareTokens(ex.output, offlineOutArea.value);
      verdictBox.hidden = false;
      verdictBox.className = `judge-verdict ${cmp.ok ? 'is-ac' : 'is-wa'}`;
      verdictBox.innerHTML = `
        <div class="mono"><strong>${cmp.ok ? `[ AC // ПРИМЕР #${idx + 1} СОВПАЛ ]` : `[ WA // ПРИМЕР #${idx + 1} НЕ СОВПАЛ ]`}</strong></div>
        <div class="mono" style="font-size:0.82rem; margin-top:0.35rem;">${escapeHtml(cmp.reason)}</div>
      `;
      triggerVerdictFX(cmp.ok, verdictBox, cmp.ok);
    });

    async function runCustomTest() {
      verdictBox.hidden = false;
      verdictBox.className = 'judge-verdict';
      verdictBox.innerHTML = `<div class="mono">[ КОМПИЛЯЦИЯ И ЗАПУСК (${DEFAULT_COMPILERS[curLang].label})... ]</div>`;
      try {
        const res = await runCode(curLang, codeArea.value, stdinArea.value);
        if (res.compileError) {
          verdictBox.className = 'judge-verdict is-wa';
          verdictBox.innerHTML = `<div class="mono"><strong>[ CE // ОШИБКА КОМПИЛЯЦИИ ]</strong></div><pre class="judge-log">${escapeHtml(res.compileError)}</pre>`;
          triggerVerdictFX(false, verdictBox, false);
          return;
        }
        const okExit = res.status === 0 && !res.signal;
        verdictBox.className = `judge-verdict ${okExit ? 'is-ac' : 'is-wa'}`;
        verdictBox.innerHTML = `
          <div class="mono"><strong>${okExit ? '[ ВЫПОЛНЕНО // EXIT 0 ]' : `[ RE // EXIT ${res.status} ${res.signal} ]`}</strong> (${escapeHtml(res.compilerUsed)})</div>
          <div class="mono" style="font-size:0.78rem; margin-top:0.5rem; color:var(--muted);">STDOUT:</div>
          <pre class="judge-log">${escapeHtml(res.stdout || '(пусто)')}</pre>
          ${res.stderr ? `<div class="mono" style="font-size:0.78rem; margin-top:0.4rem; color:var(--muted);">STDERR:</div><pre class="judge-log">${escapeHtml(res.stderr)}</pre>` : ''}
        `;
        triggerVerdictFX(okExit, verdictBox, false);
      } catch (err) {
        verdictBox.className = 'judge-verdict is-wa';
        verdictBox.innerHTML = `<div class="mono"><strong>[ СЕТЬ НЕДОСТУПНА ]</strong> Не удалось связаться с онлайн-компилятором (${escapeHtml(err.message)}). Используйте «Офлайн-сверку вывода».</div>`;
      }
    }

    async function runAllExamples() {
      submitBtn.disabled = true;
      verdictBox.hidden = false;
      verdictBox.className = 'judge-verdict';
      try {
        for (let i = 0; i < problem.examples.length; ++i) {
          verdictBox.innerHTML = `<div class="mono">[ ТЕСТИРОВАНИЕ: ПРИМЕР #${i + 1} / ${problem.examples.length} (${DEFAULT_COMPILERS[curLang].label})... ]</div>`;
          const ex = problem.examples[i];
          const res = await runCode(curLang, codeArea.value, ex.input);
          if (res.compileError) {
            verdictBox.className = 'judge-verdict is-wa';
            verdictBox.innerHTML = `<div class="mono"><strong>[ CE // COMPILATION ERROR ]</strong></div><pre class="judge-log">${escapeHtml(res.compileError)}</pre>`;
            triggerVerdictFX(false, verdictBox, false);
            return;
          }
          if (res.status !== 0 || res.signal) {
            verdictBox.className = 'judge-verdict is-wa';
            verdictBox.innerHTML = `
              <div class="mono"><strong>[ RE // RUNTIME ERROR НА ТЕСТЕ #${i + 1} ]</strong> (exit=${res.status} ${escapeHtml(res.signal)})</div>
              ${res.stderr ? `<pre class="judge-log">${escapeHtml(res.stderr)}</pre>` : ''}
            `;
            triggerVerdictFX(false, verdictBox, false);
            return;
          }
          const cmp = compareTokens(ex.output, res.stdout);
          if (!cmp.ok) {
            verdictBox.className = 'judge-verdict is-wa';
            verdictBox.innerHTML = `
              <div class="mono"><strong>[ WA // WRONG ANSWER НА ПРИМЕРЕ #${i + 1} ]</strong></div>
              <div class="mono" style="font-size:0.82rem; margin:0.35rem 0;">${escapeHtml(cmp.reason)}</div>
              <div class="example-pair" style="margin-top:0.5rem;">
                <div class="example-box"><div class="example-box-head"><span>Ожидалось</span></div><pre>${escapeHtml(ex.output)}</pre></div>
                <div class="example-box"><div class="example-box-head"><span>Ваш вывод</span></div><pre>${escapeHtml(res.stdout || '(пусто)')}</pre></div>
              </div>
            `;
            triggerVerdictFX(false, verdictBox, false);
            return;
          }
        }

        verdictBox.className = 'judge-verdict is-ac';
        verdictBox.innerHTML = `
          <div class="mono" style="font-size:1rem;"><strong>[ AC // ACCEPTED — ВСЕ ПРИМЕРЫ ПРОЙДЕНЫ (${problem.examples.length}/${problem.examples.length}) ]</strong></div>
          <div style="font-size:0.88rem; margin-top:0.35rem;">Задача автоматически отмечена решённой в вашем профиле!</div>
        `;
        triggerVerdictFX(true, verdictBox, true);
        if (onAccepted) onAccepted();
      } catch (err) {
        verdictBox.className = 'judge-verdict is-wa';
        verdictBox.innerHTML = `<div class="mono"><strong>[ ОШИБКА СЕТИ ]</strong> Онлайн-компилятор временно недоступен (${escapeHtml(err.message)}). Вы можете проверить ответ через «Офлайн-сверку вывода».</div>`;
      } finally {
        submitBtn.disabled = false;
      }
    }

    execStdinBtn.addEventListener('click', runCustomTest);
    submitBtn.addEventListener('click', runAllExamples);
    enableTabIndent(codeArea, runAllExamples);
    loadLangCode('cpp');
  }

  /* ========================================================================
     Printable 2-Column ICPC Team Notebook Generator
     ======================================================================== */
  function printIcpcNotebook(templates, filterLabel) {
    const win = window.open('', '_blank');
    if (!win) return;
    const dateStr = new Date().toISOString().slice(0, 10);
    const html = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<title>easycompcode.com — ICPC Team Notebook (${escapeHtml(filterLabel)})</title>
<style>
  @page { size: A4 landscape; margin: 10mm; }
  * { box-sizing: border-box; }
  body { font-family: 'JetBrains Mono', Consolas, monospace; color: #000; background: #fff; margin: 0; font-size: 9.5pt; }
  .nb-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 6px; margin-bottom: 10px; }
  .nb-brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 13pt; }
  .nb-toc { border: 1px solid #000; padding: 8px 12px; margin-bottom: 12px; column-count: 3; column-gap: 16px; font-size: 8.5pt; }
  .nb-cols { column-count: 2; column-gap: 16px; column-rule: 1px solid #bbb; }
  .nb-item { break-inside: avoid; margin-bottom: 12px; border: 1px solid #000; }
  .nb-item-head { background: #000; color: #fff; padding: 3px 8px; font-weight: 700; font-size: 9pt; display: flex; justify-content: space-between; }
  .nb-item pre { margin: 0; padding: 6px 8px; white-space: pre-wrap; word-break: break-word; font-size: 8pt; line-height: 1.35; }
  .no-print { padding: 10px; background: #111; color: #fff; display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
  .no-print button { background: #fff; color: #000; border: none; font-family: inherit; font-weight: 700; padding: 6px 14px; cursor: pointer; }
  @media print { .no-print { display: none; } }
</style>
</head>
<body>
  <div class="no-print">
    <span>easycompcode.com // ICPC Team Reference Document (${templates.length} шаблонов)</span>
    <button onclick="window.print()">[ ПЕЧАТЬ / СОХРАНИТЬ PDF ]</button>
  </div>
  <header class="nb-header">
    <div class="nb-brand">
      <svg width="36" height="24" viewBox="0 0 96 64" fill="none">
        <rect x="3" y="3" width="90" height="58" stroke="#000" stroke-width="5"/>
        <path d="M34 20L18 32L34 44M54 16L42 48M62 20L78 32L62 44" stroke="#000" stroke-width="6.5" stroke-linecap="square"/>
      </svg>
      <span>easycompcode.com // ICPC TEAM NOTEBOOK</span>
    </div>
    <div>Фильтр: ${escapeHtml(filterLabel)} · Дата: ${dateStr}</div>
  </header>
  <div class="nb-toc">
    ${templates.map((t, i) => `<div>${String(i + 1).padStart(2, '0')}. ${escapeHtml(t.title)}</div>`).join('')}
  </div>
  <div class="nb-cols">
    ${templates.map((t, i) => `
      <section class="nb-item">
        <div class="nb-item-head">
          <span>${String(i + 1).padStart(2, '0')}. ${escapeHtml(t.title)}</span>
          <span>${escapeHtml((t.lang || 'cpp').toUpperCase())}</span>
        </div>
        <pre>${escapeHtml(t.code)}</pre>
      </section>
    `).join('')}
  </div>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  window.CP_JUDGE = {
    DEFAULT_COMPILERS,
    STARTERS,
    runCode,
    compareTokens,
    enableTabIndent,
    mountProblemJudge,
    printIcpcNotebook
  };
})();
