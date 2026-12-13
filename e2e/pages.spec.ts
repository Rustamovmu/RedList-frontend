/**
 * Information pages and SEO (PLAN §4 "Other pages", "SEO"). Desktop and 360px.
 * All species are SYNTHETIC fixtures.
 */
import { expect, type Page, test } from '@playwright/test';

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, `horizontal overflow on ${page.url()}`).toBeLessThanOrEqual(0);
}

const PAGES: Array<[string, string]> = [
  ['/about', 'About Wildward'],
  ['/methodology', 'How we source facts'],
  ['/sources', 'Sources'],
  ['/credits', 'Photo credits'],
  ['/privacy', 'Privacy'],
  ['/terms', 'Terms of use'],
];

test('information pages render with one h1, a canonical URL, and no overflow; footer and nav links reach them', async ({ page }) => {
  for (const [path, h1] of PAGES) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path}$`));
    await expectNoHorizontalOverflow(page);
  }
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Methodology' }).click();
  await expect(page).toHaveURL(/\/methodology$/);
});

test('the sources page lists cited sources with the species that cite them', async ({ page }) => {
  await page.goto('/sources');
  const fixture = page.getByRole('listitem').filter({ hasText: 'SYNTHETIC fixture source' });
  await expect(fixture).toContainText('Cited by:');
  await expect(fixture.getByRole('link', { name: 'Captive example lizard (fixture)' })).toHaveAttribute('href', '/species/fictus-captivus');
  await expect(page.getByText('Used for country, sea and ocean boundaries').first()).toBeVisible();
});

test('the Wildward logo, in the header or the footer, leads to the home hero, also from the home page itself (D-056)', async ({ page }) => {
  const toBottom = () => page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const scrollY = () => page.evaluate(() => window.scrollY);
  const headerLogo = page.getByRole('banner').getByRole('link', { name: 'Wildward', exact: true });
  const footerLogo = page.getByRole('contentinfo').getByRole('link', { name: 'Wildward', exact: true });

  await page.goto('/');
  for (const logo of [footerLogo, headerLogo]) {
    await toBottom();
    await expect.poll(scrollY).toBeGreaterThan(0);
    await logo.click();
    await expect.poll(scrollY, { timeout: 5000 }).toBe(0);
    await expect(page).toHaveURL(/\/$/);
    await expect(headerLogo).toBeFocused();
  }

  await page.goto('/species');
  await toBottom();
  await footerLogo.click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
});

test('the compare counter keeps clear of the logo, with no horizontal overflow (D-059)', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('wildward:compare', JSON.stringify(['fictus-exemplaris', 'fictus-regionalis'])));
  await page.goto('/about');
  const counter = page.getByRole('banner').getByRole('link', { name: /Comparing\s+2 of 3/ });
  await expect(counter).toBeVisible();
  const [logo, count] = await Promise.all([page.getByRole('banner').getByRole('link', { name: 'Wildward' }).boundingBox(), counter.boundingBox()]);
  expect(logo).not.toBeNull();
  expect(count).not.toBeNull();
  expect(count!.x - (logo!.x + logo!.width)).toBeGreaterThanOrEqual(12);
  await expectNoHorizontalOverflow(page);
});

test('the home page leads with the ways in: threatened species and animal groups before the showcase sections (D-075)', async ({ page }) => {
  await page.goto('/');
  const headings = await page.locator('main h2').allTextContents();
  const at = (name: string) => headings.findIndex((h) => h.trim() === name);
  expect(headings).not.toContain('Meet the animals'); // the photo strip (D-067) is gone
  expect(at('Threatened species in this catalogue')).toBeGreaterThanOrEqual(0);
  expect(at('Threatened species in this catalogue')).toBeLessThan(at('Browse by animal group'));
  expect(at('Browse by animal group')).toBeLessThan(at('How we source facts'));
  expect(at('How we source facts')).toBeLessThan(at('Find a credible way to help'));
  // "How we source facts" holds its three rules and no species cards.
  const how = page.locator('section[aria-labelledby="how"]');
  await expect(how.getByRole('heading', { level: 3 })).toHaveText(['Sourced', 'Measured', 'Reviewed']);
  await expectNoHorizontalOverflow(page);
});

test('the home page says how many species in this catalogue are threatened, overall and per animal group (D-076)', async ({ page }) => {
  await page.goto('/');
  const band = page.locator('section[aria-labelledby="threatened-band-h"]');
  // Fixtures: 6 published species; the mammal (EN) and the reptile (CR) are threatened.
  await expect(band.getByRole('heading', { level: 2 })).toHaveText('2 species are threatened with extinction');
  await expect(band).toContainText('That is 33% of the 6 species in this catalogue.');
  await expect(band).toContainText('These are not totals for the world.');
  // One tile per group with species, the share threatened in its name, linking to that group's threatened species.
  await expect(band.getByRole('listitem')).toHaveCount(6);
  const mammals = band.getByRole('link', { name: 'Mammals 100%, 1 of 1 mammals in this catalogue is threatened.' });
  await expect(mammals).toHaveAttribute('href', '/species?group=mammal&category=CR&category=EN&category=VU&sort=status');
  // The bird is VU only in a regional assessment; its headline (global) category is LC.
  await expect(band.getByRole('link', { name: 'Birds 0%, 0 of 1 birds in this catalogue are threatened.' })).toBeVisible();
  // D-081: each silhouette is the outline of a cut-out photograph, served from our own domain; on hover or focus the
  // photograph builds up inside it from the bottom and the tile names the species. Keyboard focus works in both
  // projects (the 360 px one is a touch device, without hover).
  const reptiles = band.getByRole('link', { name: 'Reptiles 100%, 1 of 1 reptiles in this catalogue is threatened. Pictured: Komodo dragon.' });
  const outline = reptiles.locator('span[aria-hidden].bg-band-ink');
  const photo = reptiles.locator('img[alt=""][src="/band-animals/reptile.webp"]');
  const caption = reptiles.locator('span[aria-hidden]', { hasText: 'Komodo dragon' });
  await expect(outline).toHaveCSS('mask-image', /\/band-animals\/reptile\.webp/);
  await expect(photo).toHaveCSS('clip-path', 'inset(100% 0px 0px)');
  await expect(caption).toHaveCSS('opacity', '0');
  await reptiles.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(reptiles).toBeFocused();
  await expect(photo).toHaveCSS('clip-path', 'inset(0px)');
  await expect(caption).toHaveCSS('opacity', '1');
  await expect(outline).toHaveCSS('opacity', '0');
  // The outline and the photograph share one box with the file's own shape, so the photo fills the outline exactly.
  const [o, p] = await Promise.all([outline.boundingBox(), photo.boundingBox()]);
  expect(o && p && [o.x, o.y, o.width, o.height]).toEqual(p && [p.x, p.y, p.width, p.height]);
  expect(p && Math.abs(p.width / p.height - 640 / 151)).toBeLessThan(0.03);
  await expect(band.getByRole('link', { name: 'Take action' })).toHaveAttribute('href', '/support');
  await expectNoHorizontalOverflow(page);

  // The photographers, licences and sources of the band's animals are listed on /credits, with the change made.
  await page.goto('/credits');
  const animals = page.locator('section[aria-labelledby="band-animals-h"]');
  await expect(animals.getByRole('listitem')).toHaveCount(11);
  await expect(animals.getByRole('listitem').filter({ hasText: 'Varanus komodoensis' })).toContainText('Midori · CC BY-SA 3.0 · Source · Background removed, resized');
  await expect(animals.getByRole('link', { name: 'CC BY-SA 3.0' }).first()).toHaveAttribute('href', 'https://creativecommons.org/licenses/by-sa/3.0/');
});

test('Explore, Map and Compare show their tool in the first screen, under a compact picture header (D-073)', async ({ page }, testInfo) => {
  // On a desktop the tool starts in the top 70% of the screen (the tall header of D-053 put it near 86% at 1280 × 800).
  // A phone's header holds the search itself, so there the tool only has to start within the first screen.
  const height = page.viewportSize()!.height * (testInfo.project.name === 'desktop' ? 0.7 : 1);
  const tops: Array<[string, () => Promise<{ y: number } | null>]> = [
    ['/species', () => page.getByRole('status').filter({ hasText: 'species in this catalogue match' }).boundingBox()],
    ['/map', () => page.getByTestId('map-canvas').boundingBox()],
    ['/compare?species=fictus-regionalis,fictus-captivus', () => page.getByRole('link', { name: 'Regional example bird (fixture)' }).filter({ visible: true }).boundingBox()],
  ];
  for (const [path, box] of tops) {
    await page.goto(path);
    // The header picture is still there (D-048, D-050, D-051).
    await expect(page.locator('main header img')).toBeVisible();
    const b = await box();
    expect(b, path).not.toBeNull();
    expect(b!.y, `${path}: the tool starts in the first screen`).toBeLessThan(height);
    await expectNoHorizontalOverflow(page);
  }
});

test('the photo credits page gives each photo its creator, licence deed and species, linked from the footer (D-055)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Photo credits' }).click();
  await expect(page).toHaveURL(/\/credits$/);
  const lizard = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'Captive example lizard (fixture)' }) });
  await expect(lizard).toContainText('Synthetic test pattern (generated, not a photograph), CC0');
  await expect(lizard.getByRole('link', { name: 'CC0' })).toHaveAttribute('href', 'https://creativecommons.org/publicdomain/zero/1.0/');
  await expect(lizard.getByRole('link', { name: 'CC0' })).toHaveAttribute('rel', /noopener noreferrer/);
  // Species without a photo are not listed.
  await expect(page.getByRole('link', { name: 'Example reef fish (fixture)' })).toHaveCount(0);
});

test('sitemap.xml lists published species and regions only; robots.txt keeps staff and API out', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/species/fictus-captivus</loc>');
  expect(sitemap).toContain('/methodology</loc>');
  expect(sitemap).toContain('/credits</loc>');
  expect(sitemap).toContain('/regions/kenya</loc>');
  expect(sitemap).not.toContain('/regions/peru</loc>'); // only the location-hidden species lives there
  expect(sitemap).not.toContain('/admin');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/Disallow: \/admin/);
  expect(robots).toMatch(/Disallow: \/api\//);
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
});

test('a profile carries Open Graph tags with its licensed photo, and valid Taxon structured data', async ({ page }) => {
  await page.goto('/species/fictus-captivus');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Captive example lizard \(fixture\)/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/api\/v1\/media\/[a-f0-9]{64}\/1280\.webp$/);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /Generated test pattern/);
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const data = blocks.flatMap((b) => JSON.parse(b) as Array<{ '@type': string; name?: string; taxonRank?: string }>);
  const taxon = data.find((d) => d['@type'] === 'Taxon');
  expect(taxon).toMatchObject({ name: 'Fictus captivus', taxonRank: 'species' });
  expect(data.some((d) => d['@type'] === 'BreadcrumbList')).toBe(true);
});
