// 動畫示範：一支鉛筆 5 元，買越多支，總價跟著變多 → 正比
import Demo, { ease, moveTo, type DemoStep } from '../../components/Demo';

const PRICE = 5;
const MAX = 4;

// 圖表座標
const OX = 560;
const OY = 300;
const SX = 70; // 每 1 支
const SY = 11; // 每 1 元
const gx = (n: number) => OX + n * SX;
const gy = (y: number) => OY - y * SY;

const COIN_X = 470;
const COIN_Y = 290;

const steps: DemoStep[] = [
  { say: <>一支鉛筆 <b>5 元</b>。買越多支，總價會怎麼變？</>, ms: 3200 },
  { say: <>買 1 支 → 付 <b>5 元</b>。在圖上點一個點 (1, 5)。</>, ms: 3000 },
  { say: <>買 2 支 → <b>10 元</b>。</>, ms: 2600 },
  { say: <>買 3 支 → <b>15 元</b>。</>, ms: 2600 },
  { say: <>買 4 支 → <b>20 元</b>。支數變 2 倍、3 倍，總價也變 2 倍、3 倍！</>, ms: 3800 },
  {
    say: (
      <>
        點連起來是一條<b>通過 0 的直線</b>，而且 總價 ÷ 支數 一直是 5。這種關係叫做<b>正比</b>：總價 = 5 × 支數。
      </>
    ),
  },
];

function Pencil() {
  return (
    <g aria-hidden>
      <rect width="110" height="18" rx="3" fill="#facc15" stroke="#a16207" strokeWidth="2" />
      <rect x="-14" width="16" height="18" rx="3" fill="#fb7185" stroke="#be123c" strokeWidth="2" />
      <path d="M110 0 l22 9 l-22 9z" fill="#fde7c7" stroke="#a16207" strokeWidth="2" />
      <path d="M126 6.5 l6 2.5 l-6 2.5z" fill="#334155" />
    </g>
  );
}

function Coin() {
  return (
    <g aria-hidden>
      <ellipse rx="26" ry="9" cy="4" fill="#b45309" />
      <ellipse rx="26" ry="9" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
      <text y="6" textAnchor="middle" fontSize="13" fontWeight="900" fill="#78350f">
        5元
      </text>
    </g>
  );
}

export default function PencilDemo() {
  return (
    <Demo title="買鉛筆：總價跟著支數一起變" steps={steps}>
      {(step) => {
        const bought = Math.min(MAX, step);
        return (
          <svg viewBox="0 0 900 360" className="block h-auto w-full" role="img" aria-label="買鉛筆的動畫：支數和總價成正比">
            {/* 貨架與櫃台 */}
            <text x="110" y="34" textAnchor="middle" fontSize="18" fontWeight="700" fill="#334155">
              貨架（每支 5 元）
            </text>
            <rect x="20" y="170" width="190" height="10" rx="4" fill="#a16207" />
            <text x="320" y="34" textAnchor="middle" fontSize="18" fontWeight="700" fill="#334155">
              買了 {bought} 支
            </text>
            <rect x="240" y="300" width="270" height="12" rx="4" fill="#a16207" />

            {/* 鉛筆：買了就從貨架滑到櫃台 */}
            {Array.from({ length: MAX }, (_, i) => {
              const done = i < bought;
              return (
                <g key={i} style={moveTo(done ? 255 : 46, done ? 282 - i * 22 : 60 + i * 28, { ms: 900 })}>
                  <Pencil />
                </g>
              );
            })}

            {/* 錢幣疊起來 */}
            {Array.from({ length: MAX }, (_, i) => {
              const done = i < bought;
              return (
                <g key={i} style={moveTo(COIN_X, done ? COIN_Y - 30 - i * 14 : COIN_Y - 160, { opacity: done ? 1 : 0, ms: 700, delay: 300 })}>
                  <Coin />
                </g>
              );
            })}
            <text x={COIN_X} y="338" textAnchor="middle" fontSize="20" fontWeight="900" fill="#b45309">
              {bought * PRICE} 元
            </text>

            {/* 圖表 */}
            <path d={`M${OX} ${gy(24)} V${OY} H${gx(MAX + 0.6)}`} fill="none" stroke="#334155" strokeWidth="3" />
            {[5, 10, 15, 20].map((y) => (
              <g key={y}>
                <path d={`M${OX} ${gy(y)} H${gx(MAX + 0.4)}`} stroke="#e2e8f0" strokeWidth="2" />
                <text x={OX - 10} y={gy(y) + 6} textAnchor="end" fontSize="16" fill="#64748b">
                  {y}
                </text>
              </g>
            ))}
            {[1, 2, 3, 4].map((n) => (
              <text key={n} x={gx(n)} y={OY + 24} textAnchor="middle" fontSize="16" fill="#64748b">
                {n}
              </text>
            ))}
            <text x={OX - 10} y={OY + 24} textAnchor="end" fontSize="16" fill="#64748b">
              0
            </text>
            <text x={gx(MAX + 0.5)} y={OY + 48} textAnchor="end" fontSize="16" fontWeight="700" fill="#334155">
              支數
            </text>
            <text x={OX - 4} y={gy(24) - 10} fontSize="16" fontWeight="700" fill="#334155">
              總價（元）
            </text>

            {/* 通過 0 的直線 */}
            <path
              d={`M${OX} ${OY} L${gx(MAX + 0.4)} ${gy((MAX + 0.4) * PRICE)}`}
              stroke="#0ea5e9"
              strokeWidth="5"
              strokeLinecap="round"
              opacity={step >= 5 ? 1 : 0}
              style={ease(900)}
            />
            {step >= 5 && <circle cx={OX} cy={OY} r="9" fill="#0ea5e9" />}

            {/* 點：從錢幣那邊飛到圖上 */}
            {Array.from({ length: MAX }, (_, i) => {
              const n = i + 1;
              const done = n <= bought;
              return (
                <g key={n} style={moveTo(done ? gx(n) : COIN_X, done ? gy(n * PRICE) : COIN_Y - 40, { opacity: done ? 1 : 0, ms: 900, delay: 700 })}>
                  <circle r="10" fill="#e11d48" stroke="#fff" strokeWidth="3" />
                  <text x="-14" y="-16" textAnchor="middle" fontSize="15" fontWeight="700" fill="#be123c">
                    ({n}, {n * PRICE})
                  </text>
                </g>
              );
            })}
            {step >= 5 && (
              <text x={gx(0.25)} y={gy(21)} fontSize="20" fontWeight="900" fill="#0369a1">
                總價 ÷ 支數 = 5
              </text>
            )}
          </svg>
        );
      }}
    </Demo>
  );
}
