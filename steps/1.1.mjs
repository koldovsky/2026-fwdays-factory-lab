import {createHash} from 'node:crypto'
const sha = text => createHash('sha256').update(text).digest('hex')
import {readFileSync} from 'node:fs'

// Імітація довіреного реєстру погоджень. Особу підписанта тут не автентифікуємо.
const approval = {id:'CSV-01', by:'Олена', digest:'7348d7d48f7ffdb04ccfddffa7fbab235e0108b51e96e75326977900f9dd3a06'}
const task = readFileSync(new URL('../task.md', import.meta.url), 'utf8')
export const good = {task}
export const bad = {task: task + '\nДодайте підтримку кількох рядків.'}

export function check(job, data) {
  const digest = sha(data.task)
  const ok = job.id === approval.id && digest === approval.digest && data.task === job.task
  return {ok, reason: `SHA-256 вимоги ${digest.slice(0,12)}, у завданні ${sha(job.task).slice(0,12)}, погодила ${approval.by} для ${approval.id} — ${approval.digest.slice(0,12)}`}
}

