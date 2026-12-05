// 動畫示範：一支鉛筆 5 元，買越多支，總價跟著變多
import Demo, { moveTo, type DemoStep } from '../../components/Demo';

const PRICE = 5;
const MAX = 4;

const COIN_X = 470;
const COIN_Y = 290;

const steps: DemoStep[] = [
  { say: <>一支鉛筆 <b>5 元</b>。買越多支，總價會怎麼變？</>, ms: 3200 },
  { say: <>買 1 支 → 付 <b>5 元</b>。</>, sound: { cue: 'step', delay: 1000 }, ms: 3000 },
  { say: <>買 2 支 → <b>10 元</b>。</>, ms: 2600 },
  { say: <>買 3 支 → <b>15 元</b>。</>, ms: 2600 },
  { say: <>買 4 支 → <b>20 元</b>。支數變 2 倍、3 倍，總價也變 2 倍、3 倍！</>, ms: 3800 },
  {
    say: (
      <>
        每支鉛筆都是 5 元。<b>總價 ÷ 支數</b>一直是 5，這就叫作<b>商不變</b>。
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
          <svg viewBox="0 0 900 360" className="block h-auto w-full" role="img" aria-label="買鉛筆的動畫：每支鉛筆 5 元，總價除以支數一直是 5">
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

            <g fontSize="20" fill="#334155">
              <text x="610" y="64" fontWeight="700">支數</text>
              <text x="720" y="64" fontWeight="700">總價（元）</text>
              {Array.from({ length: bought }, (_, i) => (
                <g key={i}>
                  <text x="627" y={105 + i * 42}>{i + 1}</text>
                  <text x="753" y={105 + i * 42}>{(i + 1) * PRICE}</text>
                </g>
              ))}
              {step >= 5 && <text x="590" y="298" fontWeight="700" fill="#0369a1">總價 ÷ 支數 = 5</text>}
            </g>
          </svg>
        );
      }}
    </Demo>
  );
}
