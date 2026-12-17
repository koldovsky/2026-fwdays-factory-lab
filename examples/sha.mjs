import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const original = Buffer.from('export const x = 1\n')
const changed = Buffer.from('export const x = 1\r\n')
const approved = sha(original)
const matches = (bytes, hash) => sha(bytes) === hash
assert(matches(original, approved))
assert(!matches(changed, approved))
assert(!matches(original, approved.slice(0, 12)))
console.log('MATCH → STALE')
