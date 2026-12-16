import { chromium } from 'playwright-chromium'
import { parse } from '../parse.mjs'

export const good = {line:'001,"Місто, тест"', widths:[1024,320], minWidth:0}
export const bad = {...good, minWidth:400}

// Лише довірений макет і синтетичний CSV. Контекст без мережі, ключів і
// еталонів не замінює системну ізоляцію для виконання чужого коду.
async function measure({line,widths,minWidth}) {
  const browser = await chromium.launch({headless:true})
  try {
    const context = await browser.newContext({offline:true,serviceWorkers:'block'})
    await context.route('**/*',route=>route.abort())
    const page = await context.newPage()
    await page.setContent(`<style>
      main {display:flex;align-items:center;gap:12px;min-width:${Number(minWidth)}px}
      output {flex:1;overflow-wrap:anywhere}
      button {flex:none;padding:10px}
    </style><main><output></output><button>Імпортувати</button></main>`)
    await page.locator('output').evaluate((el,text)=>el.textContent=text,parse(line).join(' · '))
    const results = []
    for (const width of widths) {
      await page.setViewportSize({width,height:640})
      const box = await page.locator('button').boundingBox()
      results.push({width,box})
    }
    return results
  } finally { await browser.close() }
}

export async function check(job,data) {
  const views = await measure(data)
  for (const {width,box} of views) {
    if (!box) return {ok:false,reason:`Кнопку не видно при ${width} px`}
    const overflow = Math.ceil(Math.max(-box.x,box.x+box.width-width,-box.y,box.y+box.height-640))
    if (overflow>0) return {ok:false,reason:`Екран ${width} px · кнопка виходить за межі на ${overflow} px`}
  }
  const ok = views.some(v=>v.width<=375)
  return {ok,reason:ok ? `Кнопка в межах екрана при ${data.widths.join(', ')} px` : `Переглядів ${views.length}, вузьких 0`}
}
