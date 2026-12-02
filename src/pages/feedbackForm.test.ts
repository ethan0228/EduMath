import { describe, expect, it } from 'vitest';
import { feedbackFormUrls } from './feedbackForm';

const template = 'https://docs.google.com/forms/d/e/test-form/viewform?usp=pp_url&entry.12=EDUMATH_VERSION&entry.34=EDUMATH_PAGE&entry.56=EDUMATH_QUESTION';
const page = { page: '分數的除法', url: 'https://ethan0228.github.io/EduMath/#/unit/fraction-div/practice' };

describe('feedbackFormUrls', () => {
  it('fills the version, page and question in both responder URLs', () => {
    const urls = feedbackFormUrls(template, { ...page, question: 'fraction-div:2:11' }, '0.2.0');
    expect(urls).not.toBeNull();
    const normal = new URL(urls!.href);
    const embed = new URL(urls!.embedSrc);
    expect(normal.searchParams.get('entry.12')).toBe('v0.2.0');
    expect(normal.searchParams.get('entry.34')).toBe(`${page.page}｜${page.url}`);
    expect(normal.searchParams.get('entry.56')).toBe('fraction-div:2:11');
    expect(normal.searchParams.has('embedded')).toBe(false);
    expect(embed.searchParams.get('embedded')).toBe('true');
    expect(embed.searchParams.get('entry.56')).toBe('fraction-div:2:11');
  });

  it('leaves the question blank on pages without a question', () => {
    const urls = feedbackFormUrls(template, page, '0.2.0');
    expect(new URL(urls!.href).searchParams.has('entry.56')).toBe(false);
  });

  it('rejects non-Google URLs and incomplete or ambiguous field mappings', () => {
    expect(feedbackFormUrls(template.replace('docs.google.com', 'example.org'), page, '0.2.0')).toBeNull();
    expect(feedbackFormUrls(template.replace('EDUMATH_QUESTION', 'other'), page, '0.2.0')).toBeNull();
    expect(feedbackFormUrls(`${template}&entry.78=EDUMATH_QUESTION`, page, '0.2.0')).toBeNull();
  });
});
