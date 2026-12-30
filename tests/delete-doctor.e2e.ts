import { test } from '@e2e-dev/mobile';
import { expect } from 'e2e';

test.describe('delete doctor', () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/?reset=true');
  });

  test.afterEach(async ({ app }) => {
    await app.open('/?reset=true');
  });

  const homeTitle = 'Моите лекари';
  const firstDoctorCardLabel = 'д-р Николай Стоянов, Дерматолог';
  const targetDoctorName = 'д-р Елена Димитрова';
  const targetDoctorCardLabel = 'д-р Елена Димитрова, Зъболекар';
  const thirdDoctorCardLabel = 'д-р Иван Георгиев, Кардиолог';
  const deleteButtonLabel = 'Изтрий лекаря';
  const dialogTitle = 'Изтриване на лекар';
  const dialogMessage = `Сигурни ли сте, че искате да изтриете ${targetDoctorName}?`;

  test('cancels deleting a doctor when dismissing the confirmation dialog', async ({ screen }) => {
    const targetCard = screen.getByRole('button', targetDoctorCardLabel);
    await targetCard.waitFor();
    await targetCard.tap();

    const deleteButton = screen.getByRole('button', deleteButtonLabel);
    await screen.scrollUntilVisible(deleteButton, { direction: 'down' });
    await deleteButton.waitFor();

    await deleteButton.tap();
    const title = screen.getByText(dialogTitle);
    await title.waitFor();
    await screen.getByRole('button', 'Отказ').tap();
    await title.waitFor({ state: 'hidden' });

    await expect(screen.getByText(targetDoctorName)).toBeVisible();
    await expect(deleteButton).toBeVisible();
  });

  test('deletes a doctor after confirming the dialog and returns to the home screen', async ({
    screen,
  }) => {
    const targetCard = screen.getByRole('button', targetDoctorCardLabel);
    await targetCard.waitFor();
    await targetCard.tap();

    const deleteButton = screen.getByRole('button', deleteButtonLabel);
    await screen.scrollUntilVisible(deleteButton, { direction: 'down' });
    await deleteButton.waitFor();

    await deleteButton.tap();
    await screen.getByText(dialogMessage).waitFor();
    await screen.getByRole('button', 'Изтрий').tap();
    await screen.getByText(homeTitle).waitFor();

    await expect(screen.getByText(homeTitle)).toBeVisible();
    await expect(screen.getByRole('button', targetDoctorCardLabel)).toHaveCount(0);
    await expect(screen.getByRole('button', firstDoctorCardLabel)).toBeVisible();
    await expect(screen.getByRole('button', thirdDoctorCardLabel)).toBeVisible();
  });

  test('persists doctor deletion after reopening the app', async ({ app, screen }) => {
    const targetCard = screen.getByRole('button', targetDoctorCardLabel);
    await targetCard.waitFor();
    await targetCard.tap();

    const deleteButton = screen.getByRole('button', deleteButtonLabel);
    await screen.scrollUntilVisible(deleteButton, { direction: 'down' });
    await deleteButton.waitFor();

    await deleteButton.tap();
    const confirmButton = screen.getByRole('button', 'Изтрий');
    await confirmButton.waitFor();
    await confirmButton.tap();
    await screen.getByText(homeTitle).waitFor();
    await screen.getByRole('button', targetDoctorCardLabel).waitFor({ state: 'hidden' });

    await app.restart();
    await app.open();
    await screen.getByText(homeTitle).waitFor();

    await expect(screen.getByRole('button', targetDoctorCardLabel)).toHaveCount(0);
    await expect(screen.getByRole('button', firstDoctorCardLabel)).toBeVisible();
  });
});
