import {readdirSync, readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual} from 'node:util'

export const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const file = name => readFileSync(new URL(name,import.meta.url),'utf8')
const ids = readdirSync(new URL('steps/',import.meta.url)).filter(n=>/^\d\.\d\.mjs$/.test(n)).sort().map(n=>n.slice(0,3))
export async function run({only, fault, through, overrides={}}={}) {
  if ((only && !ids.includes(only)) || (fault && !ids.includes(fault))) throw Error('Unknown step')
  if(through && !ids.includes(through)) throw Error('Unknown final step')
  if(!overrides || Array.isArray(overrides) || typeof overrides!=='object' || Object.keys(overrides).some(k=>!ids.includes(k))) throw Error('Unknown evidence key')
  const job = Object.freeze({id:'CSV-01',sha:sha(file('parse.mjs')),task:file('task.md'),run:'csv-001'})
  const trace=[]
  for(const id of ids) {
    if(only && only!==id) continue
    const step=await import('./steps/'+id+'.mjs')
    const data=id===fault ? step.bad : (Object.hasOwn(overrides,id)?overrides[id]:step.good)
    const result=await step.check(job,structuredClone(data))
    if(typeof result?.ok!=='boolean'||typeof result.reason!=='string'||!result.reason.trim()) throw Error('Invalid report '+id)
    trace.push({id,...result})
    if(!result.ok || id===through) break
  }
  const accepted=trace.length>0 && trace.every(t=>t.ok)
  return {job:job.id,sha:job.sha,trace,verdict:accepted?'ACCEPTED':'BLOCKED',release:'WAIT_FOR_HUMAN'}
}
export async function verify(id) {
  const {good,bad}=await import('./steps/'+id+'.mjs')
  if(good===undefined||bad===undefined||isDeepStrictEqual(good,bad)) throw Error('Missing distinct fixtures')
  for(const fault of [undefined,id]){
    const report=await run({only:id,fault})
    const [gate]=report.trace
    console.log((fault?'FAULT':'VALID')+' '+id+' '+report.verdict+' · '+gate.reason)
    if(gate.ok!==!fault) throw Error('Unexpected verdict '+id)
  }
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const [cmd,arg]=process.argv.slice(2)
  if(cmd==='test') {
    for(const id of arg?[arg]:ids) await verify(id)
  } else {
    if(cmd && !['fault','input'].includes(cmd)) throw Error('Use test, fault or input')
    const report=await run({fault:cmd==='fault'?arg:undefined,overrides:cmd==='input'?JSON.parse(readFileSync(arg)): {}})
    console.log(JSON.stringify(report,null,2))
    if(report.verdict!=='ACCEPTED') process.exitCode=1
  }
}
