import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

const CUES = {
  pour: { wave: 'sine', from: 630, to: 390, duration: 0.15 },
  step: { wave: 'triangle', from: 520, to: 625, duration: 0.12 },
  complete: { wave: 'sine', from: 540, to: 810, duration: 0.24 },
  detail: { wave: 'sine', from: 630, to: 540, duration: 0.12 },
} satisfies Record<string, { wave: OscillatorType; from: number; to: number; duration: number }>;

export type SoundCue = keyof typeof CUES;

const Sounds = createContext<{
  enabled: boolean;
  toggle: () => void;
  play: (cue: SoundCue) => (() => void) | undefined;
  stop: () => void;
} | null>(null);

export function SoundEffectsProvider({ children }: { children: ReactNode }) {
  const { key: pageKey, pathname } = useLocation();
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const context = useRef<AudioContext | null>(null);
  const sound = useRef<(() => void) | null>(null);
  const playback = useRef<HTMLSpanElement>(null);

  const stop = useCallback(() => sound.current?.(), []);
  useLayoutEffect(() => stop, [pageKey, pathname, stop]);
  useEffect(() => {
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('pagehide', stop);
      stop();
      const audio = context.current;
      context.current = null;
      if (audio) void audio.close().catch(() => {});
    };
  }, [stop]);

  const toggle = () => {
    if (enabledRef.current) {
      enabledRef.current = false;
      stop();
      setEnabled(false);
      return;
    }
    try {
      const audio = context.current ??= new AudioContext();
      void audio.resume().catch(() => {
        enabledRef.current = false;
        setEnabled(false);
      });
      enabledRef.current = true;
      setEnabled(true);
    } catch {
      setEnabled(false);
    }
  };

  const play = useCallback((cue: SoundCue) => {
    const audio = context.current;
    if (!enabledRef.current || audio?.state !== 'running') return;
    stop();
    const { wave, from, to, duration } = CUES[cue];
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + duration * 0.7);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    const cancel = () => {
      if (sound.current !== cancel) return;
      sound.current = null;
      oscillator.disconnect();
      gain.disconnect();
      oscillator.stop();
      if (playback.current) playback.current.dataset.state = 'stopped';
    };
    oscillator.onended = () => {
      if (sound.current !== cancel) return;
      sound.current = null;
      oscillator.disconnect();
      gain.disconnect();
      if (playback.current) playback.current.dataset.state = 'ended';
    };
    sound.current = cancel;
    oscillator.start(now);
    oscillator.stop(now + duration);
    // Keep the last cue observable after it ends so browser tests can check short sounds.
    if (playback.current) {
      playback.current.dataset.cue = cue;
      playback.current.dataset.state = 'playing';
      playback.current.dataset.count = String(Number(playback.current.dataset.count) + 1);
    }
    return cancel;
  }, [stop]);

  return (
    <Sounds.Provider value={{ enabled, toggle, play, stop }}>
      {children}
      <span hidden ref={playback} data-sound-playback="" data-count="0" data-state="idle" />
    </Sounds.Provider>
  );
}

export function useSoundEffects() {
  return useContext(Sounds);
}

export function SoundEffectsControl() {
  const effects = useSoundEffects();
  if (!effects || typeof AudioContext === 'undefined') return null;
  return (
    <button type="button" aria-label="音效" aria-pressed={effects.enabled} onClick={effects.toggle} className="mb-4 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-sky-800 ring-1 ring-sky-200">
      {effects.enabled ? '🔊 音效開啟' : '🔇 音效關閉'}
    </button>
  );
}
