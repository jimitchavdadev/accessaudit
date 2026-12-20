import { test, expect } from '@playwright/test';

test('AccessAudit evaluates identity snapshot and flags excessive privilege', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'AccessAudit' })).toBeVisible();
  await expect(page.getByText('Privilege Review Campaign')).toBeVisible();

  await page.getByRole('button', { name: 'Evaluate Snapshot' }).click();
  await expect(page.getByText('Evaluated m.ross@corp.local: risk=EXCESSIVE.')).toBeVisible();
});
