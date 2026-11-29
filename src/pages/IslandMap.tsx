// 闖關地圖的插畫：4 座概念島、島上的步道、跨島航線、關卡、寶箱
import type { KeyboardEvent, ReactNode } from 'react';
import Mascot from '../components/Mascot';
import { makeRng } from '../lib/math';
import { ISLANDS, ROUTES, type StageStatus } from '../units/journey';
import { getUnit } from '../units/registry';

type Pt = [number, number];

export const MAP_W = 1200;
export const MAP_H = 1060;
export const TREASURE = 'treasure';

/** 每座島的外形、顏色、招牌位置與裝飾 */
const ART: Record<
  string,
  {
    c: Pt;
    rx: number;
    ry: number;
    seed: number;
    grass: string;
    dark: string;
    sign: Pt;
    decor: ReactNode;
  }
> = {
  number: {
    c: [312, 290],
    rx: 282,
    ry: 215,
    seed: 11,
    grass: '#86efac',
    dark: '#4ade80',
    sign: [312, 40],
    decor: (
      <>
        <Palm x={470} y={430} />
        <Palm x={80} y={330} s={0.8} />
        <Hill x={232} y={290} />
      </>
    ),
  },
  relation: {
    c: [924, 300],
    rx: 258,
    ry: 200,
    seed: 23,
    grass: '#5eead4',
    dark: '#2dd4bf',
    sign: [924, 50],
    decor: (
      <>
        <Mountain x={850} y={345} />
        <Palm x={730} y={400} s={0.8} />
      </>
    ),
  },
  shape: {
    c: [912, 800],
    rx: 252,
    ry: 190,
    seed: 37,
    grass: '#bef264',
    dark: '#a3e635',
    sign: [912, 594],
    decor: (
      <>
        <Palm x={1080} y={870} />
        <Blocks x={790} y={845} />
      </>
    ),
  },
  quest: {
    c: [300, 820],
    rx: 252,
    ry: 190,
    seed: 41,
    grass: '#f9a8d4',
    dark: '#f472b6',
    sign: [300, 596],
    decor: (
      <>
        <Palm x={110} y={745} />
        <Palm x={480} y={900} s={0.75} />
      </>
    ),
  },
};

export const STAGE_POS: Record<string, Pt> = {
  prime: [132, 190],
  'gcd-lcm': [324, 140],
  'fraction-div': [500, 260],
  'decimal-div': [348, 360],
  'mixed-ops': [168, 430],
  ratio: [744, 220],
  speed: [960, 170],
  percent: [1080, 310],
  proportion: [940, 460],
  circle: [768, 690],
  scale: [1032, 710],
  prism: [900, 910],
  'pie-chart': [396, 750],
  'problem-solving': [192, 850],
  [TREASURE]: [372, 935],
};

// ---------- 幾何小工具 ----------

/** 平滑曲線（Catmull-Rom）：回傳每一段的三次貝茲 */
function splineSegments(pts: Pt[], closed: boolean): string[] {
  const n = pts.length;
  const at = (i: number): Pt => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs: string[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    segs.push(`M${p1} C${c1} ${c2} ${p2}`);
  }
  return segs;
}

/** 不規則的島嶼外形；grow 讓沙灘、淺灘一圈圈往外擴 */
function blob(c: Pt, rx: number, ry: number, seed: number, grow: number): string {
  const rng = makeRng(seed);
  const N = 14;
  const pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const k = 0.88 + rng() * 0.16;
    pts.push([c[0] + Math.cos(a) * (rx * k + grow), c[1] + Math.sin(a) * (ry * k + grow)]);
  }
  const segs = splineSegments(pts, true);
  return segs.map((s, i) => (i === 0 ? s : s.replace(/^M[^C]+/, ''))).join(' ') + ' Z';
}

/** 跨島航線：往旁邊彎一點的二次曲線 */
function routeCurve(a: Pt, b: Pt, bend: number) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy);
  const ctrl: Pt = [(a[0] + b[0]) / 2 - (dy / len) * bend * len, (a[1] + b[1]) / 2 + (dx / len) * bend * len];
  const mid: Pt = [0.25 * a[0] + 0.5 * ctrl[0] + 0.25 * b[0], 0.25 * a[1] + 0.5 * ctrl[1] + 0.25 * b[1]];
  const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return { d: `M${a} Q${ctrl} ${b}`, mid, angle };
}

/** 各航線彎曲的方向與幅度（避開途中的關卡） */
const ROUTE_BEND: Record<string, number> = {
  'fraction-div>ratio': 0.15,
  'ratio>scale': 0.2,
  'circle>pie-chart': -0.12,
  'percent>pie-chart': 0.22,
  'mixed-ops>problem-solving': 0.12,
};

// ---------- 裝飾 ----------

