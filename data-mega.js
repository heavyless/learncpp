(function () {
  'use strict';
  const R = String.raw;
  const D = window.CP_DATA;
  if (!D) return;

  // 16 дополнительных проверенных источников (итого 66)
  D.archives.push(
    {
      id: 'arch-project-euler',
      name: 'Project Euler',
      category: 'Онлайн-судьи',
      lang: 'EN',
      url: 'https://projecteuler.net/',
      description: '900+ глубоких математико-алгоритмических задач на теорию чисел, комбинаторику, решета и оптимизации.'
    },
    {
      id: 'arch-aoc',
      name: 'Advent of Code',
      category: 'Онлайн-судьи',
      lang: 'EN',
      url: 'https://adventofcode.com/',
      description: 'Ежегодная серия из 25 ярких алгоритмических головоломок — отлично тренирует скорость реализации и парсинг.'
    },
    {
      id: 'arch-leetcode',
      name: 'LeetCode Problemset',
      category: 'Онлайн-судьи',
      lang: 'EN',
      url: 'https://leetcode.com/problemset/',
      description: 'Крупнейшая база задач для технических алгоритмических собеседований и регулярных еженедельных контестов.'
    },
    {
      id: 'arch-topcoder',
      name: 'TopCoder',
      category: 'Онлайн-судьи',
      lang: 'EN',
      url: 'https://www.topcoder.com/',
      description: 'Легендарная площадка классических SRM-раундов и алгоритмических статей по ДП, играм и геометрии.'
    },
    {
      id: 'arch-uva',
      name: 'UVa Online Judge',
      category: 'Онлайн-судьи',
      lang: 'EN',
      url: 'https://onlinejudge.org/',
      description: 'Исторический архив тысяч задач ICPC, положенный в основу серии книг Competitive Programming (Halim).'
    },
    {
      id: 'arch-icpc-live',
      name: 'ICPC Live Archive Mirror',
      category: 'Официальные архивы',
      lang: 'EN',
      url: 'https://icpcarchive.github.io/',
      description: 'Открытое зеркало условий и задач региональных этапов ICPC прошлых лет со всех континентов.'
    },
    {
      id: 'arch-joi',
      name: 'JOI (Japanese Olympiad in Informatics)',
      category: 'Официальные архивы',
      lang: 'EN / JP',
      url: 'https://www.ioi-jp.org/',
      description: 'Официальный архив Японской олимпиады по информатике (JOI & JOI Open) — один из лучших источников задач уровня IOI.'
    },
    {
      id: 'arch-egoi',
      name: 'EGOI (European Girls OI)',
      category: 'Официальные архивы',
      lang: 'EN',
      url: 'https://egoi.org/',
      description: 'Официальный архив Европейской олимпиады по информатике среди девушек с качественными задачами и разборами.'
    },
    {
      id: 'arch-olympiads-ru',
      name: 'Olympiads.ru',
      category: 'Официальные архивы',
      lang: 'RU',
      url: 'https://olympiads.ru/',
      description: 'Крупнейший исторический русскоязычный портал школьных олимпиад: архивы ВсОШ, МОШ, Всесиба и сборов.'
    },
    {
      id: 'arch-algocode',
      name: 'AlgoCode (Кружки и сборы)',
      category: 'Учебники и курсы',
      lang: 'RU',
      url: 'https://algocode.ru/',
      description: 'Открытые материалы, лекции, конспекты и планы занятий московских алгоритмических кружков и сборов к ВсОШ.'
    },
    {
      id: 'arch-rucode',
      name: 'RuCode Festival',
      category: 'Учебники и курсы',
      lang: 'RU',
      url: 'https://rucode.net/',
      description: 'Всероссийский фестиваль и бесплатные онлайн-курсы по алгоритмическому программированию от ведущих вузов.'
    },
    {
      id: 'arch-ecnerwala',
      name: 'ecnerwala / cp-book (GitHub)',
      category: 'Книги и справочники',
      lang: 'EN',
      url: 'https://github.com/ecnerwala/cp-book',
      description: 'Чистейшая современная C++20 библиотека чемпиона мира ICPC Andrew He: потоки, суффиксные структуры, FFT и геометрия.'
    },
    {
      id: 'arch-benq',
      name: 'Benq / cp-notebook (GitHub)',
      category: 'Книги и справочники',
      lang: 'EN',
      url: 'https://github.com/bqi343/cp-notebook',
      description: 'Знаменитый справочник двукратного победителя IOI Benjamin Qi с выверенными реализациями и ссылками на тесты.'
    },
    {
      id: 'arch-shohag',
      name: 'ShahjalalShohag / code-library',
      category: 'Книги и справочники',
      lang: 'EN',
      url: 'https://github.com/ShahjalalShohag/code-library',
      description: 'Огромный структурированный репозиторий из 200+ готовых алгоритмов C++ от базовых до уровня ICPC Finals.'
    },
    {
      id: 'arch-visualgo',
      name: 'VisuAlgo',
      category: 'Инструменты и трекеры',
      lang: 'EN',
      url: 'https://visualgo.net/en',
      description: 'Пошаговая анимация работы деревьев отрезков, АВЛ/красно-чёрных деревьев, графов, потоков и сортировок.'
    },
    {
      id: 'arch-geogebra',
      name: 'GeoGebra Geometry',
      category: 'Инструменты и трекеры',
      lang: 'RU / EN',
      url: 'https://www.geogebra.org/geometry',
      description: 'Интерактивный геометрический редактор: окружности, касательные, выпуклые оболочки и проверка гипотез.'
    }
  );

  // 34 дополнительных термина (итого ровно 100!)
  D.terms.push(
    {
      id: 'diff-array',
      term: 'Разностный массив (Difference Array)',
      category: 'Структуры данных',
      short: 'Прибавление на отрезке $[l, r]$ за $O(1)$ через две точки.',
      details: R`Для добавления $+d$ на $[l, r]$ делаем <code>diff[l] += d; diff[r+1] -= d;</code>. После всех обновлений итоговый массив восстанавливается одним проходом префиксных сумм.`
    },
    {
      id: 'pref-2d',
      term: '2D префиксные суммы',
      category: 'Структуры данных',
      short: 'Сумма на любом подпрямоугольнике матрицы за $O(1)$.',
      details: R`После предподсчёта $P[i][j] = A[i][j] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]$ сумма на $[x_1..x_2] \times [y_1..y_2]$ считается по формуле включений-исключений.`
    },
    {
      id: 'monotonic-stack',
      term: 'Монотонный стек и дек',
      category: 'Структуры данных',
      short: 'Ближайший меньший элемент и минимум в скользящем окне за $O(N)$.',
      details: R`Каждый элемент попадает в стек/дек и удаляется из него ровно один раз, давая строго линейную амортизированную сложность $O(N)$.`
    },
    {
      id: 'pbds',
      term: 'Policy-Based Data Structures (ordered_set)',
      category: 'Структуры данных',
      short: 'Встроенное в GCC дерево с поиском $k$-го элемента за $O(\log N)$.',
      details: R`Из <code>&lt;ext/pb_ds/assoc_container.hpp&gt;</code> даёт <code>find_by_order(k)</code> и <code>order_of_key(x)</code> без написания собственного декартова дерева.`
    },
    {
      id: 'cdq-dc',
      term: 'CDQ Divide & Conquer',
      category: 'ДП и алгоритмы',
      short: 'Разделяй и властвуй по времени для 3D-доминирования за $O(N \log^2 N)$.',
      details: R`Рекурсивно учитывает влияние обновлений левой половины $[l, m]$ на запросы правой половины $[m+1, r]$, избавляя от 2D-дерева отрезков.`
    },
    {
      id: 'dnc-dp',
      term: 'Divide & Conquer DP Optimization',
      category: 'ДП и алгоритмы',
      short: 'Оптимизация разбиения на $K$ отрезков с $O(KN^2)$ до $O(KN \log N)$.',
      details: R`Применима, когда оптимальная точка разреза $\text{opt}(k, i)$ монотонна по $i$ (например, при выполнении неравенства четырёхугольника).`
    },
    {
      id: 'knuth-opt',
      term: 'Оптимизация Кнута (Knuth Optimization)',
      category: 'ДП и алгоритмы',
      short: 'Ускорение ДП по подотрезкам с $O(N^3)$ до $O(N^2)$.',
      details: R`Работает для $dp[l][r] = \min_{l \le k < r}(dp[l][k] + dp[k+1][r]) + C(l, r)$, если $\text{opt}[l][r-1] \le \text{opt}[l][r] \le \text{opt}[l+1][r]$.`
    },
    {
      id: 'alien-trick',
      term: 'WQS Binary Search (Aliens Trick)',
      category: 'ДП и алгоритмы',
      short: 'Снятие ограничения «ровно $K$ отрезков» через штраф $\lambda$.',
      details: R`Если ответ выпукл по $K$, вместо состояния $dp[i][k]$ делаем бинпоиск по штрафу $\lambda$ за каждый выбранный отрезок, ускоряя $O(NK)$ до $O(N \log C)$.`
    },
    {
      id: 'regret-greedy',
      term: 'Жадность с откатом (Slope / Regret Greedy)',
      category: 'ДП и алгоритмы',
      short: 'Выбор элементов с правом отменить худший выбор через кучу.',
      details: R`При нарушении инварианта (например, $hp < 0$ или дедлайн) извлекаем самый невыгодный элемент из <code>priority_queue</code>.`
    },
    {
      id: 'parallel-bs',
      term: 'Параллельный бинарный поиск',
      category: 'ДП и алгоритмы',
      short: 'Одновременный бинпоиск по времени для $Q$ запросов за $O((N+Q)\log N)$.',
      details: R`Вместо $Q$ независимых проходов по всем событиям группируем запросы по текущему <code>mid</code> и симулируем события за один проход на уровень.`
    },
    {
      id: 'mincost-maxflow',
      term: 'Поток минимальной стоимости (Min-Cost Max-Flow)',
      category: 'Графы',
      short: 'Максимальный поток с минимальной суммой $\sum f_e \cdot \text{cost}_e$.',
      details: R`Ищется повторным поиском кратчайших путей в остаточной сети с потенциалами Джонсона и алгоритмом Дейкстры.`
    },
    {
      id: '2sat',
      term: '2-SAT (Выполнимость 2-КНФ)',
      category: 'Графы',
      short: 'Решение системы условий вида $(x \lor y)$ за $O(N + M)$.',
      details: R`Каждое $(x \lor y)$ превращается в два импликационных ребра $\neg x \to y$ и $\neg y \to x$. Решение существует $\iff$ ни одна переменная $x$ не лежит в одной КСС с $\neg x$.`
    },
    {
      id: 'biconnected',
      term: 'Рёберная и вершинная двусвязность',
      category: 'Графы',
      short: 'Компоненты графа без мостов (дерево мостов) или без точек сочленения.',
      details: R`Сжатие компонент рёберной двусвязности даёт дерево (bridge tree), на котором легко решать задачи про добавление рёбер.`
    },
    {
      id: 'virtual-tree',
      term: 'Сжатое (виртуальное) дерево',
      category: 'Графы',
      short: 'Поддерево из $k$ выделенных вершин и их LCA размера $\le 2k$.',
      details: R`Сортируем выделенные вершины по <code>tin</code>, добавляем LCA соседних и строим стек за $O(k \log k)$ — позволяет запускать ДП на дереве по каждому запросу.`
    },
    {
      id: 'spfa',
      term: 'SPFA (Shortest Path Faster Algorithm)',
      category: 'Графы',
      short: 'Очередная модификация Беллмана–Форда для графов с отрицательными весами.',
      details: R`На случайных графах работает почти линейно, но на специальных анти-тестах деградирует до $O(NM)$ — осторожно на Codeforces!`
    },
    {
      id: 'kruskal-rt',
      term: 'Kruskal Reconstruction Tree (DSU Reachability Tree)',
      category: 'Графы',
      short: 'Дерево слияний Крускала, сводящее запросы «путь с весом $\le w$» к поддереву.',
      details: R`При каждом объединении компонент $A$ и $B$ ребром веса $w$ создаётся новый узел-родитель с весом $w$, что позволяет отвечать на запросы онлайн через двоичные подъёмы.`
    },
    {
      id: 'manacher',
      term: 'Алгоритм Манакера (Manacher)',
      category: 'Математика и строки',
      short: 'Находит максимальные палиндромы с центром в каждой позиции за $O(N)$.',
      details: R`Использует симметрию внутри самого правого найденного палиндрома $[l, r]$ по аналогии с Z-функцией.`
    },
    {
      id: 'suffix-automaton',
      term: 'Суффиксный автомат (SAM)',
      category: 'Математика и строки',
      short: 'Минимальный ДКА, принимающий все суффиксы строки ($\le 2N$ состояний).',
      details: R`Строится онлайн за $O(N)$. Решает задачи на число различных подстрок, $k$-ю подстроку и наибольшую общую подстроку нескольких строк.`
    },
    {
      id: 'eertree',
      term: 'Дерево палиндромов (Eertree)',
      category: 'Математика и строки',
      short: 'Автомат всех уникальных палиндромных подстрок (их не более $N$).',
      details: R`Строится онлайн за $O(N)$ с суффиксными ссылками на максимальный собственный палиндром-суффикс.`
    },
    {
      id: 'mobius',
      term: 'Функция Мёбиуса $\mu(n)$ и обращение',
      category: 'Математика и строки',
      short: 'Инструмент для задач с условием $\gcd(a, b) = 1$.',
      details: R`Ключевое тождество: $[n = 1] = \sum_{d \mid n} \mu(d)$, позволяющее менять порядок суммирования и сводить пары взаимно простых чисел к кратным $d$.`
    },
    {
      id: 'gauss-elim',
      term: 'Метод Гаусса и XOR-базис',
      category: 'Математика и строки',
      short: 'Решение СЛАУ за $O(N^3)$ и линейный базис в $\mathbb{F}_2$ за $O(N \log C)$.',
      details: R`XOR-базис из $B \le 60$ векторов за $O(B)$ отвечает, можно ли получить заданный XOR подмножеством чисел и какой XOR максимален.`
    },
    {
      id: 'matrix-exp',
      term: 'Возведение матрицы в степень',
      category: 'Математика и строки',
      short: 'Вычисление $N$-го члена линейной рекурренты за $O(D^3 \log N)$.',
      details: R`Позволяет решать задачи на число путей длины $10^{18}$ в маленьком графе ($D \le 100$) или линейные ДП с огромным числом шагов.`
    },
    {
      id: 'lucas',
      term: 'Теорема Люка (Lucas Theorem)',
      category: 'Математика и строки',
      short: 'Вычисление $\binom{n}{k} \bmod p$ при маленьком простом $p$.',
      details: R`Разбивает $n$ и $k$ в системе счисления по основанию $p$: $\binom{n}{k} \equiv \prod \binom{n_i}{k_i} \pmod p$.`
    },
    {
      id: 'minkowski',
      term: 'Сумма Минковского выпуклых многоугольников',
      category: 'Математика и строки',
      short: 'Множество $\{a + b \mid a \in P, b \in Q\}$ строится за $O(|P| + |Q|)$.',
      details: R`Слиянием отсортированных по углу векторов-сторон $P$ и $Q$ позволяет находить минимальное расстояние между двумя выпуклыми многоугольниками.`
    },
    {
      id: 'rotating-calipers',
      term: 'Вращающиеся калиперы (Rotating Calipers)',
      category: 'Математика и строки',
      short: 'Диаметр выпуклого многоугольника и минимальный объемлющий прямоугольник за $O(N)$.',
      details: R`Два указателя противоположных опорных прямых обходят выпуклую оболочку за один линейный проход.`
    },
    {
      id: 'half-plane',
      term: 'Пересечение полуплоскостей',
      category: 'Математика и строки',
      short: 'Выпуклая область, удовлетворяющая $N$ линейным неравенствам, за $O(N \log N)$.',
      details: R`Полуплоскости сортируются по полярному углу нормали и поддерживаются в деке.`
    },
    {
      id: 'ub',
      term: 'Undefined Behavior (UB)',
      category: 'Асимптотика и база',
      short: 'Неопределённое поведение в C++ (переполнение signed int, выход за границы).',
      details: R`Компилятор с <code>-O2</code> имеет право «оптимизировать» код с UB самым непредсказуемым образом. Ловится локально флагом <code>-fsanitize=address,undefined</code>.`
    },
    {
      id: 'anti-hash',
      term: 'Анти-хеш / Взлом unordered_map',
      category: 'Асимптотика и база',
      short: 'Специальный тест, превращающий <code>unordered_map</code> в $O(N^2)$.',
      details: R`В GCC стандартный <code>std::hash&lt;int&gt;</code> — тождественная функция! Для защиты на Codeforces добавляйте кастомный <code>splitmix64</code>-хешер с <code>steady_clock</code>.`
    },
    {
      id: 'pragmas',
      term: 'Прагмы и автовекторизация (SIMD/AVX2)',
      category: 'Асимптотика и база',
      short: 'Ускорение простых циклов в 4–8 раз за счёт векторных инструкций CPU.',
      details: R`<code>#pragma GCC target("avx2")</code> и чистые циклы без ветвлений позволяют прогнать $10^9$ простых операций за 1–2 секунды.`
    },
    {
      id: 'bit-header',
      term: 'Заголовок <bit> в C++20',
      category: 'Асимптотика и база',
      short: 'Стандартные кроссплатформенные битовые функции: popcount, bit_width, countr_zero.',
      details: R`Заменяет GCC-специфичные <code>__builtin_popcount</code> и <code>__builtin_clz</code> безопасными функциями C++20 для беззнаковых типов.`
    },
    {
      id: 'icpc-penalty',
      term: 'Штрафное время ICPC',
      category: 'Контесты и вердикты',
      short: 'Сумма минут сдачи задач + 20 минут за каждую неудачную попытку.',
      details: R`На ICPC побеждает команда с большим числом решённых задач, а при равенстве — с меньшим штрафом. Неудачные посылки по нерешённой задаче в штраф не идут.`
    },
    {
      id: 'ioi-subtasks',
      term: 'Подзадачи (Subtasks) на IOI и ВсОШ',
      category: 'Контесты и вердикты',
      short: 'Частичные баллы (0–100) за решения для ограниченных классов тестов.',
      details: R`Даже если полное решение на 100 баллов не придумалось, грамотный перебор или спецслучай ($N \le 20$, дерево-бамбук) часто приносит 30–60 решающих баллов.`
    },
    {
      id: 'upsolving',
      term: 'Дорешивание (Upsolving)',
      category: 'Контесты и вердикты',
      short: 'Главный двигатель роста: разбор +1/+2 задач после каждого контеста.',
      details: R`Решение задач чуть выше текущего рейтинга (на +200..+300 пунктов) после раунда даёт в разы больший прогресс, чем десятки лёгких задач.`
    },
    {
      id: 'testlib',
      term: 'testlib.h (Чекеры и валидаторы)',
      category: 'Контесты и вердикты',
      short: 'Стандартная библиотека Майка Мирзаянова для создания задач в Polygon.',
      details: R`Обеспечивает строгий парсинг тестов, генерацию воспроизводимых случайных данных <code>rnd.next()</code> и проверку неоднозначных ответов.`
    }
  );

  // 10 новых подробных конспектов (итого 30!)
  D.notes.push(
    {
      id: 'prefix-diff-arrays',
      title: 'Префиксные суммы (1D/2D) и разностные массивы',
      topic: 'Структуры данных',
      level: 'База',
      readTime: '7 мин',
      summary: 'Самые частые линейные приёмы олимпиад: ответы на суммы на отрезках и подматрицах за O(1) и массовые прибавления за O(1).',
      sections: [
        {
          heading: '1D и 2D префиксные суммы',
          html: R`<p>Для массива $a[0 \dots n-1]$ строим $p[i + 1] = p[i] + a[i]$ ($p[0] = 0$). Сумма на полуинтервале $[l, r)$ равна $p[r] - p[l]$ за $O(1)$.</p>
<p>В 2D-матрице $P[i][j]$ хранит сумму в прямоугольнике $[0..i) \times [0..j)$. Сумма на $[r_1, r_2) \times [c_1, c_2)$ вычисляется за $O(1)$:</p>
<p>$$\text{sum} = P[r_2][c_2] - P[r_1][c_2] - P[r_2][c_1] + P[r_1][c_1]$$</p>`
        },
        {
          heading: 'Разностный массив (Офлайн-обновления на отрезках)',
          html: R`<p>Если нужно $Q$ раз прибавить $d$ ко всем элементам отрезка $[l, r]$ и только в конце узнать массив, делаем <code>diff[l] += d; diff[r + 1] -= d;</code>. После всех запросов берём префиксную сумму <code>diff</code>. Для 2D-прибавления на прямоугольнике меняются 4 угла!</p>`,
          code: R`struct Pref2D {
    vector<vector<long long>> p;
    Pref2D(const vector<vector<int>>& a) {
        int n = static_cast<int>(a.size());
        int m = n ? static_cast<int>(a[0].size()) : 0;
        p.assign(n + 1, vector<long long>(m + 1, 0));
        for (int i = 0; i < n; ++i)
            for (int j = 0; j < m; ++j)
                p[i + 1][j + 1] = a[i][j] + p[i][j + 1] + p[i + 1][j] - p[i][j];
    }
    // полуинтервал [r1, r2) x [c1, c2)
    long long query(int r1, int c1, int r2, int c2) const {
        return p[r2][c2] - p[r1][c2] - p[r2][c1] + p[r1][c1];
    }
};`
        },
        {
          heading: 'Сумма, равная K, через map префиксных сумм',
          html: R`<p>Число подотрезков с суммой $K$ (в том числе при отрицательных элементах!) ищется за $O(N \log N)$: в <code>map&lt;long long, int&gt; cnt</code> храним, сколько раз встречалась каждая префиксная сумма <code>pref</code>, и на шаге $i$ прибавляем <code>cnt[pref - K]</code>.</p>`
        },
        {
          heading: 'Типичные ошибки',
          html: R`<p>Забытая база <code>cnt[0] = 1</code> при подсчёте подотрезков с суммой $K$, а также выход <code>r + 1</code> за границу разностного массива (выделяйте размер $N + 2$).</p>`
        }
      ],
      related: ['cf295a-greg-and-array', 'cf466c-number-of-ways', 'cf474d-flowers']
    },
    {
      id: 'two-pointers-sliding',
      title: 'Два указателя, скользящее окно и монотонный стек',
      topic: 'Бинпоиск и жадность',
      level: 'База / Олимпиадный стандарт',
      readTime: '8 мин',
      summary: 'Как снижать квадрат O(N^2) до линейного O(N): сдвиг границ окна, ближайший меньший элемент и минимум на всех отрезках длины K.',
      sections: [
        {
          heading: 'Критерий применимости двух указателей',
          html: R`<p>Если свойство «хорошего» отрезка $[l, r]$ наследуется любым его подотрезком (например, сумма $\le T$ при $a_i \ge 0$ или не более $K$ различных чисел), то оптимальное $l(r)$ не убывает с ростом $r$. Значит $l$ и $r$ двигаются только вправо — суммарно $O(N)$ шагов.</p>`
        },
        {
          heading: 'Монотонный стек (Ближайший меньший слева/справа)',
          html: R`<p>Поддерживаем стек индексов со строго возрастающими значениями $a[\text{idx}]$. Перед добавлением $i$ выкидываем из стека все элементы $\ge a[i]$ — вершина стека окажется ближайшим строго меньшим слева. Классическое применение: наибольший прямоугольник в гистограмме за $O(N)$.</p>`
        },
        {
          heading: 'Минимум в скользящем окне длины K за O(N)',
          html: R`<p>Храним в <code>deque</code> индексы с возрастающими значениями; старые индексы с $\le i - k$ выкидываем спереди, а бесполезные большие сзади:</p>`,
          code: R`vector<int> sliding_window_min(const vector<int>& a, int k) {
    int n = static_cast<int>(a.size());
    deque<int> dq;
    vector<int> res;
    for (int i = 0; i < n; ++i) {
        while (!dq.empty() && a[dq.back()] >= a[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();
        if (i >= k - 1) res.push_back(a[dq.front()]);
    }
    return res;
}`
        },
        {
          heading: 'Типичные ошибки',
          html: R`<p>Применение двух указателей к массиву с <strong>отрицательными числами</strong> (сумма перестаёт быть монотонной!). В таком случае используйте <code>map</code>/Фенвик или монотонный дек по префиксным суммам.</p>`
        }
      ],
      related: ['cf279b-books']
    },
    {
      id: 'bitwise-tricks',
      title: 'Битовые операции, <bit> в C++20 и ДП по подмаскам',
      topic: 'ДП',
      level: 'Олимпиадный стандарт',
      readTime: '9 мин',
      summary: 'Полный арсенал битовых трюков, перебор всех подмасок за O(3^N) и классическое ДП по битмаскам (Задача коммивояжёра).',
      sections: [
        {
          heading: 'Ключевые битовые формулы и C++20 <bit>',
          html: R`<ul>
<li><code>x &amp; -x</code> — выделяет младший единичный бит; <code>x &amp; (x - 1)</code> — сбрасывает его.</li>
<li><code>x | (x + 1)</code> — включает младший нулевой бит (используется в CF 484A).</li>
<li><code>popcount(u)</code>, <code>countr_zero(u)</code>, <code>bit_width(u)</code> — стандартные функции C++20 для <code>unsigned</code>.</li>
<li><strong>Осторожно:</strong> <code>1 &lt;&lt; 31</code> — UB для <code>int</code>! Для масок $> 30$ бит всегда пишите <code>1ULL &lt;&lt; i</code>.</li>
</ul>`
        },
        {
          heading: 'Перебор всех подмасок всех масок за O(3^N)',
          html: R`<p>Цикл <code>for (int sub = mask; sub &gt; 0; sub = (sub - 1) &amp; mask)</code> посещает строго подмаски числа <code>mask</code> в порядке убывания. Суммарно по всем $2^N$ маскам выполняется ровно $3^N$ итераций (при $N \le 15$ это $1.4 \cdot 10^7$).</p>`
        },
        {
          heading: 'ДП по маскам: кратчайший гамильтонов путь (TSP)',
          html: R`<p>Пусть $dp[\text{mask}][v]$ — минимальный вес пути, посетившего вершины множества <code>mask</code> и закончившегося в $v$. Сложность $O(N^2 \cdot 2^N)$ для $N \le 20$:</p>`,
          code: R`long long tsp_min_path(const vector<vector<long long>>& dist) {
    const long long INF = 4e18;
    int n = static_cast<int>(dist.size());
    int full = 1 << n;
    vector<vector<long long>> dp(full, vector<long long>(n, INF));
    for (int i = 0; i < n; ++i) dp[1 << i][i] = 0;

    for (int mask = 1; mask < full; ++mask) {
        for (int v = 0; v < n; ++v) {
            if (dp[mask][v] == INF) continue;
            for (int to = 0; to < n; ++to) {
                if (!(mask & (1 << to))) {
                    int nmask = mask | (1 << to);
                    dp[nmask][to] = min(dp[nmask][to], dp[mask][v] + dist[v][to]);
                }
            }
        }
    }
    return *min_element(dp[full - 1].begin(), dp[full - 1].end());
}`
        },
        {
          heading: 'Приоритет операторов в C++',
          html: R`<p>У битовых <code>&amp;</code>, <code>|</code>, <code>^</code> приоритет <strong>ниже</strong>, чем у <code>==</code> и <code>!=</code>! Выражение <code>mask &amp; 1 == 0</code> разбирается как <code>mask &amp; (1 == 0)</code>! Всегда ставьте скобки: <code>(mask &amp; 1) == 0</code>.</p>`
        }
      ],
      related: ['cf484a-bits', 'cf165e-compatible']
    },
    {
      id: 'dp-intervals-profile',
      title: 'ДП по подотрезкам и ДП по изломанному профилю',
      topic: 'ДП',
      level: 'Продвинутый',
      readTime: '10 мин',
      summary: 'Динамика на интервалах [l, r] (перемножение матриц, удаление символов, палиндромы) и замощение сетки N x M доминошками за O(NM 2^N).',
      sections: [
        {
          heading: 'ДП по подотрезкам (Interval DP)',
          html: R`<p>Состояние $dp[l][r]$ — оптимальный ответ на отрезке $[l, r]$. Внешний цикл <strong>обязан</strong> идти по длине отрезка <code>len = 2..n</code>, чтобы к моменту вычисления $[l, r]$ все меньшие подотрезки уже были посчитаны:</p>
<p>$$dp[l][r] = \min_{l \le k < r} \bigl(dp[l][k] + dp[k + 1][r] + \text{cost}(l, r)\bigr)$$</p>`
        },
        {
          heading: 'ДП по изломанному профилю (Broken Profile DP)',
          html: R`<p>Для подсчёта замощений доски $N \times M$ ($N \le 12$, $M \le 100$) доминошками $1 \times 2$ перебираем клетки по одной (по столбцам сверху вниз) и храним битовую маску «профиля» — какие $N$ клеток границы уже заняты. На каждую клетку выполняется $O(1)$ переходов вместо $O(2^N)$, итого $O(N M \cdot 2^N)$!</p>`,
          code: R`long long count_domino_tilings(int n, int m) {
    int full = 1 << n;
    vector<long long> dp(full, 0), ndp(full, 0);
    dp[0] = 1;
    for (int col = 0; col < m; ++col) {
        for (int row = 0; row < n; ++row) {
            fill(ndp.begin(), ndp.end(), 0);
            for (int mask = 0; mask < full; ++mask) {
                if (!dp[mask]) continue;
                if (mask & (1 << row)) {
                    ndp[mask ^ (1 << row)] += dp[mask];
                } else {
                    // Горизонтальная доминошка вправо
                    ndp[mask | (1 << row)] += dp[mask];
                    // Вертикальная доминошка вниз
                    if (row + 1 < n && !(mask & (1 << (row + 1)))) {
                        ndp[mask | (1 << (row + 1))] += dp[mask];
                    }
                }
            }
            swap(dp, ndp);
        }
    }
    return dp[0];
}`
        },
        {
          heading: 'Сложность',
          html: R`<p>ДП по подотрезкам: $O(N^3)$ времени и $O(N^2)$ памяти (с оптимизацией Кнута — $O(N^2)$). ДП по профилю: $O(NM \cdot 2^N)$ времени и $O(2^N)$ памяти.</p>`
        },
        {
          heading: 'Где встречается',
          html: R`<p>Задачи на склейку камней, скобочные выражения, подсчёт палиндромных подпоследовательностей, а также замощения на узких полях $N \le 12$.</p>`
        }
      ],
      related: ['cf543a-writing-code', 'ioi1994-triangle']
    },
    {
      id: 'dp-optimizations',
      title: 'Оптимизации ДП: Convex Hull Trick, Ли Чао и D&C DP',
      topic: 'ДП',
      level: 'IOI / ICPC Finals',
      readTime: '11 мин',
      summary: 'Как ускорять квадратичное ДП до O(N log N): линейная оболочка прямых, Дерево Ли Чао для произвольных запросов и монотонность точки разреза.',
      sections: [
        {
          heading: 'Когда возникает Convex Hull Trick (CHT)',
          html: R`<p>Если переход ДП можно переписать в виде:</p>
<p>$$dp[i] = \min_{j < i} \bigl(\underbrace{k_j}_{\text{зависит от } j} \cdot \underbrace{x_i}_{\text{зависит от } i} + \underbrace{b_j}_{\text{зависит от } j}\bigr) + C_i$$</p>
<p>то каждый предыдущий индекс $j$ задаёт прямую $y = k_j x + b_j$, а вычисление $dp[i]$ — это минимум семейства прямых в точке $x_i$.</p>`
        },
        {
          heading: 'Дерево Ли Чао (Li Chao Tree)',
          html: R`<p>Если наклоны $k_j$ и точки $x_i$ не монотонны, вместо сложной динамической оболочки <code>LineContainer</code> проще всего за 20 строк написать <strong>дерево Ли Чао</strong> над областью координат $[L, R]$: в каждой вершине хранится одна прямая, лучшая в середине $m$. Время добавления и запроса — $O(\log(R - L))$.</p>`,
          code: R`struct LiChao {
    struct Line {
        long long k = 0, b = 4e18;
        long long eval(long long x) const { return k * x + b; }
    };
    int n;
    vector<Line> tree;
    LiChao(int max_x) : n(max_x), tree(4 * max_x + 4) {}

    void add_line(Line nw, int v, int l, int r) {
        int m = (l + r) / 2;
        bool left = nw.eval(l) < tree[v].eval(l);
        bool mid = nw.eval(m) < tree[v].eval(m);
        if (mid) swap(tree[v], nw);
        if (r - l == 1) return;
        if (left != mid) add_line(nw, 2 * v, l, m);
        else add_line(nw, 2 * v + 1, m, r);
    }

    long long query(int x, int v, int l, int r) const {
        long long res = tree[v].eval(x);
        if (r - l == 1) return res;
        int m = (l + r) / 2;
        if (x < m) return min(res, query(x, 2 * v, l, m));
        return min(res, query(x, 2 * v + 1, m, r));
    }
};`
        },
        {
          heading: 'Divide & Conquer DP Optimization',
          html: R`<p>Для разбиения массива на $K$ блоков с переходом $dp[k][i] = \min_{j < i}(dp[k-1][j] + W(j+1, i))$, если $\text{opt}[k][i] \le \text{opt}[k][i+1]$, рекурсивно считаем $dp[k][mid]$ перебором $j \in [opt_L, opt_R]$, а затем спускаемся в левую и правую половины. Сложность падает с $O(KN^2)$ до $O(KN \log N)$.</p>`
        },
        {
          heading: 'Проверка монотонности перед реализацией',
          html: R`<p>На контесте не обязательно тратить полчаса на строгое доказательство: напишите наивный квадрат на маленьких случайных тестах и проверьте программой, что <code>opt[i] &lt;= opt[i + 1]</code>!</p>`
        }
      ],
      related: ['cf455a-boredom', 'cf543a-writing-code']
    },
    {
      id: 'mo-sqrt-decomp',
      title: 'Корневая декомпозиция (Sqrt) и алгоритм Мо',
      topic: 'Структуры данных',
      level: 'Продвинутый',
      readTime: '9 мин',
      summary: 'Разбиение на блоки размера sqrt(N), тяжёлые/лёгкие вершины и сортировка статических запросов алгоритмом Мо за O((N+Q) sqrt(N)).',
      sections: [
        {
          heading: 'Идея корневой декомпозиции',
          html: R`<p>Разделим массив длины $N$ на блоки длины $B \approx \sqrt{N}$. Обновление внутри блока и хранение агрегата блока стоят $O(1)$ или $O(B)$, а запрос по отрезку покрывает не более $N / B$ целых блоков и $2B$ граничных элементов — итого $O(\sqrt{N})$.</p>`
        },
        {
          heading: 'Алгоритм Мо (Mo’s Algorithm)',
          html: R`<p>Пусть даны $Q$ <strong>офлайн-запросов</strong> $[l, r]$ на статическом массиве, и мы умеем поддерживать ответ при добавлении/удалении одного элемента на границе за $O(1)$ (например, число уникальных элементов или сумму $c_x^2 \cdot x$).</p>
<p>Сортируем запросы по паре <code>(l / B, (l / B) &amp; 1 ? -r : r)</code> (зигзагообразный порядок ускоряет работу вдвое!). Левый указатель двигается суммарно $O(Q B)$, правый внутри каждого блока — $O(N)$, итого $O((N + Q)\sqrt{N})$.</p>`,
          code: R`struct Query {
    int l, r, idx;
};

vector<int> mo_distinct(const vector<int>& a, vector<Query> qs, int max_val) {
    int n = static_cast<int>(a.size());
    int B = max(1, static_cast<int>(sqrt(n)));
    sort(qs.begin(), qs.end(), [B](const Query& x, const Query& y) {
        int bx = x.l / B, by = y.l / B;
        if (bx != by) return bx < by;
        return (bx & 1) ? (x.r > y.r) : (x.r < y.r);
    });

    vector<int> cnt(max_val + 1, 0), ans(qs.size());
    int cur_l = 0, cur_r = -1, distinct = 0;
    auto add = [&](int idx) { if (++cnt[a[idx]] == 1) ++distinct; };
    auto rem = [&](int idx) { if (--cnt[a[idx]] == 0) --distinct; };

    for (const auto& q : qs) {
        while (cur_l > q.l) add(--cur_l);
        while (cur_r < q.r) add(++cur_r);
        while (cur_l < q.l) rem(cur_l++);
        while (cur_r > q.r) rem(cur_r--);
        ans[q.idx] = distinct;
    }
    return ans;
}`
        },
        {
          heading: 'Порядок 4 циклов while в Мо',
          html: R`<p><strong>Критично!</strong> Всегда сначала <strong>расширяйте</strong> отрезок (<code>--cur_l</code> и <code>++cur_r</code>) и только потом <strong>сужайте</strong> (<code>cur_l++</code> и <code>cur_r--</code>). Иначе при переходе к непересекающемуся запросу <code>cur_l</code> обгонит <code>cur_r</code> и счётчики могут уйти в минус.</p>`
        },
        {
          heading: 'Sqrt-эвристика на графах и строках',
          html: R`<p>Если сумма длин строк $\le S$, то различных длин не более $\sqrt{2S}$. В графе с $M$ рёбрами вершин со степенью $> \sqrt{M}$ не более $2\sqrt{M}$ (подсчёт треугольников в графе за $O(M\sqrt{M})$).</p>`
        }
      ],
      related: ['cf61e-enemy-is-weak', 'cf380c-brackets']
    },
    {
      id: 'treap-implicit',
      title: 'Декартово дерево (Treap) с явным и неявным ключом',
      topic: 'Структуры данных',
      level: 'IOI / ICPC Finals',
      readTime: '11 мин',
      summary: 'Рандомизированное сбалансированное дерево через split/merge: вставка/удаление в середину массива и разворот произвольного подотрезка за O(log N).',
      sections: [
        {
          heading: 'Устройство Treap (Tree + Heap)',
          html: R`<p>Каждый узел хранит ключ $x$ (свойство бинарного дерева поиска) и случайный приоритет $y$ (свойство кучи). Из-за случайности приоритетов математическое ожидание высоты дерева равно $O(\log N)$ без единого сложного поворота (как в RB/AVL).</p>`
        },
        {
          heading: 'Неявный ключ (Implicit Treap)',
          html: R`<p>Вместо явного ключа $x$ храним размер поддерева <code>sz</code> — индекс элемента определяется динамически размером левого поддерева. Это даёт «супер-массив», который за $O(\log N)$ умеет вставлять/удалять в любую позицию, циклически сдвигать кусок, считать сумму и <strong>разворачивать</strong> любой подотрезок $[l, r]$ через ленивый флаг <code>rev</code>!</p>`,
          code: R`struct TreapNode {
    int val, prio, sz = 1;
    long long sum;
    bool rev = false;
    TreapNode *l = nullptr, *r = nullptr;
    TreapNode(int v, int p) : val(v), prio(p), sum(v) {}
};

int get_sz(TreapNode* t) { return t ? t->sz : 0; }
long long get_sum(TreapNode* t) { return t ? t->sum : 0; }

void pull(TreapNode* t) {
    if (!t) return;
    t->sz = 1 + get_sz(t->l) + get_sz(t->r);
    t->sum = t->val + get_sum(t->l) + get_sum(t->r);
}

void push(TreapNode* t) {
    if (t && t->rev) {
        swap(t->l, t->r);
        if (t->l) t->l->rev ^= true;
        if (t->r) t->r->rev ^= true;
        t->rev = false;
    }
}

void split(TreapNode* t, int k, TreapNode*& a, TreapNode*& b) {
    if (!t) { a = b = nullptr; return; }
    push(t);
    if (get_sz(t->l) >= k) {
        split(t->l, k, a, t->l);
        b = t;
    } else {
        split(t->r, k - get_sz(t->l) - 1, t->r, b);
        a = t;
    }
    pull(t);
}

TreapNode* merge(TreapNode* a, TreapNode* b) {
    if (!a || !b) return a ? a : b;
    push(a); push(b);
    if (a->prio > b->prio) {
        a->r = merge(a->r, b);
        pull(a);
        return a;
    } else {
        b->l = merge(a, b->l);
        pull(b);
        return b;
    }
}`
        },
        {
          heading: 'Вырезание отрезка [l, r) за 3 операции',
          html: R`<p><code>split(root, r, ab, c); split(ab, l, a, b);</code> — теперь поддерево <code>b</code> содержит ровно отрезок $[l, r)$! Делаем с <code>b</code> что угодно (например, <code>b-&gt;rev ^= true</code>) и склеиваем обратно: <code>root = merge(merge(a, b), c);</code>.</p>`
        },
        {
          heading: 'Совет по скорости',
          html: R`<p>Используйте <code>mt19937</code> вместо <code>rand()</code> (на Windows <code>RAND_MAX</code> всего 32767, что создаёт коллизии приоритетов!). Для максимальной скорости узлы можно выделять из статического пула массива вместо <code>new</code>.</p>`
        }
      ],
      related: ['cf52c-circular-rmq']
    },
    {
      id: 'suffix-array-aho',
      title: 'Суффиксный массив, LCP (Касаи) и Ахо–Корасик',
      topic: 'Строки',
      level: 'IOI / ICPC Finals',
      readTime: '11 мин',
      summary: 'Сортировка всех суффиксов за O(N log N), массив LCP за O(N) и многошаблонный поиск Ахо–Корасик.',
      sections: [
        {
          heading: 'Суффиксный массив (Prefix Doubling)',
          html: R`<p><strong>Суффиксный массив</strong> <code>sa[0..n-1]</code> — перестановка индексов, упорядочивающая все суффиксы строки $s$ лексикографически. Строится удвоением длины сравниваемых подстрок $2^k$ с сортировкой подсчётом (radix sort) за $O(N \log N)$.</p>`
        },
        {
          heading: 'Алгоритм Касаи для массива LCP за O(N)',
          html: R`<p>Массив <code>lcp[i]</code> хранит длину наибольшего общего префикса соседних в отсортированном порядке суффиксов <code>sa[i]</code> и <code>sa[i+1]</code>. Ключевая лемма Касаи: при переходе от суффикса $i$ к суффиксу $i + 1$ значение LCP уменьшается <strong>не более чем на 1</strong>, поэтому сумма увеличений $\le 2N$.</p>`,
          code: R`vector<int> build_lcp(const string& s, const vector<int>& sa) {
    int n = static_cast<int>(s.size());
    vector<int> rank(n), lcp(max(0, n - 1), 0);
    for (int i = 0; i < n; ++i) rank[sa[i]] = i;
    int k = 0;
    for (int i = 0; i < n; ++i) {
        if (rank[i] == n - 1) { k = 0; continue; }
        int j = sa[rank[i] + 1];
        while (i + k < n && j + k < n && s[i + k] == s[j + k]) ++k;
        lcp[rank[i]] = k;
        if (k > 0) --k;
    }
    return lcp;
}`
        },
        {
          heading: 'Число различных подстрок за O(N log N)',
          html: R`<p>Количество всех уникальных непустых подстрок строки $s$ длины $N$ мгновенно выражается через LCP:</p>
<p>$$\text{Unique} = \frac{N(N + 1)}{2} - \sum_{i=0}^{N-2} \text{lcp}[i]$$</p>`
        },
        {
          heading: 'Алгоритм Ахо–Корасик',
          html: R`<p>Когда дан словарь из $K$ запрещённых/искомых шаблонов и нужно пройти по тексту $T$ (или посчитать ДП по числу строк длины $L$, не содержащих ни одного шаблона), строим бор и суффиксные ссылки BFS-ом за $O(\Sigma \cdot \sum |P_i|)$, получая готовый ДКА-автомат.</p>`
        }
      ],
      related: ['cf126b-password']
    },
    {
      id: 'game-theory-grundy',
      title: 'Теория игр: Ним, функция Шпрага–Гранди и ретроанализ',
      topic: 'ДП',
      level: 'Продвинутый',
      readTime: '9 мин',
      summary: 'Выигрышные и проигрышные состояния, теорема Бутона о Ниме, вычисление mex и разбиение игры на независимые под-игры.',
      sections: [
        {
          heading: 'Выигрышные (W) и проигрышные (L) позиции',
          html: R`<p>В конечной беспристрастной ациклической игре с полной информацией:</p>
<ul>
<li>Терминальная позиция (нет ходов) — <strong>L</strong> (проигрышная).</li>
<li>Позиция <strong>W</strong> (выигрышная), если из неё существует <em>хотя бы один</em> ход в L.</li>
<li>Позиция <strong>L</strong>, если <em>все</em> ходы из неё ведут в W.</li>
</ul>`
        },
        {
          heading: 'Теорема Шпрага–Гранди и mex',
          html: R`<p>Каждой позиции $u$ сопоставляется число Гранди $g(u) = \text{mex}\{g(v) \mid u \to v\}$, где $\text{mex}$ — минимальное отсутствующее целое $\ge 0$. Позиция проигрышна $\iff g(u) = 0$.</p>
<p><strong>Главная теорема:</strong> любая беспристрастная игра эквивалентна кучке Нима размера $g(u)$, а число Гранди суммы независимых игр равно побитовому <code>XOR</code> их чисел Гранди: $g(G_1 + G_2) = g(G_1) \oplus g(G_2)$.</p>`,
          code: R`int compute_mex(const vector<int>& vals) {
    int n = static_cast<int>(vals.size());
    vector<char> seen(n + 1, 0);
    for (int x : vals) {
        if (x >= 0 && x <= n) seen[x] = 1;
    }
    int m = 0;
    while (seen[m]) ++m;
    return m;
}`
        },
        {
          heading: 'Ретроградный анализ (если в графе есть циклы)',
          html: R`<p>Если возможны ничьи (циклы), идём BFS-ом от терминальных проигрышных вершин назад по обратным рёбрам: любой предок L-вершины становится W, а вершина, у которой <em>все</em> исходящие рёбра привели в W (<code>--outdeg[u] == 0</code>), становится L. Непосещённые вершины — ничьи.</p>`
        },
        {
          heading: 'Практический лайфхак на контесте',
          html: R`<p>Всегда выпишите значения $g(0), g(1), \dots, g(50)$ маленькой программой: в 80% олимпиадных задач функция Гранди оказывается периодической или выражается простой формулой!</p>`
        }
      ],
      related: ['cf455a-boredom']
    },
    {
      id: 'fft-ntt-poly',
      title: 'Быстрое преобразование Фурье (FFT) и NTT по модулю 998244353',
      topic: 'Теория чисел',
      level: 'IOI / ICPC Finals',
      readTime: '11 мин',
      summary: 'Умножение многочленов и свёртка массивов за O(N log N): битовая реверсия, корни из единицы и точная модульная арифметика NTT.',
      sections: [
        {
          heading: 'Зачем нужно умножение многочленов в задачах?',
          html: R`<p>Любая свёртка вида $C[k] = \sum_{i + j = k} A[i] \cdot B[j]$ (подсчёт числа пар с заданной суммой, сопоставление строк с джокерами, комбинаторные ДП) — это в точности умножение многочленов $A(x) \cdot B(x)$. Наивно это $O(N^2)$, через FFT/NTT — $O(N \log N)$.</p>`
        },
        {
          heading: 'Почему 998244353 — любимый модуль олимпиадников',
          html: R`<p>Простое число $998244353 = 119 \cdot 2^{23} + 1$ имеет первообразный корень $g = 3$, а значит в поле $\mathbb{Z}_p$ существуют точные корни из единицы степени $2^k$ вплоть до $2^{23} \approx 8.3 \cdot 10^6$ — можно делать <strong>NTT (Number Theoretic Transform)</strong> без <code>complex&lt;double&gt;</code> и потерь точности!</p>`,
          code: R`namespace NTT {
    constexpr int MOD = 998244353;
    constexpr int ROOT = 3;

    long long power(long long a, long long e) {
        long long r = 1;
        for (; e > 0; e >>= 1, a = a * a % MOD)
            if (e & 1) r = r * a % MOD;
        return r;
    }

    void ntt(vector<int>& a, bool invert) {
        int n = static_cast<int>(a.size());
        for (int i = 1, j = 0; i < n; ++i) {
            int bit = n >> 1;
            for (; j & bit; bit >>= 1) j ^= bit;
            j ^= bit;
            if (i < j) swap(a[i], a[j]);
        }
        for (int len = 2; len <= n; len <<= 1) {
            long long wlen = power(ROOT, (MOD - 1) / len);
            if (invert) wlen = power(wlen, MOD - 2);
            for (int i = 0; i < n; i += len) {
                long long w = 1;
                for (int j = 0; j < len / 2; ++j) {
                    int u = a[i + j];
                    int v = static_cast<int>(a[i + j + len / 2] * w % MOD);
                    a[i + j] = u + v < MOD ? u + v : u + v - MOD;
                    a[i + j + len / 2] = u - v >= 0 ? u - v : u - v + MOD;
                    w = w * wlen % MOD;
                }
            }
        }
        if (invert) {
            long long inv_n = power(n, MOD - 2);
            for (int& x : a) x = static_cast<int>(x * inv_n % MOD);
        }
    }

    vector<int> multiply(vector<int> a, vector<int> b) {
        int res_sz = static_cast<int>(a.size() + b.size()) - 1;
        int n = 1;
        while (n < res_sz) n <<= 1;
        a.resize(n); b.resize(n);
        ntt(a, false); ntt(b, false);
        for (int i = 0; i < n; ++i) a[i] = static_cast<int>(1LL * a[i] * b[i] % MOD);
        ntt(a, true);
        a.resize(res_sz);
        return a;
    }
}`
        },
        {
          heading: 'Сложность',
          html: R`<p>Умножение двух многочленов степени $N$: $O(N \log N)$ времени ($\approx 50\text{ мс}$ при $N = 2 \cdot 10^5$) и $O(N)$ памяти.</p>`
        },
        {
          heading: 'Важные детали',
          html: R`<p>Если нужно точное произведение в целых числах (без модуля) и значения ответов $\le 10^{15}$, используйте классический FFT на <code>double</code> с округлением <code>llround(fa[i].real())</code>.</p>`
        }
      ],
      related: ['cf165e-compatible']
    }
  );

  // 6 новых боевых шаблонов C++20 (итого 18!)
  D.templates.push(
    {
      id: 'lca-template',
      title: 'LCA и расстояние в дереве (двоичные подъёмы)',
      description: 'Итеративное построение таблицы двоичных подъёмов (без риска Stack Overflow) с запросами lca(u, v) и dist(u, v) за O(log N).',
      lang: 'cpp',
      code: R`struct LCA {
    int n, LOG;
    vector<vector<int>> up;
    vector<int> depth;

    LCA(int n, const vector<vector<int>>& adj, int root = 1) : n(n), depth(n + 1, 0) {
        LOG = bit_width(static_cast<unsigned>(n)) + 1;
        up.assign(LOG, vector<int>(n + 1, root));
        vector<int> order = {root}, parent(n + 1, 0);
        parent[root] = root;
        for (size_t i = 0; i < order.size(); ++i) {
            int v = order[i];
            up[0][v] = parent[v];
            for (int to : adj[v]) {
                if (to != parent[v]) {
                    parent[to] = v;
                    depth[to] = depth[v] + 1;
                    order.push_back(to);
                }
            }
        }
        for (int k = 1; k < LOG; ++k)
            for (int v = 1; v <= n; ++v)
                up[k][v] = up[k - 1][up[k - 1][v]];
    }

    int query(int u, int v) const {
        if (depth[u] < depth[v]) swap(u, v);
        int diff = depth[u] - depth[v];
        for (int k = 0; k < LOG; ++k)
            if ((diff >> k) & 1) u = up[k][u];
        if (u == v) return u;
        for (int k = LOG - 1; k >= 0; --k) {
            if (up[k][u] != up[k][v]) {
                u = up[k][u];
                v = up[k][v];
            }
        }
        return up[0][u];
    }

    int dist(int u, int v) const {
        return depth[u] + depth[v] - 2 * depth[query(u, v)];
    }
};`
    },
    {
      id: 'segtree-lazy-tpl',
      title: 'Дерево отрезков с Lazy Propagation (прибавление + сумма)',
      description: 'Готовое дерево отрезков на полуинтервалах [ql, qr) с массовым прибавлением и запросом суммы за O(log N).',
      lang: 'cpp',
      code: R`struct LazySegTree {
    int n;
    vector<long long> sum, lazy;

    LazySegTree(int n) : n(n), sum(4 * n, 0), lazy(4 * n, 0) {}

    void apply(int v, int l, int r, long long val) {
        sum[v] += val * (r - l);
        lazy[v] += val;
    }

    void push(int v, int l, int r) {
        if (lazy[v] == 0 || r - l == 1) return;
        int m = (l + r) / 2;
        apply(2 * v, l, m, lazy[v]);
        apply(2 * v + 1, m, r, lazy[v]);
        lazy[v] = 0;
    }

    void add(int ql, int qr, long long val) { add(1, 0, n, ql, qr, val); }
    void add(int v, int l, int r, int ql, int qr, long long val) {
        if (qr <= l || r <= ql) return;
        if (ql <= l && r <= qr) { apply(v, l, r, val); return; }
        push(v, l, r);
        int m = (l + r) / 2;
        add(2 * v, l, m, ql, qr, val);
        add(2 * v + 1, m, r, ql, qr, val);
        sum[v] = sum[2 * v] + sum[2 * v + 1];
    }

    long long query(int ql, int qr) { return query(1, 0, n, ql, qr); }
    long long query(int v, int l, int r, int ql, int qr) {
        if (qr <= l || r <= ql) return 0;
        if (ql <= l && r <= qr) return sum[v];
        push(v, l, r);
        int m = (l + r) / 2;
        return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m, r, ql, qr);
    }
};`
    },
    {
      id: 'z-kmp-tpl',
      title: 'Z-функция и Префикс-функция (КМП)',
      description: 'Две линейные функции за O(N) для поиска подстрок, периодов и граней строки.',
      lang: 'cpp',
      code: R`vector<int> z_function(const string& s) {
    int n = static_cast<int>(s.size());
    vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; ++i) {
        if (i <= r) z[i] = min(r - i + 1, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) ++z[i];
        if (i + z[i] - 1 > r) { l = i; r = i + z[i] - 1; }
    }
    return z;
}

vector<int> prefix_function(const string& s) {
    int n = static_cast<int>(s.size());
    vector<int> pi(n, 0);
    for (int i = 1; i < n; ++i) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) ++j;
        pi[i] = j;
    }
    return pi;
}`
    },
    {
      id: 'convex-hull-tpl',
      title: 'Выпуклая оболочка (Эндрю) и площадь многоугольника',
      description: 'Целочисленный шаблон построения выпуклой оболочки за O(N log N) и удвоенной площади.',
      lang: 'cpp',
      code: R`struct Pt {
    long long x, y;
    bool operator<(const Pt& o) const { return tie(x, y) < tie(o.x, o.y); }
    bool operator==(const Pt& o) const { return x == o.x && y == o.y; }
};

long long cross(const Pt& a, const Pt& b, const Pt& c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

vector<Pt> convex_hull(vector<Pt> pts) {
    sort(pts.begin(), pts.end());
    pts.erase(unique(pts.begin(), pts.end()), pts.end());
    if (pts.size() <= 2) return pts;
    vector<Pt> lo, hi;
    for (const auto& p : pts) {
        while (lo.size() >= 2 && cross(lo[lo.size() - 2], lo.back(), p) <= 0) lo.pop_back();
        lo.push_back(p);
    }
    for (int i = static_cast<int>(pts.size()) - 1; i >= 0; --i) {
        const auto& p = pts[i];
        while (hi.size() >= 2 && cross(hi[hi.size() - 2], hi.back(), p) <= 0) hi.pop_back();
        hi.push_back(p);
    }
    lo.pop_back();
    lo.insert(lo.end(), hi.begin(), hi.end() - 1);
    return lo;
}

long long polygon_area2(const vector<Pt>& poly) {
    long long s = 0;
    int n = static_cast<int>(poly.size());
    for (int i = 0; i < n; ++i) {
        int j = (i + 1) % n;
        s += poly[i].x * poly[j].y - poly[i].y * poly[j].x;
    }
    return llabs(s);
}`
    },
    {
      id: 'miller-rabin-tpl',
      title: 'Детерминированный тест Миллера–Рабина (64-bit)',
      description: 'Мгновенная 100% точная проверка на простоту любого числа до 2^64 - 1 за O(log^2 N) через __int128.',
      lang: 'cpp',
      code: R`using u64 = uint64_t;
using u128 = __uint128_t;

u64 mul_mod(u64 a, u64 b, u64 m) {
    return static_cast<u64>(static_cast<u128>(a) * b % m);
}

u64 pow_mod(u64 a, u64 e, u64 m) {
    u64 r = 1;
    for (a %= m; e > 0; e >>= 1, a = mul_mod(a, a, m))
        if (e & 1) r = mul_mod(r, a, m);
    return r;
}

bool is_prime_64(u64 n) {
    if (n < 2) return false;
    for (u64 p : {2ULL, 3ULL, 5ULL, 7ULL, 11ULL, 13ULL, 17ULL, 19ULL, 23ULL, 29ULL, 31ULL, 37ULL}) {
        if (n == p) return true;
        if (n % p == 0) return false;
    }
    u64 d = n - 1;
    int s = 0;
    while ((d & 1) == 0) { d >>= 1; ++s; }
    for (u64 a : {2ULL, 325ULL, 9375ULL, 28178ULL, 450775ULL, 9780504ULL, 1795265022ULL}) {
        if (a % n == 0) continue;
        u64 x = pow_mod(a, d, n);
        if (x == 1 || x == n - 1) continue;
        bool composite = true;
        for (int r = 1; r < s; ++r) {
            x = mul_mod(x, x, n);
            if (x == n - 1) { composite = false; break; }
        }
        if (composite) return false;
    }
    return true;
}`
    },
    {
      id: 'custom-hash-tpl',
      title: 'Безопасный хешер для unordered_map (защита от взломов)',
      description: 'Исключает взлом unordered_map / gp_hash_table на Codeforces за счёт splitmix64 и случайной соли.',
      lang: 'cpp',
      code: R`struct CustomHash {
    static uint64_t splitmix64(uint64_t x) {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
    size_t operator()(uint64_t x) const {
        static const uint64_t FIXED_RANDOM =
            chrono::steady_clock::now().time_since_epoch().count();
        return splitmix64(x + FIXED_RANDOM);
    }
};
// Использование: unordered_map<long long, int, CustomHash> mp;`
    }
  );

  // Справочная таблица STL для ~/tools
  D.stlReference = [
    { container: 'vector<T>', access: 'O(1)', insertEnd: 'O(1) аморт.', insertMid: 'O(N)', search: 'O(N) / O(log N) sort', note: 'Кэш-дружелюбный, основной контейнер' },
    { container: 'deque<T>', access: 'O(1)', insertEnd: 'O(1) обе стороны', insertMid: 'O(N)', search: 'O(N)', note: '0-1 BFS, монотонный дек' },
    { container: 'set / map', access: '—', insertEnd: 'O(log N)', insertMid: 'O(log N)', search: 'O(log N)', note: 'RB-дерево, гарантированный log N, lower_bound' },
    { container: 'unordered_map', access: '—', insertEnd: 'O(1) ср. / O(N) худш.', insertMid: '—', search: 'O(1) ср.', note: 'Нужен CustomHash против взломов на CF!' },
    { container: 'priority_queue', access: 'top: O(1)', insertEnd: 'O(log N)', insertMid: '—', search: '—', note: 'Дейкстра, жадность с откатом' },
    { container: 'bitset<N>', access: 'O(1)', insertEnd: '—', insertMid: '—', search: 'операции O(N/64)', note: 'Ускорение рюкзака и булевых матриц в 64x' }
  ];

  // 25 интерактивных вопросов для CP//QUIZ в ~/tools
  D.quiz = [
    {
      q: 'Какая асимптотика у алгоритма Дейкстры на двоичной куче (priority_queue)?',
      options: ['O(N^2)', 'O((N + M) log N)', 'O(N M)', 'O(N + M)'],
      answer: 1,
      explain: 'Каждая из M релаксаций может положить пару в кучу за O(log N), откуда итоговая сложность O((N + M) log N).'
    },
    {
      q: 'Почему алгоритм Дейкстры может выдать неверный ответ при наличии отрицательных рёбер?',
      options: ['Куча не хранит отрицательные числа', 'Нарушается инвариант окончательности расстояния при извлечении минимума', 'Происходит переполнение long long', 'Алгоритм зацикливается на дереве'],
      answer: 1,
      explain: 'После извлечения вершины v с минимальным dist[v] путь через другую вершину и отрицательное ребро может оказаться короче dist[v].'
    },
    {
      q: 'Какой размер массива нужно выделить для рекурсивного дерева отрезков на N элементов?',
      options: ['N', '2 * N', '4 * N', 'N * log N'],
      answer: 2,
      explain: 'Если N не степень двойки, ближайшая степень двойки сверху < 2N, а полное дерево требует удвоенного размера — до 4N.'
    },
    {
      q: 'Что вычисляет битовое выражение (x & -x) в дереве Фенвика?',
      options: ['Старший единичный бит x', 'Количество единичных бит', 'Младший единичный бит x (степень двойки)', 'Инверсию всех бит x'],
      answer: 2,
      explain: 'В дополнительном коде -x = ~x + 1, поэтому x & -x оставляет только самый младший единичный бит.'
    },
    {
      q: 'Чему равна сумма числа подмасок по всем 2^N маскам (наивный перебор подмасок)?',
      options: ['O(N * 2^N)', 'O(3^N)', 'O(4^N)', 'O(2^N)'],
      answer: 1,
      explain: 'Каждый из N битов имеет ровно 3 состояния: не входит никуда, только в mask, или в оба (sub и mask) — итого 3^N.'
    },
    {
      q: 'Какая сложность у SOS DP (Sum over Subsets) на N битах?',
      options: ['O(3^N)', 'O(N * 2^N)', 'O(N^2 * 2^N)', 'O(2^N)'],
      answer: 1,
      explain: 'SOS DP проходит по N битам и по 2^N маскам на каждый бит, давая O(N * 2^N).'
    },
    {
      q: 'Какой вердикт обычно означает забытый flush() в интерактивной задаче?',
      options: ['WA (Wrong Answer)', 'MLE (Memory Limit)', 'ILE (Idleness Limit Exceeded)', 'CE (Compilation Error)'],
      answer: 2,
      explain: 'Программа ждёт ответа от интерактора, а интерактор не получил запрос из буфера вывода — система фиксирует простой (ILE).'
    },
    {
      q: 'В графе с N <= 200 000 вершинами и весами рёбер только 0 и 1 нужно найти кратчайший путь. Что быстрее всего?',
      options: ['Флойд–Уоршелл', 'Беллман–Форд', '0-1 BFS на std::deque за O(N + M)', 'Дейкстра без кучи'],
      answer: 2,
      explain: '0-1 BFS кладёт переходы веса 0 в начало дека, а веса 1 — в конец, работая за строго линейное O(N + M).'
    },
    {
      q: 'Какая операция допустима в стандартной Разреженной таблице (Sparse Table) для ответа за O(1)?',
      options: ['Сумма на отрезке', 'XOR на отрезке', 'Минимум, максимум или НОД (идемпотентные операции)', 'Произведение по модулю'],
      answer: 2,
      explain: 'Два перекрывающихся блока [l, l+2^k-1] и [r-2^k+1, r] пересекаются — для корректности нужно f(x, x) = x (идемпотентность).'
    },
    {
      q: 'Сколько памяти занимает массив long long a[5000][5000]?',
      options: ['~25 МБ', '~100 МБ', '~200 МБ', '~400 МБ'],
      answer: 2,
      explain: '25 000 000 элементов * 8 байт = 200 000 000 байт ≈ 191 МБ.'
    },
    {
      q: 'При каком максимальном N на C++ за 1 секунду обычно проходит алгоритм за O(2^N)?',
      options: ['N <= 10', 'N <= 20..23', 'N <= 40', 'N <= 100'],
      answer: 1,
      explain: '2^20 ≈ 10^6, 2^23 ≈ 8.4 * 10^6 — уверенно укладывается в 1 секунду; при N = 40 используют Meet-in-the-Middle.'
    },
    {
      q: 'Какой порядок циклов обязателен в алгоритме Флойда–Уоршелла?',
      options: ['i -> j -> k', 'k -> i -> j', 'j -> k -> i', 'Порядок не важен'],
      answer: 1,
      explain: 'Промежуточная вершина k обязана быть во внешнем цикле, иначе пути через вершины > k не успеют скомбинироваться.'
    },
    {
      q: 'Чему равно a^(-1) mod M по малой теореме Ферма, если M — простое число и gcd(a, M) = 1?',
      options: ['a^(M - 1) mod M', 'a^(M - 2) mod M', 'a^(M + 1) mod M', '(M - a) mod M'],
      answer: 1,
      explain: 'По малой теореме Ферма a^(M-1) ≡ 1 (mod M), откуда a * a^(M-2) ≡ 1 (mod M).'
    },
    {
      q: 'Что произойдёт в C++ при вычислении выражения (mask & 1 == 0)?',
      options: ['Проверит чётность mask', 'Вычислится как mask & (1 == 0), то есть всегда 0', 'Ошибка компиляции', 'Проверит старший бит'],
      answer: 1,
      explain: 'Приоритет == выше, чем у &, поэтому 1 == 0 даст false (0), и результат всегда 0. Всегда пишите (mask & 1) == 0.'
    },
    {
      q: 'Сколько тяжёлых цепочек пересекает любой простой путь в дереве при Heavy-Light Decomposition (HLD)?',
      options: ['O(1)', 'O(log N)', 'O(sqrt(N))', 'O(N)'],
      answer: 1,
      explain: 'Каждый переход по лёгкому ребру вверх как минимум удваивает размер поддерева, поэтому таких переходов не более log2(N).'
    },
    {
      q: 'Как избежать переполнения в 0-1 рюкзаке с одним 1D-массивом dp[W], чтобы предмет не взялся дважды?',
      options: ['Идти по весу слева направо', 'Идти по весу справа налево (от W к w_i)', 'Отсортировать предметы по весу', 'Использовать int вместо long long'],
      answer: 1,
      explain: 'Обход справа налево гарантирует, что dp[s - w_i] ещё относится к предыдущему слою без текущего предмета.'
    },
    {
      q: 'Что означает условие low[to] > tin[v] при поиске в глубину в неориентированном графе?',
      options: ['Вершина to — лист', 'Ребро (v, to) — мост', 'В графе есть цикл нечётной длины', 'Граф несвязный'],
      answer: 1,
      explain: 'Из поддерева to нет ни одного обратного ребра в v или её предков — удаление (v, to) разъединит граф.'
    },
    {
      q: 'Почему стандартный std::unordered_map<int, int> опасен на раундах Codeforces?',
      options: ['Он не компилируется в C++20', 'Его можно взломать до O(N^2) специальными коллизиями хешей', 'Он занимает O(N^2) памяти', 'Он не поддерживает отрицательные ключи'],
      answer: 1,
      explain: 'В GCC std::hash<int> тривиален (x -> x), и числа, кратные размеру таблицы корзин, превращают его в O(N^2).'
    },
    {
      q: 'Какая теорема связывает максимальный поток и минимальный разрез?',
      options: ['Теорема Пика', 'Теорема Форда–Фалкерсона', 'Теорема Эйлера', 'Теорема Роббинса'],
      answer: 1,
      explain: 'Теорема Форда–Фалкерсона утверждает, что величина максимального потока из S в T равна пропускной способности минимального S-T разреза.'
    },
    {
      q: 'Чему равна площадь многоугольника через внутренние (I) и граничные (B) целочисленные точки (теорема Пика)?',
      options: ['S = I + B - 1', 'S = I + B/2 - 1', 'S = I + B/2 + 1', 'S = 2I + B - 2'],
      answer: 1,
      explain: 'По теореме Пика S = I + B/2 - 1, откуда удобно вычислять 2S = 2I + B - 2 целиком в целых числах.'
    },
    {
      q: 'Сколько рёбер содержит любое дерево из N вершин?',
      options: ['N', 'N - 1', 'N + 1', 'N * (N - 1) / 2'],
      answer: 1,
      explain: 'Связный ациклический граф на N вершинах всегда имеет ровно N - 1 ребро.'
    },
    {
      q: 'За какое время алгоритм Диница находит максимальное паросочетание в двудольном графе?',
      options: ['O(V^3)', 'O(E * sqrt(V))', 'O(V * E)', 'O(E log V)'],
      answer: 1,
      explain: 'В единичных сетях (в частности, для двудольных паросочетаний) Диниц работает за O(E sqrt(V)).'
    },
    {
      q: 'Какой алгоритм строит массив LCP по суффиксному массиву за линейное время O(N)?',
      options: ['Алгоритм Крускала', 'Алгоритм Касаи', 'Алгоритм Манакера', 'Алгоритм Тарьяна'],
      answer: 1,
      explain: 'Алгоритм Касаи использует свойство lcp(i + 1) >= lcp(i) - 1 и вычисляет весь массив LCP за O(N).'
    },
    {
      q: 'Каково условие существования сильно связной ориентации связного неориентированного графа (теорема Роббинса)?',
      options: ['Граф должен быть двудольным', 'В графе не должно быть мостов', 'Степени всех вершин должны быть чётны', 'Граф должен быть деревом'],
      answer: 1,
      explain: 'Если в графе есть мост, при любой его ориентации нельзя будет вернуться обратно через него; без мостов ориентация по дереву DFS всегда работает.'
    },
    {
      q: 'Как правильно записать вычитание (a - b) по модулю M в C++, если 0 <= a, b < M?',
      options: ['(a - b) % M', '(a - b + M) % M', 'abs(a - b) % M', '(a + b) % M'],
      answer: 1,
      explain: 'В C++ оператор % сохраняет знак делимого, поэтому при a < b значение (a - b) % M будет отрицательным; добавление + M исправляет это.'
    }
  ];
})();
