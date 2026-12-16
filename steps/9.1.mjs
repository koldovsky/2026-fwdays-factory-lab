// Порівнюємо синтетичні журнали двох агентів. Незмінність задач за ID гарантує джерело.
const baseline = {judge: 'csv-v1', threshold: 90, runs: [
  {id: 'CSV-01', score: 95, cents: 12}, {id: 'CSV-02', score: 82, cents: 19}
]}
const candidate = {...baseline, runs: [
  {id: 'CSV-02', score: 91, cents: 17}, {id: 'CSV-01', score: 94, cents: 10}
]}
export const good = {baseline, candidate}
export const bad = {baseline, candidate: {...candidate, threshold: 80}}

export function check(job, {baseline: a, candidate: b}) {
  if (!a.judge || a.judge !== b.judge || !Number.isFinite(a.threshold) || a.threshold !== b.threshold)
    return {ok: false, reason: `Оцінювач ${a.judge} → ${b.judge}, поріг ${a.threshold} → ${b.threshold}. Зміну погодьте окремо.`}
  const index = runs => new Map(runs.map(r => [r.id, r]))
  const left = index(a.runs), right = index(b.runs)
  if (!left.has(job.id) || left.size !== right.size || left.size !== a.runs.length ||
      right.size !== b.runs.length || [...left.keys()].some(id => !id || !right.has(id)) ||
      [...a.runs, ...b.runs].some(r => !Number.isFinite(r.score) || !Number.isSafeInteger(r.cents) || r.cents < 0))
    return {ok: false, reason: `Непорівнянні записи. Унікальних ID: ${left.size} і ${right.size}.`}
  const label = r => (r.score >= a.threshold ? 'прийнято' : 'відмова') + ' ' + r.cents + '¢'
  return {ok: true, reason: [...left].map(([id, r]) =>
    `${id}: ${label(r)} → ${label(right.get(id))}`).join(', ')}
}
