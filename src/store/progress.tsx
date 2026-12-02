import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Level } from '../engine/types';

// MVP：進度只存在這台裝置的瀏覽器（不收集任何個資）

export interface UnitProgress {
  stars: 0 | 1 | 2 | 3;
  attempted: number;
  correct: number;
  level: Level;
  misconceptions: Record<string, number>;
}

export interface MistakeEntry {
  key: string; // problemKey
  at: number;
}

export interface Progress {
  version: 1;
  units: Record<string, UnitProgress>;
  mistakes: MistakeEntry[];
}

const STORAGE_KEY = 'edumath-progress-v1';
const MAX_MISTAKES = 50;

const empty: Progress = { version: 1, units: {}, mistakes: [] };

export function emptyUnit(): UnitProgress {
  return { stars: 0, attempted: 0, correct: 0, level: 1, misconceptions: {} };
}

function load(): Progress | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const p = JSON.parse(raw) as Progress;
    return p.version === 1 ? p : empty;
  } catch {
    return null;
  }
}

function save(p: Progress): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    return true;
  } catch {
    // 私密模式或儲存空間被封鎖時，進度只保留在這次瀏覽
    return false;
  }
}

export interface AnswerRecord {
  unitId: string;
  problemKey: string;
  correct: boolean;
  misconceptions: string[];
  recordMistake: boolean;
  /** 挑戰最後一題的作答和星星一起儲存 */
  stars?: UnitProgress['stars'];
}

interface ProgressApi {
  progress: Progress;
  unit: (unitId: string) => UnitProgress;
  recordAnswer: (r: AnswerRecord) => void;
  setLevel: (unitId: string, level: Level) => void;
  removeMistake: (key: string) => void;
  reset: () => void;
}

const Ctx = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(() => load() ?? empty);
  const current = useRef(progress);
  const memoryOnly = useRef(false);

  const publish = useCallback((next: Progress) => {
    current.current = next;
    setProgress(next);
  }, []);

  useEffect(() => {
    const sync = (event?: StorageEvent) => {
      if (memoryOnly.current || (event && event.key !== STORAGE_KEY && event.key !== null)) return;
      const latest = load();
      if (latest) publish(latest);
    };
    window.addEventListener('storage', sync);
    sync();
    return () => window.removeEventListener('storage', sync);
  }, [publish]);

  const change = useCallback((transform: (p: Progress) => Progress) => {
    const apply = () => {
      const latest = memoryOnly.current ? current.current : (load() ?? current.current);
      const next = transform(latest);
      if (!memoryOnly.current) memoryOnly.current = !save(next);
      publish(next);
    };

    // 在同一把鎖內讀取及寫入，避免兩個分頁同時以相同進度為基礎更新。
    const locks = navigator.locks;
    if (!locks || memoryOnly.current) {
      apply();
      return;
    }
    let started = false;
    void locks.request(STORAGE_KEY, () => {
      started = true;
      apply();
    }).catch(() => {
      if (!started) apply();
    });
  }, [publish]);

  const update = useCallback((unitId: string, fn: (u: UnitProgress) => UnitProgress) => {
    change((p) => ({ ...p, units: { ...p.units, [unitId]: fn(p.units[unitId] ?? emptyUnit()) } }));
  }, [change]);

  const api = useMemo<ProgressApi>(
    () => ({
      progress,
      unit: (id) => progress.units[id] ?? emptyUnit(),
      recordAnswer: (r) => {
        change((p) => {
          const u = p.units[r.unitId] ?? emptyUnit();
          const mis = { ...u.misconceptions };
          for (const m of r.misconceptions) mis[m] = (mis[m] ?? 0) + 1;
          let mistakes = p.mistakes;
          if (r.correct) {
            mistakes = mistakes.filter((m) => m.key !== r.problemKey);
          } else if (r.recordMistake && !mistakes.some((m) => m.key === r.problemKey)) {
            mistakes = [{ key: r.problemKey, at: Date.now() }, ...mistakes].slice(0, MAX_MISTAKES);
          }
          return {
            ...p,
            mistakes,
            units: {
              ...p.units,
              [r.unitId]: {
                ...u,
                stars: r.stars !== undefined && r.stars > u.stars ? r.stars : u.stars,
                attempted: u.attempted + 1,
                correct: u.correct + (r.correct ? 1 : 0),
                misconceptions: mis,
              },
            },
          };
        });
      },
      setLevel: (id, level) => update(id, (u) => ({ ...u, level })),
      removeMistake: (key) => change((p) => ({ ...p, mistakes: p.mistakes.filter((m) => m.key !== key) })),
      reset: () => change(() => empty),
    }),
    [change, progress, update],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useProgress 必須在 ProgressProvider 裡使用');
  return ctx;
}
