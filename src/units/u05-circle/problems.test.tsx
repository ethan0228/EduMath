import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { generate } from './problems';

it('asks for and checks a sector area rounded to two decimal places', () => {
  // 半徑 7 公分、圓心角 120°：49 × 3.14 ÷ 3 = 51.2866…
  const problem = generate(2, 11);
  expect(renderToStaticMarkup(problem.prompt)).toContain('答案四捨五入到小數第二位');
  expect(renderToStaticMarkup(problem.solution)).toContain('<b>51.29</b>');
  expect(problem.check('51.29').result).toBe('correct');
  expect(problem.check('51.28').result).toBe('wrong');
  expect(problem.check('51.2867').result).toBe('wrong');
});
