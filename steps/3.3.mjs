const limits = {attempts: 2, ms: 5000, cents: 30}
const retry = {ms: 1200, cents: 10, passed: false}
const success = {...retry, passed: true}
export const good = {limits, queues: [[retry, success]]}
export const bad = {limits, queues: [
  [retry, retry, success], [{stop: true}, success],
  [{...retry, ms: 5000}, success], [{...retry, cents: 30}, success]
]}

const valid = n => Number.isSafeInteger(n) && n >= 0
// Програємо незалежні черги з відомою ціною й тривалістю. Активний процес не перериваємо.
function replay(queue, limits) {
  let calls = 0, ms = 0, cents = 0
  const finish = (reason, ok = false) => ({ok, reason: `${reason}: ${calls} викл., ${ms} мс, ${cents} центів`})
  for (const next of queue) {
    if (next.stop) return finish('Стоп')
    if (calls >= limits.attempts) return finish('Ліміт спроб')
    if (!valid(next.ms) || !valid(next.cents) || typeof next.passed !== 'boolean') return finish('Хибна спроба')
    if (ms >= limits.ms || ms + next.ms > limits.ms) return finish('Ліміт часу')
    if (cents >= limits.cents || cents + next.cents > limits.cents) return finish('Ліміт ціни')
    calls++
    ms += next.ms
    cents += next.cents
    if (next.passed) return finish('Успіх', true)
  }
  return finish('Немає успіху')
}

export function check(job, {limits, queues}) {
  if (![limits.attempts, limits.ms, limits.cents].every(valid) || !queues.length)
    return {ok: false, reason: 'Хибні ліміти або порожня черга, 0 викликів'}
  const runs = queues.map(q => replay(q, limits))
  const ok = runs.every(r => r.ok)
  return {ok, reason: (ok ? '' : 'Передати людині. ') + runs.map(r => r.reason).join(' / ')}
}
