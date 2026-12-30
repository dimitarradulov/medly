import { test } from '@e2e-dev/mobile';
import { expect } from 'e2e';

test.describe('edit doctor', () => {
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

  const updatedName = 'д-р Елена Иванова';
  const updatedSpecialty = 'Педиатър';
  const updatedPhone = '+359 88 999 8888';
  const updatedWorkingHours = 'Ср и Пет 10:00–16:00';
  const updatedAddress = 'бул. „Цар Освободител“ 10, София';
  const updatedNotes = 'Приема само с предварително записване.';
  const updatedDoctorCardLabel = `${updatedName}, ${updatedSpecialty}`;

  test('edits a doctor and displays updated details', async ({ screen }) => {
    const targetCard = screen.getByRole('button', targetDoctorCardLabel);
    await targetCard.waitFor();
    await targetCard.tap();

    const editButton = screen.getByTestId('doctor-details-edit-button');
    await screen.scrollUntilVisible(editButton, { direction: 'down' });
    await editButton.tap();

    const nameInput = screen.getByTestId('doctor-name-input');
    await nameInput.waitFor();
    await nameInput.fill(updatedName);

    await screen.getByTestId('specialty-picker-button').tap();
    const specialtyOption = screen.getByTestId(`specialty-option-${updatedSpecialty}`);
    await screen.scrollUntilVisible(specialtyOption, { direction: 'down' });
    await specialtyOption.tap();
    await specialtyOption.waitFor({ state: 'hidden' });

    const formScroll = screen.getByTestId('doctor-form-scroll');

    const phoneOption = screen.getByTestId('action-type-phone');
    await formScroll.scrollUntilVisible(phoneOption, { direction: 'down' });
    await phoneOption.tap();

    const contactInput = screen.getByTestId('doctor-contact-input');
    await formScroll.swipe({ direction: 'down' });
    await contactInput.fill(updatedPhone);

    const workingHoursInput = screen.getByTestId('doctor-working-hours-input');
    await formScroll.scrollTo('bottom');
    await workingHoursInput.fill(updatedWorkingHours);

    const addressInput = screen.getByTestId('doctor-address-input');
    await formScroll.scrollTo('bottom');
    await addressInput.fill(updatedAddress);

    const notesInput = screen.getByTestId('doctor-notes-input');
    await formScroll.scrollTo('bottom');
    await notesInput.fill(updatedNotes);

    await screen.getByTestId('submit-doctor-button').tap();
    await screen.getByText(updatedName).waitFor();

    await expect(screen.getByText(updatedName)).toBeVisible();
    await expect(screen.getByText(updatedSpecialty)).toBeVisible();
    await expect(screen.getByText(updatedWorkingHours)).toBeVisible();
    await expect(
      screen.getByRole('button', `Отвори адрес ${updatedAddress} в карти`)
    ).toBeVisible();
    await expect(screen.getByText(updatedNotes)).toBeVisible();
    await expect(screen.getByText(targetDoctorName)).toHaveCount(0);
  });

  test('persists edited doctor after reopening the app without changing other doctors', async ({
    app,
    screen,
  }) => {
    const targetCard = screen.getByRole('button', targetDoctorCardLabel);
    await targetCard.waitFor();
    await targetCard.tap();

    const editButton = screen.getByTestId('doctor-details-edit-button');
    await screen.scrollUntilVisible(editButton, { direction: 'down' });
    await editButton.tap();

    const nameInput = screen.getByTestId('doctor-name-input');
    await nameInput.waitFor();
    await nameInput.fill(updatedName);

    await screen.getByTestId('specialty-picker-button').tap();
    const specialtyOption = screen.getByTestId(`specialty-option-${updatedSpecialty}`);
    await screen.scrollUntilVisible(specialtyOption, { direction: 'down' });
    await specialtyOption.tap();
    await specialtyOption.waitFor({ state: 'hidden' });

    await screen.getByTestId('submit-doctor-button').tap();
    await screen.getByText(updatedName).waitFor();

    await app.restart();
    await app.open();
    await screen.getByText(homeTitle).waitFor();

    await expect(screen.getByRole('button', updatedDoctorCardLabel)).toBeVisible();
    await expect(screen.getByRole('button', targetDoctorCardLabel)).toHaveCount(0);
    await expect(screen.getByRole('button', firstDoctorCardLabel)).toBeVisible();
    await expect(screen.getByRole('button', thirdDoctorCardLabel)).toBeVisible();
  });

  test('shows a validation error when saving with an empty name', async ({ screen }) => {
    const targetCard = screen.getByRole('button', targetDoctorCardLabel);
    await targetCard.waitFor();
    await targetCard.tap();

    const editButton = screen.getByTestId('doctor-details-edit-button');
    await screen.scrollUntilVisible(editButton, { direction: 'down' });
    await editButton.tap();

    const nameInput = screen.getByTestId('doctor-name-input');
    await nameInput.waitFor();
    await nameInput.clear();
    await screen.getByTestId('submit-doctor-button').tap();

    await expect(screen.getByText('Въведете име на лекаря')).toBeVisible();
    await expect(screen.getByTestId('submit-doctor-button')).toBeVisible();
  });
});
