export interface FeedbackContext {
  page: string;
  url: string;
  question?: string;
}

const markers = {
  version: 'EDUMATH_VERSION',
  page: 'EDUMATH_PAGE',
  question: 'EDUMATH_QUESTION',
} as const;

export function feedbackFormUrls(template: string | undefined, context: FeedbackContext, version: string) {
  if (!template) return null;
  let url: URL;
  try {
    url = new URL(template);
  } catch {
    return null;
  }
  if (
    url.origin !== 'https://docs.google.com' ||
    url.username ||
    url.password ||
    !/^\/forms\/d\/e\/[\w-]+\/viewform\/?$/.test(url.pathname)
  ) return null;

  const fields = [...url.searchParams.entries()].filter(([name]) => /^entry\.\d+$/.test(name));
  const answers = {
    version: `v${version}`,
    page: `${context.page}｜${context.url}`,
    question: context.question ?? '',
  };
  const prefilled = new URL(url.origin + url.pathname.replace(/\/$/, ''));
  prefilled.searchParams.set('usp', 'pp_url');
  const names = new Set<string>();
  for (const key of Object.keys(markers) as (keyof typeof markers)[]) {
    const matches = fields.filter(([, value]) => value === markers[key]);
    if (matches.length !== 1 || names.has(matches[0][0])) return null;
    const name = matches[0][0];
    names.add(name);
    if (answers[key]) prefilled.searchParams.set(name, answers[key]);
  }
  const href = prefilled.href;
  prefilled.searchParams.set('embedded', 'true');
  return { href, embedSrc: prefilled.href };
}
