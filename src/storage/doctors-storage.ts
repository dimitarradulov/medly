import AsyncStorage from '@react-native-async-storage/async-storage';

import { MOCK_DOCTORS } from '@/data/mock-doctors';
import type { Doctor } from '@/types/doctor';

export const DOCTORS_STORAGE_KEY = 'medly:doctors:v1';

export function sortDoctorsByOrder(doctors: Doctor[]): Doctor[] {
  return [...doctors].sort((a, b) => a.order - b.order);
}

export function reorderDoctors(doctors: Doctor[], fromIndex: number, toIndex: number): Doctor[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= doctors.length ||
    toIndex >= doctors.length
  ) {
    return doctors;
  }

  const next = [...doctors];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);

  return next.map((doctor, index) => ({
    ...doctor,
    order: index,
  }));
}

function isValidDoctor(value: unknown): value is Doctor {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.order === 'number' &&
    Number.isFinite(candidate.order)
  );
}

export async function loadDoctors(): Promise<Doctor[]> {
  try {
    const raw = await AsyncStorage.getItem(DOCTORS_STORAGE_KEY);
    if (raw === null) {
      return sortDoctorsByOrder(MOCK_DOCTORS);
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every(isValidDoctor)) {
      return sortDoctorsByOrder(MOCK_DOCTORS);
    }

    return sortDoctorsByOrder(parsed);
  } catch {
    return sortDoctorsByOrder(MOCK_DOCTORS);
  }
}

export async function saveDoctors(doctors: Doctor[]): Promise<void> {
  const normalized = doctors.map((doctor, index) => ({
    ...doctor,
    order: index,
  }));
  await AsyncStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify(normalized));
}
