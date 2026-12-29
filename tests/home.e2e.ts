import { test } from '@e2e-dev/mobile';
import { expect } from 'e2e';

test.describe('home screen', () => {
  const title = 'Моите лекари';

  test('renders mock doctors with all required details', async ({ app, screen }) => {
    await app.open();

    await expect(screen.getByText(title)).toBeVisible();
    await expect(screen.getByRole('button', 'Добави лекар')).toBeVisible();

    await expect(screen.getByTestId('doctor-card-1')).toBeVisible();
    await expect(screen.getByRole('button', 'д-р Николай Стоянов, Дерматолог')).toBeVisible();
    await expect(screen.getByRole('button', 'Запази час при д-р Николай Стоянов')).toBeVisible();
    await expect(screen.getByTestId('doctor-drag-handle-1')).toBeVisible();

    await expect(screen.getByTestId('doctor-card-2')).toBeVisible();
    await expect(screen.getByRole('button', 'д-р Елена Димитрова, Зъболекар')).toBeVisible();
    await expect(screen.getByRole('button', 'Запази час при д-р Елена Димитрова')).toBeVisible();
    await expect(screen.getByTestId('doctor-drag-handle-2')).toBeVisible();

    await expect(screen.getByTestId('doctor-card-3')).toBeVisible();
    await expect(screen.getByRole('button', 'д-р Иван Георгиев, Кардиолог')).toBeVisible();
    await expect(screen.getByRole('button', 'Запази час при д-р Иван Георгиев')).toBeVisible();
    await expect(screen.getByTestId('doctor-drag-handle-3')).toBeVisible();
  });

  test('renders empty state with option to add a doctor', async ({ app, screen }) => {
    await app.open('/?empty=true');

    await expect(screen.getByText(title)).toBeVisible();
    await expect(screen.getByRole('button', 'Добави лекар')).toBeVisible();
    await expect(screen.getByText('Все още нямате лекари')).toBeVisible();
    await expect(screen.getByRole('button', 'Добави първия си лекар')).toBeVisible();
  });
});
