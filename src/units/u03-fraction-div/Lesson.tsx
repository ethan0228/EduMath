import { Card, Example, KeyPoint } from '../../components/Card';
import { F } from '../../components/Frac';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="分數的除法" icon="🥤">
        <KeyPoint>
          a ÷ b 就是問：<b>a 裡面有幾個 b？</b>
          <br />例如 2 ÷ <F n={1} d={3} />：2 公升果汁，每杯 <F n={1} d={3} /> 公升，可以裝 6 杯。
        </KeyPoint>
      </Card>

      <Card title="計算方法：乘以除數的倒數" icon="🔄">
        <KeyPoint>
          除以一個分數，等於<b>乘以它的倒數</b>（把除數的分子、分母交換）。
          <br />
          <span className="font-mono text-2xl">
            <F n="a" d="b" /> ÷ <F n="c" d="d" /> = <F n="a" d="b" /> × <F n="d" d="c" />
          </span>
        </KeyPoint>
        <Example>
          <p className="font-mono text-2xl">
            <F n={3} d={4} /> ÷ <F n={2} d={5} /> = <F n={3} d={4} /> × <F n={5} d={2} /> = <F n={15} d={8} /> = <F whole={1} n={7} d={8} />
          </p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 將「除以一個數」改寫成「乘以這個數的倒數」，原來的被除數照寫。</p>
        <p className="text-lg">💡 先約分再相乘，數字會比較小、比較好算。整數也能寫成分數：3 = <F n={3} d={1} />。</p>
      </Card>

      <Card title="商會變大還是變小？" icon="⚖️">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['除數 < 1', '商 > 被除數', <>6 ÷ <F n={1} d={2} /> = 12</>],
            ['除數 = 1', '商 = 被除數', <>6 ÷ 1 = 6</>],
            ['除數 > 1', '商 < 被除數', <>6 ÷ <F n={3} d={2} /> = 4</>],
          ].map(([t, r, e], i) => (
            <div key={i} className="rounded-2xl bg-sky-50 p-4 text-center text-lg">
              <p className="text-xl font-bold text-sky-800">{t}</p>
              <p>{r}</p>
              <p className="mt-1 font-mono">{e}</p>
            </div>
          ))}
        </div>
        <p className="text-lg text-rose-700">⚠️ 除法的答案不一定比較小喔！</p>
      </Card>
    </div>
  );
}
