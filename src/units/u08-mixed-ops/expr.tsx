// 小型算式引擎：解析「2.4 + 0.6 × 5」「(1/2 − 0.25) ÷ 3/4」，用分數做精確計算，
// 並可以一步一步化簡（探索頁與解法都用它）。
import type { ReactNode } from 'react';
import { F, ShowFrac } from '../../components/Frac';
import { frac, simplify, type Fraction } from '../../lib/math';

export type Op = '+' | '−' | '×' | '÷';
export type Expr =
  | { k: 'num'; v: Fraction; dec: boolean }
  | { k: 'op'; op: Op; l: Expr; r: Expr; paren: boolean };

// ---------- 分數運算 ----------
export const add = (a: Fraction, b: Fraction) => simplify(frac(a.n * b.d + b.n * a.d, a.d * b.d));
export const sub = (a: Fraction, b: Fraction) => simplify(frac(a.n * b.d - b.n * a.d, a.d * b.d));
export const mul = (a: Fraction, b: Fraction) => simplify(frac(a.n * b.n, a.d * b.d));
export const div = (a: Fraction, b: Fraction): Fraction | null => (b.n === 0 ? null : simplify(frac(a.n * b.d, a.d * b.n)));

export function apply(op: Op, a: Fraction, b: Fraction): Fraction | null {
  if (op === '+') return add(a, b);
  if (op === '−') return sub(a, b);
  if (op === '×') return mul(a, b);
  return div(a, b);
}

/** 分母只有 2、5 的質因數 → 可以寫成有限小數 */
export function isTerminating(f: Fraction): boolean {
  let d = simplify(f).d;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1;
}

/** 精確的小數字串（不經過浮點數），例如 27/20 → "1.35" */
export function decString(f: Fraction): string {
  const s = simplify(f);
  const neg = s.n < 0;
  let n = Math.abs(s.n);
  const d = s.d;
  const whole = Math.floor(n / d);
  n -= whole * d;
  let digits = '';
  for (let i = 0; i < 6 && n !== 0; i++) {
    n *= 10;
    digits += Math.floor(n / d);
    n %= d;
  }
  return `${neg ? '-' : ''}${whole}${digits ? '.' + digits : ''}`;
}

export const toNumber = (f: Fraction) => f.n / f.d;

// ---------- 解析 ----------
const TOKEN = /\d+(?:\.\d+)?(?:\/\d+)?|[+−×÷()]/g;

function normalize(src: string) {
  return src.replace(/\s+/g, '').replace(/-/g, '−').replace(/\*/g, '×');
}

function numToken(t: string): Expr {
  if (t.includes('/')) {
    const [n, d] = t.split('/').map(Number);
    return { k: 'num', v: simplify(frac(n, d)), dec: false };
  }
  if (t.includes('.')) {
    const [w, f] = t.split('.');
    const d = 10 ** f.length;
    return { k: 'num', v: simplify(frac(Number(w) * d + Number(f), d)), dec: true };
  }
  return { k: 'num', v: frac(Number(t)), dec: true };
}

/**
 * flat = true：不管先乘除後加減，一律由左往右（用來診斷「由左往右算」的迷思）
 * 括號一律保留；若要模擬「忽略括號」，把括號字元拿掉再解析即可。
 */
export function parse(src: string, { flat = false }: { flat?: boolean } = {}): Expr {
  const tokens = normalize(src).match(TOKEN) ?? [];
  let i = 0;
  const peek = () => tokens[i];

  const factor = (): Expr => {
    const t = tokens[i++];
    if (t === '(') {
      const e = expr();
      i++; // ')'
      return e.k === 'op' ? { ...e, paren: true } : e;
    }
    if (t === undefined) throw new Error(`算式不完整：${src}`);
    return numToken(t);
  };
  const term = (): Expr => {
    let l = factor();
    while (peek() === '×' || peek() === '÷') {
      const op = tokens[i++] as Op;
      l = { k: 'op', op, l, r: factor(), paren: false };
    }
    return l;
  };
  const flatExpr = (): Expr => {
    let l = factor();
    while (peek() && peek() !== ')') {
      const op = tokens[i++] as Op;
      l = { k: 'op', op, l, r: factor(), paren: false };
    }
    return l;
  };
  function expr(): Expr {
    if (flat) return flatExpr();
    let l = term();
    while (peek() === '+' || peek() === '−') {
      const op = tokens[i++] as Op;
      l = { k: 'op', op, l, r: term(), paren: false };
    }
    return l;
  }
  return expr();
}

