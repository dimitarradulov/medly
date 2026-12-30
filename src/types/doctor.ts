export type ActionType = 'phone' | 'superdoc' | 'website' | 'viber' | 'whatsapp';

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  isCustomSpecialty: boolean;
  actionType: ActionType;
  actionValue: string;
  workingHours?: string;
  address?: string;
  notes?: string;
  order: number;
  createdAt: number;
}

export type NewDoctorInput = Omit<Doctor, 'id' | 'order' | 'createdAt'>;
export type UpdateDoctorInput = NewDoctorInput;
