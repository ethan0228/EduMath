// 動畫示範：24 顆積木一直「平分」，分到不能再平分為止 → 24 = 2 × 2 × 2 × 3
import Demo, { ease, moveTo, type DemoStep } from '../../components/Demo';

const SIZE = 30; // 積木邊長
const GAP = 34; // 積木間距
const N = 24;

const steps: DemoStep[] = [
  { say: <>這裡有 24 顆積木。能不能把它們「平分」成一樣多的幾堆，一直分到不能再平分為止？</>, ms: 3800 },
  { say: <>先平分成 <b>2 堆</b>，每堆 12 顆。24 = 2 × 12</>, sound: { cue: 'step', delay: 1100 }, ms: 3200 },
  { say: <>每堆 12 顆，再各自平分成 2 堆，每堆 6 顆。24 = 2 × 2 × 6</>, ms: 3200 },
  { say: <>每堆 6 顆，再平分成 2 堆，每堆 3 顆。24 = 2 × 2 × 2 × 3</>, ms: 3200 },
  {
    say: (
      <>
        3 顆沒辦法再平分成一樣多的幾小堆，<b>3 是質數</b>！所以 <b>24 = 2 × 2 × 2 × 3</b>，這就是質因數分解。
      </>
    ),
  },
];

/** 第 b 顆積木在第 step 步的位置：每平分一次，就在那一層拉開一段空隙 */
function blockPos(b: number, step: number): [number, number] {
  const g1 = Math.floor(b / 12); // 第一次分：左、右兩堆
  const g2 = Math.floor((b % 12) / 6); // 第二次分：上、下
  const g3 = Math.floor((b % 6) / 3); // 第三次分：左、右
  const k = b % 3;
  const col = g3 * 3 + k;
  const row = g1 * 2 + g2;
  const x = 40 + col * GAP + (step >= 3 ? g3 * 30 : 0) + (step >= 1 ? g1 * 250 : 0);
  const y = 60 + row * GAP + (step >= 2 ? g2 * 40 : 0) - (step >= 1 ? g1 * 2 * GAP : 0);
  return [x, y];
}

const COLORS = ['#f59e0b', '#fb923c', '#f472b6', '#a78bfa', '#38bdf8', '#34d399', '#facc15', '#f87171'];

/** 每一步要在每一小堆下面標示的顆數 */
const GROUP_SIZE = [24, 12, 6, 3, 3];

// 質因數分解圖：每次分出一個 2（質數，放左下），剩下的往右下繼續分
const TREE: { v: number; x: number; y: number; at: number; prime: boolean }[] = [
  { v: 24, x: 620, y: 50, at: 0, prime: false },
  { v: 2, x: 580, y: 120, at: 1, prime: true },
  { v: 12, x: 660, y: 120, at: 1, prime: false },
  { v: 2, x: 620, y: 190, at: 2, prime: true },
  { v: 6, x: 700, y: 190, at: 2, prime: false },
  { v: 2, x: 660, y: 260, at: 3, prime: true },
  { v: 3, x: 740, y: 260, at: 3, prime: true },
];
const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [2, 3],
  [2, 4],
  [4, 5],
  [4, 6],
];

export default function BlocksDemo() {
  return (
    <Demo title="把 24 顆積木一直平分" steps={steps}>
      {(step) => {
        const groups = 2 ** Math.min(step, 3);
        const per = N / groups;
        return (
          <svg viewBox="0 0 790 330" className="block h-auto w-full" role="img" aria-label="用 24 顆積木和樹狀圖說明質因數分解的動畫">
            {/* 積木 */}
            {Array.from({ length: N }, (_, b) => {
              const [x, y] = blockPos(b, step);
              const color = step >= 3 ? COLORS[Math.floor(b / 3)] : step >= 1 ? COLORS[Math.floor(b / 12) * 4] : '#f59e0b';
              return (
                <g key={b} style={moveTo(x, y, { ms: 900, delay: (b % 6) * 40 })}>
                  <rect width={SIZE} height={SIZE} rx="5" fill={color} stroke="#78350f" strokeWidth="2" style={ease(700)} />
                  <rect x="5" y="5" width="9" height="6" rx="2" fill="#fff" opacity="0.5" />
                </g>
              );
            })}

            {/* 每一小堆下面標顆數 */}
            {Array.from({ length: groups }, (_, gi) => {
              const members = Array.from({ length: per }, (_, i) => gi * per + i).map((b) => blockPos(b, step));
              const cx = (Math.min(...members.map((p) => p[0])) + Math.max(...members.map((p) => p[0])) + SIZE) / 2;
              const bottom = Math.max(...members.map((p) => p[1])) + SIZE;
              return (
                <text key={`${step}-${gi}`} x={cx} y={bottom + 24} textAnchor="middle" fontSize="20" fontWeight="800" fill="#334155">
                  {GROUP_SIZE[step]} 顆
                </text>
              );
            })}

            <line x1="545" y1="20" x2="545" y2="310" stroke="#e2e8f0" strokeWidth="3" />
            <text x="660" y="22" textAnchor="middle" fontSize="16" fill="#64748b">
              質因數分解圖
            </text>

            {/* 質因數分解圖 */}
            {EDGES.map(([a, b]) => (
              <line
                key={`${a}-${b}`}
                x1={TREE[a].x}
                y1={TREE[a].y + 20}
                x2={TREE[b].x}
                y2={TREE[b].y - 20}
                stroke="#64748b"
                strokeWidth="3"
                opacity={step >= TREE[b].at ? 1 : 0}
                style={ease(600)}
              />
            ))}
            {TREE.map((n, i) => {
              const shown = step >= n.at;
              const done = n.prime && step >= 4;
              return (
                <g key={i} opacity={shown ? 1 : 0} style={ease(600, 300)}>
                  <circle cx={n.x} cy={n.y} r="22" fill={done ? '#fde68a' : '#fff'} stroke={n.prime ? '#ea580c' : '#0369a1'} strokeWidth={n.prime ? 4 : 3} />
                  <text x={n.x} y={n.y + 8} textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">
                    {n.v}
                  </text>
                </g>
              );
            })}

            <text x="270" y="312" textAnchor="middle" fontSize="26" fontWeight="900" fill="#0f172a">
              {['24', '24 = 2 × 12', '24 = 2 × 2 × 6', '24 = 2 × 2 × 2 × 3', '24 = 2 × 2 × 2 × 3'][step]}
            </text>
          </svg>
        );
      }}
    </Demo>
  );
}
