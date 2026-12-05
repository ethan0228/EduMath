// 動畫示範：800 元的外套打 8 折——基準量、百分率、比較量
import Demo, { moveTo, type DemoStep } from '../../components/Demo';

const CELL = 26;
const GAP = 28;
const GRID_X = 230;
const GRID_Y = 50;
const SAVE_SHIFT = 250; // 省下的 2 行往右滑多遠

const steps: DemoStep[] = [
  { say: <>一件外套原價 <b>800 元</b>。這 800 元是「<b>基準量</b>」，看成 100%。</>, ms: 3800 },
  { say: <>把 800 元平分成 100 格，每 1 格就是 <b>1%</b>，800 ÷ 100 = <b>8 元</b>。</>, ms: 4000 },
  { say: <>打 8 折 = 只要付原價的 80%。把 20 格拿走！</>, sound: { cue: 'step', delay: 1440 }, ms: 3500 },
  { say: <>剩下 80 格：80 × 8 = <b>640 元</b>。這是要付的錢，也就是「<b>比較量</b>」。</>, ms: 4000 },
  { say: <>拿走的 20 格 = 20% = 160 元，就是省下來的錢。</>, ms: 3500 },
  { say: <>比較量 = 基準量 × 百分率：800 × 80% = <b>640 元</b>。</> },
];

function Jacket() {
  return (
    <g>
      <path d="M-40 -60 l-34 22 l12 40 l18 -8 v66 h88 v-66 l18 8 l12 -40 l-34 -22 q-40 22 -80 0z" fill="#38bdf8" stroke="#0369a1" strokeWidth="4" strokeLinejoin="round" />
      <path d="M0 -50 v108" stroke="#0369a1" strokeWidth="3" />
      {[-30, -8, 14, 36].map((y) => (
        <circle key={y} cx="7" cy={y} r="3" fill="#0369a1" />
      ))}
    </g>
  );
}

function Tag({ price, sale }: { price: string; sale?: string }) {
  return (
    <g>
      <path d="M0 0 h96 l18 22 l-18 22 h-96z" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />
      <circle cx="98" cy="22" r="4" fill="#92400e" />
      <text x="46" y={sale ? 18 : 30} textAnchor="middle" fontSize={sale ? 15 : 22} fontWeight="900" fill="#78350f" textDecoration={sale ? 'line-through' : undefined}>
        {price}
      </text>
      {sale && (
        <text x="46" y="38" textAnchor="middle" fontSize="19" fontWeight="900" fill="#dc2626">
          {sale}
        </text>
      )}
    </g>
  );
}

export default function DiscountDemo() {
  return (
    <Demo title="打 8 折要付多少錢？" steps={steps}>
      {(step) => (
        <svg viewBox="0 0 820 360" className="block h-auto w-full" role="img" aria-label="把 800 元分成 100 格再拿走 20 格的動畫">
          {/* 外套與價錢牌 */}
          <g transform="translate(100 150)">
            <Jacket />
          </g>
          <g transform="translate(40 240)">
            <Tag price="800 元" sale={step >= 3 ? '640 元' : undefined} />
          </g>

          {/* 100 格 */}
          {Array.from({ length: 100 }, (_, i) => {
            const row = Math.floor(i / 10);
            const col = i % 10;
            const saved = col >= 8 && step >= 2;
            const x = GRID_X + col * GAP + (saved ? SAVE_SHIFT : 0);
            const y = GRID_Y + row * GAP;
            const cut = step >= 1;
            const highlight = step === 1 && i === 0;
            return (
              <g key={i} style={moveTo(x, y, { ms: 900, delay: saved && step === 2 ? row * 60 : 0 })}>
                <rect
                  x={cut ? 0 : -1}
                  y={cut ? 0 : -1}
                  width={cut ? CELL : GAP}
                  height={cut ? CELL : GAP}
                  rx={cut ? 4 : 0}
                  fill={saved ? '#10b981' : highlight ? '#f59e0b' : '#fb923c'}
                  style={{ transition: 'all 700ms ease' }}
                />
              </g>
            );
          })}

          {/* 說明文字 */}
          {step === 0 && (
            <text x={GRID_X + 140} y={GRID_Y + 300} textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
              800 元 = 100%
            </text>
          )}
          {step === 1 && (
            <g>
              <path d={`M${GRID_X - 4} ${GRID_Y + 13} h-40`} stroke="#b45309" strokeWidth="3" />
              <text x={GRID_X - 48} y={GRID_Y - 8} textAnchor="end" fontSize="18" fontWeight="900" fill="#b45309">
                1 格 = 1%
              </text>
              <text x={GRID_X - 48} y={GRID_Y + 18} textAnchor="end" fontSize="18" fontWeight="900" fill="#b45309">
                = 8 元
              </text>
              <text x={GRID_X + 140} y={GRID_Y + 300} textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
                100 格，每格 8 元
              </text>
            </g>
          )}
          {step >= 2 && (
            <text x={GRID_X + 4 * GAP + 12} y={GRID_Y + 300} textAnchor="middle" fontSize="22" fontWeight="900" fill="#c2410c">
              {step >= 3 ? '付 80 格 = 80% = 640 元' : '付 80 格 = 80%'}
            </text>
          )}
          {step >= 2 && (
            <text x={GRID_X + 9 * GAP + SAVE_SHIFT - 14} y={GRID_Y + 300} textAnchor="middle" fontSize="22" fontWeight="900" fill="#047857">
              {step >= 4 ? '省 20% = 160 元' : '省 20 格'}
            </text>
          )}
          {step >= 5 && (
            <g>
              <rect x={GRID_X - 6} y="6" width="520" height="34" rx="10" fill="#fef3c7" />
              <text x={GRID_X + 254} y="30" textAnchor="middle" fontSize="20" fontWeight="900" fill="#78350f">
                基準量 800 元 × 80% = 比較量 640 元
              </text>
            </g>
          )}
        </svg>
      )}
    </Demo>
  );
}
