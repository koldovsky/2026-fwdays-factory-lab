import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync, writeFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

export const good = {files:['task.md','parse.mjs']}
export const bad = {files:['parse.mjs']}

// Відтворюємо лише два файли HEAD. Відсутній у Git public.test.mjs формує стенд.
const replay = `import {parse} from './parse.mjs'
import assert from 'node:assert/strict'
assert.deepEqual(parse('7,Kyiv'), ['7','Kyiv'])
assert.deepEqual(parse('01,"a,""b""",'), ['01','a,"b"',''])
`
export function check(job, {files}) {
  const dir = mkdtempSync(join(tmpdir(),'csv-copy-'))
  try {
    const read = name => execFileSync('git',['show','HEAD:'+name],{cwd:new URL('../',import.meta.url)})
    const required = ['task.md','parse.mjs']
    const missing = required.filter(name => !files.includes(name))
    if (missing.length) return {ok:false, reason:`У копії бракує ${missing.length} файлів — ${missing.join(', ')}`}
    const task = read('task.md').toString()
    const code = read('parse.mjs')
    if (task !== job.task || !task.includes(job.id) || !task.includes('двома лапками') ||
        !task.includes('7,Kyiv') || !task.includes('node public.test.mjs') ||
        createHash('sha256').update(code).digest('hex') !== job.sha)
      return {ok:false, reason:`Версія ${job.id} або правила в HEAD не збігаються`}
    writeFileSync(join(dir,'task.md'),task)
    writeFileSync(join(dir,'parse.mjs'),code)
    writeFileSync(join(dir,'public.test.mjs'),replay)
    execFileSync(process.execPath,['public.test.mjs'],{cwd:dir,timeout:5000})
    return {ok:true, reason:'У чистій копії HEAD пройшли 2/2 приклади'}
  } catch (e) {
    return {ok:false, reason:`Відтворення з HEAD зупинено, код ${e.status ?? e.code}`}
  } finally { rmSync(dir,{recursive:true,force:true}) }
}
