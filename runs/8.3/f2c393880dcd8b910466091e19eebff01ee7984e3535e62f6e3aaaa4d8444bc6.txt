// Локальна скринька моделює сигнал CI. Доставку зовнішнім сервісом не перевіряємо.
export const good = {
  rules: [{field: 'report', owner: 'черговий QA', enforcement: 'ci-block'}],
  patch: {file: 'parse.mjs', report: 'CSV-01: публічні тести пройдено'}, inbox: []
}
export const bad = {...good, patch: {file: 'parse.mjs'}, inbox: []}

export function check(job, {rules, patch, inbox}) {
  if (!rules.some(r => r.field === 'report') ||
      rules.some(r => !r.owner?.trim() || !r.field?.trim() || r.enforcement !== 'ci-block'))
    return {ok: false, reason: `Правил: ${rules.length}. Потрібні контроль звіту, власник і блокування CI.`}
  const missing = rules.filter(({field}) => !Object.hasOwn(patch, field) ||
    typeof patch[field] !== 'string' || !patch[field].trim())
  for (const {owner, field} of missing)
    inbox.push({to: owner, run: job.run, message: 'Бракує ' + field})
  return {ok: !missing.length, reason: `Порушень: ${missing.length}/${rules.length}.` +
    missing.map(r => ` CI блокує патч без ${r.field}. Сигнал отримує ${r.owner}.`).join('')}
}
