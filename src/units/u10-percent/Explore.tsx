import { useState } from 'react';
import DiscountDemo from './DiscountDemo';
import { Btn, Card } from '../../components/Card';
import { F } from '../../components/Frac';
import { MascotSays } from '../../components/Mascot';
import { fmt, gcd } from '../../lib/math';
import { chengName, discountName } from './problems';

// ---------------- 百格板 ----------------

function HundredGrid() {
  const [k, setK] = useState(25);
  const g = gcd(k, 100) || 1;
  const CELL = 20;
  return (
    <Card title="百格板：一百份裡的幾份" icon="💯">
      <p className="text-lg text-slate-600">點一個格子（或拉動滑桿），看看同一個量可以用哪些方式表示。</p>
      <div className="grid items-center gap-6 md:grid-cols-2">
        <svg viewBox={`0 0 ${CELL * 10 + 4} ${CELL * 10 + 4}`} className="mx-auto w-full max-w-xs" role="img" aria-label={`百格板塗了 ${k} 格`}>
          {Array.from({ length: 100 }, (_, i) => {
            const row = Math.floor(i / 10);
            const col = i % 10;
            const filled = i < k;
            return (
              <rect
                key={i}
                x={2 + col * CELL}
                y={2 + row * CELL}
                width={CELL - 2}
                height={CELL - 2}
                rx={3}
                fill={filled ? (row % 2 ? '#38bdf8' : '#0ea5e9') : '#f1f5f9'}
                stroke={filled ? 'none' : '#cbd5e1'}
                className="cursor-pointer"
                onClick={() => setK(i + 1 === k ? i : i + 1)}
              />
            );
          })}
        </svg>
        <div className="space-y-4">
          <label className="flex items-center gap-3 text-lg">
            塗幾格
            <input type="range" min={0} max={100} value={k} onChange={(e) => setK(Number(e.target.value))} className="w-44 accent-sky-600" aria-label="塗色格數" />
            <b>{k}</b>
          </label>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-sky-50 p-3">
              <p className="text-sm text-slate-500">百分率</p>
              <p className="text-3xl font-black text-sky-700">{k}%</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3">
              <p className="text-sm text-slate-500">小數</p>
              <p className="text-3xl font-black text-amber-700">{fmt(k / 100)}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-3">
              <p className="text-sm text-slate-500">分數</p>
              <p className="text-3xl font-black text-emerald-700">
                {k === 0 ? 0 : k === 100 ? 1 : <F n={k / g} d={100 / g} />}
              </p>
            </div>
            <div className="rounded-2xl bg-rose-50 p-3">
              <p className="text-sm text-slate-500">幾成／幾折</p>
              <p className="text-xl font-black text-rose-700">
                {k % 10 === 0 && k > 0 && k < 100 ? chengName(k) : '—'}
                <br />
                {k > 0 && k < 100 && (k % 5 === 0) ? `打${discountName(k)}` : ''}
              </p>
            </div>
          </div>
        </div>
      </div>
      <MascotSays mood="happy" size={64}>
        {k}% 就是「每 100 份中的 {k} 份」= {fmt(k / 100)}
        {k % 10 === 0 && k > 0 && k < 100 && <>，也可以說「{chengName(k)}」</>}。
        {k > 0 && k < 100 && k % 5 === 0 && (
          <>
            <br />
            買東西「打{discountName(k)}」，就是付原價的 {k}%。
          </>
        )}
      </MascotSays>
    </Card>
  );
}

// ---------------- 文具店 ----------------

const ITEMS = [
  { name: '彩色筆組', emoji: '🖍️', price: 120 },
  { name: '筆記本', emoji: '📒', price: 40 },
  { name: '書包', emoji: '🎒', price: 800 },
  { name: '計算機', emoji: '🧮', price: 360 },
];
const DISCOUNTS = [90, 80, 75, 50];

function StationeryShop() {
  const [item, setItem] = useState(ITEMS[0]);
  const [pct, setPct] = useState(80);
  const [guess, setGuess] = useState<null | 'a' | 'b' | 'same'>(null);
  const [dealPct, setDealPct] = useState(70);

  const sale = (item.price * pct) / 100;
  const qty = 3;
  const promo = item.price * 2; // 買二送一：3 件付 2 件
  const disc = (item.price * qty * dealPct) / 100;
  const winner = promo < disc ? 'a' : promo > disc ? 'b' : 'same';

  return (
    <Card title="轉角文具店：打折怎麼算？" icon="🏷️">
      <div className="flex flex-wrap gap-2">
        {ITEMS.map((it) => (
          <Btn key={it.name} active={it === item} onClick={() => { setItem(it); setGuess(null); }}>
            {it.emoji} {it.name}
          </Btn>
        ))}
      </div>

      <div className="grid items-center gap-5 md:grid-cols-2">
        <div className="relative rounded-3xl border-4 border-dashed border-amber-300 bg-amber-50 p-5 text-center">
          <p className="text-6xl">{item.emoji}</p>
          <p className="text-xl font-bold">{item.name}</p>
          <p className="text-lg text-slate-400 line-through">原價 {item.price} 元</p>
          <p className="text-3xl font-black text-rose-600">{fmt(sale)} 元</p>
          <span className="absolute -right-3 -top-3 rotate-12 rounded-full bg-rose-500 px-3 py-2 text-lg font-black text-white shadow">
            {discountName(pct)}
          </span>
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {DISCOUNTS.map((d) => (
              <Btn key={d} sound={d === pct ? undefined : "step"} active={d === pct} onClick={() => setPct(d)}>
                打{discountName(d)}
              </Btn>
            ))}
          </div>
          <div className="rounded-2xl bg-sky-50 p-4 text-lg leading-loose">
            售價 = 原價 × 售價占原價的百分率
            <br />= {item.price} × {fmt(pct / 100)} = <b>{fmt(sale)}</b> 元
            <br />
            <span className="text-slate-600">
              便宜了 {item.price} − {fmt(sale)} = {fmt(item.price - sale)} 元（{100 - pct}%）
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
        <p className="text-xl font-bold">🤔 要買 {qty} 個{item.name}，哪一個比較划算？</p>
        <div className="flex flex-wrap items-center gap-2 text-lg">
          <span>乙方案打幾折：</span>
          {[60, 65, 70, 75].map((d) => (
            <Btn key={d} active={d === dealPct} onClick={() => { setDealPct(d); setGuess(null); }}>
              {discountName(d)}
            </Btn>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Btn active={guess === 'a'} onClick={() => setGuess('a')}>甲：買二送一</Btn>
          <Btn active={guess === 'b'} onClick={() => setGuess('b')}>乙：全部打{discountName(dealPct)}</Btn>
          <Btn active={guess === 'same'} onClick={() => setGuess('same')}>一樣</Btn>
        </div>
        {guess && (
          <MascotSays mood={guess === winner ? 'cheer' : 'think'} size={64}>
            {guess === winner ? '猜對了！' : '再算算看～'}
            <br />
            甲：{qty} 個只付 2 個的錢 = {item.price} × 2 = <b>{promo}</b> 元
            <br />
            乙：{item.price} × {qty} × {fmt(dealPct / 100)} = <b>{fmt(disc)}</b> 元
            <br />
            {winner === 'same' ? '兩個方案一樣便宜！' : `${winner === 'a' ? '甲' : '乙'}方案比較便宜。`}
            <span className="block text-base text-slate-500">（買二送一，等於付了 2/3 ≈ 67% 的錢，大約是「六七折」）</span>
          </MascotSays>
        )}
      </div>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <DiscountDemo />
      <HundredGrid />
      <StationeryShop />
    </div>
  );
}
