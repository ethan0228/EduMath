// 小數除法的直式計算（純函式，給探索頁的步驟引導器使用）

export interface Dec {
  /** 去掉小數點的整數值，例如 "3.36" → 336 */
  int: number;
  /** 小數位數，例如 "3.36" → 2 */
  scale: number;
  /** 原本寫法去掉小數點的數字串（保留前導 0），例如 "0.6" → "06" */
  digits: string;
  /** 小數點在 digits 的第幾個字之後，例如 "0.6" → 1；整數則等於 digits.length */
  point: number;
}

export function parseDec(s: string): Dec {
  const [i, f = ''] = s.split('.');
  return { int: Number(i + f), scale: f.length, digits: i + f, point: i.length };
}

export interface Step {
  /** 這一步商寫在第幾個欄位 */
  col: number;
  /** 這一步要拿來除的數 */
  working: number;
  /** 商 × 除數 */
  product: number;
}

export interface LongDivision {
  /** 移動小數點後的除數（整數） */
  divisor: number;
  /** 移動小數點後的被除數，每一欄一個數字 */
  cols: number[];
  /** 小數點位在第 pointAfter 欄之前（= 整數部分的位數） */
  pointAfter: number;
  /** 被除數原本就有小數部分（或為了除盡補 0） */
  hasDecimal: boolean;
  /** 每一欄的商 */
  quotientDigits: number[];
  steps: Step[];
  remainder: number;
  /** 被除數、除數同時乘以 10 的幾次方 */
  shift: number;
  quotient: number;
}

const MAX_EXTRA_ZEROS = 4;

/** 例如 longDivision('3.36', '0.8') → 33.6 ÷ 8 的直式 */
export function longDivision(dividend: string, divisor: string): LongDivision {
  const a = parseDec(dividend);
  const b = parseDec(divisor);
  const shift = b.scale;
  const newInt = a.scale >= shift ? a.int : a.int * 10 ** (shift - a.scale);
  const newScale = Math.max(a.scale - shift, 0);

  let str = String(newInt);
  while (str.length <= newScale) str = '0' + str; // 0.36 → "036"
  const cols = str.split('').map(Number);
  const pointAfter = cols.length - newScale;

  const quotientDigits: number[] = [];
  const steps: Step[] = [];
  let cur = 0;
  let extra = 0;
  for (let i = 0; i < cols.length || (cur !== 0 && extra < MAX_EXTRA_ZEROS); i++) {
    if (i >= cols.length) {
      cols.push(0);
      extra++;
    }
    cur = cur * 10 + cols[i];
    const q = Math.floor(cur / b.int);
    quotientDigits.push(q);
    if (q > 0) {
      steps.push({ col: i, working: cur, product: q * b.int });
      cur -= q * b.int;
    }
  }

  const decimals = cols.length - pointAfter;
  const qInt = Number(quotientDigits.join(''));
  return {
    divisor: b.int,
    cols,
    pointAfter,
    hasDecimal: decimals > 0,
    quotientDigits,
    steps,
    remainder: cur,
    shift,
    quotient: qInt / 10 ** decimals,
  };
}
