import { Card, Example, KeyPoint } from '../../components/Card';
import { PIE_COLORS, PieChart } from './pie';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="什麼是圓形圖？" icon="🥧">
        <KeyPoint>
          圓形圖把<b>整個圓當作全部（100%）</b>，每一塊扇形表示一個項目<b>佔全部的百分之幾</b>。
          <br />
          扇形越大，佔的比例越多；全部加起來一定是 100%。
        </KeyPoint>
        <div className="flex justify-center">
          <PieChart
            size={240}
            slices={[
              { label: '籃球', pct: 40, color: PIE_COLORS[0] },
              { label: '躲避球', pct: 30, color: PIE_COLORS[1] },
              { label: '跑步', pct: 20, color: PIE_COLORS[2] },
              { label: '羽球', pct: 10, color: PIE_COLORS[3] },
            ]}
          />
        </div>
      </Card>

      <Card title="百分率與人數互換" icon="🔄">
        <KeyPoint>
          <b>百分率 = 部分 ÷ 全部 × 100%</b>
          <br />
          <b>人數 = 總人數 × 百分率</b>
        </KeyPoint>
        <Example>
          <p>全班 20 人，8 人喜歡籃球：8 ÷ 20 = 0.4 = <b>40%</b></p>
          <p>全班 40 人，喜歡跑步的佔 20%：40 × 20/100 = <b>8 人</b></p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 30% 不是 30 人！百分率要乘上總人數才是人數。</p>
      </Card>

      <Card title="畫圓形圖的步驟" icon="✏️">
        <ol className="list-decimal space-y-1 pl-6 text-xl">
          <li>先算每一項佔全部的百分之幾。若要畫成整格，四捨五入後再檢查總格數是不是 100。</li>
          <li>用分成 100 小格的「百等分圓」，每一小格是 1%。</li>
          <li>從 <b>12 點鐘方向</b>開始，<b>順時針</b>依序畫出每一塊。</li>
          <li>在每一塊寫上項目名稱和百分率，最後加上標題。</li>
        </ol>
        <p className="text-lg">💡 進階：扇形的圓心角 = 360° × 百分率，例如 25% 的圓心角是 90°。</p>
      </Card>

      <Card title="從資料看可能性" icon="🔎">
        <KeyPoint>先看表格或統計圖。某個結果在這批資料裡出現得多，隨手抽一筆時，就比較可能抽到這個結果。</KeyPoint>
        <Example>
          <p>有 40 張天氣紀錄卡，其中 32 張是晴天，7 張是陰天，1 張是雨天。把卡片混在一起，抽一張。</p>
          <p>晴天卡最多，很有可能抽到晴天。雨天卡只有一張，很不可能抽到，但仍有機會。</p>
        </Example>
      </Card>

      <Card title="該用哪一種統計圖？" icon="📊">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['圓形圖', '看各部分佔全部的比例', '班上最喜歡的水果'],
            ['長條圖', '比較各項數量的多少', '各班回收寶特瓶數'],
            ['折線圖', '看數量隨時間的變化', '一週的氣溫變化'],
          ].map(([t, r, e]) => (
            <div key={t} className="rounded-2xl bg-sky-50 p-4 text-lg">
              <p className="text-xl font-bold text-sky-800">{t}</p>
              <p>{r}</p>
              <p className="mt-1 text-slate-600">例：{e}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
