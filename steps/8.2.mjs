// Звіряємо протокол із пакетом доказів. Розуміння людини та реальний відкат потребують окремої перевірки.
export const good = {
  author: 'dev-A', reviewer: 'dev-B', hints: 0,
  patch: {change: 'Зберігати коми в лапках', commit: 'abc1234'},
  evidence: {tested: ['коми в лапках'], gaps: ['багаторядкові поля']},
  answer: {change: 'Зберігати коми в лапках', gap: 'багаторядкові поля', rollback: 'git revert abc1234'}
}
export const bad = {...good, answer: {...good.answer, gap: 'коми в лапках', rollback: ''}}

export function check(job, {author, reviewer, hints, patch, evidence, answer}) {
  const missing = []
  if (!answer.change?.trim() || answer.change !== patch.change) missing.push('пояснення зміни')
  if (!answer.gap?.trim() || !evidence.gaps.includes(answer.gap) || evidence.tested.includes(answer.gap))
    missing.push('неперевірений сценарій')
  if (!/^[a-f0-9]{7,40}$/.test(patch.commit) || answer.rollback !== 'git revert ' + patch.commit)
    missing.push('відкат патча')
  const independent = !!author && !!reviewer && author !== reviewer && hints === 0
  return {ok: independent && !missing.length, reason: `${job.id}: підтверджено ${3 - missing.length}/3.` +
    (independent ? '' : ' Потрібна самостійна відповідь іншого інженера.') +
    (missing.length ? ' Не підтверджено: ' + missing.join(', ') : '')}
}
