// Відтворюємо події черги локально. Резервування в реальному планувальнику має бути атомарним.
const full = ['CSV-02', 'CSV-03', 'CSV-04']
export const good = {limit: 3, open: full, closed: ['CSV-03']}
export const bad = {limit: 3, open: full, closed: []}

export function check(job, {limit, open, closed}) {
  const pending = new Set(open)
  if (!Number.isSafeInteger(limit) || limit < 1 || pending.size !== open.length ||
      closed.some(id => !pending.delete(id)) || pending.has(job.id))
    return {ok: false, reason: `Некоректна черга або повторний старт. Записів: ${open.length}.`}
  const ok = pending.size < limit
  return {ok, reason: `Відкрито рев’ю: ${pending.size}/${limit}. ${job.id} ${ok ? 'стартує' : 'чекає на вільне місце'}.`}
}
