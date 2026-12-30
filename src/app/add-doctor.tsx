import { router } from 'expo-router';

import { DoctorForm } from '@/components/doctor-form';
import { useDoctors } from '@/hooks/use-doctors';

export default function AddDoctorScreen() {
  const { addDoctor } = useDoctors();

  return (
    <DoctorForm
      submitLabel="Добави лекаря"
      onSubmit={(input) => {
        addDoctor(input);
        router.back();
      }}
    />
  );
}
