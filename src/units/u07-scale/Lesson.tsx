import { Card, Example, KeyPoint } from '../../components/Card';
import { F } from '../../components/Frac';
import { ScaleBarFig } from './problems';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="放大圖與縮小圖" icon="🔍">
        <KeyPoint>
          放大圖、縮小圖和原圖<b>形狀相同</b>：
          <br />• <b>對應角相等</b>（角度不會變）
          <br />• <b>對應邊成比例</b>（每條邊都變成同樣的倍數）
        </KeyPoint>
        <Example>
          <p>一個三角形的邊長是 3、4、5 公分，放大 2 倍後：</p>
          <p>邊長變成 6、8、10 公分，三個角的度數都不變。</p>
        </Example>
        <KeyPoint>
          邊長放大 k 倍 → 面積變成 <b>k × k 倍</b>
          <br />
          <span className="text-lg">例如邊長 2 倍，面積是 4 倍；邊長 3 倍，面積是 9 倍。</span>
        </KeyPoint>
        <p className="text-lg text-rose-700">⚠️ 邊長 2 倍，面積不是 2 倍！因為長和寬「都」變成 2 倍。</p>
      </Card>

      <Card title="地圖比例尺" icon="🗺️">
        <KeyPoint>
          比例尺 = 圖上距離 ： 實際距離（單位要相同）
        </KeyPoint>
        <p className="text-xl">比例尺的三種寫法：</p>
        <div className="grid gap-3 sm:grid-cols-3 [&>*]:min-w-0 [&_svg]:max-w-full [&_svg]:h-auto">
          <div className="rounded-2xl bg-sky-50 p-4 text-center text-lg">
            <p className="font-bold text-sky-800">比的寫法</p>
            <p className="text-2xl">1：10000</p>
          </div>
          <div className="rounded-2xl bg-sky-50 p-4 text-center text-lg">
            <p className="font-bold text-sky-800">分數寫法</p>
            <p className="text-2xl">
              <F n={1} d={10000} />
            </p>
          </div>
          <div className="rounded-2xl bg-sky-50 p-4 text-center text-lg">
            <p className="font-bold text-sky-800">用線段表示</p>
            <ScaleBarFig step={100} unit="公尺" />
          </div>
        </div>
        <p className="text-lg">以上三種都表示：圖上 1 公分代表實際 10000 公分（= 100 公尺）。</p>
      </Card>

      <Card title="圖上距離 ↔ 實際距離" icon="📏">
        <KeyPoint>
          實際距離 = 圖上距離 × 比例尺的後項（比例尺寫成 1：某個數）
          <br />
          圖上距離 = 實際距離 ÷ 比例尺的後項
        </KeyPoint>
        <p className="text-xl">
          📌 單位換算：<b>1 公里 = 1000 公尺 = 100000 公分</b>
        </p>
        <Example>
          <p>比例尺 1：50000，圖上 6 公分，實際距離是多少公里？</p>
          <p>6 × 50000 = 300000 公分 = 3000 公尺 = <b>3 公里</b></p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 算完別忘了換單位；比例尺寫成 1：某個數時，後項越小，同一段實際距離在圖上就越長。</p>
      </Card>
    </div>
  );
}
