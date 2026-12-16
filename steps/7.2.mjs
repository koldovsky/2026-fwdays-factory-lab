import {parse} from '../parse.mjs'
import {isDeepStrictEqual} from 'node:util'

// Стенд у пам’яті. Підміна функції моделює реліз, особу чергового не автентифікуємо.
const versions = new Map([['v1',parse],['v2',line => line.split(',')]])
const samples = [
  ['7,Kyiv',['7','Kyiv']],
  ['01,"Kyiv, UA",',['01','Kyiv, UA','']],
  ['"A""B",02',['A"B','02']]
]
const errors = fn => samples.filter(([line,want]) => !isDeepStrictEqual(fn(line),want)).length

export const good = {onCall:'ira',actor:'ira',threshold:0.25,previous:'v1',current:'v2',target:'v1'}
export const bad = {...good,target:'v2'}

export function check(job, {onCall,actor,threshold,previous,current,target}) {
  if (!versions.has(previous) || !versions.has(current) || previous === current ||
      !Number.isFinite(threshold) || threshold <= 0 || threshold > 1 || errors(versions.get(previous)))
    return {ok:false,reason:`Непридатний стенд: ${previous} → ${current}, поріг ${threshold}`}
  let active = current
  const before = errors(versions.get(active))
  if (before/samples.length < threshold)
    return {ok:false,reason:`Тривога не спрацювала: ${before}/${samples.length} < ${threshold}`}
  if (typeof onCall !== 'string' || !onCall.trim() || actor !== onCall || !versions.has(target))
    return {ok:false,reason:`Відкат не дозволено: черговий ${onCall}, виконавець ${actor}, ціль ${target}`}
  active = target
  const after = errors(versions.get(active))
  return {ok:active === previous && after === 0,
    reason:`Тривога: ${before}/${samples.length}, черговий ${actor}, версія ${active} (очікується ${previous}), помилок після відкату: ${after}`}
}
