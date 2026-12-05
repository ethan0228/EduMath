import { Card, Example, KeyPoint } from '../../components/Card';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="速度的意思" icon="🏃">
        <KeyPoint>
          <b>速度</b>：單位時間內走的距離。
          <br />
          <b>時速</b> 60 公里 = 每小時走 60 公里；<b>分速</b> 80 公尺 = 每分鐘走 80 公尺；<b>秒速</b> 5 公尺 = 每秒走 5 公尺。
        </KeyPoint>
        <p className="text-lg text-slate-600">速度也可以寫成「60 公里/時」「80 公尺/分」「5 公尺/秒」。</p>
      </Card>

      <Card title="速度、距離與時間的關係" icon="🔺">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['速度', '距離 ÷ 時間'],
            ['距離', '速度 × 時間'],
            ['時間', '距離 ÷ 速度'],
          ].map(([a, b]) => (
            <div key={a} className="rounded-2xl bg-sky-50 p-4 text-center text-xl">
              <b className="text-sky-800">{a}</b> = {b}
            </div>
          ))}
        </div>
        <Example>
          <p>汽車 3 小時開了 180 公里，時速是多少？</p>
          <p>
            180 ÷ 3 = <b>60</b>，時速 60 公里。
          </p>
        </Example>
      </Card>

      <Card title="速度的單位換算" icon="🪜">
        <KeyPoint>
          時速的數值 <b>÷ 60</b> → 分速的數值 <b>÷ 60</b> → 秒速的數值（距離單位相同）
          <br />
          公里 <b>× 1000</b> → 公尺
        </KeyPoint>
        <Example>
          <p>時速 72 公里 = 秒速幾公尺？</p>
          <p>72 公里 = 72000 公尺；72000 ÷ 60 = 1200（分速）；1200 ÷ 60 = <b>20</b>（秒速）</p>
        </Example>
        <p className="text-lg">💡 要比較速度快慢，先換成<b>相同的單位</b>再比！</p>
      </Card>

      <Card title="把小時換成分鐘" icon="⏰">
        <KeyPoint>1 小時有 60 分鐘。1 小時 30 分 = 60 + 30 = 90 分鐘。</KeyPoint>
        <Example>
          <p>時速 48 公里，開了 2 小時 15 分，共開幾公里？</p>
          <p>時間：2 × 60 + 15 = 135（分鐘）。分速：48 ÷ 60 = 0.8（公里／分）。</p>
          <p>距離：0.8 × 135 = <b>108</b>（公里）。</p>
        </Example>
      </Card>

      <Card title="平均速度" icon="🚗">
        <KeyPoint>
          <b>平均速度 = 總距離 ÷ 總時間</b>
        </KeyPoint>
        <p className="text-lg text-rose-700">⚠️ 去程時速 60、回程時速 40，平均不是 (60 + 40) ÷ 2 = 50！要用總距離 ÷ 總時間來算。</p>
      </Card>
    </div>
  );
}
