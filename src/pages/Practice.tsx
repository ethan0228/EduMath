import { useState } from 'react';
import ProblemCard, { type ProblemOutcome } from '../components/ProblemCard';
import { initialAdaptive, nextAdaptive, UP_AFTER, type AdaptiveEvent } from '../engine/adaptive';
import { problemKey, type Level } from '../engine/types';
import { newSeed } from '../lib/math';
import { useProgress } from '../store/progress';
import type { UnitMeta } from '../units/registry';

const LEVEL_NAME: Record<Level, string> = { 1: '基礎', 2: '應用', 3: '挑戰' };

export default function Practice({ unit }: { unit: UnitMeta }) {
  const mod = unit.module!;
  const { unit: getUnit, recordAnswer, setLevel } = useProgress();
  const [adaptive, setAdaptive] = useState(() => initialAdaptive(getUnit(unit.id).level));
  const [seed, setSeed] = useState(newSeed);
  const [session, setSession] = useState({ done: 0, correct: 0 });
  const [qNo, setQNo] = useState(1);
  const [event, setEvent] = useState<AdaptiveEvent>(null);
  const [pendingLevel, setPendingLevel] = useState<Level | null>(null);

  const problem = mod.generate(adaptive.level, seed);

  const onFinish = (o: ProblemOutcome) => {
    recordAnswer({
      unitId: unit.id,
      problemKey: problemKey(unit.id, problem.level, seed),
      correct: o.correct,
      misconceptions: o.misconceptions,
      recordMistake: true,
    });
    setSession((s) => ({ done: s.done + 1, correct: s.correct + (o.correct ? 1 : 0) }));
    const r = nextAdaptive(adaptive, o);
    setEvent(r.event);
    // 等學生按「下一題」才真的換難度，避免畫面上的題目突然改變
    setPendingLevel(r.state.level);
    setAdaptive((a) => ({ ...r.state, level: a.level }));
    setLevel(unit.id, r.state.level);
  };

  const onNext = () => {
    if (pendingLevel) setAdaptive((a) => ({ ...a, level: pendingLevel }));
    setPendingLevel(null);
    setSeed(newSeed());
    setQNo((n) => n + 1);
  };

  const chooseLevel = (lv: Level) => {
    setAdaptive(initialAdaptive(lv));
    setLevel(unit.id, lv);
    setPendingLevel(null);
    setEvent(null);
    setSeed(newSeed());
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2" role="group" aria-label="選擇難度">
          {([1, 2, 3] as Level[]).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => chooseLevel(lv)}
              aria-pressed={adaptive.level === lv}
              className={`rounded-full px-4 py-1.5 text-base font-semibold ${
                adaptive.level === lv ? 'bg-sky-700 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50'
              }`}
            >
              {'★'.repeat(lv)} {LEVEL_NAME[lv]}
            </button>
          ))}
        </div>
        <div className="text-base text-slate-600">
          這次練習：答對 <b className="text-emerald-600">{session.correct}</b> / {session.done} 題
          {adaptive.level < 3 && (
            <span className="ml-3 text-slate-400">
              連對 {adaptive.rightStreak}/{UP_AFTER} 升級
            </span>
          )}
        </div>
      </div>

      {event && (
        <div
          className={`rounded-2xl p-3 text-lg font-semibold ${event === 'up' ? 'bg-amber-100 text-amber-900' : 'bg-sky-100 text-sky-900'}`}
          role="status"
        >
          {event === 'up'
            ? `🎉 升級！下一題開始是「${LEVEL_NAME[pendingLevel ?? adaptive.level]}」題。`
            : `🙂 我們先回到「${LEVEL_NAME[pendingLevel ?? adaptive.level]}」題，把基礎練穩。`}
        </div>
      )}

      <ProblemCard
        key={problem.key}
        problem={problem}
        mode="practice"
      focusPrompt={qNo > 1}
        onFinish={onFinish}
        onNext={() => {
          setEvent(null);
          onNext();
        }}
        header={`第 ${qNo} 題`}
      />
    </div>
  );
}
