import { useId, type Ref } from 'react';
import { feedbackFormUrls, type FeedbackContext } from './feedbackForm';

const defaultForm = 'https://docs.google.com/forms/d/e/1FAIpQLSfY3whuv1DfqhXUVmNXGs2cyLo6aGAdqTisY2vsu5voP44-1A/viewform?usp=pp_url&entry.449538154=EDUMATH_VERSION&entry.834340768=EDUMATH_PAGE&entry.1237471156=EDUMATH_QUESTION';

export default function FeedbackDialog({ dialogRef, context, onClose }: {
  dialogRef: Ref<HTMLDialogElement>;
  context: FeedbackContext | null;
  onClose: () => void;
}) {
  const title = useId();
  const privacy = useId();
  const form = context && (
    feedbackFormUrls(import.meta.env.VITE_FEEDBACK_FORM_URL, context, __APP_VERSION__) ??
    feedbackFormUrls(defaultForm, context, __APP_VERSION__)
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title}
      aria-describedby={privacy}
      onClose={onClose}
      className="fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-xl backdrop:bg-slate-950/60 sm:p-6"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id={title} className="text-2xl font-bold">我要回饋</h2>
          <form method="dialog">
            <button type="submit" className="rounded-lg bg-slate-100 px-3 py-2 font-semibold hover:bg-slate-200">關閉</button>
          </form>
        </div>
        <p id={privacy} className="text-base text-slate-700">
          請說說你遇到什麼問題，或希望我們怎麼改。請不要填姓名、班級、電子郵件或電話。版號、頁面和題目編號會自動填入。
        </p>
        {form && (
          <>
            <iframe
              title="EduMath 匿名回饋表單"
              src={form.embedSrc}
              referrerPolicy="no-referrer"
              className="h-[min(68dvh,44rem)] w-full rounded-xl border border-slate-200"
            />
            <a href={form.href} target="_blank" rel="noreferrer" className="inline-block text-sm font-semibold text-sky-800 underline">
              表單載入有問題？在新分頁開啟
            </a>
          </>
        )}
      </div>
    </dialog>
  );
}
