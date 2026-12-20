(function () {
  'use strict';

  const QUIZ_BEST_KEY = 'cpt.quizBest.v1';

  /* ========================================================================
     Persistent Contest Timer (runs across SPA navigation)
     ======================================================================== */
  const timerState = {
    remaining: 7200,
    initial: 7200,
    running: false,
    intervalId: null
  };

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (x) => String(x).padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(r)}`;
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 880;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => { osc.stop(); ctx.close(); }, 350);
    } catch (_) {
      // Audio blocked or unsupported
    }
  }

  function syncTimerDisplays() {
    const text = formatDuration(timerState.remaining);
    const headerBadge = document.getElementById('headerTimerBadge');
    if (headerBadge) {
      headerBadge.textContent = text;
      headerBadge.hidden = !timerState.running && timerState.remaining === timerState.initial;
      headerBadge.classList.toggle('is-running', timerState.running);
    }
    const bigDisplay = document.getElementById('toolTimerDisplay');
    if (bigDisplay) bigDisplay.textContent = text;
    const toggleBtn = document.getElementById('toolTimerToggle');
    if (toggleBtn) toggleBtn.textContent = timerState.running ? '[ PAUSE ]' : '[ START ]';
  }

  function startTimer() {
    if (timerState.running) return;
    if (timerState.remaining <= 0) timerState.remaining = timerState.initial;
    timerState.running = true;
    timerState.intervalId = setInterval(() => {
      timerState.remaining--;
      if (timerState.remaining <= 0) {
        timerState.remaining = 0;
        pauseTimer();
        playBeep();
      }
      syncTimerDisplays();
    }, 1000);
    syncTimerDisplays();
  }

  function pauseTimer() {
    timerState.running = false;
    if (timerState.intervalId) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    syncTimerDisplays();
  }

  function setTimerPreset(seconds) {
    pauseTimer();
    timerState.initial = seconds;
    timerState.remaining = seconds;
    syncTimerDisplays();
  }

  /* ========================================================================
     1. Complexity & Memory Estimator
     ======================================================================== */
  function mountComplexityTool(container) {
    const DATA = window.CP_DATA;
    container.innerHTML = `
      <div class="tools-split">
        <section class="card">
          <span class="section-kicker">TL ESTIMATOR // ОЦЕНКА ВРЕМЕНИ</span>
          <h2>Калькулятор асимптотики по N</h2>
          <p>Введите ограничение $N$ и лимит времени — оцените, какие алгоритмы пройдут в C++20 ($\\approx 10^8$ операций/с).</p>

          <div class="tool-form-row">
            <label class="tool-field">
              <span>Размер входа N</span>
              <input type="text" id="compNInput" class="tool-input" value="200000" placeholder="например 200000 или 1e5">
            </label>
            <label class="tool-field">
              <span>Лимит времени (с)</span>
              <select id="compTLInput" class="tool-input">
                <option value="1" selected>1 сек (~10^8 оп.)</option>
                <option value="2">2 сек (~2·10^8 оп.)</option>
                <option value="4">4 сек (~4·10^8 оп.)</option>
              </select>
            </label>
          </div>

          <div class="filter-group" style="margin: 0.75rem 0 1rem;">
            <span class="filter-label">Пресеты N:</span>
            <button type="button" class="chip js-n-preset" data-n="20">20</button>
            <button type="button" class="chip js-n-preset" data-n="500">500</button>
            <button type="button" class="chip js-n-preset" data-n="5000">5 000</button>
            <button type="button" class="chip js-n-preset" data-n="200000">2·10^5</button>
            <button type="button" class="chip js-n-preset" data-n="1000000">10^6</button>
            <button type="button" class="chip js-n-preset" data-n="1000000000">10^9</button>
          </div>

          <div class="table-scroll">
            <table class="mono-table" id="compResultTable">
              <thead>
                <tr>
                  <th>Сложность</th>
                  <th>Операций (прибл.)</th>
                  <th>Статус</th>
                  <th>Типичные алгоритмы</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <span class="section-kicker">ML ESTIMATOR // ПАМЯТЬ + STL</span>
          <h2>Калькулятор памяти массивов</h2>
          <div class="tool-form-row">
            <label class="tool-field">
              <span>Тип элемента</span>
              <select id="memType" class="tool-input">
                <option value="1">char / bool (1 Б)</option>
                <option value="4">int / float (4 Б)</option>
                <option value="8" selected>long long / double / pair&lt;int,int&gt; (8 Б)</option>
                <option value="16">pair&lt;ll,ll&gt; / __int128 (16 Б)</option>
              </select>
            </label>
            <label class="tool-field">
              <span>Размер 1 (N)</span>
              <input type="number" id="memDim1" class="tool-input" value="200000" min="1">
            </label>
            <label class="tool-field">
              <span>Размер 2 (M, опц.)</span>
              <input type="number" id="memDim2" class="tool-input" value="20" min="1">
            </label>
          </div>
          <div id="memOutput" class="complexity-line" style="margin-top: 0.85rem;"></div>

          <h3 style="margin-top: 1.5rem;">Шпаргалка сложностей STL</h3>
          <div class="table-scroll">
            <table class="mono-table">
              <thead>
                <tr>
                  <th>Контейнер</th>
                  <th>Доступ</th>
                  <th>Вставка</th>
                  <th>Поиск</th>
                  <th>Заметка</th>
                </tr>
              </thead>
              <tbody>
                ${(DATA.stlReference || []).map((row) => `
                  <tr>
                    <td><code>${row.container}</code></td>
                    <td>${row.access}</td>
                    <td>${row.insertEnd}</td>
                    <td>${row.search}</td>
                    <td>${row.note}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    `;

    const nInput = document.getElementById('compNInput');
    const tlInput = document.getElementById('compTLInput');
    const tbody = container.querySelector('#compResultTable tbody');

    function fmtOps(x) {
      if (!isFinite(x) || x > 1e18) return '> 10^18';
      if (x >= 1e9) return `${(x / 1e9).toFixed(2)}·10^9`;
      if (x >= 1e6) return `${(x / 1e6).toFixed(2)}·10^6`;
      if (x >= 1e3) return `${(x / 1e3).toFixed(1)}·10^3`;
      return String(Math.round(x));
    }

    function fact(n) {
      if (n > 20) return Infinity;
      let r = 1;
      for (let i = 2; i <= n; ++i) r *= i;
      return r;
    }

    function recalcComplexity() {
      const n = Math.max(1, Number(nInput.value.replace(/\s+/g, '')) || 1);
      const tl = Number(tlInput.value) || 1;
      const budget = 1e8 * tl;
      const log2n = Math.max(1, Math.log2(n));

      const rows = [
        { name: 'O(log N)', ops: log2n, algos: 'Бинпоиск, НОД, быстрое возведение в степень' },
        { name: 'O(sqrt(N))', ops: Math.sqrt(n), algos: 'Факторизация, перебор делителей' },
        { name: 'O(N)', ops: n, algos: 'DFS/BFS, два указателя, Z/КМП, линейное ДП' },
        { name: 'O(N log N)', ops: n * log2n, algos: 'Сортировка, Дейкстра, SegTree, DSU, Фенвик, FFT' },
        { name: 'O(N log^2 N)', ops: n * log2n * log2n, algos: 'HLD, CDQ, Small-to-Large с set' },
        { name: 'O(N sqrt(N))', ops: n * Math.sqrt(n), algos: 'Алгоритм Мо, корневая декомпозиция' },
        { name: 'O(N^2)', ops: n * n, algos: '2D ДП, плотная Дейкстра, Прим' },
        { name: 'O(N^3)', ops: n * n * n, algos: 'Флойд–Уоршелл, ДП по подотрезкам, Гаусс' },
        { name: 'O(2^N)', ops: n > 60 ? Infinity : Math.pow(2, n), algos: 'Перебор подмножеств, Meet-in-the-Middle' },
        { name: 'O(N · 2^N)', ops: n > 55 ? Infinity : n * Math.pow(2, n), algos: 'SOS DP, ДП по маскам / профилю' },
        { name: 'O(3^N)', ops: n > 38 ? Infinity : Math.pow(3, n), algos: 'Перебор всех подмасок всех масок' },
        { name: 'O(N!)', ops: fact(n), algos: 'Перебор перестановок next_permutation' }
      ];

      tbody.innerHTML = rows.map((r) => {
        let badge = '<span class="badge badge-easy">[ PASS ]</span>';
        if (r.ops > budget * 3) badge = '<span class="badge badge-hard">[ TLE ]</span>';
        else if (r.ops > budget * 0.4) badge = '<span class="badge badge-medium">[ BORDER ]</span>';
        return `
          <tr>
            <td class="mono"><strong>${r.name}</strong></td>
            <td class="mono">${fmtOps(r.ops)}</td>
            <td>${badge}</td>
            <td>${r.algos}</td>
          </tr>
        `;
      }).join('');
    }

    function recalcMemory() {
      const sz = Number(document.getElementById('memType').value) || 8;
      const d1 = Math.max(1, Number(document.getElementById('memDim1').value) || 1);
      const d2 = Math.max(1, Number(document.getElementById('memDim2').value) || 1);
      const bytes = sz * d1 * d2;
      const mb = bytes / (1024 * 1024);
      const v64 = mb <= 56 ? 'OK' : 'MLE';
      const v256 = mb <= 235 ? 'OK' : 'MLE';
      const v512 = mb <= 480 ? 'OK' : 'MLE';
      document.getElementById('memOutput').textContent =
        `Итого: ${mb.toFixed(2)} МБ (${bytes.toLocaleString('ru-RU')} байт) | 64МБ: ${v64} | 256МБ: ${v256} | 512МБ: ${v512}`;
    }

    nInput.addEventListener('input', recalcComplexity);
    tlInput.addEventListener('change', recalcComplexity);
    container.querySelectorAll('.js-n-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        nInput.value = btn.dataset.n;
        recalcComplexity();
      });
    });

    ['memType', 'memDim1', 'memDim2'].forEach((id) => {
      document.getElementById(id).addEventListener('input', recalcMemory);
    });

    recalcComplexity();
    recalcMemory();
  }

  /* ========================================================================
     2. Interactive Bitwise & Bitmask Lab
     ======================================================================== */
  function mountBitwiseTool(container) {
    let valA = 42;
    let valB = 27;
    let shiftK = 1;

    container.innerHTML = `
      <section class="card">
        <span class="section-kicker">BITWISE LAB // БИТМАСКИ И ТРЮКИ</span>
        <h2>Интерактивная битовая лаборатория (32-bit unsigned)</h2>
        <p>Вводите числа или кликайте прямо по битам 0..31, чтобы проверять маски, операции Фенвика и подмаски.</p>

        <div class="tool-form-row">
          <label class="tool-field">
            <span>Число A (dec)</span>
            <input type="number" id="bitInputA" class="tool-input" value="${valA}" min="0" max="4294967295">
          </label>
          <label class="tool-field">
            <span>Число B (dec)</span>
            <input type="number" id="bitInputB" class="tool-input" value="${valB}" min="0" max="4294967295">
          </label>
          <label class="tool-field">
            <span>Сдвиг k</span>
            <input type="number" id="bitShiftK" class="tool-input" value="${shiftK}" min="0" max="31">
          </label>
        </div>

        <div class="bit-row-wrap">
          <div class="bit-row-label">A (кликай по битам):</div>
          <div class="bit-grid" id="bitGridA"></div>
        </div>
        <div class="bit-row-wrap">
          <div class="bit-row-label">B (кликай по битам):</div>
          <div class="bit-grid" id="bitGridB"></div>
        </div>

        <div class="table-scroll" style="margin-top: 1.25rem;">
          <table class="mono-table" id="bitOpsTable">
            <thead>
              <tr>
                <th>Выражение</th>
                <th>Dec</th>
                <th>Hex</th>
                <th>Binary (младшие 16 бит)</th>
                <th>Смысл в CP</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>

        <div id="bitSubmasksBox" class="complexity-line" style="margin-top: 1rem;"></div>
      </section>
    `;

    const inputA = document.getElementById('bitInputA');
    const inputB = document.getElementById('bitInputB');
    const inputK = document.getElementById('bitShiftK');
    const gridA = document.getElementById('bitGridA');
    const gridB = document.getElementById('bitGridB');
    const tbody = container.querySelector('#bitOpsTable tbody');
    const subBox = document.getElementById('bitSubmasksBox');

    function toBin16(u) {
      return (u >>> 0).toString(2).padStart(16, '0').slice(-16).replace(/(.{4})/g, '$1 ').trim();
    }

    function popcount32(u) {
      let x = u >>> 0, c = 0;
      while (x) { x &= x - 1; ++c; }
      return c;
    }

    function ctz32(u) {
      if ((u >>> 0) === 0) return 32;
      let c = 0, x = u >>> 0;
      while ((x & 1) === 0) { x >>>= 1; ++c; }
      return c;
    }

    function renderBitGrid(el, value, onToggle) {
      let html = '';
      for (let b = 15; b >= 0; --b) {
        const on = ((value >>> b) & 1) === 1;
        html += `<button type="button" class="bit-cell ${on ? 'is-on' : ''}" data-bit="${b}" title="Бит ${b} (2^${b} = ${1 << b})">
          <span class="bit-idx">${b}</span>
          <span class="bit-val">${on ? '1' : '0'}</span>
        </button>`;
      }
      el.innerHTML = html;
      el.querySelectorAll('.bit-cell').forEach((btn) => {
        btn.addEventListener('click', () => onToggle(Number(btn.dataset.bit)));
      });
    }

    function renderAll() {
      const a = valA >>> 0;
      const b = valB >>> 0;
      const k = Math.max(0, Math.min(31, shiftK | 0));

      renderBitGrid(gridA, a, (bit) => {
        valA = (a ^ (1 << bit)) >>> 0;
        inputA.value = valA;
        renderAll();
      });
      renderBitGrid(gridB, b, (bit) => {
        valB = (b ^ (1 << bit)) >>> 0;
        inputB.value = valB;
        renderAll();
      });

      const lowbit = (a & -a) >>> 0;
      const clearLow = (a & (a - 1)) >>> 0;
      const setLowZero = (a | (a + 1)) >>> 0;

      const ops = [
        { expr: 'A & B', val: (a & b) >>> 0, desc: 'Пересечение множеств' },
        { expr: 'A | B', val: (a | b) >>> 0, desc: 'Объединение множеств' },
        { expr: 'A ^ B', val: (a ^ b) >>> 0, desc: 'Симметрическая разность / Ним' },
        { expr: '~A (32-bit)', val: (~a) >>> 0, desc: 'Побитовая инверсия' },
        { expr: `A << ${k}`, val: (a << k) >>> 0, desc: 'Умножение на 2^k (сдвиг влево)' },
        { expr: `A >> ${k}`, val: (a >>> k) >>> 0, desc: 'Деление на 2^k (сдвиг вправо)' },
        { expr: 'A & -A', val: lowbit, desc: 'Младший единичный бит (шаг Фенвика)' },
        { expr: 'A & (A - 1)', val: clearLow, desc: 'Сброс младшего единичного бита' },
        { expr: 'A | (A + 1)', val: setLowZero, desc: 'Включение младшего нулевого бита' }
      ];

      tbody.innerHTML = ops.map((o) => `
        <tr>
          <td class="mono"><strong>${o.expr}</strong></td>
          <td class="mono">${o.val}</td>
          <td class="mono">0x${o.val.toString(16).toUpperCase()}</td>
          <td class="mono">${toBin16(o.val)}</td>
          <td>${o.desc}</td>
        </tr>
      `).join('');

      const pc = popcount32(a);
      let subText = `popcount(A) = ${pc} | countr_zero(A) = ${ctz32(a)} | Подмасок: ${Math.pow(2, pc)}`;
      if (pc <= 5 && a > 0) {
        const subs = [];
        for (let s = a; s > 0; s = (s - 1) & a) subs.push(s);
        subs.push(0);
        subText += ` → [${subs.join(', ')}]`;
      } else if (pc > 5) {
        subText += ' (показано целиком при popcount <= 5)';
      }
      subBox.textContent = subText;
    }

    inputA.addEventListener('input', () => { valA = (Number(inputA.value) || 0) >>> 0; renderAll(); });
    inputB.addEventListener('input', () => { valB = (Number(inputB.value) || 0) >>> 0; renderAll(); });
    inputK.addEventListener('input', () => { shiftK = Number(inputK.value) || 0; renderAll(); });

    renderAll();
  }

  /* ========================================================================
     3. Step-by-Step Monochrome Canvas Graph Visualizer (BFS / DFS / Dijkstra)
     ======================================================================== */
  function mountGraphVisualizer(container) {
    const PRESETS = {
      dijkstra: {
        directed: false,
        start: 1,
        edges: '1 2 2\n1 4 1\n2 5 5\n2 3 4\n4 3 3\n3 5 1\n4 6 6\n5 6 2'
      },
      tree: {
        directed: false,
        start: 1,
        edges: '1 2 1\n1 3 1\n2 4 1\n2 5 1\n3 6 1\n3 7 1\n6 8 1'
      },
      cycle: {
        directed: true,
        start: 1,
        edges: '1 2 1\n2 3 2\n3 4 1\n4 2 3\n1 5 4\n5 4 1\n3 6 2'
      }
    };

    container.innerHTML = `
      <section class="card">
        <span class="section-kicker">GRAPH LAB // ВИЗУАЛИЗАТОР АЛГОРИТМОВ</span>
        <h2>Пошаговая визуализация BFS / DFS / Дейкстры</h2>

        <div class="graph-lab-grid">
          <div class="graph-controls">
            <div class="filter-group" style="margin-bottom: 0.65rem;">
              <button type="button" class="chip js-g-preset" data-p="dijkstra">Граф Дейкстры</button>
              <button type="button" class="chip js-g-preset" data-p="tree">Дерево</button>
              <button type="button" class="chip js-g-preset" data-p="cycle">Орграф</button>
            </div>

            <label class="tool-field">
              <span>Список рёбер (u v [w])</span>
              <textarea id="graphEdgesInput" class="tool-textarea" rows="8">${PRESETS.dijkstra.edges}</textarea>
            </label>

            <div class="tool-form-row" style="margin-top: 0.65rem;">
              <label class="tool-field">
                <span>Алгоритм</span>
                <select id="graphAlgoSelect" class="tool-input">
                  <option value="dijkstra" selected>Дейкстра</option>
                  <option value="bfs">BFS</option>
                  <option value="dfs">DFS</option>
                </select>
              </label>
              <label class="tool-field">
                <span>Старт</span>
                <input type="number" id="graphStartInput" class="tool-input" value="1" min="1">
              </label>
            </div>

            <label class="checkbox-label" style="margin: 0.65rem 0;">
              <input type="checkbox" id="graphDirectedCheck" class="custom-checkbox">
              <span>Ориентированный граф</span>
            </label>

            <div class="search-row" style="margin-top: 0.5rem;">
              <button type="button" id="graphBuildBtn" class="btn btn-primary btn-sm">Построить</button>
              <button type="button" id="graphPrevBtn" class="btn btn-sm">◀ Шаг</button>
              <button type="button" id="graphNextBtn" class="btn btn-sm">Шаг ▶</button>
              <button type="button" id="graphPlayBtn" class="btn btn-sm">Авто ▶▶</button>
            </div>
          </div>

          <div class="graph-stage-wrap">
            <canvas id="graphCanvas" width="660" height="380" class="graph-canvas"></canvas>
            <div id="graphStepLog" class="complexity-line" style="margin-top: 0.75rem; margin-bottom: 0;"></div>
          </div>
        </div>
      </section>
    `;

    const edgesInput = document.getElementById('graphEdgesInput');
    const algoSelect = document.getElementById('graphAlgoSelect');
    const startInput = document.getElementById('graphStartInput');
    const dirCheck = document.getElementById('graphDirectedCheck');
    const canvas = document.getElementById('graphCanvas');
    const ctx = canvas.getContext('2d');
    const stepLog = document.getElementById('graphStepLog');
    const playBtn = document.getElementById('graphPlayBtn');

    let nodes = [];
    let edges = [];
    let steps = [];
    let curStep = 0;
    let playTimer = null;

    function stopPlay() {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
      }
      playBtn.textContent = 'Авто ▶▶';
    }

    function parseGraph() {
      const lines = edgesInput.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const nodeSet = new Set();
      const edgeList = [];
      for (const line of lines) {
        const parts = line.split(/\s+/).map(Number);
        if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
          const u = parts[0], v = parts[1];
          const w = parts.length >= 3 && Number.isFinite(parts[2]) ? Math.max(0, parts[2]) : 1;
          nodeSet.add(u);
          nodeSet.add(v);
          edgeList.push({ u, v, w });
        }
      }
      const start = Number(startInput.value) || 1;
      nodeSet.add(start);
      const sorted = Array.from(nodeSet).sort((a, b) => a - b);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const rad = Math.min(cx, cy) - 52;
      nodes = sorted.map((id, i) => {
        const angle = (2 * Math.PI * i) / Math.max(1, sorted.length) - Math.PI / 2;
        return { id, x: cx + rad * Math.cos(angle), y: cy + rad * Math.sin(angle) };
      });
      edges = edgeList;
    }

    function buildSteps() {
      stopPlay();
      parseGraph();
      const directed = dirCheck.checked;
      const algo = algoSelect.value;
      const start = Number(startInput.value) || (nodes[0] ? nodes[0].id : 1);

      const adj = new Map();
      nodes.forEach((n) => adj.set(n.id, []));
      edges.forEach((e) => {
        adj.get(e.u).push({ to: e.v, w: e.w });
        if (!directed) adj.get(e.v).push({ to: e.u, w: e.w });
      });

      steps = [];
      const snap = (active, visited, distObj, activeEdge, msg) => {
        steps.push({
          active,
          visited: new Set(visited),
          dist: { ...distObj },
          activeEdge,
          msg
        });
      };

      if (algo === 'bfs') {
        const dist = {};
        const vis = new Set([start]);
        dist[start] = 0;
        const q = [start];
        snap(start, vis, dist, null, `Старт BFS из вершины ${start}. Очередь: [${q.join(', ')}]`);
        while (q.length) {
          const v = q.shift();
          snap(v, vis, dist, null, `Извлекли ${v} (dist=${dist[v]}). Очередь: [${q.join(', ')}]`);
          for (const { to } of adj.get(v) || []) {
            if (!vis.has(to)) {
              vis.add(to);
              dist[to] = dist[v] + 1;
              q.push(to);
              snap(v, vis, dist, [v, to], `Посетили ${to} из ${v} -> dist[${to}]=${dist[to]}`);
            }
          }
        }
        snap(null, vis, dist, null, `BFS завершён. Посещено вершин: ${vis.size}/${nodes.length}.`);
      } else if (algo === 'dfs') {
        const vis = new Set();
        const order = [];
        const tin = {};
        let t = 0;
        const dfs = (v, p) => {
          vis.add(v);
          tin[v] = ++t;
          order.push(v);
          snap(v, vis, tin, p != null ? [p, v] : null, `Вход в ${v} (tin=${tin[v]}). Порядок: [${order.join(' → ')}]`);
          for (const { to } of adj.get(v) || []) {
            if (!vis.has(to)) dfs(to, v);
          }
        };
        dfs(start, null);
        snap(null, vis, tin, null, `DFS завершён. Обход: [${order.join(' → ')}]`);
      } else {
        const dist = {};
        nodes.forEach((n) => { dist[n.id] = Infinity; });
        dist[start] = 0;
        const fixed = new Set();
        snap(start, fixed, dist, null, `Старт Дейкстры из вершины ${start}. dist[${start}] = 0.`);
        while (fixed.size < nodes.length) {
          let best = null;
          for (const n of nodes) {
            if (!fixed.has(n.id) && dist[n.id] < Infinity) {
              if (best === null || dist[n.id] < dist[best]) best = n.id;
            }
          }
          if (best === null) break;
          fixed.add(best);
          snap(best, fixed, dist, null, `Зафиксировали минимум: вершина ${best} (dist=${dist[best]}).`);
          for (const { to, w } of adj.get(best) || []) {
            if (dist[best] + w < dist[to]) {
              dist[to] = dist[best] + w;
              snap(best, fixed, dist, [best, to], `Релаксация (${best} → ${to}, w=${w}): dist[${to}] = ${dist[to]}`);
            }
          }
        }
        snap(null, fixed, dist, null, `Дейкстра завершена. Достижимо вершин: ${fixed.size}/${nodes.length}.`);
      }

      curStep = 0;
      draw();
    }

    function draw() {
      const s = steps[curStep] || { active: null, visited: new Set(), dist: {}, activeEdge: null, msg: '' };
      const directed = dirCheck.checked;
      const posMap = new Map(nodes.map((n) => [n.id, n]));

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw edges
      for (const e of edges) {
        const a = posMap.get(e.u);
        const b = posMap.get(e.v);
        if (!a || !b) continue;
        const isAct = s.activeEdge && (
          (s.activeEdge[0] === e.u && s.activeEdge[1] === e.v) ||
          (!directed && s.activeEdge[0] === e.v && s.activeEdge[1] === e.u)
        );
        ctx.strokeStyle = isAct ? '#FFFFFF' : '#3A3A3A';
        ctx.lineWidth = isAct ? 3 : 1.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        if (directed) {
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          const ax = b.x - 24 * Math.cos(ang);
          const ay = b.y - 24 * Math.sin(ang);
          ctx.fillStyle = isAct ? '#FFFFFF' : '#666666';
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax - 9 * Math.cos(ang - 0.35), ay - 9 * Math.sin(ang - 0.35));
          ctx.lineTo(ax - 9 * Math.cos(ang + 0.35), ay - 9 * Math.sin(ang + 0.35));
          ctx.closePath();
          ctx.fill();
        }

        if (algoSelect.value === 'dijkstra' || e.w !== 1) {
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          ctx.fillStyle = '#0A0A0A';
          ctx.fillRect(mx - 10, my - 9, 20, 16);
          ctx.fillStyle = isAct ? '#FFFFFF' : '#999999';
          ctx.font = '12px JetBrains Mono, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(e.w), mx, my);
        }
      }

      // Draw nodes
      for (const n of nodes) {
        const isActive = s.active === n.id;
        const isVis = s.visited.has(n.id);

        ctx.beginPath();
        ctx.arc(n.x, n.y, 20, 0, Math.PI * 2);
        if (isActive) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (isVis) {
          ctx.fillStyle = '#2B2B2B';
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.fillStyle = '#111111';
          ctx.fill();
          ctx.strokeStyle = '#555555';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.fillStyle = isActive ? '#000000' : '#FFFFFF';
        ctx.font = 'bold 13px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(n.id), n.x, n.y);

        const dVal = s.dist[n.id];
        if (dVal !== undefined) {
          const label = dVal === Infinity ? '∞' : String(dVal);
          ctx.fillStyle = '#B3B3B3';
          ctx.font = '11px JetBrains Mono, monospace';
          ctx.fillText(`${algoSelect.value === 'dfs' ? 't=' : 'd='}${label}`, n.x, n.y + 30);
        }
      }

      stepLog.textContent = `[Шаг ${curStep + 1}/${Math.max(1, steps.length)}] ${s.msg}`;
    }

    container.querySelectorAll('.js-g-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = PRESETS[btn.dataset.p];
        edgesInput.value = p.edges;
        dirCheck.checked = p.directed;
        startInput.value = p.start;
        buildSteps();
      });
    });

    document.getElementById('graphBuildBtn').addEventListener('click', buildSteps);
    document.getElementById('graphPrevBtn').addEventListener('click', () => {
      stopPlay();
      if (curStep > 0) { curStep--; draw(); }
    });
    document.getElementById('graphNextBtn').addEventListener('click', () => {
      stopPlay();
      if (curStep + 1 < steps.length) { curStep++; draw(); }
    });
    playBtn.addEventListener('click', () => {
      if (playTimer) {
        stopPlay();
        return;
      }
      if (curStep + 1 >= steps.length) curStep = 0;
      playBtn.textContent = 'Стоп ■';
      playTimer = setInterval(() => {
        if (curStep + 1 < steps.length) {
          curStep++;
          draw();
        } else {
          stopPlay();
        }
      }, 750);
    });

    buildSteps();
  }

  /* ========================================================================
     4. Interactive CP//QUIZ
     ======================================================================== */
  function mountQuizTool(container) {
    const questions = (window.CP_DATA.quiz || []).slice();
    let idx = 0;
    let score = 0;
    let streak = 0;
    let best = 0;
    try { best = Number(localStorage.getItem(QUIZ_BEST_KEY)) || 0; } catch (_) {}

    function shuffle(arr) {
      for (let i = arr.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }
    shuffle(questions);

    function renderQuestion() {
      if (idx >= questions.length) {
        if (score > best) {
          best = score;
          try { localStorage.setItem(QUIZ_BEST_KEY, String(best)); } catch (_) {}
        }
        container.innerHTML = `
          <section class="card">
            <span class="section-kicker">CP//QUIZ // ИТОГ</span>
            <h2>Тест завершён: ${score} / ${questions.length}</h2>
            <p class="mono">Ваш лучший рекорд: ${best} / ${questions.length} (${Math.round((score / questions.length) * 100)}%)</p>
            <button type="button" id="quizRestartBtn" class="btn btn-primary">Пройти заново (перемешать)</button>
          </section>
        `;
        document.getElementById('quizRestartBtn').addEventListener('click', () => {
          idx = 0; score = 0; streak = 0;
          shuffle(questions);
          renderQuestion();
        });
        return;
      }

      const item = questions[idx];
      container.innerHTML = `
        <section class="card">
          <div class="quiz-top mono">
            <span>ВОПРОС ${idx + 1} / ${questions.length}</span>
            <span>СЧЁТ: ${score} | СЕРИЯ: ${streak} | РЕКОРД: ${best}</span>
          </div>
          <h2 style="margin-top: 0.75rem;">${item.q}</h2>
          <div class="quiz-options" id="quizOptions">
            ${item.options.map((opt, i) => `
              <button type="button" class="quiz-opt-btn" data-idx="${i}">
                <span class="mono">[${String.fromCharCode(65 + i)}]</span> ${opt}
              </button>
            `).join('')}
          </div>
          <div id="quizFeedback" class="quiz-feedback" hidden></div>
        </section>
      `;

      let answered = false;
      const fb = document.getElementById('quizFeedback');
      container.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const chosen = Number(btn.dataset.idx);
          const ok = chosen === item.answer;
          if (ok) {
            score++;
            streak++;
            if (score > best) {
              best = score;
              try { localStorage.setItem(QUIZ_BEST_KEY, String(best)); } catch (_) {}
            }
          } else {
            streak = 0;
          }

          container.querySelectorAll('.quiz-opt-btn').forEach((b) => {
            const bi = Number(b.dataset.idx);
            b.disabled = true;
            if (bi === item.answer) b.classList.add('is-correct');
            else if (bi === chosen) b.classList.add('is-wrong');
          });

          fb.hidden = false;
          fb.innerHTML = `
            <p class="mono"><strong>${ok ? '[ AC // ВЕРНО ]' : '[ WA // НЕВЕРНО ]'}</strong></p>
            <p>${item.explain}</p>
            <button type="button" id="quizNextBtn" class="btn btn-primary btn-sm">
              ${idx + 1 < questions.length ? 'Следующий вопрос →' : 'Показать результат →'}
            </button>
          `;
          document.getElementById('quizNextBtn').addEventListener('click', () => {
            idx++;
            renderQuestion();
          });
        });
      });
    }

    renderQuestion();
  }

  /* ========================================================================
     5. Contest Timer View
     ======================================================================== */
  function mountTimerTool(container) {
    container.innerHTML = `
      <section class="card">
        <span class="section-kicker">CONTEST CLOCK // ТАЙМЕР КОНТЕСТА</span>
        <h2>Виртуальный таймер раунда</h2>
        <p>Таймер продолжает идти в шапке сайта, пока вы решаете задачи из архива или читаете конспекты.</p>

        <div class="timer-big mono" id="toolTimerDisplay">${formatDuration(timerState.remaining)}</div>

        <div class="search-row" style="margin: 1rem 0;">
          <button type="button" id="toolTimerToggle" class="btn btn-primary">${timerState.running ? '[ PAUSE ]' : '[ START ]'}</button>
          <button type="button" id="toolTimerReset" class="btn">[ RESET ]</button>
        </div>

        <div class="filter-group">
          <span class="filter-label">Режимы:</span>
          <button type="button" class="chip js-t-preset" data-sec="1500">25 мин (Pomodoro)</button>
          <button type="button" class="chip js-t-preset" data-sec="3600">1:00 (Мини-тур)</button>
          <button type="button" class="chip js-t-preset" data-sec="7200">2:00 (Codeforces)</button>
          <button type="button" class="chip js-t-preset" data-sec="10800">3:00 (ВсОШ Регион)</button>
          <button type="button" class="chip js-t-preset" data-sec="18000">5:00 (ICPC / IOI)</button>
        </div>
      </section>
    `;

    document.getElementById('toolTimerToggle').addEventListener('click', () => {
      if (timerState.running) pauseTimer();
      else startTimer();
    });
    document.getElementById('toolTimerReset').addEventListener('click', () => {
      setTimerPreset(timerState.initial);
    });
    container.querySelectorAll('.js-t-preset').forEach((btn) => {
      btn.addEventListener('click', () => setTimerPreset(Number(btn.dataset.sec)));
    });
    syncTimerDisplays();
  }

  /* ========================================================================
     Main Tools View Entrypoint
     ======================================================================== */
  let activeToolTab = 'complexity';

  window.CP_TOOLS = {
    syncTimerDisplays,
    render(appEl, initialTab) {
      if (initialTab) activeToolTab = initialTab;
      appEl.innerHTML = `
        <div class="section-head">
          <div>
            <span class="section-kicker">WORKBENCH // ИНТЕРАКТИВНЫЕ ИНСТРУМЕНТЫ</span>
            <h1>Инструменты и тренажёры олимпиадника</h1>
          </div>
        </div>

        <div class="tools-tabs" role="tablist">
          <button type="button" class="chip ${activeToolTab === 'complexity' ? 'active' : ''}" data-tab="complexity">01 / Асимптотика и Память</button>
          <button type="button" class="chip ${activeToolTab === 'bitwise' ? 'active' : ''}" data-tab="bitwise">02 / Битовая лаборатория</button>
          <button type="button" class="chip ${activeToolTab === 'graph' ? 'active' : ''}" data-tab="graph">03 / Визуализатор графов</button>
          <button type="button" class="chip ${activeToolTab === 'quiz' ? 'active' : ''}" data-tab="quiz">04 / CP//QUIZ (${(window.CP_DATA.quiz || []).length})</button>
          <button type="button" class="chip ${activeToolTab === 'timer' ? 'active' : ''}" data-tab="timer">05 / Таймер контеста</button>
        </div>

        <div id="toolStage"></div>
      `;

      const stage = document.getElementById('toolStage');

      function openTab(tab) {
        activeToolTab = tab;
        appEl.querySelectorAll('.tools-tabs .chip').forEach((c) => {
          c.classList.toggle('active', c.dataset.tab === tab);
        });
        if (tab === 'complexity') mountComplexityTool(stage);
        else if (tab === 'bitwise') mountBitwiseTool(stage);
        else if (tab === 'graph') mountGraphVisualizer(stage);
        else if (tab === 'quiz') mountQuizTool(stage);
        else if (tab === 'timer') mountTimerTool(stage);
      }

      appEl.querySelectorAll('.tools-tabs .chip').forEach((btn) => {
        btn.addEventListener('click', () => openTab(btn.dataset.tab));
      });

      openTab(activeToolTab);
    }
  };
})();
