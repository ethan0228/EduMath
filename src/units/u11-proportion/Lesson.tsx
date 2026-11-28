import { Card, Example, KeyPoint } from '../../components/Card';
import { RelTable } from './problems';

const INVARIANTS = [
  { name: '和不變', eg: '周長 20 公分的長方形：長 + 寬 = 10', f: 'x + y = 10', xs: [1, 2, 3, 4], ys: [9, 8, 7, 6] },
  { name: '差不變', eg: '哥哥比妹妹大 3 歲', f: 'y − x = 3（y = x + 3）', xs: [5, 6, 7, 8], ys: [8, 9, 10, 11] },
  { name: '積不變', eg: '面積 24 平方公分的長方形：長 × 寬 = 24', f: 'x × y = 24', xs: [2, 3, 4, 6], ys: [12, 8, 6, 4] },
  { name: '商不變（正比）', eg: '每枝 15 元的鉛筆：總價 ÷ 枝數 = 15', f: 'y ÷ x = 15 → y = 15 × x', xs: [1, 2, 3, 4], ys: [15, 30, 45, 60] },
];

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="四種數量關係" icon="🔎">
        <p className="text-lg text-slate-600">把兩個會變的量記成 x 和 y，找找看什麼一直不變：</p>
        <div className="grid gap-4 md:grid-cols-2">
          {INVARIANTS.map((v) => (
            <div key={v.name} className="space-y-1 rounded-2xl bg-sky-50 p-4 text-lg">
              <p className="text-xl font-bold text-sky-800">{v.name}</p>
              <p>{v.eg}</p>
              <RelTable xLabel="x" yLabel="y" xs={v.xs} ys={v.ys} />
              <p className="font-mono text-xl font-bold">{v.f}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card title="正比" icon="📈">
        <KeyPoint>
          兩個量 x、y，如果 <b>y ÷ x 的值都一樣</b>（固定是 k），就說 y 和 x <b>成正比</b>，寫成 <b className="font-mono">y = k × x</b>。
        </KeyPoint>
        <ul className="list-disc space-y-1 pl-6 text-lg">
          <li>x 變成 2 倍、3 倍…，y 也變成 2 倍、3 倍…</li>
          <li>x = 0 時 y = 0；畫成圖是一條<b>通過 0 的直線</b>。</li>
        </ul>
        <p className="text-lg text-rose-700">⚠️ 兩個量一起變大不一定是正比！例如年齡（差不變）、計程車資（有起跳價）。</p>
        <Example title="例題：5 公升汽油 180 元，12 公升多少元？">
          <p>總價和公升數成正比，1 公升 = 180 ÷ 5 = 36 元</p>
          <p>
            y = 36 × x，x = 12 時 y = 36 × 12 = <b>432</b>（元）
          </p>
        </Example>
      </Card>

      <Card title="用符號表示關係" icon="✍️">
        <KeyPoint>
          用 x、y 代表會變的量，就能用一個式子說清楚它們的關係。已知其中一個，代進去就能算出另一個。
        </KeyPoint>
        <Example>
          <p className="font-mono">y = 8 × x，當 y = 96 時：</p>
          <p className="font-mono">
            96 = 8 × x，x = 96 ÷ 8 = <b>12</b>
          </p>
        </Example>
      </Card>
    </div>
  );
}
