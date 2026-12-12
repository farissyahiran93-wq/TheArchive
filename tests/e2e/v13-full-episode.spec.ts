import { test } from '@playwright/test'
import { playV13Episode1 } from './v13-episode1-helper'

test('V13 complete Episode 01 through actual calls', {tag:'@production'}, async ({page})=>{
 test.setTimeout(900000)
 await playV13Episode1(page)
})
