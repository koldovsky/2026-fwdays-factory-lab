import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const digest = createHash('sha256').update(readFileSync(new URL('../parse.mjs', import.meta.url))).digest('hex')
const screens = ['390x844', '1440x900']
export const good = {green: true, reports: screens.map(screen => ({
  screen, sha: digest, pixels: screen.split('x').reduce((n, v) => n * Number(v), 1), diffPixels: 0
}))}
export const bad = {...good, reports: good.reports.slice(0, 1)}

// Перевіряємо синтетичні звіти Pixel Perfect, самі знімки тут не створюємо.
export function check(job, {green, reports}) {
  if (!Array.isArray(reports)) return {ok: false, reason: 'Звітів: 0'}
  const issues = []
  for (const screen of screens) {
    const matches = reports.filter(r => r?.screen === screen && r.sha === job.sha)
    const [w, h] = screen.split('x').map(Number)
    if (matches.length !== 1) issues.push(`${screen}: звітів для SHA — ${matches.length}`)
    else if (matches[0].pixels !== w*h || matches[0].diffPixels !== 0)
      issues.push(`${screen}: різниця ${matches[0].diffPixels}, виміряно ${matches[0].pixels}/${w*h}`)
  }
  const ok = green === true && !issues.length && reports.length === screens.length
  return {ok, reason: `Звітів: ${reports.length}/${screens.length}, статус ${green === true ? 'зелений' : 'не підтверджено'}. ${issues.join(', ')}`.trim()}
}
