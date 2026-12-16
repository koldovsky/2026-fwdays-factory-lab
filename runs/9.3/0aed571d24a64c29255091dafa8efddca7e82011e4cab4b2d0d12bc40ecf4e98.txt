// Синтетичні растрові знімки кнопки на стенді 32×16. Це не рендер браузера.
const render = x => Array.from({length: 32 * 16}, (_, i) =>
  Number(i % 32 >= x && i % 32 < x + 8 && i >= 128 && i < 320))
export const good = {origin: 8, shifted: 11, clickable: true, tolerance: 0}
export const bad = {...good, tolerance: 40}

export function check(job, {origin, shifted, clickable, tolerance}) {
  if (![origin, shifted].every(x => Number.isInteger(x) && x >= 0 && x <= 24) ||
      !Number.isInteger(tolerance) || tolerance < 0)
    return {ok: false, reason: `Некоректні координати ${origin} → ${shifted} або допуск ${tolerance}.`}
  const reference = render(origin), actual = render(shifted)
  const diff = actual.filter((pixel, i) => pixel !== reference[i]).length
  const accepts = snapshots => clickable === true && (!snapshots || diff <= tolerance)
  const enabled = accepts(true), disabled = accepts(false)
  const verdict = pass => pass ? 'пройшов' : 'заблоковано'
  return {ok: diff > 0 && !enabled && disabled,
    reason: `Зсув ${shifted - origin} px, різниця ${diff} px за допуску ${tolerance}. Зі знімками: ${verdict(enabled)}, без них: ${verdict(disabled)}.`}
}
