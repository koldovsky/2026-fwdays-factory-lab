import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const digest = createHash('sha256').update(readFileSync(new URL('../parse.mjs', import.meta.url))).digest('hex')
import {isDeepStrictEqual} from 'node:util'
import {parse} from '../parse.mjs'

// Фіксований навчальний патч губить екрановані лапки. Ролі синтетичні, чужий код не виконуємо.
function patched(line) {
  return parse(line).map(field => field.replaceAll('"', ''))
}
const patchSha = base => createHash('sha256').update(base).update(patched.toString()).digest('hex')
export const good = {
  author: 'worker', reviewer: 'reviewer', sha: digest, patchSha: patchSha(digest),
  line: '007,"Кафе ""Лис"""', expected: ['007','Кафе "Лис"']
}
export const bad = {...good, line: '007,"Кафе Лис"', expected: ['007','Кафе Лис']}

export function check(job, {author, reviewer, sha, patchSha: revision, line, expected}) {
  const reject = reason => ({ok: false, reason: reason + ', повторів: 0'})
  if (![author, reviewer].every(v => typeof v === 'string' && v.trim()) || author.trim() === reviewer.trim())
    return reject('Немає незалежного рев’юера')
  if (sha !== job.sha || revision !== patchSha(job.sha)) return reject('Інший SHA бази або патча')
  if (typeof line !== 'string' || !line.includes('"') ||
      !/^(?:"(?:[^"\r\n]|"")*"|[^",\r\n]*)(?:,(?:"(?:[^"\r\n]|"")*"|[^",\r\n]*))*$/.test(line))
    return reject('Потрібен коректний запис із лапками')
  if (!isDeepStrictEqual(parse(line), expected)) return reject('Хибний еталон рев’юера')
  const first = patched(line)
  const second = patched(line)
  const ok = !isDeepStrictEqual(first, expected) && isDeepStrictEqual(first, second)
  return {ok, reason: `Патч ${revision.slice(0,10)}: ${ok ? 'збій відтворено двічі' : 'стабільного збою немає'}, отримано ${JSON.stringify(second)}, очікували ${JSON.stringify(expected)}`}
}
