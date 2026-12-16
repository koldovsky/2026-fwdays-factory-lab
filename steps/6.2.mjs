import {readFileSync} from 'node:fs'

// Звіряємо зв’язки синтетичних записів, автентичність джерел не доводимо.
const ref = {id:'CSV-01', run:'csv-001', sha:'50df2ed99ebe3ad46a6cdea7a8ad9183112300ee7bb9beff6bf21406c6d82c84'}
const kinds = ['requirement','diff','test','review','verdict']
const values = [readFileSync(new URL('../task.md',import.meta.url),'utf8'),
  'diff --git a/parse.mjs b/parse.mjs', 'PASS','APPROVED','ACCEPTED']
export const good = kinds.map((kind,i) => ({...ref, kind, value:values[i]}))
export const bad = good.map(e => e.kind === 'test' ? {...e,sha:'a'.repeat(64)} : e)

export function check(job, records) {
  const rows = records.filter(e => e.id === job.id && e.run === job.run)
  const chain = {id:job.id, sha:job.sha, run:job.run}
  for (const kind of kinds) {
    const items = rows.filter(e => e.kind === kind)
    if (items.length !== 1 || items[0].sha !== job.sha)
      return {ok:false, reason:`${job.id} · ${kind}: записів ${items.length}, збігів SHA ${items.filter(e => e.sha === job.sha).length}`}
    chain[kind] = items[0].value
  }
  const ok = chain.requirement === job.task && typeof chain.diff === 'string' &&
    chain.diff.startsWith('diff --git a/parse.mjs b/parse.mjs') &&
    chain.test === 'PASS' && chain.review === 'APPROVED' && chain.verdict === 'ACCEPTED'
  return {ok, reason:`${chain.id} · ${kinds.length} доказів для ${chain.sha.slice(0,12)}, зміст ${ok?'узгоджено':'відхилено'}`}
}
