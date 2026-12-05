// 動畫示範：雞兔問題（8 個頭、22 隻腳），先假設全部是雞，再一隻一隻換成兔子
import Demo, { ease, moveTo, type DemoStep } from '../../components/Demo';

const HEADS = 8;
const LEGS = 22;
const SLOT_X = (i: number) => 70 + i * 100; // 每隻動物左上角 x
const ANIMAL_Y = 70;
const SIZE = 72;
const CELL = 28; // 腳的格子寬

const steps: DemoStep[] = [
  { say: <>籠子裡有 <b>8 個頭</b>、<b>22 隻腳</b>。雞和兔子各有幾隻？</>, ms: 3500 },
  { say: <>先假設<b>全部都是雞</b>：8 隻雞，每隻 2 隻腳，共 <b>16 隻腳</b>。</>, ms: 3500 },
  { say: <>可是要 22 隻腳，還<b>少了 6 隻</b>。（灰色格子）</>, ms: 3500 },
  { say: <>把 1 隻雞換成兔子：頭數不變，腳<b>多 2 隻</b> → 18 隻。</>, sound: { cue: 'step', delay: 950 }, ms: 3000 },
  { say: <>再換 1 隻 → 20 隻腳。</>, ms: 2800 },
  { say: <>再換 1 隻 → <b>22 隻腳</b>，剛剛好！</>, ms: 3000 },
  {
    say: (
      <>
        少的 6 隻腳 ÷ 每換一隻多 2 隻 = <b>3 隻兔子</b>，雞就是 8 − 3 = <b>5 隻</b>。
      </>
    ),
  },
];

function Chicken() {
  return (
    <svg viewBox="0 0 40 40" width={SIZE} height={SIZE} aria-hidden>
      <path d="M17 6 q2 -5 4 0 q2 -5 4 0 q-4 2 -8 0z" fill="#ef4444" />
      <ellipse cx="20" cy="22" rx="12" ry="11" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
      <circle cx="24" cy="17" r="1.8" fill="#1f2937" />
      <path d="M31 19 l5 2 l-5 2z" fill="#f97316" />
      <path d="M16 33 v5 M24 33 v5" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Rabbit() {
  return (
    <svg viewBox="0 0 40 40" width={SIZE} height={SIZE} aria-hidden>
      <ellipse cx="15" cy="9" rx="3" ry="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
      <ellipse cx="25" cy="9" rx="3" ry="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
      <ellipse cx="20" cy="24" rx="12" ry="10" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
      <circle cx="16" cy="21" r="1.6" fill="#1f2937" />
      <circle cx="24" cy="21" r="1.6" fill="#1f2937" />
      <ellipse cx="20" cy="25" rx="1.6" ry="1.2" fill="#fb7185" />
      <path d="M11 33 v5 M17 34 v4 M23 34 v4 M29 33 v5" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const rabbitsAt = (step: number) => Math.max(0, Math.min(3, step - 2));
const legsAt = (step: number) => (step < 1 ? 0 : 16 + 2 * rabbitsAt(step));

export default function ChickenRabbitDemo() {
  return (
    <Demo title="雞兔問題：先假設全部都是雞" steps={steps}>
      {(step) => {
        const rabbits = rabbitsAt(step);
        const legs = legsAt(step);
        const gridX = (900 - LEGS * CELL) / 2;
        return (
          <svg viewBox="0 0 900 340" className="block h-auto w-full" role="img" aria-label="雞兔問題的動畫：把雞一隻一隻換成兔子">
            {/* 籠子 */}
            <rect x="40" y="40" width="820" height="140" rx="14" fill="#fffbeb" stroke="#a16207" strokeWidth="4" />
            {Array.from({ length: 9 }, (_, k) => (
              <path key={k} d={`M${40 + k * 102.5} 40 v140`} stroke="#d6a35c" strokeWidth="2" opacity="0.5" />
            ))}

            {Array.from({ length: HEADS }, (_, i) => {
              const isRabbit = i < rabbits;
              const x = SLOT_X(i) + 4;
              return (
                <g key={i}>
                  {/* 還沒假設前：只看得到頭 */}
                  <g style={moveTo(x + 22, ANIMAL_Y + 26, { opacity: step === 0 ? 1 : 0 })}>
                    <circle cx="14" cy="14" r="16" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" />
                    <text x="14" y="22" textAnchor="middle" fontSize="22" fontWeight="900" fill="#64748b">
                      ?
                    </text>
                  </g>
                  {/* 雞：換成兔子時往上飛走 */}
                  <g style={moveTo(x, isRabbit ? ANIMAL_Y - 60 : ANIMAL_Y, { opacity: step >= 1 && !isRabbit ? 1 : 0, ms: 700 })}>
                    <Chicken />
                  </g>
                  {/* 兔子：從上面跳下來 */}
                  <g style={moveTo(x, isRabbit ? ANIMAL_Y : ANIMAL_Y - 60, { opacity: isRabbit ? 1 : 0, ms: 700, delay: 250 })}>
                    <Rabbit />
                  </g>
                  {step >= 1 && (
                    <text x={x + SIZE / 2} y={ANIMAL_Y + SIZE + 24} textAnchor="middle" fontSize="18" fontWeight="700" fill={isRabbit ? '#7c3aed' : '#b45309'}>
                      {isRabbit ? '4 隻腳' : '2 隻腳'}
                    </text>
                  )}
                </g>
              );
            })}

            {/* 腳的格子：目標 22 格 */}
            <text x={gridX} y="232" fontSize="20" fontWeight="700" fill="#334155">
              腳的數量：<tspan fill={legs === LEGS ? '#059669' : '#0f172a'} fontWeight="900">{legs}</tspan> / 22
            </text>
            {Array.from({ length: LEGS }, (_, k) => {
              const filled = k < legs;
              const extra = k >= 16 && filled; // 換成兔子多出來的腳
              return (
                <rect
                  key={k}
                  x={gridX + k * CELL + 2}
                  y="248"
                  width={CELL - 4}
                  height="40"
                  rx="5"
                  fill={filled ? (extra ? '#a78bfa' : '#fbbf24') : '#f1f5f9'}
                  stroke={step >= 2 && !filled ? '#94a3b8' : '#e2e8f0'}
                  strokeWidth="2"
                  strokeDasharray={step >= 2 && !filled ? '4 3' : undefined}
                  style={ease(500, filled ? (k % 2) * 120 : 0)}
                />
              );
            })}
            {step >= 2 && step < 6 && legs < LEGS && (
              <text x={gridX + ((legs + LEGS) / 2) * CELL} y="316" textAnchor="middle" fontSize="18" fontWeight="700" fill="#64748b">
                還少 {LEGS - legs} 隻
              </text>
            )}
            {step >= 6 && (
              <text x="450" y="322" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
                6 ÷ 2 = 3 隻兔子，8 − 3 = 5 隻雞
              </text>
            )}
          </svg>
        );
      }}
    </Demo>
  );
}
