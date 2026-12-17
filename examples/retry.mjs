import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

const state = {
  run: 1842, request: 'D17', version: 7, expires: 1000,
  sha: createHash('sha256').update('candidate').digest('hex'),
  remaining: 0, limit: 500, release: false
}
function approve(s, req, role, now) {
  if (role !== 'budget-owner' || !s.request ||
      !Number.isFinite(now) || now >= s.expires ||
      !['run','request','version','sha'].every(k => req[k] === s[k])) return s
  return { ...s, request: null, version: s.version + 1,
    remaining: s.remaining + 1, limit: s.limit + 100 }
}
const owner = 'budget-owner'
const {run, request, version, sha} = state
const req = {run, request, version, sha}
for (const change of [{sha:'other'}, {version:6}, {run:42}, {request:'D18'}])
  assert.equal(approve(state, {...req, ...change}, owner, 900), state)
assert.equal(approve(state, req, 'worker', 900), state)
assert.equal(approve(state, req, owner, 1000), state)
const next = approve(state, req, owner, 900)
assert.equal(approve(next, req, owner, 901), next)
assert.deepEqual(next, {...state, request:null, version:8, remaining:1, limit:600})
console.log(next.remaining, next.limit, next.release)
