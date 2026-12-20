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
     6. Interactive Test Case Generator (for stress-testing & debugging)
     ======================================================================== */
  function mountTestGenTool(container) {
    container.innerHTML = `
      <section class="card">
        <span class="section-kicker">TESTGEN // ГЕНЕРАТОР ТЕСТОВ ДЛЯ СТРЕСС-ТЕСТИРОВАНИЯ</span>
        <h2>Генератор входных данных</h2>
        <p>Мгновенно создаёт массивы, перестановки, деревья (случайные, бамбук, звезда), связные графы, строки и запросы.</p>

        <div class="tool-form-row">
          <label class="tool-field">
            <span>Тип теста</span>
            <select id="tgType" class="tool-input">
              <option value="array">Массив (N чисел в [L, R])</option>
              <option value="perm">Перестановка 1..N</option>
              <option value="tree_rand">Случайное дерево (N вершин)</option>
              <option value="tree_line">Дерево-бамбук (крайний тест)</option>
              <option value="tree_star">Дерево-звезда (крайний тест)</option>
              <option value="graph">Связный граф (N вершин, M рёбер)</option>
              <option value="string">Случайная строка</option>
              <option value="queries">Массив + Q запросов [l, r]</option>
            </select>
          </label>
          <label class="tool-field">
            <span>N (размер)</span>
            <input type="number" id="tgN" class="tool-input" value="10" min="1" max="5000">
          </label>
          <label class="tool-field">
            <span>M / Q (рёбра или запросы)</span>
            <input type="number" id="tgM" class="tool-input" value="15" min="1" max="10000">
          </label>
          <label class="tool-field">
            <span>Мин (L)</span>
            <input type="number" id="tgMin" class="tool-input" value="1">
          </label>
          <label class="tool-field">
            <span>Макс (R)</span>
            <input type="number" id="tgMax" class="tool-input" value="100">
          </label>
          <label class="tool-field">
            <span>Seed</span>
            <input type="number" id="tgSeed" class="tool-input" value="42">
          </label>
        </div>

        <div class="search-row" style="margin: 0.9rem 0;">
          <label class="checkbox-label">
            <input type="checkbox" id="tgWeighted" class="custom-checkbox">
            <span>Веса на рёбрах</span>
          </label>
          <button type="button" id="tgGenBtn" class="btn btn-primary btn-sm">[ GENERATE ]</button>
          <button type="button" id="tgRandSeedBtn" class="btn btn-sm">[ NEW SEED ]</button>
          <button type="button" id="tgCopyBtn" class="btn btn-sm">[ COPY ]</button>
          <button type="button" id="tgDlBtn" class="btn btn-sm">[ .TXT ]</button>
        </div>

        <textarea id="tgOutput" class="tool-textarea" rows="12" readonly></textarea>
      </section>
    `;

    const typeEl = document.getElementById('tgType');
    const nEl = document.getElementById('tgN');
    const mEl = document.getElementById('tgM');
    const minEl = document.getElementById('tgMin');
    const maxEl = document.getElementById('tgMax');
    const seedEl = document.getElementById('tgSeed');
    const wEl = document.getElementById('tgWeighted');
    const outEl = document.getElementById('tgOutput');
    const copyBtn = document.getElementById('tgCopyBtn');

    function mulberry32(a) {
      return function () {
        let t = (a += 0x6D2B79F5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function generate() {
      const type = typeEl.value;
      const n = Math.max(1, Math.min(5000, Number(nEl.value) || 10));
      const m = Math.max(1, Math.min(10000, Number(mEl.value) || 10));
      let lo = Number(minEl.value);
      let hi = Number(maxEl.value);
      if (!Number.isFinite(lo)) lo = 1;
      if (!Number.isFinite(hi)) hi = 100;
      if (lo > hi) [lo, hi] = [hi, lo];
      const seed = Number(seedEl.value) || 1;
      const rng = mulberry32(seed >>> 0);
      const rint = (a, b) => a + Math.floor(rng() * (b - a + 1));
      const weighted = wEl.checked;
      const lines = [];

      if (type === 'array') {
        lines.push(String(n));
        lines.push(Array.from({ length: n }, () => rint(lo, hi)).join(' '));
      } else if (type === 'perm') {
        const p = Array.from({ length: n }, (_, i) => i + 1);
        for (let i = n - 1; i > 0; --i) {
          const j = rint(0, i);
          [p[i], p[j]] = [p[j], p[i]];
        }
        lines.push(String(n));
        lines.push(p.join(' '));
      } else if (type.startsWith('tree_')) {
        lines.push(String(n));
        for (let v = 2; v <= n; ++v) {
          let p = 1;
          if (type === 'tree_rand') p = rint(1, v - 1);
          else if (type === 'tree_line') p = v - 1;
          else p = 1;
          lines.push(weighted ? `${p} ${v} ${rint(lo, hi)}` : `${p} ${v}`);
        }
      } else if (type === 'graph') {
        const maxEdges = Math.floor((n * (n - 1)) / 2);
        const targetM = Math.max(n - 1, Math.min(m, maxEdges));
        const used = new Set();
        const edges = [];
        for (let v = 2; v <= n; ++v) {
          const u = rint(1, v - 1);
          used.add(`${u}:${v}`);
          edges.push([u, v]);
        }
        let guard = 0;
        while (edges.length < targetM && guard < targetM * 10) {
          guard++;
          let u = rint(1, n), v = rint(1, n);
          if (u === v) continue;
          if (u > v) [u, v] = [v, u];
          const key = `${u}:${v}`;
          if (!used.has(key)) {
            used.add(key);
            edges.push([u, v]);
          }
        }
        lines.push(`${n} ${edges.length}`);
        edges.forEach(([u, v]) => lines.push(weighted ? `${u} ${v} ${rint(lo, hi)}` : `${u} ${v}`));
      } else if (type === 'string') {
        const alpha = 'abcdefghijklmnopqrstuvwxyz';
        const k = Math.max(2, Math.min(26, hi));
        lines.push(String(n));
        lines.push(Array.from({ length: n }, () => alpha[rint(0, k - 1)]).join(''));
      } else if (type === 'queries') {
        lines.push(`${n} ${m}`);
        lines.push(Array.from({ length: n }, () => rint(lo, hi)).join(' '));
        for (let i = 0; i < m; ++i) {
          let l = rint(1, n), r = rint(1, n);
          if (l > r) [l, r] = [r, l];
          lines.push(`${l} ${r}`);
        }
      }

      outEl.value = lines.join('\n');
    }

    document.getElementById('tgGenBtn').addEventListener('click', generate);
    document.getElementById('tgRandSeedBtn').addEventListener('click', () => {
      seedEl.value = Math.floor(Math.random() * 100000);
      generate();
    });
    copyBtn.addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(outEl.value).catch(() => {});
      copyBtn.textContent = '[ COPIED ]';
      setTimeout(() => { copyBtn.textContent = '[ COPY ]'; }, 1200);
    });
    document.getElementById('tgDlBtn').addEventListener('click', () => {
      const blob = new Blob([outEl.value], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `test_${typeEl.value}_${seedEl.value}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });

    typeEl.addEventListener('change', generate);
    generate();
  }

  /* ========================================================================
     7. Interactive Segment Tree Canvas Visualizer
     ======================================================================== */
  function mountSegTreeVisualizer(container) {
    container.innerHTML = `
      <section class="card">
        <span class="section-kicker">SEGTREE LAB // ВИЗУАЛИЗАЦИЯ ДЕРЕВА ОТРЕЗКОВ</span>
        <h2>Интерактивное дерево отрезков (SUM / MIN / MAX / GCD)</h2>
        <p>Смотрите, какие узлы дерева покрывают запрос целиком (белая заливка = $O(1)$), а через какие идёт спуск (белая рамка).</p>

        <div class="tool-form-row">
          <label class="tool-field" style="flex:2;">
            <span>Массив (до 16 чисел через пробел)</span>
            <input type="text" id="stArrInput" class="tool-input" value="3 1 4 1 5 9 2 6">
          </label>
          <label class="tool-field">
            <span>Операция</span>
            <select id="stOpSelect" class="tool-input">
              <option value="sum" selected>SUM (Сумма)</option>
              <option value="min">MIN (Минимум)</option>
              <option value="max">MAX (Максимум)</option>
              <option value="gcd">GCD (НОД)</option>
            </select>
          </label>
          <label class="tool-field">
            <span>Запрос L (0-ind)</span>
            <input type="number" id="stLInput" class="tool-input" value="1" min="0">
          </label>
          <label class="tool-field">
            <span>Запрос R (0-ind)</span>
            <input type="number" id="stRInput" class="tool-input" value="6" min="0">
          </label>
        </div>

        <div class="search-row" style="margin: 0.85rem 0;">
          <button type="button" id="stQueryBtn" class="btn btn-primary btn-sm">[ ЗАПРОС [L, R] ]</button>
          <label class="mono" style="font-size:0.78rem; color:var(--muted);">Обновить a[</label>
          <input type="number" id="stUpdIdx" class="tool-input" style="width:68px;" value="3" min="0">
          <label class="mono" style="font-size:0.78rem; color:var(--muted);">] =</label>
          <input type="number" id="stUpdVal" class="tool-input" style="width:82px;" value="10">
          <button type="button" id="stUpdBtn" class="btn btn-sm">[ UPDATE ]</button>
        </div>

        <canvas id="stCanvas" width="960" height="390" class="graph-canvas"></canvas>
        <div id="stSummary" class="complexity-line" style="margin-top: 0.75rem; margin-bottom: 0;"></div>
      </section>
    `;

    const arrInput = document.getElementById('stArrInput');
    const opSelect = document.getElementById('stOpSelect');
    const lInput = document.getElementById('stLInput');
    const rInput = document.getElementById('stRInput');
    const updIdxInput = document.getElementById('stUpdIdx');
    const updValInput = document.getElementById('stUpdVal');
    const canvas = document.getElementById('stCanvas');
    const ctx = canvas.getContext('2d');
    const summaryEl = document.getElementById('stSummary');

    const gcdInt = (a, b) => {
      a = Math.abs(a); b = Math.abs(b);
      while (b) { const t = a % b; a = b; b = t; }
      return a;
    };

    function combine(op, a, b) {
      if (op === 'sum') return a + b;
      if (op === 'min') return Math.min(a, b);
      if (op === 'max') return Math.max(a, b);
      return gcdInt(a, b);
    }

    function neutral(op) {
      if (op === 'sum' || op === 'gcd') return 0;
      if (op === 'min') return Infinity;
      return -Infinity;
    }

    function parseArray() {
      const nums = arrInput.value.trim().split(/[\s,]+/).map(Number).filter(Number.isFinite).slice(0, 16);
      return nums.length ? nums : [1, 2, 3, 4];
    }

    function runAndDraw(highlightUpdateIdx = null) {
      const a = parseArray();
      const n = a.length;
      const op = opSelect.value;
      const ql = Math.max(0, Math.min(n - 1, Number(lInput.value) || 0));
      const qr = Math.max(ql, Math.min(n - 1, Number(rInput.value) || 0));

      const nodes = new Map();
      let maxDepth = 0;

      function build(v, l, r, depth) {
        maxDepth = Math.max(maxDepth, depth);
        if (l === r) {
          nodes.set(v, { v, l, r, val: a[l], depth, state: 'idle' });
          return a[l];
        }
        const m = Math.floor((l + r) / 2);
        const lv = build(2 * v, l, m, depth + 1);
        const rv = build(2 * v + 1, m + 1, r, depth + 1);
        const val = combine(op, lv, rv);
        nodes.set(v, { v, l, r, val, depth, state: 'idle' });
        return val;
      }
      build(1, 0, n - 1, 0);

      let ans = neutral(op);
      let visitedCount = 0;
      let takenCount = 0;

      if (highlightUpdateIdx !== null) {
        function markPath(v, l, r) {
          const nd = nodes.get(v);
          nd.state = (l === r) ? 'taken' : 'visit';
          visitedCount++;
          if (l === r) return;
          const m = Math.floor((l + r) / 2);
          if (highlightUpdateIdx <= m) markPath(2 * v, l, m);
          else markPath(2 * v + 1, m + 1, r);
        }
        markPath(1, 0, n - 1);
      } else {
        function query(v, l, r) {
          const nd = nodes.get(v);
          visitedCount++;
          if (qr < l || r < ql) return neutral(op);
          if (ql <= l && r <= qr) {
            nd.state = 'taken';
            takenCount++;
            return nd.val;
          }
          nd.state = 'visit';
          const m = Math.floor((l + r) / 2);
          return combine(op, query(2 * v, l, m), query(2 * v + 1, m + 1, r));
        }
        ans = query(1, 0, n - 1);
      }

      // Compute layout positions recursively
      const pos = new Map();
      const rowH = Math.min(82, (canvas.height - 60) / Math.max(1, maxDepth + 1));
      function layout(v, xMin, xMax) {
        const nd = nodes.get(v);
        if (!nd) return;
        const x = (xMin + xMax) / 2;
        const y = 36 + nd.depth * rowH;
        pos.set(v, { x, y });
        if (nd.l < nd.r) {
          const midX = (xMin + xMax) / 2;
          layout(2 * v, xMin, midX);
          layout(2 * v + 1, midX, xMax);
        }
      }
      layout(1, 20, canvas.width - 20);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw edges
      for (const nd of nodes.values()) {
        if (nd.l < nd.r) {
          const p = pos.get(nd.v);
          [2 * nd.v, 2 * nd.v + 1].forEach((ch) => {
            const cp = pos.get(ch);
            if (!cp) return;
            const cnd = nodes.get(ch);
            ctx.strokeStyle = cnd.state !== 'idle' ? '#FFFFFF' : '#333333';
            ctx.lineWidth = cnd.state !== 'idle' ? 2 : 1.2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(cp.x, cp.y);
            ctx.stroke();
          });
        }
      }

      // Draw node boxes
      const boxW = n > 10 ? 50 : 64;
      const boxH = 36;
      for (const nd of nodes.values()) {
        const p = pos.get(nd.v);
        ctx.fillStyle = nd.state === 'taken' ? '#FFFFFF' : (nd.state === 'visit' ? '#242424' : '#111111');
        ctx.strokeStyle = nd.state !== 'idle' ? '#FFFFFF' : '#444444';
        ctx.lineWidth = nd.state !== 'idle' ? 2 : 1;
        ctx.fillRect(p.x - boxW / 2, p.y - boxH / 2, boxW, boxH);
        ctx.strokeRect(p.x - boxW / 2, p.y - boxH / 2, boxW, boxH);

        ctx.fillStyle = nd.state === 'taken' ? '#000000' : '#FFFFFF';
        ctx.font = 'bold 13px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(nd.val), p.x, p.y - 5);

        ctx.fillStyle = nd.state === 'taken' ? '#333333' : '#888888';
        ctx.font = '10px JetBrains Mono, monospace';
        ctx.fillText(`[${nd.l},${nd.r}]`, p.x, p.y + 10);
      }

      if (highlightUpdateIdx !== null) {
        summaryEl.textContent = `UPDATE a[${highlightUpdateIdx}] = ${a[highlightUpdateIdx]} | Обновлено узлов по пути к корню: ${visitedCount} (O(log N))`;
      } else {
        summaryEl.textContent = `${op.toUpperCase()}([${ql}, ${qr}]) = ${ans} | Посещено узлов: ${visitedCount}, взято целиком (белые): ${takenCount}`;
      }
    }

    document.getElementById('stQueryBtn').addEventListener('click', () => runAndDraw(null));
    opSelect.addEventListener('change', () => runAndDraw(null));
    document.getElementById('stUpdBtn').addEventListener('click', () => {
      const a = parseArray();
      const idx = Math.max(0, Math.min(a.length - 1, Number(updIdxInput.value) || 0));
      const val = Number(updValInput.value) || 0;
      a[idx] = val;
      arrInput.value = a.join(' ');
      runAndDraw(idx);
    });

    runAndDraw(null);
  }

  /* ========================================================================
     8. Virtual Contest / Mashup Builder
     ======================================================================== */
  function mountMashupTool(container) {
    const MASHUP_KEY = 'cpt.mashup.v1';

    function loadMashup() {
      try { return JSON.parse(localStorage.getItem(MASHUP_KEY) || 'null'); } catch (_) { return null; }
    }
    function saveMashup(m) {
      try { localStorage.setItem(MASHUP_KEY, JSON.stringify(m)); } catch (_) {}
    }

    function pickRandom(pool, count, used) {
      const copy = pool.filter((p) => !used.has(p.id));
      for (let i = copy.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      const chosen = copy.slice(0, count);
      chosen.forEach((p) => used.add(p.id));
      return chosen;
    }

    function buildMashup(preset) {
      const problems = window.CP_DATA.problems || [];
      let solvedSet = new Set();
      try { solvedSet = new Set(JSON.parse(localStorage.getItem('cpt.solved.v1') || '[]')); } catch (_) {}

      const easy = problems.filter((p) => p.difficulty === 'Easy');
      const med = problems.filter((p) => p.difficulty === 'Medium');
      const hard = problems.filter((p) => p.difficulty === 'Hard');

      // Prefer unsolved first
      const sortUnsolved = (arr) => arr.slice().sort((a, b) => Number(solvedSet.has(a.id)) - Number(solvedSet.has(b.id)));
      const used = new Set();
      let selected = [];
      let duration = 7200;
      let title = 'Codeforces Div.3 Mashup';

      if (preset === 'div3') {
        title = 'Codeforces Div.3 Mashup (2:00)';
        duration = 7200;
        selected = [...pickRandom(sortUnsolved(easy), 2, used), ...pickRandom(sortUnsolved(med), 2, used)];
      } else if (preset === 'vsosh') {
        title = 'Тренировка ВсОШ Регион (3:00)';
        duration = 10800;
        selected = [...pickRandom(sortUnsolved(easy), 1, used), ...pickRandom(sortUnsolved(med), 2, used), ...pickRandom(sortUnsolved(hard), 1, used)];
      } else if (preset === 'icpc') {
        title = 'Командный тур ICPC (5:00)';
        duration = 18000;
        selected = [...pickRandom(sortUnsolved(easy), 1, used), ...pickRandom(sortUnsolved(med), 2, used), ...pickRandom(sortUnsolved(hard), 2, used)];
      } else {
        title = 'Hardcore IOI Тур (5:00)';
        duration = 18000;
        selected = pickRandom(sortUnsolved(hard), 3, used);
      }

      const mashup = {
        title,
        startedAt: Date.now(),
        durationSec: duration,
        items: selected.map((p, i) => ({
          letter: String.fromCharCode(65 + i),
          id: p.id,
          acAt: null
        }))
      };
      saveMashup(mashup);
      setTimerPreset(duration);
      startTimer();
      render();
    }

    function render() {
      const m = loadMashup();
      const probMap = new Map((window.CP_DATA.problems || []).map((p) => [p.id, p]));

      container.innerHTML = `
        <section class="card">
          <span class="section-kicker">MASHUP // ГЕНЕРАТОР ВИРТУАЛЬНОГО КОНТЕСТА</span>
          <h2>Собери тренировочный тур</h2>
          <p>Случайный сбалансированный набор задач из архива + автоматический запуск таймера в шапке и локальный скорборд.</p>

          <div class="search-row" style="margin-bottom: 1.25rem;">
            <button type="button" class="btn btn-primary btn-sm js-mashup-build" data-preset="div3">Div.3 (4 задачи · 2:00)</button>
            <button type="button" class="btn btn-sm js-mashup-build" data-preset="vsosh">ВсОШ (4 задачи · 3:00)</button>
            <button type="button" class="btn btn-sm js-mashup-build" data-preset="icpc">ICPC (5 задач · 5:00)</button>
            <button type="button" class="btn btn-sm js-mashup-build" data-preset="ioi">IOI Hardcore (3 Hard · 5:00)</button>
          </div>

          ${!m ? `
            <div class="empty-state">
              <p>Активного виртуального тура пока нет. Выберите формат выше, чтобы начать.</p>
            </div>
          ` : (() => {
            const acCount = m.items.filter((x) => x.acAt !== null).length;
            const penaltyMin = m.items.reduce((acc, x) => acc + (x.acAt !== null ? Math.floor((x.acAt - m.startedAt) / 60000) : 0), 0);
            return `
              <div class="complexity-line">
                ТУР: ${m.title} | СДАНО: ${acCount} / ${m.items.length} | ШТРАФ ICPC: ${penaltyMin} мин
              </div>
              <div class="problems-list">
                ${m.items.map((it, idx) => {
                  const p = probMap.get(it.id);
                  if (!p) return '';
                  const ac = it.acAt !== null;
                  const mins = ac ? Math.max(0, Math.floor((it.acAt - m.startedAt) / 60000)) : null;
                  return `
                    <div class="problem-row ${ac ? 'is-solved' : ''}">
                      <span class="badge ${ac ? 'badge-hard' : 'badge-easy'}">${it.letter}</span>
                      <div class="problem-row-main">
                        <a href="#/problem/${encodeURIComponent(p.id)}" class="problem-link">${p.title}</a>
                        <div class="problem-origin">${p.olympiad} · ${p.topic} · ${p.difficulty}</div>
                      </div>
                      <div class="problem-row-meta">
                        ${ac ? `<span class="meta-pill">AC (+${mins}м)</span>` : ''}
                        <button type="button" class="btn btn-sm js-mashup-ac" data-idx="${idx}">
                          ${ac ? '[ СНЯТЬ AC ]' : '[ СДАЛ AC ]'}
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `;
          })()}
        </section>
      `;

      container.querySelectorAll('.js-mashup-build').forEach((btn) => {
        btn.addEventListener('click', () => buildMashup(btn.dataset.preset));
      });
      container.querySelectorAll('.js-mashup-ac').forEach((btn) => {
        btn.addEventListener('click', () => {
          const cur = loadMashup();
          if (!cur) return;
          const item = cur.items[Number(btn.dataset.idx)];
          item.acAt = item.acAt ? null : Date.now();
          saveMashup(cur);
          render();
        });
      });
    }

    render();
  }

  /* ========================================================================
     9. Online 5-Language IDE Playground (Wandbox CORS Compiler)
     ======================================================================== */
  function mountOnlineIdeTool(container) {
    const J = window.CP_JUDGE;
    let curLang = 'cpp';

    const SAMPLES = {
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n;\n    if (!(cin >> n)) return 0;\n    vector<int> a(n);\n    for (int& x : a) cin >> x;\n    sort(a.begin(), a.end());\n    for (int x : a) cout << x << ' ';\n    cout << "\\n";\n    return 0;\n}\n`,
      python: `import sys\n\ndata = list(map(int, sys.stdin.read().split()))\nif data:\n    n, a = data[0], sorted(data[1:])\n    print(*a)\n`,
      rust: `use std::io::{self, Read};\n\nfn main() {\n    let mut s = String::new();\n    io::stdin().read_to_string(&mut s).unwrap();\n    let mut nums: Vec<i64> = s.split_whitespace().skip(1).map(|x| x.parse().unwrap()).collect();\n    nums.sort_unstable();\n    let out: Vec<String> = nums.iter().map(|x| x.to_string()).collect();\n    println!("{}", out.join(" "));\n}\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        Arrays.sort(a);\n        StringBuilder sb = new StringBuilder();\n        for (int x : a) sb.append(x).append(' ');\n        System.out.println(sb.toString().trim());\n    }\n}\n`,
      go: `package main\n\nimport (\n    "fmt"\n    "slices"\n)\n\nfunc main() {\n    var n int\n    if _, err := fmt.Scan(&n); err != nil { return }\n    a := make([]int, n)\n    for i := 0; i < n; i++ { fmt.Scan(&a[i]) }\n    slices.Sort(a)\n    for i, x := range a {\n        if i > 0 { fmt.Print(" ") }\n        fmt.Print(x)\n    }\n    fmt.Println()\n}\n`
    };

    container.innerHTML = `
      <section class="card">
        <span class="section-kicker">ONLINE IDE // КОМПИЛЯТОР В БРАУЗЕРЕ (5 ЯП)</span>
        <h2>Онлайн-песочница C++20 · Python 3 · Rust · Java 21 · Go</h2>
        <div class="search-row" style="margin-bottom:0.75rem;">
          <select id="ideLangSelect" class="tool-input" style="width:auto;">
            ${Object.entries(J.DEFAULT_COMPILERS).map(([id, c]) => `<option value="${id}">${c.label}</option>`).join('')}
          </select>
          <button type="button" id="ideRunBtn" class="btn btn-primary">[ ▶ ЗАПУСТИТЬ (Ctrl+Enter) ]</button>
          <button type="button" id="ideSampleBtn" class="btn btn-sm">[ ПРИМЕР КОДА ]</button>
        </div>

        <textarea id="ideCodeArea" class="judge-editor" rows="15" spellcheck="false"></textarea>

        <div class="tools-split" style="margin-top:0.85rem;">
          <label class="tool-field">
            <span>Входные данные (stdin)</span>
            <textarea id="ideStdin" class="tool-textarea" rows="5">6\n42 7 19 1 100 3</textarea>
          </label>
          <div class="tool-field">
            <span>Вывод программы (stdout / stderr)</span>
            <pre id="ideOutput" class="judge-log" style="min-height:112px; margin:0;">Нажмите [ ▶ ЗАПУСТИТЬ ]...</pre>
          </div>
        </div>
      </section>
    `;

    const langSel = document.getElementById('ideLangSelect');
    const codeArea = document.getElementById('ideCodeArea');
    const stdinEl = document.getElementById('ideStdin');
    const outEl = document.getElementById('ideOutput');
    const runBtn = document.getElementById('ideRunBtn');

    codeArea.value = SAMPLES.cpp;

    async function execIde() {
      runBtn.disabled = true;
      outEl.textContent = `[ Компиляция и выполнение (${J.DEFAULT_COMPILERS[curLang].label})... ]`;
      try {
        const res = await J.runCode(curLang, codeArea.value, stdinEl.value);
        if (res.compileError) {
          outEl.textContent = `[CE // ОШИБКА КОМПИЛЯЦИИ]\n${res.compileError}`;
        } else {
          let txt = `[EXIT ${res.status}${res.signal ? ' · ' + res.signal : ''} · ${res.compilerUsed}]\n`;
          txt += res.stdout || '(пустой stdout)';
          if (res.stderr) txt += `\n--- STDERR ---\n${res.stderr}`;
          outEl.textContent = txt;
        }
      } catch (e) {
        outEl.textContent = `[ОШИБКА СЕТИ] ${e.message}`;
      } finally {
        runBtn.disabled = false;
      }
    }

    langSel.addEventListener('change', () => {
      curLang = langSel.value;
      codeArea.value = SAMPLES[curLang] || J.STARTERS[curLang];
    });
    document.getElementById('ideSampleBtn').addEventListener('click', () => {
      codeArea.value = SAMPLES[curLang] || J.STARTERS[curLang];
    });
    runBtn.addEventListener('click', execIde);
    J.enableTabIndent(codeArea, execIde);
  }

  /* ========================================================================
     10. Sorting & Binary Search Step-by-Step Canvas Visualizer
     ======================================================================== */
  function mountSortingVisualizer(container) {
    container.innerHTML = `
      <section class="card">
        <span class="section-kicker">SORT & BINSEARCH LAB // ВИЗУАЛИЗАЦИЯ СОРТИРОВОК И БИНПОИСКА</span>
        <h2>Пошаговый визуализатор QuickSort · MergeSort · HeapSort · lower_bound</h2>

        <div class="tool-form-row" style="margin-bottom:0.85rem;">
          <label class="tool-field">
            <span>Алгоритм</span>
            <select id="svAlgo" class="tool-input">
              <option value="quick">QuickSort — O(N log N)</option>
              <option value="merge">MergeSort — O(N log N)</option>
              <option value="heap">HeapSort — O(N log N)</option>
              <option value="binsearch">Binary Search (lower_bound) — O(log N)</option>
            </select>
          </label>
          <label class="tool-field">
            <span>Размер массива N</span>
            <input type="number" id="svSize" class="tool-input" value="28" min="8" max="64">
          </label>
          <label class="tool-field">
            <span>Цель X (для бинпоиска)</span>
            <input type="number" id="svTarget" class="tool-input" value="55" min="1" max="100">
          </label>
        </div>

        <div class="search-row" style="margin-bottom:0.85rem;">
          <button type="button" id="svResetBtn" class="btn btn-primary btn-sm">[ СГЕНЕРИРОВАТЬ ]</button>
          <button type="button" id="svPrevBtn" class="btn btn-sm">◀ Шаг</button>
          <button type="button" id="svNextBtn" class="btn btn-sm">Шаг ▶</button>
          <button type="button" id="svPlayBtn" class="btn btn-sm">Авто ▶▶</button>
        </div>

        <canvas id="svCanvas" width="960" height="320" class="graph-canvas"></canvas>
        <div id="svInfo" class="complexity-line" style="margin-top:0.75rem; margin-bottom:0;"></div>
      </section>
    `;

    const algoEl = document.getElementById('svAlgo');
    const sizeEl = document.getElementById('svSize');
    const targetEl = document.getElementById('svTarget');
    const canvas = document.getElementById('svCanvas');
    const ctx = canvas.getContext('2d');
    const infoEl = document.getElementById('svInfo');
    const playBtn = document.getElementById('svPlayBtn');

    let frames = [];
    let fIdx = 0;
    let timer = null;

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      playBtn.textContent = 'Авто ▶▶';
    }

    function buildFrames() {
      stop();
      const n = Math.max(8, Math.min(64, Number(sizeEl.value) || 28));
      const algo = algoEl.value;
      const arr = Array.from({ length: n }, () => 8 + Math.floor(Math.random() * 92));
      frames = [];
      let cmps = 0, swps = 0;

      const pushFrame = (a, hi = [], range = null, msg = '') => {
        frames.push({ a: a.slice(), hi: new Set(hi), range, cmps, swps, msg });
      };

      if (algo === 'binsearch') {
        arr.sort((x, y) => x - y);
        const target = Number(targetEl.value) || 50;
        let l = -1, r = n;
        pushFrame(arr, [], [0, n - 1], `Старт lower_bound(${target}): инвариант a[l] < ${target} <= a[r], (l=${l}, r=${r})`);
        while (r - l > 1) {
          const m = Math.floor((l + r) / 2);
          cmps++;
          pushFrame(arr, [m], [l + 1, r - 1], `Сравнение m=${m}: a[${m}]=${arr[m]} ${arr[m] >= target ? '>=' : '<'} ${target}`);
          if (arr[m] >= target) r = m;
          else l = m;
        }
        pushFrame(arr, r < n ? [r] : [], null, r < n ? `Найдено: индекс r=${r}, a[${r}]=${arr[r]} (первый >= ${target})` : `Все элементы < ${target} (ответ n=${n})`);
      } else if (algo === 'quick') {
        pushFrame(arr, [], null, 'Старт QuickSort');
        const qs = (l, r) => {
          if (l >= r) return;
          const piv = arr[Math.floor((l + r) / 2)];
          let i = l, j = r;
          while (i <= j) {
            while (arr[i] < piv) { cmps++; i++; }
            while (arr[j] > piv) { cmps++; j--; }
            if (i <= j) {
              cmps++;
              if (i !== j) { [arr[i], arr[j]] = [arr[j], arr[i]]; swps++; pushFrame(arr, [i, j], [l, r], `Swap(${i}, ${j}) вокруг опорного pivot=${piv}`); }
              i++; j--;
            }
          }
          if (l < j) qs(l, j);
          if (i < r) qs(i, r);
        };
        qs(0, n - 1);
        pushFrame(arr, [], null, 'QuickSort завершён!');
      } else if (algo === 'merge') {
        pushFrame(arr, [], null, 'Старт MergeSort');
        const ms = (l, r) => {
          if (r - l <= 1) return;
          const m = Math.floor((l + r) / 2);
          ms(l, m); ms(m, r);
          const tmp = [];
          let i = l, j = m;
          while (i < m && j < r) {
            cmps++;
            if (arr[i] <= arr[j]) tmp.push(arr[i++]);
            else tmp.push(arr[j++]);
          }
          while (i < m) tmp.push(arr[i++]);
          while (j < r) tmp.push(arr[j++]);
          for (let k = 0; k < tmp.length; ++k) {
            arr[l + k] = tmp[k];
            swps++;
          }
          pushFrame(arr, [l, r - 1], [l, r - 1], `Слияние подотрезка [${l}, ${r - 1}]`);
        };
        ms(0, n);
        pushFrame(arr, [], null, 'MergeSort завершён!');
      } else {
        pushFrame(arr, [], null, 'Старт HeapSort');
        const sift = (sz, i) => {
          while (true) {
            let best = i, l = 2 * i + 1, r = 2 * i + 2;
            if (l < sz) { cmps++; if (arr[l] > arr[best]) best = l; }
            if (r < sz) { cmps++; if (arr[r] > arr[best]) best = r; }
            if (best === i) break;
            [arr[i], arr[best]] = [arr[best], arr[i]];
            swps++;
            pushFrame(arr, [i, best], [0, sz - 1], `Просеивание вниз в куче размера ${sz}`);
            i = best;
          }
        };
        for (let i = Math.floor(n / 2) - 1; i >= 0; --i) sift(n, i);
        for (let end = n - 1; end > 0; --end) {
          [arr[0], arr[end]] = [arr[end], arr[0]];
          swps++;
          pushFrame(arr, [0, end], [0, end - 1], `Максимум ${arr[end]} перемещён в конец [${end}]`);
          sift(end, 0);
        }
        pushFrame(arr, [], null, 'HeapSort завершён!');
      }

      fIdx = 0;
      draw();
    }

    function draw() {
      const fr = frames[fIdx];
      if (!fr) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const n = fr.a.length;
      const pad = 28;
      const bw = (canvas.width - pad * 2) / n;

      for (let i = 0; i < n; ++i) {
        const val = fr.a[i];
        const bh = Math.max(8, (val / 100) * (canvas.height - 64));
        const x = pad + i * bw;
        const y = canvas.height - 28 - bh;
        const isHi = fr.hi.has(i);
        const inRange = fr.range && i >= fr.range[0] && i <= fr.range[1];

        ctx.fillStyle = isHi ? '#FFFFFF' : (inRange ? '#5A5A5A' : '#262626');
        ctx.fillRect(x + 1, y, Math.max(2, bw - 3), bh);

        if (n <= 32) {
          ctx.fillStyle = isHi ? '#FFFFFF' : '#888888';
          ctx.font = '10px JetBrains Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(val), x + bw / 2, y - 6);
        }
      }

      infoEl.textContent = `[Кадр ${fIdx + 1}/${frames.length}] Сравнений: ${fr.cmps} | Записей/обменов: ${fr.swps} | ${fr.msg}`;
    }

    document.getElementById('svResetBtn').addEventListener('click', buildFrames);
    algoEl.addEventListener('change', buildFrames);
    document.getElementById('svPrevBtn').addEventListener('click', () => { stop(); if (fIdx > 0) { fIdx--; draw(); } });
    document.getElementById('svNextBtn').addEventListener('click', () => { stop(); if (fIdx + 1 < frames.length) { fIdx++; draw(); } });
    playBtn.addEventListener('click', () => {
      if (timer) { stop(); return; }
      if (fIdx + 1 >= frames.length) fIdx = 0;
      playBtn.textContent = 'Стоп ■';
      timer = setInterval(() => {
        if (fIdx + 1 < frames.length) { fIdx++; draw(); }
        else stop();
      }, 85);
    });

    buildFrames();
  }

  /* ========================================================================
     11. SRS Algo-Flashcards (100 Glossary Terms)
     ======================================================================== */
  function mountFlashcardsTool(container) {
    const CARDS_KEY = 'cpt.cards.v1';
    const terms = window.CP_DATA.terms || [];
    let knownSet = new Set();
    try { knownSet = new Set(JSON.parse(localStorage.getItem(CARDS_KEY) || '[]')); } catch (_) {}
    const saveKnown = () => { try { localStorage.setItem(CARDS_KEY, JSON.stringify(Array.from(knownSet))); } catch (_) {} };

    let onlyUnknown = true;
    let curIdx = 0;
    let flipped = false;

    function pool() {
      return onlyUnknown ? terms.filter((t) => !knownSet.has(t.id)) : terms;
    }

    function render() {
      const list = pool();
      if (curIdx >= list.length) curIdx = 0;
      const item = list[curIdx];

      container.innerHTML = `
        <section class="card">
          <div class="breadcrumb-bar" style="margin-bottom:0.5rem;">
            <div>
              <span class="section-kicker">SRS FLASHCARDS // ИНТЕРВАЛЬНЫЕ КАРТОЧКИ</span>
              <h2 style="margin:0;">Тренажёр терминов и концепций (изучено: ${knownSet.size} / ${terms.length})</h2>
            </div>
            <label class="checkbox-label">
              <input type="checkbox" id="fcOnlyUnknown" class="custom-checkbox" ${onlyUnknown ? 'checked' : ''}>
              <span>Только неизученные</span>
            </label>
          </div>

          ${!item ? `
            <div class="empty-state">
              <h3>Все ${terms.length} карточек отмечены изученными!</h3>
              <button type="button" id="fcResetAll" class="btn">Сбросить прогресс карточек</button>
            </div>
          ` : `
            <div id="fcStage" class="flashcard-stage" tabindex="0">
              <span class="tag" style="margin-bottom:0.75rem;">${item.category} · Карточка ${curIdx + 1} / ${list.length}</span>
              ${!flipped ? `
                <h2 style="font-size:1.6rem; margin-bottom:0.5rem;">${item.term}</h2>
                <p class="mono" style="color:var(--muted); margin:0;">[ Кликните, чтобы перевернуть ]</p>
              ` : `
                <h3 style="margin-bottom:0.4rem;">${item.term}</h3>
                <p class="mono" style="color:var(--heading);">${item.short}</p>
                <p style="max-width:62ch; margin:0;">${item.details}</p>
              `}
            </div>
            <div class="search-row" style="justify-content:center;">
              <button type="button" id="fcPrevBtn" class="btn btn-sm">← Назад</button>
              <button type="button" id="fcFlipBtn" class="btn">[ ПЕРЕВЕРНУТЬ ]</button>
              <button type="button" id="fcRepeatBtn" class="btn">[ ПОВТОРИТЬ ПОЗЖЕ ]</button>
              <button type="button" id="fcKnowBtn" class="btn btn-primary">[ ЗНАЮ ✓ ]</button>
            </div>
          `}
        </section>
      `;

      document.getElementById('fcOnlyUnknown').addEventListener('change', (e) => {
        onlyUnknown = e.target.checked;
        curIdx = 0;
        flipped = false;
        render();
      });

      const resetAll = document.getElementById('fcResetAll');
      if (resetAll) {
        resetAll.addEventListener('click', () => { knownSet.clear(); saveKnown(); render(); });
        return;
      }

      const stage = document.getElementById('fcStage');
      if (window.renderMathInElement) {
        window.renderMathInElement(stage, {
          delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
          throwOnError: false
        });
      }

      const doFlip = () => { flipped = !flipped; render(); };
      stage.addEventListener('click', doFlip);
      document.getElementById('fcFlipBtn').addEventListener('click', doFlip);
      document.getElementById('fcPrevBtn').addEventListener('click', () => {
        curIdx = (curIdx - 1 + list.length) % list.length;
        flipped = false;
        render();
      });
      document.getElementById('fcRepeatBtn').addEventListener('click', () => {
        knownSet.delete(item.id);
        saveKnown();
        curIdx = (curIdx + 1) % list.length;
        flipped = false;
        render();
      });
      document.getElementById('fcKnowBtn').addEventListener('click', () => {
        knownSet.add(item.id);
        saveKnown();
        flipped = false;
        render();
      });
    }

    render();
  }

  /* ========================================================================
     Main Tools View Entrypoint (11 Labs)
     ======================================================================== */
  let activeToolTab = 'ide';

  window.CP_TOOLS = {
    syncTimerDisplays,
    render(appEl, initialTab) {
      if (initialTab) activeToolTab = initialTab;
      appEl.innerHTML = `
        <div class="section-head">
          <div>
            <span class="section-kicker">WORKBENCH // 11 ИНТЕРАКТИВНЫХ ИНСТРУМЕНТОВ</span>
            <h1>Инструменты и тренажёры олимпиадника</h1>
          </div>
        </div>

        <div class="tools-tabs" role="tablist">
          <button type="button" class="chip ${activeToolTab === 'ide' ? 'active' : ''}" data-tab="ide">01 / Онлайн-IDE (5 ЯП)</button>
          <button type="button" class="chip ${activeToolTab === 'complexity' ? 'active' : ''}" data-tab="complexity">02 / Асимптотика и Память</button>
          <button type="button" class="chip ${activeToolTab === 'bitwise' ? 'active' : ''}" data-tab="bitwise">03 / Битовая лаборатория</button>
          <button type="button" class="chip ${activeToolTab === 'graph' ? 'active' : ''}" data-tab="graph">04 / Визуализатор графов</button>
          <button type="button" class="chip ${activeToolTab === 'segtree' ? 'active' : ''}" data-tab="segtree">05 / Дерево отрезков</button>
          <button type="button" class="chip ${activeToolTab === 'sorting' ? 'active' : ''}" data-tab="sorting">06 / Сортировки & Бинпоиск</button>
          <button type="button" class="chip ${activeToolTab === 'testgen' ? 'active' : ''}" data-tab="testgen">07 / Генератор тестов</button>
          <button type="button" class="chip ${activeToolTab === 'mashup' ? 'active' : ''}" data-tab="mashup">08 / Виртуальный контест</button>
          <button type="button" class="chip ${activeToolTab === 'flashcards' ? 'active' : ''}" data-tab="flashcards">09 / Флеш-карточки (100)</button>
          <button type="button" class="chip ${activeToolTab === 'quiz' ? 'active' : ''}" data-tab="quiz">10 / CP//QUIZ (${(window.CP_DATA.quiz || []).length})</button>
          <button type="button" class="chip ${activeToolTab === 'timer' ? 'active' : ''}" data-tab="timer">11 / Таймер контеста</button>
        </div>

        <div id="toolStage"></div>
      `;

      const stage = document.getElementById('toolStage');

      function openTab(tab) {
        activeToolTab = tab;
        appEl.querySelectorAll('.tools-tabs .chip').forEach((c) => {
          c.classList.toggle('active', c.dataset.tab === tab);
        });
        if (tab === 'ide') mountOnlineIdeTool(stage);
        else if (tab === 'complexity') mountComplexityTool(stage);
        else if (tab === 'bitwise') mountBitwiseTool(stage);
        else if (tab === 'graph') mountGraphVisualizer(stage);
        else if (tab === 'segtree') mountSegTreeVisualizer(stage);
        else if (tab === 'sorting') mountSortingVisualizer(stage);
        else if (tab === 'testgen') mountTestGenTool(stage);
        else if (tab === 'mashup') mountMashupTool(stage);
        else if (tab === 'flashcards') mountFlashcardsTool(stage);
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
