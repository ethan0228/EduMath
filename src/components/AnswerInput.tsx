import { useState, type FormEvent } from 'react';
import type { InputSpec } from '../engine/types';

interface Props {
  spec: InputSpec;
  disabled?: boolean;
  onSubmit: (raw: string) => void;
}

const boxCls =
  'rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-center text-2xl font-semibold text-slate-800 ' +
  'focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-200 disabled:bg-slate-100';

function SubmitButton({ disabled }: { disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="rounded-xl bg-sky-700 px-6 py-3 text-xl font-bold text-white shadow hover:bg-sky-800 disabled:opacity-40"
    >
      送出答案
    </button>
  );
}

export default function AnswerInput({ spec, disabled, onSubmit }: Props) {
  const [text, setText] = useState('');
  const [w, setW] = useState('');
  const [n, setN] = useState('');
  const [d, setD] = useState('');

  if (spec.kind === 'choice') {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {spec.options.map((opt, i) => (
          <button
            key={i}
            type="button"
            disabled={disabled}
            onClick={() => onSubmit(String(i))}
            className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-left text-xl hover:border-sky-500 hover:bg-sky-50 disabled:opacity-50"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600">
              {'ABCD'[i]}
            </span>
            <span>{opt}</span>
          </button>
        ))}
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (spec.kind === 'fraction') onSubmit(`${w}|${n}|${d}`);
    else onSubmit(text);
  };

  if (spec.kind === 'fraction') {
    return (
      <form onSubmit={submit} className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2" aria-label="分數答案">
          <input
            aria-label="整數部分（可留白）"
            inputMode="numeric"
            value={w}
            onChange={(e) => setW(e.target.value)}
            disabled={disabled}
            placeholder="整數"
            className={`${boxCls} w-20 placeholder:text-sm placeholder:font-normal`}
          />
          <div className="flex flex-col items-center gap-1">
            <input
              aria-label="分子"
              inputMode="numeric"
              value={n}
              onChange={(e) => setN(e.target.value)}
              disabled={disabled}
              placeholder="分子"
              className={`${boxCls} w-20 py-1 placeholder:text-sm placeholder:font-normal`}
            />
            <div className="h-0.5 w-20 bg-slate-700" />
            <input
              aria-label="分母"
              inputMode="numeric"
              value={d}
              onChange={(e) => setD(e.target.value)}
              disabled={disabled}
              placeholder="分母"
              className={`${boxCls} w-20 py-1 placeholder:text-sm placeholder:font-normal`}
            />
          </div>
          {spec.unit && <span className="text-xl text-slate-600">{spec.unit}</span>}
        </div>
        <SubmitButton disabled={disabled} />
        <p className="w-full text-sm text-slate-600">答案是整數時，只要填「整數」格。分數可以寫成帶分數或假分數。</p>
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2">
        <input
          aria-label="答案"
          inputMode={spec.kind === 'number' ? 'decimal' : 'text'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
          placeholder={spec.kind === 'factors' ? '例如 2×3×5' : ''}
          className={`${boxCls} ${spec.kind === 'factors' ? 'w-64' : 'w-40'} placeholder:text-base placeholder:font-normal`}
        />
        {spec.kind === 'number' && spec.unit && <span className="text-xl text-slate-600">{spec.unit}</span>}
      </div>
      {spec.kind === 'factors' && (
        <div className="flex max-w-full flex-wrap gap-2">
          {['×', '2', '3', '5', '7'].map((k) => (
            <button
              key={k}
              type="button"
              disabled={disabled}
              onClick={() => setText((t) => t + k)}
              className="h-11 w-11 rounded-lg border-2 border-slate-300 bg-white text-xl font-bold hover:bg-slate-100"
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            disabled={disabled}
            onClick={() => setText((t) => t.slice(0, -1))}
            className="h-11 rounded-lg border-2 border-slate-300 bg-white px-3 text-base hover:bg-slate-100"
            aria-label="刪除一個字"
          >
            ⌫
          </button>
        </div>
      )}
      <SubmitButton disabled={disabled} />
    </form>
  );
}
