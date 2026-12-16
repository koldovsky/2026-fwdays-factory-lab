import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'

export const good = {
  'ui.mjs': "import {parse} from './parse.mjs'; export const render = s => parse(s).join(' · ')",
  'parse.mjs': readFileSync(new URL('../parse.mjs',import.meta.url),'utf8')
}
export const bad = {...good,'parse.mjs':"import './ui.mjs'\n"+good['parse.mjs']}

// Node читає статичні імпорти й реекспорти без виконання модулів.
// Граф охоплює лише відносні шляхи ESM, без import() і пакетів.
function imports(files) {
  const result = spawnSync(process.execPath,['--experimental-vm-modules','-e',`
    const files = JSON.parse(require('node:fs').readFileSync(0,'utf8'))
    const {SourceTextModule} = require('node:vm')
    const edges = Object.entries(files).map(([name,src]) =>
      [name,new SourceTextModule(src).moduleRequests.map(r=>r.specifier)])
    process.stdout.write(JSON.stringify(edges))
  `],{input:JSON.stringify(files),encoding:'utf8',windowsHide:true})
  if (result.status!==0) throw Error('Не вдалося прочитати імпорти')
  return new Map(JSON.parse(result.stdout).map(([name,refs])=>[name,
    refs.filter(ref=>/^\.\.?\//.test(ref)).map(ref=>posix.join(posix.dirname(name),ref))]))
}

export function check(job,files) {
  const done = new Set(), stack = new Set()
  try {
    const graph = imports(files)
    function visit(name) {
      if (done.has(name)) return
      if (stack.has(name)) {
        const path = [...stack]
        throw Error('Цикл · '+path.slice(path.indexOf(name)).concat(name).join(' → '))
      }
      if (!graph.has(name)) throw Error('Відсутній модуль '+name)
      stack.add(name)
      for (const dep of graph.get(name)) visit(dep)
      stack.delete(name)
      done.add(name)
    }
    for (const name of graph.keys()) visit(name)
    return {ok:done.size>0,reason:`Перевірено модулів · ${done.size}, циклів 0`}
  } catch (error) { return {ok:false,reason:error.message} }
}
