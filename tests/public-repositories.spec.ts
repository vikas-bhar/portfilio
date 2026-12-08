import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { defaultContent } from '../src/data/portfolio';

test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('shows all exact public source links and honestly labeled Vercel destinations without duplicating case studies', async ({
  page,
}) => {
  const archive = page.getByRole('region', { name: 'Public repositories & demos' });
  await expect(archive).toBeAttached();
  await expect(page.locator('#repository-list > li')).toHaveCount(12);
  await expect(page.locator('#project-grid article')).toHaveCount(11);
  for (const repository of defaultContent.publicRepositories) {
    const source = archive.getByRole('link', {
      name: `GitHub repository: ${repository.name}`,
      exact: true,
    });
    await expect(source).toHaveAttribute('href', repository.url);
    await expect(source).toHaveAttribute('target', '_blank');
    await expect(source).toHaveAttribute('rel', 'noopener noreferrer');
    if (repository.demo.availability !== 'unavailable') {
      await expect(
        archive.getByRole('link', {
          name: `${repository.demo.availability === 'verified' ? 'Vercel demo' : 'Unverified Vercel demo'}: ${repository.name}`,
          exact: true,
        }),
      ).toHaveAttribute('href', repository.demo.url);
    }
  }
  await expect(archive.getByText('README only', { exact: true })).toHaveCount(2);
  await expect(archive.getByText('Empty repository', { exact: true })).toHaveCount(1);
  const chess = page
    .locator('#repository-list > li')
    .filter({ has: page.getByRole('heading', { name: 'chess', exact: true }) });
  await chess.locator('summary').click();
  await expect(chess.getByRole('link', { name: 'Unverified Vercel demo: chess' })).toHaveText(
    'Demo · unverified',
  );
  await expect(chess.getByText(/No Production Deployment/)).toBeVisible();
  await expect(
    page.getByRole('article', { name: /Rasa by Gulab/ }).getByRole('link', { name: /^GitHub:/ }),
  ).toHaveAttribute('href', 'https://github.com/vikas-bhar/RASA-by-Gulab');
  await expect(
    page
      .getByRole('article', { name: 'Rahat Hospital & Research Centre' })
      .getByRole('link', { name: /^Live Demo:/ }),
  ).toHaveAttribute('href', 'https://rahat-hospital-reserch-centre-w9oe.vercel.app/');
});

test('searches and resets the source index independently of project filters using mouse and keyboard', async ({
  page,
}) => {
  const search = page.getByRole('searchbox', { name: 'Search public repositories' });
  await page.getByRole('button', { name: /^Featured/ }).click();
  await expect(page.locator('#project-grid article')).toHaveCount(4);
  await search.fill('  sKiLlPaTh  TypeScript  ');
  await expect(page.locator('#repository-list > li')).toHaveCount(1);
  await expect(page.locator('#repository-count')).toHaveText('1 of 12 public repositories');
  await expect(page.getByRole('heading', { name: 'learn-skill-', exact: true })).toBeVisible();
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(page.locator('#repository-list > li')).toHaveCount(12);
  await search.fill('no-such-repository');
  await expect(page.locator('#repository-list > li')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset repository search', exact: true }).click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(page.locator('#repository-list > li')).toHaveCount(12);
  await expect(page.locator('#project-grid article')).toHaveCount(4);
});

test('keeps the source index accessible in both themes and within the viewport with expanded evidence', async ({
  page,
}, testInfo) => {
  const archive = page.locator('.repository-archive');
  const row = page.locator('#repository-list > li').first();
  await row.locator('summary').click();
  for (const theme of ['dark', 'light']) {
    await page.evaluate((value) => (document.documentElement.dataset.theme = value), theme);
    await archive.scrollIntoViewIfNeeded();
    const scan = await new AxeBuilder({ page })
      .include('.repository-archive')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(scan.violations).toEqual([]);
    await archive.screenshot({
      path: `test-results/public-repositories-${theme}-${testInfo.project.name}.png`,
    });
  }
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    for (const card of await page.locator('#repository-list > li').all()) {
      const bounds = await card.boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
    }
  }
});
