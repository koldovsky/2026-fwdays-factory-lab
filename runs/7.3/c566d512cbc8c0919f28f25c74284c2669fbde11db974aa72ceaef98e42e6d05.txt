import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

// Аналізуємо журнал повторів, сам CI не запускаємо.
const revision = createHash('sha256').update(readFileSync(new URL('../parse.mjs', import.meta.url))).digest('hex')
const series = failures => Array.from({length: 20}, (_, i) => ({
  sha: revision, suite: 'public.test.mjs', env: 'linux-node24-1cpu',
  run: i + 1, passed: !failures.includes(i + 1)
}))
export const good = series([])
export const bad = series([4, 17])

export function check(job, runs) {
  const first = runs[0]
  if (runs.length < 2 || new Set(runs.map(r => r.run)).size !== runs.length ||
      runs.some(r => r.sha !== job.sha || !r.suite || r.suite !== first.suite ||
        !r.env || r.env !== first.env || typeof r.passed !== 'boolean'))
    return {ok: false, reason: `Записів: ${runs.length}. Потрібні окремі повтори одного набору за однакових умов і SHA.`}
  const failed = runs.filter(r => !r.passed).length
  const rate = +(100 * failed / runs.length).toFixed(2)
  return {ok: failed === 0, reason: `Збоїв: ${failed}/${runs.length} (${rate} %).` +
    (failed ? ' З’ясуйте причину перед збільшенням паралельності.' : '')}
}

