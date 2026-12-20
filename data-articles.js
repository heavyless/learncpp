(function () {
  'use strict';
  const R = String.raw;
  const D = window.CP_DATA;
  if (!D || !Array.isArray(D.notes)) return;

  // 10 больших авторских статей «С нуля и основа базы» (идут первыми в разделе ~/notes)
  const ARTICLES = [
    {
      id: 'start-zero-to-first-ac',
      title: 'С абсолютного нуля: как устроено спортивное программирование и твоё первое AC',
      topic: 'Старт и база',
      level: 'С нуля',
      readTime: '14 мин',
      summary: 'Полный вход для новичка: как работает проверяющая система, что означают вердикты AC/WA/TLE/MLE/RE, как устроен ввод-вывод, мульти-тесты и первые шаги без выгорания.',
      sections: [
        {
          heading: '1. Что это вообще такое и зачем это нужно',
          html: R`<p>Спортивное программирование — это не про «знать 100 фреймворков» и не про вёрстку кнопок. Это про умение за ограниченное время придумать точный алгоритм, оценить, уложится ли он в лимиты времени и памяти, и написать код без единого бага.</p>
<p>Тебе дают задачу с чёткими ограничениями: например, $N \le 2 \cdot 10^5$, лимит времени <strong>1 секунда</strong>, лимит памяти <strong>256 МБ</strong>. Твоя программа читает данные из стандартного потока ввода (<code>stdin</code>), выводит ответ в стандартный поток вывода (<code>stdout</code>) и завершается с кодом <code>0</code>.</p>
<p>Никаких «Введите число N:» писать <strong>нельзя</strong>. Проверяющая система — это робот, который сравнивает твой вывод с правильным ответом символ в символ (или через специальный чекер, если правильных ответов несколько).</p>`
        },
        {
          heading: '2. Вердикты проверяющей системы (что они значат)',
          html: R`<ul>
  <li><strong>AC (Accepted)</strong> — задача зачтена. Все тесты пройдены.</li>
  <li><strong>WA (Wrong Answer)</strong> — программа отработала вовремя, но вывела неверный ответ (логическая ошибка, переполнение <code>int</code>, неверный формат вывода или забытый крайний случай вроде $N = 1$).</li>
  <li><strong>TLE (Time Limit Exceeded)</strong> — слишком медленно. Либо неверная асимптотика (например, $O(N^2)$ при $N = 10^5$), либо забыт быстрый ввод-вывод, либо бесконечный цикл.</li>
  <li><strong>MLE (Memory Limit Exceeded)</strong> — превышен лимит памяти. Чаще всего: слишком большой массив, огромная рекурсия или копирование <code>vector</code> по значению внутри цикла.</li>
  <li><strong>RE (Runtime Error)</strong> — программа упала: выход за границы массива, деление на ноль, переполнение стека рекурсии или необработанное исключение (например, <code>stoi</code> на нечисловой строке).</li>
  <li><strong>CE (Compilation Error)</strong> — ошибка компиляции. Выбран не тот язык/стандарт (например, C++14 вместо C++20) или забыта точка с запятой.</li>
</ul>`
        },
        {
          heading: '3. Как выглядит минимальный рабочий шаблон C++20',
          html: R`<p>Первые две строки в <code>main()</code> — обязательная привычка. По умолчанию C++ синхронизирует потоки <code>cin/cout</code> с сишными <code>scanf/printf</code> и сбрасывает буфер вывода перед каждым чтением. Отключение этого ускоряет ввод-вывод в 5–10 раз.</p>
<p>И ещё важное правило: <strong>никогда не используй <code>endl</code> внутри циклов</strong>. <code>endl</code> не просто ставит перевод строки, а принудительно делает <code>flush</code> буфера. На $2 \cdot 10^5$ строках это легко превращает рабочее решение в TLE. Пиши <code>'\n'</code>.</p>`,
          code: R`#include <bits/stdc++.h>
using namespace std;

void solve() {
    int n;
    cin >> n;
    long long sum = 0;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        sum += x;
    }
    cout << sum << '\n';
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t = 1;
    // Если в задаче несколько тестов — раскомментируй:
    // cin >> t;
    while (t--) {
        solve();
    }
    return 0;
}`
        },
        {
          heading: '4. Четыре формата ввода, которые встретятся сразу',
          html: R`<ul>
  <li><strong>Один тест:</strong> <code>cin &gt;&gt; n;</code>, читаем массив и печатаем ответ.</li>
  <li><strong>Мульти-тест ($t$ наборов):</strong> первая строка содержит число $t$. Удобно вынести логику в <code>solve()</code> и вызывать её в <code>while (t--)</code> — тогда невозможно случайно забыть обнулить локальные переменные.</li>
  <li><strong>До конца файла (EOF):</strong> количество запросов заранее не задано. Пиши <code>while (cin &gt;&gt; x) { ... }</code>.</li>
  <li><strong>С разделителем или строкой целиком:</strong> если нужно прочитать строку с пробелами, используй <code>getline(cin, s)</code>.</li>
</ul>`
        },
        {
          heading: '5. Интерактивная система: что это и как не словить Idleness Limit',
          html: R`<p>Иногда в задачах нужно не просто прочитать всё сразу, а вести диалог с программой-интерактором: задать вопрос <code>? mid</code>, прочитать ответ, задать следующий, в конце вывести <code>! ans</code>.</p>
<p>Вот <strong>единственный случай</strong>, когда <code>endl</code> (или явный <code>cout &lt;&lt; flush</code>) необходим. Без сброса буфера твой запрос останется в памяти, интерактор будет ждать его вечно, и ты получишь вердикт <strong>IL (Idleness Limit Exceeded)</strong>.</p>`
        },
        {
          heading: '6. План на первые 30 дней без выгорания',
          html: R`<p>Самая частая ошибка новичка — открыть сразу задачу уровня IOI, просидеть 4 часа без идей и бросить. Делай иначе:</p>
<ol>
  <li><strong>Дни 1–7:</strong> уверенно освой циклы, массивы, строки, сортировку и <code>long long</code>. Реши 15–20 простых задач (рейтинг 800–900).</li>
  <li><strong>Дни 8–14:</strong> разбери <code>vector</code>, <code>set</code>, <code>map</code>, префиксные суммы и два указателя. Реши ещё 15 задач (рейтинг 900–1100).</li>
  <li><strong>Дни 15–21:</strong> бинарный поиск по ответу, базовые жадные алгоритмы и простая рекурсия.</li>
  <li><strong>Дни 22–30:</strong> первое динамическое программирование (рюкзак, лесенка, НВП) и обходы графов DFS/BFS.</li>
</ol>
<p>Главный секрет: <strong>20–30 минут думаешь сам</strong>. Если идей вообще ноль — смотришь подсказку, если всё равно тупик — читаешь разбор, <strong>закрываешь вкладку</strong> и пишешь код сам с нуля. Копировать чужие решения бесполезно — растёшь ты только в момент написания и отладки.</p>`
        }
      ],
      related: ['cf4a-watermelon', 'ioi2009-poi', 'vsosh-binsearch-diplomas']
    },

    {
      id: 'cpp-for-cp-basics',
      title: 'C++20 для олимпиад с нуля: типы, переполнение, строки, ссылки и лямбды',
      topic: 'Старт и база',
      level: 'С нуля',
      readTime: '18 мин',
      summary: 'Вся необходимая база современного C++20 для олимпиад: какие типы выбирать, как гарантированно не поймать переполнение, как работать со строками, векторами и не наступать на грабли UB.',
      sections: [
        {
          heading: '1. Числовые типы и правило против переполнения',
          html: R`<p>Почти 30% глупых WA у новичков — это обычное переполнение <code>int</code>. Держи в голове точные границы:</p>
<ul>
  <li><code>int</code> (32 бита): примерно от $-2.14 \cdot 10^9$ до $+2.14 \cdot 10^9$. Если складываешь два числа до $10^9$ — ещё ок. Если три или перемножаешь два по $10^5$ ($10^{10}$) — <strong>уже переполнение!</strong></li>
  <li><code>long long</code> (64 бита): примерно от $-9.22 \cdot 10^{18}$ до $+9.22 \cdot 10^{18}$. Почти всегда для сумм, ответов и произведений бери его.</li>
  <li><code>__int128</code> (128 бит на 64-битном GCC/Clang): до $\approx 1.7 \cdot 10^{38}$. Спасает, когда нужно перемножить два <code>long long</code> по $10^{18}$ (например, в модульной арифметике или геометрии).</li>
  <li><code>double</code> (53 бита мантиссы): ~15–16 точных десятичных знаков.</li>
  <li><code>long double</code>: ~18–19 знаков на x86-64. В задачах на вещественную точность и геометрию часто надёжнее <code>double</code>.</li>
</ul>
<p><strong>Опасная ловушка:</strong> <code>long long ans = a * b;</code> всё равно переполнится, если <code>a</code> и <code>b</code> имеют тип <code>int</code>! Умножение сначала происходит в <code>int</code>, и только потом результат расширяется до <code>long long</code>. Правильно: <code>1LL * a * b</code> или изначально хранить <code>a, b</code> как <code>long long</code>.</p>`
        },
        {
          heading: '2. Вещественные числа: почему нельзя писать a == b',
          html: R`<p>Число <code>0.1</code> не представимо точно в двоичной системе. Поэтому <code>0.1 + 0.2 == 0.3</code> может вернуть <code>false</code>. Вместо прямого равенства всегда сравнивай через маленький эпсилон $\varepsilon$:</p>`,
          code: R`const long double EPS = 1e-9;

bool eq(long double a, long double b) {
    return fabsl(a - b) < EPS;
}

// И вывод с нужной точностью (иначе cout обрежет до 6 знаков!):
cout << fixed << setprecision(10) << ans << '\n';`
        },
        {
          heading: '3. Строки и классическая ловушка cin >> + getline',
          html: R`<p>Если ты сначала прочитал число через <code>cin &gt;&gt; n</code>, в потоке ввода остался символ перевода строки <code>'\n'</code>. Следующий <code>getline(cin, s)</code> моментально прочитает <strong>пустую строку</strong>! Решение — один раз пропустить перевод строки через <code>cin.ignore()</code> (или <code>getline(cin &gt;&gt; ws, s)</code>).</p>
<p>И помни: операция <code>s = s + 'a'</code> внутри цикла работает за $O(|s|)$ на каждый шаг (итого $O(N^2)$!). Всегда используй <code>s += 'a'</code> или <code>s.push_back('a')</code> — это амортизированное $O(1)$.</p>`,
          code: R`int n;
cin >> n;
string line;
getline(cin >> ws, line); // ws безопасно съедает пробелы и '\n'

// Перебор символов и быстрое добавление
string res;
res.reserve(line.size());
for (char c : line) {
    if (c != ' ') res.push_back(c);
}

// Проверка подстроки в C++20:
bool has_ab = (res.find("ab") != string::npos);`
        },
        {
          heading: '4. Передача по ссылке (&), const и auto',
          html: R`<p>Представь функцию <code>int getSum(vector&lt;int&gt; a)</code>, которую ты вызываешь $N$ раз. Без значка <code>&amp;</code> C++ <strong>целиком копирует вектор</strong> при каждом вызове — мгновенный TLE!</p>
<ul>
  <li><code>const vector&lt;int&gt;&amp; a</code> — передаём без копирования, менять внутри нельзя.</li>
  <li><code>vector&lt;int&gt;&amp; a</code> — передаём без копирования, можно изменять.</li>
  <li><code>auto [x, y] = p;</code> (structured bindings) — чистая распаковка <code>pair</code>, <code>tuple</code> и элементов <code>map</code>.</li>
</ul>`,
          code: R`// Перебор map без копирования строк:
map<string, int> freq;
for (const auto& [word, cnt] : freq) {
    cout << word << ": " << cnt << '\n';
}

// Рекурсивная лямбда (удобно для DFS прямо внутри solve()):
vector<vector<int>> g(n);
vector<char> used(n, 0);
auto dfs = [&](auto&& self, int v) -> void {
    used[v] = 1;
    for (int to : g[v]) {
        if (!used[to]) self(self, to);
    }
};
dfs(dfs, 0);`
        },
        {
          heading: '5. Пять самых частых UB (Undefined Behavior)',
          html: R`<p>UB страшно тем, что на твоём компьютере код может выдавать правильный ответ, а на сервере жюри — падать или печатать мусор.</p>
<ol>
  <li><strong>Неинициализированная локальная переменная:</strong> <code>int sum;</code> содержит случайный мусор из стека. Всегда пиши <code>int sum = 0;</code>.</li>
  <li><strong>Беззнаковое вычитание:</strong> <code>a.size()</code> возвращает <code>size_t</code> (unsigned). Если <code>a</code> пуст, выражение <code>a.size() - 1</code> равно $18\,446\,744\,073\,709\,551\,615$! Приводи к <code>int</code> (<code>static_cast&lt;int&gt;(a.size())</code> или <code>ssize(a)</code> в C++20).</li>
  <li><strong>Выход за границы массива:</strong> <code>a[n]</code> при размере <code>n</code> тихо портит соседнюю переменную в памяти.</li>
  <li><strong>Сдвиг битов больше ширины типа:</strong> <code>1 &lt;&lt; 40</code> для <code>int</code> — UB. Для 64 бит пиши <code>1LL &lt;&lt; 40</code>.</li>
  <li><strong>Функция с не-void типом без <code>return</code></strong> на одной из веток.</li>
</ol>`
        }
      ],
      related: ['cf4a-watermelon', 'cf1360d-buying-shovels', 'vsosh-divisors']
    },

    {
      id: 'complexity-and-constraints',
      title: 'Оценка сложности (Big-O) и как читать ограничения задачи как профи',
      topic: 'Старт и база',
      level: 'С нуля',
      readTime: '15 мин',
      summary: 'Практический справочник: сколько операций успевает C++ за 1 секунду, таблица соответствия N → нужная сложность, расчёт памяти в мегабайтах и почему константа иногда решает.',
      sections: [
        {
          heading: '1. Главное число, которое нужно знать наизусть',
          html: R`<p>На современном сервере (Codeforces, AtCoder, CSES, IOI) программа на C++ с оптимизацией <code>-O2</code> успевает выполнить примерно <strong>$10^8$–$3 \cdot 10^8$ простых операций за 1 секунду</strong> (если это простое сложение в плоском массиве без кэш-промахов — даже до $5 \cdot 10^8$).</p>
<p>Для безопасности ориентируйся на бюджет <strong>$10^8$ операций на 1 секунду</strong> (и $2\text{–}5 \cdot 10^7$, если внутри цикла есть деление, обращение к <code>map</code>/<code>set</code> или много памяти).</p>`
        },
        {
          heading: '2. Таблица: ограничение N → какая сложность заходит',
          html: R`<table style="width:100%; border-collapse:collapse; font-size:0.9rem; margin:0.6rem 0;">
  <thead>
    <tr style="border-bottom:1px solid var(--border); text-align:left;">
      <th style="padding:0.45rem;">Ограничение $N$</th>
      <th style="padding:0.45rem;">Нужная сложность</th>
      <th style="padding:0.45rem;">Типичные идеи</th>
    </tr>
  </thead>
  <tbody>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 10\text{–}11$</td><td style="padding:0.4rem;">$O(N!)$</td><td style="padding:0.4rem;">Перебор перестановок (<code>next_permutation</code>)</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 20\text{–}22$</td><td style="padding:0.4rem;">$O(2^N \cdot N)$</td><td style="padding:0.4rem;">Битмаски, ДП по подмножествам</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 40$</td><td style="padding:0.4rem;">$O(2^{N/2} \cdot N)$</td><td style="padding:0.4rem;">Meet-in-the-Middle</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 100$</td><td style="padding:0.4rem;">$O(N^4)$ или $O(N^3)$</td><td style="padding:0.4rem;">Флойд–Уоршелл, ДП с 3 параметрами</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 400\text{–}500$</td><td style="padding:0.4rem;">$O(N^3)$</td><td style="padding:0.4rem;">ДП по подотрезкам, перемножение матриц</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 2000\text{–}5000$</td><td style="padding:0.4rem;">$O(N^2)$</td><td style="padding:0.4rem;">Два вложенных цикла, квадратичное ДП</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 10^5$</td><td style="padding:0.4rem;">$O(N\sqrt{N})$ или $O(N \log N)$</td><td style="padding:0.4rem;">Сортировка, ДО, Фенвик, Мо, sqrt</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 5 \cdot 10^5\text{–}10^6$</td><td style="padding:0.4rem;">$O(N \log N)$ или $O(N)$</td><td style="padding:0.4rem;">Два указателя, стек, жадность, префикс-суммы</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;">$N \le 10^7$</td><td style="padding:0.4rem;">$O(N)$</td><td style="padding:0.4rem;">Линейное решето, один плоский проход</td></tr>
    <tr><td style="padding:0.4rem;">$N \le 10^9\text{–}10^{18}$</td><td style="padding:0.4rem;">$O(\log N)$, $O(\sqrt{N})$ или $O(1)$</td><td style="padding:0.4rem;">Бинпоиск, бинвозведение, формула, матрицы</td></tr>
  </tbody>
</table>
<p>Ограничения — это бесплатная подсказка от автора задачи. Если в задаче $N \le 20$, даже не пытайся придумывать $O(N \log N)$, пока не проверил идею на битмасках!</p>`
        },
        {
          heading: '3. Как считать память в мегабайтах',
          html: R`<p>Формула простая: $1\text{ МБ} = 10^6$ байт (точнее $1\,048\,576$). При стандартном лимите <strong>256 МБ</strong>:</p>
<ul>
  <li><code>bool</code> / <code>char</code> (1 байт): можно хранить массив длиной до $\approx 2 \cdot 10^8$.</li>
  <li><code>int</code> (4 байта): до $\approx 6 \cdot 10^7$ элементов (матрица $5000 \times 5000$ из <code>int</code> = 100 МБ — влезет).</li>
  <li><code>long long</code> / <code>double</code> (8 байт): до $\approx 3 \cdot 10^7$ элементов.</li>
  <li><code>vector&lt;int&gt;</code> в 2D: имеет накладные расходы (~24 байта на каждую строку). Если у тебя $N = 10^6$ коротких векторов — лучше хранить их плоским массивом (CSR) или рёбрами.</li>
</ul>`
        },
        {
          heading: '4. Амортизированная сложность и сумма N по тестам',
          html: R`<p>Если в условии написано «в одном тесте до $10^4$ наборов, и <strong>сумма $N$ по всем наборам не превышает $2 \cdot 10^5$</strong>», то ты можешь смело запускать $O(N \log N)$ на каждом тесте — суммарно выйдет $\sum N \log N \le 2 \cdot 10^5 \cdot 18$.</p>
<p><strong>Классическая ловушка:</strong> глобальный массив на $2 \cdot 10^5$, который ты в начале каждого теста зануляешь через <code>fill(a.begin(), a.end(), 0)</code>! Это даст $O(T \cdot 2 \cdot 10^5) = 2 \cdot 10^9$ и гарантированный TLE. Зануляй <strong>только от 0 до $n$</strong> (или создавай локальный <code>vector</code> размера $n$).</p>`
        },
        {
          heading: '5. Почему одинаковое Big-O может отличаться в 10 раз',
          html: R`<ul>
  <li><code>vector</code> лежит в памяти подряд (дружелюбен к кэшу CPU), а узлы <code>set</code> / <code>map</code> разбросаны по куче. Иногда <code>sort</code> + <code>unique</code> по <code>vector</code> работает в 8–10 раз быстрее <code>set</code>.</li>
  <li>Операция деления и взятия остатка <code>%</code> на процессоре в разы дороже сложения и сдвига.</li>
  <li>Внутренние циклы в 2D-массивах всегда пиши <code>for i ... for j ... a[i][j]</code>, а не наоборот — проход по столбцам вызывает сплошные кэш-промахи.</li>
</ul>`
        }
      ],
      related: ['cf466c-number-of-ways', 'cf295a-greg-and-array', 'cf279b-books']
    },

    {
      id: 'stl-complete-guide',
      title: 'Полный разбор STL для контестов: vector, set, map, priority_queue и анти-хак unordered_map',
      topic: 'Структуры данных',
      level: 'База',
      readTime: '18 мин',
      summary: 'Все главные контейнеры C++ STL на практике: таблицы сложностей, пользовательские компараторы, сжатие координат, опасная ловушка lower_bound на set и защита unordered_map от взломов.',
      sections: [
        {
          heading: '1. Шпаргалка по сложностям контейнеров',
          html: R`<table style="width:100%; border-collapse:collapse; font-size:0.88rem; margin:0.6rem 0;">
  <thead>
    <tr style="border-bottom:1px solid var(--border); text-align:left;">
      <th style="padding:0.4rem;">Контейнер</th>
      <th style="padding:0.4rem;">Вставка / удаление</th>
      <th style="padding:0.4rem;">Поиск</th>
      <th style="padding:0.4rem;">Когда брать</th>
    </tr>
  </thead>
  <tbody>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;"><code>vector</code></td><td style="padding:0.4rem;">конец $O(1)$, середина $O(N)$</td><td style="padding:0.4rem;">индекс $O(1)$, бинпоиск $O(\log N)$</td><td style="padding:0.4rem;">По умолчанию всегда</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;"><code>deque</code></td><td style="padding:0.4rem;">оба конца $O(1)$</td><td style="padding:0.4rem;">индекс $O(1)$</td><td style="padding:0.4rem;">0-1 BFS, скользящее окно</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;"><code>set</code> / <code>multiset</code></td><td style="padding:0.4rem;">$O(\log N)$</td><td style="padding:0.4rem;">$O(\log N)$</td><td style="padding:0.4rem;">Динамический минимум/максимум и <code>lower_bound</code></td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;"><code>map</code></td><td style="padding:0.4rem;">$O(\log N)$</td><td style="padding:0.4rem;">$O(\log N)$</td><td style="padding:0.4rem;">Словарь ключ → значение, разреженные индексы</td></tr>
    <tr style="border-bottom:1px solid var(--border);"><td style="padding:0.4rem;"><code>priority_queue</code></td><td style="padding:0.4rem;">$O(\log N)$</td><td style="padding:0.4rem;">топ $O(1)$</td><td style="padding:0.4rem;">Дейкстра, Прим, жадность по макс/мин</td></tr>
    <tr><td style="padding:0.4rem;"><code>unordered_map</code></td><td style="padding:0.4rem;">$O(1)$ среднее, $O(N)$ худшее</td><td style="padding:0.4rem;">$O(1)$ среднее</td><td style="padding:0.4rem;">Только с кастомным хешем (см. ниже)!</td></tr>
  </tbody>
</table>`
        },
        {
          heading: '2. Три главные ловушки STL, на которые попадаются все',
          html: R`<ol>
  <li><strong><code>lower_bound(s.begin(), s.end(), x)</code> на <code>set</code> / <code>map</code> работает за $O(N)$!</strong> Потому что итераторы <code>set</code> не являются random-access. Всегда вызывай метод контейнера: <strong><code>s.lower_bound(x)</code></strong> — он работает за $O(\log N)$.</li>
  <li><strong><code>multiset::erase(val)</code> удаляет ВСЕ копии <code>val</code>!</strong> Чтобы удалить ровно одну копию, пиши:
  <code>auto it = ms.find(val); if (it != ms.end()) ms.erase(it);</code></li>
  <li><strong>Строгое слабое упорядочение в компараторе:</strong> <code>comp(a, a)</code> <strong>всегда</strong> обязан возвращать <code>false</code>. Использование <code>&lt;=</code> вместо <code>&lt;</code> внутри <code>sort</code> ломает память и вызывает Segfault!</li>
</ol>`
        },
        {
          heading: '3. Сжатие координат, min-heap и безопасный unordered_map',
          html: R`<p>Сжатие координат превращает произвольные числа до $10^9$ (или отрицательные) в плотные индексы $0 \dots K-1$, сохраняя порядок. Это нужно почти для любого Фенвика и дерева отрезков.</p>`,
          code: R`// 1. Сжатие координат (5 строк)
vector<int> vals = a;
sort(vals.begin(), vals.end());
vals.erase(unique(vals.begin(), vals.end()), vals.end());
auto id = [&](int x) {
    return static_cast<int>(lower_bound(vals.begin(), vals.end(), x) - vals.begin());
};

// 2. Min-heap (по умолчанию priority_queue возвращает МАКСИМУМ)
priority_queue<long long, vector<long long>, greater<long long>> pq;

// 3. Анти-хак хеш для unordered_map на Codeforces (защита от O(N^2) взлома)
struct CustomHash {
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
unordered_map<long long, int, CustomHash> safe_cnt;`
        },
        {
          heading: '4. Пользовательский компаратор в sort (C++20)',
          html: R`<p>Удобнее всего передавать лямбду прямо в <code>sort</code>. Для «разбить ничьи по второму полю» — идеальный приём:</p>`,
          code: R`struct Item {
    int l, r, idx;
};

vector<Item> segs(n);
// Сортируем по правому концу r, при равенстве — по левому l
sort(segs.begin(), segs.end(), [](const Item& a, const Item& b) {
    if (a.r != b.r) return a.r < b.r;
    return a.l < b.l;
});`
        }
      ],
      related: ['cf1526c2-potions', 'cf1213g-path-queries', 'ioi2009-poi']
    },

    {
      id: 'greedy-proof-techniques',
      title: 'Жадные алгоритмы: как придумывать и доказывать корректность (без угадываний)',
      topic: 'Бинпоиск и жадность',
      level: 'База',
      readTime: '15 мин',
      summary: 'Почему интуиция часто подводит в жадных задачах и как за 2 минуты проверять гипотезу: метод замены (Exchange Argument), метод опережения (Stays Ahead) и классические примеры.',
      sections: [
        {
          heading: '1. Главная проблема жадности',
          html: R`<p>Придумать жадное правило легко — оно обычно занимает 10 строк кода. Проблема в том, что <strong>неправильная жадность очень правдоподобно выглядит</strong> и проходит все примеры из условия.</p>
<p>Никогда не сдавай жадную задачу «на глаз». Либо найди контрпример за 1 минуту (на $N = 3\text{–}4$), либо докажи одним из двух приёмов ниже.</p>`
        },
        {
          heading: '2. Метод замены (Exchange Argument)',
          html: R`<p>Идея гениально проста: <em>«Допустим, есть какое-то оптимальное решение $O$, которое не следует нашему порядку. Найдём в $O$ два соседних элемента $(i, j)$, стоящих "не по правилу", поменяем их местами и покажем, что ответ не ухудшился»</em>. Повторяя обмены, мы приведём любой оптимум к нашему жадному порядку.</p>
<p><strong>Классический пример — дедлайны и штрафы (или минимизация суммы времени ожидания):</strong> у каждой работы есть длительность $t_i$ и вес $w_i$. Выбрать порядок так, чтобы минимизировать $\sum w_i \cdot C_i$, где $C_i$ — время завершения $i$-й работы.</p>
<p>Сравним два соседних порядка: $(a, b)$ и $(b, a)$. Все остальные работы не меняют своё время! Разница вкладов:</p>
<p>$$w_a \cdot t_a + w_b \cdot (t_a + t_b) \le w_b \cdot t_b + w_a \cdot (t_b + t_a) \iff w_b t_a \le w_a t_b \iff \frac{t_a}{w_a} \le \frac{t_b}{w_b}$$</p>
<p>Вывод сразу и строго: сортируй работы по возрастанию $t_i / w_i$ (а в коде, без дробей — через <code>a.t * b.w &lt; b.t * a.w</code> в <code>long long</code>).</p>`,
          code: R`struct Job {
    long long t, w;
};
// Без double и без потерь точности:
sort(jobs.begin(), jobs.end(), [](const Job& a, const Job& b) {
    return a.t * b.w < b.t * a.w;
});`
        },
        {
          heading: '3. Метод опережения (Stays Ahead)',
          html: R`<p><strong>Классический пример — выбор максимального числа непересекающихся отрезков.</strong></p>
<p>Интуиция иногда подсказывает «брать самый короткий отрезок» или «который раньше начинается» — <strong>обе неверны!</strong> Правильная жадность: сортировать по <strong>правому концу $r_i$</strong> и брать каждый следующий отрезок с $l_i \ge \text{last\_r}$.</p>
<p>Доказательство: на каждом шаге $k$ правый конец $k$-го выбранного нами отрезка $g_k$ не больше правого конца $k$-го отрезка любого другого решения $o_k$ ($g_k \le o_k$). Значит, у нас всегда остаётся не меньше свободного места справа, и мы никогда не сможем выбрать меньше отрезков.</p>`,
          code: R`int max_non_overlapping(vector<pair<int, int>>& segs) {
    // pair = {l, r}
    sort(segs.begin(), segs.end(), [](const auto& a, const auto& b) {
        return a.second < b.second;
    });
    int cnt = 0;
    int last_r = INT_MIN;
    for (const auto& [l, r] : segs) {
        if (l >= last_r) {
            ++cnt;
            last_r = r;
        }
    }
    return cnt;
}`
        },
        {
          heading: '4. Когда жадность НЕ работает (и нужно ДП)',
          html: R`<p>Если монеты номиналов <code>{1, 3, 4}</code>, а нужно набрать сумму <code>6</code>: жадность возьмёт <code>4 + 1 + 1</code> (3 монеты), хотя оптимум — <code>3 + 3</code> (2 монеты). Если выбор на шаге $k$ <em>меняет структуру оставшейся задачи</em> не монотонным образом — почти наверняка это ДП, а не жадность.</p>`
        }
      ],
      related: ['cf489c-given-length', 'cf1526c2-potions', 'cf279b-books']
    },

    {
      id: 'dp-from-zero',
      title: 'Динамическое программирование с нуля: универсальная формула в 5 шагов',
      topic: 'ДП и перебор',
      level: 'База',
      readTime: '20 мин',
      summary: 'Самый понятный разбор ДП для начинающих: как перестать бояться динамики, 5 шагов от условия к коду, восстановление ответа, мемоизация vs табуляция и 4 классических примера с кодом.',
      sections: [
        {
          heading: '1. Пять шагов, по которым решается почти любое ДП',
          html: R`<p>ДП — это просто «запоминать ответы на маленькие подзадачи, чтобы не считать их дважды». Когда видишь новую задачу на ДП, <strong>всегда выписывай на бумаге 5 пунктов</strong>:</p>
<ol>
  <li><strong>Состояние <code>dp[...]</code>:</strong> точная фраза на русском, что хранит ячейка. Если ты не можешь сформулировать её одним предложением — значит состояние плохое.</li>
  <li><strong>База:</strong> самые маленькие состояния, ответ для которых очевиден без переходов (например, <code>dp[0] = 0</code> или <code>dp[0] = 1</code>).</li>
  <li><strong>Переход:</strong> как выразить текущее состояние через уже посчитанные (или как «толкнуть» его вперёд).</li>
  <li><strong>Порядок обхода:</strong> чтобы при вычислении <code>dp[i]</code> все нужные зависимости уже были посчитаны.</li>
  <li><strong>Ответ:</strong> где лежит финальный ответ (часто <code>dp[n]</code>, иногда <code>max</code> или сумма по последнему слою).</li>
</ol>`
        },
        {
          heading: '2. Пример 1: минимальное число монет vs количество способов',
          html: R`<p>Классическая пара задач, где новичок путает <strong>порядок циклов</strong>:</p>
<ul>
  <li>Если нужны <strong>неупорядоченные наборы</strong> (1+2 и 2+1 считаются за 1 способ): внешний цикл — по <strong>монетам</strong>, внутренний — по <strong>суммам</strong>.</li>
  <li>Если нужны <strong>упорядоченные последовательности</strong> (1+2 и 2+1 считаются за 2 способа): внешний цикл — по <strong>суммам</strong>, внутренний — по <strong>монетам</strong>.</li>
</ul>`,
          code: R`// Количество СПОСОБОВ (неупорядоченные наборы) набрать сумму S
vector<long long> ways(S + 1, 0);
ways[0] = 1;
for (int coin : coins) {
    for (int s = coin; s <= S; ++s) {
        ways[s] = (ways[s] + ways[s - coin]) % MOD;
    }
}

// МИНИМАЛЬНОЕ число монет для суммы S
const int INF = 1e9;
vector<int> dp(S + 1, INF);
dp[0] = 0;
for (int s = 1; s <= S; ++s) {
    for (int coin : coins) {
        if (s >= coin && dp[s - coin] + 1 < dp[s]) {
            dp[s] = dp[s - coin] + 1;
        }
    }
}`
        },
        {
          heading: '3. Восстановление ответа через parent[]',
          html: R`<p>Многие задачи требуют вывести не только само число, но и саму последовательность. Не храни <code>vector&lt;int&gt;</code> в каждой ячейке <code>dp[i]</code> (это медленно и жрёт память!). Просто заведи массив <code>parent[i]</code>, который запоминает, <strong>из какого состояния мы пришли в оптимальное <code>dp[i]</code></strong>, а потом пройдись по нему назад и сделай <code>reverse</code>.</p>`,
          code: R`vector<int> dp(S + 1, INF), parent(S + 1, -1);
dp[0] = 0;
for (int s = 1; s <= S; ++s) {
    for (int coin : coins) {
        if (s >= coin && dp[s - coin] + 1 < dp[s]) {
            dp[s] = dp[s - coin] + 1;
            parent[s] = coin; // какую монету взяли последней
        }
    }
}
vector<int> chosen;
for (int cur = S; cur > 0 && parent[cur] != -1; cur -= parent[cur]) {
    chosen.push_back(parent[cur]);
}`
        },
        {
          heading: '4. Пример 2: наибольшая общая подпоследовательность (LCS)',
          html: R`<p>Пусть <code>dp[i][j]</code> — длина LCS префиксов <code>a[0..i)</code> и <code>b[0..j)</code>. Если символы совпали — берём диагональ + 1; иначе — максимум из пропуска одного символа сверху или слева. Сложность $O(|a| \cdot |b|)$.</p>`,
          code: R`int lcs(const string& a, const string& b) {
    int n = static_cast<int>(a.size());
    int m = static_cast<int>(b.size());
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            if (a[i - 1] == b[j - 1])
                dp[i][j] = dp[i - 1][j - 1] + 1;
            else
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[n][m];
}`
        },
        {
          heading: '5. Мемоизация (сверху вниз) vs табуляция (снизу вверх)',
          html: R`<p><strong>Табуляция</strong> (циклы) быстрее, не рискует переполнить стек и легко оптимизируется по памяти («сжатие слоя»). <strong>Мемоизация</strong> (рекурсия с массивом <code>memo</code>) удобнее, когда порядок обхода состояний неочевиден (например, в играх или на DAG) или достижима лишь малая часть состояний.</p>
<p><strong>Типичная ошибка новичка:</strong> путать <code>dp[0] = 0</code> (оптимизация минимума/максимума) и <code>dp[0] = 1</code> (подсчёт числа способов — пустой набор это <strong>один</strong> способ!). И не забывай про <code>INF = 1e18</code> для <code>long long</code>: если взять <code>LLONG_MAX</code>, прибавление любого числа вызовет переполнение.</p>`
        }
      ],
      related: ['ioi1994-triangle', 'vsosh-knapsack-restore', 'cf455a-boredom']
    },

    {
      id: 'recursion-backtracking-meet',
      title: 'Рекурсия, перебор с отсечениями (Backtracking) и Meet-in-the-Middle',
      topic: 'ДП и перебор',
      level: 'База / Средний',
      readTime: '16 мин',
      summary: 'Как безопасно писать рекурсивный перебор, генерировать подмножества и перестановки, ускорять backtracking отсечениями и решать задачи с N = 40 через Meet-in-the-Middle.',
      sections: [
        {
          heading: '1. Как не бояться рекурсии и не словить Stack Overflow',
          html: R`<p>В любой рекурсивной функции обязаны быть две вещи: <strong>базовый случай</strong> (когда останавливаемся) и <strong>шаг, приближающий к базе</strong>.</p>
<p>На большинстве олимпиад (Codeforces, CSES) стек достаточно большой, но на некоторых локальных машинах Windows по умолчанию всего 1–2 МБ. При глубине рекурсии $2 \cdot 10^5$ это вызывает RE. На контестах жюри обычно увеличивает стек, но для локальной проверки добавляй флаг линковщика <code>-Wl,--stack,268435456</code> (в Windows/MinGW).</p>`
        },
        {
          heading: '2. Классический Backtracking (сделал шаг → рекурсия → откатил)',
          html: R`<p>Backtracking строит ответ по кусочкам. Главное правило — <strong>аккуратный откат состояния</strong> при выходе из рекурсии. Посмотрим на задачу о расстановке $N$ ферзей с мгновенной проверкой диагоналей за $O(1)$ через 3 массива флагов:</p>`,
          code: R`int n, solutions = 0;
vector<int> col, diag1, diag2;

void queens(int r) {
    if (r == n) {
        ++solutions;
        return;
    }
    for (int c = 0; c < n; ++c) {
        // Главная диагональ: r - c (смещаем на n), побочная: r + c
        if (col[c] || diag1[r - c + n] || diag2[r + c]) continue;
        col[c] = diag1[r - c + n] = diag2[r + c] = 1;
        queens(r + 1);
        col[c] = diag1[r - c + n] = diag2[r + c] = 0; // откат!
    }
}`
        },
        {
          heading: '3. Meet-in-the-Middle: когда N = 40 слишком велико для 2^N',
          html: R`<p>Полный перебор всех подмножеств для $N = 40$ требует $2^{40} \approx 10^{12}$ операций — нереально. <strong>Meet-in-the-Middle</strong> делит массив пополам на две части по $20$ элементов:</p>
<ol>
  <li>Считаем все суммы подмножеств левой половины: $2^{20} \approx 10^6$ чисел.</li>
  <li>Считаем все суммы подмножеств правой половины: $2^{20} \approx 10^6$ чисел.</li>
  <li>Сортируем одну половину и для каждой суммы $x$ из другой ищем $S - x$ через <code>lower_bound</code> / <code>upper_bound</code> (или два указателя!).</li>
</ol>
<p>Сложность падает с $O(2^N)$ до $O(2^{N/2} \cdot N)$ — вместо 20 минут программа работает за <strong>0.08 секунды</strong>!</p>`,
          code: R`// Сколько подмножеств массива a дают сумму ровно target (N <= 40)
long long count_subset_sum(const vector<long long>& a, long long target) {
    int n = static_cast<int>(a.size());
    int mid = n / 2;
    auto gen = [&](int l, int r) {
        vector<long long> sums = {0};
        for (int i = l; i < r; ++i) {
            int sz = static_cast<int>(sums.size());
            sums.reserve(sz * 2);
            for (int j = 0; j < sz; ++j) sums.push_back(sums[j] + a[i]);
        }
        return sums;
    };
    auto L = gen(0, mid);
    auto R = gen(mid, n);
    sort(R.begin(), R.end());
    long long ans = 0;
    for (long long x : L) {
        auto [it1, it2] = equal_range(R.begin(), R.end(), target - x);
        ans += (it2 - it1);
    }
    return ans;
}`
        }
      ],
      related: ['cf550c-divisibility-by-eight', 'cf165e-compatible', 'cf484a-bits']
    },

    {
      id: 'graphs-modeling-basics',
      title: 'Графы с нуля: как увидеть граф в задаче и не запутаться в представлениях',
      topic: 'Графы',
      level: 'База',
      readTime: '15 мин',
      summary: 'Что такое вершины и рёбра на самом деле, как выбирать между списком смежности и матрицей, неявные графы (сетки, состояния), проверка на двудольность и поиск циклов в 3 цвета.',
      sections: [
        {
          heading: '1. Как хранить граф в C++',
          html: R`<ul>
  <li><strong>Список смежности</strong> <code>vector&lt;vector&lt;int&gt;&gt; g(n)</code> — выбор в 95% задач. Память $O(V + E)$, перебор всех соседей вершины занимает ровно её степень.</li>
  <li><strong>Матрица смежности</strong> <code>g[u][v]</code> — только если $N \le 1000$ и нужно часто проверять существование ребра за $O(1)$ (или для Флойда–Уоршелла).</li>
  <li><strong>Список рёбер</strong> <code>vector&lt;Edge&gt; edges</code> — удобно для алгоритмов Крускала и Беллмана–Форда.</li>
</ul>
<p><strong>Совет по нумерации:</strong> во входных данных вершины почти всегда нумеруются с <code>1</code> до <code>N</code>. Либо сразу делай <code>--u; --v;</code> при чтении, либо выделяй массив размера <code>n + 1</code>. Главное — никогда не смешивай 0- и 1-индексацию в одном решении.</p>`
        },
        {
          heading: '2. Неявные графы: сетки и состояния',
          html: R`<p>Далеко не всегда в условии написано слово «граф». Лабиринт $N \times M$ — это граф, где каждая свободная клетка — вершина, а соседи задаются четырьмя сдвигами:</p>`,
          code: R`const int dr[4] = {-1, 1, 0, 0};
const int dc[4] = {0, 0, -1, 1};

for (int k = 0; k < 4; ++k) {
    int nr = r + dr[k], nc = c + dc[k];
    if (nr >= 0 && nr < n && nc >= 0 && nc < m && grid[nr][nc] != '#') {
        // переход в (nr, nc)
    }
}`
        },
        {
          heading: '3. Поиск цикла в ориентированном графе (3 цвета)',
          html: R`<p>В <strong>неориентированном</strong> графе цикл определяется простым переходом в уже посещённую вершину, отличную от родителя. В <strong>ориентированном</strong> графе этого недостаточно (два разных пути могут просто сойтись в одной вершине без цикла!).</p>
<p>Решение — красить вершины в 3 цвета: <code>0</code> (ещё не были), <code>1</code> (прямо сейчас в стеке рекурсии), <code>2</code> (полностью обработаны). Цикл есть тогда и только тогда, когда мы нашли ребро в вершину цвета <code>1</code>.</p>`,
          code: R`vector<int> color(n, 0); // 0 - white, 1 - gray, 2 - black
bool has_cycle = false;

auto dfs = [&](auto&& self, int v) -> void {
    color[v] = 1;
    for (int to : g[v]) {
        if (color[to] == 1) {
            has_cycle = true;
            return;
        }
        if (color[to] == 0) self(self, to);
        if (has_cycle) return;
    }
    color[v] = 2;
};

for (int i = 0; i < n && !has_cycle; ++i)
    if (color[i] == 0) dfs(dfs, i);`
        },
        {
          heading: '4. Проверка графа на двудольность (2-раскраска)',
          html: R`<p>Граф двудольный $\iff$ в нём нет циклов нечётной длины $\iff$ его вершины можно покрасить в цвета <code>0</code> и <code>1</code> так, чтобы концы любого ребра имели разные цвета. При обходе BFS/DFS красим соседа в <code>color[v] ^ 1</code>; если сосед уже покрашен в тот же цвет — граф не двудольный.</p>`
        }
      ],
      related: ['cf580c-kefa-park', 'cf510c-fox-and-names', 'cf118e-bertown-roads']
    },

    {
      id: 'debugging-and-stress-testing',
      title: 'Как находить баги за 2 минуты: стресс-тестирование и чек-лист WA/TLE/RE',
      topic: 'Старт и база',
      level: 'База',
      readTime: '14 мин',
      summary: 'Почему «смотреть на код» не работает, как написать свой стресс-тестер с mt19937_64 и найти минимальный тест, на котором падает решение, плюс быстрый чек-лист по всем вердиктам.',
      sections: [
        {
          heading: '1. Почему стресс-тестирование спасает контесты',
          html: R`<p>Сидеть и в десятый раз перечитывать свой код в поисках ошибки — худшая стратегия. Мозг подсознательно «читает то, что хотел написать, а не то, что написал». Гораздо быстрее за 3 минуты накидать:</p>
<ol>
  <li><strong><code>brute</code></strong> — тупое, медленное, но 100% верное решение (например, перебор за $O(N^3)$).</li>
  <li><strong><code>gen</code></strong> — генератор <strong>маленьких</strong> случайных тестов ($N = 3\text{–}8$).</li>
  <li><strong>Цикл сравнения</strong> — гоняет 1000 тестов подряд и останавливается на первом же расхождении!</li>
</ol>
<p>Важный секрет: <strong>не генерируй сразу $N = 100$</strong>. На маленьком тесте ($N = 5$) ты увидишь ошибку глазами за 10 секунд.</p>`,
          code: R`// Удобный генератор случайных чисел (никогда не используй rand()!)
mt19937_64 rng(chrono::steady_clock::now().time_since_epoch().count());

long long rnd(long long l, long long r) {
    return uniform_int_distribution<long long>(l, r)(rng);
}

// Пример генерации случайного дерева на n вершинах
void gen_tree(int n) {
    cout << n << '\n';
    for (int v = 2; v <= n; ++v) {
        int p = static_cast<int>(rnd(1, v - 1));
        cout << p << ' ' << v << '\n';
    }
}`
        },
        {
          heading: '2. Флаги компиляции, которые сами находят баги',
          html: R`<p>При локальном запуске всегда компилируй с санитайзерами — они мгновенно поймают выход за границы вектора, переполнение знакового <code>int</code> и неинициализированную память:</p>`,
          code: R`g++ -std=c++20 -O2 -Wall -Wextra -Wshadow -fsanitize=address,undefined main.cpp -o main`
        },
        {
          heading: '3. Быстрый чек-лист перед тем, как сдавать задачу',
          html: R`<ul>
  <li><strong>При WA:</strong> проверил <code>long long</code>? Крайние случаи ($N = 1$, пустой массив, все нули, все равны, отрицательные числа)? Обнулил все массивы в мульти-тесте?</li>
  <li><strong>При TLE:</strong> стоит ли <code>ios::sync_with_stdio(false); cin.tie(nullptr);</code>? Нет ли <code>endl</code> в цикле? Не зануляешь ли глобальный массив на $2 \cdot 10^5$ в каждом тесте?</li>
  <li><strong>При RE:</strong> не выходишь ли за границы (<code>a[i + 1]</code>, <code>diff[r + 1]</code>)? Нет ли деления на ноль? Не вызываешь ли <code>lower_bound</code>/<code>back()</code> на пустом контейнере?</li>
</ul>
<p><em>Совет:</em> прямо на этом сайте есть встроенный <strong>Diff-чекер</strong> и <strong>Генератор тестов</strong> — а также мультибуферная консоль разработчика (<code>&gt;_</code> в шапке), где можно быстро сравнивать <code>main.cpp</code> и <code>brute.py</code>.</p>`
        }
      ],
      related: ['cf466c-number-of-ways', 'cf295a-greg-and-array', 'cf510c-fox-and-names']
    },

    {
      id: 'contest-strategy-and-growth',
      title: 'Стратегия контеста и честный план роста от Newbie до Candidate Master',
      topic: 'Старт и база',
      level: 'Любой',
      readTime: '14 мин',
      summary: 'Как распределять время на раунде, когда бросать задачу, как не сливать штраф, и какая система дорешивания (upsolving) реально поднимает рейтинг на +400 за полгода.',
      sections: [
        {
          heading: '1. Первые 10 минут контеста',
          html: R`<ul>
  <li>Открой задачу A — <strong>сразу посмотри на ограничения и примеры</strong>, потом читай историю. Это экономит уйму времени на «воде» в тексте.</li>
  <li>Зафиксируй формат вывода (<code>Yes</code>/<code>YES</code>, 0- или 1-индексация, пробелы).</li>
  <li>Если через 2 минуты понятна идея A — пиши сразу. Не делай лишние «умные» структуры там, где хватает двух циклов.</li>
</ul>`
        },
        {
          heading: '2. Когда пора пропустить задачу',
          html: R`<p>Если ты просидел над задачей <strong>25 минут без новой идеи</strong> (или дважды получил WA и не понимаешь почему), сделай паузу: переключись на следующую задачу или посмотри в таблицу результатов — иногда следующая задача оказывается проще именно для твоего набора знаний (например, ты хорош в графах, а текущая — неприятная геометрия).</p>`
        },
        {
          heading: '3. Правило дорешивания (единственный способ расти)',
          html: R`<p>Контест — это просто замер текущего уровня. <strong>Настоящий рост происходит после контеста</strong> во время дорешивания (upsolving).</p>
<p>После каждого раунда возьми <strong>первую нерешённую задачу</strong> (и желательно ещё следующую после неё): это как раз твой «потолок + 200 рейтинга». Не пытайся дорешивать самые сложные G/H — они не дадут почти ничего, пока плавают C/D.</p>`
        },
        {
          heading: '4. Реалистичный план на неделю (по 6–8 часов)',
          html: R`<ol>
  <li><strong>2 раунда в неделю</strong> (Codeforces / AtCoder ABC / виртуальный контест в удобное время).</li>
  <li><strong>После каждого раунда</strong> — обязательное дорешивание 1–2 нерешённых задач.</li>
  <li><strong>1 новая тема в неделю</strong> по разделу <code>~/notes</code> + 3–4 задачи прямо на закрепление этой темы.</li>
  <li><strong>5–10 минут в день</strong> — повторение карточек терминов и базовых формул, чтобы в стрессе на раунде всё вспоминалось на автомате.</li>
</ol>
<p>Через 3–4 месяца такой спокойной, системной работы ты удивишься, насколько быстро и уверенно читаются задачи, которые раньше казались стеной.</p>`
        }
      ],
      related: ['cf4a-watermelon', 'cf466c-number-of-ways', 'cf455a-boredom']
    }
  ];

  // Ставим авторские статьи по старту и базе в самое начало списка
  D.notes.unshift(...ARTICLES);
})();
