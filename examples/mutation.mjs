import assert from 'node:assert/strict'

const correct = total => total <= 500
const mutant = total => total < 500
const cases = [[499, true], [501, false]]
const failures = fn => cases.filter(([n, ok]) => fn(n) !== ok)

assert.deepEqual(failures(correct), [])
assert.deepEqual(failures(mutant), [])
console.log('SURVIVED')
cases.push([500, true])
assert.deepEqual(failures(correct), [])
assert.deepEqual(failures(mutant), [[500, true]])
console.log('KILLED')
