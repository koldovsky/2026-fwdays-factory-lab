import {isDeepStrictEqual} from 'node:util'

// Модель читає знімок журналу за інтервал [from,to), час у секундах від початку доби.
export const good = {from:0,to:3600, log:[
  {id:'CSV-01',status:'accepted',time:100,duration:30},
  {id:'CSV-02',status:'rejected',time:200,duration:40},
  {id:'CSV-01',status:'rollback',time:300,duration:10},
  {id:'CSV-03',status:'accepted',time:3600,duration:20}
], panel:{accepted:1,rejected:1,seconds:80,
  rollbacks:[{id:'CSV-01',status:'rollback',time:300}]}}
export const bad = structuredClone(good)
bad.panel.rollbacks[0].time++

export function check(job, {from,to,log,panel}) {
  const summary = {accepted:0,rejected:0,seconds:0,rollbacks:[]}
  if (![from,to].every(Number.isFinite) || from >= to)
    return {ok:false,reason:`Хибний період ${from}–${to}`}
  for (const {id,status,time,duration} of log) {
    if (!Number.isFinite(time) || !id || !Number.isFinite(duration) || duration < 0 ||
      !['accepted','rejected','rollback'].includes(status))
      return {ok:false,reason:'Хибна подія '+id}
    if (time < from || time >= to) continue
    summary.seconds += duration
    if (status === 'rollback') summary.rollbacks.push({id,status,time})
    else summary[status]++
  }
  const ok = isDeepStrictEqual(summary,panel)
  const {accepted,rejected,seconds,rollbacks} = summary
  return {ok,reason:`Прийнято ${accepted}, відхилено ${rejected}, ${seconds} с, відкатів ${rollbacks.length}. ${ok?'Збіг':'Розбіжність'}: ${JSON.stringify(rollbacks[0] ?? null)}`}
}
