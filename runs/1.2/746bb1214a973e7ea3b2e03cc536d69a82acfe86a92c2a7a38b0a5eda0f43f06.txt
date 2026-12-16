export const good = {tests:[
  {id:'CSV-01', line:'7,Kyiv', expected:['7','Kyiv']},
  {id:'CSV-01', line:'007,"Київ, ""Центр""",', expected:['007','Київ, "Центр"','']}
]}
export const bad = {tests:[]}

// Перевіряємо специфікацію до генерації. Парсер кандидата тут не запускаємо.
const encode = field => /[",]/.test(field) ? '"' + field.replaceAll('"','""') + '"' : field
export function check(job, {tests}) {
  const cases = Array.isArray(tests) ? tests.filter(t => t?.id === job.id) : []
  const valid = cases.filter(({line, expected}) =>
    typeof line === 'string' && !/[\r\n]/.test(line) &&
    Array.isArray(expected) && expected.length > 0 &&
    Array.from(expected).every(v => typeof v === 'string') &&
    expected.map(encode).join(',') === line)
  return {ok: valid.length > 0 && valid.length === cases.length,
    reason: `${job.id} — точних прикладів у канонічному CSV ${valid.length}/${cases.length}, потрібно щонайменше 1`}
}
