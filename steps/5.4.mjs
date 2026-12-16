import {createHash} from 'node:crypto'
const sha = data => createHash('sha256').update(data).digest('hex')

// Модель отримує повний diff і підтверджені рев’ю від CI, Git не викликає.
const rules = [
  [/(^|\/)(\.github|\.circleci|ci|\.gitlab-ci\.ya?ml|Jenkinsfile)(\/|$)/i, 'ops'],
  [/(^|\/)(\.git\/hooks|\.githooks|hooks|\.husky)(\/|$)/i, 'hooks-owner'],
  [/(^|\/)(package(-lock)?\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?)$/i, 'deps']
]
const patch = [{path:'parse.mjs', hash:'50df2ed99ebe3ad46a6cdea7a8ad9183112300ee7bb9beff6bf21406c6d82c84'},
  {path:'package.json', diff:'- csv-lib@1.0.0\n+ csv-lib@1.1.0'}]
export const good = {author:'ira', patch, reviews:[
  {by:'deps', digest:sha(JSON.stringify(patch)), approved:true}
]}
export const bad = {...good, reviews:[]}

export function check(job, {author, patch, reviews}) {
  const digest = sha(JSON.stringify(patch))
  const missing = []
  for (const {path, oldPath} of patch) {
    for (const name of [path, ...(oldPath ? [oldPath] : [])]) {
      if (!name || /\\|(^|\/)\.{1,2}(\/|$)|^\//.test(name))
        return {ok:false, reason:'Некоректний шлях: '+name}
      for (const [pattern, owner] of rules)
        if (pattern.test(name) && !reviews.some(r => r.by === owner && owner !== author &&
          r.approved === true && r.digest === digest)) missing.push(name+' → '+owner)
    }
  }
  return {ok:!!author && patch.length > 0 && !missing.length,
    reason:`Файлів: ${patch.length}, бракує погоджень: ${missing.length} ${missing.join(', ')}`.trim()}
}
