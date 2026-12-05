// 動畫示範：文具店買東西，看出四則混合計算的順序
// 100 −（15 × 3 + 30）：先乘、再算括號裡的加、最後減
import Demo, { moveTo, type DemoStep } from '../../components/Demo';

const B = 30; // 一塊 = 5 元
const GAP = 32;
const ROW_X = 80;
const ROW_Y = 215; // 合在一起的那一排
const BILL_Y = 285; // 100 元那一排
const PEN_X = [70, 210, 350];
const NOTE_X = 500;
const SHELF_Y = 128; // 商品下方的價錢積木

const steps: DemoStep[] = [
  { say: <>小傑買 3 枝筆（每枝 15 元）和 1 本 30 元的筆記本，付 100 元。每塊積木代表 5 元。</>, ms: 4000 },
  { say: <>先算乘法：3 枝筆的錢合在一起，15 × 3 = <b>45 元</b>。</>, ms: 3500 },
  { say: <>再算括號裡的加法：加上筆記本，45 + 30 = <b>75 元</b>。</>, ms: 3500 },
  { say: <>付了 100 元，把要付的 75 元放上去比一比。</>, ms: 3200 },
  { say: <>多出來的就是找回的錢：100 − 75 = <b>25 元</b>！</>, sound: { cue: 'step', delay: 1380 }, ms: 3500 },
  { say: <>記住順序：<b>括號裡先算；先乘除，後加減</b>。</> },
];

/** 每一步的算式：[文字, 是否是這一步剛算出來的] */
const EXPR: [string, boolean][][] = [
  [['100 − ( ', false], ['15 × 3', false], [' + 30 )', false]],
  [['100 − ( ', false], ['45', true], [' + 30 )', false]],
  [['100 − ', false], ['75', true]],
  [['100 − ', false], ['75', false]],
  [['25', true], [' 元', false]],
  [['100 − (15 × 3 + 30) = 25', true]],
];

function Block({ color, label }: { color: string; label?: string }) {
  return (
    <>
      <rect width={B} height={B} rx="5" fill={color} stroke="#fff" strokeWidth="2" />
      {label && (
        <text x={B / 2} y={20} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">
          {label}
        </text>
      )}
    </>
  );
}

function Pen() {
  return (
    <g>
      <rect x="0" y="0" width="96" height="16" rx="4" fill="#f97316" />
      <path d="M96 0 l20 8 l-20 8z" fill="#fde68a" />
      <path d="M110 6 l6 2 l-6 2z" fill="#334155" />
      <rect x="0" y="0" width="14" height="16" rx="3" fill="#c2410c" />
    </g>
  );
}

function Notebook() {
  return (
    <g>
      <rect width="120" height="70" rx="6" fill="#3b82f6" />
      <rect x="10" width="6" height="70" fill="#1d4ed8" />
      <rect x="34" y="18" width="70" height="16" rx="3" fill="#dbeafe" />
    </g>
  );
}

export default function ShopDemo() {
  return (
    <Demo title="文具店算帳：先算哪一步？" steps={steps}>
      {(step) => (
        <div>
          <p className="flex flex-wrap justify-center gap-0.5 bg-slate-50 py-3 text-3xl font-black tracking-wide text-slate-800" aria-label="算式">
            {EXPR[step].map(([t, hot], i) => (
              <span key={`${step}-${i}`} className={hot ? 'rounded-lg bg-amber-200 px-1 text-amber-900' : ''}>
                {t}
              </span>
            ))}
          </p>
          <svg viewBox="0 0 800 340" className="block h-auto w-full" role="img" aria-label="把買東西的錢合起來再找錢的動畫">
            {/* 商品 */}
            {PEN_X.map((x) => (
              <g key={x} transform={`translate(${x} 70)`} opacity={step >= 1 ? 0.35 : 1} style={{ transition: 'opacity 600ms' }}>
                <Pen />
                <text x="58" y="-12" textAnchor="middle" fontSize="18" fontWeight="700" fill="#9a3412">
                  15 元
                </text>
              </g>
            ))}
            <g transform={`translate(${NOTE_X} 30)`} opacity={step >= 2 ? 0.35 : 1} style={{ transition: 'opacity 600ms' }}>
              <Notebook />
              <text x="160" y="42" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1d4ed8">
                30 元
              </text>
            </g>

            {/* 100 元 */}
            {step >= 3 && (
              <text x={ROW_X - 12} y={BILL_Y + 21} textAnchor="end" fontSize="16" fontWeight="700" fill="#475569">
                100 元
              </text>
            )}
            {Array.from({ length: 20 }, (_, i) => {
              const change = i >= 15 && step >= 4;
              const x = change ? 560 + (i - 15) * GAP : ROW_X + i * GAP;
              const y = change ? ROW_Y - 70 : BILL_Y;
              return (
                <g key={`bill${i}`} style={moveTo(x, y, { ms: 900, delay: change ? (i - 15) * 120 : 0, opacity: step >= 3 ? 1 : 0 })}>
                  <Block color={change ? '#10b981' : '#cbd5e1'} />
                </g>
              );
            })}
            {step >= 4 && (
              <text x="640" y={ROW_Y - 82} textAnchor="middle" fontSize="20" fontWeight="900" fill="#047857">
                找回 25 元
              </text>
            )}

            {/* 筆的錢：3 枝 × 3 塊 */}
            {Array.from({ length: 9 }, (_, i) => {
              const p = Math.floor(i / 3);
              const k = i % 3;
              const y = step >= 3 ? BILL_Y : ROW_Y;
              const [x, yy] = step >= 1 ? [ROW_X + i * GAP, y] : [PEN_X[p] + 8 + k * GAP, SHELF_Y];
              return (
                <g key={`pen${i}`} style={moveTo(x, yy, { ms: 900, delay: step === 1 ? p * 200 : 0 })}>
                  <Block color="#f97316" label="5" />
                </g>
              );
            })}

            {/* 筆記本的錢：6 塊 */}
            {Array.from({ length: 6 }, (_, k) => {
              const y = step >= 3 ? BILL_Y : ROW_Y;
              const [x, yy] = step >= 2 ? [ROW_X + (9 + k) * GAP, y] : [NOTE_X + (k % 3) * GAP + 14, SHELF_Y - 20 + Math.floor(k / 3) * GAP];
              return (
                <g key={`note${k}`} style={moveTo(x, yy, { ms: 900 })}>
                  <Block color="#3b82f6" label="5" />
                </g>
              );
            })}

            {/* 合起來的那一排說明 */}
            {step >= 1 && step <= 2 && (
              <text x={ROW_X + (step === 1 ? 9 : 15) * GAP + 10} y={ROW_Y + 21} fontSize="20" fontWeight="900" fill="#0f172a">
                = {step === 1 ? 45 : 75} 元
              </text>
            )}
            {step >= 3 && (
              <path
                d={`M${ROW_X} ${BILL_Y - 10} h${15 * GAP - 2}`}
                stroke="#0f172a"
                strokeWidth="3"
                opacity="0.6"
              />
            )}
            {step >= 3 && (
              <text x={ROW_X + (15 * GAP) / 2} y={BILL_Y - 18} textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a">
                要付 75 元
              </text>
            )}
          </svg>
        </div>
      )}
    </Demo>
  );
}
