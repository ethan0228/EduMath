import { Card, Example, KeyPoint } from '../../components/Card';
import { F } from '../../components/Frac';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="圓周率與圓周長" icon="📏">
        <KeyPoint>
          <b>圓周率</b>：圓周長 ÷ 直徑，大約是 <b>3.14</b>（不管圓多大都一樣）。
          <br />
          <b>圓周長 = 直徑 × 圓周率 ≈ 直徑 × 3.14</b>
        </KeyPoint>
        <p className="text-lg text-rose-700">⚠️ 看清楚題目給的是「半徑」還是「直徑」！直徑 = 半徑 × 2。</p>
      </Card>

      <Card title="圓面積" icon="🍕">
        <KeyPoint>
          <b>圓面積 = 半徑 × 半徑 × 圓周率 ≈ 半徑 × 半徑 × 3.14</b>
          <br />
          <span className="text-lg">把圓切得越細，拼出來的形狀越接近長方形。長約是半徑 × 3.14，寬是半徑。</span>
        </KeyPoint>
        <Example>
          <p>直徑 10 公分的圓，面積是多少？</p>
          <p>半徑 = 10 ÷ 2 = 5，圓周率用 3.14 估算，5 × 5 × 3.14 = <b>78.5</b>（平方公分）</p>
        </Example>
      </Card>

      <Card title="扇形弧長、扇形面積與半圓周長" icon="🧀">
        <KeyPoint>
          扇形外面彎彎的那一段叫「弧」。圓心角是整個圓的幾分之幾，弧長和面積也各是全圓對應量的幾分之幾。
          <br />
          <b>扇形弧長 = 圓周長 × <F n="圓心角" d="360" /></b>
          <br />
          <b>扇形面積 = 圓面積 × <F n="圓心角" d="360" /></b>
          <br />
          <b>半圓周長 = 圓周長 ÷ 2 + 直徑</b>
        </KeyPoint>
        <Example>
          <p>扇形的半徑是 6 公分，圓心角是 120°。因為 120 ÷ 360 = <F n={1} d={3} />，所以扇形佔整個圓的三分之一。以下用 3.14 估算。</p>
          <p>
            弧長：6 × 2 × 3.14 × <F n={1} d={3} /> = <b>12.56</b> 公分
          </p>
          <p>
            面積：6 × 6 × 3.14 × <F n={1} d={3} /> = <b>37.68</b> 平方公分
          </p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 半圓的周長別忘了加上那條直徑！</p>
      </Card>
    </div>
  );
}
