import { test } from '@e2e-dev/mobile';
import { expect } from 'e2e';

test.describe('add doctor', () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/?reset=true');
  });

  test.afterEach(async ({ app }) => {
    await app.open('/?reset=true');
  });

  const doctorName = 'д-р Георги Тодоров';
  const specialty = 'Педиатър';
  const phone = '+359 88 765 4321';
  const workingHours = 'Пон–Пет 08:30–16:30';
  const address = 'бул. „Витоша“ 42, София';

  test('adds a new doctor and displays it on the home screen', async ({ screen }) => {
    const addButton = screen.getByRole('button', 'Добави лекар');
    await addButton.waitFor();

    await addButton.tap();
    const nameInput = screen.getByTestId('doctor-name-input');
    await nameInput.waitFor();

    await nameInput.fill(doctorName);
    await screen.getByTestId('specialty-picker-button').tap();
    const specialtyOption = screen.getByTestId(`specialty-option-${specialty}`);
    await screen.scrollUntilVisible(specialtyOption, { direction: 'down' });
    await specialtyOption.tap();
    await specialtyOption.waitFor({ state: 'hidden' });
    const contactInput = screen.getByTestId('doctor-contact-input');
    await screen.scrollUntilVisible(contactInput, { direction: 'down' });
    await contactInput.fill(phone);
    const workingHoursInput = screen.getByTestId('doctor-working-hours-input');
    await screen.scrollUntilVisible(workingHoursInput, { direction: 'down' });
    await workingHoursInput.fill(workingHours);
    const addressInput = screen.getByTestId('doctor-address-input');
    await screen.scrollUntilVisible(addressInput, { direction: 'down' });
    await addressInput.fill(address);
    await screen.getByTestId('submit-doctor-button').tap();

    await expect(screen.getByText('Моите лекари')).toBeVisible();
    await expect(screen.getByRole('button', `${doctorName}, ${specialty}`)).toBeVisible();
    await expect(screen.getByRole('button', `Запази час при ${doctorName}`)).toBeVisible();
  });
});
