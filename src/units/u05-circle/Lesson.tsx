import { Card, Example, KeyPoint } from '../../components/Card';
import { F } from '../../components/Frac';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="圓周率與圓周長" icon="📏">
        <KeyPoint>
          <b>圓周率</b>：圓周長 ÷ 直徑，大約是 <b>3.14</b>（不管圓多大都一樣）。
          <br />
          <b>圓周長 = 直徑 × 3.14 = 半徑 × 2 × 3.14</b>
        </KeyPoint>
        <p className="text-lg text-rose-700">⚠️ 看清楚題目給的是「半徑」還是「直徑」！直徑 = 半徑 × 2。</p>
      </Card>

      <Card title="圓面積" icon="🍕">
        <KeyPoint>
          <b>圓面積 = 半徑 × 半徑 × 3.14</b>
          <br />
          <span className="text-lg">（把圓切開拼成長方形：底 = 半徑 × 3.14，高 = 半徑）</span>
        </KeyPoint>
        <Example>
          <p>直徑 10 公分的圓，面積是多少？</p>
          <p>半徑 = 10 ÷ 2 = 5，面積 = 5 × 5 × 3.14 = <b>78.5</b> 平方公分</p>
        </Example>
      </Card>

      <Card title="扇形與半圓" icon="🧀">
        <KeyPoint>
          <b>扇形面積 = 圓面積 × <F n="圓心角" d="360" /></b>
          <br />
          <b>半圓周長 = 圓周長 ÷ 2 + 直徑</b>
        </KeyPoint>
        <Example>
          <p>半徑 6 公分、圓心角 120° 的扇形面積：</p>
          <p>
            6 × 6 × 3.14 × <F n={1} d={3} /> = <b>37.68</b> 平方公分
          </p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 半圓的周長別忘了加上那條直徑！</p>
      </Card>
    </div>
  );
}
