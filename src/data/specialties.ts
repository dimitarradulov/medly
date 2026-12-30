import type MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { SFSymbol } from 'expo-symbols';
import type { ComponentProps } from 'react';

import type { ActionType } from '@/types/doctor';

export const CUSTOM_SPECIALTY_OPTION = 'Друго' as const;

export const DOCTOR_SPECIALTIES: readonly string[] = [
  'Акушер-гинеколог',
  'Алерголог',
  'Гастроентеролог',
  'Дерматолог',
  'Ендокринолог',
  'Зъболекар',
  'Кардиолог',
  'Личен лекар',
  'Невролог',
  'Ортопед',
  'Офталмолог',
  'Педиатър',
  'Пулмолог',
  'Психиатър',
  'Ревматолог',
  'УНГ',
  'Уролог',
  'Хирург',
  CUSTOM_SPECIALTY_OPTION,
];

export const ACTION_ICON_MAP: Record<
  ActionType,
  { sf: SFSymbol; md: ComponentProps<typeof MaterialIcons>['name'] }
> = {
  website: { sf: 'globe', md: 'language' },
  viber: { sf: 'message.fill', md: 'chat-bubble' },
  whatsapp: { sf: 'bubble.left.and.bubble.right.fill', md: 'forum' },
  superdoc: { sf: 'calendar', md: 'calendar-today' },
  phone: { sf: 'phone.fill', md: 'phone' },
};

export interface ActionTypeOption {
  type: ActionType;
  label: string;
  icon: {
    sf: SFSymbol;
    md: ComponentProps<typeof MaterialIcons>['name'];
  };
}

export const ACTION_TYPE_OPTIONS: readonly ActionTypeOption[] = [
  {
    type: 'phone',
    label: 'Обаждане',
    icon: { sf: 'phone.fill', md: 'phone' },
  },
  {
    type: 'superdoc',
    label: 'Superdoc',
    icon: { sf: 'calendar.badge.checkmark', md: 'event-available' },
  },
  {
    type: 'website',
    label: 'Уебсайт',
    icon: { sf: 'globe', md: 'language' },
  },
  {
    type: 'viber',
    label: 'Viber',
    icon: { sf: 'message.fill', md: 'chat-bubble' },
  },
  {
    type: 'whatsapp',
    label: 'WhatsApp',
    icon: { sf: 'bubble.left.and.bubble.right.fill', md: 'forum' },
  },
];

export interface ContactFieldMeta {
  label: string;
  placeholder: string;
  keyboardType: 'phone-pad' | 'url';
  isUrl: boolean;
}

export const CONTACT_FIELD_META: Record<ActionType, ContactFieldMeta> = {
  phone: {
    label: 'Телефонен номер',
    placeholder: '+359 88 123 4567',
    keyboardType: 'phone-pad',
    isUrl: false,
  },
  viber: {
    label: 'Viber номер',
    placeholder: '+359 88 123 4567',
    keyboardType: 'phone-pad',
    isUrl: false,
  },
  whatsapp: {
    label: 'WhatsApp номер',
    placeholder: '+359 88 123 4567',
    keyboardType: 'phone-pad',
    isUrl: false,
  },
  superdoc: {
    label: 'Superdoc линк',
    placeholder: 'https://superdoc.bg/lekar/...',
    keyboardType: 'url',
    isUrl: true,
  },
  website: {
    label: 'Уебсайт',
    placeholder: 'https://clinic.bg',
    keyboardType: 'url',
    isUrl: true,
  },
};
