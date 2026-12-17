import assert from 'node:assert/strict'

function decide(spent, reserve, attempts, stop = false) {
  if (stop === true) return 'STOP'
  if (typeof stop !== 'boolean' || ![spent, reserve, attempts]
    .every(n => Number.isSafeInteger(n) && n >= 0)) return 'INVALID'
  if (attempts >= 3) return 'RETRY_EXHAUSTED'
  return reserve > 500 - spent ? 'BUDGET' : 'RUN'
}
assert.equal(decide(485, 15, 2), 'RUN')
assert.equal(decide(485, 16, 2), 'BUDGET')
assert.equal(decide(485, 15, 3), 'RETRY_EXHAUSTED')
assert.equal(decide(-1, 15, 2), 'INVALID')
assert.equal(decide(485, 16, 3, true), 'STOP')
console.log(decide(485, 15, 2), decide(485, 16, 2))
