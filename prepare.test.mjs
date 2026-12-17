import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {standalone} from './prepare.mjs'

test('download preserves the reviewed candidate and rejects a broken or stopped transfer',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'csv-01-package-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const root=join(cwd,'csv-01')
  const start=join(root,'start')
  const run=(cwd,args,status)=>{
    const proc=spawnSync(process.execPath,args.split(' '),{cwd,encoding:'utf8',timeout:15000})
    assert.equal(proc.status,status,proc.stderr)
    return proc.stdout
  }
  writeFileSync(join(cwd,'csv-lab.mjs'),standalone())
  run(cwd,'csv-lab.mjs',0)
  run(cwd,'csv-lab.mjs',1)
  run(start,'target/public.test.mjs',0)
  assert.match(run(root,'continue.mjs',1),/REJECTED/)
  assert.equal(existsSync(join(root,'parse.mjs')),false)
  writeFileSync(join(start,'STOP'),'')
  assert.match(run(root,'continue.mjs',1),/NOT_EARNED/)
  rmSync(join(start,'STOP'))
  assert.match(run(root,'continue.mjs --reference',0),/ACCEPTED/)
  assert.deepEqual(readFileSync(join(root,'parse.mjs')),readFileSync(join(start,'target/parse.mjs')))
  assert.match(run(root,'csv.mjs through 1.2',0),/ACCEPTED WAIT_FOR_HUMAN/)
  assert.match(run(root,'csv.mjs fault 1.2',1),/STOP 1.2/)
  writeFileSync(join(root,'parse.mjs'),'// reviewed separately')
  run(root,'continue.mjs',1)
  assert.equal(readFileSync(join(root,'parse.mjs'),'utf8'),'// reviewed separately')
})
