import { Card, Example, KeyPoint } from '../../components/Card';
import { BoxFig, CylinderFig, TriPrismFig } from './figures';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="認識柱體" icon="🧊">
        <KeyPoint>
          柱體有<b>兩個一樣大、互相平行的底面</b>，其餘是<b>側面</b>。兩個底面之間的距離叫做<b>高</b>。
          <br />
          底面是多邊形 → <b>角柱</b>（三角柱、四角柱…）；底面是圓形 → <b>圓柱</b>。
        </KeyPoint>
        <div className="grid items-end gap-4 sm:grid-cols-3">
          <div className="text-center">
            <BoxFig l={5} w={3} h={4} />
            <p className="text-lg">長方體（四角柱）</p>
          </div>
          <div className="text-center">
            <TriPrismFig b={6} th={4} height={8} />
            <p className="text-lg">三角柱</p>
          </div>
          <div className="text-center">
            <CylinderFig kind="r" value={3} h={6} />
            <p className="text-lg">圓柱</p>
          </div>
        </div>
      </Card>

      <Card title="柱體的體積" icon="🥞">
        <KeyPoint>
          <b>柱體體積 = 底面積 × 高</b>（單位：立方公分 cm³）
          <br />
          <span className="text-lg">長方體：長 × 寬 × 高　三角柱：底 × 高 ÷ 2 × 柱高　圓柱：半徑 × 半徑 × 3.14 × 高</span>
        </KeyPoint>
        <Example>
          <p>底面半徑 3 公分、高 10 公分的圓柱：</p>
          <p>
            底面積 3 × 3 × 3.14 = 28.26，體積 28.26 × 10 = <b>282.6</b> 立方公分
          </p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 三角柱的底面是三角形，底面積別忘了 ÷ 2！</p>
      </Card>

      <Card title="兩個形體合起來的體積" icon="🧱">
        <KeyPoint>看到兩個形體疊在一起，可以先把它們分開。分別算出體積，再把兩個體積加起來。</KeyPoint>
        <Example>
          <p>兩塊長方體積木疊在一起。下面一塊長 6 公分、寬 4 公分、高 2 公分。上面一塊長 3 公分、寬 4 公分、高 2 公分。兩塊的體積合起來有多少立方公分？</p>
          <details>
            <summary className="cursor-pointer font-semibold text-sky-800">看解法</summary>
            <p>下面：6 × 4 × 2 = 48（立方公分）</p>
            <p>上面：3 × 4 × 2 = 24（立方公分）</p>
            <p>合起來：48 + 24 = <b>72</b>（立方公分）</p>
          </details>
        </Example>
      </Card>

      <Card title="柱體的表面積" icon="✂️">
        <KeyPoint>
          <b>表面積 = 兩個底面積 + 側面積</b>（單位：平方公分 cm²）
          <br />
          <b>圓柱側面積 = 圓周長 × 高 = 直徑 × 3.14 × 高</b>
        </KeyPoint>
        <Example>
          <p>長 5、寬 3、高 4 公分的長方體：</p>
          <p>
            (5×3 + 5×4 + 3×4) × 2 = (15 + 20 + 12) × 2 = <b>94</b> 平方公分
          </p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 圓柱的側面攤開是長方形，長是「圓周長」，不是半徑或直徑。</p>
      </Card>

      <Card title="體積與容積" icon="🐟">
        <KeyPoint>
          <b>容積</b>：容器<b>裡面</b>可以裝多少東西，要用「從裡面量」的長、寬、高來算。
          <br />1 公升 = 1000 立方公分，1 毫升 = 1 立方公分
        </KeyPoint>
        <p className="text-lg">
          💡 <b>排水法</b>：把石頭放進水裡，水面上升那一層水的體積 = 石頭的體積。
        </p>
      </Card>
    </div>
  );
}
