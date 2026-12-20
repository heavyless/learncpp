(function () {
  'use strict';
  const R = String.raw;
  const D = window.CP_DATA;
  if (!D) return;

  D.archiveCategories.push('Документация ЯП и YouTube');

  D.langFilters = [
    { id: 'all', label: 'Все' },
    { id: 'cpp', label: 'C++20' },
    { id: 'python', label: 'Python 3' },
    { id: 'rust', label: 'Rust' },
    { id: 'java', label: 'Java 21' },
    { id: 'go', label: 'Go' },
    { id: 'bash', label: 'Shell' }
  ];

  /* ========================================================================
     5 Олимпиадных языков программирования
     ======================================================================== */
  D.languages = [
    {
      id: 'cpp',
      name: 'C++20 (GCC / Clang)',
      ext: '.cpp',
      hljs: 'cpp',
      speed: '~1–3 · 10^8 оп./с (эталон)',
      olympiads: 'IOI (единственный основной), ICPC, ВсОШ, Codeforces, AtCoder',
      compileCmd: 'g++ -std=c++20 -O2 -Wall -Wextra main.cpp -o main',
      pros: [
        'Абсолютный стандарт олимпиад: 95%+ разборов и библиотек написаны на C++',
        'Максимальная скорость работы и полный контроль над памятью (bitset, прагмы, массивы)',
        'Богатая STL: set/map с lower_bound, priority_queue, pb_ds (ordered_set)'
      ],
      cons: [
        'Нет встроенной длинной арифметики (нужен __int128 или BigInt вручную)',
        'Undefined Behavior при выходе за границы массива или переполнении signed int'
      ],
      starterCode: R`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    if (!(cin >> n)) return 0;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    cout << accumulate(a.begin(), a.end(), 0LL) << "\n";
    return 0;
}`
    },
    {
      id: 'python',
      name: 'Python 3 / PyPy 3',
      ext: '.py',
      hljs: 'python',
      speed: '~2 · 10^6 (CPython) / ~3 · 10^7 (PyPy3)',
      olympiads: 'ICPC, ВсОШ, Codeforces, AtCoder (на IOI не используется)',
      compileCmd: 'pypy3 main.py  # или python3 main.py',
      pros: [
        'Встроенная длинная арифметика произвольной точности (BigInt из коробки)',
        'Минимальный объём кода: срезы, генераторы, Counter, bisect, heapq, math.gcd/comb',
        'Отлично подходит для задач с математикой, конструктивом и строками'
      ],
      cons: [
        'В 5–30 раз медленнее C++: жёсткие TL на графах/ДП могут дать TLE даже на PyPy3',
        'Нет встроенного сбалансированного дерева поиска (аналога std::set с lower_bound)',
        'Медленная и ограниченная рекурсия (нужен sys.setrecursionlimit и итеративный DFS)'
      ],
      starterCode: R`import sys

def solve() -> None:
    data = sys.stdin.buffer.read().split()
    if not data:
        return
    it = iter(data)
    n = int(next(it))
    a = [int(next(it)) for _ in range(n)]
    sys.stdout.write(f"{sum(a)}\n")

if __name__ == "__main__":
    solve()`
    },
    {
      id: 'rust',
      name: 'Rust (1.75+)',
      ext: '.rs',
      hljs: 'rust',
      speed: '~1–3 · 10^8 оп./с (наравне с C++)',
      olympiads: 'ICPC, Codeforces, AtCoder, CSES, Library Checker',
      compileCmd: 'rustc -O --edition=2021 main.rs -o main',
      pros: [
        'Скорость на уровне C++20, нативные 128-битные числа (i128/u128)',
        'Безопасность памяти: нет UB, проверки границ в debug-режиме, мощные enum и итераторы',
        'Есть BTreeSet/BTreeMap с range-поиском (аналог std::set::lower_bound)'
      ],
      cons: [
        'Более многословный ввод/вывод (нужна обёртка Scanner поверх stdin)',
        'Borrow checker усложняет реализацию структур на указателях (Treap, списки смежности с мутациями)'
      ],
      starterCode: R`use std::io::{self, Read, Write, BufWriter};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();

    let n: usize = match it.next() {
        Some(s) => s.parse().unwrap(),
        None => return,
    };
    let mut sum: i64 = 0;
    for _ in 0..n {
        sum += it.next().unwrap().parse::<i64>().unwrap();
    }

    let out = io::stdout();
    let mut writer = BufWriter::new(out.lock());
    writeln!(writer, "{}", sum).unwrap();
}`
    },
    {
      id: 'java',
      name: 'Java 21',
      ext: '.java',
      hljs: 'java',
      speed: '~5 · 10^7 – 10^8 оп./с (JIT)',
      olympiads: 'ICPC, Codeforces, AtCoder, USACO',
      compileCmd: 'javac Main.java && java Main',
      pros: [
        'Встроенные BigInteger и BigDecimal для задач на длинную арифметику',
        'TreeSet/TreeMap (ceiling/floor), PriorityQueue, строгий контроль исключений',
        'Предсказуемый размер примитивов и отсутствие UB'
      ],
      cons: [
        'Стандартный Scanner и System.out.println критически медленны — обязателен BufferedReader + PrintWriter',
        'Arrays.sort(int[]) в Java использует Dual-Pivot Quicksort и взламывается до O(N^2) на Codeforces!'
      ],
      starterCode: R`import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        PrintWriter out = new PrintWriter(new BufferedOutputStream(System.out));
        String line = br.readLine();
        if (line == null) return;
        int n = Integer.parseInt(line.trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        long sum = 0;
        for (int i = 0; i < n; i++) {
            sum += Long.parseLong(st.nextToken());
        }
        out.println(sum);
        out.flush();
    }
}`
    },
    {
      id: 'go',
      name: 'Go (1.22+)',
      ext: '.go',
      hljs: 'go',
      speed: '~5 · 10^7 – 10^8 оп./с',
      olympiads: 'Codeforces, AtCoder, Yandex Contest, LeetCode',
      compileCmd: 'go build -o main main.go',
      pros: [
        'Молниеносная компиляция, простой синтаксис, нативные срезы и math/big',
        'Встроенные дженерики и пакет slices (slices.Sort, slices.BinarySearch)',
        'Устойчивая производительность без прогрева JIT'
      ],
      cons: [
        'Нет встроенного сбалансированного дерева (set/map с lower_bound)',
        'container/heap требует реализации интерфейса (Len/Less/Swap/Push/Pop)'
      ],
      starterCode: R`package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    in := bufio.NewReaderSize(os.Stdin, 1<<20)
    out := bufio.NewWriterSize(os.Stdout, 1<<20)
    defer out.Flush()

    var n int
    if _, err := fmt.Fscan(in, &n); err != nil {
        return
    }
    var sum int64
    for i := 0; i < n; i++ {
        var x int64
        fmt.Fscan(in, &x)
        sum += x
    }
    fmt.Fprintln(out, sum)
}`
    }
  ];

  /* ========================================================================
     Интерактивная матрица перевода синтаксиса (Rosetta Stone)
     ======================================================================== */
  D.syntaxMatrix = [
    {
      id: 'fastio',
      title: '01. Быстрый ввод и вывод (10^6 чисел)',
      cpp: R`ios::sync_with_stdio(false);
cin.tie(nullptr);
int x; cin >> x;
cout << x << "\n"; // не endl!`,
      python: R`import sys
data = sys.stdin.buffer.read().split()
x = int(data[0])
sys.stdout.write(f"{x}\n")`,
      rust: R`let mut s = String::new();
io::stdin().read_to_string(&mut s).unwrap();
let mut it = s.split_whitespace();
let x: i64 = it.next().unwrap().parse().unwrap();`,
      java: R`BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
StringTokenizer st = new StringTokenizer(br.readLine());
int x = Integer.parseInt(st.nextToken());`,
      go: R`in := bufio.NewReaderSize(os.Stdin, 1<<20)
out := bufio.NewWriterSize(os.Stdout, 1<<20)
defer out.Flush()
var x int; fmt.Fscan(in, &x)`
    },
    {
      id: 'sort',
      title: '02. Сортировка с кастомным компаратором',
      cpp: R`sort(a.begin(), a.end(), [](const auto& x, const auto& y) {
    return x.first != y.first ? x.first < y.first : x.second > y.second;
});`,
      python: R`a.sort(key=lambda p: (p[0], -p[1]))`,
      rust: R`a.sort_unstable_by(|x, y| x.0.cmp(&y.0).then(y.1.cmp(&x.1)));`,
      java: R`Arrays.sort(a, (x, y) -> x[0] != y[0]
    ? Integer.compare(x[0], y[0])
    : Integer.compare(y[1], x[1]));`,
      go: R`slices.SortFunc(a, func(x, y Pair) int {
    if x.A != y.A { return cmp.Compare(x.A, y.A) }
    return cmp.Compare(y.B, x.B)
})`
    },
    {
      id: 'binsearch',
      title: '03. Бинарный поиск (первый элемент >= X)',
      cpp: R`int idx = lower_bound(a.begin(), a.end(), x) - a.begin();`,
      python: R`from bisect import bisect_left
idx = bisect_left(a, x)`,
      rust: R`let idx = a.partition_point(|&v| v < x);`,
      java: R`int l = 0, r = a.length;
while (l < r) {
    int m = (l + r) >>> 1;
    if (a[m] < x) l = m + 1; else r = m;
}`,
      go: R`idx := sort.Search(len(a), func(i int) bool { return a[i] >= x })`
    },
    {
      id: 'heap',
      title: '04. Мин-куча (Priority Queue для Дейкстры)',
      cpp: R`priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>> pq;
pq.push({0, start});
auto [d, v] = pq.top(); pq.pop();`,
      python: R`import heapq
pq = [(0, start)]
d, v = heapq.heappop(pq)
heapq.heappush(pq, (nd, to))`,
      rust: R`use std::collections::BinaryHeap;
use std::cmp::Reverse;
let mut pq = BinaryHeap::new();
pq.push(Reverse((0i64, start)));
let Reverse((d, v)) = pq.pop().unwrap();`,
      java: R`PriorityQueue<long[]> pq = new PriorityQueue<>(Comparator.comparingLong(e -> e[0]));
pq.add(new long[]{0, start});
long[] cur = pq.poll();`,
      go: R`// Требует тип с Len/Less/Swap/Push/Pop
heap.Push(&pq, State{dist: 0, v: start})
cur := heap.Pop(&pq).(State)`
    },
    {
      id: 'ordered_set',
      title: '05. Упорядоченное множество (lower_bound на set)',
      cpp: R`set<int> s;
s.insert(10);
auto it = s.lower_bound(7); // первый >= 7`,
      python: R`# В stdlib нет RB-дерева! Используют:
# sortedcontainers (если доступен) или Fenwick + сжатие координат`,
      rust: R`use std::collections::BTreeSet;
let mut s = BTreeSet::new();
s.insert(10);
let first_ge = s.range(7..).next();`,
      java: R`TreeSet<Integer> s = new TreeSet<>();
s.add(10);
Integer firstGe = s.ceiling(7); // первый >= 7`,
      go: R`// В stdlib нет RB-дерева; используют сжатие координат + Fenwick
// или самописное Treap / Red-Black дерево`
    },
    {
      id: 'deque',
      title: '06. Двусторонняя очередь (BFS / 0-1 BFS / Монотонный дек)',
      cpp: R`deque<int> dq;
dq.push_front(s); dq.push_back(u);
int v = dq.front(); dq.pop_front();`,
      python: R`from collections import deque
dq = deque([s])
dq.appendleft(u); dq.append(v)
x = dq.popleft()`,
      rust: R`use std::collections::VecDeque;
let mut dq = VecDeque::new();
dq.push_front(s); dq.push_back(u);
let v = dq.pop_front().unwrap();`,
      java: R`ArrayDeque<Integer> dq = new ArrayDeque<>();
dq.addFirst(s); dq.addLast(u);
int v = dq.pollFirst();`,
      go: R`// Простая очередь на срезе (для BFS):
q := []int{s}
for len(q) > 0 { v := q[0]; q = q[1:] }`
    },
    {
      id: 'bigint',
      title: '07. Сверхбольшие числа (BigInt / 128-bit)',
      cpp: R`__int128 x = (__int128)a * b % mod; // GCC/Clang 64-bit`,
      python: R`x = (a * b) ** 100  # встроенный BigInt произвольной длины`,
      rust: R`let x: i128 = (a as i128) * (b as i128) % (m as i128);`,
      java: R`BigInteger x = BigInteger.valueOf(a).multiply(BigInteger.valueOf(b));`,
      go: R`x := new(big.Int).Mul(big.NewInt(a), big.NewInt(b))`
    },
    {
      id: 'bits',
      title: '08. Битовые функции (popcount, countr_zero)',
      cpp: R`int pc = popcount(u);     // C++20 <bit>
int tz = countr_zero(u);`,
      python: R`pc = u.bit_count()        # Python 3.10+
bw = u.bit_length()`,
      rust: R`let pc = u.count_ones();
let tz = u.trailing_zeros();`,
      java: R`int pc = Long.bitCount(u);
int tz = Long.numberOfTrailingZeros(u);`,
      go: R`pc := bits.OnesCount64(u)
tz := bits.TrailingZeros64(u)`
    }
  ];

  /* ========================================================================
     12 новых шаблонов на Python 3, Rust, Java 21, Go (итого 30 шаблонов!)
     ======================================================================== */
  D.templates.push(
    {
      id: 'py-base',
      title: '[Python 3 / PyPy3] Стартовый олимпиадный шаблон',
      description: 'Чтение всего входа одним буфером sys.stdin.buffer.read(), снятие лимита рекурсии и быстрый вывод через буфер.',
      lang: 'python',
      code: R`import sys
sys.setrecursionlimit(300_000)

def solve() -> None:
    data = sys.stdin.buffer.read().split()
    if not data:
        return
    it = iter(data)
    t = 1
    # t = int(next(it))
    out = []
    for _ in range(t):
        n = int(next(it))
        arr = [int(next(it)) for _ in range(n)]
        out.append(str(sum(arr)))
    sys.stdout.write("\n".join(out) + "\n")

if __name__ == "__main__":
    solve()`
    },
    {
      id: 'py-dijkstra',
      title: '[Python 3] Алгоритм Дейкстры на heapq',
      description: 'Классическая реализация Дейкстры на двоичной куче heapq с восстановлением кратчайшего пути.',
      lang: 'python',
      code: R`import heapq

def dijkstra(n: int, adj: list[list[tuple[int, int]]], start: int):
    INF = 10**18
    dist = [INF] * (n + 1)
    parent = [-1] * (n + 1)
    dist[start] = 0
    pq = [(0, start)]

    while pq:
        d, v = heapq.heappop(pq)
        if d != dist[v]:
            continue
        for to, w in adj[v]:
            nd = d + w
            if nd < dist[to]:
                dist[to] = nd
                parent[to] = v
                heapq.heappush(pq, (nd, to))
    return dist, parent`
    },
    {
      id: 'py-dsu',
      title: '[Python 3] Итеративная СНМ (DSU)',
      description: 'Итеративный find со сжатием пути (без рекурсии — максимально быстро на PyPy3).',
      lang: 'python',
      code: R`class DSU:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.size = [1] * n
        self.comps = n

    def find(self, x: int) -> int:
        root = x
        while self.parent[root] != root:
            root = self.parent[root]
        while self.parent[x] != root:
            self.parent[x], x = root, self.parent[x]
        return root

    def unite(self, a: int, b: int) -> bool:
        a, b = self.find(a), self.find(b)
        if a == b:
            return False
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        self.comps -= 1
        return True`
    },
    {
      id: 'py-segtree',
      title: '[Python 3] Итеративное дерево отрезков',
      description: 'Восходящее дерево отрезков на 2N памяти — в 4–5 раз быстрее рекурсивного в Python/PyPy3.',
      lang: 'python',
      code: R`class SegTree:
    def __init__(self, data: list[int]):
        self.n = len(data)
        self.tree = [0] * (2 * self.n)
        self.tree[self.n:] = data
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]

    def update(self, idx: int, val: int) -> None:
        i = idx + self.n
        self.tree[i] = val
        i >>= 1
        while i:
            self.tree[i] = self.tree[2 * i] + self.tree[2 * i + 1]
            i >>= 1

    def query(self, l: int, r: int) -> int:
        # Полуинтервал [l, r)
        res = 0
        l += self.n
        r += self.n
        while l < r:
            if l & 1:
                res += self.tree[l]
                l += 1
            if r & 1:
                r -= 1
                res += self.tree[r]
            l >>= 1
            r >>= 1
        return res`
    },
    {
      id: 'rs-base',
      title: '[Rust] Стартовый шаблон с быстрым Scanner + BufWriter',
      description: 'Боевой шаблон на Rust 2021 без внешних крейтов: потоковое чтение байтов и буферизованный вывод.',
      lang: 'rust',
      code: R`use std::io::{self, BufWriter, Read, Write};

struct Scanner<'a> {
    it: std::str::SplitWhitespace<'a>,
}
impl<'a> Scanner<'a> {
    fn new(s: &'a str) -> Self { Self { it: s.split_whitespace() } }
    fn next<T: std::str::FromStr>(&mut self) -> T {
        self.it.next().unwrap().parse().ok().unwrap()
    }
}

fn main() {
    let mut buf = String::new();
    io::stdin().read_to_string(&mut buf).unwrap();
    if buf.trim().is_empty() { return; }
    let mut sc = Scanner::new(&buf);
    let out = io::stdout();
    let mut w = BufWriter::new(out.lock());

    let n: usize = sc.next();
    let mut sum: i64 = 0;
    for _ in 0..n { sum += sc.next::<i64>(); }
    writeln!(w, "{}", sum).unwrap();
}`
    },
    {
      id: 'rs-dsu',
      title: '[Rust] Система непересекающихся множеств (DSU)',
      description: 'Быстрая реализация DSU на Rust со сжатием пути и объединением по размеру.',
      lang: 'rust',
      code: R`struct Dsu {
    p: Vec<usize>,
    sz: Vec<usize>,
}

impl Dsu {
    fn new(n: usize) -> Self {
        Self { p: (0..n).collect(), sz: vec![1; n] }
    }
    fn find(&mut self, mut x: usize) -> usize {
        while self.p[x] != x {
            self.p[x] = self.p[self.p[x]];
            x = self.p[x];
        }
        x
    }
    fn unite(&mut self, a: usize, b: usize) -> bool {
        let (mut ra, mut rb) = (self.find(a), self.find(b));
        if ra == rb { return false; }
        if self.sz[ra] < self.sz[rb] { std::mem::swap(&mut ra, &mut rb); }
        self.p[rb] = ra;
        self.sz[ra] += self.sz[rb];
        true
    }
}`
    },
    {
      id: 'rs-dijkstra',
      title: '[Rust] Алгоритм Дейкстры (BinaryHeap + Reverse)',
      description: 'Поиск кратчайших путей на Rust с использованием std::cmp::Reverse для мин-кучи.',
      lang: 'rust',
      code: R`use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn dijkstra(adj: &[Vec<(usize, i64)>], start: usize) -> Vec<i64> {
    const INF: i64 = 4_000_000_000_000_000_000;
    let mut dist = vec![INF; adj.len()];
    let mut pq = BinaryHeap::new();
    dist[start] = 0;
    pq.push(Reverse((0i64, start)));

    while let Some(Reverse((d, v))) = pq.pop() {
        if d != dist[v] { continue; }
        for &(to, w) in &adj[v] {
            if d + w < dist[to] {
                dist[to] = d + w;
                pq.push(Reverse((dist[to], to)));
            }
        }
    }
    dist
}`
    },
    {
      id: 'rs-fenwick',
      title: '[Rust] Дерево Фенвика (BIT)',
      description: 'Компактное дерево Фенвика на Rust (0-индексация).',
      lang: 'rust',
      code: R`struct Fenwick {
    bit: Vec<i64>,
}

impl Fenwick {
    fn new(n: usize) -> Self { Self { bit: vec![0; n + 1] } }
    fn add(&mut self, mut i: usize, delta: i64) {
        i += 1;
        while i < self.bit.len() {
            self.bit[i] += delta;
            i += i & i.wrapping_neg();
        }
    }
    fn prefix(&self, mut i: usize) -> i64 {
        let mut s = 0;
        i += 1;
        while i > 0 {
            s += self.bit[i];
            i -= i & i.wrapping_neg();
        }
        s
    }
}`
    },
    {
      id: 'java-base',
      title: '[Java 21] Быстрый FastScanner + PrintWriter шаблон',
      description: 'Сверхбыстрый побайтовый FastScanner для Java (читает 10^6 чисел за ~120 мс вместо TLE на java.util.Scanner).',
      lang: 'java',
      code: R`import java.io.*;

public class Main {
    static final class FastScanner {
        private final InputStream in = System.in;
        private final byte[] buf = new byte[1 << 16];
        private int ptr = 0, len = 0;
        private int readByte() throws IOException {
            if (ptr >= len) {
                len = in.read(buf);
                ptr = 0;
                if (len <= 0) return -1;
            }
            return buf[ptr++];
        }
        long nextLong() throws IOException {
            int c = readByte();
            while (c <= 32) {
                if (c == -1) return Long.MIN_VALUE;
                c = readByte();
            }
            long sign = 1;
            if (c == '-') { sign = -1; c = readByte(); }
            long val = 0;
            while (c > 32) {
                val = val * 10 + (c - '0');
                c = readByte();
            }
            return val * sign;
        }
        int nextInt() throws IOException { return (int) nextLong(); }
    }

    public static void main(String[] args) throws Exception {
        FastScanner fs = new FastScanner();
        PrintWriter out = new PrintWriter(new BufferedOutputStream(System.out));
        int n = fs.nextInt();
        long sum = 0;
        for (int i = 0; i < n; i++) sum += fs.nextLong();
        out.println(sum);
        out.flush();
    }
}`
    },
    {
      id: 'java-dsu',
      title: '[Java 21] DSU (СНМ) на примитивных массивах',
      description: 'Реализация DSU без лишних аллокаций объектов и GC-нагрузки.',
      lang: 'java',
      code: R`static final class DSU {
    int[] parent, size;
    DSU(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }
    boolean unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
}`
    },
    {
      id: 'go-base',
      title: '[Go 1.22+] Быстрый стартовый шаблон (bufio)',
      description: 'Стандартная заготовка для олимпиад на Go с буферизацией 1 МБ на ввод и вывод.',
      lang: 'go',
      code: R`package main

import (
    "bufio"
    "fmt"
    "os"
)

func main() {
    in := bufio.NewReaderSize(os.Stdin, 1<<20)
    out := bufio.NewWriterSize(os.Stdout, 1<<20)
    defer out.Flush()

    var t int
    if _, err := fmt.Fscan(in, &t); err != nil {
        return
    }
    for ; t > 0; t-- {
        var a, b int64
        fmt.Fscan(in, &a, &b)
        fmt.Fprintln(out, a+b)
    }
}`
    },
    {
      id: 'go-dijkstra',
      title: '[Go 1.22+] Алгоритм Дейкстры с container/heap',
      description: 'Полная типовая реализация мин-кучи и Дейкстры на стандартной библиотеке Go.',
      lang: 'go',
      code: R`type Edge struct{ To int; W int64 }
type Item struct{ Dist int64; V int }
type MinHeap []Item
func (h MinHeap) Len() int           { return len(h) }
func (h MinHeap) Less(i, j int) bool { return h[i].Dist < h[j].Dist }
func (h MinHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *MinHeap) Push(x any)        { *h = append(*h, x.(Item)) }
func (h *MinHeap) Pop() any {
    old := *h; n := len(old); x := old[n-1]; *h = old[:n-1]; return x
}

func dijkstra(adj [][]Edge, start int) []int64 {
    const INF int64 = 4e18
    dist := make([]int64, len(adj))
    for i := range dist { dist[i] = INF }
    dist[start] = 0
    pq := &MinHeap{{0, start}}
    heap.Init(pq)
    for pq.Len() > 0 {
        cur := heap.Pop(pq).(Item)
        if cur.Dist != dist[cur.V] { continue }
        for _, e := range adj[cur.V] {
            if cur.Dist+e.W < dist[e.To] {
                dist[e.To] = cur.Dist + e.W
                heap.Push(pq, Item{dist[e.To], e.To})
            }
        }
    }
    return dist
}`
    }
  );

  /* ========================================================================
     Многоязычные решения (Python 3 + Rust + Java + Go) для 10 топовых задач
     ======================================================================== */
  const multiLangSolutions = {
    'cf4a-watermelon': {
      python: R`import sys
w = int(sys.stdin.read().strip())
print("YES" if w >= 4 and w % 2 == 0 else "NO")`,
      rust: R`use std::io::{self, Read};

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let w: i32 = s.trim().parse().unwrap();
    println!("{}", if w >= 4 && w % 2 == 0 { "YES" } else { "NO" });
}`,
      java: R`import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int w = sc.nextInt();
        System.out.println(w >= 4 && w % 2 == 0 ? "YES" : "NO");
    }
}`,
      go: R`package main
import "fmt"
func main() {
    var w int
    fmt.Scan(&w)
    if w >= 4 && w%2 == 0 { fmt.Println("YES") } else { fmt.Println("NO") }
}`
    },
    'vsosh-divisors': {
      python: R`import sys

def main():
    MAXN = 1_000_000
    spf = list(range(MAXN + 1))
    i = 2
    while i * i <= MAXN:
        if spf[i] == i:
            for j in range(i * i, MAXN + 1, i):
                if spf[j] == j:
                    spf[j] = i
        i += 1

    data = sys.stdin.buffer.read().split()
    if not data:
        return
    q = int(data[0])
    out = []
    for k in range(1, q + 1):
        x = int(data[k])
        ans = 1
        while x > 1:
            p = spf[x]
            cnt = 0
            while x % p == 0:
                x //= p
                cnt += 1
            ans *= cnt + 1
        out.append(str(ans))
    sys.stdout.write("\n".join(out) + "\n")

if __name__ == "__main__":
    main()`,
      rust: R`use std::io::{self, BufWriter, Read, Write};

fn main() {
    const MAXN: usize = 1_000_000;
    let mut spf: Vec<usize> = (0..=MAXN).collect();
    let mut i = 2;
    while i * i <= MAXN {
        if spf[i] == i {
            let mut j = i * i;
            while j <= MAXN {
                if spf[j] == j { spf[j] = i; }
                j += i;
            }
        }
        i += 1;
    }

    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let mut it = s.split_whitespace();
    let q: usize = match it.next() { Some(v) => v.parse().unwrap(), None => return };
    let out = io::stdout();
    let mut w = BufWriter::new(out.lock());

    for _ in 0..q {
        let mut x: usize = it.next().unwrap().parse().unwrap();
        let mut ans: u64 = 1;
        while x > 1 {
            let p = spf[x];
            let mut cnt = 0;
            while x % p == 0 { x /= p; cnt += 1; }
            ans *= cnt + 1;
        }
        writeln!(w, "{}", ans).unwrap();
    }
}`
    },
    'ioi1994-triangle': {
      python: R`import sys

data = list(map(int, sys.stdin.read().split()))
if data:
    n = data[0]
    tri = []
    pos = 1
    for i in range(1, n + 1):
        tri.append(data[pos:pos + i])
        pos += i
    for i in range(n - 2, -1, -1):
        for j in range(i + 1):
            tri[i][j] += max(tri[i + 1][j], tri[i + 1][j + 1])
    print(tri[0][0])`,
      rust: R`use std::io::{self, Read};

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let mut it = s.split_whitespace().map(|x| x.parse::<i32>().unwrap());
    let n = match it.next() { Some(v) => v as usize, None => return };
    let mut dp: Vec<Vec<i32>> = (1..=n).map(|len| (0..len).map(|_| it.next().unwrap()).collect()).collect();
    for i in (0..n.saturating_sub(1)).rev() {
        for j in 0..=i {
            dp[i][j] += dp[i + 1][j].max(dp[i + 1][j + 1]);
        }
    }
    println!("{}", dp[0][0]);
}`
    },
    'cf279b-books': {
      python: R`import sys

data = list(map(int, sys.stdin.buffer.read().split()))
if data:
    n, t = data[0], data[1]
    a = data[2:]
    s = 0
    l = 0
    ans = 0
    for r in range(n):
        s += a[r]
        while s > t:
            s -= a[l]
            l += 1
        if r - l + 1 > ans:
            ans = r - l + 1
    print(ans)`,
      rust: R`use std::io::{self, Read};

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let mut it = s.split_whitespace().map(|x| x.parse::<i64>().unwrap());
    let n = match it.next() { Some(v) => v as usize, None => return };
    let t = it.next().unwrap();
    let a: Vec<i64> = (0..n).map(|_| it.next().unwrap()).collect();

    let (mut sum, mut l, mut ans) = (0i64, 0usize, 0usize);
    for r in 0..n {
        sum += a[r];
        while sum > t {
            sum -= a[l];
            l += 1;
        }
        ans = ans.max(r + 1 - l);
    }
    println!("{}", ans);
}`
    },
    'cf455a-boredom': {
      python: R`import sys

data = list(map(int, sys.stdin.buffer.read().split()))
if data:
    n = data[0]
    a = data[1:]
    mx = max(a)
    cnt = [0] * (mx + 1)
    for x in a:
        cnt[x] += 1
    prev2, prev1 = 0, cnt[1] if mx >= 1 else 0
    for v in range(2, mx + 1):
        prev2, prev1 = prev1, max(prev1, prev2 + v * cnt[v])
    print(prev1)`,
      rust: R`use std::io::{self, Read};

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let mut it = s.split_whitespace().map(|x| x.parse::<usize>().unwrap());
    let n = match it.next() { Some(v) => v, None => return };
    let mut cnt = vec![0i64; 100_001];
    let mut mx = 0usize;
    for _ in 0..n {
        let x = it.next().unwrap();
        cnt[x] += 1;
        mx = mx.max(x);
    }
    let (mut prev2, mut prev1) = (0i64, cnt[1]);
    for v in 2..=mx {
        let cur = prev1.max(prev2 + (v as i64) * cnt[v]);
        prev2 = prev1;
        prev1 = cur;
    }
    println!("{}", prev1);
}`
    },
    'cf20c-dijkstra': {
      python: R`import sys
import heapq

def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    if not data:
        return
    n, m = data[0], data[1]
    adj = [[] for _ in range(n + 1)]
    pos = 2
    for _ in range(m):
        u, v, w = data[pos], data[pos + 1], data[pos + 2]
        pos += 3
        adj[u].append((v, w))
        adj[v].append((u, w))

    INF = 10**18
    dist = [INF] * (n + 1)
    parent = [-1] * (n + 1)
    dist[1] = 0
    pq = [(0, 1)]
    while pq:
        d, v = heapq.heappop(pq)
        if d != dist[v]:
            continue
        for to, w in adj[v]:
            nd = d + w
            if nd < dist[to]:
                dist[to] = nd
                parent[to] = v
                heapq.heappush(pq, (nd, to))

    if dist[n] == INF:
        print(-1)
        return
    path = []
    cur = n
    while cur != -1:
        path.append(cur)
        cur = parent[cur]
    path.reverse()
    print(" ".join(map(str, path)))

if __name__ == "__main__":
    main()`,
      rust: R`use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::io::{self, Read};

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let mut it = s.split_whitespace().map(|x| x.parse::<i64>().unwrap());
    let n = match it.next() { Some(v) => v as usize, None => return };
    let m = it.next().unwrap() as usize;

    let mut adj = vec![Vec::new(); n + 1];
    for _ in 0..m {
        let u = it.next().unwrap() as usize;
        let v = it.next().unwrap() as usize;
        let w = it.next().unwrap();
        adj[u].push((v, w));
        adj[v].push((u, w));
    }

    const INF: i64 = 4_000_000_000_000_000_000;
    let mut dist = vec![INF; n + 1];
    let mut parent = vec![0usize; n + 1];
    let mut pq = BinaryHeap::new();
    dist[1] = 0;
    pq.push(Reverse((0i64, 1usize)));

    while let Some(Reverse((d, v))) = pq.pop() {
        if d != dist[v] { continue; }
        for &(to, w) in &adj[v] {
            if d + w < dist[to] {
                dist[to] = d + w;
                parent[to] = v;
                pq.push(Reverse((dist[to], to)));
            }
        }
    }

    if dist[n] == INF {
        println!("-1");
        return;
    }
    let mut path = Vec::new();
    let mut cur = n;
    while cur != 0 {
        path.push(cur.to_string());
        cur = parent[cur];
    }
    path.reverse();
    println!("{}", path.join(" "));
}`
    },
    'cf1526c2-potions': {
      python: R`import sys
import heapq

data = list(map(int, sys.stdin.buffer.read().split()))
if data:
    hp = 0
    pq = []
    for x in data[1:]:
        hp += x
        heapq.heappush(pq, x)
        if hp < 0:
            hp -= heapq.heappop(pq)
    print(len(pq))`,
      rust: R`use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::io::{self, Read};

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let mut it = s.split_whitespace().map(|x| x.parse::<i64>().unwrap());
    let n = match it.next() { Some(v) => v as usize, None => return };
    let mut pq = BinaryHeap::new();
    let mut hp = 0i64;
    for _ in 0..n {
        let x = it.next().unwrap();
        hp += x;
        pq.push(Reverse(x));
        if hp < 0 {
            if let Some(Reverse(mn)) = pq.pop() { hp -= mn; }
        }
    }
    println!("{}", pq.len());
}`
    },
    'cf126b-password': {
      python: R`import sys

s = sys.stdin.read().strip()
if s:
    n = len(s)
    z = [0] * n
    l = r = 0
    for i in range(1, n):
        if i <= r:
            z[i] = min(r - i + 1, z[i - l])
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] - 1 > r:
            l, r = i, i + z[i] - 1

    max_z = 0
    for i in range(1, n):
        if i + z[i] == n and max_z >= z[i]:
            print(s[:z[i]])
            sys.exit(0)
        if z[i] > max_z:
            max_z = z[i]
    print("Just a legend")`,
      rust: R`use std::io::{self, Read};

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let s = input.trim().as_bytes();
    let n = s.len();
    if n == 0 { return; }

    let mut z = vec![0usize; n];
    let (mut l, mut r) = (0usize, 0usize);
    for i in 1..n {
        if i <= r { z[i] = (r - i + 1).min(z[i - l]); }
        while i + z[i] < n && s[z[i]] == s[i + z[i]] { z[i] += 1; }
        if i + z[i] > r + 1 { l = i; r = i + z[i] - 1; }
    }

    let mut max_z = 0usize;
    for i in 1..n {
        if i + z[i] == n && max_z >= z[i] {
            println!("{}", std::str::from_utf8(&s[..z[i]]).unwrap());
            return;
        }
        max_z = max_z.max(z[i]);
    }
    println!("Just a legend");
}`
    },
    'cf1213g-path-queries': {
      python: R`import sys

def main():
    data = list(map(int, sys.stdin.buffer.read().split()))
    if not data:
        return
    n, m = data[0], data[1]
    edges = []
    pos = 2
    for _ in range(n - 1):
        u, v, w = data[pos], data[pos + 1], data[pos + 2]
        pos += 3
        edges.append((w, u, v))
    edges.sort()

    queries = sorted((data[pos + i], i) for i in range(m))
    parent = list(range(n + 1))
    sz = [1] * (n + 1)

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    ans = [0] * m
    cur = 0
    ptr = 0
    for q, idx in queries:
        while ptr < n - 1 and edges[ptr][0] <= q:
            _, u, v = edges[ptr]
            ru, rv = find(u), find(v)
            if ru != rv:
                if sz[ru] < sz[rv]:
                    ru, rv = rv, ru
                cur += sz[ru] * sz[rv]
                parent[rv] = ru
                sz[ru] += sz[rv]
            ptr += 1
        ans[idx] = cur
    print(" ".join(map(str, ans)))

if __name__ == "__main__":
    main()`,
      rust: R`use std::io::{self, Read};

fn find(p: &mut [usize], mut x: usize) -> usize {
    while p[x] != x {
        p[x] = p[p[x]];
        x = p[x];
    }
    x
}

fn main() {
    let mut s = String::new();
    io::stdin().read_to_string(&mut s).unwrap();
    let mut it = s.split_whitespace().map(|x| x.parse::<usize>().unwrap());
    let n = match it.next() { Some(v) => v, None => return };
    let m = it.next().unwrap();

    let mut edges = Vec::with_capacity(n - 1);
    for _ in 0..n - 1 {
        let u = it.next().unwrap();
        let v = it.next().unwrap();
        let w = it.next().unwrap();
        edges.push((w, u, v));
    }
    edges.sort_unstable();

    let mut queries: Vec<(usize, usize)> = (0..m).map(|i| (it.next().unwrap(), i)).collect();
    queries.sort_unstable();

    let mut p: Vec<usize> = (0..=n).collect();
    let mut sz = vec![1i64; n + 1];
    let mut ans = vec![0i64; m];
    let (mut cur, mut ptr) = (0i64, 0usize);

    for (q, idx) in queries {
        while ptr < n - 1 && edges[ptr].0 <= q {
            let (_, u, v) = edges[ptr];
            let (mut ru, mut rv) = (find(&mut p, u), find(&mut p, v));
            if ru != rv {
                if sz[ru] < sz[rv] { std::mem::swap(&mut ru, &mut rv); }
                cur += sz[ru] * sz[rv];
                p[rv] = ru;
                sz[ru] += sz[rv];
            }
            ptr += 1;
        }
        ans[idx] = cur;
    }
    let out: Vec<String> = ans.into_iter().map(|x| x.to_string()).collect();
    println!("{}", out.join(" "));
}`
    },
    'cf380c-brackets': {
      python: R`import sys

def main():
    data = sys.stdin.buffer.read().split()
    if not data:
        return
    s = data[0]
    n = len(s)
    matched = [0] * (2 * n)
    op = [0] * (2 * n)
    cl = [0] * (2 * n)
    for i, ch in enumerate(s):
        if ch == 40:  # '('
            op[n + i] = 1
        else:
            cl[n + i] = 1
    for i in range(n - 1, 0, -1):
        t = op[2 * i] if op[2 * i] < cl[2 * i + 1] else cl[2 * i + 1]
        matched[i] = matched[2 * i] + matched[2 * i + 1] + t
        op[i] = op[2 * i] + op[2 * i + 1] - t
        cl[i] = cl[2 * i] + cl[2 * i + 1] - t

    m = int(data[1])
    out = []
    pos = 2
    for _ in range(m):
        l = int(data[pos]) - 1 + n
        r = int(data[pos + 1]) + n
        pos += 2
        lm = lo = lc = 0
        rm = ro = rc = 0
        while l < r:
            if l & 1:
                t = lo if lo < cl[l] else cl[l]
                lm += matched[l] + t
                lo += op[l] - t
                lc += cl[l] - t
                l += 1
            if r & 1:
                r -= 1
                t = op[r] if op[r] < rc else rc
                rm += matched[r] + t
                ro += op[r] - t
                rc += cl[r] - t
            l >>= 1
            r >>= 1
        t = lo if lo < rc else rc
        out.append(str(2 * (lm + rm + t)))
    sys.stdout.write("\n".join(out) + "\n")

if __name__ == "__main__":
    main()`,
      rust: R`use std::io::{self, BufWriter, Read, Write};

#[derive(Clone, Copy, Default)]
struct Node { m: i32, o: i32, c: i32 }

fn merge(a: Node, b: Node) -> Node {
    let t = a.o.min(b.c);
    Node { m: a.m + b.m + t, o: a.o + b.o - t, c: a.c + b.c - t }
}

fn main() {
    let mut input = String::new();
    io::stdin().read_to_string(&mut input).unwrap();
    let mut it = input.split_whitespace();
    let s = match it.next() { Some(v) => v.as_bytes(), None => return };
    let n = s.len();
    let mut tree = vec![Node::default(); 2 * n];
    for i in 0..n {
        tree[n + i] = if s[i] == b'(' { Node { m: 0, o: 1, c: 0 } } else { Node { m: 0, o: 0, c: 1 } };
    }
    for i in (1..n).rev() {
        tree[i] = merge(tree[2 * i], tree[2 * i + 1]);
    }
    let m: usize = it.next().unwrap().parse().unwrap();
    let out = io::stdout();
    let mut w = BufWriter::new(out.lock());
    for _ in 0..m {
        let mut l: usize = it.next().unwrap().parse::<usize>().unwrap() - 1 + n;
        let mut r: usize = it.next().unwrap().parse::<usize>().unwrap() + n;
        let (mut rl, mut rr) = (Node::default(), Node::default());
        while l < r {
            if l & 1 == 1 { rl = merge(rl, tree[l]); l += 1; }
            if r & 1 == 1 { r -= 1; rr = merge(tree[r], rr); }
            l >>= 1; r >>= 1;
        }
        writeln!(w, "{}", 2 * merge(rl, rr).m).unwrap();
    }
}`
    }
  };

  D.problems.forEach((p) => {
    if (multiLangSolutions[p.id]) {
      p.solutions = multiLangSolutions[p.id];
    }
  });

  /* ========================================================================
     34 новых проверенных ресурса (итого 100 проверенных источников!)
     ======================================================================== */
  D.archives.push(
    { id: 'arch-learncpp', name: 'LearnCpp.com', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://www.learncpp.com/', description: 'Лучший в мире бесплатный последовательный учебник по современному C++ с нуля до C++20/23.' },
    { id: 'arch-py-docs', name: 'Python 3 Official Docs', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://docs.python.org/3/', description: 'Официальная документация стандартной библиотеки Python 3: bisect, heapq, collections, itertools, math.' },
    { id: 'arch-pypy', name: 'PyPy (JIT-компилятор Python)', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://www.pypy.org/', description: 'Быстрый JIT-рантайм Python 3, ускоряющий олимпиадные циклы в 5–10 раз — стандарт для сдачи Python на Codeforces.' },
    { id: 'arch-rust-book', name: 'The Rust Programming Language (The Book)', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://doc.rust-lang.org/book/', description: 'Официальная книга по Rust: владение, заимствование, трейты, дженерики и безопасные абстракции без потерь скорости.' },
    { id: 'arch-rust-example', name: 'Rust by Example', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://doc.rust-lang.org/rust-by-example/', description: 'Изучение Rust через запускаемые примеры кода прямо в браузере.' },
    { id: 'arch-rust-std', name: 'Rust Standard Library Docs', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://doc.rust-lang.org/std/', description: 'Полный справочник std Rust: Vec, VecDeque, BinaryHeap, BTreeSet, BTreeMap, slice::partition_point.' },
    { id: 'arch-rustlings', name: 'Rustlings (интерактивные упражнения)', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://github.com/rust-lang/rustlings', description: 'Официальный тренажёр из 90+ коротких задач для набивания руки в синтаксисе и borrow checker Rust.' },
    { id: 'arch-go-docs', name: 'Go Official Documentation', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://go.dev/doc/', description: 'Официальная документация Go: пакеты bufio, slices, sort, container/heap, math/big и Effective Go.' },
    { id: 'arch-go-example', name: 'Go by Example', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://gobyexample.com/', description: 'Сверхбыстрое введение в Go на коротких аннотированных примерах.' },
    { id: 'arch-go-tour', name: 'A Tour of Go', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://go.dev/tour/welcome/1', description: 'Интерактивный официальный тур по языку Go в браузере.' },
    { id: 'arch-java-learn', name: 'Dev.java (Official Java Learn)', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://dev.java/learn/', description: 'Официальное современное руководство по Java 21, коллекциям, дженерикам и производительности JVM.' },
    { id: 'arch-kotlin-cp', name: 'Kotlin for Competitive Programming', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://kotlinlang.org/docs/competitive-programming.html', description: 'Официальный гайд JetBrains по спортивному программированию на Kotlin (быстрый ввод/вывод, трюки, Kotlin Heroes).' },
    { id: 'arch-yt-errichto', name: 'Errichto Algorithms (YouTube)', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://www.youtube.com/@Errichto', description: 'Топовые видеолекции Камиля Дебовски (призёра ICPC и Google Code Jam) по ДП, матрицам, бинарному поиску и разборам.' },
    { id: 'arch-yt-colin', name: 'Colin Galen (YouTube)', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://www.youtube.com/@ColinGalen', description: 'Глубокие разборы задач Codeforces 1600–2400+, тематические стримы по графам, ДП и деревьям отрезков.' },
    { id: 'arch-yt-secondthread', name: 'SecondThread (YouTube)', category: 'Документация ЯП и YouTube', lang: 'EN', url: 'https://www.youtube.com/@SecondThread', description: 'Лучший видеокурс по алгоритмам на деревьях (Tree Basics), разборы на Java/C++ и стратегии ICPC.' },

    // Специальные подборки, библиотеки и судьи
    { id: 'arch-atcoder-dp', name: 'AtCoder Educational DP Contest (A–Z)', category: 'Онлайн-судьи', lang: 'EN / JP', url: 'https://atcoder.jp/contests/dp', description: 'Легендарный набор из 26 эталонных задач по динамическому программированию: от кузнечика до CHT, деревьев и матриц.' },
    { id: 'arch-atcoder-acl-practice', name: 'AtCoder Library Practice Contest', category: 'Онлайн-судьи', lang: 'EN / JP', url: 'https://atcoder.jp/contests/practice2', description: '12 идеальных задач для обкатки DSU, Фенвика, Lazy SegTree, MaxFlow, MinCostFlow, 2-SAT, SCC и Convolution.' },
    { id: 'arch-coderun', name: 'Яндекс CodeRun', category: 'Онлайн-судьи', lang: 'RU', url: 'https://coderun.yandex.ru/', description: 'Платформа тренировочных алгоритмических задач от Яндекса по трекам (Бэкенд, Алгоритмы, ML) с поддержкой C++/Python/Go/Java.' },
    { id: 'arch-rosalind', name: 'Rosalind (Алгоритмы и биоинформатика)', category: 'Онлайн-судьи', lang: 'EN', url: 'https://rosalind.info/problems/locations/', description: 'Уникальный тренажёр строковых алгоритмов, графов де Брёйна, выравнивания ДП и суффиксных структур.' },
    { id: 'arch-exercism', name: 'Exercism (70+ языков с менторством)', category: 'Учебники и курсы', lang: 'EN', url: 'https://exercism.org/', description: 'Бесплатные практические треки по C++, Rust, Python, Go и Java для быстрого освоения идиом нового языка.' },
    { id: 'arch-codewars', name: 'Codewars', category: 'Онлайн-судьи', lang: 'EN', url: 'https://www.codewars.com/', description: 'Тысячи коротких ката-задач на 50+ языках с возможностью сравнивать свой код с лучшими решениями сообщества.' },
    { id: 'arch-neetcode', name: 'NeetCode (Roadmap & 150)', category: 'Учебники и курсы', lang: 'EN', url: 'https://neetcode.io/', description: 'Структурированный граф из 150 ключевых алгоритмических задач для собеседований с решениями на C++, Python, Java, Go, Rust.' },
    { id: 'arch-roadmap-dsa', name: 'roadmap.sh — Data Structures & Algorithms', category: 'Учебники и курсы', lang: 'EN', url: 'https://roadmap.sh/datastructures-and-algorithms', description: 'Интерактивная карта изучения структур данных и алгоритмов с ссылками на теорию.' },
    { id: 'arch-stepik', name: 'Stepik (Каталог курсов по C++ и алгоритмам)', category: 'Учебники и курсы', lang: 'RU', url: 'https://stepik.org/catalog', description: 'Бесплатные русскоязычные курсы CSC / Яндекса / ВШЭ по C++, Python и «Алгоритмы: теория и практика».' },
    { id: 'arch-ejudge', name: 'ejudge (Олимпиадная система проверки)', category: 'Инструменты и трекеры', lang: 'RU / EN', url: 'https://ejudge.ru/', description: 'Открытая тестирующая система, используемая на ВсОШ, МОШ и десятках российских школьных и вузовских олимпиад.' },
    { id: 'arch-usfca-vis', name: 'USFCA Data Structure Visualizations', category: 'Инструменты и трекеры', lang: 'EN', url: 'https://www.cs.usfca.edu/~galles/visualization/Algorithms.html', description: 'Классические пошаговые визуализации B-деревьев, красно-чёрных деревьев, куч, Дейкстры, Флойда и сортировок.' },
    { id: 'arch-cp-algo-nav', name: 'CP-Algorithms Full Topic Index', category: 'Учебники и курсы', lang: 'EN', url: 'https://cp-algorithms.com/navigation.html', description: 'Полное оглавление всех 150+ статей энциклопедии CP-Algorithms на одной странице.' },
    { id: 'arch-acl', name: 'AtCoder Library (ACL) — C++', category: 'Книги и справочники', lang: 'EN', url: 'https://github.com/atcoder/ac-library', description: 'Официальная C++ библиотека AtCoder: DSU, Fenwick, LazySegTree, Modint, MaxFlow, MinCostFlow, SCC, 2-SAT, Convolution.' },
    { id: 'arch-pyrival', name: 'PyRival (Олимпиадная библиотека Python/PyPy)', category: 'Книги и справочники', lang: 'EN', url: 'https://github.com/cheran-senthil/PyRival', description: 'Самая известная библиотека быстрых алгоритмов для Python 3 / PyPy3: FastIO, сегмент-деревья, Диниц, FFT, геометрия.' },
    { id: 'arch-rust-algo', name: 'EbTech / rust-algorithms', category: 'Книги и справочники', lang: 'EN', url: 'https://github.com/EbTech/rust-algorithms', description: 'Проверенная олимпиадная библиотека алгоритмов и структур данных на чистом Rust (графы, строки, потоки, геометрия).' },
    { id: 'arch-thealgo-cpp', name: 'TheAlgorithms / C-Plus-Plus', category: 'Книги и справочники', lang: 'EN', url: 'https://github.com/TheAlgorithms/C-Plus-Plus', description: 'Открытый каталог реализаций сотен алгоритмов на современном C++ с тестами.' },
    { id: 'arch-thealgo-py', name: 'TheAlgorithms / Python', category: 'Книги и справочники', lang: 'EN', url: 'https://github.com/TheAlgorithms/Python', description: 'Крупнейший открытый репозиторий алгоритмов на Python 3 для быстрого прототипирования.' },
    { id: 'arch-thealgo-rs', name: 'TheAlgorithms / Rust', category: 'Книги и справочники', lang: 'EN', url: 'https://github.com/TheAlgorithms/Rust', description: 'Идиоматичные реализации алгоритмов на Rust с модульными тестами.' },
    { id: 'arch-thealgo-go', name: 'TheAlgorithms / Go', category: 'Книги и справочники', lang: 'EN', url: 'https://github.com/TheAlgorithms/Go', description: 'Чистые реализации структур данных и алгоритмов на Go с дженериками.' }
  );
})();