export function evaluate(e: Expr): Fraction | null {
  if (e.k === 'num') return e.v;
  const a = evaluate(e.l);
  const b = evaluate(e.r);
  if (!a || !b) return null;
  return apply(e.op, a, b);
}

export function evalString(src: string, opts?: { flat?: boolean }): Fraction | null {
  return evaluate(parse(src, opts));
}

// ---------- 一步一步化簡 ----------

/** 下一個要算的地方：後序走訪時第一個「左右都是數」的運算 */
export function nextTarget(e: Expr): Expr | null {
  if (e.k === 'num') return null;
  return nextTarget(e.l) ?? nextTarget(e.r) ?? (e.l.k === 'num' && e.r.k === 'num' ? e : null);
}

function replace(e: Expr, target: Expr, by: Expr): Expr {
  if (e === target) return by;
  if (e.k === 'num') return e;
  return { ...e, l: replace(e.l, target, by), r: replace(e.r, target, by) };
}

export interface Step {
  expr: Expr; // 這一行的算式
  target: Expr | null; // 這一行接下來要算的部分
}

/** 從原式一路化簡到一個數，回傳每一行 */
export function steps(e: Expr): Step[] {
  const out: Step[] = [];
  let cur = e;
  for (let guard = 0; guard < 20; guard++) {
    const t = nextTarget(cur);
    out.push({ expr: cur, target: t });
    if (!t || t.k !== 'op' || t.l.k !== 'num' || t.r.k !== 'num') break;
    const v = apply(t.op, t.l.v, t.r.v);
    if (!v) break;
    const dec = t.l.dec && t.r.dec && isTerminating(v);
    cur = replace(cur, t, { k: 'num', v, dec });
  }
  return out;
}

/** 這一步用了哪個規則（給吉祥物說） */
export function ruleFor(root: Expr, target: Expr): string {
  if (target.k !== 'op') return '';
  if (target.paren) return '括號裡面要先算！';
  const hasAddSub = (e: Expr): boolean => e.k === 'op' && (e.op === '+' || e.op === '−' || hasAddSub(e.l) || hasAddSub(e.r));
  if ((target.op === '×' || target.op === '÷') && hasAddSub(root)) return '先乘除，後加減！';
  return '同一級的運算，由左往右算。';
}

// ---------- 顯示 ----------

export function ShowNum({ v, dec }: { v: Fraction; dec: boolean }) {
  if (v.d === 1) return <span>{v.n}</span>;
  if (dec && isTerminating(v)) return <span>{decString(v)}</span>;
  return <ShowFrac f={v} mixed />;
}

export function Render({ e, highlight }: { e: Expr; highlight?: Expr | null }): ReactNode {
  let body: ReactNode;
  if (e.k === 'num') {
    body = e.v.d !== 1 && !e.dec ? <F n={e.v.n} d={e.v.d} /> : <ShowNum v={e.v} dec={e.dec} />;
  } else {
    body = (
      <>
        {e.paren && '('}
        <Render e={e.l} highlight={highlight} />
        <span className="mx-1.5">{e.op}</span>
        <Render e={e.r} highlight={highlight} />
        {e.paren && ')'}
      </>
    );
  }
  if (e === highlight) {
    return <span className="rounded-lg bg-amber-200 px-1 ring-2 ring-amber-400">{body}</span>;
  }
  return <span className="inline-flex items-center">{body}</span>;
}

/** 解法：把每一行都列出來 */
export function StepLines({ src }: { src: string }) {
  const ss = steps(parse(src));
  return (
    <div className="space-y-1 font-mono text-xl">
      {ss.map((s, i) => (
        <div key={i} className="flex flex-wrap items-center gap-1">
          <span className="w-5 text-slate-400">{i === 0 ? '' : '='}</span>
          <Render e={s.expr} highlight={s.target} />
        </div>
      ))}
    </div>
  );
}
