import { frac, type Fraction } from '../lib/math';

/** 解析一般數字（整數或小數），失敗回傳 null */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/,/g, '').replace(/[０-９．]/g, (c) =>
    c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xfee0),
  );
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}

/**
 * 分數輸入元件送出的格式為 "whole|n|d"，三格都可留白：
 *   "2||"     → 2
 *   "|3|4"    → 3/4
 *   "1|1|2"   → 1又1/2
 * 回傳 { value: 假分數, written: 學生寫的樣子 }
 */
export interface ParsedFraction {
  value: Fraction;
  whole: number;
  n: number;
  d: number;
  hasFractionPart: boolean;
}

export function parseFraction(raw: string): ParsedFraction | null {
  const parts = raw.split('|');
  if (parts.length !== 3) {
    const num = parseNumber(raw);
    if (num === null || !Number.isInteger(num)) return null;
    return { value: frac(num), whole: num, n: 0, d: 1, hasFractionPart: false };
  }
  const [w, n, d] = parts.map((p) => p.trim());
  const whole = w === '' ? 0 : parseNumber(w);
  if (whole === null || !Number.isInteger(whole) || whole < 0) return null;
  if (n === '' && d === '') {
    if (w === '') return null;
    return { value: frac(whole), whole, n: 0, d: 1, hasFractionPart: false };
  }
  const nn = parseNumber(n);
  const dd = parseNumber(d);
  if (nn === null || dd === null || !Number.isInteger(nn) || !Number.isInteger(dd) || dd <= 0 || nn < 0) {
    return null;
  }
  return {
    value: frac(whole * dd + nn, dd),
    whole,
    n: nn,
    d: dd,
    hasFractionPart: true,
  };
}

/** 解析 "2×2×3×5"，接受 × x X * · 和空白 */
export function parseFactors(raw: string): number[] | null {
  const s = raw.trim();
  if (!s) return null;
  const parts = s.split(/[×xX*·\s]+/).filter(Boolean);
  const nums = parts.map((p) => parseNumber(p));
  if (nums.some((n) => n === null || !Number.isInteger(n) || n <= 0)) return null;
  return nums as number[];
}
