import type { Fraction } from '../lib/math';
import { toMixed } from '../lib/math';

/** 直式分數，例如 <F n={3} d={4} />；可帶整數部分 whole */
export function F({ n, d, whole }: { n: number | string; d: number | string; whole?: number | string }) {
  const hasWhole = whole !== undefined && whole !== 0;
  return (
    <span className="inline-flex items-center align-middle mx-0.5">
      <span className="sr-only">{hasWhole ? `${whole} 又 ` : ''}{`${d} 分之 ${n}`}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {hasWhole && <span className="mr-0.5">{whole}</span>}
        <span className="inline-flex flex-col items-center leading-none text-[0.85em]">
          <span className="px-0.5">{n}</span>
          <span className="border-t-2 border-current w-full" />
          <span className="px-0.5">{d}</span>
        </span>
      </span>
    </span>
  );
}

/** 顯示一個分數：整數直接顯示，假分數可選擇顯示成帶分數 */
export function ShowFrac({ f, mixed = false }: { f: Fraction; mixed?: boolean }) {
  if (f.d === 1) return <span>{f.n}</span>;
  if (mixed && f.n > f.d) {
    const m = toMixed(f);
    if (m.n === 0) return <span>{m.whole}</span>;
    return <F whole={m.whole} n={m.n} d={m.d} />;
  }
  return <F n={f.n} d={f.d} />;
}
