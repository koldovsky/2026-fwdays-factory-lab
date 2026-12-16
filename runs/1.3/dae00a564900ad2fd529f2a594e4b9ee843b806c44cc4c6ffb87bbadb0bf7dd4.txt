export const good = {kind:'text', reviewer:'Ірина', rollback:[]}
export const bad = {kind:'migration', reviewer:'Ірина', rollback:[],
  rehearsal:{before:150, after:150, errors:0}}

// Клас зміни й звіт надає планувальник. Реальну міграцію та відкат не виконуємо.
const filled = s => typeof s === 'string' && s.trim().length > 0
export function check(job, {kind, reviewer, rehearsal:r, rollback}) {
  const missing = []
  if (!filled(reviewer)) missing.push('перегляд')
  if (kind === 'migration') {
    if (!(Number.isSafeInteger(r?.before) && r.before > 0 &&
          r.after === r.before && r.errors === 0)) missing.push('успішна репетиція')
    if (!Array.isArray(rollback) || !rollback.length || !Array.from(rollback).every(filled))
      missing.push('план відкату')
  } else if (kind !== 'text') missing.push('відомий тип зміни')
  return {ok: !missing.length, reason: `${job.id} · ${kind}, невиконаних умов ${missing.length} — ${missing.join(', ') || 'перегляд підтверджено'}`}
}
