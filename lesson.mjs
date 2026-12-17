import {mkdirSync,readFileSync,existsSync,writeFileSync,readdirSync} from 'node:fs'
import {join,resolve,dirname} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

const repo=import.meta.dirname, root=resolve('csv-01'), start=join(root,'start')
const ids=readdirSync(join(repo,'steps')).filter(x=>/^\d\.\d\.mjs$/.test(x)).sort().map(x=>x.slice(0,3))
const cmd=process.argv[2]
const read=p=>readFileSync(join(root,p))
function add(name,source=name){
 const file=join(root,name), bytes=readFileSync(join(repo,source))
 mkdirSync(dirname(file),{recursive:true})
 if(existsSync(file))assert.ok(read(name).equals(bytes),'Збережіть власні зміни у '+name+' перед повтором')
 else writeFileSync(file,bytes,{flag:'wx'})
}
function run(args,cwd=root,status=0,bin=process.execPath){
 const r=spawnSync(bin,args,{cwd,windowsHide:true,encoding:'utf8',timeout:180000})
 process.stdout.write(r.stdout||'')
 process.stderr.write(r.stderr||'')
 if(r.error)throw r.error
 assert.equal(r.status,status,bin+' '+args.join(' '))
 return r.stdout
}
const done=id=>existsSync(join(root,'.lesson',id+'.json'))
function requireStep(id){
 if(!done(id))throw Error('Спочатку виконайте node factory-lab/lesson.mjs '+id)
}
function mark(id){
 const dir=join(root,'.lesson')
 mkdirSync(dir,{recursive:true})
 writeFileSync(join(dir,id+'.json'),JSON.stringify({id,at:new Date()}),{flag:'wx'})
 console.log('READY',id)
}
const extra={sha:'2.4',budget:'3.3',mutation:'4.7',width:'9.4',retry:'9.4'}
const chapters=/^[1-9]$/.test(cmd)?ids.filter(id=>id.startsWith(cmd+'.')):[]
if(Number(process.versions.node.split('.')[0])<24)throw Error('Node.js 24+')
if(!['start','structure','controller','worker',...ids,...Object.keys(extra)].includes(cmd)&&!chapters.length)throw Error('Use start, structure, controller, worker, 1–9 or a principle ID')
if(done(cmd)){
 console.log('Already completed:',cmd,'· no changes')
}else if(cmd==='start'){
 if(existsSync(root))throw Error('csv-01 already exists. Keep it and start in a new empty folder.')
 run(['--version'],repo,0,'git')
 const python=spawnSync('python',['--version'],{encoding:'utf8',windowsHide:true})
 if(python.status!==0||!/^Python 3/.test(python.stdout))console.warn('Python 3 (python) потрібен до 9.4')
 for(const name of ['package.json','package-lock.json','.gitattributes','.gitignore','start/target/parse.mjs','start/target/public.test.mjs'])add(name)
 const win=process.platform==='win32'
 run([...(win?['/d','/c','npm']:[]),'ci','--ignore-scripts','--no-audit','--no-fund'],root,0,win?'cmd.exe':'npm')
 run(['node_modules/playwright-core/cli.js','install','chromium'])
 run(['target/public.test.mjs'],start)
 const {parse}=await import(pathToFileURL(join(start,'target/parse.mjs')))
 const fields=parse('7,"Київ, Україна"')
 assert.equal(fields.length,3)
 console.log('public 2/2 · expected 2 fields, got',fields.length,fields)
 mark(cmd)
}else if(cmd==='structure'){
 requireStep('start')
 add('start/target/task.md')
 add('start/control/cases.json')
 mkdirSync(join(start,'runs'),{recursive:true})
 assert.equal(JSON.parse(read('start/control/cases.json')).length,5)
 console.log('target: task + parser + tests · control: 2 public + 3 independent · runs: empty')
 mark(cmd)
}else if(cmd==='controller'||cmd==='worker'){
 const fix=cmd==='worker'
 requireStep(fix?'controller':'structure')
 if(existsSync(join(start,'STOP')))throw Error('STOP')
 if(!fix){
  add('start/control/evaluate.mjs')
  add('start/factory.mjs')
  run(['factory.mjs','check'],start,1)
 }else{
  for(const n of ['continue.mjs','start/initial.txt','start/reference.txt','csv.mjs','factory.mjs','public.test.mjs','task.md','acceptance.json'])add(n)
  if(read('start/target/parse.mjs').equals(read('start/initial.txt')))run(['continue.mjs','--reference'])
  else {
   assert.ok(read('start/target/parse.mjs').equals(read('start/reference.txt')),'Збережіть власну реалізацію окремо')
   run(['continue.mjs'])
  }
  const git=(...args)=>run(args,root,0,'git')
  if(!existsSync(join(root,'.git')))git('init')
  git('add','.gitattributes','task.md','parse.mjs')
  git('-c','user.name=CSV-01','-c','user.email=lab@example.org','-c','commit.gpgSign=false','commit','--only','-m','CSV-01','.gitattributes','task.md','parse.mjs')
 }
 const reports=readdirSync(join(start,'runs')).filter(n=>n.endsWith('.json')).map(n=>JSON.parse(read('start/runs/'+n)))
 const report=reports.find(r=>r.verdict===(fix?'ACCEPTED':'REJECTED'))
 assert.equal(report.release,'WAIT_FOR_HUMAN')
 assert.deepEqual(report.gates.map(g=>[g.passed,g.total]),[[2,2],[fix?3:0,3]])
 mark(cmd)
}else if(Object.hasOwn(extra,cmd)){
 requireStep(extra[cmd])
 add('examples/'+cmd+'.mjs')
 run(['examples/'+cmd+'.mjs'])
 mark(cmd)
}else{
 const batch=chapters.length?chapters:[cmd]
 for(const id of batch){
  if(done(id))continue
  requireStep(ids[ids.indexOf(id)-1]||'worker')
  if(existsSync(join(start,'STOP'))||existsSync(join(root,'STOP')))throw Error('STOP')
  add('steps/'+id+'.mjs')
  run(['factory.mjs','test',id])
  if(!chapters.length)run(['csv.mjs','through',id])
  mark(id)
 }
 if(chapters.length){
  const output=run(['csv.mjs','through',batch.at(-1)])
  assert.match(output,/ACCEPTED WAIT_FOR_HUMAN/)
  assert.equal(output.split('\n').filter(l=>l.startsWith('PASS ')).length,ids.indexOf(batch.at(-1))+2)
  mark(cmd)
 }
}
