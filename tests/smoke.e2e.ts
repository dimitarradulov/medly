import { test } from '@e2e-dev/mobile';
import { expect } from 'e2e';

test('home screen renders core content', async ({ app, screen }) => {
  await app.open();
  await expect(screen.getByText('GET STARTED')).toBeVisible();
  await expect(screen.getByText('Try editing')).toBeVisible();
});

test('navigates to Explore tab and expands File-based routing', async ({ app, screen }) => {
  await app.open();
  await screen.getByText('Explore').tap();
  await screen.getByText('File-based routing', { exact: false }).tap();
  await expect(screen.getByText('This app has two screens', { exact: false })).toBeVisible();
});
