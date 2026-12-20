(function () {
  'use strict';
  const R = String.raw;

  /* ==========================================================================
     1. 6 дополнительных наглядных задач (Итого 45 задач в базе)
     ========================================================================== */
  const EXTRA_VISUAL_PROBLEMS = [
    {
      id: 'cses-labyrinth-bfs',
      title: 'Лабиринт: кратчайший путь на сетке (BFS)',
      origin: 'CSES / Классика обходов в ширину',
      olympiad: 'Codeforces',
      topic: 'Графы',
      difficulty: 'Easy',
      timeLimit: '1.0 с',
      memoryLimit: '256 МБ',
      tags: ['bfs', 'graphs', 'grid', 'shortest-path'],
      statement: R`<p>Дана карта лабиринта размера $N \times M$, состоящая из символов <code>.</code> (проход), <code>#</code> (стена), <code>A</code> (старт) и <code>B</code> (финиш). За один шаг можно перейти в соседнюю по стороне клетку.</p><p>Определите, можно ли добраться из <code>A</code> в <code>B</code>, и если да — выведите минимальную длину пути.</p>`,
      input: R`<p>В первой строке даны $N$ и $M$ ($1 \le N, M \le 1000$). Далее следуют $N$ строк по $M$ символов.</p>`,
      output: R`<p>Выведите <code>YES</code> и длину кратчайшего пути во второй строке, либо <code>NO</code>, если пути нет.</p>`,
      examples: [
        {
          input: `5 6\n######\n#A..##\n#.#..#\n#...B#\n######`,
          output: `YES\n5`
        }
      ],
      hint: R`<p>Невзвешенная сетка — классический случай для поиска в ширину (BFS). Клетка попадает в очередь ровно один раз при первом посещении.</p>`,
      complexity: R`O(N \cdot M)`,
      solution: R`<p>Запускаем BFS из клетки <code>A</code>, храня массив расстояний <code>dist[r][c] = -1</code>. Первое достижение <code>B</code> гарантированно даёт кратчайшее расстояние благодаря послойному обходу очереди.</p>`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    if (!(cin >> n >> m)) return 0;
    vector<string> g(n);
    pair<int,int> st{-1,-1}, en{-1,-1};
    for (int i = 0; i < n; ++i) {
        cin >> g[i];
        for (int j = 0; j < m; ++j) {
            if (g[i][j] == 'A') st = {i, j};
            if (g[i][j] == 'B') en = {i, j};
        }
    }
    vector<vector<int>> dist(n, vector<int>(m, -1));
    queue<pair<int,int>> q;
    q.push(st);
    dist[st.first][st.second] = 0;
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    while (!q.empty()) {
        auto [r, c] = q.front(); q.pop();
        for (int k = 0; k < 4; ++k) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 0 && nr < n && nc >= 0 && nc < m && g[nr][nc] != '#' && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                q.push({nr, nc});
            }
        }
    }
    if (dist[en.first][en.second] == -1) cout << "NO\n";
    else cout << "YES\n" << dist[en.first][en.second] << '\n';
    return 0;
}`
    },
    {
      id: 'cses-grid-paths-dp',
      title: 'Пути в таблице с препятствиями (2D ДП)',
      origin: 'ВсОШ / Классическая динамика на сетке',
      olympiad: 'ВсОШ',
      topic: 'ДП',
      difficulty: 'Easy',
      timeLimit: '1.0 с',
      memoryLimit: '256 МБ',
      tags: ['dp', 'grid', 'combinatorics'],
      statement: R`<p>Дана таблица $N \times N$, в некоторых клетках которой стоят ловушки <code>*</code>, а свободные клетки обозначены <code>.</code>. Разрешается двигаться только вправо и вниз. Посчитайте число путей из $(1, 1)$ в $(N, N)$ по модулю $10^9 + 7$.</p>`,
      input: R`<p>Первая строка содержит $N$ ($1 \le N \le 1000$). Далее идут $N$ строк длины $N$.</p>`,
      output: R`<p>Одно число — количество маршрутов по модулю $10^9 + 7$.</p>`,
      examples: [
        {
          input: `4\n....\n.*..\n...*\n*...`,
          output: `3`
        }
      ],
      hint: R`<p>В клетку $(i, j)$ можно прийти только сверху $(i-1, j)$ или слева $(i, j-1)$. Если в самой $(i, j)$ ловушка — способов 0.</p>`,
      complexity: R`O(N^2)`,
      solution: R`<p>Поддерживаем <code>dp[i][j] = (dp[i-1][j] + dp[i][j-1]) % MOD</code> для свободных клеток с базой <code>dp[0][0] = (g[0][0] == '.')</code>.</p>`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const int MOD = 1'000'000'007;
    int n;
    if (!(cin >> n)) return 0;
    vector<string> g(n);
    for (auto& s : g) cin >> s;
    vector<vector<int>> dp(n, vector<int>(n, 0));
    if (g[0][0] == '.') dp[0][0] = 1;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < n; ++j) {
            if (g[i][j] == '*') { dp[i][j] = 0; continue; }
            if (i > 0) dp[i][j] = (dp[i][j] + dp[i - 1][j]) % MOD;
            if (j > 0) dp[i][j] = (dp[i][j] + dp[i][j - 1]) % MOD;
        }
    }
    cout << dp[n - 1][n - 1] << '\n';
    return 0;
}`
    },
    {
      id: 'cses-range-min-segtree',
      title: 'Динамический минимум на отрезке (RMQ)',
      origin: 'ICPC / Базовые структуры данных',
      olympiad: 'ICPC',
      topic: 'Структуры данных',
      difficulty: 'Medium',
      timeLimit: '1.0 с',
      memoryLimit: '256 МБ',
      tags: ['segment-tree', 'rmq', 'data-structures'],
      statement: R`<p>Дан массив из $N$ целых чисел и $Q$ запросов двух типов: <code>1 k u</code> — присвоить $a_k = u$; <code>2 l r</code> — найти минимум на отрезке $[l, r]$ (1-индексация).</p>`,
      input: R`<p>В первой строке $N, Q$ ($1 \le N, Q \le 2 \cdot 10^5$). Во второй — $N$ чисел массива. Далее $Q$ строк запросов.</p>`,
      output: R`<p>Для каждого запроса типа 2 выведите минимум на отрезке.</p>`,
      examples: [
        {
          input: `8 4\n3 2 4 5 1 1 5 3\n2 1 4\n2 5 6\n1 3 1\n2 1 4`,
          output: `2\n1\n1`
        }
      ],
      hint: R`<p>Постройте итеративное дерево отрезков на операцию <code>min</code> с нейтральным элементом $+\infty$.</p>`,
      complexity: R`O((N + Q) \log N)`,
      solution: R`<p>Итеративное дерево отрезков размера $2N$ обновляет лист и поднимается к корню за $O(\log N)$, а минимум на полуинтервале считает сведением границ.</p>`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    if (!(cin >> n >> q)) return 0;
    const long long INF = 4e18;
    vector<long long> t(2 * n, INF);
    for (int i = 0; i < n; ++i) cin >> t[n + i];
    for (int i = n - 1; i >= 1; --i) t[i] = min(t[2 * i], t[2 * i + 1]);
    auto upd = [&](int p, long long v) {
        for (t[p += n] = v; p > 1; p >>= 1) t[p >> 1] = min(t[p], t[p ^ 1]);
    };
    auto qry = [&](int l, int r) {
        long long res = INF;
        for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
            if (l & 1) res = min(res, t[l++]);
            if (r & 1) res = min(res, t[--r]);
        }
        return res;
    };
    while (q--) {
        int tp; cin >> tp;
        if (tp == 1) { int k; long long u; cin >> k >> u; upd(k - 1, u); }
        else { int l, r; cin >> l >> r; cout << qry(l - 1, r) << '\n'; }
    }
    return 0;
}`
    },
    {
      id: 'cses-convex-hull',
      title: 'Выпуклая оболочка множества точек (Алгоритм Эндрю)',
      origin: 'ICPC / Вычислительная геометрия',
      olympiad: 'ICPC',
      topic: 'Геометрия',
      difficulty: 'Medium',
      timeLimit: '1.0 с',
      memoryLimit: '256 МБ',
      tags: ['geometry', 'convex-hull', 'sorting'],
      statement: R`<p>На плоскости даны $N$ различных точек с целочисленными координатами. Найдите количество вершин минимальной выпуклой оболочки, содержащей все точки (включая точки, лежащие строго в углах оболочки; коллинеарные на сторонах пропускаются).</p>`,
      input: R`<p>Первая строка — $N$ ($3 \le N \le 2 \cdot 10^5$). Далее $N$ строк по два целых числа $x_i, y_i$ ($|x_i|, |y_i| \le 10^9$).</p>`,
      output: R`<p>Одно число — количество вершин строго выпуклой оболочки.</p>`,
      examples: [
        {
          input: `6\n0 0\n4 0\n4 4\n0 4\n2 2\n1 3`,
          output: `4`
        }
      ],
      hint: R`<p>Отсортируйте точки по $(x, y)$ и постройте отдельно нижнюю и верхнюю цепи, удаляя со стека правые/коллинеарные повороты ($\text{cross} \le 0$).</p>`,
      complexity: R`O(N \log N)`,
      solution: R`<p>Монотонная цепь Эндрю использует только целочисленное векторное произведение в <code>long long</code>, не требуя углов и вещественной арифметики.</p>`,
      code: R`#include <bits/stdc++.h>
