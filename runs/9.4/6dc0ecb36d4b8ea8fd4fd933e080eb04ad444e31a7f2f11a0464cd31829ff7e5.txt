import { spawnSync } from 'node:child_process'
import { isDeepStrictEqual } from 'node:util'
import { parse } from '../parse.mjs'

// JSON-контракт: {line, expected: string[], verdict: PASS|FAIL}. Перевіряємо лише наведені однорядкові записи.
// Негативні приклади мають хибні очікування. У дефектному адаптері симулюємо втрату лапок.
const cases = [
  {line: '007,Київ,', expected: ['007','Київ',''], verdict: 'PASS'},
  {line: '"a,b"', expected: ['a,b'], verdict: 'PASS'},
  {line: '"a,b"', expected: ['a','b'], verdict: 'FAIL'},
  {line: '"a""b"', expected: ['ab'], verdict: 'FAIL'}
]
export const good = {cases, quoting: true}
export const bad = {cases, quoting: false}

const python = `
import csv, json, sys
data = json.load(sys.stdin)
mode = csv.QUOTE_MINIMAL if data["quoting"] else csv.QUOTE_NONE
def verdict(c):
    fields = next(csv.reader([c["line"]], quoting=mode)) if c["line"] else [""]
    return "PASS" if fields == c["expected"] else "FAIL"
print(json.dumps([verdict(c) for c in data["cases"]]))
`

export function check(job, data) {
  const rows = data.cases
  if (!['PASS','FAIL'].every(v => rows.some(c => c.verdict === v)) ||
      rows.some(c => typeof c.line !== 'string' || !Array.isArray(c.expected) ||
        !c.expected.every(f => typeof f === 'string')))
    return {ok: false, reason: `Потрібні обидва типи коректних прикладів. Записів: ${rows.length}.`}
  const result = spawnSync('python', ['-I','-X','utf8','-c',python],
    {input: JSON.stringify(data), encoding: 'utf8', timeout: 5000})
  if (result.status !== 0) return {ok: false, reason: `Python не повернув вердикти для ${rows.length} записів.`}
  const py = JSON.parse(result.stdout)
  const js = rows.map(c => isDeepStrictEqual(parse(c.line), c.expected) ? 'PASS' : 'FAIL')
  const errors = rows.flatMap((c,i) => js[i] === c.verdict && py[i] === c.verdict
    ? [] : [`№${i+1} Node ${js[i]}, Python ${py[i]}, очікували ${c.verdict}`])
  return {ok: !errors.length && py.length === rows.length,
    reason: `Збіг із контрактом: ${rows.length-errors.length}/${rows.length}. ${errors.join(', ')}`.trim()}
}
