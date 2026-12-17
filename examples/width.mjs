import assert from 'node:assert/strict'

function overflow(width, fixed) {
  const columns = width >= 768 ? 2 : 1
  const gaps = (columns - 1) * 24
  const card = fixed || columns === 1
    ? Math.min(480, (width - gaps) / columns) : 480
  return Math.max(0, card * columns + gaps - width)
}
console.log('Модель ширини рядка, px')
for (const [width, expected] of [[390, 0], [1440, 0], [768, 216]]) {
  const before = overflow(width, false)
  const after = overflow(width, true)
  assert.equal(before, expected)
  assert.equal(after, 0)
  console.log(width, before, '→', after)
}
