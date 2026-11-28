// 數學工具與可重現的亂數（錯題本需要用同一個 seed 重新產生同一題）

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

export function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

/** 質因數分解，由小到大，例如 60 → [2, 2, 3, 5] */
export function primeFactors(n: number): number[] {
  const out: number[] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    while (m % p === 0) {
      out.push(p);
      m /= p;
    }
  }
  if (m > 1) out.push(m);
  return out;
}

export interface Fraction {
  n: number; // 分子
  d: number; // 分母（> 0）
}

export function frac(n: number, d = 1): Fraction {
  if (d === 0) throw new Error('分母不能是 0');
  if (d < 0) return { n: -n, d: -d };
  return { n, d };
}

export function simplify(f: Fraction): Fraction {
  const g = gcd(f.n, f.d) || 1;
  return frac(f.n / g, f.d / g);
}

export function isSimplest(f: Fraction): boolean {
  return gcd(f.n, f.d) === 1;
}

export function fracEq(a: Fraction, b: Fraction): boolean {
  return a.n * b.d === b.n * a.d;
}

export function fracMul(a: Fraction, b: Fraction): Fraction {
  return simplify(frac(a.n * b.n, a.d * b.d));
}

export function fracDiv(a: Fraction, b: Fraction): Fraction {
  return simplify(frac(a.n * b.d, a.d * b.n));
}

export function fracValue(f: Fraction): number {
  return f.n / f.d;
}

/** 假分數轉帶分數：7/3 → { whole: 2, n: 1, d: 3 } */
export function toMixed(f: Fraction): { whole: number; n: number; d: number } {
  const s = simplify(f);
  const whole = Math.floor(s.n / s.d);
  return { whole, n: s.n - whole * s.d, d: s.d };
}

/** 把小數誤差去掉，例如 3.14 * 49 → 153.86 */
export function round(x: number, digits = 4): number {
  const k = 10 ** digits;
  return Math.round(x * k) / k;
}

export function fmt(x: number): string {
  return String(round(x));
}

// ---- 可重現的亂數 ----

export type Rng = () => number;

/** mulberry32：給相同 seed 一定得到相同序列 */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}
