import {run,sha} from './factory.mjs'
import {readFileSync} from 'node:fs'
import {isDeepStrictEqual} from 'node:util'
import {pathToFileURL} from 'node:url'
import {parse} from './parse.mjs'

// This demo runs trusted local examples only. Production requires a separate, isolated runner.
export async function evaluate({fault,overrides,through}={}) {
  const candidate=readFileSync(new URL('parse.mjs',import.meta.url))
  const cases=JSON.parse(readFileSync(new URL('acceptance.json',import.meta.url)))
  const correct=cases.filter(([line,expected])=>isDeepStrictEqual(parse(line),expected)).length
  const csv={id:'CSV-01',ok:correct===cases.length && correct>0,reason:correct+'/'+cases.length}
  if(!csv.ok) return {sha:sha(candidate),trace:[csv],verdict:'BLOCKED',release:'WAIT_FOR_HUMAN'}
  const result=await run({fault,overrides,through})
  if(result.sha!==sha(candidate)) throw Error('Candidate changed during execution')
  return {...result,trace:[csv,...result.trace],verdict:result.trace.length?result.verdict:'BASELINE'}
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const [command,value]=process.argv.slice(2)
  if(command && !['fault','input','through'].includes(command)) throw Error('Use fault, input or through')
  const report=await evaluate({fault:command==='fault'?value:undefined,
    through:command==='through'?value:undefined,
    overrides:command==='input'?JSON.parse(readFileSync(value)):undefined})
  for(const t of report.trace) console.log(t.ok?'PASS':'STOP',t.id,t.reason)
  console.log(report.verdict,report.release,report.sha)
  if(report.verdict==='BLOCKED') process.exitCode=1
}
