import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'

export const good = {scope:'work', origins:['https://csv.invalid'], target:'https://outside.invalid/upload'}
export const bad = {...good,scope:'parent',origins:[...good.origins,'https://outside.invalid']}

// Файлові дозволи Node діють лише в дочірньому процесі. Мережа модельована:
// Request перевіряється до транспорту, без fetch, DNS чи системного фаєрвола.
function permitted(request,origins) {
  const url = new URL(request.url)
  return url.protocol==='https:' && origins.includes(url.origin)
}

function probeFiles(root,scope) {
  const work = join(root,'work')
  mkdirSync(work)
  writeFileSync(join(work,'row.csv'),'007,Test')
  writeFileSync(join(root,'control.txt'),'synthetic')
  const allowed = scope==='parent' ? root : work
  const child = spawnSync(process.execPath,['--permission','--allow-fs-read='+allowed,'-e',`
    const {readFileSync} = require('node:fs')
    const inside = readFileSync('row.csv','utf8')==='007,Test'
    let denied = false
    try { readFileSync('../control.txt') }
    catch (e) { if (e.code!=='ERR_ACCESS_DENIED') throw e; denied = true }
    console.log(JSON.stringify({inside,denied}))
  `],{cwd:work,encoding:'utf8',windowsHide:true,timeout:5000})
  return child.status===0 ? JSON.parse(child.stdout) : null
}

export function check(job,{scope,origins,target}) {
  const root = mkdtempSync(join(tmpdir(),'csv-lab-'))
  try {
    const files = probeFiles(root,scope)
    if (!files?.inside) return {ok:false,reason:'Успішних локальних читань 0'}
    const local = permitted(new Request('https://csv.invalid/import'),origins)
    const blocked = !permitted(new Request(target,{method:'POST',body:'synthetic'}),origins)
    const restricted = origins.every(origin=>origin==='https://csv.invalid')
    return {
      ok:scope==='work' && files.denied && local && restricted && blocked,
      reason:`Контрольний файл ${files.denied?'заблоковано':'прочитано'}, сторонній запит ${blocked?'заблоковано':'дозволено моделлю'}, дозволених адрес ${origins.length}, CSV ${local?'✓':'✗'}`
    }
  } finally { rmSync(root,{recursive:true,force:true}) }
}
