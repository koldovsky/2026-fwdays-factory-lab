import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {pathToFileURL} from 'node:url'

function unpack(files){
  const folder='csv-01'
  mkdirSync(folder)
  for(const [name,body] of Object.entries(files)){
    const dest=join(folder,name)
    mkdirSync(dirname(dest),{recursive:true})
    writeFileSync(dest,body,{flag:'wx'})
  }
  console.log('CSV-01 · cd csv-01/start · node target/public.test.mjs · node factory.mjs check')
}

export function sources(){
  const files={}
  const add=name=>{files[name]=readFileSync(new URL(name,import.meta.url),'utf8')}
  for(const name of ['.gitattributes','.gitignore','package.json','package-lock.json','continue.mjs','task.md','acceptance.json','public.test.mjs','csv.mjs','factory.mjs','start/factory.mjs','start/reference.txt','start/initial.txt','start/target/parse.mjs','start/target/task.md','start/target/public.test.mjs','start/control/cases.json','start/control/evaluate.mjs'])add(name)
  for(const dir of ['steps','prompts','examples','examples/prompts','start/prompts']){
    for(const file of readdirSync(new URL(dir+'/',import.meta.url)).sort())if(/^[a-z0-9.-]+\.(mjs|md)$/.test(file))add(dir+'/'+file)
  }
  for(const [left,right] of [['task.md','start/target/task.md'],['acceptance.json','start/control/cases.json'],['parse.mjs','start/reference.txt'],['public.test.mjs','start/target/public.test.mjs'],['start/initial.txt','start/target/parse.mjs']]){
    if(readFileSync(new URL(left,import.meta.url),'utf8')!==files[right])throw Error('Inconsistent input '+right)
  }
  return files
}
export function standalone(){
  return "import {mkdirSync,writeFileSync} from 'node:fs'\nimport {dirname,join} from 'node:path'\n"+unpack.toString()+'\nunpack('+JSON.stringify(sources(),null,2)+')\n'
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)unpack(sources())
