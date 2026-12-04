import { Card, Example, KeyPoint } from '../../components/Card';
import { F } from '../../components/Frac';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="比與比值" icon="🧃">
        <KeyPoint>
          用 <b>a : b</b> 表示兩個數量的關係，讀作「a 比 b」。a 是<b>前項</b>、b 是<b>後項</b>（b 不能是 0）。
          <br />
          <b>比值 = 前項 ÷ 後項 = a ÷ b</b>
        </KeyPoint>
        <Example>
          <p>
            原汁 2 杯、水 3 杯 → 原汁 : 水 = 2 : 3，比值 = 2 ÷ 3 = <F n={2} d={3} />
          </p>
        </Example>
        <p className="text-lg">
          📌 同類量的比：例如 2 公尺 : 3 公尺。異類量的比：例如 120 元 : 3 公斤（每公斤 40 元）。
        </p>
        <p className="text-lg text-rose-700">⚠️ 前項、後項順序很重要：2 : 3 和 3 : 2 不一樣！</p>
      </Card>

      <Card title="相等的比" icon="📋">
        <KeyPoint>
          前項和後項<b>同乘</b>或<b>同除以</b>同一個數（0 除外），比值不變，得到<b>相等的比</b>。
          <br />
          <span className="font-mono">2 : 3 = 4 : 6 = 6 : 9</span>
        </KeyPoint>
        <p className="text-lg text-rose-700">⚠️ 前後都「加」同一個數不行：2 : 3 和 4 : 5 不相等（比值 <F n={2} d={3} /> ≠ <F n={4} d={5} />）。</p>
      </Card>

      <Card title="最簡整數比" icon="✂️">
        <KeyPoint>前項、後項都是整數，而且只有公因數 1，就是<b>最簡整數比</b>。</KeyPoint>
        <div className="grid gap-3 md:grid-cols-3">
          <Example title="整數">
            <p className="font-mono">12 : 18 = 2 : 3</p>
            <p className="text-base">同除以最大公因數 6</p>
          </Example>
          <Example title="小數">
            <p className="font-mono">0.6 : 1.5 = 6 : 15 = 2 : 5</p>
            <p className="text-base">前項和後項先同乘 10，再同除以最大公因數 3</p>
          </Example>
          <Example title="分數">
            <p className="font-mono">
              <F n={2} d={3} /> : <F n={3} d={4} /> = 8 : 9
            </p>
            <p className="text-base">同乘分母的公倍數 12</p>
          </Example>
        </div>
      </Card>

      <Card title="比的應用：按比分配" icon="🎁">
        <Example title="例題：哥哥和弟弟按 3 : 5 分 240 元，弟弟分到多少？">
          <p>全部是 3 + 5 = 8 份，弟弟佔 5 份。</p>
          <p>
            240 × <F n={5} d={8} /> = <b>150</b>（元）
          </p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 弟弟佔全部的 <F n={5} d={8} />，不是 <F n={5} d={3} />！</p>
      </Card>
    </div>
  );
}
