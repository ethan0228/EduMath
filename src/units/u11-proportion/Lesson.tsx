import { Card, Example, KeyPoint } from '../../components/Card';
import { RelTable } from './problems';

const INVARIANTS = [
  { name: '和不變', eg: '周長 20 公分的長方形：長 + 寬 = 10', f: 'x + y = 10', xs: [1, 2, 3, 4], ys: [9, 8, 7, 6] },
  { name: '差不變', eg: '哥哥比妹妹大 3 歲', f: 'y − x = 3（y = x + 3）', xs: [5, 6, 7, 8], ys: [8, 9, 10, 11] },
  { name: '積不變', eg: '面積 24 平方公分的長方形：長 × 寬 = 24', f: 'x × y = 24', xs: [2, 3, 4, 6], ys: [12, 8, 6, 4] },
  { name: '商不變', eg: '每枝 15 元的鉛筆：總價 ÷ 枝數一直是 15', f: 'y ÷ x = 15', xs: [1, 2, 3, 4], ys: [15, 30, 45, 60] },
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

      <Card title="商不變：每一份都一樣多" icon="📈">
        <KeyPoint>
          一枝鉛筆 15 元。買 2 枝花 30 元，買 3 枝花 45 元。用總價除以枝數，答案一直是 15，這就叫<b>商不變</b>。
        </KeyPoint>
        <p className="text-lg">買的枝數變成 2 倍，總價也變成 2 倍。哥哥和妹妹一起長大，固定的卻是兩人的年齡差。</p>
        <Example title="買 5 公升汽油要 180 元，買 12 公升要多少元？">
          <p>先算每公升的價錢：180 ÷ 5 = 36（元）。</p>
          <p>12 公升的價錢：36 × 12 = <b>432</b>（元）。</p>
        </Example>
        <details className="rounded-xl bg-slate-50 p-4 text-lg">
          <summary className="cursor-pointer font-bold">延伸閱讀：國中會用到的「正比」</summary>
          <p className="mt-2">例如總價是單價乘以枝數。用 x 表示枝數、y 表示總價、k 表示單價，就能寫成 y = k × x。把這些點標在圖上，會排在一條通過原點（0, 0）的直線上。</p>
        </details>
      </Card>

      <Card title="用符號表示關係" icon="✍️">
        <KeyPoint>
          可以用符號代表會變的數。先說清楚每個符號代表什麼，再用算式把它們的關係寫出來。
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
