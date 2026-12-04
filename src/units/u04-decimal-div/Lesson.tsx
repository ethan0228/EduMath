import { Card, Example, KeyPoint } from '../../components/Card';

function Mono({ children }: { children: React.ReactNode }) {
  return <span className="font-mono">{children}</span>;
}

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="小數的除法" icon="🧴">
        <KeyPoint>
          7.2 ÷ 0.6 就是問：<b>7.2 裡面有幾個 0.6？</b>
          <br />
          例如 7.2 公升的水，每瓶裝 0.6 公升，可以裝 12 瓶。
        </KeyPoint>
      </Card>

      <Card title="被除數和除數同乘一個非零的數，商不變" icon="⚖️">
        <KeyPoint>
          <Mono>7.2 ÷ 0.6 = 72 ÷ 6 = 12</Mono>（兩個數都 × 10）
          <br />
          <Mono>6 ÷ 0.25 = 600 ÷ 25 = 24</Mono>（兩個數都 × 100）
        </KeyPoint>
        <p className="text-lg">💡 所以除數是小數時，先把除數「變成整數」，被除數也跟著乘一樣多。</p>
      </Card>

      <Card title="直式中的小數點移動" icon="🚚">
        <ol className="list-decimal space-y-2 pl-6 text-xl leading-relaxed">
          <li>
            看<b>除數</b>有幾位小數，小數點就往右移幾位，讓除數變成整數。
          </li>
          <li>
            <b>被除數</b>的小數點也往右移<b>同樣的位數</b>，位數不夠就補 0。
          </li>
          <li>
            像整數一樣直式計算，<b>商的小數點要對齊被除數「新的」小數點</b>。
          </li>
        </ol>
        <Example title="例題：3.36 ÷ 0.8">
          <p>
            除數 0.8 → 8（右移 1 位），被除數 3.36 → 33.6（也右移 1 位）
          </p>
          <p>
            <Mono>33.6 ÷ 8 = 4.2</Mono>，所以 <Mono>3.36 ÷ 0.8 = </Mono>
            <b>4.2</b>
          </p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 只移除數、忘了移被除數，答案會差 10 倍或 100 倍！</p>
      </Card>

      <Card title="生活例題：小數除法的餘數（補充）" icon="🧃">
        <KeyPoint>
          <b>餘數的小數點，要對齊「原來」被除數的小數點。</b>
        </KeyPoint>
        <Example title="例題：12.5 公升果汁，每瓶裝 0.6 公升，最多裝幾瓶？剩下多少公升？">
          <p>
            <Mono>125 ÷ 6 = 20 … 5</Mono>
          </p>
          <p>
            最多裝 <b>20</b> 瓶；餘數對齊原來的小數點 → 剩下 <b>0.5</b> 公升（不是 5 公升！）
          </p>
          <p className="text-base text-slate-600">✅ 驗算：0.6 × 20 + 0.5 = 12.5</p>
        </Example>
      </Card>

      <Card title="除不盡時，對商取概數" icon="🎯">
        <KeyPoint>
          除不盡時，題目會說「四捨五入到小數第幾位」。
          <br />
          要<b>多算一位</b>，再看那一位四捨五入。
        </KeyPoint>
        <Example title="例題：10 ÷ 0.3，四捨五入到小數第一位">
          <p>
            <Mono>100 ÷ 3 = 33.33…</Mono>，算到小數第二位是 3，捨去 → <b>33.3</b>
          </p>
        </Example>
        <p className="text-lg text-rose-700">⚠️ 四捨五入不是直接把後面的數字丟掉，要看下一位是不是 5 以上。</p>
      </Card>
    </div>
  );
}
