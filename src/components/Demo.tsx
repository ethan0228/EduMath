// 「看 P.E. 示範」：一步一步播放的動畫演示
// 各單元只要描述每一步要說的話，畫面依 step 畫出來；位置改變用 CSS transition 做出動畫。
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { MascotSays, type Mood } from './Mascot';
import { useSoundEffects, type SoundCue } from './SoundEffects';

export interface DemoStep {
  /** P.E. 這一步要說的話 */
  say: ReactNode;
  sound?: { cue: SoundCue; delay?: number };
  /** 自動播放時停留多久（毫秒），預設 3200 */
  ms?: number;
  mood?: Mood;
}

export function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(query).matches);
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const m = matchMedia(query);
    const on = () => setReduced(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** SVG／HTML 元素的移動動畫：把 transform、opacity 等的改變變成平滑過渡 */
export function moveTo(x: number, y: number, opts: { scale?: number; rotate?: number; ms?: number; delay?: number; opacity?: number } = {}): CSSProperties {
  const { scale = 1, rotate = 0, ms = 800, delay = 0, opacity } = opts;
  return {
    transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
    transformBox: 'view-box',
    transformOrigin: '0 0',
    transition: `transform ${ms}ms ease-in-out ${delay}ms, opacity ${Math.min(ms, 600)}ms ease ${delay}ms, fill ${ms}ms ease ${delay}ms`,
    ...(opacity === undefined ? {} : { opacity }),
  };
}

/** 一般屬性（寬度、高度、顏色…）的平滑過渡 */
export function ease(ms = 800, delay = 0): CSSProperties {
  return { transition: `all ${ms}ms ease-in-out ${delay}ms` };
}

export default function Demo({
  title,
  steps,
  children,
  minHeight,
}: {
  title: ReactNode;
  steps: DemoStep[];
  /** 依目前的 step（從 0 開始）畫出畫面 */
  children: (step: number) => ReactNode;
  /** 畫面區最小高度，避免每一步高度不同讓按鈕跳來跳去 */
  minHeight?: number;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const cancelCue = useRef<() => void>(undefined);
  const playCue = useSoundEffects()?.play;
  const last = steps.length - 1;
  const cur = steps[step];

  useEffect(() => {
    if (!playing) return;
    if (step === last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep(step + 1), cur.ms ?? 3200);
    return () => clearTimeout(timer);
  }, [playing, step, last, cur]);

  useLayoutEffect(() => {
    const effect = cur.sound ?? (step === last ? { cue: 'complete' as const } : undefined);
    if (!started || !effect || !playCue) return;
    let cancel: (() => void) | undefined;
    const timer = setTimeout(() => { cancel = playCue(effect.cue); }, effect.delay ?? 0);
    const clear = () => {
      clearTimeout(timer);
      cancel?.();
    };
    cancelCue.current = clear;
    return clear;
  }, [started, cur, step, last, playCue]);

  const go = (s: number) => {
    setStarted(true);
    setPlaying(false);
    setStep(Math.max(0, Math.min(last, s)));
  };
  const play = () => {
    setStarted(true);
    if (step >= last) setStep(0);
    setPlaying(true);
  };

  const btn = 'rounded-xl px-4 py-2 text-lg font-semibold ring-1 ring-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40';

  return (
    <section className="space-y-4 rounded-3xl bg-gradient-to-b from-amber-50 to-white p-5 shadow-sm ring-2 ring-amber-200 sm:p-7">
      <h2 className="flex flex-wrap items-center gap-2 text-2xl font-black text-slate-800">
        <span className="rounded-full bg-amber-400 px-3 py-0.5 text-base text-amber-950">🎬 看 P.E. 示範</span>
        {title}
      </h2>

      <div className="relative overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200" style={{ minHeight }}>
        {children(step)}
        {!started && (
          <button
            type="button"
            onClick={play}
            className="absolute inset-0 flex items-center justify-center bg-white/55 backdrop-blur-[1px] transition hover:bg-white/40"
            aria-label="開始播放示範"
          >
            <span className="rounded-full bg-sky-600 px-8 py-4 text-2xl font-black text-white shadow-lg">▶ 播放示範</span>
          </button>
        )}
      </div>

      <div aria-live="polite">
        <MascotSays mood={cur.mood ?? (step === last ? 'cheer' : 'think')} size={64}>
          {cur.say}
        </MascotSays>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btn} onClick={() => go(step - 1)} disabled={step === 0}>
          ◀ 上一步
        </button>
        {playing ? (
          <button type="button" className={`${btn} min-w-28`} onClick={() => { cancelCue.current?.(); setPlaying(false); }}>
            ⏸ 暫停
          </button>
        ) : (
          <button type="button" className="min-w-28 rounded-xl bg-sky-600 px-4 py-2 text-lg font-semibold text-white hover:bg-sky-700" onClick={play}>
            {step >= last && started ? '↺ 再看一次' : '▶ 播放'}
          </button>
        )}
        <button type="button" className={btn} onClick={() => go(step + 1)} disabled={step === last}>
          下一步 ▶
        </button>
        <div className="ml-auto flex items-center gap-1.5" role="group" aria-label="跳到第幾步">
          {steps.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`第 ${i + 1} 步`}
              aria-current={i === step ? 'step' : undefined}
              className={`h-3.5 rounded-full transition-all ${i === step ? 'w-8 bg-sky-600' : i < step ? 'w-3.5 bg-sky-300' : 'w-3.5 bg-slate-200'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
