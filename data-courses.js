(function () {
  'use strict';
  const D = window.CP_DATA;
  if (!D) return;

  /* ========================================================================
     4 Структурированных трека курсов (Новичок → Турнирный уровень IOI/ICPC)
     Все внешние URL проверены HTTP 200.
     ======================================================================== */
  D.courses = [
    {
      id: 'newbie',
      level: 'TRACK 01',
      title: 'Новичок: с полного нуля',
      target: '0 → Codeforces 1000 · Школьный этап ВсОШ',
      duration: '4–6 недель',
      summary: 'Идеальный старт, если вы только начали писать код: синтаксис C++20/Python, циклы, массивы, строки, STL, оценка времени и первые задачи.',
      externalCourses: [
        { name: 'LearnCpp.com (полный курс C++ с нуля)', lang: 'EN', url: 'https://www.learncpp.com/', desc: 'Фундаментальный бесплатный учебник от переменных до STL и шаблонов.' },
        { name: 'Stepik — Курсы по C++ и алгоритмам', lang: 'RU', url: 'https://stepik.org/catalog', desc: 'Бесплатные русскоязычные курсы CSC/Яндекса с задачами на автопроверку.' },
        { name: 'Сириус.Курсы (Информатика и C++)', lang: 'RU', url: 'https://sirius.online/', desc: 'Пошаговые курсы для школьников от центра «Сириус».' },
        { name: 'USACO Guide — Bronze', lang: 'EN', url: 'https://usaco.guide/bronze', desc: 'Структурированный план: симуляция, полный перебор, сортировки и жадность.' }
      ],
      modules: [
        {
          id: 'n1',
          title: 'Стартовый шаблон, быстрый I/O и базовый C++20',
          desc: 'Настройка g++, fast I/O, типы int / long long, вывод через "\\n" вместо endl.',
          noteId: null,
          problemIds: ['cf4a-watermelon'],
          extUrl: 'https://www.learncpp.com/',
          extLabel: 'LearnCpp.com'
        },
        {
          id: 'n2',
          title: 'Оценка времени (Big-O) и лимиты памяти',
          desc: 'Научитесь заранее по ограничению N определять нужную асимптотику (O(N), O(N log N), O(N^2)).',
          noteId: 'prefix-diff-arrays',
          problemIds: ['cf295a-greg-and-array'],
          extUrl: 'https://cses.fi/book/book.pdf',
          extLabel: 'CPH Book (PDF)'
        },
        {
          id: 'n3',
          title: 'Сортировки, компараторы и STL (vector, set, map)',
          desc: 'Работа со стандартными контейнерами и решение классических задач на сортировку.',
          noteId: null,
          problemIds: ['ioi2009-poi'],
          extUrl: 'https://cses.fi/problemset/task/1640',
          extLabel: 'CSES: Sum of Two Values'
        },
        {
          id: 'n4',
          title: 'Базовая теория чисел: чётность, делители и решето',
          desc: 'Перебор до sqrt(N), делимость, алгоритм Евклида и решето Эратосфена.',
          noteId: 'number-theory',
          problemIds: ['cf550c-divisibility-by-eight', 'cf1360d-buying-shovels'],
          extUrl: 'https://acmp.ru/',
          extLabel: 'ACMP (задачи 1–30%)'
        }
      ]
    },
    {
      id: 'beginner',
      level: 'TRACK 02',
      title: 'Базовый: олимпиадный фундамент',
      target: 'Codeforces 1000 → 1400 · Муниципальный этап ВсОШ',
      duration: '6–8 недель',
      summary: 'Переход от простых задач к уверенному решению Div.3 / Div.2 A–C: бинарный поиск, два указателя, жадность, базовое ДП и обходы графов.',
      externalCourses: [
        { name: 'Codeforces EDU (ITMO Academy)', lang: 'RU / EN', url: 'https://codeforces.com/edu/courses', desc: 'Лучшие видеолекции и практика по бинпоиску и двум указателям.' },
        { name: 'USACO Guide — Silver', lang: 'EN', url: 'https://usaco.guide/silver', desc: 'Префиксные суммы, два указателя, бинпоиск по ответу, DFS/BFS.' },
        { name: 'AtCoder Educational DP (A–Z)', lang: 'EN', url: 'https://atcoder.jp/contests/dp', desc: 'Классические 26 задач по динамическому программированию от базы до профи.' },
        { name: 'Алгоритмика (ru.algorithmica.org)', lang: 'RU', url: 'https://ru.algorithmica.org/', desc: 'Понятный русскоязычный учебник по всем базовым темам.' }
      ],
      modules: [
        {
          id: 'b1',
          title: 'Бинарный поиск по ответу без ошибок ±1',
          desc: 'Инвариант l/r, удвоение правой границы и вещественный бинпоиск.',
          noteId: 'binary-search',
          problemIds: ['vsosh-binsearch-diplomas'],
          extUrl: 'https://codeforces.com/edu/courses',
          extLabel: 'CF EDU: Binary Search'
        },
        {
          id: 'b2',
          title: 'Два указателя, скользящее окно и жадность',
          desc: 'Снижаем O(N^2) до O(N) с помощью монотонных границ окна и жадного выбора.',
          noteId: 'two-pointers-sliding',
          problemIds: ['cf279b-books', 'cf489c-given-length'],
          extUrl: 'https://usaco.guide/silver',
          extLabel: 'USACO Silver'
        },
        {
          id: 'b3',
          title: 'Одномерное и двумерное ДП + Рюкзак',
          desc: 'Состояния, база, переходы, восстановление ответа и классический рюкзак 0-1.',
          noteId: 'knapsack-lis',
          problemIds: ['ioi1994-triangle', 'vsosh-knapsack-restore', 'cf455a-boredom'],
          extUrl: 'https://atcoder.jp/contests/dp/tasks/dp_a',
          extLabel: 'AtCoder DP A: Frog 1'
        },
        {
          id: 'b4',
          title: 'Обходы графов: DFS, BFS и деревья',
          desc: 'Компоненты связности, двудольность, расстояния в невзвешенном графе.',
          noteId: 'dfs-bfs-graphs',
          problemIds: ['cf580c-kefa-park'],
          extUrl: 'https://cses.fi/problemset/task/1666',
          extLabel: 'CSES: Building Roads'
        }
      ]
    },
    {
      id: 'intermediate',
      level: 'TRACK 03',
      title: 'Продвинутый: уровень региона и Div.2 D',
      target: 'Codeforces 1400 → 1900 · Региональный этап ВсОШ / ICPC 1/4',
      duration: '8–12 недель',
      summary: 'Рабочий арсенал сильного олимпиадника: Дейкстра, СНМ, MST, дерево отрезков, Фенвик, LCA, топосорт, КСС, Z-функция и геометрия.',
      externalCourses: [
        { name: 'USACO Guide — Gold', lang: 'EN', url: 'https://usaco.guide/gold', desc: 'Дейкстра, DSU, MST, Фенвик/SegTree, битовые маски, ДП на деревьях.' },
        { name: 'AlgoCode (Кружки и сборы к ВсОШ)', lang: 'RU', url: 'https://algocode.ru/', desc: 'Открытые планы занятий, конспекты и листочки задач уровня региона/финала.' },
        { name: 'CP-Algorithms (энциклопедия E-Maxx)', lang: 'EN', url: 'https://cp-algorithms.com/navigation.html', desc: 'Полный справочник по всем алгоритмам со ссылками на задачи.' },
        { name: 'Errichto Algorithms (YouTube)', lang: 'EN', url: 'https://www.youtube.com/@Errichto', desc: 'Топовые видеоразборы по ДП, матрицам, битовым оптимизациям и стратегиям.' }
      ],
      modules: [
        {
          id: 'i1',
          title: 'Кратчайшие пути (Дейкстра, Флойд, Беллман–Форд)',
          desc: 'priority_queue, восстановление пути и работа с отрицательными весами.',
          noteId: 'dijkstra',
          problemIds: ['cf20c-dijkstra'],
          extUrl: 'https://cses.fi/problemset/task/1671',
          extLabel: 'CSES: Shortest Routes I'
        },
        {
          id: 'i2',
          title: 'Топологическая сортировка, мосты и КСС',
          desc: 'Алгоритм Кана, времена входа/выхода tin/low, теорема Роббинса и Косарайю.',
          noteId: 'bridges-scc',
          problemIds: ['cf510c-fox-and-names', 'icpc-scc-condensation'],
          extUrl: 'https://usaco.guide/gold',
          extLabel: 'USACO Gold: Graphs'
        },
        {
          id: 'i3',
          title: 'DSU, MST, Фенвик и Дерево отрезков',
          desc: 'Запросы на отрезках, сжатие координат, инверсии и офлайн-обработка.',
          noteId: 'segment-tree',
          problemIds: ['cf1213g-path-queries', 'cf339d-xenia-bit', 'cf61e-enemy-is-weak'],
          extUrl: 'https://cses.fi/problemset/task/1648',
          extLabel: 'CSES: Dynamic Range Sum'
        },
        {
          id: 'i4',
          title: 'Строки (Z/КМП/Хеши) и Выпуклая оболочка',
          desc: 'Линейные строковые алгоритмы, двойной хеш и целочисленная геометрия.',
          noteId: 'z-prefix-function',
          problemIds: ['cf126b-password', 'neerc2001-wall', 'vsosh-polygon-area'],
          extUrl: 'https://cp-algorithms.com/navigation.html',
          extLabel: 'CP-Algorithms Index'
        }
      ]
    },
    {
      id: 'advanced',
      level: 'TRACK 04',
      title: 'Турнирный: уровень IOI, ICPC и ВсОШ Финал',
      target: 'Codeforces 1900+ · Призёр Заключительного ВсОШ / ICPC / IOI',
      duration: '12+ недель',
      summary: 'Тяжёлая артиллерия для финалов: Lazy SegTree, потоки Диница, центроидная декомпозиция, HLD, SOS DP, Treap, CHT/Li Chao, суффиксный массив и NTT.',
      externalCourses: [
        { name: 'USACO Guide — Platinum', lang: 'EN', url: 'https://usaco.guide/plat', desc: 'HLD, центроиды, персистентность, CHT, сложная геометрия и строки.' },
        { name: 'AtCoder Library Practice Contest', lang: 'EN', url: 'https://atcoder.jp/contests/practice2', desc: '12 задач для боевой обкатки потоков, SCC, 2-SAT, Lazy SegTree и NTT.' },
        { name: 'SecondThread — Tree Basics (YouTube)', lang: 'EN', url: 'https://www.youtube.com/@SecondThread', desc: 'Глубокие разборы LCA, двоичных подъёмов и алгоритмов на деревьях.' },
        { name: 'KACTL (KTH ICPC Team Notebook)', lang: 'EN', url: 'https://github.com/kth-competitive-programming/kactl', desc: 'Эталонный 25-страничный командный справочник финалистов мира ICPC.' }
      ],
      modules: [
        {
          id: 'a1',
          title: 'Продвинутое Дерево отрезков (Lazy & Ассоциативные узлы)',
          desc: 'Скобочные последовательности, НОД+минимум и циклические отрезки.',
          noteId: 'segment-tree',
          problemIds: ['cf380c-brackets', 'cf474f-ant-colony', 'cf52c-circular-rmq'],
          extUrl: 'https://cses.fi/problemset/task/1651',
          extLabel: 'CSES: Range Update Queries'
        },
        {
          id: 'a2',
          title: 'Декомпозиции деревьев: LCA, Центроиды и HLD',
          desc: 'Пути длины K, запросы на пути в дереве и переподвешивание.',
          noteId: 'centroid-hld',
          problemIds: ['vsosh-lca-distance', 'ioi2011-race'],
          extUrl: 'https://cses.fi/problemset/task/2079',
          extLabel: 'CSES: Finding a Centroid'
        },
        {
          id: 'a3',
          title: 'Потоки (Диниц) и мосты/ориентация графов',
          desc: 'Слоистая сеть, минимальный разрез и теорема Роббинса.',
          noteId: 'flows-dinic',
          problemIds: ['icpc-dinic-maxflow', 'cf118e-bertown-roads'],
          extUrl: 'https://cses.fi/problemset/task/1694',
          extLabel: 'CSES: Download Speed'
        },
        {
          id: 'a4',
          title: 'SOS DP, Оптимизации ДП (CHT/Li Chao), Treap и NTT',
          desc: 'Битовые свёртки, ускорение квадратичного ДП и умножение многочленов.',
          noteId: 'sos-dp',
          problemIds: ['cf165e-compatible', 'cf166b-polygons', 'cf543a-writing-code'],
          extUrl: 'https://oj.uz/problems/source/1',
          extLabel: 'oj.uz: IOI Problems'
        }
      ]
    }
  ];

  /* ========================================================================
     Быстрый тест определения уровня (Placement Quiz)
     ======================================================================== */
  D.placementQuiz = [
    {
      q: '1. Вы уже уверенно пишете на C++/Python с массивами, сортировками и циклами?',
      yesNext: 1,
      noTrack: 'newbie'
    },
    {
      q: '2. Решаете ли вы задачи на бинпоиск, DFS/BFS и базовое ДП (рюкзак, НВП)?',
      yesNext: 2,
      noTrack: 'beginner'
    },
    {
      q: '3. Пишете ли вы уверенно Дейкстру, дерево отрезков и DSU на контестах?',
      yesTrack: 'advanced',
      noTrack: 'intermediate'
    }
  ];

  /* ========================================================================
     Пул проверенных турнирных задач IOI / ICPC / CSES / AtCoder для ротации
     Все ссылки проверены HTTP 200.
     ======================================================================== */
  D.rotatingPool = [
    { id: 'ext-ioi-archive-1', source: 'IOI', title: 'IOI Official Archive — Задачи последних лет', difficulty: 'Hard', topic: 'Алгоритмы', url: 'https://oj.uz/problems/source/1' },
    { id: 'ext-ioi-race-oj', source: 'IOI', title: 'IOI & CEOI Classic Problems (oj.uz)', difficulty: 'Hard', topic: 'Графы / ДП', url: 'https://oj.uz/problems/source/2' },
    { id: 'ext-ioi-boi-oj', source: 'IOI', title: 'Baltic OI (BOI) — Подборка олимпиадных задач', difficulty: 'Hard', topic: 'ДП / Структуры', url: 'https://oj.uz/problems/source/3' },
    { id: 'ext-ioi-official', source: 'IOI', title: 'IOI Official Contests (1989–наши дни)', difficulty: 'Hard', topic: 'Микс IOI', url: 'https://ioinformatics.org/page/contests/10' },
    { id: 'ext-icpc-wf', source: 'ICPC', title: 'ICPC World Finals — Архив финалов мира', difficulty: 'Hard', topic: 'Микс ICPC', url: 'https://icpc.global/worldfinals/problems' },
    { id: 'ext-icpc-neerc', source: 'ICPC', title: 'ICPC NERC / NEERC — Полуфиналы (ИТМО)', difficulty: 'Hard', topic: 'Микс ICPC', url: 'https://neerc.ifmo.ru/archive/index.html' },
    { id: 'ext-icpc-vkoshp', source: 'ICPC', title: 'ВКОШП — Командные олимпиады школьников', difficulty: 'Medium', topic: 'Командный тур', url: 'https://neerc.ifmo.ru/school/archive/index.html' },
    { id: 'ext-icpc-kattis', source: 'ICPC', title: 'Open Kattis — Регионалы ICPC (NWERC/SWERC)', difficulty: 'Medium', topic: 'Микс ICPC', url: 'https://open.kattis.com/' },
    { id: 'ext-cses-1640', source: 'CSES', title: 'Sum of Two Values', difficulty: 'Easy', topic: 'Два указателя / Map', url: 'https://cses.fi/problemset/task/1640' },
    { id: 'ext-cses-1633', source: 'CSES', title: 'Dice Combinations', difficulty: 'Easy', topic: 'ДП', url: 'https://cses.fi/problemset/task/1633' },
    { id: 'ext-cses-1634', source: 'CSES', title: 'Minimizing Coins', difficulty: 'Easy', topic: 'ДП', url: 'https://cses.fi/problemset/task/1634' },
    { id: 'ext-cses-1192', source: 'CSES', title: 'Counting Rooms', difficulty: 'Easy', topic: 'DFS / BFS', url: 'https://cses.fi/problemset/task/1192' },
    { id: 'ext-cses-1193', source: 'CSES', title: 'Labyrinth', difficulty: 'Medium', topic: 'BFS + путь', url: 'https://cses.fi/problemset/task/1193' },
    { id: 'ext-cses-1666', source: 'CSES', title: 'Building Roads', difficulty: 'Easy', topic: 'DFS / DSU', url: 'https://cses.fi/problemset/task/1666' },
    { id: 'ext-cses-1667', source: 'CSES', title: 'Message Route', difficulty: 'Easy', topic: 'BFS', url: 'https://cses.fi/problemset/task/1667' },
    { id: 'ext-cses-1671', source: 'CSES', title: 'Shortest Routes I', difficulty: 'Medium', topic: 'Дейкстра', url: 'https://cses.fi/problemset/task/1671' },
    { id: 'ext-cses-1648', source: 'CSES', title: 'Dynamic Range Sum Queries', difficulty: 'Medium', topic: 'Фенвик / SegTree', url: 'https://cses.fi/problemset/task/1648' },
    { id: 'ext-cses-1649', source: 'CSES', title: 'Dynamic Range Minimum Queries', difficulty: 'Medium', topic: 'SegTree', url: 'https://cses.fi/problemset/task/1649' },
    { id: 'ext-cses-1651', source: 'CSES', title: 'Range Update Queries', difficulty: 'Medium', topic: 'Lazy / Фенвик', url: 'https://cses.fi/problemset/task/1651' },
    { id: 'ext-cses-1687', source: 'CSES', title: 'Company Queries I', difficulty: 'Medium', topic: 'Двоичные подъёмы', url: 'https://cses.fi/problemset/task/1687' },
    { id: 'ext-cses-1688', source: 'CSES', title: 'Company Queries II', difficulty: 'Medium', topic: 'LCA', url: 'https://cses.fi/problemset/task/1688' },
    { id: 'ext-cses-1694', source: 'CSES', title: 'Download Speed', difficulty: 'Hard', topic: 'Потоки (Диниц)', url: 'https://cses.fi/problemset/task/1694' },
    { id: 'ext-cses-2079', source: 'CSES', title: 'Finding a Centroid', difficulty: 'Hard', topic: 'Центроиды', url: 'https://cses.fi/problemset/task/2079' },
    { id: 'ext-ac-dp-a', source: 'AtCoder', title: 'DP A — Frog 1', difficulty: 'Easy', topic: 'Базовое ДП', url: 'https://atcoder.jp/contests/dp/tasks/dp_a' },
    { id: 'ext-ac-dp-d', source: 'AtCoder', title: 'DP D — Knapsack 1', difficulty: 'Easy', topic: 'Рюкзак 0-1', url: 'https://atcoder.jp/contests/dp/tasks/dp_d' },
    { id: 'ext-ac-dp-g', source: 'AtCoder', title: 'DP G — Longest Path', difficulty: 'Medium', topic: 'ДП на DAG', url: 'https://atcoder.jp/contests/dp/tasks/dp_g' },
    { id: 'ext-ac-dp-h', source: 'AtCoder', title: 'DP H — Grid 1', difficulty: 'Easy', topic: '2D ДП', url: 'https://atcoder.jp/contests/dp/tasks/dp_h' },
    { id: 'ext-ac-dp-l', source: 'AtCoder', title: 'DP L — Deque', difficulty: 'Medium', topic: 'ДП по подотрезкам', url: 'https://atcoder.jp/contests/dp/tasks/dp_l' },
    { id: 'ext-ac-dp-o', source: 'AtCoder', title: 'DP O — Matching', difficulty: 'Hard', topic: 'ДП по маскам', url: 'https://atcoder.jp/contests/dp/tasks/dp_o' },
    { id: 'ext-ac-dp-p', source: 'AtCoder', title: 'DP P — Independent Set', difficulty: 'Medium', topic: 'ДП на дереве', url: 'https://atcoder.jp/contests/dp/tasks/dp_p' },
    { id: 'ext-ac-dp-s', source: 'AtCoder', title: 'DP S — Digit Sum', difficulty: 'Hard', topic: 'ДП по цифрам', url: 'https://atcoder.jp/contests/dp/tasks/dp_s' }
  ];
})();
