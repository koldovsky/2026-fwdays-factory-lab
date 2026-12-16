import {isDeepStrictEqual} from 'node:util'
import {parse} from '../parse.mjs'

const line = '007,"Лис, Оля"'
export const good = {line, expected: ['007','Лис, Оля'], actual: parse(line)}
export const bad = {...good, actual: ['007','Лис Оля']}

// Перевіряємо наданий результат і повторний локальний запуск. Оцінку моделлю не викликаємо.
export function check(job, {line, expected, actual}) {
  if (typeof line !== 'string' || !Array.isArray(expected) || !Array.isArray(actual))
    return {ok: false, reason: 'Бракує рядка або масиву, перевірено 0 полів'}
  for (const [source, fields] of [['Звіт', actual], ['Парсер', parse(line)]]) {
    if (!isDeepStrictEqual(fields, expected))
      return {ok: false, reason: `${source}: ${fields.length}/${expected.length} полів, ${JSON.stringify(fields)} замість ${JSON.stringify(expected)}`}
  }
  return {ok: true, reason: `Збіг усіх полів: ${actual.length}/${expected.length}`}
}
