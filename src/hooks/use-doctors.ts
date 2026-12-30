import { useContext } from 'react';

import { DoctorsContext, type DoctorsContextValue } from '@/context/doctors-context';

export function useDoctors(): DoctorsContextValue {
  const context = useContext(DoctorsContext);
  if (!context) {
    throw new Error('useDoctors must be used within a DoctorsProvider');
  }
  return context;
}
