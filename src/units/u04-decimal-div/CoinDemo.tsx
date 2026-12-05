// 動畫示範：7.2 元，每人分 0.6 元 → 換成 72 個 1 角、每堆 6 角，可以分 12 堆；直式中小數點移動同樣的位數
import Demo, { ease, moveTo, type DemoStep } from '../../components/Demo';

const DIMES = 72;
const R = 11; // 1 角硬幣半徑

const steps: DemoStep[] = [
  { say: <>小芳有 <b>7.2 元</b>：7 個 1 元和 2 個 1 角。每人分 <b>0.6 元</b>，可以分給幾個人？</>, ms: 3800 },
  { say: <>把 1 元都換成 1 角：1 元 = 10 角，7 元就是 70 角，加上 2 角，一共 <b>72 個 1 角</b>。0.6 元就是 <b>6 角</b>。</>, ms: 4200 },
  { say: <>每 6 個 1 角放成一堆……</>, sound: { cue: 'step', delay: 1560 }, ms: 3200 },
  { say: <>數一數，剛好 <b>12 堆</b>！所以 7.2 ÷ 0.6 = 72 ÷ 6 = 12，可以分給 12 個人。</>, ms: 4200 },
  { say: <>用直式算：除數 0.6 和被除數 7.2，小數點<b>一起往右搬 1 位</b>（都 × 10），變成 72 ÷ 6。</>, ms: 4200 },
  { say: <>72 ÷ 6 = <b>12</b>。被除數和除數都乘以 10，商不變。</> },
];

/** 第 c 個 1 角在第 step 步的位置 */
function dimePos(c: number, step: number): [number, number] {
  if (step === 0) {
    // 還沒換開：前 70 個藏在對應的 1 元硬幣裡，最後 2 個是原本的 1 角
    if (c < 70) return [62 + Math.floor(c / 10) * 60, 130];
    return [62 + 7 * 60 + (c - 70) * 28, 130];
  }
  if (step === 1) return [44 + (c % 12) * 28, 70 + Math.floor(c / 12) * 28];
  // 6 個一堆：2 欄 × 3 列，一排 6 堆
  const p = Math.floor(c / 6);
  const k = c % 6;
  return [46 + (p % 6) * 80 + (k % 2) * 25, 66 + Math.floor(p / 6) * 120 + Math.floor(k / 2) * 25];
}

/** 直式裡的一個字 */
function Digit({ ch, x, y, faded }: { ch: string; x: number; y: number; faded?: boolean }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize="36" fontWeight="800" fill="#0f172a" opacity={faded ? 0.15 : 1} style={ease(700, 600)} fontFamily="ui-monospace, monospace">
      {ch}
    </text>
  );
}

function Dot({ x, y }: { x: number; y: number }) {
  return (
    <g style={moveTo(x, y, { ms: 1000 })}>
      <circle r="5" fill="#e11d48" />
    </g>
  );
}

export default function CoinDemo() {
  return (
    <Demo title="7.2 元 ÷ 0.6 元：可以分給幾個人？" steps={steps}>
      {(step) => (
        <svg viewBox="0 0 790 330" className="block h-auto w-full" role="img" aria-label="把 7.2 元換成 72 個 1 角、每 6 角一堆分成 12 堆，再看直式中小數點移動的動畫">
          {/* 1 元硬幣：換成 1 角後就消失 */}
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} style={moveTo(62 + i * 60, 130, { ms: 600, scale: step === 0 ? 1 : 0.3, opacity: step === 0 ? 1 : 0 })}>
              <circle r="26" fill="#fcd34d" stroke="#b45309" strokeWidth="3" />
              <text y="8" textAnchor="middle" fontSize="20" fontWeight="900" fill="#92400e">
                1元
              </text>
            </g>
          ))}

          {/* 72 個 1 角 */}
          {Array.from({ length: DIMES }, (_, c) => {
            const [x, y] = dimePos(c, step);
            const hidden = step === 0 && c < 70;
            return (
              <g key={c} style={moveTo(x, y, { ms: 900, delay: step === 1 ? (c % 12) * 25 : step === 2 ? Math.floor(c / 6) * 60 : 0, opacity: hidden ? 0 : 1 })}>
                <circle r={R} fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
                <text y="5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#334155">
                  1角
                </text>
              </g>
            );
          })}

          {/* 每堆的編號 */}
          {Array.from({ length: 12 }, (_, p) => (
            <text
              key={p}
              x={58 + (p % 6) * 80}
              y={150 + Math.floor(p / 6) * 120}
              textAnchor="middle"
              fontSize="18"
              fontWeight="900"
              fill="#0369a1"
              opacity={step >= 3 ? 1 : 0}
              style={ease(400, p * 120)}
            >
              第{p + 1}堆
            </text>
          ))}

          <line x1="535" y1="20" x2="535" y2="310" stroke="#e2e8f0" strokeWidth="3" />

          {/* 右邊：算式 */}
          <g opacity={step < 4 ? 1 : 0} style={ease(500)}>
            <text x="660" y="80" textAnchor="middle" fontSize="28" fontWeight="900" fill="#0f172a">
              7.2 ÷ 0.6
            </text>
            <text x="660" y="140" textAnchor="middle" fontSize="22" fill="#475569" opacity={step >= 1 ? 1 : 0} style={ease(500, 400)}>
              72 角 ÷ 6 角
            </text>
            <text x="660" y="200" textAnchor="middle" fontSize="28" fontWeight="900" fill="#0f172a" opacity={step >= 1 ? 1 : 0} style={ease(500, 800)}>
              = 72 ÷ 6
            </text>
            <text x="660" y="260" textAnchor="middle" fontSize="30" fontWeight="900" fill="#059669" opacity={step >= 3 ? 1 : 0} style={ease(500, 1200)}>
              = 12 人
            </text>
          </g>

          {/* 右邊：直式 */}
          <g opacity={step >= 4 ? 1 : 0} style={ease(500)}>
            {/* 除號 */}
            <path d="M628 175 q14 30 0 62 M628 175 h120" fill="none" stroke="#0f172a" strokeWidth="4" />
            {/* 除數 0.6 → 6 */}
            <Digit ch="0" x={572} y={222} faded={step >= 4} />
            <Digit ch="6" x={604} y={222} />
            <Dot x={step >= 4 ? 619 : 588} y={224} />
            {/* 被除數 7.2 → 72 */}
            <Digit ch="7" x={666} y={222} />
            <Digit ch="2" x={698} y={222} />
            <Dot x={step >= 4 ? 713 : 682} y={224} />
            {/* 小數點移動的箭頭 */}
            <g opacity={step >= 4 ? 1 : 0} style={ease(400, 900)}>
              <path d="M588 240 q15 22 31 0" fill="none" stroke="#e11d48" strokeWidth="3" />
              <path d="M682 240 q15 22 31 0" fill="none" stroke="#e11d48" strokeWidth="3" />
              <text x="650" y="296" textAnchor="middle" fontSize="18" fontWeight="800" fill="#e11d48">
                都 × 10
              </text>
            </g>
            {/* 商 */}
            <g opacity={step >= 5 ? 1 : 0} style={ease(500, 300)}>
              <Digit ch="1" x={666} y={160} />
              <Digit ch="2" x={698} y={160} />
            </g>
            <text x="660" y="80" textAnchor="middle" fontSize="24" fontWeight="900" fill="#0f172a">
              {step >= 5 ? '7.2 ÷ 0.6 = 12' : '直式'}
            </text>
          </g>
        </svg>
      )}
    </Demo>
  );
}
