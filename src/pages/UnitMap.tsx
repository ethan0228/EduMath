import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Mascot, { MascotSays } from '../components/Mascot';
import { useProgress } from '../store/progress';
import { islandOf, nextsOf, nextStage, prereqsOf, stageStatus, type StageStatus } from '../units/journey';
import { getUnit, UNITS } from '../units/registry';
import IslandMap, { TREASURE } from './IslandMap';

function StageChip({ id, status, onClick }: { id: string; status: StageStatus; onClick: () => void }) {
  const u = getUnit(id)!;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-base font-semibold ring-1 ${
        status === 'cleared' ? 'bg-amber-100 text-amber-900 ring-amber-300' : 'bg-white text-slate-700 ring-slate-300 hover:bg-sky-50'
      }`}
    >
      {status === 'cleared' ? '✅' : u.emoji} 第 {u.no} 關 {u.title}
    </button>
  );
}

function StagePanel({
  id,
  statusOf,
  starsOf,
  onSelect,
  clearedCount,
}: {
  id: string;
  statusOf: (id: string) => StageStatus;
  starsOf: (id: string) => number;
  onSelect: (id: string) => void;
  clearedCount: number;
}) {
  if (id === TREASURE) {
    const open = clearedCount === UNITS.length;
    return (
      <div className="space-y-3">
        <p className="text-sm font-bold tracking-wider text-pink-600">資料與解題島・終點</p>
        <h2 className="text-2xl font-black">🎁 畢業寶藏</h2>
        {open ? (
          <MascotSays mood="cheer" size={72}>
            你通過了全部 {UNITS.length} 關！六年級數學探險完成，準備好升上國中了！
          </MascotSays>
        ) : (
          <p className="text-lg text-slate-600">
            通過全部 {UNITS.length} 關就能打開寶箱。
            <br />
            目前已過關 <b className="text-amber-600">{clearedCount}</b> / {UNITS.length} 關。
          </p>
        )}
      </div>
    );
  }

  const u = getUnit(id)!;
  const status = statusOf(id);
  const stars = starsOf(id);
  const island = islandOf(id)!;
  const missing = prereqsOf(id).filter((p) => statusOf(p) !== 'cleared');
  const nexts = nextsOf(id);

  return (
    // 平板：左右兩欄，盡量少擋住地圖；電腦：右側一欄
    <div className="grid gap-x-6 gap-y-3 md:grid-cols-2 lg:grid-cols-1">
      <div className="space-y-2 lg:space-y-3">
        <p className="text-sm font-bold tracking-wider text-sky-700">
          {island.name}・本站安排 {u.semester}・對應課綱學習內容 {u.codes.join('、')}
        </p>
        <div className="flex items-start gap-3">
          <span className="text-5xl">{u.emoji}</span>
          <div>
            <p className="text-base font-bold text-slate-500">第 {u.no} 關</p>
            <h2 className="text-2xl font-black leading-tight">{u.title}</h2>
          </div>
        </div>
        <p className="text-lg text-slate-600">{u.summary}</p>

        {status === 'cleared' && (
          <p className="text-lg">
            <span className="text-2xl text-amber-400">{'★'.repeat(stars)}</span>
            <span className="text-2xl text-slate-200">{'★'.repeat(3 - stars)}</span>
            <span className="ml-2 text-slate-600">{stars < 3 ? '再挑戰一次拿滿 3 星！' : '滿分過關！'}</span>
          </p>
        )}
      </div>
      <div className="space-y-3">
        {status === 'locked' ? (
          <div className="space-y-2 rounded-2xl bg-slate-100 p-3">
            <p className="text-lg font-semibold text-slate-700">🔒 先通過這些關卡，這關就會解鎖：</p>
            <div className="flex flex-wrap gap-2">
              {missing.map((p) => (
                <StageChip key={p} id={p} status={statusOf(p)} onClick={() => onSelect(p)} />
              ))}
            </div>
            <Link to={`/unit/${id}/explore`} className="inline-block text-base text-slate-500 underline hover:text-sky-700">
              還是想先看看這關 →
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/unit/${id}/${status === 'cleared' ? 'challenge' : 'explore'}`}
              className="rounded-2xl bg-sky-600 px-6 py-3 text-xl font-black text-white shadow-md hover:bg-sky-700"
            >
              {status === 'cleared' ? '🏆 再挑戰' : '🚀 出發！'}
            </Link>
            {status === 'cleared' ? (
              <Link
                to={`/unit/${id}/explore`}
                className="rounded-2xl bg-white px-5 py-3 text-lg font-bold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
              >
                複習
              </Link>
            ) : (
              <Link
                to={`/unit/${id}/challenge`}
                className="rounded-2xl bg-white px-5 py-3 text-lg font-bold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
              >
                直接挑戰
              </Link>
            )}
          </div>
        )}

        {status !== 'cleared' && status !== 'locked' && <p className="text-base text-slate-500">在「挑戰」拿到 1 顆星以上就算過關。</p>}

        {nexts.length > 0 && (
          <div className="space-y-2 border-t border-slate-100 pt-3">
            <p className="text-base font-semibold text-slate-500">過關後通往：</p>
            <div className="flex flex-wrap gap-2">
              {nexts.map((n) => (
                <StageChip key={n} id={n} status={statusOf(n)} onClick={() => onSelect(n)} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Legend() {
  const item = (fill: string, stroke: string, text: string) => (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-4 w-4 rounded-full border-[3px]" style={{ background: fill, borderColor: stroke }} />
      {text}
    </span>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base text-slate-600">
      {item('#fbbf24', '#b45309', '已過關')}
      {item('#ffffff', '#0284c7', '可以挑戰')}
      {item('#e2e8f0', '#94a3b8', '尚未解鎖')}
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-6 rounded bg-amber-700/60" /> 島上步道
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-6 rounded bg-white ring-1 ring-sky-400" /> 跨島航線
      </span>
    </div>
  );
}

export default function UnitMap() {
  const { unit } = useProgress();
  const navigate = useNavigate();
  const starsOf = (id: string) => unit(id).stars;
  const statusOf = (id: string) => stageStatus(id, starsOf);
  const current = nextStage(starsOf);
  const clearedCount = UNITS.filter((u) => statusOf(u.id) === 'cleared').length;
  const allCleared = clearedCount === UNITS.length;
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked ?? current ?? TREASURE;
  const cur = current ? getUnit(current) : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <MascotSays mood={allCleared ? 'cheer' : 'wave'} size={84}>
          嗨！歡迎來到我的數學探險島，我是島主 <b className="text-amber-600">Principal Ethan</b>，你們可以叫我{' '}
          <b className="text-amber-600">P.E.</b>，一起來闖關吧！
          <br />
          <span className="text-base text-slate-500">
            {clearedCount === 0 ? (
              '每座島是一種數學概念。從第 1 關出發，挑戰拿到星星就能解鎖下一關。'
            ) : allCleared ? (
              '你已經通過全部關卡！快去打開畢業寶藏 🎁'
            ) : (
              <>
                已經通過 <b className="text-amber-600">{clearedCount}</b> 關了！下一關：
                <b className="text-sky-700">
                  第 {cur?.no} 關 {cur?.title}
                </b>
              </>
            )}
          </span>
        </MascotSays>
        <div className="min-w-48 space-y-1">
          <p className="text-base font-semibold text-slate-600">
            探險進度 {clearedCount} / {UNITS.length} 關
          </p>
          <div className="h-4 overflow-hidden rounded-full bg-white ring-1 ring-slate-200">
            <div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${(clearedCount / UNITS.length) * 100}%` }} />
          </div>
        </div>
      </div>

      <Legend />

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_300px]">
        <div className="overflow-hidden rounded-3xl shadow-lg ring-4 ring-white">
          <IslandMap
            statusOf={statusOf}
            starsOf={starsOf}
            selected={selected}
            current={current}
            allCleared={allCleared}
            onSelect={setPicked}
            onOpen={(id) => navigate(`/unit/${id}/explore`)}
          />
        </div>
        <aside
          aria-live="polite"
          className="sticky bottom-3 z-10 rounded-3xl bg-white/95 p-5 shadow-xl ring-1 ring-slate-200 backdrop-blur lg:top-4 lg:bottom-auto"
        >
          <StagePanel id={selected} statusOf={statusOf} starsOf={starsOf} onSelect={setPicked} clearedCount={clearedCount} />
          {!picked && current && (
            <p className="mt-3 hidden items-center gap-1 text-sm text-slate-400 lg:flex">
              <Mascot size={24} /> P.E. 站的地方就是建議的下一關。點地圖上的關卡可以看其他關。
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
