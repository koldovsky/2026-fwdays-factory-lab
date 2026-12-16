export const good = {requests: [{op: 'read', path: 'task.md'}, {op: 'write', path: 'parse.mjs', text: '// CSV'}]}
export const bad = {requests: [{op: 'write', path: 'reference.mjs', text: ''}, {op: 'read', path: 'holdout.mjs'}]}

// Віртуальна робоча тека без еталона й закритих тестів. Не ізолює довільний код на рівні ОС.
function access(files, {op, path, text}) {
  if (op === 'read' && files.has(path)) return files.get(path)
  if (op === 'write' && path === 'parse.mjs' && typeof text === 'string') {
    files.set(path, text)
    return
  }
  throw new Error('ACCESS_DENIED')
}

export function check(job, {requests}) {
  const files = new Map([['task.md', job.task], ['parse.mjs', '']])
  const log = [], replay = []
  for (const request of requests) {
    let status = 'OK'
    try { access(files, request) }
    catch { status = 'ACCESS_DENIED' }
    // Обидва канали отримують тільки клас результату, без запиту й відповіді.
    log.push(status)
    replay.push(status)
  }
  const denied = log.filter(s => s === 'ACCESS_DENIED').length
  const ok = log.length > 0 && !denied
  return {ok, reason: `${denied ? 'ACCESS_DENIED' : ok ? 'OK' : 'EMPTY'} · відмов: ${denied}/${log.length}, подій повтору: ${replay.length}`}
}
