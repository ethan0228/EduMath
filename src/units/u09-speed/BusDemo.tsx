// 動畫示範：公車時速 30 公里，走 4 分鐘走多遠？
import Demo, { moveTo, type DemoStep } from '../../components/Demo';

const START = 90; // 0 公尺的位置
const SEG = 160; // 每 500 公尺（1 分鐘）的長度
const ROAD_Y = 170;
const FLAG_DELAY = 1700;
const MINUTES = [1, 2, 3, 4];

const steps: DemoStep[] = [
  { say: <>公車的時速是 30 公里，一小時走 30000 公尺。一小時有 60 分鐘，所以每分鐘走 30000 ÷ 60 = <b>500 公尺</b>。</>, ms: 5200 },
  { say: <>過了 1 分鐘，走了 500 公尺。插一支旗子！</>, sound: { cue: 'step', delay: FLAG_DELAY }, ms: 2600 },
  { say: <>2 分鐘：又走了一樣長的 500 公尺，一共 1000 公尺。</>, sound: { cue: 'step', delay: FLAG_DELAY }, ms: 2600 },
  { say: <>3 分鐘：1500 公尺。每一段都一樣長！</>, sound: { cue: 'step', delay: FLAG_DELAY }, ms: 2600 },
  { say: <>4 分鐘：2000 公尺。</>, sound: { cue: 'step', delay: FLAG_DELAY }, ms: 2600 },
  { say: <>距離 = 速度 × 時間：500 × 4 = <b>2000 公尺</b>。</>, ms: 4000 },
  {
    say: (
      <>
        把一小時走的 30000 公尺平分成 60 段，每段代表一分鐘走的 500 公尺。橘色的 4 段就是這次走的 2000 公尺。
      </>
    ),
    sound: { cue: 'complete' },
  },
];

function Bus() {
  // 原點在車頭下緣
  return (
    <g>
      <rect x="-100" y="-56" width="100" height="46" rx="10" fill="#facc15" stroke="#a16207" strokeWidth="3" />
      {[-90, -64, -38].map((x) => (
        <rect key={x} x={x} y="-48" width="20" height="16" rx="3" fill="#e0f2fe" />
      ))}
      <rect x="-14" y="-48" width="10" height="22" rx="2" fill="#e0f2fe" />
      <circle cx="-76" cy="-8" r="10" fill="#334155" />
      <circle cx="-24" cy="-8" r="10" fill="#334155" />
      <circle cx="-76" cy="-8" r="4" fill="#cbd5e1" />
      <circle cx="-24" cy="-8" r="4" fill="#cbd5e1" />
    </g>
  );
}

function Flag({ label }: { label: string }) {
  return (
    <g>
      <path d="M0 0 v-46" stroke="#334155" strokeWidth="3" />
      <path d="M0 -46 l30 9 l-30 9z" fill="#ef4444" />
      <text x="6" y="-54" fontSize="16" fontWeight="800" fill="#b91c1c">
        {label}
      </text>
    </g>
  );
}

export default function BusDemo() {
  return (
    <Demo title="公車開了多遠？" steps={steps}>
      {(step) => {
        const minutes = Math.min(step, 4);
        return (
          <svg viewBox="0 0 860 340" className="block h-auto w-full" role="img" aria-label="公車每分鐘走 500 公尺的動畫">
            {/* 碼表 */}
            <g transform="translate(814 60)">
              <circle r="40" fill="#fff" stroke="#0369a1" strokeWidth="5" />
              <rect x="-8" y="-54" width="16" height="10" rx="3" fill="#0369a1" />
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M0 -34 v6" stroke="#94a3b8" strokeWidth="2" transform={`rotate(${i * 30})`} />
              ))}
              <g style={moveTo(0, 0, { rotate: minutes * 360, ms: 1800 })}>
                <path d="M0 4 V-30" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
              </g>
              <circle r="5" fill="#0369a1" />
              <text y="64" textAnchor="middle" fontSize="20" fontWeight="900" fill="#0f172a">
                {minutes} 分鐘
              </text>
            </g>

            {/* 馬路 */}
            <rect x={START - 40} y={ROAD_Y} width={4 * SEG + 80} height="34" fill="#64748b" />
            <path d={`M${START - 40} ${ROAD_Y + 17} h${4 * SEG + 80}`} stroke="#f8fafc" strokeWidth="3" strokeDasharray="18 14" />
            {[0, ...MINUTES].map((m) => (
              <g key={m}>
                <path d={`M${START + m * SEG} ${ROAD_Y + 34} v12`} stroke="#334155" strokeWidth="3" />
                <text x={START + m * SEG} y={ROAD_Y + 66} textAnchor="middle" fontSize="17" fontWeight="700" fill="#334155">
                  {m * 500} 公尺
                </text>
              </g>
            ))}

            {/* 每分鐘的旗子 */}
            {MINUTES.map((m) => (
              <g key={m} style={moveTo(START + m * SEG, ROAD_Y, { ms: 500, delay: step === m ? FLAG_DELAY : 0, opacity: step >= m ? 1 : 0 })}>
                <Flag label={`${m} 分`} />
              </g>
            ))}

            {/* 每一段 500 公尺 */}
            {MINUTES.map((m) => (
              <g key={`seg${m}`} opacity={step >= m ? 1 : 0} style={{ transition: `opacity 500ms ease ${FLAG_DELAY}ms` }}>
                <path d={`M${START + (m - 1) * SEG + 6} ${ROAD_Y - 64} h${SEG - 12}`} stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
                <text x={START + (m - 0.5) * SEG} y={ROAD_Y - 74} textAnchor="middle" fontSize="15" fontWeight="700" fill="#b45309">
                  500 公尺
                </text>
              </g>
            ))}

            {/* 公車 */}
            <g style={moveTo(START + minutes * SEG, ROAD_Y + 4, { ms: 1800 })}>
              <Bus />
            </g>

            {/* 總距離 */}
            {step >= 5 && (
              <g>
                <path d={`M${START} ${ROAD_Y - 112} h${4 * SEG}`} stroke="#0f172a" strokeWidth="3" />
                <path d={`M${START} ${ROAD_Y - 120} v16 M${START + 4 * SEG} ${ROAD_Y - 120} v16`} stroke="#0f172a" strokeWidth="3" />
                <text x={START + 2 * SEG} y={ROAD_Y - 122} textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
                  500 × 4 = 2000 公尺
                </text>
              </g>
            )}

            {/* 1 小時 = 60 段 */}
            {Array.from({ length: 60 }, (_, i) => (
              <g key={`h${i}`} style={moveTo(START + i * 11, step >= 6 ? 268 : ROAD_Y + 10, { ms: 600, delay: i * 35, opacity: step >= 6 ? 1 : 0 })}>
                <rect width="10" height="22" rx="2" fill={i < 4 ? '#f59e0b' : '#fbbf24'} />
              </g>
            ))}
            {step >= 6 && (
              <text x={START} y="322" fontSize="20" fontWeight="900" fill="#0f172a">
                30000 公尺 ÷ 60 分鐘 = 每分鐘 500 公尺
              </text>
            )}
          </svg>
        );
      }}
    </Demo>
  );
}
