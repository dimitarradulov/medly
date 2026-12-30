import * as Linking from 'expo-linking';

import type { ActionType, Doctor } from '@/types/doctor';
import { normalizeActionValue } from '@/utils/doctor-validation';

export interface ExternalUrlResult {
  primaryUrl: string;
  fallbackUrl?: string;
}

function cleanPhoneNumber(rawValue: string): string {
  const trimmed = rawValue.trim();
  const hasLeadingPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasLeadingPlus ? `+${digits}` : digits;
}

export function buildDoctorActionUrl(
  actionType: ActionType,
  actionValue: string
): ExternalUrlResult {
  switch (actionType) {
    case 'phone': {
      const cleaned = cleanPhoneNumber(actionValue);
      return { primaryUrl: `tel:${cleaned}` };
    }
    case 'website':
    case 'superdoc': {
      return { primaryUrl: normalizeActionValue(actionType, actionValue) };
    }
    case 'viber': {
      const cleaned = cleanPhoneNumber(actionValue);
      return {
        primaryUrl: `viber://chat?number=${encodeURIComponent(cleaned)}`,
        fallbackUrl: `tel:${cleaned}`,
      };
    }
    case 'whatsapp': {
      const digitsOnly = actionValue.replace(/\D/g, '');
      return { primaryUrl: `https://wa.me/${digitsOnly}` };
    }
  }
}

export function buildAddressMapsUrls(
  address: string,
  platformOS: string | undefined = process.env.EXPO_OS
): ExternalUrlResult {
  const encoded = encodeURIComponent(address.trim());
  const googleMapsUrl = `https://maps.google.com/?q=${encoded}`;

  if (platformOS === 'ios') {
    return {
      primaryUrl: `maps://?q=${encoded}`,
      fallbackUrl: googleMapsUrl,
    };
  }

  return { primaryUrl: googleMapsUrl };
}

async function openExternalUrl({ primaryUrl, fallbackUrl }: ExternalUrlResult): Promise<void> {
  if (!primaryUrl) {
    return;
  }

  try {
    const canOpenPrimary = await Linking.canOpenURL(primaryUrl);
    if (canOpenPrimary) {
      await Linking.openURL(primaryUrl);
      return;
    }

    if (fallbackUrl) {
      await Linking.openURL(fallbackUrl);
    }
  } catch {
    if (fallbackUrl) {
      try {
        await Linking.openURL(fallbackUrl);
      } catch {
        // Ignore unsupported schemes on simulators or restricted devices.
      }
    }
  }
}

export async function openDoctorAction(
  doctor: Pick<Doctor, 'actionType' | 'actionValue'>
): Promise<void> {
  const urls = buildDoctorActionUrl(doctor.actionType, doctor.actionValue);
  await openExternalUrl(urls);
}

export async function openDoctorAddress(address: string): Promise<void> {
  const trimmed = address.trim();
  if (!trimmed) {
    return;
  }
  const urls = buildAddressMapsUrls(trimmed);
  await openExternalUrl(urls);
}
