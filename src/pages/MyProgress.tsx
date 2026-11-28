import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MascotSays } from '../components/Mascot';
import ProblemCard from '../components/ProblemCard';
import { parseProblemKey } from '../engine/types';
import { useProgress } from '../store/progress';
import { getUnit, UNITS } from '../units/registry';

export default function MyProgress() {
  const { progress, unit, reset } = useProgress();
  const ready = UNITS.filter((u) => u.module);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="space-y-8">
      <MascotSays mood="happy">這裡是你的學習紀錄。錯題本裡的題目，答對就會自動移除喔！</MascotSays>

      <section className="space-y-3">
        <h2 className="text-2xl font-black text-slate-800">📊 各單元進度</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {ready.map((u) => {
            const p = unit(u.id);
            const rate = p.attempted ? Math.round((p.correct / p.attempted) * 100) : null;
            const top = Object.entries(p.misconceptions)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 2);
            return (
              <div key={u.id} className="space-y-2 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{u.emoji}</span>
                  <span className="text-xl text-amber-400">
                    {'★'.repeat(p.stars)}
                    <span className="text-slate-200">{'★'.repeat(3 - p.stars)}</span>
                  </span>
                </div>
                <h3 className="text-lg font-bold">{u.title}</h3>
                <p className="text-base text-slate-600">
                  作答 {p.attempted} 題{rate !== null && `，正確率 ${rate}%`}
                </p>
                {rate !== null && (
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                    <div className="h-full rounded-full bg-emerald-400" style={{ width: `${rate}%` }} />
                  </div>
                )}
                {top.length > 0 && (
                  <div className="text-sm text-slate-600">
                    <p className="font-semibold text-rose-700">要多注意：</p>
                    <ul className="list-disc pl-5">
                      {top.map(([k, n]) => (
                        <li key={k}>
                          {u.module!.misconceptions[k] ?? k}（{n} 次）
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-black text-slate-800">📒 錯題本</h2>
        {progress.mistakes.length === 0 ? (
          <p className="rounded-2xl bg-white p-5 text-lg text-slate-500">目前沒有錯題，繼續保持！</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {progress.mistakes.map((m) => {
              const info = parseProblemKey(m.key);
              const u = getUnit(info?.unitId);
              if (!info || !u?.module) return null;
              return (
                <li key={m.key} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <div>
                    <p className="text-lg font-semibold">
                      {u.emoji} {u.title}
                    </p>
                    <p className="text-sm text-slate-500">
                      {'★'.repeat(info.level)}・{new Date(m.at).toLocaleDateString('zh-TW')}
                    </p>
                  </div>
                  <Link
                    to={`/retry/${encodeURIComponent(m.key)}`}
                    className="rounded-xl bg-sky-600 px-4 py-2 text-lg font-bold text-white hover:bg-sky-700"
                  >
                    再試一次
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="pt-4 text-right">
        {confirmReset ? (
          <span className="inline-flex items-center gap-3 text-base">
            確定要清除所有紀錄（星星、錯題本）嗎？無法復原。
            <button type="button" onClick={() => { reset(); setConfirmReset(false); }} className="rounded-lg bg-rose-600 px-3 py-1.5 font-bold text-white">
              確定清除
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className="rounded-lg bg-slate-200 px-3 py-1.5">
              取消
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className="text-sm text-slate-400 underline hover:text-rose-600">
            清除學習紀錄
          </button>
        )}
      </section>
    </div>
  );
}

export function Retry() {
  const { key } = useParams();
  const navigate = useNavigate();
  const { recordAnswer } = useProgress();
  const info = parseProblemKey(decodeURIComponent(key ?? ''));
  const u = getUnit(info?.unitId);
  if (!info || !u?.module) {
    return (
      <p className="text-lg">
        找不到這一題。<Link to="/me" className="text-sky-700 underline">回我的學習</Link>
      </p>
    );
  }
  const problem = u.module.generate(info.level, info.seed);
  return (
    <div className="space-y-4">
      <Link to="/me" className="text-base text-sky-700 hover:underline">
        ← 回錯題本
      </Link>
      <h1 className="text-2xl font-black">
        {u.emoji} 錯題重練：{u.title}
      </h1>
      <ProblemCard
        problem={problem}
        mode="practice"
        header="錯題本"
        nextLabel="回錯題本"
        onFinish={(o) =>
          recordAnswer({
            unitId: u.id,
            problemKey: problem.key,
            correct: o.correct,
            misconceptions: o.misconceptions,
            recordMistake: true,
          })
        }
        onNext={() => navigate('/me')}
      />
    </div>
  );
}
