(function () {
  'use strict';
  const R = String.raw;
  const D = window.CP_DATA;
  if (!D) return;

  D.problems.push(
    {
      id: 'cf279b-books',
      title: 'Books',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #171 (Div. 2), задача B · Rating 1400',
      topic: 'Бинпоиск и жадность',
      difficulty: 'Easy',
      tags: ['два указателя', 'скользящее окно', 'бинпоиск'],
      timeLimit: '2 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/279/B',
      statement: R`<p>У Валеры есть $t$ свободных минут и ряд из $n$ книг ($1 \le n \le 10^5$, $1 \le t \le 10^9$). На прочтение $i$-й книги требуется $a_i$ минут. Валера выбирает произвольную стартовую книгу $l$ и читает подряд книги $l, l+1, \dots, r$, пока суммарное время не превышает $t$.</p>
<p>Найдите максимальное количество книг, которое он успеет прочитать.</p>`,
      input: R`<p>Первая строка содержит $n$ и $t$. Вторая строка содержит $n$ целых чисел $a_i$ ($1 \le a_i \le 10^4$).</p>`,
      output: R`<p>Выведите одно число — максимальную длину подотрезка с суммой $\le t$.</p>`,
      examples: [
        { input: R`4 5
3 1 2 1`, output: R`3` },
        { input: R`3 3
2 2 3`, output: R`1` }
      ],
      hint: R`<p>Все $a_i > 0$, значит при сдвиге правой границы $r$ влево сумма уменьшается. Используйте метод двух указателей $[l, r]$.</p>`,
      solution: R`<p>Поддерживаем скользящее окно $[l, r]$ и текущую сумму <code>sum</code>. Сдвигаем $r$ от $0$ до $n - 1$, добавляя $a[r]$. Пока <code>sum &gt; t</code>, вычитаем $a[l]$ и сдвигаем $l$ вправо. Обновляем ответ $\max(\text{ans}, r - l + 1)$. Каждый указатель проходит массив не более одного раза.</p>`,
      complexity: R`O(N)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long t;
    if (!(cin >> n >> t)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    long long sum = 0;
    int l = 0, ans = 0;
    for (int r = 0; r < n; ++r) {
        sum += a[r];
        while (sum > t) {
            sum -= a[l++];
        }
        ans = max(ans, r - l + 1);
    }
    cout << ans << "\n";
    return 0;
}`
    },
    {
      id: 'cf489c-given-length',
      title: 'Given Length and Sum of Digits...',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #277.5 (Div. 2), задача C · Rating 1400',
      topic: 'Бинпоиск и жадность',
      difficulty: 'Easy',
      tags: ['жадность', 'цифры', 'конструктив'],
      timeLimit: '1 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/489/C',
      statement: R`<p>Даны целые числа $m$ ($1 \le m \le 100$) и $s$ ($0 \le s \le 900$). Найдите минимальное и максимальное неотрицательные целые числа длины ровно $m$ без ведущих нулей (кроме самого числа $0$ при $m=1$), сумма цифр которых равна $s$. Если таких чисел нет, выведите <code>-1 -1</code>.</p>`,
      input: R`<p>Два целых числа $m$ и $s$.</p>`,
      output: R`<p>Выведите минимальное и максимальное подходящие числа через пробел, либо <code>-1 -1</code>.</p>`,
      examples: [
        { input: R`2 15`, output: R`69 96` },
        { input: R`3 0`, output: R`-1 -1` }
      ],
      hint: R`<p>Проверьте особые случаи: $s = 0$ и $s > 9m$. Для максимума жадно ставьте девятки слева направо; для минимума — зарезервируйте $1$ на старший разряд и заполняйте девятками справа налево.</p>`,
      solution: R`<p>Если $s = 0$, решение существует только при $m = 1$ (ответ <code>0 0</code>). Если $s > 9m$, решения нет. Иначе:</p>
<ul>
<li><strong>Максимум:</strong> в каждый разряд слева направо ставим $\min(9, \text{rem})$.</li>
<li><strong>Минимум:</strong> оставляем $1$ для первого разряда (<code>rem = s - 1</code>), справа налево ставим $\min(9, \text{rem})$, а в самый левый разряд добавляем $1 + \text{rem}$.</li>
</ul>`,
      complexity: R`O(M)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int m, s;
    if (!(cin >> m >> s)) return 0;

    if (s == 0) {
        if (m == 1) cout << "0 0\n";
        else cout << "-1 -1\n";
        return 0;
    }
    if (s > 9 * m) {
        cout << "-1 -1\n";
        return 0;
    }

    string mx(m, '0');
    int rem = s;
    for (int i = 0; i < m; ++i) {
        int d = min(9, rem);
        mx[i] = static_cast<char>('0' + d);
        rem -= d;
    }

    string mn(m, '0');
    rem = s - 1;
    for (int i = m - 1; i > 0; --i) {
        int d = min(9, rem);
        mn[i] = static_cast<char>('0' + d);
        rem -= d;
    }
    mn[0] = static_cast<char>('1' + rem);

    cout << mn << " " << mx << "\n";
    return 0;
}`
    },
    {
      id: 'cf295a-greg-and-array',
      title: 'Greg and Array',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #179 (Div. 1), задача A · Rating 1400',
      topic: 'Структуры данных',
      difficulty: 'Easy',
      tags: ['разностный массив', 'префиксные суммы', 'офлайн'],
      timeLimit: '1.5 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/295/A',
      statement: R`<p>Дан массив $a_1, \dots, a_n$ ($1 \le n \le 10^5$), $m$ операций вида $(l_i, r_i, d_i)$ — «прибавить $d_i$ на отрезке $[l_i, r_i]$», и $k$ запросов вида $(x_j, y_j)$ — «выполнить операции с номерами от $x_j$ до $y_j$ включительно». Выведите итоговый массив $a$ после выполнения всех $k$ запросов.</p>`,
      input: R`<p>Первая строка: $n, m, k$. Вторая: массив $a$. Далее $m$ строк $(l_i, r_i, d_i)$, затем $k$ строк $(x_j, y_j)$.</p>`,
      output: R`<p>Выведите $n$ чисел итогового массива $a$.</p>`,
      examples: [
        {
          input: R`3 3 3
1 2 3
1 2 1
1 3 2
2 3 4
1 2
1 3
2 3`,
          output: R`9 18 17`
        }
      ],
      hint: R`<p>Примените разностный массив дважды: сначала посчитайте, сколько раз выполнилась каждая из $m$ операций, а затем примените суммарные прибавки к массиву $a$.</p>`,
      solution: R`<p>Все операции — обычные прибавления, они коммутативны. С помощью первого разностного массива <code>op_cnt</code> за $O(k + m)$ узнаём, сколько раз вызвана каждая операция $i$. Затем умножаем $d_i$ на <code>op_cnt[i]</code> и заносим во второй разностный массив <code>diff</code> для $a$, после чего берём префиксные суммы за $O(n)$.</p>`,
      complexity: R`O(N + M + K)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m, k;
    if (!(cin >> n >> m >> k)) return 0;

    vector<long long> a(n + 1);
    for (int i = 1; i <= n; ++i) cin >> a[i];

    vector<int> L(m + 1), R_op(m + 1);
    vector<long long> D(m + 1);
    for (int i = 1; i <= m; ++i) cin >> L[i] >> R_op[i] >> D[i];

    vector<long long> op_cnt(m + 2, 0);
    for (int i = 0; i < k; ++i) {
        int x, y;
        cin >> x >> y;
        op_cnt[x]++;
        op_cnt[y + 1]--;
    }

    vector<long long> diff(n + 2, 0);
    for (int i = 1; i <= m; ++i) {
        op_cnt[i] += op_cnt[i - 1];
        long long add = op_cnt[i] * D[i];
        diff[L[i]] += add;
        diff[R_op[i] + 1] -= add;
    }

    for (int i = 1; i <= n; ++i) {
        diff[i] += diff[i - 1];
        if (i > 1) cout << ' ';
        cout << a[i] + diff[i];
    }
    cout << "\n";
    return 0;
}`
    },
    {
      id: 'cf550c-divisibility-by-eight',
      title: 'Divisibility by Eight',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #306 (Div. 2), задача C · Rating 1500',
      topic: 'Теория чисел',
      difficulty: 'Easy',
      tags: ['делимость', 'перебор', 'теория чисел'],
      timeLimit: '2 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/550/C',
      statement: R`<p>Дано неотрицательное целое число длиной до $100$ цифр (без ведущих нулей). Можно удалить некоторые цифры (но не все), не меняя порядок оставшихся. Определите, можно ли получить число (без ведущих нулей, кроме самого $0$), делящееся на $8$, и выведите любое такое число.</p>`,
      input: R`<p>Одна строка из цифр длиной $1 \le |s| \le 100$.</p>`,
      output: R`<p>Выведите <code>YES</code> и полученное число, либо <code>NO</code>.</p>`,
      examples: [
        { input: R`3454`, output: R`YES
344` },
        { input: R`111`, output: R`NO` }
      ],
      hint: R`<p>Число делится на $8$ тогда и только тогда, когда число из его <strong>последних трёх цифр</strong> делится на $8$. Значит достаточно искать подпоследовательность длины $1$, $2$ или $3$.</p>`,
      solution: R`<p>Так как $1000 \equiv 0 \pmod 8$, делимость определяется последними $1$–$3$ цифрами. Если существует ответ любой длины, то его последние $\le 3$ цифры также образуют подпоследовательность, кратную $8$. Перебираем все 1-, 2- и 3-цифровые подпоследовательности за $O(N^3)$ при $N \le 100$.</p>`,
      complexity: R`O(N^3)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    string s;
    if (!(cin >> s)) return 0;
    int n = static_cast<int>(s.size());

    for (int i = 0; i < n; ++i) {
        int a = s[i] - '0';
        if (a % 8 == 0) {
            cout << "YES\n" << a << "\n";
            return 0;
        }
        for (int j = i + 1; j < n; ++j) {
            int ab = a * 10 + (s[j] - '0');
            if (ab % 8 == 0) {
                cout << "YES\n" << ab << "\n";
                return 0;
            }
            for (int k = j + 1; k < n; ++k) {
                int abc = ab * 10 + (s[k] - '0');
                if (abc % 8 == 0) {
                    cout << "YES\n" << abc << "\n";
                    return 0;
                }
            }
        }
    }
    cout << "NO\n";
    return 0;
}`
    },
    {
      id: 'vsosh-knapsack-restore',
      title: 'Рюкзак 0-1 с восстановлением ответа',
      olympiad: 'ВсОШ',
      origin: 'ВсОШ · региональный этап (классическая задача)',
      topic: 'ДП',
      difficulty: 'Medium',
      tags: ['рюкзак', 'дп', 'восстановление ответа'],
      timeLimit: '1 с',
      memoryLimit: '256 МБ',
      url: null,
      statement: R`<p>Дано $N$ предметов ($1 \le N \le 100$) с массами $w_i$ и стоимостями $c_i$, а также рюкзак вместимости $W$ ($1 \le W \le 10^4$). Каждый предмет можно взять не более одного раза.</p>
<p>Найдите максимальную суммарную стоимость и выведите номера (1-индексация) взятых предметов в порядке возрастания.</p>`,
      input: R`<p>Первая строка содержит $N$ и $W$. Вторая строка — $N$ масс $w_i$, третья — $N$ стоимостей $c_i$.</p>`,
      output: R`<p>В первой строке выведите максимальную стоимость, во второй — номера взятых предметов через пробел.</p>`,
      examples: [
        {
          input: R`4 6
2 4 1 2
7 2 5 1`,
          output: R`13
1 3 4`
        }
      ],
      hint: R`<p>Чтобы восстановить список предметов, сохраните полную 2D-таблицу $dp[i][s]$ — максимальную стоимость среди первых $i$ предметов при весе $\le s$.</p>`,
      solution: R`<p>Заполняем таблицу $dp[i][s]$ размером $(N+1) \times (W+1)$. Для восстановления идём с конца от $i = N$ до $1$: если $dp[i][s] \neq dp[i - 1][s]$, значит предмет $i$ был взят — добавляем его в ответ и уменьшаем $s$ на $w_i$. В конце разворачиваем список номеров.</p>`,
      complexity: R`O(N \cdot W)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, W;
    if (!(cin >> n >> W)) return 0;
    vector<int> w(n + 1), c(n + 1);
    for (int i = 1; i <= n; ++i) cin >> w[i];
    for (int i = 1; i <= n; ++i) cin >> c[i];

    vector<vector<int>> dp(n + 1, vector<int>(W + 1, 0));
    for (int i = 1; i <= n; ++i) {
        for (int s = 0; s <= W; ++s) {
            dp[i][s] = dp[i - 1][s];
            if (s >= w[i]) {
                dp[i][s] = max(dp[i][s], dp[i - 1][s - w[i]] + c[i]);
            }
        }
    }

    int best_s = 0;
    for (int s = 1; s <= W; ++s) {
        if (dp[n][s] > dp[n][best_s]) best_s = s;
    }

    vector<int> taken;
    int s = best_s;
    for (int i = n; i >= 1; --i) {
        if (dp[i][s] != dp[i - 1][s]) {
            taken.push_back(i);
            s -= w[i];
        }
    }
    reverse(taken.begin(), taken.end());

    cout << dp[n][best_s] << "\n";
    for (size_t i = 0; i < taken.size(); ++i) {
        if (i) cout << ' ';
        cout << taken[i];
    }
    cout << "\n";
    return 0;
}`
    },
    {
      id: 'cf1526c2-potions',
      title: 'Potions (Hard Version)',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #723 (Div. 2), задача C2 · Rating 1600',
      topic: 'Структуры данных',
      difficulty: 'Medium',
      tags: ['жадность с откатом', 'priority_queue', 'куча'],
      timeLimit: '1 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/1526/C2',
      statement: R`<p>В ряд стоят $n$ зелий ($1 \le n \le 2 \cdot 10^5$). Вы идёте слева направо с начальным здоровьем $0$. Выпив $i$-е зелье, вы изменяете здоровье на $a_i$ ($-10^9 \le a_i \le 10^9$). Здоровье никогда не должно опускаться ниже $0$.</p>
<p>Найдите максимальное количество зелий, которое можно выпить.</p>`,
      input: R`<p>Первая строка содержит $n$, вторая — $n$ целых чисел $a_i$.</p>`,
      output: R`<p>Выведите максимальное число выпитых зелий.</p>`,
      examples: [
        { input: R`6
4 -4 1 -3 1 -3`, output: R`5` }
      ],
      hint: R`<p>Классическая <strong>жадность с откатом (regret greedy)</strong>: пейте каждое зелье, а если здоровье ушло в минус — «отмените» самое вредное (наиболее отрицательное) из ранее выпитых зелий через min-heap.</p>`,
      solution: R`<p>Идём слева направо, прибавляя каждое $a_i$ к <code>hp</code> и кладя $a_i$ в мин-кучу <code>priority_queue&lt;long long, vector&lt;long long&gt;, greater&lt;&gt;&gt;</code>. Если <code>hp &lt; 0</code>, извлекаем из кучи минимальный (самый отрицательный) элемент и вычитаем его из <code>hp</code> — число выпитых зелий не страдает сильнее, чем при отказе от любого другого зелья, а текущее здоровье максимально. В конце ответ равен размеру кучи.</p>`,
      complexity: R`O(N \log N)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;

    priority_queue<long long, vector<long long>, greater<long long>> pq;
    long long hp = 0;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        hp += x;
        pq.push(x);
        if (hp < 0) {
            hp -= pq.top();
            pq.pop();
        }
    }
    cout << pq.size() << "\n";
    return 0;
}`
    },
    {
      id: 'cf706c-hard-problem',
      title: 'Hard problem',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #367 (Div. 2), задача C · Rating 1600',
      topic: 'Строки',
      difficulty: 'Medium',
      tags: ['дп', 'строки', 'лексикографический порядок'],
      timeLimit: '1 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/706/C',
      statement: R`<p>Дано $n$ строк ($2 \le n \le 10^5$, суммарная длина $\le 10^5$) и стоимости $c_i$ их разворота. Чтобы строки шли в неубывающем лексикографическом порядке ($s_1 \le s_2 \le \dots \le s_n$), можно развернуть любое подмножество строк, заплатив $c_i$ за каждую развёрнутую строку $i$.</p>
<p>Найдите минимальную суммарную стоимость, либо выведите <code>-1</code>.</p>`,
      input: R`<p>Первая строка: $n$. Вторая: $n$ чисел $c_i$ ($0 \le c_i \le 10^9$). Далее $n$ строк $s_i$.</p>`,
      output: R`<p>Минимальная стоимость или <code>-1</code>.</p>`,
      examples: [
        {
          input: R`2
1 2
ba
ac`,
          output: R`1`
        },
        {
          input: R`2
5 5
bbb
aaa`,
          output: R`-1`
        }
      ],
      hint: R`<p>Для каждой строки $i$ есть ровно $2$ состояния: не развёрнута ($0$) и развёрнута ($1$). Считайте $dp[i][0]$ и $dp[i][1]$.</p>`,
      solution: R`<p>Обозначим $s_i^{(0)} = s_i$, $s_i^{(1)} = \text{reverse}(s_i)$. Пусть $dp[i][t]$ — минимальная стоимость упорядочить первые $i$ строк, если $i$-я строка находится в состоянии $t \in \{0, 1\}$. Переход из $p \in \{0, 1\}$ возможен, если $s_{i-1}^{(p)} \le s_i^{(t)}$. Так как суммарная длина строк $\le 10^5$, все сравнения строк суммарно работают за линейное время.</p>`,
      complexity: R`O(\sum |s_i|)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> c(n);
    for (int i = 0; i < n; ++i) cin >> c[i];

    vector<string> s(n), r(n);
    for (int i = 0; i < n; ++i) {
        cin >> s[i];
        r[i] = s[i];
        reverse(r[i].begin(), r[i].end());
    }

    const long long INF = 4e18;
    long long dp0 = 0, dp1 = c[0];
    for (int i = 1; i < n; ++i) {
        long long n0 = INF, n1 = INF;
        if (s[i] >= s[i - 1]) n0 = min(n0, dp0);
        if (s[i] >= r[i - 1]) n0 = min(n0, dp1);
        if (r[i] >= s[i - 1]) n1 = min(n1, dp0 + c[i]);
        if (r[i] >= r[i - 1]) n1 = min(n1, dp1 + c[i]);
        dp0 = n0;
        dp1 = n1;
    }

    long long ans = min(dp0, dp1);
    cout << (ans >= INF / 2 ? -1 : ans) << "\n";
    return 0;
}`
    },
    {
      id: 'cf474d-flowers',
      title: 'Flowers',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #271 (Div. 2), задача D · Rating 1700',
      topic: 'ДП',
      difficulty: 'Medium',
      tags: ['дп', 'префиксные суммы', 'модульная арифметика'],
      timeLimit: '1.5 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/474/D',
      statement: R`<p>Мармот ест красные и белые цветы, причём белые он ест исключительно группами по ровно $k$ штук подряд. Дано $t$ запросов $[a, b]$ ($1 \le t, k, a, b \le 10^5$): найдите количество способов съесть от $a$ до $b$ цветов включительно по модулю $10^9 + 7$.</p>`,
      input: R`<p>Первая строка содержит $t$ и $k$. Следующие $t$ строк содержат пары $a_i, b_i$.</p>`,
      output: R`<p>Для каждого запроса выведите ответ по модулю $10^9 + 7$.</p>`,
      examples: [
        {
          input: R`3 2
1 3
2 3
4 4`,
          output: R`6
5
5`
        }
      ],
      hint: R`<p>Последний шаг длины $i$ — либо $1$ красный цветок (из $i-1$), либо $k$ белых цветов (из $i-k$). Для ответа на отрезке $[a, b]$ за $O(1)$ возьмите префиксные суммы.</p>`,
      solution: R`<p>Пусть $dp[i]$ — число способов съесть ровно $i$ цветов: $dp[0] = 1$, $dp[i] = dp[i - 1] + [i \ge k] \cdot dp[i - k] \pmod M$. Строим массив префиксных сумм $pref[i] = \sum_{j=1}^i dp[j] \pmod M$ и отвечаем на каждый запрос за $O(1)$: $(pref[b] - pref[a - 1] + M) \bmod M$.</p>`,
      complexity: R`O(\max B + T)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int t, k;
    if (!(cin >> t >> k)) return 0;

    const int MAXN = 100000;
    const int MOD = 1000000007;
    vector<int> dp(MAXN + 1, 0), pref(MAXN + 1, 0);
    dp[0] = 1;
    for (int i = 1; i <= MAXN; ++i) {
        dp[i] = dp[i - 1];
        if (i >= k) {
            dp[i] += dp[i - k];
            if (dp[i] >= MOD) dp[i] -= MOD;
        }
        pref[i] = pref[i - 1] + dp[i];
        if (pref[i] >= MOD) pref[i] -= MOD;
    }

    while (t--) {
        int a, b;
        cin >> a >> b;
        int ans = pref[b] - pref[a - 1];
        if (ans < 0) ans += MOD;
        cout << ans << "\n";
    }
    return 0;
}`
    },
    {
      id: 'cf546d-soldier-number-game',
      title: 'Soldier and Number Game',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #304 (Div. 2), задача D · Rating 1700',
      topic: 'Теория чисел',
      difficulty: 'Medium',
      tags: ['решето', 'простые делители', 'префиксные суммы'],
      timeLimit: '3 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/546/D',
      statement: R`<p>Дано $t$ запросов ($1 \le t \le 10^6$). В каждом запросе заданы два числа $a, b$ ($1 \le b \le a \le 5 \cdot 10^6$). Найдите максимальное число раундов, в каждом из которых число $n = a! / b!$ можно разделить на некоторый его делитель $x > 1$ — то есть количество простых множителей числа $a! / b!$ с учётом кратности.</p>`,
      input: R`<p>Первая строка содержит $t$, далее $t$ пар $(a, b)$.</p>`,
      output: R`<p>Для каждого запроса выведите одно число — суммарное число простых множителей $a! / b!$.</p>`,
      examples: [
        {
          input: R`2
3 1
6 3`,
          output: R`2
5`
        }
      ],
      hint: R`<p>Число простых множителей $\Omega(a! / b!) = \sum_{x=b+1}^a \Omega(x)$. Вычислите $\Omega(x) = \Omega(x / \text{spf}[x]) + 1$ через решето и постройте префиксные суммы.</p>`,
      solution: R`<p>Предподсчитаем решетом наименьший простой делитель <code>spf[x]</code> для всех $x \le 5 \cdot 10^6$. Тогда количество простых множителей с учётом кратности удовлетворяет рекурренте $\Omega(x) = \Omega(x / \text{spf}[x]) + 1$. Взяв префиксные суммы массива $\Omega$, отвечаем на каждый из $10^6$ запросов за $O(1)$: <code>pref[a] - pref[b]</code>.</p>`,
      complexity: R`O(N \log \log N + T)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    const int MAXN = 5000000;
    vector<int> spf(MAXN + 1, 0);
    for (int i = 2; i * i <= MAXN; ++i) {
        if (spf[i] == 0) {
            for (int j = i * i; j <= MAXN; j += i) {
                if (spf[j] == 0) spf[j] = i;
            }
        }
    }

    vector<int> omega(MAXN + 1, 0);
    for (int i = 2; i <= MAXN; ++i) {
        int p = spf[i] ? spf[i] : i;
        omega[i] = omega[i / p] + 1;
    }
    for (int i = 2; i <= MAXN; ++i) {
        omega[i] += omega[i - 1];
    }

    int t;
    if (!(cin >> t)) return 0;
    while (t--) {
        int a, b;
        cin >> a >> b;
        cout << omega[a] - omega[b] << "\n";
    }
    return 0;
}`
    },
    {
      id: 'cf339d-xenia-bit',
      title: 'Xenia and Bit Operations',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #197 (Div. 2), задача D · Rating 1700',
      topic: 'Структуры данных',
      difficulty: 'Medium',
      tags: ['дерево отрезков', 'битовые операции', 'xor'],
      timeLimit: '2 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/339/D',
      statement: R`<p>Дан массив из $2^n$ чисел ($1 \le n \le 17$). Свернём массив в одно число $v$: на первом уровне каждые два соседних элемента объединяются через побитовое <code>OR</code>, на следующем уровне — через <code>XOR</code>, далее снова <code>OR</code>, чередуя операции до корня.</p>
<p>Дано $m$ запросов ($1 \le m \le 10^5$): заменить $a_p := b$ и вывести текущее значение корня $v$.</p>`,
      input: R`<p>Первая строка: $n$ и $m$. Вторая: $2^n$ чисел. Далее $m$ пар $(p, b)$ (1-индексация).</p>`,
      output: R`<p>После каждого запроса выведите значение $v$.</p>`,
      examples: [
        {
          input: R`2 4
1 6 3 5
1 4
3 4
1 2
1 2`,
          output: R`1
3
3
3`
        }
      ],
      hint: R`<p>Размер массива — точная степень двойки $N = 2^n$, а операция в корне определяется чётностью уровня (высоты над листьями).</p>`,
      solution: R`<p>Строим полное бинарное дерево отрезков размера $2 \cdot 2^n$ снизу вверх. При подъёме от листа <code>pos = N + p - 1</code> на уровень вверх переключаем флаг операции <code>use_or = !use_or</code>: на нечётной высоте выполняем <code>|</code>, на чётной — <code>^</code>. Одно обновление занимает ровно $n \le 17$ шагов.</p>`,
      complexity: R`O(2^n + M \cdot n)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    if (!(cin >> n >> m)) return 0;
    int sz = 1 << n;
    vector<int> tree(2 * sz, 0);
    for (int i = 0; i < sz; ++i) cin >> tree[sz + i];

    bool use_or = true;
    for (int len = sz >> 1; len >= 1; len >>= 1) {
        for (int i = len; i < 2 * len; ++i) {
            tree[i] = use_or ? (tree[2 * i] | tree[2 * i + 1])
                             : (tree[2 * i] ^ tree[2 * i + 1]);
        }
        use_or = !use_or;
    }

    while (m--) {
        int p, b;
        cin >> p >> b;
        int idx = sz + p - 1;
        tree[idx] = b;
        bool op_or = true;
        for (idx >>= 1; idx >= 1; idx >>= 1) {
            tree[idx] = op_or ? (tree[2 * idx] | tree[2 * idx + 1])
                              : (tree[2 * idx] ^ tree[2 * idx + 1]);
            op_or = !op_or;
        }
        cout << tree[1] << "\n";
    }
    return 0;
}`
    },
    {
      id: 'cf466c-number-of-ways',
      title: 'Number of Ways',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #266 (Div. 2), задача C · Rating 1700',
      topic: 'ДП',
      difficulty: 'Medium',
      tags: ['префиксные суммы', 'подсчёт способов', 'дп'],
      timeLimit: '2 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/466/C',
      statement: R`<p>Дан массив из $n$ целых чисел ($1 \le n \le 5 \cdot 10^5$, $|a_i| \le 10^9$). Посчитайте количество способов разбить его на <strong>три непустых непрерывных</strong> подотрезка с одинаковой суммой элементов.</p>`,
      input: R`<p>Первая строка содержит $n$, вторая — $n$ чисел $a_i$.</p>`,
      output: R`<p>Одно число — количество способов разбиения.</p>`,
      examples: [
        { input: R`5
1 2 3 0 3`, output: R`2` },
        { input: R`4
0 1 -1 0`, output: R`1` }
      ],
      hint: R`<p>Если общая сумма $S$ не делится на $3$, ответ сразу $0$. Иначе считайте, сколько префиксов до позиции $i$ имеют сумму $S/3$, и прибавляйте это число, когда текущий префикс равен $2S/3$.</p>`,
      solution: R`<p>Пусть общая сумма $S$ делится на $3$, обозначим $T = S / 3$. Идём по индексам $i = 0 \dots n - 2$ (чтобы третий отрезок оставался непустым), накапливая префиксную сумму <code>pref</code>:</p>
<ol>
<li>Сначала проверяем: если <code>pref == 2 * T</code>, прибавляем к ответу текущее <code>cnt_first</code> (важно делать это <em>до</em> обновления <code>cnt_first</code>, чтобы при $T = 0$ границы не совпали!).</li>
<li>Затем если <code>pref == T</code>, увеличиваем <code>cnt_first</code> на $1$.</li>
</ol>`,
      complexity: R`O(N)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> a(n);
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        cin >> a[i];
        total += a[i];
    }

    if (total % 3 != 0 || n < 3) {
        cout << 0 << "\n";
        return 0;
    }

    long long target = total / 3;
    long long pref = 0, cnt_one = 0, ans = 0;
    for (int i = 0; i < n - 1; ++i) {
        pref += a[i];
        if (pref == 2 * target) ans += cnt_one;
        if (pref == target) ++cnt_one;
    }

    cout << ans << "\n";
    return 0;
}`
    },
    {
      id: 'cf484a-bits',
      title: 'Bits',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #276 (Div. 1), задача A · Rating 1700',
      topic: 'Бинпоиск и жадность',
      difficulty: 'Medium',
      tags: ['битовые операции', 'жадность', 'битмаски'],
      timeLimit: '1 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/484/A',
      statement: R`<p>Дано $n$ запросов ($1 \le n \le 10^4$). В каждом запросе задан отрезок $[l, r]$ ($0 \le l \le r \le 10^{18}$). Найдите число $x \in [l, r]$ с максимальным количеством единичных бит (<code>popcount</code>). Если таких чисел несколько, выведите <strong>минимальное</strong> из них.</p>`,
      input: R`<p>Первая строка содержит $n$, далее $n$ пар $(l_i, r_i)$.</p>`,
      output: R`<p>Для каждого запроса выведите оптимальное число $x$.</p>`,
      examples: [
        {
          input: R`3
1 2
2 4
1 10`,
          output: R`1
3
7`
        }
      ],
      hint: R`<p>Начинайте с $x = l$ и жадно включайте самые младшие нулевые биты через операцию <code>x | (x + 1)</code>, пока результат не превышает $r$.</p>`,
      solution: R`<p>Операция <code>x | (x + 1)</code> устанавливает в $1$ самый младший нулевой бит числа $x$, увеличивая <code>popcount</code> на $1$ с минимально возможным приростом значения $x$. Повторяем <code>while ((x | (x + 1)) &lt;= r) x |= (x + 1);</code> — за не более чем $60$ итераций получаем оптимальный и минимальный ответ!</p>`,
      complexity: R`O(N \log R)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    while (n--) {
        unsigned long long l, r;
        cin >> l >> r;
        unsigned long long x = l;
        while ((x | (x + 1)) <= r) {
            x |= (x + 1);
        }
        cout << x << "\n";
    }
    return 0;
}`
    },
    {
      id: 'cf61e-enemy-is-weak',
      title: 'Enemy is weak',
      olympiad: 'Codeforces',
      origin: 'Codeforces Beta Round #57 (Div. 2), задача E · Rating 1900',
      topic: 'Структуры данных',
      difficulty: 'Hard',
      tags: ['дерево фенвика', 'сжатие координат', 'инверсии'],
      timeLimit: '5 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/61/E',
      statement: R`<p>Дан массив из $n$ попарно различных сил солдат $a_1, \dots, a_n$ ($3 \le n \le 10^6$, $1 \le a_i \le 10^9$). Посчитайте количество троек индексов $(i, j, k)$ таких, что $i < j < k$ и $a_i > a_j > a_k$.</p>`,
      input: R`<p>Первая строка содержит $n$, вторая — $n$ различных чисел $a_i$.</p>`,
      output: R`<p>Одно целое число — количество убывающих троек.</p>`,
      examples: [
        { input: R`3
3 2 1`, output: R`1` },
        { input: R`4
10 8 3 1`, output: R`4` }
      ],
      hint: R`<p>Зафиксируйте средний элемент $a_j$: вклад индекса $j$ равен <code>(число больших слева) * (число меньших справа)</code>. Сожмите координаты и используйте два дерева Фенвика.</p>`,
      solution: R`<p>Сжимаем значения $a_i$ в диапазон $1 \dots n$ за $O(n \log n)$. Идём слева направо с первым деревом Фенвика: для каждого $j$ число элементов слева, больших $a_j$, равно <code>j - bit.sum(a[j])</code>. Аналогично (или зная, что справа всего $n - 1 - j$ элементов, а всего меньших элементов $a_j - 1$) число элементов справа, меньших $a_j$, равно <code>(a[j] - 1) - bit.sum(a[j] - 1)</code> — даже второе дерево Фенвика не нужно!</p>`,
      complexity: R`O(N \log N)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

struct Fenwick {
    int n;
    vector<int> bit;
    Fenwick(int n) : n(n), bit(n + 1, 0) {}
    void add(int i, int v) {
        for (; i <= n; i += i & -i) bit[i] += v;
    }
    int sum(int i) const {
        int s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    vector<int> vals = a;
    sort(vals.begin(), vals.end());
    for (int& x : a) {
        x = static_cast<int>(lower_bound(vals.begin(), vals.end(), x) - vals.begin()) + 1;
    }

    Fenwick bit(n);
    long long ans = 0;
    for (int j = 0; j < n; ++j) {
        long long smaller_left = bit.sum(a[j] - 1);
        long long greater_left = j - smaller_left;
        long long smaller_right = (a[j] - 1) - smaller_left;
        ans += greater_left * smaller_right;
        bit.add(a[j], 1);
    }

    cout << ans << "\n";
    return 0;
}`
    },
    {
      id: 'cf543a-writing-code',
      title: 'Writing Code',
      olympiad: 'Codeforces',
      origin: 'Codeforces Round #302 (Div. 1), задача A · Rating 1800',
      topic: 'ДП',
      difficulty: 'Hard',
      tags: ['дп', 'неограниченный рюкзак', 'оптимизация памяти'],
      timeLimit: '3 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/543/A',
      statement: R`<p>Есть $n$ программистов ($1 \le n \le 500$). $i$-й программист допускает $a_i$ багов в каждой написанной строке. Нужно написать ровно $m$ строк кода ($1 \le m \le 500$) так, чтобы суммарное число багов не превысило $b$ ($0 \le b \le 500$). Посчитайте число различных распределений $(v_1, \dots, v_n)$ ($\sum v_i = m$) по модулю $mod$.</p>`,
      input: R`<p>Первая строка: $n, m, b, mod$. Вторая строка: $n$ чисел $a_i$ ($0 \le a_i \le 500$).</p>`,
      output: R`<p>Количество хороших планов по модулю $mod$.</p>`,
      examples: [
        { input: R`3 3 3 100
1 1 1`, output: R`10` },
        { input: R`3 6 5 1000000007
1 2 3`, output: R`0` }
      ],
      hint: R`<p>Это двумерный неограниченный рюкзак: $dp[j][k]$ — число способов написать $j$ строк с ровно $k$ багами. Обновляйте слои на месте слева направо.</p>`,
      solution: R`<p>Если рассматривать программистов по очереди $i = 1 \dots n$, то добавление ещё одной строки от $i$-го программиста соответствует переходу из $(j - 1, k - a_i)$ в $(j, k)$. Так как каждый программист может написать любое число строк, обходим $j$ от $1$ до $m$ и $k$ от $a_i$ до $b$ <strong>по возрастанию</strong>, используя всего $O(mb)$ памяти:</p>
<p>$$dp[j][k] = \bigl(dp[j][k] + dp[j - 1][k - a_i]\bigr) \bmod \text{mod}$$</p>`,
      complexity: R`O(N \cdot M \cdot B)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m, b, mod;
    if (!(cin >> n >> m >> b >> mod)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    vector<vector<int>> dp(m + 1, vector<int>(b + 1, 0));
    dp[0][0] = 1 % mod;

    for (int i = 0; i < n; ++i) {
        int err = a[i];
        for (int j = 1; j <= m; ++j) {
            for (int k = err; k <= b; ++k) {
                dp[j][k] += dp[j - 1][k - err];
                if (dp[j][k] >= mod) dp[j][k] -= mod;
            }
        }
    }

    int ans = 0;
    for (int k = 0; k <= b; ++k) {
        ans += dp[m][k];
        if (ans >= mod) ans -= mod;
    }
    cout << ans << "\n";
    return 0;
}`
    },
    {
      id: 'cf118e-bertown-roads',
      title: 'Bertown roads',
      olympiad: 'Codeforces',
      origin: 'Codeforces Beta Round #89 (Div. 2), задача E · Rating 2000',
      topic: 'Графы',
      difficulty: 'Hard',
      tags: ['мосты', 'дерево dfs', 'ориентация графа'],
      timeLimit: '5 с',
      memoryLimit: '256 МБ',
      url: 'https://codeforces.com/problemset/problem/118/E',
      statement: R`<p>Дан связный неориентированный граф без петель и кратных рёбер из $n$ вершин ($2 \le n \le 10^5$) и $m$ рёбер ($n - 1 \le m \le 3 \cdot 10^5$). Требуется ориентировать каждое ребро в одном направлении так, чтобы граф стал <strong>сильно связным</strong> (из любой вершины можно было дойти до любой другой), либо вывести <code>0</code>.</p>`,
      input: R`<p>Первая строка содержит $n$ и $m$. Далее следуют $m$ строк с рёбрами $u_i, v_i$.</p>`,
      output: R`<p>Выведите <code>0</code>, если ориентация невозможна, иначе выведите $m$ ориентированных рёбер.</p>`,
      examples: [
        {
          input: R`6 8
1 2
2 3
1 3
4 5
4 6
5 6
2 4
3 5`,
          output: R`1 2
2 3
3 1
3 5
5 4
4 6
6 5
4 2`
        },
        {
          input: R`3 2
1 2
2 3`,
          output: R`0`
        }
      ],
      hint: R`<p>По теореме Роббинса сильно связная ориентация существует тогда и только тогда, когда в графе <strong>нет мостов</strong>. Ориентируйте рёбра дерева DFS вниз, а обратные рёбра — вверх!</p>`,
      solution: R`<p>Запускаем один обход DFS и ищем мосты через <code>tin[v]</code> и <code>low[v]</code>. Если найден хотя бы один мост ($\text{low}[to] > \text{tin}[v]$), ответ сразу <code>0</code>.</p>
<p>Если мостов нет, достаточно направить все рёбра дерева DFS от предка к потомку (<code>v -&gt; to</code>), а все обратные рёбра — от потомка к предку (<code>v -&gt; to</code>, где <code>tin[to] &lt; tin[v]</code>). Тогда из корня достижима любая вершина по рёбрам дерева, а из любой вершины можно вернуться в корень по обратным рёбрам.</p>`,
      complexity: R`O(N + M)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    if (!(cin >> n >> m)) return 0;

    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }

    vector<int> tin(n + 1, 0), low(n + 1, 0);
    vector<pair<int, int>> oriented;
    oriented.reserve(m);
    int timer = 0;
    bool has_bridge = false;

    auto dfs = [&](auto& self, int v, int p) -> void {
        tin[v] = low[v] = ++timer;
        for (int to : adj[v]) {
            if (to == p) continue;
            if (!tin[to]) {
                oriented.push_back({v, to});
                self(self, to, v);
                low[v] = min(low[v], low[to]);
                if (low[to] > tin[v]) has_bridge = true;
            } else if (tin[to] < tin[v]) {
                oriented.push_back({v, to});
                low[v] = min(low[v], tin[to]);
            }
        }
    };

    dfs(dfs, 1, 0);
    if (has_bridge) {
        cout << 0 << "\n";
        return 0;
    }

    for (auto [u, v] : oriented) {
        cout << u << " " << v << "\n";
    }
    return 0;
}`
    },
    {
      id: 'icpc-dinic-maxflow',
      title: 'Максимальный поток в сети (Диниц)',
      olympiad: 'ICPC',
      origin: 'ICPC · классическая задача на максимальный поток',
      topic: 'Графы',
      difficulty: 'Hard',
      tags: ['потоки', 'диниц', 'минимальный разрез'],
      timeLimit: '1 с',
      memoryLimit: '256 МБ',
      url: 'https://cses.fi/problemset/',
      statement: R`<p>Дана ориентированная транспортная сеть из $N$ вершин ($2 \le N \le 500$) и $M$ каналов ($1 \le M \le 5000$) с пропускными способностями $c_i \le 10^9$. Найдите максимальную пропускную способность потока из вершины $1$ (исток) в вершину $N$ (сток).</p>`,
      input: R`<p>Первая строка содержит $N$ и $M$. Следующие $M$ строк содержат тройки $(u, v, c)$.</p>`,
      output: R`<p>Одно число — величина максимального потока.</p>`,
      examples: [
        {
          input: R`4 5
1 2 3
2 4 2
1 3 4
3 4 5
4 1 3`,
          output: R`6`
        }
      ],
      hint: R`<p>Используйте алгоритм Диница: стройте слоистую сеть через BFS и проталкивайте блокирующий поток через DFS с указателями <code>ptr[v]</code>.</p>`,
      solution: R`<p>Классический алгоритм <strong>Диница</strong> на каждой фазе строит слоистую сеть <code>level[]</code> за $O(N + M)$ и находит блокирующий поток серией DFS. Благодаря массиву указателей <code>ptr[v]</code> (текущая дуга) каждая тупиковая дуга отбрасывается навсегда в рамках фазы, что даёт сложность $O(N^2 M)$ в худшем случае и миллисекундную скорость на практике.</p>`,
      complexity: R`O(N^2 M)`,
      code: R`#include <bits/stdc++.h>
using namespace std;

struct Dinic {
    struct Edge { int to, rev; long long cap; };
    int n;
    vector<vector<Edge>> g;
    vector<int> level, ptr;

    Dinic(int n) : n(n), g(n), level(n), ptr(n) {}

    void add_edge(int u, int v, long long cap) {
        g[u].push_back({v, static_cast<int>(g[v].size()), cap});
        g[v].push_back({u, static_cast<int>(g[u].size()) - 1, 0});
    }

    bool bfs(int s, int t) {
        fill(level.begin(), level.end(), -1);
        queue<int> q;
        level[s] = 0; q.push(s);
        while (!q.empty()) {
            int v = q.front(); q.pop();
            for (const auto& e : g[v]) {
                if (e.cap > 0 && level[e.to] == -1) {
                    level[e.to] = level[v] + 1;
                    q.push(e.to);
                }
            }
        }
        return level[t] != -1;
    }

    long long dfs(int v, int t, long long pushed) {
        if (pushed == 0 || v == t) return pushed;
        for (int& cid = ptr[v]; cid < static_cast<int>(g[v].size()); ++cid) {
            auto& e = g[v][cid];
            if (e.cap == 0 || level[e.to] != level[v] + 1) continue;
            long long tr = dfs(e.to, t, min(pushed, e.cap));
            if (tr == 0) continue;
            e.cap -= tr;
            g[e.to][e.rev].cap += tr;
            return tr;
        }
        return 0;
    }

    long long max_flow(int s, int t) {
        long long flow = 0;
        while (bfs(s, t)) {
            fill(ptr.begin(), ptr.end(), 0);
            while (long long pushed = dfs(s, t, 4e18)) flow += pushed;
        }
        return flow;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n, m;
    if (!(cin >> n >> m)) return 0;
    Dinic dinic(n + 1);
    for (int i = 0; i < m; ++i) {
        int u, v;
        long long c;
        cin >> u >> v >> c;
        dinic.add_edge(u, v, c);
    }
    cout << dinic.max_flow(1, n) << "\n";
    return 0;
}`
    }
  );
})();
