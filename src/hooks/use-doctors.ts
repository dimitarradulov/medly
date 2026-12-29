import { useCallback, useEffect, useState } from 'react';

import { loadDoctors, reorderDoctors, saveDoctors } from '@/storage/doctors-storage';
import type { Doctor } from '@/types/doctor';

export function useDoctors() {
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

  const reorder = useCallback((fromIndex: number, toIndex: number) => {
    setDoctors((current) => {
      const next = reorderDoctors(current, fromIndex, toIndex);
      if (next !== current) {
        void saveDoctors(next);
      }
      return next;
    });
  }, []);

  return {
    doctors,
    isLoaded,
    reorder,
  };
}
