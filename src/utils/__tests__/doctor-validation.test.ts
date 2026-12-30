import { CUSTOM_SPECIALTY_OPTION } from '@/data/specialties';
import {
  normalizeActionValue,
  validateDoctorForm,
  type DoctorFormValues,
} from '@/utils/doctor-validation';

const baseValidValues: DoctorFormValues = {
  name: 'д-р Георги Тодоров',
  selectedSpecialty: 'Педиатър',
  customSpecialty: '',
  actionType: 'phone',
  actionValue: '+359 88 123 4567',
  workingHours: 'Пон–Пет 09:00–17:00',
  address: 'ул. „Оборище“ 14, София',
  notes: '',
};

describe('doctor-validation', () => {
  describe('normalizeActionValue', () => {
    it('trims phone values without adding a protocol', () => {
      expect(normalizeActionValue('phone', '  +359 88 123 4567  ')).toBe('+359 88 123 4567');
      expect(normalizeActionValue('viber', '  0888123456 ')).toBe('0888123456');
      expect(normalizeActionValue('whatsapp', '  +359888123456')).toBe('+359888123456');
    });

    it('prepends https:// for website and superdoc URLs missing a scheme', () => {
      expect(normalizeActionValue('website', ' clinic.bg/book ')).toBe('https://clinic.bg/book');
      expect(normalizeActionValue('superdoc', 'superdoc.bg/lekar/ivan')).toBe(
        'https://superdoc.bg/lekar/ivan'
      );
    });

    it('preserves existing http:// and https:// schemes', () => {
      expect(normalizeActionValue('website', 'http://example.com')).toBe('http://example.com');
      expect(normalizeActionValue('superdoc', 'https://superdoc.bg/lekar/ivan')).toBe(
        'https://superdoc.bg/lekar/ivan'
      );
    });

    it('returns empty string for blank values', () => {
      expect(normalizeActionValue('website', '   ')).toBe('');
      expect(normalizeActionValue('phone', '   ')).toBe('');
    });
  });

  describe('validateDoctorForm', () => {
    it('returns no errors for a valid phone doctor form', () => {
      expect(validateDoctorForm(baseValidValues)).toEqual({});
    });

    it('requires name, specialty, and contact value', () => {
      const errors = validateDoctorForm({
        ...baseValidValues,
        name: '   ',
        selectedSpecialty: '',
        actionValue: '',
      });

      expect(errors).toEqual({
        name: 'Въведете име на лекаря',
        specialty: 'Изберете специалност',
        actionValue: 'Въведете телефонен номер',
      });
    });

    it('requires custom specialty when Друго is selected', () => {
      expect(
        validateDoctorForm({
          ...baseValidValues,
          selectedSpecialty: CUSTOM_SPECIALTY_OPTION,
          customSpecialty: '  ',
        })
      ).toEqual({
        customSpecialty: 'Въведете специалност',
      });

      expect(
        validateDoctorForm({
          ...baseValidValues,
          selectedSpecialty: CUSTOM_SPECIALTY_OPTION,
          customSpecialty: 'Спортна медицина',
        })
      ).toEqual({});
    });

    it('validates phone numbers for phone, viber, and whatsapp', () => {
      for (const actionType of ['phone', 'viber', 'whatsapp'] as const) {
        expect(
          validateDoctorForm({ ...baseValidValues, actionType, actionValue: '12345' }).actionValue
        ).toBe('Въведете валиден телефонен номер');

        expect(
          validateDoctorForm({ ...baseValidValues, actionType, actionValue: 'abc123456' })
            .actionValue
        ).toBe('Въведете валиден телефонен номер');

        expect(
          validateDoctorForm({ ...baseValidValues, actionType, actionValue: '+359 (88) 123-4567' })
            .actionValue
        ).toBeUndefined();
      }
    });

    it('validates URLs for website and superdoc', () => {
      for (const actionType of ['website', 'superdoc'] as const) {
        expect(
          validateDoctorForm({ ...baseValidValues, actionType, actionValue: '   ' }).actionValue
        ).toBe('Въведете линк');

        expect(
          validateDoctorForm({ ...baseValidValues, actionType, actionValue: 'not-a-url' })
            .actionValue
        ).toBe('Въведете валиден уеб адрес');

        expect(
          validateDoctorForm({ ...baseValidValues, actionType, actionValue: 'superdoc.bg/lekar' })
            .actionValue
        ).toBeUndefined();
      }
    });
  });
});
