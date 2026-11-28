import { Link } from 'react-router-dom';
import { MascotSays } from '../components/Mascot';
import { useProgress } from '../store/progress';
import { UNITS, type UnitMeta } from '../units/registry';

function UnitCard({ u }: { u: UnitMeta }) {
  const { unit } = useProgress();
  const p = unit(u.id);
  const ready = !!u.module;
  const body = (
    <div
      className={`relative flex h-full flex-col gap-2 rounded-3xl border-b-8 p-5 transition ${
        ready
          ? 'border-amber-400 bg-white shadow-md hover:-translate-y-1 hover:shadow-lg'
          : 'border-slate-200 bg-white/60 text-slate-400'
      }`}
    >
      <span
        className={`absolute -left-2 -top-3 flex h-9 w-9 items-center justify-center rounded-full text-lg font-black shadow ${
          ready ? 'bg-sky-500 text-white' : 'bg-slate-200 text-slate-500'
        }`}
      >
        {u.no}
      </span>
      <div className="flex items-start justify-between">
        <span className={`text-5xl ${ready ? '' : 'grayscale opacity-50'}`}>{u.emoji}</span>
        {ready ? (
          <span className="text-2xl text-amber-400" aria-label={`${p.stars} 顆星`}>
            {'★'.repeat(p.stars)}
            <span className="text-slate-200">{'★'.repeat(3 - p.stars)}</span>
          </span>
        ) : (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm">即將推出</span>
        )}
      </div>
      <h3 className={`text-xl font-bold ${ready ? 'text-slate-800' : ''}`}>{u.title}</h3>
      <p className="text-base">{u.summary}</p>
      <p className="mt-auto text-xs tracking-wider">課綱 {u.codes.join('、')}</p>
    </div>
  );
  return ready ? (
    <Link to={`/unit/${u.id}/explore`} className="block focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 rounded-3xl">
      {body}
    </Link>
  ) : (
    <div aria-disabled>{body}</div>
  );
}

export default function UnitMap() {
  return (
    <div className="space-y-8">
      <MascotSays mood="wave" size={96}>
        嗨！我是 <b className="text-amber-600">阿數</b>。選一座島開始探險吧！
        <br />
        <span className="text-base text-slate-500">先「探索」動手玩，再「練習」，最後「挑戰」拿星星 ★</span>
      </MascotSays>
      {(['六上', '六下'] as const).map((sem) => (
        <section key={sem}>
          <h2 className="mb-4 inline-block rounded-full bg-white px-5 py-1.5 text-xl font-black text-sky-700 shadow-sm">
            {sem === '六上' ? '🌅 六年級上學期' : '🌄 六年級下學期'}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {UNITS.filter((u) => u.semester === sem).map((u) => (
              <UnitCard key={u.id} u={u} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
