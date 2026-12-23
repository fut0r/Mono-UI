import { expect, test } from '@playwright/test'

test('release history links each change summary to its own GitHub release in both languages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 })
  for (const lang of ['', '/ar']) {
    await page.goto(lang + '/releases/')
    const main = page.locator('main')
    const notes = main.locator('.prose > h2[id^="v1-"]')
    const tags = ['v1.0.2', 'v1.0.1', 'v1.0.0']
    await expect(notes).toHaveCount(tags.length)
    for (const [index, tag] of tags.entries()) {
      const heading = notes.nth(index)
      const id = tag.replaceAll('.', '-')
      await expect(heading).toHaveAttribute('id', id)
      await expect(heading).toContainText(tag)
      await expect(main.locator(`.contents a[href="#${id}"]`)).toHaveCount(1)
      const entry = main.locator(`#${id} + ul`)
      await expect(entry).toContainText(lang ? /\p{Script=Arabic}/u : /[a-z]/)
      const github = main.locator(`#${id} + ul + p a`)
      await expect(github).toHaveAttribute(
        'href',
        'https://github.com/fut0r/Mono-UI/releases/tag/' + tag,
      )
      await expect(github).toContainText(tag)
    }
    await expect(main.locator(`a[href="${lang}/installation/#components"]`)).toBeVisible()
    await expect(main.locator(`a[href="${lang}/#demo"]`)).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1)
  }
})
