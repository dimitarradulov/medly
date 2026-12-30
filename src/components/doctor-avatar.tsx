import { Text, View } from 'react-native';

import { useBrandColors } from '@/theme/colors';

const TITLE_PREFIXES = new Set(['д-р', 'др', 'проф.', 'проф', 'доц.', 'доц', 'акад.', 'акад']);

function getDoctorInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((part) => !TITLE_PREFIXES.has(part.toLowerCase()));

  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface DoctorAvatarProps {
  name: string;
  size?: 'md' | 'lg';
}

export function DoctorAvatar({ name, size = 'md' }: DoctorAvatarProps) {
  const brand = useBrandColors();
  const initials = getDoctorInitials(name);
  const isLarge = size === 'lg';

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={
        isLarge
          ? {
              width: 84,
              height: 84,
              borderRadius: 42,
              borderWidth: 2,
              borderColor: brand.accent,
              padding: 5,
              alignItems: 'center',
              justifyContent: 'center',
            }
          : {
              width: 52,
              height: 52,
              borderRadius: 26,
              borderWidth: 1.5,
              borderColor: brand.accentBorder,
              padding: 3,
              alignItems: 'center',
              justifyContent: 'center',
            }
      }
    >
      <View
        style={
          isLarge
            ? {
                flex: 1,
                alignSelf: 'stretch',
                borderRadius: 36,
                borderWidth: 1.5,
                borderColor: brand.accent,
                backgroundColor: 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }
            : {
                flex: 1,
                alignSelf: 'stretch',
                borderRadius: 22,
                borderWidth: 1,
                borderColor: brand.accentBorder,
                backgroundColor: brand.accentSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }
        }
      >
        <Text
          style={
            isLarge
              ? {
                  fontSize: 24,
                  fontWeight: '700',
                  color: brand.accent,
                  letterSpacing: 0.6,
                  transform: [{ rotate: '-10deg' }],
                }
              : {
                  fontSize: 16,
                  fontWeight: '600',
                  color: brand.accent,
                  letterSpacing: 0.4,
                }
          }
        >
          {initials}
        </Text>
      </View>
    </View>
  );
}
