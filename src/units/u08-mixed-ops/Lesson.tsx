import { Card, Example, KeyPoint } from '../../components/Card';
import { F } from '../../components/Frac';
import { StepLines } from './expr';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="運算順序" icon="🚦">
        <KeyPoint>
          ① 有括號，<b>先算括號裡面</b>
          <br />② 再算<b>乘、除</b>
          <br />③ 最後算<b>加、減</b>
          <br />
          同一級的運算，<b>由左往右</b>算。
        </KeyPoint>
        <Example>
          <StepLines src="6 − 1.5 × (2 + 0.5)" />
        </Example>
        <p className="text-lg text-rose-700">⚠️ 6 − 1.5 × 2 不是先算 6 − 1.5！要先算 1.5 × 2。</p>
      </Card>

      <Card title="分數與小數互換" icon="🔁">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-sky-50 p-4 text-lg leading-loose">
            <p className="font-bold text-sky-800">小數 → 分數</p>
            <p>
              0.75 = <F n={75} d={100} /> = <F n={3} d={4} />
            </p>
            <p className="text-base text-slate-600">小數點後有幾位，分母就是 10、100、1000…，再約分。</p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4 text-lg leading-loose">
            <p className="font-bold text-amber-800">分數 → 小數</p>
            <p>
              <F n={3} d={8} /> = 3 ÷ 8 = 0.375
            </p>
            <p className="text-base text-slate-600">分子 ÷ 分母；有些分數也可以擴分，讓分母變成 10、100 或 1000。</p>
          </div>
        </div>
        <p className="text-lg">
          📌 常用的要記起來：<F n={1} d={2} /> = 0.5、<F n={1} d={4} /> = 0.25、<F n={3} d={4} /> = 0.75、<F n={1} d={5} /> = 0.2、<F n={1} d={8} /> = 0.125
        </p>
        <p className="text-lg text-rose-700">
          ⚠️ <F n={3} d={4} /> 不是 3.4！
        </p>
      </Card>

      <Card title="數的計算規律" icon="🧠">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['交換律', 'a + b = b + a', 'a × b = b × a'],
            ['結合律', '(a + b) + c = a + (b + c)', '(a × b) × c = a × (b × c)'],
            ['分配律', 'a × (b + c) = a × b + a × c', 'a × (b − c) = a × b − a × c'],
          ].map(([t, x, y]) => (
            <div key={t} className="rounded-2xl bg-sky-50 p-4 text-lg">
              <p className="text-xl font-bold text-sky-800">{t}</p>
              <p className="font-mono">{x}</p>
              <p className="font-mono">{y}</p>
            </div>
          ))}
        </div>
        <Example title="例題：利用計算規律簡化算式">
          <p className="font-mono">0.25 × 37 + 0.25 × 63 = 0.25 × (37 + 63) = 0.25 × 100 = 25</p>
          <p className="font-mono">1.25 × 4.6 × 8 = 4.6 × (1.25 × 8) = 4.6 × 10 = 46</p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 用分配律時，括號裡的每一個數都要乘到；原本是減號就要保持減號。</p>
      </Card>
      <Card title="用概數估算" icon="🛒">
        <Example title="生活應用：估算總價">
          <p>買 3 盒每盒 39 元的點心，再買一袋 21 元的水果，總價大約是多少？</p>
          <p>把兩種單價四捨五入到十位。點心每盒約 40 元，水果約 20 元。</p>
          <p>估算：3 × 40 + 20 = <b>140</b>，所以總價約 140 元。</p>
        </Example>
      </Card>
    </div>
  );
}
