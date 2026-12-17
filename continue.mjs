import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {digest} from './start/control/evaluate.mjs'

process.chdir(import.meta.dirname)
const read=name=>readFileSync(name)
if(process.argv.length>3||process.argv[2]&&!['--reference'].includes(process.argv[2]))throw Error('Use node continue.mjs [--reference]')
const initial='start/target/parse.mjs'
if(process.argv[2]==='--reference'){
  if(digest(read(initial))!==digest(read('start/initial.txt')))throw Error('Keep your changes. Use node continue.mjs without --reference.')
  writeFileSync(initial,read('start/reference.txt'))
}
for(const [source,copy] of [['task.md','start/target/task.md'],['acceptance.json','start/control/cases.json']]){
  if(!read(source).equals(read(copy)))throw Error('Changed contract or checks: '+copy)
}
const bytes=read(initial)
execFileSync(process.execPath,['factory.mjs','check'],{cwd:join(import.meta.dirname,'start'),stdio:'inherit'})
if(!read(initial).equals(bytes))throw Error('Candidate changed during acceptance')
if(existsSync('parse.mjs')){
  if(!read('parse.mjs').equals(bytes))throw Error('parse.mjs already exists with different contents. Preserve it and use a fresh workspace.')
}else writeFileSync('parse.mjs',bytes,{flag:'wx'})
console.log('CSV-01 · '+digest(bytes)+' · WAIT_FOR_HUMAN')
if(!bytes.equals(read('start/reference.txt')))console.log('Your SHA differs from the recording. Approval fixtures for 5.3 and 6.2 must be reviewed independently.')
