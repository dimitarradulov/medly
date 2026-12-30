import { CONTACT_FIELD_META, CUSTOM_SPECIALTY_OPTION } from '@/data/specialties';
import type { ActionType } from '@/types/doctor';

export interface DoctorFormValues {
  name: string;
  selectedSpecialty: string;
  customSpecialty: string;
  actionType: ActionType;
  actionValue: string;
  workingHours: string;
  address: string;
  notes: string;
}

export interface DoctorFormErrors {
  name?: string;
  specialty?: string;
  customSpecialty?: string;
  actionValue?: string;
}

export function normalizeActionValue(actionType: ActionType, rawValue: string): string {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return '';
  }

  if (CONTACT_FIELD_META[actionType].isUrl) {
    if (!/^https?:\/\//i.test(trimmed)) {
      return `https://${trimmed}`;
    }
  }

  return trimmed;
}

export function validateDoctorForm(values: DoctorFormValues): DoctorFormErrors {
  const errors: DoctorFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Въведете име на лекаря';
  }

  if (!values.selectedSpecialty.trim()) {
    errors.specialty = 'Изберете специалност';
  } else if (
    values.selectedSpecialty === CUSTOM_SPECIALTY_OPTION &&
    !values.customSpecialty.trim()
  ) {
    errors.customSpecialty = 'Въведете специалност';
  }

  const meta = CONTACT_FIELD_META[values.actionType];
  const rawContact = values.actionValue.trim();

  if (!rawContact) {
    errors.actionValue = meta.isUrl ? 'Въведете линк' : 'Въведете телефонен номер';
  } else if (meta.isUrl) {
    const normalized = normalizeActionValue(values.actionType, rawContact);
    try {
      const parsed = new URL(normalized);
      if (!parsed.hostname.includes('.')) {
        errors.actionValue = 'Въведете валиден уеб адрес';
      }
    } catch {
      errors.actionValue = 'Въведете валиден уеб адрес';
    }
  } else {
    const digitCount = rawContact.replace(/\D/g, '').length;
    if (!/^[+\d\s().-]+$/.test(rawContact) || digitCount < 6) {
      errors.actionValue = 'Въведете валиден телефонен номер';
    }
  }

  return errors;
}
