import { Card, Example, KeyPoint } from '../../components/Card';
import { F } from '../../components/Frac';
import { ShortDivision2 } from './problems';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="公因數與最大公因數" icon="🔵">
        <KeyPoint>
          <b>公因數</b>：同時是兩個數的因數。
          <br />
          <b>最大公因數</b>：公因數裡最大的那一個。
        </KeyPoint>
        <p className="text-lg">例：12 的因數 1、2、3、4、6、12；18 的因數 1、2、3、6、9、18 → 公因數 1、2、3、6，最大公因數是 <b>6</b>。</p>
      </Card>

      <Card title="公倍數與最小公倍數" icon="🟠">
        <KeyPoint>
          <b>公倍數</b>：同時是兩個數的倍數。
          <br />
          <b>最小公倍數</b>：公倍數裡最小的那一個（0 不算）。
        </KeyPoint>
        <p className="text-lg">例：4 的倍數 4、8、<u>12</u>、16、20、<u>24</u>…；6 的倍數 6、<u>12</u>、18、<u>24</u>… → 最小公倍數是 <b>12</b>。</p>
        <p className="text-lg text-rose-700">⚠️ 最小公倍數不一定是兩數相乘：4 × 6 = 24，但最小公倍數是 12。</p>
      </Card>

      <Card title="用短除法一次求出來" icon="🪜">
        <Example title="例題：求 12 和 18 的最大公因數與最小公倍數">
          <div className="flex flex-wrap items-center gap-8">
            <ShortDivision2 a={12} b={18} />
            <div>
              <p>用兩數「共同的」質因數去除，除到兩個商<b>互質</b>為止。</p>
              <p>
                最大公因數 = 各步的除數相乘 = 2 × 3 = <b>6</b>
              </p>
              <p>
                最小公倍數 = 各步的除數與最後兩個商相乘 = 2 × 3 × 2 × 3 = <b>36</b>
              </p>
            </div>
          </div>
        </Example>
      </Card>

      <Card title="互質" icon="🤝">
        <KeyPoint>
          兩個數的公因數<b>只有 1</b>，就叫做<b>互質</b>。互質的兩數：最大公因數 = 1，最小公倍數 = 兩數相乘。
        </KeyPoint>
        <p className="text-lg text-rose-700">⚠️ 互質不是「兩個都是質數」：8 和 9 都不是質數，但它們互質。</p>
      </Card>

      <Card title="約分、通分與應用解題" icon="🧭">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-sky-50 p-4 text-lg leading-loose">
            <p className="font-bold text-sky-800">約分 → 最大公因數</p>
            <F n={18} d={24} /> 分子分母同除以 6 = <F n={3} d={4} />（一次約到最簡）
          </div>
          <div className="rounded-2xl bg-amber-50 p-4 text-lg leading-loose">
            <p className="font-bold text-amber-800">通分 → 最小公倍數</p>
            <F n={1} d={4} /> 和 <F n={1} d={6} /> 的最小公分母是 12
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-emerald-50 p-4 text-lg">
            <p className="font-bold text-emerald-800">看到這些字 → 最大公因數</p>
            「最多分給幾人」「最大的正方形」「最長可以剪成」
          </div>
          <div className="rounded-2xl bg-orange-50 p-4 text-lg">
            <p className="font-bold text-orange-800">看到這些字 → 最小公倍數</p>
            「至少多久再一起」「下一次同時」「最小的正方形」
          </div>
        </div>
      </Card>
    </div>
  );
}