function Palm({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden>
      <path d="M0 0 q6 -40 -4 -78" stroke="#92400e" strokeWidth="9" fill="none" strokeLinecap="round" />
      {[-150, -110, -60, -20, 25].map((r) => (
        <path key={r} d="M-4 -78 q28 -14 52 6 q-28 -4 -52 -6z" fill="#16a34a" transform={`rotate(${r} -4 -78)`} />
      ))}
      <circle cx="-2" cy="-72" r="5" fill="#78350f" />
      <circle cx="-9" cy="-70" r="5" fill="#78350f" />
    </g>
  );
}

function Hill({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden>
      <path d="M-55 0 q55 -70 110 0z" fill="#22c55e" />
      <path d="M-20 -30 q20 -18 40 0" stroke="#bbf7d0" strokeWidth="5" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Mountain({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden>
      <path d="M-70 0 L-15 -85 L40 0z" fill="#0d9488" />
      <path d="M-15 -85 L-30 -62 L-18 -66 L-8 -58 L2 -68z" fill="#f0fdfa" />
      <path d="M0 0 L40 -55 L80 0z" fill="#14b8a6" />
    </g>
  );
}

function Blocks({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden>
      <path d="M-40 0 h40 v-40 h-40z" fill="#fb923c" stroke="#9a3412" strokeWidth="3" />
      <path d="M-40 -40 l14 -12 h40 l-14 12z" fill="#fdba74" stroke="#9a3412" strokeWidth="3" />
      <path d="M0 0 l14 -12 v-40 l-14 12z" fill="#ea580c" stroke="#9a3412" strokeWidth="3" />
      <ellipse cx="38" cy="-4" rx="18" ry="7" fill="#38bdf8" stroke="#075985" strokeWidth="3" />
      <path d="M20 -4 v-34 M56 -4 v-34" stroke="#075985" strokeWidth="3" />
      <path d="M20 -38 v34 a18 7 0 0 0 36 0 v-34z" fill="#7dd3fc" />
      <ellipse cx="38" cy="-38" rx="18" ry="7" fill="#bae6fd" stroke="#075985" strokeWidth="3" />
    </g>
  );
}

function Waves() {
  const spots: Pt[] = [
    [600, 70],
    [640, 470],
    [560, 960],
    [80, 560],
    [1130, 560],
    [700, 1020],
    [40, 1010],
    [1150, 60],
    [610, 700],
  ];
  return (
    <g stroke="#e0f2fe" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.8" aria-hidden>
      {spots.map(([x, y]) => (
        <path key={`${x},${y}`} d={`M${x - 24} ${y} q12 -10 24 0 t24 0`} />
      ))}
    </g>
  );
}

function Compass({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden opacity="0.85">
      <circle r="34" fill="#f0f9ff" stroke="#0369a1" strokeWidth="3" />
      <path d="M0 -28 L7 0 L0 28 L-7 0z" fill="#0369a1" />
      <path d="M-28 0 L0 -7 L28 0 L0 7z" fill="#7dd3fc" />
      <text y="-38" textAnchor="middle" fontSize="18" fontWeight="900" fill="#0c4a6e">
        N
      </text>
    </g>
  );
}

function Treasure({ open }: { open: boolean }) {
  return (
    <g aria-hidden>
      <ellipse cy="38" rx="52" ry="10" fill="#000" opacity="0.15" />
      {open && (
        <g>
          {[-30, 0, 30].map((dx) => (
            <path
              key={dx}
              d={`M${dx} -40 l4 -14 l4 14 l14 4 l-14 4 l-4 14 l-4 -14 l-14 -4z`}
              fill="#fde047"
              transform={`translate(${-4 + dx * 0.4} -20)`}
            />
          ))}
          <ellipse cy="-4" rx="34" ry="12" fill="#facc15" />
        </g>
      )}
      <rect x="-44" y="-4" width="88" height="42" rx="6" fill="#b45309" stroke="#78350f" strokeWidth="4" />
      <rect x="-44" y="10" width="88" height="8" fill="#f59e0b" />
      {open ? (
        <path d="M-44 -4 l-6 -34 h88 l6 34z" fill="#d97706" stroke="#78350f" strokeWidth="4" />
      ) : (
        <path d="M-44 -4 q44 -34 88 0z" fill="#d97706" stroke="#78350f" strokeWidth="4" />
      )}
      <rect x="-9" y="4" width="18" height="20" rx="3" fill="#fde047" stroke="#78350f" strokeWidth="3" />
    </g>
  );
}

// ---------- 關卡 ----------

const FILL: Record<StageStatus, { fill: string; stroke: string }> = {
  cleared: { fill: '#fbbf24', stroke: '#b45309' },
  open: { fill: '#ffffff', stroke: '#0284c7' },
  locked: { fill: '#e2e8f0', stroke: '#94a3b8' },
};

const STATUS_TEXT: Record<StageStatus, string> = {
  cleared: '已過關',
  open: '可以挑戰',
  locked: '尚未解鎖',
};

function Stage({
  id,
  status,
  stars,
  selected,
  current,
  onSelect,
  onOpen,
}: {
  id: string;
  status: StageStatus;
  stars: number;
  selected: boolean;
  current: boolean;
  onSelect: () => void;
  onOpen: () => void;
}) {
  const u = getUnit(id)!;
  const [x, y] = STAGE_POS[id];
  const c = FILL[status];
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (selected && status !== 'locked') onOpen();
      else onSelect();
    }
  };
  return (
    <g
      transform={`translate(${x} ${y})`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`第 ${u.no} 關 ${u.title}，${STATUS_TEXT[status]}${status === 'cleared' ? `，${stars} 顆星` : ''}`}
      onClick={onSelect}
      onDoubleClick={() => status !== 'locked' && onOpen()}
      onKeyDown={onKey}
      className="group cursor-pointer outline-none"
    >
      <ellipse cy="46" rx="46" ry="10" fill="#000" opacity="0.15" />
      {current && <circle r="64" fill="none" stroke="#fbbf24" strokeWidth="8" className="animate-pulse" />}
      {selected && <circle r="64" fill="none" stroke="#0ea5e9" strokeWidth="7" />}
      <circle r="64" fill="none" stroke="#0ea5e9" strokeWidth="5" strokeDasharray="10 8" className="hidden group-focus-visible:inline" />
      <circle
        r="50"
        fill={c.fill}
        stroke={c.stroke}
        strokeWidth="6"
        className="origin-center transition-transform [transform-box:fill-box] group-hover:scale-110"
      />
      <text y="16" textAnchor="middle" fontSize="44" opacity={status === 'locked' ? 0.35 : 1} className="pointer-events-none select-none">
        {u.emoji}
      </text>
      <circle cx="-38" cy="-38" r="19" fill={status === 'locked' ? '#94a3b8' : '#0369a1'} stroke="#fff" strokeWidth="4" />
      <text x="-38" y="-31" textAnchor="middle" fontSize="21" fontWeight="900" fill="#fff" className="pointer-events-none select-none">
        {u.no}
      </text>
      {status === 'locked' && (
        <text x="38" y="48" textAnchor="middle" fontSize="28" className="pointer-events-none select-none">
          🔒
        </text>
      )}
      {status === 'cleared' && (
        <text y="80" textAnchor="middle" fontSize="24" letterSpacing="2" className="pointer-events-none select-none">
          {[0, 1, 2].map((i) => (
            <tspan key={i} fill={i < stars ? '#f59e0b' : '#e2e8f0'} stroke="#78350f" strokeWidth="1">
              ★
            </tspan>
          ))}
        </text>
      )}
      <text
        y={status === 'cleared' ? 110 : 88}
        textAnchor="middle"
        fontSize="22"
        fontWeight="800"
        fill={status === 'locked' ? '#64748b' : '#0f172a'}
        stroke="#fff"
        strokeWidth="6"
        paintOrder="stroke"
        strokeLinejoin="round"
        className="pointer-events-none select-none"
      >
        {u.title}
      </text>
      {current && (
        <g transform="translate(-138 -70)" className="pointer-events-none">
          <Mascot mood="wave" size={84} />
        </g>
      )}
    </g>
  );
}

