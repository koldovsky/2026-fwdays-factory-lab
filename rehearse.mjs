import {readFileSync,existsSync,readdirSync,mkdtempSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'

const prompts=JSON.parse(readFileSync(new URL('lesson-prompts.json',import.meta.url)))
const cwd=mkdtempSync(join(tmpdir(),'CSV rehearsal '))
console.log(cwd)
function run(bin,args,expected=0){
 const p=spawnSync(bin,args,{cwd,encoding:'utf8',timeout:240000,windowsHide:true})
 assert.equal(p.status,expected,p.stdout+p.stderr)
 return p.stdout+p.stderr
}
const root=join(cwd,'csv-01')
const present=name=>existsSync(join(root,name))
const commands=prompts.map(([slide,prompt])=>[slide,prompt.match(/^node factory-lab\/lesson\.mjs ([a-z0-9]+)$/m)[1]])
assert.equal(new Set(commands.map(row=>row[1])).size,18)
const clone=prompts[0][1].match(/^git clone .*$/m)[0].split(' ')
if(process.argv.includes('--local'))clone[2]=import.meta.dirname
run(clone[0],clone.slice(1))
assert.deepEqual(JSON.parse(readFileSync(join(cwd,'factory-lab/lesson-prompts.json'))),prompts)
const step=(id,status)=>run(process.execPath,['factory-lab/lesson.mjs',id],status)
assert.match(step('structure',1),/lesson.mjs start/)
assert.ok(!existsSync(root))
let gates=0
for(const [slide,id] of commands){
 const out=step(id)
 assert.ok(out.includes('READY '+id),out)
 assert.match(step(id),/Already completed/)
 if(slide===4){
  assert.ok(!present('start/control')&&!present('start/target/task.md'))
  assert.match(step('controller',1),/lesson.mjs structure/)
 }
 if(slide===6)assert.ok(present('start/control/cases.json')&&!present('start/factory.mjs'))
 if(slide===7)assert.ok(!present('parse.mjs')&&out.includes('REJECTED'))
 if(slide===11)assert.ok(present('parse.mjs')&&present('.git')&&!present('steps'))
 if(/^\d$/.test(id)){
  gates+=(out.match(/^FAULT .* BLOCKED/gm)||[]).length
  assert.equal(gates,readdirSync(join(root,'steps')).length)
  assert.equal((out.match(/^PASS /gm)||[]).length,gates+1)
 }
 console.log(slide,id,gates)
}
assert.equal(gates,35)
const dir=join(root,'start/runs')
const reports=readdirSync(dir).filter(n=>n.endsWith('.json')).map(n=>JSON.parse(readFileSync(join(dir,n))))
assert.equal(reports.length,2)
assert.equal(new Set(reports.map(r=>r.sha256)).size,2)
assert.equal(new Set(reports.map(r=>r.oracle)).size,1)
assert.equal(new Set(reports.map(r=>r.contract)).size,1)
console.log('18 prompts · 35 positive and negative checks · 2 reports OK')
