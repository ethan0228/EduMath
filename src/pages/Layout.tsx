import { useRef, useState } from 'react';
import { NavLink, Outlet, Link, useLocation, useMatch } from 'react-router-dom';
import Mascot from '../components/Mascot';
import { SoundEffectsControl } from '../components/SoundEffects';
import { parseProblemKey } from '../engine/types';
import { useProgress } from '../store/progress';
import { getUnit } from '../units/registry';
import FeedbackDialog from './FeedbackDialog';
import type { FeedbackContext } from './feedbackForm';

export default function Layout() {
  const { progress } = useProgress();
  const { pathname } = useLocation();
  const unit = useMatch('/unit/:unitId/:tab');
  const retry = useMatch('/retry/:key');
  const unitId = unit?.params.unitId ?? parseProblemKey(retry?.params.key ?? '')?.unitId;
  const soundPage = unit?.params.tab !== 'lesson' && !!getUnit(unitId)?.module;
  const mainRef = useRef<HTMLElement>(null);
  const feedbackDialog = useRef<HTMLDialogElement>(null);
  const [feedbackContext, setFeedbackContext] = useState<FeedbackContext | null>(null);
  const totalStars = Object.values(progress.units).reduce((s, u) => s + u.stars, 0);
  const navCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-lg font-semibold ${isActive ? 'bg-white text-sky-800 shadow' : 'text-white hover:bg-white/10'}`;

  function openFeedback() {
    const main = mainRef.current;
    setFeedbackContext({
      page: main?.querySelector('h1')?.textContent?.trim() || (pathname === '/me' ? '我的學習' : '闖關地圖'),
      url: `${window.location.origin}${window.location.pathname}#${pathname}`,
      question: main?.querySelector<HTMLElement>('[data-problem-key]')?.dataset.problemKey,
    });
    feedbackDialog.current?.showModal();
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-50">
      <header className="bg-sky-800 shadow-md">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-3 py-2 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-x-3 md:px-4">
          <Link to="/" className="col-start-1 row-start-1 flex items-center gap-2 text-white">
            <Mascot size={52} mood="wave" />
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-black tracking-wide sm:text-2xl">P.E.的數學探險島</span>
              <span className="text-xs font-medium text-sky-100" title={`打包日期 ${__BUILD_DATE__}`}>
                v{__APP_VERSION__}（測試中）・{__BUILD_DATE__}
              </span>
            </span>
          </Link>
          <nav className="col-span-2 row-start-2 flex flex-wrap items-center gap-1 md:col-span-1 md:col-start-2 md:row-start-1">
            <NavLink to="/" end className={navCls}>
              🗺️ 地圖
            </NavLink>
            <NavLink to="/me" className={navCls}>
              📒 我的學習
              {progress.mistakes.length > 0 && (
                <span className="ml-1 rounded-full bg-rose-800 px-2 text-sm text-white">{progress.mistakes.length}</span>
              )}
            </NavLink>
            <span className="ml-2 rounded-full bg-amber-400 px-3 py-1 text-lg font-bold text-amber-950" title="已獲得的星星">
              ★ {totalStars}
            </span>
          </nav>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={openFeedback}
            className="col-start-2 row-start-1 justify-self-end whitespace-nowrap rounded-xl bg-amber-300 px-3 py-2.5 text-base font-bold text-amber-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:col-start-3"
          >
            我要回饋
          </button>
        </div>
      </header>
      <main ref={mainRef} className="mx-auto max-w-5xl px-4 py-6">
        {soundPage && <SoundEffectsControl />}
        <Outlet />
      </main>
      <footer className="mx-auto max-w-5xl space-y-2 px-4 pb-6 text-center text-sm text-slate-600">
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 font-semibold text-amber-950">
          本網站仍持續測試、修正中，內容可能有錯誤，使用與教學請務必謹慎
        </p>
        <p>國小六年級數學・依 108 課綱設計・學習紀錄只存在這台裝置</p>
      </footer>
      <FeedbackDialog key={pathname} dialogRef={feedbackDialog} context={feedbackContext} onClose={() => setFeedbackContext(null)} />
    </div>
  );
}
