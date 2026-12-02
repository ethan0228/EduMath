import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProblemCard from '../components/ProblemCard';
import { CHALLENGE_LEVELS, starsFor } from '../engine/adaptive';
import { problemKey } from '../engine/types';
import { newSeed } from '../lib/math';
import { useProgress } from '../store/progress';
import type { UnitMeta } from '../units/registry';

export default function Challenge({ unit }: { unit: UnitMeta }) {
  const mod = unit.module!;
  const { unit: getUnit, recordAnswer } = useProgress();
  const [seeds, setSeeds] = useState<number[] | null>(null);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const total = CHALLENGE_LEVELS.length;
  const best = getUnit(unit.id).stars;

  const start = () => {
    setSeeds(CHALLENGE_LEVELS.map(() => newSeed()));
    setIndex(0);
    setScore(0);
  };

  if (!seeds) {
    return (
      <div className="space-y-4 rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-slate-200">
        <p className="text-5xl">🏆</p>
        <h2 className="text-2xl font-bold">單元挑戰</h2>
        <p className="text-lg text-slate-600">
          共 {total} 題，從基礎到挑戰都有。每題只能作答一次、沒有提示。
          <br />
          全對得 ★★★，錯 1–2 題得 ★★，答對一半以上得 ★。
        </p>
        <p className="text-lg">
          目前最佳紀錄：<span className="text-2xl text-amber-500">{'★'.repeat(best)}</span>
          <span className="text-2xl text-slate-300">{'★'.repeat(3 - best)}</span>
        </p>
        <button type="button" onClick={start} className="rounded-xl bg-amber-400 px-8 py-3 text-xl font-bold text-amber-950 shadow hover:bg-amber-500">
          開始挑戰
        </button>
      </div>
    );
  }

  if (index >= total) {
    const stars = starsFor(score, total);
    return (
      <div className="space-y-4 rounded-3xl bg-white p-7 text-center shadow-sm ring-1 ring-slate-200">
        <p className="text-6xl text-amber-500">
          {'★'.repeat(stars)}
          <span className="text-slate-300">{'★'.repeat(3 - stars)}</span>
        </p>
        <h2 className="text-2xl font-bold">
          答對 {score} / {total} 題
        </h2>
        <p className="text-lg text-slate-600">
          {stars === 3 ? '完美通關！你已經精熟這個單元了 🎉' : stars > 0 ? '很不錯！再挑戰一次拿更多星星吧！' : '先到「練習」多練幾題，再回來挑戰！'}
        </p>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={start} className="rounded-xl bg-amber-400 px-6 py-3 text-lg font-bold text-amber-950 hover:bg-amber-500">
            再挑戰一次
          </button>
          <Link to={`/unit/${unit.id}/practice`} className="rounded-xl bg-sky-100 px-6 py-3 text-lg font-bold text-sky-800 hover:bg-sky-200">
            去練習
          </Link>
        </div>
      </div>
    );
  }

  const level = CHALLENGE_LEVELS[index];
  const problem = mod.generate(level, seeds[index]);

  return (
    <ProblemCard
      key={problem.key}
      problem={problem}
      mode="challenge"
      focusPrompt={index > 0}
      header={`挑戰 第 ${index + 1} / ${total} 題`}
      nextLabel={index + 1 === total ? '看結果 →' : '下一題 →'}
      onFinish={(o) => {
        const newScore = score + (o.correct ? 1 : 0);
        recordAnswer({
          unitId: unit.id,
          problemKey: problemKey(unit.id, level, seeds[index]),
          correct: o.correct,
          misconceptions: o.misconceptions,
          recordMistake: true,
          stars: index + 1 === total ? starsFor(newScore, total) : undefined,
        });
        setScore(newScore);
      }}
      onNext={() => setIndex((i) => i + 1)}
    />
  );
}
