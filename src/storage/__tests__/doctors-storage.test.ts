import AsyncStorage from '@react-native-async-storage/async-storage';

import { MOCK_DOCTORS } from '@/data/mock-doctors';
import {
  DOCTORS_STORAGE_KEY,
  loadDoctors,
  reorderDoctors,
  saveDoctors,
  sortDoctorsByOrder,
} from '@/storage/doctors-storage';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

describe('doctors-storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  describe('sortDoctorsByOrder', () => {
    it('sorts doctors ascending by order without mutating input', () => {
      const shuffled = [MOCK_DOCTORS[2], MOCK_DOCTORS[0], MOCK_DOCTORS[1]];
      const sorted = sortDoctorsByOrder(shuffled);

      expect(sorted.map((d) => d.id)).toEqual(['1', '2', '3']);
      expect(shuffled.map((d) => d.id)).toEqual(['3', '1', '2']);
    });
  });

  describe('reorderDoctors', () => {
    it('moves an item downward and normalizes order indices', () => {
      const reordered = reorderDoctors(MOCK_DOCTORS, 0, 2);

      expect(reordered.map((d) => d.id)).toEqual(['2', '3', '1', '4', '5']);
      expect(reordered.map((d) => d.order)).toEqual([0, 1, 2, 3, 4]);
    });

    it('moves an item upward and normalizes order indices', () => {
      const reordered = reorderDoctors(MOCK_DOCTORS, 3, 1);

      expect(reordered.map((d) => d.id)).toEqual(['1', '4', '2', '3', '5']);
      expect(reordered.map((d) => d.order)).toEqual([0, 1, 2, 3, 4]);
    });

    it('returns the original array reference for no-op or out-of-bounds indices', () => {
      expect(reorderDoctors(MOCK_DOCTORS, 2, 2)).toBe(MOCK_DOCTORS);
      expect(reorderDoctors(MOCK_DOCTORS, -1, 2)).toBe(MOCK_DOCTORS);
      expect(reorderDoctors(MOCK_DOCTORS, 1, 99)).toBe(MOCK_DOCTORS);
    });
  });

  describe('loadDoctors and saveDoctors', () => {
    it('returns sorted MOCK_DOCTORS when storage is empty', async () => {
      const loaded = await loadDoctors();

      expect(loaded.map((d) => d.id)).toEqual(MOCK_DOCTORS.map((d) => d.id));
    });

    it('persists and restores custom order across reloads', async () => {
      const reordered = reorderDoctors(MOCK_DOCTORS, 4, 0);
      await saveDoctors(reordered);

      const loaded = await loadDoctors();

      expect(loaded.map((d) => d.id)).toEqual(['5', '1', '2', '3', '4']);
      expect(loaded.map((d) => d.order)).toEqual([0, 1, 2, 3, 4]);
    });

    it('falls back to MOCK_DOCTORS when stored JSON is corrupted', async () => {
      await AsyncStorage.setItem(DOCTORS_STORAGE_KEY, '{not-valid-json');

      const loaded = await loadDoctors();

      expect(loaded.map((d) => d.id)).toEqual(MOCK_DOCTORS.map((d) => d.id));
    });

    it('falls back to MOCK_DOCTORS when stored shape is invalid', async () => {
      await AsyncStorage.setItem(DOCTORS_STORAGE_KEY, JSON.stringify([{ foo: 'bar' }]));

      const loaded = await loadDoctors();

      expect(loaded.map((d) => d.id)).toEqual(MOCK_DOCTORS.map((d) => d.id));
    });
  });
});
