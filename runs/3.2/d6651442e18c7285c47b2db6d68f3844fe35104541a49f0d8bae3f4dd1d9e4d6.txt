import {parse} from '../parse.mjs'
import {isDeepStrictEqual} from 'node:util'

export const good = {json: JSON.stringify({line: '007,"Kyiv, UA",', expected: ['007','Kyiv, UA','']})}
export const bad = {json: good.json.slice(0,-1)}

export function check(job, {json}) {
  let calls = 0
  // Локальний замінник платного рев’ю лише рахує виклики, без мережі.
  function review() { calls++ }
  const result = (ok, reason) => ({ok, reason: `${reason}, платних викликів (імітація): ${calls}`})
  let test
  try { test = JSON.parse(json) }
  catch { return result(false, 'Помилка синтаксису JSON') }
  if (typeof test?.line !== 'string' || !Array.isArray(test.expected) ||
      !test.expected.every(v => typeof v === 'string')) return result(false, 'Хибна структура тесту')
  if (!isDeepStrictEqual(parse(test.line), test.expected)) return result(false, 'Локальний тест не пройдено')
  review()
  return result(true, 'Формат і локальний тест пройдено')
}
