import { useId, useRef, useState, type Ref } from 'react';

export const FEEDBACK_EMAIL = 'ethan0228@gmail.com';

export interface FeedbackContext {
  page: string;
  url: string;
  question?: string;
}

const categories = ['題目、答案或解法', '文字太難懂', '網頁操作或顯示問題', '其他建議'];
const field = 'w-full rounded-xl border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-sky-700';

export default function FeedbackDialog({ dialogRef, context }: {
  dialogRef: Ref<HTMLDialogElement>;
  context: FeedbackContext | null;
}) {
  const title = useId();
  const privacy = useId();
  const previewDetailsRef = useRef<HTMLDetailsElement>(null);
  const previewRef = useRef<HTMLTextAreaElement>(null);
  const [category, setCategory] = useState(categories[0]);
  const [message, setMessage] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const subject = `EduMath v${__APP_VERSION__} 回饋｜${category}`;
  const details = [
    `類型：${category}`,
    `版號：v${__APP_VERSION__}`,
    `頁面：${context?.page ?? ''}`,
    `網址：${context?.url ?? ''}`,
    ...(context?.question ? [`題目編號：${context.question}`] : []),
    '',
    message.trim(),
  ].join('\r\n');
  const recipient = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}`;
  const mailWithDetails = `${recipient}&body=${encodeURIComponent(details)}`;
  const fitsEmailLink = mailWithDetails.length <= 1800;

  async function copyFeedback() {
    try {
      await navigator.clipboard.writeText(`主旨：${subject}\r\n\r\n${details}`);
      setCopyStatus('已複製回饋，可以貼到電子郵件。');
    } catch {
      if (previewDetailsRef.current) previewDetailsRef.current.open = true;
      previewRef.current?.focus();
      previewRef.current?.select();
      setCopyStatus('請複製已選取的文字，再貼到電子郵件。');
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title}
      aria-describedby={privacy}
      onClose={() => setCopyStatus('')}
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-xl backdrop:bg-slate-950/60 sm:p-6"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id={title} className="text-2xl font-bold">我要回饋</h2>
          <form method="dialog">
            <button type="submit" className="rounded-lg bg-slate-100 px-3 py-2 font-semibold hover:bg-slate-200">關閉</button>
          </form>
        </div>
        <p id={privacy} className="text-base text-slate-700">請說說你在哪裡遇到問題，或希望我們怎麼改。請不要填姓名、班級、電話等個人資料。寄信需要電子郵件帳號，可以請家長或老師幫忙。</p>
        <label className="block space-y-1">
          <span className="font-semibold">想回饋什麼？</span>
          <select value={category} onChange={(event) => { setCategory(event.target.value); setCopyStatus(''); }} className={field}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="font-semibold">回饋內容</span>
          <textarea
            value={message}
            onChange={(event) => { setMessage(event.target.value); setCopyStatus(''); }}
            placeholder="例如：我看不懂這裡的提示，能不能加一個例子？"
            maxLength={600}
            rows={3}
            className={field}
          />
        </label>
        <details ref={previewDetailsRef} className="rounded-xl bg-slate-50 p-3">
          <summary className="cursor-pointer font-semibold">預覽會帶入信裡的內容</summary>
          <textarea ref={previewRef} aria-label="電子郵件預覽" value={`主旨：${subject}\r\n\r\n${details}`} readOnly rows={5} className={`${field} mt-2`} />
        </details>
        <div className="flex flex-wrap gap-2">
          {message.trim() && (
            <>
              <a href={fitsEmailLink ? mailWithDetails : recipient} className="rounded-xl bg-sky-700 px-4 py-2 font-bold text-white hover:bg-sky-800">
                開啟電子郵件
              </a>
              <button type="button" onClick={copyFeedback} className="rounded-xl border border-sky-700 px-4 py-2 font-bold text-sky-800 hover:bg-sky-50">複製回饋</button>
            </>
          )}
        </div>
        {message.trim() && !fitsEmailLink && <p className="text-sm text-slate-700">這封回饋較長。請先複製，再貼到開啟的信件裡。</p>}
        <p className="text-sm text-slate-700">請在郵件程式裡確認內容，再寄給 {FEEDBACK_EMAIL}。</p>
        <p role="status" className="text-sm text-sky-800">{copyStatus}</p>
      </div>
    </dialog>
  );
}
