import { useState, type FormEvent } from 'react';
import StripToPieDemo from './StripToPieDemo';
import { Btn, Card } from '../../components/Card';
import { MascotSays } from '../../components/Mascot';
import { parseNumber } from '../../engine/parse';
import { PIE_COLORS, PieChart, toPercents, type Slice } from './pie';

// ---------------- 圓形圖製作器 ----------------

const PRESETS = [
  { title: '六年一班最喜歡的運動', labels: ['籃球', '躲避球', '跑步', '羽球'], counts: [8, 6, 4, 2] },
  { title: '六年二班早餐最常吃的食物', labels: ['飯糰', '三明治', '蛋餅', '麵包', '粥'], counts: [10, 7, 4, 3, 1] },
  { title: '六年級上學的方式', labels: ['走路', '腳踏車', '公車', '汽車'], counts: [18, 12, 14, 6] },
];

function MiniStepper({ value, onChange, steps, label }: { value: number; onChange: (v: number) => void; steps: number[]; label: string }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1">
      {steps
        .filter((s) => s < 0)
        .map((s) => (
          <button key={s} type="button" aria-label={`${label} ${s}`} onClick={() => onChange(value + s)} className="h-8 min-w-8 rounded-lg bg-slate-100 px-1.5 text-sm font-bold hover:bg-slate-200">
            {s}
          </button>
        ))}
      <span className="w-10 text-center text-lg font-bold">{value}</span>
      {steps
        .filter((s) => s > 0)
        .map((s) => (
          <button key={s} type="button" aria-label={`${label} +${s}`} onClick={() => onChange(value + s)} className="h-8 min-w-8 rounded-lg bg-slate-100 px-1.5 text-sm font-bold hover:bg-slate-200">
            +{s}
          </button>
        ))}
    </div>
  );
}

