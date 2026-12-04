import { Card, Example, KeyPoint } from '../../components/Card';
import { F } from '../../components/Frac';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="基準量與比較量" icon="⚖️">
        <KeyPoint>
          <b>基準量</b>：當作 1 來比較的量。
          <br />
          <b>比較量</b>：拿去和基準量比的量。
          <br />
          <b>比值 = 比較量 ÷ 基準量</b>
        </KeyPoint>
        <Example title="交換基準">
          <p>哥哥有 10 張卡片，弟弟有 8 張。以哥哥的張數為基準，弟弟的張數是哥哥的 <F n={4} d={5} />。</p>
          <p>改以弟弟的張數為基準，哥哥的張數是弟弟的 <F n={5} d={4} />，也就是 125%。</p>
        </Example>
      </Card>

      <Card title="複習：百分率、折、成" icon="💯">
        <KeyPoint>
          <b>百分率</b>：把基準量平分成 100 份，比較量佔幾份。1% = <F n={1} d={100} /> = 0.01，<b>1 = 100%</b>
        </KeyPoint>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['百分率與小數', '先寫成分母是 100 的分數', '0.35 = 35/100 = 35%'],
            ['幾成', '一成 = 10%', '三成 = 30%'],
            ['幾折', '付原價的十分之幾', '八折 = 80%、七五折 = 75%'],
          ].map(([t, r, e]) => (
            <div key={t} className="rounded-2xl bg-sky-50 p-4 text-lg">
              <p className="text-xl font-bold text-sky-800">{t}</p>
              <p>{r}</p>
              <p className="mt-1 font-mono text-slate-600">{e}</p>
            </div>
          ))}
        </div>
        <p className="text-lg text-rose-700">⚠️ 打八折是「付 80%」，便宜了 20%，不是便宜 80%！八五折是 0.85，不是 0.805。</p>
      </Card>

      <Card title="三種基本題型" icon="🧭">
        <KeyPoint>
          求比較量：<b>比較量 = 基準量 × 百分率</b>
          <br />
          求百分率：<b>先用比較量除以基準量，再把比值寫成百分率</b>
          <br />
          求基準量：<b>基準量 = 比較量 ÷ 百分率</b>
        </KeyPoint>
        <Example title="例題：求原價">
          <p>外套打八折後賣 960 元，原價多少元？</p>
          <p>原價 × 0.8 = 960 → 原價 = 960 ÷ 0.8 = <b>1200</b> 元</p>
        </Example>
        <Example title="例題：增加了幾 %">
          <p>去年 40 人，今年 50 人，今年比去年增加了幾 %？</p>
          <p>增加 50 − 40 = 10 人；「比去年」→ 去年是基準量：10 ÷ 40 = 0.25 = <b>25%</b></p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 增加或減少的百分率，用增加或減少的量除以基準量，再把比值寫成百分率。</p>
      </Card>
    </div>
  );
}
