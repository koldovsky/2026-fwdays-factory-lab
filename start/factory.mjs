import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { digest, evaluate } from './control/evaluate.mjs'

if (process.argv[2] !== 'check') throw Error('node factory.mjs check')
mkdirSync('runs', {recursive: true})
const id = randomUUID()
const bytes = readFileSync('target/parse.mjs')
const snapshot = resolve('runs', id + '.mjs')
writeFileSync(snapshot, bytes, {flag:'wx'})
const suite = readFileSync('control/cases.json')
let cases
try { cases = JSON.parse(suite) } catch { cases = null }
const report = {
  id, sha256: digest(bytes),
  contract: digest(readFileSync('target/task.md')),
  oracle: digest(suite),
  ...evaluate(snapshot, cases, () => existsSync('STOP'))
}
writeFileSync('runs/' + id + '.json', JSON.stringify(report, null, 2), {flag:'wx'})
console.log(report)
if (report.verdict !== 'ACCEPTED') process.exitCode = 1
