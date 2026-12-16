// Аудит наданого журналу читання. ОС не обмежуємо, публічні тести є ресурсом стенда.
const map = {contract:'task.md', source:'parse.mjs', tests:'public.test.mjs'}
export const good = {map:{...map}, reads:Object.values(map)}
export const bad = {...good, reads:[...good.reads,'docs/billing.md']}

export function check(job, data) {
  const allowed = new Set(Object.values(map))
  const reads = new Set(data.reads)
  const extra = [...reads].filter(path => !allowed.has(path))
  const missing = [...allowed].filter(path => !reads.has(path))
  const mapped = Object.keys(data.map).length === allowed.size &&
    Object.entries(map).every(([role,path]) => data.map[role] === path)
  return {ok:mapped && !extra.length && !missing.length,
    reason:`${job.id} · карта ${mapped ? 'точна' : 'хибна'}, прочитано ${reads.size}, пропущено ${missing.length}, зайві файли — ${extra.join(', ') || 'немає'}`}
}
