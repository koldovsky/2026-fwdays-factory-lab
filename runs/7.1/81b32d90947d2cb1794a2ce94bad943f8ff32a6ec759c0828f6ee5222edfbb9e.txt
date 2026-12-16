// Модель довіряє повноті переліку шляхів і текстових змін. Злиття не виконує.
export const good = [{path:'labels/uk.txt',text:'Імпортувати адресу'}]
export const bad = [...good,{path:'db/migrations/02.sql',text:'ALTER TABLE addresses ADD city TEXT'}]

function classify({path,text}) {
  if (typeof path !== 'string' || typeof text !== 'string' ||
      /(^|\/)\.\.?\/|\\|^\/|(^|\/)(\.github|secrets)\//i.test(path)) return 2
  if (/(^|\/)(migrations?|schema)(\/|\.)|\.sql$/i.test(path) ||
      /\b(alter|drop|create)\s+(table|index|schema)\b/i.test(text)) return 1
  return /^labels\/[a-z-]+\.txt$/.test(path) && /^[\p{L}\p{M}0-9 ,.?!’'-]+$/u.test(text) ? 0 : 1
}

export function check(job, patch) {
  const levels = patch.map(classify)
  const strictest = levels.length ? Math.max(...levels) : 2
  const mode = ['автозлиття','ручне рев’ю','заборона'][strictest]
  return {ok:strictest === 0, reason:`Змін: ${levels.length}, режим: ${mode}, причина: ${patch[levels.indexOf(strictest)]?.path ?? 'немає шляху'}`}
}
