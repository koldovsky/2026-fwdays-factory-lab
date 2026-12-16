// Журнал у пам’яті. Перевіряємо відомий тестовий секрет, не довільні витоки.
const stages = ['build','test','review']
const roles = ['builder','tester','reviewer']
const secret = 'synthetic-token-42'
export const good = {secret, events:stages.map((stage,i) => ({
  stage, role:roles[i], run:'csv-001', status:'ok', token:secret,
  time:new Date(Date.UTC(2026,0,1,0,i)).toISOString()
}))}
export const bad = {...good, events:good.events.filter(e => e.stage !== 'test')}

export function journal(events) {
  return events.map(({run,time,stage,role,status}) => ({run,time,stage,role,status}))
}

export function check(job, {events,secret}) {
  const log = journal(events)
  const valid = log.filter((e,i) => e.run === job.run && e.stage === stages[i] &&
    e.role === roles[i] && ['ok','blocked','failed'].includes(e.status) &&
    Number.isFinite(Date.parse(e.time)) && new Date(e.time).toISOString() === e.time &&
    (!i || e.time >= log[i-1].time))
  const clean = typeof secret === 'string' && !!secret && !JSON.stringify(log).includes(secret)
  return {ok:clean && valid.length === stages.length && log.length === stages.length,
    reason:`Коректних подій за порядком: ${valid.length}/${stages.length}, секрет у журналі: ${clean?'ні':'так'}`}
}
