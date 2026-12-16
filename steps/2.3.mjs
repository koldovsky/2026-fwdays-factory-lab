import {mkdtempSync, readFileSync, writeFileSync, rmSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

export const good = {retryKey:'csv-001'}
export const bad = {retryKey:'csv-002'}

// Локальний реєстр моделює зовнішній сервіс. Один виконавець, без реального релізу.
const worker = `
import {readFileSync, writeFileSync, appendFileSync} from 'node:fs'
const state = JSON.parse(readFileSync('state.json'))
const keys = readFileSync('registry','utf8').split('\\n')
if (!keys.includes(state.key)) appendFileSync('registry',state.key+'\\n',{flush:true})
if (process.argv[1] === 'crash') process.exit(42)
writeFileSync('state.json',JSON.stringify({...state,stage:'done'}),{flush:true})
`
export function check(job, {retryKey}) {
  const dir = mkdtempSync(join(tmpdir(),'csv-release-'))
  const key = job.id + '/' + job.sha + '/' + job.run
  const run = mode => spawnSync(process.execPath,['--input-type=module','-e',worker,mode],
    {cwd:dir,timeout:5000}).status
  const state = join(dir,'state.json')
  const registry = join(dir,'registry')
  const load = () => JSON.parse(readFileSync(state))
  try {
    writeFileSync(state,JSON.stringify({stage:'publishing',key}),{flush:true})
    writeFileSync(registry,'')
    if (run('crash') !== 42 || load().stage !== 'publishing' ||
        readFileSync(registry,'utf8') !== key + '\n')
      return {ok:false, reason:'Не відтворено збій після першого запису'}
    if (typeof retryKey !== 'string' || retryKey !== job.run || load().key !== key)
      return {ok:false, reason:`Ключ повтору ${retryKey} замість ${job.run}, зупинено після 1 запису`}
    const status = run('resume')
    const records = readFileSync(registry,'utf8').trim().split('\n')
    return {ok:status === 0 && load().stage === 'done' && records.length === 1 && records[0] === key,
      reason:`Після відновлення записів у реєстрі — ${records.length}, етап — ${load().stage}`}
  } finally { rmSync(dir,{recursive:true,force:true}) }
}
