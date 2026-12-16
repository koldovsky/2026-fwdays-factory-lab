import { isDeepStrictEqual } from 'node:util'
import { parse } from '../parse.mjs'

// Модель старого дефекту замість історичного checkout. Обидва результати зберігає журнал перевірки.
const legacy = line => line.split(',')
export const good = {line: '"a,b"', expected: ['a,b']}
export const bad = {line: 'a,b', expected: ['a', 'b']}

export function check(job, {line, expected}) {
  const before = legacy(line)
  const after = parse(line)
  const caught = !isDeepStrictEqual(before, expected)
  const fixed = isDeepStrictEqual(after, expected)
  const quotedComma = /(?:^|,)"(?:[^"]|"")*,/.test(line)
  const reason = `Стара: ${JSON.stringify(before)} (${caught ? 'збій' : 'успіх'}), виправлена: ${JSON.stringify(after)} (${fixed ? 'успіх' : 'збій'}).`
  return {ok: quotedComma && caught && fixed, reason: reason +
    (!quotedComma || !caught ? ' Тест не відтворює дефект із комою в лапках.' : '')}
}
