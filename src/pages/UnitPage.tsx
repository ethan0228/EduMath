import { Link, NavLink, Navigate, useParams } from 'react-router-dom';
import { useProgress } from '../store/progress';
import { prereqsOf, stageStatus } from '../units/journey';
import { getUnit } from '../units/registry';
import Challenge from './Challenge';
import Practice from './Practice';

const TABS = [
  { id: 'explore', label: '🧩 探索' },
  { id: 'lesson', label: '📘 重點' },
  { id: 'practice', label: '✏️ 練習' },
  { id: 'challenge', label: '🏆 挑戰' },
] as const;

export default function UnitPage() {
  const { unitId, tab } = useParams();
  const { unit: getProgress } = useProgress();
  const unit = getUnit(unitId);
  if (!unit?.module) return <Navigate to="/" replace />;
  if (!TABS.some((t) => t.id === tab)) return <Navigate to={`/unit/${unit.id}/explore`} replace />;
  const { Explore, Lesson } = unit.module;
  const starsOf = (id: string) => getProgress(id).stars;
  const locked = tab === 'challenge' && stageStatus(unit.id, starsOf) === 'locked';

  return (
    <div className="space-y-5">
      <div>
        <Link to="/" className="text-base text-sky-700 hover:underline">
          ← 回地圖
        </Link>
        <h1 className="mt-1 flex items-center gap-3 text-3xl font-black text-slate-800">
          <span className="text-4xl">{unit.emoji}</span>
          單元 {unit.no}・{unit.title}
        </h1>
        <p className="text-sm text-slate-500">對應課綱學習內容：{unit.codes.join('、')}</p>
      </div>

      <nav className="flex flex-wrap gap-2" aria-label="單元分頁">
        {TABS.map((t) => (
          <NavLink
            key={t.id}
            to={`/unit/${unit.id}/${t.id}`}
            className={({ isActive }) =>
              `rounded-2xl px-5 py-2.5 text-lg font-bold ${
                isActive ? 'bg-sky-700 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-sky-50'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>

      {tab === 'explore' && <Explore />}
      {tab === 'lesson' && <Lesson />}
      {tab === 'practice' && <Practice key={unit.id} unit={unit} />}
      {tab === 'challenge' && (locked ? (
        <section className="space-y-3 rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-2xl font-bold">這關尚未解鎖</h2>
          <p className="text-lg">先在下列關卡拿到至少 1 顆星，就能開始這一關的挑戰。</p>
          <ul className="list-disc space-y-1 pl-6 text-lg">
            {prereqsOf(unit.id).filter((id) => starsOf(id) === 0).map((id) => {
              const prereq = getUnit(id)!;
              return (
                <li key={id}>
                  <Link className="text-sky-700 underline" to={`/unit/${id}/explore`}>
                    第 {prereq.no} 關 {prereq.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : <Challenge key={unit.id} unit={unit} />)}

      {(tab === 'explore' || tab === 'lesson') && (
        <div className="flex justify-end">
          <Link
            to={`/unit/${unit.id}/${tab === 'explore' ? 'lesson' : 'practice'}`}
            className="rounded-xl bg-amber-400 px-6 py-3 text-lg font-bold text-amber-950 shadow hover:bg-amber-500"
          >
            {tab === 'explore' ? '看重點整理 →' : '開始練習 →'}
          </Link>
        </div>
      )}
    </div>
  );
}
