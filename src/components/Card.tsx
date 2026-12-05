import type { ReactNode } from 'react';
import { useSoundEffects, type SoundCue } from './SoundEffects';

export function Card({ title, icon, children }: { title: ReactNode; icon?: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
      <h2 className="flex items-center gap-2 text-2xl font-black text-slate-800">
        {icon && <span>{icon}</span>}
        {title}
      </h2>
      {children}
    </section>
  );
}

export function KeyPoint({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border-l-8 border-amber-400 bg-amber-50 p-4 text-xl leading-relaxed">{children}</div>;
}

export function Example({ title = '例題', children }: { title?: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-sky-50 p-4 text-lg leading-loose">
      <p className="font-bold text-sky-800">✏️ {title}</p>
      {children}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  active,
  disabled,
  variant = 'default',
  label,
  sound,
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'primary';
  label?: string;
  sound?: SoundCue;
}) {
  const effects = useSoundEffects();
  const cls =
    variant === 'primary'
      ? 'bg-sky-700 text-white hover:bg-sky-800'
      : active
        ? 'bg-sky-700 text-white'
        : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50';
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={variant === 'default' ? !!active : undefined}
      onClick={() => {
        onClick();
        if (sound) effects?.play(sound);
      }}
      disabled={disabled}
      className={`rounded-xl px-4 py-2 text-lg font-semibold disabled:opacity-40 ${cls}`}
    >
      {children}
    </button>
  );
}
