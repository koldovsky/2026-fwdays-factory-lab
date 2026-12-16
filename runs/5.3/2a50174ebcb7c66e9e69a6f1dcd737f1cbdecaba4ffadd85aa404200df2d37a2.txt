// Модель довіряє ідентичностям із журналу рев’ю, підписів не перевіряє.
export const good = {author:'ira', approval:{
  reviewer:'taras', decision:'approve', id:'CSV-01', sha:'50df2ed99ebe3ad46a6cdea7a8ad9183112300ee7bb9beff6bf21406c6d82c84'
}}
export const bad = {...good, approval:{...good.approval, reviewer:'ira', sha:'0'.repeat(64)}}

export function check(job, {author, approval:a}) {
  const valid = s => typeof s === 'string' && /^[a-z0-9_-]+$/.test(s)
  const independent = valid(author) && valid(a?.reviewer) && author !== a.reviewer
  const current = a?.sha === job.sha && a?.id === job.id
  const ok = independent && current && a?.decision === 'approve'
  return {ok, reason:`Незалежне рев’ю: ${independent ? 'так':'ні'}, завдання й SHA збігаються: ${current ? 'так':'ні'}, рішення: ${a?.decision ?? 'немає'}`}
}
