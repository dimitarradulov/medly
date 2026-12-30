import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  addDoctorToList,
  loadDoctors,
  removeDoctorFromList,
  reorderDoctors,
  resetDoctors,
  saveDoctors,
} from '@/storage/doctors-storage';
import type { Doctor, NewDoctorInput } from '@/types/doctor';

export interface DoctorsContextValue {
  doctors: Doctor[];
  isLoaded: boolean;
  addDoctor: (input: NewDoctorInput) => Doctor;
  deleteDoctor: (id: string) => void;
  reorder: (fromIndex: number, toIndex: number) => void;
  reset: () => Promise<void>;
}

export const DoctorsContext = createContext<DoctorsContextValue | null>(null);

export interface DoctorsProviderProps {
  children: ReactNode;
}

export function DoctorsProvider({ children }: DoctorsProviderProps) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void loadDoctors().then((loaded) => {
      if (cancelled) {
        return;
      }
      setDoctors(loaded);
      setIsLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const addDoctor = useCallback((input: NewDoctorInput): Doctor => {
    let created!: Doctor;
    setDoctors((current) => {
      const next = addDoctorToList(current, input);
      created = next[0];
      void saveDoctors(next);
      return next;
    });
    return created;
  }, []);

  const deleteDoctor = useCallback((id: string) => {
    setDoctors((current) => {
      const next = removeDoctorFromList(current, id);
      if (next !== current) {
        void saveDoctors(next);
      }
      return next;
    });
  }, []);

  const reorder = useCallback((fromIndex: number, toIndex: number) => {
    setDoctors((current) => {
      const next = reorderDoctors(current, fromIndex, toIndex);
      if (next !== current) {
        void saveDoctors(next);
      }
      return next;
    });
  }, []);

  const reset = useCallback(async () => {
    const defaults = await resetDoctors();
    setDoctors(defaults);
    setIsLoaded(true);
  }, []);

  const value = useMemo<DoctorsContextValue>(
    () => ({
      doctors,
      isLoaded,
      addDoctor,
      deleteDoctor,
      reorder,
      reset,
    }),
    [doctors, isLoaded, addDoctor, deleteDoctor, reorder, reset]
  );

  return <DoctorsContext.Provider value={value}>{children}</DoctorsContext.Provider>;
}
