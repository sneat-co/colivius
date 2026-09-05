import { expect, test } from '@playwright/test';

test('form-first household creation preserves the draft before sign-in', async ({
  page,
}) => {
  await page.goto('/new-household');
  await page.getByLabel('Household name').fill('12 Oak Street');
  await page.getByRole('button', { name: 'Continue to sign in' }).click();
  await page.waitForURL(/\/login/);
  await expect(
    page.getByText('Sign in to create your household'),
  ).toBeVisible();
  await page.goto('/new-household');
  await expect(page.getByLabel('Household name')).toHaveValue('12 Oak Street');
});

test('join CTA gives a truthful invitation next step', async ({ page }) => {
  await page.goto('/join');
  await expect(
    page.getByRole('heading', { name: 'Open your invitation' }),
  ).toBeVisible();
  await expect(
    page.getByText('Ask a housemate to send you the Colivius invitation link.'),
  ).toBeVisible();
});
