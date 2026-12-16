import {readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {sha,verify} from './factory.mjs'
import {evaluate} from './csv.mjs'
const ids=readdirSync('steps').filter(n=>n.endsWith('.mjs')).sort().map(n=>n.slice(0,3))
for (const id of ids) {
  const dir='runs/'+id+'/'
  const hashes=JSON.parse(readFileSync(dir+'hashes.json'))
  for(const [path,hex] of Object.entries(hashes)) assert.equal(sha(readFileSync(path)),hex,path)
  const log=readFileSync(dir+'events.jsonl','utf8').trim().split('\n').map(JSON.parse)
  assert.equal(log[0].text,readFileSync('prompts/'+id+'.md','utf8'))
  assert.equal(log.at(-1).kind,'PASS')
  assert.ok(log.at(-1).text.endsWith(hashes['steps/'+id+'.mjs']))
  for(const event of log.filter(e=>e.kind==='WRITE')){
    const hex=event.text.split(' ').at(-1)
    assert.equal(sha(readFileSync(dir+hex+'.txt')),hex)
  }
  await verify(id)
}
const report=await evaluate()
assert.equal(report.trace.length,ids.length+1)
assert.ok(report.trace.every(r=>r.ok))
assert.equal(report.release,'WAIT_FOR_HUMAN')
console.log(ids.length,'steps · CSV',report.trace[0].reason,report.verdict)