// ---------- 整張地圖 ----------

export default function IslandMap({
  statusOf,
  starsOf,
  selected,
  current,
  allCleared,
  onSelect,
  onOpen,
}: {
  statusOf: (id: string) => StageStatus;
  starsOf: (id: string) => number;
  selected: string;
  current: string | null;
  allCleared: boolean;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  // 先畫沒被選到的，被選到的關卡最後畫，才不會被旁邊的字蓋住
  const stages = ISLANDS.flatMap((i) => i.units).sort((a, b) => (a === selected ? 1 : b === selected ? -1 : 0));

  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="block h-auto w-full" role="group" aria-label="P.E.的數學探險島闖關地圖">
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <marker id="route-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M0 0 L10 5 L0 10z" fill="#fff" />
        </marker>
      </defs>
      <rect width={MAP_W} height={MAP_H} fill="url(#sea)" />
      <Waves />
      <Compass x={600} y={575} />

      {/* 島 */}
      {ISLANDS.map((isl) => {
        const a = ART[isl.id];
        return (
          <g key={isl.id}>
            <path d={blob(a.c, a.rx, a.ry, a.seed, 30)} fill="#bae6fd" opacity="0.7" />
            <path d={blob(a.c, a.rx, a.ry, a.seed, 12)} fill="#fde68a" />
            <path d={blob(a.c, a.rx, a.ry, a.seed, 0)} fill={a.grass} />
            <path d={blob([a.c[0] + 20, a.c[1] + 20], a.rx * 0.55, a.ry * 0.5, a.seed + 1, 0)} fill={a.dark} opacity="0.35" />
            {a.decor}
          </g>
        );
      })}

      {/* 跨島航線 */}
      {ROUTES.map(([from, to]) => {
        const r = routeCurve(STAGE_POS[from], STAGE_POS[to], ROUTE_BEND[`${from}>${to}`] ?? 0.15);
        const done = statusOf(from) === 'cleared';
        return (
          <g key={`${from}>${to}`} opacity={done ? 1 : 0.55} aria-hidden>
            <path d={r.d} fill="none" stroke="#0369a1" strokeWidth="11" strokeLinecap="round" opacity="0.25" />
            <path d={r.d} fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="16 12" strokeLinecap="round" />
            <path
              d={`M${r.mid[0] - 1} ${r.mid[1]} L${r.mid[0]} ${r.mid[1]}`}
              stroke="#fff"
              strokeWidth="6"
              markerEnd="url(#route-arrow)"
              transform={`rotate(${r.angle} ${r.mid[0]} ${r.mid[1]})`}
            />
          </g>
        );
      })}

      {/* 島上步道：已過關的那一段變成金色 */}
      {ISLANDS.map((isl) => {
        const ids = isl.id === 'quest' ? [...isl.units, TREASURE] : isl.units;
        const segs = splineSegments(
          ids.map((id) => STAGE_POS[id]),
          false,
        );
        return segs.map((d, i) => {
          const done = statusOf(ids[i]) === 'cleared';
          return (
            <g key={`${isl.id}-${i}`} aria-hidden>
              <path d={d} fill="none" stroke={done ? '#fcd34d' : '#fef9c3'} strokeWidth="20" strokeLinecap="round" opacity="0.9" />
              <path
                d={d}
                fill="none"
                stroke={done ? '#b45309' : '#a16207'}
                strokeWidth="6"
                strokeDasharray="2 14"
                strokeLinecap="round"
                opacity={done ? 1 : 0.5}
              />
            </g>
          );
        });
      })}

      {/* 招牌 */}
      {ISLANDS.map((isl) => {
        const a = ART[isl.id];
        const cleared = isl.units.filter((id) => statusOf(id) === 'cleared').length;
        return (
          <g key={isl.id} transform={`translate(${a.sign[0]} ${a.sign[1]})`} aria-hidden>
            <rect x="-150" y="-26" width="300" height="52" rx="14" fill="#fef3c7" stroke="#92400e" strokeWidth="4" />
            <text x="-18" y="10" textAnchor="middle" fontSize="28" fontWeight="900" fill="#78350f">
              {isl.name}
            </text>
            <rect
              x="72"
              y="-16"
              width="66"
              height="32"
              rx="16"
              fill={cleared === isl.units.length ? '#f59e0b' : '#fff'}
              stroke="#92400e"
              strokeWidth="2"
            />
            <text x="105" y="8" textAnchor="middle" fontSize="20" fontWeight="800" fill="#78350f">
              {cleared}/{isl.units.length}
            </text>
          </g>
        );
      })}

      {/* 寶箱 */}
      <g
        transform={`translate(${STAGE_POS[TREASURE][0]} ${STAGE_POS[TREASURE][1]})`}
        role="button"
        tabIndex={0}
        aria-pressed={selected === TREASURE}
        aria-label={allCleared ? '畢業寶藏，已經打開' : '畢業寶藏，通過全部關卡就能打開'}
        onClick={() => onSelect(TREASURE)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(TREASURE))}
        className="group cursor-pointer outline-none"
      >
        {selected === TREASURE && <circle r="62" fill="none" stroke="#0ea5e9" strokeWidth="7" />}
        <circle r="62" fill="none" stroke="#0ea5e9" strokeWidth="5" strokeDasharray="10 8" className="hidden group-focus-visible:inline" />
        <g className="origin-center transition-transform [transform-box:fill-box] group-hover:scale-110">
          <Treasure open={allCleared} />
        </g>
        <text
          y="76"
          textAnchor="middle"
          fontSize="22"
          fontWeight="800"
          fill="#0f172a"
          stroke="#fff"
          strokeWidth="6"
          paintOrder="stroke"
          className="pointer-events-none select-none"
        >
          畢業寶藏
        </text>
      </g>

      {stages.map((id) => (
        <Stage
          key={id}
          id={id}
          status={statusOf(id)}
          stars={starsOf(id)}
          selected={selected === id}
          current={current === id}
          onSelect={() => onSelect(id)}
          onOpen={() => onOpen(id)}
        />
      ))}
    </svg>
  );
}
