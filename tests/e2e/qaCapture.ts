import type { Page } from '@playwright/test'
import { mkdir,writeFile } from 'node:fs/promises'
import { readPrimarySave } from './scene01-helper'

const captured = new Set<number>()
export async function captureEntry(page:Page,chapter:number) {
  if (process.env.ARCHIVE_CAPTURE_QA!=='1' || captured.has(chapter)) return
  await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
  const save = await readPrimarySave(page)
  if (!save.deliveredEvents.includes('TA-V13-CAMPAIGN') || save.cloudRegistrationRequest) throw Error('Invalid capture')
  delete save.replayEntries
  const entry = {chapter, capturedAt:await page.evaluate(()=>Date.now()), save}
  await mkdir('dist-ssr/qa-entries',{recursive:true})
  await writeFile('dist-ssr/qa-entries/'+chapter+'.json',JSON.stringify(entry))
  captured.add(chapter)
}
