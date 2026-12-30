import AsyncStorage from '@react-native-async-storage/async-storage';

import { MOCK_DOCTORS } from '@/data/mock-doctors';
import {
  addDoctorToList,
  DOCTORS_STORAGE_KEY,
  loadDoctors,
  removeDoctorFromList,
  reorderDoctors,
  saveDoctors,
  sortDoctorsByOrder,
  updateDoctorInList,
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

  describe('addDoctorToList', () => {
    it('prepends the new doctor at order 0 and shifts existing doctors', () => {
      const next = addDoctorToList(MOCK_DOCTORS, {
        name: '  д-р Георги Тодоров  ',
        specialty: ' Педиатър ',
        isCustomSpecialty: false,
        actionType: 'phone',
        actionValue: ' +359 88 123 4567 ',
        workingHours: '  Пон–Пет 09:00–17:00  ',
        address: '   ',
        notes: '',
      });

      expect(next).toHaveLength(MOCK_DOCTORS.length + 1);
      expect(next[0]).toMatchObject({
        name: 'д-р Георги Тодоров',
        specialty: 'Педиатър',
        isCustomSpecialty: false,
        actionType: 'phone',
        actionValue: '+359 88 123 4567',
        workingHours: 'Пон–Пет 09:00–17:00',
        address: undefined,
        notes: undefined,
        order: 0,
      });
      expect(next[0].id).toMatch(/^doctor-\d+-[a-z0-9]+$/);
      expect(next.slice(1).map((d) => d.id)).toEqual(MOCK_DOCTORS.map((d) => d.id));
      expect(next.map((d) => d.order)).toEqual([0, 1, 2, 3, 4, 5]);
    });

    it('persists newly added doctors via saveDoctors and loadDoctors', async () => {
      const next = addDoctorToList(MOCK_DOCTORS, {
        name: 'д-р Анна Николова',
        specialty: 'Алерголог',
        isCustomSpecialty: false,
        actionType: 'website',
        actionValue: 'https://clinic.bg',
      });

      await saveDoctors(next);
      const loaded = await loadDoctors();

      expect(loaded).toHaveLength(MOCK_DOCTORS.length + 1);
      expect(loaded[0].name).toBe('д-р Анна Николова');
      expect(loaded[0].order).toBe(0);
    });
  });

  describe('updateDoctorInList', () => {
    it('updates a non-first doctor, trims values, clears blank optional fields, and preserves metadata', () => {
      const target = MOCK_DOCTORS[1];
      const next = updateDoctorInList(MOCK_DOCTORS, target.id, {
        name: '  д-р Елена Иванова  ',
        specialty: ' Педиатър ',
        isCustomSpecialty: false,
        actionType: 'phone',
        actionValue: ' +359 88 999 8888 ',
        workingHours: '  Ср и Пет 10:00–16:00  ',
        address: '   ',
        notes: '',
      });

      expect(next).not.toBe(MOCK_DOCTORS);
      expect(next[1]).toEqual({
        id: target.id,
        order: target.order,
        createdAt: target.createdAt,
        name: 'д-р Елена Иванова',
        specialty: 'Педиатър',
        isCustomSpecialty: false,
        actionType: 'phone',
        actionValue: '+359 88 999 8888',
        workingHours: 'Ср и Пет 10:00–16:00',
        address: undefined,
        notes: undefined,
      });
      expect(next[0]).toBe(MOCK_DOCTORS[0]);
      expect(next[2]).toBe(MOCK_DOCTORS[2]);
      expect(MOCK_DOCTORS[1].name).toBe('д-р Елена Димитрова');
    });

    it('returns the original array reference when id does not exist', () => {
      expect(
        updateDoctorInList(MOCK_DOCTORS, 'missing-id', {
          name: 'д-р Тест',
          specialty: 'Кардиолог',
          isCustomSpecialty: false,
          actionType: 'phone',
          actionValue: '+359888000000',
        })
      ).toBe(MOCK_DOCTORS);
    });

    it('persists updated doctor fields via saveDoctors and loadDoctors', async () => {
      const next = updateDoctorInList(MOCK_DOCTORS, '2', {
        name: 'д-р Елена Петрова',
        specialty: 'Спортна медицина',
        isCustomSpecialty: true,
        actionType: 'website',
        actionValue: 'https://updated-clinic.bg',
        workingHours: 'Вт 09:00–14:00',
        address: 'бул. „Цар Освободител“ 10',
        notes: 'Нова бележка',
      });

      await saveDoctors(next);
      const loaded = await loadDoctors();

      expect(loaded[1]).toMatchObject({
        id: '2',
        order: 1,
        name: 'д-р Елена Петрова',
        specialty: 'Спортна медицина',
        isCustomSpecialty: true,
        actionType: 'website',
        actionValue: 'https://updated-clinic.bg',
        workingHours: 'Вт 09:00–14:00',
        address: 'бул. „Цар Освободител“ 10',
        notes: 'Нова бележка',
      });
    });
  });

  describe('removeDoctorFromList', () => {
    it('removes a non-first doctor without mutating input and normalizes order indices', () => {
      const originalIds = MOCK_DOCTORS.map((d) => d.id);
      const next = removeDoctorFromList(MOCK_DOCTORS, '2');

      expect(next.map((d) => d.id)).toEqual(['1', '3', '4', '5']);
      expect(next.map((d) => d.order)).toEqual([0, 1, 2, 3]);
      expect(MOCK_DOCTORS.map((d) => d.id)).toEqual(originalIds);
    });

    it('returns the original array reference when id does not exist', () => {
      expect(removeDoctorFromList(MOCK_DOCTORS, 'missing-id')).toBe(MOCK_DOCTORS);
    });

    it('removes the last remaining doctor and persists empty array instead of defaults', async () => {
      const single = [MOCK_DOCTORS[0]];
      const next = removeDoctorFromList(single, single[0].id);

      expect(next).toEqual([]);
      await saveDoctors(next);
      const loaded = await loadDoctors();
      expect(loaded).toEqual([]);
    });
  });
});
