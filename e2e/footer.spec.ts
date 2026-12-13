/**
 * The footer (D-084): three columns after the owner's reference. Its species search leads to Explore, the pages that
 * show our sources and methods sit in one row or one stack (never a lone pill on a second row), and the seal around the logo keeps
 * the link's name "Wildward". Species are SYNTHETIC fixtures (Fictus …).
 */
import { expect, test } from '@playwright/test';

test('the footer search finds species on Explore (D-084)', async ({ page }) => {
  await page.goto('/about');
  const search = page.getByRole('contentinfo').getByRole('search', { name: 'Find an animal to help' });
  await search.getByRole('searchbox', { name: 'Species name' }).fill('fictus');
  await search.getByRole('button', { name: 'Find species' }).click();
  await expect(page).toHaveURL(/\/species\?q=fictus$/);
  await expect(page.getByRole('status')).toHaveText('6 species in this catalogue match');
});

test('the footer shows our sources and methods in one row or one stack, and its logo is still named Wildward (D-084)', async ({ page }) => {
  await page.goto('/about');
  const footer = page.getByRole('contentinfo');
  const proof = footer.getByRole('navigation', { name: 'Our sources and methods' }).getByRole('link');
  await expect(proof).toHaveText(['Methodology', 'Sources', 'Photo credits']);
  const rows = await proof.evaluateAll((links) => new Set(links.map((l) => Math.round(l.getBoundingClientRect().top))).size);
  expect([1, 3], 'the three links share one row or take one row each').toContain(rows);
  await expect(footer.getByRole('link', { name: 'Wildward', exact: true })).toBeVisible();
});
