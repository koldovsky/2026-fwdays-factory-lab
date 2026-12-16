// Вхід — усі спроби одного періоду в цілих одиницях, без доступу до білінгу.
export const good = [
  {change:'CSV-01',cost:2,accepted:false},
  {change:'CSV-01',cost:3,accepted:true},
  {change:'CSV-02',cost:5,accepted:true}
]
export const bad = good.map(a => ({...a,accepted:false}))

export function check(job, attempts) {
  const changes = new Set()
  let total = 0
  for (const [i,{change,cost,accepted}] of attempts.entries()) {
    if (typeof change !== 'string' || !change.trim() || typeof accepted !== 'boolean' ||
        !Number.isSafeInteger(cost) || cost < 0 || !Number.isSafeInteger(total + cost))
      return {ok:false,reason:'Некоректна спроба №'+(i+1)}
    total += cost
    if (accepted) changes.add(change)
  }
  const n = changes.size
  return {ok:n > 0, reason:n ? `Ціна за зміну: ${total} / ${n} = ${total/n}` :
    `Витрати: ${total}, прийнято 0, ціна невизначена`}
}
