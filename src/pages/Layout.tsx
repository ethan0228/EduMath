import { NavLink, Outlet, Link } from 'react-router-dom';
import Mascot from '../components/Mascot';
import { useProgress } from '../store/progress';

export default function Layout() {
  const { progress } = useProgress();
  const totalStars = Object.values(progress.units).reduce((s, u) => s + u.stars, 0);
  const navCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-lg font-semibold ${isActive ? 'bg-white text-sky-800 shadow' : 'text-white hover:bg-white/10'}`;

  return (
    <div className="min-h-dvh bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-50">
      <header className="bg-sky-800 shadow-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2">
          <Link to="/" className="flex items-center gap-2 text-white">
            <Mascot size={52} mood="wave" />
            <span className="flex flex-col leading-tight">
              <span className="text-2xl font-black tracking-wide">P.E.的數學探險島</span>
              <span className="text-xs font-medium text-sky-100" title={`打包日期 ${__BUILD_DATE__}`}>
                v{__APP_VERSION__}（測試中）・{__BUILD_DATE__}
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-1">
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
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="space-y-1 pb-6 text-center text-sm text-slate-600">
        <p>國小六年級數學・依 108 課綱設計・學習紀錄只存在這台裝置</p>
        <p>
          意見回饋：
          <a
            href={`mailto:ethan0228@gmail.com?subject=${encodeURIComponent(`P.E.的數學探險島 意見回饋（v${__APP_VERSION__}）`)}`}
            className="text-sky-800 underline hover:text-sky-950"
          >
            ethan0228@gmail.com
          </a>
        </p>
      </footer>
    </div>
  );
}
