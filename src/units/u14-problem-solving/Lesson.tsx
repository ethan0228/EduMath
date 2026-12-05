import { Card, Example, KeyPoint } from '../../components/Card';

export default function Lesson() {
  return (
    <div className="space-y-6">
      <Card title="和差問題" icon="📏">
        <KeyPoint>
          <b>較小的數 = (和 − 差) ÷ 2</b>，<b>較大的數 = (和 + 差) ÷ 2</b>
          <br />
          <span className="text-lg">先畫線段圖，把「差」拿掉或補上，就變成兩段一樣長。</span>
        </KeyPoint>
        <Example>
          <p>兄弟共有 50 張卡片，哥哥比弟弟多 14 張。弟弟 = (50 − 14) ÷ 2 = 18 張，哥哥 = 18 + 14 = 32 張。</p>
        </Example>
      </Card>

      <Card title="雞兔問題" icon="🐔">
        <KeyPoint>
          先假設<b>全部都是雞</b>，算出少了幾隻腳；每把 1 隻雞換成兔子，多 2 隻腳。
          <br />
          <b>兔子的隻數 = (腳的總數 − 頭的總數 × 2) ÷ 2</b>
        </KeyPoint>
        <Example>
          <p>10 個頭、28 隻腳：全是雞 → 20 隻腳，少 8 隻；兔 = 8 ÷ 2 = 4 隻，雞 = 10 − 4 = 6 隻。</p>
        </Example>
      </Card>

      <Card title="年齡問題" icon="🎂">
        <KeyPoint>
          不管過了幾年，兩個人的<b>年齡差都不會變</b>。
        </KeyPoint>
        <Example>
          <p>爸爸 36 歲、小華 8 歲，幾年後爸爸是小華的 3 倍？</p>
          <p>年齡差 28 歲；那時年齡差 = 小華的 (3 − 1) 倍 → 小華 = 28 ÷ 2 = 14 歲，14 − 8 = 6 年後。</p>
        </Example>
      </Card>

      <Card title="流水問題" icon="🚤">
        <KeyPoint>
          <b>順水速度 = 船速 + 水速</b>，<b>逆水速度 = 船速 − 水速</b>
          <br />
          船速 = (順水速度 + 逆水速度) ÷ 2，水速 = (順水速度 − 逆水速度) ÷ 2（和差問題的變形！）
        </KeyPoint>
        <Example>
          <p>順水速度是每小時 18 公里，逆水速度是每小時 12 公里：船速 = (18 + 12) ÷ 2 = 15（公里／小時），水速 = (18 − 12) ÷ 2 = 3（公里／小時）。</p>
        </Example>
      </Card>

      <Card title="從數量模式找規律" icon="🔢">
        <KeyPoint>
          先找出每次增加多少。從第 1 個數到第 10 個數，一共增加 9 次。
        </KeyPoint>
        <Example>
          <p>3、7、11、15……第 10 個 = 3 + 4 × 9 = 39。</p>
          <p>長桌（坐 6 人）排成一排：n 張坐 4 × n + 2 人，不是 6 × n 人。</p>
        </Example>
      </Card>

      <Card title="乘法原理與加法原理" icon="👕">
        <KeyPoint>
          <b>分步驟、每一步都要做</b> → 相乘：3 件上衣、2 條褲子 → 3 × 2 = 6 種穿法。
          <br />
          <b>分類、只選其中一類</b> → 相加：中式 3 種或西式 4 種 → 3 + 4 = 7 種。
        </KeyPoint>
      </Card>

      <Card title="種樹的棵數與間隔數" icon="🌲">
        <KeyPoint>
          間隔數 = 步道全長 ÷ 每個間隔的長度
          <br />
          兩端都種：<b>棵數 = 間隔數 + 1</b>；兩端都不種：棵數 = 間隔數 − 1；圍成一圈：棵數 = 間隔數
        </KeyPoint>
        <Example>
          <p>30 公尺的步道，每隔 5 公尺種一棵，兩端都種：30 ÷ 5 = 6 個間隔，6 + 1 = 7 棵。</p>
        </Example>
      </Card>
    </div>
  );
}
