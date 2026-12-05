import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Feedback, Problem } from '../engine/types';
import AnswerInput from './AnswerInput';
import Mascot from './Mascot';
import { useSoundEffects } from './SoundEffects';

export interface ProblemOutcome {
  correct: boolean;
  firstTry: boolean;
  misconceptions: string[];
}

interface Props {
  problem: Problem;
  mode: 'practice' | 'challenge';
  onFinish: (o: ProblemOutcome) => void;
  onNext: () => void;
  nextLabel?: string;
  header?: ReactNode;
  focusPrompt?: boolean;
}

const MAX_WRONG_PRACTICE = 2;

function Stars({ level }: { level: number }) {
  return (
    <span className="text-amber-500" aria-label={`難度 ${level}`}>
      {'★'.repeat(level)}
      <span className="text-slate-300">{'★'.repeat(3 - level)}</span>
    </span>
  );
}

export default function ProblemCard({ problem, mode, onFinish, onNext, nextLabel = '下一題 →', header, focusPrompt }: Props) {
  const [wrong, setWrong] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [done, setDone] = useState<null | 'correct' | 'wrong'>(null);
  const [hints, setHints] = useState(0);
  const [misconceptions, setMisconceptions] = useState<string[]>([]);
  const [inputKey, setInputKey] = useState(0);
  const promptRef = useRef<HTMLDivElement>(null);
  const effects = useSoundEffects();

  useEffect(() => {
    if (focusPrompt) promptRef.current?.focus();
  }, [focusPrompt]);

  const maxWrong = mode === 'practice' ? MAX_WRONG_PRACTICE : 1;

  const submit = (raw: string) => {
    if (done) return;
    const checked = problem.check(raw);
    const fb: Feedback = mode === 'challenge' && checked.result === 'almost'
      ? { ...checked, result: 'wrong' }
      : checked;
    setFeedback(fb);
    if (fb.result === 'almost' && fb.misconception) {
      // 不算答錯，但仍記下這個常見迷思，給「我的學習」頁參考
      setMisconceptions((m) => [...m, fb.misconception!]);
    }
    if (fb.result === 'invalid' || fb.result === 'almost') return;
    if (fb.result === 'correct') {
      setDone('correct');
      if (wrong > 0 || mode === 'challenge') effects?.play('detail');
      onFinish({ correct: true, firstTry: wrong === 0, misconceptions });
      return;
    }
    const mis = fb.misconception ? [...misconceptions, fb.misconception] : misconceptions;
    setMisconceptions(mis);
    const w = wrong + 1;
    setWrong(w);
    if (w >= maxWrong) {
      setDone('wrong');
      effects?.play('detail');
      onFinish({ correct: false, firstTry: false, misconceptions: mis });
    } else {
      // 再給一次機會：清空輸入並自動多給一層提示
      setInputKey((k) => k + 1);
      setHints((h) => Math.max(h, 1));
    }
  };

  const fbStyle =
    feedback?.result === 'correct'
      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
      : feedback?.result === 'almost' || feedback?.result === 'invalid'
        ? 'border-amber-400 bg-amber-50 text-amber-900'
        : 'border-rose-400 bg-rose-50 text-rose-900';
  const fbIcon = feedback?.result === 'correct' ? '✓' : feedback?.result === 'wrong' ? '✗' : '!';
  const fbTitle =
    feedback?.result === 'correct'
      ? wrong === 0
        ? '答對了！太棒了！'
        : '這次答對了！'
      : feedback?.result === 'almost'
        ? '差一點點！'
        : feedback?.result === 'invalid'
          ? '請再檢查一下輸入'
          : done
            ? '沒關係，一起看看怎麼算'
            : '再想想看，還有一次機會';

  return (
    <div data-problem-key={problem.key} className="space-y-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
      <div className="flex items-center justify-between text-base text-slate-500">
        <span>{header}</span>
        <Stars level={problem.level} />
      </div>

      <div ref={promptRef} tabIndex={-1} className="rounded text-2xl leading-relaxed text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700">
        {problem.prompt}
      </div>
      {problem.figure && <div className="flex justify-center">{problem.figure}</div>}

      <AnswerInput key={`${problem.key}-${inputKey}`} spec={problem.input} disabled={!!done} onSubmit={submit} />

      {feedback && (
        <div className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-lg ${fbStyle}`} role="status">
          <Mascot mood={feedback.result === 'correct' ? 'cheer' : 'think'} size={64} className="shrink-0" />
          <div>
            <p className="font-bold">
              <span aria-hidden className="mr-1">
                {fbIcon}
              </span>
              {fbTitle}
            </p>
            {feedback.message && <div className="mt-1">{feedback.message}</div>}
          </div>
        </div>
      )}

      {mode === 'practice' && !done && problem.hints.length > 0 && (
        <div className="space-y-2">
          {problem.hints.slice(0, hints).map((h, i) => (
            <div key={i} className="rounded-2xl bg-sky-50 p-4 text-lg text-sky-900">
              <span className="mr-2 font-bold">💡 提示 {i + 1}</span>
              {h}
            </div>
          ))}
          {hints < problem.hints.length && (
            <button
              type="button"
              onClick={() => setHints((h) => h + 1)}
              className="rounded-xl border-2 border-sky-200 px-4 py-2 text-lg text-sky-700 hover:bg-sky-50"
            >
              💡 {hints === 0 ? '給我一點提示' : '再多一點提示'}
            </button>
          )}
        </div>
      )}

      {done && (
        <div className="space-y-4">
          {(done === 'wrong' || wrong > 0 || mode === 'challenge') && (
            <div className="rounded-2xl bg-slate-50 p-4 text-lg text-slate-800">
              <p className="mb-1 font-bold">📘 解法</p>
              {problem.solution}
            </div>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => { effects?.stop(); onNext(); }}
            className="rounded-xl bg-amber-400 px-6 py-3 text-xl font-bold text-amber-950 shadow hover:bg-amber-500"
          >
            {nextLabel}
          </button>
        </div>
      )}
    </div>
  );
}
