import {spawnSync} from 'node:child_process'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'

const root=resolve('csv-01')
const start=join(root,'start')
if(Number(process.versions.node.split('.')[0])<24)throw Error('Node.js 24+ required')
if(existsSync(root))throw Error('csv-01 already exists. Use a new directory to preserve your work.')
function run(command,args,cwd=process.cwd(),expected=0){
 const result=spawnSync(command,args,{cwd,stdio:'inherit',windowsHide:true})
 if(result.error)throw result.error
 if(result.status!==expected)throw Error(command+' '+args.join(' ')+' failed: '+(result.signal||result.status))
}
run('git',['--version'])
run(process.execPath,[join(import.meta.dirname,'prepare.mjs')])
if(process.platform==='win32')run('cmd.exe',['/d','/c','npm','ci','--ignore-scripts','--no-audit','--no-fund'],root)
else run('npm',['ci','--ignore-scripts','--no-audit','--no-fund'],root)
run(process.execPath,['node_modules/playwright-core/cli.js','install','chromium'],root)
run(process.execPath,['target/public.test.mjs'],start)
run(process.execPath,['factory.mjs','check'],start,1)
const reports=readdirSync(join(start,'runs')).filter(name=>name.endsWith('.json'))
assert.equal(reports.length,1)
const file=join(start,'runs',reports[0])
const report=JSON.parse(readFileSync(file,'utf8'))
assert.equal(report.verdict,'REJECTED')
assert.equal(report.release,'WAIT_FOR_HUMAN')
assert.deepEqual(report.gates.map(g=>[g.name,g.passed,g.total]),[['public',2,2],['holdout',0,3]])
console.log('CSV-01 READY · public 2/2 · holdout 0/3 · expected REJECTED')
console.log(start)
console.log(file)
