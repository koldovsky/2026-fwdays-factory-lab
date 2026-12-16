import {readFileSync,appendFileSync,mkdirSync,existsSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {sha} from './factory.mjs'
const [action,id]=process.argv.slice(2)
if(!/^\d\.\d$/.test(id)) throw Error('id')
const dir='runs/'+id
const path='steps/'+id+'.mjs'
const log=dir+'/events.jsonl'
const event=(kind,text)=>appendFileSync(log,JSON.stringify({at:new Date().toISOString(),kind,text})+'\n')
if(action==='begin'){
  mkdirSync(dir,{recursive:true})
  if(existsSync(log)) throw Error('Already started')
  const prompt=readFileSync('prompts/'+id+'.md','utf8')
  event('PROMPT',prompt)
  console.log(prompt)
} else if(action==='check' && existsSync(log)){
  const code=readFileSync(path,'utf8')
  event('WRITE',path+' · '+code.split('\n').length+' lines · '+sha(code))
  writeFileSync(dir+'/'+sha(code)+'.txt',code)
  event('RUN','node factory.mjs test '+id)
  const result=spawnSync(process.execPath,['factory.mjs','test',id],{encoding:'utf8',timeout:30000})
  console.log(result.stdout,result.stderr)
  for(const line of result.stdout.trim().split(/\r?\n/).filter(Boolean))event('TEST',line)
  if(result.status!==0){
    event('FAIL',(result.stderr||'timeout').replaceAll(process.cwd(),'[lab]').slice(0,300))
    process.exitCode=1
  }else event('PASS','exit 0 · '+sha(code))
}else throw Error('begin / check')
