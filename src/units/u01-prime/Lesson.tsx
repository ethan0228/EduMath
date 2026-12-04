import { Card, Example, KeyPoint } from '../../components/Card';
import { ShortDivision } from './problems';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="20 以內的質數與合數" icon="🔍">
        <KeyPoint>
          <b>質數</b>：只有 1 和自己兩個因數的數，例如 2、3、5、7。
          <br />
          <b>合數</b>：除了 1 和自己，還有別的因數，例如 4、6、9。
          <br />
          <b>1</b>：只有 1 個因數，<u>既不是質數也不是合數</u>。
        </KeyPoint>
        <p className="text-xl">
          📌 20 以內的質數：<b className="text-emerald-700">2、3、5、7、11、13、17、19</b>
        </p>
        <p className="text-lg text-rose-700">⚠️ 2 是唯一的偶質數；奇數不一定是質數（9 = 3 × 3）。</p>
      </Card>

      <Card title="判別 2、3、5 是否為質因數" icon="🧪">
        <p className="text-lg">一個數能被 2、3 或 5 整除時，這個除數就是它的質因數。</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['2 的倍數', '個位數是 0、2、4、6、8', '358 ✓'],
            ['5 的倍數', '個位數是 0 或 5', '735 ✓'],
            ['3 的倍數', '各位數字的和是 3 的倍數', '471：4+7+1=12 ✓'],
          ].map(([t, r, e]) => (
            <div key={t} className="rounded-2xl bg-sky-50 p-4 text-lg">
              <p className="text-xl font-bold text-sky-800">{t}</p>
              <p>{r}</p>
              <p className="mt-1 font-mono text-slate-600">{e}</p>
            </div>
          ))}
        </div>
        <p className="text-lg text-rose-700">⚠️ 3 的倍數不能只看個位數：13 的個位是 3，但 13 不是 3 的倍數！</p>
      </Card>

      <Card title="質因數分解與短除法" icon="🌳">
        <KeyPoint>
          把一個合數寫成<b>質數相乘</b>的形式，就叫做<b>質因數分解</b>。
        </KeyPoint>
        <Example title="例題：把 60 做質因數分解">
          <div className="flex flex-wrap items-center gap-8">
            <ShortDivision n={60} />
            <div>
              <p>用最小的質數一直除，除到商是質數為止。</p>
              <p className="text-2xl">
                60 = <b>2 × 2 × 3 × 5</b>
              </p>
            </div>
          </div>
        </Example>
        <p className="text-lg">✅ 檢查方法：每個數都是質數嗎？乘回去等於原來的數嗎？</p>
      </Card>
    </div>
  );
}
