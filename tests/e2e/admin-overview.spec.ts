import { expect, test } from '@playwright/test'

test('administration requires an explicit sign in', {tag:'@production'}, async ({page})=>{
 await page.goto('/admin')
 await expect(page.getByRole('heading',{name:'TheArchive Administration'})).toBeVisible()
 await expect(page.getByRole('heading',{name:'Administrator sign in'})).toBeVisible()
 await expect(page.getByLabel('Email')).toBeVisible()
 await expect(page.getByLabel('Password')).toBeVisible()
 await expect(page.getByText('Unique player identities')).toHaveCount(0)
})
