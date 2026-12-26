import { test, expect } from '@playwright/test';

test('AccessAudit full auth, SoD snapshot evaluation, reload persistence, and revocation', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Username').fill('admin');
  await page.getByLabel('Password').fill('AdminPass#2026');
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.getByText('Privilege Review Campaign')).toBeVisible();

  const principal = `e2e-${Date.now()}@corp.local`;
  await page.getByLabel('Principal Email').fill(principal);
  await page.getByLabel('System').fill('ERP-Test');
  await page.getByLabel('Roles').fill('CREATE_VENDOR,APPROVE_PAYMENT');
  await page.getByLabel('Days Inactive').fill('15');
  await page.getByRole('button', { name: 'Evaluate Snapshot' }).click();

  await expect(page.getByText(`Evaluated ${principal}: risk=SOD_CONFLICT.`)).toBeVisible();
  await expect(page.locator('tr', { hasText: principal })).toContainText('SOD_CONFLICT');

  await page.reload();
  await expect(page.locator('tr', { hasText: principal })).toContainText('SOD_CONFLICT');

  await page.locator('tr', { hasText: principal }).getByRole('button', { name: 'Revoke' }).click();
  await expect(page.getByText(/Revoked SOD_CONFLICT access for identity #/)).toBeVisible();
  await expect(page.locator('tr', { hasText: principal })).toContainText('REVOKED');
});