using namespace std;

struct Pt {
    long long x, y;
    bool operator<(const Pt& o) const { return x != o.x ? x < o.x : y < o.y; }
};

long long cross(const Pt& a, const Pt& b, const Pt& c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    vector<Pt> p(n);
    for (auto& pt : p) cin >> pt.x >> pt.y;
    sort(p.begin(), p.end());
    vector<Pt> h;
    for (int phase = 0; phase < 2; ++phase) {
        int start = static_cast<int>(h.size());
        for (const auto& pt : p) {
            while (static_cast<int>(h.size()) >= start + 2 &&
                   cross(h[h.size() - 2], h.back(), pt) <= 0) h.pop_back();
            h.push_back(pt);
        }
        h.pop_back();
        reverse(p.begin(), p.end());
    }
    cout << h.size() << '\n';
    return 0;
}`
    },
    {
      id: 'cf-aggressive-cows',
      title: 'Размещение роутеров на прямой (Бинпоиск по ответу)',
      origin: 'ВсОШ / Классический бинпоиск по ответу',
      olympiad: 'ВсОШ',
      topic: 'Бинпоиск и жадность',
      difficulty: 'Easy',
      timeLimit: '1.0 с',
      memoryLimit: '256 МБ',
      tags: ['binary-search', 'greedy', 'sorting'],
      statement: R`<p>На прямой расположены $N$ стоек в координатах $x_1, \dots, x_N$. Нужно установить $K$ роутеров в некоторые стойки так, чтобы <strong>минимальное расстояние</strong> между любыми двумя роутерами было как можно больше. Найдите это максимальное минимальное расстояние.</p>`,
      input: R`<p>Первая строка — $N$ и $K$ ($2 \le K \le N \le 2 \cdot 10^5$). Вторая — $N$ координат ($0 \le x_i \le 10^9$).</p>`,
      output: R`<p>Одно целое число — максимально возможное минимальное расстояние.</p>`,
      examples: [
        {
          input: `5 3\n1 2 8 4 9`,
          output: `3`
        }
      ],
      hint: R`<p>Зафиксируйте расстояние $D$: проверить, можно ли поставить $K$ роутеров на расстоянии $\ge D$, можно жадно слева направо за $O(N)$.</p>`,
      complexity: R`O(N \log(\max X))`,
      solution: R`<p>Предикат <code>can(D)</code> монотонен: если можно с шагом $D$, то можно и с любым меньшим. Сортируем координаты и запускаем бинарный поиск по $D \in [0, x_{n-1} - x_0]$.</p>`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    if (!(cin >> n >> k)) return 0;
    vector<long long> x(n);
    for (auto& v : x) cin >> v;
    sort(x.begin(), x.end());
    auto can = [&](long long d) {
        int cnt = 1;
        long long last = x[0];
        for (int i = 1; i < n; ++i) {
            if (x[i] - last >= d) {
                ++cnt;
                last = x[i];
            }
        }
        return cnt >= k;
    };
    long long lo = 0, hi = x.back() - x.front() + 1;
    while (hi - lo > 1) {
        long long mid = lo + (hi - lo) / 2;
        if (can(mid)) lo = mid;
        else hi = mid;
    }
    cout << lo << '\n';
    return 0;
}`
    },
    {
      id: 'cses-string-matching-kmp',
      title: 'Поиск всех вхождений образца в текст (КМП)',
      origin: 'IOI / Строковые алгоритмы',
      olympiad: 'IOI',
      topic: 'Строки',
      difficulty: 'Easy',
      timeLimit: '1.0 с',
      memoryLimit: '256 МБ',
      tags: ['strings', 'kmp', 'prefix-function'],
      statement: R`<p>Дана строка-текст $T$ и строка-образец $P$. Посчитайте, сколько раз $P$ входит в $T$ как подстрока (в том числе с перекрытиями).</p>`,
      input: R`<p>Первая строка — текст $T$, вторая — образец $P$ ($1 \le |T|, |P| \le 10^6$, строчные латинские буквы).</p>`,
      output: R`<p>Одно число — количество вхождений $P$ в $T$.</p>`,
      examples: [
        {
          input: `saippuakauppias\npp`,
          output: `2`
        }
      ],
      hint: R`<p>Постройте префикс-функцию для склеенной строки <code>P + '#' + T</code> и посчитайте позиции, где $\pi[i] = |P|$.</p>`,
      complexity: R`O(|T| + |P|)`,
      solution: R`<p>Разделитель <code>#</code> не встречается в строках, поэтому значение префикс-функции не превысит $|P|$ и будет равно $|P|$ ровно в концах вхождений.</p>`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string t, p;
    if (!(cin >> t >> p)) return 0;
    string s = p + '#' + t;
    int n = static_cast<int>(s.size()), m = static_cast<int>(p.size());
    vector<int> pi(n, 0);
    int ans = 0;
    for (int i = 1; i < n; ++i) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) ++j;
        pi[i] = j;
        if (pi[i] == m) ++ans;
    }
    cout << ans << '\n';
    return 0;
}`
    }
  ];

  if (window.CP_DATA && Array.isArray(window.CP_DATA.problems)) {
    const existing = new Set(window.CP_DATA.problems.map((p) => p.id));
    EXTRA_VISUAL_PROBLEMS.forEach((p) => {
      if (!existing.has(p.id)) window.CP_DATA.problems.push(p);
    });
  }

  /* ==========================================================================
     2. Универсальный интерактивный визуализатор для КАЖДОЙ задачи сайта
     ========================================================================== */
  function parseNumbers(str) {
    return (String(str || '').match(/-?\d+/g) || []).map(Number);
  }

  function buildScenario(problem) {
    const exIn = (problem.examples && problem.examples[0] && problem.examples[0].input) || '';
    const exOut = (problem.examples && problem.examples[0] && problem.examples[0].output) || '';
    const lines = exIn.trim().split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const nums = parseNumbers(exIn);
    const topic = problem.topic || '';

    // 1) Сетка-лабиринт (BFS / Grid DP)
    if (problem.id === 'cses-labyrinth-bfs' || problem.id === 'cses-grid-paths-dp') {
      const grid = lines.slice(1).filter((l) => /^[.#AB*]+$/.test(l));
      if (grid.length >= 2) {
        const R0 = grid.length, C0 = grid[0].length;
        const steps = [];
        if (problem.id === 'cses-labyrinth-bfs') {
          let sr = 0, sc = 0, er = R0 - 1, ec = C0 - 1;
          for (let r = 0; r < R0; r++) for (let c = 0; c < C0; c++) {
            if (grid[r][c] === 'A') { sr = r; sc = c; }
            if (grid[r][c] === 'B') { er = r; ec = c; }
          }
          const dist = Array.from({ length: R0 }, () => Array(C0).fill(-1));
          const par = Array.from({ length: R0 }, () => Array(C0).fill(null));
          const q = [[sr, sc]];
          dist[sr][sc] = 0;
          steps.push({ dist: dist.map((row) => [...row]), cur: [sr, sc], path: [], caption: `Старт BFS из A(${sr + 1},${sc + 1}), dist = 0` });
          const dr = [-1, 1, 0, 0], dc = [0, 0, -1, 1];
          while (q.length) {
            const [r, c] = q.shift();
            for (let k = 0; k < 4; k++) {
              const nr = r + dr[k], nc = c + dc[k];
              if (nr >= 0 && nr < R0 && nc >= 0 && nc < C0 && grid[nr][nc] !== '#' && dist[nr][nc] === -1) {
                dist[nr][nc] = dist[r][c] + 1;
                par[nr][nc] = [r, c];
                q.push([nr, nc]);
                steps.push({ dist: dist.map((row) => [...row]), cur: [nr, nc], path: [], caption: `Очередь → клетка (${nr + 1},${nc + 1}), dist = ${dist[nr][nc]}` });
              }
            }
          }
          const path = [];
          let cur = dist[er][ec] !== -1 ? [er, ec] : null;
          while (cur) { path.push(cur); cur = par[cur[0]][cur[1]]; }
          steps.push({ dist: dist.map((row) => [...row]), cur: [er, ec], path, caption: `Кратчайший путь найден! Длина = ${dist[er][ec]}` });
          return { kind: 'grid', badge: 'VIZ // BFS НА СЕТКЕ', grid, steps };
        } else {
          const dp = Array.from({ length: R0 }, () => Array(C0).fill(0));
          for (let r = 0; r < R0; r++) {
            for (let c = 0; c < C0; c++) {
              if (grid[r][c] === '*') dp[r][c] = 0;
              else if (r === 0 && c === 0) dp[r][c] = 1;
              else dp[r][c] = (r > 0 ? dp[r - 1][c] : 0) + (c > 0 ? dp[r][c - 1] : 0);
              steps.push({
                dist: dp.map((row) => [...row]),
                cur: [r, c],
                path: r === R0 - 1 && c === C0 - 1 ? [[R0 - 1, C0 - 1]] : [],
                caption: grid[r][c] === '*'
                  ? `Клетка (${r + 1},${c + 1}) — ловушка (*), dp = 0`
                  : `dp[${r + 1}][${c + 1}] = ${dp[r][c]} маршрутов`
              });
            }
          }
          return { kind: 'grid', badge: 'VIZ // 2D ТАБЛИЦА ДП', grid, steps };
        }
      }
    }

    // 2) ГРАФЫ — парсим рёбра из примера #1 или строим наглядный граф
    if (topic === 'Графы') {
      let n = 6;
      const edges = [];
      let weighted = false;
      const firstNums = parseNumbers(lines[0] || '');
      if (firstNums.length >= 1 && firstNums[0] >= 2 && firstNums[0] <= 12) {
        n = firstNums[0];
        for (let i = 1; i < lines.length; i++) {
          const row = parseNumbers(lines[i]);
          if (row.length >= 2 && row[0] >= 1 && row[0] <= n && row[1] >= 1 && row[1] <= n && row[0] !== row[1]) {
            edges.push({ u: row[0] - 1, v: row[1] - 1, w: row.length >= 3 ? row[2] : 1 });
            if (row.length >= 3) weighted = true;
            if (edges.length >= 14) break;
          }
        }
      }
      if (edges.length < 2) {
        n = 6;
        weighted = true;
        edges.push(
          { u: 0, v: 1, w: 2 }, { u: 0, v: 2, w: 5 }, { u: 1, v: 2, w: 1 },
          { u: 1, v: 3, w: 4 }, { u: 2, v: 4, w: 3 }, { u: 3, v: 5, w: 2 }, { u: 4, v: 5, w: 2 }
        );
      }
      // Расстановка вершин по эллипсу
      const nodes = Array.from({ length: n }, (_, i) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
        return { id: i, label: String(i + 1), rx: 0.5 + 0.36 * Math.cos(ang), ry: 0.5 + 0.34 * Math.sin(ang) };
      });
      // Пошаговый обход (Дейкстра / BFS) от вершины 0
      const dist = Array(n).fill(Infinity);
      const parEdge = Array(n).fill(-1);
      const used = Array(n).fill(false);
      dist[0] = 0;
      const steps = [{
        visited: [0], activeNode: 0, activeEdge: -1, treeEdges: [],
        dist: [...dist],
        caption: `Инициализация: стартовая вершина 1 (dist = 0), остальные ∞`
      }];
      for (let it = 0; it < n; it++) {
        let v = -1;
        for (let i = 0; i < n; i++) if (!used[i] && (v === -1 || dist[i] < dist[v])) v = i;
        if (v === -1 || dist[v] === Infinity) break;
        used[v] = true;
        edges.forEach((e, ei) => {
          const check = (from, to) => {
            if (from === v && dist[v] + Math.max(1, e.w) < dist[to]) {
              dist[to] = dist[v] + Math.max(1, e.w);
              parEdge[to] = ei;
              steps.push({
                visited: nodes.map((x) => x.id).filter((id) => used[id] || dist[id] < Infinity),
                activeNode: to,
                activeEdge: ei,
                treeEdges: parEdge.filter((x) => x !== -1),
                dist: [...dist],
                caption: `Релаксация ребра ${from + 1} → ${to + 1} (вес ${e.w}): dist[${to + 1}] = ${dist[to]}`
              });
            }
          };
          check(e.u, e.v);
          check(e.v, e.u);
        });
      }
      steps.push({
        visited: nodes.map((x) => x.id).filter((id) => dist[id] < Infinity),
        activeNode: n - 1,
        activeEdge: -1,
        treeEdges: parEdge.filter((x) => x !== -1),
        dist: [...dist],
        done: true,
        caption: `Обход завершён! Дерево кратчайших путей построено (перетаскивайте вершины мышью).`
      });
      return { kind: 'graph', badge: 'VIZ // ИНТЕРАКТИВНЫЙ ГРАФ', nodes, edges, weighted, steps };
    }

    // 3) ГЕОМЕТРИЯ — точки и оболочка / многоугольник на координатной сетке
    if (topic === 'Геометрия') {
      const pts = [];
      for (let i = 1; i < lines.length; i++) {
        const r = parseNumbers(lines[i]);
        if (r.length >= 2) pts.push({ x: r[0], y: r[1] });
        if (pts.length >= 12) break;
      }
      if (pts.length < 3) {
        pts.push({ x: 0, y: 0 }, { x: 5, y: 1 }, { x: 6, y: 5 }, { x: 2, y: 6 }, { x: 0, y: 4 }, { x: 3, y: 3 });
      }
      // Строим выпуклую оболочку пошагово
      const sorted = [...pts].sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));
      const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      const steps = [{ hull: [sorted[0]], cur: sorted[0], closed: false, caption: `Сортируем ${pts.length} точек по (x, y). Старт из самой левой.` }];
      const h = [];
      for (let ph = 0; ph < 2; ph++) {
        const st = h.length;
        for (const p of sorted) {
          while (h.length >= st + 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop();
          h.push(p);
          steps.push({ hull: [...h], cur: p, closed: false, caption: `${ph === 0 ? 'Нижняя' : 'Верхняя'} цепь: проверяем поворот в точке (${p.x}, ${p.y})` });
        }
        h.pop();
        sorted.reverse();
      }
      steps.push({ hull: [...h], cur: null, closed: true, caption: `Оболочка замкнута! Вершин на границе: ${h.length}` });
      return { kind: 'geometry', badge: 'VIZ // 2D ГЕОМЕТРИЯ', pts, steps };
    }

    // 4) СТРУКТУРЫ ДАННЫХ — дерево отрезков по массиву из примера
    if (topic === 'Структуры данных') {
      let arr = lines.length >= 2 ? parseNumbers(lines[1]).slice(0, 8) : nums.slice(1, 9);
      if (arr.length < 4) arr = [3, 2, 4, 5, 1, 1, 5, 3];
      while (arr.length < 4) arr.push(1);
      const m = arr.length <= 4 ? 4 : 8;
      arr = arr.slice(0, m);
      while (arr.length < m) arr.push(0);
      const tree = Array(2 * m).fill(0);
      for (let i = 0; i < m; i++) tree[m + i] = arr[i];
      const steps = [{
        tree: [...tree], builtFrom: m, active: [],
        caption: `Листья дерева отрезков инициализированы массивом [${arr.join(', ')}]`
      }];
      for (let i = m - 1; i >= 1; i--) {
        tree[i] = tree[2 * i] + tree[2 * i + 1];
        steps.push({
          tree: [...tree], builtFrom: i, active: [i, 2 * i, 2 * i + 1],
          caption: `Узел v=${i}: пересчёт из детей (${tree[2 * i]} + ${tree[2 * i + 1]} = ${tree[i]})`
        });
      }
      // Показываем запрос на отрезке [1 .. m-2]
      let l = 1 + m, r = m - 1 + m;
      const picked = [];
      let sum = 0;
      while (l < r) {
        if (l & 1) { picked.push(l); sum += tree[l++]; }
        if (r & 1) { --r; picked.push(r); sum += tree[r]; }
        l >>= 1; r >>= 1;
      }
      steps.push({
        tree: [...tree], builtFrom: 1, active: picked, done: true,
        caption: `Запрос на подотрезке [2..${m - 1}] разбит на ${picked.length} узлов за O(log N) → сумма = ${sum}`
      });
      return { kind: 'segtree', badge: 'VIZ // ДЕРЕВО ОТРЕЗКОВ', m, steps };
    }

    // 5) БИНПОИСК И ЖАДНОСТЬ — сужение отрезка [L .. MID .. R]
    if (topic === 'Бинпоиск и жадность') {
      let arr = (lines.length >= 2 ? parseNumbers(lines[1]) : nums.slice(1)).slice(0, 10);
      if (arr.length < 5) arr = [1, 2, 4, 8, 9, 12, 15, 19];
      arr = [...arr].sort((a, b) => a - b);
      let lo = 0, hi = arr.length - 1;
      const targetIdx = Math.floor(arr.length * 0.62);
      const steps = [{ arr, lo, hi, mid: -1, done: false, caption: `Отсортированный поиск: интервал [${lo}..${hi}]` }];
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const ok = mid <= targetIdx;
        steps.push({
          arr, lo, hi, mid, ok, done: false,
          caption: `mid = ${mid} (значение ${arr[mid]}): check(mid) = ${ok ? 'TRUE → сдвигаем L' : 'FALSE → сдвигаем R'}`
        });
        if (ok) lo = mid + 1;
        else hi = mid - 1;
      }
      steps.push({
        arr, lo: targetIdx, hi: targetIdx, mid: targetIdx, ok: true, done: true,
        caption: `Граница найдена за ${steps.length - 1} шага O(log N): индекс ${targetIdx} (значение ${arr[targetIdx]})`
      });
      return { kind: 'binsearch', badge: 'VIZ // БИНАРНЫЙ ПОИСК', steps };
    }

    // 6) СТРОКИ — префикс-функция / лента символов
    if (topic === 'Строки') {
      let s = (lines.find((l) => /[a-zA-Z]{3,}/.test(l)) || 'abacaba').replace(/\s+/g, '').slice(0, 12);
      if (s.length < 4) s = 'abacaba';
      const pi = Array(s.length).fill(0);
      const steps = [{ s, pi: [...pi], idx: 0, matchLen: 0, caption: `База префикс-функции: π[0] = 0 для строки "${s}"` }];
      for (let i = 1; i < s.length; i++) {
        let j = pi[i - 1];
        while (j > 0 && s[i] !== s[j]) j = pi[j - 1];
        if (s[i] === s[j]) j++;
        pi[i] = j;
        steps.push({
          s, pi: [...pi], idx: i, matchLen: j, done: i === s.length - 1,
          caption: j > 0
            ? `i = ${i} ('${s[i]}'): совпал бордер длины π[${i}] = ${j} ("${s.slice(0, j)}")`
            : `i = ${i} ('${s[i]}'): совпадений с префиксом нет → π[${i}] = 0`
        });
      }
      return { kind: 'string', badge: 'VIZ // СТРОКИ & ПРЕФИКС-ФУНКЦИЯ', steps };
    }

    // 7) ДП и Теория чисел — лента состояний и переходов dp[0..k]
    const baseVals = nums.slice(0, 8).filter((x) => Math.abs(x) <= 999);
    const vals = baseVals.length >= 4 ? baseVals.slice(0, 8) : [0, 2, 5, 7, 11, 14, 18];
    const dp = Array(vals.length).fill(0);
    dp[0] = vals[0];
    const steps = [{ dp: [...dp], vals, idx: 0, from: -1, caption: `База состояний: состояние [0] = ${dp[0]}` }];
    for (let i = 1; i < vals.length; i++) {
      const from = i >= 2 && dp[i - 2] + vals[i] > dp[i - 1] ? i - 2 : i - 1;
      dp[i] = (from === i - 2 ? dp[i - 2] + vals[i] : Math.max(dp[i - 1], vals[i] + dp[i - 1]));
      steps.push({
        dp: [...dp], vals, idx: i, from, done: i === vals.length - 1,
        caption: `Переход из [${from}] → [${i}]: обновляем состояние = ${dp[i]}`
      });
    }
    return {
      kind: 'dpstrip',
      badge: topic === 'Теория чисел' ? 'VIZ // ЧИСЛОВЫЕ СОСТОЯНИЯ' : 'VIZ // ПЕРЕХОДЫ ДИНАМИКИ',
      steps
    };
  }

  function drawScenario(canvas, scen, stepIdx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || 760;
    const cssH = 260;
    if (canvas.width !== Math.floor(cssW * dpr) || canvas.height !== Math.floor(cssH * dpr)) {
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);

    const W = cssW, H = cssH;
    ctx.fillStyle = '#070709';
    ctx.fillRect(0, 0, W, H);

    // Subtle background grid
    ctx.strokeStyle = '#14151a';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    const st = scen.steps[Math.max(0, Math.min(scen.steps.length - 1, stepIdx))];
    ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (scen.kind === 'grid') {
      const R0 = scen.grid.length, C0 = scen.grid[0].length;
      const cell = Math.min(42, Math.floor((H - 36) / R0), Math.floor((W - 60) / C0));
      const ox = (W - C0 * cell) / 2, oy = (H - R0 * cell) / 2;
      const pathSet = new Set((st.path || []).map(([r, c]) => `${r},${c}`));
      for (let r = 0; r < R0; r++) {
        for (let c = 0; c < C0; c++) {
          const x = ox + c * cell, y = oy + r * cell;
          const ch = scen.grid[r][c];
          const isWall = ch === '#' || ch === '*';
          const isCur = st.cur && st.cur[0] === r && st.cur[1] === c;
          const isPath = pathSet.has(`${r},${c}`);
          const val = st.dist[r][c];
          ctx.fillStyle = isWall ? '#1f1214' : isPath ? '#0b331c' : isCur ? '#223042' : val >= 0 && val > 0 ? '#131820' : '#0c0d10';
          ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
          ctx.strokeStyle = isPath ? '#22c55e' : isCur ? '#ffffff' : isWall ? '#522226' : '#2a2c35';
          ctx.lineWidth = isPath || isCur ? 2 : 1;
          ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2);
          ctx.fillStyle = isWall ? '#f87171' : isPath ? '#86efac' : '#e5e7eb';
          const txt = isWall ? ch : (ch === 'A' || ch === 'B' ? `${ch}:${val >= 0 ? val : ''}` : (val >= 0 ? String(val) : ''));
          ctx.fillText(txt, x + cell / 2, y + cell / 2);
        }
      }
    } else if (scen.kind === 'graph') {
      const treeSet = new Set(st.treeEdges || []);
      scen.edges.forEach((e, ei) => {
        const a = scen.nodes[e.u], b = scen.nodes[e.v];
        const x1 = a.rx * W, y1 = a.ry * H, x2 = b.rx * W, y2 = b.ry * H;
        const isAct = st.activeEdge === ei;
        const isTree = treeSet.has(ei);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = isAct ? '#ffffff' : isTree ? '#22c55e' : '#323540';
        ctx.lineWidth = isAct ? 3.5 : isTree ? 3 : 1.6;
        ctx.stroke();
        if (scen.weighted) {
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          ctx.fillStyle = '#090a0d';
          ctx.fillRect(mx - 11, my - 9, 22, 18);
          ctx.fillStyle = isTree ? '#86efac' : '#9ca3af';
          ctx.fillText(String(e.w), mx, my);
        }
      });
      const visSet = new Set(st.visited || []);
      scen.nodes.forEach((nd) => {
        const x = nd.rx * W, y = nd.ry * H, r = 21;
        const isAct = st.activeNode === nd.id;
        const isVis = visSet.has(nd.id);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = st.done && isVis ? '#0b331c' : isAct ? '#1f2937' : isVis ? '#141c24' : '#0d0e12';
        ctx.fill();
        ctx.strokeStyle = st.done && isVis ? '#22c55e' : isAct ? '#ffffff' : isVis ? '#4ade80' : '#3f424e';
        ctx.lineWidth = isAct ? 3 : 2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(nd.label, x, y);
        const d = st.dist[nd.id];
        ctx.fillStyle = d < Infinity ? '#86efac' : '#6b7280';
        ctx.font = '500 11px "JetBrains Mono", Consolas, monospace';
        ctx.fillText(`d=${d < Infinity ? d : '∞'}`, x, y + r + 12);
        ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
      });
    } else if (scen.kind === 'geometry') {
      const xs = scen.pts.map((p) => p.x), ys = scen.pts.map((p) => p.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      const pad = 42;
      const mapX = (x) => pad + ((x - minX) / Math.max(1, maxX - minX)) * (W - 2 * pad);
      const mapY = (y) => H - pad - ((y - minY) / Math.max(1, maxY - minY)) * (H - 2 * pad);
      if (st.hull && st.hull.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(mapX(st.hull[0].x), mapY(st.hull[0].y));
        for (let i = 1; i < st.hull.length; i++) ctx.lineTo(mapX(st.hull[i].x), mapY(st.hull[i].y));
        if (st.closed) {
          ctx.closePath();
          ctx.fillStyle = 'rgba(34, 197, 94, 0.11)';
          ctx.fill();
        }
        ctx.strokeStyle = st.closed ? '#22c55e' : '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      scen.pts.forEach((p) => {
        const x = mapX(p.x), y = mapY(p.y);
        const isCur = st.cur && st.cur.x === p.x && st.cur.y === p.y;
        const onHull = (st.hull || []).some((hp) => hp.x === p.x && hp.y === p.y);
        ctx.beginPath();
        ctx.arc(x, y, isCur ? 7 : 5, 0, Math.PI * 2);
        ctx.fillStyle = isCur ? '#ffffff' : onHull ? '#4ade80' : '#9ca3af';
        ctx.fill();
        ctx.fillStyle = '#9ca3af';
        ctx.font = '500 11px "JetBrains Mono", Consolas, monospace';
        ctx.fillText(`(${p.x},${p.y})`, x, y - 13);
      });
    } else if (scen.kind === 'segtree') {
      const m = scen.m;
      const levels = Math.log2(m) + 1;
      const pos = {};
      for (let v = 1; v < 2 * m; v++) {
        const lvl = Math.floor(Math.log2(v));
        const cnt = 1 << lvl;
        const idxInLvl = v - cnt;
        pos[v] = {
          x: ((idxInLvl + 0.5) / cnt) * (W - 60) + 30,
          y: 34 + (lvl / Math.max(1, levels - 1)) * (H - 72)
        };
      }
      const actSet = new Set(st.active || []);
      for (let v = 1; v < m; v++) {
        for (const ch of [2 * v, 2 * v + 1]) {
          ctx.beginPath();
          ctx.moveTo(pos[v].x, pos[v].y);
          ctx.lineTo(pos[ch].x, pos[ch].y);
          ctx.strokeStyle = actSet.has(v) && actSet.has(ch) ? '#4ade80' : '#2c2f3a';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      for (let v = 1; v < 2 * m; v++) {
        const { x, y } = pos[v];
        const built = v >= st.builtFrom;
        const isAct = actSet.has(v);
        ctx.fillStyle = st.done && isAct ? '#0b331c' : isAct ? '#1f2d3d' : built ? '#13151b' : '#0a0b0e';
        ctx.strokeStyle = st.done && isAct ? '#22c55e' : isAct ? '#ffffff' : built ? '#3d4150' : '#22242c';
        ctx.lineWidth = isAct ? 2.5 : 1.5;
        ctx.fillRect(x - 22, y - 15, 44, 30);
        ctx.strokeRect(x - 22, y - 15, 44, 30);
        ctx.fillStyle = built ? (isAct ? '#86efac' : '#ffffff') : '#525665';
        ctx.fillText(built ? String(st.tree[v]) : '·', x, y);
      }
    } else if (scen.kind === 'binsearch') {
      const arr = st.arr;
      const cw = Math.min(72, Math.floor((W - 60) / arr.length));
      const ox = (W - arr.length * cw) / 2, cy = H / 2 - 6;
      arr.forEach((v, i) => {
        const x = ox + i * cw;
        const inRange = i >= st.lo && i <= st.hi;
        const isMid = i === st.mid;
        ctx.fillStyle = st.done && isMid ? '#0b331c' : isMid ? '#1f2937' : inRange ? '#141720' : '#0a0a0d';
        ctx.strokeStyle = st.done && isMid ? '#22c55e' : isMid ? '#ffffff' : inRange ? '#4b5563' : '#20222a';
        ctx.lineWidth = isMid ? 2.5 : 1.2;
        ctx.fillRect(x + 3, cy - 26, cw - 6, 52);
        ctx.strokeRect(x + 3, cy - 26, cw - 6, 52);
        ctx.fillStyle = inRange || isMid ? '#ffffff' : '#525665';
        ctx.fillText(String(v), x + cw / 2, cy);
        const tag = [];
        if (i === st.lo) tag.push('L');
        if (i === st.mid) tag.push('MID');
        if (i === st.hi) tag.push('R');
        if (tag.length) {
          ctx.fillStyle = st.done ? '#4ade80' : isMid ? '#ffffff' : '#9ca3af';
          ctx.font = '700 11px "JetBrains Mono", Consolas, monospace';
          ctx.fillText(tag.join('/'), x + cw / 2, cy + 40);
          ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
        }
      });
    } else if (scen.kind === 'string') {
      const s = st.s;
      const cw = Math.min(60, Math.floor((W - 60) / s.length));
      const ox = (W - s.length * cw) / 2, cy = H / 2 - 16;
      for (let i = 0; i < s.length; i++) {
        const x = ox + i * cw;
        const isCur = i === st.idx;
        const inPref = st.matchLen > 0 && i < st.matchLen;
        const inSuf = st.matchLen > 0 && i > st.idx - st.matchLen && i <= st.idx;
        ctx.fillStyle = (inPref || inSuf) ? '#0b331c' : isCur ? '#1f2937' : '#12141a';
        ctx.strokeStyle = isCur ? '#ffffff' : (inPref || inSuf) ? '#22c55e' : '#2e313d';
        ctx.lineWidth = isCur ? 2.5 : 1.5;
        ctx.fillRect(x + 2, cy - 22, cw - 4, 44);
        ctx.strokeRect(x + 2, cy - 22, cw - 4, 44);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(s[i], x + cw / 2, cy);
        ctx.fillStyle = i <= st.idx ? '#86efac' : '#4b5563';
        ctx.fillText(i <= st.idx ? `π=${st.pi[i]}` : '·', x + cw / 2, cy + 40);
      }
    } else {
      // dpstrip
      const dp = st.dp;
      const cw = Math.min(82, Math.floor((W - 60) / dp.length));
      const ox = (W - dp.length * cw) / 2, cy = H / 2 + 8;
      if (st.from >= 0 && st.idx > st.from) {
        const x1 = ox + st.from * cw + cw / 2;
        const x2 = ox + st.idx * cw + cw / 2;
        ctx.beginPath();
        ctx.moveTo(x1, cy - 30);
        ctx.quadraticCurveTo((x1 + x2) / 2, cy - 82, x2, cy - 30);
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      dp.forEach((v, i) => {
        const x = ox + i * cw;
        const isCur = i === st.idx;
        const isFrom = i === st.from;
        const known = i <= st.idx;
        ctx.fillStyle = st.done && isCur ? '#0b331c' : isCur ? '#1e293b' : isFrom ? '#10261a' : '#121319';
        ctx.strokeStyle = st.done && isCur ? '#22c55e' : isCur ? '#ffffff' : isFrom ? '#4ade80' : '#2d303b';
        ctx.lineWidth = isCur ? 2.5 : 1.5;
        ctx.fillRect(x + 3, cy - 26, cw - 6, 52);
        ctx.strokeRect(x + 3, cy - 26, cw - 6, 52);
        ctx.fillStyle = known ? '#ffffff' : '#4b5563';
        ctx.fillText(known ? String(v) : '·', x + cw / 2, cy);
        ctx.fillStyle = '#8b92a2';
        ctx.font = '500 11px "JetBrains Mono", Consolas, monospace';
        ctx.fillText(`[${i}]`, x + cw / 2, cy + 40);
        ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
      });
    }
    ctx.restore();
  }

  function mountProblemVisualizer(container, problem) {
    if (!container || !problem) return;
    const scen = buildScenario(problem);
    let stepIdx = Math.min(2, scen.steps.length - 1);
    let timer = null;

    container.innerHTML = `
      <div class="pviz-head">
        <div>
          <span class="badge badge-olympiad mono">${scen.badge}</span>
          <span class="mono pviz-counter" id="pvizStepCounter"></span>
        </div>
        <div class="pviz-controls">
          <button type="button" class="btn btn-sm" id="pvizPrevBtn">← ШАГ</button>
          <button type="button" class="btn btn-primary btn-sm" id="pvizPlayBtn">▶ АВТОШАГИ</button>
          <button type="button" class="btn btn-sm" id="pvizNextBtn">ШАГ →</button>
          <button type="button" class="btn btn-sm" id="pvizResetBtn">СБРОС</button>
        </div>
      </div>
      <div class="pviz-stage">
        <canvas id="pvizCanvas" class="pviz-canvas"></canvas>
      </div>
      <div class="pviz-caption mono" id="pvizCaption"></div>
    `;

    const canvas = container.querySelector('#pvizCanvas');
    const captionEl = container.querySelector('#pvizCaption');
    const counterEl = container.querySelector('#pvizStepCounter');
    const playBtn = container.querySelector('#pvizPlayBtn');

    function render() {
      const st = scen.steps[stepIdx];
      counterEl.textContent = `ШАГ ${stepIdx + 1} / ${scen.steps.length}`;
      captionEl.textContent = `> ${st.caption}`;
      drawScenario(canvas, scen, stepIdx);
    }

    function stopPlay() {
      if (timer) { clearInterval(timer); timer = null; }
      playBtn.textContent = '▶ АВТОШАГИ';
    }

    playBtn.addEventListener('click', () => {
      if (timer) { stopPlay(); return; }
      if (stepIdx >= scen.steps.length - 1) stepIdx = 0;
      playBtn.textContent = '⏸ ПАУЗА';
      render();
      timer = setInterval(() => {
        if (stepIdx < scen.steps.length - 1) {
          stepIdx++;
          render();
        } else {
          stopPlay();
        }
      }, 950);
    });

    container.querySelector('#pvizPrevBtn').addEventListener('click', () => {
      stopPlay();
      stepIdx = Math.max(0, stepIdx - 1);
      render();
    });
    container.querySelector('#pvizNextBtn').addEventListener('click', () => {
      stopPlay();
      stepIdx = Math.min(scen.steps.length - 1, stepIdx + 1);
      render();
    });
    container.querySelector('#pvizResetBtn').addEventListener('click', () => {
      stopPlay();
      stepIdx = 0;
      render();
    });

    // Interactive vertex dragging on graph visualizers
    if (scen.kind === 'graph') {
      let dragNode = null;
      canvas.style.cursor = 'grab';
      canvas.addEventListener('pointerdown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        for (const nd of scen.nodes) {
          if (Math.hypot(nd.rx * rect.width - mx, nd.ry * rect.height - my) <= 26) {
            dragNode = nd;
            canvas.setPointerCapture(e.pointerId);
            canvas.style.cursor = 'grabbing';
            break;
          }
        }
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!dragNode) return;
        const rect = canvas.getBoundingClientRect();
        dragNode.rx = Math.max(0.08, Math.min(0.92, (e.clientX - rect.left) / rect.width));
        dragNode.ry = Math.max(0.12, Math.min(0.84, (e.clientY - rect.top) / rect.height));
        render();
      });
      canvas.addEventListener('pointerup', () => {
        dragNode = null;
        canvas.style.cursor = 'grab';
      });
    }

    window.addEventListener('resize', render);
    requestAnimationFrame(render);
  }

  window.CP_VIZ = { mountProblemVisualizer };
})();
