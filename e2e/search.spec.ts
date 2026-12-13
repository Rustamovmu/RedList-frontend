/**
 * D-074: search that ranks the best match first, finds plurals, offers "did you mean" for misspellings, and suggests
 * species while typing: in the Explore search box on every screen, and in the header's search panel from md up.
 * Synthetic fixtures only (fictus-*).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

test('Explore suggests species while typing; the arrow keys and Enter open one', async ({ page }) => {
  await page.goto('/species');
  const box = page.getByRole('combobox', { name: 'Search names' });
  await box.fill('regional');
  const option = page.getByRole('option', { name: /Regional example bird \(fixture\)/ });
  await expect(option).toBeVisible();
  await expect(box).toHaveAttribute('aria-expanded', 'true');
  await expectNoHorizontalOverflow(page);
  await box.press('ArrowDown');
  await expect(option).toHaveAttribute('aria-selected', 'true');
  await expect(box).toHaveAttribute('aria-activedescendant', (await option.getAttribute('id'))!);
  await box.press('Enter');
  await expect(page).toHaveURL(/\/species\/fictus-regionalis$/);
});

test('Escape closes the suggestions, and Enter with none chosen submits the search with the form', async ({ page }) => {
  await page.goto('/species');
  const box = page.getByRole('combobox', { name: 'Search names' });
  await box.fill('lizards');
  await expect(page.getByRole('option', { name: /Captive example lizard/ })).toBeVisible();
  await box.press('Escape');
  await expect(box).toHaveAttribute('aria-expanded', 'false');
  await expect(box).toHaveValue('lizards');
  await box.press('Enter');
  // A plural finds its singular (English stems).
  await expect(page).toHaveURL(/\/species\?q=lizards/);
  await expect(page.getByRole('status')).toHaveText('1 species in this catalogue match');
  await expect(page.getByRole('combobox', { name: 'Search names' })).toHaveValue('lizards');
});

test('a misspelling that matches nothing offers the closest published names', async ({ page }) => {
  await page.goto('/species?q=rgionalis');
  const dym = page.getByTestId('did-you-mean');
  await expect(dym).toContainText('Did you mean');
  await dym.getByRole('link', { name: 'Regional example bird (fixture)' }).click();
  await expect(page).toHaveURL(/\/species\/fictus-regionalis$/);
});

test('the header search panel suggests, searches and closes with Escape (md and up; phones use Explore)', async ({ page }, testInfo) => {
  await page.goto('/about');
  const trigger = page.getByRole('button', { name: 'Search species' });
  if (testInfo.project.name !== 'desktop') {
    // No room in the phone header (measured at 360 px): the Explore box above suggests species instead.
    await expect(trigger).toBeHidden();
    await expectNoHorizontalOverflow(page);
    return;
  }
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Search species' });
  await expect(dialog).toBeVisible();
  const box = dialog.getByRole('combobox', { name: 'Search species by name' });
  await expect(box).toBeFocused();
  await box.fill('captive');
  await expect(dialog.getByRole('option', { name: /Captive example lizard \(fixture\)/ })).toBeVisible();

  // The open panel passes axe like the pages do (release.spec.ts).
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  // "/" opens it again from outside a text field; Enter without a choice shows every match on Explore.
  await page.keyboard.press('/');
  await expect(dialog).toBeVisible();
  await box.fill('fictus');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/species\?q=fictus$/);
  await expect(page.getByRole('status')).toHaveText('6 species in this catalogue match');
  await expect(dialog).toBeHidden();
});