function PieMaker() {
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = PRESETS[presetIdx];
  const [counts, setCounts] = useState<number[]>(preset.counts);
  const [guess, setGuess] = useState<number[]>(preset.counts.map(() => 0));
  const [checked, setChecked] = useState(false);

  const total = counts.reduce((a, b) => a + b, 0);
  const { pcts, exact } = toPercents(counts);
  const drawn = guess.reduce((a, b) => a + b, 0);

  const choosePreset = (i: number) => {
    setPresetIdx(i);
    setCounts(PRESETS[i].counts);
    setGuess(PRESETS[i].counts.map(() => 0));
    setChecked(false);
  };
  const setCount = (i: number, v: number) => {
    setCounts((c) => c.map((x, j) => (j === i ? Math.max(0, Math.min(60, v)) : x)));
    setChecked(false);
  };
  const setGuessAt = (i: number, v: number) => {
    setGuess((g) => g.map((x, j) => (j === i ? Math.max(0, Math.min(100, v)) : x)));
    setChecked(false);
  };

  // 畫學生的扇形：超過 100% 的部分不畫
  let acc = 0;
  const slices: Slice[] = preset.labels.map((label, i) => {
    const pct = Math.max(0, Math.min(guess[i], 100 - acc));
    acc += pct;
    return { label, pct, color: PIE_COLORS[i] };
  });

  const allRight = checked && guess.every((g, i) => g === pcts[i]);

  return (
    <Card title="用百分率製作圓形圖" icon="🥧">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p, i) => (
          <Btn key={p.title} active={i === presetIdx} onClick={() => choosePreset(i)}>
            {p.title.replace(/^六年.班|^六年級/, '')}
          </Btn>
        ))}
      </div>
      <p className="text-lg text-slate-600">
        「{preset.title}」共 <b>{total}</b> 人。每一項的人數先除以總人數，把比值寫成百分率，再用「你畫的 %」在圓形百格圖上畫出來。人數也可以自己改改看！
      </p>

      <div className="grid items-start gap-6 md:grid-cols-[1fr_auto]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-base sm:text-lg">
            <thead>
              <tr className="bg-slate-50">
                <th className="border border-slate-200 px-2 py-1">項目</th>
                <th className="border border-slate-200 px-2 py-1">人數</th>
                <th className="border border-slate-200 px-2 py-1">你畫的 %</th>
                {checked && <th className="border border-slate-200 px-2 py-1">檢查</th>}
              </tr>
            </thead>
            <tbody>
              {preset.labels.map((label, i) => (
                <tr key={label}>
                  <td className="border border-slate-200 px-2 py-1">
                    <span className="mr-1 inline-block h-3 w-3 rounded-sm align-middle" style={{ background: PIE_COLORS[i] }} aria-hidden />
                    {label}
                  </td>
                  <td className="border border-slate-200 px-1 py-1">
                    <MiniStepper value={counts[i]} onChange={(v) => setCount(i, v)} steps={[-1, 1]} label={`${label}人數`} />
                  </td>
                  <td className="border border-slate-200 px-1 py-1">
                    <MiniStepper value={guess[i]} onChange={(v) => setGuessAt(i, v)} steps={[-5, -1, 1, 5]} label={`${label}百分率`} />
                  </td>
                  {checked && (
                    <td className={`border border-slate-200 px-2 py-1 text-center ${guess[i] === pcts[i] ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {guess[i] === pcts[i] ? '✓' : `✗ ${counts[i]}÷${total}≈${pcts[i]}%`}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col items-center">
          <PieChart slices={slices} remainderGrey size={260} title="你畫的圓形圖" />
          <p className={`text-lg ${drawn > 100 ? 'font-bold text-rose-700' : 'text-slate-600'}`}>
            已畫 {drawn}%{drawn < 100 ? `，還剩 ${100 - drawn}%（灰色）` : drawn > 100 ? '，超過 100% 了！' : ' ✓'}
          </p>
        </div>
      </div>

      {!exact && <p className="rounded-xl bg-amber-50 p-3 text-base text-amber-900">⚠️ 這組人數除不盡，百分率要四捨五入到整數，加起來仍要是 100%。</p>}

      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" sound="detail" onClick={() => setChecked(true)} disabled={total === 0}>
          ✅ 檢查
        </Btn>
        <Btn
          onClick={() => {
            setGuess(pcts);
            setChecked(true);
          }}
          disabled={total === 0}
        >
          看正確答案
        </Btn>
        <Btn
          onClick={() => {
            setGuess(preset.labels.map(() => 0));
            setChecked(false);
          }}
        >
          ↺ 重畫
        </Btn>
      </div>

      <MascotSays mood={allRight ? 'cheer' : 'think'} size={64}>
        {allRight
          ? '完全正確！每一項的百分率加起來剛好是 100%，整個圓都畫滿了。'
          : checked
            ? '有幾項不對，看看表格的提示再調整一下！'
            : '從圓形百格圖的 12 點鐘方向開始，順時針一項一項畫。每一格代表 1%。'}
      </MascotSays>
    </Card>
  );
}

// ---------------- 報讀練習 ----------------

const READING: Slice[] = [
  { label: '跳繩', pct: 30, color: PIE_COLORS[0] },
  { label: '盪鞦韆', pct: 25, color: PIE_COLORS[1] },
  { label: '打球', pct: 20, color: PIE_COLORS[2] },
  { label: '看書', pct: 15, color: PIE_COLORS[3] },
  { label: '聊天', pct: 10, color: PIE_COLORS[4] },
];

const QUESTIONS: { q: string; ans: number; unit: string; why: string }[] = [
  { q: '打球和看書的百分率相差多少？', ans: 5, unit: '%', why: '20% − 15% = 5%' },
  { q: '喜歡跳繩的有幾人？', ans: 12, unit: '人', why: '40 × 30% = 40 × 30/100 = 12（人）' },
  { q: '喜歡看書和聊天的一共有幾人？', ans: 10, unit: '人', why: '15% + 10% = 25%，40 × 25% = 10（人）' },
  { q: '「盪鞦韆」這一塊的圓心角是幾度？', ans: 90, unit: '度', why: '360° × 25% = 90°' },
];

function NumberQuestion({ q, ans, unit, why }: (typeof QUESTIONS)[number]) {
  const [text, setText] = useState('');
  const [result, setResult] = useState<null | boolean>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x = parseNumber(text);
    if (x === null) return;
    setResult(x === ans);
  };
  return (
    <form onSubmit={submit} className="space-y-2 rounded-2xl bg-slate-50 p-4">
      <p className="text-lg font-semibold">{q}</p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label={q}
          inputMode="decimal"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setResult(null);
          }}
          className="w-24 rounded-xl border-2 border-slate-300 px-2 py-1 text-center text-xl font-semibold focus:border-sky-500 focus:outline-none"
        />
        <span className="text-lg">{unit}</span>
        <button type="submit" className="rounded-xl bg-sky-600 px-4 py-1.5 text-lg font-bold text-white hover:bg-sky-700">
          對答案
        </button>
      </div>
      {result !== null && (
        <p className={`text-lg ${result ? 'text-emerald-700' : 'text-rose-700'}`} role="status">
          {result ? '✓ 答對了！' : '✗ 再想想看。'} {result && why}
          {!result && <span className="block text-base text-slate-600">提示：{unit === '人' ? '人數 = 總人數 × 百分率' : unit === '度' ? '整個圓是 360°' : '直接用百分率相減'}</span>}
        </p>
      )}
    </form>
  );
}

const WEATHER_QUESTIONS = [
  { prompt: '抽到「晴天」和「雨天」，哪一個比較可能？', options: ['晴天', '雨天'], answer: '晴天', reason: '晴天有 32 張，雨天只有 1 張，晴天比較容易被抽到。' },
  { prompt: '抽到「晴天」的可能性高不高？', options: ['很有可能', '很不可能'], answer: '很有可能', reason: '40 張裡有 32 張是晴天，大部分都是晴天。' },
  { prompt: '抽到「雨天」的可能性高不高？', options: ['很有可能', '很不可能'], answer: '很不可能', reason: '40 張裡只有 1 張是雨天，還是有機會抽到。' },
];

function LikelihoodPractice() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  return (
    <Card title="看表格，比一比可能性" icon="☀️">
      <p className="text-lg">小安每天記下天氣，一共做了 40 張卡片。他把卡片混在一起，隨手抽一張。請看表格回答問題。</p>
      <table className="w-full max-w-md table-fixed border-collapse text-center text-lg">
        <thead>
          <tr>
            {['天氣', '晴天', '陰天', '雨天'].map((name) => <th key={name} scope="col" className="border border-slate-300 bg-sky-50 p-1">{name}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="border border-slate-300 p-1">張數</th>
            {[32, 7, 1].map((count) => <td key={count} className="border border-slate-300 p-1">{count}</td>)}
          </tr>
        </tbody>
      </table>
      {WEATHER_QUESTIONS.map(({ prompt, options, answer, reason }) => (
        <fieldset key={prompt} className="space-y-2 rounded-2xl bg-slate-50 p-4">
          <legend className="px-1 text-lg font-semibold">{prompt}</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((option) => (
              <Btn key={option} active={answers[prompt] === option} onClick={() => setAnswers((prior) => ({ ...prior, [prompt]: option }))}>{option}</Btn>
            ))}
          </div>
          {answers[prompt] && (
            <p role="status" className="text-lg">
              {answers[prompt] === answer ? `答對了！${reason}` : '再看看表格：這種天氣有幾張？和其他卡片比一比。'}
            </p>
          )}
        </fieldset>
      ))}
    </Card>
  );
}

function ReadingPractice() {
  const [most, setMost] = useState<string | null>(null);
  return (
    <Card title="報讀圓形圖：六年三班下課最喜歡的活動" icon="🔎">
      <p className="text-lg text-slate-600">六年三班共 40 人，調查結果畫成下面的圓形圖。</p>
      <div className="grid items-start gap-6 md:grid-cols-[auto_1fr]">
        <div className="flex justify-center">
          <PieChart slices={READING} size={280} />
        </div>
        <div className="space-y-3">
          <div className="space-y-2 rounded-2xl bg-slate-50 p-4">
            <p className="text-lg font-semibold">哪一項活動最受歡迎？</p>
            <div className="flex flex-wrap gap-2">
              {READING.map((s) => (
                <Btn key={s.label} active={most === s.label} onClick={() => setMost(s.label)}>
                  {s.label}
                </Btn>
              ))}
            </div>
            {most && (
              <p className={`text-lg ${most === '跳繩' ? 'text-emerald-700' : 'text-rose-700'}`} role="status">
                {most === '跳繩' ? '✓ 跳繩佔 30%，是最大的一塊！' : `✗ ${most}佔 ${READING.find((s) => s.label === most)!.pct}%，還有更大的一塊喔。`}
              </p>
            )}
          </div>
          {QUESTIONS.map((q) => (
            <NumberQuestion key={q.q} {...q} />
          ))}
        </div>
      </div>
    </Card>
  );
}

export default function Explore() {
  return (
    <div className="space-y-6">
      <StripToPieDemo />
      <PieMaker />
      <ReadingPractice />
      <LikelihoodPractice />
    </div>
  );
}
