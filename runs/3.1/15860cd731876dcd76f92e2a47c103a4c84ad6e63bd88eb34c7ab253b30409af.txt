import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const digest = createHash('sha256').update(readFileSync(new URL('../parse.mjs', import.meta.url))).digest('hex')
export const good = {message: 'done', exitCode: 0, report: {sha: digest, passed: true}}
export const bad = {...good, exitCode: 1}

// Модель переходу довіряє даним раннера, сама процес тестів не запускає.
export function check(job, {exitCode, report}) {
  const current = report?.sha === job.sha
  const passed = report?.passed === true
  const ok = exitCode === 0 && current && passed
  return {ok, reason: `Код ${exitCode}, SHA ${current ? 'збігається' : 'не підтверджено'}, успіх у звіті: ${passed ? 'так' : 'ні'} → ${ok ? 'до приймання' : 'зупинка'}`}
}
