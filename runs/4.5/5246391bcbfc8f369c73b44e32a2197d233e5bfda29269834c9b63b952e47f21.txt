import { chromium } from 'playwright-chromium'
import { isDeepStrictEqual as equal } from 'node:util'
import { parse } from '../parse.mjs'

export const good = { line: '007,"Київ, центр",', expected: ['007','Київ, центр',''], hidden: 0 }
export const bad = { ...good, hidden: 2 }

// Синтетична сторінка використовує справжній парсер через міст Node, без сервера.
async function importRow({line, hidden}) {
  const browser = await chromium.launch({headless:true})
  try {
    const page = await browser.newPage()
    await page.exposeFunction('parseCSV', parse)
    await page.setContent(`<input type=file><table></table><script>
      document.querySelector('input').onchange = async event => {
        const fields = await parseCSV(await event.target.files[0].text())
        const row = document.querySelector('table').insertRow()
        fields.forEach((value,i) => {
          const cell = row.insertCell()
          cell.textContent = value
          cell.hidden = i + 1 === ${Number(hidden)}
        })
      }
    </script>`)
    await page.locator('input').setInputFiles({name:'row.csv',mimeType:'text/csv',buffer:Buffer.from(line)})
    await page.locator('tr').waitFor({state:'attached',timeout:3000})
    return await page.locator('td:visible').allTextContents()
  } finally { await browser.close() }
}

export async function check(job, data) {
  const fields = parse(data.line)
  const cells = await importRow(data)
  const unit = equal(fields,data.expected)
  const ui = equal(cells,data.expected)
  return {ok:unit && ui, reason:`Парсер ${unit?'✓':'✗'} (${fields.length}), таблиця ${ui?'✓':'✗'} · видно ${cells.length} із ${data.expected.length} полів`}
}
